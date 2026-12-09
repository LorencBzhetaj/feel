# Plani i punës: ribrand + ridizajn i një siti WordPress ekzistues në një domen të ri

*Për sesionin e ri të Claude Code. Përgatitur më 9 Dhjetor 2026, nga përvoja e thethi-guide.com.*

> **Si ta përdorësh:** hap sesionin e ri te dosja e projektit të ri dhe ngjit mesazhin e seksionit 1.
> Skill-i `ridizajn-wordpress` është i instaluar te `~/.claude/skills/`, ndaj sesioni e gjen vetë.
> Ky dokument e plotëson skill-in për rastin **ribrand + domen i ri**.

---

## 0. Vendimi i rrugës (i marrë)

> **PËR FEEL ALBANIA (vendim i përdoruesit, 9 Dhj 2026): rruga e mesme, jo kopje e plotë.** Staging = WordPress i pastër te `staging.feelalbania.com`, ndërtuar sipas template-it që dërgon përdoruesi. Nga feel-albania.com merren vetëm tekstet, fotot dhe të dhënat që duhen për template-in (lexim me SSH/WP-CLI pa ndryshuar asgjë); ndryshohen rrugës. Lista e URL-ve të vjetra mbahet për hartën 301 të lançimit. Detajet te `PROMPTI-I-PARE.md`. Tabela më poshtë mbetet si arsyetim i përgjithshëm.

**Puna bëhet në një staging që është KOPJE e plotë e sitit ekzistues, te domeni i ri.** Arsyet:

| | Staging nga siti ekzistues | Nga zero |
|---|---|---|
| Përmbajtja, fotot, Media Library, postet, gjuhët, formularët | janë aty që ditën e parë | kopjohen me dorë |
| Kontrolli "zero humbje" | automatik (mjetet e kitit krahasojnë të vjetrën me të renë) | me sy, humbjet dalin vonë |
| Autoriteti SEO | të njëjtat shtigje URL → **një rregull 301** `old.com/* → new.com/*` | hartë 301 faqe për faqe, URL të harruara = renditje e humbur |
| Ribrand-i (emri, logoja, tekstet, fotot) | bëhet rrugës, me raport + pilot | njësoj, por pa bazë krahasimi |

**Nga zero ka kuptim vetëm** kur siti i vjetër ka pak përmbajtje ose përmbajtje të dobët, ose kur struktura ndryshon krejt dhe s'mbahet asnjë URL.

**Rrugë e mesme:** nëse WordPress-i i vjetër është i rënduar (plugin-e të vjetra, builder i prishur), instalohet WordPress i pastër te staging dhe importohen vetëm përmbajtja + Media Library (WP-CLI export/import). Vendoset pas inventarit (faza 1).

---

## 1. Mesazhi i parë për sesionin e ri (ngjite siç është, plotëso kllapat)

```
Projekt i ri: ribrand + ridizajn i [SITI I VJETËR, p.sh. old.com] në domenin e ri [new.com].
Përdor skill-in ridizajn-wordpress dhe ndiq PLANI-I-PUNES-RIBRAND.md (në këtë dosje).
Komuniko me mua shqip. Unë jap vetëm direktivat; ti punon me SSH + WP-CLI dhe me panelin Browser
(ku hyj vetë në wp-admin). Fillo me fazën 0–1: kontrollo aksesin, pastaj më jep inventarin. Mos ndrysho
asgjë para se të miratoj inventarin.
Marka e re: [emri], logo: [skedari], ngjyrat/fontet: [nëse ka], gjuhët: [EN / SQ / …].
Hostimi: [Hetzner / tjetër], DNS: [Cloudflare / tjetër].
```

---

## 2. Çfarë duhet të përgatisësh ti (një herë, para fillimit)

