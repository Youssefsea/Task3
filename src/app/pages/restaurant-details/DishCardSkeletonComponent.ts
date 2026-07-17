import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-dish-card-skeleton',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div
      class="bg-white rounded-2xl sm:rounded-3xl overflow-hidden shadow-sm border border-[#F3F4F6] mb-3 sm:mb-4 animate-pulse"
    >
      <div class="flex flex-row gap-4 h-36 sm:h-40 md:h-44">
        <div class="w-36 sm:w-40 md:w-44 flex-shrink-0 bg-gray-200"></div>

        <div class="flex-1 px-4 sm:px-5 md:px-6 py-4 flex flex-col justify-between">
          <div>
            <div class="h-5 w-40 bg-gray-200 rounded mb-3"></div>
            <div class="h-3 w-full bg-gray-200 rounded mb-2"></div>
            <div class="h-3 w-3/4 bg-gray-200 rounded"></div>
          </div>

          <div class="flex items-center justify-between pt-3 border-t border-[#F3F4F6]">
            <div class="h-6 w-20 bg-gray-200 rounded"></div>
            <div class="h-6 w-16 bg-gray-200 rounded-full"></div>
          </div>
        </div>
      </div>
    </div>
  `,
})
export class DishCardSkeletonComponent {}
