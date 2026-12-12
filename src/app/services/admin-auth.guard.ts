import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { map } from 'rxjs';
import { AdminAuthService } from './admin-auth.service';

export const adminGuard: CanActivateFn = (_route, state) => {
  const auth = inject(AdminAuthService);
  const router = inject(Router);
  return auth.refreshSession().pipe(
    map((session) => session.role === 'admin'
      ? true
      : session.role === 'user'
        ? router.createUrlTree(['/'])
        : router.createUrlTree(['/login'], { queryParams: { returnUrl: state.url } })),
  );
};
