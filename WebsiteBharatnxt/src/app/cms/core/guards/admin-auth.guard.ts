import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { CmsAuthService } from '../services/cms-auth.service';

export const adminAuthGuard: CanActivateFn = () => {
  const auth = inject(CmsAuthService);
  const router = inject(Router);
  if (auth.isAuthenticated()) {
    return true;
  }
  return router.createUrlTree(['/admin/login']);
};
