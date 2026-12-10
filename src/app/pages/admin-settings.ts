import { Component, DestroyRef, computed, inject, input, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ApiService, errorText } from '../core/api.service';
import { AdminSettings, AdminSettingsValues } from '../core/models';
import { SessionService } from '../core/session.service';
import { DEFAULT_THEME, PALETTE, PROFESSIONS, SITE_THEMES, SiteTheme, applyTheme } from '../core/themes';
import { ToastService } from '../core/toast.service';
import { EditionService } from '../core/edition.service';
import { TPipe, t, tk } from '../core/i18n';

type Section = Exclude<keyof AdminSettingsValues, 'site' | 'professionThemes' | 'lang'>;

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
    title: tk('🏷️ Carte des battletags'),
    intro: tk('La carte publique des battletags sur Discord, redessinée dès l’enregistrement.'),
    fields: [
      { key: 'minLevel', label: tk('Persos montrés à partir du niveau'), hint: tk('les plus bas sont cachés de la carte'), off: tk('tous les persos'), unit: tk('niveau') },
      { key: 'perCard', label: tk('Persos par joueur, au plus'), hint: tk('puis « +N autre(s) »'), unit: tk('persos') },
      {
        key: 'order',
        label: tk('Ordre des joueurs'),
        hint: '',
        choices: [
          { value: 'joined', label: tk('Ordre d’inscription') },
          { value: 'name', label: tk('Alphabétique') },
          { value: 'level', label: tk('Plus haut niveau d’abord') },
        ],
      },
    ],
  },
  versions: {
    title: tk('🛡️ Versions minimales'),
    intro: tk(
      'Garde-fou : un envoi d’un addon ou d’un compagnon plus ancien (ou sans version connue, compagnon avant 0.7.5) n’est pas rangé. Le compagnon le garde et le renvoie : il passe dès que le joueur est à jour. Les bloqués apparaissent dans 📦 Versions.',
    ),
    fields: [
      { key: 'minAddon', label: tk('Addon au moins'), hint: tk('ex. 0.6.6'), off: tk('aucun minimum'), version: true },
      { key: 'minCompanion', label: tk('Compagnon au moins'), hint: tk('ex. 0.7.5'), off: tk('aucun minimum'), version: true },
    ],
  },
  spy: {
    title: tk('⏱️ Messages automatiques des espions'),
    intro: tk('Communs aux trois espions (bot principal, Espion bot, tourne-disque), pendant une session vocale.'),
    fields: [
      { key: 'statusMin', label: tk('Statut automatique toutes les'), hint: tk('dans le salon des rapports'), off: tk('pas de statut automatique') },
      { key: 'reminderMin', label: tk('Rappel au hasard après'), hint: tk('sans message dans le chat du salon vocal'), off: tk('pas de rappel') },
    ],
  },
  activity: {
    title: tk('📅 Activités'),
    intro: tk('Les cartes d’activité et le rappel aux remplaçants.'),
    fields: [
      { key: 'remindBeforeMin', label: tk('Rappel aux remplaçants'), hint: tk('avant le rendez-vous, s’il reste des places'), off: tk('pas de rappel') },
      { key: 'expireAfterMin', label: tk('La carte disparaît'), hint: tk('après l’heure du rendez-vous') },
    ],
  },
};

