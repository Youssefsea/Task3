import { Component, OnDestroy, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Subscription } from 'rxjs';

import { VendorService } from '../../../servers/vendorservice';
import { AvailabilityFilter, Dish, SortOption } from './vendor.models';

import { AdminDishCardComponent } from './admin-dish-card';
import { AddDishModalComponent } from './add-dish-modal';
import { EditDishModalComponent } from './edit-dish-modal';
import { DeleteConfirmationModalComponent } from './delete-confirmation-modal';
import { ToastComponent } from './toast';


@Component({
  selector: 'app-dishes-management',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    AdminDishCardComponent,
    AddDishModalComponent,
    EditDishModalComponent,
    DeleteConfirmationModalComponent,
    ToastComponent,
  ],
  template: `
    <div class="min-h-screen bg-[#F8FAFC] py-6 px-4 md:px-6 lg:px-8" dir="rtl">
      <div class="max-w-[1400px] mx-auto">
        <div class="flex items-center justify-between mb-8 flex-wrap gap-4">
          <div class="flex items-center gap-4">
            <div class="w-12 h-12 bg-[#E5A04D] rounded-full flex items-center justify-center">
              <span class="text-white text-xl">🍽️</span>
            </div>
            <div>
              <h1 class="text-[28px] font-bold text-[#1A1A1A]">إدارة قائمة الأطباق</h1>
              <p class="text-sm text-[#6B7280]">أضف، عدّل، واحذف أطباقك بسهولة</p>
            </div>
            <span class="px-4 py-2 bg-[#FEF3E2] text-[#E5A04D] text-sm font-semibold rounded-full">
              {{ stats().total }} طبق
            </span>
          </div>

          <div class="flex items-center gap-3">
            <button
              (click)="isAddModalOpen.set(true)"
              class="flex items-center gap-2 px-6 py-3 bg-[#E5A04D] text-white rounded-xl hover:bg-[#D4903D] transition-colors"
            >
              <span class="text-lg">+</span>
              <span class="font-semibold">إضافة طبق جديد</span>
            </button>
          </div>
        </div>

        <div class="h-[30px]"></div>

        <div class="bg-white rounded-xl p-4 mb-6 flex items-center gap-4 flex-wrap">
          <div class="relative flex-1 min-w-[220px]">
            <span class="absolute right-3 top-1/2 -translate-y-1/2 text-[#9CA3AF]">🔍</span>
            <input
              type="text"
              [ngModel]="searchQuery()"
              (ngModelChange)="searchQuery.set($event)"
              placeholder="ابحث عن طبق بالاسم..."
              class="w-full h-11 pr-10 pl-4 border border-[#E5E7EB] rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#E5A04D]/20 focus:border-[#E5A04D]"
            />
          </div>

          <div class="relative">
            <select
              [ngModel]="selectedCategory()"
              (ngModelChange)="selectedCategory.set($event)"
              class="h-11 px-4 pr-10 border border-[#E5E7EB] rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#E5A04D]/20 focus:border-[#E5A04D] appearance-none bg-white min-w-[160px]"
            >
              @for (cat of categories(); track cat) {
                <option [value]="cat === 'الكل' ? '' : cat">{{ cat }}</option>
              }
            </select>
            <span class="absolute left-3 top-1/2 -translate-y-1/2 text-[#9CA3AF] pointer-events-none">⌄</span>
          </div>

          <div class="flex gap-2 flex-wrap">
            <button
              (click)="availabilityFilter.set('all')"
              [class]="'px-4 py-2 rounded-2xl text-sm font-medium transition-colors ' +
                (availabilityFilter() === 'all' ? 'bg-[#E5A04D] text-white' : 'bg-[#F3F4F6] text-[#6B7280] hover:bg-[#E5E7EB]')"
            >
              الكل
            </button>
            <button
              (click)="availabilityFilter.set('available')"
              [class]="'px-4 py-2 rounded-2xl text-sm font-medium transition-colors ' +
                (availabilityFilter() === 'available' ? 'bg-[#E5A04D] text-white' : 'bg-[#F3F4F6] text-[#6B7280] hover:bg-[#E5E7EB]')"
            >
              متاح ✓
            </button>
            <button
              (click)="availabilityFilter.set('unavailable')"
              [class]="'px-4 py-2 rounded-2xl text-sm font-medium transition-colors ' +
                (availabilityFilter() === 'unavailable' ? 'bg-[#E5A04D] text-white' : 'bg-[#F3F4F6] text-[#6B7280] hover:bg-[#E5E7EB]')"
            >
              غير متاح
            </button>
          </div>

          <div class="relative">
            <select
              [ngModel]="sortBy()"
              (ngModelChange)="sortBy.set($event)"
              class="h-11 px-4 pr-10 border border-[#E5E7EB] rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#E5A04D]/20 focus:border-[#E5A04D] appearance-none bg-white min-w-[140px]"
            >
              <option value="newest">الأحدث</option>
              <option value="name-asc">الاسم أ-ي</option>
              <option value="price-asc">السعر ↑</option>
              <option value="price-desc">السعر ↓</option>
            </select>
            <span class="absolute left-3 top-1/2 -translate-y-1/2 text-[#9CA3AF] pointer-events-none">⌄</span>
          </div>
        </div>

        <div class="h-[30px]"></div>

        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 mb-6">
          <div class="bg-white rounded-xl p-5 shadow-sm">
            <div class="flex items-center gap-3 mb-3">
              <div class="w-10 h-10 bg-[#DBEAFE] rounded-full flex items-center justify-center">
                <span class="text-[#3B82F6]">📄</span>
              </div>
            </div>
            <div class="text-[28px] font-bold text-[#1A1A1A] mb-1">{{ stats().total }}</div>
            <div class="text-sm text-[#6B7280]">إجمالي الأطباق</div>
          </div>

          <div class="bg-white rounded-xl p-5 shadow-sm">
            <div class="flex items-center gap-3 mb-3">
              <div class="w-10 h-10 bg-[#D1FAE5] rounded-full flex items-center justify-center">
                <span class="text-[#10B981]">✓</span>
              </div>
            </div>
            <div class="text-[28px] font-bold text-[#10B981] mb-1">{{ stats().available }}</div>
            <div class="text-sm text-[#6B7280]">أطباق متاحة</div>
          </div>

          <div class="bg-white rounded-xl p-5 shadow-sm">
            <div class="flex items-center gap-3 mb-3">
              <div class="w-10 h-10 bg-[#FEE2E2] rounded-full flex items-center justify-center">
                <span class="text-[#EF4444]">✕</span>
              </div>
            </div>
            <div class="text-[28px] font-bold text-[#EF4444] mb-1">{{ stats().unavailable }}</div>
            <div class="text-sm text-[#6B7280]">غير متاحة</div>
          </div>

          <div class="bg-white rounded-xl p-5 shadow-sm">
            <div class="flex items-center gap-3 mb-3">
              <div class="w-10 h-10 bg-[#E9D5FF] rounded-full flex items-center justify-center">
                <span class="text-[#9333EA]">🏷️</span>
              </div>
            </div>
            <div class="text-[28px] font-bold text-[#1A1A1A] mb-1">{{ stats().categories }}</div>
            <div class="text-sm text-[#6B7280]">تصنيفات</div>
          </div>
        </div>

        <div class="h-[30px]"></div>

        @if (isLoading()) {
          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            @for (i of [1,2,3,4,5,6]; track i) {
              <div class="bg-white rounded-2xl overflow-hidden shadow-sm">
                <div class="h-50 bg-[#F3F4F6] animate-pulse"></div>
                <div class="p-4 space-y-3">
                  <div class="h-5 bg-[#F3F4F6] rounded animate-pulse w-3/4"></div>
                  <div class="h-4 bg-[#F3F4F6] rounded animate-pulse"></div>
                  <div class="h-4 bg-[#F3F4F6] rounded animate-pulse w-5/6"></div>
                  <div class="h-6 bg-[#F3F4F6] rounded animate-pulse w-1/3"></div>
                </div>
              </div>
            }
          </div>
        } @else if (filteredDishes().length === 0) {
          <div class="bg-white rounded-2xl p-20 text-center">
            <div class="text-8xl mb-4">🍽️</div>
            <h3 class="text-xl font-semibold text-[#1A1A1A] mb-2">لا توجد أطباق بعد</h3>
            <p class="text-sm text-[#6B7280] mb-6">ابدأ بإضافة أول طبق لقائمتك</p>
            <button
              (click)="isAddModalOpen.set(true)"
              class="px-6 py-3 bg-[#E5A04D] text-white rounded-xl hover:bg-[#D4903D] transition-colors inline-flex items-center gap-2"
            >
              <span>+</span>
              <span>إضافة أول طبق</span>
            </button>
          </div>
        } @else {
          <div class="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-5">
            @for (dish of filteredDishes(); track dish.id) {
              <app-admin-dish-card
                [dish]="dish"
                (onEdit)="openEditModal($event)"
                (onDelete)="openDeleteModal($event)"
                (onToggleAvailability)="handleToggleAvailability($event.dishId, $event.isAvailable)"
              />
            }
          </div>
        }
      </div>

      <app-add-dish-modal
        [isOpen]="isAddModalOpen()"
        (close)="isAddModalOpen.set(false)"
        (add)="handleAddDish($event)"
      />

 <app-edit-dish-modal
  [isOpen]="isEditModalOpen()"
  [dish]="selectedDish()"
  (close)="closeEditModal()"
  (update)="handleUpdateDish($event.dishId, $event.data)"
/>

      <app-delete-confirmation-modal
        [isOpen]="isDeleteModalOpen()"
        [dish]="selectedDish()"
        (close)="closeDeleteModal()"
        (confirm)="handleDeleteDish($event)"
      />

      @if (toast()) {
        <app-toast
          [type]="toast()!.type"
          [message]="toast()!.message"
          (close)="toast.set(null)"
        />
      }
    </div>
  `,
})
export class DishesManagementComponent implements OnInit, OnDestroy {
  private vendor = inject(VendorService);
  private sub: Subscription | null = null;

