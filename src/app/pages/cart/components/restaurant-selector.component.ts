import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RestaurantCart } from '../models/cart.model';

@Component({
  selector: 'app-restaurant-selector',
  standalone: true,
  imports: [CommonModule],
  template: `
    @if (restaurants.length > 1) {
      <div class="bg-white rounded-2xl mx-5 mb-5 p-5 shadow-[0_2px_12px_rgba(0,0,0,0.06)]">
        <div class="flex items-center justify-between mb-4">
          <h2 class="text-[18px] font-semibold text-[#1A1A1A]">🏪 اختر مطعم للطلب</h2>
          <span class="text-[12px] text-[#6B7280] bg-[#F3F4F6] px-2 py-1 rounded-full">
            اختياري: مطعم واحد في كل مرة
          </span>
        </div>

        <div class="bg-[#FEF3E2] border border-[#FCD34D] rounded-xl p-3 mb-4 flex items-start gap-2">
          <span class="text-[#E5A04D] shrink-0 mt-0.5">⚠️</span>
          <div class="text-[13px] text-[#92400E]">
            لديك طلبات من أكثر من مطعم. يجب اختيار مطعم واحد لتأكيد الطلب. يمكنك العودة لطلب باقي المطاعم بعد إتمام
            هذا الطلب.
          </div>
        </div>

        <div class="space-y-3">
          @for (restaurant of restaurants; track restaurant.restaurantId) {
            <button
              (click)="selectRestaurant.emit(restaurant.restaurantId)"
              class="w-full p-4 rounded-xl border-2 transition-all flex items-start gap-3 text-right active:scale-[0.98]"
              [ngClass]="[
                selectedRestaurantId === restaurant.restaurantId
                  ? 'border-[#E5A04D] bg-[#FEF3E2]'
                  : 'border-[#E5E7EB] bg-white hover:border-[#E5A04D]/50',
                restaurant.is_open === 0 ? 'opacity-60' : ''
              ]"
              [disabled]="restaurant.is_open === 0"
            >
              <div
                class="w-6 h-6 rounded-full border-2 flex items-center justify-center flex-shrink-0 mt-1"
                [ngClass]="
                  selectedRestaurantId === restaurant.restaurantId
                    ? 'border-[#E5A04D] bg-[#E5A04D]'
                    : 'border-[#E5E7EB]'
                "
              >
                @if (selectedRestaurantId === restaurant.restaurantId) {
                  <span class="text-white text-xs">✓</span>
                }
              </div>

              <div
                class="w-12 h-12 rounded-xl border-2 border-[#E5E7EB] overflow-hidden bg-[#E5A04D] flex items-center justify-center flex-shrink-0"
              >
                <span class="text-white text-[18px] font-bold">{{ restaurant.restaurantName?.charAt(0) || '🍕' }}</span>
              </div>

              <div class="flex-1 min-w-0">
                <div class="flex items-center gap-2 mb-1">
                  <span class="text-[15px] font-semibold text-[#1A1A1A] truncate">{{ restaurant.restaurantName }}</span>
                  @if (restaurant.is_open === 0) {
                    <span class="text-[10px] px-2 py-0.5 rounded-full bg-[#FEE2E2] text-[#EF4444]">مغلق</span>
                  }
                </div>

                <div class="flex items-center gap-1 text-[12px] text-[#6B7280] mb-2">
                  <span>📍</span>
                  <span class="truncate">{{ restaurant.restaurantLocation || 'غير محدد' }}</span>
                </div>

                <div class="flex items-center gap-4 text-[12px]">
                  <div class="flex items-center gap-1">
                    <span class="text-[#6B7280]">🏪</span>
                    <span class="text-[#1A1A1A]">{{ restaurant.totalItems }} أصناف</span>
                  </div>
                  <div class="flex items-center gap-1">
                    <span class="text-[#1A1A1A] font-semibold">{{ restaurant.totalPrice }} ج.م</span>
                  </div>
                  @if (hasLocation && restaurant.distanceKm > 0) {
                    <div class="flex items-center gap-1 text-[#E5A04D]">
                      <span>{{ restaurant.distanceKm.toFixed(1) }} كم</span>
                    </div>
                  }
                </div>

                @if (hasLocation && restaurant.calculatedDeliveryFee > 0) {
                  <div class="mt-2 text-[12px] text-[#6B7280]">
                    رسوم التوصيل:
                    <span class="font-semibold text-[#1A1A1A]">{{ restaurant.calculatedDeliveryFee.toFixed(2) }} ج.م</span>
                  </div>
                }
                @if (!hasLocation) {
                  <div class="mt-2 text-[11px] text-[#9CA3AF]">💡 حدد موقعك لحساب رسوم التوصيل</div>
                }
              </div>

              @if (selectedRestaurantId === restaurant.restaurantId) {
                <div class="bg-[#E5A04D] text-white px-3 py-1.5 rounded-lg text-[13px] font-semibold flex-shrink-0">
                  {{ (restaurant.totalPrice + (restaurant.calculatedDeliveryFee || 0)).toFixed(2) }} ج.م
                </div>
              }
            </button>
          }
        </div>
      </div>
    }
  `,
})
export class RestaurantSelectorComponent {
  @Input() restaurants: RestaurantCart[] = [];
  @Input() selectedRestaurantId: number | null = null;
  @Input() hasLocation = false;
  @Output() selectRestaurant = new EventEmitter<number>();
}
