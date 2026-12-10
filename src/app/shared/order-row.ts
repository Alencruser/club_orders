import { DatePipe } from '@angular/common';
import { Component, computed, inject, input, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ApiService, errorText } from '../core/api.service';
import { DataService } from '../core/data.service';
import { Order } from '../core/models';
import { isReady, OrdersService } from '../core/orders.service';
import { ToastService } from '../core/toast.service';
import { IconComponent, MaterialsComponent, classColor } from './ui';
import { TPipe, locale, t, tk } from '../core/i18n';

export const STATUS: Record<string, { icon: string; text: string }> = {
  pending: { icon: '⏳', text: tk('En attente') },
  done: { icon: '✅', text: tk('Faite') },
  refused: { icon: '❌', text: tk('Refusée') },
  cancelled: { icon: '🚫', text: tk('Annulée') },
};

// One order: item, quantity, who, status, notes; buyer side (cancel) or artisan side (done, refuse,
// reply). Its materials fold out.
@Component({
  selector: 'app-order',
  imports: [DatePipe, FormsModule, IconComponent, MaterialsComponent, TPipe],
  template: `
    @let o = order();
    <article class="order tooltip" [class.closed]="o.status !== 'pending'">
      <div class="order-main">
        <app-icon [itemId]="o.item.itemId ?? 's' + o.item.spellId" [size]="36" [count]="o.qty" />
        <div class="order-text">
          <div>
            <strong class="q{{ data.quality(o.item.spellId) }}"
              >{{ o.qty }} × {{ o.item.name }}</strong
            >
            <span class="status s-{{ o.status }}">{{ status().icon }} {{ status().text | t }}</span>
            @if (o.status === 'done' && o.received) {
              <span class="status s-done" [title]="receivedTitle()">📬 {{ 'Reçue' | t }}</span>
            } @else if (ready()) {
              <span class="status s-pending">📦 {{ side() === 'buyer' ? ('À récupérer' | t) : ('À remettre' | t) }}</span>
            }
            @if (fresh()) {
              <span class="fresh" [title]="'Commande passée il y a moins de 24 heures' | t"
                >🔥 {{ 'Nouvelle' | t }}</span
              >
            }
            @if (o.archived) {
              <span
                class="muted small"
                [title]="'Gardée dans ce navigateur : le bot l’avait oubliée (avant novembre 2026)' | t"
                >{{ 'archivée' | t }}</span
              >
            }
          </div>
          <div class="small muted">
            @if (side() === 'buyer') {
              {{ 'chez' | t }} <span [style.color]="classColor(artisanClass())">{{ o.artisan.name }}</span> ·
              {{ 'pour {name}' | t: { name: o.buyer.name } }}
            } @else {
              {{ 'pour' | t }} <span [style.color]="classColor(o.buyer.class)">{{ o.buyer.name }}</span> ·
              {{ 'ton perso {name}' | t: { name: o.artisan.name } }}
            }
            · {{ (o.status === 'pending' ? o.createdAt : (o.received?.at ?? o.updatedAt)) | date: 'd MMM, HH:mm' }}
          </div>
          @if (o.note) {
            <div class="small">✉️ {{ '« {text} »' | t: { text: o.note } }}</div>
          }
          @if (o.reply && !editing()) {
            <div class="small reply">
              💬 {{ '{who} : « {text} »' | t: { who: side() === 'buyer' ? ('Artisan' | t) : ('Ta réponse' | t), text: o.reply } }}
            </div>
          }
          @if (o.status === 'refused' && o.reason) {
            <div class="small refused">{{ 'Raison : « {text} »' | t: { text: o.reason } }}</div>
          }
        </div>
        <div class="order-actions">
          <button type="button" class="btn ghost" (click)="open.set(!open())">
            {{ open() ? ('Masquer' | t) : ('Composants' | t) }}
          </button>
          @if (ready()) {
            <button
              type="button"
              class="btn gold"
              [disabled]="busy()"
              [title]="side() === 'buyer' ? ('Tu as l’objet : la commande est terminée' | t) : ('Tu l’as donné à l’acheteur (courrier ou échange)' | t)"
              (click)="markReceived(true)"
            >
              📬 {{ side() === 'buyer' ? ('J’ai reçu' | t) : ('Remise' | t) }}
            </button>
          }
          @if (o.status === 'pending' && !o.archived) {
            @if (side() === 'buyer') {
              <button type="button" class="btn danger" [disabled]="busy()" (click)="cancel()">
                {{ 'Annuler' | t }}
              </button>
            } @else {
              <button
                type="button"
                class="btn ghost"
                [title]="'Répondre à l’acheteur' | t"
                (click)="startReply()"
              >
                💬 {{ 'Répondre' | t }}
              </button>
              <button type="button" class="btn gold" [disabled]="busy()" (click)="settle('done')">
                {{ 'Faite' | t }}
              </button>
              <button
                type="button"
                class="btn danger"
                [disabled]="busy()"
                (click)="refusing.set(!refusing())"
              >
                {{ 'Refuser' | t }}
              </button>
            }
          }
        </div>
      </div>

      @if (editing()) {
        <form class="inline-form" (ngSubmit)="saveReply()">
          <input
            name="reply"
            maxlength="200"
            [placeholder]="'Réponse à l’acheteur (ex. prête vendredi) ; vide : retirée' | t"
            [(ngModel)]="replyText"
          />
          <button class="btn gold" [disabled]="busy()">{{ 'Enregistrer' | t }}</button>
          <button type="button" class="btn ghost" (click)="editing.set(false)">{{ 'Fermer' | t }}</button>
        </form>
      }
      @if (refusing()) {
        <form class="inline-form" (ngSubmit)="settle('refused')">
          <input
            name="reason"
            maxlength="200"
            [placeholder]="'Raison (facultatif), montrée à l’acheteur' | t"
            [(ngModel)]="reasonText"
          />
          <button class="btn danger" [disabled]="busy()">{{ 'Refuser la commande' | t }}</button>
        </form>
      }
      @if (open()) {
        <app-materials [list]="materials()" [compact]="true" />
      }
    </article>
  `,
})
export class OrderRowComponent {
  protected data = inject(DataService);
  private api = inject(ApiService);
  private orders = inject(OrdersService);
  private toast = inject(ToastService);
  protected readonly classColor = classColor;

