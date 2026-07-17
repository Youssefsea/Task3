export interface LocationData {
  lat: number;
  lng: number;
  address: string;
  accuracy?: number;
}

export type PaymentMethodValue = 'vodafone_cash' | 'instapay' | 'cash' | 'bank_transfer' | null;

export interface CartDish {
  dishId: number;
  dishName: string;
  description: string;
  image: string;
  price: number;
  quantity: number;
  subtotal: number;
}

export interface CartSummary {
  totalRestaurants: number;
  totalItems: number;
  subtotal: number;
  totalDeliveryFees: number;
  grandTotal: number;
}

export interface RestaurantCart {
  restaurantId: number;
  restaurantName: string;
  restaurantLocation: string;
  restaurantLogo: string;
  restaurantLat: number | null;
  restaurantLng: number | null;
  is_open: number; // 1 = open, 0 = closed
  can_reserve: boolean;
  can_delivery: boolean;
  delivery_fees: number;
  allowed_radius_km?: number;
  calculatedDeliveryFee: number;
  distanceKm: number;
  isOutsideDeliveryRadius?: boolean;
  dishes: CartDish[];
  totalPrice: number;
  totalItems: number;
  orderType: 'instant' | 'reservation';
  reservationDate: string;
  reservationTime: string;
  isSelected: boolean;
}

export interface CartItemResponse {
  dishId: number;
  name: string;
  description: string;
  image: string;
  price: number;
  quantity: number;
  restaurantId: number;
  restaurantName: string;
  restaurantLocation: string;
  restaurantCanDeliver: boolean;
  restaurantCanReserve: boolean;
  deliveryFee: number;
  allowed_radius_km?: number;
  restaurantIsOpen?: number | boolean;
  is_open?: number | boolean;
}

export interface OrderResponse {
  orderId: number;
  restaurantId: number | string;
  totalAmount: number;
  deliveryFee: number;
}

export interface GroupedRestaurantResponse {
  restaurantId: number;
  restaurantName: string;
  restaurantLocation: string;
  restaurantLat: number | null;
  restaurantLng: number | null;
  restaurantCanReserve: boolean;
  restaurantCanDeliver: boolean;
  deliveryFee: number;
  allowed_radius_km?: number;
  restaurantIsOpen?: number | boolean;
  is_open?: number | boolean;
  dishes: {
    dishId: number;
    name: string;
    description: string;
    image: string;
    price: number;
    quantity: number;
    subtotal: number;
  }[];
  totalPrice: number;
  totalItems: number;
}

export interface OrderSuccessState {
  show: boolean;
  orderId: number | null;
  countdown: number;
  isReservation: boolean;
}
