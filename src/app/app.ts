import { Component, computed, effect, inject, signal, untracked } from '@angular/core';
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { FeedbackDialogComponent } from './shared/feedback-dialog';
import { ApiService } from './core/api.service';
import { MyVersions } from './core/models';
import { CartService } from './core/cart.service';
import { DataService } from './core/data.service';
import { OrdersService, refreshOrders } from './core/orders.service';
import { EditionService } from './core/edition.service';
import { GuildPickerComponent } from './shared/guild-picker';
import { PlatformPage } from './pages/platform';
import { LandingPage } from './pages/landing';
import { SessionService } from './core/session.service';
import { applyTheme, savedTheme } from './core/themes';
import { ToastService } from './core/toast.service';
import { LocalImgPipe, TPipe, canChooseLang, currentLang, setLang, t, tk } from './core/i18n';

// French keys (core/i18n.ts), translated when shown
const LOGIN_ERRORS: Record<string, string> = {
  'not-member': tk('Ce compte Discord n’est pas membre du serveur du club.'),
  cancelled: tk('Connexion annulée.'),
  expired: tk('La connexion a expiré, recommence.'),
  discord: tk('Discord n’a pas répondu, réessaie.'),
  'no-guild': tk('Aucun de tes serveurs Discord n’utilise encore Guild Club (ou il n’est pas encore activé).'),
};

