import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { environment } from './environments/environment';
// import { environment } from '../environments/environment';

export interface SignupRequest {
  username: string;
  password: string;
  role: 'CUSTOMER' | 'VENDOR' | 'ADMIN';
}

export interface LoginRequest {
  username: string;
  password: string;
}

export interface InternalUserResponse {
  userId: number;
  username: string;
  role: string;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  private api = environment.apiUrl;

  constructor(private http: HttpClient) {}

  // ✅ Register user
  signup(body: SignupRequest): Observable<any> {
    return this.http.post(`${this.api}/auth/register`, body);
  }

  // ✅ Login user
  login(body: LoginRequest): Observable<string> {
    return this.http.post(`${this.api}/auth/login`, body, { responseType: 'text' })
      .pipe(
        tap((token) => {
          localStorage.setItem('token', token);
        })
      );
  }

  // ✅ Get user info (userId + role)
  getInternalUser(username: string): Observable<InternalUserResponse> {
    return this.http.get<InternalUserResponse>(`${this.api}/auth/internal/user`, {
      params: { username }
    });
  }

  // ✅ Logout
  logout(): void {
    localStorage.removeItem('token');
    localStorage.removeItem('role');
  }

  // ✅ Get token
  getToken(): string | null {
    return localStorage.getItem('token');
  }

  // ✅ Check if logged in
  isLoggedIn(): boolean {
    return !!localStorage.getItem('token');
  }

}