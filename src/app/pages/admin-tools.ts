import { DatePipe } from '@angular/common';
import { Component, DestroyRef, inject, output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ApiService, errorText } from '../core/api.service';
import { AdminReleaseEntry, AdminTools } from '../core/models';
import { ToastService } from '../core/toast.service';
import { t, TPipe } from '../core/i18n';

// 🛠️ Outils tab of /admin (pages/admin.ts): companion filters, professions board, recipes, Wowhead
// cache, update announcements, channel tests, redraw and purge (the Discord dashboard's 🛠️ Outils).
@Component({
  selector: 'app-admin-tools',
  imports: [DatePipe, FormsModule, TPipe],
  template: `
    @if (tools(); as t) {
      <div class="admin-grid">
        <section class="tooltip admin-card">
          <h2>{{ '🎯 Filtres du compagnon' | t }}</h2>
          <label class="field">
            {{ 'Guilde (vide : toutes)' | t }}
            <input [(ngModel)]="guild" maxlength="60" [placeholder]="'ex. Bagarre club' | t" />
          </label>
          <label class="field">
            {{ 'Royaume, début du nom (vide : tous)' | t }}
            <input [(ngModel)]="realm" maxlength="60" />
          </label>
          <div class="admin-actions">
            <button type="button" class="btn gold" (click)="saveFilters()">{{ 'Enregistrer' | t }}</button>
          </div>
          <p class="muted small">
            {{ 'Avec une guilde, seuls ses événements (ou ceux sans guilde) sont acceptés, et un officier fait' | t }}
            <code>/wos code</code> {{ 'une fois pour tous.' | t }}
          </p>
        </section>

        <section class="tooltip admin-card">
          <h2>{{ '📖 Recettes et 🖼️ Wowhead' | t }}</h2>
          <p>
            @if (t.recipes; as r) {
              {{ 'WoW Forever {build} · {recipes} recettes, {items} objets' | t: { build: r.build, recipes: r.recipes, items: r.items } }}
              @if (r.importedAt) {
                <span class="muted small">{{ '(importées le {date})' | t: { date: (r.importedAt * 1000 | date: 'd MMM, HH:mm') } }}</span>
              }
              @if (t.recipesSeen !== undefined) {
                <br /><span class="muted small">{{ '{n} recette(s) déjà vue(s) chez les joueurs' | t: { n: t.recipesSeen } }}</span>
              }
            } @else {
              {{ '❌ pas encore importées' | t }}
            }
          </p>
          <p>
            @if (t.wowhead; as w) {
              {{ 'Cache Wowhead : {cached}/{total} infos' | t: { cached: w.cached, total: w.total } }}
              {{ w.warming ? ('· ⏳ remplissage en cours' | t) : w.cached >= w.total ? ('· ✅ complet' | t) : '' }}
              @if (w.parts; as p) {
                <br />
                <span class="muted">
                  {{ 'objets' | t }} {{ p.items.cached }}/{{ p.items.total }} · {{ 'enchantements' | t }} {{ p.spells.cached }}/{{ p.spells.total }} ·
                  {{ 'patrons' | t }} {{ p.patterns.cached }}/{{ p.patterns.total }} · {{ 'PNJ' | t }} {{ p.npcs.cached }}/{{ p.npcs.total }}
                </span>
              }
            }
          </p>
          <div class="admin-actions">
            <button type="button" class="btn ghost" [disabled]="t.importing" (click)="recipes()">
              {{ t.importing ? ('⏳ Import en cours…' | t) : ('⬇️ Mettre à jour les recettes' | t) }}
            </button>
            <button type="button" class="btn ghost" [disabled]="!t.recipes || t.wowhead?.warming" (click)="wowhead()">
              {{ '▶️ Relancer Wowhead' | t }}
            </button>
          </div>
        </section>

        <section class="tooltip admin-card wide">
          <h2>{{ '⚒️ Carte des métiers' | t }}</h2>
          <div class="admin-board">
            @for (b of t.blocks; track b.key) {
              <fieldset>
                <legend>{{ b.title }}</legend>
                @for (p of b.skills; track p.skill) {
                  <label><input type="checkbox" [checked]="!hidden().has(p.skill)" (change)="toggleSkill(p.skill)" /> {{ p.name }}</label>
                }
                <label class="field small">
                  {{ 'Niveau minimum' | t }}
                  <input type="number" min="0" max="450" [(ngModel)]="minLevel[b.key]" />
                </label>
              </fieldset>
            }
          </div>
          <div class="admin-actions">
            <label><input type="radio" name="per-player" [checked]="!onePerPlayer" (change)="onePerPlayer = false" /> {{ 'Tous les persos' | t }}</label>
            <label><input type="radio" name="per-player" [checked]="onePerPlayer" (change)="onePerPlayer = true" /> {{ '1 perso par joueur' | t }}</label>
            <label>
              {{ 'Artisans par page' | t }}
              <select [(ngModel)]="perPage">
                @for (n of t.perPageChoices; track n) {
                  <option [ngValue]="n">{{ n }}</option>
                }
              </select>
            </label>
            <span class="grow"></span>
            <button type="button" class="btn gold" (click)="saveBoard()">{{ 'Enregistrer la carte' | t }}</button>
          </div>
        </section>

        <section class="tooltip admin-card wide">
          <h2>{{ '📢 Annonces des mises à jour' | t }}</h2>
          <p>
            {{ 'Salon :' | t }} {{ t.releases.channelId ? ('lié (🔗 Salons)' | t) : ('❌ non lié (🔗 Salons)' | t) }} ·
            {{ 'Dernière :' | t }}
            @if (t.releases.last; as l) {
              <b>{{ l.title }}</b> · <span class="muted small">{{ l.at | date: 'd MMM, HH:mm' }}</span>
            } @else {
              {{ 'aucune' | t }}
            }
          </p>
          @for (p of t.releases.pending; track p.title) {
            <p class="small" [class.bad]="p.stale">
              {{ '⏳ en attente :' | t }} <b>{{ p.title }}</b> ({{ p.missing.join(', ') || ('prête' | t) }}){{ p.stale ? ' · ' + ('plus de 24 h : pas d’annonce automatique' | t) : '' }}
            </p>
          }
          @if (t.releases.error) {
            <p class="bad small">{{ '⚠️ notes illisibles : {error}' | t: { error: t.releases.error } }}</p>
          }
          <div class="admin-actions">
            <label>
              Mention
              <select [ngModel]="t.releases.mention" (ngModelChange)="setMention($event)">
                @for (m of mentionKeys(t); track m) {
                  <option [value]="m">{{ t.releases.mentions[m] }}</option>
                }
              </select>
            </label>
            <button type="button" class="btn ghost" (click)="loadReleases()">{{ '📋 Voir les annonces' | t }}</button>
          </div>
          @if (releases(); as list) {
            @for (e of list; track e.key) {
              <article class="admin-release">
                <div class="admin-release-head">
                  <b>{{ e.title }}</b>
                  <span class="small" [class.good]="e.ready" [class.bad]="!e.ready">
                    {{ e.ready ? ('✅ prête' | t) : '⏳ ' + e.missing.join(', ') }}
                  </span>
                  @if (e.announced) {
                    <span class="muted small">{{ '· déjà annoncée' | t }}</span>
                  }
                  <span class="grow"></span>
                  <button type="button" class="btn ghost" (click)="openRelease.set(openRelease() === e.key ? null : e.key)">
                    {{ openRelease() === e.key ? ('Masquer' | t) : ('Aperçu' | t) }}
                  </button>
                  <button type="button" class="btn gold" (click)="publish(e)">{{ '📢 Publier' | t }}</button>
                </div>
                @if (openRelease() === e.key) {
                  <pre class="admin-pre">{{ e.body }}</pre>
                }
              </article>
            } @empty {
              <p class="muted">{{ 'Aucune entrée dans docs/annonces.md.' | t }}</p>
            }
          }
        </section>

        <section class="tooltip admin-card wide">
          <h2>{{ '🧪 Salons et tableaux' | t }}</h2>
          <div class="admin-actions">
            <button type="button" class="btn ghost" (click)="test()">{{ '🧪 Tester les salons' | t }}</button>
            <button type="button" class="btn ghost" (click)="redraw()">{{ '♻️ Redessiner les tableaux' | t }}</button>
            <button type="button" class="btn danger" (click)="purge()">{{ '🗑️ Vider le salon battletags' | t }}</button>
          </div>
          <p class="muted small">
            {{ '🧪 une carte TEST dans chaque salon Wall of Shame lié (supprimée après 1 minute, ne compte pas)' | t }}
            · {{ '♻️ battletags, classement, métiers, activités et tableau de bord redessinés sur place' | t }}
            · {{ '🗑️ tous les messages du salon des battletags supprimés, bannière et tableau repostés.' | t }}
          </p>
          @if (testLines(); as lines) {
            <ul class="small">
              @for (l of lines; track $index) {
                <li>{{ l }}</li>
              }
            </ul>
          }
        </section>
      </div>
    } @else {
      <p class="center muted">{{ 'Chargement…' | t }}</p>
    }
  `,
})
export class AdminToolsComponent {
  private api = inject(ApiService);
  private toast = inject(ToastService);
  readonly changed = output<void>();

