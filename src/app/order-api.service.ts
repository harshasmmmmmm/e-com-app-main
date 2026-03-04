import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class OrderApiService {

  constructor(private http: HttpClient) {}

  // ✅ place order (one product)
  placeOrder(productId: number, quantity: number): Observable<any> {
    return this.http.post<any>('/orders/placeOrder', {
      productId: Number(productId),
      quantity: Number(quantity)
    });
  }

  // ✅ pay order
  pay(orderId: number): Observable<any> {
    return this.http.post<any>('/orders/pay', {
      orderId: Number(orderId)
    });
  }

  // ✅ my orders
  myOrders(): Observable<any[]> {
    return this.http.get<any[]>('/orders/my');
  }

  // ✅ status
  status(orderId: number): Observable<string> {
    return this.http.get('/orders/status', {
      params: { orderId: String(orderId) },
      responseType: 'text'
    });
  }
  cancel(orderId: number) {
  return this.http.put(`/orders/cancel/${orderId}`, {});
}

getOrder(orderId:number){
  return this.http.get(`/orders/${orderId}`);
}
}