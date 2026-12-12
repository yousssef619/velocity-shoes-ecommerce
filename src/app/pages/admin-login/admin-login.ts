import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AdminAuthService } from '../../services/admin-auth.service';

@Component({
  selector: 'app-admin-login',
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './admin-login.html',
})
export class AdminLoginComponent {
  private readonly auth = inject(AdminAuthService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  protected username = '';
  protected password = '';
  protected readonly errorMessage = signal('');
  protected readonly submitting = signal(false);

  submit(): void {
    if (this.submitting()) return;
    this.errorMessage.set('');
    this.submitting.set(true);
    this.auth.login(this.username.trim(), this.password).subscribe({
      next: () => {
        const requestedPath = this.route.snapshot.queryParamMap.get('returnUrl') || '/customers';
        const returnPath = requestedPath.startsWith('/') && !requestedPath.startsWith('//')
          ? requestedPath
          : '/customers';
        void this.router.navigateByUrl(returnPath);
      },
      error: (error: { error?: { message?: string } }) => {
        this.errorMessage.set(error.error?.message || 'تعذر تسجيل الدخول. حاول مرة أخرى.');
        this.submitting.set(false);
      },
    });
  }
}
