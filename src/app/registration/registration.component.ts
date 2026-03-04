import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-registration',
  standalone: true,
  imports: [FormsModule, CommonModule],
  templateUrl: './registration.component.html'
})
export class RegistrationComponent {

  form: any = {};
  userId!: number;
  role!: string;

  constructor(private router: Router,
              private http: HttpClient) {

    const nav = this.router.getCurrentNavigation();
    if (nav?.extras.state) {
      this.userId = nav.extras.state['userId'];
      this.role = nav.extras.state['role'];
      this.form.role = this.role;
    }
  }

  submit() {

    // ================= CUSTOMER =================
    if (this.role === 'CUSTOMER') {

      const body = {
        userId: this.userId,
        customerName: this.form.customerName,
        mobileNumber: this.form.mobileNumber,
        email: this.form.email,
        address: this.form.address
      };

      // ✅ CALL GATEWAY ROUTE (NO PORT)
      this.http.post('/customers', body).subscribe({
        next: () => {
          alert("Customer registration successful");
          this.router.navigate(['/login']);
        },
        error: err => console.error(err)
      });
    }

    // ================= VENDOR =================
if (this.role === 'VENDOR') {

  const body = {
    vendorName: this.form.vendorName,
    category: this.form.category,
    email: this.form.email,
    address: this.form.address,
    mobileNumber: this.form.mobileNumber
  };

  this.http.post<any>('/vendors', body).subscribe({
    next: (vendor) => {
      // ✅ IMPORTANT for products later
      localStorage.setItem('vendorId', String(vendor.id));
      localStorage.setItem('vendorName', vendor.vendorName);
      localStorage.setItem('vendorCategory', vendor.category);

      alert("Vendor registration successful");
      this.router.navigate(['/login']);
    },
    error: err => console.error(err)
  });
}
  }
}