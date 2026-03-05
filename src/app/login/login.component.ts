import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule,ActivatedRoute } from '@angular/router';
import { HttpClient } from '@angular/common/http';
// import { ActivatedRoute, Router } from '@angular/router';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [RouterModule, FormsModule],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css']
})
export class LoginComponent {

  form: any = { username: '', password: '' };
  errorMsg = '';

  constructor(private http: HttpClient, private router: Router,private route: ActivatedRoute) {}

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
      return;
    }

    // ✅ Call gateway route (works with Angular proxy)
    this.http.post('/auth/login', { username, password }, { responseType: 'text' })
      .subscribe({
        next: (token: string) => {
          // ✅ store JWT + username (needed for vendor profile fetch)
          localStorage.setItem('token', token);
          localStorage.setItem('username', username);

          const returnUrl =
        this.route.snapshot.queryParamMap.get('returnUrl') || '/customer';

      this.router.navigateByUrl(returnUrl);

          // ✅ decode payload safely
          const payload: any = this.decodeJwtPayload(token);

          const role = payload.role;
          const userId = payload.userId;

          if (role) localStorage.setItem('role', role);
          if (userId != null) localStorage.setItem('userId', String(userId));

          // ✅ Optional: clear vendor cache when not vendor (prevents wrong data)
          if (role !== 'VENDOR') {
            localStorage.removeItem('vendorId');
            localStorage.removeItem('vendorName');
            localStorage.removeItem('vendorCategory');
          }

          // ✅ role-based navigation
          if (role === 'CUSTOMER') this.router.navigate(['/customer']);
          else if (role === 'VENDOR') this.router.navigate(['/vendor']);
          else if (role === 'ADMIN') this.router.navigate(['/admin']);
          else this.router.navigate(['/']);
        },

        error: () => {
          this.errorMsg = 'Invalid username or password';
        }
      });
  }
}