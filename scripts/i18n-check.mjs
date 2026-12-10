// Checks the English texts of the site (src/app/core/i18n.ts): every French key used in the code,
//   'texte' | t     'texte' | t: {…}     t('texte')     t("texte")
// must have an English text in src/app/core/i18n/en/*.ts. Also lists the English texts no longer used, and
// the keys whose {placeholders} differ between French and English.
//   node scripts/i18n-check.mjs            all files
//   node scripts/i18n-check.mjs pages/bank.ts shared/order-row.ts    only these (paths under src/app)
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ts = require('typescript');
const APP = path.resolve('src/app');
const EN_DIR = path.join(APP, 'core/i18n/en');

function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) return p === EN_DIR ? [] : walk(p);
    // core/i18n.ts itself: its examples are in comments
    return e.name.endsWith('.ts') && !e.name.endsWith('.spec.ts') && p !== path.join(APP, 'core', 'i18n.ts') ? [p] : [];
  });
}

// English dictionary: each area file run as plain JavaScript
const en = {};
for (const f of fs.readdirSync(EN_DIR).filter((f) => f.endsWith('.ts') && f !== 'index.ts')) {
  const js = ts.transpileModule(fs.readFileSync(path.join(EN_DIR, f), 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS } }).outputText;
  const mod = { exports: {} };
  new Function('module', 'exports', 'require', js)(mod, mod.exports, require);
  for (const [k, v] of Object.entries(mod.exports.EN ?? {})) {
    if (k in en && en[k] !== v) console.log(`⚠️  ${f} : « ${k} » traduit deux fois différemment`);
    en[k] = v;
  }
}

const unescape = (s, q) => s.replace(new RegExp(`\\\\${q}`, 'g'), q).replace(/\\n/g, '\n').replace(/\\\\/g, '\\');
const KEY_RE = [
  /'((?:[^'\\]|\\.)*)'\s*\|\s*t\b/g, // 'texte' | t
  /"((?:[^"\\]|\\.)*)"\s*\|\s*t\b/g,
  /(?<![\w.$])t\(\s*'((?:[^'\\]|\\.)*)'/g, // t('texte')
  /(?<![\w.$])t\(\s*"((?:[^"\\]|\\.)*)"/g,
  /(?<![\w.$])tk\(\s*'((?:[^'\\]|\\.)*)'/g, // tk('texte') : constant translated where shown
  /(?<![\w.$])tk\(\s*"((?:[^"\\]|\\.)*)"/g,
];

const only = process.argv.slice(2).map((p) => path.join(APP, p));
const files = only.length ? only : walk(APP);
const used = new Set();
let missing = 0;
for (const f of files) {
  const src = fs.readFileSync(f, 'utf8');
  for (const [i, re] of KEY_RE.entries()) {
    for (const m of src.matchAll(re)) {
      const key = unescape(m[1], i % 2 ? '"' : "'");
      used.add(key);
      if (!(key in en)) {
        missing++;
        console.log(`❌ ${path.relative(APP, f)} : ${key}`);
      } else {
        const ph = (s) => [...s.matchAll(/\{(\w+)\}/g)].map((x) => x[1]).sort().join(',');
        if (ph(key) !== ph(en[key])) console.log(`⚠️  ${path.relative(APP, f)} : paramètres différents « ${key} » → « ${en[key]} »`);
      }
    }
  }
  // t(`…`) : a template literal can't be a key
  for (const m of src.matchAll(/(?<![\w.$])t\(\s*`/g)) console.log(`⚠️  ${path.relative(APP, f)} : t(\`…\`) interdit, utiliser t('… {x} …', { x })`);
}
if (!only.length) {
  const unused = Object.keys(en).filter((k) => !used.has(k));
  if (unused.length) console.log(`ℹ️  ${unused.length} texte(s) anglais plus utilisé(s) :\n  ${unused.join('\n  ')}`);
}
console.log(missing ? `${missing} texte(s) sans anglais` : `✅ ${used.size} textes, tous traduits`);
process.exitCode = missing ? 1 : 0;
