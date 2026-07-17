import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';

interface NominatimAddress {
  house_number?: string;
  road?: string;
  suburb?: string;
  neighbourhood?: string;
  city?: string;
  town?: string;
  village?: string;
  postcode?: string;
  country?: string;
}

interface NominatimReverseResponse {
  address?: NominatimAddress;
  display_name?: string;
}

interface NominatimSearchResult {
  lat: string;
  lon: string;
}

@Injectable({ providedIn: 'root' })
export class GeocodingService {
  private readonly geocodeCache = new Map<string, string>();

  constructor(private readonly http: HttpClient) {}

  async reverseGeocode(lat: number, lng: number): Promise<string> {
    const cacheKey = `${lat.toFixed(6)},${lng.toFixed(6)}`;

    if (this.geocodeCache.has(cacheKey)) {
      return this.geocodeCache.get(cacheKey)!;
    }

    try {
      const data = await firstValueFrom(
        this.http.get<NominatimReverseResponse>(
          `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json&accept-language=ar`
        )
      );

      const address = data.address || {};
      const parts: string[] = [];

      if (address.house_number) parts.push(address.house_number);
      if (address.road) parts.push(address.road);
      if (address.suburb || address.neighbourhood) parts.push(address.suburb || address.neighbourhood!);
      if (address.city || address.town || address.village) {
        parts.push(address.city || address.town || address.village!);
      }
      if (address.postcode) parts.push(address.postcode);
      if (address.country) parts.push(address.country);

      const locationName = parts.length > 0 ? parts.join(', ') : data.display_name || 'موقع غير معروف';

      this.geocodeCache.set(cacheKey, locationName);

      return locationName;
    } catch {
      return `${lat.toFixed(6)}, ${lng.toFixed(6)}`;
    }
  }

  async forwardGeocode(address: string): Promise<{ lat: number; lng: number } | null> {
    if (!address) return null;

    try {
      const data = await firstValueFrom(
        this.http.get<NominatimSearchResult[]>(
          `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(address)}&format=json&limit=1&accept-language=ar`
        )
      );

      if (data.length > 0) {
        return {
          lat: parseFloat(data[0].lat),
          lng: parseFloat(data[0].lon),
        };
      }

      return null;
    } catch {
      return null;
    }
  }

  generateCirclePolygon(lat: number, lng: number, radiusKm: number): [number, number][] {
    const points = 64;
    const coords: [number, number][] = [];
    const earthRadius = 6371;

    for (let i = 0; i <= points; i++) {
      const angle = (i * 360) / points;
      const rad = (angle * Math.PI) / 180;

      const dLat = (radiusKm / earthRadius) * (180 / Math.PI) * Math.cos(rad);
      const dLng = ((radiusKm / earthRadius) * (180 / Math.PI) * Math.sin(rad)) / Math.cos((lat * Math.PI) / 180);

      coords.push([lng + dLng, lat + dLat]);
    }

    return coords;
  }
}
