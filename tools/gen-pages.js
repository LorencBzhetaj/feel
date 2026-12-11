// Faqet: destinacionet (cfg/dest/*.json → blocks/dest-<slug>.html) dhe lista e tureve (blocks/tours.html). node tools/gen-pages.js
const fs = require('fs'), path = require('path');
const { ROOT, esc, img } = require('./lib/img'), { tours, card, FEEL } = require('./lib/card');
const WA = 'https://wa.me/355683388205', CSS = n => `<link rel="stylesheet" href="/wp-content/uploads/tg-blocks/${n}.css">`;
const man = JSON.parse(fs.readFileSync(path.join(ROOT, 'manifest.json'), 'utf8'));
const put = (name, url, html) => { fs.writeFileSync(path.join(ROOT, 'blocks', name + '.html'), html); man[name] = url; console.log('OK', name, '→', url); };

async function dest(file) {
  const d = JSON.parse(fs.readFileSync(path.join(ROOT, 'cfg/dest', file), 'utf8')), dir = 'dest/' + d.slug;
  const tiles = [];
  for (const t of d.feel || []) {
    let i = await img(dir, t.src, { widths: [480, 800], sizes: '(max-width:640px) 62vw, (max-width:960px) 33vw, 190px', alt: t.alt });
    if (t.pos) i = i.replace('<img', `<img style="object-position:${t.pos}"`);
    tiles.push(`<figure class="tg-dest__tile">${i}<figcaption><span class="fa-pill fa-pill--${t.c}">${esc(t.t)}</span></figcaption></figure>`);
  }
  const cards = []; for (const id of d.tours) cards.push(await card(id));
  put('dest-' + d.slug, `/destinations/${d.slug}/`, `<!-- GJENERUAR nga tools/gen-pages.js — ndrysho cfg/dest/${file}. Burimi: ${d._burimi} -->
${CSS('tg-dest')}
<div class="tg-dest" data-seo-title="${esc(d.seo.title)}" data-seo-desc="${esc(d.seo.desc)}">
  <div class="fa-wrap">
    <header class="fa-hero"${d.accent ? ` style="--fa-accent:var(--fa-${d.accent})"` : ''}>
      ${await img(dir, d.hero.src, { widths: [480, 800, 1200, 1600, 2400], sizes: '(max-width:1180px) 100vw, 1132px', alt: d.hero.alt, cls: 'tg-dest__hero', high: true })}
      <div class="fa-hero__card"><p class="fa-hero__k">${esc(d.kicker)}</p><h1>${esc(d.title)}</h1><p class="tg-dest__lead">${esc(d.lead)}</p></div>
    </header>
    <nav class="tg-dest__crumbs" aria-label="Breadcrumb"><a href="/destinations/">Destinations</a> / <span>${esc(d.name)}</span></nav>
    <section class="tg-dest__why" aria-labelledby="d-why">
      <div><h2 class="fa-h2" id="d-why">${esc(d.why_title)}</h2>${d.why.map(p => `<p>${esc(p)}</p>`).join('')}${d.why_link ? `<a class="tg-dest__more" href="${esc(d.why_link.href)}" rel="noopener" target="_blank">${esc(d.why_link.text)}</a>` : ''}</div>
      <div class="tg-dest__facts">${d.facts.map(f => `<div class="tg-dest__fact"><span>${esc(f.k)}</span><strong>${esc(f.v)}</strong></div>`).join('')}${d.facts_note ? `<p class="tg-dest__note">${esc(d.facts_note)}</p>` : ''}</div>
    </section>
    ${tiles.length ? `<section class="tg-dest__sec" aria-labelledby="d-feel"><h2 class="fa-h2" id="d-feel">${esc(d.feel_title)}</h2><div class="tg-dest__feel" tabindex="0" role="group" aria-labelledby="d-feel">${tiles.join('')}</div></section>` : ''}
    ${d.banner ? `<section class="tg-dest__sec tg-dest__banner">${await img(dir, d.banner.src, { widths: [480, 800, 1200, 1600, 2400], sizes: '(max-width:1180px) 100vw, 1132px', alt: d.banner.alt })}<div><h2>${esc(d.banner.hand)}</h2><p>${esc(d.banner.text)}</p></div></section>` : ''}
    ${d.tours_note ? `<p class="tg-dest__ask">${esc(d.tours_note)} <a href="/contact/">Ask for your tour</a></p>` : ''}
    <section class="tg-dest__sec" aria-labelledby="d-tours"><h2 class="fa-h2" id="d-tours">${esc(d.tours_title)}</h2><div class="fa-tcards">${cards.join('\n    ')}</div></section>
  </div>
  <section class="tg-dest__cta"><div class="fa-wrap"><h2 class="fa-h2">${esc(d.cta)}</h2><a class="fa-btn fa-btn--dark" href="${WA}?text=${encodeURIComponent(`Hi Feel Albania, I would like to visit ${d.name}.`)}" rel="noopener" target="_blank">WhatsApp +355 68 338 8205</a></div></section>
</div>
`);
}

