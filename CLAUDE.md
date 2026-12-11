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
- Namespace-t: .tg-head/.tg-foot (globale), .tg-tour (turet), .tg-tours (lista), .tg-dest (destinacionet), .tg-home, .tg-post (Feel Guide), .tg-page (faqe të tjera)
- Manifesti bllok → URL: `manifest.json`
- Plugin-i: `plugin/tg-blocks/` (konfigurimi `site-config.php`)

## Design tokens
Të matura nga pikselët e PDF-ve: bg #ffffff · kartat #f6f6f4 · vend-mbajtës #e4e7e0 · tekst/butona #2e2e2e · e verdhë CTA #ffc523 · cyan #1ee0e0 · lime #88ed2f · portokalli #e18436. Shirit 4-ngjyrësh në krye. Fontet: Montserrat (për sy) + font dore për sloganin — PA KONFIRMUAR. Logo origjinale: pret nga përdoruesi.

## Vendime specifike
- 2026-12-09 — Rruga e mesme: WordPress i pastër te staging + vetëm tekstet/fotot/të dhënat e nevojshme nga feel-albania.com. Ruhet lista e plotë e URL-ve të vjetra për hartën 301.
- 2026-12-09 — Marka: emri, logoja dhe ngjyrat/fontet ende pa u konfirmuar (kllapat e promptit të parë bosh); ngjyrat/fontet supozohen nga template-i.

