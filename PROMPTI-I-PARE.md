# Prompti i parë për sesionin e ri (ngjite siç është; plotëso vetëm kllapat e markës)

```
Projekt i ri: Feel Albania. Siti i ri feelalbania.com ndërtohet nga e para mbi bazën e template-it
që do të të dërgoj; burimi i përmbajtjes është siti i vjetër feel-albania.com.
Përdor skill-in ridizajn-wordpress dhe PLANI-I-PUNES-RIBRAND.md (në këtë dosje) për metodën,
backup-et, SEO-në dhe lançimin; por rruga këtu NUK është kopje e plotë e sitit të vjetër:
- Staging = WordPress i PASTËR te staging.feelalbania.com, ndërtuar sipas template-it.
- Nga feel-albania.com merr VETËM tekstet, fotot dhe të dhënat (turet, çmimet, kontaktet) që duhen
  për të mbushur template-in. Do të ndryshohen rrugës, ndaj mos e kopjo sitin e vjetër të gjithin.
- Ruaj listën e plotë të URL-ve të sitit të vjetër (sitemap + turet), për hartën 301 të lançimit.
Komuniko me mua shqip. Unë jap vetëm direktivat dhe miratimet; ti punon me SSH + WP-CLI dhe me
panelin Browser (ku hyj vetë në wp-admin). Raporto para se të veprosh, pilot para replikimit,
zero shpikje, backup para çdo ndryshimi në server. Asnjë fjalëkalim në chat.

Çfarë dihet tashmë (verifikuar nga sesioni i Thethit, 9 Dhj 2026):
- feel-albania.com: WordPress, vetëm anglisht, pas Cloudflare. Tema Traveltour (GoodLayers) + child,
  plugin-et GoodLayers Core, Tour Master (turet + rezervimet), Revolution Slider, WooCommerce, Jetpack,
  plugin SEO me sitemap_index.xml (tour, portfolio, tour-destination, tour-activity...).
  Rreth 25 faqe, 60 poste + turet. Analytics i vjetër UA.
- feelalbania.com: tani ridrejton me 301 (rregull te Cloudflare) te feel-albania.com, duke ruajtur
  shtegun. Në lançim kthehet e kundërta: feel-albania.com/* -> feelalbania.com/* (301 faqe për faqe
  ku URL-të ndryshojnë). staging.feelalbania.com s'ekziston ende.
- Hostimi: Hetzner Webhosting, e NJËJTA llogari me Thethin (www768.your-server.de, port 222).
  Siti i vjetër: ~/public_html/feelalbania (4.4 GB) -> vetëm LEXIM (WP-CLI/REST, pa ndryshuar).
  Ka edhe ~/public_html/feel.al (WordPress me temën "tours", del te https://feel.al): më pyet para se ta prekësh.
- Në të njëjtën llogari janë thethiguide, gjecaj dhe sajte të tjera: puno VETËM brenda dosjes së
  staging-ut të këtij projekti. Mos prek crontab-in, .htaccess-in, databazat apo dosjet e të tjerëve.

Hapi i parë (faza 0):
1. Krijo çelësin SSH të këtij projekti dhe më jep pjesën .pub.
2. Më udhëzo HAP PAS HAPI (një hap në një mesazh, me emrat e saktë të menuve/fushave dhe vlerat
   që shkruaj; pas "u bë" verifikoje vetë dhe vetëm pastaj kalo te hapi tjetër) për ato që bëhen
   vetëm nga paneli: te konsoleH nën-domeni staging.feelalbania.com + document root-i, databaza e re,
   SSL dhe Password protection; te Cloudflare rekordi DNS i staging-ut (proxied). Rregulli i
   ridrejtimit feelalbania.com -> feel-albania.com kap vetëm hostet feelalbania.com dhe
   www.feelalbania.com, ndaj staging-u s'ka nevojë për përjashtim — verifikoje me curl.
   Fjalëkalimin e databazës s'ma kërko: më thuaj ku ta vendos te wp-config.php.
   Pastaj instalimin e WordPress-it dhe konfigurimin e bën vetë me SSH/WP-CLI.
3. Pasi të kesh akses: inventari i sitit të vjetër (faqet, turet, kategoritë, fotot, formularët,
   rezervimet, plugin-et) + lista e URL-ve. Mos ndërto asgjë para se të shohim template-in.
Pastaj, kur të dërgoj template-in: më propozo strukturën dhe teknologjinë (temë e lehtë + kiti
TG Blocks, apo tjetër), si do zëvendësohen rezervimet e Tour Master-it, dhe prit miratimin.

Marka: emri [Feel Albania / tjetër], logo: [skedari ose "do ta dërgoj"], ngjyrat/fontet: [nga template-i].
```
