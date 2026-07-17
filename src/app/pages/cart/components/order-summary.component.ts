import { Component, Input, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CartSummary, RestaurantCart } from '../models/cart.model';

@Component({
  selector: 'app-order-summary',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="bg-white rounded-2xl mx-5 mb-5 p-5 shadow-[0_2px_12px_rgba(0,0,0,0.06)]">
      <h2 class="text-[18px] font-semibold text-[#1A1A1A] mb-4">📊 ملخص الطلبات</h2>

      <div class="space-y-3">
        <div class="flex justify-between text-[14px]">
          <span class="text-[#6B7280]">عدد المطاعم</span>
          <span class="font-semibold text-[#1A1A1A]">{{ summary.totalRestaurants }} مطعم</span>
        </div>

        <div class="flex justify-between text-[14px]">
          <span class="text-[#6B7280]">إجمالي الأصناف</span>
          <span class="font-semibold text-[#1A1A1A]">{{ summary.totalItems }} أصناف</span>
        </div>

        <div class="flex justify-between text-[14px]">
          <span class="text-[#6B7280]">المجموع الفرعي</span>
          <span class="text-[#1A1A1A]">{{ summary.subtotal.toFixed(2) }} ج.م</span>
        </div>

        <div class="flex justify-between text-[14px]">
          <span class="text-[#6B7280]">رسوم التوصيل ({{ summary.totalRestaurants }} طلب)</span>
          <span class="text-[#1A1A1A]">{{ summary.totalDeliveryFees.toFixed(2) }} ج.م</span>
        </div>

        <div class="h-px bg-[#E5E7EB] my-2"></div>

        <div class="bg-gradient-to-r from-[#E5A04D] to-[#F59E0B] rounded-xl p-4 flex justify-between items-center">
          <span class="text-[16px] font-semibold text-white">الإجمالي الكلي</span>
          <span class="text-[24px] font-bold text-white">{{ summary.grandTotal.toFixed(2) }} ج.م</span>
        </div>
      </div>

      @if (restaurants.length > 1) {
        <button
          (click)="showBreakdown.set(!showBreakdown())"
          class="w-full flex items-center justify-center gap-2 text-[14px] text-[#E5A04D] mt-4 hover:bg-[#FEF3E2] py-2 rounded-lg transition-colors"
        >
          <span>عرض تفاصيل كل طلب</span>
          <span>{{ showBreakdown() ? '▲' : '▼' }}</span>
        </button>

        @if (showBreakdown()) {
          <div class="mt-4 space-y-3">
            @for (restaurant of restaurants; track restaurant.restaurantId) {
              <div class="bg-[#F9FAFB] rounded-lg p-3 border border-[#E5E7EB]">
                <div class="flex items-start gap-2 mb-2">
                  <span class="text-[16px]">🏪</span>
                  <span class="text-[14px] font-semibold text-[#1A1A1A]">{{ restaurant.restaurantName }}</span>
                  <span
                    class="text-[10px] px-2 py-0.5 rounded-full mr-auto"
                    [ngClass]="
                      restaurant.orderType === 'reservation'
                        ? 'bg-[#DBEAFE] text-[#3B82F6]'
                        : 'bg-[#D1FAE5] text-[#10B981]'
                    "
                  >
                    {{ restaurant.orderType === 'reservation' ? '📅 حجز' : '🚗 فوري' }}
                  </span>
                </div>
                <div class="space-y-1 text-[13px] text-[#6B7280] pr-6">
                  <div>• {{ restaurant.dishes.length }} أصناف: {{ restaurant.totalPrice }} ج.م</div>
                  <div>
                    • رسوم توصيل:
                    {{ restaurant.calculatedDeliveryFee ? restaurant.calculatedDeliveryFee.toFixed(2) : restaurant.delivery_fees }}
                    ج.م
                  </div>
                  <div class="font-semibold text-[#1A1A1A]">
                    • إجمالي: {{ (restaurant.totalPrice + (restaurant.calculatedDeliveryFee || 0)).toFixed(2) }} ج.م
                  </div>
                </div>
              </div>
            }
          </div>
        }
      }
    </div>
  `,
})
export class OrderSummaryComponent {
  @Input() summary!: CartSummary;
  @Input() restaurants: RestaurantCart[] = [];

  showBreakdown = signal(false);
}