@Component({
  selector: 'app-root',
  // Échap ferme le menu ☰, où que soit le focus
  host: { '(document:keydown.escape)': 'menuOpen.set(false)' },
  imports: [RouterOutlet, RouterLink, RouterLinkActive, FeedbackDialogComponent, GuildPickerComponent, PlatformPage, LandingPage, TPipe, LocalImgPipe],
  template: `
    <header class="topbar">
      <a routerLink="/" class="brand" [title]="edition.brand()">
        @if (edition.bagarre()) {
          <img src="/bagarre-club.webp" alt="Bagarre club" />
        } @else {
          <img src="/guild-club/logo.webp" alt="Guild Club" />
          <span class="brand-name">{{ edition.brand() }}</span>
        }
      </a>
      @if (canChooseLang) {
        <button
          type="button"
          class="icon-btn lang-btn"
          [title]="otherLang === 'en' ? 'Show the site in English' : 'Afficher le site en français'"
          [attr.aria-label]="otherLang === 'en' ? 'English' : 'Français'"
          (click)="switchLang()"
        >
          {{ otherLang === 'en' ? 'EN' : 'FR' }}
        </button>
      }
      @if (session.status() === 'in') {
        <button
          type="button"
          class="burger"
          [attr.aria-expanded]="menuOpen()"
          aria-controls="site-menu"
          [title]="'Menu : artisanat, guilde, perso & fun' | t"
          [attr.aria-label]="'Menu' | t"
          (click)="menuOpen.set(!menuOpen())"
        >
          <span></span><span></span><span></span>
          @if (orders.receivedPending().length) {
            <span class="badge">{{ orders.receivedPending().length }}</span>
          }
        </button>
        <nav class="nav nav-images">
          <a routerLink="/panier" routerLinkActive="active" [title]="'Panier' | t">
            <img [src]="'/nav/panier.webp' | localImg" [alt]="'Panier' | t" />
            @if (cart.count()) {
              <span class="badge">{{ cart.count() }}</span>
            }
          </a>
        </nav>
        <div class="user">
          <button
            type="button"
            class="icon-btn"
            [title]="'Une idée ou un problème ? Envoie une suggestion ou signale un bug à l’équipe du site' | t"
            [attr.aria-label]="'Suggestion ou bug' | t"
            (click)="feedbackOpen.set(true)"
          >
            💡
          </button>
          @if (session.me()?.platform) {
            <a
              routerLink="/plateforme"
              routerLinkActive="active"
              class="icon-btn feedback-link"
              [title]="'Plateforme Guild Club : les serveurs qui ont ajouté le bot, leur activation' | t"
              [attr.aria-label]="'Plateforme Guild Club' | t"
            >
              🛰️
            </a>
          }
          @if (session.me()?.siteAdmin) {
            <a
              routerLink="/admin"
              routerLinkActive="active"
              class="icon-btn feedback-link"
              [title]="(edition.bagarre() ? 'Tableau de bord du bot (visible seulement par vous deux)' : 'Tableau de bord du bot (visible seulement par les admins du serveur)') | t"
              [attr.aria-label]="'Tableau de bord du bot' | t"
            >
              ⚙️
            </a>
          }
          @if (session.me()?.feedbackAdmin) {
            <a
              routerLink="/feedback"
              routerLinkActive="active"
              class="icon-btn feedback-link"
              [title]="'Suggestions et bugs reçus (visible seulement par vous deux)' | t"
              [attr.aria-label]="'Suggestions et bugs reçus' | t"
            >
              📋
              @if (feedbackNew()) {
                <span class="badge">{{ feedbackNew() }}</span>
              }
            </a>
          }
          @if (session.me()?.user?.avatar; as avatar) {
            <img [src]="avatar" alt="" [title]="session.me()?.user?.name ?? ''" />
          }
          <button
            type="button"
            class="icon-btn logout"
            [title]="'Se déconnecter du site' | t"
            [attr.aria-label]="'Déconnexion' | t"
            (click)="session.logout()"
          >
            <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
              <path
                d="M10 4H5a1 1 0 0 0-1 1v14a1 1 0 0 0 1 1h5M15 16l4-4-4-4M19 12H9"
                fill="none"
                stroke="currentColor"
                stroke-width="2.2"
                stroke-linecap="round"
                stroke-linejoin="round"
              />
            </svg>
          </button>
        </div>
      }
    </header>

    @if (session.status() === 'in') {
      <div class="drawer-backdrop" [class.open]="menuOpen()" (click)="menuOpen.set(false)"></div>
      <aside id="site-menu" class="drawer" [class.open]="menuOpen()" [attr.aria-hidden]="!menuOpen()" (keydown.escape)="menuOpen.set(false)">
        <div class="drawer-head">
          <strong>{{ 'Menu' | t }}</strong>
          <button type="button" class="icon-btn" [attr.aria-label]="'Fermer le menu' | t" (click)="menuOpen.set(false)">✕</button>
        </div>
        <section class="nav-section">
          <h3>⚒️ {{ 'Artisanat' | t }}</h3>
          <nav class="nav-drawer">
            <a routerLink="/metiers" routerLinkActive="active" [title]="'Métiers : les recettes et les artisans de la guilde' | t"><img [src]="'/nav/metiers.webp' | localImg" [alt]="'Mes métiers' | t" /></a>
            <a routerLink="/atelier" routerLinkActive="active" [title]="'Mon atelier' | t">
              <img [src]="'/nav/atelier.webp' | localImg" [alt]="'Mon atelier' | t" />
              @if (orders.receivedPending().length) {
                <span class="badge">{{ orders.receivedPending().length }}</span>
              }
            </a>
            <a routerLink="/panier" routerLinkActive="active" [title]="'Panier' | t">
              <img [src]="'/nav/panier.webp' | localImg" [alt]="'Panier' | t" />
              @if (cart.count()) {
                <span class="badge">{{ cart.count() }}</span>
              }
            </a>
            <a routerLink="/commandes" routerLinkActive="active" [title]="'Mes commandes' | t">
              <img [src]="'/nav/commandes.webp' | localImg" [alt]="'Mes commandes' | t" />
              @if (orders.placedPending().length) {
                <span class="badge dim">{{ orders.placedPending().length }}</span>
              }
            </a>
          </nav>
        </section>
        <section class="nav-section">
          <h3>🏰 {{ 'Guilde' | t }}</h3>
          <nav class="nav-drawer">
            <a routerLink="/banque" routerLinkActive="active" [title]="'Banque de guilde' | t"><img [src]="'/nav/banque.webp' | localImg" [alt]="'Banque' | t" /></a>
            <a routerLink="/suivi" routerLinkActive="active" [title]="'Suivi' | t"><img [src]="'/nav/suivi.webp' | localImg" [alt]="'Suivi' | t" /></a>
            <a routerLink="/armurerie" routerLinkActive="active" [title]="'Armurerie' | t"><img [src]="'/nav/armurerie.webp' | localImg" [alt]="'Armurerie' | t" /></a>
            <a routerLink="/tableau-d-honneur" routerLinkActive="active" [title]="'Tableau d’honneur : le score d’entraide de la guilde' | t"><img [src]="'/nav/tableau-d-honneur.webp' | localImg" [alt]="'Tableau d’honneur' | t" /></a>
            <a routerLink="/defis" routerLinkActive="active" [title]="'Défis de guilde' | t"><img [src]="'/nav/defis.webp' | localImg" [alt]="'Défis' | t" /></a>
          </nav>
        </section>
        <section class="nav-section">
          <h3>🎉 {{ 'Perso & fun' | t }}</h3>
          <nav class="nav-drawer">
            <a routerLink="/hauts-faits" routerLinkActive="active" [title]="'Hauts faits' | t"><img [src]="'/nav/hauts-faits.webp' | localImg" [alt]="'Hauts faits' | t" /></a>
            <a routerLink="/importer" routerLinkActive="active" [title]="'Importer mon addon, sans compagnon' | t"><img [src]="'/nav/importer.webp' | localImg" [alt]="'Importer mon addon' | t" /></a>
            @if (session.me()?.pairing) {
              <a routerLink="/appareils" routerLinkActive="active" [title]="'Mon compagnon : jumeler un PC, voir et couper mes appareils' | t"><img [src]="'/nav/compagnon.webp' | localImg" [alt]="'Mon compagnon' | t" /></a>
            }
          </nav>
        </section>
        @if (session.me()?.platform) {
          <section class="nav-section">
            <h3>🛰️ {{ 'Plateforme' | t }}</h3>
            <a routerLink="/plateforme" class="btn ghost" (click)="menuOpen.set(false)">{{ 'Serveurs Guild Club' | t }}</a>
          </section>
        }
        @if ((session.me()?.guilds?.length ?? 0) > 1) {
          <section class="nav-section">
            <h3>🔀 {{ 'Serveur' | t }}</h3>
            <p class="muted small">{{ 'Ouvert : {name}' | t: { name: session.me()?.guild?.name } }}</p>
            <button type="button" class="btn ghost" (click)="menuOpen.set(false); session.status.set('choose')">{{ 'Changer de serveur' | t }}</button>
          </section>
        }
      </aside>
    }

    <main [class]="'theme-' + theme()">
      @switch (session.status()) {
        @case ('loading') {
          <p class="center muted">{{ 'Chargement…' | t }}</p>
        }
        @case ('out') {
          @if (!edition.bagarre()) {
            @defer {
              <app-landing [error]="loginError()" />
            }
          } @else {
            <div class="login tooltip">
              <img src="https://wow.zamimg.com/images/wow/icons/large/inv_misc_book_09.jpg" alt="" />
              <h1>{{ 'Le comptoir des artisans' | t }}</h1>
              <p>
                {{ (edition.bagarre() ? 'Commande tes objets aux artisans du club, suis tes commandes et prépare tes composants.' : 'Commande tes objets aux artisans de ta guilde, suis tes commandes et prépare tes composants.') | t }}
              </p>
              @if (loginError(); as error) {
                <p class="refused">{{ error | t }}</p>
              }
              <a class="btn discord" [href]="api.loginUrl()">{{ 'Se connecter avec Discord' | t }}</a>
              @if (edition.bagarre()) {
                <p class="muted small">
                  Réservé aux membres du serveur Discord du club. Le site ne lit que ton pseudo et ton
                  avatar.
                </p>
              } @else {
                <p class="muted small">
                  {{ 'Réservé aux membres d’un serveur Discord qui utilise Guild Club. Le site lit ton pseudo, ton avatar et la liste de tes serveurs, seulement pour te proposer ceux qui l’utilisent.' | t }}
                </p>
              }
            </div>
          }
        }
        @case ('choose') {
          @if (session.platformView()) {
            @defer {
              <app-platform-page />
            } @placeholder {
              <p class="center muted">{{ 'Chargement…' | t }}</p>
            }
          } @else {
            <app-guild-picker />
          }
        }
        @case ('error') {
          <div class="login tooltip">
            <h1>{{ 'Le bot ne répond pas' | t }}</h1>
            <p>{{ 'Réessaie dans un moment.' | t }}</p>
            <button type="button" class="btn gold" (click)="session.load()">{{ 'Réessayer' | t }}</button>
          </div>
        }
        @default {
          @if (data.error(); as error) {
            <p class="refused center">
              {{ error }}
              <button type="button" class="btn ghost" (click)="data.load()">{{ 'Réessayer' | t }}</button>
            </p>
          } @else if (!data.catalog()) {
            <p class="center muted">{{ 'Ouverture des métiers…' | t }}</p>
          } @else {
            <router-outlet />
          }
        }
      }
    </main>

    @if (feedbackOpen()) {
      <app-feedback-dialog (closed)="feedbackOpen.set(false)" />
    }

    <div class="toasts" aria-live="polite">
      @for (t of toast.toasts(); track t.id) {
        @if (t.undo) {
          <div class="toast {{ t.kind }} toast-undoable">
            <span>{{ t.text }}</span>
            <button type="button" class="btn ghost" (click)="toast.dismiss(t.id); t.undo()">{{ '↩ Annuler' | t }}</button>
          </div>
        } @else if (t.kind !== 'warn') {
          <button type="button" class="toast {{ t.kind }}" (click)="toast.dismiss(t.id)">
            {{ t.text }}
          </button>
        }
      }
    </div>
    <!-- Nono, the angry mascot, in the middle of the screen on a comic burst: hard to miss -->
    @for (t of toast.toasts(); track t.id) {
      @if (t.kind === 'warn') {
        <div class="nono-stage" aria-live="assertive">
          <button type="button" class="toast-nono" (click)="toast.dismiss(t.id)" [title]="'Fermer' | t">
            <img src="/nono-colere.webp" [alt]="'Nono en colère' | t" width="190" height="182" />
            <span class="bubble">{{ t.text }}</span>
          </button>
        </div>
      }
    }
  `,
})
export class App {
  protected session = inject(SessionService);
  protected cart = inject(CartService);
  protected orders = inject(OrdersService);
  protected data = inject(DataService);
  protected toast = inject(ToastService);
  protected api = inject(ApiService);
  protected edition = inject(EditionService); // brand in the top bar (Bagarre logo or Guild Club name)
  readonly feedbackOpen = signal(false);
  // FR / EN button (Guild Club only; Bagarre club stays in French): saves the choice and reloads
  protected readonly canChooseLang = canChooseLang();
  protected readonly otherLang = currentLang() === 'fr' ? 'en' : 'fr';
  protected switchLang() {
    setLang(this.otherLang);
  }
  // ☰ menu (drawer on the left), closed on every page change
  readonly menuOpen = signal(false);
  // FEEDBACK_ADMINS only: count of the suggestions and bugs still « À voir »
  readonly feedbackNew = signal(0);

