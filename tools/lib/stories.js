// Feel Stories: /stories/ (60 postet e vjetra si karta) + faqja e një historie (/<kategoria>/<slug>/, URL e vjetër). Template: "Feel Albania – homepage dhe Feel Stories.pdf".
// Teksti i postit kalon fjalë për fjalë nga burimi/posts-all.json (kontrolli i humbjes bëhet këtu, me gabim). Të dhënat: cfg/stories.js, cfg/stories-extra.js.
// Ndryshime nga template-i: "Guest voices" dhe "From the family" si filtra shfaqen vetëm kur të ketë histori nga të ftuarit; kartat e pandërtuara s'kanë lidhje ("Coming soon").
const fs = require('fs'), path = require('path');
const { ROOT, esc, img } = require('./img'), { tours, card, FEEL } = require('./card');
const { GG, L } = require('../../cfg/stories.js'), { ALT, PIC, PICALT, BUILT } = require('../../cfg/stories-extra.js');
const POSTS = JSON.parse(fs.readFileSync(path.join(ROOT, 'burimi/posts-all.json'), 'utf8')).posts.filter(p => p.type === 'post');
const TOPIC = { ...FEEL, taste: ['Taste', 'orange'], practical: ['Practical', 'soft'] };
const YEARS = { 2019: 'The first stories', 2020: 'Legends and UNESCO', 2021: 'Reopening', 2022: 'A paradise to explore', 2023: 'Food of the north', 2024: 'Festivals', 2025: 'Agrotourism' };   // nga template-i
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const day = s => { const [y, m, d] = s.slice(0, 10).split('-').map(Number); return `${d} ${MON[m - 1]} ${y}`; };
const urls = {};
for (const l of fs.readFileSync(path.join(ROOT, 'inventari/urls-sitemap.tsv'), 'utf8').split(/\r?\n/)) { const [g, u] = l.split('\t'); if (g === 'post-sitemap') { const p = new URL(u).pathname; urls[p.split('/').filter(Boolean).pop()] = p; } }
const S = {};
for (const [id, topic, kind, text, title] of L) {
  const p = POSTS.find(x => x.id === id); if (!p || !urls[p.slug]) throw new Error('post pa URL ' + id);
  S[id] = { id, topic, kind, text, title: title || p.title, p, url: urls[p.slug], who: GG.includes(id) ? ['GG', 'Gentiana Gjyshka', 'gentiana'] : ['FA', 'Feel Albania', 'feel-albania'], year: p.date.slice(0, 4), src: PIC[id] || 'burimi/img-stories/' + p.thumb, alt: PICALT[id] || ALT[id], built: !!BUILT[id] };
  if (!S[id].alt) throw new Error('alt mungon ' + id);
}
const by = s => `<p class="fa-by"><i aria-hidden="true">${s.who[0]}</i>${s.who[1]}<span>From the family</span></p>`;
async function scard(id, { h = 'h3', text = true, extra = '', sizes = '(max-width:640px) 120px, (max-width:960px) 46vw, 362px' } = {}) {
  const s = S[id], [tn, tc] = TOPIC[s.topic];
  return `<article class="fa-scard" data-t="${s.topic}" data-k="${s.kind.toLowerCase()}" data-y="${s.year}" data-by="${s.who[2]}" style="--c:var(--st-${tc})"${extra}><div class="fa-scard__ph">${await img('stories', s.src, { widths: [480, 800], sizes, alt: s.alt })}<span>${tn}</span></div><div class="fa-scard__b"><p class="fa-scard__k">${s.kind}${s.built ? '' : ' · Coming soon'}</p><${h}>${s.built ? `<a href="${s.url}">${esc(s.title)}</a>` : esc(s.title)}</${h}>${text ? `<p class="fa-scard__t">${esc(s.text)}</p>` : ''}${by(s)}</div></article>`;
}

