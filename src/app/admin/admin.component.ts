import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import {
  AdminCustomer,
  AdminOrder,
  AdminPayment,
  AdminProduct,
  AdminReview,
  AdminService,
  AdminVendor
} from '../admin.service';

type AdminTab = 'products' | 'vendors' | 'customers' | 'orders' | 'payments' | 'reviews';

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './admin.component.html',
  styleUrl: './admin.component.css'
})
export class AdminComponent implements OnInit {
  activeTab: AdminTab = 'products';
  actionMessage = '';

  products: AdminProduct[] = [];
  vendors: AdminVendor[] = [];
  customers: AdminCustomer[] = [];
  orders: AdminOrder[] = [];
  payments: AdminPayment[] = [];
  reviews: AdminReview[] = [];

  loadingProducts = false;
  loadingVendors = false;
  loadingCustomers = false;
  loadingOrders = false;
  loadingPayments = false;
  loadingReviews = false;

  productsError = '';
  vendorsError = '';
  customersError = '';
  ordersError = '';
  paymentsError = '';
  reviewsError = '';

  constructor(
    private adminService: AdminService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.refreshAll();
  }

  setTab(tab: AdminTab): void {
    this.activeTab = tab;
  }

  refreshAll(): void {
    this.loadProducts();
    this.loadVendors();
    this.loadCustomers();
    this.loadOrders();
    this.loadPayments();
    this.loadReviews();
  }

  loadProducts(): void {
    this.loadingProducts = true;
    this.productsError = '';
    this.adminService.listProducts().subscribe({
      next: (list) => {
        this.products = list || [];
        this.loadingProducts = false;
      },
      error: () => {
        this.loadingProducts = false;
        this.productsError = 'Unable to load products.';
      }
    });
  }

  loadVendors(): void {
    this.loadingVendors = true;
    this.vendorsError = '';
    this.adminService.listVendors().subscribe({
      next: (list) => {
        this.vendors = list || [];
        this.loadingVendors = false;
      },
      error: () => {
        this.loadingVendors = false;
        this.vendorsError = 'Unable to load vendors.';
      }
    });
  }

  loadCustomers(): void {
    this.loadingCustomers = true;
    this.customersError = '';
    this.adminService.listCustomers().subscribe({
      next: (list) => {
        this.customers = list || [];
        this.loadingCustomers = false;
      },
      error: () => {
        this.loadingCustomers = false;
        this.customersError = 'Unable to load customers.';
      }
    });
  }

  loadOrders(): void {
    this.loadingOrders = true;
    this.ordersError = '';
    this.adminService.listOrders().subscribe({
      next: (list) => {
        this.orders = list || [];
        this.loadingOrders = false;
      },
      error: () => {
        this.loadingOrders = false;
        this.ordersError = 'Unable to load orders.';
      }
    });
  }

  loadPayments(): void {
    this.loadingPayments = true;
    this.paymentsError = '';
    this.adminService.listPayments().subscribe({
      next: (list) => {
        this.payments = list || [];
        this.loadingPayments = false;
      },
      error: () => {
        this.loadingPayments = false;
        this.paymentsError = 'Unable to load payments.';
      }
    });
  }

  loadReviews(): void {
    this.loadingReviews = true;
    this.reviewsError = '';
    this.adminService.listReviews().subscribe({
      next: (list) => {
        this.reviews = list || [];
        this.loadingReviews = false;
      },
      error: () => {
        this.loadingReviews = false;
        this.reviewsError = 'Unable to load reviews.';
      }
    });
  }

  approve(productId: number): void {
    this.actionMessage = '';
    this.adminService.approveProduct(productId).subscribe({
      next: (message) => {
        this.actionMessage = message || 'Product approved successfully.';
        this.loadProducts();
      },
      error: () => {
        this.actionMessage = 'Failed to approve product.';
      }
    });
  }

  disapprove(productId: number): void {
    this.actionMessage = '';
    this.adminService.disapproveProduct(productId).subscribe({
      next: (message) => {
        this.actionMessage = message || 'Product disapproved successfully.';
        this.loadProducts();
      },
      error: () => {
        this.actionMessage = 'Failed to disapprove product.';
      }
    });
  }

  rejectReview(reviewId: number): void {
    const reason = prompt('Enter rejection reason for customer inbox:')?.trim() || '';
    if (!reason) {
      this.actionMessage = 'Rejection reason is required.';
      return;
    }
    if (!confirm('Reject and delete this review?')) return;

    this.actionMessage = '';
    this.adminService.rejectReview(reviewId, reason).subscribe({
      next: (message) => {
        this.actionMessage = message || 'Review rejected successfully.';
        this.loadReviews();
      },
      error: () => {
        this.actionMessage = 'Failed to reject review.';
      }
    });
  }

  goToCustomerHome(): void {
    this.router.navigate(['/customer']);
  }

  logout(): void {
    localStorage.clear();
    this.router.navigate(['/login']);
  }
}
