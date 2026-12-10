import { DatePipe } from '@angular/common';
import { Component, inject, output, signal } from '@angular/core';
import { ApiService, errorText } from '../core/api.service';
import { PlatformGuild } from '../core/models';

// 🛰️ Plateforme (Guild Club, PLATFORM_ADMINS only): every server that invited the bot, newest first, and
// the manual activation (until payment exists). Activating starts everything for that server and tells
// its owner; suspending leaves only /setup.
@Component({
  selector: 'app-platform-panel',
  imports: [DatePipe],
  styles: `
    .row {
      display: flex;
      align-items: center;
      gap: 0.7rem;
      padding: 0.5rem 0;
      border-top: 1px solid var(--gold-dim);
      text-align: left;
      img,
      .no-icon {
        width: 36px;
        height: 36px;
        border-radius: 50%;
        flex: none;
      }
      .no-icon {
        display: grid;
        place-items: center;
        border: 1px solid var(--gold-dim);
      }
      .who {
        flex: 1;
        min-width: 0;
      }
    }
    .platform-title {
      margin: 0 0 0.3rem;
      color: var(--gold);
    }
    .status-pending {
      color: #ffb347;
    }
    .status-active {
      color: #7fd07f;
    }
    .status-suspended {
      color: var(--red);
    }
  `,
  template: `
    <h3 class="platform-title">🛰️ Plateforme</h3>
    <p class="muted small">Les serveurs qui ont ajouté Guild Club. Activer lance tout pour le serveur et prévient son propriétaire.</p>
    @if (error(); as e) {
      <p class="refused">{{ e }}</p>
    }
    @for (g of guilds() ?? []; track g.id) {
      <div class="row">
        @if (g.icon) {
          <img [src]="g.icon" alt="" />
        } @else {
          <span class="no-icon">{{ g.name.charAt(0) || '?' }}</span>
        }
        <div class="who">
          <strong>{{ g.name || g.id }}</strong>
          <div class="muted small">
            <span [class]="'status-' + g.status">{{ LABELS[g.status] ?? g.status }}</span>
            · {{ g.members ?? '?' }} membres · ajouté le {{ g.createdAt | date: 'd MMM y' }}
            @if (!g.present) {
              · bot retiré du serveur
            }
          </div>
        </div>
        @if (g.status === 'active') {
          <button type="button" class="btn ghost" [disabled]="busy() === g.id" (click)="set(g, 'suspended')">Suspendre</button>
        } @else {
          <button type="button" class="btn gold" [disabled]="busy() === g.id || !g.present" (click)="set(g, 'active')">Activer</button>
        }
      </div>
    } @empty {
      @if (guilds()) {
        <p class="muted">Aucun serveur pour l’instant.</p>
      } @else {
        <p class="muted">Chargement…</p>
      }
    }
  `,
})
export class PlatformPanelComponent {
  private api = inject(ApiService);
  readonly guilds = signal<PlatformGuild[] | null>(null);
  readonly busy = signal<string | null>(null);
  readonly error = signal<string | null>(null);
  // a server was activated or suspended: the picker above re-reads the servers it may open
  readonly changed = output<void>();
  readonly LABELS: Record<string, string> = { pending: '⏳ en attente', active: '✅ actif', suspended: '⛔ suspendu' };

  constructor() {
    this.load();
  }

  private load() {
    this.api
      .platformGuilds()
      .then((r) => this.guilds.set(r.guilds))
      .catch((err) => this.error.set(errorText(err)));
  }

  async set(g: PlatformGuild, status: 'active' | 'suspended') {
    if (status === 'suspended' && !confirm(`Suspendre ${g.name} ? Le bot n’y fera plus rien jusqu’à une nouvelle activation.`)) return;
    this.busy.set(g.id);
    this.error.set(null);
    try {
      await this.api.platformSetStatus(g.id, status);
      this.load();
      this.changed.emit();
    } catch (err) {
      this.error.set(errorText(err));
    } finally {
      this.busy.set(null);
    }
  }
}
