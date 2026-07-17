import { Component, Input, computed, signal, effect } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-notification-toast',
  standalone: true,
  imports: [CommonModule],
  template: `
    @if (visible()) {
      <div class="fixed top-24 left-1/2 -translate-x-1/2 z-[90] w-[92%] max-w-md">
        <div class="flex items-center gap-3 px-5 py-4 rounded-xl shadow-xl bg-[#FEF3E2] border-r-4 border-[#E5A04D]">
          <span class="text-lg">⚠️</span>
          <span class="text-sm text-[#1A1A1A] flex-1">
            لديك {{ pendingPaidOrders }} طلب مدفوع بانتظار البدء بالتحضير
          </span>
          <button (click)="dismissed.set(true)" class="p-1 hover:bg-white/60 rounded transition-colors text-[#6B7280]">✕</button>
        </div>
      </div>
    }
  `,
})
export class NotificationToastComponent {
  private _pendingPaidOrders = 0;
  @Input({ required: true }) set pendingPaidOrders(v: number) {
    this._pendingPaidOrders = v;
    // كل ما يتغيّر العدد، رجّع الإشعار يظهر تاني
    this.dismissed.set(false);
  }
  get pendingPaidOrders(): number {
    return this._pendingPaidOrders;
  }

  dismissed = signal(false);

  visible = computed(() => this._pendingPaidOrders > 0 && !this.dismissed());
}
