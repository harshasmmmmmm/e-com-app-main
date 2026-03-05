import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CartApiService } from '../cart-api.service';
import { ProductService } from '../product.service';
import { forkJoin, of } from 'rxjs';
import { catchError, map, switchMap } from 'rxjs/operators';

@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './cart.component.html',
  styleUrls: ['./cart.component.css']
})
export class CartComponent implements OnInit {

  updating = new Set<number>();

  items: any[] = [];
  loading = false;
  loaded = false;

  errorMsg = '';
  successMsg = '';

  subtotal = 0;
  delivery = 0;
  total = 0;

  constructor(
    private cartApi: CartApiService,
    public productService: ProductService,
    private router: Router
  ) {}

  ngOnInit(): void {

  const role = localStorage.getItem('role');

  if (!role) {
    this.router.navigate(['/login'], {
      queryParams: { returnUrl: '/cart' }
    });
    return;
  }

  this.load();

}
  load() {
    this.loading = true;
    this.loaded = false;
    this.errorMsg = '';
    this.successMsg = '';

    this.cartApi.myCart().pipe(
      switchMap((cartList: any[]) => {

        // ✅ MERGE duplicates by productId (safety)
        const mapByProductId: Record<number, any> = {};
        for (const it of (cartList || [])) {
          const pid = Number(it.productId);
          const qty = Number(it.quantity || 0);

          if (!mapByProductId[pid]) {
            mapByProductId[pid] = { ...it, productId: pid, quantity: qty };
          } else {
            mapByProductId[pid].quantity += qty;
          }
        }
        this.items = Object.values(mapByProductId);

        if (this.items.length === 0) {
          return of(this.items);
        }

        // ✅ add price/productName using /products/internal/{id}
        const calls = this.items.map(it =>
          this.productService.getInternal(it.productId).pipe(
            map((prod: any) => ({
              ...it,
              productName: prod.productName,
              price: Number(prod.price || 0),
              active: !!prod.active
            })),
            catchError(() => of({
              ...it,
              productName: `Product #${it.productId}`,
              price: 0,
              active: false
            }))
          )
        );

        return forkJoin(calls);
      })
    ).subscribe({
      next: (enriched: any[]) => {
        this.loading = false;
        this.loaded = true;
        this.items = enriched || [];
        this.calcTotals();
      },
      error: () => {
        this.loading = false;
        this.loaded = true;
        this.errorMsg = 'Failed to load cart';
      }
    });
  }

  private calcTotals() {
    const subtotal = (this.items || []).reduce((s, it) => s + this.lineTotal(it), 0);
    this.subtotal = this.round2(subtotal);

    // optional delivery (keep or remove)
    this.delivery = this.subtotal >= 999 || this.subtotal === 0 ? 0 : 49;

    this.total = this.round2(this.subtotal + this.delivery);
  }

  lineTotal(it: any): number {
    const price = Number(it?.price ?? 0);
    const qty = this.toQty(it?.quantity);
    return this.round2(price * qty);
  }

  private toQty(v: any): number {
    const n = Number(v);
    if (Number.isNaN(n) || n < 1) return 1;
    return Math.floor(n);
  }

  private round2(value: number): number {
    return Math.round((value + Number.EPSILON) * 100) / 100;
  }

  // ✅ + button
  inc(it: any) {
    const currentQty = this.toQty(it.quantity);
    this.setExactQuantity(it.productId, currentQty + 1);
  }

  // ✅ - button
  dec(it: any) {
    const currentQty = this.toQty(it.quantity);
    this.setExactQuantity(it.productId, Math.max(1, currentQty - 1));
  }

  // ✅ correct update method (NO remove+add)
  private setExactQuantity(productId: number, quantity: number) {
    const pid = Number(productId);
    const safeQty = Math.max(1, Math.min(99, this.toQty(quantity)));

    // ✅ update UI instantly
    const it = this.items.find(x => Number(x.productId) === pid);
    if (it) it.quantity = safeQty;
    this.calcTotals();

    // ✅ prevent double clicks
    if (this.updating.has(pid)) return;
    this.updating.add(pid);
    this.errorMsg = '';

    this.cartApi.update(pid, safeQty).subscribe({
      next: () => {
        this.updating.delete(pid);
        this.load(); // sync from server
      },
      error: () => {
        this.updating.delete(pid);
        this.errorMsg = 'Update failed';
        this.load(); // rollback
      }
    });
  }

  remove(productId: number) {
    this.cartApi.remove(productId).subscribe({
      next: () => {
        this.successMsg = 'Item removed';
        this.load();
      },
      error: () => this.errorMsg = 'Remove failed'
    });
  }

  hideBrokenImage(event: Event) {
    const img = event.target as HTMLImageElement;
    img.style.display = 'none';
  }

  continueShopping() {
    this.router.navigate(['/customer']);
  }

  checkout() {
    this.router.navigate(['/checkout']);
  }
  addToCart(product: any) {

  const token = localStorage.getItem('token');

  if (!token) {
    this.router.navigate(['/login'], {
      queryParams: { returnUrl: '/cart' }
    });
    return;
  }

  this.cartApi.add(product.productId, 1).subscribe();
}
} 