  // ?login=… after a refused Discord login (set by the bot)
  readonly loginError = computed(
    () => LOGIN_ERRORS[new URLSearchParams(location.search).get('login') ?? ''] ?? null,
  );

  // Look of the page
  private router = inject(Router);
  readonly theme = signal<'forge' | 'museum'>('forge');
  // the forge everywhere (the museum frames are kept in styles.scss, unused)
  private themeOf = (_url: string): 'forge' | 'museum' => 'forge';

  constructor() {
    this.theme.set(this.themeOf(location.pathname));
    // colour theme chosen in /admin: the last one seen right away, then the server's one
    applyTheme(savedTheme());
    effect(() => {
      const me = this.session.me();
      if (me) applyTheme(me.theme);
    });
    this.router.events.subscribe((e) => {
      if (e instanceof NavigationEnd) {
        this.theme.set(this.themeOf(e.urlAfterRedirects));
        this.menuOpen.set(false);
        this.countFeedback();
        this.refreshVersions();
      }
    });
    // first page: the reminder waits for /api/me
    effect(() => {
      if (this.session.me()?.versions) untracked(() => this.versionReminder());
    });
    effect(() => {
      if (this.session.me()?.feedbackAdmin) this.countFeedback();
    });
    this.session.load();
    refreshOrders(this.session, this.orders, this.data);
  }

