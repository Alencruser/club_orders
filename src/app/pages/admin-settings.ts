import { Component, DestroyRef, computed, inject, input, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ApiService, errorText } from '../core/api.service';
import { AdminSettings, AdminSettingsValues } from '../core/models';
import { SessionService } from '../core/session.service';
import { DEFAULT_THEME, PALETTE, PROFESSIONS, SITE_THEMES, SiteTheme, applyTheme } from '../core/themes';
import { ToastService } from '../core/toast.service';

type Section = Exclude<keyof AdminSettingsValues, 'site' | 'professionThemes'>;

// One field of a settings block: the bot's key, its label and a hint
interface Field {
  key: string;
  label: string;
  hint: string;
  off?: string; // shown when the value is 0 (or empty for a version)
  version?: boolean; // a version like 0.6.6 instead of minutes
  unit?: string; // a number in this unit instead of minutes (ex. « niveau », « persos »)
  choices?: { value: string; label: string }[]; // a menu instead of a number
}

const BLOCKS: Record<Section, { title: string; intro: string; fields: Field[] }> = {
  battletags: {
    title: '🏷️ Carte des battletags',
    intro: 'La carte publique des battletags sur Discord, redessinée dès l’enregistrement.',
    fields: [
      { key: 'minLevel', label: 'Persos montrés à partir du niveau', hint: 'les plus bas sont cachés de la carte', off: 'tous les persos', unit: 'niveau' },
      { key: 'perCard', label: 'Persos par joueur, au plus', hint: 'puis « +N autre(s) »', unit: 'persos' },
      {
        key: 'order',
        label: 'Ordre des joueurs',
        hint: '',
        choices: [
          { value: 'joined', label: 'Ordre d’inscription' },
          { value: 'name', label: 'Alphabétique' },
          { value: 'level', label: 'Plus haut niveau d’abord' },
        ],
      },
    ],
  },
  versions: {
    title: '🛡️ Versions minimales',
    intro:
      'Garde-fou : un envoi d’un addon ou d’un compagnon plus ancien (ou sans version connue, compagnon avant 0.7.5) ' +
      'n’est pas rangé. Le compagnon le garde et le renvoie : il passe dès que le joueur est à jour. Les bloqués ' +
      'apparaissent dans 📦 Versions.',
    fields: [
      { key: 'minAddon', label: 'Addon au moins', hint: 'ex. 0.6.6', off: 'aucun minimum', version: true },
      { key: 'minCompanion', label: 'Compagnon au moins', hint: 'ex. 0.7.5', off: 'aucun minimum', version: true },
    ],
  },
  spy: {
    title: '⏱️ Messages automatiques des espions',
    intro: 'Communs aux trois espions (bot principal, Espion bot, tourne-disque), pendant une session vocale.',
    fields: [
      { key: 'statusMin', label: 'Statut automatique toutes les', hint: 'dans le salon des rapports', off: 'pas de statut automatique' },
      { key: 'reminderMin', label: 'Rappel au hasard après', hint: 'sans message dans le chat du salon vocal', off: 'pas de rappel' },
    ],
  },
  activity: {
    title: '📅 Activités',
    intro: 'Les cartes d’activité et le rappel aux remplaçants.',
    fields: [
      { key: 'remindBeforeMin', label: 'Rappel aux remplaçants', hint: 'avant le rendez-vous, s’il reste des places', off: 'pas de rappel' },
      { key: 'expireAfterMin', label: 'La carte disparaît', hint: 'après l’heure du rendez-vous' },
    ],
  },
};

