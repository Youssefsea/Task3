import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TopDish } from './vendor.models';

@Component({
  selector: 'app-top-selling-dishes',
  standalone: true,
  imports: [CommonModule],
  template: `
    <section class="space-y-4">
      <h2 class="text-xl font-bold text-[#1A1A1A]">الأكثر مبيعًا</h2>

      @if (dishes.length === 0) {
        <div class="bg-white rounded-2xl shadow-sm p-8 text-center text-[#6B7280]">
          لا توجد بيانات مبيعات كافية بعد
        </div>
      } @else {
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          @for (dish of dishes; track dish.id) {
            <div class="bg-white rounded-2xl shadow-sm p-4 flex items-center gap-4 hover:shadow-lg transition-all">
              <div class="w-16 h-16 rounded-xl bg-[#F3F4F6] overflow-hidden flex-shrink-0 flex items-center justify-center">
                @if (dish.image) {
                  <img [src]="dish.image.split(',')[0].trim()" [alt]="dish.name" class="w-full h-full object-cover" />
                } @else {
                  <span class="text-2xl opacity-40">🍽️</span>
                }
              </div>
              <div class="flex-1 min-w-0">
                <h3 class="font-bold text-sm text-[#1A1A1A] truncate">{{ dish.name }}</h3>
                <p class="text-xs text-[#6B7280] mt-1">تم بيع {{ dish.soldCount || 0 }} مرة</p>
                <p class="text-sm font-bold text-[#E5A04D] mt-1">{{ (dish.revenue || 0).toLocaleString('ar-EG') }} ج.م</p>
              </div>
            </div>
          }
        </div>
      }
    </section>
  `,
})
export class TopSellingDishesComponent {
  @Input() dishes: TopDish[] = [];
}
