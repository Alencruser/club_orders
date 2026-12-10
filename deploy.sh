#!/usr/bin/env bash
# Build the site and publish it to the folder Caddy serves for commandes.tusmo.dev, and, when its folder
# exists, the Guild Club copy (guild-club.tusmo.dev): same build, its own title and description (Discord
# link previews read index.html; the brand inside the site comes from the bot, core/edition.service.ts).
# On the VPS:  git pull && ./deploy.sh      (other folders: TARGET=/path GC_TARGET=/path ./deploy.sh)
set -euo pipefail
cd "$(dirname "$0")"
TARGET="${TARGET:-/var/www/commandes}"
GC_TARGET="${GC_TARGET:-/var/www/guild-club}"
OUT=dist/club-orders/browser
GC_OUT=dist/guild-club

npm ci --no-audit --no-fund
npx ng build
test -f "$OUT/index.html"

# --delay-updates: the new files all appear at the end, never half a site
rsync -a --delete --delay-updates "$OUT"/ "${TARGET:?}"/
echo "Site publié dans $TARGET"

if [ -d "$GC_TARGET" ]; then
  rm -rf "$GC_OUT"
  cp -r "$OUT" "$GC_OUT"
  perl -0pi -e 's#<title>.*?</title>#<title>Guild Club</title>#s; s#(name="description"\s+content=")[^"]*#${1}Guild Club : le site et le bot Discord de ta guilde WoW Forever (artisans, commandes, banque, hauts faits).#s' "$GC_OUT/index.html"
  grep -q '<title>Guild Club</title>' "$GC_OUT/index.html"
  rsync -a --delete --delay-updates "$GC_OUT"/ "${GC_TARGET:?}"/
  echo "Site Guild Club publié dans $GC_TARGET"
fi
