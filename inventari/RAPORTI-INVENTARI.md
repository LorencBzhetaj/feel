# Inventari i feel-albania.com (9 Dhjetor 2026)

Gjithçka u lexua me SSH/WP-CLI (`--skip-plugins --skip-themes`) dhe nga sitemap-et publike. **Te siti i vjetër s'u ndryshua asgjë.**
Të dhënat e plota: `inventari.json` (çdo faqe/tur/post me fjalët, fotot, taksonomitë, SEO), `urls-sitemap.tsv` (383 URL).

## 1. Teknika
| | |
|---|---|
| WordPress / PHP | 7.2 / 8.2 |
| Tema | Traveltour 4.2.1 + child (GoodLayers page builder te meta `gdlr-core-page-builder`) |
| Plugin-e aktive | GoodLayers Core (+Personnel, Portfolio, Twitter), **Tour Master 4.2.3**, Revolution Slider 6.7, WooCommerce 11.3 + Services, Jetpack 16.4, Yoast SEO 29, WebP Express, One Click SSL, Plugin Load Filter |
| Joaktive | Contact Form 7, FormCraft, Redirection, W3 Total Cache, WP Mail SMTP, Schema, PayPal-et e WooCommerce, Chaty, Bluehost… |
| Gjuha | vetëm anglisht |
| Permalinks | postet `/%category%/%postname%/` (p.sh. `/blog/…`), turet `/tour/<slug>/`, portfolio `/portfolio/<slug>/` |
| Faqja kryesore | faqja "Feel Albania" (ID 5229), tagline "Feel Albania in every step" |

## 2. Përmbajtja
| Lloji | Publikuar | Shënime |
|---|---|---|
| **Ture** | **22** | 13 ditore, 9 shumëditore; 374–1639 fjalë secili; 6–18 foto secili |
| **Poste** | **60** (+3 draft) | 47 600 fjalë gjithsej; blog 30, sightseeing 27, albanian-alps 8, tirane 6, unesco-sites 5, riviera 5, the-legends 5; 35 nga 2019, 3 nga 2025 |
| **Faqe** | **25** (+3 private, 2 draft) | shih §3 |
| **Portfolio** | **5** | About Albania, Tourist Info, Food & Drink, Transfers, Affiliates (faqe informative, 116–1299 fjalë) |

### Turet (çmimi "nga", €; kohëzgjatja në ditë)
| Turi | € | Ditë |
|---|---|---|
| 8 Days on the Peaks of Balkan and Accursed Mountains | 430 | 8 |
| 4-Day Adventure: Komani Lake, Shala River, Valbona → Theth | 200 | 4 |
| 2 Days Tour to Komani Lake and Shala River | 160 | 2 |
| 3 Days Exploring the Best of Thethi National Park | 130 | 3 |
| 3 Day Tour: Komani Lake, Valbona Valley, Thethi NP | 130 | 3 |
| Visit Korca and Voskopoja (2 days) | 99 | 2 |
| Mount Korab, two days (Tirana/Shkodra) | 95 | – |
| Exploring Best Thethi's Attractions in Two Days | 90 | 3 (!) |
| 2 Days Cultural Tour: Ardenica, Apollonia, Berati | 89 | 2 |
| Gjirokastra Day Tour from Tirana | 66 | 1 |
| Prizren, Decani Monastery and Gjakova (day) | 60 | 1 |
| One Day Komani Lake and Shala River from Tirana | 55 | 1 |
| Private 4WD Day Tour to Thethi NP | 45 | 1 |
| Berat, Thousand-One Windows City | 40 | 1 |
| Shala River & Komani Lake from Shkodër | 40 | 1 |
| Explore Shkodra (day from Tirana) | 40 | 1 |
| Kruja, Preza, Durrës — three castles | 35 | 1 |
| History and Artisan Tour in Kruja Castle | 30 | 1 |
| Durrës and Cape of Rodon (day) | 27 | 1 |
| Communism History Tour in Tirana | 22 | 1 |
| Ancient City of Durrës (day) | 19 | 1 |
| Explore and Feel Tirana — walking tour | 9 | 1 |

Divergjenca për t'u konfirmuar: "Two Days" me kohëzgjatje 3; Mount Korab pa kohëzgjatje. Çmimet janë ato te Tour Master sot; nuk di sa janë aktuale.

### Taksonomitë e tureve
- **tour_category** 19 (Adventure, Archaeology, Bike*, Byzantine art, Countryside, Cultural & Thematic, Custom-made, Day tours, Dental*, Food & Wine*, Hiking, Multi-day, Pilgrimages, Self-guided, UNESCO, Walking & Trekking, Wildlife, Winter activities*, Winter sports) — * = 0 ture; secila ka përshkrim 100–270 karaktere.
- **tour-destination** 16 (Albanian Alps, Archaeological sites, Berat, Durrës, Gjirokastër, Korça, Kruja, Pogradec/Ohrid, National parks, Peaks of the Balkans, Shkodra, Tirana, UNESCO, Vlora*, Beaches*, Saint Antoni Laç*) — përshkrime të gjata (300–1700 karaktere) → material i mirë për faqet "Destinacioni".
- **tour-activity** 8, **tour-age** 4, **tour_tag** 73.

