import {ChangeDetectorRef, Component, ElementRef, QueryList, ViewChildren, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { AuthService } from '../../../servers/auth.service';
import { LocationPicker } from './location-picker';

interface VendorSignupErrors {
  name?: string;
  email?: string;
  phone?: string;
  password?: string;
  areaName?: string;
  location?: string;
  otp?: string;
}

@Component({
  selector: 'app-vendor-signup',
  imports: [FormsModule, RouterLink, LocationPicker],
  templateUrl: './vendor-signup.html',
  styleUrl: './vendor-signup.css',
})
export class VendorSignup {
  private readonly router = inject(Router);
  private readonly http = inject(HttpClient);
  private readonly authService = inject(AuthService);
  private readonly cdr = inject(ChangeDetectorRef);

  step: 1 | 2 | 3 | 4 = 1;

  name = '';
  email = '';
  phone = '';
  password = '';
  description = '';
  areaName = '';
  locationName = '';
  latitude = 30.0444;
  longitude = 31.2357;
  openTime = '09:00';
  closeTime = '22:00';
  deliveryRadius = 5;
  canDeliver = true;
  canReserve = true;
  otp = '';

  showPassword = false;
  showMap = false;
  isLoading = false;
  isLocating = false;
  errorMsg = '';
  message = '';
  errors: VendorSignupErrors = {};

  @ViewChildren('otpInput') private otpInputElements!: QueryList<ElementRef<HTMLInputElement>>;

  get otpInputs(): HTMLInputElement[] {
    return this.otpInputElements ? this.otpInputElements.map((el) => el.nativeElement) : [];
  }

  get isValidEmail(): boolean {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(this.email);
  }

  get isValidPhone(): boolean {
    return /^0\d{10,}$/.test(this.phone.replace(/\s/g, ''));
  }

  togglePassword(): void {
    this.showPassword = !this.showPassword;
  }

  private reverseGeocode(): void {
    this.http
      .get<{ display_name: string }>(
        `https://nominatim.openstreetmap.org/reverse?lat=${this.latitude}&lon=${this.longitude}&format=json`
      )
      .subscribe({
        next: (data) => (this.locationName = data.display_name),
        error: () => (this.locationName = 'تعذر تحديد الموقع'),
      });
  }

  handleGetCurrentLocation(): void {
    this.errorMsg = '';
    if (!('geolocation' in navigator)) {
      this.errorMsg = 'المتصفح لا يدعم تحديد الموقع.';
      return;
    }
    this.isLocating = true;
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        this.latitude = coords.latitude;
        this.longitude = coords.longitude;
        this.isLocating = false;
        this.reverseGeocode();
      },
      () => {
        this.errorMsg = 'تعذر الوصول إلى موقعك الحالي. يرجى التحقق من إعدادات المتصفح.';
        this.isLocating = false;
      }
    );
  }

  onMapLocationChange(coords: { lat: number; lng: number }): void {
    this.latitude = coords.lat;
    this.longitude = coords.lng;
    this.reverseGeocode();
  }

  private generateCirclePolygon(lat: number, lng: number, radiusKm: number): number[][] {
    const points = 64;
    const coords: number[][] = [];
    const earthRadius = 6371;
    for (let i = 0; i <= points; i++) {
      const angle = (i * 360) / points;
      const rad = (angle * Math.PI) / 180;
      const dLat = (radiusKm / earthRadius) * (180 / Math.PI) * Math.cos(rad);
      const dLng = ((radiusKm / earthRadius) * (180 / Math.PI) * Math.sin(rad)) / Math.cos((lat * Math.PI) / 180);
      coords.push([lng + dLng, lat + dLat]);
    }
    return coords;
  }

  validateStepOne(): boolean {
    const nextErrors: VendorSignupErrors = {};
    if (this.name.trim().length < 3) nextErrors.name = 'اسم المطعم يجب أن يكون 3 أحرف على الأقل';
    if (!this.isValidEmail) nextErrors.email = 'البريد الإلكتروني غير صالح';
    if (!this.isValidPhone) nextErrors.phone = 'رقم الهاتف غير صالح';
    if (this.password.length < 6) nextErrors.password = 'كلمة المرور يجب أن تكون 6 أحرف على الأقل';
    this.errors = nextErrors;
    return Object.keys(nextErrors).length === 0;
  }

  validateStepTwo(): boolean {
    const nextErrors: VendorSignupErrors = {};
    if (!this.areaName.trim()) nextErrors.areaName = 'اسم المنطقة مطلوب';
    if (!this.locationName.trim()) nextErrors.location = 'يرجى تحديد الموقع';
    this.errors = { ...this.errors, ...nextErrors };
    return Object.keys(nextErrors).length === 0;
  }

