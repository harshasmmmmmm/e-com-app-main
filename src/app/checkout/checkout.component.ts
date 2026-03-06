import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { CartApiService } from '../cart-api.service';
import { ProductService } from '../product.service';
import { OrderApiService } from '../order-api.service';
import { forkJoin, of } from 'rxjs';
import { catchError, map, switchMap } from 'rxjs/operators';

@Component({
  selector: 'app-checkout',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './checkout.component.html',
  styleUrls: ['./checkout.component.css']
})
export class CheckoutComponent implements OnInit {

  items: any[] = [];
  loading = false;
  errorMsg = '';
  successMsg = '';

  subtotal = 0;
  delivery = 0;
  total = 0;

  // address form
  address = {
    fullName: '',
    mobile: '',
    house: '',
    street: '',
    city: '',
    pincode: ''
  };

  placing = false;

  constructor(
    private cartApi: CartApiService,
    public productService: ProductService,
    private orderApi: OrderApiService,
    private router: Router
  ) {}

  ngOnInit(): void {
    if (localStorage.getItem('role') !== 'CUSTOMER') {
      this.router.navigate(['/login']);
      return;
    }
    this.loadCart();
  }

  loadCart() {
    this.loading = true;
    this.errorMsg = '';

    this.cartApi.myCart().pipe(
      switchMap((cartList: any[]) => {
        const mapByProductId: Record<number, any> = {};
        for (const it of (cartList || [])) {
          const pid = Number(it.productId);
          const qty = this.toQty(it.quantity);

          if (!mapByProductId[pid]) {
            mapByProductId[pid] = { ...it, productId: pid, quantity: qty };
          } else {
            mapByProductId[pid].quantity = Math.max(
              this.toQty(mapByProductId[pid].quantity),
              qty
            );
          }
        }

        const list = Object.values(mapByProductId);
        if (list.length === 0) return of([]);

        const calls = list.map(it =>
          this.productService.getInternal(it.productId).pipe(
            map((prod: any) => ({
              ...it,
              productName: prod.productName,
              price: Number(prod?.price ?? it?.price ?? 0),
              active: !!prod.active
            })),
            catchError(() => of({
              ...it,
              productName: `Product #${it.productId}`,
              price: Number(it?.price ?? 0),
              active: false
            }))
          )
        );
        return forkJoin(calls);
      })
    ).subscribe({
      next: (enriched) => {
        this.loading = false;
        this.items = enriched || [];
        this.calcTotals();
      },
      error: () => {
        this.loading = false;
        this.errorMsg = 'Failed to load cart';
      }
    });
  }

  private calcTotals() {
    const subtotal = (this.items || []).reduce((s, it) => s + (Number(it.price || 0) * this.toQty(it.quantity)), 0);
    this.subtotal = Math.round(subtotal * 100) / 100;
    this.delivery = this.subtotal >= 999 || this.subtotal === 0 ? 0 : 49;
    this.total = Math.round((this.subtotal + this.delivery) * 100) / 100;
  }

  lineTotal(it: any): number {
    const total = Number(it?.price || 0) * this.toQty(it?.quantity);
    return Math.round(total * 100) / 100;
  }

  private toQty(v: any): number {
    const n = Number(v);
    if (Number.isNaN(n) || n < 1) return 1;
    return Math.floor(n);
  }

  private validAddress(): boolean {
    return !!(this.address.fullName && this.address.mobile && this.address.house && this.address.city && this.address.pincode);
  }

  private extractErrorMessage(err: any): string {
    if (err?.status === 403) {
      return 'Access denied for place order. Please login again as CUSTOMER.';
    }
    if (typeof err?.error === 'string' && err.error.trim()) {
      return err.error.trim();
    }
    if (err?.error?.message) {
      return String(err.error.message);
    }
    if (err?.message) {
      return String(err.message);
    }
    return 'Order failed. Please try again.';
  }

  placeOrder() {
  const role = (localStorage.getItem('role') || '').trim();
  const token = (localStorage.getItem('token') || '').trim();
  if (role !== 'CUSTOMER' || !token) {
    this.errorMsg = 'Session invalid. Please login as CUSTOMER and try again.';
    alert(this.errorMsg);
    this.router.navigate(['/login']);
    return;
  }

  if (this.items.length === 0) {
    this.errorMsg = 'Cart empty';
    alert(this.errorMsg);
    return;
  }

  if (!this.validAddress()) {
    this.errorMsg = 'Please fill all required address fields.';
    alert(this.errorMsg);
    return;
  }

  const unavailable = this.items.filter((it) => !it?.active);
  if (unavailable.length > 0) {
    const names = unavailable
      .map((it) => it?.productName || `Product #${it?.productId}`)
      .join(', ');
    this.errorMsg = `Remove unavailable items before checkout: ${names}`;
    alert(this.errorMsg);
    return;
  }

  this.placing = true;
  this.errorMsg = '';

  // ✅ Call placeOrder for each cart item
  const calls = this.items.map(it =>
    this.orderApi.placeOrder(it.productId, this.toQty(it.quantity))
  );

  forkJoin(calls).subscribe({
    next: () => {
      this.placing = false;
      this.clearCartCompletelyAndGoOrders();
    },
    error: (err) => {
      this.placing = false;
      this.errorMsg = this.extractErrorMessage(err);
      alert(this.errorMsg);
    }
  });
}

  private clearCartCompletelyAndGoOrders() {
    this.cartApi.myCart().pipe(
      switchMap((cartList: any[]) => {
        const removeCalls: any[] = [];

        for (const it of (cartList || [])) {
          const pid = Number(it?.productId);
          const qty = this.toQty(it?.quantity);

          for (let i = 0; i < qty; i++) {
            removeCalls.push(
              this.cartApi.remove(pid).pipe(catchError(() => of('')))
            );
          }
        }

        if (!removeCalls.length) {
          return of([]);
        }

        return forkJoin(removeCalls);
      })
    ).subscribe({
      next: () => {
        this.router.navigate(['/orders']);
      },
      error: () => {
        // Even if cart cleanup fails, order is already placed.
        this.router.navigate(['/orders']);
      }
    });
  }
  backToCart() {
    this.router.navigate(['/cart']);
  }
}
