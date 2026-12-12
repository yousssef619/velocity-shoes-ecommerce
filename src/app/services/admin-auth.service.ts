import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { catchError, map, Observable, of } from 'rxjs';

interface AdminSessionResponse {
  authenticated: boolean;
}

@Injectable({ providedIn: 'root' })
export class AdminAuthService {
  private readonly http = inject(HttpClient);

  isAuthenticated(): Observable<boolean> {
    return this.http.get<AdminSessionResponse>('/api/admin/session').pipe(
      map((response) => response.authenticated),
      catchError(() => of(false)),
    );
  }

  login(username: string, password: string): Observable<AdminSessionResponse> {
    return this.http.post<AdminSessionResponse>('/api/admin/login', { username, password });
  }
}
