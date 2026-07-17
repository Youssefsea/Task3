export interface TopDish {
  id: number;
  name: string;
  price: number;
  image?: string;
  soldCount?: number;
  revenue?: number;
}

export type OrderStatus = 'pending' | 'paid' | 'cooking' | 'delivering' | 'completed' | 'cancelled';
export type PaymentStatus = 'pending' | 'confirmed' | 'rejected';

export interface RecentOrder {
  id: number;
  customer_name: string;
  customer_phone: string;
  is_reservation?: number;
  reservation_time?: string;
  reservation_date?: string;
  items: Array<{ dish_name: string; quantity: number }>;
  total_amount: number;
  status: OrderStatus;
  payment_status: PaymentStatus;
  created_at: string;
}

export interface DashboardData {
  restaurantName: string;
  isOpen: boolean;
  todayRevenue: number;
  todayOrders: number;
  pendingOrders: number;
  totalDishes: number;
  topDishes: TopDish[];
  recentOrders: RecentOrder[];
}

export const INITIAL_DASHBOARD_DATA: DashboardData = {
  restaurantName: '',
  isOpen: true,
  todayRevenue: 0,
  todayOrders: 0,
  pendingOrders: 0,
  totalDishes: 0,
  topDishes: [],
  recentOrders: [],
};

export interface Dish {
  id: string|number;
  name: string;
  description: string;
  price: number;
  preparationTime: number;
  category: string;
  image: string;
  isAvailable: boolean;
}

export type AvailabilityFilter = 'all' | 'available' | 'unavailable';
export type SortOption = 'newest' | 'name-asc' | 'price-asc' | 'price-desc';
