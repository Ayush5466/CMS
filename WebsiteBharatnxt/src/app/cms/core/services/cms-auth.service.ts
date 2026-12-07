import { Injectable, computed, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, tap } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { ApiResponse, AuthUser, LoginResponse } from '../models/cms.models';

const TOKEN_KEY = 'bharatnxt_cms_token';
const USER_KEY = 'bharatnxt_cms_user';

@Injectable({ providedIn: 'root' })
export class CmsAuthService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);
  private readonly baseUrl = `${environment.apiBaseUrl}/auth`;

  private readonly _user = signal<AuthUser | null>(this.loadStoredUser());
  private readonly _token = signal<string | null>(this.loadStoredToken());

  readonly currentUser = this._user.asReadonly();
  readonly token = this._token.asReadonly();
  readonly isAuthenticated = computed(() => !!this._token());

  login(usernameOrEmail: string, password: string): Observable<ApiResponse<LoginResponse>> {
    return this.http
      .post<ApiResponse<LoginResponse>>(`${this.baseUrl}/login`, { usernameOrEmail, password })
      .pipe(
        tap((res) => {
          if (res.success && res.data) {
            this.setSession(res.data.accessToken, res.data.user);
          }
        })
      );
  }

  refreshProfile(): Observable<ApiResponse<AuthUser>> {
    return this.http.get<ApiResponse<AuthUser>>(`${this.baseUrl}/me`).pipe(
      tap((res) => {
        if (res.success && res.data) {
          this._user.set(res.data);
          this.saveToStorage(USER_KEY, JSON.stringify(res.data));
        }
      })
    );
  }

  logout(redirect = true): void {
    this._token.set(null);
    this._user.set(null);
    if (typeof localStorage !== 'undefined') {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(USER_KEY);
    }
    if (redirect) {
      this.router.navigate(['/admin/login']);
    }
  }

  getToken(): string | null {
    return this._token();
  }

  private setSession(token: string, user: AuthUser): void {
    this._token.set(token);
    this._user.set(user);
    this.saveToStorage(TOKEN_KEY, token);
    this.saveToStorage(USER_KEY, JSON.stringify(user));
  }

  private loadStoredToken(): string | null {
    if (typeof localStorage === 'undefined') return null;
    return localStorage.getItem(TOKEN_KEY);
  }

  private loadStoredUser(): AuthUser | null {
    if (typeof localStorage === 'undefined') return null;
    const raw = localStorage.getItem(USER_KEY);
    if (!raw) return null;
    try {
      return JSON.parse(raw) as AuthUser;
    } catch {
      return null;
    }
  }

  private saveToStorage(key: string, value: string): void {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(key, value);
    }
  }
}
