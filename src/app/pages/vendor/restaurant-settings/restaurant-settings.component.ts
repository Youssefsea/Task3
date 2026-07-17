import { ChangeDetectionStrategy, ChangeDetectorRef,Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { RestaurantInfoTabComponent } from './restaurant-info-tab.component';
import { LocationPricingTabComponent } from './location-pricing-tab.component';
import { AccountSecurityTabComponent } from './account-security-tab.component';
import { ApiService } from '../../../../servers/api.service';
import { GeocodingService } from '../../../../servers/geocoding.service';
import { RestaurantData, TabType } from './restaurant-data.model';

const EMPTY_RESTAURANT_DATA: RestaurantData = {
  name: '',
  email: '',
  phone: '',
  description: '',
  location: '',
  allowed_radius_km: 15,
  open_time: '',
  close_time: '',
  delivery_fees: 0,
  latitude: null,
  longitude: null,
};

@Component({
  selector: 'app-restaurant-settings',
  standalone: true,
  imports: [CommonModule, RestaurantInfoTabComponent, LocationPricingTabComponent, AccountSecurityTabComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div *ngIf="loading" class="min-h-screen bg-[#F8FAFC] flex items-center justify-center" dir="rtl">
      <div class="text-center">
        <div class="w-16 h-16 border-4 border-[#E5A04D] border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
        <p class="text-[#6B7280]">جاري تحميل البيانات...</p>
      </div>
    </div>

    <div *ngIf="!loading" class="min-h-screen bg-[#F8FAFC]" dir="rtl">
      <!-- Header -->
      <header class="bg-white border-b border-[#E5E7EB] sticky top-0 z-40">
        <div class="max-w-5xl mx-auto px-4 sm:px-6">
          <div class="h-16 flex items-center justify-between">
            <button
              (click)="goToDashboard()"
              class="flex items-center gap-2 text-[#6B7280] hover:text-[#1A1A1A] transition-colors"
            >
              <span>→</span>
              <span class="hidden sm:inline">العودة للوحة التحكم</span>
            </button>

            <h1 class="text-lg sm:text-xl font-bold text-[#1A1A1A]">إعدادات المطعم</h1>

            <button
              (click)="handleSave()"
              [disabled]="!hasChanges || saving"
              class="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all"
              [ngClass]="
                hasChanges && !saving
                  ? 'bg-[#E5A04D] text-white hover:bg-[#D4922F] shadow-md hover:shadow-lg'
                  : 'bg-[#E5E7EB] text-[#9CA3AF] cursor-not-allowed'
              "
            >
              <span *ngIf="saving">⏳</span>
              <span *ngIf="!saving">💾</span>
              <span class="hidden sm:inline">{{ saving ? 'جاري الحفظ...' : 'حفظ التغييرات' }}</span>
            </button>
          </div>
        </div>
      </header>

      <!-- Notifications -->
      <div *ngIf="error || successMessage" class="max-w-5xl mx-auto px-4 sm:px-6 pt-4">
        <div *ngIf="error" class="bg-[#FEF2F2] border border-[#FECACA] rounded-xl p-4 flex items-center gap-3">
          <span class="text-[#EF4444]">⚠️</span>
          <p class="text-sm text-[#EF4444]">{{ error }}</p>
          <button (click)="error = null" class="mr-auto text-[#EF4444] hover:text-[#DC2626]">✕</button>
        </div>
        <div *ngIf="successMessage" class="bg-[#D1FAE5] border border-[#10B981] rounded-xl p-4 flex items-center gap-3">
          <span class="text-[#10B981]">✓</span>
          <p class="text-sm text-[#065F46]">{{ successMessage }}</p>
        </div>
      </div>

      <!-- Main Content -->
      <main class="max-w-5xl mx-auto px-4 sm:px-6 py-6">
        <!-- Tab Navigation -->
        <div class="bg-white rounded-2xl shadow-sm mb-6 p-2">
          <div class="flex gap-2 overflow-x-auto">
            <button
              *ngFor="let tab of tabs"
              (click)="activeTab = tab.id"
              class="flex-1 min-w-35 flex items-center h-7 justify-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all"
              [ngClass]="
                activeTab === tab.id ? 'bg-[#E5A04D] text-white shadow-md' : 'text-[#6B7280] hover:bg-[#F3F4F6]'
              "
            >
              <span>{{ tab.icon }}</span>
              <span class="whitespace-nowrap">{{ tab.label }}</span>
            </button>
          </div>
        </div>

        <!-- Tab Content -->
        <div>
          <app-restaurant-info-tab
            *ngIf="activeTab === 'info'"
            [data]="formData"
            (dataChange)="handleChange($event)"
          ></app-restaurant-info-tab>

          <app-location-pricing-tab
            *ngIf="activeTab === 'location'"
            [data]="formData"
            (dataChange)="handleChange($event)"
          ></app-location-pricing-tab>

          <app-account-security-tab
            *ngIf="activeTab === 'security'"
            [data]="formData"
          ></app-account-security-tab>
        </div>

        <!-- Floating Actions - Mobile -->
        <div
          *ngIf="hasChanges"
          class="fixed bottom-4 left-2 right-2 bg-white/80 border-t border-gray-200 p-2 sm:hidden z-50 backdrop-blur-sm rounded-xl"
        >
          <div class="flex gap-2">
            <button
              (click)="handleReset()"
              class="flex-1 h-8 border border-gray-300 text-gray-600 rounded-lg font-semibold text-sm hover:bg-gray-100 transition-colors"
            >
              إلغاء
            </button>
            <button
              (click)="handleSave()"
              [disabled]="saving"
              class="flex-1 h-8 bg-orange-400 text-white rounded-lg font-semibold text-sm hover:bg-orange-500 transition-colors flex items-center justify-center gap-1 disabled:opacity-50"
            >
              {{ saving ? '⏳' : 'حفظ' }}
            </button>
          </div>
        </div>

        <!-- Changes Indicator -->
        <div
          *ngIf="hasChanges"
          class="hidden sm:block fixed bottom-6 left-6 bg-[#1A1A1A] text-white px-4 py-3 rounded-xl shadow-lg"
        >
          <div class="flex items-center gap-3">
            <div class="w-2 h-2 bg-[#E5A04D] rounded-full animate-pulse"></div>
            <span class="text-sm">لديك تغييرات غير محفوظة</span>
            <button (click)="handleReset()" class="text-xs text-[#9CA3AF] hover:text-white underline">تراجع</button>
          </div>
        </div>
      </main>
    </div>
  `,
})
export class RestaurantSettingsComponent implements OnInit {
  activeTab: TabType = 'info';
  loading = true;
  saving = false;
  error: string | null = null;
  successMessage: string | null = null;
  hasChanges = false;

  originalData: RestaurantData = { ...EMPTY_RESTAURANT_DATA };
  formData: RestaurantData = { ...EMPTY_RESTAURANT_DATA };

  readonly tabs: { id: TabType; label: string; icon: string }[] = [
    { id: 'info', label: 'معلومات المطعم', icon: '🏪' },
    { id: 'location', label: 'الموقع والتوصيل', icon: '📍' },
    { id: 'security', label: 'الحساب والأمان', icon: '🛡️' },
  ];

  constructor(
    private readonly router: Router,
    private readonly api: ApiService,
    private readonly geocoding: GeocodingService,
    private readonly cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.fetchProfile();
  }

  async fetchProfile(): Promise<void> {
    try {
      this.loading = true;
      this.error = null;
this.cdr.markForCheck();
      const res = await this.api.get<{ restaurantProfile: Record<string, any> }>('/restaurant/profile');
      const profile = res.data.restaurantProfile;

      const data: RestaurantData = {
        name: profile['name'] || '',
        email: profile['email'] || '',
        phone: profile['phone'] || '',
        description: profile['description'] || '',
        location: profile['location'] || '',
        allowed_radius_km: parseFloat(profile['allowed_radius_km']) || 15,
        open_time: profile['open_time'] || '',
        close_time: profile['close_time'] || '',
        delivery_fees: profile['delivery_fees'] || 0,
        latitude: null,
        longitude: null,
      };

      this.originalData = data;
      this.formData = { ...data };
    } catch (err: unknown) {
      const error = err as { error?: { message?: string } };
      this.error = error?.error?.message || 'حدث خطأ في تحميل البيانات';
    } finally {
      this.loading = false;
      this.cdr.markForCheck();
    }
  }

  private recomputeHasChanges(): void {
    const { latitude: fLat, longitude: fLng, ...formWithoutCoords } = this.formData;
    const { latitude: oLat, longitude: oLng, ...originalWithoutCoords } = this.originalData;

    const basicChanged = JSON.stringify(formWithoutCoords) !== JSON.stringify(originalWithoutCoords);
    const locationChanged = fLat !== oLat || fLng !== oLng;

    this.hasChanges = basicChanged || locationChanged;
  }

  handleChange(newData: Partial<RestaurantData>): void {
    this.formData = { ...this.formData, ...newData };
    this.error = null;
    this.successMessage = null;
    this.recomputeHasChanges();
  }

  async handleSave(): Promise<void> {
    try {
      this.saving = true;
      this.error = null;
      this.successMessage = null;
      this.cdr.markForCheck();
      const infoChanged =
        this.formData.name !== this.originalData.name ||
        this.formData.phone !== this.originalData.phone ||
        this.formData.email !== this.originalData.email ||
        this.formData.description !== this.originalData.description ||
        this.formData.open_time !== this.originalData.open_time ||
        this.formData.close_time !== this.originalData.close_time ||
        this.formData.delivery_fees !== this.originalData.delivery_fees;

      const locationChanged =
        this.formData.location !== this.originalData.location ||
        this.formData.latitude !== this.originalData.latitude ||
        this.formData.longitude !== this.originalData.longitude ||
        this.formData.allowed_radius_km !== this.originalData.allowed_radius_km;

      const promises: Promise<unknown>[] = [];

      if (infoChanged) {
        promises.push(
          this.api.put('/restaurant/change-info', {
            description: this.formData.description,
            location: this.formData.location,
            allowed_radius_km: Number(this.formData.allowed_radius_km),
            open_time: this.formData.open_time,
            close_time: this.formData.close_time,
            name: this.formData.name,
            email: this.formData.email,
            phone: this.formData.phone,
            delivery_fees: this.formData.delivery_fees,
          })
        );
      }

      if (locationChanged && this.formData.latitude && this.formData.longitude) {
        const deliveryPolygon = this.geocoding.generateCirclePolygon(
          this.formData.latitude,
          this.formData.longitude,
          this.formData.allowed_radius_km
        );

        promises.push(
          this.api.put('/restaurant/update-location', {
            req_latitude: this.formData.latitude,
            req_longitude: this.formData.longitude,
            allowed_radius_km: Number(this.formData.allowed_radius_km),
            delivery_area: deliveryPolygon,
            area_name: JSON.stringify(this.formData.location).split(',')[1] || this.formData.location,
            can_deliver: true,
            can_reserve: true,
            location: this.formData.location,
          })
        );
      }

      if (promises.length > 0) {
        await Promise.all(promises);
        this.originalData = { ...this.formData };
        this.successMessage = 'تم حفظ التغييرات بنجاح';
        this.router.navigate(['/login']);

      } else {
        this.successMessage = 'لا توجد تغييرات لحفظها';
      }

      this.recomputeHasChanges();
     setTimeout(() => {
        this.successMessage = null;
        this.cdr.markForCheck();
      }, 3000);
    } catch (err: unknown) {
      const error = err as { error?: { error?: string } };
      this.error = error?.error?.error || 'حدث خطأ في حفظ التغييرات';
    } finally {
      this.saving = false;
      this.cdr.markForCheck();
    }
  }

  handleReset(): void {
    this.formData = { ...this.originalData };
    this.error = null;
    this.successMessage = null;
    this.recomputeHasChanges();
  }

  goToDashboard(): void {
    this.router.navigate(['/restaurant/dashboard']);
  }
}
