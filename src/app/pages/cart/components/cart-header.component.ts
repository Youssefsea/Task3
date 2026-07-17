import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-cart-header',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div
      class="sticky top-0 z-50 bg-white h-[60px] px-5 flex items-center justify-between border-b border-[#E5E7EB] shadow-[0_2px_8px_rgba(0,0,0,0.04)]"
    >
      <button
        class="w-10 h-10 rounded-full flex items-center justify-center hover:bg-[#F3F4F6] transition-colors"
        (click)="back.emit()"
      >
        <span class="text-[#1A1A1A] text-xl">→</span>
      </button>

      <div class="flex items-center gap-2">
        <span class="text-[20px] font-bold text-[#1A1A1A]">سلة المشتريات</span>
        <span class="bg-[#FEF3E2] text-[#E5A04D] px-2.5 py-1 rounded-xl text-[12px] font-semibold">
          {{ itemCount }} أصناف
        </span>
      </div>

      @if (hasItems) {
        <button
          (click)="clearCart.emit()"
          class="flex items-center gap-1 text-[#EF4444] text-[13px] hover:bg-[#FEE2E2] px-3 py-1.5 rounded-lg transition-colors"
        >
          <span>🗑️</span>
          <span>إفراغ</span>
        </button>
      } @else {
        <div class="w-10"></div>
      }
    </div>
  `,
})
export class CartHeaderComponent {
  @Input() itemCount = 0;
  @Input() hasItems = false;
  @Output() clearCart = new EventEmitter<void>();
  @Output() back = new EventEmitter<void>();
}