- 2026-12-09 — **Propozimi u miratua** (PROPOZIMI-STRUKTURA.md): WP i pastër + temë e lehtë e jona + TG Blocks; turet nga JSON → gjenerator; URL-të /tour/<slug>/ dhe postet /<kategoria>/<slug>/ ruhen; faqet e reja + 301.
- 2026-12-09 — **Pa pagesë online**: kërkesë (formular tg-request) + WhatsApp. Tour Master, WooCommerce, RevSlider, GoodLayers s'kalojnë. Rezervimet e vjetra mbeten te DB-ja e vjetër.
- 2026-12-09 — Kontaktet nga template-i miratohen: WhatsApp/Viber +355 68 338 8205, tel +355 69 556 7089, adresa Rruga Lord Bajron, Tirana 1025. Rrjetet sociale = ato të sitit të vjetër.
- 2026-12-09 — Kërkesat e formularit shkojnë (për momentin) te email-i i sitit të vjetër: info@feel-albania.com. Te staging dërgohen te adresa prove (vendos përdoruesi), jo te info@.
- 2026-12-09 — Redaktimi i tureve: me JSON nga sesioni (përdoruesi s'kërkoi editim te wp-admin; shtohet më vonë nëse kërkohet).
- 2026-12-10 — **Çmimi i turit**: faqja tregon "from €X"; sapo vizitori prek formularin, del totali sipas personave + për person (cfg/cmimet.json, totale grupi nga siti i vjetër). null ose mungesë = "We will send you the price". Çmimi i shfaqur shkon te kërkesa dhe te WhatsApp.
- 2026-12-10 — **Thethi u miratua** si model për destinacionet. Në fund të punës, para lançimit: **audit i fotove** (disa s'janë të qarta).
- 2026-12-10 — **Home u miratua**, me kusht që "Find my tour" të japë rezultatet te vetë Home (jo te /tours/): ndjesia ose vendi + ditët + personat + nisja, çmimi i grupit, turet e afërta me arsyen. Kodi: blocks/tg-home.js; etiketat shtesë: ALSO te tools/lib/card.js. Zgjedhjet kalojnë te formulari i turit me ?people=&start=.
- 2026-12-10 — **Postet e vjetra (60) NUK kalohen për momentin** (vendim i përdoruesit). Feel Guide nuk i lidh; te harta 301 janë të shënuara si të pazgjidhura. Duhen vendosur para lançimit (kalim ose 301), përndryshe japin 404.
- 2026-12-10 — UNESCO e verifikuar te whc/ich.unesco.org: 4 vende + 5 tradita të gjalla (template-i thoshte ndryshe për traditat).
- 2026-12-10 — **Services** shtohet te menuja (kompjuter + celular), me kërkesë të përdoruesit.
- 2026-12-10 — **Find my tour glass = PROVË**, pret vendimin. Kthimi: `GLASS = false` te tools/lib/pages.js → gen-pages → deploy (CSS: .is-glass te tg-home.css).
- 2026-12-10 — Review-t: vetëm notat publike me lidhje (tools/lib/reviews.js: Tripadvisor 4.7/37, Google 4.1/20), pa JSON-LD. Të përditësohen para lançimit. Review-ja "Gesi" te DB-ja e vjetër s'përdoret (pa rezervim).
- 2026-12-11 — **Harta**: përdoret Rruga Lord Bajron, Tirana, me pikën e sitit të vjetër (41.3392337, 19.7939974). Lidhja goo.gl/maps/HCqQ… NUK përdoret për adresën (çon te profili në Shkodër), vetëm për review-t e Google.
- 2026-12-11 — Krahasimi white/glass: /wp-content/uploads/tg-blocks/krahaso.html + ?look=white|glass (tg-home.js). Pas vendimit FSHI: blocks/krahaso.html (edhe te serveri) dhe rreshtin e look-ut.
- 2026-12-11 — **Katër faqet "Feel the mountains / history / nature / water"** (template-et e 4dritaretelogos.zip) janë faqe të veçanta: /feel-the-<x>/. Gjeneruesi tools/lib/feel.js (ndryshimet ndaj template-it te koka e skedarit), blocks/tg-feel.css + .js, namespace .tg-feel. Menuja ka "Feel ▾"; pllakat e Home-it dhe Feel Guide çojnë atje; /tours/?feel= mbetet si filtër. Turet me [PRICE]/PROPOSAL s'shfaqen, janë "On request". Contact mbush mesazhin nga ?wish= ose ?feel=&days=&like=.
- 2026-12-11 — **Katër faqet "Feel the…" u miratuan.** Në celular (≤640px) kutitë vetëm me tekst që rrinë njëra nën tjetrën bëhen **pa kuti**: shenjë e vogël ngjyre + vijë e hollë (Why feel it, Good to know, UNESCO Living heritage, For creators, review-t te Our family; **te Home review-t mbeten karta**). Kompjuteri s'ndryshon. I njëjti rregull për faqet e reja; kuti mbeten vetëm për gjëra që klikohen/hapen ose kanë foto.
- 2026-12-11 — Glass në celular: fotoja ka përmasën e versionit të bardhë (--h te .is-glass, tg-home.css) dhe poshtë kartës vazhdon si pasqyrim (::before). Zgjedhja white/glass ende e hapur.
- 2026-12-11 — **Feel Stories** (PDF "Feel Albania – homepage dhe Feel Stories"): të 60 postet e vjetra KALOHEN me të njëjtat URL (zëvendëson vendimin e 2026-12-10). Pilot: /stories/ + 2 histori (9521, 8327); 58 të tjerat pas miratimit (tani karta "Coming soon" pa lidhje). Autorët: vetëm emri + inicialet (GG/FA), pa bio e foto. Teksti fjalë për fjalë. "Guest voices" si filtër del kur të ketë histori të ftuarish.
- 2026-12-11 — **"Draw your Feel Albania" u ndërtua** me kërkesë të përdoruesit: /draw-your-feel-albania/ (69) + shiriti te Home + lidhja te fundi. 15 destinacionet + Gjakova e Deçani (ndalesa të turit 8837, pa faqe); harta përfshin **Kosovën** (kërkesë e përdoruesit, tools/data/kosovo.json), turet nga `places` te card.js, karta PNG 1080×1350 (canvas), WhatsApp, ?places=a,b. Kodi: tools/lib/draw.js, blocks/tg-draw.css + .js. Faqja është propozimi ynë (template-i ka vetëm shiritin); butoni Copy my link. **U miratua 2026-12-11.**
- 2026-12-11 — **58 historitë e tjera: PRITEN**, përdoruesi do ta thotë vetë kur zhvillohen. Mos i fillo pa fjalën e tij/saj.

## Gjendja
Feel Stories: /stories/ (66), /the-legends/the-legend-of-rozafa/ (67), /blog/authentic-albanian-cuisine/ (68). Permalink-u i staging-ut: /%category%/%postname%/. Kodi: tools/lib/stories.js, cfg/stories.js (tema/lloji/teksti i kartës), cfg/stories-extra.js (alt-et, BUILT = historitë e ndërtuara), blocks/tg-story.css + tg-stories.js; postet WP: tools/inv/stories-create.php (lista JSON). Fotot: burimi/img-stories/ (jo në git).
Në staging (2026-12-10): 22 turet (ID 5, 7–27), /tours/ (28), /destinations/ (29) + 15 destinacione (30, 32–45), /contact/ (46), home (47, page_on_front), Feel Guide (48) + 3 udhëzues (49–51), Heritage (52), UNESCO (53), Our family (54), For creators (55), Services (56) + 3 (57–59), Privacy (60), Terms (61), 404 (bllok page-404).
Edhe Feel the mountains/history/nature/water (62–65, 2026-12-11).
Presin miratimin: Contact, /destinations/, faqet 48–61 (Privacy/Terms = draft, t'i lexojë klienti).
Mbeten: 58 historitë, çmimet që mungojnë, auditi i fotove, kërkesë prove me email real, lançimi.
Harta 301: plugin/tg-blocks/site-redirects.php (vepron vetëm kur faqja është 404); kontroll: tools/inv/redirects-check.php me inventari/urls-sitemap.tsv.
Fotot nga template-i: pas tpl-crop.js → node tools/inv/tpl-clean.js (heq buzët/qoshet e bardha); pastaj fshi webp-të e vjetra te assets/tg-img, sepse img.js s'i rigjeneron.
Te Home mungojnë me qëllim: Vjosa/Narta/Bunker beach. Media bank = me kërkesë (pa shkarkim), derisa klienti të thotë cilat foto lirohen. Kufiri i Shqipërisë: tools/data/albania.json.
Pyetjet për klientin: TURET-PER-KLIENTIN.md + PILOTI-1-TURI.md.
Faqet: cfg/dest/*.json, tools/lib/card.js, tools/lib/pages.js (hub, contact, home), tools/lib/more.js (faqet e tjera) → node tools/gen-pages.js; faqe e re WP: cfg/faqet.json + tools/inv/pages-create.php. Fotot nga template-i: tools/inv/tpl-crop.js. Përmbajtja e vjetër: burimi/posts-all.json.
Rrjedha e tureve: tools/inv/tour-cfg.js (cfg nga burimi/tours-all.json; alt-et te cfg/foto-alt.json) → tools/gen-tours.js → tools/tours-check.js → bash tools/deploy-blocks.sh. QA lokale: bash tools/render-local.sh <url...> + preview-staging-render (një lidhje SSH; shumë lidhje radhazi bllokojnë portin 222).
