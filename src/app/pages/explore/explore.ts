import {
  AfterViewInit,
  Component,
  DestroyRef,
  ElementRef,
  OnDestroy,
  OnInit,
  ViewChild,
  computed,
  inject,
  signal,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { toObservable } from '@angular/core/rxjs-interop';
import { debounceTime, distinctUntilChanged, firstValueFrom } from 'rxjs';

import { RestaurantService } from '../../../servers/Customer.service';
import { RestaurantCardComponent } from './restaurant-cart';
import { RestaurantCardSkeletonComponent, EmptyStateComponent } from './ui.components';
import { cn } from './utils';

const RESTAURANTS_CACHE_TTL = 60_000;
const RESTAURANTS_PER_PAGE = 9;

type RestaurantsCache = {
  data: any[];
  dishes: Record<string, any[]>;
  updatedAt: number;
} | null;

interface FilterChip {
  label: string;
  icon: 'nearby' | 'delivery' | 'booking';
  active: () => boolean;
  loading: () => boolean;
  onClick: () => void;
}

@Component({
  selector: 'app-explore',
  standalone: true,
  imports: [CommonModule, FormsModule, RestaurantCardComponent, RestaurantCardSkeletonComponent, EmptyStateComponent],
  templateUrl: './explore.html',
})
export class ExploreComponent implements OnInit, AfterViewInit, OnDestroy {
  private api = inject(RestaurantService);
  private destroyRef = inject(DestroyRef);

  @ViewChild('infiniteScrollTrigger') infiniteScrollTrigger?: ElementRef<HTMLDivElement>;
  private observer?: IntersectionObserver;

  // ── State ──
  allRestaurants = signal<any[]>([]);
  // IDs from the API are Mongo-style strings ("6a58615c..."), not numbers — keep them as strings everywhere.
  nearbyRestaurantIds = signal<Set<string>>(new Set());
  restaurantDishes = signal<Record<string, any[]>>({});
  searchQuery = signal('');
  debouncedSearch = signal('');
  activeCategory = signal<string | null>(null);
  nearbyOnly = signal(false);
  deliveryOnly = signal(false);
  bookingOnly = signal(false);
  isLoading = signal(true);
  isFetchingMore = signal(false);
  isLocating = signal(false);
  loadError = signal<string | null>(null);
  city = signal<string | null>(null);
  page = signal(1);
  hasMore = signal(true);

  private restaurantsCache: RestaurantsCache = null;
  private initialAbort?: AbortController;
  private moreAbort?: AbortController;

  cn = cn;

  // NG0203 fix: toObservable() must run in an injection context (constructor,
  // factory, or field initializer) — NOT inside ngOnInit(). This field
  // initializer runs during construction, which is a valid context.
  private searchQuery$ = toObservable(this.searchQuery);

  // ── Derived state ──
  filteredRestaurants = computed(() => {
    let filtered = [...this.allRestaurants()];
    const q = this.debouncedSearch().toLowerCase();

    if (q) {
      filtered = filtered.filter((r) => r.restaurant_name?.toLowerCase().includes(q));
    }
    const cat = this.activeCategory();
    if (cat) {
      const dishesMap = this.restaurantDishes();
      filtered = filtered.filter((r) => (dishesMap[r.id] || []).some((d) => d.category === cat));
    }
    if (this.nearbyOnly()) {
      const ids = this.nearbyRestaurantIds();
      filtered = filtered.filter((r) => ids.has(r.id));
    }
    if (this.deliveryOnly()) filtered = filtered.filter((r) => r.can_deliver);
    if (this.bookingOnly()) filtered = filtered.filter((r) => r.can_reserve);

    return filtered;
  });

  activeFiltersCount = computed(
    () => [this.nearbyOnly(), this.deliveryOnly(), this.bookingOnly()].filter(Boolean).length,
  );

  filterChips: FilterChip[] = [
    {
      label: 'قريب مني',
      icon: 'nearby',
      active: () => this.nearbyOnly(),
      loading: () => this.isLocating(),
      onClick: () => (this.nearbyOnly() ? this.nearbyOnly.set(false) : this.handleGetLocation()),
    },
    {
      label: 'يوصل',
      icon: 'delivery',
      active: () => this.deliveryOnly(),
      loading: () => false,
      onClick: () => this.deliveryOnly.update((v) => !v),
    },
    {
      label: 'حجز',
      icon: 'booking',
      active: () => this.bookingOnly(),
      loading: () => false,
      onClick: () => this.bookingOnly.update((v) => !v),
    },
  ];

  ngOnInit(): void {
    // debounce the search box, same 300ms as the old useDebounce hook.
    // this.searchQuery$ was already created safely in the field initializer above.
    this.searchQuery$
      .pipe(debounceTime(300), distinctUntilChanged())
      .subscribe((v) => this.debouncedSearch.set(v));

    this.fetchAllRestaurants();
  }

  ngAfterViewInit(): void {
    if (!this.infiniteScrollTrigger) return;
    this.observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && this.hasMore() && !this.isLoading() && !this.isFetchingMore()) {
          this.fetchMoreRestaurants();
        }
      },
      { threshold: 0.1 },
    );
    this.observer.observe(this.infiniteScrollTrigger.nativeElement);
  }

  ngOnDestroy(): void {
    this.initialAbort?.abort();
    this.moreAbort?.abort();
    this.observer?.disconnect();
  }

  // ── Fetching ──

  private async fetchAllDishes(): Promise<Record<string, any[]>> {
    try {
      const res: any = await firstValueFrom(
        this.api.post('/restaurant/all-dishes-for-restaurantE', {}),
      );
      const raw: Record<string, any[]> = res.dishes || {};
      const normalized: Record<string, any[]> = {};
      for (const [restaurantId, dishes] of Object.entries(raw)) {
        normalized[restaurantId] = dishes.map((dish) => ({
          ...dish,
          price: parseFloat(String(dish.price)),
        }));
      }
      return normalized;
    } catch (err) {
      console.error('fetchAllDishes failed:', err);
      return {};
    }
  }

  async fetchAllRestaurants(): Promise<void> {
    const cache = this.restaurantsCache;
    const cacheIsFresh = cache && Date.now() - cache.updatedAt < RESTAURANTS_CACHE_TTL;

    if (cacheIsFresh) {
      this.allRestaurants.set(cache!.data);
      this.restaurantDishes.set(cache!.dishes);
      this.isLoading.set(false);
      return;
    }

    this.isLoading.set(true);
    this.loadError.set(null);

    try {
      const [restaurantsRes, dishesMap] = await Promise.all([
        firstValueFrom(
          this.api.get<{ restaurants: any[] }>('/restaurant/all', {
            params: { page: 1, limit: RESTAURANTS_PER_PAGE },
          }),
        ),
        this.fetchAllDishes(),
      ]);

      const restaurants = restaurantsRes.restaurants || [];

      this.allRestaurants.set(restaurants);
      this.restaurantDishes.set(dishesMap);
      this.page.set(1);
      this.hasMore.set(restaurants.length === RESTAURANTS_PER_PAGE);

      this.restaurantsCache = { data: restaurants, dishes: dishesMap, updatedAt: Date.now() };
    } catch (err) {
      console.error('fetchAllRestaurants failed:', err);
      this.loadError.set('تعذر تحميل المطاعم حالياً');
    } finally {
      this.isLoading.set(false);
    }
  }

  async fetchMoreRestaurants(): Promise<void> {
    if (this.isFetchingMore() || !this.hasMore() || this.isLoading()) return;

    this.isFetchingMore.set(true);
    const nextPage = this.page() + 1;

    try {
      const res = await firstValueFrom(
        this.api.get<{ restaurants: any[] }>('/restaurant/all', {
          params: { page: nextPage, limit: RESTAURANTS_PER_PAGE },
        }),
      );
      const newRestaurants = res.restaurants || [];

      this.allRestaurants.update((prev) => [...prev, ...newRestaurants]);
      this.page.set(nextPage);
      this.hasMore.set(newRestaurants.length === RESTAURANTS_PER_PAGE);
    } catch (err) {
      console.error('fetchMoreRestaurants failed:', err);
    } finally {
      this.isFetchingMore.set(false);
    }
  }

  private async fetchNearbyRestaurants(latitude: number, longitude: number): Promise<void> {
    try {
      const res: any = await firstValueFrom(
        this.api.post('/customer/nearest-restaurants', { lng: longitude, lat: latitude }),
      );
      if (res.nearby_restaurants?.length > 0) {
        const ids = new Set<string>(
          res.nearby_restaurants.map((r: { restaurant_id?: string; id: string }) => r.restaurant_id ?? r.id),
        );
        this.nearbyRestaurantIds.set(ids);
        this.nearbyOnly.set(true);
      } else {
        this.nearbyRestaurantIds.set(new Set());
        this.nearbyOnly.set(false);
      }
    } catch (err) {
      console.error('fetchNearbyRestaurants failed:', err);
      this.nearbyRestaurantIds.set(new Set());
    }
  }

  private async getLocationName(latitude: number, longitude: number): Promise<string | null> {
    try {
      const url = `https://nominatim.openstreetmap.org/reverse?lat=${latitude}&lon=${longitude}&format=json&accept-language=ar`;
      const res = await fetch(url);
      const data = await res.json();
      return data?.address?.city || data?.address?.town || null;
    } catch {
      return null;
    }
  }

  private getCurrentPosition(): Promise<{ lat: number; lng: number }> {
    return new Promise((resolve, reject) => {
      if (!navigator.geolocation) {
        reject(new Error('Geolocation not supported'));
        return;
      }
      navigator.geolocation.getCurrentPosition(
        (pos) => resolve({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
        (err) => reject(err),
      );
    });
  }

  async handleGetLocation(): Promise<void> {
    this.isLocating.set(true);
    try {
      const pos = await this.getCurrentPosition();
      const [locationName] = await Promise.all([
        this.getLocationName(pos.lat, pos.lng),
        this.fetchNearbyRestaurants(pos.lat, pos.lng),
      ]);
      this.city.set(locationName);
    } catch (err) {
      console.error('handleGetLocation failed:', err);
    } finally {
      this.isLocating.set(false);
    }
  }

  clearAllFilters(): void {
    this.searchQuery.set('');
    this.debouncedSearch.set('');
    this.nearbyOnly.set(false);
    this.deliveryOnly.set(false);
    this.bookingOnly.set(false);
    this.activeCategory.set(null);
  }

  onSearchInput(value: string): void {
    this.searchQuery.set(value);
  }
}
