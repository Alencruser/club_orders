import { Routes } from '@angular/router';
import { ArtisanPage } from './pages/artisan';
import { BankPage } from './pages/bank';
import { CartPage } from './pages/cart';
import { CatalogPage } from './pages/catalog';
import { HomePage } from './pages/home';
import { FollowPage } from './pages/follow';
import { TrophiesPage } from './pages/trophies';
import { ChallengesPage } from './pages/challenges';
import { MyOrdersPage } from './pages/my-orders';

export const routes: Routes = [
  // titles: « page · brand », the brand alone on the home page (core/edition.service.ts)
  { path: '', component: HomePage },
  { path: 'metiers', component: CatalogPage, title: 'Métiers' },
  { path: 'grimoire', redirectTo: 'metiers' }, // ancienne adresse (favoris, liens du bot), garde ?recherche=
  { path: 'panier', component: CartPage, title: 'Panier' },
  { path: 'commandes', component: MyOrdersPage, title: 'Mes commandes' },
  { path: 'atelier', component: ArtisanPage, title: 'Atelier' },
  { path: 'banque', component: BankPage, title: 'Banque de guilde' },
  { path: 'suivi', component: FollowPage, title: 'Suivi' },
  { path: 'hauts-faits', component: TrophiesPage, title: 'Hauts faits' },
  { path: 'defis', component: ChallengesPage, title: 'Défis' },
  // loaded on demand: icons, stats and talents would weigh on the first page otherwise
  {
    path: 'armurerie',
    loadComponent: () => import('./pages/armory').then((m) => m.ArmoryPage),
    title: 'Armurerie',
  },
  // hidden: linked only for SITE_ADMINS accounts (top bar), and the bot only answers them
  // loaded on demand: only two accounts ever open them
  { path: 'admin', loadComponent: () => import('./pages/admin').then((m) => m.AdminPage), title: 'Tableau de bord' },
  { path: 'tableau-d-honneur', loadComponent: () => import('./pages/entraide').then((m) => m.EntraidePage), title: 'Tableau d’honneur' },
  { path: 'entraide', redirectTo: 'tableau-d-honneur' }, // ancienne adresse (liens du bot)
  { path: 'appareils', loadComponent: () => import('./pages/devices').then((m) => m.DevicesPage), title: 'Mon compagnon' },
  { path: 'importer', loadComponent: () => import('./pages/import').then((m) => m.ImportPage), title: 'Importer mon addon' },
  { path: 'feedback', loadComponent: () => import('./pages/feedback').then((m) => m.FeedbackPage), title: 'Retours' },
  // Guild Club, PLATFORM_ADMINS only (the bot answers 404 to anyone else)
  { path: 'plateforme', loadComponent: () => import('./pages/platform').then((m) => m.PlatformPage), title: 'Plateforme' },
  { path: '**', redirectTo: '' },
];
