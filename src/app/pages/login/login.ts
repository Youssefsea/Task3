import { Component, ChangeDetectorRef } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink, Router } from '@angular/router';
import { AuthService } from '../../../servers/auth.service';

@Component({
  selector: 'app-login',
  imports: [FormsModule, RouterLink],
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class Login {
  readonly roles = [
    { key: 'customer', label: 'زبون', emoji: '👤' },
    { key: 'vendor', label: 'مطعم', emoji: '🏪' },
  ] as const;

  userType: 'customer' | 'vendor' = 'customer';
  email = '';
  password = '';
  isLoading = false;
  message = '';
  errors: { email?: string; password?: string } = {};

  constructor(
    private readonly router: Router,
    private readonly authService: AuthService,
    private readonly cdr: ChangeDetectorRef // إضافة مهمة لإجبار الواجهة على التحديث
  ) {}

  selectRole(role: 'customer' | 'vendor'): void {
    this.userType = role;
    this.errors = {};
    this.message = '';
  }

  validate(): boolean {
    const nextErrors: { email?: string; password?: string } = {};

    if (!this.email) nextErrors.email = 'البريد الإلكتروني مطلوب';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(this.email)) nextErrors.email = 'بريد إلكتروني غير صالح';

    if (!this.password) nextErrors.password = 'كلمة المرور مطلوبة';
    else if (this.password.length < 6) nextErrors.password = 'كلمة المرور قصيرة جداً';

    this.errors = nextErrors;
    return Object.keys(nextErrors).length === 0;
  }

  submit(): void {
    if (this.isLoading || !this.validate()) {
      return;
    }

    this.isLoading = true;
    this.message = '';
    this.errors = {};
    const role = this.userType;

    if (role === 'customer') {
      this.authService.customerLogin({ email: this.email, password: this.password }).subscribe({
        next: (res: any) => {
          this.isLoading = false;
          this.cdr.detectChanges(); // إجبار تحديث الشاشة
  localStorage.setItem('token', res.user.token);
  localStorage.setItem('role', 'customer');
          this.router.navigate(['/explore']).catch(err => {
            console.error('مشكلة في التوجيه:', err);
          });
        },
        error: (error) => {
          this.isLoading = false;
          this.errors = { email: 'البريد الإلكتروني أو كلمة المرور غير صحيحة' };
          // this.message = 'البريد الإلكتروني أو كلمة المرور غير صحيحة';
          console.error('API Error:', error);
          this.cdr.detectChanges(); // إجبار تحديث الشاشة
        }
      });
    } else if (role === 'vendor') {
      this.authService.vendorLogin({ email: this.email, password: this.password }).subscribe({
        next: (res: any) => {
          this.isLoading = false;
          this.cdr.detectChanges(); // إجبار تحديث الشاشة
          localStorage.setItem('token', res.restaurant.token);
          localStorage.setItem('role', 'vendor');
          this.router.navigate(['/vendor/dashboard']).catch(err => {
            console.error('مشكلة في التوجيه:', err);
          });
        },
        error: (error) => {
          this.isLoading = false;
          this.errors = { email: 'البريد الإلكتروني أو كلمة المرور غير صحيحة' };
          // this.message = 'البريد الإلكتروني أو كلمة المرور غير صحيحة'; // كانت ناقصة وتم إضافتها
          console.error('API Error:', error);
          this.cdr.detectChanges(); // إجبار تحديث الشاشة
        }
      });
    }
  }
}
