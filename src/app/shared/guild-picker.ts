import { Component, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { ApiService, errorText } from '../core/api.service';
import { GuildChoice } from '../core/models';
import { SessionService } from '../core/session.service';
import { TPipe } from '../core/i18n';

// Guild Club: the player is in several servers that use the bot. Shown after the Discord login (no server
// chosen yet) and from the ☰ menu (« Changer de serveur »). The page reloads after the choice: every list
// on the site belongs to one server.
@Component({
  selector: 'app-guild-picker',
  imports: [TPipe],
  styles: `
    .picker-actions {
      margin-top: 0.8rem;
    }
    .guilds {
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
      margin: 1.2rem 0 0.6rem;
    }
    .guild {
      display: flex;
      align-items: center;
      gap: 0.8rem;
      width: 100%;
      text-align: left;
      &.current {
        border-color: var(--gold);
      }
      img,
      .no-icon {
        width: 40px;
        height: 40px;
        border-radius: 50%;
        flex: none;
      }
      .no-icon {
        display: grid;
        place-items: center;
        background: var(--panel-bottom);
        border: 1px solid var(--gold-dim);
        font-weight: 700;
      }
    }
  `,
  template: `
    <div class="login tooltip">
      <h1>{{ 'Choisis ton serveur' | t }}</h1>
      @if ((guilds()?.length ?? 0) > 1) {
        <p>{{ 'Tu es sur plusieurs serveurs Discord qui utilisent le bot : lequel veux-tu ouvrir ?' | t }}</p>
      }
      @if (error(); as e) {
        <p class="refused">{{ e }}</p>
      }
      @if (guilds(); as list) {
        <div class="guilds">
          @for (g of list; track g.id) {
            <button type="button" class="btn ghost guild" [class.current]="g.id === current()" [disabled]="busy()" (click)="choose(g)">
              @if (g.icon) {
                <img [src]="g.icon" alt="" />
              } @else {
                <span class="no-icon">{{ g.name.charAt(0) }}</span>
              }
              <span>{{ g.name }}</span>
              @if (g.id === current()) {
                <span class="muted small">· {{ 'ouvert' | t }}</span>
              }
            </button>
          } @empty {
            <p class="muted">{{ 'Aucun serveur disponible pour l’instant.' | t }}</p>
          }
        </div>
      } @else {
        <p class="muted">{{ 'Chargement…' | t }}</p>
      }
      <div class="picker-actions">
        @if (platform()) {
          <button type="button" class="btn gold" (click)="openPlatform()">🛰️ {{ 'Plateforme' | t }}</button>
        }
        @if (current()) {
          <button type="button" class="btn ghost" (click)="session.status.set('in')">{{ 'Annuler' | t }}</button>
        } @else {
          <button type="button" class="btn ghost" (click)="session.logout()">{{ 'Se déconnecter' | t }}</button>
        }
      </div>
    </div>

  `,
})
export class GuildPickerComponent {
  private api = inject(ApiService);
  protected session = inject(SessionService);
  private router = inject(Router);
  readonly guilds = signal<GuildChoice[] | null>(null);
  readonly current = signal<string | null>(null);
  readonly platform = signal(false);
  readonly busy = signal(false);
  readonly error = signal<string | null>(null);

  constructor() {
    this.reload();
  }

  // servers this account may open now (also after an activation on the 🛰️ Plateforme panel below)
  reload() {
    this.api
      .myGuilds()
      .then((r) => {
        this.guilds.set(r.guilds);
        this.current.set(r.current);
        this.platform.set(Boolean(r.platform));
      })
      .catch((err) => this.error.set(errorText(err)));
  }

  // no server open: the page replaces the picker; a server open: the normal /plateforme page
  openPlatform() {
    if (this.current()) {
      this.session.status.set('in');
      this.router.navigateByUrl('/plateforme');
    } else this.session.platformView.set(true);
  }

  async choose(g: GuildChoice) {
    if (g.id === this.current()) return this.session.status.set('in');
    this.busy.set(true);
    this.error.set(null);
    try {
      await this.api.chooseGuild(g.id);
      location.assign('/'); // fresh start on the new server
    } catch (err) {
      this.error.set(errorText(err));
      this.busy.set(false);
    }
  }
}
