import { HttpClient } from '@angular/common/http';
import { Injectable, computed, effect, inject, signal } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { RouterStateSnapshot, TitleStrategy } from '@angular/router';
import { t } from './i18n';

export type Edition = 'bagarre' | 'public';
export interface EditionInfo {
  edition: Edition;
  brand: string;
  features: { voice: boolean; secretSanta: boolean }; // Bagarre-only extras
  invite?: string | null; // Guild Club: « Add to Discord » link of the public home page (bot invite)
}

// Guessed from the address until the bot answers (no « Bagarre club » flash on guild-club.tusmo.dev)
const GUESS: EditionInfo = location.hostname.startsWith('guild-club')
  ? { edition: 'public', brand: 'Guild Club', features: { voice: false, secretSanta: false } }
  : { edition: 'bagarre', brand: 'Bagarre club', features: { voice: true, secretSanta: true } };

// Which edition this site talks to (bot: edition.js, GET /api/edition, no login needed): the brand in the
// top bar and the page titles, and the Bagarre-only admin tabs.
@Injectable({ providedIn: 'root' })
export class EditionService {
  private http = inject(HttpClient);
  readonly info = signal<EditionInfo>(GUESS);
  readonly brand = computed(() => this.info().brand);
  readonly bagarre = computed(() => this.info().edition === 'bagarre');
  readonly features = computed(() => this.info().features);
  readonly invite = computed(() => this.info().invite ?? null);

  constructor() {
    this.http.get<EditionInfo>('/api/edition').subscribe({ next: (e) => this.info.set(e), error: () => {} });
  }
}

// « Métiers · <brand> », the brand alone on the home page; set again when the brand arrives
@Injectable({ providedIn: 'root' })
export class BrandTitleStrategy extends TitleStrategy {
  private title = inject(Title);
  private edition = inject(EditionService);
  private page = signal('');

  constructor() {
    super();
    effect(() => {
      const brand = this.edition.brand();
      this.title.setTitle(this.page() ? `${this.page()} · ${brand}` : brand);
    });
  }

  override updateTitle(snapshot: RouterStateSnapshot) {
    const title = this.buildTitle(snapshot);
    this.page.set(title ? t(title) : ''); // route titles are French keys (app.routes.ts)
  }
}
