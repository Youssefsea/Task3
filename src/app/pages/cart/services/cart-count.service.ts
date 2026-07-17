import { Injectable, signal } from '@angular/core';


@Injectable({ providedIn: 'root' })
export class CartCountService {
  readonly count = signal(0);

  incrementCount(by = 1): void {
    this.count.update((c) => c + by);
  }

  decrementCount(by = 1): void {
    this.count.update((c) => Math.max(0, c - by));
  }

  setCount(value: number): void {
    this.count.set(value);
  }
}
