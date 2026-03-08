import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { ProductService, ProductResponse } from '../product.service';

@Component({
  selector: 'app-vendor',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './vendor.component.html',
  styleUrls: ['./vendor.component.css']
})
export class VendorComponent implements OnInit {

  username = localStorage.getItem('username') || '';
  vendorName = localStorage.getItem('vendorName') || '';

  products: ProductResponse[] = [];
  errorMsg = '';
  successMsg = '';

  loaded = false; // ✅ so "No products yet" shows only after API call

  constructor(
    private router: Router,
    private http: HttpClient,
    public productService: ProductService   // ✅ MUST be public for HTML usage
  ) {}

  ngOnInit() {
    if (localStorage.getItem('role') !== 'VENDOR') {
      this.router.navigate(['/login']);
      return;
    }

    // ✅ if vendorName already saved, load products
    if (this.vendorName) {
      this.loadMyProducts();
      return;
    }

    // ✅ else fetch vendor profile using username (vendorName == username)
    if (!this.username) {
      this.errorMsg = 'Username missing. Please login again.';
      return;
    }

    this.http.get<any>(`/vendors/name/${this.username}`).subscribe({
      next: (vendor) => {
        // vendor returned directly
        localStorage.setItem('vendorId', String(vendor.id));
        localStorage.setItem('vendorName', vendor.vendorName);
        localStorage.setItem('vendorCategory', vendor.category);

        this.vendorName = vendor.vendorName;
        this.loadMyProducts();
      },
      error: () => {
        this.errorMsg = 'Vendor profile not found. Please register vendor again.';
      }
    });
  }

  goAddProduct() {
    this.router.navigate(['/vendor/products/add']);
  }

  loadMyProducts() {
    this.errorMsg = '';
    this.successMsg = '';
    this.loaded = false;

    if (!this.vendorName) {
      this.errorMsg = 'VendorName missing. Please login again.';
      return;
    }

    this.productService.getByVendorName(this.vendorName).subscribe({
      next: (list) => {
        this.products = list || [];
        this.loaded = true;
      },
      error: (err) => {
        this.errorMsg = err?.error?.message || 'Failed to load products';
        this.loaded = true;
      }
    });
  }

  edit(p: ProductResponse) {
    this.router.navigate([`/vendor/products/edit/${p.productId}`]);
  }

  delete(p: ProductResponse) {
    if (!confirm(`Delete "${p.productName}" (ID ${p.productId})?`)) return;

    this.productService.delete(p.productId).subscribe({
      next: () => {
        this.successMsg = 'Deleted product';
        this.products = this.products.filter(x => x.productId !== p.productId);
      },
      error: (err) => {
        this.errorMsg = err?.error?.message || 'Delete failed';
      }
    });
  }

  logout() {
    localStorage.clear();
    this.router.navigate(['/login']);
  }
  hideBrokenImage(event: Event) {
  const img = event.target as HTMLImageElement;
  img.style.display = 'none';
}
}
