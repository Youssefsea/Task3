import { Component, EventEmitter, Input, Output, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PaymentProofUploadComponent } from './payment-proof-upload.component';
import { PaymentMethodValue } from '../models/cart.model';
import { ToastService } from '../services/toast.service';

@Component({
  selector: 'app-payment-method',
  standalone: true,
  imports: [CommonModule, PaymentProofUploadComponent],
  template: `
    <div class="bg-white rounded-2xl mx-5 mb-5 p-5 shadow-[0_2px_12px_rgba(0,0,0,0.06)]">
      <div class="flex items-center justify-between mb-4">
        <h2 class="text-[18px] font-semibold text-[#1A1A1A]">💳 طريقة الدفع</h2>
        <span class="text-[#EF4444] text-[18px]">*</span>
      </div>

      <div class="space-y-3">
        <button
          (click)="paymentMethodChange.emit('vodafone_cash')"
          class="w-full p-4 rounded-xl border-2 transition-all flex items-center gap-3.5"
          [ngClass]="paymentMethod === 'vodafone_cash' ? 'border-[#E5A04D] bg-[#FEF3E2]' : 'border-[#E5E7EB] bg-white'"
        >
          <div
            class="w-[22px] h-[22px] rounded-full border-2 flex items-center justify-center flex-shrink-0"
            [ngClass]="paymentMethod === 'vodafone_cash' ? 'border-[#E5A04D]' : 'border-[#E5E7EB]'"
          >
            @if (paymentMethod === 'vodafone_cash') {
              <div class="w-3 h-3 rounded-full bg-[#E5A04D]"></div>
            }
          </div>

          <div class="w-10 h-10 rounded-lg bg-[#E60000] flex items-center justify-center flex-shrink-0">
            <span class="text-[20px]">📱</span>
          </div>

          <div class="text-right flex-1">
            <div class="text-[15px] font-semibold text-[#1A1A1A]">فودافون كاش</div>
            <div class="text-[12px] text-[#6B7280]">ادفع عبر محفظة فودافون كاش</div>
          </div>
        </button>

        <button
          (click)="paymentMethodChange.emit('instapay')"
          class="w-full p-4 rounded-xl border-2 transition-all flex items-center gap-3.5"
          [ngClass]="paymentMethod === 'instapay' ? 'border-[#E5A04D] bg-[#FEF3E2]' : 'border-[#E5E7EB] bg-white'"
        >
          <div
            class="w-[22px] h-[22px] rounded-full border-2 flex items-center justify-center flex-shrink-0"
            [ngClass]="paymentMethod === 'instapay' ? 'border-[#E5A04D]' : 'border-[#E5E7EB]'"
          >
            @if (paymentMethod === 'instapay') {
              <div class="w-3 h-3 rounded-full bg-[#E5A04D]"></div>
            }
          </div>

          <div class="w-10 h-10 rounded-lg bg-[#3B82F6] flex items-center justify-center flex-shrink-0">
            <span class="text-[20px]">🏦</span>
          </div>

          <div class="text-right flex-1">
            <div class="text-[15px] font-semibold text-[#1A1A1A]">إنستاباي</div>
            <div class="text-[12px] text-[#6B7280]">تحويل فوري من أي بنك</div>
          </div>
        </button>
      </div>

      @if (paymentMethod) {
        <div class="mt-4 bg-[#FEF3C7] border border-[#FCD34D] rounded-[10px] p-4">
          <div class="flex items-start gap-2 mb-3">
            <span class="text-[#92400E] shrink-0 mt-0.5">ℹ️</span>
            <span class="text-[14px] font-semibold text-[#92400E]">تعليمات الدفع</span>
          </div>

          <div class="space-y-2 text-[13px] text-[#92400E]">
            @if (paymentMethod === 'vodafone_cash') {
              <div>١. افتح تطبيق فودافون كاش</div>
              <div>٢. اختر "تحويل أموال"</div>
              <div>٣. أدخل الرقم: {{ walletNumber }}</div>
              <div>٤. أدخل المبلغ: {{ grandTotal.toFixed(2) }} ج.م</div>
              <div>٥. أكمل التحويل واحفظ صورة الإيصال</div>
            }
            @if (paymentMethod === 'instapay') {
              <div>١. افتح تطبيق البنك الخاص بك</div>
              <div>٢. اختر "تحويل InstaPay"</div>
              <div>٣. أدخل رقم المحفظة: {{ walletNumber }}</div>
              <div>٤. أدخل المبلغ: {{ grandTotal.toFixed(2) }} ج.م</div>
              <div>٥. أكمل التحويل واحفظ صورة الإيصال</div>
            }
          </div>

          <div class="mt-3 bg-white rounded-lg p-3">
            <div class="text-[12px] text-[#6B7280] mb-1">رقم المحفظة</div>
            <div class="flex items-center justify-between">
              <span class="text-[18px] font-bold text-[#1A1A1A] font-mono">{{ walletNumber }}</span>
              <button
                (click)="copyToClipboard()"
                class="flex items-center gap-1.5 text-[#E5A04D] text-[13px] hover:bg-[#FEF3E2] px-3 py-1.5 rounded-lg transition-colors"
              >
                <span>📋</span>
                <span>{{ copiedNumber ? 'تم النسخ!' : 'نسخ' }}</span>
              </button>
            </div>
          </div>
        </div>
      }

      <app-payment-proof-upload
        [selectedImage]="paymentImage"
        [isDisabled]="isDisabled"
        (imageSelect)="imageSelect.emit($event)"
      ></app-payment-proof-upload>
    </div>
  `,
})
export class PaymentMethodComponent {
  @Input() paymentMethod: PaymentMethodValue = null;
  @Input() grandTotal = 0;
  @Input() paymentImage: File | null = null;
  @Input() isDisabled = false;

  @Output() paymentMethodChange = new EventEmitter<'vodafone_cash' | 'instapay'>();
  @Output() imageSelect = new EventEmitter<File | null>();

  private readonly toast = inject(ToastService);

  readonly walletNumber = '01012345678';
  copiedNumber = false;

  copyToClipboard(): void {
    navigator.clipboard.writeText(this.walletNumber);
    this.copiedNumber = true;
    this.toast.success('تم نسخ رقم المحفظة!');
    setTimeout(() => (this.copiedNumber = false), 2000);
  }
}
