// Thèmes du site (bot settings.js, section site) : choisis dans /admin (⚙️ Réglages), posés sur
// <body data-theme> ; leurs couleurs sont dans styles.scss ($site-themes). Ici : noms et couleurs des aperçus.
import { tk } from './i18n';

// Names: tk() markers, translated where shown ({{ theme.name | t }})
export interface SiteTheme {
  id: string;
  name: string;
  bg: [string, string, string]; // fond moucheté des cadres : clair, moyen, sombre
  ribbon: string; // ruban des titres, onglet actif
}

export const SITE_THEMES: SiteTheme[] = [
  { id: 'rouge-sang', name: tk('Rouge sang'), bg: ['#7e2214', '#5a140b', '#3a0906'], ribbon: '#c9361d' },
  { id: 'rouge-bordeaux', name: tk('Bordeaux'), bg: ['#6b1830', '#4a0f22', '#2a0614'], ribbon: '#a8264a' },
  { id: 'vert-serpentard', name: tk('Serpentard'), bg: ['#1d5a36', '#12402a', '#082417'], ribbon: '#2e8a4e' },
  { id: 'vert-jade', name: tk('Jade'), bg: ['#165a52', '#0e403a', '#062420'], ribbon: '#1f8a7a' },
  { id: 'bleu-saphir', name: tk('Saphir'), bg: ['#1d3a7a', '#122858', '#081636'], ribbon: '#2f5fc4' },
  { id: 'bleu-nuit', name: tk('Nuit'), bg: ['#1a2a4a', '#111c34', '#080e1e'], ribbon: '#34507e' },
  { id: 'violet-arcane', name: tk('Arcane'), bg: ['#4a1d7a', '#331258', '#1c0836'], ribbon: '#7a3ac4' },
  { id: 'violet-amethyste', name: tk('Améthyste'), bg: ['#5e1d6a', '#42124c', '#24082c'], ribbon: '#9a34ac' },
  { id: 'gris-acier', name: tk('Acier'), bg: ['#3c444e', '#2a3038', '#171b20'], ribbon: '#5e6b7a' },
  { id: 'gris-charbon', name: tk('Charbon'), bg: ['#2e2a28', '#201d1b', '#120f0e'], ribbon: '#4e4844' },
];
export const DEFAULT_THEME = SITE_THEMES[0].id;

// Page Métiers : par métier (nom de la palette, styles.scss :root), « palette » = sa couleur, ou un des thèmes
export const PROFESSIONS: { key: string; name: string }[] = [
  { key: 'alchemy', name: tk('Alchimie') },
  { key: 'blacksmithing', name: tk('Forge') },
  { key: 'enchanting', name: tk('Enchantement') },
  { key: 'engineering', name: tk('Ingénierie') },
  { key: 'leatherworking', name: tk('Travail du cuir') },
  { key: 'tailoring', name: tk('Couture') },
  { key: 'cooking', name: tk('Cuisine') },
  { key: 'first-aid', name: tk('Secourisme') },
  { key: 'fishing', name: tk('Pêche') },
  { key: 'mining', name: tk('Minage') },
  { key: 'herbalism', name: tk('Herboristerie') },
  { key: 'skinning', name: tk('Dépeçage') },
];
export const PALETTE = 'palette';
const KEY = 'co.theme'; // le dernier thème vu : posé avant la réponse de /api/me (pas d'éclair rouge)

const valid = (id: string | null | undefined) => (SITE_THEMES.some((t) => t.id === id) ? (id as string) : DEFAULT_THEME);
let site = DEFAULT_THEME;
let override: string | null = null;
function paint() {
  const theme = override ?? site;
  if (theme === DEFAULT_THEME) delete document.body.dataset['theme'];
  else document.body.dataset['theme'] = theme;
}

// le thème du site (gardé pour la prochaine visite)
export function applyTheme(id: string | null | undefined) {
  site = valid(id);
  paint();
  try {
    localStorage.setItem(KEY, site);
  } catch {}
}

// un thème posé par une page à la place de celui du site (null : celui du site revient)
export function overrideTheme(id: string | null) {
  override = id ? valid(id) : null;
  paint();
}

export function savedTheme(): string | null {
  try {
    return localStorage.getItem(KEY);
  } catch {
    return null;
  }
}
