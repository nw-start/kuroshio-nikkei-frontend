import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { catchError, map, of } from 'rxjs';
import { TOKEN_KEY } from '../../api.config';
import { NIKKEI_API } from '../../contracts/nikkei-api';

export const authGuard: CanActivateFn = () => {
  const api = inject(NIKKEI_API);
  const router = inject(Router);
  if (!localStorage.getItem(TOKEN_KEY)) return router.createUrlTree(['/login']);
  return api.auth.perfil().pipe(map(() => true), catchError(() => of(router.createUrlTree(['/login']))));
};

export const adminGuard: CanActivateFn = () => {
  const api = inject(NIKKEI_API);
  const router = inject(Router);
  if (!localStorage.getItem(TOKEN_KEY)) return router.createUrlTree(['/login']);
  return api.auth.perfil().pipe(
    map(user => user.rol === 'ADMIN' ? true : router.createUrlTree(['/reservas'])),
    catchError(() => of(router.createUrlTree(['/login']))),
  );
};
