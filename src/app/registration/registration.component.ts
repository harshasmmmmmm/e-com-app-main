import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-registration',
  standalone: true,
  imports: [FormsModule, CommonModule],
  templateUrl: './registration.component.html',
  styleUrls: ['./registration.component.css']
})
export class RegistrationComponent implements OnInit {
  form: any = {};
  userId?: number;
  role = '';
  errorMsg = '';
  loading = false;

  constructor(private router: Router, private http: HttpClient) {}

  ngOnInit(): void {
    const nav = this.router.getCurrentNavigation();
    const state = nav?.extras.state || history.state;

    if (state?.userId) {
      this.userId = Number(state.userId);
    }
    if (state?.role) {
      this.role = state.role;
    }

    if (!this.role) {
      const cached = sessionStorage.getItem('pendingRegistration');
      if (cached) {
        try {
          const data = JSON.parse(cached);
          if (data?.userId) {
            this.userId = Number(data.userId);
          }
          if (data?.role) {
            this.role = data.role;
          }
        } catch {
          sessionStorage.removeItem('pendingRegistration');
        }
      }
    }

    if (!this.role) {
      this.errorMsg = 'Registration session not found. Please sign up again.';
    }
  }

  submit() {
    this.errorMsg = '';

    if (!this.role) {
      this.errorMsg = 'Role is missing. Please sign up again.';
      alert(this.errorMsg);
      return;
    }

    if (this.role === 'CUSTOMER') {
      if (!this.userId) {
        this.errorMsg = 'User id is missing. Please sign up again.';
        alert(this.errorMsg);
        return;
      }

      const body = {
        userId: this.userId,
        customerName: (this.form.customerName || '').trim(),
        mobileNumber: (this.form.mobileNumber || '').trim(),
        email: (this.form.email || '').trim(),
        address: (this.form.address || '').trim()
      };

      if (!body.customerName || !body.mobileNumber || !body.email || !body.address) {
        this.errorMsg = 'Please fill all customer details.';
        alert(this.errorMsg);
        return;
      }

      this.loading = true;
      this.http.post('/customers', body).subscribe({
        next: () => {
          sessionStorage.removeItem('pendingRegistration');
          alert('Customer registration successful');
          this.router.navigate(['/login']);
          this.loading = false;
        },
        error: () => {
          this.errorMsg = 'Customer profile creation failed. Please try again.';
          this.loading = false;
          alert(this.errorMsg);
        }
      });
      return;
    }

    if (this.role === 'VENDOR') {
      const body = {
        vendorName: (this.form.vendorName || '').trim(),
        category: (this.form.category || '').trim(),
        email: (this.form.email || '').trim(),
        address: (this.form.address || '').trim(),
        mobileNumber: (this.form.mobileNumber || '').trim()
      };

      if (!body.vendorName || !body.category || !body.email || !body.address || !body.mobileNumber) {
        this.errorMsg = 'Please fill all vendor details.';
        alert(this.errorMsg);
        return;
      }

      this.loading = true;
      this.http.post<any>('/vendors', body).subscribe({
        next: (vendor) => {
          const resolvedVendorId = Number(vendor?.vendorId ?? vendor?.id);
          const resolvedVendorName = String(vendor?.vendorName ?? '').trim();
          const resolvedCategory = String(vendor?.category ?? '').trim();

          if (resolvedVendorId > 0 && resolvedVendorName) {
            localStorage.setItem('vendorId', String(resolvedVendorId));
            localStorage.setItem('vendorName', resolvedVendorName);
            localStorage.setItem('vendorCategory', resolvedCategory);
          }
          sessionStorage.removeItem('pendingRegistration');

          alert('Vendor registration successful');
          this.router.navigate(['/login']);
          this.loading = false;
        },
        error: () => {
          this.errorMsg = 'Vendor profile creation failed. Please try again.';
          this.loading = false;
          alert(this.errorMsg);
        }
      });
    }
  }
}