// A block of server settings (bot settings.js), used by the ⚙️ Réglages tab and on top of 🕵️ Espionnage.
// Values in minutes; 0 turns off what can be turned off.
@Component({
  selector: 'app-admin-settings-block',
  imports: [FormsModule],
  styles: `
    .set-row {
      display: grid;
      grid-template-columns: minmax(0, 1fr) auto;
      gap: 0.2rem 0.8rem;
      align-items: center;
      padding: 0.35rem 0;
      border-bottom: 1px solid rgba(255, 255, 255, 0.06);
      input {
        width: 5.5rem;
      }
    }
    .set-value {
      display: flex;
      gap: 0.3rem;
      align-items: center;
      white-space: nowrap;
    }
  `,
  template: `
    <section class="tooltip admin-card">
      <h2>{{ block().title }}</h2>
      <p class="muted small">{{ block().intro }}</p>
      @if (data(); as d) {
        @for (f of block().fields; track f.key) {
          <div class="set-row">
            <span>
              {{ f.label }}
              <span class="muted small">{{ f.hint }}</span><br />
              <span class="muted small">
                @if (f.version) {
                  {{ values[f.key] ? 'refusé en dessous de ' + values[f.key] : f.off }}
                } @else if (f.choices) {
                  par défaut : {{ choiceLabel(f, '' + defaultOf(d, f.key)) }}
                } @else if (f.unit) {
                  {{ f.off && !+values[f.key] ? f.off + ' · ' : '' }}par défaut {{ defaultOf(d, f.key) || 'aucun' }} · {{ range(d, f.key, f.unit) }}
                } @else {
                  @if (f.off && values[f.key] === 0) {
                    {{ f.off }} ·
                  } @else {
                    {{ human(+values[f.key]) }} ·
                  }
                  par défaut {{ human(+defaultOf(d, f.key)) }} · {{ range(d, f.key) }}
                }
              </span>
            </span>
            <span class="set-value">
              @if (f.version) {
                <input [(ngModel)]="values[f.key]" maxlength="12" placeholder="aucun" />
              } @else if (f.choices) {
                <select [(ngModel)]="values[f.key]">
                  @for (c of f.choices; track c.value) {
                    <option [ngValue]="c.value">{{ c.label }}</option>
                  }
                </select>
              } @else if (f.unit) {
                <input type="number" [(ngModel)]="values[f.key]" [min]="0" step="1" /> {{ f.unit }}
              } @else {
                <input type="number" [(ngModel)]="values[f.key]" [min]="0" [step]="5" /> min
              }
            </span>
          </div>
        }
        <div class="admin-actions">
          <button type="button" class="btn gold" [disabled]="busy() || !changed()" (click)="save()">Enregistrer</button>
          <button type="button" class="btn ghost" [disabled]="busy()" (click)="reset(d)">Valeurs par défaut</button>
        </div>
        @if (section() === 'spy') {
          <p class="muted small">L’Espion bot et le tourne-disque prennent le changement en moins d’une minute.</p>
        }
      } @else if (error(); as e) {
        <p class="refused">❌ {{ e }}</p>
      } @else {
        <p class="muted small">Chargement…</p>
      }
    </section>
  `,
})
export class AdminSettingsBlockComponent {
  private api = inject(ApiService);
  private toast = inject(ToastService);

  readonly section = input.required<Section>();
  readonly block = computed(() => BLOCKS[this.section()]);
  readonly data = signal<AdminSettings | null>(null);
  readonly error = signal<string | null>(null);
  readonly busy = signal(false);
  values: Record<string, number | string> = {};
  private tick = signal(0); // values is a plain object: re-check changed() after each edit

  constructor() {
    this.load();
  }

  async load() {
    try {
      this.apply(await this.api.adminSettings());
    } catch (err) {
      this.error.set(errorText(err));
    }
  }

  private apply(d: AdminSettings) {
    this.data.set(d);
    this.values = { ...(d.settings[this.section()] as Record<string, number | string>) };
    this.error.set(null);
  }

  changed() {
    this.tick();
    const saved = this.data()?.settings[this.section()] as Record<string, number | string> | undefined;
    return Boolean(saved && Object.keys(saved).some((k) => String(this.values[k] ?? '').trim() !== String(saved[k])));
  }

  defaultOf(d: AdminSettings, key: string) {
    return (d.defaults[this.section()] as Record<string, number | string>)[key];
  }

  // unit: a plain number (« niveau », « persos »), else minutes
  range(d: AdminSettings, key: string, unit?: string) {
    const limit = d.limits[this.section()][key];
    if (limit === 'version' || typeof limit[0] === 'string') return '';
    const [min, max, off] = limit as [number, number, boolean];
    const show = (n: number) => (unit ? String(n) : this.human(n));
    return `${show(min)} à ${show(max)}${off ? ', 0 pour tous' : ''}`;
  }

  choiceLabel(f: Field, value: string) {
    return f.choices?.find((c) => c.value === value)?.label ?? value;
  }

