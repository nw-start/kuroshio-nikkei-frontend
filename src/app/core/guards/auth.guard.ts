import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { NIKKEI_API } from '../../contracts/nikkei-api';

export const authGuard: CanActivateFn = () => {
  const api = inject(NIKKEI_API);
  const router = inject(Router);

  if (api.auth.usuario() || localStorage.getItem('kuroshio_token')) {
    return true;
  }

  return router.createUrlTree(['/login']);
};