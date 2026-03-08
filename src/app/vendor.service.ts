import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { environment } from './environments/environment';

export interface VendorDashboardDTO {
  vendorId: number;
  totalProductsSold: number;
  totalOrders: number;
}

@Injectable({ providedIn: 'root' })
export class VendorService {
   private api = environment.apiUrl;
  constructor(private http: HttpClient) {}

  createVendor(data: any): Observable<any> {
    return this.http.post(`${this.api}/vendors`, data);
  }

  getVendors(): Observable<any[]> {
    return this.http.get<any[]>(`${this.api}/vendors`);
  }

  getVendorByUsername(username: string): Observable<any> {
    return this.http.get<any>(`${this.api}/vendors/name/${username}`);
  }

  getVendorDashboard(vendorId: number): Observable<VendorDashboardDTO> {
    return this.http
      .get<any>(`${this.api}/vendors/${vendorId}/dashboard`)
      .pipe(map((res) => this.normalizeDashboard(res, vendorId)));
  }

  private normalizeDashboard(raw: any, fallbackVendorId: number): VendorDashboardDTO {
    const payload = raw?.data ?? raw;
    return {
      vendorId: Number(payload?.vendorId ?? payload?.id ?? fallbackVendorId ?? 0),
      totalProductsSold: Number(payload?.totalProductsSold ?? payload?.productsSold ?? 0),
      totalOrders: Number(payload?.totalOrders ?? payload?.orders ?? 0)
    };
  }
}
