import { Component, OnInit } from '@angular/core';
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
export class PaymentComponent implements OnInit {

  orderId!: number;

  loading = false;
  verifying = false;
  errorMsg = '';
  successMsg = '';
  private started = false;
  popupOpen = false;
  popupTitle = '';
  popupMessage = '';
  popupType: 'success' | 'error' = 'success';

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private paymentApi: PaymentApiService
  ) {
    this.orderId = Number(this.route.snapshot.paramMap.get('orderId'));
  }

  ngOnInit(): void {
    const autoPay = this.route.snapshot.queryParamMap.get('autoPay');
    if (autoPay === '1' || autoPay === 'true' || autoPay == null) {
      setTimeout(() => this.startPayment(), 0);
    }
  }

  private startPayment(): void {
    if (this.started) return;
    this.started = true;
    this.payNow();
  }

  payNow() {
    this.errorMsg = '';
    this.successMsg = '';
    this.popupOpen = false;

    if (!this.orderId) {
      this.errorMsg = 'Invalid orderId';
      return;
    }

    this.loading = true;
    this.verifying = false;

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
            this.verifying = true;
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
                this.verifying = false;
                if (payRes?.status === 'SUCCESS') {
                  this.successMsg = 'Payment SUCCESS';
                  this.showPopup('success', 'Payment Successful', 'Your payment was completed successfully.');
                  setTimeout(() => this.router.navigate(
                    ['/orders'],
                    { queryParams: { payment: 'success' } }
                  ), 900);
                } else {
                  this.errorMsg = 'Payment FAILED';
                  this.showPopup('error', 'Payment Failed', 'Payment was not completed. Please try again.');
                }
              },
              error: (err) => {
                this.verifying = false;
                this.errorMsg = err?.error?.message || 'Verification failed';
                this.showPopup('error', 'Verification Failed', this.errorMsg);
              }
            });
          },

          modal: {
            ondismiss: () => {
              this.verifying = false;
              this.errorMsg = 'Payment cancelled by user';
              this.showPopup('error', 'Payment Cancelled', this.errorMsg);
            }
          }
        };

        const rzp = new Razorpay(options);
        rzp.open();
      },
      error: (err) => {
        this.loading = false;
        this.verifying = false;
        this.errorMsg = err?.error?.message || 'Failed to create Razorpay order';
        this.showPopup('error', 'Payment Error', this.errorMsg);
      }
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
  }

  back() {
    this.router.navigate(['/orders']);
  }
}

