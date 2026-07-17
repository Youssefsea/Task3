import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-order-type-selector',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="bg-[#F9FAFB] rounded-xl p-4 mt-4 border border-[#E5E7EB]">
      <h3 class="text-[14px] font-semibold text-[#1A1A1A] mb-3 flex items-center gap-2">
        <span>🚗</span>
        <span>نوع الطلب {{ restaurantName ? '- ' + restaurantName : '' }}</span>
      </h3>

      <div class="grid grid-cols-2 gap-2">
        <button
          (click)="setOrderType('instant')"
          class="p-3 rounded-xl border-2 transition-all text-center"
          [ngClass]="orderType === 'instant' ? 'border-[#E5A04D] bg-[#FEF3E2]' : 'border-[#E5E7EB] bg-white'"
        >
          <div class="text-[24px] mb-1">🚗</div>
          <div class="text-[13px] font-semibold text-[#1A1A1A]">توصيل فوري</div>
          <div class="text-[11px] text-[#6B7280]">استلم الآن</div>
        </button>

        <button
          (click)="canReserve && setOrderType('reservation')"
          [disabled]="!canReserve"
          class="p-3 rounded-xl border-2 transition-all text-center"
          [ngClass]="[
            orderType === 'reservation' ? 'border-[#E5A04D] bg-[#FEF3E2]' : 'border-[#E5E7EB] bg-white',
            !canReserve ? 'opacity-50 cursor-not-allowed' : ''
          ]"
          [title]="!canReserve ? 'هذا المطعم لا يدعم الحجز' : ''"
        >
          <div class="text-[24px] mb-1">📅</div>
          <div class="text-[13px] font-semibold text-[#1A1A1A]">حجز مسبق</div>
          <div class="text-[11px] text-[#6B7280]">{{ canReserve ? 'حدد موعد' : 'غير متاح' }}</div>
        </button>
      </div>

      @if (orderType === 'reservation') {
        <div class="mt-4 pt-4 border-t border-dashed border-[#E5E7EB]">
          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="text-[13px] font-semibold text-[#1A1A1A] mb-2 block">📅 التاريخ</label>
              <input
                type="date"
                [ngModel]="reservationDate"
                (ngModelChange)="reservationDateChange.emit($event)"
                [min]="tomorrowDate"
                class="w-full h-11 px-3 border border-[#E5E7EB] rounded-[10px] text-[14px] focus:outline-none focus:border-[#E5A04D] transition-colors"
              />
            </div>

            <div>
              <label class="text-[13px] font-semibold text-[#1A1A1A] mb-2 block">🕐 الوقت</label>
              <select
                [ngModel]="reservationTime"
                (ngModelChange)="reservationTimeChange.emit($event)"
                class="w-full h-11 px-3 border border-[#E5E7EB] rounded-[10px] text-[14px] focus:outline-none focus:border-[#E5A04D] transition-colors bg-white"
              >
                <option value="">اختر</option>
                @for (slot of timeSlots; track slot.value) {
                  <option [value]="slot.value">{{ slot.label }}</option>
                }
              </select>
            </div>
          </div>

          <div class="flex items-start gap-2 mt-3 text-[11px] text-[#6B7280]">
            <span>ℹ️</span>
            <span>سيتم تجهيز طلبك قبل الموعد المحدد</span>
          </div>
        </div>
      }
    </div>
  `,
})
export class OrderTypeSelectorComponent {
  @Input() orderType: 'instant' | 'reservation' = 'instant';
  @Input() canReserve = false;
  @Input() reservationDate = '';
  @Input() reservationTime = '';
  @Input() restaurantName = '';

  @Output() orderTypeChange = new EventEmitter<'instant' | 'reservation'>();
  @Output() reservationDateChange = new EventEmitter<string>();
  @Output() reservationTimeChange = new EventEmitter<string>();

  readonly timeSlots = [
    { value: '10:00', label: '١٠:٠٠ ص' },
    { value: '11:00', label: '١١:٠٠ ص' },
    { value: '12:00', label: '١٢:٠٠ م' },
    { value: '13:00', label: '١:٠٠ م' },
    { value: '14:00', label: '٢:٠٠ م' },
    { value: '15:00', label: '٣:٠٠ م' },
    { value: '16:00', label: '٤:٠٠ م' },
    { value: '17:00', label: '٥:٠٠ م' },
    { value: '18:00', label: '٦:٠٠ م' },
    { value: '19:00', label: '٧:٠٠ م' },
    { value: '20:00', label: '٨:٠٠ م' },
    { value: '21:00', label: '٩:٠٠ م' },
    { value: '22:00', label: '١٠:٠٠ م' },
  ];

  get tomorrowDate(): string {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    return tomorrow.toISOString().split('T')[0];
  }

  setOrderType(type: 'instant' | 'reservation'): void {
    this.orderTypeChange.emit(type);
  }
}
