import { Component, EventEmitter, Input, OnChanges, Output, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { LocationData } from '../models/cart.model';

@Component({
  selector: 'app-location-picker-modal',
  standalone: true,
  imports: [CommonModule],
  template: `
    @if (isOpen) {
      <div class="fixed inset-0 bg-black/50 z-[100]" (click)="close.emit()"></div>

      <div
        class="fixed inset-x-0 bottom-0 z-[100] bg-white rounded-t-[24px] max-h-[90vh] overflow-hidden md:inset-auto md:top-1/2 md:left-1/2 md:-translate-x-1/2 md:-translate-y-1/2 md:w-full md:max-w-[500px] md:rounded-[24px]"
        dir="rtl"
      >
        <div class="flex items-center justify-between p-5 border-b border-[#E5E7EB]">
          <h2 class="text-[18px] font-semibold text-[#1A1A1A]">📍 حدد موقع التوصيل</h2>
          <button
            (click)="close.emit()"
            class="w-8 h-8 rounded-full flex items-center justify-center hover:bg-[#F3F4F6] transition-colors"
          >
            <span class="text-[#1A1A1A]">✕</span>
          </button>
        </div>

        <div class="p-5 overflow-y-auto max-h-[calc(90vh-140px)]">
          <button
            (click)="handleUseCurrentLocation()"
            [disabled]="isLoadingLocation()"
            class="w-full h-[52px] bg-[#FEF3E2] border-2 border-dashed border-[#E5A04D] rounded-xl flex items-center justify-center gap-2 text-[#E5A04D] font-semibold hover:bg-[#FEF3E2]/80 transition-colors disabled:opacity-50"
          >
            @if (isLoadingLocation()) {
              <span class="animate-spin">⏳</span>
              <span>جاري تحديد الموقع...</span>
            } @else {
              <span>🧭</span>
              <span>استخدم موقعي الحالي</span>
            }
          </button>

          @if (locationError()) {
            <div class="mt-3 bg-[#FEE2E2] border border-[#FECACA] rounded-lg p-3 flex items-start gap-2">
              <span class="text-[#EF4444] shrink-0 mt-0.5">⚠️</span>
              <span class="text-[13px] text-[#991B1B]">{{ locationError() }}</span>
            </div>
          }

          <div class="mt-3 bg-[#F0F9FF] border border-[#BAE6FD] rounded-lg p-3">
            <div class="flex items-start gap-2">
              <span class="text-[14px]">💡</span>
              <div class="text-[12px] text-[#0369A1]">
                <p class="font-medium mb-1">لماذا قد يختلف العنوان؟</p>
                <p>
                  دقة GPS تختلف حسب قوة الإشارة والمباني المحيطة. قد يظهر عنوان شارع مختلف لكن الإحداثيات الفعلية
                  صحيحة ويتم حساب رسوم التوصيل بناءً عليها.
                </p>
              </div>
            </div>
          </div>

          <div class="mt-4 h-[250px] bg-gradient-to-br from-[#E5E7EB] to-[#F3F4F6] rounded-xl relative overflow-hidden flex items-center justify-center">
            <div class="absolute inset-0 opacity-20">
              <div class="grid grid-cols-8 grid-rows-8 h-full">
                @for (cell of gridCells; track $index) {
                  <div class="border border-gray-300"></div>
                }
              </div>
            </div>

            <div class="relative z-10">
              <span class="text-5xl text-[#E5A04D] drop-shadow-lg inline-block animate-bounce" style="animation-duration:2s">📍</span>
            </div>

            <div class="absolute bottom-3 left-3 right-3 bg-white/90 rounded-lg p-2 text-center text-[12px] text-[#6B7280]">
              💡 استخدم GPS لتحديد موقعك الحالي
            </div>
          </div>

          <div class="mt-4 bg-[#F9FAFB] p-4 rounded-[10px]">
            <div class="flex items-center justify-between mb-1">
              <div class="text-[12px] text-[#6B7280]">العنوان المحدد:</div>
              @if (accuracy()) {
                <div class="text-[11px] font-medium" [ngClass]="accuracyColor()">
                  {{ accuracyLabel() }} ({{ round(accuracy()!) }}م)
                </div>
              }
            </div>
            <div class="text-[14px] text-[#1A1A1A] line-clamp-2">{{ address() || 'جاري تحديد العنوان...' }}</div>
            <div class="text-[11px] text-[#9CA3AF] font-mono mt-1">
              {{ selectedLat().toFixed(6) }}, {{ selectedLng().toFixed(6) }}
            </div>
          </div>

          <button
            (click)="handleConfirm()"
            class="w-full mt-4 h-[52px] bg-[#E5A04D] rounded-xl text-white font-semibold text-[15px] hover:bg-[#D4924A] transition-colors active:scale-[0.98]"
          >
            تأكيد الموقع
          </button>
        </div>
      </div>
    }
  `,
})
export class LocationPickerModalComponent implements OnChanges {
  @Input() isOpen = false;
  @Input() initialLocation: LocationData | null = null;
  @Output() close = new EventEmitter<void>();
  @Output() selectLocation = new EventEmitter<LocationData>();

  readonly gridCells = Array.from({ length: 64 });

  isLoadingLocation = signal(false);
  selectedLat = signal(30.0444);
  selectedLng = signal(31.2357);
  address = signal('');
  accuracy = signal<number | null>(null);
  locationError = signal<string | null>(null);

  private hasInitialized = false;

  constructor(private readonly http: HttpClient) {}

  ngOnChanges(): void {
    if (this.isOpen && !this.hasInitialized) {
      this.hasInitialized = true;
      this.selectedLat.set(this.initialLocation?.lat ?? 30.0444);
      this.selectedLng.set(this.initialLocation?.lng ?? 31.2357);
      this.address.set(this.initialLocation?.address ?? '');
      this.accuracy.set(this.initialLocation?.accuracy ?? null);
      this.reverseGeocode(this.selectedLat(), this.selectedLng());
    }
    if (!this.isOpen) {
      this.hasInitialized = false;
    }
  }

  private async reverseGeocode(lat: number, lng: number): Promise<void> {
    try {
      const data = await firstValueFrom(
        this.http.get<{ display_name?: string }>(
          `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&accept-language=ar`
        )
      );
      this.address.set(data.display_name || 'موقع غير معروف');
    } catch {
      this.address.set('موقع غير معروف');
    }
  }

  handleUseCurrentLocation(): void {
    this.isLoadingLocation.set(true);
    this.locationError.set(null);

    if (!('geolocation' in navigator)) {
      this.isLoadingLocation.set(false);
      this.locationError.set('المتصفح لا يدعم تحديد الموقع.');
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const lat = position.coords.latitude;
        const lng = position.coords.longitude;
        const acc = position.coords.accuracy;

        this.selectedLat.set(lat);
        this.selectedLng.set(lng);
        this.accuracy.set(acc);

        await this.reverseGeocode(lat, lng);
        this.isLoadingLocation.set(false);
      },
      (error) => {
        this.isLoadingLocation.set(false);

        switch (error.code) {
          case error.PERMISSION_DENIED:
            this.locationError.set('تم رفض الإذن. يرجى السماح بالوصول للموقع.');
            break;
          case error.POSITION_UNAVAILABLE:
            this.locationError.set('الموقع غير متاح. تحقق من إعدادات GPS.');
            break;
          case error.TIMEOUT:
            this.locationError.set('انتهت مهلة تحديد الموقع. حاول مرة أخرى.');
            break;
          default:
            this.locationError.set('حدث خطأ في تحديد الموقع.');
        }
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 }
    );
  }

  handleConfirm(): void {
    this.selectLocation.emit({
      lat: this.selectedLat(),
      lng: this.selectedLng(),
      address: this.address(),
      accuracy: this.accuracy() ?? undefined,
    });
    this.close.emit();
  }

  accuracyColor(): string {
    const acc = this.accuracy();
    if (!acc) return 'text-[#6B7280]';
    if (acc <= 20) return 'text-[#10B981]';
    if (acc <= 50) return 'text-[#F59E0B]';
    return 'text-[#EF4444]';
  }

  accuracyLabel(): string {
    const acc = this.accuracy();
    if (!acc) return '';
    if (acc <= 20) return 'دقة ممتازة ✓';
    if (acc <= 50) return 'دقة جيدة';
    return 'دقة منخفضة ⚠️';
  }

  round(n: number): number {
    return Math.round(n);
  }
}
