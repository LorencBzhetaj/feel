# Propozimi: struktura dhe teknologjia e feelalbania.com

*9 Dhjetor 2026. Bazuar te template-i (12 PDF, kompjuter + telefon) dhe te inventari i feel-albania.com. Pret miratimin tënd; asgjë s'është ndërtuar ende.*

## 1. Çfarë thotë template-i
- **Modeli i rezervimit:** "Ask for this date", "Send my request", **"Sending a request is not a payment."** → kërkesë + përgjigje personale (WhatsApp/email), jo pagesë online. Hapat: 1. dërgon kërkesën · 2. ne dërgojmë planin dhe çmimin · 3. konfirmon dhe mbajmë datat.
- **Menuja:** Tours · Destinations · Feel Guide · Our family · For creators · [WhatsApp us]. (Faqja e turit ka menu tjetër: Home · All tours · Destinations · Stories · Our family · Contact → propozoj të njëjtën menu kudo, ajo e para.)
- **Footer:** Explore (All tours, Destinations, Feel Guide, For creators) · Services (Transfers, Guides, Accommodation) · Visit (adresa, telefoni, "Our family of places": gjecaj.al, thethi-guide.com) · Follow (Instagram, YouTube, Facebook, X, TripAdvisor, Google Maps) · #FeelAlbania.
- **Shumë vende bosh** për t'u plotësuar nga ti: `[CONFIRM]`, `[WRITE]`, `[REAL GUEST REVIEW]`, `[PHOTO: …]`, `[YEAR]`, `[NUMBER]`. Rregulli "zero shpikje": këto **s'i plotësoj vetë**; ose vijnë nga siti i vjetër, ose nga ti, ose seksioni fshihet derisa të vijë teksti.

### Design tokens (të matura nga pikselët e PDF-ve)
| Roli | Ngjyra |
|---|---|
| Sfondi | `#ffffff` |
| Kartat / seksionet e lehta | `#f6f6f4` |
| Vend-mbajtës foto | `#e4e7e0` |
| Teksti dhe butonat e errët | `#2e2e2e` |
| E verdhë (CTA kryesore) | `#ffc523` |
| Cyan | `#1ee0e0` |
| Jeshile lime | `#88ed2f` |
| Portokalli | `#e18436` |

Shirit 4-ngjyrësh (lime · cyan · portokalli · e verdhë) në krye të çdo faqeje; kartat me cep të rrumbullakët (~16 px); etiketa ("pills") me ngjyrat e markës.
**Fontet:** PDF-të janë imazhe, ndaj fontet s'lexohen dot nga skedari. Për sy: titujt/teksti duken **Montserrat**; slogani "Feel Albania with every step." një font dore (afër *Kaushan Script*). → **Më konfirmo fontet** (ose më dërgo skedarin e dizajnit/logon origjinale).
**Logoja:** më duhet skedari origjinal (SVG ose PNG i madh, edhe version për sfond të errët). Nga PDF del vetëm si foto e ulët.

## 2. Harta e sitit të ri dhe URL-të
Parimi: **ruajmë URL-të që kanë vlerë** (turet, postet), që 301-i të jetë vetëm `feel-albania.com/*` → `feelalbania.com/*` për to. Faqet e reja marrin URL të re + 301 nga e vjetra.

| Faqja e re (template) | URL e re | Nga siti i vjetër (301 kur ndryshon) |
|---|---|---|
| Home | `/` | `/` |
| All tours (filtër: nature / water / mountains / history; ditore / shumëditore) | `/tours/` | `/all-tours/`, `/all-promotion-tours/`, `/search-tours/`, `/tour-category/*`, `/tour-activity/*`, `/tour-age/*`, `/tour-tag/*` |
| Faqja e turit ×22 | **`/tour/<slug>/` (i njëjti)** | — |
| Destinations | `/destinations/` | `/destinations/`, `/destinations-in-kosovo/` |
| Destinacion (modeli Theth) ×N | `/destinations/<vendi>/` | `/tour-destination/*` → destinacioni përkatës |
| Feel Guide (hub: stinët, artikujt) | `/feel-guide/` | `/travel-blogs/`, `/category/*`, `/tag/*` |
| Artikull (modeli "10 things in Theth") | **postet: `/<kategoria>/<slug>/` (si sot)** | — |
| Feel Heritage | `/feel-guide/heritage/` | `/the-legends/`, `/sightseeing/` |
| UNESCO in Albania | `/feel-guide/heritage/unesco/` | — |
| Our family | `/our-family/` | `/about-us-travel-and-tours-in-albania/`, `/feel-albania-in-every-step/` |
| For creators | `/for-creators/` | `/work-with-us/`, `/portfolio/affiliates/` |
| Contact / Ask for your tour | `/contact/` | `/contact-with-feel-albania/`, `/itinerary-not-quite-right-for-you/` |
| Services: Transfers, Guides, Accommodation | `/services/transfers/` … | `/portfolio/transfers-and-transportation-services/`, `/blog/professional-guide-services/` (?), `/accommodation-in-albania/` |
| Albania info (About Albania, Tourist Info, Food & Drink) | artikuj te Feel Guide | `/portfolio/*` |
| Privacy, Terms (të detyrueshme për formularin) | `/privacy/`, `/terms/` | — (teksti vjen nga ti) |
| Faqet teknike (cart, checkout, my-account, login, register, payment, shop, dashboard, gallery, covid-19) | s'krijohen | 301 → `/` ose `/contact/` |