// A block of server settings (bot settings.js), used by the ⚙️ Réglages tab and on top of 🕵️ Espionnage.
// Values in minutes; 0 turns off what can be turned off.
@Component({
  selector: 'app-admin-settings-block',
  imports: [FormsModule, TPipe],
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
      <h2>{{ block().title | t }}</h2>
      <p class="muted small">{{ block().intro | t }}</p>
      @if (data(); as d) {
        @for (f of block().fields; track f.key) {
          <div class="set-row">
            <span>
              {{ f.label | t }}
              <span class="muted small">{{ f.hint | t }}</span><br />
              <span class="muted small">
                @if (f.version) {
                  {{ values[f.key] ? ('refusé en dessous de {version}' | t: { version: values[f.key] }) : (f.off ? (f.off | t) : '') }}
                } @else if (f.choices) {
                  {{ 'par défaut : {value}' | t: { value: choiceLabel(f, '' + defaultOf(d, f.key)) } }}
                } @else if (f.unit) {
                  {{ f.off && !+values[f.key] ? (f.off | t) + ' · ' : '' }}{{ 'par défaut {value}' | t: { value: defaultOf(d, f.key) || ('aucun' | t) } }} · {{ range(d, f.key, f.unit) }}
                } @else {
                  @if (f.off && values[f.key] === 0) {
                    {{ f.off | t }} ·
                  } @else {
                    {{ human(+values[f.key]) }} ·
                  }
                  {{ 'par défaut {value}' | t: { value: human(+defaultOf(d, f.key)) } }} · {{ range(d, f.key) }}
                }
              </span>
            </span>
            <span class="set-value">
              @if (f.version) {
                <input [(ngModel)]="values[f.key]" maxlength="12" [placeholder]="'aucun' | t" />
              } @else if (f.choices) {
                <select [(ngModel)]="values[f.key]">
                  @for (c of f.choices; track c.value) {
                    <option [ngValue]="c.value">{{ c.label | t }}</option>
                  }
                </select>
              } @else if (f.unit) {
                <input type="number" [(ngModel)]="values[f.key]" [min]="0" step="1" /> {{ f.unit | t }}
              } @else {
                <input type="number" [(ngModel)]="values[f.key]" [min]="0" [step]="5" /> min
              }
            </span>
          </div>
        }
        <div class="admin-actions">
          <button type="button" class="btn gold" [disabled]="busy() || !changed()" (click)="save()">{{ 'Enregistrer' | t }}</button>
          <button type="button" class="btn ghost" [disabled]="busy()" (click)="reset(d)">{{ 'Valeurs par défaut' | t }}</button>
        </div>
        @if (section() === 'spy') {
          <p class="muted small">{{ 'L’Espion bot et le tourne-disque prennent le changement en moins d’une minute.' | t }}</p>
        }
      } @else if (error(); as e) {
        <p class="refused">❌ {{ e }}</p>
      } @else {
        <p class="muted small">{{ 'Chargement…' | t }}</p>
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
    return off ? t('{min} à {max}, 0 pour tous', { min: show(min), max: show(max) }) : t('{min} à {max}', { min: show(min), max: show(max) });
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
      this.toast.ok(t('✅ Réglages enregistrés.'));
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
  imports: [FormsModule, TPipe],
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
      <h2>🎨 {{ 'Thème du site' | t }}</h2>
      <p class="muted small">
        {{
          'Les couleurs du site pour tout le serveur : fond, cadres, rubans et onglets. Clique pour l’essayer sur tout le site, puis enregistre. La page Métiers garde la couleur du métier choisi.'
            | t
        }}
      </p>
      <div class="themes">
        @for (th of themes; track th.id) {
          <button type="button" class="theme" [class.on]="picked() === th.id" (click)="pick(th.id)" [attr.aria-pressed]="picked() === th.id">
            <span class="swatch" [style.background]="swatch(th)">
              <span class="swatch-ribbon" [style.background]="th.ribbon"></span>
            </span>
            <span>
              {{ th.name | t }}
              @if (th.id === saved()) {
                <span class="muted small">· {{ 'actuel' | t }}</span>
              }
            </span>
          </button>
        }
      </div>
      <div class="admin-actions">
        <button type="button" class="btn gold" [disabled]="busy() || picked() === saved()" (click)="save()">{{ 'Enregistrer' | t }}</button>
        <button type="button" class="btn ghost" [disabled]="busy() || picked() === saved()" (click)="pick(saved())">{{ 'Annuler' | t }}</button>
      </div>

      <h2>⚒️ {{ 'Page Métiers' | t }}</h2>
      <p class="muted small">
        {{
          'Pour chaque métier : sa couleur (fond et cartes, rubans du thème du site) ou un des thèmes (fond, cartes, rubans et onglets). Le fond reste lisse, les cartes gardent leurs paillettes. Pour voir le résultat, ouvre le métier sur la page Métiers après avoir enregistré.'
            | t
        }}
      </p>
      @for (p of professions; track p.key) {
        <div class="prof-row">
          <span class="dot" [style.background]="dot(p.key, profs[p.key])"></span>
          <span>{{ p.name | t }}</span>
          <select [ngModel]="profs[p.key]" (ngModelChange)="setProf(p.key, $event)">
            <option [ngValue]="palette">{{ 'Couleur du métier' | t }}</option>
            @for (th of themes; track th.id) {
              <option [ngValue]="th.id">{{ th.name | t }}</option>
            }
          </select>
        </div>
      }
      <div class="admin-actions">
        <button type="button" class="btn gold" [disabled]="busy() || !profsChanged()" (click)="saveProfs()">{{ 'Enregistrer' | t }}</button>
        <button type="button" class="btn ghost" [disabled]="busy() || !profsChanged()" (click)="resetProfs()">{{ 'Annuler' | t }}</button>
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
    const th = SITE_THEMES.find((x) => x.id === choice);
    return th ? this.swatch(th) : `var(--${key})`;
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
      this.toast.ok(t('✅ Thèmes des métiers enregistrés.'));
    } catch (err) {
      this.toast.error(`❌ ${errorText(err)}`);
    } finally {
      this.busy.set(false);
    }
  }

  swatch(th: SiteTheme) {
    return `radial-gradient(ellipse at 40% 30%, ${th.bg[0]}, ${th.bg[1]} 55%, ${th.bg[2]} 100%)`;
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
      this.toast.ok(t('✅ Thème enregistré pour tout le serveur.'));
    } catch (err) {
      this.toast.error(`❌ ${errorText(err)}`);
    } finally {
      this.busy.set(false);
    }
  }
}

