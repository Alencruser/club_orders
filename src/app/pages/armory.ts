import { Component, DestroyRef, ViewContainerRef, computed, inject, signal } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ApiService, errorText } from '../core/api.service';
import {
  ArmoryDetail,
  ArmoryGear,
  ArmoryItem,
  ArmoryList,
  ArmoryRow,
  ArmoryTalent,
  TextPiece,
} from '../core/models';
import { CLASS_NAMES, classColor } from '../shared/ui';
import { liveRefresh } from '../shared/guild-ui';
import { LocalImgPipe, TPipe, locale, t, tk } from '../core/i18n';

// Armurerie: every character of the guild, highest level first; a click opens a large window with the
// character sheet (gear around, stats of the game by class) and the talents. Data sent by the addon
// (Armory.lua) through the companion; members of the Discord server only (the bot checks the session).

type Line = { left: TextPiece[]; right: TextPiece[] };
type Block = { title: string; rows: [string, string, string?][] }; // label, value, green bonus

const SLOT_NAMES: Record<number, string> = {
  1: tk('Tête'),
  2: tk('Cou'),
  3: tk('Épaules'),
  4: tk('Chemise'),
  5: tk('Torse'),
  6: tk('Taille'),
  7: tk('Jambes'),
  8: tk('Pieds'),
  9: tk('Poignets'),
  10: tk('Mains'),
  11: tk('Doigt'),
  12: tk('Doigt'),
  13: tk('Bijou'),
  14: tk('Bijou'),
  15: tk('Dos'),
  16: tk('Main droite'),
  17: tk('Main gauche'),
  18: tk('À distance'),
  19: tk('Tabard'),
};
const LEFT = [1, 2, 3, 15, 5, 4, 19, 9];
const RIGHT = [10, 6, 7, 8, 11, 12, 13, 14];
const WEAPONS = [16, 17, 18];
const CLASS_ICONS: Record<string, string> = {
  WARRIOR: 'classicon_warrior',
  PALADIN: 'classicon_paladin',
  HUNTER: 'classicon_hunter',
  ROGUE: 'classicon_rogue',
  PRIEST: 'classicon_priest',
  SHAMAN: 'classicon_shaman',
  MAGE: 'classicon_mage',
  WARLOCK: 'classicon_warlock',
  DRUID: 'classicon_druid',
};
// Stat blocks shown first, by class (hybrids get two); the others behind « Tout afficher »
type BlockKey = 'melee' | 'ranged' | 'spell' | 'heal' | 'defense';
const FIRST: Record<string, BlockKey[]> = {
  WARRIOR: ['melee', 'defense'],
  ROGUE: ['melee', 'defense'],
  HUNTER: ['ranged', 'melee'],
  MAGE: ['spell', 'defense'],
  WARLOCK: ['spell', 'defense'],
  PRIEST: ['heal', 'defense'],
  PALADIN: ['melee', 'heal'],
  DRUID: ['melee', 'heal'],
  SHAMAN: ['spell', 'melee'],
};
const ALL: BlockKey[] = ['melee', 'ranged', 'spell', 'defense'];
const POWER: Record<number, string> = { 0: tk('Mana'), 1: tk('Rage'), 3: tk('Énergie') };
const BANDS = [
  { key: '', label: tk('Tous'), lo: 0, hi: 999 },
  { key: '50', label: tk('50 et plus'), lo: 50, hi: 999 },
  { key: '40', label: tk('40 à 49'), lo: 40, hi: 49 },
  { key: '20', label: tk('20 à 39'), lo: 20, hi: 39 },
  { key: '1', label: tk('1 à 19'), lo: 1, hi: 19 },
];

const nf = (v: number | undefined, digits = 0) =>
  v === undefined
    ? ''
    : v
        .toLocaleString(locale(), { maximumFractionDigits: digits, minimumFractionDigits: 0 })
        .replace(/\u202f/g, '\u00a0'); // narrow space: missing from the site's font
const pct = (v: number | undefined) => (v === undefined ? '' : t('{n} %', { n: nf(v, 2) }));
const icon = (name: string | null | undefined, size: 'large' | 'medium' = 'large') =>
  `https://wow.zamimg.com/images/wow/icons/${size}/${name || 'inv_misc_questionmark'}.jpg`;

