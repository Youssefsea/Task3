import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class RestaurantService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = 'http://localhost:3444';

  get<T>(url: string, options?: { params?: Record<string, any> }): Observable<T> {
    let params = new HttpParams();

    if (options?.params) {
      Object.entries(options.params).forEach(([key, value]) => {
        params = params.set(key, String(value));
      });
    }

    return this.http.get<T>(`${this.baseUrl}${url}`, {
      params,
      withCredentials: true,
    });
  }

  post<T>(url: string, body: any): Observable<T> {
    return this.http.post<T>(`${this.baseUrl}${url}`, body, {
      withCredentials: true,
    });
  }
}
