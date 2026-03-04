import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';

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

@Injectable({ providedIn: 'root' })
export class AuthService {
  constructor(private http: HttpClient) {}

  signup(body: SignupRequest): Observable<any> {
    return this.http.post(`/auth/register`, body);
  }

  // ✅ backend returns plain string token, not JSON
  login(body: LoginRequest): Observable<string> {
    return this.http.post(`/auth/login`, body, { responseType: 'text' }).pipe(
      tap((token) => localStorage.setItem('token', token))
    );
  }

  // ✅ fetch userId/role from your internal endpoint
  getInternalUser(username: string): Observable<InternalUserResponse> {
    return this.http.get<InternalUserResponse>(`/auth/internal/user`, {
      params: { username }
    });
  }

  logout() {
    localStorage.removeItem('token');
  }

  getToken(): string | null {
    return localStorage.getItem('token');
  }
}