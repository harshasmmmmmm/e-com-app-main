import { Injectable } from '@angular/core';
import { ProductResponse } from './product.service';
import { environment } from './environments/environment';

@Injectable({ providedIn: 'root' })
export class FavoritesService {
  private keyPrefix = 'favorites_';
  private api = environment.apiUrl;

  private storageKey(): string {
    const username = (localStorage.getItem('username') || 'guest').trim().toLowerCase();
    return `${this.keyPrefix}${username || 'guest'}`;
  }

  getAll(): ProductResponse[] {
    try {
      const raw = localStorage.getItem(this.storageKey());
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  setAll(items: ProductResponse[]): void {
    localStorage.setItem(this.storageKey(), JSON.stringify(items || []));
  }

  isFavorite(productId: number): boolean {
    const id = Number(productId);
    return this.getAll().some((p) => Number(p.productId) === id);
  }

  count(): number {
    return this.getAll().length;
  }

  add(product: ProductResponse): void {
    if (!product || this.isFavorite(product.productId)) {
      return;
    }
    const list = this.getAll();
    list.push(product);
    this.setAll(list);
  }

  remove(productId: number): void {
    const id = Number(productId);
    const next = this.getAll().filter((p) => Number(p.productId) !== id);
    this.setAll(next);
  }

  toggle(product: ProductResponse): boolean {
    if (this.isFavorite(product.productId)) {
      this.remove(product.productId);
      return false;
    }
    this.add(product);
    return true;
  }

  clear(): void {
    this.setAll([]);
  }
}
