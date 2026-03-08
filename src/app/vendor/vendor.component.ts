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
  showEditProductModal = false;
  addLoading = false;
  editLoading = false;

  addForm: any = { productName: '', description: '', price: null, category: '' };
  editForm: any = { productName: '', description: '', price: null, category: '' };
  editingProductId: number | null = null;
  selectedFile: File | null = null;
  editSelectedFile: File | null = null;
  previewUrl: string | null = null;
  editPreviewUrl: string | null = null;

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
    // this.loadDashboard();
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


  edit(p: ProductResponse) {
    // Open edit modal instead of navigating to separate page
    this.modalErrorMsg = '';
    this.modalSuccessMsg = '';
    this.editingProductId = p.productId;
    this.editForm = {
      productName: p.productName,
      description: p.description,
      price: p.price,
      category: p.category
    };
    this.editSelectedFile = null;
    if (this.editPreviewUrl) {
      URL.revokeObjectURL(this.editPreviewUrl);
    }
    // Show existing product image in edit modal
    this.editPreviewUrl = this.productService.imageUrl(p.productId);
    this.showEditProductModal = true;
  }

  closeEditProductModal() {
    this.showEditProductModal = false;
    this.editLoading = false;
    this.editingProductId = null;
    this.modalErrorMsg = '';
    this.modalSuccessMsg = '';
    this.editForm = { productName: '', description: '', price: null, category: '' };
    this.editSelectedFile = null;
    if (this.editPreviewUrl && this.editPreviewUrl.startsWith('blob:')) {
      URL.revokeObjectURL(this.editPreviewUrl);
    }
    this.editPreviewUrl = null;
  }

  onEditFileChange(event: any) {
    const file: File | undefined = event?.target?.files?.[0];
    this.editSelectedFile = file || null;

    // Only revoke if it's a blob URL (locally created), not a remote URL
    if (this.editPreviewUrl && this.editPreviewUrl.startsWith('blob:')) {
      URL.revokeObjectURL(this.editPreviewUrl);
    }
    this.editPreviewUrl = this.editSelectedFile ? URL.createObjectURL(this.editSelectedFile) : null;
  }

  submitEditProduct() {
    this.modalErrorMsg = '';
    this.modalSuccessMsg = '';

    const vendorId = Number(localStorage.getItem('vendorId'));
    const vendorName = (localStorage.getItem('vendorName') || '').trim();
    const vendorCategory = (localStorage.getItem('vendorCategory') || '').trim();

    if (!this.editingProductId) {
      this.modalErrorMsg = 'Product ID missing.';
      return;
    }

    if (!vendorId || !vendorName) {
      this.modalErrorMsg = 'Vendor details missing. Login again.';
      return;
    }

    const productName = String(this.editForm.productName || '').trim();
    const description = String(this.editForm.description || '').trim();
    const category = String(this.editForm.category || '').trim() || vendorCategory || 'GENERAL';
    const price = Number(this.editForm.price);

    if (!productName || !description || !Number.isFinite(price) || price <= 0) {
      this.modalErrorMsg = 'Product name, description, and valid positive price are required.';
      return;
    }

    this.editLoading = true;

    const updateReq = {
      productName,
      description,
      price,
      vendorId,
      vendorName,
      category
    };

    // First update the product
    this.productService.update(this.editingProductId, updateReq).subscribe({
      next: () => {
        // If new image selected, upload it
        if (this.editSelectedFile) {
          this.productService.uploadImage(this.editingProductId!, this.editSelectedFile).subscribe({
            next: () => {
              this.editLoading = false;
              this.modalSuccessMsg = 'Product updated successfully.';
              this.loadMyProducts();
              setTimeout(() => this.closeEditProductModal(), 800);
            },
            error: (err) => {
              this.editLoading = false;
              this.modalErrorMsg = err?.error?.message || 'Product updated, but image upload failed.';
              this.loadMyProducts();
            }
          });
        } else {
          this.editLoading = false;
          this.modalSuccessMsg = 'Product updated successfully.';
          this.loadMyProducts();
          setTimeout(() => this.closeEditProductModal(), 800);
        }
      },
      error: (err) => {
        this.editLoading = false;
        this.modalErrorMsg = err?.error?.message || 'Failed to update product.';
      }
    });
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