  dishes = signal<Dish[]>([]);
  searchQuery = signal('');
  selectedCategory = signal('');
  availabilityFilter = signal<AvailabilityFilter>('all');
  sortBy = signal<SortOption>('newest');

  isAddModalOpen = signal(false);
  isEditModalOpen = signal(false);
  isDeleteModalOpen = signal(false);
  selectedDish = signal<Dish | null>(null);
  toast = signal<{ type: 'success' | 'error'; message: string } | null>(null);
  isLoading = signal(true);

  categories = computed(() => ['الكل', ...new Set(this.dishes().map((d) => d.category))]);

  filteredDishes = computed(() => {
    let result = [...this.dishes()];
    const q = this.searchQuery().toLowerCase();

    if (q) {
      result = result.filter((d) => d.name.toLowerCase().includes(q));
    }

    const cat = this.selectedCategory();
    if (cat && cat !== 'الكل') {
      result = result.filter((d) => d.category === cat);
    }

    const availability = this.availabilityFilter();
    if (availability === 'available') {
      result = result.filter((d) => d.isAvailable);
    } else if (availability === 'unavailable') {
      result = result.filter((d) => !d.isAvailable);
    }

    switch (this.sortBy()) {
      case 'name-asc':
        result.sort((a, b) => a.name.localeCompare(b.name, 'ar'));
        break;
      case 'price-asc':
        result.sort((a, b) => a.price - b.price);
        break;
      case 'price-desc':
        result.sort((a, b) => b.price - a.price);
        break;
      case 'newest':
      default:
        result.sort((a, b) => String(b.id).localeCompare(String(a.id)));
        break;
    }

    return result;
  });

