import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-cart-error',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="min-h-screen flex items-center justify-center bg-[#F5F5F5] px-4" dir="rtl">
      <div class="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 max-w-md w-full text-center">
        <p class="text-lg font-bold text-[#1A1A2E] mb-2">تعذر تحميل السلة</p>
        <p class="text-sm text-[#6B7280] mb-4">{{ message || 'يمكنك المحاولة مرة أخرى أو الرجوع للصفحة السابقة.' }}</p>
        <div class="flex items-center justify-center gap-2">
          <button
            (click)="retry.emit()"
            class="px-4 py-2 rounded-xl bg-[#E5A04D] text-white font-semibold hover:bg-[#D4903D] transition-colors"
          >
            إعادة المحاولة
          </button>
          <button
            (click)="back.emit()"
            class="px-4 py-2 rounded-xl border border-gray-200 text-[#1A1A2E] font-semibold hover:bg-gray-50 transition-colors"
          >
            رجوع
          </button>
        </div>
      </div>
    </div>
  `,
})
export class CartErrorComponent {
  @Input() message = '';
  @Output() retry = new EventEmitter<void>();
  @Output() back = new EventEmitter<void>();
}
