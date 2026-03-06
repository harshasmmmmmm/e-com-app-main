import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { ProductService } from '../product.service';
import { VendorService } from '../vendor.service';

@Component({
  selector: 'app-product-add',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './product-add.component.html',
  styleUrls: ['./product-add.component.css']
})
export class ProductAddComponent {
  form: any = { productName: '', description: '', price: null, category: '' };

  selectedFile: File | null = null;
  previewUrl: string | null = null;

  loading = false;
  errorMsg = '';
  successMsg = '';

  constructor(
    private productService: ProductService,
    private vendorService: VendorService
  ) {}

  onFileChange(e: any) {
    const file: File | undefined = e?.target?.files?.[0];
    this.selectedFile = file || null;

    if (this.previewUrl) {
      URL.revokeObjectURL(this.previewUrl);
    }
    this.previewUrl = this.selectedFile ? URL.createObjectURL(this.selectedFile) : null;
  }

  private resolveVendorFromStorage() {
    const vendorId = Number(localStorage.getItem('vendorId'));
    const vendorName = (localStorage.getItem('vendorName') || '').trim();
    const vendorCategory = (localStorage.getItem('vendorCategory') || '').trim();

    return { vendorId, vendorName, vendorCategory };
  }

  private hydrateVendorProfile(onReady: (vendor: { vendorId: number; vendorName: string; vendorCategory: string }) => void) {
    const username = (localStorage.getItem('username') || '').trim();
    if (!username) {
      this.errorMsg = 'Vendor profile missing. Please login again.';
      alert(this.errorMsg);
      return;
    }

    this.vendorService.getVendorByUsername(username).subscribe({
      next: (vendor) => {
        const resolvedVendorId = Number(vendor?.vendorId ?? vendor?.id);
        const resolvedVendorName = String(vendor?.vendorName ?? '').trim();
        const resolvedCategory = String(vendor?.category ?? '').trim();

        if (!resolvedVendorId || !resolvedVendorName) {
          this.errorMsg = 'Vendor profile missing. Please complete vendor registration.';
          alert(this.errorMsg);
          return;
        }

        localStorage.setItem('vendorId', String(resolvedVendorId));
        localStorage.setItem('vendorName', resolvedVendorName);
        localStorage.setItem('vendorCategory', resolvedCategory);

        onReady({
          vendorId: resolvedVendorId,
          vendorName: resolvedVendorName,
          vendorCategory: resolvedCategory
        });
      },
      error: () => {
        this.errorMsg = 'Vendor profile missing. Please complete vendor registration.';
        alert(this.errorMsg);
      }
    });
  }

  private createProduct(vendorId: number, vendorName: string, vendorCategory: string) {
    if (!this.form.productName || !this.form.description || this.form.price == null) {
      this.errorMsg = 'Product name, description, price are required.';
      alert(this.errorMsg);
      return;
    }

    if (Number(this.form.price) <= 0) {
      this.errorMsg = 'Price must be greater than 0.';
      alert(this.errorMsg);
      return;
    }

    const createReq = {
      productName: String(this.form.productName).trim(),
      description: String(this.form.description).trim(),
      price: Number(this.form.price),
      vendorId,
      vendorName,
      category: (String(this.form.category || '').trim() || vendorCategory || 'GENERAL')
    };

    this.loading = true;

    this.productService.create(createReq).subscribe({
      next: (created) => {
        const productId = created.productId;

        if (this.selectedFile) {
          this.productService.uploadImage(productId, this.selectedFile).subscribe({
            next: () => {
              this.loading = false;
              this.successMsg = `Product created + image uploaded (ID ${productId})`;

              this.form = { productName: '', description: '', price: null, category: '' };
              this.selectedFile = null;
              if (this.previewUrl) {
                URL.revokeObjectURL(this.previewUrl);
              }
              this.previewUrl = null;
            },
            error: (err) => {
              this.loading = false;
              this.errorMsg = err?.error?.message || 'Product created, but image upload failed';
              alert(this.errorMsg);
            }
          });
        } else {
          this.loading = false;
          this.successMsg = `Product created (ID ${productId})`;
          this.form = { productName: '', description: '', price: null, category: '' };
        }
      },
      error: (err) => {
        this.loading = false;
        this.errorMsg = err?.error?.message || 'Create product failed';
        alert(this.errorMsg);
      }
    });
  }

  submit() {
    this.errorMsg = '';
    this.successMsg = '';

    const profile = this.resolveVendorFromStorage();
    if (profile.vendorId && profile.vendorName) {
      this.createProduct(profile.vendorId, profile.vendorName, profile.vendorCategory);
      return;
    }

    this.hydrateVendorProfile((vendor) => {
      this.createProduct(vendor.vendorId, vendor.vendorName, vendor.vendorCategory);
    });
  }
}
