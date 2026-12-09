# CLAUDE.md — feelalbania.com (Feel Albania)

Ribrand + ridizajn: siti i vjetër **feel-albania.com** → siti i ri **feelalbania.com**, ndërtuar nga e para (WordPress i pastër) sipas template-it të përdoruesit. Hostimi: Hetzner Webhosting (www768.your-server.de, port 222, e njëjta llogari me Thethin). DNS: Cloudflare. Komunikimi me përdoruesin: **shqip**.
Metodologjia: skill-i **ridizajn-wordpress** + `PLANI-I-PUNES-RIBRAND.md` + `PROMPTI-I-PARE.md` (raport para veprimit, pilot para replikimit, zero humbje/zero shpikje, backup para çdo ndryshimi në server).

## Siti
- I vjetri (VETËM LEXIM): https://feel-albania.com — `~/public_html/feelalbania` (Traveltour/GoodLayers + Tour Master, Revolution Slider, WooCommerce, Jetpack, plugin SEO me sitemap_index.xml). Vetëm anglisht.
- I riu: https://feelalbania.com (tani 301 te feel-albania.com nga Cloudflare, vetëm hostet feelalbania.com + www).
- Staging: https://staging.feelalbania.com → dosja `~/public_html/feelalbania-staging` (WordPress i pastër).
- DB e staging-ut: `df7uvy_db0` @ `n4s1.your-database.de` (MariaDB 11.8), prefiksi `fa_`. Kujdes: emra DB të njëjtë ekzistojnë te hoste të tjerë (gjecaj/thethi) — dallon hosti.
- WP-CLI te serveri: `php ~/migration-backups/wp-cli.phar` (s'ka `wp` në PATH). SSH pa multiplexing (ControlMaster dështon).
- `~/public_html/feel.al` (https://feel.al, tema "tours"): **pyet para se ta prekësh**.
- SSH: `ssh -F ~/.ssh/feel_cfg fas` (çelësi `~/.ssh/feel_albania`, vetëm për këtë projekt; hiqet në fund).
- KUJDES: në llogari janë thethiguide, gjecaj e të tjera — puno VETËM brenda dosjes së staging-ut; mos prek crontab, .htaccess, DB ose dosje të tjera.
- GitHub: https://github.com/LorencBzhetaj/feel (push kur duhet ruajtur puna).

## Template-i
PDF-të e dizajnit te `C:\Users\Krris\Downloads\` (Homepage Design, Faqja kryesore e re, Të gjitha turet, Faqja e turit, Destinacioni Theth, Feel Heritage, UNESCO in Albania, Feel Albania Guide, Artikulli model, Familja jonë, Për krijuesit, Kontakti dhe kërkesa — kompjuter/telefon).

## Blloqet
- Dosja: `blocks/` → `wp-content/uploads/tg-blocks/`; montim `[tg_block file="emri"]`
- Namespace-t: <do caktohen pas template-it>
- Manifesti bllok → URL: `manifest.json`
- Plugin-i: `plugin/tg-blocks/` (konfigurimi `site-config.php`)

## Design tokens
<nga template-i; pret miratim>

## Vendime specifike
- 2026-12-09 — Rruga e mesme: WordPress i pastër te staging + vetëm tekstet/fotot/të dhënat e nevojshme nga feel-albania.com. Ruhet lista e plotë e URL-ve të vjetra për hartën 301.
- 2026-12-09 — Marka: emri, logoja dhe ngjyrat/fontet ende pa u konfirmuar (kllapat e promptit të parë bosh); ngjyrat/fontet supozohen nga template-i.

## Gjendja
Faza 0: staging gati — WP 7.2 i pastër (tema default Ipsum), admin lori_admin, Basic Auth + noindex + robots Disallow, DISABLE_WP_CRON, permalinks /%category%/%postname%/ si te i vjetri. Radha: inventari i sitit të vjetër + lista e URL-ve.
