#!/usr/bin/env bash
# Gjeneron një faqe të staging-ut me WordPress-in e serverit (pa kaluar nga Basic Auth) dhe e vendos
# te pasqyra lokale për QA (tools/preview-server.js). Përdorim: bash tools/render-local.sh /tour/<slug>/ [/faqe-tjeter/ ...]
set -e
P="C:/Users/Krris/AppData/Local/Temp/claude/s/094781765490/scratchpad"
SITE="$P/site"
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
mkdir -p "$SITE/wp-content/uploads/tg-blocks" "$SITE/wp-content/uploads/tg-img"
cp "$ROOT"/blocks/*.css "$ROOT"/blocks/*.js "$ROOT"/blocks/*.html "$SITE/wp-content/uploads/tg-blocks/" 2>/dev/null || true
cp -r "$ROOT"/assets/tg-img/* "$SITE/wp-content/uploads/tg-img/"
for U in "$@"; do
  ssh -F ~/.ssh/feel_cfg fas "cd \$HOME/public_html/feelalbania-staging && php -r '\$_SERVER[\"HTTP_HOST\"]=\$_SERVER[\"SERVER_NAME\"]=\"staging.feelalbania.com\";\$_SERVER[\"REQUEST_URI\"]=\"$U\";\$_SERVER[\"HTTPS\"]=\"on\";\$_SERVER[\"REQUEST_METHOD\"]=\"GET\";\$_SERVER[\"SERVER_PORT\"]=443;define(\"WP_USE_THEMES\",true);require \"wp-blog-header.php\";'" > "$P/render.tmp"
  mkdir -p "$SITE$U"
  sed 's#https://staging.feelalbania.com##g' "$P/render.tmp" > "$SITE${U}index.html"
  echo "OK $U ($(wc -c < "$SITE${U}index.html") byte)"
done
