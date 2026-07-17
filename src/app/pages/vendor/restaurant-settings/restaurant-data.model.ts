export interface RestaurantData {
  name: string;
  email: string;
  phone: string;
  description: string;
  location: string;
  allowed_radius_km: number;
  open_time: string;
  close_time: string;
  delivery_fees: number;
  latitude?: number | null;
  longitude?: number | null;
}

export type TabType = 'info' | 'location' | 'security';

export interface Coordinates {
  lat: number | null;
  lng: number | null;
}

export interface LocationMessage {
  type: 'success' | 'error' | 'info';
  text: string;
}
