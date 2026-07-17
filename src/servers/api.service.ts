import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class ApiService {
  private readonly baseUrl = 'http://localhost:3444';

  constructor(private readonly http: HttpClient) {}

  private getHeaders() {
    const token = localStorage.getItem('token');

    return {
      headers: new HttpHeaders({
        Authorization: `Bearer ${token}`,
      }),
    };
  }

  async get<T = unknown>(path: string): Promise<{ data: T }> {
    const data = await firstValueFrom(
      this.http.get<T>(`${this.baseUrl}${path}`, this.getHeaders())
    );
    return { data };
  }

  async post<T = unknown>(path: string, body: unknown): Promise<{ data: T }> {
    const data = await firstValueFrom(
      this.http.post<T>(`${this.baseUrl}${path}`, body, this.getHeaders())
    );
    return { data };
  }

  async put<T = unknown>(path: string, body: unknown): Promise<{ data: T }> {
    const data = await firstValueFrom(
      this.http.put<T>(`${this.baseUrl}${path}`, body, this.getHeaders())
    );
    return { data };
  }

  async delete<T = unknown>(path: string): Promise<{ data: T }> {
    const data = await firstValueFrom(
      this.http.delete<T>(`${this.baseUrl}${path}`, this.getHeaders())
    );
    return { data };
  }
}
