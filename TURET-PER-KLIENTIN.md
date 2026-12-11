# 21 turet e tjera: çfarë duhet konfirmuar (2026-12-09)

Të 22 turet janë te https://staging.feelalbania.com/tour/... me slug-et e vjetra. Tekstet janë ato të sitit të vjetër.

## Për të gjitha turet
- **Niveli** (Easy / Moderate / Demanding) dhe **sezoni**: s'janë te siti i vjetër, ndaj s'shfaqen.
- **Çmimet**: formulari tregon totalin sipas personave nga tabela më poshtë (2026-12-10). Kontrolloji: ndryshohen te cfg/cmimet.json.

## Çmimet sipas grupit (shfaqen te formulari)
Siti i vjetër ka totalin për grupin. "from €X" është afërsisht çmimi për person në grup të madh, ndaj një çift paguan shumë më tepër se 2 × "from".
Për t'u kontrolluar:
- 6572, 5 persona: tabela ka €475, kurse 4 persona paguajnë €600 dhe 6 paguajnë €715. Nuk shfaqet; faqja thotë "We will send you the price".
- 6444 s'ka tabelë; 6478 s'ka çmim për 1 dhe 2 persona.
- 8837: 7 persona (€595) paguajnë më pak se 6 (€780). Shfaqet si te siti i vjetër.
- Etiketat si "-10%, 4+ People": a zbritet nga totali i tabelës, apo tabela e ka brenda? Te siti i vjetër totali dilte pa zbritje.

