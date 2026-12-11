// Feel Guide (hub + 3 udhëzues), Feel Heritage, UNESCO, Our family, For creators, Services, Privacy, Terms, 404.
// Burimi: template-et + faqet e vjetra (ID te komenti i çdo faqeje) + listat zyrtare të UNESCO-s (parë 2026-12-10).
// Postet e vjetra s'janë kaluar (vendim 2026-12-10): asnjë lidhje s'i tregon.
const { esc, img } = require('./img');
const TPL = 'burimi/img-tpl/', DEST = 'burimi/img-dest/', MORE = 'burimi/img-more/';
const FULL = '(max-width:1180px) 100vw, 1132px', BIG = [480, 800, 1200, 1600, 2400], S3 = '(max-width:640px) 100vw, (max-width:960px) 50vw, 370px', HALF = '(max-width:800px) 100vw, 530px';
const COST = 'burimi/img-costume/';
const MAIL = 'info@feel-albania.com', WATXT = 'WhatsApp +355 68 338 8205';

module.exports = async ({ put, CSS, WA }) => {
  const page = (name, url, src, title, desc, body, { attr = '', cls = '' } = {}) => put(name, url, `<!-- GJENERUAR nga tools/gen-pages.js (tools/lib/more.js). Burimi: ${src} -->
${CSS('tg-page')}
${CSS('tg-more')}
<div class="tg-page tg-more${cls}" data-seo-title="${esc(title)}" data-seo-desc="${esc(desc)}"${attr}>
${body}
</div>
`);
  const crumb = (...l) => `<nav class="tg-more__crumb" aria-label="Breadcrumb">${l.map(([t, u]) => u ? `<a href="${u}">${t}</a>` : `<span aria-current="page">${t}</span>`).join(' <i>/</i> ')}</nav>`;
  const head = (k, h, p) => `<header class="tg-more__head">${k}<h1>${h}</h1><p class="tg-page__lead">${p}</p></header>`;
  const kick = t => `<p class="fa-hero__k">${t}</p>`;
  const card = async ({ u, src, alt, type, pill, c, h, p, pos, tag = 'h3' }) => `<article class="fa-tcard"><div class="fa-tcard__ph"${type ? ` style="background:var(--fa-${c})"` : ''}>${src ? (await img('more', src, { widths: [480, 800], sizes: S3, alt })).replace('<img', pos ? `<img style="object-position:${pos}"` : '<img') : `<span class="tg-more__type" aria-hidden="true">${type}</span>`}<span class="fa-pill fa-pill--${type ? 'white' : c}">${pill}</span></div><div class="fa-tcard__b"><${tag}><a href="${u}">${h}</a></${tag}><p>${p}</p></div></article>`;
  const band = (h, p, btns, cls = '') => `<section class="tg-more__band${cls}"><div><h2>${h}</h2><p>${p}</p></div><p class="tg-more__btns">${btns}</p></section>`;
  const cta = (h, p, b = `<a class="fa-btn fa-btn--dark" href="/contact/">Ask for your tour</a>`) => `<section class="tg-page__cta"><div class="fa-wrap"><h2 class="fa-h2">${h}</h2><p>${p}</p>${b}</div></section>`;
  const waBtn = (cls = 'fa-btn--dark') => `<a class="fa-btn ${cls}" href="${WA}" rel="noopener" target="_blank">${WATXT}</a>`;
  const dark = async (src, alt, inner, { h1 = false, high = false, pos = '' } = {}) => `<section class="tg-more__dark">${(await img('more', src, { widths: BIG, sizes: FULL, alt, high })).replace('<img', pos ? `<img style="object-position:${pos}"` : '<img')}<div>${inner}</div></section>`;
  const art = rows => `<div class="tg-more__art">${rows.map(([id, h, b]) => `<section id="${id}"><h2>${h}</h2><div>${b}</div></section>`).join('\n')}</div>`;
  const toc = rows => `<nav class="tg-more__toc" aria-label="On this page">${rows.map(([id, h], i) => `<a class="fa-pill fa-pill--${['lime', 'cyan', 'orange', 'yellow'][i % 4]}" href="#${id}">${h}</a>`).join('')}</nav>`;
  const P = (...a) => a.map(x => `<p>${x}</p>`).join('');
  const UL = a => `<ul class="tg-more__ul">${a.map(x => `<li>${x}</li>`).join('')}</ul>`;
  const hero = async (src, alt, h, p, accent, pos) => `<header class="fa-hero" style="--fa-accent:var(--fa-${accent})">${(await img('more', src, { widths: BIG, sizes: FULL, alt, high: true })).replace('<img', pos ? `<img style="object-position:${pos}"` : '<img')}<div class="fa-hero__card"><h1${h.length > 12 ? ` class="is-long"` : ""}>${h}</h1><p class="tg-page__lead">${p}</p></div></header>`;

  /* ---------- Feel Guide ---------- */
  const seasons = [];
  for (const [id, t, c, alt, p] of [
    ['spring', 'Feel it in spring', 'lime', 'Pink flowers in front of the mountains', 'Flowers in the valleys and rivers full of water. Bring a rain jacket: the wetter months run from October to May.'],
    ['summer', 'Feel it in summer', 'cyan', 'A sandy beach and blue sea below a green hill', 'June to September is the warm season, for the sea and the high paths. July is the hottest month, around 25 °C on average.'],
    ['autumn', 'Feel it in autumn', 'orange', 'The stone church of Theth beside yellow trees', 'Grapes, olives, chestnuts and yellow valleys. Families make raki, wine and jam for the winter.'],
    ['winter', 'Feel it in winter', 'yellow', 'Deep snow below a mountain wall', 'Snow and silence in the Alps, milder days near the sea. January is the coldest month, around 6 °C on average.'],
  ]) seasons.push(`<article class="tg-more__season" id="${id}"><div>${await img('more', `${TPL}season-${id}.jpg`, { widths: [480, 800], sizes: '(max-width:640px) 100vw, (max-width:960px) 46vw, 270px', alt })}<span class="fa-pill fa-pill--${c}">${t}</span></div><p>${p}</p></article>`);
  const guides = [];
  for (const g of [
    { u: '/feel-guide/plan-your-trip/', src: TPL + 'guide-road.jpg', alt: 'A woman walking on a gravel road between pine trees', pill: 'Plan your trip', c: 'orange', h: 'How to Albania? Getting here and around', p: 'Flights, ferries, buses, driving, money.' },
    { u: '/feel-guide/food-and-drink/', src: TPL + 'theth-cheese.jpg', alt: 'White cheeses on stone and wooden shelves', pill: 'Food and drink', c: 'lime', h: 'What Albanians eat and drink', p: 'North, south and what goes in the glass.' },
    { u: '/feel-guide/about-albania/', src: MORE + '2019/07/DSC_5593.jpg', alt: 'A herd of goats beside the water', pill: 'Culture and legends', c: 'cyan', h: 'About Albania', p: 'Land, climate, besa, songs and costumes.' },
    { u: '/feel-guide/heritage/unesco/', src: 'burimi/img-6572/2019_07_Berat-City-by-night.jpg', alt: 'The lit houses of Berat at night', pill: 'Feel Heritage', c: 'yellow', h: 'UNESCO in Albania', p: 'Four sites, five living traditions.' },
    { u: '/destinations/komani-lake-shala-river/', src: TPL + 'contact-lake.jpg', alt: 'A small boat on Komani Lake between steep mountains', pill: 'Water', c: 'cyan', h: 'Komani Lake and Shala River', p: 'The ferry, the boat and the clear river.' },
    { u: '/destinations/gjipe/', src: DEST + '2019/07/Gjipe-Canyon.jpg', alt: 'The Gjipe canyon meeting the sea, from above', pill: 'Coast', c: 'cyan', h: 'Gjipe beach and canyon', p: 'Where the canyon meets the sea.' },
    { u: '/destinations/berat/', src: MORE + '2019/07/BeratCity-Unesco-Albania-1.jpg', alt: 'White houses with many windows in Berat', pill: 'Cities and history', c: 'yellow', h: 'Berat', p: 'The city of a thousand windows.' },
    { u: '/destinations/tirana/', src: DEST + '2019/10/Skanderbeg-Square.jpg', alt: 'Skanderbeg Square in Tirana with the clock tower and the flag', pill: 'Cities and history', c: 'yellow', h: 'Tirana', p: 'Bunkers, cafes and painted facades.' },
  ]) guides.push(await card(g));
  page('feel-guide', '/feel-guide/', 'template "Feel Albania Guide"; klima: faqja e vjetër 3981. Artikujt e template-it që janë poste s\'shfaqen; seria video pret konfirmim', 'Feel Albania Guide: Know Before You Feel', 'Short guides to Albania by a local family: when to come, what to eat, how to travel, heritage and the places to feel.',
    `  <div class="fa-wrap">
    ${head(kick('Feel Guide'), 'Feel Albania Guide', 'Know before you feel. Short guides on where to go, what to taste and how to travel, written by a family that has walked these roads since 2019.')}
    <nav class="tg-more__toc" aria-label="Topics"><a class="fa-pill fa-pill--lime" href="/feel-the-nature/">Nature</a><a class="fa-pill fa-pill--cyan" href="/feel-the-water/">Water</a><a class="fa-pill fa-pill--orange" href="/feel-the-mountains/">Mountains</a><a class="fa-pill fa-pill--yellow" href="/feel-the-history/">History</a><a class="fa-pill fa-pill--yellow" href="/feel-guide/heritage/">Feel Heritage</a><a class="fa-pill fa-pill--lime" href="/feel-guide/food-and-drink/">Food and drink</a><a class="fa-pill fa-pill--cyan" href="/feel-guide/about-albania/">Culture and legends</a><a class="fa-pill fa-pill--orange" href="/feel-guide/plan-your-trip/">Plan your trip</a></nav>
    <section class="tg-more__sec"><h2 class="fa-h2">When do you want to feel it?</h2><div class="tg-more__seasons">${seasons.join('')}</div></section>
    ${await dark(TPL + 'theth-autumn-village.jpg', 'The houses of Theth in autumn', `<span class="fa-pill fa-pill--lime">FEATURED PLACE</span><h2>Feel Theth</h2><p>From the church in the valley to the pass to Valbona.</p><a class="fa-btn fa-btn--yellow" href="/destinations/theth/">See Theth</a>`)}
    <section class="tg-more__sec"><h2 class="fa-h2">All guides</h2><div class="fa-tcards tg-more__four">${guides.join('\n')}</div></section>
    ${band('See it before you come', 'Our videos from around Albania are on YouTube.', '<a class="fa-btn fa-btn--yellow" href="https://www.youtube.com/user/iFeelAlbania" rel="noopener" target="_blank">Watch on YouTube</a>')}
  </div>`);

  /* ---------- Udhëzuesit (faqet e vjetra 5301, 5306, 3981) ---------- */
  const guide = async (name, slug, src, title, desc, h1, lead, photo, alt, accent, rows, pos) => page(name, `/feel-guide/${slug}/`, src, title, desc,
    `  <div class="fa-wrap">
    ${await hero(photo, alt, h1, lead, accent, pos)}
    ${crumb(['Feel Guide', '/feel-guide/'], [h1])}
    ${toc(rows)}
    ${art(rows)}
  </div>
  ${cta('Still have a question?', 'Ask us. We answer personally.', '<a class="fa-btn fa-btn--dark" href="/contact/">Write to us</a>')}`);

  await guide('guide-trip', 'plan-your-trip', 'faqja e vjetër 5301 (Tourist Info) + 5730. Kursi: Banka e Shqipërisë 9.12.2026; terminalet: albaniaairports.com (2026). U hoqën: "only one airport", tarifat e hekurudhës (të vjetruara)', 'How to Albania? Getting Here and Around - Feel Albania', 'Plan your trip to Albania: flights to Tirana, ferries from Corfu, buses, driving, money, language and a few customs worth knowing.', 'Plan your trip', 'The first step is the journey. Here are a few hints before you pack.', MORE + '2019/09/Tirana-International-Airport.jpg', 'The entrance of Tirana International Airport', 'orange', [
    ['getting-here', 'Getting here', `<h3>By air</h3>${P('Tirana International Airport “Mother Teresa” is 17 km from the capital. Most major European cities are within three hours of flying time.')}<h3>By sea</h3>${P('The main ports are Shëngjin, Durrës, Vlora and Saranda, from north to south. Durrës is the largest.', 'Ferries run between Corfu and Saranda every day. Book your ticket in advance.')}<h3>By road</h3>${P('Albania has road borders with Montenegro, Kosovo, North Macedonia and Greece, and regular international buses to each of them.')}`],
    ['getting-around', 'Getting around', P('Most people travel by bus or minibus. The intercity buses between north and south pass through Tirana, so from Shkodra to Vlora or Saranda you change there.', 'Tirana has no single bus station. Buses for the north, the coast and the south use the <strong>South and North Terminal</strong>, near the Kamza overpass, west of the centre. Buses for Elbasan, Korça and Pogradec, and most international coaches, use the <strong>East Terminal</strong>, by the TEG shopping centre. Check the terminal before you go, because it can change.', 'Taxis work in all the main cities, and car rental is available across the country. From the north to the south, count eight to nine hours by road.', 'Trains are slow and few. Take one for the experience, not to arrive.')],
    ['driving', 'Driving', P('Standard rules and international road signs apply. New roads are being built, but some roads are still a challenge for visitors.', 'To see a lot in a few days, hire a local guide and driver in one person. We can <a href="/services/transfers/">arrange your transfers</a> too.')],
    ['money', 'Money', P('The currency is the lek (ALL). Euros and US dollars are accepted in many places, and there are exchange offices all over the country. In December 2026 one euro was about 90 lek and one US dollar about 82. See today’s rate at the <a href="https://www.bankofalbania.org/Markets/Official_exchange_rate/" rel="noopener" target="_blank">Bank of Albania</a>.', 'Cash machines are mostly in the cities. Carry cash in remote areas such as the Alps, where cards are rarely accepted.', '<strong>Old lek and new lek.</strong> Many Albanians still speak in old lek, with one more zero. If a kilo of apples costs 100 lek, you may hear 1,000.')],
    ['language', 'Language', P('Albanian has its own alphabet of 36 letters. Many people also speak Italian, English, Greek or French, so it is easy to ask for help.')],
    ['good-to-know', 'Good to know', P('A nod can mean “no”, and a shake of the head can mean “yes”. When in doubt, ask again with a smile.', 'People greet with a handshake and ask about your health and your family, even the first time you meet.')],
  ]);

  await guide('guide-food', 'food-and-drink', 'faqja e vjetër 5306 (Food & Drink). Ndryshim: raki Boboshtice = mani (teksti i vjetër thoshte raspberries)', 'Food and Drink in Albania: What to Taste - Feel Albania', 'What Albanians eat and drink: lamb, pies, white cheese, carp from Shkodra, koran from Pogradec, ballokume, raki, wine and boza.', 'Food and drink', '“Bukë e kripë e zemër të bardhë”: bread, salt and a generous heart.', DEST + '2019/08/villa-gjecaj-theth.jpg', 'A table with ham, cheese and vegetables facing the mountains of Theth', 'lime', [
    ['at-the-table', 'At the Albanian table', P('Eating is one of the great pleasures here, and nobody hurries. Guests are offered what the house has, be it much or little.', 'The kitchen is Mediterranean: meat and fish, fruit and vegetables, herbs and spices, with Greek, Illyrian and Ottoman influences. Grilled meat, above all lamb, and pies of every kind are everyday food across the country.', 'Yogurt is eaten daily and goes into many sauces. Buttermilk is both an ingredient and a drink. The most popular cheese is white, made from sheep’s, goat’s or cow’s milk, and it changes from region to region.')],
    ['north', 'In the north', P('Maize grows everywhere here, so its flour goes into bread and into many dishes, salty and sweet. Winters are cold, and families still prepare food that lasts: dried meat (pastërma), stuffed tripe (kukurec), trahana and jufka. Onions and garlic hang in strings to dry.', 'Beans, potatoes and cabbage are on most tables. Pastërma is often cooked with beans, at home and in restaurants.') + `<h3>Try these</h3>${UL(['<strong>Tavë krapi</strong>, the carp dish of Shkodra', '<strong>Kaçamak</strong>, maize mash', '<strong>Pulë me oriz</strong>, chicken with rice', '<strong>Petulla</strong>, fried dough', '<strong>Mish jahni</strong>, the meat stew of Shkodra', '<strong>Qumështor</strong>, milk pie with maize flour'])}`],
    ['south', 'In the south', P('This is livestock country, and the dairies of Gjirokastra and Delvina are known for their cheeses, soft and hard. The sheep’s yogurt is so thick that you can cut it with a knife.', 'The coast grows olives and citrus. Home-cured olives open the meal in houses and restaurants, and the road to the Riviera is lined with places that cook fresh fish, shrimp, squid and mussels.', 'In Pogradec, on Lake Ohrid, ask for koran, the fish of the lake, with walnuts. Central and southern cooks use plenty of vegetables, olive oil and lemon.')],
    ['sweet', 'Something sweet', P('Many pastries are shared with the Balkans and Asia Minor. One is our own: <strong>ballokume</strong>, from Elbasan, made of maize flour, butter and sugar for Summer Day.')],
    ['drink', 'In the glass', P('<strong>Raki</strong> is the national spirit, usually made from grapes. Some areas use plums, and Boboshtica is known for its mulberry raki.', 'The warm climate is good for wine. Look for Kallmet, beside Merlot, Cabernet and Riesling. Skanderbeg cognac has won international awards.', 'Without alcohol, try <strong>boza</strong>, a maize drink from the north, especially around Kukës.')],
  ]);

  await guide('guide-albania', 'about-albania', 'faqja e vjetër 3981 (About Albania). Fetë: INSTAT, Census 2023. U hoqën: datat e muzikës, pasazhe për gjakmarrjen', 'About Albania: Land, Climate, Besa and Traditions - Feel Albania', 'A short introduction to Albania: mountains and coast, climate, besa and the Kanun, music, dance, the fustanella and the xhubleta.', 'About Albania', '“Albania is open to open hearts.” A. Neza', MORE + '2019/07/Theth-National-Park-is-positioned-within-Shkodër-County-Albania.jpg', 'The stone church of Theth with horses on the grass', 'cyan', [
    ['where', 'Where we are', P('Albania lies in the west of the Balkan Peninsula. It borders Montenegro, Kosovo, North Macedonia and Greece, and looks out on the Adriatic and Ionian seas.', 'The country lived for about 500 years under the Ottoman Empire and almost 50 under a hard communist regime. Democracy came in the early 1990s.')],
    ['land', 'The land', P('Mountains and hills cover three quarters of the country. The average height is 708 m above sea level, about twice the European average.', 'The Albanian Alps rise in the north, with forests of oak, beech and pine and cold, clear streams. To the west lie the lowlands and 427 km of coast.')],
    ['climate', 'The climate', P('The climate is Mediterranean: hot summers, mild winters on the coast and about 300 sunny days a year. June to September is warm. October to May is cooler and wetter.', 'July averages 25 °C and January 6 °C. The east has much colder winters.')],
    ['besa', 'Besa and the guest', P('<strong>Besa</strong> means word of honour, faith, trust and protection. It includes hospitality: a guest is under the protection of the house.', 'The <strong>Kanun</strong> of Lekë Dukagjini is the old customary law of the northern highlands. It told people how to behave with neighbours and with strangers, and placed honour and respect above all.')],
    ['music', 'Music and dance', P('There are songs for nature, for weddings, for love, for children and for history. Some are sung by one voice, others by many. The many-voiced songs of the south, <a href="/feel-guide/heritage/unesco/#iso-polyphony">iso-polyphony</a>, are on UNESCO’s list.', 'Folk dances are fast and full of jumps, with the drum and, today, the accordion and the clarinet.') + `<div class="tg-more__pics">${await img('more', COST + 'dancer.jpg', { widths: [480, 800], sizes: '(max-width:800px) 46vw, 340px', alt: 'A dancer in traditional dress at the festival in Lepushë' })}${await img('more', COST + '2016/11/Kostume-kombetare.jpg', { widths: [480, 800], sizes: '(max-width:800px) 46vw, 340px', alt: 'Men in white felt caps and red waistcoats dancing in a line' })}</div>`],
    ['costumes', 'Costumes', P('Most folk costumes are made by hand, with eagles, flowers, the sun and geometric shapes.', 'In the south, men wore the <strong>fustanella</strong>, a white pleated kilt. In the north they wore <strong>tirq</strong>, white woollen trousers with black lines, and a white felt cap, the <strong>qeleshe</strong>.', 'Women of the northern highlands, Theth included, wore the <a href="/feel-guide/heritage/unesco/#xhubleta">xhubleta</a>, a bell-shaped skirt of black wool and one of the oldest costumes in the country.') + `<div class="tg-more__pics">${await img('more', COST + '2019/09/Traditional-Women-Kelmend.jpg', { widths: [480, 800], sizes: '(max-width:800px) 46vw, 340px', alt: 'A young woman from Kelmend in traditional dress, seen from the side' })}${await img('more', COST + 'women.jpg', { widths: [480, 800], sizes: '(max-width:800px) 46vw, 340px', alt: 'A group of young women and a girl in red and white traditional dress' })}</div>`],
    ['religion', 'Religion', P('Muslims, Orthodox and Catholic Christians, Bektashi and others live side by side, and are proud of it. In the 2023 census, about 46% declared themselves Muslim, 5% Bektashi, 8% Catholic and 7% Orthodox, and almost 14% said they believe without belonging to any religion.', 'In 1967 the communist state closed every mosque and church. Many became sports halls, museums or cultural centres until worship returned.')],
  ], '50% 62%');

  /* ---------- Feel Heritage ---------- */
  const threads = [];
  for (const t of [
    { u: '/feel-guide/heritage/unesco/', src: 'burimi/img-6572/2019_07_Berat-City-by-night.jpg', alt: 'The lit houses of Berat above the river at night', c: 'lime', h: 'UNESCO in Albania', p: 'Four sites, five living traditions' },
    { u: '/feel-guide/heritage/unesco/#iso-polyphony', src: COST + 'dancer.jpg', alt: 'A dancer in traditional dress at the festival in Lepushë', c: 'cyan', h: 'Feel the music and dance', p: 'Iso-polyphony, the lahuta and the dances of the north' },
    { u: '/feel-guide/heritage/unesco/#xhubleta', src: COST + '2019/09/Traditional-Women-Kelmend.jpg', alt: 'A young woman from Kelmend in traditional dress, seen from the side', pos: '30% 50%', c: 'orange', h: 'Feel the costume', p: 'Xhubleta and the craft of the highlands' },
    { u: '/destinations/shkodra/', src: DEST + '2019/07/kalaja-e-shkodres.jpg', alt: 'The ruins of Rozafa Castle above Shkodra', c: 'yellow', h: 'Castles and legends', p: 'Rozafa and the stories in the walls' },
    { u: '/tour/communism-history-tour-in-tirana/', src: TPL + 'heritage-bunker.jpg', alt: 'The concrete dome of Bunk’Art 2 in Tirana', c: 'lime', h: 'Bunkers and memory', p: 'Bunk’Art and Tirana’s recent past' },
    { u: '/destinations/berat/', src: TPL + 'heritage-icons.jpg', alt: 'A carved wooden iconostasis with icons in a red museum room', c: 'cyan', h: 'Icons and museums', p: 'Onufri and the art of Albanian churches' },
  ]) threads.push(await card({ ...t, pill: 'Feel Heritage' }));
  page('heritage', '/feel-guide/heritage/', 'template "Feel Heritage"', 'Feel Heritage: UNESCO, Music, Castles and Icons - Feel Albania', 'The living memory of Albania: UNESCO sites, iso-polyphony, the xhubleta, castles and legends, bunkers and the icons of Onufri.',
    `  <div class="fa-wrap">
    ${head(crumb(['Feel Guide', '/feel-guide/'], ['Feel Heritage']), 'Feel Heritage', 'History you can walk through, music you can hear, a skirt you can touch. The living memory of Albania, told by a family that grew up in it.')}
    ${await dark('burimi/img-6572/2019_07_Berat-City-by-night.jpg', 'The lit houses of Berat on the hillside at night', `<span class="fa-pill fa-pill--lime">START HERE</span><h2>UNESCO in Albania</h2><p>Berat, Gjirokastra, Butrint, Ohrid and the beech forests.</p><a class="fa-btn fa-btn--yellow" href="/feel-guide/heritage/unesco/">See the sites</a>`, { high: true })}
    <section class="tg-more__sec"><h2 class="fa-h2">Pick your thread</h2><div class="fa-tcards">${threads.join('\n')}</div></section>
    ${band('Heritage is best felt with people', 'Tell us what you want to hear, see or taste. We know the hosts.', '<a class="fa-btn fa-btn--yellow" href="/contact/">Plan with us</a>')}
  </div>`);

  /* ---------- UNESCO ---------- */
  const sites = [];
  for (const [id, src, alt, c, kind, year, h, sub, p, btn] of [
    ['butrint', DEST + '2019/07/Butrinti-Amphitheater-on-Archaeological-Park-of-Butrinti-Saranda-UNESCO-site.jpg', 'The ancient theatre of Butrint among the trees', 'orange', 'Cultural', 'Listed: 1992, extended 1999', 'Butrint', 'Ancient city by the sea', 'Greek, Roman and Byzantine layers on a lagoon in the south. Sit in the theatre and look for the letters cut into the stone.', [['/destinations/butrint/', 'Feel Butrint'], ['/contact/', 'Plan your visit']]],
    ['berat-gjirokastra', MORE + '2019/07/BeratCity-Unesco-Albania-1.jpg', 'White Ottoman houses with many windows in Berat', 'yellow', 'Cultural', 'Listed: Gjirokastra 2005, Berat 2008', 'Berat and Gjirokastra', 'The cities of stone', 'Ottoman-era houses climbing the hills: Berat, the city of a thousand windows, and Gjirokastra, the stone city.', [['/destinations/berat/', 'Feel Berat'], ['/destinations/gjirokastra/', 'Feel Gjirokastra']]],
    ['beech-forests', MORE + '2020/03/Lumi-i-Gashit.jpg', 'Green water of the Gashi River between rocks, with a wooden ladder', 'lime', 'Natural', 'Albanian forests listed: 2017', 'Ancient beech forests', 'Primeval forests', 'Albania shares this listing with other European countries. One part is the forest of the Gashi River, in the Alps of Tropoja.', [['/contact/', 'Ask about a visit']]],
    ['ohrid', MORE + '2019/10/Lin-Village-on-Ohrid-Lake.jpg', 'The village of Lin on its peninsula in Lake Ohrid', 'cyan', 'Mixed, with North Macedonia', 'Albanian side listed: 2019', 'Ohrid region', 'Lake and old town', 'The Albanian part is the north-western side of the lake and the small Lin peninsula, with the remains of an early Christian church from the 6th century.', [['/contact/', 'Plan your visit']]],
  ]) sites.push(`<article class="tg-more__site" id="${id}">${await img('more', src, { widths: [480, 800, 1200], sizes: HALF, alt })}<div><p class="tg-more__meta"><span class="fa-pill fa-pill--${c}">${kind}</span> ${year}</p><h3>${h}</h3><p class="tg-more__sub">${sub}</p><p>${p}</p><p class="tg-more__btns">${btn.map(([u, t], i) => `<a${i && u === '/contact/' ? '' : ' class="fa-btn fa-btn--dark"'} href="${u}">${t}</a>`).join('')}</p></div></article>`);
  const geo = require('../data/albania.json').ring, X = 128, KX = 115, KY = 152, xy = ([a, b]) => [(X + (a - 19.2728) * KX).toFixed(1), (14 + (42.654 - b) * KY).toFixed(1)];
  const pins = [['beech-forests', 'lime', 20.07, 42.47, 'Gashi River', 'r'], ['ohrid', 'cyan', 20.64, 41.07, 'Lin, Ohrid', 'r'], ['berat-gjirokastra', 'yellow', 19.95, 40.705, 'Berat', 'l'], ['berat-gjirokastra', 'yellow', 20.14, 40.075, 'Gjirokastra', 'r'], ['butrint', 'orange', 20.02, 39.745, 'Butrint', 'l']];
  const map = `<div class="tg-more__map"><svg viewBox="0 0 440 486" role="group" aria-label="Map of Albania with the UNESCO World Heritage sites"><path d="M${geo.map(p => xy(p).join(' ')).join('L')}Z" fill="#fff" stroke="#2e2e2e" stroke-width="1.5" stroke-linejoin="round"/>${pins.map(([id, c, a, b, t, d]) => { const [x, y] = xy([a, b]); return `<a href="#${id}" aria-label="${t}"><circle cx="${x}" cy="${y}" r="8" fill="var(--fa-${c})" stroke="#2e2e2e" stroke-width="2"/><text x="${d === 'r' ? +x + 15 : +x - 15}" y="${+y + 5}" text-anchor="${d === 'r' ? 'start' : 'end'}">${t}</text></a>`; }).join('')}</svg><ul>${[['butrint', 'orange', 'Butrint', 'Cultural'], ['berat-gjirokastra', 'yellow', 'Berat and Gjirokastra', 'Cultural'], ['beech-forests', 'lime', 'Ancient beech forests', 'Natural'], ['ohrid', 'cyan', 'Ohrid region', 'Mixed']].map(([id, c, t, k]) => `<li><a href="#${id}"><i style="--c:var(--fa-${c})"></i>${t}<span>${k}</span></a></li>`).join('')}</ul></div>`;
  const living = [
    ['iso-polyphony', 'lime', 'Iso-polyphony', 'Albanian folk iso-polyphony', 'Songs of two solo parts over a choral drone. On UNESCO’s Representative List since 2008.'],
    ['xhubleta', 'orange', 'Xhubleta', 'The bell skirt of the northern highlands', 'Skills, craftsmanship and forms of use. On UNESCO’s Urgent Safeguarding List since 2022.'],
    ['kcimi', 'yellow', 'K’cimi of Tropoja', 'A dance from Tropoja', 'On UNESCO’s Representative List since 2024.'],
    ['lahuta', 'cyan', 'Lahuta', 'Playing, singing and making the lahuta', 'On UNESCO’s Urgent Safeguarding List since 2025.'],
    ['transhumance', 'lime', 'Transhumance', 'Moving the herds with the seasons', 'The seasonal droving of livestock. On UNESCO’s Representative List since 2026.'],
  ].map(([id, c, k, h, p]) => `<article id="${id}" style="--c:var(--fa-${c})"><p class="fa-hero__k">${k}</p><h3>${h}</h3><p>${p}</p></article>`).join('');
  page('unesco', '/feel-guide/heritage/unesco/', 'template "UNESCO in Albania"; vitet: whc.unesco.org/en/statesparties/al dhe ich.unesco.org/en/state/albania-AL (2026-12-10); Ohri dhe Gashi: postet 7985, 8780. Harta: Natural Earth, tools/data/albania.json', 'UNESCO in Albania: 4 World Heritage Sites, 5 Traditions', 'The four UNESCO World Heritage sites in Albania and five living traditions: Butrint, Berat and Gjirokastra, Ohrid, beech forests, iso-polyphony.',
    `  <div class="fa-wrap">
    ${head(crumb(['Feel Guide', '/feel-guide/'], ['Feel Heritage', '/feel-guide/heritage/'], ['UNESCO in Albania']), 'UNESCO in Albania', 'Four World Heritage sites and living traditions you can hear and see. Where to find them, and how to feel them with a local.')}
    <ul class="tg-more__stats"><li style="--c:var(--fa-lime)"><strong>4</strong>World Heritage sites</li><li style="--c:var(--fa-yellow)"><strong>5</strong>living traditions</li><li style="--c:var(--fa-cyan)"><strong>1</strong>shared with North Macedonia</li></ul>
    ${map}
    <section class="tg-more__sec"><h2 class="fa-h2">World Heritage sites</h2><div class="tg-more__sites">${sites.join('\n')}</div></section>
    <section class="tg-more__sec"><h2 class="fa-h2">Living heritage</h2><p class="tg-more__p">Some of Albania’s heritage is not a building. It is a voice, a skirt, a dance.</p><div class="tg-more__living">${living}</div></section>
    ${band('See them with us', 'Berat from €40, Gjirokastra from €66. Tell us which sites you want and we build the route.', '<a class="fa-btn fa-btn--dark" href="/tours/?feel=history">See the tours</a>', ' is-yellow')}
    <p class="tg-more__src">Source for the lists: UNESCO, <a href="https://whc.unesco.org/en/statesparties/al" rel="noopener" target="_blank">World Heritage</a> and <a href="https://ich.unesco.org/en/state/albania-AL?info=elements-on-the-lists" rel="noopener" target="_blank">Intangible Cultural Heritage</a>.</p>
  </div>`);

  /* ---------- Our family ---------- */
  const days = [];
  for (const [n, t, c, alt] of [['families', 'Families are welcome', 'yellow', 'A woman carrying a child between the stone walls of Gjirokastra Castle'], ['evening', 'Slow evenings', 'orange', 'A woman and a child pointing at the sunset over the water'], ['sea', 'Sea days', 'cyan', 'A mother and child looking at the sea from the promenade']]) days.push(`<figure>${await img('more', `${TPL}family-${n}.jpg`, { widths: [480, 800, 1200], sizes: S3, alt })}<figcaption class="fa-pill fa-pill--${c}">${t}</figcaption></figure>`);
  page('our-family', '/our-family/', 'template "Familja jonë"; faqet e vjetra 4148, 5229, 6416. Mungojnë: emrat e familjes, viti i Thethi Guide', 'Our Family: From a Guesthouse in Theth to Feel Albania', 'Feel Albania began with Villa GJEÇAJ, a guesthouse in Theth. Meet the family behind the tours and see how we welcome our guests.',
    `  <div class="fa-wrap">
    <header class="tg-more__fam">${await img('more', DEST + '2020/08/Villa-Gjecaj-Theth.jpg', { widths: [480, 800, 1200, 1600], sizes: HALF, alt: 'People around a wooden table under the vines at Villa GJEÇAJ in Theth', high: true })}<div><h1>Come as a guest. <br>Feel Albanian.</h1><p class="tg-page__lead">In the mountains a given word is binding, and the house belongs to God and the guest. That is how we were raised, and that is how we welcome you.</p></div></header>
    <section class="tg-more__story"><div><h2 class="fa-h2">Our story</h2>${P('It all began with Villa GJEÇAJ in Theth, today GJEÇAJ Guesthouse. Guests asked us to show them the village, and that became Thethi Guide. Tourism became our life, and the wish to show the whole country became Feel Albania, online since 2019.', 'We come from different backgrounds, and share pride in where we come from. Around us there are guides, cooks, craftspeople and drivers who know their own corner of the country.', 'We keep our groups small, because local life is hard to feel in a crowd. And if no tour fits you, we build one around your wishes.')}</div>
    <ul class="tg-more__facts"><li style="--c:var(--fa-yellow)"><strong>1922</strong>The stone kulla that became our guesthouse</li><li style="--c:var(--fa-orange)"><strong>13 rooms</strong>GJEÇAJ Guesthouse in Theth</li><li style="--c:var(--fa-lime)"><strong>2019</strong>Feel Albania goes online</li><li style="--c:var(--fa-cyan)"><strong>3 places</strong>One family: the guesthouse, Thethi Guide and Feel Albania</li></ul></section>
    <section class="tg-more__sec"><h2 class="fa-h2">What a day with us feels like</h2><div class="tg-more__days">${days.join('')}</div></section>
    ${require('./reviews')}
  </div>
  <section class="tg-more__vals"><div class="fa-wrap"><div style="--c:var(--fa-lime)"><h2>We hear you</h2><p>One person answers your messages, from the first question to the last day.</p></div><div style="--c:var(--fa-cyan)"><h2>We tell you honestly</h2><p>If a tour is demanding or weather decides, you know before you book.</p></div><div style="--c:var(--fa-yellow)"><h2>We stay in touch</h2><p>WhatsApp on the road, and a table waiting when you arrive.</p></div></div></section>
  ${cta('Come and meet us', 'In Tirana, in Theth or on the road.', waBtn())}`, { cls: ' tg-more--flush' });

  /* ---------- For creators ---------- */
  const bank = [];
  for (const [src, t, c, alt] of [[MORE + '2019/07/Theth-National-Park-is-positioned-within-Shkodër-County-Albania.jpg', 'Theth', 'orange', 'The stone church of Theth with horses on the grass'], [TPL + 'contact-lake.jpg', 'Komani', 'cyan', 'A small boat on Komani Lake'], [MORE + '2019/07/BeratCity-Unesco-Albania-1.jpg', 'Berat', 'yellow', 'White houses with many windows in Berat'], [DEST + '2019/07/Gjipe-Canyon.jpg', 'Gjipe', 'cyan', 'The Gjipe canyon from above'], [COST + '2019/09/Traditional-Women-Kelmend.jpg', 'Kelmend', 'orange', 'A young woman from Kelmend in traditional dress'], [MORE + '2019/09/Accommodation-in-Gjirokaster.jpg', 'Gjirokastra', 'yellow', 'The old houses of Gjirokastra']]) bank.push(`<figure>${await img('more', src, { widths: [480, 800], sizes: '(max-width:480px) 46vw, (max-width:960px) 31vw, 180px', alt })}<figcaption class="fa-pill fa-pill--${c}">${t}</figcaption></figure>`);
  page('for-creators', '/for-creators/', 'template "Për krijuesit"; faqja e vjetër 1852. Fotot e Media bank (cilat lirohen), kontakti i shtypit dhe afati i përgjigjes presin klientin', 'For Creators: Write or Film About Albania with Us', 'Writing, filming or photographing Albania? Feel Albania knows the roads, the hosts and the stories. Tell us about your project.',
    `  <div class="fa-wrap">
    ${await dark(TPL + 'home-creators.jpg', 'A hiker with a red backpack looking at blue mountains', `<span class="fa-pill fa-pill--cyan">FEEL ALBANIA FOR CREATORS</span><h1>Writing or filming about Albania?</h1><p class="tg-page__lead">We know the roads, the hosts and the stories. Let us help you feel it first.</p>`, { high: true })}
    <div class="tg-more__three"><article><h2>Press and PR</h2><p>Working on a story? Write to us and a person from the family answers.</p></article><article><h2>Your work on Albania</h2><p>Photos, a video, an article or a study: share it with the world together with us.</p></article><article><h2>Trips with us</h2><p>Press and creator trips on request. Tell us what you want to see.</p></article></div>
    <section class="tg-more__sec" id="media-bank" style="scroll-margin-top:100px"><h2 class="fa-h2">Media bank</h2><p class="tg-more__p">Need photos for an article or a video? Tell us the place and how you will use them. We send the photos we have the rights to share, with credit to Feel Albania and a link.</p><div class="tg-more__bank">${bank.join('')}</div><a class="fa-btn fa-btn--dark" href="mailto:${MAIL}?subject=Media%20bank">Ask for photos</a></section>
    <section class="tg-more__sec"><h2 class="fa-h2">Who we work with</h2><p class="tg-more__p">We are building a network of people who love this country. You can join as a contributor, a collaborator or a partner.</p>${UL(['Video makers', 'Photographers', 'Blog writers', 'Translators', 'Local and national guides', 'Specialists in flora, fauna, heritage or history']).replace('tg-more__ul', 'tg-more__ul is-cols')}<p class="tg-more__p">Have an idea for a new place or experience? Bring it, and we can turn it into a tour together.</p></section>
    ${band('Tell us about your story', 'Name, channel, audience and the dates you have in mind.', `<a class="fa-btn fa-btn--yellow" href="mailto:${MAIL}?subject=For%20creators">Write to us</a><a class="fa-btn tg-more__cyan" href="${WA}" rel="noopener" target="_blank">${WATXT}</a>`)}
    <section class="tg-more__sec"><h2 class="fa-h2">Share your Feel Albania</h2><p class="tg-more__p">Tag #FeelAlbania on Instagram, YouTube or X and we will feature the best stories.</p></section>
  </div>`);

  /* ---------- Services ---------- */
  const SV = [
    { k: 'transfers', u: '/services/transfers/', src: MORE + '2019/07/Car-Transportation.jpg', alt: 'A black passenger van with another one behind it', c: 'cyan', pill: 'Transfers', h: 'Transfers', p: 'From the airport, between cities and up to the Alps.' },
    { k: 'guides', u: '/services/guides/', src: DEST + '2020/08/Kol-GJoni-Valbone.jpg', alt: 'A small group by a wooden fence in Valbona', c: 'lime', pill: 'Guides', h: 'Guides', p: 'Local people who know the path and the story.' },
    { k: 'stay', u: '/services/accommodation/', src: MORE + '2019/09/Accommodation-in-Gjirokaster.jpg', alt: 'The old houses of Gjirokastra on the hillside', c: 'orange', pill: 'Accommodation', h: 'Accommodation', p: 'Guesthouses, hotels and holiday homes.' },
  ];
  const scards = async (skip, tag) => { const o = []; for (const s of SV) if (s.k !== skip) o.push(await card({ ...s, tag })); return o.join('\n'); };
  const also = async skip => `<section class="tg-more__sec"><h2 class="fa-h2">We can also help with</h2><div class="fa-tcards tg-more__two">${await scards(skip)}</div></section>`;
  page('services', '/services/', 'faqe hyrëse (s\'ka template); tekstet nga 5730, 6944', 'Services: Transfers, Guides and Accommodation - Feel Albania', 'Need only a part of the trip? Feel Albania arranges transfers, local guides and accommodation anywhere in Albania.',
    `  <div class="fa-wrap">
    ${head('', 'Services', 'Travelling on your own? We can arrange the part you need: the road, the guide or the bed.')}
    <div class="fa-tcards tg-page__cards">${await scards('', 'h2')}</div>
  </div>
  ${cta('Tell us what you need', 'Your dates, your places and the number of people are enough to start.', '<a class="fa-btn fa-btn--dark" href="/contact/">Ask us</a>')}`);

  page('service-transfers', '/services/transfers/', 'faqja e vjetër 5730 (Transfers and Transportation Services)', 'Transfers in Albania: Airport, Cities and Alps - Feel Albania', 'Private transfers with a driver anywhere in Albania: airport, cities and mountains. Cars, 4WD, minivans, buses, lake ferries and boats.',
    `  <div class="fa-wrap">
    ${await hero(MORE + '2019/09/Transport-in-Albanian.jpg', 'A blue off-road car in the mountains', 'Transfers', 'From every corner of Albania, with a driver who knows the road.', 'cyan')}
    ${crumb(['Services', '/services/'], ['Transfers'])}
    ${art([
      ['where', 'Where we take you', UL(['To and from the airport, from any point in the country', 'Between cities and the main destinations', 'To a single place you want to see'])],
      ['how', 'How you travel', P('With a private driver, or in a rental car you drive yourself.') + UL(['Car', 'SUV or 4WD', 'Shuttle', 'Minivan or minibus', 'Bus', 'Lake ferry and lake boat']).replace('tg-more__ul', 'tg-more__ul is-cols')],
      ['why', 'Why not drive yourself?', P('New roads are being built all over the country, but some are still a challenge for visitors. Public transport is calm and friendly, but slow.', 'With a driver you look out of the window, and hear a few stories on the way. If you want to see more over a few days, hire a local <a href="/services/guides/">guide</a> and driver in one person.')],
    ])}
    ${await also('transfers')}
  </div>
  ${cta('Where do you need to go?', 'Tell us the places, the date and how many you are. We reply with a price.', '<a class="fa-btn fa-btn--dark" href="/contact/">Ask for a transfer</a>')}`);

  page('service-guides', '/services/guides/', 'posti i vjetër 1 (Professional Guide, pa tekst), faqet 4148, 5730, 1852. Pret nga klienti: gjuhët, licencat, çmimet', 'Local Guides in Albania for Culture and Mountains - Feel Albania', 'A local guide for a day or for your whole trip in Albania: history, food, nature and the mountain paths of Theth and Valbona.',
    `  <div class="fa-wrap">
    ${await hero(DEST + '2020/08/Qafa-e-Valbones.jpg', 'A man leading two loaded horses on the path over the Valbona Pass', 'Guides', 'A good guide puts all the pieces of the puzzle in their place.', 'lime', '50% 40%')}
    ${crumb(['Services', '/services/'], ['Guides'])}
    ${art([
      ['who', 'Who comes with you', P('People from the place itself, and specialists in history, culture, food, flora and fauna. Our roots are in Theth, so in the Alps we know the paths and the families along them.')],
      ['ways', 'Three ways to do it', UL(['<strong>For a few hours:</strong> a city walk or a visit to one place', '<strong>For a few days:</strong> one person who is both your guide and your driver', '<strong>On your own:</strong> we prepare the route and stay in touch while you walk'])],
      ['tours', 'Or choose a ready tour', P('See <a href="/tours/">all our tours</a>, and check on each page what is included.')],
    ])}
    ${await also('guides')}
  </div>
  ${cta('Looking for a guide?', 'Tell us the place, the date and what you are curious about.', '<a class="fa-btn fa-btn--dark" href="/contact/">Ask for a guide</a>')}`);

  page('service-accommodation', '/services/accommodation/', 'faqja e vjetër 6944 (Accommodation)', 'Accommodation in Albania: Guesthouses and Hotels - Feel Albania', 'Where to stay in Albania: family guesthouses in the Alps, hotels in the cities and holiday homes on the coast. We help you choose.',
    `  <div class="fa-wrap">
    ${await hero(MORE + '2019/09/Accommodation-in-Gjirokaster.jpg', 'The old houses of Gjirokastra on the hillside', 'Accommodation', 'Tell us what you need, and we find the place that suits you.', 'orange')}
    ${crumb(['Services', '/services/'], ['Accommodation'])}
    ${art([
      ['guesthouses', 'Guesthouses', P('In the Alps we suggest a local guesthouse, often a <strong>kulla</strong>: a stone house with wooden floors and ceilings, a few rooms, and the owners in the kitchen. It is the closest you get to the old Albanian hospitality.', 'Our own family runs <a href="https://gjecaj.al/" rel="noopener" target="_blank">GJEÇAJ Guesthouse</a> in Theth.')],
      ['hotels', 'Hotels', P('There are modern, comfortable hotels in the cities and along the coast, from simple ones to large resorts. Staff often speak English, Italian, German or French.')],
      ['homes', 'Holiday homes and camping', P('For more space and your own timetable, choose an apartment, a villa, a beach house or a farmhouse. If you like to sleep outdoors, there are good campsites by the lakes, on the Riviera and in the Alps.')],
      ['help', 'How we help', P('We started in this business with our own guesthouse, and we are a member of the Albanian Tourism Association (ATA). We know the houses and the hosts, from the Alps to the southern coast, and can get special prices for our guests.')],
    ])}
    ${await also('stay')}
  </div>
  ${cta('Where would you like to sleep?', 'Tell us your dates, the places and your budget.', '<a class="fa-btn fa-btn--dark" href="/contact/">Ask for a stay</a>')}`);

  /* ---------- Privacy, Terms, 404 ---------- */
  page('privacy', '/privacy/', 'çfarë bën realisht siti (tg-request, tg-stats, site-config). PRET MIRATIMIN e klientit', 'Privacy - Feel Albania', 'What Feel Albania does with the data you send by the request form, how long we keep it and how to ask us to delete it.',
    `  <div class="fa-wrap">
    ${head('', 'Privacy', 'What we receive when you write to us, and what we do with it.')}
    ${art([
      ['who', 'Who we are', P(`Feel Albania, Rruga Lord Bajron, Tirana 1025, Albania. For anything about your data, write to <a href="mailto:${MAIL}">${MAIL}</a>.`)],
      ['what', 'What you send us', P('When you use a request form, we receive your name, your email or WhatsApp number, the tour, the dates, the number of people, the starting point and your message.', 'We use them only to answer you and to prepare your trip. The request is stored on this website and sent to our email. We do not sell your data.')],
      ['keep', 'How long we keep it', P('For as long as we need it to answer you, to run your trip and to meet our legal duties. You can ask us at any time to show you, correct or delete what we have.')],
      ['cookies', 'Cookies and visits', P('We do not use advertising or analytics cookies. We count visits anonymously, as daily totals. Your IP address is used for a short time only, to protect the forms from abuse.')],
      ['others', 'Other services', P('The fonts of this site load from Google. The map on the contact page loads from Google only when you open it. Our website is hosted by Hetzner and protected by Cloudflare.', 'If you write to us on WhatsApp or visit our social pages, their own privacy rules apply.')],
      ['share', 'Who else sees it', P('If you book, we share with the guesthouse, the driver or the guide only what they need to welcome you.')],
    ])}
  </div>`);
  page('terms', '/terms/', 'turet e vjetra (kushtet e anulimit dhe të motit) + "Kontakti dhe kërkesa". PRET MIRATIMIN e klientit', 'Terms - Feel Albania', 'How requests, prices, weather changes and cancellations work when you travel with Feel Albania.',
    `  <div class="fa-wrap">
    ${head('', 'Terms', 'How a request becomes a trip, and what happens when plans change.')}
    ${art([
      ['request', 'Your request', P('Sending a request is not a payment and not a booking. We reply with a plan and a price. When you confirm, we hold your dates.')],
      ['price', 'Prices', P('“From” is the lowest price per person. The total in the request form is for your whole group. The price that counts is the one in our written confirmation.', 'Each tour page shows what is included and what is not.')],
      ['cancel', 'If you cancel', P('Many of our tours give a full refund if you cancel at least 24 hours before the start. Where this applies, it is written on the tour page. For the other tours, we tell you the conditions before you confirm.')],
      ['weather', 'If the weather decides', P('Mountain and lake tours depend on the weather. If we cancel because of bad weather, we offer you another date or a full refund.')],
      ['group', 'If the group is too small', P('Some tours need a minimum number of people. If we do not reach it, we offer you another date, another tour or a full refund.')],
      ['contact', 'Questions', P(`Write to <a href="mailto:${MAIL}">${MAIL}</a> or on <a href="${WA}" rel="noopener" target="_blank">WhatsApp</a>.`)],
    ])}
  </div>`);
  page('page-404', '/404/', 'faqja 404 (s\'ka template)', 'Page not found - Feel Albania', 'This page does not exist.',
    `  <div class="fa-wrap tg-more__404"><p class="tg-more__hand">Wrong path</p><h1>This page is not here</h1><p class="tg-page__lead">It happens in the mountains too. Here are some paths we know well.</p><p class="tg-more__btns"><a class="fa-btn fa-btn--yellow" href="/">Find a tour</a><a class="fa-btn fa-btn--line" href="/destinations/">Destinations</a><a class="fa-btn fa-btn--line" href="/feel-guide/">Feel Guide</a><a class="fa-btn fa-btn--line" href="/contact/">Contact us</a></p></div>`, { attr: ' data-seo-noindex="1"' });
};
