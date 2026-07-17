import { Component, ChangeDetectorRef } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../servers/auth.service';

@Component({
  selector: 'app-customer-signup',
  imports: [FormsModule, RouterLink],
  templateUrl: './customer-signup.html',
  styleUrl: './customer-signup.css',
})
export class CustomerSignup {
  step: 1 | 2 = 1;
  name = '';
  email = '';
  phone = '';
  password = '';
  otp = '';
  isLoading = false;
  message = '';
  errors: { name?: string; email?: string; phone?: string; password?: string; otp?: string } = {};

  constructor(
    private readonly router: Router,
    private readonly authService: AuthService,
    private readonly cdr: ChangeDetectorRef // تحديث الشاشة فوراً
  ) {}

  validateStepOne(): boolean {
    const nextErrors: typeof this.errors = {};

    if (this.name.trim().length < 3) nextErrors.name = 'الاسم يجب أن يكون 3 أحرف على الأقل';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(this.email)) nextErrors.email = 'البريد الإلكتروني غير صالح';
    if (!/^0\d{10,}$/.test(this.phone.replace(/\s/g, ''))) nextErrors.phone = 'رقم الهاتف غير صالح';
    if (this.password.length < 6) nextErrors.password = 'كلمة المرور يجب أن تكون 6 أحرف على الأقل';

    this.errors = nextErrors;
    return Object.keys(nextErrors).length === 0;
  }

  sendOtp(): void {
    if (this.isLoading || !this.validateStepOne()) {
      return;
    }

    this.isLoading = true;
    this.message = '';
    this.errors = {};

    // الاتصال الفعلي بالـ API لإرسال رمز التحقق
    this.authService.sendOtp({ email: this.email, phone: this.phone }).subscribe({
      next: () => {
        this.isLoading = false;
        this.step = 2; // الانتقال للخطوة الثانية
        this.message = 'تم إرسال رمز التحقق إلى بريدك.';
        this.cdr.detectChanges(); // إجبار تحديث الواجهة
      },
      error: (err: any) => {
        this.isLoading = false;
        // استخراج رسالة الخطأ من الـ API أو عرض رسالة افتراضية
        this.message = err.error?.message || err.error?.error || 'حدث خطأ أثناء إرسال رمز التحقق';
        console.error('OTP Error:', err);
        this.cdr.detectChanges();
      }
    });
  }

  submit(): void {
    if (this.isLoading) {
      return;
    }

    if (this.otp.trim().length !== 6) {
      this.errors = { ...this.errors, otp: 'أدخل رمز التحقق المكون من 6 أرقام' };
      return;
    }

    this.isLoading = true;
    this.message = '';
    this.errors = {};

    // الاتصال الفعلي بالـ API لإتمام التسجيل
    this.authService.customerSignup({
      name: this.name,
      email: this.email,
      phone: this.phone,
      password: this.password,
      role: 'customer', // مطلوبة في دالة التسجيل بالـ AuthService
      otp: this.otp
    }).subscribe({
      next: () => {
        this.isLoading = false;
        this.message = 'تم التسجيل بنجاح. جاري التحويل...';
        this.cdr.detectChanges(); // عرض رسالة النجاح

        setTimeout(() => {
          this.router.navigate(['/login']).catch(err => {
            console.error('مشكلة في التوجيه:', err);
          });
        }, 1500);
      },
      error: (err: any) => {
        this.isLoading = false;
        this.message = err.error?.message || err.error?.error || 'رمز التحقق غير صحيح أو حدث خطأ';
        this.errors.otp = 'تحقق من الرمز المدخل';
        console.error('Signup Error:', err);
        this.cdr.detectChanges();
      }
    });
  }

  goBack(): void {
    if (this.step === 2) {
      this.step = 1;
      this.message = '';
      this.errors = {};
      return;
    }

    this.router.navigateByUrl('/signup');
  }
}
