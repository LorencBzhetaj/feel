// "Draw your Feel Albania": /draw-your-feel-albania/ + shiriti te Home. Template-i ka vetëm shiritin e Home-it; faqja është propozimi ynë (2026-12-11).
// Vendet = 15 destinacionet (cfg/dest). Turet e një vendi = fusha places te card.js (pa turet që vetëm nisen andej).
const { esc, img } = require('./img'), { tours, card, FEEL } = require('./card');
const URL_ = '/draw-your-feel-albania/';
// slug: [gjatësia, gjerësia, emri i shkurtër, ana e emrit]; Theth dhe Valbona janë larguar 2 km nga njëra-tjetra që pikat të mos mbivendosen
const P = { theth: [19.748, 42.39, 'Theth', 'l'], valbona: [19.914, 42.453, 'Valbona', 't'], 'komani-lake-shala-river': [19.83, 42.11, 'Komani', 'r'], shkodra: [19.494, 42.047, 'Shkodra', 'l'], korab: [20.547, 41.79, 'Korab', 'r'], prizren: [20.74, 42.213, 'Prizren', 'r'], gjakova: [20.431, 42.38, 'Gjakova', 'r'], decani: [20.27, 42.547, 'Deçani', 'r'],
  kruja: [19.794, 41.509, 'Kruja', 'r'], tirana: [19.819, 41.328, 'Tirana', 'r'], durres: [19.445, 41.324, 'Durrës', 'l'], apollonia: [19.47, 40.722, 'Apollonia', 'l'], berat: [19.943, 40.708, 'Berat', 'r'], 'korca-voskopoja': [20.78, 40.618, 'Korça', 'r'], gjirokastra: [20.139, 40.074, 'Gjirokastra', 'r'], gjipe: [19.67, 40.128, 'Gjipe', 'l'], butrint: [20.02, 39.746, 'Butrint', 'l'] };
// Ndalesa pa faqe të vetën: turi 8837 ndalet në Deçan, Gjakovë dhe Prizren (programi i turit)
const STOP = { gjakova: { name: 'Gjakova', card: ['history'], tours: [8837], hero: { dir: 'dest/prizren', src: 'burimi/img-8837/2020_03_Gjakovë_Etnografic_Museum.jpg', alt: 'A traditional guest room in the Ethnographic Museum of Gjakova' } }, decani: { name: 'Deçani Monastery', card: ['history'], tours: [8837], hero: { dir: 'tours/8837', src: 'burimi/img-8837/2020_03_Best-Monastery-Decan-KosovA.jpg', alt: 'The church of Visoki Dečani Monastery' } } };
const KS = ['prizren', 'gjakova', 'decani'];
const xy = ([a, b]) => [+(128 + (a - 19.2728) * 115).toFixed(1), +(14 + (42.654 - b) * 152).toFixed(1)];
const land = f => `M${require('../data/' + f + '.json').ring.map(p => xy(p).join(' ')).join('L')}Z`;

