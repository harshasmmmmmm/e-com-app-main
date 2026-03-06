import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from './environments/environment';

@Injectable({
  providedIn: 'root'
})
export class VendorService {

  private api = environment.apiUrl;

  constructor(private http: HttpClient) {}

  // ✅ create vendor
  createVendor(data: any): Observable<any> {
    return this.http.post(`${this.api}/vendors`, data);
  }

  // ✅ get all vendors
  getVendors(): Observable<any[]> {
    return this.http.get<any[]>(`${this.api}/vendors`);
  }

}