  stats = computed(() => ({
    total: this.dishes().length,
    available: this.dishes().filter((d) => d.isAvailable).length,
    unavailable: this.dishes().filter((d) => !d.isAvailable).length,
    categories: new Set(this.dishes().map((d) => d.category)).size,
  }));

  ngOnInit(): void {
    this.fetchDishes();
  }

  ngOnDestroy(): void {
    this.sub?.unsubscribe();
  }

  private showToast(type: 'success' | 'error', message: string): void {
    this.toast.set({ type, message });
  }

  fetchDishes(): void {
    this.sub?.unsubscribe();
    this.isLoading.set(true);

    this.sub = this.vendor.getAllDishes().subscribe({
      next: (res) => {
        this.dishes.set(res.dishes || res || []);
        this.isLoading.set(false);
      },
      error: () => {
        this.showToast('error', 'حدث خطأ في تحميل الأطباق');
        this.isLoading.set(false);
      },
    });
  }

  async handleAddDish(dishData: {
    name: string;
    description: string;
    price: string;
    preparationTime: number|string;
    category: string;
    images: File[];
  }): Promise<void> {
    try {
      const formData = new FormData();
      formData.append('name', dishData.name);
      formData.append('description', dishData.description);
      formData.append('price', dishData.price);
      formData.append('preparationTime', dishData.preparationTime.toString());
      formData.append('category', dishData.category);
      dishData.images.forEach((image) => formData.append('images', image));

      await new Promise<void>((resolve, reject) => {
        this.vendor.addDish(formData).subscribe({ next: () => resolve(), error: (err) => reject(err) });
      });

      this.showToast('success', 'تم إضافة الطبق بنجاح ✓');
      this.fetchDishes();
    } catch (error) {
      this.showToast('error', 'حدث خطأ في إضافة الطبق');
      throw error;
    }
  }

async handleUpdateDish(
  dishId: string|number,
  data: { name: string; description: string; price: number; preparationTime: number; category: string },
): Promise<void> {
    try {
      await new Promise<void>((resolve, reject) => {
        this.vendor.updateDish(dishId, data).subscribe({ next: () => resolve(), error: (err) => reject(err) });
      });

      this.showToast('success', 'تم تحديث الطبق بنجاح ✓');
      this.fetchDishes();
    } catch (error) {
      this.showToast('error', 'حدث خطأ في تحديث الطبق');
      throw error;
    }
  }

