import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css']
})
export class LoginComponent {
  form: any = { username: '', password: '' };
  errorMsg = '';
  loading = false;

  constructor(private http: HttpClient, private router: Router) {}

  private decodeJwtPayload(token: string): any {
    const base64Url = token.split('.')[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split('')
        .map(c => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    );
    return JSON.parse(jsonPayload);
  }

  login() {
    this.errorMsg = '';

    const username = (this.form.username || '').trim();
    const password = this.form.password || '';

    if (!username || !password) {
      this.errorMsg = 'Username and password are required';
      alert(this.errorMsg);
      return;
    }

    this.loading = true;
    this.http.post('/auth/login', { username, password }, { responseType: 'text' })
      .subscribe({
        next: (token: string) => {
          localStorage.setItem('token', token);
          localStorage.setItem('username', username);

          const payload: any = this.decodeJwtPayload(token);
          const role = payload.role;
          const userId = payload.userId;

          if (role) localStorage.setItem('role', role);
          if (userId != null) localStorage.setItem('userId', String(userId));

          if (role !== 'VENDOR') {
            localStorage.removeItem('vendorId');
            localStorage.removeItem('vendorName');
            localStorage.removeItem('vendorCategory');
          }

          this.loading = false;
          if (role === 'CUSTOMER') this.router.navigate(['/customer']);
          else if (role === 'VENDOR') this.router.navigate(['/vendor']);
          else if (role === 'ADMIN') this.router.navigate(['/admin']);
          else this.router.navigate(['/']);
        },
        error: () => {
          this.errorMsg = 'Invalid username or password';
          this.loading = false;
          alert(this.errorMsg);
        }
      });
  }
}
