import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface ProductCreateRequest {
  productName: string;
  description: string;
  price: number;
  vendorId: number;
  vendorName: string;
  category: string;
}

export interface ProductUpdateRequest extends ProductCreateRequest {}

export interface ProductReviewDto {
  reviewId: number;
  productId: number;
  username: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface ProductResponse {
  productId: number;
  productName: string;
  description: string;
  price: number;
  vendorId: number;
  vendorName: string;
  category: string;
  active: boolean;
  averageRating?: number;
  reviewCount?: number;
  reviews?: ProductReviewDto[];
}

@Injectable({ providedIn: 'root' })
export class ProductService {
  constructor(private http: HttpClient) {}

  getByVendorName(vendorName: string): Observable<ProductResponse[]> {
    return this.http.get<ProductResponse[]>('/products/viewByVendorName', {
      params: { vendorName }
    });
  }
  viewAll(): Observable<ProductResponse[]> {
    return this.http.get<ProductResponse[]>('/products/view');
  }

  getById(id: number): Observable<ProductResponse> {
    return this.http.get<ProductResponse>(`/products/${id}`);
  }

  create(req: ProductCreateRequest): Observable<ProductResponse> {
    return this.http.post<ProductResponse>('/products', req);
  }

  update(id: number, req: ProductUpdateRequest): Observable<ProductResponse> {
    return this.http.put<ProductResponse>(`/products/${id}`, req);
  }

  delete(id: number): Observable<string> {
    return this.http.delete(`/products/${id}`, { responseType: 'text' });
  }

  toggleStatus(id: number, active: boolean): Observable<string> {
    return this.http.patch(`/products/${id}/status`, null, {
      params: { active },
      responseType: 'text'
    });
  }
  //  uploadImage(productId: number, file: File): Observable<string> {
  //   const fd = new FormData();
  //   fd.append('file', file); // ✅ backend expects @RequestPart("file")
  //   return this.http.post(`/products/${productId}/image`, fd, { responseType: 'text' });
  // }

  // // ✅ use this to show image in <img>
  // imageUrl(productId: number): string {
  //   return `/products/${productId}/image`;
  // }


uploadImage(productId: number, file: File) {
  const fd = new FormData();
  fd.append('file', file);
  return this.http.post(`/products/${productId}/image`, fd, { responseType: 'text' });
}

imageUrl(productId: number): string {
  return `/products/${productId}/image`;
}
viewByCategory(category: string) {
  return this.http.get<any[]>('/products/viewByCategory', { params: { category } });
}

viewByProductName(productName: string) {
  return this.http.get<any[]>('/products/viewByProductName', { params: { productName } });
}
getInternal(id: number) {
  return this.http.get<any>(`/products/internal/${id}`);
}
}