## 3. Faqet
| Faqja | Fjalë | Vlerësim |
|---|---|---|
| Feel Albania (home) | 253 | përmbajtje + slider |
| About Us | 462 | e plotë |
| Accommodation | 421 | e plotë |
| Covid-19 Updates | 638 | e vjetëruar → propozim: mos e marrim, 301 te home |
| Work With Us | 193 | e plotë |
| All Tours / All Promotion Tours | 167 / 50 | lista (gjenerohen nga Tour Master) |
| Contact Us | 87 | + formular |
| Travel Blogs | 47 | listë postesh |
| Gallery | 17 | 28 foto |
| Itinerary not quite right for you? | 18 | CTA "custom tour" |
| Destinations in Albania / in Kosovo, Sightseeing, The legends | 0–3 | faqe-lista (s'kanë tekst të vetin) |
| Cart, Checkout, My Account ×2, Shop ×2, Dashboard, Login, Register, Payment, Search Tours | 0 | faqe teknike të WooCommerce/Tour Master |
| Privacy Policy, Refund and Returns | 620 / 581 | **draft** (shabllone të WP/WooCommerce, jo të publikuara) |
| Albania, Partners, Shop (private) | 0–3 | private |

Menuja kryesore ("main", 38 lidhje): Home · All Tours (19 kategori) · Destinations · Services (Transfers, Professional Guide, Accommodation) · Albania (About, Tourist Info, Food & Drink, Legends, Sightseeing) · Blogs · Why Feel Albania? (About, Work With Us, Affiliates) · Contact. Menuja "Main Navigation" është mbetje e demo-s së temës (Set 1…4, Portfolio Masonry…) → s'merret.

## 4. Rezervimet, formularët, pagesat
- **Tour Master** bën rezervimet dhe kërkesat (enquiry). Tabela `tourmaster_order`: **210 rezervime** (2020 → shtator 2026): 144 *pending*, 29 *departed*, 26 *deposit-paid*, 10 *cancel*, 1 *receipt-submitted*. 1 review.
- Pagesat: **PayPal live** (tours@feel-albania.com, EUR), **depozitë 30%** aktive; Stripe bosh. Rezervim si "guest" dhe me email aktiv.
- **WooCommerce: 0 produkte, 0 porosi** → s'nevojitet në sitin e ri.
- Contact Form 7 joaktiv (3 formularë: Contact form 1/2, "Custom Tours"). Formulari i kontaktit sot ndoshta është i temës/Tour Master (verifikohet te faqja).
- Email-et e sistemit: tours@feel-albania.com (admin + dërguesi).

## 5. Kontaktet (nga opsionet e temës dhe widget-et)
- Tel: **+355 69 556 7089**, **+355 69 60 15 771**
- Email: **info@feel-albania.com**, **tours@feel-albania.com**
- Gabim shtypi në një widget: `info@feel-albana.com` (mungon "i").
- Me domenin e ri: a kalojnë email-et te `@feelalbania.com`? (vendim yti; MX-i i domenit të vjetër s'duhet prishur)

## 6. Fotot
- Media Library: **1041** skedarë (997 JPG, 35 PNG, 4 WebP, 3 SVG, 1 AVIF, 1 MP3); uploads = **3.0 GB** (2.4 GB nga 2019, me shumë madhësi të gjeneruara).
- Të **përdorura** te faqet/turet/postet/portfolio e publikuara: **432 foto** (399 me skedar te serveri; 33 ID s'ekzistojnë më) = **129 MB origjinale**. Këto merren; pjesa tjetër jo.
- **347 foto pa alt** → bëhen me mjetin e alt-eve pasi të zgjidhen fotot.

## 7. URL-të (për hartën 301)
`urls-sitemap.tsv` — 383 URL: 60 poste, 21 faqe, 22 ture, 5 portfolio, 9 kategori, 139 tag-e postesh, 20 portfolio_tag, 15 tour_category, 68 tour_tag, 13 tour-destination, 7 tour-activity, 4 tour-age. Plus **70 slug-e të vjetra** (`_wp_old_slug`) që WP i ridrejton sot.
Pa Search Console nuk di cilat kanë trafik; nëse ma hap (Browser) ose eksporton *Performance → Pages* 12 muaj, harta 301 prioritizohet.

## 8. Pyetje / vendime për ty
1. **Rezervimet e reja:** a vazhdojnë rezervimet me pagesë online (PayPal + depozitë 30%), apo mjafton **kërkesë (enquiry) → konfirmim me email/WhatsApp**? Nga kjo varet nëse mbajmë Tour Master-in apo zgjidhje më të lehtë.
2. **144 rezervime "pending"** (deri shtator 2026): a janë reale/të ndjekura? Historia mbetet te siti i vjetër (DB-ja s'fshihet); s'e migrojmë pa vendim.
3. Turet: a janë të 22 aktive dhe çmimet aktuale? Ndonjë që hiqet/shtohet?
4. Postet e vjetra (Covid-19, 35 poste të 2019): të gjitha merren, apo zgjedhim? (URL-të ruhen me 301 gjithsesi)
5. Email-et e kontaktit me domenin e ri.
6. Tag-et (139 + 68 + 20 faqe arkivash të holla): propozim — s'i krijojmë, 301 te kategoria/faqja përkatëse.
