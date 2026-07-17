import { Injectable, computed, inject, signal } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class CartService {
  private http = inject(HttpClient);

  private readonly baseUrl = 'http://localhost:3444';

  private _cart = signal<Record<string, number>>({});

  readonly cart = this._cart.asReadonly();

  readonly cartCount = computed(() =>
    Object.values(this._cart()).reduce((sum, qty) => sum + qty, 0)
  );

  private getOptions() {
    const token = localStorage.getItem('token');

    return {
      headers: new HttpHeaders({
        Authorization: `Bearer ${token}`,
      }),
    };
  }

  async loadCart(): Promise<void> {
    try {
      const res: any = await firstValueFrom(
        this.http.get(
          `${this.baseUrl}/customer/view-cart`,
          this.getOptions()
        )
      );

      const map: Record<string, number> = {};

      (res.cartItems || []).forEach((item: any) => {
        map[String(item.dishId)] = item.quantity;
      });

      this._cart.set(map);
    } catch (err) {
      console.error('Load cart failed', err);
      this._cart.set({});
    }
  }

  getQuantity(dishId: string | number): number {
    return this._cart()[String(dishId)] || 0;
  }

  async addDish(
    dishId: string | number,
    quantity = 1,
    notes?: string
  ): Promise<void> {
    await firstValueFrom(
      this.http.post(
        `${this.baseUrl}/customer/add-dish-to-cart`,
        {
          dishId,
          quantity,
          notes,
        },
        this.getOptions()
      )
    );

    this._cart.update((cart) => ({
      ...cart,
      [String(dishId)]: (cart[String(dishId)] || 0) + quantity,
    }));
  }

  async updateQuantity(
    dishId: string | number,
    quantity: number
  ): Promise<void> {
    if (quantity <= 0) {
      return this.removeDish(dishId);
    }

    await firstValueFrom(
      this.http.put(
        `${this.baseUrl}/customer/update-dish-quantity-in-cart`,
        {
          dishId,
          quantity,
        },
        this.getOptions()
      )
    );

    this._cart.update((cart) => ({
      ...cart,
      [String(dishId)]: quantity,
    }));
  }

  async removeDish(dishId: string | number): Promise<void> {
    await firstValueFrom(
      this.http.delete(
        `${this.baseUrl}/customer/remove-dish-from-cart`,
        {
          ...this.getOptions(),
          body: { dishId },
        }
      )
    );

    this._cart.update((cart) => {
      const next = { ...cart };
      delete next[String(dishId)];
      return next;
    });
  }

  incrementCount(amount = 1): void {}

  decrementCount(amount = 1): void {}

  clear(): void {
    this._cart.set({});
  }
}