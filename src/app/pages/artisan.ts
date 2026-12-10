import { Component, computed, effect, inject, signal, untracked } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ApiService, errorText } from '../core/api.service';
import { DataService } from '../core/data.service';
import { Order } from '../core/models';
import { OrdersService } from '../core/orders.service';
import { SessionService } from '../core/session.service';
import { ToastService } from '../core/toast.service';
import { OrderRowComponent } from '../shared/order-row';
import { MaterialsComponent, classColor } from '../shared/ui';
import { AvatarComponent, liveRefresh } from '../shared/guild-ui';
import { AchievementsSummary } from '../core/models';
import { LocalImgPipe, TPipe, t } from '../core/i18n';

// Artisan side: orders received by my characters, grouped by buyer, with the materials per buyer and
// in total; my artisan note; the orders already handled.
@Component({
  selector: 'app-artisan',
  imports: [FormsModule, RouterLink, OrderRowComponent, MaterialsComponent, AvatarComponent, TPipe, LocalImgPipe],
  template: `
    <div class="page-head">
      <h1 class="page-banner"><img [src]="'/titles/atelier.webp' | localImg" [alt]="'Mon atelier' | t" /></h1>
      <div class="tabs">
        <button type="button" [class.active]="tab() === 'current'" (click)="tab.set('current')">
          {{ 'À faire ({n})' | t: { n: orders.receivedPending().length } }}
        </button>
        <button type="button" [class.active]="tab() === 'past'" (click)="tab.set('past')">
          {{ 'Traitées ({n})' | t: { n: orders.receivedPast().length } }}
        </button>
      </div>
    </div>

    @if (craft(); as c) {
      <div class="craft-sheet">
        <section class="tooltip craft-me">
          <h4>{{ 'Ma fiche d’artisan' | t }}</h4>
          <strong class="craft-title">{{
            c.me?.titles?.craft?.current?.name ?? ('Pas encore de titre' | t)
          }}</strong>
          <div class="craft-numbers">
            <span
              ><b>{{ c.me?.delivered ?? 0 }}</b>
              {{ (c.me?.delivered ?? 0) === 1 ? ('commande livrée' | t) : ('commandes livrées' | t) }}</span
            >
            <span
              ><b>{{ c.me?.deliveredSeason ?? 0 }}</b> {{ 'cette semaine' | t }}</span
            >
            @if (freshCount()) {
              <span class="fresh">{{ freshCount() === 1 ? ('🔥 1 nouvelle aujourd’hui' | t) : ('🔥 {n} nouvelles aujourd’hui' | t: { n: freshCount() }) }}</span>
            }
          </div>
          @if (c.me?.titles?.craft?.next; as next) {
            <span class="heat-bar"><span [style.width.%]="c.share"></span></span>
            <span class="muted small">{{ '{title} à {n} commande(s) livrée(s)' | t: { title: next.name, n: next.min } }}</span>
          }
        </section>
        <section class="tooltip craft-board">
          <h4>{{ 'Classement des artisans · cette semaine' | t }}</h4>
          @for (a of c.board; track a.userId; let i = $index) {
            <div class="craft-row">
              <span class="medal m{{ i }}">{{ i + 1 }}</span>
              <app-avatar [src]="a.avatar" [name]="a.name" [size]="24" />
              <span class="grow"
                >{{ a.name }}
                <span class="rank-title">{{ a.titles.craft.current?.name }}</span></span
              >
              <b>{{ a.deliveredSeason }}</b>
            </div>
          } @empty {
            <p class="muted small">
              {{ 'Aucune commande livrée cette semaine. Le premier servi prend la tête !' | t }}
            </p>
          }
        </section>
      </div>
    }

    <form class="tooltip note-box" (ngSubmit)="saveNote()">
      <label class="field grow">
        <span>📝 {{ 'Ma note d’artisan, montrée à ceux qui te commandent (tous tes persos)' | t }}</span>
        <input
          name="note"
          maxlength="200"
          [placeholder]="'Ex. : envoyez les composants par courrier, je fabrique le soir' | t"
          [(ngModel)]="noteText"
        />
      </label>
      <button class="btn gold" [disabled]="savingNote()">{{ 'Enregistrer' | t }}</button>
    </form>
    <p class="muted small">
      {{ 'Pas de compagnon ?' | t }} <a routerLink="/importer">📤 {{ 'Importe ton fichier d’addon' | t }}</a>
      {{ 'pour que tes recettes apparaissent dans Métiers.' | t }}
    </p>

    @if (orders.error(); as error) {
      <p class="refused">{{ error }}</p>
    }
    @if (tab() === 'current') {
      @if (groups().length) {
        <div class="two-cols">
          <section>
            @for (g of groups(); track g.key) {
              <div class="buyer-group">
                <h2>
                  <span [style.color]="classColor(g.cls)">{{ g.name }}</span>
                  <span class="muted small">{{ g.orders.length === 1 ? ('1 commande' | t) : ('{n} commandes' | t: { n: g.orders.length }) }}</span>
                </h2>
                @for (o of g.orders; track o.id) {
                  <app-order [order]="o" side="artisan" />
                }
                <details class="tooltip">
                  <summary>{{ 'Composants pour {name}' | t: { name: g.name } }}</summary>
                  <app-materials [list]="g.materials" [compact]="true" />
                </details>
              </div>
            }
          </section>
          <aside class="tooltip">
            <h2>{{ 'Total des composants' | t }}</h2>
            <p class="muted small">{{ 'Toutes les commandes à faire, tous acheteurs confondus.' | t }}</p>
            <app-materials [list]="total()" />
          </aside>
        </div>
      } @else if (orders.loaded()) {
        <div class="tooltip empty"><p>{{ 'Aucune commande à faire. 🎉' | t }}</p></div>
      }
    } @else {
      @for (o of orders.receivedPast(); track o.id) {
        <app-order [order]="o" side="artisan" />
      } @empty {
        <p class="muted">{{ 'Aucune commande traitée pour l’instant.' | t }}</p>
      }
    }
  `,
})
export class ArtisanPage {
  protected orders = inject(OrdersService);
  private data = inject(DataService);
  private session = inject(SessionService);
  private api = inject(ApiService);
  private toast = inject(ToastService);
  protected readonly classColor = classColor;

