import { Injectable } from '@angular/core';
import { ApiService, isTimeoutError } from './api.service';
import {
  CartItemResponse,
  GroupedRestaurantResponse,
  OrderResponse,
  RestaurantCart,
} from '../models/cart.model';

function normalizeIsOpen(value: unknown): number {
  if (typeof value === 'number') return value;
  if (typeof value === 'boolean') return value ? 1 : 0;
  return 1;
}

@Injectable({ providedIn: 'root' })
export class CartService {
  constructor(private readonly api: ApiService) {}

  async fetchCart(signal?: AbortSignal): Promise<RestaurantCart[]> {
    const res = await this.api.get<{
      groupedByRestaurant?: GroupedRestaurantResponse[];
      cartItems?: CartItemResponse[];
    }>('/customer/view-cart', { signal });

    const data = res.data;
    const restaurants = data.groupedByRestaurant || [];

    if (restaurants.length === 0 && (!data.cartItems || data.cartItems.length === 0)) {
      return [];
    }

    if (restaurants.length > 0) {
      return restaurants.map((r: GroupedRestaurantResponse) => ({
        restaurantId: r.restaurantId,
        restaurantName: r.restaurantName,
        restaurantLocation: r.restaurantLocation,
        restaurantLogo: '',
        restaurantLat: r.restaurantLat ?? null,
        restaurantLng: r.restaurantLng ?? null,
        is_open: normalizeIsOpen(r.is_open ?? r.restaurantIsOpen),
        can_reserve: r.restaurantCanReserve || false,
        can_delivery: r.restaurantCanDeliver || false,
        delivery_fees: r.deliveryFee || 0,
        allowed_radius_km: r.allowed_radius_km,
        calculatedDeliveryFee: 0,
        distanceKm: 0,
        dishes: r.dishes.map((d) => ({
          dishId: d.dishId,
          dishName: d.name,
          description: d.description || '',
          image: d.image || '',
          price: d.price,
          quantity: d.quantity,
          subtotal: d.subtotal || d.price * d.quantity,
        })),
        totalPrice: r.totalPrice,
        totalItems: r.totalItems,
        orderType: 'instant' as const,
        reservationDate: '',
        reservationTime: '',
        isSelected: false,
      }));
    }

    const cartItems: CartItemResponse[] = data.cartItems || [];

    const grouped = cartItems.reduce((acc, item) => {
      const { restaurantId } = item;

      if (!acc[restaurantId]) {
        acc[restaurantId] = {
          restaurantId,
          restaurantName: item.restaurantName,
          restaurantLocation: item.restaurantLocation,
          restaurantLogo: '',
          restaurantLat: null,
          restaurantLng: null,
          is_open: normalizeIsOpen(item.is_open ?? item.restaurantIsOpen),
          can_reserve: item.restaurantCanReserve || false,
          can_delivery: item.restaurantCanDeliver || false,
          delivery_fees: item.deliveryFee || 0,
          allowed_radius_km: item.allowed_radius_km,
          calculatedDeliveryFee: 0,
          distanceKm: 0,
          dishes: [],
          totalPrice: 0,
          totalItems: 0,
          orderType: 'instant',
          reservationDate: '',
          reservationTime: '',
          isSelected: false,
        };
      }

      acc[restaurantId].dishes.push({
        dishId: item.dishId,
        dishName: item.name,
        description: item.description,
        image: item.image,
        price: item.price,
        quantity: item.quantity,
        subtotal: item.price * item.quantity,
      });

      acc[restaurantId].totalPrice += item.price * item.quantity;
      acc[restaurantId].totalItems += item.quantity;

      return acc;
    }, {} as Record<number, RestaurantCart>);

    return Object.values(grouped);
  }

  async updateDishQuantity(dishId: number, quantity: number): Promise<void> {
    await this.api.put('/customer/update-dish-quantity-in-cart', { dishId, quantity });
  }

  async removeDish(dishId: number): Promise<void> {
    await this.api.delete('/customer/remove-dish-from-cart', { data: { dishId } });
  }

  async placeOrder(payload: {
    is_reservation: boolean;
    lat: number;
    lng: number;
    restaurantId: number;
    reservation_date?: string;
  }): Promise<{ createdOrders: OrderResponse[]; failedOrders: { reason?: string }[] }> {
    const res = await this.api.post<{
      createdOrders?: OrderResponse[];
      failedOrders?: { reason?: string }[];
    }>('/customer/place-order', payload);

    return {
      createdOrders: res.data.createdOrders || [],
      failedOrders: res.data.failedOrders || [],
    };
  }

  async uploadPaymentProof(formData: FormData): Promise<{ success?: boolean; message?: string }> {
    const res = await this.api.post<{ success?: boolean; message?: string }>(
      '/customer/upload-payment-proof',
      formData
    );
    return res.data;
  }

  isTimeoutError(err: unknown): boolean {
    return isTimeoutError(err);
  }
}
