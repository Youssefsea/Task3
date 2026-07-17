// bottom-nav.ts
import { Component, Input, inject } from '@angular/core';
import { NavigationEnd, Router, RouterLink } from '@angular/router';
import {
  LucideAngularModule,
  LucideIconData,
  Home,
  ShoppingCart,
  ClipboardList,
  User,
  MessageCircle,
  Utensils,
} from 'lucide-angular';
import { filter } from 'rxjs/operators';

interface NavItem {
  href: string;
  label: string;
  icon: LucideIconData;
  matchExact?: boolean;
  showBadge?: boolean;
}

const customerNavItems: NavItem[] = [
  { href: '/explore', label: 'الرئيسية', icon: Home, matchExact: true },
  { href: '/customer/orders', label: 'طلباتي', icon: ClipboardList },
  { href: '/customer/cart', label: 'السلة', icon: ShoppingCart, showBadge: true },
  { href: '/customer/chat', label: 'المحادثات', icon: MessageCircle },
  { href: '/profile', label: 'حسابي', icon: User },
];

const vendorNavItems: NavItem[] = [
  { href: '/vendor/dashboard', label: 'الرئيسية', icon: Home, matchExact: true },
  { href: '/vendor/orders', label: 'الطلبات', icon: ClipboardList },
  { href: '/vendor/dishes', label: 'القائمة', icon: Utensils },
  { href: '/vendor/chat', label: 'المحادثات', icon: MessageCircle },
  { href: '/vendor/profile', label: 'حسابي', icon: User },
];

@Component({
  selector: 'app-bottom-nav',
  standalone: true,
  imports: [RouterLink, LucideAngularModule],
  templateUrl: './bottom-nav.html',
})
export class BottomNav {
  private readonly router = inject(Router);

  @Input({ required: true }) role!: 'customer' | 'restaurant';
  @Input() cartCount = 0;

  currentUrl = this.router.url;

  constructor() {
    this.router.events.pipe(filter((e) => e instanceof NavigationEnd)).subscribe(() => {
      this.currentUrl = this.router.url;
    });
  }

  get navItems(): NavItem[] {
    return this.role === 'customer' ? customerNavItems : vendorNavItems;
  }

  isActive(item: NavItem): boolean {
    if (item.matchExact) return this.currentUrl === item.href;
    return this.currentUrl === item.href || this.currentUrl.startsWith(item.href + '/');
  }

  linkClass(item: NavItem): string {
    const base = 'flex flex-col items-center gap-0.5 py-1.5 px-3 rounded-xl transition-all duration-200 relative';
    return `${base} ${this.isActive(item) ? 'text-[#E5A04D]' : 'text-gray-400 hover:text-gray-600'}`;
  }

  iconClass(item: NavItem): string {
    return this.isActive(item) ? 'w-5 h-5 transition-all duration-200 scale-110' : 'w-5 h-5 transition-all duration-200';
  }

  labelClass(item: NavItem): string {
    return this.isActive(item) ? 'text-[10px] font-medium transition-all duration-200 font-bold' : 'text-[10px] font-medium transition-all duration-200';
  }
}
