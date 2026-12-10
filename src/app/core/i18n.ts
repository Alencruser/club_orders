import { Pipe, PipeTransform } from '@angular/core';

// Site language (Guild Club: French or English, per player; Bagarre club: always French).
// The French text is the key: t('Mes commandes') gives « My orders » in English, or the French text
// itself when no translation exists yet. The language is fixed for the page's whole life (chosen before
// the app starts, main.ts); changing it saves the choice and reloads the page, so nothing has to react.
// Translations: core/i18n/en/*.ts, loaded only for English (separate chunk).
//
//   template:  {{ 'Mes commandes' | t }}    [title]="'Panier' | t"    {{ 'Il reste {n} jours' | t: { n: days } }}
//   code:      t('Commande envoyée'), t('Il reste {n} jours', { n: days })
//   constants: const LABELS = { new: tk('Nouveau') } … {{ LABELS[k] | t }}   (never t() at a file's top level)
//   images:    [src]="'/nav/panier.webp' | localImg"    (English copies in public/nav/en, public/titles/en)

export type Lang = 'fr' | 'en';
export type Params = Record<string, string | number | null | undefined>;

let lang: Lang = 'fr';
let dict: Record<string, string> = {};

// Bagarre club's address: French only
const FRENCH_ONLY = location.hostname.startsWith('commandes.');
const KEY = 'lang';

export const canChooseLang = () => !FRENCH_ONLY;

function choose(): Lang {
  if (FRENCH_ONLY) return 'fr';
  const saved = localStorage.getItem(KEY);
  if (saved === 'fr' || saved === 'en') return saved;
  return (navigator.language || 'en').toLowerCase().startsWith('fr') ? 'fr' : 'en';
}

// Before bootstrap (main.ts): pick the language, load the English texts if needed
export async function initI18n(): Promise<void> {
  lang = choose();
  document.documentElement.lang = lang;
  if (lang === 'en') {
    try {
      dict = (await import('./i18n/en')).EN;
    } catch {
      dict = {}; // French rather than a blank page
    }
  }
}

export const currentLang = (): Lang => lang;
// for toLocaleString / Intl / Angular pipes
export const locale = (): string => (lang === 'fr' ? 'fr-FR' : 'en-GB');

export function setLang(l: Lang) {
  if (l === lang) return;
  localStorage.setItem(KEY, l);
  location.reload();
}

export function t(fr: string, params?: Params): string {
  const s = dict[fr] ?? fr;
  if (!params) return s;
  return s.replace(/\{(\w+)\}/g, (m, k: string) => (k in params ? String(params[k] ?? '') : m));
}

// Marks a French text kept in a constant (module level, outside a component): t() can't run there, the
// language isn't chosen yet when the files load. Translate where it's shown: {{ LABELS[x] | t }}, t(LABELS[x]).
// The marker lets scripts/i18n-check.mjs find the key.
export const tk = (fr: string): string => fr;

// English copy of a text image (menu banners, page titles), when one exists
const LOCALIZED_IMAGES = /^\/(nav|titles)\/([\w-]+\.webp)$/;
export function localImg(path: string): string {
  if (lang === 'fr') return path;
  const m = path.match(LOCALIZED_IMAGES);
  return m ? `/${m[1]}/en/${m[2]}` : path;
}

// Pure: the language never changes while the page lives
@Pipe({ name: 't' })
export class TPipe implements PipeTransform {
  transform(fr: string, params?: Params): string {
    return t(fr, params);
  }
}

@Pipe({ name: 'localImg' })
export class LocalImgPipe implements PipeTransform {
  transform(path: string): string {
    return localImg(path);
  }
}
