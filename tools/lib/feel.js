// Feel the mountains / history / nature / water: template-et "Feel the … — desktop.pdf" (4dritaretelogos.zip, 2026-12-11). Celulari: dizajn yni.
// Nga template-i s'shfaqen: turet e reja me [PRICE] dhe ato "PROPOSAL", artikujt që s'ekzistojnë (Read before you go = udhëzuesit tanë), [YOUR CANCELLATION POLICY].
// Korrigjime: parqe kombëtare 12, jo 15 (rishikimi 2022); Shkodra = rezerva "Shkodër Lake", jo një rezervë e vetme ndërkufitare (unesco.org/en/mab);
// Ohri rreth 1.4 milionë vjet (Nature 2019); niveli s'shfaqet te çdo tur, prandaj s'premtohet.
const { esc, img } = require('./img'), { card } = require('./card');
const OLD = 'burimi/img-feel/', TPL = 'burimi/img-tpl/', DEST = 'burimi/img-dest/';
const BIG = [480, 800, 1200, 1600, 2400], S3 = '(max-width:640px) 100vw, (max-width:960px) 50vw, 370px', S4 = '(max-width:640px) 100vw, (max-width:960px) 50vw, 270px';
const NAMES = { nature: ['lime', 'Vjosa, Osumi, Divjaka'], water: ['cyan', 'Komani, Shala, the coast'], mountains: ['orange', 'Theth, Valbona, Korab'], history: ['yellow', 'Berat, Gjirokastra, Tirana'] };
const ICON = {
  mountains: '<path d="M3 19 9.5 7l3.5 6 2-3 6 9z"/>', history: '<path d="M4 20V9l3-3 3 3v11M10 20V5l4-2v17M14 20V10h6v10M2 20h20"/>',
  nature: '<path d="M12 21v-9M12 12C6 12 5 7 5 4c5 0 7 3 7 8zM12 15c0-5 3-7 7-7 0 4-2 7-7 7z"/>', water: '<path d="M5 13l2 4h10l2-4zM12 13V4l5 6h-5M2 20c2 0 2-1 4-1s2 1 4 1 2-1 4-1 2 1 4 1 2-1 4-1"/>' };
const D = s => `/destinations/${s}/`;
const CONTACT = w => `/contact/?wish=${encodeURIComponent(w)}`;

const GUIDE = {
  trip: ['/feel-guide/plan-your-trip/', 'Plan your trip', 'How to Albania? Getting here and around', TPL + 'guide-road.jpg', 'A woman walking on a gravel road between pine trees'],
  food: ['/feel-guide/food-and-drink/', 'Food and drink', 'What Albanians eat and drink', TPL + 'theth-cheese.jpg', 'White cheeses on stone and wooden shelves'],
  about: ['/feel-guide/about-albania/', 'Culture and legends', 'About Albania: land, besa, songs and costumes', OLD + '2019/11/rozafa-skulptura.jpg', 'The stone relief of Rozafa holding her child'],
  heritage: ['/feel-guide/heritage/', 'Feel Heritage', 'Feel Heritage: the traditions we still live', 'burimi/img-costume/dancer.jpg', 'A dancer in traditional Albanian costume'],
  unesco: ['/feel-guide/heritage/unesco/', 'Feel Heritage', 'UNESCO in Albania: four sites, five traditions', DEST + '2019/11/Butrinti-National-Park-and-UNESCO-site.jpg', 'The ruins of Butrint in the forest beside the lagoon'],
  theth: [D('theth'), 'Place', 'Feel Theth: the valley where our story began', TPL + 'theth-autumn-village.jpg', 'The houses of Theth in autumn'],
  komani: [D('komani-lake-shala-river'), 'Place', 'Komani Lake and Shala River: the ferry and the clear river', TPL + 'contact-lake.jpg', 'A small boat on Komani Lake between steep mountains'],
  gjipe: [D('gjipe'), 'Place', 'Gjipe: where the canyon meets the sea', DEST + '2019/07/Gjipe-Canyon.jpg', 'The Gjipe canyon meeting the sea, from above'],
};

