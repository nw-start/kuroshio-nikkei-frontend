import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter } from '@angular/router';
import { routes } from './app.routes';
import { NIKKEI_API } from './contracts/nikkei-api';
import { jwtInterceptor } from './core/interceptors/jwt.interceptor';
import { NikkeiHttpService } from './core/services/nikkei-http.service';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes),
    provideHttpClient(withInterceptors([jwtInterceptor])),
    { provide: NIKKEI_API, useExisting: NikkeiHttpService },
  ],
};