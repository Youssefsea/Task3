import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-empty-state',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="flex flex-col items-center justify-center py-16 px-6 text-center">

      <div
        class="w-24 h-24 rounded-full bg-[#FEF3E2] flex items-center justify-center text-5xl mb-6"
      >
        {{ emoji }}
      </div>

      <h2 class="text-xl font-bold text-[#1A1A1A] mb-2">
        {{ title }}
      </h2>

      <p class="text-[#6B7280] max-w-md leading-relaxed">
        {{ description }}
      </p>

    </div>
  `,
})
export class EmptyStateComponent {
  @Input() emoji = '🍽️';

  @Input() title = 'لا توجد أطباق';

  @Input() description =
    'لم يتم العثور على أي أطباق مطابقة لبحثك أو لا توجد أطباق متاحة حالياً.';
}
