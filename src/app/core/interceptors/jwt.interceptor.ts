import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { API_URL, TOKEN_KEY } from '../../api.config';
import { NIKKEI_API } from '../../contracts/nikkei-api';

export const jwtInterceptor: HttpInterceptorFn = (req, next) => {
  if (!req.url.startsWith(`${API_URL}/`) || req.url === `${API_URL}/auth/login`) return next(req);
  const api = inject(NIKKEI_API);
  const token = localStorage.getItem(TOKEN_KEY);
  const request = token ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } }) : req;
  return next(request).pipe(catchError((error: unknown) => {
    if (error instanceof HttpErrorResponse && error.status === 401) api.auth.salir();
    return throwError(() => error);
  }));
};
