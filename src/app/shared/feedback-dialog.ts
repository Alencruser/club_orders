import { Component, inject, output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ApiService, errorText } from '../core/api.service';
import { ToastService } from '../core/toast.service';
import { TPipe, t } from '../core/i18n';

// Small window to send a suggestion or a bug report; the current page goes with it.
@Component({
  selector: 'app-feedback-dialog',
  imports: [FormsModule, TPipe],
  template: `
    <div class="overlay" (click)="closed.emit()">
      <form class="tooltip dialog" (click)="$event.stopPropagation()" (ngSubmit)="send()">
        <h2>{{ 'Une idée ? Un souci ?' | t }}</h2>
        <p class="muted small">{{ 'Ton message arrive directement à l’équipe du site.' | t }}</p>
        <div class="tabs">
          <button
            type="button"
            [class.active]="type() === 'suggestion'"
            (click)="type.set('suggestion')"
          >
            💡 Suggestion
          </button>
          <button type="button" [class.active]="type() === 'bug'" (click)="type.set('bug')">
            🐞 Bug
          </button>
        </div>
        <textarea
          name="text"
          rows="6"
          maxlength="1500"
          [placeholder]="
            type() === 'bug'
              ? ('Ce qui ne marche pas, et ce que tu faisais à ce moment-là' | t)
              : ('Ce que tu aimerais voir sur le site' | t)
          "
          [(ngModel)]="text"
          autofocus
        ></textarea>
        <div class="dialog-actions">
          <button type="button" class="btn ghost" (click)="closed.emit()">{{ 'Annuler' | t }}</button>
          <button class="btn gold" [disabled]="sending() || text.trim().length < 5">
            {{ sending() ? ('Envoi…' | t) : ('Envoyer' | t) }}
          </button>
        </div>
      </form>
    </div>
  `,
})
export class FeedbackDialogComponent {
  private api = inject(ApiService);
  private toast = inject(ToastService);
  readonly closed = output<void>();

  readonly type = signal<'suggestion' | 'bug'>('suggestion');
  readonly sending = signal(false);
  text = '';

  async send() {
    this.sending.set(true);
    try {
      await this.api.sendFeedback(this.type(), this.text, location.pathname + location.search);
      this.toast.ok(
        this.type() === 'bug' ? t('🐞 Bug signalé, merci !') : t('💡 Suggestion envoyée, merci !'),
      );
      this.closed.emit();
    } catch (err) {
      this.toast.error(`❌ ${errorText(err)}`);
    } finally {
      this.sending.set(false);
    }
  }
}
