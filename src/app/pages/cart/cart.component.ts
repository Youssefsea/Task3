import { Component, OnDestroy, OnInit, computed, effect, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';

import { CartHeaderComponent } from './components/cart-header.component';
import { NoticeBannerComponent } from './components/notice-banner.component';
import { RestaurantCartGroupComponent } from './components/restaurant-cart-group.component';
import { DeliveryLocationComponent } from './components/delivery-location.component';
import { PaymentMethodComponent } from './components/payment-method.component';
import { OrderSummaryComponent } from './components/order-summary.component';
import { CheckoutButtonComponent } from './components/checkout-button.component';
import { EmptyCartComponent } from './components/empty-cart.component';
import { LocationPickerModalComponent } from './components/location-picker-modal.component';
import { RestaurantSelectorComponent } from './components/restaurant-selector.component';
import { OrderSuccessModalComponent } from './components/order-success-modal.component';
import { ToastContainerComponent } from './components/toast-container.component';
import { CartSkeletonComponent } from './components/cart-skeleton.component';
import { CartErrorComponent } from './components/cart-error.component';

import { CartService } from './services/cart.service';
import { ToastService } from './services/toast.service';
import { CartCountService } from './services/cart-count.service';
import { calculateDistance } from './utils/geo.util';
import { LocationData, OrderSuccessState, PaymentMethodValue, RestaurantCart } from './models/cart.model';

@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [
    CommonModule,
    CartHeaderComponent,
    NoticeBannerComponent,
    RestaurantCartGroupComponent,
    DeliveryLocationComponent,
    PaymentMethodComponent,
    OrderSummaryComponent,
    CheckoutButtonComponent,
    EmptyCartComponent,
    LocationPickerModalComponent,
    RestaurantSelectorComponent,
    OrderSuccessModalComponent,
    ToastContainerComponent,
    CartSkeletonComponent,
    CartErrorComponent,
  ],
  template: `
    <app-toast-container></app-toast-container>

    @if (isLoading()) {
      <app-cart-skeleton></app-cart-skeleton>
    } @else if (loadError()) {
      <app-cart-error [message]="loadError()!" (retry)="fetchCart()" (back)="goBack()"></app-cart-error>
    } @else if (groupedCarts().length === 0) {
      <app-empty-cart (back)="goBack()" (browseRestaurants)="goExplore()"></app-empty-cart>
    } @else {
      <div class="min-h-screen bg-[#F5F5F5] pb-32" dir="rtl">
        <div class="h-4"></div>

        <app-cart-header
          [itemCount]="summary().totalItems"
          [hasItems]="groupedCarts().length > 0"
          (clearCart)="handleClearCart()"
          (back)="goBack()"
        ></app-cart-header>
        <div class="h-4"></div>

        @if (groupedCarts().length > 1) {
          <app-notice-banner></app-notice-banner>
        }

        <app-restaurant-selector
          [restaurants]="groupedCarts()"
          [selectedRestaurantId]="selectedRestaurantId()"
          [hasLocation]="!!deliveryLocation()"
          (selectRestaurant)="handleSelectRestaurant($event)"
        ></app-restaurant-selector>

        <div class="px-4 sm:px-5 pt-5">
          @for (restaurant of displayRestaurants(); track restaurant.restaurantId) {
            <app-restaurant-cart-group
              [restaurant]="restaurant"
              [orderNumber]="orderNumberFor(restaurant.restaurantId)"
              (quantityChange)="handleQuantityChange(restaurant.restaurantId, $event.dishId, $event.quantity)"
              (removeDish)="handleRemoveDish(restaurant.restaurantId, $event)"
              (orderTypeChange)="handleOrderTypeChange(restaurant.restaurantId, $event)"
              (reservationDateChange)="handleReservationDateChange(restaurant.restaurantId, $event)"
              (reservationTimeChange)="handleReservationTimeChange(restaurant.restaurantId, $event)"
            ></app-restaurant-cart-group>
          }
        </div>

        <app-delivery-location
          [location]="deliveryLocation()"
          (openLocationPicker)="isLocationModalOpen.set(true)"
        ></app-delivery-location>

        @if (selectedRestaurantId() || groupedCarts().length === 1) {
          <app-payment-method
            [paymentMethod]="paymentMethod()"
            [grandTotal]="summary().grandTotal"
            [paymentImage]="paymentImage()"
            [isDisabled]="isSubmitting()"
            (paymentMethodChange)="paymentMethod.set($event)"
            (imageSelect)="paymentImage.set($event)"
          ></app-payment-method>
        }

        <app-order-summary
          [summary]="summary()"
          [restaurants]="selectedRestaurant() ? [selectedRestaurant()!] : groupedCarts()"
        ></app-order-summary>

        <app-checkout-button
          [totalItems]="summary().totalItems"
          [totalRestaurants]="summary().totalRestaurants"
          [grandTotal]="summary().grandTotal"
          [isDisabled]="!!checkoutDisabledReason()"
          [disabledReason]="checkoutDisabledReason()"
          [isSubmitting]="isSubmitting()"
          (checkout)="handleCheckout()"
        ></app-checkout-button>

        <app-location-picker-modal
          [isOpen]="isLocationModalOpen()"
          [initialLocation]="deliveryLocation()"
          (close)="isLocationModalOpen.set(false)"
          (selectLocation)="deliveryLocation.set($event)"
        ></app-location-picker-modal>

        <app-order-success-modal [state]="orderSuccess()"></app-order-success-modal>
      </div>
    }
  `,
})
export class CartComponent implements OnInit, OnDestroy {
  private readonly router = inject(Router);
  private readonly cartService = inject(CartService);
  private readonly toast = inject(ToastService);
  private readonly cartCount = inject(CartCountService);

