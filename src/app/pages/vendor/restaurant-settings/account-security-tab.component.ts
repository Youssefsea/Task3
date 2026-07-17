import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../../../servers/api.service';
import { AuthService } from '../../../../servers/auth.service';

interface AccountData {
  email?: string;
  phone?: string;
}

interface PasswordVisibility {
  current: boolean;
  new: boolean;
  confirm: boolean;
}

interface PasswordFormData {
  current: string;
  new: string;
  confirm: string;
}

@Component({
  selector: 'app-account-security-tab',
  standalone: true,
  imports: [CommonModule, FormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="bg-white rounded-2xl shadow-sm">
      <div class="h-7"></div>

      <!-- Section: Change Password -->
      <div class="border-b border-[#E5E7EB]">
        <button
          (click)="isPasswordSectionOpen = !isPasswordSectionOpen"
          class="w-full p-7 flex items-center justify-between hover:bg-[#F8FAFC] transition-colors"
        >
          <div class="flex items-center gap-3">
            <div class="w-12 h-12 rounded-xl bg-[#FEF3C7] flex items-center justify-center">🔒</div>
            <div class="text-right">
              <h3 class="text-lg font-semibold text-[#1A1A1A]">تغيير كلمة المرور</h3>
              <p class="text-xs text-[#6B7280]">تحديث كلمة المرور لحسابك</p>
            </div>
          </div>
          <span
            class="text-[#6B7280] transition-transform inline-block"
            [ngClass]="{ 'rotate-180': isPasswordSectionOpen }"
          >
            ▼
          </span>
        </button>

        <div *ngIf="isPasswordSectionOpen" class="px-7 pb-7">
          <div
            *ngIf="message"
            class="mb-5 p-4 rounded-xl flex items-center gap-3"
            [ngClass]="
              message?.type === 'success'
                ? 'bg-green-50 border border-green-200 text-green-700'
                : 'bg-red-50 border border-red-200 text-red-700'
            "
          >
            <span>{{ message?.type === 'success' ? '✓' : '⚠️' }}</span>
            <p class="text-sm font-medium">{{ message?.text }}</p>
          </div>

          <div class="max-w-md space-y-5">
            <!-- Current Password -->
            <div>
              <label class="block text-sm font-medium text-[#1A1A1A] mb-2">
                كلمة المرور الحالية <span class="text-[#EF4444]">*</span>
              </label>
              <div class="relative">
                <input
                  [type]="showPassword.current ? 'text' : 'password'"
                  [ngModel]="passwordData.current"
                  (ngModelChange)="handlePasswordChange('current', $event)"
                  placeholder="أدخل كلمة المرور الحالية"
                  class="w-full h-12 px-4 pr-4 pl-12 border border-[#E5E7EB] rounded-xl text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#E5A04D] focus:border-transparent transition-all"
                />
                <button
                  type="button"
                  (click)="togglePasswordVisibility('current')"
                  class="absolute left-3 top-1/2 -translate-y-1/2 text-[#9CA3AF] hover:text-[#6B7280] transition-colors"
                >
                  {{ showPassword.current ? '🙈' : '👁️' }}
                </button>
              </div>
            </div>

            <!-- New Password -->
            <div>
              <label class="block text-sm font-medium text-[#1A1A1A] mb-2">
                كلمة المرور الجديدة <span class="text-[#EF4444]">*</span>
              </label>
              <div class="relative">
                <input
                  [type]="showPassword.new ? 'text' : 'password'"
                  [ngModel]="passwordData.new"
                  (ngModelChange)="handlePasswordChange('new', $event)"
                  placeholder="أدخل كلمة المرور الجديدة (8 أحرف على الأقل)"
                  class="w-full h-12 px-4 pr-4 pl-12 border border-[#E5E7EB] rounded-xl text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#E5A04D] focus:border-transparent transition-all"
                />
                <button
                  type="button"
                  (click)="togglePasswordVisibility('new')"
                  class="absolute left-3 top-1/2 -translate-y-1/2 text-[#9CA3AF] hover:text-[#6B7280] transition-colors"
                >
                  {{ showPassword.new ? '🙈' : '👁️' }}
                </button>
              </div>

              <div *ngIf="passwordData.new" class="mt-3">
                <div class="flex gap-1 mb-2">
                  <div
                    *ngFor="let level of [1, 2, 3, 4]"
                    class="h-1.5 flex-1 rounded-full transition-all duration-300"
                    [style.backgroundColor]="level <= passwordStrength ? strengthColors[passwordStrength] : '#E5E7EB'"
                  ></div>
                </div>
                <p class="text-xs" [style.color]="strengthColors[passwordStrength]">
                  قوة كلمة المرور: {{ strengthLabels[passwordStrength] }}
                </p>
              </div>
            </div>

            <!-- Confirm Password -->
            <div>
              <label class="block text-sm font-medium text-[#1A1A1A] mb-2">
                تأكيد كلمة المرور الجديدة <span class="text-[#EF4444]">*</span>
              </label>
              <div class="relative">
                <input
                  [type]="showPassword.confirm ? 'text' : 'password'"
                  [ngModel]="passwordData.confirm"
                  (ngModelChange)="handlePasswordChange('confirm', $event)"
                  placeholder="أعد إدخال كلمة المرور الجديدة"
                  [ngClass]="{
                    'border-red-300 bg-red-50': passwordData.confirm && passwordData.new !== passwordData.confirm,
                    'border-green-300 bg-green-50': passwordData.confirm && passwordData.new === passwordData.confirm,
                    'border-[#E5E7EB]': !passwordData.confirm
                  }"
                  class="w-full h-12 px-4 pr-4 pl-12 border rounded-xl text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#E5A04D] focus:border-transparent transition-all"
                />
                <button
                  type="button"
                  (click)="togglePasswordVisibility('confirm')"
                  class="absolute left-3 top-1/2 -translate-y-1/2 text-[#9CA3AF] hover:text-[#6B7280] transition-colors"
                >
                  {{ showPassword.confirm ? '🙈' : '👁️' }}
                </button>
              </div>
              <p
                *ngIf="passwordData.confirm && passwordData.new !== passwordData.confirm"
                class="text-xs text-red-500 mt-2"
              >
                كلمتا المرور غير متطابقتين
              </p>
              <p
                *ngIf="passwordData.confirm && passwordData.new === passwordData.confirm"
                class="text-xs text-green-500 mt-2 flex items-center gap-1"
              >
                ✓ كلمتا المرور متطابقتين
              </p>
            </div>

            <!-- Submit Button -->
            <button
              (click)="handleChangePassword()"
              [disabled]="!isFormValid || isLoading"
              [ngClass]="
                isFormValid && !isLoading
                  ? 'bg-[#E5A04D] text-white hover:bg-[#D4903C] cursor-pointer'
                  : 'bg-[#E5E7EB] text-[#9CA3AF] cursor-not-allowed'
              "
              class="w-full h-12 rounded-xl font-semibold flex items-center justify-center gap-2 transition-all duration-200"
            >
              <ng-container *ngIf="isLoading; else notLoading">جاري التحديث...</ng-container>
              <ng-template #notLoading>تحديث كلمة المرور</ng-template>
            </button>
          </div>
        </div>
      </div>

      <div class="h-8"></div>

      <!-- Section: Logout -->
      <div class="px-7 pb-5 border-b border-[#E5E7EB]">
        <div class="flex items-center justify-between">
          <div class="flex items-center gap-3">
            <div class="w-12 h-12 rounded-xl bg-[#FEF2F2] flex items-center justify-center">🚪</div>
            <div class="text-right">
              <h3 class="text-lg font-semibold text-[#1A1A1A]">تسجيل الخروج</h3>
              <p class="text-xs text-[#6B7280]">الخروج من حسابك على هذا الجهاز</p>
            </div>
          </div>
          <button
            (click)="handleLogout()"
            [disabled]="isLogoutLoading"
            [ngClass]="
              isLogoutLoading
                ? 'border-[#E5E7EB] text-[#9CA3AF] cursor-not-allowed'
                : 'border-[#EF4444] text-[#EF4444] hover:bg-[#EF4444] hover:text-white cursor-pointer'
            "
            class="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold border-2 transition-all duration-200"
          >
            {{ isLogoutLoading ? 'جاري الخروج...' : '🚪 تسجيل الخروج' }}
          </button>
        </div>
      </div>

      <div class="h-8"></div>

      <div class="p-7">
        <div class="bg-[#FEF2F2] border border-[#FECACA] rounded-[14px] p-6">
          <div class="flex items-center gap-3 mb-5">
            <span class="text-2xl">⚠️</span>
            <div>
              <h3 class="text-xl font-semibold text-[#EF4444]">منطقة الخطر</h3>
              <p class="text-xs text-[#9CA3AF]">غير متاح حالياً</p>
            </div>
          </div>

          <div class="flex items-center justify-between py-4 border-b border-[#FECACA] opacity-50">
            <div>
              <h4 class="text-[15px] font-semibold text-[#1A1A1A] mb-1">تعطيل الحساب مؤقتاً</h4>
              <p class="text-[13px] text-[#6B7280]">سيتم إخفاء مطعمك من التطبيق ولكن يمكنك إعادة تفعيله لاحقاً</p>
            </div>
            <button disabled class="px-5 py-2.5 border-2 border-[#E5E7EB] text-[#9CA3AF] rounded-[10px] text-sm font-medium cursor-not-allowed">
              غير متاح
            </button>
          </div>

          <div class="flex items-center justify-between pt-4 opacity-50">
            <div>
              <h4 class="text-[15px] font-semibold text-[#EF4444] mb-1">حذف الحساب نهائياً</h4>
              <p class="text-[13px] text-[#6B7280]">سيتم حذف جميع بياناتك بشكل نهائي ولا يمكن استرجاعها أبداً</p>
            </div>
            <button disabled class="px-5 py-2.5 bg-[#E5E7EB] text-[#9CA3AF] rounded-[10px] text-sm font-medium cursor-not-allowed">
              غير متاح
            </button>
          </div>
        </div>
      </div>
    </div>
  `,
})
export class AccountSecurityTabComponent {
  @Input() data: AccountData = {};

  showPassword: PasswordVisibility = { current: false, new: false, confirm: false };
  passwordData: PasswordFormData = { current: '', new: '', confirm: '' };
  isPasswordSectionOpen = false;
  isLoading = false;
  isLogoutLoading = false;
  message: { type: 'success' | 'error'; text: string } | null = null;

  readonly strengthLabels = ['', 'ضعيفة', 'متوسطة', 'قوية', 'ممتازة'];
  readonly strengthColors = ['#E5E7EB', '#EF4444', '#F59E0B', '#10B981', '#10B981'];

  constructor(private readonly api: ApiService, private readonly auth: AuthService) {}

  private calculatePasswordStrength(password: string): number {
    let strength = 0;
    if (password.length >= 8) strength++;
    if (/[A-Z]/.test(password)) strength++;
    if (/[0-9]/.test(password)) strength++;
    if (/[!@#$%^&*(),.?":{}|<>]/.test(password)) strength++;
    return strength;
  }

  get passwordStrength(): number {
    return this.calculatePasswordStrength(this.passwordData.new);
  }

  get isFormValid(): boolean {
    return !!(
      this.passwordData.current &&
      this.passwordData.new &&
      this.passwordData.confirm &&
      this.passwordData.new === this.passwordData.confirm &&
      this.passwordData.new.length >= 8
    );
  }

  togglePasswordVisibility(field: 'current' | 'new' | 'confirm'): void {
    this.showPassword = { ...this.showPassword, [field]: !this.showPassword[field] };
  }

  handlePasswordChange(field: 'current' | 'new' | 'confirm', value: string): void {
    this.passwordData = { ...this.passwordData, [field]: value };
    this.message = null;
  }

  private validatePasswords(): string | null {
    if (!this.passwordData.current) return 'يرجى إدخال كلمة المرور الحالية';
    if (!this.passwordData.new) return 'يرجى إدخال كلمة المرور الجديدة';
    if (this.passwordData.new.length < 8) return 'كلمة المرور الجديدة يجب أن تكون 8 أحرف على الأقل';
    if (!this.passwordData.confirm) return 'يرجى تأكيد كلمة المرور الجديدة';
    if (this.passwordData.new !== this.passwordData.confirm) return 'كلمة المرور الجديدة وتأكيدها غير متطابقتين';
    if (this.passwordData.current === this.passwordData.new) return 'كلمة المرور الجديدة يجب أن تكون مختلفة عن الحالية';
    return null;
  }

  async handleChangePassword(): Promise<void> {
    const validationError = this.validatePasswords();
    if (validationError) {
      this.message = { type: 'error', text: validationError };
      return;
    }

    this.isLoading = true;
    this.message = null;

    try {
      await this.api.put('/restaurant/change-password', {
        oldPassword: this.passwordData.current,
        newPassword: this.passwordData.new,
      });

      this.message = { type: 'success', text: 'تم تغيير كلمة المرور بنجاح ✓' };
      this.passwordData = { current: '', new: '', confirm: '' };

      setTimeout(() => (this.message = null), 5000);
    } catch (error: unknown) {
      const err = error as { error?: { error?: string } };
      if (err?.error?.error === 'Old password is incorrect') {
        this.message = { type: 'error', text: 'كلمة المرور الحالية غير صحيحة' };
      } else {
        this.message = { type: 'error', text: 'حدث خطأ أثناء تغيير كلمة المرور' };
      }
    } finally {
      this.isLoading = false;
    }
  }

  async handleLogout(): Promise<void> {
    this.isLogoutLoading = true;
    try {
      await this.auth.logout();
    } catch {
      this.isLogoutLoading = false;
    }
  }
}
