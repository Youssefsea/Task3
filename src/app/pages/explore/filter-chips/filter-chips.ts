// filter-chips.ts
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { LucideAngularModule, MapPinned, Truck, Clock, Navigation } from 'lucide-angular';

@Component({
  selector: 'app-filter-chips',
  standalone: true,
  imports: [LucideAngularModule],
  templateUrl: './filter-chips.html',
  styleUrl: './filter-chips.css',
})
export class FilterChips {
  readonly MapPinnedIcon = MapPinned;
  readonly TruckIcon = Truck;
  readonly ClockIcon = Clock;
  readonly NavigationIcon = Navigation;

  @Input() nearbyOnly = false;
  @Input() deliveryOnly = false;
  @Input() bookingOnly = false;
  @Input() isLocating = false;

  @Output() nearbyToggle = new EventEmitter<void>();
  @Output() deliveryToggle = new EventEmitter<void>();
  @Output() bookingToggle = new EventEmitter<void>();
  @Output() locationClick = new EventEmitter<void>();

  private readonly baseChip =
    'flex items-center gap-1.5 sm:gap-2 px-3 sm:px-3.5 md:px-4 py-1.5 sm:py-2 rounded-full whitespace-nowrap transition-all active:scale-95 text-[11px] sm:text-xs md:text-[13px] font-medium border';

  chipClass(active: boolean): string {
    return `${this.baseChip} ${
      active
        ? 'bg-[#FEF3E2] border-[#E5A04D] text-[#E5A04D] shadow-sm'
        : 'bg-white border-[#E5E7EB] text-[#6B7280] hover:bg-[#F9FAFB]'
    }`;
  }
}