// kartë vendi: [id, sipër, titulli, teksti, foto, alt, lidhja, etiketa e lidhjes, shenjat, pos]
const PAGES = {
  mountains: {
    title: 'Feel the Mountains: Theth, Valbona, Korab - Feel Albania', desc: 'The Albanian Alps with the family from Theth: the pass to Valbona, Mount Korab, Peaks of the Balkans, when to come and the tours that go there.',
    hero: ['burimi/img-8580/2019_07_thethi-mountains.jpg', 'Four walkers sitting on a ridge, looking at the Albanian Alps', '50% 60%'],
    h1: 'Stone towers. High passes. A table waiting at the end of the trail.', lead: 'The Albanian Alps are where our story began, in a guesthouse in Theth. We know these valleys by heart: every path, every spring, every family who will open the door.',
    why: ['Mountains with a memory: law, honour and hospitality carved into stone.', [
      ['2,764 m', 'Korab, the roof of Albania', 'The country’s highest peak, on the border with North Macedonia. A long summit day with views over two countries.'],
      ['192 km', 'Peaks of the Balkans trail', 'One loop through Albania, Kosovo and Montenegro, sleeping in mountain villages along the way.'],
      ['The Kulla', 'the lock-in tower of Theth', 'Where men waited out blood feuds under the old Kanun. A history you can still touch in the valley.']]],
    places: 'Six mountains, six stories', groups: [['', '', 3, [
      ['theth', 'North · Shkodra Alps', 'Theth', 'The church, the Kulla, Grunas waterfall and a valley that feels like the end of the world. Our home.', OLD + '2019/07/Theth-National-Park-is-positioned-within-Shkodër-County-Albania.jpg', 'The stone church of Theth with horses on the green field', D('theth'), 'Feel Theth'],
      ['valbona', 'North · Tropoja', 'Valbona Valley', 'A wide valley under sharp peaks. Reach it by the Komani ferry, leave it over the pass to Theth.', 'burimi/img-6444/2020_08_Valbona-Vally.jpg', 'Valbona valley with fir trees below snowy peaks', D('valbona'), 'Feel Valbona', [], '50% 100%'],
      ['korab', 'East · Dibër', 'Mount Korab', 'Albania’s highest summit, for walkers who want one big day and one big view.', 'burimi/img-8763/2020_02_Mountains-Korab.jpg', 'A flock of sheep on the green slopes of Korab', D('korab'), 'Feel Korab'],
      ['peaks-of-the-balkans', 'Albania · Kosovo · Montenegro', 'Peaks of the Balkans', 'Three countries on foot, one guesthouse dinner at a time.', 'burimi/img-8580/2019_09_Albanian-Alps-Via-Dinarika.jpg', 'Goats below the rocky peaks of the Alps', '/tour/8-days-on-the-peaks-of-balkan-and-accursed-mountains/', 'See the 8-day tour'],
      ['lura', 'North-east · Lura', 'Lura Lakes', 'Glacial lakes hidden in pine and beech forest, with almost nobody on the trail.', OLD + '2019/07/Lura-National-Park-Diber-1.jpg', 'A lake in Lura at sunset, with the forest around it'],
      ['tomorr', 'South · Berat', 'Mount Tomorr', 'The sacred mountain above Berat, with a pilgrimage every August.', OLD + '2019/07/Mount-Tomorr-as-seen-from-distance-Albania.jpg', 'Mount Tomorr with snow, seen from a distance'],
    ]]],
    pins: [['theth', 19.774, 42.394, 'Theth', 'l'], ['valbona', 19.888, 42.453, 'Valbona', 'r'], ['korab', 20.547, 41.79, 'Korab', 'r'], ['lura', 20.19, 41.79, 'Lura', 'l'], ['tomorr', 20.137, 40.703, 'Tomorr', 'r']],
    tours: [6130, 6133, 8763, 5565, 6444, 6457, 8580], ask: ['Another mountain?', 'Lura, Tomorr, or Theth under the snow: tell us and we plan it with you.', 'the mountains, outside your tour list'],
    note: 'Private or small group · Nights in family guesthouses',
    when: ['The mountains decide the season', [['Theth to Valbona pass', '000012222100'], ['Korab summit', '000001222100'], ['Peaks of the Balkans', '000002222100'], ['Winter in Theth', '221000000001']], 'Quiet or closed'],
    ways: [['Pass hikes', 'Theth to Valbona'], ['Summits', 'Korab, Arapi, Jezerca'], ['Long-distance trails', 'Peaks of the Balkans'], ['Stone towers', 'The Kulla of Theth'], ['Guesthouse nights', 'Theth, Valbona, Lepusha'], ['Snowshoeing', 'Theth in winter']],
    read: ['theth', 'food', 'about', 'trip'],
    fam: [DEST + '2020/08/Villa-Gjecaj-Theth.jpg', 'Guests around a stone terrace table at Villa Gjeçaj in Theth', 'Where it all began', 'Everything started with Villa Gjeçaj in Theth. Then came Thethi Guide, and then Feel Albania, because tourism had become our life. In the mountains you will sleep under our roof, or under the roof of families we trust.', '<a class="fa-btn fa-btn--yellow" href="https://gjecaj.al/" rel="noopener" target="_blank">Stay at Villa Gjeçaj</a><a class="fa-btn tg-feel__ghost" href="https://thethi-guide.com/" rel="noopener" target="_blank">Theth in depth: Thethi Guide</a>'],
    good: [['Roads and weather', 'Mountain weather changes fast and snow can close high roads in winter. We check conditions daily and adjust the plan, not your safety.'], ['What to pack', 'Broken-in hiking boots, layers, a rain shell, a headlamp, and cash: many guesthouses take no cards.'], ['Respect the valley', 'Ask before photographing people, close the gates behind you, and leave nothing on the trail but footprints.']],
    faq: [['Do I need a guide for the Theth to Valbona pass?', 'The trail is marked and many walk it alone in summer. A local guide makes it safer, tells you the stories and handles the luggage transfer.'], ['How fit do I need to be?', 'The pass and the longer trails mean five to seven hours of walking with real climbs. A summit like Korab means a long day at altitude. Tell us how you walk and we suggest the right one.'], ['Where do we sleep?', 'In family guesthouses: simple rooms, home cooking, and hosts who know the mountain better than any map.'], ['Can I visit Theth in winter?', 'Yes, and it is magical. Snow can close the roads for a day or two, so winter trips stay flexible and we watch the weather with you.']],
    plan: ['Which mountain is yours?', 'Tell us how many days you have and how much you like to walk. A member of the family answers you personally.', 'I like to walk', ['A little', 'A few hours a day', 'All day']],
  },
  history: {
    title: 'Feel the History: Berat, Gjirokastra, Kruja - Feel Albania', desc: 'Stone cities, Skanderbeg’s castle, Butrint and the bunkers of Tirana. Six places, when to come and the history tours of a local family.',
    hero: ['burimi/img-6517/2019_07_Berat-City-by-night.jpg', 'The windows of Berat lit up at dusk above the river', '50% 45%'],
    h1: 'Illyrians, Romans, Ottomans, dictators. One small country, every chapter.', lead: 'Walk stone cities that still have people living in them, stand where Skanderbeg stood, and go underground into the bunkers of the Cold War. We tell it the way it was told to us.',
    why: ['Europe’s history is written in layers. Here you can see them all in a single day’s drive.', [
      ['UNESCO', 'Berat, Gjirokastra, Butrint', 'Two living Ottoman-era towns and an ancient city in the forest, all on the World Heritage list.'],
      ['25 years', 'Skanderbeg’s resistance', 'From his stronghold at Kruja, the national hero held back the Ottoman armies for a quarter of a century.'],
      ['Bunkers', 'the Cold War, underground', 'Albania was one of the most closed countries on earth. In Tirana you can walk through its secret bunkers.']]],
    places: 'Six places, 2,500 years', groups: [['', '', 3, [
      ['berat', 'Centre · UNESCO', 'Berat', 'The city of a thousand windows, with a castle where families still live inside the walls.', 'burimi/img-6517/2019_07_BeratCity-Unesco-Albania.jpg', 'White Ottoman houses with many windows in Berat', D('berat'), 'Feel Berat'],
      ['gjirokastra', 'South · UNESCO', 'Gjirokastra', 'The stone city: tower houses with slate roofs, a great castle and the old bazaar.', DEST + '2019/10/Gjirokaster-City-in-UNESCO.jpg', 'The cobbled streets of the old bazaar in Gjirokastra', D('gjirokastra'), 'Feel Gjirokastra', [], '50% 80%'],
      ['tirana', 'The capital', 'Tirana', 'Bunk’Art, the Blloku, Skanderbeg Square: a city that turned grey into colour.', 'burimi/img-7918/2019_10_Bunk-Art-2.jpg', 'The concrete dome entrance of Bunk’Art 2 in Tirana', D('tirana'), 'Feel Tirana', [], '50% 80%'],
      ['kruja', 'Centre · near Tirana', 'Kruja', 'Skanderbeg’s castle and an old bazaar full of artisans, carpets and copper.', TPL + 'place-kruja.jpg', 'The castle of Kruja above the valley', D('kruja'), 'Feel Kruja'],
      ['butrint', 'South · UNESCO', 'Butrint', 'A Greek theatre, Roman baths and a Byzantine baptistery, hidden by a lagoon near Ksamil.', DEST + '2019/07/Butrinti-Amphitheater-on-Archaeological-Park-of-Butrinti-Saranda-UNESCO-site.jpg', 'The ancient theatre of Butrint', D('butrint'), 'Feel Butrint'],
      ['shkodra', 'North · city of culture', 'Shkodra', 'Rozafa castle and its legend, the Marubi photo archive and a city of bicycles.', DEST + '2019/07/Rozafa-Castle-Shkodra-District.jpg', 'The walls of Rozafa castle above Shkodra', D('shkodra'), 'Feel Shkodra'],
    ]]],
    pins: [['shkodra', 19.494, 42.047, 'Shkodra', 'l'], ['kruja', 19.794, 41.509, 'Kruja', 'r'], ['tirana', 19.819, 41.328, 'Tirana', 'r'], ['berat', 19.943, 40.708, 'Berat', 'r'], ['gjirokastra', 20.139, 40.074, 'Gjirokastra', 'r'], ['butrint', 20.02, 39.746, 'Butrint', 'l']],
    tours: [6517, 9114, 8356, 7918, 7502, 6572, 8806], ask: ['A longer route?', 'Butrint, Berat and Gjirokastra in one trip, or the country from north to south: tell us your days.', 'a longer history route'],
    note: 'Private or small group · Local guides · <a href="/tours/?feel=history">See all history tours</a>',
    when: ['History is open all year', [['Old towns: Berat, Gjirokastra', '111222112211'], ['Ancient sites: Butrint, Apollonia', '112221112211'], ['Tirana museums and bunkers', '222222222222']], ''],
    ways: [['Castles', 'Berat, Gjirokastra, Kruja, Rozafa'], ['Ancient cities', 'Butrint, Apollonia, Durrës'], ['Cold War bunkers', 'Bunk’Art, Tirana'], ['Painted churches', 'Voskopoja, Berat'], ['Old bazaars', 'Kruja, Gjirokastra, Korça'], ['Living legends', 'Rozafa, Skanderbeg']],
    read: ['unesco', 'heritage', 'about', 'trip'],
    fam: [TPL + 'family-families.jpg', 'A woman in an orange dress walking inside the castle of Gjirokastra', 'A family, not an agency', 'In Albania, history is told at the table as much as in museums. Travel with us and you hear it the way we heard it: from family, with coffee, and with all the parts the guidebooks leave out.'],
    good: [['Tickets and hours', 'Castles, museums and archaeological parks have their own tickets and opening hours. We tell you what is included before you book.'], ['What to wear', 'Shoes with grip for old cobblestones, a hat for summer ruins, and covered shoulders for churches and mosques.'], ['Respect living towns', 'People still live in the castle of Berat and the old town of Gjirokastra. Knock, smile, ask before photos, and buy from local workshops.']],
    faq: [['Berat or Gjirokastra, if I only have one day?', 'Berat is closer to Tirana and easier in a day. Gjirokastra rewards a night and pairs well with Butrint and the coast.'], ['Are entrance tickets included?', 'Each tour page says what is included. Where tickets are extra, we tell you the price before you book.'], ['Is it hot in summer?', 'Ancient sites have little shade in July and August. We start early and keep museums for the middle of the day.'], ['Can I mix history with the mountains or the sea?', 'Yes. Berat pairs with the Osumi Canyon, Shkodra with Theth, and Butrint with the Riviera.']],
    plan: ['Which chapter do you want to walk into?', 'Tell us how many days you have. A member of the family answers you personally.', 'I’m curious about', ['Ancient and Roman', 'Castles and Skanderbeg', 'Ottoman towns', 'The Cold War', 'A bit of everything']],
  },
  nature: {
    title: 'Feel the Nature: Vjosa, Osumi, the Blue Eye - Feel Albania', desc: 'Wild rivers, canyons, lagoons and quiet villages in Albania: Vjosa, Osumi Canyon, the Blue Eye, Divjaka and Theth, and the best months for each.',
    hero: [DEST + '2020/11/Vjosa.jpg', 'The wide Vjosa river with poppies on its green bank', '50% 75%'],
    h1: 'Wild rivers. Deep canyons. Quiet villages.', lead: 'Albania still has places where the water runs free and the road ends at a family table. We have walked them for years. Come and feel them with us.',
    why: ['Europe’s wild side is smaller than you think. Albania holds a big piece of it.', [
      ['12', 'national parks', 'From alpine valleys in the north to lagoons and a marine park in the south, all within a day’s drive.'],
      ['2023', 'Vjosa becomes a national park', 'The first Wild River National Park in Europe: a river left to run free from the Greek border to the sea.'],
      ['Pelicans', 'at Divjaka-Karavasta', 'The lagoon is one of the nesting places of the rare Dalmatian pelican, an hour and a half from Tirana.']]],
    places: 'Six places that stay with you', groups: [['', '', 3, [
      ['vjosa', 'South · Përmet to Tepelena', 'Vjosa Wild River', 'Kayak the free river, then soak in the Bënja thermal pools under an old stone bridge.', TPL + 'place-vjosa.jpg', 'The turquoise Vjosa winding through its valley'],
      ['osumi', 'South · Skrapar', 'Osumi Canyon', 'Rafting between high limestone walls in spring, an easy pair with a day in Berat.', OLD + '2019/07/Canyon-OSUM.jpg', 'The high limestone walls of the Osumi Canyon'],
      ['blue-eye', 'South · near Saranda', 'The Blue Eye', 'A spring so clear and deep it looks lit from below. Go early, before the buses.', OLD + '2019/10/Blue-Eye-of-south-Albania.jpg', 'A woman standing above the clear water of the Blue Eye', '', '', [], '50% 60%'],
      ['divjaka', 'Centre · Fier', 'Divjaka-Karavasta', 'Pine forest, a silent lagoon and pelicans, best at sunrise with binoculars.', OLD + '2019/10/Divjaka-Lagon.jpg', 'A fishing hut on the lagoon of Divjaka'],
      ['llogara', 'South · Vlora', 'Llogara Pass', 'Black pines bent by the wind, and the whole Riviera opening below you.', '', 'Black pines, blue sea'],
      ['theth', 'North · Theth', 'Theth’s waters', 'Grunas waterfall and the Blue Eye of Theth, in the valley where our story began.', OLD + '2019/09/waterfall-theth.jpg', 'A waterfall falling into the green pool of the Blue Eye of Theth', D('theth'), 'Feel Theth'],
    ]]],
    pins: [['theth', 19.774, 42.394, 'Theth', 'r'], ['divjaka', 19.47, 40.97, 'Divjaka', 'l'], ['osumi', 20.25, 40.44, 'Osumi', 'r'], ['vjosa', 20.35, 40.236, 'Vjosa', 'r'], ['llogara', 19.585, 40.2, 'Llogara', 'l'], ['blue-eye', 20.193, 39.924, 'Blue Eye', 'l']],
    tours: [6130, 6133, 5565, 6457], ask: null,
    asks: [['Vjosa and Bënja', 'The wild river and the thermal pools near Përmet.', 'the Vjosa river and the Bënja thermal pools'], ['Osumi Canyon', 'Rafting in spring, with a day in Berat.', 'the Osumi Canyon and Berat'], ['Divjaka lagoon', 'Pelicans and pine forest, early in the morning.', 'the lagoon of Divjaka'], ['The Blue Eye', 'On the way to Gjirokastra or the coast.', 'the Blue Eye in the south']],
    note: 'Private or small group · <a href="/tours/?feel=nature">See all nature tours</a>',
    when: ['Every season has its nature', [['Rafting: Osumi, Vjosa', '002221000110'], ['Hiking in the Alps', '000012222100'], ['Birdwatching: Divjaka', '222211001122'], ['Wild swimming', '000012222100']], 'Quiet or closed'],
    ways: [['Rafting', 'Osumi Canyon, Vjosa'], ['Kayaking', 'Vjosa, Komani Lake'], ['Waterfall hikes', 'Grunas in Theth'], ['Birdwatching', 'Divjaka-Karavasta'], ['Farm stays', 'Villages of north and south'], ['Thermal pools', 'Bënja, Përmet']],
    read: ['theth', 'food', 'trip'],
    fam: [DEST + '2019/08/villa-gjecaj-theth.jpg', 'A table with ham, cheese and vegetables facing the mountains of Theth', 'A family, not an agency', 'It started with a guesthouse in Theth. Then came Thethi Guide, and then Feel Albania, because tourism had become our life. When you travel with us, you sleep where we would sleep and eat what our mothers cook.'],
    good: [['Getting there', 'Most wild places are two to five hours from Tirana. Mountain roads are slow: we plan driving time so you are never rushed.'], ['What to pack', 'Walking shoes with grip, a light rain jacket, swimwear, cash for village guesthouses, and a refillable bottle.'], ['Leave it wild', 'Take your rubbish back, stay on the trails, and buy from the families who live there. That is how it stays like this.']],
    faq: [['When is the best time to feel Albania’s nature?', 'Late spring and early autumn are the sweet spot: trails are open and it is not too hot. Summer is best for the mountains and swimming, spring for rafting.'], ['How fit do I need to be?', 'For the rivers, lagoons and springs, short walks are enough. Mountain paths mean four to six hours of walking. Tell us what you are used to.'], ['Are the tours private or in a group?', 'Both. Most tours run private for your family or friends, and the price per person goes down when you are more.'], ['Can I mix nature with history or the sea?', 'Yes. Tell us your days and we will join a canyon with Berat, or the Blue Eye with Gjirokastra and the coast.']],
    plan: ['Not sure where to start?', 'Tell us how many days you have. A member of the family answers you personally.', 'Travelling in', ['Spring', 'Summer', 'Autumn', 'Winter']],
  },
  water: {
    title: 'Feel the Water: Komani, Ohrid, Shala, the Riviera - Feel Albania', desc: 'Thirteen waters of Albania: three border lakes, glacial lakes, Komani, Shala River and two seas. Which are UNESCO, when to come and which tours go.',
    hero: [OLD + '2019/09/Ferry-ride-from-Fierz-to-Koman-lake-Albania.jpg', 'A small boat on Komani Lake between steep green mountains', '62% 60%'],
    h1: 'Lakes older than nations. A river like jade. Two seas.', lead: 'From Ohrid, Europe’s oldest lake, to the glacial tarns under Jezerca and a quiet cove on the Ionian, Albania is best felt from the water. We know which boat, which hour and which shore.',
    why: ['Mountains on one side, water on the other. Most days, both.', [
      ['~450 km', 'of coast on two seas', 'Long sandy Adriatic beaches in the north, clear Ionian coves and citrus groves in the south.'],
      ['3', 'great lakes shared with neighbours', 'Shkodra with Montenegro, Ohrid with North Macedonia, Prespa with Greece and North Macedonia.'],
      ['1.4 million', 'years: the age of Lake Ohrid', 'Drilling into its bed dated Europe’s oldest lake, home to more than 300 species found nowhere else.'],
      ['5', 'waters with UNESCO recognition', 'Ohrid, Prespa, Shkodra, the Gashi River and Butrint. <a href="#protected">What each status means</a>']]],
    places: 'Thirteen waters, four kinds', groups: [
      ['Border lakes', ['Three lakes, three borders', 'The Balkans’ three great lakes all touch Albania. Each is shared with a neighbour, and each carries UNESCO recognition.'], 3, [
        ['shkodra-lake', 'North · with Montenegro', 'Lake Shkodra', 'The largest lake in the Balkans, under Rozafa castle. Fishing villages, the Buna flowing out to the sea, and birds in their thousands.', OLD + '2019/07/Shkodra-Lakes.jpg', 'Water lilies on Lake Shkodra under a wide sky', D('shkodra'), 'Feel Shkodra', ['UNESCO Biosphere 2026', 'Ramsar']],
        ['ohrid', 'East · Pogradec · with North Macedonia', 'Lake Ohrid', 'Europe’s oldest lake, with its own trout, the koran. Slow mornings in Pogradec, the springs of Drilon, and a 6th-century church on the Lin peninsula.', OLD + '2019/07/Ohri-lake.jpg', 'Fishing boats on Lake Ohrid at sunset', '', '', ['UNESCO World Heritage']],
        ['prespa', 'East · Pustec · with Greece and North Macedonia', 'Lake Prespa', 'The highest tectonic lakes in the Balkans, at 853 m. Pelicans feed here, and on the island of Maligrad there is a cave church built in 1369.', OLD + '2019/07/Lake-Prespa.jpg', 'Lake Prespa and its island below snowy mountains', '', '', ['UNESCO Biosphere', 'Ramsar']]]],
      ['Mountain lakes', ['Lakes made by ice, stone and people', 'Glacial tarns high in the mountains, karst lakes in the hills of Dumre, and a dam lake that feels like a fjord.'], 4, [
        ['jezerca', 'Glacial · Albanian Alps', 'Jezerca lakes', 'Six glacial lakes in Buni i Jezercës, under the 2,694 m peak that is named after them. A hard, beautiful hike.', OLD + '2019/08/Jezerca-Valbona-Selimllari.jpg', 'A walker with open arms beside a glacial lake below Jezerca'],
        ['lura', 'Glacial · Lura-Dejë park', 'Lura lakes', 'A dozen glacial lakes at 1,500 to 1,700 m among old pines, from deep blue to green. The Lake of Flowers is covered in water lilies.', OLD + '2019/07/Lura-National-Park-Diber-1.jpg', 'A lake in Lura at sunset, with the forest around it'],
        ['dumre', 'Karst · Belsh', 'Dumre lakes', 'More than 80 small lakes sunk into gypsum hills, some white with lilies in summer. Quiet, flat and little known.', '', 'Lilies and quiet'],
        ['komani', 'Man-made · Shkodra', 'Komani Lake', 'A dam on the Drin filled a deep gorge. The ferry between its cliffs is the classic way into the Alps.', OLD + '2019/07/koman-lake-with-ferry-in-albania.jpg', 'The ferry on the green water of Komani Lake below the cliffs', D('komani-lake-shala-river'), 'Feel Komani', [], '12% 50%']]],
      ['Rivers', ['Rivers', ''], 3, [
        ['shala', 'North · reached by boat', 'Shala River', 'Green, glass-clear water and white stones, reached by boat from Komani Lake. Bring a swimsuit.', OLD + '2019/07/beatiful-shala-river.jpg', 'Shala River curving around a white stone beach', D('komani-lake-shala-river'), 'Feel Shala'],
        ['gashi', 'North · Tropoja', 'Gashi River', 'A beech forest left untouched for centuries, part of a World Heritage site that crosses Europe. The glacial lakes of Dobërdol and Sylbica are nearby.', OLD + '2020/03/Lumi-Gashit.jpg', 'The Gashi River running between grey rocks and beech trees', '', '', ['UNESCO World Heritage']],
        ['+']]],
      ['Sea', ['Two seas', ''], 4, [
        ['riviera', 'South · Dhërmi to Himara', 'The Albanian Riviera', 'Gjipe, Porto Palermo and coves you reach on foot or by boat.', TPL + 'home-water.jpg', 'Cliffs above a white beach and turquoise sea', D('gjipe'), 'Feel Gjipe'],
        ['karaburun', 'South · Vlora', 'Karaburun-Sazan', 'Albania’s marine park: sea caves, Haxhi Ali’s cave and the island of Sazan.', OLD + '2019/07/Orikum-and-Vlore-Albania.jpg', 'The bay of Vlora at sunset'],
        ['butrint', 'South · Saranda', 'Butrint and Ksamil', 'An ancient city on a lagoon, then islands and white sand a few minutes away.', OLD + '2019/10/Ksamil-with-islands-and-sea-taken-in-winter.jpg', 'The small green islands of Ksamil from above', D('butrint'), 'Feel Butrint', ['UNESCO World Heritage', 'Ramsar'], '70% 100%'],
        ['rodon', 'Centre · Durrës', 'Cape of Rodon', 'Skanderbeg’s castle and a church on the waterline, an hour from Tirana.', OLD + '2019/07/beach-of-Cape-of-Rodon-in-Albania.jpg', 'The quiet beach of the Cape of Rodon', '/tour/durres-and-cape-of-rodon-in-a-day-tour-from-tirana/', 'See the day tour']]],
    ],
    pins: [['shkodra-lake', 19.36, 42.16, 'Shkodra', 'l'], ['jezerca', 19.81, 42.46, 'Jezerca', 'l'], ['gashi', 20.08, 42.47, 'Gashi', 'r'], ['komani', 19.83, 42.11, 'Komani, Shala', 'r'], ['lura', 20.19, 41.79, 'Lura', 'r'], ['rodon', 19.447, 41.585, 'Rodon', 'l'], ['dumre', 19.889, 40.98, 'Dumre', 'r'], ['ohrid', 20.66, 40.95, 'Ohrid', 'r'], ['prespa', 20.95, 40.79, 'Prespa', 'b'], ['karaburun', 19.33, 40.38, 'Karaburun', 'l'], ['riviera', 19.74, 40.1, 'Riviera', 'l'], ['butrint', 20.02, 39.746, 'Butrint', 'l']],
    prot: true,
    tours: [6132, 6478, 8208, 6138, 6444, 6457], ask: ['Another water?', 'Ohrid and Prespa, Karaburun by boat, or a slow week on the Riviera: tell us and we plan it with you.', 'a water trip outside your tour list'],
    note: 'Private or small group · Boat times depend on weather · <a href="/tours/?feel=water">See all water tours</a>',
    when: ['The water has its calendar', [['Komani ferry and Shala', '000112222100'], ['Swimming in the sea', '000012222100'], ['Boat trips, Karaburun', '000012221000'], ['Lake Ohrid', '111122222111'], ['Shkodra and Prespa, birds', '111221112211'], ['Glacial lakes: Jezerca, Lura', '000001222100'], ['Dumre lakes, lilies', '000112221000']], 'Quiet, frozen or closed'],
    ways: [['Ferry rides', 'Komani Lake'], ['River swimming', 'Shala River'], ['Sea caves by boat', 'Karaburun, Sazan'], ['Hike to glacial lakes', 'Jezerca, Lura'], ['Birdwatching', 'Prespa, Lake Shkodra'], ['Island church by boat', 'Maligrad, Prespa'], ['Kayak and SUP', 'Riviera coves, Ohrid'], ['Hidden coves', 'Gjipe, Porto Palermo'], ['Lake food', 'Koran trout in Pogradec, carp in Shkodra']],
    read: ['komani', 'gjipe', 'unesco'],
    fam: [DEST + '2020/08/Drini-Fevziu-Feel-Albania.jpg', 'Guests with life jackets on the blue boat to Shala River', 'A family, not an agency', 'Komani is our road home to the Alps. We have taken this boat more times than we can count, and we still go out on deck when the gorge narrows.'],
    good: [['Boats and weather', 'Lake and sea boats run on the weather, not the clock. We confirm times the evening before and change the plan if the wind turns.'], ['What to pack', 'Swimsuit, water shoes for stony beaches, sun hat, a light jacket for the morning ferry, and cash for small boats.'], ['High lakes are cold', 'Glacial lakes hold snow into early summer and freeze in winter. Go with a guide, start early, and expect cold water.'], ['Keep it clear', 'No soap in rivers, no plastic on beaches, distance from nesting birds on Prespa and Shkodra. The water is this colour because people kept it so.']],
    faq: [['Does the Komani ferry run every day?', 'In the main season, yes. Outside it, boats depend on demand and weather. We book and confirm it for you.'], ['Is Shala River reachable by road?', 'Not easily. The usual way is by boat from Komani Lake, which is part of the magic.'], ['Which Albanian waters are protected by UNESCO?', 'Lake Ohrid, the Gashi River and Butrint are World Heritage. Lake Shkodra and the Ohrid-Prespa area are UNESCO Biosphere Reserves. <a href="#protected">See the table</a>.'], ['Can I visit the church on Maligrad island?', 'Yes, by small boat from the Albanian shore of Prespa, in the warm months and calm weather. We arrange the boatman.'], ['Which coast is better, Adriatic or Ionian?', 'The Adriatic has long sandy beaches near Durrës; the Ionian, south of Vlora, has clearer water and smaller coves.'], ['Can I mix the water with history?', 'Yes. Ksamil pairs with Butrint, Shkodra with Rozafa castle, Ohrid with Lin and Pogradec, and the Riviera with Gjirokastra. Tell us your days.']],
    plan: ['Lake, river or sea?', 'Tell us how many days you have. A member of the family answers you personally.', 'I’d rather', ['Lakes', 'Rivers', 'The sea', 'A bit of each']],
  },
};

