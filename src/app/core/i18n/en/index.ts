// Every English text (core/i18n.ts), one file per area of the site so they can be edited separately.
// A French key found in two files: the later one wins (keep them identical).
import { EN as shell } from './shell';
import { EN as core } from './core';
import { EN as catalog } from './catalog';
import { EN as guild } from './guild';
import { EN as fun } from './fun';
import { EN as admin } from './admin';
import { EN as adminScore } from './admin-score';
import { EN as adminMisc } from './admin-misc';
import { EN as landing } from './landing';

export const EN: Record<string, string> = {
  ...shell,
  ...core,
  ...catalog,
  ...guild,
  ...fun,
  ...admin,
  ...adminScore,
  ...adminMisc,
  ...landing,
};
