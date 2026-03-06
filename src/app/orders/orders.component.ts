import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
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
  popupOpen = false;
  popupTitle = '';
  popupMessage = '';
  popupType: 'success' | 'error' = 'success';

  constructor(
    private orderApi: OrderApiService,
    private router: Router,
    private route: ActivatedRoute
  ) {}

  ngOnInit(): void {
    if (localStorage.getItem('role') !== 'CUSTOMER') {
      this.router.navigate(['/login']);
      return;
    }

    const paymentState = this.route.snapshot.queryParamMap.get('payment');
    if (paymentState === 'success') {
      this.showPopup('success', 'Payment Successful', 'Your order payment is completed.');
    } else if (paymentState === 'failed') {
      this.showPopup('error', 'Payment Failed', 'Payment was not completed. Please retry.');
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
    { queryParams: { amount: order.orderValue, autoPay: '1' } }
  );
}
cancel(order:any){

  if(!confirm("Cancel this order?")) return;

  this.orderApi.cancel(order.orderId).subscribe({
    next:()=>{
      alert("Order cancelled");
      this.load();
    },
    error:()=>{
      alert("Cannot cancel order");
    }
  });

}

track(order:any){
  alert("Order Status: "+order.orderStatus);
}

view(order:any){
  this.router.navigate(['/order-details',order.orderId]);
}

invoice(order:any){

  const text =
`Order ID: ${order.orderId}
Product: ${order.productId}
Qty: ${order.quantity}
Amount: Rs ${order.orderValue}
Status: ${order.orderStatus}`;

  const blob = new Blob([text],{type:'text/plain'});
  const url = window.URL.createObjectURL(blob);

  const a = document.createElement('a');
  a.href = url;
  a.download = "invoice_"+order.orderId+".txt";
  a.click();
}
formatDate(d: string) {
  return new Date(d).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  });
}

showPopup(type: 'success' | 'error', title: string, message: string) {
  this.popupType = type;
  this.popupTitle = title;
  this.popupMessage = message;
  this.popupOpen = true;
}

closePopup() {
  this.popupOpen = false;
  this.router.navigate([], {
    relativeTo: this.route,
    queryParams: { payment: null },
    queryParamsHandling: 'merge',
    replaceUrl: true
  });
}
}
