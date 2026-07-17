import { Component, Signal, computed, inject } from '@angular/core';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { NgIf } from '@angular/common';
import { toSignal } from '@angular/core/rxjs-interop';
import { filter, map, startWith } from 'rxjs/operators';
import { SidebarComponent } from './sidebar/sidebar.component';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, SidebarComponent, NgIf],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  private readonly router = inject(Router);

  role: 'customer' | 'vendor' =
    ((typeof localStorage !== 'undefined' && localStorage.getItem('role')) as
      | 'customer'
      | 'vendor') ?? 'customer';

  private readonly hiddenSidebarRoutes = ['/login', '/register'];

  private readonly currentUrl: Signal<string> = toSignal(
    this.router.events.pipe(
      filter((e): e is NavigationEnd => e instanceof NavigationEnd),
      map((e) => e.urlAfterRedirects),
      startWith(this.router.url)
    ),
    { initialValue: this.router.url }
  );

  readonly showSidebar = computed(() => {
    const url = this.currentUrl();
    return !this.hiddenSidebarRoutes.some(
      (route) => url === route || url.startsWith(route + '/')
    );
  });
}