  human(min: number) {
    if (!min) return '0';
    const h = Math.floor(min / 60);
    const m = min % 60;
    return h ? (m ? `${h} h ${m}` : `${h} h`) : `${m} min`;
  }

  reset(d: AdminSettings) {
    this.values = { ...(d.defaults[this.section()] as Record<string, number | string>) };
    this.tick.update((x) => x + 1);
  }

  async save() {
    this.busy.set(true);
    try {
      const versionKeys = new Set(this.block().fields.filter((f) => f.version || f.choices).map((f) => f.key));
      const values = Object.fromEntries(
        Object.entries(this.values).map(([k, v]) => [k, versionKeys.has(k) ? String(v ?? '').trim() : Math.round(Number(v))]),
      );
      this.apply(await this.api.adminSaveSettings(this.section(), values));
      this.toast.ok('✅ Réglages enregistrés.');
    } catch (err) {
      this.toast.error(`❌ ${errorText(err)}`);
    } finally {
      this.busy.set(false);
    }
  }
}

// 🎨 Thème du site: the 10 colour themes (core/themes.ts); a click shows it on the whole site right away,
// « Enregistrer » keeps it for everyone (bot settings.js, section site), leaving without saving puts it back.
@Component({
  selector: 'app-admin-theme',
  imports: [FormsModule],
  styles: `
    .themes {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(8.5rem, 1fr));
      gap: 0.7rem;
      margin: 0.6rem 0;
    }
    .theme {
      display: flex;
      flex-direction: column;
      gap: 0.35rem;
      padding: 0.35rem;
      border: 3px solid transparent;
      border-radius: 12px;
      background: none;
      color: inherit;
      font: inherit;
      cursor: pointer;
      text-align: left;
      &.on {
        border-color: var(--frame-gold);
      }
    }
    .swatch {
      height: 3.6rem;
      border-radius: 10px;
      border: 3px solid var(--frame-ink);
      box-shadow: inset 0 0 0 3px var(--frame-gold), inset 0 0 0 5px var(--frame-ink);
      padding: 0.7rem 0.6rem;
    }
    .swatch-ribbon {
      display: block;
      height: 0.8rem;
      width: 70%;
      border: 2px solid var(--frame-ink);
    }
    .prof-row {
      display: grid;
      grid-template-columns: 1.6rem minmax(0, 1fr) auto;
      gap: 0.6rem;
      align-items: center;
      padding: 0.3rem 0;
      border-bottom: 1px solid rgba(255, 255, 255, 0.06);
    }
    .dot {
      width: 1.6rem;
      height: 1.6rem;
      border-radius: 50%;
      border: 2px solid var(--frame-ink);
      box-shadow: 0 0 0 2px var(--frame-gold);
    }
  `,
  template: `
    <section class="tooltip admin-card">
      <h2>🎨 Thème du site</h2>
      <p class="muted small">
        Les couleurs du site pour tout le serveur : fond, cadres, rubans et onglets. Clique pour l’essayer sur tout le
        site, puis enregistre. La page Métiers garde la couleur du métier choisi.
      </p>
      <div class="themes">
        @for (t of themes; track t.id) {
          <button type="button" class="theme" [class.on]="picked() === t.id" (click)="pick(t.id)" [attr.aria-pressed]="picked() === t.id">
            <span class="swatch" [style.background]="swatch(t)">
              <span class="swatch-ribbon" [style.background]="t.ribbon"></span>
            </span>
            <span>
              {{ t.name }}
              @if (t.id === saved()) {
                <span class="muted small">· actuel</span>
              }
            </span>
          </button>
        }
      </div>
      <div class="admin-actions">
        <button type="button" class="btn gold" [disabled]="busy() || picked() === saved()" (click)="save()">Enregistrer</button>
        <button type="button" class="btn ghost" [disabled]="busy() || picked() === saved()" (click)="pick(saved())">Annuler</button>
      </div>

      <h2>⚒️ Page Métiers</h2>
      <p class="muted small">
        Pour chaque métier : sa couleur (fond et cartes, rubans du thème du site) ou un des thèmes (fond, cartes,
        rubans et onglets). Le fond reste lisse, les cartes gardent leurs paillettes. Pour voir le résultat, ouvre le
        métier sur la page Métiers après avoir enregistré.
      </p>
      @for (p of professions; track p.key) {
        <div class="prof-row">
          <span class="dot" [style.background]="dot(p.key, profs[p.key])"></span>
          <span>{{ p.name }}</span>
          <select [ngModel]="profs[p.key]" (ngModelChange)="setProf(p.key, $event)">
            <option [ngValue]="palette">Couleur du métier</option>
            @for (t of themes; track t.id) {
              <option [ngValue]="t.id">{{ t.name }}</option>
            }
          </select>
        </div>
      }
      <div class="admin-actions">
        <button type="button" class="btn gold" [disabled]="busy() || !profsChanged()" (click)="saveProfs()">Enregistrer</button>
        <button type="button" class="btn ghost" [disabled]="busy() || !profsChanged()" (click)="resetProfs()">Annuler</button>
      </div>
    </section>
  `,
})
export class AdminThemeComponent {
  private api = inject(ApiService);
  private toast = inject(ToastService);
  private session = inject(SessionService);

