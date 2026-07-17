import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

import { getFirstImage } from './utils';

@Component({
  selector: 'app-restaurant-card',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <a
      [routerLink]="['/restaurant', restaurant.restaurant_name]"
      class="group block bg-white rounded-[16px] overflow-hidden border border-gray-100 hover:shadow-xl hover:-translate-y-1 transition-all duration-300"
    >
      <!-- Cover Image -->
      <div class="relative h-36 sm:h-40 bg-gradient-to-br from-orange-100 to-red-50 overflow-hidden">
        @if (coverImage && !coverImage.includes('undefined')) {
          <img
            [src]="coverImage"
            [alt]="restaurant.restaurant_name"
            class="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
        } @else {
          <div class="w-full h-full flex items-center justify-center">
            <span class="text-5xl opacity-30">🍽️</span>
          </div>
        }

        <div class="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent"></div>

        <!-- Badges -->
        <div class="absolute top-3 right-3 flex gap-1.5">
          @if (isNearby) {
            <span class="px-2 py-0.5 rounded-full bg-emerald-500/90 text-white text-[10px] font-bold backdrop-blur-sm">
              📍 قريب
            </span>
          }
          @if (restaurant.can_deliver) {
            <span class="px-2 py-0.5 rounded-full bg-white/90 text-[#1A1A2E] text-[10px] font-bold backdrop-blur-sm">
              🚗 توصيل
            </span>
          }
        </div>

        <!-- Dish previews -->
        @if (dishes.length > 1) {
          <div class="absolute bottom-3 left-3 flex -space-x-2">
            @for (dish of dishes.slice(0, 3); track dish.name; let i = $index) {
              @if (getFirstImage(dish.image); as img) {
                <div class="w-8 h-8 rounded-full border-2 border-white overflow-hidden bg-white" [style.z-index]="3 - i">
                  <img [src]="img" alt="" class="w-full h-full object-cover" />
                </div>
              }
            }
            @if (dishes.length > 3) {
              <div class="w-8 h-8 rounded-full border-2 border-white bg-[#FF6B35] flex items-center justify-center text-white text-[9px] font-bold">
                +{{ dishes.length - 3 }}
              </div>
            }
          </div>
        }
      </div>

      <!-- Info -->
      <div class="p-4">
        <h3 class="text-base font-bold text-[#1A1A2E] mb-2 line-clamp-1">
          {{ restaurant.restaurant_name }}
        </h3>

        @if (restaurant.location) {
          <div class="flex items-center gap-1 text-sm text-[#6B7280] mb-3">
            <svg class="w-4 h-4 flex-shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M12 22s8-4.5 8-11a8 8 0 1 0-16 0c0 6.5 8 11 8 11z" />
              <circle cx="12" cy="11" r="3" />
            </svg>
            <span class="line-clamp-1">{{ restaurant.location }}</span>
          </div>
        }

        <div class="flex items-center justify-between">
          <div class="flex items-center gap-2">
            @if (dishes.length > 0) {
              <span class="text-xs text-[#6B7280] bg-gray-100 px-2 py-1 rounded-full">
                {{ dishes.length }} صنف
              </span>
            }
            @if (restaurant.can_reserve) {
              <span class="text-xs text-blue-600 bg-blue-50 px-2 py-1 rounded-full">حجز</span>
            }
          </div>
          
        </div>
      </div>
    </a>
  `,
})
export class RestaurantCardComponent {
  @Input({ required: true }) restaurant!: any;
  @Input() dishes: any[] = [];
  @Input() isNearby = false;

  getFirstImage = getFirstImage;

  get coverImage(): string {
    return this.restaurant.image || (this.dishes.length > 0 ? getFirstImage(this.dishes[0]?.image) : '');
  }
}
