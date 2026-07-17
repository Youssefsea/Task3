import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LucideAngularModule, Wallet, ShoppingBag, Clock, Utensils } from 'lucide-angular';

interface StatItem {
  id: number;
  title: string;
  value: string;
  icon: any;
  iconBg: string;
  valueColor: string;
  badge?: string;
}

@Component({
  selector: 'app-stats-cards',
  standalone: true,
  imports: [CommonModule, LucideAngularModule],
  template: `
    <div class="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
      @for (stat of stats; track stat.id) {
        <div class="bg-white rounded-2xl p-4 sm:p-6 shadow-sm hover:shadow-lg transition-all hover:-translate-y-1 cursor-pointer border border-transparent hover:border-[#E5A04D]">
          <div class="flex items-start justify-between mb-4">
            <div class="w-12 h-12 rounded-full flex items-center justify-center" [style.backgroundColor]="stat.iconBg">
              <lucide-icon [img]="stat.icon" class="w-6 h-6 text-white"></lucide-icon>
            </div>
          </div>

          <div class="text-[32px] font-bold mb-1" [style.color]="stat.valueColor">{{ stat.value }}</div>

          <div class="text-sm text-[#6B7280] mb-3">{{ stat.title }}</div>

          @if (stat.badge) {
            <div class="inline-block px-3 py-1 bg-[#FEF3C7] text-[#F59E0B] text-xs rounded-full font-medium">
              {{ stat.badge }}
            </div>
          }
        </div>
      }
    </div>
  `,
})
export class StatsCardsComponent {
  @Input() todayRevenue = 0;
  @Input() todayOrders = 0;
  @Input() pendingOrders = 0;
  @Input() totalDishes = 0;
  @Input() reservedOrders = 0;

  get stats(): StatItem[] {
    return [
      { id: 1, title: 'إيرادات اليوم', value: `${this.todayRevenue.toLocaleString('ar-EG')} ج.م`, icon: Wallet, iconBg: '#E5A04D', valueColor: '#E5A04D' },
      { id: 2, title: 'طلبات اليوم', value: this.todayOrders.toLocaleString('ar-EG'), icon: ShoppingBag, iconBg: '#3B82F6', valueColor: '#1A1A1A' },
      { id: 3, title: 'الطلبات المعلقة', value: this.pendingOrders.toLocaleString('ar-EG'), icon: Clock, iconBg: '#F59E0B', valueColor: '#F59E0B', badge: this.pendingOrders > 0 ? 'تحتاج مراجعة' : undefined },
      { id: 4, title: 'إجمالي الأطباق', value: this.totalDishes.toLocaleString('ar-EG'), icon: Utensils, iconBg: '#8B5CF6', valueColor: '#8B5CF6' },
      { id: 5, title: 'الطلبات المحجوزة', value: this.reservedOrders.toLocaleString('ar-EG'), icon: Clock, iconBg: '#10B981', valueColor: '#10B981' },
    ];
  }
}
