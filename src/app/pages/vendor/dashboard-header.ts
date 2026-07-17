import { Component, EventEmitter, Input, OnDestroy, OnInit, Output, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LucideAngularModule, Store, RefreshCw, Bell } from 'lucide-angular';

@Component({
  selector: 'app-dashboard-header',
  standalone: true,
  imports: [CommonModule, LucideAngularModule],
  template: `
    <header class="fixed top-1 right-1 left-1 z-50 h-20 w-full bg-white border-b border-[#E5E7EB] shadow-sm">
      <div class="max-w-full mx-auto px-4 sm:px-8 h-full flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-0">

        <div class="flex items-center gap-3 sm:gap-4">
          <div class="w-10 h-10 sm:w-12 sm:h-12 bg-[#E5A04D] rounded-full flex items-center justify-center">
            <lucide-icon [img]="Store" class="w-5 h-5 text-white"></lucide-icon>
          </div>
          <div>
            <h1 class="text-lg sm:text-[28px] font-bold text-[#1A1A1A]">{{ restaurantName }}</h1>
            <p class="text-xs sm:text-sm text-[#9CA3AF]">لوحة التحكم</p>
          </div>
        </div>

        <div class="flex items-center gap-2 sm:gap-4 mt-2 sm:mt-0">
          <span class="text-xs sm:text-sm text-[#6B7280]">حالة المطعم</span>
          <button
            (click)="handleToggleStatus()"
            [disabled]="isToggling()"
            [class]="'relative w-12 sm:w-14 h-6 sm:h-7 rounded-full transition-all duration-300 ' +
              (isToggling() ? 'opacity-60 cursor-not-allowed' : 'cursor-pointer') + ' ' +
              (isOpen ? 'bg-[#10B981]' : 'bg-[#EF4444]')"
          >
            <div [class]="'absolute top-1 w-4 h-4 sm:w-5 sm:h-5 bg-white rounded-full transition-all duration-300 shadow-md ' + (isOpen ? 'right-1' : 'left-1')"></div>
          </button>
          <div class="flex items-center gap-1 sm:gap-2">
            <div [class]="'w-2 h-2 rounded-full ' + (isOpen ? 'bg-[#10B981]' : 'bg-[#EF4444]')"></div>
            <span [class]="'text-xs sm:text-sm font-medium ' + (isOpen ? 'text-[#10B981]' : 'text-[#EF4444]')">
              {{ isToggling() ? 'جاري التحديث...' : (isOpen ? 'مفتوح' : 'مغلق') }}
            </span>
          </div>
        </div>

        <div class="flex flex-wrap items-center gap-2 sm:gap-6 mt-2 sm:mt-0 justify-end">
          <div class="text-right flex-shrink-0">
            <div class="text-xs sm:text-xl font-bold text-[#1A1A1A]">{{ timeString }}</div>
            <div class="text-[10px] sm:text-sm text-[#6B7280]">{{ dateString }}</div>
          </div>

          <button (click)="onRefresh.emit()" class="p-1 sm:p-2 hover:bg-[#F3F4F6] rounded-lg transition-colors">
            <lucide-icon [img]="RefreshCw" class="w-4 sm:w-5 h-4 sm:h-5 text-[#6B7280]"></lucide-icon>
          </button>

          <button class="relative p-1 sm:p-2 hover:bg-[#F3F4F6] rounded-lg transition-colors">
            <lucide-icon [img]="Bell" class="w-4 sm:w-5 h-4 sm:h-5 text-[#6B7280]"></lucide-icon>
            @if (notifications > 0) {
              <span class="absolute -top-1 -right-1 w-4 sm:w-5 h-4 sm:h-5 bg-[#EF4444] text-white text-[8px] sm:text-xs font-bold rounded-full flex items-center justify-center animate-pulse">
                {{ notifications }}
              </span>
            }
          </button>
        </div>

      </div>
    </header>
  `,
})
export class DashboardHeaderComponent implements OnInit, OnDestroy {
  @Input() restaurantName = '';
  @Input() isOpen =true ;
  @Input() onToggleStatus!: () => Promise<void>;
  @Input() notifications = 0;
  @Output() onRefresh = new EventEmitter<void>();

  Store = Store;
  RefreshCw = RefreshCw;
  Bell = Bell;

  isToggling = signal(false);
  timeString = '';
  dateString = '';
  private clockInterval?: ReturnType<typeof setInterval>;

  ngOnInit(): void {
    this.updateClock();
    this.clockInterval = setInterval(() => this.updateClock(), 60000);
  }

  ngOnDestroy(): void {
    if (this.clockInterval) clearInterval(this.clockInterval);
  }

  private updateClock(): void {
    const now = new Date();
    this.timeString = now.toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit', hour12: true });
    this.dateString = now.toLocaleDateString('ar-EG', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  }

  async handleToggleStatus(): Promise<void> {
    if (this.isToggling()) return;
    this.isToggling.set(true);
    try {
      await this.onToggleStatus();
    } finally {
      this.isToggling.set(false);
    }
  }
}
