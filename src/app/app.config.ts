import { registerLocaleData } from '@angular/common';
import { HttpInterceptorFn, provideHttpClient, withFetch, withInterceptors } from '@angular/common/http';
import localeFr from '@angular/common/locales/fr';
import { ApplicationConfig, LOCALE_ID, provideBrowserGlobalErrorListeners } from '@angular/core';
import { TitleStrategy, provideRouter } from '@angular/router';

import { BrandTitleStrategy } from './core/edition.service';
import { currentLang } from './core/i18n';

import { routes } from './app.routes';

registerLocaleData(localeFr);

// The player's language on every call to the bot: its answers (errors, texts it builds) come back in it
const langHeader: HttpInterceptorFn = (req, next) =>
  next(req.url.startsWith('/api/') ? req.clone({ setHeaders: { 'x-lang': currentLang() } }) : req);

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes),
    provideHttpClient(withFetch(), withInterceptors([langHeader])),
    { provide: LOCALE_ID, useFactory: currentLang }, // dates and numbers of the Angular pipes (core/i18n.ts)
    { provide: TitleStrategy, useExisting: BrandTitleStrategy }, // « page · Bagarre club » or « · Guild Club »
  ],
};