  readonly tab = signal<'current' | 'past'>('current');
  readonly savingNote = signal(false);

  // artisan sheet: my craft title and delivered orders, and this week's artisan ranking
  private readonly gam = signal<AchievementsSummary | null>(null);
  readonly craft = computed(() => {
    const d = this.gam();
    if (!d) return null;
    const me = d.players.find((p) => p.userId === this.session.me()?.user?.id) ?? null;
    const t = me?.titles.craft;
    const from = t?.current?.min ?? 0;
    const share = t?.next
      ? Math.min(100, (100 * (t.value - from)) / (t.next.min - from || 1))
      : 100;
    const board = d.players
      .filter((p) => p.deliveredSeason > 0)
      .sort((a, b) => b.deliveredSeason - a.deliveredSeason)
      .slice(0, 8);
    return { me, share, board };
  });
  readonly freshCount = computed(
    () =>
      this.orders.receivedPending().filter((o) => Date.now() - o.createdAt < 24 * 3600 * 1000)
        .length,
  );
  noteText = '';

  readonly groups = computed(() => {
    const map = new Map<
      string,
      { key: string; name: string; cls: string | null; orders: Order[] }
    >();
    for (const o of this.orders.receivedPending()) {
      const key = o.buyer.userId;
      const g = map.get(key) ?? { key, name: o.buyer.name, cls: o.buyer.class, orders: [] };
      g.orders.push(o);
      map.set(key, g);
    }
    return [...map.values()]
      .map((g) => ({
        ...g,
        orders: g.orders.sort((a, b) => a.createdAt - b.createdAt),
        materials: this.data.materials(
          g.orders.map((o) => ({ spell: o.item.spellId, qty: o.qty })),
        ),
      }))
      .sort((a, b) => a.orders[0].createdAt - b.orders[0].createdAt);
  });
  readonly total = computed(() =>
    this.data.materials(
      this.orders.receivedPending().map((o) => ({ spell: o.item.spellId, qty: o.qty })),
    ),
  );

  constructor() {
    const loadCraft = () =>
      this.api
        .achievements()
        .then((d) => this.gam.set(d))
        .catch(() => {});
    loadCraft();
    liveRefresh('achievements', loadCraft);
    effect(() => {
      if (this.session.userId()) this.noteText = untracked(this.session.me)?.note ?? '';
    });
  }

  async saveNote() {
    this.savingNote.set(true);
    try {
      const note = await this.api.setNote(this.noteText);
      this.session.me.update((me) => (me ? { ...me, note } : me));
      this.toast.ok(note ? t('Note enregistrée') : t('Note retirée'));
      this.data.refreshArtisans().catch(() => {});
    } catch (err) {
      this.toast.error(`❌ ${errorText(err)}`);
    } finally {
      this.savingNote.set(false);
    }
  }
}