"Places to feel" te home (Theth, Gjipe, Vjosa, Apollonia, Narta lagoon, Tirana, Butrint, Kruja, Bunker beach, Theth church) → faqet e destinacioneve. Sot ekzistojnë si tekst vetëm disa (13 tour-destination me përshkrim + poste si Gjipe, Theth); të tjerat dalin "Së shpejti" ose s'shfaqen deri të ketë tekst.

## 3. Teknologjia — rekomandimi
**WordPress i pastër + temë e lehtë e jona (`feelalbania`, PHP klasik, pa builder) + kiti TG Blocks** (si te Thethi):
- **Header, footer, 404, kërkimi** = blloqe globale (një burim i vetëm, celular me `<template>`).
- **Faqet unike** (Home, Our family, For creators, Feel Heritage, UNESCO, Contact, Destinations) = një bllok `[tg_block]` për faqe.
- **Turet** = post type `tour` me slug `tour` (URL-të ruhen). Të dhënat e çdo turi (çmimi, kohëzgjatja, nisja, niveli, guida, sezoni, ditët e itinerarit, përfshihet / s'përfshihet, "is this tour for you", fotot) në **JSON** (`cfg/tours/*.json`) → gjeneratori ndërton bllokun e çdo turi + kartat te `/tours/` dhe home. Kontroll "mungojnë: 0" kundrejt tekstit të vjetër.
- **Postet / Feel Guide** = poste WordPress (60 ekzistuese, URL të njëjta), me shabllonin "Artikulli model".
- **Rezervimet:** Tour Master + WooCommerce + Revolution Slider + GoodLayers **s'kalojnë**. Në vend të tyre:
  1. **Formulari "Ask for this date / Ask for your tour"** brenda plugin-it tonë (`tg-request`): emri, email/WhatsApp, turi, data, numri i personave, nisja (Tirana/Shkodra), mesazhi → email te ti (dhe kopje te klienti) + ruhet si "Kërkesë" private te wp-admin (që s'humbet asnjë nëse email-i dështon). Anti-spam pa CAPTCHA (honeypot + kohë), pa cookies.
  2. **WhatsApp** me mesazh të parapërgatitur ("Hi, I'd like 4 days in the Albanian Alps on 12/06 for 2 people").
  3. Pa pagesë online (si template-i). Nëse më vonë do depozitë, shtohet një lidhje pagese (PayPal/Stripe Payment Link) te email-i i konfirmimit — pa plugin rezervimesh.
- **SEO:** `tg-seo.php` (meta, OG, JSON-LD `TouristTrip`/`Product`+`Offer` për turet, `Article` për postet, `Organization`, breadcrumb) + sitemap; titujt/përshkrimet e Yoast-it të vjetër merren për çdo tur/post.
- **Fotot:** vetëm 432 të përdorurat (129 MB) → WebP 480–1600 + srcset; alt-e të reja duke parë fotot.
- **Plugin-e të jashtme:** asnjë i domosdoshëm. (Opsional: WP Mail SMTP për dërgim të sigurt të email-eve.)

**Pse jo temë e gatshme turizmi / Tour Master përsëri:** template-i s'ka shportë, llogari klienti apo pagesë; Tour Master + WooCommerce sjellin ~20 faqe teknike, peshë dhe mirëmbajtje pa vlerë për këtë model. Kërkesa + WhatsApp është çfarë tregon dizajni.

**Kufizimi i kësaj rruge (vendim yti):** përmbajtja e blloqeve ndryshohet nga unë (JSON → gjenerator), jo nga redaktori i WordPress-it. Postet e Feel Guide editohen normalisht te wp-admin. Nëse do që **edhe turet t'i editosh vetë** te wp-admin (çmimet, datat), shtoj fusha të thjeshta te ekrani i turit (metabox i yni ose ACF falas) — pak më shumë punë në fillim.

## 4. Pilotët (pas miratimit)
1. **Faqja e turit:** "4-Day Adventure: Komani Lake, Shala River, Valbona → Theth" (ID 6457, €200, 955 fjalë) — është turi që përdor vetë template-i.
2. **Destinacioni Theth** (`/destinations/theth/`).
3. **Home**, pasi të miratohen 1–2 (merr kartat nga turet dhe destinacionet).
Header + footer + formulari i kërkesës ndërtohen bashkë me pilotin 1.

## 5. Çfarë më duhet nga ti
**Vendime:**
1. Miraton strukturën dhe URL-të e §2?
2. Miraton teknologjinë e §3? Turet: i editoj unë (JSON) apo do t'i editosh edhe vetë te wp-admin?
3. Pa pagesë online, vetëm kërkesë + WhatsApp — e konfirmon? (Rezervimet e vjetra mbeten te DB-ja e sitit të vjetër; s'migrohen.)

**Informacione (te template-i, por s'janë te siti i vjetër):**
4. **WhatsApp/Viber +355 68 338 8205** dhe **adresa "Rruga Lord Bajron, Tirana 1025"** — të sakta? (Siti i vjetër ka +355 69 556 7089 dhe +355 69 60 15 771.)
5. Email-i i kontaktit: mbetet `info@feel-albania.com` apo kalon te `@feelalbania.com`? Ku vijnë kërkesat e formularit?
6. Lidhjet e rrjeteve sociale (Instagram, YouTube, Facebook, X, TripAdvisor, Google Maps).
7. Logoja origjinale + fontet.

Tekstet `[WRITE]/[CONFIRM]` të çdo faqeje (sezoni, niveli, "is this tour for you", çfarë përfshihet, anulimi, pagesa, review-t) i mbledh në një listë për çdo pilot, me çfarë gjeta te siti i vjetër për secilën; ti plotëson vetëm ato që mungojnë.
