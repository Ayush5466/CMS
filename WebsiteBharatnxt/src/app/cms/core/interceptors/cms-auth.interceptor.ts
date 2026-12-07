import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { CmsAuthService } from '../services/cms-auth.service';

export const cmsAuthInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(CmsAuthService);
  const isCmsAdminApi = req.url.includes('/api/cms/') && !req.url.includes('/api/cms/public/') && !req.url.includes('/api/cms/auth/login');
  const token = auth.getToken();

  const authReq =
    isCmsAdminApi && token
      ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } })
      : req;

  return next(authReq).pipe(
    catchError((err) => {
      if (err.status === 401 && isCmsAdminApi) {
        auth.logout(true);
      }
      return throwError(() => err);
    })
  );
};
