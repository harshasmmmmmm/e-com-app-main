import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { OrderApiService } from '../order-api.service';

@Component({
  selector: 'app-orders',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './orders.component.html',
  styleUrls: ['./orders.component.css']
})
export class OrdersComponent implements OnInit {

  orders: any[] = [];
  loading = false;
  errorMsg = '';

  constructor(private orderApi: OrderApiService, private router: Router) {}

  ngOnInit(): void {
    if (localStorage.getItem('role') !== 'CUSTOMER') {
      this.router.navigate(['/login']);
      return;
    }
    this.load();
  }

  load() {
    this.loading = true;
    this.errorMsg = '';

    this.orderApi.myOrders().subscribe({
      next: (list) => {
        this.loading = false;
        this.orders = list || [];
      },
      error: () => {
        this.loading = false;
        this.errorMsg = 'Failed to load orders';
      }
    });
  }

  backToShop() {
    this.router.navigate(['/customer']);
  }
  goPay(order: any) {
  this.router.navigate(
    ['/payment', order.orderId],
    { queryParams: { amount: order.orderValue } }
  );
}
}