| Turi | "from" | 1 person | 2 persona | Tabela e vjetër (total, €) |
|---|---|---|---|---|
| 5565 3-days-tour-exploring-the-best-of-thethi-nat | €130 | €390 | €428 | 1 Persons=390; 2 Persons=428; 3 Persons=507; 4 Persons=640; 5 Persons=775; 6 Persons=780; 7 Persons=875; 8 Persons=960; 9 Persons=1080 |
| 6130 private-4wd-day-tour-to-thethi-national-park | €45 | €180 | €200 | 1 Person=180; 2 Persons=200; 3 Persons=240; 4 Persons=280; 5  Persons=325; 6  Persons=390 |
| 6132 explore-shala-river-komani-lake-within-a-day | €40 | €50 | €100 | 1 Persons=50; 2 Persons=100; 3 Persons=150; 4 Persons=200; 5 Persons=250 |
| 6133 exploring-best-thethis-attractions-in-two-da | €90 | €240 | €280 | 1 Persons=240; 2 persons=280; 3 Persons=360; 4 Persons=420; 5 Persons=500; 6 Persons=600; 7 Persons=700 |
| 6138 2-days-tour-to-komani-lake-and-shala-river | €160 | €160 | €320 | 1 Persons=160; 2 Persons=320 (shuma ishte te një fushë tjetër); 3 Persons=480; 4 Persons=640; 5 Persons=800 |
| 6444 3-day-tour-to-komani-lake-valbona-valley-and | €130 | – | – | s'ka tabelë |
| 6457 4-day-adventure-to-albania-alps-komani-lake- | €200 | €350 | €510 | 1 Persons=350; 2 persons=510; 3  Persons=710; 4 Persons=920; 5  Persons=1125; 6  Persons=1320; 7 persona=1540; 8 Persons=1760; 9 Persons=1980; 10 Persons=2200 |
| 6478 one-day-tour-to-komani-lake-and-shala-river- | €55 | – | – | 3 Persons=297; 4 Persons=360; 5 Persons=400; 6 Persons=462; 7 Persons=525; 8 Persons=560 |
| 6517 berat-thousand-one-windows-city-a-unique-exp | €40 | €155 | €172 | 1 Person=155; 2 Persons=172; 3 Persons=186; 4 Persons=230; 5 Persons=240; 6 Persons=265; 7 Persons=310; 8 Persons=355; 9 Persons=378; 10 Persons=400 |
| 6572 2-days-cultural-tour-of-central-albania-arde | €89 | €430 | €490 | 1 Person=430; 2 Persons=490; 3 Persons=550; 4 Persons=600; 5 Persons=475; 6 Persons=715; 7 Persons=825; 8 Persons=965; 9 Persons=1065; 10 Persons=1065 |
| 7502 explore-shkodra-a-city-of-culture-in-a-day-t | €40 | €145 | €165 | 1 Person=145; 2 Persons=165; 3 Persons=210; 4 Persons=220; 5 Persons=260; 6 Persons=260; 7 Persons=350; 8 Persons=380; 9 Persons=410; 10 Persons=400 |
| 7683 history-and-artisan-tour-in-kruja-castle | €30 | €145 | €150 | 1 Person=145; 2 Persons=150; 3 Persons=165; 4 Persons=170; 5 Persons=175; 6 Persons=220; 7 Persons=250; 8 Persons=280; 9 Persons=295; 10 Persons=300 |
| 7896 explore-and-feel-tirana-in-a-walking-tour | €9 | €65 | €70 | 1 Person=65; 2 Persons=70; 3 Persons=70; 4 Persons=72; 5 Persons=75; 6 Persons=80; 7 Persons=82; 8 Persons=85; 9 Persons=85; 10 Persons=85; 11 Person=80 |
| 7918 communism-history-tour-in-tirana | €22 | €99 | €110 | 1 Person=99; 2 Persons=110; 3 Persons=130; 4 Persons=140; 5 Persons=170; 6 Persons=198; 7 Persons=225; 8 Persons=264; 9 persons=270; 10 persons=280; 11 persons=290; 12 persons=312 |
| 8208 durres-and-cape-of-rodon-in-a-day-tour-from- | €27 | €160 | €170 | 1 Person=160; 2 Persons=170; 3 Persons=180; 4 Persons=180; 5 Persons=210; 6 Persons=230; 7 PERSONS=250; 8 PERSONS=280; 9 PERSONS=290; 10 PERSONS=290; 11 PERSONS=300 |
| 8356 kruja-preza-durres-three-castles-in-a-day-to | €35 | €149 | €155 | 1 Person=149; 2 Persons=155; 3 Persons=180; 4 Persons=188; 5 Persons=225; 6 Persons=250; 7 Persons=280; 8 Persons=320; 9 Persons=340; 10 Persons=370; 11 Persons=410; 12 Persons=420; 13 Persons=430; 14 Persons=440 |
| 8367 explore-the-ancient-city-of-durres-in-a-day- | €19 | €120 | €125 | 1 Person=120; 2 Persons=125; 3 Persons=135; 4 Persons=140; 5 Persons=165; 6 Persons=186; 7 Persons=210; 8 Persons=235; 9 Persons=220; 10 Persons=250; 11 Persons=255; 12 Persons=255; 13 Persons=265; 14 Persons=280 |
| 8580 8-days-on-the-peaks-of-balkan-and-accursed-m | €430 | €1800 | €2200 | 1 Person=1800; 2 Persons=2200; 3 Persons=2350; 4 Persons=2650; 5 Persons=3100; 6 Person=3400; 7 Persons=3950; 8 Persons=4250; 9 Persons=4450; 10 Persons=4600 |
| 8763 mount-korab-a-two-days-tour-to-from-tirana-o | €95 | €650 | €680 | 1 Persons=650; 2 Persons=680; 3 Persons=720; 4 Persons=760; 5 Persons=800; 6 Persons=810; 7 Persons=940; 8 Persons=1080; 9 Persons=1215; 10 Persons=1350; 11 Persons=1400; 12 Persons=1350; 13 Persons=1350; 14 Persons=1350 |
| 8806 visit-korca-and-voskopoja-with-a-2-days-tour | €99 | €505 | €540 | 1 Persons=505; 2 Persons=540; 3 Persons=590; 4 Persons=636; 5 Persons=715; 6 Persons=912; 7 Persons=1015; 8 Persons=1120; 9 Persons=1215; 10 Persons=1300; 11 Persons=1390; 12 Persons=1450; 13 Persons=1490; 14 Persons=1540; 15 Persons=1480 |
| 8837 visit-prizren-decani-monastery-and-gjakova-i | €60 | €290 | €399 | 1 Person=290; 2 Persons=399; 3 Persons=498; 4 Persons=605; 5 Person=725; 6 Person=780; 7 Person=595; 8 Persons=640; 9 Persons=720; 10 Persons=700; 11 Persons=715; 12 Persons=720; 13 Persons=780; 14 Persons=840; 15 Persons=900 |
| 9114 gjirokastra-day-tour-from-tirana | €66 | €190 | €230 | 1 Person=190; 2 Persons=230; 3 Persons=255; 4 Persons=340; 5 Persons=350; 6 Persons=420; 7 Persons=490; 8 Persons=560; 9 Persons=630; 10 Persons=700 |