/* ---- teksti i vjetër → HTML i pastër, fjalë për fjalë ---- */
const words = h => h.replace(/<!--[\s\S]*?-->|<figcaption[\s\S]*?<\/figcaption>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/&nbsp;| /g, ' ').replace(/&amp;/g, '&').replace(/&#8217;/g, '’').replace(/\s+/g, ' ').trim();
function raw(p) {
  if (p.content && p.content.trim()) return p.content;
  let o = ''; (function w(v) { if (Array.isArray(v)) return v.forEach(w); if (!v || typeof v !== 'object') return; if (v.template === 'element' && v.type === 'text-box') o += v.value.content; else if (v.template === 'element' && !['title'].includes(v.type)) throw new Error('element i pambuluar ' + v.type + ' te ' + p.slug); if (v.items) w(v.items); })(p.pb);
  return o;
}
async function body(p, b) {
  const src = raw(p); let h = src.replace(/<!--[\s\S]*?-->/g, '').replace(/&nbsp;/g, ' ');
  const figs = [];
  for (const m of [...h.matchAll(/<figure[^>]*>[\s\S]*?<\/figure>|<img[^>]*>/g)]) {
    const u = (m[0].match(/src="([^"]+)"/) || [])[1], cap = (m[0].match(/<figcaption[^>]*>([\s\S]*?)<\/figcaption>/) || [])[1];
    const f = u.split('/uploads/')[1], k = Object.keys(b.alts || {}).find(x => f.includes(x)); if (!k) throw new Error('alt mungon: ' + f);
    figs.push(`<figure>${await img('stories', 'burimi/img-stories/' + f, { widths: [480, 800, 1200], sizes: '(max-width:760px) 100vw, 700px', alt: b.alts[k] })}${cap ? `<figcaption>${cap}</figcaption>` : ''}</figure>`);
    h = h.replace(m[0], `\u0001${figs.length - 1}\u0001`);
  }
  h = h.replace(/<\/?(div|span)[^>]*>/g, '').replace(/<(p|h[1-6]|ul|ol|li|blockquote|em|strong|sup)\s[^>]*>/g, '<$1>').replace(/<(\/?)h1>/g, '<$1h2>')
    .replace(/<(h[2-6])>([\s\S]*?)<\/\1>/g, (m, t, x) => `<${t}>${x.replace(/<\/?strong>/g, '').trim()}</${t}>`)
    .replace(/<a\s[^>]*?href="([^"]+)"[^>]*>/g, (m, u) => { u = b.links[u] || u; const i = u.match(/^https?:\/\/(?:www\.)?feel-albania\.com(\/.*)?$/); return i ? `<a href="${i[1] || '/'}">` : `<a href="${u}" rel="noopener" target="_blank">`; })
    .replace(/<p>-{10,}<\/p>/g, '<hr>').replace(/<p>\s*<\/p>/g, '').replace(/\u0001(\d+)\u0001/g, (m, i) => figs[i]);
  if (!/<h2>/.test(h)) h = h.replace(/<(\/?)h3>/g, '<$1h2>');
  const A = words(src).replace(/-{10,}/g, '').replace(/\s+/g, ''), B = words(h).replace(/\s+/g, '');
  if (A !== B) { let i = 0; while (A[i] === B[i]) i++; throw new Error(`HUMBJE TEKSTI te ${p.slug}: …${A.slice(i - 30, i + 60)}… ≠ …${B.slice(i - 30, i + 60)}…`); }
  if (b.figure) { let n = 0; const f = `<figure>${await img('stories', b.figure[0], { widths: [480, 800], sizes: '(max-width:760px) 100vw, 700px', alt: b.figure[1] })}<figcaption>${esc(b.figure[2])}</figcaption></figure>`; h = h.replace(/<h2>/g, m => ++n === 1 ? f + m : m); }
  console.log(`  teksti i plotë: ${p.slug}, ${words(src).split(' ').length} fjalë`);
  return [h, Math.max(1, Math.round(words(src).split(' ').length / 200))];
}

