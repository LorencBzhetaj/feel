// Nxjerr tekstin verbatim të një turi të vjetër (GoodLayers page builder + Tour Master) në markdown.
// node tour-source.js burimi/tour-<id>.json > burimi/tour-<id>.md
const j = require(require('path').resolve(process.argv[2]));
const out = [];
const clean = h => String(h)
  .replace(/<br\s*\/?>/gi, '\n').replace(/<\/(p|div|h\d|li)>/gi, '\n').replace(/<li[^>]*>/gi, '- ')
  .replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&#8217;|&rsquo;/g, '’').replace(/&#8211;/g, '–')
  .replace(/[ \t]+/g, ' ').replace(/\n\s*\n+/g, '\n').trim();
const links = h => [...String(h).matchAll(/<a [^>]*href="([^"]+)"[^>]*>(.*?)<\/a>/gi)].map(m => `[${clean(m[2])}](${m[1]})`);
out.push(`# ${j.title}`, `slug: ${j.slug} · price: ${j.price} · duration: ${j.dur}`, `SEO title: ${j.seo[0]}`, `SEO desc: ${j.seo[1]}`, `thumbnail: ${j.thumb}`, '');
function walk(items) {
  for (const it of items || []) {
    const v = it.value || {};
    if (it.type === 'title' && v.title) out.push(`\n## ${clean(v.title)}`);
    else if (it.type === 'text-box' && v.content) { out.push(clean(v.content)); const l = links(v.content); if (l.length) out.push('Lidhjet: ' + l.join(', ')); }
    else if (it.type === 'icon-list') for (const t of v.tabs || []) out.push(`- ${clean(t.title || t.caption || '')}`);
    else if (it.type === 'toggle-box') for (const t of v.tabs || []) { out.push(`\n### ${clean(t['head-text'])} — ${clean(t.title)}`, clean(t.content)); const l = links(t.content); if (l.length) out.push('Lidhjet: ' + l.join(', ')); }
    else if (it.type === 'promo-box' && v.title) out.push(`\n## ${clean(v.title)}`, v.content ? clean(v.content) : '');
    else if (it.type === 'button' && v['button-text']) out.push(`[Buton] ${v['button-text']} → ${v['button-link'] || ''}`);
    else if (it.type === 'gallery') out.push('Galeria (ID): ' + (v.gallery || []).filter(Boolean).map(g => g.id).join(', '));
    if (it.items) walk(it.items);
  }
}
walk(j.pb);
const o = j.opt || {};
out.push('\n## Tour Master', `duration-text: ${o['duration-text']}`, `departure: ${o['departure-location']}`, `return: ${o['return-location']}`, `promo: ${o['promo-text']}`, `date-range: ${o['date-range']}`);
for (const dp of o['date-price'] || []) {
  out.push(`çmimet (${dp['pricing-method']}): ` + (dp.package || []).map(p => `${p.title}=${p['group-price'] || p['person-price'] || p['adult-price'] || ''}`).join('; '));
}
if (o['group-discount']) out.push('zbritje grupi: ' + o['group-discount'].map(g => `${g['group-size'] || '?'}→${g.discount}`).join('; '));
console.log(out.join('\n'));
