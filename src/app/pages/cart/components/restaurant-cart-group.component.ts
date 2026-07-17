import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DishItemComponent } from './dish-item.component';
import { OrderTypeSelectorComponent } from './order-type-selector.component';
import { RestaurantCart } from '../models/cart.model';

@Component({  
  selector: 'app-restaurant-cart-group',
  standalone: true,
  imports: [CommonModule, DishItemComponent, OrderTypeSelectorComponent],
  template: `
    <div class="bg-white rounded-2xl mb-5 shadow-[0_2px_12px_rgba(0,0,0,0.06)] overflow-hidden">
      <div class="p-4 border-b border-[#F3F4F6] bg-[#FAFAFA] flex items-center justify-between">
        <div class="flex items-center gap-3">
          <div class="w-12 h-12 rounded-xl border-2 border-[#E5E7EB] overflow-hidden bg-[#E5A04D] flex items-center justify-center">
            <span class="text-white text-[20px] font-bold">{{ firstLetter }}</span>
          </div>

          <div class="min-w-0">
            <div class="text-[16px] font-semibold text-[#1A1A1A] truncate max-w-[180px] sm:max-w-[240px]">
              {{ restaurant.restaurantName }}
            </div>
            <div class="h-2"></div>
            <div class="text-[12px] text-[#9CA3AF] flex items-center gap-1 min-w-0">
              <span>📍</span>
              <span class="truncate">{{ restaurant.restaurantLocation || 'غير محدد' }}</span>
            </div>
          </div>
        </div>

        <div class="bg-[#FEF3E2] text-[#E5A04D] px-3 py-1.5 rounded-2xl text-[12px] font-semibold">
          طلب {{ orderNumber }}
        </div>
      </div>
      <div class="h-2"></div>

      @if (restaurant.is_open === 0) {
        <div class="bg-[#FEE2E2] border-b border-[#FECACA] p-3 flex gap-2.5">
          <span class="text-[#EF4444] shrink-0 mt-0.5">⚠️</span>
          <span class="text-[13px] text-[#991B1B]">هذا المطعم مغلق حالياً ولا يمكن إتمام الطلب.</span>
        </div>
      }

      @if (restaurant.isOutsideDeliveryRadius) {
        <div class="bg-[#FEF3C7] border-b border-[#FDE68A] p-3 flex gap-2.5">
          <span class="text-[#D97706] shrink-0 mt-0.5">⚠️</span>
          <span class="text-[13px] text-[#92400E]">
            موقعك خارج نطاق التوصيل
            @if (restaurant.distanceKm > 0) {
              <span> — المسافة {{ restaurant.distanceKm.toFixed(1) }} كم</span>
            }
            @if (restaurant.allowed_radius_km) {
              <span> (الحد {{ restaurant.allowed_radius_km.toFixed(1) }} كم)</span>
            }
          </span>
        </div>
      }

      <div>
        @for (dish of restaurant.dishes; track dish.dishId; let last = $last) {
          <app-dish-item
            [dish]="dish"
            [isLast]="last"
            (quantityChange)="quantityChange.emit({ dishId: dish.dishId, quantity: $event })"
            (remove)="removeDish.emit(dish.dishId)"
          ></app-dish-item>
        }
      </div>

      <div class="px-4 pb-4">
        <app-order-type-selector
          [orderType]="restaurant.orderType"
          [canReserve]="!!restaurant.can_reserve"
          [reservationDate]="restaurant.reservationDate"
          [reservationTime]="restaurant.reservationTime"
          (orderTypeChange)="orderTypeChange.emit($event)"
          (reservationDateChange)="reservationDateChange.emit($event)"
          (reservationTimeChange)="reservationTimeChange.emit($event)"
        ></app-order-type-selector>
      </div>

      <div class="bg-[#FAFAFA] p-4 border-t border-[#F3F4F6]">
        <div class="space-y-2.5">
          <div class="flex justify-between text-[14px]">
            <span class="text-[#6B7280]">المجموع الفرعي</span>
            <span class="text-[#1A1A1A]">{{ restaurant.totalPrice }} ج.م</span>
          </div>

          @if (restaurant.distanceKm > 0) {
            <div class="flex justify-between text-[14px]">
              <span class="text-[#6B7280]">المسافة من موقعك</span>
              <span class="text-[#E5A04D] font-medium">{{ restaurant.distanceKm.toFixed(1) }} كم</span>
            </div>
          }

          <div class="flex justify-between text-[14px]">
            <span class="text-[#6B7280]">رسوم التوصيل</span>
            <span class="text-[#1A1A1A]">
              @if (restaurant.calculatedDeliveryFee > 0) {
                {{ restaurant.calculatedDeliveryFee.toFixed(2) }} ج.م
              } @else if (restaurant.distanceKm > 0) {
                - ج.م
              } @else {
                {{ restaurant.delivery_fees }} ج.م/كم (حدد موقعك)
              }
            </span>
          </div>
          <div class="flex justify-between text-[14px]">
            <span class="text-[#6B7280]">عدد الأصناف</span>
            <span class="text-[#1A1A1A]">{{ restaurant.totalItems }} أصناف</span>
          </div>

          <div class="bg-[#FEF3E2] rounded-[10px] p-3 mt-1.5 flex justify-between items-center">
            <span class="text-[15px] font-semibold text-[#1A1A1A]">إجمالي هذا الطلب</span>
            <span class="text-[18px] font-bold text-[#E5A04D]">
              {{ (restaurant.totalPrice + (restaurant.calculatedDeliveryFee || 0)).toFixed(2) }} ج.م
            </span>
          </div>
        </div>
      </div>
    </div>
  `,
})
export class RestaurantCartGroupComponent {
  @Input() restaurant!: RestaurantCart;
  @Input() orderNumber = 1;

  @Output() quantityChange = new EventEmitter<{ dishId: number; quantity: number }>();
  @Output() removeDish = new EventEmitter<number>();
  @Output() orderTypeChange = new EventEmitter<'instant' | 'reservation'>();
  @Output() reservationDateChange = new EventEmitter<string>();
  @Output() reservationTimeChange = new EventEmitter<string>();

  get firstLetter(): string {
    return this.restaurant.restaurantName?.charAt(0) || '🍕';
  }
}