  async handleDeleteDish(dishId: string|number): Promise<void> {
    try {
      await new Promise<void>((resolve, reject) => {
        this.vendor.deleteDish(dishId).subscribe({ next: () => resolve(), error: (err) => reject(err) });
      });

      this.showToast('success', 'تم حذف الطبق بنجاح ✓');
      this.fetchDishes();
    } catch (error) {
      this.showToast('error', 'حدث خطأ في حذف الطبق');
      throw error;
    }
  }

  handleToggleAvailability(dishId: string , isAvailable: boolean): void {
    this.vendor.toggleDishAvailability(dishId, isAvailable).subscribe({
      next: () => {
        this.dishes.update((prev) =>
          prev.map((d) => (d.id === dishId ? { ...d, isAvailable: isAvailable } : d)),
        );
        this.showToast('success', isAvailable ? 'الطبق متاح الآن ✓' : 'الطبق غير متاح حالياً');
      },
      error: () => this.showToast('error', 'حدث خطأ في تحديث حالة التوفر'),
    });
  }

  openEditModal(dish: Dish): void {
    this.selectedDish.set(dish);
    this.isEditModalOpen.set(true);
  }

  closeEditModal(): void {
    this.isEditModalOpen.set(false);
    this.selectedDish.set(null);
  }

  openDeleteModal(dish: Dish): void {
    this.selectedDish.set(dish);
    this.isDeleteModalOpen.set(true);
  }

  closeDeleteModal(): void {
    this.isDeleteModalOpen.set(false);
    this.selectedDish.set(null);
  }
}
