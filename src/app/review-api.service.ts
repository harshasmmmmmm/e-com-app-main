import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface CreateReviewRequest {
  productId: number;
  rating: number;
  comment: string;
}

export interface ReviewItem {
  reviewId: number;
  productId: number;
  username: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface ProductReviewResponse {
  averageRating: number;
  reviews: ReviewItem[];
}

export interface InboxMessage {
  id: number;
  reviewId: number;
  productId: number;
  title: string;
  message: string;
  createdByAdmin: string;
  createdAt: string;
  read: boolean;
}

@Injectable({ providedIn: 'root' })
export class ReviewApiService {
  constructor(private http: HttpClient) {}

  createReview(req: CreateReviewRequest): Observable<string> {
    return this.http.post('/reviews', req, { responseType: 'text' });
  }

  getProductReviews(productId: number): Observable<ProductReviewResponse> {
    return this.http.get<ProductReviewResponse>(`/reviews/product/${productId}`);
  }

  deleteReview(reviewId: number): Observable<string> {
    return this.http.delete(`/reviews/${reviewId}`, { responseType: 'text' });
  }

  myInbox(): Observable<InboxMessage[]> {
    return this.http.get<InboxMessage[]>('/reviews/inbox/my');
  }
}
