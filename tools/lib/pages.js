// Faqet unike: /destinations/ (hub), /contact/, / (home). Tekstet: template-et "Faqja kryesore e re" dhe "Kontakti dhe kërkesa".
// Seksionet e template-it me [REAL GUEST REVIEW], [NEWS TITLE], [TERMS TO CONFIRM] s'shfaqen derisa të vijë teksti.
const fs = require('fs'), path = require('path');
const { ROOT, esc, img } = require('./img'), { tours, card, FEEL } = require('./card');
const TPL = 'burimi/img-tpl/', MAPS = 'https://www.google.com/maps/search/?api=1&amp;query=41.3392337%2C19.7939974';   // Rruga Lord Bajron, pika nga Contact i vjetër. Lidhja e shkurtër goo.gl tani çon te profili në Shkodër
const TRIP = 'https://www.tripadvisor.com/Attraction_Review-g294446-d17431293-Reviews-Feel_Albania-Tirana_Tirana_County.html';
const COL = k => FEEL[k][1];
const FULL = '(max-width:1180px) 100vw, 1132px', BIG = [480, 800, 1200, 1600, 2400];
const dests = {};
for (const f of fs.readdirSync(path.join(ROOT, 'cfg/dest'))) { const d = JSON.parse(fs.readFileSync(path.join(ROOT, 'cfg/dest', f), 'utf8')); dests[d.slug] = d; }

async function hub({ put, CSS }) {
  const order = ['theth', 'komani-lake-shala-river', 'valbona', 'berat', 'gjirokastra', 'tirana', 'kruja', 'shkodra', 'durres', 'korca-voskopoja', 'apollonia', 'korab', 'butrint', 'gjipe', 'prizren'];
  const miss = Object.keys(dests).filter(s => !order.includes(s)); if (miss.length) throw new Error('destinacione pa rend: ' + miss);
  const dc = [];
  for (const s of order) {
    const d = dests[s], n = d.tours_note ? 0 : d.tours.length;
    dc.push(`<article class="fa-tcard"><div class="fa-tcard__ph">${await img('dest/' + s, d.hero.src, { widths: [480, 800], sizes: '(max-width:640px) 100vw, (max-width:960px) 50vw, 370px', alt: d.hero.alt })}<span class="fa-pill fa-pill--${COL(d.card[0])}">${FEEL[d.card[0]][0]}</span></div>
      <div class="fa-tcard__b"><h2><a href="/destinations/${s}/">${esc(d.card[1])}</a></h2><p>${esc(d.lead)}</p><div class="fa-tcard__f"><span class="tg-page__n">${n ? `${n} ${n === 1 ? 'tour' : 'tours'}` : 'On request'}</span><span class="fa-btn fa-btn--dark" aria-hidden="true">Feel it</span></div></div></article>`);
  }
  put('destinations', '/destinations/', `<!-- GJENERUAR nga tools/gen-pages.js (tools/lib/pages.js). S'ka template: stili i "Të gjitha turet" + kartat e përbashkëta -->
${CSS('tg-page')}
<div class="tg-page" data-seo-title="Destinations in Albania - Feel Albania" data-seo-desc="Places to feel in Albania: Theth, Komani Lake, Valbona, Berat, Gjirokastra, Tirana, Kruja and more, with the tours that go to each one.">
  <div class="fa-wrap">
    <header class="fa-hero" style="--fa-accent:var(--fa-lime)">
      ${await img('pages', 'burimi/img-dest/2019/10/Berat-City.jpg', { widths: BIG, sizes: FULL, alt: 'The old houses of Berat between the river and the green hill, from above', cls: 'tg-page__hero', high: true })}
      <div class="fa-hero__card"><h1>Places to feel</h1><p class="tg-page__lead">Mountains, lakes, sea and old stone cities. Choose a place and see the tours that go there.</p></div>
    </header>
    <div class="fa-tcards tg-page__cards">${dc.join('\n    ')}</div>
  </div>
  <section class="tg-page__cta"><div class="fa-wrap"><h2 class="fa-h2">Not sure where to start?</h2><p>Tell us the days you have and what you want to feel.</p><a class="fa-btn fa-btn--dark" href="/contact/">Ask for your tour</a></div></section>
</div>
`);
}

