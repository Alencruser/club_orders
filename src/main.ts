import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app/app.config';
import { App } from './app/app';
import { initI18n } from './app/core/i18n';

// the language first (core/i18n.ts): every text is translated once, at first render
initI18n()
  .then(() => bootstrapApplication(App, appConfig))
  .catch((err) => console.error(err));
