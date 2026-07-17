import { Component, EventEmitter, Input, OnChanges, OnDestroy, Output, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Dish } from './vendor.models';

const categoryColors: Record<string, { bg: string; text: string }> = {
  'مقبلات': { bg: '#DBEAFE', text: '#2563EB' },
  'أطباق رئيسية': { bg: '#FEF3E2', text: '#D97706' },
  'بيتزا': { bg: '#FEE2E2', text: '#DC2626' },
  'برجر': { bg: '#FEF9C3', text: '#B45309' },
  'مشروبات': { bg: '#CFFAFE', text: '#0891B2' },
  'حلويات': { bg: '#FCE7F3', text: '#DB2777' },
  'سلطات': { bg: '#D1FAE5', text: '#059669' },
  'مشويات': { bg: '#EDE9FE', text: '#7C3AED' },
  'سندويتشات': { bg: '#FFEDD5', text: '#C2410C' },
  'شوربات': { bg: '#FEF3C7', text: '#B45309' },
};

@Component({
  selector: 'app-admin-dish-card',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div
      dir="rtl"
      class="group relative flex flex-col bg-white rounded-2xl overflow-hidden border border-[#F0F0F0]
        shadow-[0_2px_8px_rgba(0,0,0,0.06)] hover:shadow-[0_8px_24px_rgba(0,0,0,0.10)]
        hover:-translate-y-1 transition-all duration-250 ease-out cursor-default"
    >
      <div class="relative w-full h-44 bg-[#F5F5F5] overflow-hidden">
        @if (images.length > 0) {
          <img
            [src]="images[currentImageIndex()] || images[0]"
            [alt]="dish.name"
            class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-400 ease-out"
          />
        } @else {
          <div class="w-full h-full flex items-center justify-center">
            <span class="text-6xl opacity-30">🍽️</span>
          </div>
        }

        <div class="absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-transparent pointer-events-none"></div>

        @if (images.length > 1) {
          <div class="absolute bottom-2.5 left-1/2 -translate-x-1/2 flex gap-1.5 z-10">
            @for (img of images.slice(0, 4); track $index) {
              <div
                [class]="'rounded-full transition-all duration-300 ' +
                  ($index === currentImageIndex() ? 'w-4 h-1.5 bg-white' : 'w-1.5 h-1.5 bg-white/50')"
              ></div>
            }
          </div>
        }

        <span
          [class]="'absolute top-2.5 right-2.5 z-10 px-2.5 py-1 rounded-full text-[11px] font-semibold tracking-wide backdrop-blur-sm ' +
(dish.isAvailable
  ? 'bg-emerald-500/90 text-white'
  : 'bg-red-500/90 text-white')"
        >
        متاحة
        </span>
      </div>


        <span
          class="absolute top-2.5 left-2.5 z-10 px-2.5 py-1 rounded-full text-[11px] font-semibold backdrop-blur-sm"
          [style.backgroundColor]="categoryStyle.bg"
          [style.color]="categoryStyle.text"
        >
          {{ dish.category }}
        </span>
      </div>

      <div class="flex flex-col flex-1 px-4 pt-3.5 pb-3 gap-1.5">
        <h3 class="text-[15px] font-bold text-[#111827] leading-snug line-clamp-1">{{ dish.name }}</h3>

        <p class="text-[13px] text-[#6B7280] leading-relaxed line-clamp-2 min-h-[2.6rem]">
          {{ dish.description }}
        </p>

        <div class="flex items-center justify-between mt-1">
          <span class="text-[20px] font-extrabold text-[#E5A04D] leading-none">
            {{ dish.price.toLocaleString('ar-EG') }}
            <span class="text-[13px] font-medium text-[#9CA3AF] mr-1">ج.م</span>
          </span>

          <div class="flex items-center gap-1 text-[#9CA3AF]">
            <span class="text-[13px]">⏱</span>
            <span class="text-[12px]">{{ dish.preparationTime }} دقيقة</span>
          </div>
        </div>
      </div>

      <div class="border-t border-[#F3F4F6] px-4 py-2.5 flex items-center justify-between">
        <button
          (click)="handleToggle()"
          [disabled]="isToggling()"
          [attr.aria-label]="dish.isAvailable ? 'إيقاف الطبق' : 'تفعيل الطبق'"
          [class]="'flex items-center gap-2 ' + (isToggling() ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer')"
        >
          <div [class]="'relative w-10 h-5 rounded-full transition-colors duration-200 bg-emerald-500 ' ">
            <div
              [class]="'absolute top-0.5 w-4 h-4 bg-white rounded-full shadow-[0_1px_3px_rgba(0,0,0,0.2)] transition-all duration-200 ' +
                (dish.isAvailable ? 'right-0.5' : 'left-0.5')"
            ></div>
          </div>
          <span class="text-[12px] text-[#6B7280]">: 'متاح' </span>
        </button>

        <div class="flex items-center gap-1.5">
          <button
            (click)="onEdit.emit(dish)"
            aria-label="تعديل الطبق"
            class="w-8 h-8 flex items-center justify-center rounded-lg bg-[#F9FAFB] hover:bg-[#E5A04D] border border-[#E5E7EB] hover:border-[#E5A04D] transition-all duration-150 group/edit"
          >
            <span class="text-[#6B7280] group-hover/edit:text-white text-sm">✏️</span>
          </button>

          <button
            (click)="onDelete.emit(dish)"
            aria-label="حذف الطبق"
            class="w-8 h-8 flex items-center justify-center rounded-lg bg-[#FEF2F2] hover:bg-[#EF4444] border border-[#FECACA] hover:border-[#EF4444] transition-all duration-150 group/del"
          >
            <span class="text-[#EF4444] group-hover/del:text-white text-sm">🗑️</span>
          </button>
        </div>
      </div>
  `,
})
export class AdminDishCardComponent implements OnChanges, OnDestroy {
  @Input({ required: true }) dish!: Dish;
  @Output() onEdit = new EventEmitter<Dish>();
  @Output() onDelete = new EventEmitter<Dish>();
  @Output() onToggleAvailability = new EventEmitter<{ dishId: string; isAvailable: boolean }>();

  isToggling = signal(false);
  currentImageIndex = signal(0);
  images: string[] = [];
  categoryStyle = categoryColors['أطباق رئيسية'];

  private intervalId?: ReturnType<typeof setInterval>;

  ngOnChanges(): void {
    this.images = this.dish?.image ? this.dish.image.split(',') : [];
    this.categoryStyle = categoryColors[this.dish?.category] ?? categoryColors['أطباق رئيسية'];

    if (this.intervalId) clearInterval(this.intervalId);
    this.currentImageIndex.set(0);

    if (this.images.length > 1) {
      this.intervalId = setInterval(() => {
        this.currentImageIndex.set((this.currentImageIndex() + 1) % this.images.length);
      }, 3000);
    }
  }

  ngOnDestroy(): void {
    if (this.intervalId) clearInterval(this.intervalId);
  }

  async handleToggle(): Promise<void> {
    this.isToggling.set(true);
    this.onToggleAvailability.emit({ dishId: String(this.dish.id), isAvailable: !this.dish.isAvailable });
    this.isToggling.set(false);
  }
}
