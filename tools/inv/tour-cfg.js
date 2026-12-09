// Ndërton cfg/tours/<slug>.json për çdo tur të vjetër (përveç atyre që kanë cfg me dorë, p.sh. piloti 6457).
// Burimi: burimi/tours-all.json (tools/inv/tours-dump.php). ZERO SHPIKJE: çdo tekst vjen verbatim nga siti i vjetër;
// vetëm titujt/kategoritë e 5 tureve që shfaqen te template-i "Të gjitha turet" merren nga template-i.
// node tools/inv/tour-cfg.js  → shkruan cfg-të + burimi/mungesat-ture.json (lista për klientin)
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '../..');
const all = require(path.join(ROOT, 'burimi/tours-all.json')).map(t => ({ ...t, id: +t.id }));   // WP i jep ID-të si tekst

/* Nga template-i "Të gjitha turet" (kartat): titulli, kategoria "I want to feel", meta e kartës */
const TPL = {
  6457: { title: '4 days in the Albanian Alps: Komani Lake, Valbona and Theth', feel: ['mountains'] },
  6478: { title: 'Komani Lake and Shala River in one day', feel: ['water'], confirm: 'Template: "Starts in Shkodra [CONFIRM]"; siti i vjetër: Tirana.' },
  6517: { title: 'Berat, the town of a thousand windows', feel: ['history'] },
  6133: { title: '2 days in Theth, the valley of the Alps', feel: ['nature'] },
  6444: { title: '3 days: Komani, Valbona and Theth', feel: ['water', 'mountains'], confirm: 'Template: "Starts in Tirana or Shkodra [CONFIRM]".' },
  6130: { title: 'Theth by 4WD, a day in the Alps', feel: ['mountains'] },
};
const FEEL_LABEL = { nature: 'Feel nature', water: 'Feel the water', mountains: 'Feel the mountains', history: 'Feel the history' };

