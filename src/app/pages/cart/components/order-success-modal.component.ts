import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { OrderSuccessState } from '../models/cart.model';

@Component({
  selector: 'app-order-success-modal',
  standalone: true,
  imports: [CommonModule],
  template: `
    @if (state.show) {
      <div class="fixed inset-0 z-[9999] flex items-center justify-center bg-black/60 backdrop-blur-sm">
        <div class="bg-white rounded-[20px] p-8 mx-5 max-w-sm w-full text-center shadow-2xl">
          <div
            class="w-20 h-20 bg-gradient-to-br from-green-400 to-green-600 rounded-full flex items-center justify-center mx-auto mb-5 shadow-lg"
          >
            <span class="text-white text-4xl">✓</span>
          </div>

          <h2 class="text-[22px] font-bold text-[#1A1A1A] mb-2">تم الطلب بنجاح! 🎉</h2>

          <p class="text-[16px] text-[#6B7280] mb-4">
            رقم الطلب: <span class="font-bold text-[#E5A04D]">#{{ state.orderId }}</span>
          </p>

          <p class="text-[14px] text-[#9CA3AF] mb-6">
            {{
              state.isReservation
                ? 'تم استلام إثبات الدفع. الدفع قيد المراجعة وسنتواصل معك لتأكيد الحجز.'
                : 'شكراً لك! سيتم التواصل معك قريباً لتأكيد الطلب'
            }}
          </p>

          <div class="flex items-center justify-center gap-2 text-[14px] text-[#6B7280]">
            <div class="w-8 h-8 rounded-full bg-[#E5A04D]/10 flex items-center justify-center">
              <span class="text-[#E5A04D] font-bold">{{ state.countdown }}</span>
            </div>
            <span>جاري التحويل إلى الصفحة الرئيسية...</span>
          </div>

          <div class="mt-4 h-1 bg-gray-200 rounded-full overflow-hidden">
            <div
              class="h-full bg-gradient-to-r from-[#E5A04D] to-[#F8B358] transition-all duration-1000 ease-linear"
              [style.width.%]="((5 - state.countdown) / 5) * 100"
            ></div>
          </div>
        </div>
      </div>
    }
  `,
})
export class OrderSuccessModalComponent {
  @Input() state: OrderSuccessState = { show: false, orderId: null, countdown: 5, isReservation: false };
}
