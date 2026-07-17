import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);

  private readonly baseUrl = 'http://localhost:3444';

  customerLogin(data: { email: string; password: string }) {
    return this.http.post(`${this.baseUrl}/customer/login`, data, { withCredentials: true });
  }

  vendorLogin(data: { email: string; password: string }) {
    return this.http.post(`${this.baseUrl}/restaurant/login`, data, { withCredentials: true });
  }

  customerSignup(data: { name: string; email: string; phone: string; password: string; role: 'customer'; otp: string }) {
    return this.http.post(`${this.baseUrl}/customer/signup`, data, { withCredentials: true });
  }

  sendOtp(data: { email: string; phone: string }) {
    return this.http.post(`${this.baseUrl}/send-otp`, data, { withCredentials: true });
  }

  vendorSignup(data: {
    name: string;
    email: string;
    password: string;
    phone: string;
    description: string;
    location: string;
    allowed_radius_km: number;
    open_time: string;
    close_time: string;
    area_name: string;
    can_deliver: boolean;
    can_reserve: boolean;
    delivery_area: number[][];
    otp: string;
  }) {
    return this.http.post(`${this.baseUrl}/restaurant/signup`, data, { withCredentials: true });
  }

  vendorSendOtp(data: { email: string; phone: string }) {
    return this.http.post(`${this.baseUrl}/restaurant/send-otp`, data, { withCredentials: true });
  }


    async logout(): Promise<void> {
      localStorage.removeItem('token');
      await this.router.navigate(['/login']);
    }
  }

