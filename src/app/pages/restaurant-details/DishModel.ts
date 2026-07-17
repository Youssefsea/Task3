import { Component, EventEmitter, Input, OnChanges, Output, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';


@Component({
  selector: 'app-dish-detail-modal',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    @if (isOpen && dish) {
      <div class="fixed inset-0 z-[200] flex items-end sm:items-center justify-center" (click)="onBackdropClick($event)">
        <div class="absolute inset-0 bg-black/50 backdrop-blur-sm"></div>

        <div class="relative bg-white w-full max-w-lg max-h-[90vh] sm:max-h-[85vh] overflow-y-auto rounded-t-3xl sm:rounded-2xl shadow-2xl">
          <div class="sm:hidden sticky top-0 bg-white pt-3 pb-2 flex justify-center z-10">
            <div class="w-10 h-1 bg-[#E5E7EB] rounded-full"></div>
          </div>

          <button
            type="button"
            (click)="onClose.emit()"
            class="absolute top-4 left-4 sm:top-5 sm:left-5 z-20 w-8 h-8 sm:w-9 sm:h-9 bg-black/50 backdrop-blur-sm text-white rounded-full flex items-center justify-center hover:bg-black/70 transition-colors"
          >✕</button>

          <div class="h-2"></div>
          <div class="relative h-56 sm:h-64 md:h-72 bg-[#F3F4F6]">
            <img [src]="currentImage" [alt]="dish.name" class="w-full h-full object-cover" />

            @if (images.length > 1) {
              <div class="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-1.5">
                @for (img of images; track $index) {
                  <button
                    type="button"
                    (click)="currentImageIndex.set($index)"
                    [class]="'h-1.5 rounded-full transition-all ' + (currentImageIndex() === $index ? 'w-6 bg-white' : 'w-1.5 bg-white/50')"
                  ></button>
                }
              </div>
            }
          </div>
          <div class="h-2"></div>

          <div class="p-4 sm:p-5 md:p-6">
            <h2 class="text-lg sm:text-xl md:text-2xl font-bold text-[#1A1A1A] mb-2">{{ dish.name }}</h2>
            <div class="h-2"></div>

            @if (dish.category) {
              <div class="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1 sm:py-1.5 bg-[#FEF3E2] text-[#E5A04D] rounded-full text-[10px] sm:text-xs md:text-sm font-medium mb-3 sm:mb-4">
                <span>🍕</span><span>{{ dish.category }}</span>
              </div>
            }
            <div class="h-2"></div>

            @if (dish.description) {
              <p class="text-xs sm:text-sm md:text-base text-[#6B7280] leading-relaxed mb-3 sm:mb-4">{{ dish.description }}</p>
            }
            <div class="h-2"></div>

            @if (dish.preparation_time) {
              <div class="flex items-center gap-4 sm:gap-6 text-xs sm:text-sm text-[#9CA3AF] mb-4 sm:mb-6">
                <div class="flex items-center gap-1 sm:gap-1.5">
                  ⏱ <span>{{ dish.preparation_time }} دقيقة</span>
                </div>
              </div>
            }
            <div class="h-2"></div>

            <div class="border-t border-[#F3F4F6] my-4 sm:my-5"></div>
          </div>

          <div class="sticky bottom-0 bg-white border-t border-[#E5E7EB] p-3 sm:p-4 md:p-5 shadow-[0_-4px_12px_rgba(0,0,0,0.05)]">
            <div class="flex items-center gap-2 sm:gap-3 md:gap-4">
              <div class="h-2"></div>

              <div class="flex items-center bg-[#F3F4F6] rounded-xl overflow-hidden">
                <button
                  type="button"
                  (click)="quantity.set(Math.max(1, quantity() - 1))"
                  [disabled]="quantity() <= 1"
                  class="w-9 h-9 sm:w-10 sm:h-10 md:w-11 md:h-11 flex items-center justify-center active:bg-[#E5E7EB] transition-colors disabled:opacity-50"
                >−</button>
                <div class="w-9 sm:w-10 md:w-11 text-center">
                  <span class="text-base sm:text-lg font-bold text-[#1A1A1A]">{{ quantity() }}</span>
                </div>
                <button
                  type="button"
                  (click)="quantity.set(quantity() + 1)"
                  class="w-9 h-9 sm:w-10 sm:h-10 md:w-11 md:h-11 flex items-center justify-center active:bg-[#E5E7EB] transition-colors"
                >+</button>
              </div>

              <button
                type="button"
                (click)="confirm()"
                [disabled]="isAdding() || !dish.is_available"
                class="flex-1 h-10 sm:h-11 md:h-12 bg-[#E5A04D] hover:bg-[#D4903D] text-white rounded-xl sm:rounded-2xl font-bold text-xs sm:text-sm md:text-base shadow-lg shadow-[#E5A04D]/30 active:scale-[0.98] transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-1.5 sm:gap-2"
              >
                @if (isAdding()) {
                  <div class="w-4 h-4 sm:w-5 sm:h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  <span>جاري الإضافة...</span>
                } @else {
                  <span>إضافة للسلة</span><span>•</span><span>{{ totalPrice }} ج.م</span>
                }
              </button>
            </div>
          </div>
          <div class="h-4"></div>
        </div>
      </div>
    }
  `,
})
export class DishDetailModalComponent implements OnChanges {
  @Input() dish: any | null = null;
  @Input() isOpen = false;
  @Input() initialQty = 1;
  @Output() onClose = new EventEmitter<void>();
  @Output() onAdd = new EventEmitter<{ dishId: number | string; qty: number; notes?: string }>();

  quantity = signal(1);
  notes = signal('');
  currentImageIndex = signal(0);
  isAdding = signal(false);
  Math = Math;

  ngOnChanges(): void {
    this.quantity.set(this.initialQty || 1);
    this.notes.set('');
    this.currentImageIndex.set(0);
  }

  get images(): string[] {
    return this.dish?.image?.split(',').map((s: string) => s.trim()).filter(Boolean) || [];
  }

  get currentImage(): string {
    return this.images[this.currentImageIndex()] || '/placeholder-dish.jpg';
  }

  get totalPrice(): number {
    return (this.dish?.price || 0) * this.quantity();
  }

  onBackdropClick(e: MouseEvent): void {
    if (e.target === e.currentTarget) this.onClose.emit();
  }

  async confirm(): Promise<void> {
    if (!this.dish) return;
    this.isAdding.set(true);
    await new Promise((resolve) => setTimeout(resolve, 500));
    this.onAdd.emit({ dishId: this.dish.id, qty: this.quantity(), notes: this.notes() });
    this.isAdding.set(false);
    this.onClose.emit();
  }
}
