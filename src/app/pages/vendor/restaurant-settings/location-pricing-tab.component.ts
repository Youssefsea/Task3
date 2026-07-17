import { ChangeDetectionStrategy, Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ToggleComponent } from './toggle.component';
import { LocationPickerComponent } from './location-picker.component';
import { GeocodingService } from '../../../../servers/geocoding.service';
import { Coordinates, LocationMessage, RestaurantData } from './restaurant-data.model';

@Component({
  selector: 'app-location-pricing-tab',
  standalone: true,
  imports: [CommonModule, FormsModule, ToggleComponent, LocationPickerComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-6">
      <div class="bg-white rounded-2xl shadow-sm p-7">
        <div class="mb-6">
          <h3 class="text-xl font-semibold text-[#1A1A1A] mb-1 flex items-center gap-2">
            📍 موقع المطعم
          </h3>
          <p class="text-sm text-[#6B7280]">الموقع الذي يظهر للعملاء</p>
        </div>

        <div
          *ngIf="locationMessage"
          class="mb-4 p-3 rounded-xl text-sm flex items-center gap-2"
          [ngClass]="{
            'bg-green-50 text-green-700 border border-green-200': locationMessage?.type === 'success',
            'bg-blue-50 text-blue-700 border border-blue-200': locationMessage?.type === 'info',
            'bg-red-50 text-red-700 border border-red-200': locationMessage?.type === 'error'
          }"
        >
          {{ locationMessage?.text }}
        </div>

        <div class="space-y-5">
          <div class="flex gap-3">
            <button
              type="button"
              (click)="handleGetCurrentLocation()"
              [disabled]="isLocating"
              class="flex-1 py-3 px-4 rounded-xl border-2 border-[#E5A04D] text-[#E5A04D] hover:bg-orange-50 font-medium text-sm transition-colors flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {{ isLocating ? 'جاري التحديد...' : 'تحديد موقعي الحالي' }}
            </button>
            <button
              type="button"
              (click)="showMap = true"
              class="flex-1 py-3 px-4 rounded-xl border-2 border-gray-300 text-gray-700 hover:bg-gray-50 font-medium text-sm transition-colors flex items-center justify-center gap-2"
            >
              🗺️ تحديد على الخريطة
            </button>
          </div>

          <div>
            <label class="text-sm font-medium text-[#1A1A1A] mb-2 flex items-center gap-2">
              📍 عنوان المطعم الحالي
            </label>
            <div class="w-full min-h-12 px-4 py-3 border border-[#E5E7EB] rounded-[10px] text-sm bg-[#F8FAFC] text-[#374151]">
              {{ data.location || 'لم يتم تحديد العنوان بعد' }}
            </div>
          </div>

          <div>
            <label class="block text-sm font-medium text-[#1A1A1A] mb-2">الموقع على الخريطة</label>
            <div class="w-full h-64 border border-[#E5E7EB] rounded-xl overflow-hidden bg-[#F8FAFC] flex items-center justify-center">
              <div class="text-center">
                <div class="text-3xl mb-3">📍</div>
                <ng-container *ngIf="coords.lat && coords.lng; else noCoords">
                  <p class="text-sm text-[#6B7280] mb-1">الإحداثيات:</p>
                  <p class="text-sm font-mono text-[#1A1A1A] mb-2">
                    {{ coords.lat!.toFixed(6) }}, {{ coords.lng!.toFixed(6) }}
                  </p>
                  <p class="text-xs text-[#E5A04D]">نطاق التوصيل: {{ data.allowed_radius_km || 15 }} كم</p>
                </ng-container>
                <ng-template #noCoords>
                  <p class="text-sm text-[#9CA3AF]">لم يتم تحديد الموقع</p>
                </ng-template>
              </div>
            </div>
          </div>

          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="block text-xs text-[#6B7280] mb-1">خط العرض (Latitude)</label>
              <input
                type="text"
                [value]="coords.lat?.toFixed(6) || 'N/A'"
                readonly
                class="w-full h-10 px-3 bg-[#F3F4F6] border border-[#E5E7EB] rounded-lg text-sm font-mono text-[#6B7280]"
              />
            </div>
            <div>
              <label class="block text-xs text-[#6B7280] mb-1">خط الطول (Longitude)</label>
              <input
                type="text"
                [value]="coords.lng?.toFixed(6) || 'N/A'"
                readonly
                class="w-full h-10 px-3 bg-[#F3F4F6] border border-[#E5E7EB] rounded-lg text-sm font-mono text-[#6B7280]"
              />
            </div>
          </div>
        </div>
      </div>

      <div class="bg-white rounded-2xl shadow-sm p-7">
        <div class="mb-6">
          <h3 class="text-xl font-semibold text-[#1A1A1A] mb-1">إعدادات التوصيل</h3>
          <p class="text-sm text-[#6B7280]">حدد نطاق ورسوم التوصيل</p>
        </div>

        <div class="bg-[#F8FAFC] border border-[#E5E7EB] rounded-xl p-5 mb-6">
          <div class="flex items-center justify-between">
            <div class="flex items-center gap-3">
              <div class="w-10 h-10 bg-white rounded-full flex items-center justify-center">🚚</div>
              <div>
                <h4 class="text-base font-semibold text-[#1A1A1A]">خدمة التوصيل</h4>
                <p class="text-[13px] text-[#6B7280]">تفعيل التوصيل للعملاء</p>
              </div>
            </div>
            <app-toggle [enabled]="deliveryEnabled" (enabledChange)="handleDeliveryToggle($event)"></app-toggle>
          </div>
        </div>

        <div *ngIf="deliveryEnabled" class="space-y-6">
          <div>
            <label class="block text-sm font-medium text-[#1A1A1A] mb-3">
              أقصى مسافة للتوصيل <span class="text-[#10B981] text-xs">(قابل للتعديل)</span>
            </label>
            <div class="flex items-end gap-4">
              <div class="w-32">
                <input
                  type="number"
                  min="1"
                  max="50"
                  [ngModel]="data.allowed_radius_km || ''"
                  (ngModelChange)="onRadiusChange($event)"
                  class="w-full h-12 px-4 border border-[#E5E7EB] rounded-[10px] text-lg font-semibold text-center focus:outline-none focus:ring-2 focus:ring-[#E5A04D]/20 focus:border-[#E5A04D]"
                />
                <p class="text-xs text-[#9CA3AF] text-center mt-1">كم</p>
              </div>
              <div class="flex-1">
                <input
                  type="range"
                  min="1"
                  max="50"
                  [ngModel]="data.allowed_radius_km || 15"
                  (ngModelChange)="onRadiusChange($event)"
                  class="w-full h-2 bg-[#E5E7EB] rounded-full appearance-none cursor-pointer accent-[#E5A04D]"
                />
                <div class="flex justify-between text-xs text-[#9CA3AF] mt-1">
                  <span>1 كم</span>
                  <span>50 كم</span>
                </div>
              </div>
            </div>
          </div>

          <div>
            <label class="block text-sm font-medium text-[#1A1A1A] mb-3">
              رسوم التوصيل <span class="text-[#10B981] text-xs">(قابل للتعديل)</span>
            </label>
            <div class="relative w-48">
              <input
                type="number"
                min="0"
                [ngModel]="data.delivery_fees ?? ''"
                (ngModelChange)="onDeliveryFeesChange($event)"
                placeholder="20"
                class="w-full h-12 px-4 border border-[#E5E7EB] rounded-[10px] text-sm focus:outline-none focus:ring-2 focus:ring-[#E5A04D]/20 focus:border-[#E5A04D]"
              />
              <span class="absolute left-4 top-1/2 -translate-y-1/2 text-sm text-[#9CA3AF]">ج.م</span>
            </div>
            <p class="text-xs text-[#9CA3AF] mt-1">سيتم إضافة هذا المبلغ على كل طلب توصيل</p>
          </div>
        </div>
      </div>

      <app-location-picker
        *ngIf="showMap"
        [lat]="coords.lat || 30.0444"
        [lng]="coords.lng || 31.2357"
        [radiusKm]="data.allowed_radius_km || 15"
        (locationChange)="handleLocationChange($event.lat, $event.lng)"
        (close)="showMap = false"
      ></app-location-picker>
    </div>
  `,
})
export class LocationPricingTabComponent implements OnInit {
  @Input() data: Partial<RestaurantData> = {};
  @Output() dataChange = new EventEmitter<Partial<RestaurantData>>();

  deliveryEnabled = true;
  showMap = false;
  isLocating = false;
  coords: Coordinates = { lat: null, lng: null };
  locationMessage: LocationMessage | null = null;

  constructor(private readonly geocoding: GeocodingService) {}

  async ngOnInit(): Promise<void> {
    this.coords = { lat: this.data.latitude ?? null, lng: this.data.longitude ?? null };

    if (this.data.latitude && this.data.longitude) {
      return;
    }

    if (this.data.location && !this.data.latitude && !this.data.longitude) {
      const result = await this.geocoding.forwardGeocode(this.data.location);
      if (result) {
        this.coords = { lat: result.lat, lng: result.lng };
        this.emit({ latitude: result.lat, longitude: result.lng });
      }
    }
  }

  private emit(partial: Partial<RestaurantData>): void {
    this.dataChange.emit({ ...this.data, ...partial });
  }

  handleDeliveryToggle(enabled: boolean): void {
    this.deliveryEnabled = enabled;
  }

  onRadiusChange(value: number): void {
    this.emit({ allowed_radius_km: Number(value) || 0 });
  }

  onDeliveryFeesChange(value: number): void {
    this.emit({ delivery_fees: Number(value) || 0 });
  }

  async handleGetCurrentLocation(): Promise<void> {
    this.isLocating = true;
    this.locationMessage = null;

    if (!('geolocation' in navigator)) {
      this.locationMessage = { type: 'error', text: 'المتصفح لا يدعم تحديد الموقع' };
      this.isLocating = false;
      return;
    }

    if (typeof window !== 'undefined' && window.location.protocol !== 'https:' && window.location.hostname !== 'localhost') {
      this.locationMessage = {
        type: 'error',
        text: 'تحديد الموقع يتطلب اتصال آمن (HTTPS). يرجى استخدام الخريطة بدلاً من ذلك.',
      };
      this.isLocating = false;
      return;
    }

    if ('permissions' in navigator) {
      try {
        const permission = await navigator.permissions.query({ name: 'geolocation' as PermissionName });
        if (permission.state === 'denied') {
          this.locationMessage = {
            type: 'error',
            text: 'تم رفض إذن الموقع. يرجى تفعيل صلاحية الموقع من إعدادات المتصفح أو استخدم الخريطة.',
          };
          this.isLocating = false;
          return;
        }
      } catch {
        // ignore — permissions API not supported everywhere
      }
    }

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;

        const locationName = await this.geocoding.reverseGeocode(latitude, longitude);

        this.coords = { lat: latitude, lng: longitude };

        this.emit({ location: locationName, latitude, longitude });

        this.locationMessage = { type: 'info', text: '📍 تم تحديد الموقع - اضغط "حفظ التغييرات" للتأكيد' };
        setTimeout(() => (this.locationMessage = null), 5000);

        this.isLocating = false;
      },
      (error) => {
        let errorMessage = 'تعذر الوصول إلى موقعك الحالي';

        switch (error.code) {
          case error.PERMISSION_DENIED:
            errorMessage = 'تم رفض إذن الموقع. يرجى السماح بالوصول للموقع من إعدادات المتصفح أو استخدم الخريطة.';
            break;
          case error.POSITION_UNAVAILABLE:
            errorMessage = 'خدمة الموقع غير متاحة حالياً. تأكد من تفعيل GPS أو استخدم الخريطة.';
            break;
          case error.TIMEOUT:
            errorMessage = 'انتهت مهلة تحديد الموقع. حاول مرة أخرى أو استخدم الخريطة.';
            break;
        }

        this.locationMessage = { type: 'error', text: errorMessage };
        this.isLocating = false;
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 60000 }
    );
  }

  async handleLocationChange(lat: number, lng: number): Promise<void> {
    const locationName = await this.geocoding.reverseGeocode(lat, lng);

    this.coords = { lat, lng };

    this.emit({ location: locationName, latitude: lat, longitude: lng });

    this.locationMessage = { type: 'info', text: '📍 تم تحديد الموقع - اضغط "حفظ التغييرات" للتأكيد' };
    setTimeout(() => (this.locationMessage = null), 5000);
  }
}