### 2.1 Dosja e projektit
- Krijo dosjen, p.sh. `C:\Users\Public\<projekti>\`, dhe vendos këtu këtë dokument.
- Hap sesion të ri te Claude Code (desktop) **me këtë dosje si dosje pune**.
- Sesioni ngre kitin vetë: `node ~/.claude/skills/ridizajn-wordpress/kit/init.js <dosja>` (plugin-i TG Blocks, mjetet, `CLAUDE.md`, `git init`).

### 2.2 Domeni i ri dhe staging-u
1. **Domeni i ri te DNS-i:** shto domenin te Cloudflare (ose te DNS-i yt) dhe te hostimi (Hetzner konsoleH → domeni / addon domain).
2. **Nën-domeni i staging-ut:** `staging.new.com`, me rekord A/AAAA drejt serverit (Cloudflare: i proxy-uar, SSL "Full (strict)").
   - Alternativë: dosje `new.com/staging/`, si `gjecaj.al/staging`.
3. **Dosja te serveri:** p.sh. `~/public_html/<projekti>-staging/`, me DB të re (emri/përdoruesi i DB-së i krijuar nga ti te paneli i hostimit).
   - Fjalëkalimin e DB-së **mos ma shkruaj në chat**. Vendose ti te `wp-config.php`, ose lëre sesionin ta lexojë nga `wp-config.php` i kopjuar pa e printuar.
4. **Kopja e sitit të vjetër te staging-u** (e bën sesioni me SSH, pasi të ketë akses):
   - **I njëjti server (Hetzner):** `rsync` i skedarëve + `wp db export` / `wp db import` + `wp search-replace 'https://old.com' 'https://staging.new.com' --all-tables --precise`.
   - **Server tjetër:** më jep SSH edhe për serverin e vjetër (çelës më vete). Nëse s'ka SSH, bëj ti një backup të plotë (Duplicator / All-in-One WP Migration / backup i hostimit) dhe ma vendos te serveri i ri.

### 2.3 Aksesi për agjentin (pa fjalëkalime në chat)
- **SSH** (rruga kryesore, si te Thethi):
  1. Sesioni krijon një çelës të ri vetëm për këtë projekt: `ssh-keygen -t ed25519 -f ~/.ssh/<projekti>`. Ty të jep **vetëm pjesën publike** (`.pub`).
  2. Ti e shton te hostimi: Hetzner konsoleH → *SSH Keys* (ose `~/.ssh/authorized_keys`).
     - Te Hetzner Webhosting SSH-ja është në portin **222**.
     - Më jep hostin dhe përdoruesin (p.sh. `www768.your-server.de`, `df7uvy`).
  3. Sesioni krijon `~/.ssh/<projekti>_cfg` me alias-in e hostit dhe provon `ssh … 'wp --info'`.
  4. Në fund të projektit, çelësin e heq ti nga hostimi.
  - **Kujdes:** te Hetzner Webhosting SSH-ja është e llogarisë, jo e sitit. Nëse projekti i ri është në të njëjtën llogari me sitet e tjera (Thethi, Gjeçaj), çelësi hap edhe ato. Prandaj sesioni punon VETËM brenda dosjes së projektit të ri dhe s'prek crontab-in, `.htaccess`-in apo databazat e siteve të tjera. Për ndarje të plotë, projekti i ri vendoset në një llogari hostimi më vete.
  - **Vendosja në server e bën sesioni vetë:** backup (DB + skedarët që preken) te `~/migration-backups/<projekti>/` → ngarkim me `scp` → fshirje e cache-it → verifikim te faqja. Ty të raporton çfarë ndryshoi dhe ku është backup-i.
- **wp-admin:** **hyn ti vetë** te paneli Browser i aplikacionit, te `https://staging.new.com/wp-admin/`. Sesioni punon me sesionin tënd të hapur dhe s'e sheh fjalëkalimin. Pjesën më të madhe (përmbajtje, opsione, Polylang, media) e bën me WP-CLI përmes SSH, pa wp-admin.
- **Mos më jep:** fjalëkalime (wp-admin, DB, FTP, email), "Application Passwords", çelësa API/PayPal/Stripe. Kur duhet diçka e tillë, e vendos ti dhe sesioni të udhëzon.

### 2.4 Mbrojtja e staging-ut (e bën sesioni, ti e konfirmon)
- **noindex:** *Settings → Reading → Discourage search engines* + header `X-Robots-Tag: noindex, nofollow`.
- **Fjalëkalim HTTP** (Basic Auth me `.htpasswd`, ose "Password protect" te paneli i Hetzner). Fjalëkalimin e vendos ti; ma thua vetëm që është aktiv.
- **Pa email-e dhe pagesa reale nga staging-u:**
  - formularët dërgojnë te një adresë prove;
  - pagesat në sandbox ose të çaktivizuara;
  - cron-et që dërgojnë email (newsletter, rikujtime) të ndalura.
- **Pa lidhje me shërbimet e live-it:** GA/pixel-at të çaktivizuar te staging-u, që të mos ndoten statistikat.

---

## 3. Fazat e punës (sesioni i ndjek me radhë; çdo fazë mbyllet me raport dhe pret miratimin tënd)

