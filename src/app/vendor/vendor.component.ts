import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { ProductService, ProductResponse } from '../product.service';
import { VendorDashboardDTO, VendorService } from '../vendor.service';

@Component({
  selector: 'app-vendor',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './vendor.component.html',
  styleUrls: ['./vendor.component.css']
})
export class VendorComponent implements OnInit {
  username = localStorage.getItem('username') || '';
  vendorName = localStorage.getItem('vendorName') || '';

  products: ProductResponse[] = [];
  dashboard: VendorDashboardDTO | null = null;
  dashboardLoading = false;
  dashboardErrorMsg = '';
  errorMsg = '';
  successMsg = '';

  modalErrorMsg = '';
  modalSuccessMsg = '';
  showAddProductModal = false;
  addLoading = false;

  addForm: any = { productName: '', description: '', price: null, category: '' };
  selectedFile: File | null = null;
  previewUrl: string | null = null;

  loaded = false;

  constructor(
    private router: Router,
    public productService: ProductService,
    private vendorService: VendorService
  ) {}

  ngOnInit() {
    if (localStorage.getItem('role') !== 'VENDOR') {
      this.router.navigate(['/login']);
      return;
    }

    this.bootstrapVendorSession();
  }

  private applyVendorProfile(vendor: any): boolean {
    const resolvedVendorId = Number(vendor?.vendorId ?? vendor?.id);
    const resolvedVendorName = String(vendor?.vendorName ?? '').trim();
    const resolvedCategory = String(vendor?.category ?? '').trim();

    if (!resolvedVendorId || !resolvedVendorName) {
      return false;
    }

    localStorage.setItem('vendorId', String(resolvedVendorId));
    localStorage.setItem('vendorName', resolvedVendorName);
    localStorage.setItem('vendorCategory', resolvedCategory);
    this.vendorName = resolvedVendorName;
    return true;
  }

  private bootstrapVendorSession() {
    const savedVendorId = Number(localStorage.getItem('vendorId'));
    if (savedVendorId > 0 && this.vendorName) {
      this.loadAllData();
      return;
    }

    if (!this.username) {
      this.errorMsg = 'Username missing. Please login again.';
      return;
    }

    this.vendorService.getVendorByUsername(this.username).subscribe({
      next: (vendor) => {
        const applied = this.applyVendorProfile(vendor);
        if (!applied) {
          this.errorMsg = 'Vendor profile is incomplete. Please contact support.';
          return;
        }
        this.loadAllData();
      },
      error: () => {
        this.errorMsg = 'Vendor profile not found. Please register vendor again.';
      }
    });
  }

  loadAllData() {
    this.loadMyProducts();
    this.loadDashboard();
  }

  openAddProductModal() {
    this.modalErrorMsg = '';
    this.modalSuccessMsg = '';
    this.showAddProductModal = true;
  }

  closeAddProductModal() {
    this.showAddProductModal = false;
    this.addLoading = false;
    this.modalErrorMsg = '';
    this.modalSuccessMsg = '';
    this.addForm = { productName: '', description: '', price: null, category: '' };
    this.selectedFile = null;
    if (this.previewUrl) {
      URL.revokeObjectURL(this.previewUrl);
    }
    this.previewUrl = null;
  }

  onFileChange(event: any) {
    const file: File | undefined = event?.target?.files?.[0];
    this.selectedFile = file || null;

    if (this.previewUrl) {
      URL.revokeObjectURL(this.previewUrl);
    }
    this.previewUrl = this.selectedFile ? URL.createObjectURL(this.selectedFile) : null;
  }

  submitAddProduct() {
    this.modalErrorMsg = '';
    this.modalSuccessMsg = '';

    const vendorId = Number(localStorage.getItem('vendorId'));
    const vendorName = (localStorage.getItem('vendorName') || '').trim();
    const vendorCategory = (localStorage.getItem('vendorCategory') || '').trim();

    if (!vendorId || !vendorName) {
      if (!this.username) {
        this.modalErrorMsg = 'Vendor profile missing. Please login again.';
        return;
      }

      this.modalErrorMsg = 'Syncing vendor profile. Please wait...';
      this.vendorService.getVendorByUsername(this.username).subscribe({
        next: (vendor) => {
          if (!this.applyVendorProfile(vendor)) {
            this.modalErrorMsg = 'Vendor profile missing. Please complete vendor registration.';
            return;
          }

          this.modalErrorMsg = '';
          this.submitAddProduct();
        },
        error: () => {
          this.modalErrorMsg = 'Vendor profile missing. Please complete vendor registration.';
        }
      });
      return;
    }

    const productName = String(this.addForm.productName || '').trim();
    const description = String(this.addForm.description || '').trim();
    const category = String(this.addForm.category || '').trim() || vendorCategory || 'GENERAL';
    const price = Number(this.addForm.price);

    if (!productName || !description || !Number.isFinite(price) || price <= 0) {
      this.modalErrorMsg = 'Product name, description, and valid positive price are required.';
      return;
    }

    this.addLoading = true;

    const createReq = {
      productName,
      description,
      price,
      vendorId,
      vendorName,
      category
    };

    this.productService.create(createReq).subscribe({
      next: (created) => {
        const productId = created.productId;

        if (!this.selectedFile) {
          this.addLoading = false;
          this.modalSuccessMsg = `Product added successfully (ID ${productId}).`;
          this.loadMyProducts();
          setTimeout(() => this.closeAddProductModal(), 800);
          return;
        }

        this.productService.uploadImage(productId, this.selectedFile).subscribe({
          next: () => {
            this.addLoading = false;
            this.modalSuccessMsg = `Product and image added (ID ${productId}).`;
            this.loadMyProducts();
            setTimeout(() => this.closeAddProductModal(), 800);
          },
          error: (err) => {
            this.addLoading = false;
            this.modalErrorMsg = err?.error?.message || 'Product saved, but image upload failed.';
            this.loadMyProducts();
          }
        });
      },
      error: (err) => {
        this.addLoading = false;
        this.modalErrorMsg = err?.error?.message || 'Failed to add product.';
      }
    });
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

  loadDashboard() {
    this.dashboardErrorMsg = '';
    this.dashboardLoading = true;

    const vendorId = Number(localStorage.getItem('vendorId'));
    if (!vendorId) {
      this.dashboardLoading = false;
      this.dashboardErrorMsg = 'Vendor id missing. Please login again.';
      return;
    }

    this.vendorService.getVendorDashboard(vendorId).subscribe({
      next: (data) => {
        this.dashboard = data;
        this.dashboardLoading = false;
      },
      error: (err) => {
        this.dashboard = null;
        this.dashboardLoading = false;
        this.dashboardErrorMsg = err?.error?.message || 'Failed to load dashboard stats.';
      }
    });
  }

  edit(p: ProductResponse) {
    this.router.navigate([`/vendor/products/edit/${p.productId}`]);
  }

  delete(p: ProductResponse) {
    if (!confirm(`Delete "${p.productName}" (ID ${p.productId})?`)) {
      return;
    }

    this.productService.delete(p.productId).subscribe({
      next: () => {
        this.successMsg = 'Deleted product';
        this.products = this.products.filter((x) => x.productId !== p.productId);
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
