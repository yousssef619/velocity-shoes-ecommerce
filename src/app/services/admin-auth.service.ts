import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { catchError, Observable, of, tap } from 'rxjs';

export type UserRole = 'admin' | 'user';

export interface AuthSession {
  authenticated: boolean;
  username: string | null;
  role: UserRole | null;
}

export interface DemoAccount {
  username: string;
  password: string;
}

export interface DemoAccounts {
  admin: DemoAccount;
  user: DemoAccount;
}

@Injectable({ providedIn: 'root' })
export class AdminAuthService {
  private readonly http = inject(HttpClient);
  readonly session = signal<AuthSession>({ authenticated: false, username: null, role: null });

  refreshSession(): Observable<AuthSession> {
    return this.http.get<AuthSession>('/api/auth/session').pipe(
      tap((session) => this.session.set(session)),
      catchError(() => {
        const anonymous: AuthSession = { authenticated: false, username: null, role: null };
        this.session.set(anonymous);
        return of(anonymous);
      }),
    );
  }

  login(username: string, password: string): Observable<AuthSession> {
    return this.http.post<AuthSession>('/api/auth/login', { username, password }).pipe(
      tap((session) => this.session.set(session)),
    );
  }

  logout(): Observable<void> {
    return this.http.post<void>('/api/auth/logout', {}).pipe(
      tap(() => this.session.set({ authenticated: false, username: null, role: null })),
    );
  }

  loadDemoAccounts(): Observable<DemoAccounts | null> {
    return this.http.get<DemoAccounts>('/api/auth/demo-accounts').pipe(catchError(() => of(null)));
  }
}
