import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface AdminProduct {
  productId: number;
  productName: string;
  description: string;
  price: number;
  vendorId: number;
  active: boolean;
}

export interface AdminVendor {
  id: number;
  vendorName: string;
  mobileNumber: string;
  email: string;
  address: string;
  category: string;
}

export interface AdminCustomer {
  id: number;
  customerName: string;
  mobileNumber: string;
  email: string;
  address: string;
}

export interface AdminOrder {
  orderId: number;
  userId: number;
  productId: number;
  quantity: number;
  orderValue: number;
  orderStatus: string;
  paid: boolean;
}

export interface AdminPayment {
  paymentId: number;
  orderId: number;
  userId: number;
  amount: number;
  mode: string;
  status: string;
  paymentDate: string;
  referenceId: string;
}

export interface AdminReview {
  reviewId: number;
  productId: number;
  username: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface RejectReviewRequest {
  reason: string;
}

@Injectable({ providedIn: 'root' })
export class AdminService {
  constructor(private http: HttpClient) {}

  listProducts(): Observable<AdminProduct[]> {
    return this.http.get<AdminProduct[]>('/admin/listProducts');
  }

  listVendors(): Observable<AdminVendor[]> {
    return this.http.get<AdminVendor[]>('/admin/listVendors');
  }

  listCustomers(): Observable<AdminCustomer[]> {
    return this.http.get<AdminCustomer[]>('/admin/listCustomers');
  }

  listOrders(): Observable<AdminOrder[]> {
    return this.http.get<AdminOrder[]>('/admin/listOrders');
  }

  listPayments(): Observable<AdminPayment[]> {
    return this.http.get<AdminPayment[]>('/admin/listPayments');
  }

  listReviews(): Observable<AdminReview[]> {
    return this.http.get<AdminReview[]>('/admin/listReviews');
  }

  approveProduct(id: number): Observable<string> {
    return this.http.put(`/admin/approve/${id}`, {}, { responseType: 'text' });
  }

  disapproveProduct(id: number): Observable<string> {
    return this.http.put(`/admin/disapprove/${id}`, {}, { responseType: 'text' });
  }

  rejectReview(reviewId: number, reason: string): Observable<string> {
    const body: RejectReviewRequest = { reason };
    return this.http.request('DELETE', `/admin/rejectReview/${reviewId}`, {
      body,
      responseType: 'text'
    });
  }
}