async function contact({ put, CSS, WA }) {
  const opts = Object.values(tours).sort((a, b) => a.days - b.days || a.title.localeCompare(b.title)).map(t => `<option>${esc(t.title)}</option>`).join('');
  put('contact', '/contact/', `<!-- GJENERUAR nga tools/gen-pages.js (tools/lib/pages.js). Burimi: template "Kontakti dhe kërkesa". "Changes and cancellation": nga kushtet te turet e vjetra, pret miratimin -->
${CSS('tg-page')}
<div class="tg-page tg-contact" data-seo-title="Contact Feel Albania: Ask for Your Tour" data-seo-desc="Tell us your dates and what you want to feel. Write to Feel Albania by form, WhatsApp, phone or email. Sending a request is not a payment.">
  <div class="fa-wrap">
    <header class="fa-hero fa-hero--right" style="--fa-accent:var(--fa-yellow)">
      ${await img('pages', TPL + 'contact-hero.jpg', { widths: BIG, sizes: FULL, alt: 'A hand pointing at the sunset over the water', cls: 'tg-page__hero', high: true })}
      <div class="fa-hero__card"><h1>Your first step starts with a message</h1><p class="tg-page__lead">Tell us your dates and what you want to feel. We answer personally.</p></div>
    </header>
    <div class="tg-contact__grid">
      <form class="tg-contact__form" id="tg-contact" novalidate>
        <h2 class="fa-h2">Ask for your tour</h2>
        <div class="tg-contact__fields">
          <label>Your name<input type="text" name="name" autocomplete="name" required maxlength="120"></label>
          <label>Email or WhatsApp<input type="text" name="contact" autocomplete="email" required maxlength="160"></label>
          <label class="is-wide">Tour<select name="tour"><option value="">I am not sure yet</option>${opts}</select></label>
          <label>Dates<input type="text" name="date" maxlength="60" placeholder="12 to 16 June"></label>
          <label>Number of people<input type="number" name="people" min="1" max="30" inputmode="numeric"></label>
          <label class="is-wide">Start from<select name="start"><option value="">Choose</option><option>Tirana</option><option>Shkodra</option></select></label>
          <label class="is-wide">Tell us what you want to feel<textarea name="message" rows="5" maxlength="3000"></textarea></label>
          <label class="fa-vh" aria-hidden="true">Website<input type="text" name="website" tabindex="-1" autocomplete="off"></label>
        </div>
        <div class="tg-contact__send"><button class="fa-btn fa-btn--dark" type="submit">Send my request</button><span>Sending a request is not a payment. <a href="/privacy/">How we use your data</a>.</span></div>
        <p class="tg-contact__msg" role="status" aria-live="polite" tabindex="-1"></p>
      </form>
      <div class="tg-contact__side">
        <a class="tg-contact__wa" href="${WA}" rel="noopener" target="_blank"><span>WhatsApp or Viber</span><strong>+355 68 338 8205</strong></a>
        <dl class="tg-contact__info"><dt>Phone</dt><dd><a href="tel:+355695567089">+355 69 556 7089</a></dd><dt>Email</dt><dd><a href="mailto:info@feel-albania.com">info@feel-albania.com</a></dd><dt>Office</dt><dd>Rruga Lord Bajron, Tirana 1025</dd></dl>
        ${await img('pages', TPL + 'contact-lake.jpg', { widths: [480, 800, 1200], sizes: '(max-width:900px) 100vw, 490px', alt: 'A small boat on Komani Lake between steep mountains' })}
      </div>
    </div>
  </div>
  <section class="tg-contact__how"><div class="fa-wrap">
    <div><h2>How it works</h2><ol><li>You send a request.</li><li>We reply with a plan and price.</li><li>You confirm and we hold your dates.</li></ol></div>
    <div><h2>Weather</h2><p>Mountain tours depend on weather. We tell you early if the plan changes.</p></div>
    <div><h2>Changes and cancellation</h2><p>If bad weather cancels a tour, we offer another date or a full refund. See <a href="/terms/">our terms</a>.</p></div>
  </div></section>
  <div class="fa-wrap"><section class="tg-contact__map">
    <div class="tg-contact__frame"><button class="fa-btn fa-btn--line" type="button" data-map="https://www.google.com/maps?q=41.3392337,19.7939974&amp;z=16&amp;hl=en&amp;output=embed">Show the map</button><small>The map loads from Google.</small></div>
    <div class="tg-contact__find"><h2>Find us on Google Maps</h2><p>Rruga Lord Bajron, Tirana 1025. Open the pin for directions.</p><p class="tg-contact__btns"><a class="fa-btn fa-btn--dark" href="${MAPS}" rel="noopener" target="_blank">Get directions</a><a class="fa-btn tg-contact__trip" href="${TRIP}" rel="noopener" target="_blank">Review us on TripAdvisor</a></p></div>
  </section></div>
</div>
<script src="/wp-content/uploads/tg-blocks/tg-contact.js" defer></script>
`);
}

