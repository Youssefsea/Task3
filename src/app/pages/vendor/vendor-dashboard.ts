import { Component, OnDestroy, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { firstValueFrom, Subscription, forkJoin } from 'rxjs';
import {TopSellingDishesComponent} from './top-selling-dishes';
import { VendorService } from '../../../servers/vendorservice';
import { DishesManagementComponent } from './dishes-management';

import { DashboardHeaderComponent } from './dashboard-header';
import { StatsCardsComponent } from './stats-cards';

import { RecentOrdersTableComponent } from './recent-orders-table';
import { QuickActionsPanelComponent } from './quick-actions-panel';
import { NotificationToastComponent } from './notification-toast';
import { DashboardSkeletonComponent } from './dashboard-skeleton';

@Component({
  selector: 'app-vendor-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    DashboardHeaderComponent,
    StatsCardsComponent,
    TopSellingDishesComponent,
    RecentOrdersTableComponent,
    QuickActionsPanelComponent,
    NotificationToastComponent,
    DashboardSkeletonComponent,
    DishesManagementComponent
  ],
  template: `
    @if (loading()) {
      <app-dashboard-skeleton />
    } @else if (error()) {
      <div class="min-h-screen bg-[#F8FAFC] flex items-center justify-center" dir="rtl">
        <div class="text-center bg-white p-8 rounded-2xl shadow-sm max-w-sm mx-4">
          <div class="text-4xl mb-4">⚠️</div>
          <p class="text-[#EF4444] mb-6 text-sm">{{ error() }}</p>
          <button
            (click)="fetchData()"
            class="px-6 py-2.5 bg-[#E5A04D] text-white rounded-xl hover:bg-[#D4903D] transition-colors text-sm font-semibold"
          >
            إعادة المحاولة
          </button>
        </div>
      </div>
    } @else {
      <div class="min-h-screen bg-[#F8FAFC]" dir="rtl">
        <app-dashboard-header
          [restaurantName]="data().restaurantName"
          [isOpen]="data().isOpen"
          [onToggleStatus]="handleToggleStatus"
          [notifications]="pendingPaidCount()"
          (refresh)="fetchData()"
        />

        <app-notification-toast [pendingPaidOrders]="pendingPaidCount()" />

        <main class="pt-24 px-4 md:px-6 lg:px-8 max-w-[1440px] mx-auto space-y-6 pb-10">
          <app-stats-cards
            [todayRevenue]="data().todayRevenue"
            [todayOrders]="data().todayOrders"
            [pendingOrders]="data().pendingOrders"
            [totalDishes]="data().totalDishes"
            [reservedOrders]="reservedOrdersCount()"
          />
<span class="block h-[1px] bg-[#E5E7EB] my-6"></span>
          <app-top-selling-dishes [dishes]="data().topDishes" />
<span class="block h-[1px] bg-[#E5E7EB] my-6"></span>
          <app-recent-orders-table
            [orders]="data().recentOrders"
            (statusChange)="fetchData()"
          />
<span class="block h-[1px] bg-[#E5E7EB] my-6"></span>
          <app-quick-actions-panel
  (openDishes)="showDishesModal.set(true)"
/>



        </main>
@if(showDishesModal()) {

<div
  class="fixed inset-0 z-[9999] bg-black/50 backdrop-blur-sm transition-all duration-300"
  (click)="showDishesModal.set(false)"
>

  <div
    (click)="$event.stopPropagation()"
    class="
      absolute right-0 top-0
      h-dvh
      w-full
      sm:w-[90%]
      md:w-[750px]
      max-w-full
      bg-[#F8FAFC]
      shadow-2xl
      overflow-hidden
      animate-[slideIn_.25s_ease]
    "
  >

    <!-- Header -->
    <div
      class="sticky top-0 z-20 flex items-center justify-between
             border-b bg-white px-4 sm:px-6 py-4 shadow-sm"
    >
      <h2 class="text-lg sm:text-xl font-bold">
        إدارة قائمة الطعام
      </h2>

      <button
        (click)="showDishesModal.set(false)"
        class="
          w-10 h-10
          rounded-full
          hover:bg-gray-100
          transition
          flex items-center justify-center
          text-xl
        "
      >
        ✕
      </button>
    </div>

    <!-- Body -->
    <div class="h-[calc(100dvh-73px)] overflow-y-auto">
      <app-dishes-management />
    </div>

  </div>

</div>

}      </div>
    }
  `,
})
export class VendorDashboardComponent implements OnInit, OnDestroy {
  private vendor = inject(VendorService);
  private sub: Subscription | null = null;
showDishesModal = signal(false);
  data = signal<any>({
    restaurantName: 'مطعمي',
    isOpen: false,
    todayRevenue: 0,
    todayOrders: 0,
    pendingOrders: 0,
    totalDishes: 0,
    topDishes: [],
    recentOrders: [],
  });
  loading = signal(true);
  error = signal<string | null>(null);

  pendingPaidCount = computed(() =>
    this.data().recentOrders.filter((o: { status: string; payment_status: string }) => o.status === 'pending' && o.payment_status === 'confirmed').length,
  );

  reservedOrdersCount = computed(() => this.data().recentOrders.filter((o: { is_reservation: boolean }) => o.is_reservation).length);

  ngOnInit(): void {
    this.fetchData();
  }

  ngOnDestroy(): void {
    this.sub?.unsubscribe();
  }

  fetchData = (): void => {
    this.sub?.unsubscribe();
    this.loading.set(true);
    this.error.set(null);

    this.sub = forkJoin([this.vendor.getDashboard(), this.vendor.getOrders()]).subscribe({
      next: ([dashRes, ordersRes]: [any, any]) => {
        const stats = dashRes;
        const orders = ordersRes.orders || [];

        const topDishes = (stats.topDishes || []).map((d: any) => ({
          id: d.id,
          name: d.name,
          price: Number(d.price),
          image: d.image,
          soldCount: Number(d.total_quantity) || 0,
          revenue: Number(d.total_revenue) || 0,
        }));

        this.data.set({
          restaurantName: stats.restaurant?.name || 'مطعمي',
          isOpen: Boolean(stats.restaurant?.isOpen),
          todayRevenue: Number(stats.stats?.revenue?.today) || 0,
          todayOrders: Number(stats.stats?.orders?.today) || 0,
          pendingOrders: Number(stats.stats?.orders?.pending) || 0,
          totalDishes: Number(stats.stats?.dishes?.total) || 0,
          topDishes,
          recentOrders: orders,
        });
        this.loading.set(false);
      },
      error: (err) => {
        this.error.set(err?.error?.message || 'حدث خطأ في تحميل البيانات');
        this.loading.set(false);
      },
    });
  };

  handleToggleStatus = async (): Promise<void> => {
    const prevStatus = this.data().isOpen;
    const newStatus = !prevStatus;

    this.data.update((prev) => ({ ...prev, isOpen: newStatus }));

    try {
      const res = await firstValueFrom(this.vendor.toggleOpenStatus());
      if (typeof res?.isOpen === 'boolean') {
        this.data.update((prev) => ({ ...prev, isOpen: res.isOpen }));
      }
    } catch {
      this.data.update((prev) => ({ ...prev, isOpen: prevStatus }));
    }
  };
}
