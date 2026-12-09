#!/usr/bin/env bash
# Vendos blloqet (blocks/*.html|css|js) + fotot (assets/tg-img/) + plugin-in + temën te STAGING-u.
# Backup i versionit të mëparshëm te ~/migration-backups/feelalbania/ para çdo vendosjeje.
# Përdorim: bash tools/deploy-blocks.sh
set -e
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
TMP="C:/Users/Krris/AppData/Local/Temp/claude/s/094781765490/scratchpad/deploy"
rm -rf "$TMP" && mkdir -p "$TMP/wp-content/uploads/tg-blocks" "$TMP/wp-content/uploads/tg-img" "$TMP/wp-content/plugins/tg-blocks" "$TMP/wp-content/themes"
cp "$ROOT"/blocks/*.html "$ROOT"/blocks/*.css "$ROOT"/blocks/*.js "$TMP/wp-content/uploads/tg-blocks/"
rm -f "$TMP/wp-content/uploads/tg-blocks/_shembull-bllok.html"
# Fotot: dërgohen vetëm ato që mungojnë te serveri ose kanë madhësi tjetër
ssh -F ~/.ssh/feel_cfg fas 'cd $HOME/public_html/feelalbania-staging/wp-content/uploads/tg-img && find . -type f -printf "%s %p
" | LC_ALL=C sort' > "$TMP/../srv-img.txt"
(cd "$ROOT/assets/tg-img" && find . -type f -printf "%s %p
" | LC_ALL=C sort | LC_ALL=C comm -23 - "$TMP/../srv-img.txt" | cut -d" " -f2- > "$TMP/../new-img.txt" && tar -cf - -T "$TMP/../new-img.txt") | tar -xf - -C "$TMP/wp-content/uploads/tg-img"
echo "foto të reja: $(wc -l < "$TMP/../new-img.txt")"
cp "$ROOT"/plugin/tg-blocks/*.php "$TMP/wp-content/plugins/tg-blocks/" && rm -f "$TMP/wp-content/plugins/tg-blocks/site-config.example.php"
cp -r "$ROOT"/theme/feelalbania "$TMP/wp-content/themes/"
(cd "$TMP" && tar -cf ../deploy.tar wp-content)
scp -F ~/.ssh/feel_cfg -q "$TMP/../deploy.tar" fas:migration-work/feelalbania/deploy.tar
ssh -F ~/.ssh/feel_cfg fas 'set -e; S=$HOME/public_html/feelalbania-staging; B=$HOME/migration-backups/feelalbania; TS=$(date +%Y%m%d-%H%M%S)
cd $S && tar -cf $B/staging-tg-$TS.tar wp-content/uploads/tg-blocks wp-content/plugins/tg-blocks wp-content/themes/feelalbania 2>/dev/null || true
tar -xf $HOME/migration-work/feelalbania/deploy.tar
for f in wp-content/themes/feelalbania/*.php wp-content/plugins/tg-blocks/*.php; do php -l $f >/dev/null || { echo "GABIM PHP: $f"; exit 1; }; done
ls -1 $B/staging-tg-*.tar | head -n -10 | xargs -r rm -f
echo "deploy OK (backup: staging-tg-$TS.tar)"'
