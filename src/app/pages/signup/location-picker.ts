import {
  Component,
  ElementRef,
  EventEmitter,
  Input,
  Output,
  ViewChild,
  AfterViewInit,
  OnDestroy,
} from '@angular/core';
import * as L from 'leaflet';

@Component({
  selector: 'app-location-picker',
  standalone: true,
  imports: [],
  templateUrl: './location-picker.html',
  styleUrl: './location-picker.css',
})
export class LocationPicker implements AfterViewInit, OnDestroy {
  @Input() lat = 30.0444;
  @Input() lng = 31.2357;
  @Input() radiusKm = 5;

  @Output() locationChange = new EventEmitter<{ lat: number; lng: number }>();
  @Output() close = new EventEmitter<void>();

  @ViewChild('mapContainer', { static: true }) mapContainer!: ElementRef<HTMLDivElement>;

  currentLat = this.lat;
  currentLng = this.lng;
  isLocating = false;

  private map!: L.Map;
  private marker!: L.Marker;
  private circle!: L.Circle;

  private readonly icon = L.icon({
    iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
    iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
    shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowSize: [41, 41],
  });

  ngAfterViewInit(): void {
    this.currentLat = this.lat;
    this.currentLng = this.lng;

    this.map = L.map(this.mapContainer.nativeElement).setView([this.currentLat, this.currentLng], 14);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
    }).addTo(this.map);

    this.marker = L.marker([this.currentLat, this.currentLng], {
      icon: this.icon,
      draggable: true,
    }).addTo(this.map);

    this.circle = L.circle([this.currentLat, this.currentLng], {
      radius: this.radiusKm * 1000,
      color: '#E5A04D',
      fillColor: '#E5A04D',
      fillOpacity: 0.2,
    }).addTo(this.map);

    this.marker.on('dragend', () => {
      const pos = this.marker.getLatLng();
      this.updatePosition(pos.lat, pos.lng);
    });

    this.map.on('click', (e: L.LeafletMouseEvent) => {
      this.updatePosition(e.latlng.lat, e.latlng.lng);
    });

    // خلي الخريطة تتظبط لو ظهرت جوا modal بعد ما كانت مخفية
    window.setTimeout(() => this.map.invalidateSize(), 0);
  }

  ngOnDestroy(): void {
    this.map?.remove();
  }

  private updatePosition(lat: number, lng: number): void {
    this.currentLat = lat;
    this.currentLng = lng;
    this.marker.setLatLng([lat, lng]);
    this.circle.setLatLng([lat, lng]);
  }

  locateMe(): void {
    if (!('geolocation' in navigator)) {
      alert('المتصفح لا يدعم تحديد الموقع.');
      return;
    }
    this.isLocating = true;
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        this.updatePosition(coords.latitude, coords.longitude);
        this.map.setView([coords.latitude, coords.longitude], 14);
        this.isLocating = false;
      },
      () => {
        alert('تعذر الوصول إلى موقعك الحالي. يرجى التحقق من إعدادات المتصفح.');
        this.isLocating = false;
      }
    );
  }

  confirm(): void {
    this.locationChange.emit({ lat: this.currentLat, lng: this.currentLng });
    this.close.emit();
  }

  cancel(): void {
    this.close.emit();
  }
}
