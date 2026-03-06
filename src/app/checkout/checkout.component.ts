import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, NgForm } from '@angular/forms';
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
        const list = cartList || [];
        if (list.length === 0) return of([]);

        const calls = list.map(it =>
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
    const subtotal = (this.items || []).reduce((s, it) => s + (Number(it.price || 0) * Number(it.quantity || 0)), 0);
    this.subtotal = Math.round(subtotal * 100) / 100;
    this.delivery = this.subtotal >= 999 || this.subtotal === 0 ? 0 : 49;
    this.total = Math.round((this.subtotal + this.delivery) * 100) / 100;
  }

  private validAddress(): boolean {
    return !!(this.address.fullName && this.address.mobile && this.address.house && this.address.city && this.address.pincode);
  }

  placeOrder(formRef: NgForm) {
    if (formRef.invalid || !this.validAddress()) {
      formRef.form.markAllAsTouched();
      this.errorMsg = 'Please correct delivery address details.';
      return;
    }

    if (this.items.length === 0) {
      this.errorMsg = 'Cart empty';
      return;
    }

    this.placing = true;
    this.errorMsg = '';

  // ✅ Call placeOrder for each cart item
  const calls = this.items.map(it =>
    this.orderApi.placeOrder(it.productId, it.quantity)
  );

  forkJoin(calls).subscribe({
    next: () => {
      this.placing = false;

      // Optional: clear cart after order
      const removeCalls = this.items.map(it =>
        this.cartApi.remove(it.productId)
      );

      forkJoin(removeCalls).subscribe(() => {
        this.router.navigate(['/orders']);
      });
    },
    error: () => {
      this.placing = false;
      this.errorMsg = 'Order failed';
    }
  });
}
  backToCart() {
    this.router.navigate(['/cart']);
  }
}
