import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';


@Component({
  selector: 'app-location-picker',
  standalone: true,
  imports: [CommonModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div class="bg-white rounded-2xl shadow-xl w-full max-w-2xl p-6">
        <div class="flex items-center justify-between mb-4">
          <h3 class="text-lg font-semibold text-[#1A1A1A]">تحديد الموقع على الخريطة</h3>
          <button
            type="button"
            (click)="close.emit()"
            class="text-[#6B7280] hover:text-[#1A1A1A]"
          >
            ✕
          </button>
        </div>

        <!-- TODO: replace with a real map (Leaflet / Google Maps) bound to lat/lng/radiusKm -->
        <div class="h-[400px] w-full bg-gray-100 rounded-xl flex items-center justify-center text-sm text-[#6B7280]">
          مكوّن الخريطة غير متوفر في الملفات المرفوعة — أضف تطبيق الخريطة هنا
        </div>

        <div class="flex justify-end gap-2 mt-4">
          <button
            type="button"
            (click)="close.emit()"
            class="px-4 py-2 rounded-xl border border-gray-300 text-gray-700 text-sm font-medium"
          >
            إلغاء
          </button>
          <button
            type="button"
            (click)="locationChange.emit({ lat, lng })"
            class="px-4 py-2 rounded-xl bg-[#E5A04D] text-white text-sm font-medium"
          >
            تأكيد الموقع
          </button>
        </div>
      </div>
    </div>
  `,
})
export class LocationPickerComponent {
  @Input() lat = 30.0444;
  @Input() lng = 31.2357;
  @Input() radiusKm = 15;
  @Output() locationChange = new EventEmitter<{ lat: number; lng: number }>();
  @Output() close = new EventEmitter<void>();
}
