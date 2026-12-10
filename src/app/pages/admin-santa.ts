import { DatePipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ApiService, errorText } from '../core/api.service';
import { AdminSecretSanta } from '../core/models';
import { ToastService } from '../core/toast.service';

// 🎅 Secret Santa tab of /admin (pages/admin.ts): paste the Discord names of the participants, the bot draws one
// loop (nobody draws themselves, no pair offering to each other). Each one sees only their own person, on the
// home page (scratch card, in place of the guild challenge). This tab shows who takes part and who scratched,
// never who offers to whom: an admin who takes part doesn't learn anything either.
@Component({
  selector: 'app-admin-santa',
  imports: [DatePipe, FormsModule],
  styles: `
    textarea {
      width: 100%;
      min-height: 9rem;
      font: inherit;
      color: var(--text);
      background: rgba(0, 0, 0, 0.45);
      border: 1px solid var(--border-soft);
      border-radius: 4px;
      padding: 0.5rem;
    }
    .santa-list {
      list-style: none;
      padding: 0;
      margin: 0.4rem 0 0.8rem;
      li {
        display: flex;
        justify-content: space-between;
        gap: 1rem;
        padding: 0.3rem 0;
        border-bottom: 1px solid rgba(255, 255, 255, 0.06);
      }
    }
    .santa-actions {
      display: flex;
      gap: 0.5rem;
      flex-wrap: wrap;
      margin-top: 0.5rem;
    }
  `,
  template: `
    @if (error(); as e) {
      <p class="refused">❌ {{ e }}</p>
    }
    @if (view(); as v) {
      @if (v.active) {
        <section class="tooltip">
          <h2>🎅 Tirage en cours</h2>
          <p class="muted small">
            Tiré le {{ v.drawnAt | date: 'd MMMM à HH:mm' }} · {{ scratched(v) }} / {{ v.participants.length }} ticket(s)
            gratté(s). Personne, ici non plus, ne voit qui offre à qui.
          </p>
          <ul class="santa-list">
            @for (p of v.participants; track p.userId) {
              <li>
                <b>{{ p.name }}</b>
                <span class="small">{{ p.scratchedAt ? '✅ gratté le ' + (p.scratchedAt | date: 'd/MM à HH:mm') : '⏳ pas encore gratté' }}</span>
              </li>
            }
          </ul>
          <div class="santa-actions">
            <button type="button" class="btn" [disabled]="busy()" (click)="stop()">⏹️ Arrêter le Secret Santa</button>
          </div>
          <p class="muted small">Arrêter : la carte disparaît de l’accueil et le défi de guilde revient.</p>
        </section>
      }
      <section class="tooltip">
        <h2>{{ v.active ? '🔁 Refaire le tirage' : '🎲 Lancer le tirage' }}</h2>
        <p class="muted small">
          Un pseudo Discord par ligne (nom d’utilisateur, nom affiché ou surnom sur le serveur). Le bot tire une seule
          boucle dans un ordre au hasard : personne ne se tire lui-même et personne ne s’offre mutuellement.
          @if (v.active) {
            <b>Refaire le tirage remplace le précédent</b> : les tickets déjà grattés sont à regratter.
          }
        </p>
        <textarea [(ngModel)]="names" placeholder="AzsH.&#10;chefemreg&#10;Faresco"></textarea>
        <div class="santa-actions">
          <button type="button" class="btn gold" [disabled]="busy() || count() < 3" (click)="draw()">
            🎲 Tirer au sort ({{ count() }} participant(s))
          </button>
        </div>
      </section>
    }
  `,
})
export class AdminSantaComponent {
  private api = inject(ApiService);
  private toast = inject(ToastService);

  readonly view = signal<AdminSecretSanta | null>(null);
  readonly busy = signal(false);
  readonly error = signal<string | null>(null);
  names = '';

  constructor() {
    this.api.adminSecretSanta().then(
      (v) => this.view.set(v),
      (err) => this.error.set(errorText(err)),
    );
  }

  private list() {
    return [...new Set(this.names.split(/\r?\n/).map((s) => s.trim()).filter(Boolean))];
  }
  count() {
    return this.list().length;
  }
  scratched(v: AdminSecretSanta) {
    return v.participants.filter((p) => p.scratchedAt).length;
  }

  async draw() {
    if (this.view()?.active && !confirm('Refaire le tirage ? Le précédent est remplacé et chacun devra regratter son ticket.')) return;
    await this.run(() => this.api.adminSecretSantaDraw(this.list()), 'Tirage fait : chacun le découvre sur l’accueil du site');
  }

  async stop() {
    if (!confirm('Arrêter le Secret Santa ? Le tirage est effacé.')) return;
    await this.run(() => this.api.adminSecretSantaStop(), 'Secret Santa arrêté');
  }

  private async run(call: () => Promise<AdminSecretSanta>, done: string) {
    this.busy.set(true);
    this.error.set(null);
    try {
      this.view.set(await call());
      this.toast.ok(done);
    } catch (err) {
      this.error.set(errorText(err));
    } finally {
      this.busy.set(false);
    }
  }
}
