import { Component, EventEmitter, Input, OnDestroy, OnInit, Output, signal } from '@angular/core';
import { CommonModule } from '@angular/common';


@Component({
  selector: 'app-restaurant-header',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="relative h-50 sm:h-60 md:h-72 lg:h-80 overflow-visible">
      <img
        [src]="coverImage || '/placeholder-restaurant.jpg'"
        [alt]="restaurant.restaurant_name"
        class="absolute inset-0 w-full h-full object-cover"
      />
      <div class="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-black/10"></div>

      <div
        [class]="'fixed top-4 left-1 right-1 z-50 transition-all duration-300 ' + (isHeaderScrolled() ? 'bg-white shadow-md' : 'bg-transparent')"
      >
        <div class="flex items-center justify-between px-3 sm:px-4 md:px-5 py-2.5 sm:py-3 md:py-4">
          <button
            type="button"
            (click)="goBack.emit()"
            [class]="'w-8 h-8 sm:w-9 sm:h-9 md:w-10 md:h-10 rounded-full flex items-center justify-center shadow-md transition-colors ' +
              (isHeaderScrolled() ? 'bg-[#F3F4F6] text-[#1A1A1A]' : 'bg-white/90 backdrop-blur-sm text-[#1A1A1A]')"
          >‹</button>

          @if (isHeaderScrolled()) {
            <h1 class="text-sm sm:text-base md:text-lg font-bold text-[#1A1A1A] flex-1 mx-3 sm:mx-4 truncate">
              {{ restaurant.restaurant_name }}
            </h1>
          }

          <div class="flex items-center gap-1.5 sm:gap-2 md:gap-3">
            <button
              type="button"
              (click)="share()"
              [class]="'w-8 h-8 sm:w-9 sm:h-9 md:w-10 md:h-10 rounded-full flex items-center justify-center shadow-md transition-colors ' +
                (isHeaderScrolled() ? 'bg-[#F3F4F6] text-[#1A1A1A]' : 'bg-white/90 backdrop-blur-sm text-[#1A1A1A]')"
            >⤴</button>
          </div>
        </div>
      </div>
    </div>

    <div class="relative">
      <div class="absolute -top-18 sm:-top-10 md:-top-27 right-3 sm:right-5 md:right-5 z-20 flex items-end gap-1 sm:gap-3">
        <div class="w-16 h-16 sm:w-20 sm:h-20 md:w-24 md:h-24 bg-white rounded-xl sm:rounded-2xl md:rounded-3xl border-3 sm:border-4 border-white shadow-lg flex items-center justify-center overflow-hidden flex-shrink-0">
          @if (restaurant.logo) {
            <img [src]="restaurant.logo" [alt]="restaurant.restaurant_name" class="w-full h-full object-cover" />
          } @else {
            <span class="text-2xl sm:text-3xl md:text-4xl font-bold bg-gradient-to-br from-[#E5A04D] to-[#D4903D] bg-clip-text text-transparent">
              {{ restaurant.restaurant_name?.charAt(0) }}
            </span>
          }
        </div>

        <div
          [class]="'px-2.5 sm:px-3 py-1 sm:py-1.5 mb-2 sm:mb-3 rounded-full text-[10px] sm:text-xs md:text-[13px] font-semibold shadow-md whitespace-nowrap ' +
            (isOpen ? 'bg-[#D1FAE5] text-[#10B981]' : 'bg-[#FEE2E2] text-[#EF4444]')"
        >
          @if (isOpen) {
            <span class="flex items-center gap-1">
              <span class="w-1.5 h-1.5 bg-[#10B981] rounded-full animate-pulse"></span>
              مفتوح الآن
            </span>
          } @else {
            مغلق
          }
        </div>
      </div>

      <div class="h-2"></div>

      <div class="bg-white -mt-4 sm:-mt-5 rounded-t-2xl sm:rounded-t-3xl relative z-10 pt-12 sm:pt-14 md:pt-16 pb-4 sm:pb-5 px-4 sm:px-5 md:px-6 pr-24 sm:pr-28 md:pr-32">
        <h1 class="text-lg sm:text-xl md:text-2xl font-bold text-[#1A1A1A] mb-1.5 sm:mb-2">
          {{ restaurant.restaurant_name }}
        </h1>
        <div class="h-2"></div>

        <div class="flex items-center gap-2 sm:gap-3 mb-2 sm:mb-3 flex-wrap">
          <span class="text-xs sm:text-sm md:text-base text-[#6B7280]">🍕 مطعم</span>
        </div>
        <div class="h-2"></div>

        <div class="flex flex-wrap gap-1.5 sm:gap-2 mb-3 sm:mb-4">
          <div class="h-2"></div>

          @if (restaurant.location) {
            <div class="flex items-center gap-1 sm:gap-1.5 px-2 sm:px-3 py-1 sm:py-1.5 bg-[#F3F4F6] rounded-full text-[10px] sm:text-xs md:text-[13px] text-[#6B7280]">
              📍 <span class="truncate max-w-[120px] sm:max-w-[150px]">{{ restaurant.location }}</span>
            </div>
          }
          @if (restaurant.open_time && restaurant.close_time) {
            <div class="flex items-center gap-1 sm:gap-1.5 px-2 sm:px-3 py-1 sm:py-1.5 bg-[#F3F4F6] rounded-full text-[10px] sm:text-xs md:text-[13px] text-[#6B7280]">
              ⏱ <span>{{ restaurant.open_time }} - {{ restaurant.close_time }}</span>
            </div>
          }
          @if (canReserve) {
            <div class="flex items-center gap-1 sm:gap-1.5 px-2 sm:px-3 py-1 sm:py-1.5 bg-[#EDE9FE] text-[#8B5CF6] rounded-full text-[10px] sm:text-xs md:text-[13px] font-medium">
              📅 <span>يقبل الحجز</span>
            </div>
          }
        </div>

        @if (restaurant.description) {
          <div class="mb-3 sm:mb-4">
            <p [class]="'text-xs sm:text-sm md:text-base text-[#6B7280] leading-relaxed ' + (showFullDescription() ? '' : 'line-clamp-2')">
              {{ restaurant.description }}
            </p>
            @if (restaurant.description.length > 100) {
              <button
                type="button"
                (click)="showFullDescription.set(!showFullDescription())"
                class="text-xs sm:text-sm text-[#E5A04D] font-medium mt-1 hover:underline"
              >
                {{ showFullDescription() ? 'إخفاء' : '...المزيد' }}
              </button>
            }
          </div>
        }
        <div class="h-2"></div>

        <div class="flex gap-2 sm:gap-3 pt-3 sm:pt-4 border-t border-[#F3F4F6]">


          @if (canReserve) {
            <span class="flex-1 h-9 sm:h-10 md:h-11 flex items-center justify-center gap-1.5 sm:gap-2 bg-[#EDE9FE] text-[#8B5CF6] rounded-lg sm:rounded-xl md:rounded-2xl">
              📅 <span class="text-xs sm:text-sm md:text-base font-semibold">يقبل الحجوزات</span>
            </span>
          }

          @if(canDeliver) {
            <span class="flex-1 h-9 sm:h-10 md:h-11 flex items-center justify-center gap-1.5 sm:gap-2 bg-[#F3F4F6] text-[#1A1A1A] rounded-lg sm:rounded-xl md:rounded-2xl">
              🚚 <span class="text-xs sm:text-sm md:text-base font-semibold">يقبل التوصيل</span>
            </span>
          }
        </div>
      </div>
    </div>
  `,
})
export class RestaurantHeaderComponent implements OnInit, OnDestroy {
  @Input({ required: true }) restaurant!: any;
  @Input() coverImage = '';
  @Output() goBack = new EventEmitter<void>();

  isHeaderScrolled = signal(false);
  showFullDescription = signal(false);

  private scrollHandler = () => this.isHeaderScrolled.set(window.scrollY > 50);

  get isOpen(): boolean {
    return !!this.restaurant.is_open;
  }

  get canReserve(): boolean {
    return !!this.restaurant.can_reserve;
  }

  get canDeliver(): boolean {
    return !!this.restaurant.can_deliver;
  }
  ngOnInit(): void {
    window.addEventListener('scroll', this.scrollHandler);
  }

  ngOnDestroy(): void {
    window.removeEventListener('scroll', this.scrollHandler);
  }

  async share(): Promise<void> {
    if ((navigator as any).share) {
      try {
        await (navigator as any).share({
          title: this.restaurant.restaurant_name,
          text: this.restaurant.description,
          url: window.location.href,
        });
      } catch {
        // المستخدم قفل نافذة المشاركة — نتجاهل
      }
    }
  }

  call(): void {
    if (this.restaurant.phone) {
      window.location.href = `tel:${this.restaurant.phone}`;
    }
  }
}
