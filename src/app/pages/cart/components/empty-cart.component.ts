import { Component, EventEmitter, Output } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-empty-cart',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="min-h-screen bg-[#FAFAFA] flex flex-col" dir="rtl">
      <div class="bg-white h-[60px] px-5 flex items-center justify-between border-b border-[#E5E7EB] shadow-[0_2px_8px_rgba(0,0,0,0.04)]">
        <button
          class="w-10 h-10 rounded-full flex items-center justify-center hover:bg-[#F3F4F6] transition-colors"
          (click)="back.emit()"
        >
          <span class="text-[#1A1A1A] text-xl">→</span>
        </button>
        <span class="text-[20px] font-bold text-[#1A1A1A]">سلة المشتريات</span>
        <div class="w-10"></div>
      </div>

      <div class="flex-1 flex flex-col items-center justify-center px-6 pb-20">
        <div class="w-[120px] h-[120px] rounded-full bg-[#F3F4F6] flex items-center justify-center mb-6">
          <span class="text-6xl text-[#E5E7EB]">🛒</span>
        </div>

        <h1 class="text-[24px] font-bold text-[#1A1A1A] mb-3">سلتك فارغة</h1>

        <p class="text-[16px] text-[#6B7280] text-center mb-8 max-w-[300px]">
          ابدأ بإضافة أطباقك المفضلة من المطاعم القريبة
        </p>

        <button
          (click)="browseRestaurants.emit()"
          class="bg-gradient-to-r from-[#E5A04D] to-[#D4903D] text-white px-8 py-4 rounded-xl text-[16px] font-bold hover:scale-[1.02] active:scale-[0.98] transition-all shadow-[0_4px_16px_rgba(229,160,77,0.4)] flex items-center gap-2"
        >
          <span class="text-[20px]">🍕</span>
          <span>تصفح المطاعم</span>
        </button>
      </div>
    </div>
  `,
})
export class EmptyCartComponent {
  @Output() back = new EventEmitter<void>();
  @Output() browseRestaurants = new EventEmitter<void>();
}
