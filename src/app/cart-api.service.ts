import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class CartApiService {

  constructor(private http: HttpClient) {}

  myCart(): Observable<any[]> {
    return this.http.get<any[]>('/cart/my');
  }

  add(productId: number, quantity: number): Observable<any> {
    return this.http.post<any>('/cart/add', { productId, quantity });
  }

  update(productId: number, quantity: number) {
  return this.http.put<any>('/cart/update', {
    productId: Number(productId),      // ✅ force number
    quantity: Number(quantity)         // ✅ force number
  });
}

  remove(productId: number): Observable<string> {
    return this.http.request('DELETE', '/cart/remove', {
      body: { productId },
      responseType: 'text'
    });
  }
}