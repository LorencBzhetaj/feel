// Gjeneratori i faqeve të tureve: cfg/tours/<slug>.json + burimi/tour-<old_id>-raw.json → blocks/tour-<old_id>.html
// + fotot WebP te assets/tg-img/tours/<old_id>/ (480/800/1200/1600, jo më të mëdha se origjinali).
// node tools/gen-tours.js [slug]
const fs = require('fs'), path = require('path'), sharp = require('sharp');
const ROOT = path.resolve(__dirname, '..');
const IMG_URL = '/wp-content/uploads/tg-img/tours/';
const WA = '355683388205';
const PRICES = JSON.parse(fs.readFileSync(path.join(ROOT, 'cfg/cmimet.json'), 'utf8'));   // totali i grupit sipas personave
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/* HTML i vjetër → HTML i pastër: vetëm p, br, ul, li, strong, em, a. Lidhjet e domenit të vjetër → shtigje relative nga rrënja. */
function cleanOld(h) {
  let s = String(h || '');
  s = s.replace(/<(script|style)[\s\S]*?<\/\1>/gi, '');
  s = s.replace(/<h[1-6][^>]*>([\s\S]*?)<\/h[1-6]>/gi, '<p><strong>$1</strong></p>');
  s = s.replace(/<\/div>\s*/gi, '<br>').replace(/<div[^>]*>/gi, '');
  s = s.replace(/<a\s[^>]*href="([^"]+)"[^>]*>/gi, (m, href) => {
    let u = href.trim();
    u = u.replace(/^https?:\/\/(www\.)?feel-albania\.com/i, '');
    if (/^http:\/\/thethi-guide\.com\/?$/i.test(u)) u = 'https://thethi-guide.com/';
    const ext = /^https?:/i.test(u);
    return `<a href="${esc(u || '/')}"${ext ? ' rel="noopener" target="_blank"' : ''}>`;
  });
  s = s.replace(/<(\/?)(b)>/gi, '<$1strong>').replace(/<(\/?)(i)>/gi, '<$1em>');
  s = s.replace(/<(?!\/?(p|br|ul|ol|li|strong|em|a)\b)[^>]+>/gi, '');
  s = s.replace(/<(p|ul|ol|li|strong|em)\s[^>]*>/gi, '<$1>');
  s = s.replace(/&nbsp;/g, ' ').replace(/<p>\s*<\/p>/gi, '').replace(/(<br>\s*){2,}/gi, '<br>').replace(/<br>\s*<\/p>/gi, '</p>');
  s = s.replace(/^\s*(<br>\s*)+|(<br>\s*)+$/gi, '');
  if (!/^\s*<(p|ul|ol)/i.test(s)) s = '<p>' + s + '</p>';
  return s.trim();
}

