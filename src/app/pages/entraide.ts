import { DatePipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { ApiService, errorText } from '../core/api.service';
import { HelpScore, HelpScoreMember } from '../core/models';
import { SessionService } from '../core/session.service';
import { TPipe, currentLang, locale, t, tk } from '../core/i18n';

const CATS: Record<string, string> = { items: '🎁', gold: '💰', crafts: '🔨', follow: '🧭' };
const CAT_NAMES: Record<string, string> = { items: tk('objets'), gold: tk('or'), crafts: tk('fabrications') };

// 🏆 Tableau d'honneur (/tableau-d-honneur, formerly /entraide): the guild help score for every member, recomputed by the bot from the history
// (score.js): my score and rank, the whole ranking, each member's counted lines with their calculation, and
// how it works. Without the Discord roles (/entraide on Discord gives the tier). Admins tune it in /admin.
@Component({
  selector: 'app-entraide',
  imports: [DatePipe, TPipe],
  styles: `
    /* Le tableau d'honneur : la bannière (haut, entière) et le corps étiré à la hauteur du classement, bordures
       à la même échelle que la bannière (unités du conteneur : 60 px de l'image de 1536 px de large) */
    .honor {
      container-type: inline-size;
      max-width: 1100px;
      margin: 0 auto 1rem;
    }
    .honor-title {
      margin: 0;
      padding: 0;
      line-height: 0;
      background: none;
      box-shadow: none;
    }
    .honor-top {
      display: block;
      width: 100%;
      height: auto;
    }
    .honor-body {
      --side: calc(60 / 1536 * 100cqw);
      --foot: calc(80 / 1536 * 100cqw);
      margin-top: -1px;
      min-height: 10rem;
      padding: 0.2rem 0.8rem 0.6rem;
      border-style: solid;
      border-width: 0 var(--side) var(--foot);
      border-image: url('/honneur-corps.webp') 0 60 80 60 fill / 0 var(--side) var(--foot) stretch;
      color: #f6e7c8;
    }
    .medal {
      font-size: 1.15rem;
    }
    .en-me {
      display: flex;
      flex-wrap: wrap;
      gap: 0.4rem 1.4rem;
      align-items: baseline;
    }
    .en-total {
      font-size: 1.8rem;
      font-weight: 700;
      color: var(--gold);
    }
    .en-head {
      display: flex;
      flex-wrap: wrap;
      gap: 0.4rem;
      align-items: center;
      margin-bottom: 0.6rem;
    }
    .en-table {
      width: 100%;
      border-collapse: collapse;
      th,
      td {
        padding: 0.3rem 0.4rem;
        text-align: right;
        border-bottom: 1px solid rgba(255, 255, 255, 0.08);
      }
      th:nth-child(2),
      td:nth-child(2) {
        text-align: left;
      }
      tbody tr.row {
        cursor: pointer;
      }
      tbody tr.open,
      tbody tr.row:hover {
        background: rgba(255, 255, 255, 0.05);
      }
      tr.mine td {
        color: var(--gold);
      }
    }
    .en-lines {
      list-style: none;
      margin: 0.3rem 0 0.6rem;
      padding: 0;
      li {
        display: grid;
        grid-template-columns: 4.5rem 1.5rem minmax(0, 1fr) 3.5rem;
        gap: 0.2rem 0.5rem;
        padding: 0.25rem 0;
        border-bottom: 1px solid rgba(255, 255, 255, 0.05);
      }
      .calc {
        grid-column: 3 / 5;
        opacity: 0.75;
      }
      .pts {
        text-align: right;
        font-weight: 700;
      }
    }
    @media (max-width: 640px) {
      .en-table .cat {
        display: none;
      }
    }
  `,
  template: `
    <div class="honor">
      <h1 class="honor-title"><img class="honor-top" src="/honneur-haut.webp" [alt]="'Le tableau d’honneur' | t" width="1536" height="190" /></h1>
      <div class="honor-body">
        @if (data(); as d) {
          @if (me(); as m) {
            <div class="en-me">
              <span class="en-total">{{ '{n} pts' | t: { n: n(m.total) } }}</span>
              <span><b>{{ ordinal(m.rank) }}</b> {{ 'sur {n}' | t: { n: d.members.length } }}</span>
              <span class="muted">🎁 {{ n(m.items) }} · 💰 {{ n(m.gold) }} · 🔨 {{ n(m.crafts) }} · 🧭 {{ n(m.follow) }}</span>
            </div>
          } @else {
            <p class="muted">
              {{ period() === 'month' ? ('Tu n’as pas encore de points ce mois-ci : aide la guilde, ça compte !' | t) : ('Tu n’as pas encore de points : aide la guilde, ça compte !' | t) }}
            </p>
          }
        }

        <div class="en-head">
          <div class="tabs">
            <button type="button" [class.active]="period() === 'all'" (click)="setPeriod('all')">{{ 'Depuis toujours' | t }}</button>
            <button type="button" [class.active]="period() === 'month'" (click)="setPeriod('month')">{{ 'Mois en cours' | t }}</button>
          </div>
        </div>

        @if (data(); as d) {
          @if (d.members.length) {
            <table class="en-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>{{ 'Membre' | t }}</th>
                  <th class="cat" [title]="'Objets donnés' | t">🎁</th>
                  <th class="cat" [title]="'Or à la banque' | t">💰</th>
                  <th class="cat" [title]="'Fabrications' | t">🔨</th>
                  <th class="cat" [title]="'Suivi : reçu moins donné' | t">🧭</th>
                  <th>{{ 'Total' | t }}</th>
                </tr>
              </thead>
              <tbody>
                @for (m of d.members; track m.userId) {
                  <tr class="row" [class.open]="open() === m.userId" [class.mine]="m.userId === session.userId()" (click)="toggle(m)">
                    <td>@if (m.rank <= 3) {<span class="medal">{{ medals[m.rank - 1] }}</span>} @else {{{ m.rank }}}</td>
                    <td>{{ m.name }}</td>
                    <td class="cat" [title]="capTitle(m, 'items')">{{ n(m.items) }}{{ m.capped.includes('items') ? ' ⛔' : '' }}</td>
                    <td class="cat" [title]="capTitle(m, 'gold')">{{ n(m.gold) }}{{ m.capped.includes('gold') ? ' ⛔' : '' }}</td>
                    <td class="cat" [title]="capTitle(m, 'crafts')">{{ n(m.crafts) }}{{ m.capped.includes('crafts') ? ' ⛔' : '' }}</td>
                    <td class="cat">{{ n(m.follow) }}</td>
                    <td [class.refused]="m.total < 0"><b>{{ n(m.total) }}</b></td>
                  </tr>
                  @if (open() === m.userId) {
                    <tr>
                      <td colspan="7" style="text-align: left">
                        <ul class="en-lines small">
                          @for (l of m.lines; track $index) {
                            <li>
                              <span class="muted">{{ l.at | date: 'dd/MM/yy' }}</span>
                              <span>{{ cat(l.cat) }}</span>
                              <span>{{ l.text }}</span>
                              <span class="pts">{{ n(l.points) }}</span>
                              <span class="calc">{{ l.calc }}</span>
                            </li>
                          } @empty {
                            <li class="muted">{{ 'Rien sur cette période.' | t }}</li>
                          }
                        </ul>
                      </td>
                    </tr>
                  }
                }
              </tbody>
            </table>
            <p class="muted small">{{ 'Clique sur un membre pour voir le détail de ses points. ⛔ : plafonné.' | t }}</p>
          } @else {
            <p class="muted">{{ 'Rien à compter sur cette période.' | t }}</p>
          }
        } @else if (error(); as e) {
          <p class="refused">❌ {{ e }}</p>
        } @else {
          <p class="center muted">{{ 'Calcul…' | t }}</p>
        }
      </div>
    </div>

    <section class="tooltip">
        <h2>{{ 'Comment ça marche' | t }}</h2>
        <ul class="small">
          <li>🎁 <b>{{ 'Objets donnés' | t }}</b> {{ 'aux demandes de la guilde : selon leur qualité et la quantité, et l’effort qu’ils représentent (niveau de l’objet comparé au tien). Un don « Pas reçu » ne compte pas.' | t }}</li>
          <li>💰 <b>{{ 'Or à la banque' | t }}</b>{{ ' : dépôts moins retraits, chaque pièce compte plus à bas niveau. Les objets déposés ou retirés comptent pour une part de leur prix à l’hôtel des ventes. Un retrait fait baisser le score.' | t }}</li>
          <li>🔨 <b>{{ 'Fabrications' | t }}</b>{{ ' : chaque commande reçue par l’acheteur.' | t }}</li>
          <li>🧭 <b>{{ 'Suivi' | t }}</b>{{ ' : suivre quelqu’un en /follow lui donne une partie de tes points, de plus en plus vite. Ça coûte !' | t }}</li>
          <li>⛔ <b>{{ 'Plafonds' | t }}</b>{{ ' : une seule catégorie ne peut pas tout faire, varie les façons d’aider.' | t }}</li>
          <li>{{ 'Rien ne compte entre les persos d’un même compte, et un perso relié à personne ne compte pas.' | t }}</li>
        </ul>
        <p class="small">
          {{ 'Le score peut baisser, et même devenir négatif. Sur Discord,' | t }} <b>/entraide</b>
          {{ 'te donne ton score et ton palier.' | t }}
        </p>
    </section>
  `,
})
export class EntraidePage {
  private api = inject(ApiService);
  protected session = inject(SessionService);

  protected period = signal<'all' | 'month'>('all');
  protected data = signal<HelpScore | null>(null);
  protected error = signal<string | null>(null);
  protected open = signal<string | null>(null);
  protected readonly medals = ['🥇', '🥈', '🥉'];
  protected me = computed(() => this.data()?.members.find((m) => m.userId === this.session.userId()) ?? null);

  constructor() {
    this.load();
  }

  protected setPeriod(p: 'all' | 'month') {
    if (p === this.period()) return;
    this.period.set(p);
    this.load();
  }

  private async load() {
    this.data.set(null);
    this.error.set(null);
    try {
      this.data.set(await this.api.helpScore(this.period()));
    } catch (err) {
      this.error.set(errorText(err));
    }
  }

  protected toggle(m: HelpScoreMember) {
    this.open.set(this.open() === m.userId ? null : m.userId);
  }

  protected n(v: number) {
    return (Math.round(v * 10) / 10).toLocaleString(locale());
  }

  // 1er, 2e… / 1st, 2nd…
  protected ordinal(rank: number) {
    if (currentLang() === 'fr') return rank === 1 ? '1er' : `${rank}e`;
    const suffix: Record<string, string> = { one: 'st', two: 'nd', few: 'rd', other: 'th' };
    return `${rank}${suffix[new Intl.PluralRules('en-GB', { type: 'ordinal' }).select(rank)]}`;
  }

  protected cat(c: string) {
    return CATS[c] ?? '';
  }

  protected capTitle(m: HelpScoreMember, c: 'items' | 'gold' | 'crafts') {
    return m.capped.includes(c)
      ? t('Plafonné : la catégorie {cat} ne peut pas dépasser une part du score', { cat: t(CAT_NAMES[c]) })
      : '';
  }
}