function ago(at: number | null) {
  if (!at) return '';
  const s = Math.max(0, Date.now() / 1000 - at);
  if (s < 3600) return t('il y a {n} min', { n: Math.max(1, Math.round(s / 60)) });
  if (s < 86400) return t('il y a {n} h', { n: Math.round(s / 3600) });
  const d = Math.round(s / 86400);
  return d === 1 ? t('hier') : d < 14 ? t('il y a {n} j', { n: d }) : t('il y a {n} sem.', { n: Math.round(d / 7) });
}

@Component({
  selector: 'app-armory',
  imports: [FormsModule, NgTemplateOutlet, TPipe, LocalImgPipe],
  styleUrls: ['./armory-list.scss', './armory-sheet.scss', './armory-talents.scss'],
  template: `
    <div class="page-head">
      <div>
        <h1 class="page-banner"><img [src]="'/titles/armurerie.webp' | localImg" [alt]="'Armurerie' | t" /></h1>
        <p class="muted small">
          {{ 'Tous les persos de la guilde, du plus haut niveau au plus bas. Clique sur un perso pour ouvrir sa fiche.' | t }}
        </p>
      </div>
    </div>

    @if (error(); as e) {
      <p class="refused">{{ e }}</p>
    }
    @if (list(); as l) {
      <section class="tooltip">
        <div class="arm-filters">
          <label
            >{{ 'Nom' | t }}<input
              id="arm-q"
              type="search"
              [placeholder]="'Chercher un perso' | t"
              [ngModel]="q()"
              (ngModelChange)="q.set($event)"
          /></label>
          <label
            >{{ 'Classe' | t }}
            <select id="arm-class" [ngModel]="cls()" (ngModelChange)="cls.set($event)">
              <option value="">{{ 'Toutes' | t }}</option>
              @for (c of classes; track c[0]) {
                <option [value]="c[0]">{{ c[1] | t }}</option>
              }
            </select>
          </label>
          <label
            >{{ 'Niveau' | t }}
            <select id="arm-band" [ngModel]="band()" (ngModelChange)="band.set($event)">
              @for (b of bands; track b.key) {
                <option [value]="b.key">{{ b.label | t }}</option>
              }
            </select>
          </label>
          <button
            type="button"
            class="btn"
            [class.active]="mine()"
            [attr.aria-pressed]="mine()"
            (click)="mine.set(!mine())"
          >
            {{ 'Mes persos' | t }}
          </button>
        </div>
        <p class="muted small">{{ shown().length === 1 ? ('1 perso' | t) : ('{n} persos' | t: { n: shown().length }) }}</p>
      </section>

      <div class="cards arm-cards">
        @for (c of shown(); track c.key) {
          <article
            class="tooltip card arm-card"
            [class.known]="c.updatedAt"
            [class.unknown]="!c.updatedAt"
            [attr.tabindex]="c.updatedAt ? 0 : null"
            [attr.role]="c.updatedAt ? 'button' : null"
            (click)="c.updatedAt && open(c.key)"
            (keydown.enter)="c.updatedAt && open(c.key)"
          >
            <div class="card-head">
              <img class="arm-crest" [src]="classIcon(c.class)" alt="" />
              <div class="card-title">
                <h3 [style.color]="color(c.class)">{{ c.name }}</h3>
                <p class="soft small">{{ c.race ? c.race + ' · ' : '' }}{{ className(c.class) }}</p>
              </div>
              <span class="arm-level" [title]="'Niveau' | t"><small>{{ 'niv.' | t }}</small>{{ c.level ?? '?' }}</span>
            </div>
            <dl class="arm-facts">
              <dt>{{ 'Spé' | t }}</dt>
              <dd>
                @if (c.spec; as s) {
                  {{ s.name }} <span class="soft">({{ s.split }})</span>
                } @else {
                  —
                }
              </dd>
              <dt>{{ 'iLvl moyen' | t }}</dt>
              <dd>{{ c.ilvl !== null ? fmt(c.ilvl, 1) : '—' }}</dd>
              <dt>{{ 'Membre' | t }}</dt>
              <dd>
                {{ c.member ?? '—' }}
                @if (c.userId && c.userId === l.me) {
                  <span class="me">{{ 'moi' | t }}</span>
                }
              </dd>
            </dl>
            <p class="arm-seen small">
              {{ c.updatedAt ? ('Équipement vu {ago}' | t: { ago: ago(c.updatedAt) }) : ('Équipement inconnu (addon pas encore lancé)' | t) }}
            </p>
          </article>
        } @empty {
          <p class="muted">{{ 'Aucun perso ne correspond.' | t }}</p>
        }
      </div>
    } @else if (!error()) {
      <p class="center muted">{{ 'Chargement…' | t }}</p>
    }

    @if (openKey()) {
      <div class="overlay" (click)="close()">
        <section
          class="tooltip dialog arm-modal"
          (click)="$event.stopPropagation()"
          role="dialog"
          aria-modal="true"
          aria-labelledby="arm-name"
        >
          <div class="arm-head">
            <h2 id="arm-name">{{ detail()?.name ?? rowOf(openKey())?.name }}</h2>
            @if (detail(); as d) {
              <span class="arm-meta"
                >{{ 'Niveau {level}' | t: { level: d.level } }} · {{ className(d.class) }}{{ d.race ? ' ' + d.race : ''
                }}{{ d.spec ? ' · ' + d.spec.name + ' (' + d.spec.split + ')' : ''
                }}{{ d.member ? ' · ' + d.member : '' }}</span
              >
            }
            <button type="button" class="btn ghost arm-close" (click)="close()" [attr.aria-label]="'Fermer' | t">
              ✕
            </button>
          </div>
          <div class="tabs arm-tabs" role="tablist">
            <button
              type="button"
              role="tab"
              [class.active]="tab() === 'sheet'"
              [attr.aria-selected]="tab() === 'sheet'"
              (click)="setTab('sheet')"
            >
              {{ 'Personnage' | t }}
            </button>
            <button
              type="button"
              role="tab"
              [class.active]="tab() === 'talents'"
              [attr.aria-selected]="tab() === 'talents'"
              (click)="setTab('talents')"
            >
              {{ 'Talents' | t }}
            </button>
          </div>

          @if (detailError(); as e) {
            <p class="refused">{{ e }}</p>
          } @else if (detail(); as d) {
            @if (tab() === 'sheet') {
              <div class="sheet">
                @for (s of weapons; track s; let i = $index) {
                  <div class="cell w{{ i }}" [class.mirror]="i === 2">
                    <ng-container *ngTemplateOutlet="slotTpl; context: { $implicit: s }" />
                  </div>
                }
                <div class="crest">
                  <img [src]="classIcon(d.class)" alt="" />
                  <span class="big">{{ d.ilvl !== null ? fmt(d.ilvl, 1) : '—' }}</span>
                  <span class="cap">{{ 'niveau d’objet moyen' | t }}</span>
                </div>
                @for (s of left; track s; let i = $index) {
                  <div class="cell left" [style.--r]="i + 3">
                    <ng-container *ngTemplateOutlet="slotTpl; context: { $implicit: s }" />
                  </div>
                }
                @for (s of right; track s; let i = $index) {
                  <div class="cell right mirror" [style.--r]="i + 3">
                    <ng-container *ngTemplateOutlet="slotTpl; context: { $implicit: s }" />
                  </div>
                }
                <div class="stats">
                  @for (b of firstBlocks(); track b.title) {
                    <section>
                      <h3>{{ b.title }}</h3>
                      <dl>
                        @for (r of b.rows; track r[0]) {
                          <dt>{{ r[0] }}</dt>
                          <dd>
                            {{ r[1] }}
                            @if (r[2]) {
                              <i>({{ r[2] }})</i>
                            }
                          </dd>
                        }
                      </dl>
                    </section>
                  }
                  @if (otherBlocks().length) {
                    <button
                      type="button"
                      class="more"
                      [attr.aria-expanded]="showAll()"
                      (click)="showAll.set(!showAll())"
                    >
                      {{ showAll() ? ('Masquer' | t) : ('Tout afficher ({list})' | t: { list: otherTitles() }) }}
                    </button>
                    @if (showAll()) {
                      @for (b of otherBlocks(); track b.title) {
                        <section>
                          <h3>{{ b.title }}</h3>
                          <dl>
                            @for (r of b.rows; track r[0]) {
                              <dt>{{ r[0] }}</dt>
                              <dd>{{ r[1] }}</dd>
                            }
                          </dl>
                        </section>
                      }
                    }
                  }
                </div>
                <p class="updated">
                  {{
                    'Équipement envoyé par l’addon {ago}. Caractéristiques telles que le jeu les affiche (buffs compris), bonus des objets en vert.'
                      | t: { ago: ago(d.updatedAt) }
                  }}
                </p>
              </div>
            } @else {
              <div class="trees">
                @for (tree of d.talents; track $index) {
                  <div class="tree">
                    <header>
                      <h3>{{ tree.name }}</h3>
                      <span class="pts">{{ tree.points }}</span>
                    </header>
                    <div class="grid">
                      @for (l of links(tree); track $index) {
                        <span
                          class="link"
                          [class.on]="l.on"
                          [class.down]="l.down"
                          [style.left]="l.left"
                          [style.top]="l.top"
                          [style.width]="l.width"
                          [style.height]="l.height"
                        ></span>
                      }
                      @for (cell of grid(tree.talents); track $index) {
                        @if (cell; as t) {
                          <div
                            class="talent"
                            [class.none]="!t.rank"
                            [class.some]="t.rank && t.rank < t.max"
                            [class.max]="t.rank && t.rank === t.max"
                            tabindex="0"
                            [attr.aria-label]="t.name + ' ' + t.rank + '/' + t.max"
                            [style.background-image]="'url(' + talentIcon(t) + ')'"
                            (mouseenter)="tipTalent($event, t)"
                            (focus)="tipTalent($event, t)"
                            (mouseleave)="tip.set(null)"
                            (blur)="tip.set(null)"
                          >
                            <span class="rk">{{ t.rank }}/{{ t.max }}</span>
                          </div>
                        } @else {
                          <span class="spacer"></span>
                        }
                      }
                    </div>
                  </div>
                } @empty {
                  <p class="muted">{{ 'Aucun talent reçu pour ce perso.' | t }}</p>
                }
              </div>
              @if (d.talents.length) {
                <p class="total">{{ split() }} · {{ spent() === 1 ? ('1 point' | t) : ('{n} points' | t: { n: spent() }) }}</p>
              }
            }
          } @else {
            <p class="center muted">{{ 'Chargement…' | t }}</p>
          }
        </section>
      </div>
    }

    <ng-template #slotTpl let-s>
      @if (gearAt(s); as g) {
        <div
          class="slot filled"
          tabindex="0"
          role="button"
          (click)="openObtain(g)"
          (keydown.enter)="openObtain(g)"
          (mouseenter)="tipItem($event, g)"
          (focus)="tipItem($event, g)"
          (mouseleave)="tip.set(null)"
          (blur)="tip.set(null)"
        >
          <span
            class="ic qb{{ quality(g) }}"
            [style.background-image]="'url(' + itemIcon(g) + ')'"
          ></span>
          <span class="txt">
            <span class="nm q{{ quality(g) }}" style="display: block">{{
              item(g)?.name ?? ('Objet {id}' | t: { id: g.item })
            }}</span>
            <span class="il" style="display: block"
              >{{ slotName(s) }} · {{ 'niveau d’objet {n}' | t: { n: g.ilvl || item(g)?.ilvl || '?' } }}</span
            >
            @if (item(g)?.enchant; as en) {
              <span class="en" style="display: block">{{ en }}</span>
            }
          </span>
        </div>
      } @else {
        <div class="slot empty">
          <span class="ic"></span>
          <span class="txt"
            ><span class="nm">{{ '{slot} : vide' | t: { slot: slotName(s) } }}</span></span
          >
        </div>
      }
    </ng-template>

    @if (tip(); as t) {
      <div class="wtip" [style.left.px]="t.x" [style.top.px]="t.y">
        @for (l of t.lines; track $index) {
          <div class="tt-line">
            <span>
              @for (p of l.left; track $index) {
                <span class="{{ p.cls }}">{{ p.text }}</span>
              }
            </span>
            @if (l.right.length) {
              <span>
                @for (p of l.right; track $index) {
                  <span class="{{ p.cls }}">{{ p.text }}</span>
                }
              </span>
            }
          </div>
        }
        @for (x of t.extra; track $index) {
          <div [class]="x[1]">{{ x[0] }}</div>
        }
      </div>
    }
  `,
})
export class ArmoryPage {
  private api = inject(ApiService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private vcr = inject(ViewContainerRef);
  private obtainOpen = false;

  readonly list = signal<ArmoryList | null>(null);
  readonly error = signal<string | null>(null);
  readonly q = signal('');
  readonly cls = signal('');
  readonly band = signal('');
  readonly mine = signal(false);
  readonly openKey = signal<string | null>(null);
  readonly detail = signal<ArmoryDetail | null>(null);
  readonly detailError = signal<string | null>(null);
  readonly tab = signal<'sheet' | 'talents'>('sheet');
  readonly showAll = signal(false);
  readonly tip = signal<{ x: number; y: number; lines: Line[]; extra: [string, string][] } | null>(
    null,
  );

  readonly classes = Object.entries(CLASS_NAMES);
  readonly bands = BANDS;
  readonly left = LEFT;
  readonly right = RIGHT;
  readonly weapons = WEAPONS;
  readonly fmt = nf;
  readonly ago = ago;
  readonly color = classColor;
  private retry: ReturnType<typeof setTimeout> | null = null;
  private tries = 0;

  readonly shown = computed(() => {
    const l = this.list();
    if (!l) return [];
    const q = this.q().trim().toLowerCase();
    const band = BANDS.find((b) => b.key === this.band()) ?? BANDS[0];
    return l.characters.filter(
      (c) =>
        (!q || c.name.toLowerCase().includes(q)) &&
        (!this.cls() || c.class === this.cls()) &&
        (c.level ?? 0) >= band.lo &&
        (c.level ?? 0) <= band.hi &&
        (!this.mine() || c.userId === l.me),
    );
  });

  readonly blocks = computed(() => this.buildBlocks(this.detail()));
  readonly firstBlocks = computed(() => {
    const d = this.detail();
    const b = this.blocks();
    if (!d) return [];
    const first = FIRST[d.class ?? ''] ?? ['melee', 'defense'];
    return [b['attrs'], ...first.map((k) => b[k])].filter((x): x is Block =>
      Boolean(x?.rows.length),
    );
  });
  readonly otherBlocks = computed(() => {
    const d = this.detail();
    if (!d) return [];
    const first = FIRST[d.class ?? ''] ?? ['melee', 'defense'];
    const spellShown = first.includes('spell') || first.includes('heal');
    return ALL.filter((k) => !first.includes(k) && !(k === 'spell' && spellShown))
      .map((k) => this.blocks()[k])
      .filter((x): x is Block => Boolean(x?.rows.length));
  });
  readonly otherTitles = computed(() =>
    this.otherBlocks()
      .map((b) => b.title)
      .join(', '),
  );
  readonly spent = computed(() => (this.detail()?.talents ?? []).reduce((s, t) => s + t.points, 0));
  readonly split = computed(() => (this.detail()?.talents ?? []).map((t) => t.points).join(' / '));

  constructor() {
    this.load();
    liveRefresh('armory', () => this.load());
    // ?perso=<key>: the window opens on that character (a link shared on Discord)
    const sub = this.route.queryParamMap.subscribe((p) => {
      const key = p.get('perso');
      if (key && key !== this.openKey()) this.show(key);
      if (!key && this.openKey()) this.reset();
    });
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && this.openKey() && !this.obtainOpen) this.close(); // Escape closes the Obtention first
    };
    document.addEventListener('keydown', onKey);
    inject(DestroyRef).onDestroy(() => {
      sub.unsubscribe();
      document.removeEventListener('keydown', onKey);
      if (this.retry) clearTimeout(this.retry);
    });
  }

  load() {
    this.api
      .armory()
      .then((l) => {
        this.list.set(l);
        this.error.set(null);
      })
      .catch((err) => this.error.set(t('Armurerie indisponible : {error}', { error: errorText(err) })));
  }

  open(key: string) {
    this.router.navigate([], { queryParams: { perso: key }, queryParamsHandling: 'merge' });
  }
  close() {
    this.router.navigate([], { queryParams: { perso: null }, queryParamsHandling: 'merge' });
  }
  private reset() {
    this.openKey.set(null);
    this.detail.set(null);
    this.tip.set(null);
    if (this.retry) clearTimeout(this.retry);
  }
  private show(key: string) {
    this.reset();
    this.openKey.set(key);
    this.tab.set('sheet');
    this.showAll.set(false);
    this.detailError.set(null);
    this.tries = 0;
    this.fetchDetail(key);
  }
  // Tooltips Wowhead has not given yet: asked again a few seconds later
  private fetchDetail(key: string) {
    this.api
      .armoryCharacter(key)
      .then((d) => {
        if (this.openKey() !== key) return;
        this.detail.set(d);
        if (d.missing.length && this.tries++ < 6)
          this.retry = setTimeout(() => this.fetchDetail(key), 3000);
      })
      .catch((err) => {
        if (this.openKey() === key) this.detailError.set(t('Fiche indisponible : {error}', { error: errorText(err) }));
      });
  }
  setTab(t: 'sheet' | 'talents') {
    this.tab.set(t);
    this.tip.set(null);
  }

  rowOf(key: string | null): ArmoryRow | undefined {
    return this.list()?.characters.find((c) => c.key === key);
  }
  className(cls: string | null) {
    return t((cls && CLASS_NAMES[cls]) || 'Classe inconnue');
  }
  classIcon(cls: string | null) {
    return icon(CLASS_ICONS[cls ?? ''] ?? 'inv_misc_questionmark', 'medium');
  }
  slotName(s: number) {
    const name = SLOT_NAMES[s];
    return name ? t(name) : name;
  }
  gearAt(s: number) {
    return this.detail()?.gear.find((g) => g.slot === s) ?? null;
  }
  item(g: ArmoryGear): ArmoryItem | undefined {
    return this.detail()?.items[`${g.item}:${g.enchant || 0}:${g.suffix || 0}`];
  }
  quality(g: ArmoryGear) {
    return g.quality ?? this.item(g)?.quality ?? 1;
  }
  itemIcon(g: ArmoryGear) {
    return icon(this.item(g)?.icon);
  }
  talentIcon(t: ArmoryTalent) {
    return icon(t.spell ? this.detail()?.spells[t.spell]?.icon : null, 'medium');
  }

  // « 📍 Obtention » of the item (same window as the Grimoire's, loaded on the first click): drops, vendors,
  // quests, and the guild's artisans who can make it
  async openObtain(g: ArmoryGear) {
    this.tip.set(null);
    const { ObtainDialogComponent } = await import('../shared/obtain-dialog');
    const craft = this.detail()?.craftable[g.item];
    const ref = this.vcr.createComponent(ObtainDialogComponent);
    ref.setInput('item', {
      id: g.item,
      name: this.item(g)?.name ?? t('Objet {id}', { id: g.item }),
      craft: craft ?? null,
    });
    this.obtainOpen = true;
    ref.instance.closed.subscribe(() => {
      ref.destroy();
      setTimeout(() => (this.obtainOpen = false)); // after this Escape has reached every listener
    });
  }

  // Talents on the game's grid: 4 columns, a row per tier (empty cells: null)
  grid(talents: ArmoryTalent[]) {
    const rows = Math.max(1, ...talents.map((t) => t.tier));
    const cells: (ArmoryTalent | null)[] = Array(rows * 4).fill(null);
    for (const t of talents) {
      const i = (t.tier - 1) * 4 + (t.column - 1);
      if (i >= 0 && i < cells.length) cells[i] = t;
    }
    return cells;
  }

  // The game's lines between talents, under the icons: straight down in a column, or across a row (cells 44 px,
  // rows 12 px apart, 4 equal columns). Gold when the talent it leads to has points.
  links(tree: ArmoryDetail['talents'][number]) {
    const ROW = 56;
    const x = (col: number) => `${((col - 0.5) / 4) * 100}%`;
    const out: { left: string; top: string; width: string; height: string; on: boolean; down: boolean }[] = [];
    for (const { from, to } of tree.links ?? []) {
      const target = tree.talents.find((t) => t.tier === to[0] && t.column === to[1]);
      const on = Boolean(target?.rank);
      const [a, b] = from[1] < to[1] ? [from[1], to[1]] : [to[1], from[1]];
      if (from[1] === to[1] && to[0] > from[0]) {
        out.push({
          left: `calc(${x(from[1])} - 2px)`,
          top: `${(from[0] - 1) * ROW + 44}px`,
          width: '4px',
          height: `${(to[0] - from[0]) * ROW - 50}px`,
          on,
          down: true,
        });
      } else if (from[0] === to[0]) {
        out.push({
          left: `calc(${x(a)} + 22px)`,
          top: `${(from[0] - 1) * ROW + 20}px`,
          width: `calc(${x(b)} - ${x(a)} - 44px)`,
          height: '4px',
          on,
          down: false,
        });
      } else {
        // across to the target's column on the source's row, then down to the target
        out.push({
          left: from[1] < to[1] ? `calc(${x(a)} + 22px)` : x(a),
          top: `${(from[0] - 1) * ROW + 20}px`,
          width: `calc(${x(b)} - ${x(a)} - 22px)`,
          height: '4px',
          on,
          down: false,
        });
        out.push({
          left: `calc(${x(to[1])} - 2px)`,
          top: `${(from[0] - 1) * ROW + 20}px`,
          width: '4px',
          height: `${(to[0] - from[0]) * ROW - 26}px`,
          on,
          down: true,
        });
      }
    }
    return out;
  }

  private place(e: Event, lines: Line[], extra: [string, string][]) {
    const r = (e.currentTarget as HTMLElement).getBoundingClientRect();
    const w = 330;
    let x = r.right + 10;
    if (x + w > window.innerWidth - 8) x = Math.max(8, r.left - w - 10);
    const y = Math.max(8, Math.min(r.top, window.innerHeight - 320));
    this.tip.set({ x, y, lines, extra });
  }
  tipItem(e: Event, g: ArmoryGear) {
    const it = this.item(g);
    const lines: Line[] = it?.lines ?? [
      { left: [{ text: t('Objet {id}', { id: g.item }), cls: 'b' }], right: [] },
      { left: [{ text: t('Infobulle en chargement…'), cls: 'q0' }], right: [] },
    ];
    const extra: [string, string][] = [];
    const craft = this.detail()?.craftable[g.item];
    if (craft?.artisans.length) {
      const who = craft.artisans.slice(0, 3).join(', ') + (craft.artisans.length > 3 ? '…' : '');
      extra.push([
        t('Fabricable dans la guilde : {profession} ({who})', { profession: craft.profession ?? t('métier'), who }),
        'crafted',
      ]);
    }
    extra.push([t('Clic : 📍 Obtention'), 'hint']);
    this.place(e, lines, extra);
  }
  tipTalent(e: Event, tal: ArmoryTalent) {
    const spell = tal.spell ? this.detail()?.spells[tal.spell] : null;
    const lines: Line[] = spell?.lines.length
      ? [...spell.lines]
      : [{ left: [{ text: tal.name, cls: 'b' }], right: [] }];
    this.place(e, lines, [[t('Rang {rank}/{max}', { rank: tal.rank, max: tal.max }), 'rank']]);
  }

  // Stat blocks from what the game gave (a stat the client did not give is left out)
  private buildBlocks(d: ArmoryDetail | null): Record<string, Block> {
    if (!d) return {};
    const s = d.stats;
    const row = (label: string, value: string, bonus?: number): [string, string, string?] =>
      bonus ? [label, value, `${bonus > 0 ? '+' : ''}${nf(bonus)}`] : [label, value];
    const has = (...keys: string[]) => keys.every((k) => s[k] !== undefined);
    const attrs: [string, string, string?][] = [];
    for (const [k, label] of [
      ['str', tk('Force')],
      ['agi', tk('Agilité')],
      ['sta', tk('Endurance')],
      ['int', tk('Intelligence')],
      ['spi', tk('Esprit')],
    ]) {
      if (has(k)) attrs.push(row(t(label), nf(s[k]), s[k + 'B']));
    }
    if (has('armor')) attrs.push([t('Armure'), nf(s['armor'])]);
    if (has('hp')) attrs.push([t('Vie'), nf(s['hp'])]);
    if (has('power') && POWER[s['powerType']]) attrs.push([t(POWER[s['powerType']]), nf(s['power'])]);
    const melee: [string, string][] = [];
    if (has('ap')) melee.push([t("Puissance d'attaque"), nf(s['ap'])]);
    if (has('dmgMin', 'dmgMax')) melee.push([t('Dégâts'), `${nf(s['dmgMin'])} – ${nf(s['dmgMax'])}`]);
    if (has('speed')) melee.push([t('Vitesse'), nf(s['speed'], 2)]);
    if (has('hit')) melee.push([t('Toucher'), `+${pct(s['hit'])}`]);
    if (has('crit')) melee.push([t('Critique'), pct(s['crit'])]);
    const ranged: [string, string][] = [];
    if (has('rap')) ranged.push([t("Puissance d'attaque"), nf(s['rap'])]);
    if (has('rdmgMin', 'rdmgMax') && s['rdmgMax'] > 0)
      ranged.push([t('Dégâts'), `${nf(s['rdmgMin'])} – ${nf(s['rdmgMax'])}`]);
    if (has('rspeed') && s['rspeed'] > 0) ranged.push([t('Vitesse'), nf(s['rspeed'], 2)]);
    if (has('rcrit')) ranged.push([t('Critique'), pct(s['rcrit'])]);
    const schools: [string, string][] = [];
    for (const [k, label] of [
      ['sp2', tk('Sacré')],
      ['sp3', tk('Feu')],
      ['sp4', tk('Nature')],
      ['sp5', tk('Givre')],
      ['sp6', tk('Ombre')],
      ['sp7', tk('Arcanes')],
    ]) {
      if ((s[k] ?? 0) > 0 && s[k] !== s['sp']) schools.push([`· ${t(label)}`, `+${nf(s[k])}`]);
    }
    const dmg: [string, string][] = has('sp')
      ? [[t('Bonus aux dégâts'), `+${nf(s['sp'])}`], ...schools]
      : [];
    const heal: [string, string][] = has('heal') ? [[t('Bonus aux soins'), `+${nf(s['heal'])}`]] : [];
    const spellRest: [string, string][] = [];
    if (has('scrit')) spellRest.push([t('Critique des sorts'), pct(s['scrit'])]);
    if (has('shit')) spellRest.push([t('Toucher des sorts'), `+${pct(s['shit'])}`]);
    if (has('mp5')) spellRest.push([t('Régén. de mana (5 s)'), nf(s['mp5'])]);
    if (has('mp5c')) spellRest.push([t("Pendant l'incantation (5 s)"), nf(s['mp5c'])]);
    const defense: [string, string][] = [];
    if (has('def')) defense.push([t('Défense'), nf(s['def'])]);
    if (has('dodge')) defense.push([t('Esquive'), pct(s['dodge'])]);
    if (has('parry')) defense.push([t('Parade'), pct(s['parry'])]);
    if (has('block')) defense.push([t('Blocage'), pct(s['block'])]);
    const res = [
      ['res2', tk('Feu')],
      ['res3', tk('Nature')],
      ['res4', tk('Givre')],
      ['res5', tk('Ombre')],
      ['res6', tk('Arcanes')],
    ].filter(([k]) => (s[k] ?? 0) > 0);
    for (const [k, label] of res) defense.push([t('Résistance ({school})', { school: t(label) }), nf(s[k])]);
    return {
      attrs: { title: t('Caractéristiques'), rows: attrs },
      melee: { title: t('Mêlée'), rows: melee },
      ranged: { title: t('À distance'), rows: ranged },
      spell: { title: t('Sorts'), rows: [...dmg, ...heal, ...spellRest] },
      heal: { title: t('Sorts'), rows: [...heal, ...dmg, ...spellRest] },
      defense: { title: t('Défense'), rows: defense },
    };
  }
}
