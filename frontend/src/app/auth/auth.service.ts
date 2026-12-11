import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { environment } from '../../environments/environment';

export interface User {
  id: string;
  email: string;
  name?: string;
  firstName?: string;
  lastName?: string;
  role: string;
  organizationId?: string;
}

export interface AuthResponse {
  accessToken: string;
  user: User;
  organization?: { id: string; name: string; email: string };
}

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private readonly API_URL = `${environment.apiUrl}/auth`;
  private currentUserSubject: BehaviorSubject<User | null>;
  public currentUser: Observable<User | null>;

  constructor(private http: HttpClient) {
    const stored = localStorage.getItem('user');
    let parsed: User | null = null;
    if (stored) {
      try {
        parsed = JSON.parse(stored);
      } catch {
        localStorage.removeItem('user');
      }
    }
    if (parsed && !parsed.name) {
      parsed.name =
        [parsed.firstName, parsed.lastName].filter(Boolean).join(' ') || parsed.email;
    }
    this.currentUserSubject = new BehaviorSubject<User | null>(parsed);
    this.currentUser = this.currentUserSubject.asObservable();
  }

  get currentUserValue(): User | null {
    return this.currentUserSubject.value;
  }

  isLoggedIn(): boolean {
    return !!localStorage.getItem('access_token');
  }

  isAdmin(): boolean {
    return this.isLoggedIn() && this.currentUserValue?.role === 'SUPER_ADMIN';
  }

  getToken(): string | null {
    return localStorage.getItem('access_token');
  }

  private persistSession(res: AuthResponse): void {
    const displayName =
      res.user.name ||
      [res.user.firstName, res.user.lastName].filter(Boolean).join(' ') ||
      res.organization?.name ||
      res.user.email;
    const normalizedUser: User = { ...res.user, name: displayName };
    localStorage.setItem('access_token', res.accessToken);
    localStorage.setItem('user', JSON.stringify(normalizedUser));
    this.currentUserSubject.next(normalizedUser);
  }

  clearSession(): void {
    localStorage.removeItem('access_token');
    localStorage.removeItem('user');
    this.currentUserSubject.next(null);
  }

  login(email: string, password: string): Observable<AuthResponse> {
    return this.http
      .post<AuthResponse>(`${this.API_URL}/login`, { email, password })
      .pipe(tap(res => this.persistSession(res)));
  }

  adminLogin(email: string, password: string): Observable<AuthResponse> {
    return this.http
      .post<AuthResponse>(`${environment.apiUrl}/admin/login`, { email, password })
      .pipe(tap(res => this.persistSession(res)));
  }

  signup(payload: {
    name: string;
    email: string;
    password: string;
    phone?: string;
    logo?: string;
    description?: string;
  }): Observable<AuthResponse> {
    return this.http
      .post<AuthResponse>(`${this.API_URL}/signup`, {
        name: payload.name,
        email: payload.email,
        password: payload.password,
        ...(payload.phone ? { phone: payload.phone } : {}),
        ...(payload.logo ? { logo: payload.logo } : {}),
        ...(payload.description ? { description: payload.description } : {}),
      })
      .pipe(tap(res => this.persistSession(res)));
  }

  logout(): void {
    const isAdminUser = this.currentUserValue?.role === 'SUPER_ADMIN';
    const hasToken = this.isLoggedIn();
    this.clearSession();
    if (hasToken && !isAdminUser) {
      this.http.post(`${this.API_URL}/logout`, {}).subscribe({ error: () => {} });
    }
  }
}
