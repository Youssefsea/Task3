import { Component, EventEmitter, Input, Output, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { OrderStatus, PaymentStatus, RecentOrder } from './vendor.models';
import { VendorService } from '../../../servers/vendorservice';
import { inject } from '@angular/core';

type ActiveFilter = 'all' | 'pending' | 'cooking' | 'completed';

const orderStatusConfig: Record<OrderStatus, { label: string; bg: string; text: string }> = {
  pending: { label: 'قيد الانتظار', bg: '#FEF3C7', text: '#F59E0B' },
  paid: { label: 'تم الدفع', bg: '#DBEAFE', text: '#3B82F6' },
  cooking: { label: 'جاري التحضير', bg: '#EDE9FE', text: '#8B5CF6' },
  delivering: { label: 'جاري التوصيل', bg: '#CFFAFE', text: '#06B6D4' },
  completed: { label: 'مكتمل', bg: '#D1FAE5', text: '#10B981' },
  cancelled: { label: 'ملغي', bg: '#FEE2E2', text: '#EF4444' },
};

const paymentStatusConfig: Record<PaymentStatus, { label: string; bg: string; text: string }> = {
  pending: { label: 'في الانتظار', bg: '#FEF3C7', text: '#F59E0B' },
  confirmed: { label: 'تم الدفع', bg: '#D1FAE5', text: '#10B981' },
  rejected: { label: 'مرفوض', bg: '#FEE2E2', text: '#EF4444' },
};

const statusOrder: OrderStatus[] = ['pending', 'cooking', 'delivering', 'completed'];

@Component({
  selector: 'app-recent-orders-table',
  standalone: true,
  imports: [CommonModule],
  template: `
    <section class="space-y-4">
      <div class="flex items-center justify-between flex-wrap gap-4">
        <h2 class="text-xl font-bold text-[#1A1A1A]">آخر الطلبات</h2>

        <div class="flex gap-2">
          @for (filter of filters; track filter.id) {
            <button
              (click)="activeFilter.set(filter.id)"
              [class]="'px-4 py-2 rounded-xl text-sm font-medium transition-all ' +
                (activeFilter() === filter.id
                  ? 'bg-[#E5A04D] text-white shadow-md'
                  : 'bg-white text-[#6B7280] hover:bg-[#F3F4F6] border border-[#E5E7EB]')"
            >
              {{ filter.label }}
            </button>
          }
        </div>
      </div>

      <div class="bg-white rounded-2xl shadow-sm overflow-hidden">
        @if (filteredOrders().length === 0) {
          <div class="p-8 text-center text-[#6B7280]">لا توجد طلبات</div>
        } @else {
          <!-- Desktop table -->
          <div class="hidden md:block overflow-x-auto">
            <table class="w-full border-collapse">
              <thead class="bg-[#F8FAFC]">
                <tr>
                  @for (title of tableHeaders; track title) {
                    <th class="px-6 py-4 text-right text-xs font-semibold text-[#6B7280] uppercase whitespace-nowrap">
                      {{ title }}
                    </th>
                  }
                </tr>
              </thead>

              <tbody>
                @for (order of visibleOrders(); track order.id; let i = $index) {
                  <tr
                    [class]="'border-t transition-colors ' +
                      (isHighPriority(order)
                        ? 'bg-[#FEF3E2] hover:bg-[#FED7AA]'
                        : (i % 2 === 0 ? 'bg-white hover:bg-[#F9FAFB]' : 'bg-[#FAFAFA] hover:bg-[#F3F4F6]'))"
                  >
                    <td class="px-6 py-4 text-sm font-medium text-[#6B7280] whitespace-nowrap">#{{ order.id }}</td>

                    <td class="px-6 py-4">
                      <div class="flex items-center gap-3">
                        <div
                          class="w-9 h-9 rounded-full flex items-center justify-center text-white text-sm font-bold"
                          [style.backgroundColor]="getAvatarColor(order.customer_name || 'U')"
                        >
                          {{ (order.customer_name || 'U').charAt(0) }}
                        </div>
                        <div>
                          <div class="text-sm font-semibold text-[#1A1A1A]">{{ order.customer_name || 'عميل' }}</div>
                          <div class="text-xs text-[#9CA3AF]">{{ order.customer_phone || '-' }}</div>
                        </div>
                      </div>
                    </td>

                    <td class="px-6 py-4 text-sm text-[#6B7280] max-w-[260px] truncate">
                      {{ itemsSummary(order) }}
                    </td>

                    <td class="px-6 py-4 text-sm text-[#6B7280] whitespace-nowrap">
                      {{ order.is_reservation ==0  ? ' توصيل فوري ' : 'حجز مسبق ' }}
                    </td>

                    <td class="px-6 py-4 text-base font-bold text-[#E5A04D] whitespace-nowrap">
                      {{ (order.total_amount || 0).toLocaleString('ar-EG') }} ج.م
                    </td>

                    <td class="px-6 py-4">
                      <span
                        class="inline-flex px-3 py-1 rounded-full text-xs font-semibold"
                        [style.backgroundColor]="paymentInfo(order).bg"
                        [style.color]="paymentInfo(order).text"
                      >
                        {{ paymentInfo(order).label }}
                      </span>
                    </td>

                    <td class="px-6 py-4">
                      <button
                        (click)="handleStatusChange(order)"
                        [disabled]="updatingOrder() === order.id || order.status === 'completed' || order.status === 'cancelled'"
                        class="min-w-[140px] flex items-center justify-between px-4 py-2 rounded-xl text-xs font-semibold transition-all disabled:opacity-50 disabled:cursor-not-allowed hover:brightness-95"
                        [style.backgroundColor]="orderStatusConfig[order.status].bg"
                        [style.color]="orderStatusConfig[order.status].text"
                      >
                        <span>{{ orderStatusConfig[order.status].label }}</span>
                        @if (order.status !== 'completed' && order.status !== 'cancelled') {
                          <span class="opacity-70">⌄</span>
                        }
                      </button>
                    </td>

                    <td class="px-6 py-4 text-sm text-[#9CA3AF] whitespace-nowrap">{{ getTimeAgo(order.created_at) }}</td>
                  </tr>
                }
              </tbody>
            </table>
          </div>

          <!-- Mobile cards -->
          <div class="block md:hidden space-y-4 p-4">
            @for (order of visibleOrders(); track order.id) {
              <div
                [class]="'rounded-2xl p-4 border shadow-sm ' +
                  (isHighPriority(order) ? 'bg-[#FEF3E2] border-[#F59E0B]' : 'bg-white border-[#E5E7EB]')"
              >
                <div class="flex justify-between items-center mb-3">
                  <span class="font-bold text-sm text-[#1A1A1A]">طلب #{{ order.id }}</span>
                  <span class="text-xs text-[#9CA3AF]">{{ getTimeAgo(order.created_at) }}</span>
                </div>

                <div class="flex items-center gap-3 mb-3">
                  <div
                    class="w-9 h-9 rounded-full flex items-center justify-center text-white text-sm font-bold"
                    [style.backgroundColor]="getAvatarColor(order.customer_name || 'U')"
                  >
                    {{ (order.customer_name || 'U').charAt(0) }}
                  </div>
                  <div>
                    <div class="text-sm font-semibold text-[#1A1A1A]">{{ order.customer_name || 'عميل' }}</div>
                    <div class="text-xs text-[#6B7280]">{{ order.customer_phone || '-' }}</div>
                  </div>
                </div>

                <div class="text-sm text-[#6B7280] mb-3">{{ itemsSummary(order) }}</div>

                <div class="flex justify-between items-center mb-3">
                  <span>{{ order.is_reservation === 0 ? ' توصيل فوري ' : 'حجز مسبق ' }}</span>
                </div>

                @if (order.is_reservation === 1) {
                  <div class="flex justify-between items-center mb-3">
                    <span class="text-sm text-[#6B7280]">تاريخ الحجز</span>
                    <span class="font-bold text-[#E5A04D]">{{ reservationLabel(order) }}</span>
                  </div>
                }

                <div class="flex justify-between items-center mb-3">
                  <span class="text-sm text-[#6B7280]">الإجمالي</span>
                  <span class="font-bold text-[#E5A04D]">{{ (order.total_amount || 0).toLocaleString('ar-EG') }} ج.م</span>
                </div>

                <div class="space-y-2">
                  <div class="flex items-center justify-between">
                    <span class="text-xs text-[#6B7280]">حالة الدفع:</span>
                    <span
                      class="inline-flex px-3 py-1 rounded-full text-xs font-semibold"
                      [style.backgroundColor]="paymentInfo(order).bg"
                      [style.color]="paymentInfo(order).text"
                    >
                      {{ paymentInfo(order).label }}
                    </span>
                  </div>

                  <div class="flex items-center justify-between">
                    <span class="text-xs text-[#6B7280]">حالة الطلب:</span>
                    <span
                      class="inline-flex px-3 py-1 rounded-full text-xs font-semibold"
                      [style.backgroundColor]="orderStatusConfig[order.status].bg"
                      [style.color]="orderStatusConfig[order.status].text"
                    >
                      {{ orderStatusConfig[order.status].label }}
                    </span>
                  </div>

                  <button
                    (click)="handleStatusChange(order)"
                    [disabled]="updatingOrder() === order.id || order.status === 'completed' || order.status === 'cancelled'"
                    class="w-full py-2 rounded-xl text-sm font-semibold border-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                    [style.borderColor]="orderStatusConfig[order.status].text"
                    [style.color]="orderStatusConfig[order.status].text"
                  >
                    {{ updatingOrder() === order.id ? 'جاري التحديث...' : 'تحديث حالة الطلب' }}
                  </button>
                </div>
              </div>
            }
          </div>
        }

        @if (hasPriorityOrders()) {
          <div class="px-6 py-4 bg-[#FEF3E2] border-t border-[#F59E0B]">
            <p class="text-sm text-[#F59E0B] font-medium">
              ⚠️ لديك طلبات مدفوعة في انتظار البدء - ابدأ التحضير الآن
            </p>
          </div>
        }
      </div>
    </section>
  `,
})
export class RecentOrdersTableComponent {
  private vendor = inject(VendorService);

  private _orders: RecentOrder[] = [];
  @Input({ required: true }) set orders(value: RecentOrder[]) {
    this._orders = value || [];
  }
  @Output() statusChange = new EventEmitter<void>();

  activeFilter = signal<ActiveFilter>('all');
  updatingOrder = signal<number | null>(null);

  orderStatusConfig = orderStatusConfig;

  filters: { id: ActiveFilter; label: string }[] = [
    { id: 'all', label: 'الكل' },
    { id: 'pending', label: 'قيد الانتظار' },
    { id: 'cooking', label: 'جاري التحضير' },
    { id: 'completed', label: 'مكتمل' },
  ];

  tableHeaders = ['رقم الطلب', 'العميل', 'الطلب', 'نوع الطلب', 'المبلغ', 'حالة الدفع', 'حالة الطلب', 'الوقت'];

  filteredOrders(): RecentOrder[] {
    const filter = this.activeFilter();
    if (filter === 'all') return this._orders;
    return this._orders.filter((o) => o.status === filter);
  }

  visibleOrders(): RecentOrder[] {
    return this.filteredOrders().slice(0, 10);
  }

  hasPriorityOrders(): boolean {
    return this.filteredOrders().some((o) => this.isHighPriority(o));
  }

  isHighPriority(order: RecentOrder): boolean {
    return order.payment_status === 'confirmed' && order.status === 'pending';
  }

paymentInfo(order: RecentOrder) {
  if (order.is_reservation == 0) {
    return {
      label: 'طلب فوري',
      bg: '#DBEAFE',
      text: '#2563EB'
    };
  }

  return paymentStatusConfig[order.payment_status ?? 'pending'];
}

  itemsSummary(order: RecentOrder): string {
    if (!order.items || order.items.length === 0) return '-';
    return order.items.map((it) => `${it.dish_name} × ${it.quantity}`).join('، ');
  }

  reservationLabel(order: RecentOrder): string {
    if (!order.reservation_date) return '—';
    const d = new Date(order.reservation_date);
    return `${d.getHours()}:${d.getMinutes()} ${d.toLocaleDateString('ar-EG')}`;
  }

  async handleStatusChange(order: RecentOrder): Promise<void> {
    const currentIndex = statusOrder.indexOf(order.status);
    if (currentIndex === -1 || currentIndex >= statusOrder.length - 1) return;

    const newStatus = statusOrder[currentIndex + 1];
    this.updatingOrder.set(order.id);

    try {
      await new Promise<void>((resolve, reject) => {
        this.vendor.updateOrderStatus(order.id, newStatus).subscribe({
          next: () => resolve(),
          error: (err) => reject(err),
        });
      });
      this.statusChange.emit();
    } catch {
      // نفس السلوك الأصلي: تجاهل الخطأ بصمت
    } finally {
      this.updatingOrder.set(null);
    }
  }

  getTimeAgo(dateString: string): string {
    const date = new Date(dateString);
    const now = new Date();
    const diffMins = Math.floor((now.getTime() - date.getTime()) / 60000);

    if (diffMins < 1) return 'الآن';
    if (diffMins < 60) return `منذ ${diffMins} دقيقة`;
    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) return `منذ ${diffHours} ساعة`;
    return `منذ ${Math.floor(diffHours / 24)} يوم`;
  }

  getAvatarColor(name: string): string {
    const colors = ['#E5A04D', '#3B82F6', '#10B981', '#8B5CF6', '#F59E0B', '#EF4444'];
    return colors[name.charCodeAt(0) % colors.length];
  }
}
