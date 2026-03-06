import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from './environments/environment';

@Injectable({ providedIn: 'root' })
export class CustomerService {
  private api = environment.apiUrl;
  constructor(private http: HttpClient) {}

  createCustomer(data: any): Observable<any> {
    return this.http.post(`${this.api}/customers`, data);
  }

  getCustomers(): Observable<any[]> {
    return this.http.get<any[]>(`${this.api}/customers`);
  }
}