// empty-state.ts
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { LucideAngularModule, Search, MapPin } from 'lucide-angular';

@Component({
  selector: 'app-empty-state',
  standalone: true,
  imports: [LucideAngularModule],
  templateUrl: './empty-state.html',
})
export class EmptyState {
  readonly SearchIcon = Search;
  readonly MapPinIcon = MapPin;

  @Input() message = 'لا توجد مطاعم';
  @Input() hasActiveFilters = false;
  @Output() clearFilters = new EventEmitter<void>();
}