async function story({ put, CSS }, id, dests) {
  const s = S[id], b = BUILT[id], [tn, tc] = TOPIC[s.topic], [html, min] = await body(s.p, b), d = dests[b.dest];
  const upd = new Date(s.p.modified) - new Date(s.p.date) > 2592e6 ? ` · Updated ${day(s.p.modified)}` : '';
  const THIRD = { family: ['Our family of places', 'Stay where this story was cooked', 'GJEÇAJ Guesthouse in Theth, and the full guide to the valley on Thethi Guide.', '<a class="fa-btn fa-btn--dark" href="https://gjecaj.al/" rel="noopener" target="_blank">gjecaj.al</a><a class="fa-btn tg-post__w" href="https://thethi-guide.com/" rel="noopener" target="_blank">thethi-guide.com</a>'],
    history: ['Feel the history', 'Castles and stone cities', 'Berat, Gjirokastra, Kruja and more, with the tours that go there.', '<a class="fa-btn fa-btn--dark" href="/feel-the-history/">Feel the history</a>'] }[b.third];
  const more = []; for (const m of b.more) more.push(await scard(m, { text: false }));
  put('story-' + s.p.slug, s.url, `<!-- GJENERUAR nga tools/gen-pages.js (tools/lib/stories.js). Teksti: posti i vjetër ${id}, fjalë për fjalë -->
${CSS('tg-story')}
<article class="tg-post" style="--c:var(--st-${tc})" data-seo-title="${esc(b.seo[0])}" data-seo-desc="${esc(b.seo[1])}">
  <div class="fa-wrap">
    <nav class="tg-post__crumbs" aria-label="Breadcrumb"><a href="/">Home</a> / <a href="/stories/">Stories</a> / <span>${tn}</span></nav>
    <div class="tg-post__top">${(await img('stories', b.hero[0], { widths: [480, 800, 1200, 1600], sizes: '(max-width:1180px) 100vw, 1132px', alt: b.hero[1], cls: 'tg-post__hero', high: true })).replace('<img', `<img${b.pos ? ` style="object-position:${b.pos}"` : ''}`)}<a href="/stories/?topic=${s.topic}">${tn}</a></div>
    <div class="tg-post__col">
      <p class="tg-post__k">${s.kind} · From the family</p>
      <h1>${esc(s.title)}</h1>
      <div class="tg-post__by"><i aria-hidden="true">${s.who[0]}</i><p><strong>${s.who[1]}</strong><span>Published <time datetime="${s.p.date.slice(0, 10)}">${day(s.p.date)}</time>${upd} · ${min} min read</span></p></div>
      <div class="tg-post__txt">${html}</div>
      <p class="tg-post__hand">${esc(b.hand)}</p>
      <aside class="tg-post__who"><i aria-hidden="true">${s.who[0]}</i><div><p class="tg-post__k">About the author</p><h2>${s.who[1]}</h2><a href="/stories/?by=${s.who[2]}">All stories by ${s.who[1].replace(' Gjyshka', '')}</a></div></aside>
    </div>
    <section class="tg-post__sec" aria-labelledby="s-self"><h2 class="fa-h2" id="s-self">Feel it yourself</h2><p class="tg-post__p">The tour, the place and the people behind this story.</p>
      <div class="fa-tcards">${await card(b.tour)}
      <article class="fa-tcard"><div class="fa-tcard__ph">${await img('dest/' + b.dest, d.hero.src, { widths: [480, 800], sizes: '(max-width:640px) 100vw, (max-width:960px) 50vw, 370px', alt: d.hero.alt })}<span class="fa-pill fa-pill--${FEEL[d.card[0]][1]}">Place to feel</span></div><div class="fa-tcard__b"><h3><a href="/destinations/${b.dest}/">${esc(d.card[1])}</a></h3><p>${esc(d.lead)}</p><div class="fa-tcard__f"><span></span><span class="fa-btn fa-btn--dark" aria-hidden="true">Feel it</span></div></div></article>
      <aside class="tg-post__fam"><p class="tg-post__k">${THIRD[0]}</p><h3>${THIRD[1]}</h3><p>${THIRD[2]}</p><div>${THIRD[3]}</div></aside></div></section>
    <section class="tg-post__sec" aria-labelledby="s-more"><div class="tg-post__h"><h2 class="fa-h2" id="s-more">More stories you can feel</h2><a href="/stories/">All stories</a></div><div class="fa-scards">${more.join('')}</div></section>
  </div>
</article>
`);
}

