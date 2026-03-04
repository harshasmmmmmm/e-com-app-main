import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class CustomerService {
  constructor(private http: HttpClient) {}

  createCustomer(data: any): Observable<any> {
    return this.http.post(`/customers`, data);
  }

  getCustomers(): Observable<any[]> {
    return this.http.get<any[]>(`/customers`);
  }
}