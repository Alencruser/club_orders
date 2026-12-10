import { DatePipe, DecimalPipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ApiService, errorText } from '../core/api.service';
import { PlatformGuild } from '../core/models';
import { SessionService } from '../core/session.service';
import { ToastService } from '../core/toast.service';
import { TPipe, t } from '../core/i18n';

type Filter = 'pending' | 'active' | 'suspended' | 'all';
const ORDER: Record<string, number> = { pending: 0, active: 1, suspended: 2 };

// 🛰️ Plateforme (Guild Club, PLATFORM_ADMINS only): every server that added the bot. Counters, a tab per
// status (servers to activate first), a search, one row per server with its action. Opened from the 🛰️
// icon of the top bar, or from the server picker when no server is open yet.
@Component({
  selector: 'app-platform-page',
  imports: [DatePipe, DecimalPipe, FormsModule, TPipe],
  styles: `
    .platform {
      max-width: 1100px;
      margin: 0 auto;
    }
    .counters {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
      gap: 0.8rem;
      margin-bottom: 1rem;
    }
    .counter {
      padding: 0.8rem 1rem;
      text-align: center;
      strong {
        display: block;
        font-size: 1.8rem;
        color: var(--gold);
      }
    }
    .toolbar {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 0.8rem;
      margin-bottom: 0.6rem;
      input {
        min-width: 16rem;
      }
    }
    .server {
      display: flex;
      align-items: center;
      gap: 0.6rem;
      img,
      .no-icon {
        width: 32px;
        height: 32px;
        border-radius: 50%;
        flex: none;
      }
      .no-icon {
        display: grid;
        place-items: center;
        border: 1px solid var(--gold-dim);
        font-weight: 700;
      }
      .id {
        display: block;
        font-size: 0.8em;
        cursor: copy;
      }
    }
    th {
      text-align: left;
      padding: 0.4rem 0.5rem;
      color: var(--gold);
      font-weight: 600;
      border-bottom: 1px solid var(--gold-dim);
      white-space: nowrap;
    }
    .num {
      text-align: right;
    }
    .pill {
      display: inline-block;
      padding: 0.1rem 0.55rem;
      border-radius: 999px;
      font-size: 0.85em;
      white-space: nowrap;
      &.pending {
        background: rgba(255, 179, 71, 0.18);
        color: #ffb347;
      }
      &.active {
        background: rgba(127, 208, 127, 0.18);
        color: #7fd07f;
      }
      &.suspended {
        background: rgba(255, 122, 92, 0.18);
        color: #ff7a5c;
      }
    }
    .gone {
      color: #ff7a5c;
      font-size: 0.85em;
    }
    .actions {
      text-align: right;
      white-space: nowrap;
    }
    tr.is-pending {
      background: rgba(255, 179, 71, 0.06);
    }
  `,
  template: `
    <div class="platform">
      <div class="page-head">
        <h1>🛰️ {{ 'Plateforme' | t }}</h1>
        <div>
          @if (session.status() === 'choose') {
            <button type="button" class="btn ghost" (click)="session.platformView.set(false)">← {{ 'Choisir un serveur' | t }}</button>
          }
          <button type="button" class="btn ghost" [disabled]="loading()" (click)="load()">🔄 {{ 'Actualiser' | t }}</button>
        </div>
      </div>

      @if (error(); as e) {
        <p class="refused">{{ e }}</p>
      }

      <div class="counters">
        <div class="counter tooltip"><strong>{{ count('pending') }}</strong>⏳ {{ 'à activer' | t }}</div>
        <div class="counter tooltip"><strong>{{ count('active') }}</strong>✅ {{ 'actifs' | t }}</div>
        <div class="counter tooltip"><strong>{{ count('suspended') }}</strong>⛔ {{ 'suspendus' | t }}</div>
        <div class="counter tooltip"><strong>{{ members() | number: '1.0-0' }}</strong>👥 {{ 'membres (actifs)' | t }}</div>
      </div>

      <div class="toolbar">
        <div class="tabs">
          <button type="button" [class.active]="filter() === 'pending'" (click)="filter.set('pending')">⏳ {{ 'À activer ({n})' | t: { n: count('pending') } }}</button>
          <button type="button" [class.active]="filter() === 'active'" (click)="filter.set('active')">✅ {{ 'Actifs ({n})' | t: { n: count('active') } }}</button>
          <button type="button" [class.active]="filter() === 'suspended'" (click)="filter.set('suspended')">⛔ {{ 'Suspendus ({n})' | t: { n: count('suspended') } }}</button>
          <button type="button" [class.active]="filter() === 'all'" (click)="filter.set('all')">{{ 'Tous ({n})' | t: { n: guilds()?.length ?? 0 } }}</button>
        </div>
        <input type="search" [placeholder]="'🔎 Rechercher un serveur, un propriétaire, un identifiant…' | t" [ngModel]="query()" (ngModelChange)="query.set($event)" />
      </div>

      <div class="tooltip" style="padding: 0.6rem 0.8rem; overflow-x: auto">
        <table class="admin-table">
          <thead>
            <tr>
              <th>{{ 'Serveur' | t }}</th>
              <th>{{ 'Statut' | t }}</th>
              <th class="num">{{ 'Membres' | t }}</th>
              <th>{{ 'Propriétaire' | t }}</th>
              <th>{{ 'Ajouté' | t }}</th>
              <th>{{ 'Activé' | t }}</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            @for (g of shown(); track g.id) {
              <tr [class.is-pending]="g.status === 'pending'">
                <td>
                  <div class="server">
                    @if (g.icon) {
                      <img [src]="g.icon" alt="" />
                    } @else {
                      <span class="no-icon">{{ (g.name || '?').charAt(0) }}</span>
                    }
                    <div>
                      <strong>{{ g.name || ('Serveur sans nom' | t) }}</strong>
                      <span class="id muted" [title]="'Copier l’identifiant' | t" (click)="copy(g.id)">{{ g.id }}</span>
                      @if (!g.present) {
                        <span class="gone">⚠️ {{ 'bot retiré du serveur' | t }}</span>
                      }
                    </div>
                  </div>
                </td>
                <td><span class="pill" [class]="'pill ' + g.status">{{ LABELS[g.status] ?? g.status }}</span></td>
                <td class="num">{{ g.members ?? '—' }}</td>
                <td>{{ g.owner?.name ?? (g.owner?.id ?? '—') }}</td>
                <td>{{ g.createdAt | date: 'd MMM y' }}</td>
                <td>{{ g.activatedAt ? (g.activatedAt | date: 'd MMM y') : '—' }}</td>
                <td class="actions">
                  @if (g.status === 'active') {
                    <button type="button" class="btn ghost" [disabled]="busy() === g.id" (click)="set(g, 'suspended')">{{ 'Suspendre' | t }}</button>
                  } @else {
                    <button type="button" class="btn gold" [disabled]="busy() === g.id || !g.present" (click)="set(g, 'active')">
                      {{ g.status === 'suspended' ? ('Réactiver' | t) : ('Activer' | t) }}
                    </button>
                  }
                </td>
              </tr>
            } @empty {
              <tr>
                <td colspan="7" class="muted center">{{ guilds() ? ('Aucun serveur ici.' | t) : ('Chargement…' | t) }}</td>
              </tr>
            }
          </tbody>
        </table>
      </div>
      <p class="muted small">
        {{ 'Activer lance tout pour le serveur (salons, tableaux, commandes) et prévient son propriétaire en privé. Suspendre ne laisse que /setup.' | t }}
      </p>
    </div>
  `,
})
export class PlatformPage {
  private api = inject(ApiService);
  private toast = inject(ToastService);
  protected session = inject(SessionService);
  readonly guilds = signal<PlatformGuild[] | null>(null);
  readonly filter = signal<Filter>('pending');
  readonly query = signal('');
  readonly busy = signal<string | null>(null);
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);
  readonly LABELS: Record<string, string | undefined> = {
    pending: t('⏳ en attente'),
    active: t('✅ actif'),
    suspended: t('⛔ suspendu'),
  };

  readonly members = computed(() => (this.guilds() ?? []).filter((g) => g.status === 'active').reduce((n, g) => n + (g.members ?? 0), 0));
  readonly shown = computed(() => {
    const q = this.query().trim().toLowerCase();
    return (this.guilds() ?? [])
      .filter((g) => this.filter() === 'all' || g.status === this.filter())
      .filter((g) => !q || [g.name, g.id, g.owner?.name ?? ''].some((v) => v.toLowerCase().includes(q)))
      .sort((a, b) => (ORDER[a.status] ?? 9) - (ORDER[b.status] ?? 9) || b.createdAt - a.createdAt);
  });

  constructor() {
    this.load(true);
  }

  count(status: string) {
    return (this.guilds() ?? []).filter((g) => g.status === status).length;
  }

  // first load: nothing to activate → open on the active servers
  async load(first = false) {
    this.loading.set(true);
    this.error.set(null);
    try {
      this.guilds.set((await this.api.platformGuilds()).guilds);
      if (first && !this.count('pending')) this.filter.set('all');
    } catch (err) {
      this.error.set(errorText(err));
    } finally {
      this.loading.set(false);
    }
  }

  async set(g: PlatformGuild, status: 'active' | 'suspended') {
    if (status === 'suspended' && !confirm(t('Suspendre {name} ? Le bot n’y fera plus rien jusqu’à une nouvelle activation.', { name: g.name }))) return;
    this.busy.set(g.id);
    try {
      await this.api.platformSetStatus(g.id, status);
      this.toast.ok(status === 'active' ? t('✅ {name} activé, son propriétaire est prévenu', { name: g.name }) : t('⛔ {name} suspendu', { name: g.name }));
      await this.load();
    } catch (err) {
      this.error.set(errorText(err));
    } finally {
      this.busy.set(null);
    }
  }

  copy(id: string) {
    navigator.clipboard?.writeText(id).then(() => this.toast.ok(t('Identifiant copié')), () => {});
  }
}