const GLASS = true;   // prova glass e kërkimit (2026-12-10): false = versioni i mëparshëm
async function home({ put, CSS, WA }) {
  const tile = async (cls, o) => `<${o.href ? `a href="${o.href}"` : 'div'} class="${cls}">${await img('home', o.src, { widths: [480, 800], sizes: o.sizes, alt: o.alt })}<span class="fa-pill fa-pill--${o.c}">${esc(o.t)}</span></${o.href ? 'a' : 'div'}>`;
  const S6 = '(max-width:640px) 46vw, (max-width:960px) 31vw, 180px', S4 = '(max-width:960px) 46vw, 270px';
  const feels = [];
  for (const [k, sub, src, alt] of [
    ['nature', 'Valleys, villages, rivers', TPL + 'home-nature.jpg', 'Turquoise water between green trees, from above'],
    ['water', 'Komani, Shala, the coast', TPL + 'home-water.jpg', 'Cliffs above a white beach and turquoise sea'],
    ['mountains', 'Theth, Valbona, Korab', 'burimi/img-8580/2016_06_Lock-In-Tower-theth.jpg', 'The stone Lock-in Tower of Theth'],
    ['history', 'Berat, Gjirokastra, Tirana', 'burimi/img-6517/2019_07_BeratCity-Unesco-Albania.jpg', 'White Ottoman houses with many windows in Berat'],
  ]) feels.push(`<a class="tg-home__feel" style="--c:var(--fa-${COL(k)})" href="/feel-the-${k}/">${await img('home', src, { widths: [480, 800], sizes: S4, alt })}<strong>Feel the ${k}</strong><span>${sub}</span></a>`);
  const places = [];
  for (const [s, t, c, src, alt] of [
    ['theth', 'Theth · mountains', 'orange', TPL + 'place-theth.jpg', 'The river of Theth below rocky peaks'],
    ['gjipe', 'Gjipe · coast', 'cyan', TPL + 'place-gjipe.jpg', 'The cliffs of the Gjipe canyon'],
    ['komani-lake-shala-river', 'Komani · water', 'cyan'],
    ['apollonia', 'Apollonia · history', 'yellow', TPL + 'place-apollonia.jpg', 'Columns of an ancient monument in Apollonia'],
    ['berat', 'Berat · history', 'yellow'],
    ['tirana', 'Tirana · city', 'orange', TPL + 'place-tirana.jpg', 'A lit building in Tirana at night'],
    ['butrint', 'Butrint · history', 'yellow', TPL + 'place-butrint.jpg', 'The stone seats of the ancient theatre of Butrint'],
    ['kruja', 'Kruja · history', 'yellow', TPL + 'place-kruja.jpg', 'The museum and the walls of Kruja Castle'],
    ['valbona', 'Valbona · mountains', 'orange'],
    ['gjirokastra', 'Gjirokastra · history', 'yellow'],
    ['durres', 'Durrës · coast', 'cyan'],
    ['korab', 'Korab · mountains', 'orange'],
  ]) places.push(await tile('tg-home__place', { href: `/destinations/${s}/`, src: src || dests[s].hero.src, alt: alt || dests[s].hero.alt, t, c, sizes: S6 }));
  const tcards = []; for (const id of [6457, 6478, 6517]) tcards.push(await card(id));
  const fcards = []; for (const id of Object.keys(tours)) fcards.push(await card(id, { find: true }));
  const byPlace = Object.values(dests).filter(d => !d.tours_note).map(d => [d.slug, d.card[1]]).sort((a, b) => a[1].localeCompare(b[1]));
  const taste = [];
  for (const [t, c, n, alt] of [
    ['Lamb on the spit', 'orange', 'lamb', 'A woman and a man turning a lamb on the spit on the grass'], ['Fresh cheese and cream', 'yellow', 'cheese', 'Fresh cream in a bowl on a red checked cloth'],
    ['Something sweet', 'lime', 'sweet', 'Squares of a sweet dessert with cinnamon'], ['Fresh burek', 'yellow', 'burek', 'Golden slices of burek'],
    ['Raki and meze', 'orange', 'raki', 'A bottle of raki and two glasses beside small plates'], ['Olive oil', 'lime', 'oil', 'A glass jug of olive oil on a wooden table'],
  ]) taste.push(await tile('tg-home__place', { src: `${TPL}taste-${n}.jpg`, alt, t, c, sizes: S6 }));
  const seasons = [];
  for (const [n, t, c, alt] of [['spring', 'flowers and rivers', 'lime', 'Pink flowers in front of the mountains'], ['summer', 'sea and Alps', 'cyan', 'A sandy beach and blue sea below a green hill'], ['autumn', 'yellow valleys', 'orange', 'The stone church of Theth beside yellow trees'], ['winter', 'snow and silence', 'yellow', 'Deep snow below a mountain wall']])
    seasons.push(await tile('tg-home__season', { href: `/feel-guide/#${n}`, src: `${TPL}season-${n}.jpg`, alt, t: `Feel it in ${n} · ${t}`, c, sizes: S4 }));
  const soc = [['Instagram', 'https://www.instagram.com/feelalbania/', 'lime'], ['YouTube', 'https://www.youtube.com/user/iFeelAlbania', 'yellow'], ['Facebook', 'https://www.facebook.com/FeelAlbania', 'cyan'], ['X', 'https://twitter.com/feelalbania', 'orange'], ['TripAdvisor', TRIP, 'lime'], ['Google Maps', MAPS, 'cyan']];
  put('home', '/', `<!-- GJENERUAR nga tools/gen-pages.js (tools/lib/pages.js). Burimi: template "Faqja kryesore e re".
     Mungojnë me qëllim: Vjosa/Narta/Bunker beach (s'ka faqe) -->
${CSS('tg-home')}
<div class="tg-home" data-seo-title="Feel Albania: Family-Run Tours in Albania" data-seo-desc="Feel Albania with every step. Family-run tours across Albania: mountains, lakes, sea and old stone cities, from one day to eight.">
  <div class="fa-wrap">
    <header class="tg-home__top${GLASS ? ' is-glass' : ''}">
      ${await img('home', 'burimi/img-dest/2019/07/Valbone-Alps.jpg', { widths: BIG, sizes: FULL, alt: 'Autumn trees below the rocky peaks of Valbona', cls: 'tg-home__hero', high: true })}
      <div class="tg-home__card"><h1>Feel Albania <br>with every step.</h1><p class="tg-home__lead">Family-run tours across Albania: mountains, lakes, sea and old stone cities.</p>
        <form class="tg-home__find" action="/tours/" method="get"><label>I want to feel<select name="feel"><option value="">Everything</option>${Object.keys(FEEL).map(k => `<option value="${k}">${k[0].toUpperCase() + k.slice(1)}</option>`).join('')}<optgroup label="A place">${byPlace.map(([v, t]) => `<option value="${v}">${esc(t)}</option>`).join('')}</optgroup></select></label><label>I have<select name="days"><option value="">Any days</option><option value="1">1 day</option><option value="2">2 days</option><option value="3">3 days</option><option value="4-7">4-7 days</option><option value="8-30">8+ days</option></select></label><label>People<input type="number" name="people" min="1" max="30" value="2" inputmode="numeric"></label><label>Starting from<select name="start"><option value="">Anywhere</option><option value="tirana">Tirana</option><option value="shkodra">Shkodra</option></select></label><button class="fa-btn fa-btn--yellow" type="submit">Find my tour</button></form></div>
    </header>
    <section class="tg-home__res" aria-labelledby="h-res" hidden>
      <div class="tg-home__h"><div><h2 class="fa-h2" id="h-res" tabindex="-1">Tours for you</h2><p class="tg-home__res-s" role="status"></p></div><button class="tg-home__res-x" type="button">Clear search</button></div>
      <div class="fa-tcards tg-home__res-a"></div>
      <p class="tg-home__res-m"><button class="fa-btn fa-btn--line tg-home__res-more" type="button" hidden>Show all</button></p>
      <div class="tg-home__res-near" hidden><h3>Close to what you want</h3><div class="fa-tcards"></div></div>
      <p class="tg-home__res-ask">Not what you imagine? <a href="/contact/">Ask for your own tour</a> or <a data-wa href="${WA}" rel="noopener" target="_blank">write on WhatsApp</a>.</p>
    </section>
    <template id="tg-find-cards">${fcards.join('')}</template>
    <section class="tg-home__sec" aria-labelledby="h-feel"><h2 class="fa-h2 is-mid" id="h-feel">How do you want to feel Albania?</h2><div class="tg-home__feels">${feels.join('')}</div></section>
    <section class="tg-home__sec" aria-labelledby="h-places"><div class="tg-home__h"><h2 class="fa-h2" id="h-places">Places to feel</h2><a href="/destinations/">All destinations</a></div><div class="tg-home__six">${places.join('')}</div></section>
  </div>
  <section class="tg-home__soft" aria-labelledby="h-tours"><div class="fa-wrap"><div class="tg-home__h"><h2 class="fa-h2" id="h-tours">Tours to feel Albania</h2><a href="/tours/">See all ${Object.keys(tours).length} tours</a></div><div class="fa-tcards">${tcards.join('\n    ')}</div></div></section>
  <div class="fa-wrap">
    <section class="tg-home__sec" aria-labelledby="h-steps"><h2 class="fa-h2 is-mid" id="h-steps">Three steps to Albania</h2><ol class="tg-home__steps"><li><strong>1. Choose your tour</strong>Every tour shows days, start and price.</li><li><strong>2. Send us your date</strong>By WhatsApp or email. Sending a request is not a payment.</li><li><strong>3. Come and feel it</strong>We reply with availability and your plan.</li></ol></section>
    <section class="tg-home__sec" aria-labelledby="h-taste"><h2 class="fa-h2" id="h-taste">Feel the taste</h2><p class="tg-home__p">Lamb on the spit, fresh cheese, something sweet with cream. On our tours there is always a table, and someone who cooked for you.</p><div class="tg-home__six">${taste.join('')}</div></section>
    <section class="tg-home__sec tg-home__coast fa-hero" style="--fa-accent:var(--fa-cyan)">${await img('home', TPL + 'home-coast.jpg', { widths: BIG, sizes: FULL, alt: 'A beach with sunshades and a boat on green water, from above' })}<div class="fa-hero__card"><h2 class="fa-h2">Feel the coast</h2><p>Hidden coves, white pebble beaches and clear water, from Vlora to Saranda.</p><a href="/contact/">Ask for a coast tour</a></div></section>
  </div>
  <section class="tg-home__fam">${await img('home', 'burimi/img-dest/2019/08/villa-gjecaj-theth.jpg', { widths: [480, 800, 1200, 1600], sizes: '(max-width:800px) 100vw, 50vw', alt: 'A table with ham, cheese and vegetables facing the mountains of Theth' })}<div><h2>Come as a guest. <br>Feel Albanian.</h2><p>In the mountains a given word is binding, and the house belongs to God and the guest.</p><p>It all began with Villa GJEÇAJ in Theth, today GJEÇAJ Guesthouse. Guests asked us to show them the village, and that became Thethi Guide. Tourism became our life, and the wish to show the whole country became Feel Albania, online since 2019.</p><a href="/our-family/">Read our family story</a></div></section>
  ${require('./draw').band}
  <div class="fa-wrap">
    <section class="tg-home__sec" aria-labelledby="h-guide"><div class="tg-home__h"><div><h2 class="fa-h2" id="h-guide">Feel Albania Guide</h2><p class="tg-home__p">Know before you feel. When to come, what to eat, how to get there, in short guides you can read in five minutes.</p></div><a href="/feel-guide/">Open the Feel Guide</a></div><div class="tg-home__four">${seasons.join('')}</div></section>
    <section class="tg-home__her">${await img('home', 'burimi/img-6572/2019_07_Berat-City-by-night.jpg', { widths: BIG, sizes: FULL, alt: 'The lit houses of Berat on the hillside at night' })}<div><span class="fa-pill fa-pill--yellow">FEEL HERITAGE</span><h2>Four UNESCO sites. Songs older than borders.</h2><p>Berat, Gjirokastra, Butrint, Ohrid, iso-polyphony and the xhubleta.</p><a class="fa-btn tg-home__lime" href="/feel-guide/heritage/">Feel the heritage</a></div></section>
    ${await require('./stories').homeStories(CSS)}
    ${require('./reviews')}
    <section class="tg-home__cre"><div><p class="tg-home__k">For creators</p><h2 class="fa-h2">Writing or filming about Albania?</h2><p>We share real places and real people. Tell us your story and we will help you feel it.</p><p class="tg-home__btns"><a class="fa-btn fa-btn--dark" href="/for-creators/">Work with us</a><a class="fa-btn tg-home__white" href="/for-creators/#media-bank">Media bank</a><a class="fa-btn fa-btn--yellow" href="/stories/#write">Write a story</a></p></div>${await img('home', TPL + 'home-creators.jpg', { widths: [480, 800, 1200], sizes: '(max-width:800px) 100vw, 530px', alt: 'A hiker with a red backpack looking at blue mountains' })}</section>
  </div>
  <section class="tg-home__soft tg-home__follow"><div class="fa-wrap"><div><p class="tg-home__k">#FeelAlbania</p><h2 class="fa-h2">Follow the feeling</h2><p class="tg-home__p">Photos, videos and real moments from our guests. Tag your trip with #FeelAlbania.</p></div><p class="tg-home__soc">${soc.map(([t, u, c]) => `<a class="fa-pill fa-pill--${c}" href="${u}" rel="noopener" target="_blank">${t}</a>`).join('')}</p></div></section>
  <section class="tg-home__cta"><div class="fa-wrap"><h2 class="fa-h2">Your first step starts with a message</h2><a class="fa-btn fa-btn--dark" href="${WA}" rel="noopener" target="_blank">WhatsApp +355 68 338 8205</a><p><a href="mailto:info@feel-albania.com">info@feel-albania.com</a></p></div></section>
</div>
<script src="/wp-content/uploads/tg-blocks/tg-home.js" defer></script>
`);
}

module.exports = async ctx => { await hub(ctx); await contact(ctx); await home(ctx); await require('./stories')(ctx, dests); await require('./draw').page(ctx, dests); };
