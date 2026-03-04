import { Component } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-signup',
  standalone: true,
  imports: [FormsModule, CommonModule, RouterModule],
  templateUrl: './signup.component.html'
})
export class SignupComponent {

  form: any = {
    username: '',
    password: '',
    role: ''
  };

  errorMsg = '';

  constructor(private http: HttpClient,
              private router: Router) {}

  register() {

    this.errorMsg = '';

    const body = {
      username: this.form.username?.trim(),
      password: this.form.password,
      role: this.form.role
    };

    // ✅ CALL GATEWAY ROUTE (NO PORT)
    this.http.post<any>('/auth/register', body)
      .subscribe({
        next: (user) => {

          // Redirect to next registration page
          this.router.navigate(['/registration'], {
            state: {
              userId: user.userId,
              role: user.role
            }
          });
        },

        error: () => {
          this.errorMsg = 'Registration failed';
        }
      });
  }
}