import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { FormsModule, NgForm } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { environment } from '../environments/environment';

@Component({
  selector: 'app-registration',
  standalone: true,
  imports: [FormsModule, CommonModule],
  templateUrl: './registration.component.html',
  styleUrls: ['./registration.component.css']
})
export class RegistrationComponent {
  private api = environment.apiUrl;
  form: any = {};
  userId!: number;
  role!: string;
  errorMsg = '';
  isSubmitting = false;

  constructor(private router: Router, private http: HttpClient) {
    const nav = this.router.getCurrentNavigation();
    if (nav?.extras.state) {
      this.userId = nav.extras.state['userId'];
      this.role = nav.extras.state['role'];
      this.form.role = this.role;
    } else {
      const savedRole = localStorage.getItem('role');
      const savedUserId = localStorage.getItem('userId');
      if (savedRole) this.role = savedRole;
      if (savedUserId) this.userId = Number(savedUserId);
    }
  }

  submit(formRef: NgForm) {
    this.errorMsg = '';

    if (formRef.invalid) {
      formRef.form.markAllAsTouched();
      this.errorMsg = 'Please fix the highlighted fields.';
      return;
    }

    this.isSubmitting = true;

    if (this.role === 'CUSTOMER') {
      if (!this.userId) {
        this.errorMsg = 'Missing user ID. Please sign up again.';
        this.isSubmitting = false;
        return;
      }

      const body = {
        userId: this.userId,
        customerName: this.form.customerName?.trim(),
        mobileNumber: this.form.mobileNumber?.trim(),
        email: this.form.email?.trim(),
        address: this.form.address?.trim()
      };

      this.http.post(`${this.api}/customers`, body).subscribe({
        next: () => {
          this.router.navigate(['/login']);
        },
        error: (err) => {
          this.errorMsg = err?.error?.message || 'Customer registration failed.';
          this.isSubmitting = false;
        }
      });
      return;
    }

    if (this.role === 'VENDOR') {
      const body = {
        vendorName: this.form.vendorName?.trim(),
        category: this.form.category?.trim(),
        email: this.form.email?.trim(),
        address: this.form.address?.trim(),
        mobileNumber: this.form.mobileNumber?.trim()
      };

      this.http.post<any>(`${this.api}/vendors`, body).subscribe({
        next: (vendor) => {
          localStorage.setItem('vendorId', String(vendor.id));
          localStorage.setItem('vendorName', vendor.vendorName);
          localStorage.setItem('vendorCategory', vendor.category);
          this.router.navigate(['/login']);
        },
        error: (err) => {
          this.errorMsg = err?.error?.message || 'Vendor registration failed.';
          this.isSubmitting = false;
        }
      });
      return;
    }

    this.errorMsg = 'Invalid role selected. Please start registration again.';
    this.isSubmitting = false;
  }
}
