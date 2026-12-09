# Piloti 1 — faqja e turit (9 Dhjetor 2026)

**Faqja:** https://staging.feelalbania.com/tour/4-day-adventure-to-albania-alps-komani-lake-shala-river-and-valbona-to-theth/
(e njëjta URL si te feel-albania.com → s'do 301 të veçantë). Hyrja: përdoruesi `feel` + fjalëkalimi i staging-ut.

## Çfarë u ndërtua
- **Tema `feelalbania`** (e lehtë, pa builder) + plugin-i **TG Blocks** me konfigurimin e Feel Albania.
- **Header** (Tours · Destinations · Feel Guide · Our family · For creators · WhatsApp us; menu celulari) dhe **footer** (Explore · Services · Visit · Our family of places · Follow) — si te template-i.
- **Logoja origjinale** nga siti i vjetër (`feel_albania_logo.svg`): varianti me tekst gri për sfond të bardhë + varianti i bardhë; favicon nga katrorët e logos.
- **Faqja e turit** sipas template-it: titulli, hyrja, galeria (1+2), 5 faktet, "Is this tour for you?", 4 ditët, "Along the way" (6 foto), Included / Not included, Good to know, kartat "Feel the mountains in another way", karta e kërkesës (ngjitet anash; në celular shirit poshtë).
- **Kërkesa** "Ask for this date": data + njerëzit + nisja → emri + email/WhatsApp → ruhet te **wp-admin → Requests** + email. Në staging email-i shkon te loribzhetaj@gmail.com me `[STAGING]`; në live te info@feel-albania.com. Butoni WhatsApp hap mesazhin me turin/datën/njerëzit të plotësuar.
- **Zero humbje:** teksti i plotë i sitit të vjetër (overview, nisja, oraret, çdo ditë, Additional Info) është te "Full details of day N" dhe "All tour details" — 90/90 copëza të gjetura.
- **SEO:** titulli dhe përshkrimi i Yoast-it të vjetër; JSON-LD TouristTrip + Offer €200 + Breadcrumb; fotot WebP 480–1600 me srcset.

## Verifikuar
- Desktop 1280 px dhe celular 375 px: 0 scroll anësor, 1 H1, galeria/kartat/shiriti i poshtëm në rregull.
- Formulari: provë lokale (pa dërgim) + provë në server me email të çaktivizuar: refuzon fushat bosh, dërgimin brenda 3 s, kontaktin e pavlefshëm; bot-i (honeypot) s'ruhet; kufi 5/orë/IP (me IP-në reale pas Cloudflare). Kërkesa prove u fshi.
- **Pa testuar nga ti:** pamja te shfletuesi yt me fjalëkalimin e staging-ut, dhe një kërkesë e vërtetë që të të vijë email-i.

## Çfarë s'shpika — pret konfirmimin tënd
| # | Çështja | Çfarë ka tani |
|---|---|---|
| 1 | **Çmimi "from €200"**: te Tour Master çmimet e grupit janë 1 person €350, 2 = €510, 5 = €1125, 10 = €2200 (≈ €220/person). Template-i shkruan "[Per person · confirm 2027 price]". | "from €200" (si siti i vjetër) + "-10%, 5+ People" (teksti i vjetër). Pa "per person". |
| 2 | **Good to know → "What should I bring?"** dhe **"How do I pay?"** — s'ka tekst te siti i vjetër. | "What should I bring?" s'shfaqet. Në vend të pagesës: "How do I book?" me 3 hapat e template-it. |
| 3 | **Review** e këtij turi — template-i do "[REAL REVIEW]". | Seksioni s'shfaqet derisa të ketë review të vërtetë. |
| 4 | **Teksti i vjetër ka gabime** (shfaqet vetëm te "All tour details" / "Full details"): "Duration 2 days" (turi është 4), "17.00-18.00 am", "Valbone Vally", "Kanun low". | Lënë verbatim. Më thuaj: t'i korrigjoj, apo t'i heq fare detajet e vjetra? |
| 5 | **Sezoni "May to October"** dhe **niveli "Demanding"** vijnë nga template-i, jo nga siti i vjetër. | Siç i ke te template-i. |
| 6 | **Fontet**: Montserrat + Kaushan Script (për sloganin) — për sy nga template-i. | Nga Google Fonts; në fund i kaloj lokalisht. |
| 7 | **Logoja** te template-i është me "Feel / Albania" në dy rreshta; SVG-ja origjinale e ka në një rresht. | Përdor SVG-në origjinale. Nëse ke versionin me dy rreshta, ma dërgo. |
| 8 | Kartat "Feel the mountains in another way" lidhen me 3 ture që s'janë ndërtuar ende (404 në staging deri te replikimi). "Theth's best sights": template-i thotë 2 ditë, Tour Master 3. | Siç i ka template-i. |

## Hapi pasues (pas miratimit)
Replikimi i 21 tureve të tjera me të njëjtin gjenerator (të dhënat e template-it ekzistojnë vetëm për këtë tur → për të tjerët: titulli/hyrja/faktet nga siti i vjetër, me listë mungesash për çdo tur), pastaj piloti 2 (Destinacioni Theth) dhe Home.