  readonly themes = SITE_THEMES;
  readonly saved = signal(this.session.me()?.theme ?? DEFAULT_THEME);
  readonly picked = signal(this.saved());
  readonly busy = signal(false);

  readonly professions = PROFESSIONS;
  readonly palette = PALETTE;
  private savedProfs = signal<Record<string, string>>(this.withDefaults(this.session.me()?.professionThemes));
  profs: Record<string, string> = { ...this.savedProfs() };
  private tick = signal(0); // profs is a plain object: re-check profsChanged() after each edit

  constructor() {
    inject(DestroyRef).onDestroy(() => applyTheme(this.saved()));
  }

  private withDefaults(v?: Record<string, string>) {
    return Object.fromEntries(PROFESSIONS.map((p) => [p.key, v?.[p.key] ?? PALETTE]));
  }

  // the profession's own colour, or the chosen theme's frame colours
  dot(key: string, choice: string) {
    const t = SITE_THEMES.find((x) => x.id === choice);
    return t ? this.swatch(t) : `var(--${key})`;
  }

  setProf(key: string, value: string) {
    this.profs[key] = value;
    this.tick.update((x) => x + 1);
  }

  profsChanged() {
    this.tick();
    const saved = this.savedProfs();
    return PROFESSIONS.some((p) => this.profs[p.key] !== saved[p.key]);
  }

  resetProfs() {
    this.profs = { ...this.savedProfs() };
    this.tick.update((x) => x + 1);
  }

  async saveProfs() {
    this.busy.set(true);
    try {
      const all = await this.api.adminSaveSettings('professionThemes', { ...this.profs });
      const v = this.withDefaults(all.settings.professionThemes);
      this.savedProfs.set(v);
      this.profs = { ...v };
      this.session.me.update((me) => (me ? { ...me, professionThemes: v } : me));
      this.toast.ok('✅ Thèmes des métiers enregistrés.');
    } catch (err) {
      this.toast.error(`❌ ${errorText(err)}`);
    } finally {
      this.busy.set(false);
    }
  }

  swatch(t: SiteTheme) {
    return `radial-gradient(ellipse at 40% 30%, ${t.bg[0]}, ${t.bg[1]} 55%, ${t.bg[2]} 100%)`;
  }

  pick(id: string) {
    this.picked.set(id);
    applyTheme(id);
  }

  async save() {
    this.busy.set(true);
    try {
      const all = await this.api.adminSaveSettings('site', { theme: this.picked() });
      this.saved.set(all.settings.site.theme);
      this.session.me.update((me) => (me ? { ...me, theme: all.settings.site.theme } : me));
      this.toast.ok('✅ Thème enregistré pour tout le serveur.');
    } catch (err) {
      this.toast.error(`❌ ${errorText(err)}`);
    } finally {
      this.busy.set(false);
    }
  }
}

// ⚙️ Réglages tab of /admin (pages/admin.ts): the settings with no other home. The spies' block is also on top
// of 🕵️ Espionnage.
@Component({
  selector: 'app-admin-settings',
  imports: [AdminSettingsBlockComponent, AdminThemeComponent],
  template: `
    <div class="admin-grid">
      <app-admin-theme />
      <app-admin-settings-block section="battletags" />
      <app-admin-settings-block section="versions" />
      <app-admin-settings-block section="activity" />
      <app-admin-settings-block section="spy" />
    </div>
  `,
})
export class AdminSettingsComponent {}
