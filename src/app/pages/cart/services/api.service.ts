import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';

export class ApiTimeoutError extends Error {}

export function isTimeoutError(err: unknown): err is ApiTimeoutError {
  return err instanceof ApiTimeoutError;
}

@Injectable({ providedIn: 'root' })
export class ApiService {
  private readonly baseUrl = 'http://localhost:3444';

  constructor(private readonly http: HttpClient) {}

  private getHeaders(extraHeaders?: Record<string, string>): HttpHeaders {
    const token = localStorage.getItem('token');

    let headers = new HttpHeaders(extraHeaders || {});

    if (token) {
      headers = headers.set('Authorization', `Bearer ${token}`);
    }

    return headers;
  }

  async get<T = unknown>(
    path: string,
    options?: { signal?: AbortSignal }
  ): Promise<{ data: T }> {
    try {
      const data = await firstValueFrom(
        this.http.get<T>(`${this.baseUrl}${path}`, {
          headers: this.getHeaders(),
        })
      );

      return { data };
    } catch (err) {
      throw this.wrapError(err, options?.signal);
    }
  }

  async post<T = unknown>(
    path: string,
    body: unknown,
    options?: { headers?: Record<string, string> }
  ): Promise<{ data: T }> {
    const data = await firstValueFrom(
      this.http.post<T>(`${this.baseUrl}${path}`, body, {
        headers: this.getHeaders(options?.headers),
      })
    );

    return { data };
  }

  async put<T = unknown>(
    path: string,
    body: unknown
  ): Promise<{ data: T }> {
    const data = await firstValueFrom(
      this.http.put<T>(`${this.baseUrl}${path}`, body, {
        headers: this.getHeaders(),
      })
    );

    return { data };
  }

  async delete<T = unknown>(
    path: string,
    options?: { data?: unknown }
  ): Promise<{ data: T }> {
    const data = await firstValueFrom(
      this.http.delete<T>(`${this.baseUrl}${path}`, {
        headers: this.getHeaders(),
        body: options?.data,
      })
    );

    return { data };
  }

  private wrapError(err: unknown, signal?: AbortSignal): unknown {
    if (signal?.aborted) {
      return new ApiTimeoutError('Request aborted');
    }

    return err;
  }
}