async function index({ put, CSS }) {
  const top = S[L[0][0]], cards = [], STEP = 12; let n = 0;
  for (const [id] of L) cards.push(await scard(id, { h: 'h2', extra: id === top.id ? ' data-top hidden' : ++n > STEP ? ' hidden' : '' }));
  const b = (k, v, t, c) => `<button type="button" data-k="${k}" value="${v}" aria-pressed="${!v}"${c ? ` style="--c:var(--st-${c})"` : ''}>${t}</button>`;
  const years = Object.entries(YEARS).map(([y, t], i) => `<button type="button" data-k="y" value="${y}" aria-pressed="false" style="--c:var(--fa-${['lime', 'cyan', 'orange', 'yellow'][i % 4]})"><strong>${y}</strong><span>${t}</span><small>${L.filter(x => S[x[0]].year === y).length} ${L.filter(x => S[x[0]].year === y).length === 1 ? 'story' : 'stories'}</small></button>`).join('');
  put('stories', '/stories/', `<!-- GJENERUAR nga tools/gen-pages.js (tools/lib/stories.js). Template: "Feel Stories" -->
${CSS('tg-story')}
<div class="tg-stories" data-step="${STEP}" data-seo-title="Feel Stories: Albania Told by Those Who Live It" data-seo-desc="Stories, legends, guides and places from Albania, written by our family since 2019: Theth, Rozafa, Berat, the Riviera and the food of the Alps.">
  <noscript><style>.fa-scard[hidden]{display:block!important}.tg-stories__more{display:none}</style></noscript>
  <div class="fa-wrap">
    <header class="fa-hero" style="--fa-accent:var(--fa-orange)">
      ${await img('stories', 'burimi/img-stories/2019/09/theth-vilage-view.jpg', { widths: [480, 800, 1200, 1600], sizes: '(max-width:1180px) 100vw, 1132px', alt: 'A circle of stone seats looking at the mountains of Theth', cls: 'tg-stories__hero', high: true })}
      <div class="fa-hero__card"><h1>Feel Stories</h1><p class="tg-stories__lead">Albania told by those who live it, and by those who came to feel it. Since 2019.</p></div>
    </header>
    <div class="tg-stories__f" id="all" hidden>
      <div role="group" aria-label="Topic">${b('t', '', 'All')}${Object.entries(TOPIC).map(([k, v]) => b('t', k, v[0], v[1])).join('')}</div>
      <div role="group" aria-label="Type"><span aria-hidden="true">Type</span>${b('k', '', 'Everything')}${[['legend', 'Legends'], ['place', 'Places'], ['guide', 'Guides'], ['story', 'Stories'], ['news', 'News']].map(x => b('k', x[0], x[1])).join('')}</div>
    </div>
    <article class="tg-stories__top" style="--c:var(--st-${TOPIC[top.topic][1]})">${await img('stories', top.src, { widths: [480, 800], sizes: '(max-width:800px) 100vw, 560px', alt: top.alt })}<div><p class="tg-stories__pl"><span>${TOPIC[top.topic][0]}</span><span>Featured story</span></p><h2><a href="${top.url}">${esc(top.title)}</a></h2><p>${esc(top.text)}</p>${by(top)}</div></article>
    <p class="tg-stories__n" hidden><span role="status"></span><button type="button">Clear filters</button></p>
    <div class="fa-scards">${cards.join('\n    ')}</div>
    <p class="tg-stories__none" hidden>No story matches this yet. Clear the filters to see them all.</p>
    <p class="tg-stories__more"><button class="fa-btn fa-btn--line" type="button">Load more stories</button></p>
  </div>
  <section class="tg-stories__since"><div class="fa-wrap"><h2 class="fa-h2">Since 2019</h2><p>Every year we have written about the Albania we live in. Open a year and read how the country, and our family, changed.</p><div class="tg-stories__y">${years}</div></div></section>
  <div class="fa-wrap"><section class="tg-stories__w" id="write"><div><p class="tg-post__k">Guest voices</p><h2 class="fa-h2">Have you felt Albania? Write for us.</h2><p>Travellers, bloggers and photographers: send us the story of the Albania you felt. We read every one, and we publish the ones that are true to the place.</p><a class="fa-btn fa-btn--dark" href="/contact/?story=1">Send your story</a></div>
    <ol><li><strong>You were there.</strong> Write only about places you have visited yourself.</li><li><strong>Your own photos.</strong> At least three, taken by you, with the right to publish them.</li><li><strong>Your own words.</strong> No bought, copied or machine-written texts.</li><li><strong>We edit, you are named.</strong> Every story carries your name, photo and link.</li><li><strong>The family publishes.</strong> Nothing goes live without our review.</li></ol></section></div>
</div>
<script src="/wp-content/uploads/tg-blocks/tg-stories.js" defer></script>
`);
}

/* Home: "Stories you can feel" */
async function homeStories(CSS) {
  const tg = `<article class="fa-scard" style="--c:var(--st-orange)"><div class="fa-scard__ph">${await img('stories', 'burimi/img-stories/2019/10/Theth-Nationa-Park.jpg', { widths: [480, 800], sizes: '(max-width:640px) 120px, 362px', alt: 'The rocky peaks above the forest of Theth' })}<span>Mountains</span></div><div class="fa-scard__b"><p class="fa-scard__k">From Thethi Guide</p><h3><a href="https://thethi-guide.com/activities/" rel="noopener" target="_blank">Things to do in Theth</a></h3><p class="fa-by"><i aria-hidden="true">TG</i>Thethi Guide<span>Our family of places</span></p></div></article>`;
  return `${CSS('tg-story')}<section class="tg-home__sec" aria-labelledby="h-stories"><div class="tg-home__h"><div><h2 class="fa-h2" id="h-stories">Stories you can feel</h2><p class="tg-home__p">From our family since 2019, and from the travellers who came to feel it.</p></div><a href="/stories/">All stories and news</a></div><div class="fa-scards">${await scard(8327, { text: false })}${await scard(9521, { text: false })}${tg}</div><div class="fa-since"><p><strong>Since 2019</strong> ${L.length} stories, guides, places and legends</p><p class="fa-since__y">${Object.keys(YEARS).map(y => `<a href="/stories/?year=${y}">${y}</a>`).join('')}</p><a href="/stories/#write">Have you felt Albania? Write a story for us</a></div></section>`;
}
module.exports = async (ctx, dests) => { await index(ctx); for (const id of Object.keys(BUILT)) await story(ctx, +id, dests); };
module.exports.homeStories = homeStories; module.exports.S = S;