  private abortController: AbortController | null = null;
  private countdownTimer: ReturnType<typeof setTimeout> | null = null;

  // ---- state ----
  isLoading = signal(true);
  loadError = signal<string | null>(null);
  groupedCarts = signal<RestaurantCart[]>([]);
  deliveryLocation = signal<LocationData | null>(null);
  paymentMethod = signal<PaymentMethodValue>(null);
  paymentImage = signal<File | null>(null);
  isLocationModalOpen = signal(false);
  isSubmitting = signal(false);
  selectedRestaurantId = signal<number | null>(null);

  orderSuccess = signal<OrderSuccessState>({ show: false, orderId: null, countdown: 5, isReservation: false });

  // ---- derived state ----
  selectedRestaurant = computed(
    () => this.groupedCarts().find((r) => r.restaurantId === this.selectedRestaurantId()) ?? null
  );

  displayRestaurants = computed(() => (this.selectedRestaurant() ? [this.selectedRestaurant()!] : this.groupedCarts()));

  summary = computed(() => {
    const selected = this.selectedRestaurant();
    const carts = this.groupedCarts();

    if (selected) {
      return {
        totalRestaurants: 1,
        totalItems: selected.totalItems,
        subtotal: selected.totalPrice,
        totalDeliveryFees: selected.calculatedDeliveryFee || 0,
        grandTotal: selected.totalPrice + (selected.calculatedDeliveryFee || 0),
      };
    }

    const subtotal = carts.reduce((sum, r) => sum + r.totalPrice, 0);
    const totalDeliveryFees = carts.reduce((sum, r) => sum + (r.calculatedDeliveryFee || 0), 0);

    return {
      totalRestaurants: carts.length,
      totalItems: carts.reduce((sum, r) => sum + r.totalItems, 0),
      subtotal,
      totalDeliveryFees,
      grandTotal: subtotal + totalDeliveryFees,
    };
  });

  checkoutDisabledReason = computed((): string => {
    const carts = this.groupedCarts();
    if (carts.length === 0) return 'السلة فارغة';
    if (!this.deliveryLocation()) return 'حدد عنوان التوصيل';
    if (carts.length > 1 && !this.selectedRestaurantId()) return 'اختر مطعم للطلب';

    const restaurant = this.selectedRestaurant() ?? carts[0];
    if (!restaurant) return '';

    const isReservation = restaurant.orderType === 'reservation';

    if (restaurant.is_open === 0) return 'هذا المطعم مغلق حالياً ولا يمكن إتمام الطلب';

    if (!isReservation && restaurant.isOutsideDeliveryRadius) {
      const distance = restaurant.distanceKm > 0 ? restaurant.distanceKm.toFixed(1) : '';
      const radius = restaurant.allowed_radius_km ? restaurant.allowed_radius_km.toFixed(1) : '';
      return `المسافة خارج نطاق التوصيل${distance ? ` (${distance} كم${radius ? `، الحد ${radius} كم` : ''})` : ''}`;
    }

    if (isReservation) {
      if (!this.paymentMethod()) return 'اختر طريقة الدفع';
      if (!this.paymentImage()) return 'ارفع صورة إثبات الدفع';
      if (!restaurant.reservationDate || !restaurant.reservationTime) return 'حدد وقت الحجز';
    }

    return '';
  });

