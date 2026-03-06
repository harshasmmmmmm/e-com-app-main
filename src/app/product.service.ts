import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from './environments/environment';

export interface ProductCreateRequest {
  productName: string;
  description: string;
  price: number;
  vendorId: number;
  vendorName: string;
  category: string;
}

export interface ProductUpdateRequest extends ProductCreateRequest {}

export interface ProductResponse {
  productId: number;
  productName: string;
  description: string;
  price: number;
  vendorId: number;
  vendorName: string;
  category: string;
  active: boolean;
}

@Injectable({
  providedIn: 'root'
})
export class ProductService {

  private api = environment.apiUrl;

  constructor(private http: HttpClient) {}

  getByVendorName(vendorName: string): Observable<ProductResponse[]> {
    return this.http.get<ProductResponse[]>(`${this.api}/products/viewByVendorName`, {
      params: { vendorName }
    });
  }

  viewAll(): Observable<ProductResponse[]> {
    return this.http.get<ProductResponse[]>(`${this.api}/products/view`);
  }

  getById(id: number): Observable<ProductResponse> {
    return this.http.get<ProductResponse>(`${this.api}/products/${id}`);
  }

  create(req: ProductCreateRequest): Observable<ProductResponse> {
    return this.http.post<ProductResponse>(`${this.api}/products`, req);
  }

  update(id: number, req: ProductUpdateRequest): Observable<ProductResponse> {
    return this.http.put<ProductResponse>(`${this.api}/products/${id}`, req);
  }

  delete(id: number): Observable<string> {
    return this.http.delete(`${this.api}/products/${id}`, { responseType: 'text' });
  }

  toggleStatus(id: number, active: boolean): Observable<string> {
    return this.http.patch(`${this.api}/products/${id}/status`, null, {
      params: { active },
      responseType: 'text'
    });
  }

  // ✅ Upload product image
  uploadImage(productId: number, file: File) {
    const fd = new FormData();
    fd.append('file', file);
    return this.http.post(`${this.api}/products/${productId}/image`, fd, { responseType: 'text' });
  }

  // ✅ Image URL
  imageUrl(productId: number): string {
    return `${this.api}/products/${productId}/image`;
  }

  viewByCategory(category: string) {
    return this.http.get<any[]>(`${this.api}/products/viewByCategory`, {
      params: { category }
    });
  }

  viewByProductName(productName: string) {
    return this.http.get<any[]>(`${this.api}/products/viewByProductName`, {
      params: { productName }
    });
  }

  getInternal(id: number) {
    return this.http.get<any>(`${this.api}/products/internal/${id}`);
  }

}