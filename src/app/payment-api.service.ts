import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class PaymentApiService {

  constructor(private http: HttpClient) {}

  pay(body: any): Observable<any> {
    return this.http.post<any>('/payments/pay', body);
  }

  status(orderId: number): Observable<any> {
    return this.http.get<any>('/payments/status', {
      params: { orderId: String(orderId) }
    });
  }

  myPayments(): Observable<any[]> {
    return this.http.get<any[]>('/payments/my');
  }

  retry(paymentId: number): Observable<any> {
    return this.http.post<any>(`/payments/retry/${paymentId}`, {});
  }

  refund(orderId: number): Observable<any> {
    return this.http.post<any>(`/payments/refund/${orderId}`, {});
  }
   // =================== Razorpay TEST integration ===================

  createRazorpayOrder(orderId: number): Observable<any> {
    return this.http.post<any>(
      '/payments/razorpay/create',
      null,
      { params: { orderId: String(orderId) } }
    );
  }

  verifyRazorpay(body: {
    orderId: number;
    razorpayOrderId: string;
    razorpayPaymentId: string;
    razorpaySignature: string;
    mode?: string;
  }): Observable<any> {
    return this.http.post<any>('/payments/razorpay/verify', body);
  }
}