async function img(oldId, src, widths, sizes, alt, cls, eager) {
  const abs = path.join(ROOT, src);
  const meta = await sharp(abs).metadata();
  const base = path.basename(src).replace(/\.[^.]+$/, '').replace(/^\d{4}_\d{2}_/, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const outDir = path.join(ROOT, 'assets/tg-img/tours', String(oldId));
  fs.mkdirSync(outDir, { recursive: true });
  const ws = widths.filter(w => w <= meta.width); if (!ws.length) ws.push(meta.width);
  for (const w of ws) {
    const f = path.join(outDir, `${base}-${w}.webp`);
    if (!fs.existsSync(f)) await sharp(abs).rotate().resize({ width: w }).webp({ quality: 78 }).toFile(f);
  }
  const big = ws[ws.length - 1], h = Math.round(meta.height * big / meta.width);
  const set = ws.map(w => `${IMG_URL}${oldId}/${base}-${w}.webp ${w}w`).join(', ');
  return `<img class="${cls}" src="${IMG_URL}${oldId}/${base}-${ws[Math.min(1, ws.length - 1)]}.webp" srcset="${set}" sizes="${sizes}" width="${big}" height="${h}" alt="${esc(alt)}"${eager === 'high' ? ' fetchpriority="high"' : eager ? '' : ' loading="lazy"'} decoding="async">`;
}

async function build(file) {
  const t = JSON.parse(fs.readFileSync(file, 'utf8'));
  const rawF = path.join(ROOT, `burimi/tour-${t.old_id}-raw.json`);
  const raw = !t._auto && fs.existsSync(rawF) ? JSON.parse(fs.readFileSync(rawF, 'utf8')) : { days: [] };
  const id = t.old_id, url = `/tour/${t.slug}/`;
  const hero = await img(id, t.images.hero.src, [480, 800, 1200, 1600], '(max-width: 900px) 100vw, 60vw', t.images.hero.alt, 'tg-tour__g-main tg-tour__hero', 'high');
  const side = [];
  for (const s of t.images.side) side.push(await img(id, s.src, [480, 800], '(max-width: 900px) 50vw, 30vw', s.alt, 'tg-tour__g-side', true));
  const along = [];
  for (const a of t.along) along.push(`<figure class="tg-tour__along-item">${await img(id, a.src, [480, 800], '(max-width: 600px) 78vw, 300px', a.alt, '', false)}<figcaption>${esc(a.cap)}</figcaption></figure>`);
  /* të gjitha fotot e turit për "See all photos" (pa dublikata) */
  const all = [], seen = new Set();
  for (const p of [t.images.hero, ...t.images.side, ...t.along, ...(t.gallery_extra || [])]) {
    if (seen.has(p.src)) continue; seen.add(p.src);
    all.push(`<figure>${await img(id, p.src, [800, 1200], '(max-width: 900px) 100vw, 860px', p.alt, '', false)}${p.cap ? `<figcaption>${esc(p.cap)}</figcaption>` : ''}</figure>`);
  }
  const rel = [];
  for (const r of t.related) rel.push(`<a class="tg-tour__rel" href="/tour/${esc(r.slug)}/">${r.img ? await img(id, r.img, [480, 800], '(max-width: 900px) 100vw, 380px', r.alt || '', 'tg-tour__rel-img', false) : ''}<span class="tg-tour__rel-b"><strong>${esc(r.title)}</strong><span>${esc(r.meta)}</span></span></a>`);
  const dayColors = ['cyan', 'lime', 'orange', 'yellow'];
  const days = t.days.map((d, i) => {
    const o = d.html ? null : raw.days[d.old];
    const badge = d.badge || 'Day', more = badge === 'Day' ? `Full details of day ${i + 1}` : 'Full details';
    return `<li class="tg-tour__day">
        <div class="tg-tour__day-n tg-tour__day-n--${dayColors[i % 4]}" aria-hidden="true"><small>${badge}</small>${i + 1}</div>
        <div class="tg-tour__day-b">
          <h3><span class="fa-vh">${badge} ${i + 1}: </span>${esc(d.title)}</h3>
          ${d.summary ? `<p>${esc(d.summary)}</p>` : ''}
          ${d.night ? `<p class="tg-tour__night"><span aria-hidden="true">☾</span> ${esc(d.night)}</p>` : ''}
          ${o ? `<details class="tg-tour__more"><summary>${more}</summary><div class="tg-tour__more-b"><p><strong>${esc(o.head.trim())}: ${esc(o.title.trim())}</strong></p>${cleanOld(o.content)}</div></details>` : ''}
          ${d.html ? `<details class="tg-tour__more"${d.summary ? '' : ' open'}><summary>${more}</summary><div class="tg-tour__more-b">${cleanOld(d.html)}</div></details>` : ''}
        </div>
      </li>`;
  }).join('\n      ');
  const li = a => a.map(x => `<li>${esc(x)}</li>`).join('');
  const facts = t.facts.map((f, i) => `<div class="tg-tour__fact tg-tour__fact--${['lime', 'cyan', 'orange', 'yellow', 'ink'][i % 5]}"><span>${esc(f.k)}</span><strong>${esc(f.v)}</strong></div>`).join('');
  const good = t.good.map((g, i) => `<details class="tg-tour__q"${i === 0 ? ' open' : ''}><summary><h3>${esc(g.q)}</h3></summary>${g.html ? `<div class="tg-tour__q-b">${cleanOld(g.html)}</div>` : `<p>${esc(g.a)}</p>`}</details>`).join('');
    const opts = t.start_options.map(o => `<option>${esc(o)}</option>`).join('');
  const full = t.full_details ? `
    <section class="tg-tour__sec" aria-labelledby="tg-tour-full">
      <details class="tg-tour__full">
        <summary id="tg-tour-full">All tour details</summary>
        <div class="tg-tour__more-b">
          ${cleanOld(raw.ov)}
          <p><strong>Departure &amp; Return Location</strong></p>${cleanOld(raw.dep)}
          <p><strong>Starting Time</strong></p>${cleanOld(raw.st)}
          <p><strong>Additional Info</strong></p>${cleanOld(raw.add)}
        </div>
      </details>
    </section>` : '';

  const html = `<!-- GJENERUAR nga tools/gen-tours.js — mos e ndrysho me dorë; ndrysho cfg/tours/${path.basename(file)}.
  Burimi: ${t._burimi} -->
<link rel="stylesheet" href="/wp-content/uploads/tg-blocks/tg-tour.css">
<div class="tg-tour" data-seo-title="${esc(t.seo.title)}" data-seo-desc="${esc(t.seo.desc)}" data-seo-type="TouristTrip" data-price-from="${t.price_from}">
  <div class="fa-wrap">
    <nav class="tg-tour__crumbs" aria-label="Breadcrumb"><a href="/tours/">Tours</a> / <span>${esc(t.feel_label)}</span></nav>
    <p class="tg-tour__kicker">${esc(t.feel_label)}</p>
    <h1>${esc(t.title)}</h1>
    <p class="tg-tour__lead">${esc(t.lead)}</p>
    <div class="tg-tour__gallery">
      ${hero}
      <div class="tg-tour__g-col">${side.join('')}</div>
      <button class="tg-tour__g-all" type="button" aria-haspopup="dialog">See all ${all.length} photos</button>
    </div>
    <dialog class="tg-tour__lb" aria-label="All photos of this tour">
      <div class="tg-tour__lb-top"><strong>${all.length} photos</strong><button class="tg-tour__lb-x" type="button" aria-label="Close">×</button></div>
      <div class="tg-tour__lb-list">${all.join('')}</div>
    </dialog>
    <div class="tg-tour__facts">${facts}</div>
    ${t.facts_note ? `<p class="tg-tour__note">${esc(t.facts_note)}</p>` : ''}

    <div class="tg-tour__grid">
      <div class="tg-tour__main">
${t.about_html ? `        <section class="tg-tour__sec" aria-labelledby="tg-tour-about">
          <h2 id="tg-tour-about">About this tour</h2>
          <div class="tg-tour__about">${cleanOld(t.about_html)}</div>
        </section>
` : ''}${t.for_you ? `        <section class="tg-tour__sec" aria-labelledby="tg-tour-for">
          <h2 id="tg-tour-for">Is this tour for you?</h2>
          <div class="tg-tour__fit">
            <div class="tg-tour__fit-yes"><h3>Yes, if you</h3><ul>${li(t.for_you.yes)}</ul></div>
            <div class="tg-tour__fit-no"><h3>Not this one, if you</h3><ul>${li(t.for_you.no)}</ul></div>
          </div>
        </section>` : ''}

        <section class="tg-tour__sec" aria-labelledby="tg-tour-days">
          <div class="tg-tour__sec-head"><h2 id="tg-tour-days">${esc(t.days_title || `Your ${t.days.length} days`)}</h2>${t.map ? `<a class="tg-tour__map" href="${esc(t.map)}" rel="noopener" target="_blank">Route map</a>` : ''}</div>
          <ol class="tg-tour__days">
      ${days}
          </ol>
        </section>

${along.length ? `        <section class="tg-tour__sec" aria-labelledby="tg-tour-along">
          <div class="tg-tour__sec-head"><h2 id="tg-tour-along">Along the way</h2><span class="tg-tour__nav"><button type="button" class="tg-tour__prev" aria-label="Previous photos">‹</button><button type="button" class="tg-tour__next" aria-label="Next photos">›</button></span></div>
          <div class="tg-tour__along" tabindex="0" aria-label="Photos along the way">${along.join('')}</div>
        </section>` : ''}

${t.included.length || t.excluded.length ? `        <section class="tg-tour__sec" aria-labelledby="tg-tour-pay">
          <h2 id="tg-tour-pay">What you pay for</h2>
          <div class="tg-tour__pay">
            ${t.included.length ? `<div class="tg-tour__inc"><h3>Included</h3><ul>${li(t.included)}</ul></div>` : ''}
            ${t.excluded.length ? `<div class="tg-tour__exc"><h3>Not included</h3><ul>${li(t.excluded)}</ul></div>` : ''}
          </div>
        </section>` : ''}

${good ? `        <section class="tg-tour__sec" aria-labelledby="tg-tour-good">
          <h2 id="tg-tour-good">Good to know</h2>
          <div class="tg-tour__good">${good}</div>
        </section>` : ''}
${full}
      </div>

      <aside class="tg-tour__side" aria-label="Ask for this tour">
        <form class="tg-tour__card" id="tg-ask" data-from="${t.price_from}" data-prices="${esc(JSON.stringify(PRICES[id] || {}))}" novalidate>
          <div class="fa-stripe" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
          <p class="tg-tour__price"><small>from</small> <strong>€${t.price_from}</strong></p>
          <p class="tg-tour__price-n" role="status" aria-live="polite"></p>
          ${t.price_note ? `<p class="tg-tour__promo">${esc(t.price_note)}</p>` : ''}
          <input type="hidden" name="tour" value="${esc(t.title)}">
          <label>Your date<input type="date" name="date"></label>
          <label>People<input type="number" name="people" min="1" max="30" value="2" inputmode="numeric"></label>
          <label>Start from<select name="start">${opts}</select></label>
          <div class="tg-tour__step2" hidden>
            <label>Your name<input type="text" name="name" autocomplete="name" required maxlength="120"></label>
            <label>Email or WhatsApp<input type="text" name="contact" autocomplete="email" required maxlength="160"></label>
            <label>Message (optional)<textarea name="message" rows="3" maxlength="3000"></textarea></label>
            <label class="fa-vh" aria-hidden="true">Website<input type="text" name="website" tabindex="-1" autocomplete="off"></label>
          </div>
          <button class="fa-btn fa-btn--yellow tg-tour__ask" type="submit">Ask for this date</button>
          <a class="fa-btn fa-btn--line tg-tour__wa" href="https://wa.me/${WA}" rel="noopener" target="_blank">WhatsApp +355 68 338 8205</a>
          <p class="tg-tour__msg" role="status" aria-live="polite"></p>
          <p class="tg-tour__free">Sending a request is not a payment.</p>
        </form>
      </aside>
    </div>
  </div>

  <section class="tg-tour__related" aria-labelledby="tg-tour-rel">
    <div class="fa-wrap">
      <h2 id="tg-tour-rel">${esc(t.related_title)}</h2>
      <div class="tg-tour__rels">${rel.join('')}</div>
    </div>
  </section>

  <div class="tg-tour__bar" aria-hidden="true"><span><small>from</small> <strong>€${t.price_from}</strong></span><a class="fa-btn fa-btn--yellow" href="#tg-ask" tabindex="-1">Ask for this date</a></div>
</div>
<script src="/wp-content/uploads/tg-blocks/tg-tour.js" defer></script>
`;
  const out = path.join(ROOT, 'blocks', `tour-${id}.html`);
  fs.writeFileSync(out, html);
  return { block: `tour-${id}`, url, slug: t.slug, title: t.title };
}

(async () => {
  const only = process.argv[2];
  const dir = path.join(ROOT, 'cfg/tours');
  const files = fs.readdirSync(dir).filter(f => f.endsWith('.json') && (!only || f.startsWith(only)));
  const man = JSON.parse(fs.readFileSync(path.join(ROOT, 'manifest.json'), 'utf8'));
  delete man['_shembull-bllok'];
  for (const f of files) {
    const r = await build(path.join(dir, f));
    man[r.block] = r.url;
    console.log('OK', r.block, '→', r.url);
  }
  fs.writeFileSync(path.join(ROOT, 'manifest.json'), JSON.stringify(man, null, 2) + '\n');
})().catch(e => { console.error(e); process.exit(1); });
