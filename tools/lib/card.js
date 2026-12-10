// Karta e turit — e njëjta kudo (lista /tours/, destinacionet, home). Të dhënat: cfg/tours/*.json.
const fs = require('fs'), path = require('path');
const { ROOT, esc, img } = require('./img');
const FEEL = { nature: ['Nature', 'lime'], water: ['Water', 'cyan'], mountains: ['Mountains', 'orange'], history: ['History', 'yellow'] };
const MODE = { 6457: 'Self-guided', 6478: 'Boat and ferry', 6517: 'Walking', 6133: 'Guesthouse stay', 6130: '4WD' };   // nga template-i "Të gjitha turet"
const old = JSON.parse(fs.readFileSync(path.join(ROOT, 'burimi/tours-all.json'), 'utf8'));
const tours = {};
for (const f of fs.readdirSync(path.join(ROOT, 'cfg/tours'))) {
  const t = JSON.parse(fs.readFileSync(path.join(ROOT, 'cfg/tours', f), 'utf8')), o = old.find(x => +x.id === +t.old_id);
  const fact = re => (t.facts.find(x => re.test(x.k)) || {}).v || '';
  const days = parseInt(fact(/how long/i), 10) || t.days.length, feel = [].concat(t.feel_all || t.feel);
  // filtri "Nature" përfshin edhe turet që siti i vjetër i kishte te destinacioni "National Parks"
  const filter = [...new Set([...feel, ...(o.terms.some(x => x.slug === 'national-parks') ? ['nature'] : [])])];
  tours[t.old_id] = { id: +t.old_id, slug: t.slug, title: t.title, price: t.price_from, hero: t.images.hero, days, start: fact(/start/i), feel, filter };
}
async function card(id, { sizes = '(max-width:640px) 100vw, (max-width:960px) 50vw, 370px', h = 'h3' } = {}) {
  const t = tours[id]; if (!t) throw new Error('tur i panjohur ' + id);
  const meta = [`${t.days} ${t.days === 1 ? 'day' : 'days'}`, t.start && `Starts in ${t.start}`, MODE[id]].filter(Boolean).join(' · ');
  return `<article class="fa-tcard" data-feel="${t.filter.join(' ')}" data-days="${t.days}" data-start="${['Tirana', 'Shkodra'].filter(x => t.start.includes(x)).join(' ').toLowerCase()}">
      <div class="fa-tcard__ph">${await img('tours/' + id, t.hero.src, { widths: [480, 800], sizes, alt: t.hero.alt })}<span class="fa-pill fa-pill--${FEEL[t.feel[0]][1]}">${t.feel.map(x => FEEL[x][0]).join(' · ')}</span></div>
      <div class="fa-tcard__b"><${h}><a href="/tour/${t.slug}/">${esc(t.title)}</a></${h}><p>${esc(meta)}</p><div class="fa-tcard__f"><strong>from €${t.price}</strong><span class="fa-btn fa-btn--dark" aria-hidden="true">View tour</span></div></div>
    </article>`;
}
module.exports = { tours, card, FEEL };
