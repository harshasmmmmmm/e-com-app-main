import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class VendorService {
  constructor(private http: HttpClient) {}

  createVendor(data: any): Observable<any> {
    return this.http.post(`/vendors`, data);
  }

  getVendors(): Observable<any[]> {
    return this.http.get<any[]>(`/vendors`);
  }
}