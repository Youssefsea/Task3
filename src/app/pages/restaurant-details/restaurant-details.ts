import { Component, OnDestroy, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule, Location } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { firstValueFrom } from 'rxjs';

import { RestaurantService } from '../../../servers/Customer.service';
import { CartService } from '../../../servers/CartService';

import { cn } from '../explore/utils';
import { DishCardSkeletonComponent} from './DishCardSkeletonComponent';
import { EmptyStateComponent } from './EmptyStateComponent';
import { RestaurantHeaderComponent } from './Restaurant header.component';
import { DishCardComponent } from './dishCart';
import { DishDetailModalComponent } from './DishModel';
import { FloatingCartBarComponent } from './FloatingDish';

@Component({
  selector: 'app-restaurant',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    DishCardSkeletonComponent,
    EmptyStateComponent,
    RestaurantHeaderComponent,
    DishCardComponent,
    DishDetailModalComponent,
    FloatingCartBarComponent,
  ],
  templateUrl: './restaurant-details.html',
  styleUrl: './restaurant-details.css',
})
export class RestaurantComponent implements OnInit, OnDestroy {
  private api = inject(RestaurantService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private location = inject(Location);
  private cartService = inject(CartService);

readonly restaurantName = this.route.snapshot.paramMap.get('name') || '';

  // ── State ──
  restaurant = signal<any | null>(null);
  dishes = signal<any[]>([]);
  coverImage = signal('');
  isLoading = signal(true);
  error = signal<string | null>(null);
  activeCategory = signal('الكل');
  selectedDish = signal<any | null>(null);
  isModalOpen = signal(false);
  cart = this.cartService.cart;
  searchQuery = signal('');

  private categoryEls: Record<string, HTMLElement | null> = {};
  private closeTimeout?: ReturnType<typeof setTimeout>;

  cn = cn;


  categories = computed(() => {
    const unique = [...new Set(this.dishes().map((d) => d.category).filter((c): c is string => !!c))];
    return ['الكل', ...unique];
  });

  filteredDishes = computed(() => {
    const q = this.searchQuery().toLowerCase();
    return this.dishes().filter((d) => {
      const matchSearch = !q || d.name.toLowerCase().includes(q) || d.description?.toLowerCase().includes(q);
      const matchCat = this.activeCategory() === 'الكل' || d.category === this.activeCategory();
      return matchSearch && matchCat;
    });
  });

  dishesByCategory = computed(() => {
    const cats = this.categories();
    const filtered = this.filteredDishes();
    return cats.reduce((acc, cat) => {
      if (cat === 'الكل') return acc;
      acc[cat] = filtered.filter((d) => d.category === cat);
      return acc;
    }, {} as Record<string, any[]>);
  });

  dishesByCategoryEntries = computed(() => Object.entries(this.dishesByCategory()));

  cartItemCount = computed(() => Object.values(this.cart()).reduce((s, q) => s + q, 0));

  cartTotal = computed(() =>
    Object.entries(this.cart()).reduce((s, [id, q]) => {
      const d = this.dishes().find((d) => String(d.id) === id);
      return s + (d?.price || 0) * q;
    }, 0),
  );

  isRestaurantOpen = computed(() => {
    const r = this.restaurant();
    return r ? r.is_open !== 0 && r.is_open !== false : false;
  });

  displayName = computed(() => {
    const r = this.restaurant();
    return r?.restaurant_name || r?.name || this.restaurantName;
  });

  ngOnInit(): void {
    this.load();
  }

  ngOnDestroy(): void {
    if (this.closeTimeout) clearTimeout(this.closeTimeout);
  }


  private async fetchRestaurant(): Promise<any | null> {
    try {
      const res = await firstValueFrom(
        this.api.get<{ restaurant: any[] }>('/restaurant/search-by-name', {
          params: { name: this.restaurantName.trim() },
        }),
      );


      const list = res.restaurant || [];
      const data =
        list.find((r) => r.restaurant_name?.trim() === this.restaurantName.trim()) || list[0] || null;

      if (data) {
        this.restaurant.set(data);
        return data;
      }
      this.error.set('المطعم غير موجود');
      return null;
    } catch (err: any) {
      console.error('fetchRestaurant failed:', err);
      this.error.set(err?.status === 404 ? 'المطعم غير موجود' : 'حدث خطأ في تحميل بيانات المطعم');
      return null;
    }
  }

  private async fetchDishes(restaurantId: number | string): Promise<void> {
    try {
      const res = await firstValueFrom(
        this.api.post<{ dishes: any[] }>('/restaurant/all-dishes-for-restaurantE', { restaurantId }),
      );
      const raw = res.dishes || [];
      const processed = raw.map((d, i) => ({ ...d, isPopular: i < 3 }));
      this.dishes.set(processed);
      const img = processed[0]?.image?.split(',')[0]?.trim();
      if (img) this.coverImage.set(img);
    } catch (err) {
      console.error('fetchDishes failed:', err);
    }
  }

  private async fetchCart(): Promise<void> {
    await this.cartService.loadCart();
  }

  private async load(): Promise<void> {
    this.isLoading.set(true);
    this.error.set(null);

    const data = await this.fetchRestaurant();
    if (data) {
      await Promise.all([this.fetchDishes(data.id), this.fetchCart()]);
    }
    this.isLoading.set(false);
  }

  reload(): void {
    this.load();
  }


  async handleAddToCart(
    dishId: number | string,
    quantity: number,
    notes?: string
  ): Promise<void> {

    const r = this.restaurant();

    if (r?.is_open === 0 || r?.is_open === false) return;

    const current = this.cartService.getQuantity(dishId);

    try {

      if (quantity <= 0) {
        await this.cartService.removeDish(dishId);
      }

      else if (current === 0) {
        await this.cartService.addDish(dishId, quantity, notes);
      }

      else {
        await this.cartService.updateQuantity(dishId, quantity);
      }

    } catch (err) {
      console.error(err);
    }
  }

  onDishAddQty(e: { dishId: number | string; qty: number; notes?: string }): void {
    this.handleAddToCart(e.dishId, e.qty, e.notes);
  }

  cartQtyFor(dishId: number | string): number {
    return this.cartService.getQuantity(dishId);
  }


  openDishModal(dish: any): void {
    this.selectedDish.set(dish);
    this.isModalOpen.set(true);
  }

  closeDishModal(): void {
    this.isModalOpen.set(false);
    this.closeTimeout = setTimeout(() => this.selectedDish.set(null), 300);
  }


  setCategoryEl(cat: string, el: HTMLElement | null): void {
    this.categoryEls[cat] = el;
  }

  selectCategory(cat: string): void {
    this.activeCategory.set(cat);
    if (cat !== 'الكل') {
      const el = this.categoryEls[cat];
      if (el) window.scrollTo({ top: el.offsetTop - 120, behavior: 'smooth' });
    }
  }

  goBack(): void {
    this.location.back();
  }

  goToNotFound(): void {
    this.router.navigate(['/customer/home']);
  }

  goToCart(): void {
    this.router.navigate(['/customer/cart']);
  }

  get isNotFound(): boolean {
    return !!this.error()?.includes('غير موجود');
  }
}
