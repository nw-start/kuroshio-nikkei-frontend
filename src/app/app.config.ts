import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter } from '@angular/router';
import { routes } from './app.routes';
import { NIKKEI_API, VISTA_PREVIA } from './contracts/nikkei-api';
import { crearVistaPrevia } from './preview/preview-api';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes),
    // Cambiar por el servicio HTTP cuando se conecte el backend.
    { provide: NIKKEI_API, useFactory: crearVistaPrevia },
    { provide: VISTA_PREVIA, useValue: true },
  ],
};