  // The player's versions, re-read on every page change (at most every 10 s): Nono calms down as soon as
  // the companion has sent its new version, without a reload
  private versionsAt = 0;
  private readonly versions = signal<MyVersions | null | undefined>(undefined);
  private async refreshVersions() {
    if (this.session.me() && Date.now() - this.versionsAt > 10_000) {
      this.versionsAt = Date.now();
      try {
        this.versions.set(await this.api.myVersions());
      } catch {
        // keep what we had
      }
    }
    this.versionReminder();
  }

  // Out-of-date addon or companion: a reminder on every page until the player updates (the bot sees
  // their versions through the companion 0.7.5+; unknown usually means an older companion)
  private versionReminder() {
    const fresh = this.versions();
    const v = fresh === undefined ? this.session.me()?.versions : fresh;
    if (!v || v.status === 'ok') return;
    if (v.status === 'unknown') {
      this.toast.warn(
        t('Grrr ! Je ne vois pas tes versions : ton compagnon est trop vieux (ou éteint). Mets-le à jour : menu du compagnon (icône près de l’horloge) > Check for updates !'),
      );
      return;
    }
    const parts = [
      v.addonBehind
        ? t('l’addon (v{have} → v{latest}) : mets-le à jour dans l’app CurseForge', { have: v.addon ?? '?', latest: v.latest.addon })
        : null,
      v.companionBehind
        ? t('le compagnon ({have} → {latest}) : menu du compagnon > Check for updates', { have: v.companion ?? '?', latest: v.latest.companion })
        : null,
    ].filter(Boolean);
    if (parts.length) this.toast.warn(t('Grrr ! T’es pas à jour : {parts} !', { parts: parts.join(' ; ') }));
  }

  private async countFeedback() {
    if (!this.session.me()?.feedbackAdmin) return;
    try {
      const list = await this.api.feedbackList();
      this.feedbackNew.set(list.filter((f) => f.status === 'new').length);
    } catch {
      this.feedbackNew.set(0);
    }
  }
}
