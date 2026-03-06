import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ProductService, ProductResponse } from '../product.service';
import { CartApiService } from '../cart-api.service';
import { FavoritesService } from '../favorites.service';

@Component({
  selector: 'app-customer',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './customer.component.html',
  styleUrls: ['./customer.component.css']
})
export class CustomerComponent implements OnInit {

  username = localStorage.getItem('username') || '';

  products: ProductResponse[] = [];
  view: ProductResponse[] = [];

  loading = false;
  loaded = false;
  errorMsg = '';

  // UI filters
  q = '';
  activeOnly = true;

  // quick categories (you can change later)
  categories = ['All', 'Electronics', 'Fashion', 'Grocery', 'Mobiles', 'Home', 'Beauty'];
  selectedCategory = 'All';
  cartCount = 0;
  favoritesCount = 0;

  constructor(
    public productService: ProductService,
    private cartApi: CartApiService,
    private favoritesService: FavoritesService,
    private router: Router
  ) {}

  ngOnInit(): void {
    if (localStorage.getItem('role') !== 'CUSTOMER') {
      this.router.navigate(['/login']);
      return;
    }
    this.syncHeaderCounts();
    this.loadAll();
  }

  loadAll() {
    this.loading = true;
    this.loaded = false;
    this.errorMsg = '';

    this.productService.viewAll().subscribe({
      next: (list) => {
        this.loading = false;
        this.loaded = true;
        this.products = list || [];
        this.applyFilters();
      },
      error: () => {
        this.loading = false;
        this.loaded = true;
        this.errorMsg = 'Failed to load products';
      }
    });
  }

  selectCategory(cat: string) {
    this.selectedCategory = cat;
    this.applyFilters();
  }

  applyFilters() {
    const text = this.q.trim().toLowerCase();

    this.view = (this.products || [])
      .filter(p => this.activeOnly ? p.active : true)
      .filter(p => {
        if (this.selectedCategory === 'All') return true;
        return (p.category || '').toLowerCase() === this.selectedCategory.toLowerCase();
      })
      .filter(p => {
        if (!text) return true;
        const name = (p.productName || '').toLowerCase();
        const desc = (p.description || '').toLowerCase();
        const vendor = (p.vendorName || '').toLowerCase();
        return name.includes(text) || desc.includes(text) || vendor.includes(text);
      });
  }

  clearSearch() {
    this.q = '';
    this.applyFilters();
  }

  syncHeaderCounts() {
    this.favoritesCount = this.favoritesService.count();

    this.cartApi.myCart().subscribe({
      next: (items) => {
        this.cartCount = (items || []).reduce((sum, item) => {
          const qty = Number(item?.quantity ?? item?.qty ?? 1);
          return sum + (Number.isNaN(qty) ? 1 : Math.max(1, qty));
        }, 0);
      },
      error: () => {
        this.cartCount = 0;
      }
    });
  }

  isFavorite(productId: number): boolean {
    return this.favoritesService.isFavorite(productId);
  }

  toggleFavorite(p: ProductResponse): void {
    this.favoritesService.toggle(p);
    this.favoritesCount = this.favoritesService.count();
  }

  openCart(): void {
    this.router.navigate(['/cart']);
  }

  openFavorites(): void {
    this.router.navigate(['/favorites']);
  }

  hideBrokenImage(event: Event) {
    const img = event.target as HTMLImageElement;
    img.style.display = 'none';
  }

  // addToCart(p: ProductResponse) {
  //   // Later we connect /cart API
  //   alert(`Add to Cart (next step): productId=${p.productId}`);
  // }

  logout() {
    localStorage.clear();
    this.router.navigate(['/login']);
  }
  addToCart(p: ProductResponse): void {
    if (!p?.active) {
      alert('This product is currently unavailable.');
      return;
    }

    this.cartApi.add(p.productId, 1).subscribe({
      next: () => this.syncHeaderCounts(),
      error: () => alert('Add to cart failed. Please try again.')
    });
  }
}
