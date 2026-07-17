// sidebar.ts
import { Component, Input, inject } from '@angular/core';
import { NavigationEnd, Router, RouterLink } from '@angular/router';
import { LucideAngularModule, Home, ShoppingCart, ClipboardList, User, MessageCircle, Utensils, LucideIconData } from 'lucide-angular';
import { filter } from 'rxjs/operators';

interface NavItem {
  href: string;
  label: string;
  icon: LucideIconData;
}

const customerNavItems: NavItem[] = [
  { href: '/explore', label: 'الرئيسية', icon: Home },
  { href: '/customer/orders', label: 'طلباتي', icon: ClipboardList },
  { href: '/customer/cart', label: 'السلة', icon: ShoppingCart },
  { href: '/customer/chat', label: 'المحادثات', icon: MessageCircle },
  { href: '/profile', label: 'حسابي', icon: User },
];

const vendorNavItems: NavItem[] = [
  { href: '/vendor/dashboard', label: 'الرئيسية', icon: Home },
  { href: '/vendor/orders', label: 'الطلبات', icon: ClipboardList },
  { href: '/vendor/dishes', label: 'القائمة', icon: Utensils },
  { href: '/vendor/chat', label: 'المحادثات', icon: MessageCircle },
  { href: '/vendor/profile', label: 'حسابي', icon: User },
];

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [RouterLink, LucideAngularModule],
  templateUrl: './sidebar.html',
})
export class Sidebar {
  private readonly router = inject(Router);

  @Input({ required: true }) role!: 'customer' | 'restaurant';

  expanded = false;
  currentUrl = this.router.url;

  constructor() {
    this.router.events.pipe(filter((e) => e instanceof NavigationEnd)).subscribe(() => {
      this.currentUrl = this.router.url;
    });
  }

  get items(): NavItem[] {
    return this.role === 'customer' ? customerNavItems : vendorNavItems;
  }

  isActive(href: string): boolean {
    if (href === '/explore') return this.currentUrl === '/explore' || this.currentUrl === '/';
    return this.currentUrl === href || this.currentUrl.startsWith(href + '/');
  }

  asideClass(): string {
    const base =
      'fixed right-3 top-1/2 -translate-y-1/2 z-50 flex flex-col gap-1 p-2 bg-white/90 backdrop-blur-md border border-gray-200/80 shadow-lg shadow-black/5 rounded-2xl transition-all duration-300 ease-in-out';
    return `${base} ${this.expanded ? 'w-50' : 'w-12'}`;
  }

  linkClass(active: boolean): string {
    const base = 'flex items-center gap-2.5 rounded-xl transition-all duration-200 overflow-hidden relative';
    const padding = this.expanded ? 'px-3 py-2.5' : 'px-2 py-2.5 justify-center';
    const state = active ? 'bg-[#FFF3E6] text-[#E5A04D]' : 'text-gray-400 hover:bg-gray-50 hover:text-gray-600';
    return `${base} ${padding} ${state}`;
  }

  labelClass(): string {
    return `text-[13px] font-medium whitespace-nowrap transition-all duration-200 ${
      this.expanded ? 'opacity-100 max-w-[120px]' : 'opacity-0 max-w-0'
    }`;
  }
}
