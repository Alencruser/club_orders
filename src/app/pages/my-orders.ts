import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DataService } from '../core/data.service';
import { OrdersService } from '../core/orders.service';
import { OrderRowComponent } from '../shared/order-row';
import { MaterialsComponent } from '../shared/ui';
import { LocalImgPipe, TPipe } from '../core/i18n';

// Orders placed: current ones (cancel) with the total of their materials, the ones done to pick up
// (« À récupérer », until the buyer or the artisan confirms it was handed over), and past ones.
@Component({
  selector: 'app-my-orders',
  imports: [RouterLink, OrderRowComponent, MaterialsComponent, TPipe, LocalImgPipe],
  template: `
    <div class="page-head">
      <h1 class="page-banner"><img [src]="'/titles/commandes.webp' | localImg" [alt]="'Mes commandes' | t" /></h1>
      <div class="tabs">
        <button type="button" [class.active]="tab() === 'current'" (click)="tab.set('current')">
          {{ 'En cours ({n})' | t: { n: orders.placedPending().length + orders.placedReady().length } }}
        </button>
        <button type="button" [class.active]="tab() === 'past'" (click)="tab.set('past')">
          {{ 'Historique ({n})' | t: { n: orders.placedPast().length } }}
        </button>
      </div>
    </div>
    @if (orders.error(); as error) {
      <p class="refused">{{ error }}</p>
    }
    @if (tab() === 'current') {
      @if (orders.placedReady().length) {
        <section class="ready-orders">
          <h2>📦 {{ 'À récupérer ({n})' | t: { n: orders.placedReady().length } }}</h2>
          <p class="muted small">
            {{ 'Faites par l’artisan : passe les chercher, puis confirme avec 📬 J’ai reçu. Sans confirmation, elles sont marquées reçues au bout de 14 jours.' | t }}
          </p>
          @for (o of orders.placedReady(); track o.id) {
            <app-order [order]="o" side="buyer" />
          }
        </section>
      }
      @if (orders.placedPending().length) {
        <div class="two-cols">
          <section>
            @for (o of orders.placedPending(); track o.id) {
              <app-order [order]="o" side="buyer" />
            }
          </section>
          <aside class="tooltip">
            <h2>{{ 'Composants de tes commandes' | t }}</h2>
            <p class="muted small">{{ 'Total de toutes tes commandes en cours.' | t }}</p>
            <app-materials [list]="materials()" />
          </aside>
        </div>
      } @else if (orders.loaded() && !orders.placedReady().length) {
        <div class="tooltip empty">
          <p>{{ 'Aucune commande en cours.' | t }}</p>
          <a routerLink="/metiers" class="btn gold">{{ 'Ouvrir les métiers' | t }}</a>
        </div>
      }
    } @else {
      @for (o of orders.placedPast(); track o.id) {
        <app-order [order]="o" side="buyer" />
      } @empty {
        <p class="muted">{{ 'Pas encore d’historique.' | t }}</p>
      }
      <p class="muted small">
        {{ 'Le bot garde toutes tes commandes. « archivée » : une ancienne commande que seul ce navigateur avait gardée.' | t }}
      </p>
    }
  `,
})
export class MyOrdersPage {
  protected orders = inject(OrdersService);
  private data = inject(DataService);

  readonly tab = signal<'current' | 'past'>('current');
  readonly materials = computed(() =>
    this.data.materials(
      this.orders.placedPending().map((o) => ({ spell: o.item.spellId, qty: o.qty })),
    ),
  );
}
