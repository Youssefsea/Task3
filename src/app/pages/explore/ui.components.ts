import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-restaurant-card-skeleton',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="bg-white rounded-[16px] overflow-hidden border border-gray-100 animate-pulse">
      <div class="h-36 sm:h-40 bg-gray-100"></div>
      <div class="p-4 space-y-2">
        <div class="h-4 bg-gray-100 rounded w-3/4"></div>
        <div class="h-3 bg-gray-100 rounded w-1/2"></div>
      </div>
    </div>
  `,
})
export class RestaurantCardSkeletonComponent {}

@Component({
  selector: 'app-dish-card-skeleton',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="bg-white rounded-xl border border-gray-100 flex gap-3 p-3 sm:p-4 animate-pulse">
      <div class="w-20 h-20 sm:w-24 sm:h-24 rounded-xl bg-gray-100 flex-shrink-0"></div>
      <div class="flex-1 space-y-2 py-1">
        <div class="h-4 bg-gray-100 rounded w-2/3"></div>
        <div class="h-3 bg-gray-100 rounded w-full"></div>
        <div class="h-3 bg-gray-100 rounded w-1/3"></div>
      </div>
    </div>
  `,
})
export class DishCardSkeletonComponent {}

@Component({
  selector: 'app-empty-state',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="flex flex-col items-center justify-center text-center py-16 px-4">
      <div class="text-5xl mb-3">{{ icon }}</div>
      <h3 class="text-base font-bold text-[#1A1A2E] mb-1">{{ title }}</h3>
      @if (description) {
        <p class="text-sm text-[#9CA3AF] mb-4 max-w-xs">{{ description }}</p>
      }
      @if (actionLabel) {
        <button
          type="button"
          (click)="action.emit()"
          class="px-5 py-2.5 rounded-xl bg-[#FF6B35] text-white text-sm font-semibold hover:bg-[#E63946] transition-colors"
        >
          {{ actionLabel }}
        </button>
      }
    </div>
  `,
})
export class EmptyStateComponent {
  @Input() icon = '🔍';
  @Input() title = '';
  @Input() description?: string;
  @Input() actionLabel?: string;
  @Output() action = new EventEmitter<void>();
}