  readonly order = input.required<Order>();
  readonly side = input<'buyer' | 'artisan'>('buyer');
  // artisan side: an order placed less than 24 hours ago, still to do
  readonly fresh = computed(
    () =>
      this.side() === 'artisan' &&
      this.order().status === 'pending' &&
      Date.now() - this.order().createdAt < 24 * 3600 * 1000,
  );

  readonly open = signal(false);
  readonly busy = signal(false);
  readonly editing = signal(false);
  readonly refusing = signal(false);
  replyText = '';
  reasonText = '';

  readonly status = computed(() => STATUS[this.order().status] ?? STATUS['pending']);
  readonly ready = computed(() => isReady(this.order()));
  readonly receivedTitle = computed(() => {
    const r = this.order().received;
    if (!r) return '';
    const by = r.by === 'buyer' ? t('l’acheteur') : t('l’artisan');
    const who =
      r.by === 'auto'
        ? t('d’office, 14 jours après')
        : r.name
          ? t('confirmée par {by} ({name})', { by, name: r.name })
          : t('confirmée par {by}', { by });
    return t('Reçue le {date} : {who}', { date: new Date(r.at).toLocaleDateString(locale()), who });
  });
  readonly materials = computed(() =>
    this.data.materials([{ spell: this.order().item.spellId, qty: this.order().qty }]),
  );
  readonly artisanClass = computed(
    () => this.data.artisans().find((a) => a.key === this.order().artisan.key)?.class ?? null,
  );

  startReply() {
    this.replyText = this.order().reply ?? '';
    this.editing.set(true);
  }

  // remise confirmée, avec « ↩ Annuler » pendant 10 s
  async markReceived(received: boolean) {
    this.busy.set(true);
    try {
      this.orders.upsert(await this.api.received(this.order().id, received));
      if (received)
        this.toast.done(this.side() === 'buyer' ? t('📬 Commande reçue : bien joué !') : t('📬 Remise confirmée'), () => void this.markReceived(false));
      else this.toast.ok(t('↩ Remise annulée : la commande est de nouveau à récupérer'));
    } catch (err) {
      this.toast.error(`❌ ${errorText(err)}`);
    } finally {
      this.busy.set(false);
    }
  }

  async cancel() {
    await this.run(() => this.api.cancel(this.order().id), t('Commande annulée'));
  }

  async settle(status: 'done' | 'refused') {
    const ok = await this.run(
      () => this.api.setStatus(this.order().id, status, this.reasonText),
      status === 'done'
        ? t('Commande faite : l’acheteur est prévenu')
        : t('Commande refusée : l’acheteur est prévenu'),
    );
    if (ok) this.refusing.set(false);
  }

  async saveReply() {
    const ok = await this.run(
      () => this.api.reply(this.order().id, this.replyText),
      t('Réponse enregistrée'),
    );
    if (ok) this.editing.set(false);
  }

  private async run(call: () => Promise<Order>, done: string) {
    this.busy.set(true);
    try {
      this.orders.upsert(await call());
      this.toast.ok(done);
      return true;
    } catch (err) {
      this.toast.error(`❌ ${errorText(err)}`);
      return false;
    } finally {
      this.busy.set(false);
    }
  }
}
