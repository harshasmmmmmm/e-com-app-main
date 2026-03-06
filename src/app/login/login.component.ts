import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule, ActivatedRoute } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { environment } from '../environments/environment';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [RouterModule, FormsModule,CommonModule],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css']
})
export class LoginComponent {
  private api = environment.apiUrl;
  form: any = { username: '', password: '' };
  errorMsg = '';
  loading = false;

  constructor(
    private http: HttpClient,
    private router: Router,
    private route: ActivatedRoute
  ) {}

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
      this.errorMsg = 'Username or password is missing.';
      return;
    }

    this.loading = true;

    this.http.post(`${this.api}/auth/login`, { username, password }, { responseType: 'text' })
      .subscribe({
        next: (token: string) => {
          this.loading = false;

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

          const returnUrl =
            this.route.snapshot.queryParamMap.get('returnUrl') ||
            (role === 'CUSTOMER' ? '/customer' : role === 'VENDOR' ? '/vendor' : role === 'ADMIN' ? '/admin' : '/');

          this.router.navigateByUrl(returnUrl);
        },
        error: (err) => {
          this.loading = false;

          const raw = String(err?.error?.message || err?.error || err?.message || '').toLowerCase();
          const status = Number(err?.status || 0);

          const looksUnregistered =
            raw.includes('user not found') ||
            raw.includes('username not found') ||
            raw.includes('not registered') ||
            raw.includes('does not exist') ||
            raw.includes('no such user');

          if (looksUnregistered) {
            this.errorMsg = 'User is not registered. Please sign up first.';
            return;
          }

          const looksCredentialMismatch =
            raw.includes('bad credentials') ||
            raw.includes('invalid password') ||
            raw.includes('wrong password') ||
            raw.includes('password') ||
            raw.includes('invalid username') ||
            raw.includes('wrong username') ||
            raw.includes('invalid user') ||
            raw.includes('unauthorized') ||
            raw.includes('credentials');

          if (looksCredentialMismatch) {
            this.errorMsg = 'Username or password is wrong or mismatched.';
            return;
          }

          if (status === 404) {
            this.errorMsg = 'User is not registered. Please sign up first.';
            return;
          }

          if (status === 400 || status === 401 || status === 403) {
            this.errorMsg = 'Username or password is wrong or mismatched.';
            return;
          }

          this.errorMsg = 'Login failed. Please try again.';
        }
      });
  }
}