  readonly tools = signal<AdminTools | null>(null);
  readonly hidden = signal(new Set<number>());
  readonly releases = signal<AdminReleaseEntry[] | null>(null);
  readonly openRelease = signal<string | null>(null);
  readonly testLines = signal<string[] | null>(null);
  guild = '';
  realm = '';
  onePerPlayer = false;
  perPage = 6;
  minLevel: Record<string, number> = {};
  private polling: ReturnType<typeof setTimeout> | null = null;

  constructor() {
    this.load(true);
    inject(DestroyRef).onDestroy(() => this.polling && clearTimeout(this.polling));
  }

  async load(fillForms = false) {
    try {
      const t = await this.api.adminTools();
      this.tools.set(t);
      if (fillForms) {
        this.guild = t.filters.guild ?? '';
        this.realm = t.filters.realm ?? '';
        this.hidden.set(new Set(t.board.hidden));
        this.onePerPlayer = t.board.onePerPlayer;
        this.perPage = t.board.perPage;
        this.minLevel = { ...t.board.minLevel };
      }
      // recipes import / Wowhead cache running: check again in a few seconds
      if (this.polling) clearTimeout(this.polling);
      if (t.importing || t.wowhead?.warming) this.polling = setTimeout(() => this.load(), 5000);
    } catch (err) {
      this.toast.error(`❌ ${errorText(err)}`);
    }
  }