// 🌐 The bot's language on Discord (Guild Club only; Bagarre stays French): the same as /setup langue:.
// Each player still picks the site's language with the FR / EN button.
@Component({
  selector: 'app-admin-lang',
  imports: [TPipe],
  template: `
    <section class="tooltip admin-card">
      <h2>🌐 {{ 'Langue du bot' | t }}</h2>
      <p class="muted small">
        {{ 'La langue des messages du bot sur Discord (salons, messages privés, commandes). Le site, lui, suit chaque joueur : bouton FR / EN en haut.' | t }}
      </p>
      <div style="display: flex; flex-wrap: wrap; gap: 0.5rem">
        @for (l of langs; track l.value) {
          <button type="button" class="btn" [class.gold]="saved() === l.value" [class.ghost]="saved() !== l.value" [disabled]="busy()" (click)="save(l.value)">
            {{ l.label | t }}
          </button>
        }
      </div>
    </section>
  `,
})
export class AdminLangComponent {
  private api = inject(ApiService);
  private toast = inject(ToastService);
  readonly langs = [
    { value: '' as const, label: tk('Automatique (langue du serveur Discord)') },
    { value: 'fr' as const, label: 'Français' },
    { value: 'en' as const, label: 'English' },
  ];
  readonly saved = signal<'' | 'fr' | 'en' | null>(null);
  readonly busy = signal(false);

  constructor() {
    this.api.adminSettings().then((all) => this.saved.set(all.settings.lang?.bot ?? ''), () => {});
  }

  async save(value: '' | 'fr' | 'en') {
    this.busy.set(true);
    try {
      const all = await this.api.adminSaveSettings('lang', { bot: value });
      this.saved.set(all.settings.lang?.bot ?? '');
      this.toast.ok(t('✅ Langue du bot enregistrée.'));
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
  imports: [AdminSettingsBlockComponent, AdminThemeComponent, AdminLangComponent],
  template: `
    <div class="admin-grid">
      @if (!edition.bagarre()) {
        <app-admin-lang />
      }
      <app-admin-theme />
      <app-admin-settings-block section="battletags" />
      <app-admin-settings-block section="versions" />
      <app-admin-settings-block section="activity" />
      <app-admin-settings-block section="spy" />
    </div>
  `,
})
export class AdminSettingsComponent {
  protected edition = inject(EditionService);
}
