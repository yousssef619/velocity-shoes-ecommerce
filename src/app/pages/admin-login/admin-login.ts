import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AdminAuthService, DemoAccounts, DemoAccount } from '../../services/admin-auth.service';

@Component({
  selector: 'app-admin-login',
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './admin-login.html',
  styles: [
    ':host { display: block; width: 100%; } .login-card { width: 100%; max-width: 28rem; }',
  ],
})
export class AdminLoginComponent implements OnInit {
  private readonly auth = inject(AdminAuthService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  protected username = '';
  protected password = '';
  protected readonly errorMessage = signal('');
  protected readonly submitting = signal(false);
  protected readonly demoAccounts = signal<DemoAccounts | null>(null);

  ngOnInit(): void {
    this.auth.loadDemoAccounts().subscribe((accounts) => this.demoAccounts.set(accounts));
  }

  useDemo(account: DemoAccount): void {
    this.username = account.username;
    this.password = account.password;
    this.errorMessage.set('');
  }

  submit(): void {
    if (this.submitting()) return;
    this.errorMessage.set('');
    this.submitting.set(true);
    this.auth.login(this.username.trim(), this.password).subscribe({
      next: (session) => {
        const requestedPath = this.route.snapshot.queryParamMap.get('returnUrl') || (session.role === 'admin' ? '/orders' : '/');
        const isAdminPage = ['/customers', '/orders'].some((path) =>
          requestedPath === path || requestedPath.startsWith(`${path}?`) || requestedPath.startsWith(`${path}/`));
        const returnPath = requestedPath.startsWith('/') && !requestedPath.startsWith('//') &&
          (session.role === 'admin' || !isAdminPage)
          ? requestedPath
          : session.role === 'admin' ? '/orders' : '/';
        void this.router.navigateByUrl(returnPath);
      },
      error: (error: { error?: { message?: string } }) => {
        this.errorMessage.set(error.error?.message || 'تعذر تسجيل الدخول. حاول مرة أخرى.');
        this.submitting.set(false);
      },
    });
  }
}