  constructor() {
    // Recompute distance / delivery fee whenever the delivery location changes (mirrors the useEffect on deliveryLocation).
    effect(() => {
      const location = this.deliveryLocation();
      if (!location) return;

      this.groupedCarts.update((prev) =>
        prev.map((restaurant) => {
          let distanceKm = 0;
          let calculatedFee = 0;
          let isOutsideDeliveryRadius = false;

          if (restaurant.restaurantLat && restaurant.restaurantLng) {
            distanceKm =
              Math.round(
                calculateDistance(location.lat, location.lng, restaurant.restaurantLat, restaurant.restaurantLng) * 100
              ) / 100;
            calculatedFee = Math.round(restaurant.delivery_fees * distanceKm);
            if (typeof restaurant.allowed_radius_km === 'number' && restaurant.allowed_radius_km > 0) {
              isOutsideDeliveryRadius = distanceKm > restaurant.allowed_radius_km;
            }
          } else {
            distanceKm = 5;
            calculatedFee = restaurant.delivery_fees * distanceKm;
          }

          return { ...restaurant, distanceKm, calculatedDeliveryFee: calculatedFee, isOutsideDeliveryRadius };
        })
      );
    });

    // Countdown + redirect once an order succeeds (mirrors the useEffect on orderSuccess).
    effect(() => {
      const state = this.orderSuccess();
      if (!state.show) return;

      if (this.countdownTimer) clearTimeout(this.countdownTimer);

      if (state.countdown <= 0) {
        this.router.navigate(['/explore']);
        return;
      }

      this.countdownTimer = setTimeout(() => {
        this.orderSuccess.update((prev) => ({ ...prev, countdown: prev.countdown - 1 }));
      }, 1000);
    });
  }

  ngOnInit(): void {
    this.fetchCart();
  }

  ngOnDestroy(): void {
    this.abortController?.abort();
    if (this.countdownTimer) clearTimeout(this.countdownTimer);
  }

  async fetchCart(): Promise<void> {
    this.abortController?.abort();
    this.abortController = new AbortController();

    try {
      this.isLoading.set(true);
      this.loadError.set(null);

      const carts = await this.cartService.fetchCart(this.abortController.signal);
      this.groupedCarts.set(carts);

      if (carts.length === 1) this.selectedRestaurantId.set(carts[0].restaurantId);
    } catch (err) {
      const message = this.cartService.isTimeoutError(err)
        ? 'انتهت المهلة أثناء تحميل السلة. حاول مرة أخرى.'
        : 'حدث خطأ في تحميل السلة';
      this.loadError.set(message);
      this.toast.error('حدث خطأ في تحميل السلة');
    } finally {
      this.isLoading.set(false);
    }
  }

  orderNumberFor(restaurantId: number): number {
    const carts = this.groupedCarts();
    return carts.length > 1 ? carts.findIndex((r) => r.restaurantId === restaurantId) + 1 : 1;
  }

  async handleQuantityChange(restaurantId: number, dishId: number, newQuantity: number): Promise<void> {
    if (newQuantity < 1) return;

    const currentDish = this.groupedCarts()
      .find((r) => r.restaurantId === restaurantId)
      ?.dishes.find((d) => d.dishId === dishId);
    const quantityDiff = newQuantity - (currentDish?.quantity ?? 0);

    try {
      await this.cartService.updateDishQuantity(dishId, newQuantity);

      this.groupedCarts.update((prev) =>
        prev.map((r) => {
          if (r.restaurantId !== restaurantId) return r;

          const updatedDishes = r.dishes.map((d) =>
            d.dishId !== dishId ? d : { ...d, quantity: newQuantity, subtotal: d.price * newQuantity }
          );

          return {
            ...r,
            dishes: updatedDishes,
            totalPrice: updatedDishes.reduce((sum, d) => sum + d.subtotal, 0),
            totalItems: updatedDishes.reduce((sum, d) => sum + d.quantity, 0),
          };
        })
      );

      if (quantityDiff > 0) this.cartCount.incrementCount(quantityDiff);
      else if (quantityDiff < 0) this.cartCount.decrementCount(Math.abs(quantityDiff));

      this.toast.success('تم تحديث الكمية');
    } catch {
      this.toast.error('حدث خطأ في تحديث الكمية');
    }
  }

  async handleRemoveDish(restaurantId: number, dishId: number): Promise<void> {
    const removedQuantity =
      this.groupedCarts()
        .find((r) => r.restaurantId === restaurantId)
        ?.dishes.find((d) => d.dishId === dishId)?.quantity ?? 0;

    try {
      await this.cartService.removeDish(dishId);

      const updated = this.groupedCarts().map((r) => {
        if (r.restaurantId !== restaurantId) return r;

        const updatedDishes = r.dishes.filter((d) => d.dishId !== dishId);
        return {
          ...r,
          dishes: updatedDishes,
          totalPrice: updatedDishes.reduce((sum, d) => sum + d.subtotal, 0),
          totalItems: updatedDishes.reduce((sum, d) => sum + d.quantity, 0),
        };
      });

      const filtered = updated.filter((r) => r.dishes.length > 0);
      this.groupedCarts.set(filtered);

      if (this.selectedRestaurantId() && !filtered.find((r) => r.restaurantId === this.selectedRestaurantId())) {
        this.selectedRestaurantId.set(filtered.length === 1 ? filtered[0].restaurantId : null);
      }

      this.cartCount.decrementCount(removedQuantity);
      this.toast.success('تم حذف الطبق من السلة');
    } catch {
      this.toast.error('حدث خطأ في حذف الطبق');
    }
  }