## Për ture të veçanta
| Turi | Çfarë duhet |
|---|---|
| Mount Korab (8763) | Mungojnë listat Included / Not included. Hyrja thotë "in the last year 2025" |
| Komani + Shala 1 ditë (6478) | Nisja: template-i thotë Shkodra [CONFIRM], siti i vjetër Tirana (u mbajt Tirana) |
| 3 ditë Komani, Valbona, Theth (6444) | Nisja "Tirana or Shkodra": [CONFIRM] te template-i |
| 5565, 6132, 6133, 6138 | Kategoria e vjetër thotë Self-Guided, teksti jo. Me guidë apo pa guidë? (s'shfaqet) |
| Ardenica, Apollonia, Berat (6572) | Dy foto mund t'i kenë emrat të këmbyer: oborri i manastirit dhe kisha bizantine. Cila është Ardenica, cila Apollonia? |
| Prizren (8837) | Teksti ka orë të pasakta: "13.30 AM", "16.00 AM" |

## Kategoria "I want to feel" (e zgjedhur nga kategoritë e vjetra, për t'u konfirmuar)
- history: 6572, 7502, 7683, 7896, 7918, 8208, 8356, 8367, 8806, 8837, 9114
- mountains: 5565, 8580, 8763
- water + mountains: 6132, 6138

## Çfarë ndryshoi nga siti i vjetër
- Titulli SEO i 6572, 7683, 7896, 9114 ishte kopje e turit të Beratit; tani ka emrin e vetë turit.
- Përshkrimet e fotove (187) u shkruan nga e para duke parë fotot. Fotot e përsëritura brenda një turi shfaqen një herë.
- Te faktet u drejtuan vetëm "Komani Lage" dhe "Podgorca". Gabimet e tjera të teksteve të vjetra mbetën si ishin.
- Përshkrimet SEO mbi 165 shkronja u shkurtuan te një fjali ose fjalë e plotë.
- Etiketat "Stop at:" / "Pass By:" u zëvendësuan nga rrathët "Stop 1, 2, 3".

## Faqja e Thethit (/destinations/theth/)
- "About 2.5 hours by car" nga Shkodra vjen nga turet e vjetra; a është ende e saktë?
- "May to October" ishte [CONFIRM] te template-i.
- Filtri "Nature" te /tours/ përfshin edhe turet që siti i vjetër i kishte te "National Parks".

## Destinacionet, Home, Contact (2026-12-10)
Faktet vijnë nga turet dhe postet e vjetra. Kontrolloji:
- Komani: 2.5 orë deri te trageti (nga Tirana ose Shkodra), 1.5 orë me varkë deri te Shala. Korça: 3 orë nga Tirana. Korab: 3.5 orë. Deçani: gati 4 orë.
- Apollonia: posti i vjetër thotë 12 km nga Fieri, turi thotë 13 milje. Faqja tregon 12 km.
- Butrint dhe Gjipe s'kanë tur; faqja thotë "We have no fixed tour yet".
- ~~UNESCO: cili numër?~~ U verifikua te faqet zyrtare të UNESCO-s (2026-12-10): 4 vende + 5 tradita të gjalla.
- Home: duhen review të vërteta (teksti, emri, vendi, turi, data).
- Home: Vjosa, Narta lagoon dhe Bunker beach ishin te template-i, por s'ka tekst për to.
- Home: harta "Draw your Feel Albania": e ndërtojmë? S'ka dizajn për faqen e saj.
- Home: "See coast tours" u bë "Ask for a coast tour", sepse s'ka ture për bregdetin e jugut.
- Contact: kushtet e ndryshimit dhe anulimit; si bëhet pagesa pas konfirmimit; orari i zyrës.

## Faqet e reja (2026-12-10): për t'u konfirmuar
1. **Our family**: kulla e vitit 1922 dhe 13 dhomat janë nga siti i vjetër. Janë ende të sakta? Emrat dhe rolet e familjes? Viti kur nisi Thethi Guide? (Nuk e kemi vënë shifrën e vjetër "rreth 2,000 mysafirë në një sezon".)
2. **Privacy dhe Terms** janë draft: t'i lexojë klienti, mundësisht edhe një jurist. Emri ligjor i firmës / NIPT?
3. **Anulimi**: disa ture thonë "rimbursim i plotë deri 24 orë para". A vlen për të gjitha?
4. **Grupi minimal**: nëse s'plotësohet, ofrohet datë tjetër, tur tjetër ose rimbursim i plotë. E saktë?
5. **Transfers / Guides / Accommodation**: çmime orientuese, gjuhët e guidave, a jeni ende anëtar i ATA?
6. **For creators**: kush u përgjigjet gazetarëve, a ka Media bank (foto të lira për shtypin)?
7. **Our family, "We tell you honestly / WhatsApp on the road"**: premtime nga template-i, a qëndrojnë?
8. **UNESCO**: a bëni vizita te liqeni i Ohrit (Lin) dhe te pyjet e ahut (Gashi)? Tani butoni thotë vetëm "Ask about a visit".
9. Udhëzuesit kanë tani kursin (dhjetor 2026), fetë (INSTAT 2023) dhe terminalet e Tiranës. Mungojnë ende: tarifat e trenit.
10. Foto që mungojnë: një xhubletë e vërtetë dhe një grup iso-polifonie (tani ka foto nga Lepusha dhe Kelmendi).
11. ~~Adresa~~: vendosur (2026-12-11) Rruga Lord Bajron, Tirana. Mbetet: profili i Google Maps i biznesit tregon Bulevardi Skënderbeu, Shkodër; ta ndreqë pronari nëse s'është i saktë.
12. **Media bank**: cilat foto i keni vetë dhe mund t'i lironi për shtypin?

## Faqet "Feel the…" (2026-12-11): për t'u konfirmuar
1. **Ture të reja te template-et, pa çmim dhe pa program** (s'shfaqen si ture; faqja thotë "On request: ask us"). Për secilin duhen çmimi, programi, çfarë përfshihet, grupi:
   - Mountains: Dajti Mountain by Cable Car & Forest Walk; Winter in Theth: Snowshoes & Fireside (3 ditë).
   - History: Butrint & Gjirokastër (2 ditë); UNESCO Albania (5 ditë); 2,500 Years in a Week (7 ditë).
   - Nature: Vjosa & Bënjë (1 ditë); Osumi Rafting & Berat (2 ditë); Wild South (6 ditë).
   - Water: Karaburun & Sazan (1 ditë); Lake Ohrid, Pogradec & Drilon (2 ditë); Slow Riviera (5 ditë); Lake Shkodra by Boat (propozim); Ohrid & Prespa (propozim).
2. **Artikuj që s'ekzistojnë** (14 tituj te template-et, p.sh. "The Theth–Valbona pass: an honest guide"): në vend të tyre janë udhëzuesit tanë.
3. **Ndryshuar nga template-i**: parqe kombëtare 12, jo 15 (11 + parku detar, pas rishikimit të 2022; burimi Wikipedia, listën zyrtare të AKZM-së s'e kemi parë); mosha e Ohrit "1.4 million"; Shkodra = rezervë e biosferës 2026, jo "transboundary"; "Every tour shows a level" u hoq, sepse turet s'kanë nivel. Duam të vendosim nivel (Easy / Moderate / Challenging) te çdo tur?
4. **Premtime për t'u konfirmuar**: transporti i bagazheve në qafën Theth–Valbonë; varka për Maligrad; konfirmimi i orareve të varkave një natë më parë; "Group discounts up to 10%" s'u vendos.
5. **Kalendarët e muajve** janë nga template-i: t'i lexojë dikush nga familja.
6. **Foto që mungojnë**: Llogara, liqenet e Dumresë (tani pllakë me ngjyrë); Karaburun–Sazan (tani gjiri i Vlorës). Videot 10 s të hero-ve: nëse i keni, i vendosim.
