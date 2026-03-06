import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from './environments/environment';

@Injectable({
  providedIn: 'root'
})
export class CartApiService {

  private api = environment.apiUrl;

  constructor(private http: HttpClient) {}

  // ✅ get cart items
  myCart(): Observable<any[]> {
    return this.http.get<any[]>(`${this.api}/cart/my`);
  }

  // ✅ add item to cart
  add(productId: number, quantity: number): Observable<any> {
    return this.http.post<any>(`${this.api}/cart/add`, {
      productId: Number(productId),
      quantity: Number(quantity)
    });
  }

  // ✅ update quantity
  update(productId: number, quantity: number): Observable<any> {
    return this.http.put<any>(`${this.api}/cart/update`, {
      productId: Number(productId),
      quantity: Number(quantity)
    });
  }

  // ✅ remove item
  remove(productId: number): Observable<string> {
    return this.http.request('DELETE', `${this.api}/cart/remove`, {
      body: { productId: Number(productId) },
      responseType: 'text'
    });
  }

}