import { Component, EventEmitter, Input, Output, signal } from '@angular/core';
import { CommonModule } from '@angular/common';


@Component({
  selector: 'app-dish-card',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div
      (click)="cardClick.emit()"
      [class]="'bg-white rounded-2xl sm:rounded-3xl overflow-hidden shadow-sm transition-all duration-300 mb-3 sm:mb-4 cursor-pointer border border-[#F3F4F6] ' +
        (isAvailable ? 'active:scale-[0.98] sm:hover:shadow-xl sm:hover:-translate-y-1 sm:hover:border-[#E5A04D]/20' : 'opacity-70')"
    >
      <div class="flex flex-row gap-4 h-36 sm:h-40 md:h-44">
        <div class="relative w-36 sm:w-40 md:w-44 flex-shrink-0">
          <img [src]="imageUrl" [alt]="dish.name" class="w-full h-full object-cover" loading="lazy" />

          @if (!isAvailable) {
            <div class="absolute inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center">
              <div class="bg-white/95 px-4 py-2 rounded-full shadow-lg">
                <span class="text-[#1A1A1A] text-xs sm:text-sm font-bold">غير متوفر</span>
              </div>
            </div>
          }

          @if (dish.is_featured) {
            <div class="absolute top-2.5 left-2.5 bg-gradient-to-r from-[#E5A04D] to-[#D4903D] px-2.5 py-1 rounded-full shadow-lg">
              <span class="text-white text-[10px] sm:text-[11px] font-bold tracking-wide">⭐ مميز</span>
            </div>
          }
        </div>

        <div class="flex-1 px-4 sm:px-5 md:px-6 py-3.5 sm:py-4 md:py-5 flex flex-col justify-between min-w-0">
          <div class="flex items-start justify-between gap-3 sm:gap-4">
            <div class="flex-1 min-w-0">
              <h3 class="text-base sm:text-lg md:text-xl font-bold text-[#1A1A1A] line-clamp-1 mb-2 leading-snug">
                {{ dish.name }}
              </h3>
              <p class="text-xs sm:text-sm md:text-base text-[#6B7280] line-clamp-2 leading-relaxed font-normal">
                {{ dish.description || 'وصف لذيذ للطبق' }}
              </p>
            </div>

            @if (isAvailable) {
              <div class="flex-shrink-0">
                @if (cartQuantity === 0) {
                  <button
                    type="button"
                    (click)="add($event)"
                    [disabled]="isAdding()"
                    class="w-9 h-9 sm:w-10 sm:h-10 md:w-11 md:h-11 bg-gradient-to-br from-[#E5A04D] to-[#D4903D] rounded-2xl flex items-center justify-center shadow-md hover:shadow-xl hover:scale-110 active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    @if (isAdding()) {
                      <div class="w-4 h-4 sm:w-5 sm:h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    } @else {
                      <span class="text-white text-xl font-bold leading-none">+</span>
                    }
                  </button>
                } @else {
                  <div class="flex items-center gap-1.5 bg-[#FEF3E2] rounded-2xl overflow-hidden shadow-md border border-[#E5A04D]/20">
                    <button
                      type="button"
                      (click)="decrease($event)"
                      class="w-8 sm:w-9 md:w-10 h-8 sm:h-9 md:h-10 flex items-center justify-center hover:bg-[#E5A04D]/15 active:bg-[#E5A04D]/25 transition-colors"
                    >
                      <span class="text-[#E5A04D] text-lg font-bold leading-none">−</span>
                    </button>
                    <span class="min-w-[24px] sm:min-w-[28px] text-center text-sm sm:text-base md:text-lg font-bold text-[#E5A04D]">
                      {{ cartQuantity }}
                    </span>
                    <button
                      type="button"
                      (click)="increase($event)"
                      class="w-8 sm:w-9 md:w-10 h-8 sm:h-9 md:h-10 flex items-center justify-center hover:bg-[#E5A04D]/15 active:bg-[#E5A04D]/25 transition-colors"
                    >
                      <span class="text-[#E5A04D] text-lg font-bold leading-none">+</span>
                    </button>
                  </div>
                }
              </div>
            }
          </div>

          <div class="flex items-center justify-between pt-3 border-t border-[#F3F4F6] mt-auto">
            <div class="flex items-baseline gap-1.5">
              <span class="text-lg sm:text-xl md:text-2xl font-bold text-[#E5A04D] tracking-tight">{{ dish.price }}</span>
              <span class="text-xs sm:text-sm text-[#E5A04D]/80 font-medium">ج.م</span>
            </div>

            @if (dish.preparation_time) {
              <div class="flex items-center gap-1.5 px-2.5 py-1 bg-[#F3F4F6] rounded-full">
                ⏱ <span class="text-[10px] sm:text-xs md:text-sm font-semibold text-[#6B7280]">{{ dish.preparation_time }} دقيقة</span>
              </div>
            }
          </div>
        </div>
      </div>
    </div>
  `,
})
export class DishCardComponent {
  @Input({ required: true }) dish!: any;
  @Input() cartQuantity = 0;
  @Output() addQty = new EventEmitter<{ dishId: number | string; qty: number }>();
  @Output() cardClick = new EventEmitter<void>();

  isAdding = signal(false);

  get imageUrl(): string {
    return this.dish.image?.split(',')[0]?.trim() || '/placeholder-dish.jpg';
  }

  get isAvailable(): boolean {
    return !!this.dish.isAvailable;
  }

  async add(e: Event): Promise<void> {
    e.stopPropagation();
    if (!this.isAvailable) return;
    this.isAdding.set(true);
    await new Promise((resolve) => setTimeout(resolve, 300));
    this.addQty.emit({ dishId: this.dish.id, qty: this.cartQuantity + 1 });
    this.isAdding.set(false);
  }

  increase(e: Event): void {
    e.stopPropagation();
    this.addQty.emit({ dishId: this.dish.id, qty: this.cartQuantity + 1 });
  }

  decrease(e: Event): void {
    e.stopPropagation();
    if (this.cartQuantity > 0) {
      this.addQty.emit({ dishId: this.dish.id, qty: this.cartQuantity - 1 });
    }
  }
}
