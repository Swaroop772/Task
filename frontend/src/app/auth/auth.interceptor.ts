import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError, timeout } from 'rxjs';
import { AuthService } from './auth.service';
import { environment } from '../../environments/environment';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthService);
  const router = inject(Router);
  const isApiRequest = req.url.startsWith(environment.apiUrl);
  const token = auth.getToken();

  const authReq = isApiRequest
    ? req.clone({
        withCredentials: true,
        ...(token ? { setHeaders: { Authorization: `Bearer ${token}` } } : {}),
      })
    : req;

  return next(authReq).pipe(
    timeout(10000),
    catchError((err: unknown) => {
      if (err instanceof HttpErrorResponse && err.status === 401 && !req.url.includes('/auth/') && !req.url.includes('/admin/login')) {
        const isAdminRoute = req.url.includes('/admin') || auth.isAdmin();
        auth.clearSession();
        router.navigate([isAdminRoute ? '/admin/login' : '/auth/login']);
      }
      return throwError(() => err);
    })
  );
};
