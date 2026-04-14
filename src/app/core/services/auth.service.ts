import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { Observable, catchError } from 'rxjs';

interface LoginDto {
  usuario: string;
  password: string;
}

interface RegisterDto {
  email: string;
  password: string;
  role?: string;
}

interface AuthResponse {
  access_token?: string;
  data?: {
    access_token?: string;
    token_type?: string;
    expires_in?: number;
  };
  user?: {
    id?: string;
    email?: string;
    role?: string;
  };
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);
  private baseUrl = environment.apiUrl;

  login(data: LoginDto): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(this.baseUrl + '/auth', data).pipe(
      catchError(() => this.http.post<AuthResponse>(this.baseUrl + '/auth/login', data))
    );
  }

  register(data: RegisterDto): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(this.baseUrl + '/auth/register', data);
  }

  saveToken(token: string): void {
    localStorage.setItem('access_token', token);
  }

  getToken(): string | null {
    return localStorage.getItem('access_token');
  }

  logout(): void {
    localStorage.removeItem('access_token');
  }

  isLoggedIn(): boolean {
    return !!this.getToken();
  }
}
