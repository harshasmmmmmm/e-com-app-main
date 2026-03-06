import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from './environments/environment';

@Injectable({
  providedIn: 'root'
})
export class PaymentApiService {

  private api = environment.apiUrl;

  constructor(private http: HttpClient) {}

  // ✅ normal payment
  pay(body: any): Observable<any> {
    return this.http.post<any>(`${this.api}/payments/pay`, body);
  }

  // ✅ payment status
  status(orderId: number): Observable<any> {
    return this.http.get<any>(`${this.api}/payments/status`, {
      params: { orderId: String(orderId) }
    });
  }

  // ✅ my payments
  myPayments(): Observable<any[]> {
    return this.http.get<any[]>(`${this.api}/payments/my`);
  }

  // ✅ retry payment
  retry(paymentId: number): Observable<any> {
    return this.http.post<any>(`${this.api}/payments/retry/${paymentId}`, {});
  }

  // ✅ refund
  refund(orderId: number): Observable<any> {
    return this.http.post<any>(`${this.api}/payments/refund/${orderId}`, {});
  }

  // =================== Razorpay ===================

  // ✅ create Razorpay order
  createRazorpayOrder(orderId: number): Observable<any> {
    return this.http.post<any>(
      `${this.api}/payments/razorpay/create`,
      null,
      { params: { orderId: String(orderId) } }
    );
  }

  // ✅ verify Razorpay payment
  verifyRazorpay(body: {
    orderId: number;
    razorpayOrderId: string;
    razorpayPaymentId: string;
    razorpaySignature: string;
    mode?: string;
  }): Observable<any> {
    return this.http.post<any>(`${this.api}/payments/razorpay/verify`, body);
  }

}