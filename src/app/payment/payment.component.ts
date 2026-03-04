import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { PaymentApiService } from '../payment-api.service';

declare var Razorpay: any;

@Component({
  selector: 'app-payment',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './payment.component.html',
  styleUrls: ['./payment.component.css']
})
export class PaymentComponent {

  orderId!: number;

  loading = false;
  errorMsg = '';
  successMsg = '';

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private paymentApi: PaymentApiService
  ) {
    this.orderId = Number(this.route.snapshot.paramMap.get('orderId'));
  }

  payNow() {
    this.errorMsg = '';
    this.successMsg = '';

    if (!this.orderId) {
      this.errorMsg = 'Invalid orderId';
      return;
    }

    this.loading = true;

    // 1) backend creates Razorpay order using orderValue from order-service
    this.paymentApi.createRazorpayOrder(this.orderId).subscribe({
      next: (res) => {
        this.loading = false;

        // res: { keyId, razorpayOrderId, amountPaise, currency, orderId }
        const options: any = {
          key: res.keyId,
          amount: res.amountPaise,
          currency: res.currency || 'INR',
          name: 'College E-Commerce',
          description: 'Razorpay TEST Payment',
          order_id: res.razorpayOrderId,

          handler: (response: any) => {
            // 2) verify signature in backend + save Payment + mark order paid
            const body = {
              orderId: this.orderId,
              razorpayOrderId: response.razorpay_order_id,
              razorpayPaymentId: response.razorpay_payment_id,
              razorpaySignature: response.razorpay_signature,
              mode: 'RAZORPAY'
            };

            this.paymentApi.verifyRazorpay(body).subscribe({
              next: (payRes) => {
                if (payRes?.status === 'SUCCESS') {
                  this.successMsg = 'Payment SUCCESS 🎉';
                  setTimeout(() => this.router.navigate(['/orders']), 900);
                } else {
                  this.errorMsg = 'Payment FAILED';
                }
              },
              error: (err) => {
                this.errorMsg = err?.error?.message || 'Verification failed';
              }
            });
          },

          modal: {
            ondismiss: () => {
              // user closed popup
            }
          }
        };

        const rzp = new Razorpay(options);
        rzp.open();
      },
      error: (err) => {
        this.loading = false;
        this.errorMsg = err?.error?.message || 'Failed to create Razorpay order';
      }
    });
  }

  back() {
    this.router.navigate(['/orders']);
  }
}