async function list() {
  const first = [6457, 6478, 6517, 6133, 6444, 6130];   // rendi i template-it, pastaj të tjerat
  const rest = Object.keys(tours).map(Number).filter(i => !first.includes(i)).sort((a, b) => tours[a].days - tours[b].days || tours[a].price - tours[b].price);
  const cards = []; for (const id of [...first, ...rest]) cards.push(await card(id, { h: 'h2' }));
  const b = (k, v, t, c) => `<button class="tg-tours__b" type="button" data-k="${k}" value="${v}" aria-pressed="${v ? 'false' : 'true'}"${c ? ` data-c style="--c:var(--fa-${c})"` : ''}>${t}</button>`;
  put('tours', '/tours/', `<!-- GJENERUAR nga tools/gen-pages.js (kartat nga cfg/tours). Burimi: template "Të gjitha turet" -->
${CSS('tg-tours')}
<div class="tg-tours" data-seo-title="Tours in Albania - Feel Albania" data-seo-desc="${esc(`${cards.length} tours in Albania, from one day to eight: the Alps, Komani Lake, Shala River, Berat, Tirana and more. Every tour shows days, start point and price.`)}">
  <div class="fa-wrap">
    <header class="fa-hero" style="--fa-accent:var(--fa-lime)">
      ${await img('pages', 'burimi/img-tpl/tours-hero.jpg', { widths: [480, 800, 1200, 1600, 2400], sizes: '(max-width:1180px) 100vw, 1132px', alt: 'A woman with a straw hat looking at a pine forest', cls: 'tg-tours__hero', high: true })}
      <div class="fa-hero__card"><h1>Tours in Albania</h1><p class="tg-tours__lead">Choose how you want to feel Albania. Every tour shows days, start point and price before you ask.</p></div>
    </header>
    <div class="tg-tours__filter" hidden>
      <fieldset class="tg-tours__grp"><legend>I want to feel</legend>${b('feel', '', 'All')}${Object.entries(FEEL).map(([k, v]) => b('feel', k, v[0], v[1])).join('')}</fieldset>
      <div class="tg-tours__row">
        <fieldset class="tg-tours__grp"><legend>I have</legend>${b('days', '1', '1 day')}${b('days', '2-3', '2 to 3 days')}${b('days', '4', '4 days or more')}</fieldset>
        <fieldset class="tg-tours__grp"><legend>Starting from</legend>${b('start', 'tirana', 'Tirana')}${b('start', 'shkodra', 'Shkodra')}</fieldset>
      </div>
    </div>
    <p class="tg-tours__n"><span role="status">${cards.length} tours shown</span><button class="tg-tours__clear" type="button" hidden>Clear filters</button></p>
    <div class="fa-tcards">${cards.join('\n    ')}</div>
    <p class="tg-tours__none" hidden>No tour matches all of this. Clear a filter, or <a href="/contact/">ask us to build one for you</a>.</p>
  </div>
  <section class="tg-tours__own"><div class="fa-wrap">
    ${await img('pages', 'burimi/img-tpl/tours-beach.jpg', { widths: [480, 800, 1200], sizes: '(max-width:760px) 100vw, 542px', alt: 'A sandy beach and blue sea on the Albanian coast' })}
    <div><h2 class="fa-h2">Do not see the tour you imagine?</h2><p>Tell us the days you have and what you want to feel. We will build it around you, from the Alps to the coast.</p><a class="fa-btn fa-btn--dark" href="/contact/">Build my tour</a></div>
  </div></section>
</div>
<script src="/wp-content/uploads/tg-blocks/tg-tours.js" defer></script>
`);
}

(async () => {
  for (const f of fs.readdirSync(path.join(ROOT, 'cfg/dest'))) await dest(f);
  await list();
  await require('./lib/pages')({ put, CSS, WA });
  await require('./lib/more')({ put, CSS, WA });
  await require('./lib/feel')({ put, CSS, WA });
  fs.writeFileSync(path.join(ROOT, 'manifest.json'), JSON.stringify(man, null, 2) + '\n');
})().catch(e => { console.error(e); process.exit(1); });