| Faza | Çfarë bëhet | Çfarë merr ti për miratim |
|---|---|---|
| **0. Aksesi** | Provë SSH + WP-CLI. Versionet (WP, PHP, tema, builder, plugin-et). Backup i parë i staging-ut. | Lista e plugin-eve, çfarë s'duhet prekur. |
| **1. Inventari** | Sitemap-et për gjuhë, të gjitha faqet/postet (lloji, gjuha, përmbajtja: e plotë / bosh / shabllon), menuja, formularët, URL-të që renditen (nga Search Console nëse ma jep), fotot. **Vendimi:** kopje e plotë apo WordPress i pastër + import. | Raporti i inventarit + propozimi i strukturës. |
| **2. Marka e re** | Design tokens te `tg-global.css` (ngjyrat, fontet, radius, hija) nga marka jote; logoja (SVG/PNG, version i bardhë për sfonde të errëta); kontroll kontrasti AA. Asnjë ngjyrë e sajuar. | Faqe paraprake me paletën + header/footer. |
| **3. Pilotët** | Faqja më e pasur e çdo familjeje (homepage, një faqe shërbimi/produkti, një post, kontakti) si bllok `[tg_block]`. Tekst VERBATIM nga origjinali; ndryshimet e ribrand-it vetëm sipas listës sate. | Pilotët në staging (desktop + celular). |
| **4. Replikimi** | Gjenerator për çdo familje → të gjitha faqet; kontrolli "mungojnë: 0" për çdo bllok; gjuha e dytë (A/B/C si te skill-i). | Lista e faqeve të ndërtuara + mungesat e mbetura (informacion që duhet nga ti). |
| **5. Ribrand-i i përmbajtjes** | Emri i vjetër → i ri, kontaktet, lidhjet sociale, fotot që zëvendëson. **Gjithmonë me listë:** çfarë ndryshon, ku, me çfarë. Asnjë zëvendësim i verbër (emri i vjetër mund të jetë pjesë e historisë/citimeve). | Lista e zëvendësimeve para se të aplikohen. |
| **6. Shpejtësia + SEO + alt-et** | WebP/srcset, fontet lokale, meta/OG/JSON-LD, titujt dhe përshkrimet, sitemap pa URL 301/dublikata, alt EN/SQ duke parë fotot. | Lighthouse para/pas, lista e titujve. |
| **7. QA** | `link-audit` (0 të prishura), `qa-mobile` (390 px), formularët (vetëm në staging, te adresa prove), kontroll sigurie i lehtë. | Raporti final i staging-ut. |
| **8. Lançimi** | Seksioni 4 më poshtë. | Konfirmimi yt për ditën dhe orën. |

**Rregullat e forta të skill-it vlejnë gjatë gjithë punës:**
- zero humbje / zero shpikje;
- raport para veprimit;
- pilot para replikimit;
- backup para çdo ndryshimi në server;
- commit lokal pas çdo hapi.

---

## 4. Dita e lançimit (domeni i ri live + i vjetri me 301)

**Para ditës:**
1. Ul TTL-në e DNS-it.
2. Përgatit rregullin 301 te domeni i vjetër dhe provoje me disa URL.
3. Listo URL-të e vjetra (sitemap + Search Console + Wayback) për kontrollin pas lançimit.
4. Kontrollo **email-in e domenit të vjetër** (MX). Email-i s'duhet të prishet nga ndryshimet e DNS-it.

**Lançimi:**
1. Backup i plotë: staging-u + siti i vjetër (skedarë + DB).
2. Staging → live te `new.com`:
   - `wp search-replace 'https://staging.new.com' 'https://new.com' --all-tables --precise`;
   - blloqet globale me URL absolute;
   - hiq noindex + Basic Auth;
   - "Discourage search engines" OFF;
   - cache i pastër.
3. **Domeni i vjetër → 301 për çdo shteg:** `old.com/<shtegu>` → `new.com/<shtegu>`.
   - Bëhet me Cloudflare Redirect Rule ose `.htaccess`.
   - Ruhen shtegu dhe query string-u. Një hap, pa zinxhirë: `http://www.old.com/x` → `https://new.com/x` direkt.
4. Shtigjet që ndryshojnë gjatë ridizajnit marrin 301 të veçantë (lista nga faza 1).
5. **Formularët, pagesat, email-et** te adresat reale; GA4 / Consent te domeni i ri.

**Pas lançimit (ti, me udhëzimin e sesionit):**
1. **Search Console:**
   - prona e re `new.com` (Domain property me TXT te DNS);
   - sitemap;
   - te prona e vjetër: *Settings → Change of address* → `new.com`.
2. **Profili i biznesit në Google**, lidhjet sociale, direktoritë, Booking/TripAdvisor e ngjashme → URL e re.
3. **GA4:** shto domenin e ri te data stream-i; shëno konvertimet.
4. **Mbaj domenin e vjetër dhe 301-at të paktën 1 vit** (më mirë përgjithmonë). Mos e lër domenin e vjetër të skadojë.
5. **Kontrolli i sesionit:**
   - 100% e URL-ve të vjetra → 301 → 200 te domeni i ri;
   - 0 lidhje të prishura;
   - sitemap pa URL 301;
   - QA celular;
   - kërkimi i sitit funksionon.

