// header.ts
import { Component, Input, OnInit, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { LucideAngularModule, MapPin, User, ShoppingCart } from 'lucide-angular';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [LucideAngularModule],
  templateUrl: './header.html',
  styleUrl: './header.css',
})
export class Header implements OnInit {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = 'http://localhost:3444'; // زي AuthService

  readonly MapPinIcon = MapPin;
  readonly UserIcon = User;
  readonly ShoppingCartIcon = ShoppingCart;

  @Input() city: string | null = null;

  cartCount = 0;

  ngOnInit(): void {
    this.http
      .get<{ count?: number }>(`${this.baseUrl}/Customer/Cartcount`, { withCredentials: true })
      .subscribe({
        next: (res) => {
          if (res?.count !== undefined) this.cartCount = res.count;
        },
        error: () => (this.cartCount = 0),
      });
  }
}
