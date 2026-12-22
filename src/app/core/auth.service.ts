import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, tap, throwError } from 'rxjs';

export interface LoginResponse {
  accessToken: string;
  tokenType: string;
  expiresIn: number;
}

export interface RegistrationRequest {
  name: string;
  email: string;
  password: string;
  jobId: number;
}

export interface EmailAvailabilityResponse {
  available: boolean;
  exists: boolean;
}

interface StoredToken extends LoginResponse {
  expiresAt: number;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly endpoint = '/auth/users';

  login(email: string, password: string, rememberMe: boolean): Observable<LoginResponse> {
    return this.http
      .post<LoginResponse>(`${this.endpoint}/login`, { email, password })
      .pipe(tap((response) => this.storeToken(response, rememberMe)));
  }

  changePassword(oldPassword: string, newPassword: string): Observable<unknown> {
    const token = this.getToken();
    if (!token) {
      return throwError(() => new Error('Sua sessão expirou. Faça login novamente.'));
    }

    return this.http.put<unknown>(`${this.endpoint}/change-password`, {
      oldPassword,
      newPassword
    }, {
      headers: { Authorization: `Bearer ${token}` }
    });
  }

  register(request: RegistrationRequest): Observable<{ response: { status: boolean; id: number } }> {
    return this.http.post<{ response: { status: boolean; id: number } }>(
      `${this.endpoint}/create`,
      request
    );
  }

  checkEmailAvailability(email: string): Observable<EmailAvailabilityResponse> {
    return this.http.post<EmailAvailabilityResponse>(`${this.endpoint}/check-email`, { email });
  }

  getToken(): string | null {
    const stored = this.readStoredToken();
    if (!stored) {
      return null;
    }

    if (stored.expiresAt <= Date.now()) {
      this.logout();
      return null;
    }

    return stored.accessToken;
  }

  logout(): void {
    sessionStorage.removeItem('central-qa-auth');
    localStorage.removeItem('central-qa-auth');
  }

  private storeToken(response: LoginResponse, rememberMe: boolean): void {
    const stored: StoredToken = {
      ...response,
      expiresAt: Date.now() + response.expiresIn * 1000
    };
    this.logout();
    const storage = rememberMe ? localStorage : sessionStorage;
    storage.setItem('central-qa-auth', JSON.stringify(stored));
  }

  private readStoredToken(): StoredToken | null {
    const raw = sessionStorage.getItem('central-qa-auth') ?? localStorage.getItem('central-qa-auth');
    if (!raw) {
      return null;
    }

    try {
      const value: unknown = JSON.parse(raw);
      if (
        typeof value === 'object' &&
        value !== null &&
        'accessToken' in value &&
        typeof value.accessToken === 'string' &&
        'tokenType' in value &&
        typeof value.tokenType === 'string' &&
        'expiresIn' in value &&
        typeof value.expiresIn === 'number' &&
        'expiresAt' in value &&
        typeof value.expiresAt === 'number'
      ) {
        return {
          accessToken: value.accessToken,
          tokenType: value.tokenType,
          expiresIn: value.expiresIn,
          expiresAt: value.expiresAt
        };
      }
    } catch {
      this.logout();
    }

    return null;
  }
}