---

## 5. Kurthe nga Thethi që vlejnë edhe këtu
- **Cloudflare** ruan 404-at e fotove 4 orë: mos kontrollo URL fotosh para se t'i ngarkosh (`?x=1` e anashkalon). Rocket Loader OFF.
- **Hostimi / WAF** bllokon IP-në kur provohen shtigje të ndjeshme (`.env`, `wp-config.php.bak`). Sesioni s'i provon kurrë.
- **Polylang:**
  - WP s'lejon slug të njëjtë në dy gjuhë → `-2`;
  - `post__not_in` "përkthehet" te gjuha e query-t → përjashtimet në sitemap për gjuhë.
- **Divi:** faqet me Builder aktiv s'ruhen nga redaktori klasik → përmbajtja ndryshohet me REST/WP-CLI.
- **Emrat e skedarëve VETËM ASCII** (unzip-i prish `ç`, `ë`, `–`).
- **WP Super Cache:** fshi cache-in pas çdo ndryshimi. Faqet me formularë mund të mos ruhen në cache, dhe kjo është me qëllim.
- **Menuja:** mos e dyfisho në HTML (desktop + celular). Te Thethi lidhjet e celularit janë te `<template>` dhe ndërtohen kur hapet paneli.

---

## 6. Lista konkrete: çfarë i jep sesionit të ri

### A. Informacione (në mesazhin e parë)
1. URL-ja e sitit të vjetër dhe domeni i ri.
2. Ku është hostimi i sitit të vjetër (Hetzner, i njëjti server, apo tjetër) dhe DNS-i (Cloudflare?).
3. Marka e re: emri, logoja (SVG ose PNG e madhe), ngjyrat/fontet, ose "propozo ti".
4. Gjuhët e sitit.
5. Ndryshimet e përmbajtjes që di që në fillim (shërbime që hiqen/shtohen, kontaktet e reja).

### B. Sit-i ekzistues (vetëm lexim; aty s'ndryshohet asgjë)
- **SSH te serveri i tij**: sesioni krijon çelësin, ti shton `.pub`-in. Me këtë bëhet kopja te staging-u dhe inventari.
  - Pa SSH (hostim tjetër): ti bën një backup të plotë (backup i hostimit, Duplicator ose All-in-One WP Migration) dhe e vendos te serveri i ri.
- **wp-admin**: hyn ti vetë te paneli Browser kur sesioni ta kërkojë (Theme Builder, cilësime plugin-esh, licenca). Pa fjalëkalim në chat dhe pa përdorues të ri për agjentin.

### C. Serveri i ri / staging-u (para fazës 0)
- Domeni i ri i shtuar te Cloudflare dhe te Hetzner konsoleH; nën-domeni `staging.<domeni>` me SSL.
- Dosje bosh te serveri + databazë e re (krijuar nga ti te konsoleH). Emrin e DB-së dhe përdoruesin ia jep; fjalëkalimin e vendos ti te `wp-config.php` (sesioni të udhëzon).
- Çelësi SSH i projektit (i njëjti `.pub` nëse të dy sitet janë në të njëjtën llogari Hetzner).
- Pas kopjimit: te wp-admin i staging-ut hyn ti me të njëjtat llogari si te siti i vjetër.

### D. Të dhëna për SEO (para fazës 1)
- **Search Console** e sitit të vjetër: ose hyn ti te paneli Browser dhe sesioni e lexon, ose eksporto *Performance → Pages* dhe *Queries* (12 muajt e fundit).
- **GA4** (nëse ka): raporti *Pages and screens* i 12 muajve, ose hyrje te paneli Browser.
- Me këto sesioni di cilat URL kanë trafik dhe s'duhen humbur në 301.

### E. Licencat dhe llogaritë e jashtme (i bën ti, sesioni të udhëzon)
- Licencat e temës/plugin-eve me pagesë (p.sh. Divi/Elegant Themes, FormCraft) për domenin e ri.
- Cloudflare: DNS, Redirect Rules, purge.
- Pagesat (PayPal/Stripe), email-et e formularëve, reCAPTCHA: te staging-u të fikura; te lançimi i vendos ti.

### F. Çfarë NUK i jep
Fjalëkalime (wp-admin, DB, FTP, email), "Application Passwords", çelësa API (PayPal, Stripe, Google), kode 2FA.
