// Karta e turit — e njëjta kudo (lista /tours/, destinacionet, home). Të dhënat: cfg/tours/*.json.
const fs = require('fs'), path = require('path');
const { ROOT, esc, img } = require('./img');
const FEEL = { nature: ['Nature', 'lime'], water: ['Water', 'cyan'], mountains: ['Mountains', 'orange'], history: ['History', 'yellow'] };
const MODE = { 6457: 'Self-guided', 6478: 'Boat and ferry', 6517: 'Walking', 6133: 'Guesthouse stay', 6130: '4WD' };   // nga template-i "Të gjitha turet"
// Ndjesi që turi i ka realisht sipas programit, përtej etiketës së kartës (filtri te /tours/ dhe kërkimi te Home)
const ALSO = { 6457: ['water'], 8580: ['water'], 6133: ['mountains'], 6132: ['nature'], 6478: ['nature'], 8208: ['water'] };   // Komani me traget; Thethi = Alpet; Shala = lumë; Kepi i Rodonit = bregdet
const PRICES = JSON.parse(fs.readFileSync(path.join(ROOT, 'cfg/cmimet.json'), 'utf8'));
const places = {};   // turi → destinacionet (cfg/dest); "from_only" = turi vetëm niset prej andej
for (const f of fs.readdirSync(path.join(ROOT, 'cfg/dest'))) { const d = JSON.parse(fs.readFileSync(path.join(ROOT, 'cfg/dest', f), 'utf8')); if (!d.tours_note) for (const id of d.tours) if (!(d.from_only || []).includes(id)) (places[id] = places[id] || []).push(d.slug); }
const old = JSON.parse(fs.readFileSync(path.join(ROOT, 'burimi/tours-all.json'), 'utf8'));
const tours = {};
for (const f of fs.readdirSync(path.join(ROOT, 'cfg/tours'))) {
  const t = JSON.parse(fs.readFileSync(path.join(ROOT, 'cfg/tours', f), 'utf8')), o = old.find(x => +x.id === +t.old_id);
  const fact = re => (t.facts.find(x => re.test(x.k)) || {}).v || '';
  const days = parseInt(fact(/how long/i), 10) || t.days.length, feel = [].concat(t.feel_all || t.feel);
  // filtri "Nature" përfshin edhe turet që siti i vjetër i kishte te destinacioni "National Parks"
  const filter = [...new Set([...feel, ...(o.terms.some(x => x.slug === 'national-parks') ? ['nature'] : []), ...(ALSO[t.old_id] || [])])];
  tours[t.old_id] = { id: +t.old_id, slug: t.slug, title: t.title, price: t.price_from, hero: t.images.hero, days, start: fact(/start/i), max: parseInt((fact(/^group/i).match(/\d+/) || [0])[0], 10), feel, filter, places: places[t.old_id] || [] };
}
async function card(id, { sizes = '(max-width:640px) 100vw, (max-width:960px) 50vw, 370px', h = 'h3', find = false } = {}) {
  const t = tours[id]; if (!t) throw new Error('tur i panjohur ' + id);
  const meta = [`${t.days} ${t.days === 1 ? 'day' : 'days'}`, t.start && `Starts in ${t.start}`, MODE[id]].filter(Boolean).join(' · ');
  return `<article class="fa-tcard" data-feel="${t.filter.join(' ')}" data-days="${t.days}" data-start="${['Tirana', 'Shkodra'].filter(x => t.start.includes(x)).join(' ').toLowerCase()}"${find ? ` data-main="${t.feel.join(' ')}" data-places="${t.places.join(' ')}" data-start-text="${esc(t.start)}" data-max="${t.max || ''}" data-from="${t.price}" data-prices="${esc(JSON.stringify(PRICES[id] || {}))}"` : ''}>
      <div class="fa-tcard__ph">${await img('tours/' + id, t.hero.src, { widths: [480, 800], sizes, alt: t.hero.alt })}<span class="fa-pill fa-pill--${FEEL[t.feel[0]][1]}">${t.feel.map(x => FEEL[x][0]).join(' · ')}</span></div>
      <div class="fa-tcard__b"><${h}><a href="/tour/${t.slug}/">${esc(t.title)}</a></${h}><p>${esc(meta)}</p><div class="fa-tcard__f"><strong>from €${t.price}</strong><span class="fa-btn fa-btn--dark" aria-hidden="true">View tour</span></div></div>
    </article>`;
}
module.exports = { tours, card, FEEL };
