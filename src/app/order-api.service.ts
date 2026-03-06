import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from './environments/environment';

@Injectable({
  providedIn: 'root'
})
export class OrderApiService {

  private api = environment.apiUrl;

  constructor(private http: HttpClient) {}

  // ✅ place order (one product)
  placeOrder(productId: number, quantity: number): Observable<any> {
    return this.http.post<any>(`${this.api}/orders/placeOrder`, {
      productId: Number(productId),
      quantity: Number(quantity)
    });
  }

  // ✅ pay order
  pay(orderId: number): Observable<any> {
    return this.http.post<any>(`${this.api}/orders/pay`, {
      orderId: Number(orderId)
    });
  }

  // ✅ my orders
  myOrders(): Observable<any[]> {
    return this.http.get<any[]>(`${this.api}/orders/my`);
  }

  // ✅ order status
  status(orderId: number): Observable<string> {
    return this.http.get(`${this.api}/orders/status`, {
      params: { orderId: String(orderId) },
      responseType: 'text'
    });
  }

  // ✅ cancel order
  cancel(orderId: number): Observable<any> {
    return this.http.put(`${this.api}/orders/cancel/${orderId}`, {});
  }

  // ✅ get single order
  getOrder(orderId: number): Observable<any> {
    return this.http.get(`${this.api}/orders/${orderId}`);
  }

}