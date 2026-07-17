import { Routes } from '@angular/router';
import { Home } from './pages/home/home';
import { Login } from './pages/login/login';
import { CustomerSignup } from './pages/signup/customer-signup';
import { VendorSignup } from './pages/signup/vendor-signup';
import { Signup } from './pages/signup/signup';
import { ExploreComponent } from './pages/explore/explore';
import { RestaurantComponent } from './pages/restaurant-details/restaurant-details';
import { VendorDashboardComponent } from './pages/vendor/vendor-dashboard';
import {RestaurantSettingsComponent}from './pages/vendor/restaurant-settings/restaurant-settings.component'
import {CartComponent} from './pages/cart/cart.component'
export const routes: Routes =
[
  { path: '', component: Home },
  { path: 'login', component: Login },
  { path: 'signup', component: Signup },
  { path: 'signup/customer', component: CustomerSignup },
  { path: 'signup/vendor', component: VendorSignup },
  { path: 'explore', component: ExploreComponent },
   {path: 'restaurant/:name',component: RestaurantComponent,},
   {path: 'vendor/dashboard', component: VendorDashboardComponent},
   {path: 'vendor/settings', component: RestaurantSettingsComponent},
   {path: 'cart', component: CartComponent},

];
