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
  private pendingQty = new Map<number, number>();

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
    if (localStorage.getItem('role') !== 'CUSTOMER') {
      this.router.navigate(['/login']);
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
        const mapByProductId: Record<number, any> = {};
        for (const it of (cartList || [])) {
          const pid = Number(it.productId);
          const qty = this.toQty(it.quantity);

          if (!mapByProductId[pid]) {
            mapByProductId[pid] = { ...it, productId: pid, quantity: qty };
          } else {
            // Prevent quantity inflation when backend returns duplicate rows for same product.
            mapByProductId[pid].quantity = Math.max(
              this.toQty(mapByProductId[pid].quantity),
              qty
            );
          }
        }
        this.items = Object.values(mapByProductId);

        if (this.items.length === 0) {
          return of(this.items);
        }

        const calls = this.items.map((it) =>
          this.productService.getInternal(it.productId).pipe(
            map((prod: any) => ({
              ...it,
              productName: prod.productName,
              price: Number(prod?.price ?? it?.price ?? 0),
              active: !!prod.active
            })),
            catchError(() =>
              of({
                ...it,
                productName: `Product #${it.productId}`,
                price: Number(it?.price ?? 0),
                active: false
              })
            )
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

  inc(it: any) {
    const currentQty = this.toQty(it.quantity);
    this.setExactQuantity(it.productId, currentQty + 1);
  }

  dec(it: any) {
    const currentQty = this.toQty(it.quantity);
    this.setExactQuantity(it.productId, Math.max(1, currentQty - 1));
  }

  private setExactQuantity(productId: number, quantity: number) {
    const pid = Number(productId);
    const safeQty = Math.max(1, Math.min(99, this.toQty(quantity)));

    const it = this.items.find((x) => Number(x.productId) === pid);
    if (it) {
      it.quantity = safeQty;
    }
    this.calcTotals();

    this.pendingQty.set(pid, safeQty);
    this.flushQuantityUpdate(pid);
  }

  private flushQuantityUpdate(pid: number) {
    if (this.updating.has(pid)) {
      return;
    }

    const nextQty = this.pendingQty.get(pid);
    if (nextQty == null) {
      return;
    }

    this.updating.add(pid);
    this.errorMsg = '';

    this.cartApi.update(pid, nextQty).subscribe({
      next: () => {
        this.updating.delete(pid);

        const latestQueued = this.pendingQty.get(pid);
        if (latestQueued != null && latestQueued !== nextQty) {
          this.flushQuantityUpdate(pid);
          return;
        }

        this.pendingQty.delete(pid);
      },
      error: () => {
        this.updating.delete(pid);
        this.pendingQty.delete(pid);
        this.errorMsg = 'Update failed';
        this.load();
      }
    });
  }

  remove(productId: number) {
    if (!confirm('Remove this item from cart?')) {
      return;
    }

    this.cartApi.remove(productId).subscribe({
      next: () => {
        this.successMsg = 'Item removed';
        this.load();
      },
      error: () => {
        this.errorMsg = 'Remove failed';
        alert(this.errorMsg);
      }
    });
  }

  isUpdating(productId: number): boolean {
    return this.updating.has(Number(productId));
  }

  hideBrokenImage(event: Event) {
    const img = event.target as HTMLImageElement;
    img.style.display = 'none';
  }

  continueShopping() {
    this.router.navigate(['/customer']);
  }

  checkout() {
    if (!this.items.length) {
      alert('Your cart is empty.');
      return;
    }

    if (this.updating.size > 0 || this.pendingQty.size > 0) {
      alert('Cart is updating. Please wait a moment and try checkout again.');
      return;
    }
    this.router.navigate(['/checkout']);
  }
}
