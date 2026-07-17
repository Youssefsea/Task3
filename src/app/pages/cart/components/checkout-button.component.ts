import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-checkout-button',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div
      class="fixed left-0 right-0 bottom-[var(--bottom-nav-total-height)] md:bottom-0 bg-white px-4 sm:px-5 py-4 shadow-[0_-4px_20px_rgba(0,0,0,0.1)] z-50 rounded-t-[20px]"
    >
      <div class="flex items-center justify-between mb-3">
        <span class="text-[13px] text-[#6B7280]">{{ totalItems }} أصناف من {{ totalRestaurants }} مطعم</span>
        <span class="text-[18px] font-bold text-[#E5A04D]">{{ grandTotal.toFixed(2) }} ج.م</span>
      </div>

      <button
        (click)="checkout.emit()"
        [disabled]="isDisabled || isSubmitting"
        class="w-full h-14 rounded-[14px] flex items-center justify-center gap-2.5 text-[18px] font-bold text-white transition-all"
        [ngClass]="
          isDisabled || isSubmitting
            ? 'bg-[#E5E7EB] text-[#9CA3AF] cursor-not-allowed'
            : 'bg-gradient-to-r from-[#E5A04D] to-[#D4903D] shadow-[0_4px_16px_rgba(229,160,77,0.4)] hover:scale-[1.01] active:scale-[0.98]'
        "
        [title]="isDisabled ? disabledReason : ''"
      >
        @if (isSubmitting) {
          <span class="animate-spin">⏳</span>
          <span>جاري إرسال الطلب...</span>
        } @else if (isDisabled) {
          <span>🛒</span>
          <span>{{ disabledReason }}</span>
        } @else {
          <span>🛒</span>
          <span>تأكيد الطلب</span>
        }
      </button>
    </div>
  `,
})
export class CheckoutButtonComponent {
  @Input() totalItems = 0;
  @Input() totalRestaurants = 0;
  @Input() grandTotal = 0;
  @Input() isDisabled = false;
  @Input() disabledReason = '';
  @Input() isSubmitting = false;
  @Output() checkout = new EventEmitter<void>();
}
