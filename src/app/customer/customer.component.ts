import { Component, OnDestroy, OnInit } from '@angular/core';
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
export class CustomerComponent implements OnInit, OnDestroy {

  username = localStorage.getItem('username') || '';

  products: ProductResponse[] = [];
  view: ProductResponse[] = [];

  loading = false;
  loaded = false;
  errorMsg = '';
isLoggedIn = false;
showMenu = false;
// username = '';
  // UI filters
  q = '';
  activeOnly = true;

  // quick categories (you can change later)
  categories = ['All', 'Electronics', 'Fashion', 'Grocery', 'Mobiles', 'Home', 'Beauty'];
  selectedCategory = 'All';
  cartCount = 0;
  favoritesCount = 0;
  theme: 'light' | 'dark' = 'light';
  currentSlide = 0;
  readonly carouselSlides = [
    {
      title: 'Big Brand Festival',
      subtitle: 'Save up to 60% on electronics, fashion and home essentials.',
      imageUrl: 'https://images.unsplash.com/photo-1607082349566-187342175e2f?auto=format&fit=crop&w=1600&q=80'
    },
    {
      title: 'Fresh Grocery Deals',
      subtitle: 'Daily essentials, fruits and pantry picks delivered fast.',
      imageUrl: 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=1600&q=80'
    },
    {
      title: 'Upgrade Your Workspace',
      subtitle: 'Shop laptops, accessories and office must-haves in one place.',
      imageUrl: 'https://images.unsplash.com/photo-1517048676732-d65bc937f952?auto=format&fit=crop&w=1600&q=80'
    }
  ];
  private slideTimer?: ReturnType<typeof setInterval>;

  constructor(
    public productService: ProductService,
    private cartApi: CartApiService,
    private favoritesService: FavoritesService,
    private router: Router
  ) {}

 ngOnInit(): void {
  const savedTheme = localStorage.getItem('customerTheme');
  this.theme = savedTheme === 'dark' ? 'dark' : 'light';

  const token = localStorage.getItem('token');

  this.isLoggedIn = !!token;

  if (this.isLoggedIn) {
    this.username = localStorage.getItem('username') || 'User';
  }

  this.syncHeaderCounts();
  this.loadAll();
  this.startCarousel();
}

ngOnDestroy(): void {
  if (this.slideTimer) {
    clearInterval(this.slideTimer);
  }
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
 goOrders() {
  this.router.navigate(['/orders']);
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

  localStorage.removeItem('token');
  localStorage.removeItem('role');

  this.router.navigate(['/login']);

}
  addToCart(p: any) {

  const token = localStorage.getItem('token');

  // user not logged in
  if (!token) {

    alert("Please login to continue");

    this.router.navigate(['/login'], {
      queryParams: { returnUrl: this.router.url }
    });

    return;
  }

  // logged in → call backend
  this.cartApi.add(p.productId, 1).subscribe({
    next: () => {
      alert("Added to cart");
      this.syncHeaderCounts();
    },
    error: () => {
      alert("Failed to add item");
    }
  });

}
toggleMenu() {
  this.showMenu = !this.showMenu;
}

toggleTheme() {
  this.theme = this.theme === 'light' ? 'dark' : 'light';
  localStorage.setItem('customerTheme', this.theme);
}

goLogin() {
  this.router.navigate(['/login'], {
    queryParams: { returnUrl: this.router.url }
  });
}

nextSlide(): void {
  this.currentSlide = (this.currentSlide + 1) % this.carouselSlides.length;
}

prevSlide(): void {
  this.currentSlide =
    (this.currentSlide - 1 + this.carouselSlides.length) % this.carouselSlides.length;
}

goToSlide(index: number): void {
  this.currentSlide = index;
}

private startCarousel(): void {
  this.slideTimer = setInterval(() => this.nextSlide(), 3500);
}

}
