import { Component } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-signup',
  standalone: true,
  imports: [FormsModule, CommonModule, RouterModule],
  templateUrl: './signup.component.html',
  styleUrls: ['./signup.component.css']
})
export class SignupComponent {
  form: any = {
    username: '',
    password: '',
    role: ''
  };

  errorMsg = '';
  loading = false;

  constructor(private http: HttpClient, private router: Router) {}

  register() {
    this.errorMsg = '';

    const body = {
      username: this.form.username?.trim(),
      password: this.form.password,
      role: this.form.role
    };

    if (!body.username || !body.password || !body.role) {
      this.errorMsg = 'Please fill all required fields.';
      alert(this.errorMsg);
      return;
    }

    if (body.password.length < 6) {
      this.errorMsg = 'Password must be at least 6 characters.';
      alert(this.errorMsg);
      return;
    }

    this.loading = true;
    this.http.post<any>('/auth/register', body).subscribe({
      next: (user) => {
        const role = user?.role || body.role;
        const userId = user?.userId;

        sessionStorage.setItem('pendingRegistration', JSON.stringify({ userId, role }));

        this.router.navigate(['/registration'], {
          state: {
            userId,
            role
          }
        });

        this.loading = false;
      },
      error: () => {
        this.errorMsg = 'Registration failed. Try a different username.';
        this.loading = false;
        alert(this.errorMsg);
      }
    });
  }
}
