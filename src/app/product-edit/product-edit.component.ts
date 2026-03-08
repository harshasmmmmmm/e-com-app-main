import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { ProductService } from '../product.service';

@Component({
  selector: 'app-product-edit',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './product-edit.component.html'
})
export class ProductEditComponent implements OnInit {

  id!: number;

  form: any = {
    productName: '',
    description: '',
    price: null,
    category: ''
  };

  loading = false;
  errorMsg = '';
  successMsg = '';

  selectedFile: File | null = null;
  previewUrl: string | null = null;

  vendorId = Number(localStorage.getItem('vendorId'));
  vendorName = localStorage.getItem('vendorName') || '';

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    public productService: ProductService
  ) {}

  ngOnInit() {
    this.id = Number(this.route.snapshot.paramMap.get('id'));
    this.loadProduct();
  }

  loadProduct() {
    this.loading = true;
    this.errorMsg = '';
    this.successMsg = '';

    this.productService.getById(this.id).subscribe({
      next: (p) => {
        this.loading = false;
        this.form.productName = p.productName;
        this.form.description = p.description;
        this.form.price = p.price;
        this.form.category = p.category;
      },
      error: () => {
        this.loading = false;
        this.errorMsg = 'Failed to load product';
      }
    });
  }

  onFileChange(e: any) {
    const file: File | undefined = e?.target?.files?.[0];
    this.selectedFile = file || null;

    if (this.previewUrl) URL.revokeObjectURL(this.previewUrl);
    this.previewUrl = this.selectedFile ? URL.createObjectURL(this.selectedFile) : null;
  }

  save() {
    this.errorMsg = '';
    this.successMsg = '';

    if (!this.vendorId || !this.vendorName) {
      this.errorMsg = 'Vendor details missing. Login again.';
      return;
    }

    if (!this.form.productName || !this.form.description || this.form.price == null || !this.form.category) {
      this.errorMsg = 'All fields are required (name, description, price, category).';
      return;
    }

    const req = {
      productName: String(this.form.productName).trim(),
      description: String(this.form.description).trim(),
      price: Number(this.form.price),
      vendorId: this.vendorId,
      vendorName: this.vendorName,
      category: String(this.form.category).trim()
    };

    this.loading = true;

    // ✅ Step 1: Update product (PUT)
    this.productService.update(this.id, req).subscribe({
      next: () => {

        // ✅ Step 2: If new image selected, upload it
        if (this.selectedFile) {
          this.productService.uploadImage(this.id, this.selectedFile).subscribe({
            next: () => {
              this.loading = false;
              this.successMsg = 'Product updated + image updated';
              this.selectedFile = null;
              if (this.previewUrl) URL.revokeObjectURL(this.previewUrl);
              this.previewUrl = null;

              // back to vendor dashboard
              this.router.navigate(['/vendor']);
            },
            error: () => {
              this.loading = false;
              this.errorMsg = 'Product updated, but image upload failed';
            }
          });
        } else {
          this.loading = false;
          this.successMsg = 'Product updated';
          this.router.navigate(['/vendor']);
        }
      },
      error: (err) => {
        this.loading = false;
        this.errorMsg = err?.error?.message || 'Update failed';
      }
    });
  }

  cancel() {
    this.router.navigate(['/vendor']);
  }
  hideBrokenImage(event: Event) {
  const img = event.target as HTMLImageElement;
  img.style.display = 'none';
}
}