const PROT = [
  ['Lake Shkodra', 'Montenegro', [['UNESCO Biosphere Reserve (Shkodër Lake)', 2026], ['Ramsar site, with the Buna', 2006]]],
  ['Lake Ohrid', 'North Macedonia', [['UNESCO World Heritage, Albanian shore added', 2019], ['Ohrid-Prespa Biosphere Reserve', 2014]]],
  ['Lake Prespa', 'Greece, North Macedonia', [['Ohrid-Prespa Biosphere Reserve', 2014], ['Ramsar site, Albanian Prespa Lakes', 2013]]],
  ['Gashi River', '', [['UNESCO World Heritage: Ancient and Primeval Beech Forests of Europe', 2017]]],
  ['Butrint', '', [['UNESCO World Heritage', 1992], ['Ramsar site', 2003]]],
];
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

module.exports = async ({ put, CSS, WA }) => {
  const ring = require('../data/albania.json').ring, xy = ([a, b]) => [+(128 + (a - 19.2728) * 115).toFixed(1), +(14 + (42.654 - b) * 152).toFixed(1)];
  const shape = `M${ring.map(p => xy(p).join(' ')).join('L')}Z`, vh = t => `<span class="fa-vh">${t}</span>`;
  const pos = (i, p) => p ? i.replace('<img', `<img style="object-position:${p}"`) : i;

  for (const [k, p] of Object.entries(PAGES)) {
    const [c] = NAMES[k], pic = (src, o) => img('feel', src, o), ico = `<svg viewBox="0 0 24 24" aria-hidden="true">${ICON[k]}</svg>`;
    const sec = (id, kick, h, body, extra = '') => `<section class="tg-feel__sec" id="${id}"><div class="tg-feel__h"><div><p class="tg-feel__k">${kick}</p><h2>${h}</h2></div>${extra}</div>${body}</section>`;
    const place = async (a, n, H) => {
      if (a[0] === '+') return `<a class="tg-feel__more" href="/feel-the-nature/"><span class="tg-feel__k">More rivers</span><strong>Vjosa, Osumi and the wild rivers</strong><span>On our nature page: Europe’s wild river, canyons and rafting.</span></a>`;
      const [id, top, t, txt, src, alt, u, ut, tags = [], ps] = a;
      const ph = src ? pos(await pic(src, { widths: [480, 800], sizes: n === 4 ? S4 : S3, alt }), ps) : `<span class="tg-feel__type" aria-hidden="true">${alt}</span>`;
      const href = u || CONTACT(t);
      return `<article class="tg-feel__place" id="${id}"><div class="tg-feel__ph">${ph}</div><div><p class="tg-feel__top">${top}</p><${H}><a href="${esc(href)}">${t}</a></${H}><p>${txt}</p>${tags.length ? `<p class="tg-feel__tags">${tags.map(x => `<span>${x}</span>`).join('')}</p>` : ''}<span class="tg-feel__go" aria-hidden="true">${u ? ut : 'On request: ask us'}</span></div></article>`;
    };
    let places = '';
    const many = p.groups.length > 1;
    for (const [g, hd, n, list] of p.groups) {
      const cs = []; for (const a of list) cs.push(await place(a, n, many ? 'h4' : 'h3'));
      places += `<div class="tg-feel__grp"${g ? ` data-g="${g}"` : ''}>${hd ? `<h3>${hd[0]}</h3>${hd[1] ? `<p class="tg-feel__p">${hd[1]}</p>` : ''}` : ''}<div class="tg-feel__places is-${n}">${cs.join('\n')}</div></div>\n`;
    }
    const chips = (lab, l, data) => `<div class="tg-feel__chips" data-for="${data}" role="group" aria-label="${lab}" hidden>${l.map(([v, t], i) => `<button type="button" value="${v}" aria-pressed="${!i}">${t}</button>`).join('')}</div>`;
    const map = `<div class="tg-feel__map" id="map"><div><h3>On the map</h3><p>Choose a point to jump to the place.</p><ul>${p.pins.map(([id, , , t]) => `<li><a href="#${id}">${t}</a></li>`).join('')}</ul></div><svg viewBox="0 0 440 486" aria-hidden="true"><path d="${shape}"/>${p.pins.map(([id, a, b, t, d]) => { const [x, y] = xy([a, b]); return `<a href="#${id}" tabindex="-1"><circle cx="${x}" cy="${y}" r="8"/><text x="${d === 'r' ? x + 14 : d === 'l' ? x - 14 : x}" y="${d === 'b' ? y + 25 : y + 5}" text-anchor="${d === 'r' ? 'start' : d === 'l' ? 'end' : 'middle'}">${t}</text></a>`; }).join('')}</svg></div>`;
    const tc = []; for (const id of p.tours) tc.push(await card(id, { sizes: S4 }));
    const ask = ([h, t, w]) => `<a class="tg-feel__ask" href="${esc(CONTACT(w))}"><strong>${h}</strong><span>${t}</span><b>Ask us</b></a>`;
    const asks = [...(p.ask ? [p.ask] : []), ...(p.asks || [])].map(ask).join('');
    const [wh, rows, off] = p.when, L = { 0: off || 'Quiet', 1: 'Good', 2: 'Best' };
    const cal = `<div class="tg-feel__cal"><table><caption class="fa-vh">Best months</caption><thead><tr><td></td>${MON.map(m => `<th scope="col"><abbr title="${m}">${m}</abbr></th>`).join('')}</tr></thead><tbody>${rows.map(([t, s]) => { if (s.length !== 12) throw new Error('kalendari: ' + t); return `<tr><th scope="row">${t}</th>${[...s].map(v => `<td class="is-${v}">${vh(L[v])}</td>`).join('')}</tr>`; }).join('')}</tbody></table><p class="tg-feel__leg" aria-hidden="true"><span><i class="is-2"></i>Best</span><span><i class="is-1"></i>Good</span>${off ? `<span><i class="is-0"></i>${off}</span>` : ''}</p></div>`;
    const read = []; for (const g of p.read) { const [u, t, h, src, alt] = GUIDE[g]; read.push(`<article class="tg-feel__story"><div class="tg-feel__ph">${await pic(src, { widths: [480, 800], sizes: p.read.length === 4 ? S4 : S3, alt })}</div><p class="tg-feel__top">${t}</p><h3><a href="${u}">${h}</a></h3></article>`); }
    const sel = (n, lab, o) => `<label>${lab}<select name="${n}">${o.map(x => `<option>${x}</option>`).join('')}</select></label>`;
    const wa = `${WA}?text=${encodeURIComponent(`Hi Feel Albania, I would like to feel the ${k}.`)}`;
    const prot = p.prot ? `<section class="tg-feel__prot" id="protected"><div class="fa-wrap"><p class="tg-feel__k">Protected waters</p><h2>Not every UNESCO label is the same</h2><p class="tg-feel__p">World Heritage protects a place of outstanding value to all humanity. A Biosphere Reserve is a living landscape where people and nature are managed together. Ramsar marks wetlands of international importance, mostly for birds. Here is what each of our waters holds.</p><table><thead><tr><th scope="col">Water</th><th scope="col">Shared with</th><th scope="col">Recognition and year</th></tr></thead><tbody>${PROT.map(([w, s, r]) => `<tr><th scope="row">${w}</th><td>${s || 'Only in Albania'}</td><td>${r.map(([t, y]) => `<span><b>${y}</b> ${t}</span>`).join('')}</td></tr>`).join('')}</tbody></table></div></section>` : '';
    const [fs, fa, fk, ft, fb] = p.fam;

    put('feel-' + k, `/feel-the-${k}/`, `<!-- GJENERUAR nga tools/gen-pages.js (tools/lib/feel.js). Burimi: template "Feel the ${k} — desktop"; ndryshimet ndaj template-it: koka e tools/lib/feel.js -->
${CSS('tg-feel')}
<div class="tg-feel tg-feel--${k}" data-seo-title="${esc(p.title)}" data-seo-desc="${esc(p.desc)}">
  <header class="tg-feel__top-hero">
    ${pos(await pic(p.hero[0], { widths: BIG, sizes: '100vw', alt: p.hero[1], cls: 'tg-feel__hero', high: true }).then(i => i.replace('decoding="async"', 'decoding="sync"')), p.hero[2])}
    <div class="fa-wrap">
      <nav class="tg-feel__crumbs" aria-label="Breadcrumb"><a href="/">Home</a> / <span>Feel the ${k}</span></nav>
      <p class="fa-pill fa-pill--${c}">Feel the ${k}</p>
      <h1>${p.h1}</h1><p class="tg-feel__lead">${p.lead}</p>
      <p class="tg-feel__btns"><a class="fa-btn fa-btn--yellow" href="#tours">See ${k === 'mountains' ? 'mountain' : k} tours</a><a class="fa-btn tg-feel__ghost" href="${wa}" rel="noopener" target="_blank">Ask a local guide</a></p>
    </div>
  </header>
  <div class="fa-wrap">
    ${sec('why', 'Why feel it', p.why[0], `<div class="tg-feel__why is-${p.why[1].length}">${p.why[1].map(([n, h, t]) => `<article><strong>${n}</strong><h3>${h}</h3><p>${t}</p></article>`).join('')}</div>`)}
    ${sec('places', 'Where to feel it', p.places, `${many ? chips('Kind of water', [['', 'All'], ...p.groups.map(g => [g[0], g[0]])], 'places') : ''}\n${places}${map}`, `<a class="tg-feel__link" href="#map">Open the ${k === 'mountains' ? 'mountain' : k} map</a>`)}
  </div>
  ${prot}
  <div class="fa-wrap">
    ${sec('tours', 'Tours', 'Feel it with us', `${chips('Days', [['', 'All tours'], ['1', '1 day'], ['2', '2 to 3 days'], ['4', '4 days or more']], 'tours')}<div class="fa-tcards tg-feel__tours">${tc.join('\n')}${asks}</div><p class="tg-feel__note">${p.note}</p>`)}
    ${sec('when', 'When to come', wh, cal)}
    ${sec('ways', 'Things to do', 'Ways to feel it', `<ul class="tg-feel__ways is-${p.ways.length}">${p.ways.map(([t, s]) => `<li>${ico}<div><strong>${t}</strong><span>${s}</span></div></li>`).join('')}</ul>`)}
    ${sec('read', 'Feel Guide', 'Read before you go', `<div class="tg-feel__stories is-${read.length}">${read.join('\n')}</div>`, '<a class="tg-feel__link" href="/feel-guide/">All guides</a>')}
    <section class="tg-feel__fam">${await pic(fs, { widths: [480, 800, 1200], sizes: '(max-width:800px) 100vw, 550px', alt: fa })}<div><p class="tg-feel__k">${fk}</p><h2>Come as a guest. Feel Albanian.</h2><p>${ft}</p><p class="tg-feel__btns">${fb || '<a class="fa-btn fa-btn--yellow" href="/our-family/">Meet the family</a>'}</p></div></section>
    <section class="tg-feel__sec"><h2>Good to know</h2><div class="tg-feel__good is-${p.good.length}">${p.good.map(([h, t]) => `<article><h3>${h}</h3><p>${t}</p></article>`).join('')}</div></section>
    <section class="tg-feel__sec tg-feel__faq"><h2>Questions</h2>${p.faq.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join('')}</section>
    <section class="tg-feel__plan"><h2>${p.plan[0]}</h2><p>${p.plan[1]}</p><form action="/contact/" method="get"><input type="hidden" name="feel" value="${k}">${sel('days', 'I have', ['1 day', '2 to 3 days', '4 to 6 days', 'A week or more'])}${sel('like', p.plan[2], p.plan[3])}<button class="fa-btn fa-btn--yellow" type="submit">Suggest my trip</button><a class="fa-btn fa-btn--dark" href="${wa}" rel="noopener" target="_blank">Chat on WhatsApp</a></form></section>
    <section class="tg-feel__sec"><h2 class="is-s">Feel Albania another way</h2><div class="tg-feel__others">${Object.entries(NAMES).filter(([x]) => x !== k).map(([x, [cc, t]]) => `<a href="/feel-the-${x}/" style="--c:var(--fa-${cc})"><strong>Feel the ${x}</strong><span>${t}</span></a>`).join('')}</div></section>
  </div>
</div>
<script src="/wp-content/uploads/tg-blocks/tg-feel.js" defer></script>
`);
  }
};
