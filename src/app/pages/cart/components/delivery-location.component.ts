import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LocationData } from '../models/cart.model';

@Component({
  selector: 'app-delivery-location',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="bg-white rounded-2xl mx-5 mb-5 p-5 shadow-[0_2px_12px_rgba(0,0,0,0.06)]">
      <div class="flex items-center justify-between mb-4">
        <h2 class="text-[18px] font-semibold text-[#1A1A1A] flex items-center gap-2">📍 عنوان التوصيل</h2>
        <span class="text-[#EF4444] text-[18px]">*</span>
      </div>

      @if (!location) {
        <button
          (click)="openLocationPicker.emit()"
          class="w-full bg-[#F9FAFB] border-2 border-dashed border-[#E5E7EB] rounded-xl p-8 text-center hover:border-[#E5A04D] hover:bg-[#FEF3E2] transition-all cursor-pointer"
        >
          <div class="text-[48px] text-[#9CA3AF] mb-3">📍</div>
          <div class="text-[16px] font-semibold text-[#1A1A1A] mb-1">أضف عنوان التوصيل</div>
          <div class="text-[14px] text-[#6B7280]">اضغط لتحديد موقعك</div>
        </button>
      } @else {
        <div class="bg-[#F9FAFB] border border-[#E5E7EB] rounded-xl p-4 flex gap-3.5">
          <div
            class="w-[60px] h-[60px] rounded-[10px] bg-gradient-to-br from-[#E5A04D] to-[#D4903D] flex items-center justify-center flex-shrink-0"
          >
            <span class="text-white text-2xl">📍</span>
          </div>

          <div class="flex-1 min-w-0">
            <div class="text-[14px] text-[#1A1A1A] mb-1 line-clamp-2">{{ location.address }}</div>
            <div class="text-[11px] text-[#9CA3AF] font-mono">
              {{ location.lat.toFixed(4) }}, {{ location.lng.toFixed(4) }}
            </div>
          </div>

          <button
            (click)="openLocationPicker.emit()"
            class="text-[14px] font-semibold text-[#E5A04D] hover:underline self-start"
          >
            تعديل
          </button>
        </div>
      }
    </div>
  `,
})
export class DeliveryLocationComponent {
  @Input() location: LocationData | null = null;
  @Output() openLocationPicker = new EventEmitter<void>();
}