  mentionKeys(t: AdminTools) {
    return Object.keys(t.releases.mentions);
  }

  private async run(action: () => Promise<string>) {
    try {
      this.toast.ok(await action());
      await this.load();
      this.changed.emit();
    } catch (err) {
      this.toast.error(`❌ ${errorText(err)}`);
    }
  }

  saveFilters() {
    return this.run(async () => {
      await this.api.adminTool('filters', { guild: this.guild, realm: this.realm });
      return t('✅ Filtres du compagnon enregistrés.');
    });
  }

  toggleSkill(skill: number) {
    this.hidden.update((s) => {
      const next = new Set(s);
      if (!next.delete(skill)) next.add(skill);
      return next;
    });
  }

  saveBoard() {
    return this.run(async () => {
      const r = await this.api.adminTool<{ summary: string }>('board', {
        hidden: [...this.hidden()],
        onePerPlayer: this.onePerPlayer,
        perPage: this.perPage,
        minLevel: this.minLevel,
      });
      return t('✅ Carte des métiers : {summary}.', { summary: r.summary });
    });
  }

  recipes() {
    if (!confirm(t('Réimporter les recettes de WoW Forever ? Quelques dizaines de secondes ; la carte des métiers est redessinée.'))) return;
    return this.run(async () => {
      await this.api.adminTool('recipes');
      return t('⬇️ Import lancé : la carte se met à jour toute seule.');
    });
  }

  wowhead() {
    return this.run(async () => {
      const r = await this.api.adminTool<{ left: number }>('wowhead');
      return t('▶️ Cache Wowhead relancé ({n} info(s) à récupérer).', { n: r.left });
    });
  }

  async setMention(mention: string) {
    await this.run(async () => {
      await this.api.adminSetMention(mention);
      return t('✅ Mention des annonces enregistrée.');
    });
  }

  async loadReleases() {
    try {
      this.releases.set(await this.api.adminReleases());
    } catch (err) {
      this.toast.error(`❌ ${errorText(err)}`);
    }
  }

  async publish(e: AdminReleaseEntry) {
    const warn = [e.announced ? t('Elle a déjà été annoncée.') : '', e.ready ? '' : t('Pas prête : {missing}.', { missing: e.missing.join(', ') })]
      .filter(Boolean)
      .join(' ');
    if (!confirm(t('Publier « {title} » dans le salon des annonces ?', { title: e.title }) + (warn ? '\n\n⚠️ ' + warn : ''))) return;
    await this.run(async () => {
      const r = await this.api.adminPublishRelease(e.key);
      await this.loadReleases();
      return r.channel
        ? t('📢 {title} publiée dans #{channel}.', { title: r.title, channel: r.channel })
        : t('📢 {title} publiée.', { title: r.title });
    });
  }

  async test() {
    try {
      const r = await this.api.adminTool<{ lines: string[] }>('test');
      this.testLines.set(r.lines);
    } catch (err) {
      this.toast.error(`❌ ${errorText(err)}`);
    }
  }

  redraw() {
    return this.run(async () => {
      await this.api.adminTool('redraw');
      return t('♻️ Tableaux redessinés.');
    });
  }

  purge() {
    if (!confirm(t('Vider le salon des battletags ? Tous ses messages sont supprimés (même épinglés), les messages privés du bot fermés, puis la bannière et le tableau repostés. Les battletags enregistrés ne sont pas touchés.'))) return;
    return this.run(async () => {
      const r = await this.api.adminTool<{ removed: number; channel: string }>('purge');
      return t('🗑️ {n} message(s) supprimé(s) dans #{channel}, tableau reposté.', { n: r.removed, channel: r.channel });
    });
  }
}
