import { HttpInterceptorFn } from '@angular/common/http';

const TOKEN_KEY = 'kuroshio_token';

export const jwtInterceptor: HttpInterceptorFn = (req, next) => {
  const token = localStorage.getItem(TOKEN_KEY);

  // No adjuntar token en la petición de login
  if (token && !req.url.includes('/auth/login')) {
    const clonedReq = req.clone({
      setHeaders: {
        Authorization: `Bearer ${token}`,
      },
    });
    return next(clonedReq);
  }

  return next(req);
};