private sendOtp(): Promise<boolean> {
  return new Promise((resolve) => {
    this.authService.vendorSendOtp({ email: this.email, phone: this.phone }).subscribe({
      next: () => resolve(true),
      error: (err) => {
        const apiError = err?.error?.error;
        if (apiError === 'Email or phone already exists') {
          this.errorMsg = 'البريد الإلكتروني أو رقم الهاتف مسجل مسبقاً.';
        } else if (err?.status === 429) {
          this.errorMsg = 'تم إرسال الرمز مسبقاً، انتظر دقيقة قبل إعادة المحاولة.';
        } else {
          this.errorMsg = 'فشل إرسال رمز التحقق. يرجى المحاولة مرة أخرى.';
        }
        this.cdr.markForCheck(); // 👈 جديد
        resolve(false);
      },
    });
  });
}

async resendOtp(): Promise<void> {
  if (this.isLoading) return;
  this.errorMsg = '';
  this.otp = '';
  this.isLoading = true;
  await this.sendOtp();
  this.isLoading = false;
  this.cdr.markForCheck(); // 👈 جديد
}

async nextStep(): Promise<void> {
  if (this.isLoading) return;
  this.errorMsg = '';

  if (this.step === 1 && !this.validateStepOne()) return;
  if (this.step === 2 && !this.validateStepTwo()) return;

  if (this.step === 3) {
    this.isLoading = true;
    const success = await this.sendOtp();
    this.isLoading = false;
    if (success) {
      this.step = 4;
      this.message = 'تم إرسال رمز التحقق إلى بريد المطعم.';
    }
    this.cdr.markForCheck(); // 👈 جديد
    return;
  }

  this.step = (this.step + 1) as 1 | 2 | 3 | 4;
}

  previousStep(): void {
    this.errorMsg = '';
    if (this.step > 1) {
      this.step = (this.step - 1) as 1 | 2 | 3 | 4;
      this.message = '';
      return;
    }
    this.router.navigateByUrl('/signup');
  }

  onOtpDigitChange(index: number, value: string, inputs: HTMLInputElement[]): void {
    const digit = value.replace(/\D/g, '');
    const otpArr = this.otp.split('');
    otpArr[index] = digit;
    this.otp = otpArr.join('').slice(0, 6);
    this.errors = { ...this.errors, otp: undefined };
    if (digit && index < 5) {
      inputs[index + 1]?.focus();
    }
  }

  submit(): void {
    if (this.isLoading) return;
    this.errorMsg = '';

    if (this.otp.trim().length !== 6) {
      this.errors = { ...this.errors, otp: 'أدخل رمز التحقق المكون من 6 أرقام' };
      return;
    }

    this.isLoading = true;

    const deliveryArea = this.generateCirclePolygon(this.latitude, this.longitude, Number(this.deliveryRadius) || 5);

    const payload = {
      name: this.name,
      email: this.email,
      password: this.password,
      phone: this.phone,
      description: this.description,
      location: this.locationName,
      allowed_radius_km: Number(this.deliveryRadius),
      open_time: this.openTime,
      close_time: this.closeTime,
      area_name: this.areaName,
      can_deliver: this.canDeliver,
      can_reserve: this.canReserve,
      delivery_area: deliveryArea,
      otp: this.otp,
    };

  this.authService.vendorSignup(payload).subscribe({
  next: () => {
    this.isLoading = false;
    this.message = 'تم تسجيل المطعم بنجاح. جاري التحويل...';
    this.cdr.markForCheck(); // 👈 جديد
    window.setTimeout(() => this.router.navigateByUrl('/login'), 1000);
  },
  error: (err) => {
    this.isLoading = false;
    const apiError = err?.error?.error;
    if (apiError === 'Invalid OTP' || apiError === 'OTP expired or not found') {
      this.errorMsg = 'رمز التحقق غير صحيح أو منتهي الصلاحية.';
    } else if (apiError === 'Email or phone already exists') {
      this.errorMsg = 'البريد الإلكتروني أو رقم الهاتف مسجل مسبقاً.';
    } else {
      this.errorMsg = 'فشل التسجيل. يرجى المحاولة مرة أخرى.';
    }
    this.cdr.markForCheck(); // 👈 جديد
  },
});
  }
}
