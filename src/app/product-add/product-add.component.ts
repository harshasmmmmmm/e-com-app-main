import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { ProductService } from '../product.service';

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

  constructor(private productService: ProductService) {}

  onFileChange(e: any) {
    const file: File | undefined = e?.target?.files?.[0];
    this.selectedFile = file || null;

    if (this.previewUrl) URL.revokeObjectURL(this.previewUrl);
    this.previewUrl = this.selectedFile ? URL.createObjectURL(this.selectedFile) : null;
  }

  submit() {
    this.errorMsg = '';
    this.successMsg = '';

    const vendorId = Number(localStorage.getItem('vendorId'));
    const vendorName = localStorage.getItem('vendorName') || '';
    const vendorCategory = localStorage.getItem('vendorCategory') || '';

    if (!vendorId || !vendorName) {
      this.errorMsg = 'Vendor profile missing. Login again / vendor registration required.';
      return;
    }

    if (!this.form.productName || !this.form.description || this.form.price == null) {
      this.errorMsg = 'Product name, description, price are required.';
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

    // ✅ Step 1: create product
    this.productService.create(createReq).subscribe({
      next: (created) => {
        const productId = created.productId;

        // ✅ Step 2: upload image (optional)
        if (this.selectedFile) {
          this.productService.uploadImage(productId, this.selectedFile).subscribe({
            next: () => {
              this.loading = false;
              this.successMsg = `Product created + image uploaded (ID ${productId})`;

              this.form = { productName: '', description: '', price: null, category: '' };
              this.selectedFile = null;
              if (this.previewUrl) URL.revokeObjectURL(this.previewUrl);
              this.previewUrl = null;
            },
            error: (err) => {
              this.loading = false;
              this.errorMsg =
                (err?.error?.message || 'Product created, but image upload failed');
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
      }
    });
  }
}