const dec = s => String(s || '').replace(/&amp;/g, '&').replace(/&#8217;|&rsquo;/g, '’').replace(/&#8216;|&lsquo;/g, '‘').replace(/&#8211;|&ndash;/g, '–').replace(/&#8212;|&mdash;/g, '—')
  .replace(/&#8220;|&ldquo;/g, '“').replace(/&#8221;|&rdquo;/g, '”').replace(/&nbsp;/g, ' ').replace(/&quot;/g, '"').replace(/&#039;|&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>');
const text = h => dec(String(h || '').replace(/<br\s*\/?>/gi, ' ').replace(/<\/(p|li|div|h\d)>/gi, ' ').replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();
const lis = h => [...String(h || '').matchAll(/<li[^>]*>([\s\S]*?)<\/li>/gi)].map(m => text(m[1])).filter(Boolean);

/* Kategoria "I want to feel" për turet jashtë template-it — nga taksonomitë e vjetra (shënohet [CONFIRM]) */
function guessFeel(t) {
  const n = t.terms.map(x => dec(x.name));
  const has = s => n.includes(s);
  const f = [];
  if (/komani|shala/i.test(t.slug)) f.push('water');
  if (has('Albanian Alps') || has('Hiking and trekking') || /korab/i.test(t.slug)) f.push('mountains');
  if (!f.length && (has('Cultural & Thematic Tour') || has('Archaeology'))) f.push('history');
  if (!f.length) f.push('nature');
  return f;
}

function parse(t) {
  const secs = []; let cur = { title: '_intro', html: '', list: [] }; secs.push(cur);
  const days = [], gallery = [];
  (function walk(items) {
    for (const it of items || []) {
      const v = it.value || {};
      if (it.type === 'title' && v.title) { cur = { title: text(v.title), html: '', list: [] }; secs.push(cur); }
      else if (it.type === 'text-box' && v.content) cur.html += v.content;
      else if (it.type === 'icon-list') for (const x of v.tabs || []) { const s = text(x.title || x.caption); if (s) cur.list.push(s); }
      else if (it.type === 'toggle-box') for (const x of v.tabs || []) days.push({ head: text(x['head-text']), title: text(x.title), content: x.content || '' });
      else if (it.type === 'gallery') for (const g of v.gallery || []) if (g && g.id) gallery.push(+g.id);
      if (it.items) walk(it.items);
    }
  })(t.pb);
  return { secs, days, gallery };
}

const normAge = s => { const m = String(s || '').match(/\d+/); return m ? `${+m[0]}+` : ''; };
const normDur = s => { const m = String(s || '').match(/(\d+)\s*Day/i); return m ? `${+m[1]} ${+m[1] === 1 ? 'day' : 'days'}` : String(s || '').trim(); };
const days_n = t => { const m = String((t.opt || {})['duration-text'] || t.dur).match(/\d+/); return m ? +m[0] : 1; };
const priceOf = t => +(((t.opt || {})['tour-price-text']) || t.price) || 0;
const clean = s => dec(String(s || '')).replace(/[-_]+/g, ' ').replace(/\s+/g, ' ').trim();
const capOf = m => { const s = clean(m.alt || m.title); return /^(img|dsc|image|photo|shutterstock|whatsapp|[0-9a-f]{8})/i.test(s) || !s ? '' : s.charAt(0).toUpperCase() + s.slice(1); };

const cards = all.map(t => ({ id: t.id, slug: t.slug, title: TPL[t.id] ? TPL[t.id].title : dec(t.title), feel: TPL[t.id] ? TPL[t.id].feel : guessFeel(t), days: days_n(t), price: priceOf(t), thumb: t.media.find(m => m.id === t.thumb) || t.media[0] }));
const missing = {};
/* Alt + titull i shkurtër sipas asaj që DUKET te fotoja (187 foto të shikuara, 2026-12-09) */
const FOTO = JSON.parse(fs.readFileSync(path.join(ROOT, 'cfg/foto-alt.json'), 'utf8'));
const isMap = m => /Peaks-of-the-Balkans|Via-Egnatia/i.test(m.file);
/* E njëjta foto me emra të ndryshëm → një herë për tur (krahasim 16x16 gri) */
const sharp = require('sharp'), hashes = {};
async function hash(id, m) {
  if (!(m.file in hashes)) { const f = path.join(ROOT, `burimi/img-${id}/${m.file.replace(/\//g, '_')}`); hashes[m.file] = fs.existsSync(f) ? await sharp(f).rotate().resize(16, 16, { fit: 'fill' }).grayscale().raw().toBuffer() : null; }
  return hashes[m.file];
}
async function dedupe(id, list) {
  const out = [];
  for (const m of list) {
    const h = await hash(id, m); let dup = false;
    for (const x of out) { const g = await hash(id, x); if (h && g) { let d = 0; for (let i = 0; i < 256; i++) d += Math.abs(h[i] - g[i]); if (d / 256 < 5) { dup = true; break; } } }
    if (!dup) out.push(m);
  }
  return out;
}
/* Përmbledhja = fjalia e parë e vërtetë (pa "Stop at:", pa titullin e vendit); a.m./p.m./St./mt. s'e mbyllin fjalinë */
function firstSentence(html) {
  const blocks = String(html).replace(/<h\d[^>]*>[\s\S]*?<\/h\d>/gi, '\n').replace(/<br\s*\/?>|<\/(p|div|li)>/gi, '\n').split('\n').map(text)
    .filter(b => b.length > 25 && !/^(stop at|pass by|duration|visits? & expl|included|accommodation|meals|room capacity|durres amphitheater, or|- )/i.test(b) && /[.!?;]/.test(b));
  let out = '';
  for (const b of blocks) for (const x of b.split(/(?<=[.!?][’”"]?)(?<!\b(?:a\.m|p\.m|St|mt|Rr|Blv)\.)\s+(?=[A-Z“"‘])/)) {
    out += (out ? ' ' : '') + x.trim(); if (out.length >= 70) return out;
  }
  return out;
}
const fixName = x => dec(x).trim().replace('Komani Lage', 'Komani Lake').replace('Podgorca', 'Podgorica');   // vetëm drejtshkrimi i emrave te faktet
const UP = s => s ? s.charAt(0).toUpperCase() + s.slice(1) : s;

(async () => {

for (const t of all) {
  const slug = t.slug, file = path.join(ROOT, 'cfg/tours', slug + '.json');
  if (fs.existsSync(file) && !JSON.parse(fs.readFileSync(file, 'utf8'))._auto) continue;   // cfg me dorë (piloti) s'preket
  const o = t.opt || {}, P = parse(t), miss = [];
  const sec = re => P.secs.find(s => re.test(s.title));
  const card = cards.find(c => c.id === t.id);
  const tpl = TPL[t.id];
  const media = id => t.media.find(m => m.id === id);
  // Fotot: hero = thumbnail; pastaj galeria e vjetër me radhë
  const hero = media(t.thumb) || t.media[0];
  const uniq = await dedupe(t.id, [hero, ...[...new Set(P.gallery)].map(media).filter(m => m && m.id !== hero.id)]);
  const gal = [...uniq.slice(1).filter(m => !isMap(m)), ...uniq.slice(1).filter(isMap)];
  const pic = m => ({ src: `burimi/img-${t.id}/${m.file.replace(/\//g, '_')}`, alt: (FOTO[m.file] || {}).alt || clean(m.alt || m.title) || dec(t.title), cap: (FOTO[m.file] || {}).cap || capOf(m), _file: m.file });
  if (!m_ok(hero)) miss.push('Foto kryesore');
  const side = gal.slice(0, 2).map(pic), along = gal.slice(2, 8).filter(m => !isMap(m)).map(pic), extra = [...gal.slice(2, 8).filter(isMap), ...gal.slice(8)].map(pic);
  // Faktet — vetëm të dhëna që ekzistojnë
  const facts = [];
  facts.push({ k: 'How long', v: normDur(o['duration-text'] || t.dur) });
  if (o['departure-location']) facts.push({ k: 'Where it starts', v: fixName(o['departure-location']) });
  if (o['return-location']) facts.push({ k: 'Where it goes', v: fixName(o['return-location']) });
  const all_txt = P.secs.map(s => text(s.html) + ' ' + s.list.join(' ')).join(' ');
  const grp = all_txt.match(/maximum of (\d+) travel/i);
  const selfG = t.terms.some(x => x.name === 'Self-Guided');
  if (selfG && /self[- ]guided/i.test(all_txt + t.excerpt)) facts.push({ k: 'Guide', v: 'Self-guided' });
  else if (selfG) miss.push('Kategoria e vjetër thotë "Self-Guided", por teksti jo (ose përmend guidë) — s\'shfaqet; konfirmo me guidë apo pa guidë');
  if (grp) facts.push({ k: 'Group', v: `Up to ${grp[1]} people` });
  if (facts.length < 5 && normAge(o['minimum-age'])) facts.push({ k: 'Minimum age', v: normAge(o['minimum-age']) });
  miss.push('Niveli (Easy/Moderate/Demanding) dhe sezoni — s\'janë te siti i vjetër');
  // Included / excluded
  const inc = sec(/includes?$/i), exc = sec(/excludes?$/i);
  const included = inc ? [...inc.list, ...lis(inc.html)] : [], excluded = exc ? [...exc.list, ...lis(exc.html)] : [];
  if (!included.length) miss.push('Lista "Included"');
  // Good to know: seksionet e tjera me titujt e tyre (tekst verbatim)
  const skip = /^(_intro|overview|tour details|itinerary|map|photos|price (in|ex)cludes?|map to|photos from)/i;
  const good = [];
  for (const s of P.secs) {
    if (skip.test(s.title)) continue;
    const html = s.html.replace(/<iframe[\s\S]*?<\/iframe>/gi, '') + (s.list.length ? '<ul>' + s.list.map(x => `<li>${x.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</li>`).join('') + '</ul>' : '');
    if (!text(html)) continue;
    good.push({ q: s.title.replace(/^Aditional/i, 'Additional'), html });
  }
  const ov = sec(/^(overview|tour details)$/i);
  const intro = P.secs[0];
  const aboutHtml = (ov ? ov.html : '') + (intro.html && text(intro.html) ? intro.html : '');
  // Hyrja: deri ~300 shkronja (fjali të plota); nëse excerpt-i është më i gjatë, teksti i plotë ruhet te "About this tour"
  const exc0 = UP(text(t.excerpt)); let lead = exc0, aboutFull = aboutHtml;
  if (exc0.length > 320) {
    const k = exc0.slice(0, 300), e = Math.max(k.lastIndexOf('. '), k.lastIndexOf('! '));
    lead = e > 60 ? k.slice(0, e + 1) : exc0;
    const nz = x => text(x).toLowerCase().replace(/[^a-z0-9]/g, '');
    if (lead !== exc0 && !nz(aboutHtml).includes(nz(t.excerpt))) aboutFull = '<p>' + exc0.replace(/&/g, '&amp;').replace(/</g, '&lt;') + '</p>' + aboutHtml;
  }
  // Harta (Google My Maps) → lidhje, pa iframe
  const mapSrc = (P.secs.map(s => s.html).join('').match(/<iframe[^>]+src="(https:\/\/www\.google\.com\/maps\/d\/[^"]+)"/i) || [])[1];
  const map = mapSrc ? mapSrc.replace('/embed?', '/viewer?').replace(new RegExp('/d/u/[0-9]+/'), '/d/') : '';
  // Ditët / ndalesat
  const multi = days_n(t) > 1;
  const daysOut = P.days.map((d, i) => {
    const first = firstSentence(d.content);
    const head = d.head.replace(/[:\s-]+$/, ''), extraHead = head && !/^(day\s*\d+|stop at|pass by)$/i.test(head) && head !== d.title ? `<p><strong>${d.head}</strong></p>` : '';
    return { title: d.title || d.head || `Stop ${i + 1}`, badge: /^day/i.test(d.head) ? 'Day' : 'Stop', summary: first, html: extraHead + d.content };
  });
  if (!daysOut.length) miss.push('Itinerari');
  // Ture të ngjashme: e njëjta kategori "feel", pastaj më të afërtit në kohëzgjatje
  const rel = cards.filter(c => c.id !== t.id).map(c => ({ c, s: (c.feel.some(f => card.feel.includes(f)) ? 10 : 0) - Math.abs(c.days - card.days) })).sort((a, b) => b.s - a.s).slice(0, 3).map(({ c }) => ({
    slug: c.slug, title: c.title, meta: `${c.days} ${c.days === 1 ? 'day' : 'days'} · from €${c.price}`,
    img: c.thumb ? `burimi/img-${c.id}/${c.thumb.file.replace(/\//g, '_')}` : '', alt: c.thumb ? (FOTO[c.thumb.file] || {}).alt || clean(c.thumb.alt || c.thumb.title) : '', _file: c.thumb && c.thumb.file, _id: c.id }));
  // SEO
  const yo = (t.seo[0] || t.seo[2] || '').trim();
  const wrongSeo = /^Berat - Thousand/i.test(yo) && t.id !== 6517;
  if (wrongSeo) miss.push('Titulli SEO i vjetër ishte i turit të Beratit (kopjim) — u zëvendësua me titullin e vetë turit');
  const seoTitle = !wrongSeo && yo && !/^%%title%%\s*%%page%%/.test(yo) ? dec(yo.replace(/%%title%%/g, t.title).replace(/%%sitename%%/g, 'Feel Albania').replace(/%%sep%%/g, '-').replace(/%%page%%/g, '').replace(/\s+/g, ' ')) : `${dec(t.title)} - Feel Albania`;
  let seoDesc = text(t.seo[1] || t.seo[3] || t.excerpt);
  if (seoDesc.length > 165) { const k = seoDesc.slice(0, 160); const e = k.lastIndexOf('. '); seoDesc = e > 70 ? k.slice(0, e + 1) : k.slice(0, k.lastIndexOf(' ')) + '…'; }
  const promo = String(o['promo-text'] || '').trim();
  const feel = card.feel;
  const cfg = {
    _auto: true,
    _burimi: `feel-albania.com tour ID ${t.id} (burimi/tour-${t.id}.md). Gjeneruar nga tools/inv/tour-cfg.js — tekst verbatim; ndrysho këtu vetëm pas miratimit.`,
    old_id: t.id, slug,
    seo: { title: seoTitle.replace('frome Tirana', 'from Tirana').trim(), desc: UP(seoDesc) },
    feel: feel[0], feel_label: FEEL_LABEL[feel[0]], feel_all: feel,
    title: card.title, lead,
    card: { title: card.title, meta: `${facts[0].v} · ${facts[1] ? facts[1].v : ''}`.replace(/ · $/, '') },
    duration_days: card.days,
    facts, facts_note: '',
    images: { hero: pic(hero), side },
    along, gallery_extra: extra,
    about_html: aboutFull,
    days_title: multi ? `Your ${card.days} days` : 'Your day, stop by stop',
    days: daysOut, map,
    included, excluded, good,
    price_from: priceOf(t), price_note: /book now/i.test(promo) ? '' : promo,
    start_options: fixName(o['departure-location'] || 'Tirana').split(/\s+or\s+|\s*\/\s*/i).map(s => s.trim()).filter(Boolean),
    related_title: `${FEEL_LABEL[feel[0]]} in another way`, related: rel,
    full_details: false,
  };
  if (!cfg.lead) miss.push('Hyrja (excerpt)');
  if (!tpl) miss.push(`Kategoria "I want to feel" = ${feel.join(' · ')} (nga taksonomitë e vjetra) [CONFIRM]`);
  if (tpl && tpl.confirm) miss.push(tpl.confirm);
  missing[t.id] = { slug, title: cfg.title, missing: miss };
  fs.writeFileSync(file, JSON.stringify(cfg, null, 2) + '\n');
  console.log('cfg', t.id, slug, '| facts', facts.length, '| days', daysOut.length, '| good', good.length, '| inc/exc', included.length, excluded.length, '| foto', 1 + side.length + along.length + extra.length);
}
fs.writeFileSync(path.join(ROOT, 'burimi/mungesat-ture.json'), JSON.stringify(missing, null, 1));
})().catch(e => { console.error(e); process.exit(1); });
function m_ok(m) { return !!(m && m.file); }

