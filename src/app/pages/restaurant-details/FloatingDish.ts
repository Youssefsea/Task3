import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-floating-cart-bar',
  standalone: true,
  imports: [CommonModule],
  template: `
    @if (itemCount > 0) {
      <div class="fixed bottom-20 md:bottom-6 left-4 right-4 z-40">
        <button
          type="button"
          (click)="onViewCart.emit()"
          class="w-full max-w-xl mx-auto flex items-center justify-between px-5 py-3.5 rounded-2xl bg-gradient-to-r from-[#E63946] to-[#FF6B35] text-white shadow-2xl shadow-orange-500/30"
        >
          <div class="flex items-center gap-2">
            <div class="w-7 h-7 bg-white/20 rounded-lg flex items-center justify-center text-xs font-bold">
              {{ itemCount }}
            </div>
            <span class="text-sm font-semibold">السلة</span>
          </div>
          <span class="text-sm font-bold">{{ totalPrice }} ج.م</span>
          <span class="text-lg">‹</span>
        </button>
      </div>
    }
  `,
})
export class FloatingCartBarComponent {
  @Input() itemCount = 0;
  @Input() totalPrice = 0;
  @Output() onViewCart = new EventEmitter<void>();
}
