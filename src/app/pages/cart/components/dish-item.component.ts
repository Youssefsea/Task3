import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CartDish } from '../models/cart.model';

@Component({
  selector: 'app-dish-item',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="p-4 flex gap-3.5" [ngClass]="{ 'border-b border-[#F3F4F6]': !isLast }">
      <div class="w-[70px] h-[70px] rounded-[10px] overflow-hidden shrink-0 bg-gray-100 relative">
        <img [src]="imageUrl" [alt]="dish.dishName" class="w-full h-full object-cover" />
      </div>

      <div class="flex-1 flex flex-col">
        <div class="flex justify-between items-start gap-2">
          <h3 class="text-[15px] font-medium text-[#1A1A1A] line-clamp-1">{{ dish.dishName }}</h3>
          <span class="text-[16px] font-semibold text-[#E5A04D] whitespace-nowrap">{{ dish.subtotal }} ج.م</span>
        </div>

        <p class="text-[12px] text-[#9CA3AF] mt-1 line-clamp-1">{{ dish.description }}</p>

        <div class="flex justify-between items-center mt-3">
          <div class="flex items-center bg-[#F3F4F6] rounded-[10px] h-9 overflow-hidden">
            <button
              (click)="quantityChange.emit(dish.quantity - 1)"
              [disabled]="dish.quantity <= 1"
              class="w-9 h-9 flex items-center justify-center hover:bg-[#E5E7EB] transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <span class="text-[#6B7280]">−</span>
            </button>

            <div class="w-10 text-center text-[16px] font-bold text-[#1A1A1A]">{{ dish.quantity }}</div>

            <button
              (click)="quantityChange.emit(dish.quantity + 1)"
              class="w-9 h-9 flex items-center justify-center hover:bg-[#E5E7EB] transition-colors"
            >
              <span class="text-[#6B7280]">+</span>
            </button>
          </div>

          <button
            (click)="remove.emit()"
            class="flex items-center gap-1 text-[#EF4444] text-[13px] hover:bg-[#FEE2E2] px-3 py-2 rounded-lg transition-colors"
          >
            <span>🗑️</span>
            <span>حذف</span>
          </button>
        </div>
      </div>
    </div>
  `,
})
export class DishItemComponent {
  private _dish!: CartDish;

  @Input()
  set dish(value: CartDish) {
    this._dish = value;
    this.imageUrl = value.image?.split(',')[0]?.trim() || '/placeholder-dish.jpg';
  }
  get dish(): CartDish {
    return this._dish;
  }

  @Input() isLast = false;
  @Output() quantityChange = new EventEmitter<number>();
  @Output() remove = new EventEmitter<void>();

  imageUrl = '/placeholder-dish.jpg';
}