async function page({ put, CSS, WA }, dests) {
  const miss = Object.keys(dests).filter(s => !P[s]); if (miss.length) throw new Error('vend pa koordinata: ' + miss);
  const pins = [], chips = [];
  for (const [s, [a, b, n, d]] of Object.entries(P)) {
    const [x, y] = xy([a, b]), D = dests[s] || STOP[s], c = FEEL[D.card[0]][1], w = n.length * 8.6 + 26, r = d === 'r', t = d === 't';   // t = emri sipër, që të mos bjerë mbi Gjakovën
    const pic = (await img(D.hero.dir || 'dest/' + s, D.hero.src, { widths: [480, 800], sizes: '100vw', alt: D.hero.alt })).match(/[^\s",]+\.webp/g).sort((m, n) => n.match(/-(\d+)\.webp/)[1] - m.match(/-(\d+)\.webp/)[1]);
    if (!pic) throw new Error('foto mungon ' + s);
    pins.push(`<g data-p="${s}" style="--c:var(--fa-${c})"><rect x="${(r ? x - 9 : x + (t ? 22 : 9) - w).toFixed(1)}" y="${(t ? y - 34 : y - 14).toFixed(1)}" width="${w.toFixed(1)}" height="28"/><circle cx="${x}" cy="${y}" r="8"/><text class="is-n" x="${x}" y="${y + 4}"></text><text x="${r ? x + 15 : t ? x + 18 : x - 15}" y="${(t ? y - 15 : y + 5).toFixed(1)}" text-anchor="${r ? 'start' : 'end'}">${n}</text></g>`);
    chips.push(`<button type="button" value="${s}" aria-pressed="false" data-n="${n}" data-x="${x}" data-y="${y}" data-img="${pic[0]}"${D.tours_note ? ' data-none' : ''} style="--c:var(--fa-${c})">${esc(D.name)}</button>`);
  }
  const ks = chips.filter(c => KS.some(s => c.includes(`value="${s}"`))), al = chips.filter(c => !ks.includes(c));
  const cards = []; for (const id of Object.keys(tours)) cards.push((await card(id, { find: true })).replace('<article ', '<article hidden ').replace(/data-places="([^"]*)"/, (m, p) => `data-places="${[p, ...Object.keys(STOP).filter(s => STOP[s].tours.includes(+id))].filter(Boolean).join(' ')}"`));
  put('draw', URL_, `<!-- GJENERUAR nga tools/gen-pages.js (tools/lib/draw.js) -->
${CSS('tg-draw')}
<div class="tg-draw" data-wa="${WA}" data-seo-title="Draw Your Feel Albania: a Map of the Places You Dream Of" data-seo-desc="Tap the places you dream of on the map of Albania and Kosovo: Theth, Komani, Berat, Prizren and more. See the tours that go there and share your card.">
  <div class="fa-wrap">
    <div class="tg-draw__top">
      <header><h1>Draw your Feel Albania</h1><p>Tap the places you dream of. See the tours that go there. Share your card.</p></header>
      <div class="tg-draw__map"><svg viewBox="52 -94 380 586" aria-hidden="true"><path class="is-land" d="${land('kosovo')}"/><path class="is-land" d="${land('albania')}"/><text class="is-c" x="322" y="0">KOSOVO</text><text class="is-c" x="236" y="262">ALBANIA</text><polyline points=""/>${pins.join('')}</svg></div>
      <div class="tg-draw__side">
        <p class="tg-draw__route" role="status">Tap your first place.</p>
        <p class="tg-draw__act" hidden><a class="fa-btn fa-btn--dark" href="#tours"></a><button type="button" data-do="undo">Undo</button><button type="button" data-do="clear">Start again</button></p>
        <div class="tg-draw__chips" role="group" aria-labelledby="dr-al"><h2 id="dr-al">Albania</h2>${al.join('')}</div>
        <div class="tg-draw__chips" role="group" aria-labelledby="dr-ks"><h2 id="dr-ks">Kosovo</h2>${ks.join('')}</div>
        <noscript><p>The map needs JavaScript. You can also <a href="/destinations/">see all destinations</a>.</p></noscript>
      </div>
    </div>
    <section class="tg-draw__res" id="tours" aria-labelledby="dr-t" hidden><h2 class="fa-h2" id="dr-t">Tours that go there</h2><p class="tg-draw__note"></p><div class="fa-tcards">${cards.join('\n      ')}</div><p class="tg-draw__all"><button class="fa-btn fa-btn--line" type="button" data-do="more">Show more tours</button></p></section>
    <section class="tg-draw__card" id="card" aria-labelledby="dr-c" hidden><canvas width="1080" height="1350" role="img"></canvas><div><h2 class="fa-h2" id="dr-c">Your card</h2><p>Share it with the people you want to travel with, or send us your route and we will plan it with you.</p>
      <p class="tg-draw__btns"><a class="fa-btn fa-btn--dark" data-wa rel="noopener" target="_blank">Send my route on WhatsApp</a><button class="fa-btn fa-btn--yellow" type="button" data-do="share" hidden>Share my card</button><button class="fa-btn fa-btn--line" type="button" data-do="save">Save my card</button><button class="fa-btn fa-btn--line" type="button" data-do="copy">Copy my link</button></p><p class="tg-draw__mail">No WhatsApp? <a data-mail href="/contact/">Send us your route here</a></p><p class="tg-draw__msg" role="status"></p></div></section>
  </div>
</div>
<script src="/wp-content/uploads/tg-blocks/tg-draw.js" defer></script>
`);
}
const band = `<section class="tg-home__draw" aria-labelledby="h-draw"><div class="fa-wrap"><div><h2 class="fa-h2" id="h-draw">Draw your Feel Albania</h2><p>Tap the places you dream of. See the tours that go there. Share your card.</p><a class="fa-btn" href="${URL_}">Open the map</a></div><div class="tg-home__my" aria-hidden="true"><b>My Feel Albania</b><strong>Theth → Komani → Tirana → Berat</strong><span>#FeelAlbania</span></div></div></section>`;
module.exports = { page, band };
