import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Dish } from '../app/pages/vendor/vendor.models';
@Injectable({ providedIn: 'root' })
export class VendorService {
  private http = inject(HttpClient);
  private readonly baseUrl = 'http://localhost:3444';
private normalizeDish(raw: any): Dish {
  return {
    id: raw.id ?? raw.id,
    name: raw.name,
    description: raw.description,
    price: raw.price,
    isAvailable: raw.isAvailable ?? raw.is_available,
    preparationTime: raw.preparationTime ?? raw.preparation_time,
    category: raw.category,
    image: raw.image,
  };
}
  getDashboard(): Observable<any> {
    return this.http.get(`${this.baseUrl}/restaurant/dashboard`, { withCredentials: true });
  }

  getOrders(): Observable<any> {
    return this.http.get(`${this.baseUrl}/restaurant/orders`, { withCredentials: true });
  }

  toggleOpenStatus(): Observable<any> {
    return this.http.get(`${this.baseUrl}/restaurant/is-open`, { withCredentials: true });
  }

  updateOrderStatus(orderId: number, status: string): Observable<any> {
    return this.http.post(
      `${this.baseUrl}/restaurant/order-status`,
      { orderId, status },
      { withCredentials: true },
    );
  }

  getAllDishes(): Observable<any> {
    return this.http.post(`${this.baseUrl}/restaurant/all-dishes-for-restaurantV`, undefined, {
      withCredentials: true,
    });
  }

  addDish(formData: FormData): Observable<any> {
    return this.http.post(`${this.baseUrl}/restaurant/add-dish`, formData, { withCredentials: true });
  }

  updateDish(dishId: number|string, data: {
    name: string;
    description: string;
    price: number;
    preparationTime: number;
    category: string;
  }): Observable<any> {
    return this.http.put(
      `${this.baseUrl}/restaurant/change-dish`,
      { dishId, ...data },
      { withCredentials: true },
    );
  }

  deleteDish(dishId: number|string): Observable<any> {
    return this.http.delete(`${this.baseUrl}/restaurant/delete-dish`, {
      body: { dishId },
      withCredentials: true,
    });
  }

  toggleDishAvailability(dishId: number|string, isAvailable: boolean): Observable<any> {
    return this.http.put(
      `${this.baseUrl}/restaurant/change-dish-availability`,
      { dishId, is_available: isAvailable },
      { withCredentials: true },
    );
  }
}
