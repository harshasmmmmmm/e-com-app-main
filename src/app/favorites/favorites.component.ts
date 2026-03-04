import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { CartApiService } from '../cart-api.service';
import { ProductService, ProductResponse } from '../product.service';
import { FavoritesService } from '../favorites.service';

@Component({
  selector: 'app-favorites',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './favorites.component.html',
  styleUrls: ['./favorites.component.css']
})
export class FavoritesComponent implements OnInit {
  items: ProductResponse[] = [];
  errorMsg = '';

  constructor(
    private router: Router,
    private cartApi: CartApiService,
    public productService: ProductService,
    private favoritesService: FavoritesService
  ) {}

  ngOnInit(): void {
    if (localStorage.getItem('role') !== 'CUSTOMER') {
      this.router.navigate(['/login']);
      return;
    }
    this.loadFavorites();
  }

  loadFavorites(): void {
    this.items = this.favoritesService.getAll();
  }

  removeFavorite(productId: number): void {
    this.favoritesService.remove(productId);
    this.loadFavorites();
  }

  clearAll(): void {
    this.favoritesService.clear();
    this.loadFavorites();
  }

  addToCart(item: ProductResponse): void {
    this.errorMsg = '';
    this.cartApi.add(item.productId, 1).subscribe({
      next: () => this.router.navigate(['/cart']),
      error: () => (this.errorMsg = 'Add to cart failed')
    });
  }

  continueShopping(): void {
    this.router.navigate(['/customer']);
  }

  openCart(): void {
    this.router.navigate(['/cart']);
  }

  hideBrokenImage(event: Event): void {
    const img = event.target as HTMLImageElement;
    img.style.display = 'none';
  }
}
