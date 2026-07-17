import { CommonModule } from '@angular/common';
import { Component, Input, Signal, inject, signal } from '@angular/core';
import { NavigationEnd, Router, RouterModule } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { filter, map, startWith } from 'rxjs/operators';
import {
  Home,
  ShoppingCart,
  ClipboardList,
  User,
  MessageCircle,
  Utensils,
  LucideAngularModule,
} from 'lucide-angular';

interface NavItem {
  href: string;
  label: string;
  icon: any;
}

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [CommonModule, RouterModule, LucideAngularModule],
  templateUrl: './sidebar.component.html',
})
export class SidebarComponent {
  private readonly router = inject(Router);

  @Input({ required: true }) role!: 'customer' | 'vendor';

  expanded = signal(false);

  readonly customerNavItems: NavItem[] = [
    { href: '/explore', label: 'الرئيسية', icon: Home },
    { href: '/cart', label: 'السلة', icon: ShoppingCart },
  ];

  readonly vendorNavItems: NavItem[] = [
    { href: '/vendor/dashboard', label: 'الرئيسية', icon: Home },
    { href: '/vendor/settings', label: 'حسابي', icon: User },
  ];

  private readonly currentUrl: Signal<string> = toSignal(
    this.router.events.pipe(
      filter((e): e is NavigationEnd => e instanceof NavigationEnd),
      map((e) => e.urlAfterRedirects),
      startWith(this.router.url)
    ),
    { initialValue: this.router.url }
  );

  get items(): NavItem[] {
    return this.role === 'customer'
      ? this.customerNavItems
      : this.vendorNavItems;
  }

  isActive(href: string): boolean {
    const url = this.currentUrl();

    if (href === '/explore') {
      return url === '/' || url === '/explore';
    }

    return url === href || url.startsWith(href + '/');
  }

  trackByHref(_: number, item: NavItem) {
    return item.href;
  }
}