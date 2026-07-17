import { Component, EventEmitter, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
@Component({
  selector: 'app-quick-actions-panel',
  standalone: true,
  imports: [CommonModule],
  template: `
    <section class="space-y-4">
      <h2 class="text-xl font-bold text-[#1A1A1A]">إجراءات سريعة</h2>
      <div class="grid grid-cols-1 sm:grid-cols-3 gap-4"><a
(click)="openDishes.emit()"
class="bg-white rounded-2xl p-5 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all flex items-center gap-3"
>
  <span class="w-11 h-11 rounded-full bg-[#FEF3E2] text-[#E5A04D] flex items-center justify-center text-xl">🍽️</span>
  <span class="font-semibold text-sm text-[#1A1A1A]">إدارة قائمة الطعام</span>

</a>

<a
href="/vendor/settings"
class="bg-white rounded-2xl p-5 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all flex items-center gap-3"
>
  <span class="w-11 h-11 rounded-full bg-[#FEF3E2] text-[#E5A04D] flex items-center justify-center text-xl">⚙️</span>
  <span class="font-semibold text-sm text-[#1A1A1A]">إعدادات المطعم</span>

</a>

      </div>


    </section>
  `,
})
export class QuickActionsPanelComponent
{
    @Output() openDishes = new EventEmitter<void>();
}
