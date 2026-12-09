#!/usr/bin/env bash
# Gjeneron faqe të staging-ut me WordPress-in e serverit (pa kaluar nga Basic Auth) dhe i vendos
# te pasqyra lokale për QA (tools/preview-server.js). Përdorim: bash tools/render-local.sh /tour/<slug>/ [/faqe-tjeter/ ...]
# NJË lidhje SSH për të gjitha faqet (shumë lidhje radhazi → serveri e bllokon përkohësisht portin).
set -e
P="C:/Users/Krris/AppData/Local/Temp/claude/s/094781765490/scratchpad"
SITE="$P/site"
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
mkdir -p "$SITE/wp-content/uploads/tg-blocks" "$SITE/wp-content/uploads/tg-img" "$P/send"
cp "$ROOT"/blocks/*.css "$ROOT"/blocks/*.js "$ROOT"/blocks/*.html "$SITE/wp-content/uploads/tg-blocks/"
cp -r "$ROOT"/assets/tg-img/* "$SITE/wp-content/uploads/tg-img/"
cp "$ROOT/tools/inv/render.php" "$P/send/"; printf '%s\n' "$@" > "$P/send/urls.txt"
(cd "$P/send" && tar -cf - render.php urls.txt) | ssh -F ~/.ssh/feel_cfg fas '
D=$(mktemp -d $HOME/migration-work/feelalbania/render.XXXX); cd "$D" && tar -xf - && mkdir out && cd $HOME/public_html/feelalbania-staging
while read -r U; do mkdir -p "$D/out$U"; php "$D/render.php" "$U" < /dev/null > "$D/out${U}index.html"; done < "$D/urls.txt"
cd "$D/out" && tar -czf - . ; rm -rf "$D"' > "$P/render.tgz"
(cd "$SITE" && tar -xzf ../render.tgz)
for U in "$@"; do sed -i 's#https://staging.feelalbania.com##g' "$SITE${U}index.html"; echo "OK $U ($(wc -c < "$SITE${U}index.html") byte)"; done