  async handleClearCart(): Promise<void> {
    if (!confirm('هل أنت متأكد من إفراغ السلة بالكامل؟')) return;

    try {
      await Promise.all(
        this.groupedCarts().flatMap((r) => r.dishes.map((d) => this.cartService.removeDish(d.dishId)))
      );

      this.groupedCarts.set([]);
      this.selectedRestaurantId.set(null);
      this.cartCount.setCount(0);
      this.toast.success('تم إفراغ السلة');
    } catch {
      this.toast.error('حدث خطأ في إفراغ السلة');
    }
  }

  handleSelectRestaurant(restaurantId: number): void {
    this.selectedRestaurantId.set(restaurantId);
    this.paymentImage.set(null);
  }

  handleOrderTypeChange(restaurantId: number, orderType: 'instant' | 'reservation'): void {
    this.groupedCarts.update((prev) => prev.map((r) => (r.restaurantId === restaurantId ? { ...r, orderType } : r)));
  }

  handleReservationDateChange(restaurantId: number, date: string): void {
    this.groupedCarts.update((prev) =>
      prev.map((r) => (r.restaurantId === restaurantId ? { ...r, reservationDate: date } : r))
    );
  }

  handleReservationTimeChange(restaurantId: number, time: string): void {
    this.groupedCarts.update((prev) =>
      prev.map((r) => (r.restaurantId === restaurantId ? { ...r, reservationTime: time } : r))
    );
  }

  async handleCheckout(): Promise<void> {
    const disabledReason = this.checkoutDisabledReason();
    if (disabledReason) {
      this.toast.error(disabledReason);
      return;
    }

    const restaurantToOrder = this.selectedRestaurant() ?? this.groupedCarts()[0];
    if (!restaurantToOrder) return;

    this.isSubmitting.set(true);

    try {
      const isReservationOrder = restaurantToOrder.orderType === 'reservation';
      const reservationDate = isReservationOrder
        ? `${restaurantToOrder.reservationDate} ${restaurantToOrder.reservationTime}`
        : undefined;

      const location = this.deliveryLocation()!;

      const { createdOrders, failedOrders } = await this.cartService.placeOrder({
        is_reservation: isReservationOrder,
        lat: location.lat,
        lng: location.lng,
        restaurantId: restaurantToOrder.restaurantId,
        ...(reservationDate ? { reservation_date: reservationDate } : {}),
      });

      if (createdOrders.length === 0) {
        this.toast.error(failedOrders[0]?.reason || 'فشل في إنشاء الطلب');
        return;
      }

      const ourOrder =
        createdOrders.find(
          (o) => o.restaurantId === restaurantToOrder.restaurantId || o.restaurantId === String(restaurantToOrder.restaurantId)
        ) ?? createdOrders[0];

      const method = this.paymentMethod();
      const image = this.paymentImage();

      if (isReservationOrder && method && image) {
        const formData = new FormData();
        formData.append('orderId', ourOrder.orderId.toString());
        formData.append('payment_method', method);
        formData.append('images', image);

        const paymentResponse = await this.cartService.uploadPaymentProof(formData);

        if (paymentResponse.success === false) {
          this.toast.error(paymentResponse.message || 'فشل في رفع إثبات الدفع');
          return;
        }
      }

      this.groupedCarts.update((prev) => prev.filter((r) => r.restaurantId !== restaurantToOrder.restaurantId));
      this.selectedRestaurantId.set(null);
      this.paymentImage.set(null);
      this.paymentMethod.set(null);

      this.orderSuccess.set({ show: true, orderId: ourOrder.orderId, countdown: 5, isReservation: isReservationOrder });
    } catch (err: unknown) {
      const axiosError = err as { error?: { error?: string; message?: string } };
      this.toast.error(axiosError?.error?.error ?? axiosError?.error?.message ?? 'حدث خطأ في إنشاء الطلب');
    } finally {
      this.isSubmitting.set(false);
    }
  }

  goBack(): void {
    window.history.back();
  }

  goExplore(): void {
    this.router.navigate(['/explore']);
  }
}
