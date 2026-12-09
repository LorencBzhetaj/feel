// Kontroll "zero humbje" për të gjitha turet: çdo copëz teksti e page builder-it të vjetër duhet të jetë te blloku i ri.
// node tools/tours-check.js
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const all = require(path.join(ROOT, 'burimi/tours-all.json')).map(t => ({ ...t, id: +t.id }));   // WP i jep ID-të si tekst
const ent = { amp: '&', nbsp: ' ', quot: '"', lt: '<', gt: '>', rsquo: '’', lsquo: '‘', ldquo: '“', rdquo: '”', ndash: '–', mdash: '—', hellip: '…' };
const dec = s => s.replace(/&#(\d+);/g, (m, n) => String.fromCodePoint(+n)).replace(/&([a-z]+);/gi, (m, n) => ent[n.toLowerCase()] || m);
const plain = h => dec(String(h || '').replace(/<(iframe|script|style)[\s\S]*?<\/\1>/gi, ' ').replace(/<!--[\s\S]*?-->/g, ' ').replace(/<br\s*\/?>|<\/?(p|li|ul|ol|div|h\d|summary|details|section)[^>]*>/gi, '\n').replace(/<[^>]+>/g, ''));
const norm = s => dec(s).toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '');
const IGN = /^(map|photos|itinerary|price includes|price excludes|overview|tour details|map to mount korab|photos from mount korab|highlights of the itinerary)$/i;   // tituj seksionesh, të riemërtuar
const LBL = /^(stop at|pass by)\s*:?\s*$/i;   // etiketa pa përmbajtje → zëvendësohen nga rrethi "Stop N"
const PILOT = 6457;   // included/excluded + hyrja nga template-i i miratuar
let bad = 0;
for (const t of all) {
  const f = path.join(ROOT, `blocks/tour-${t.id}.html`);
  if (!fs.existsSync(f)) { console.log('PA BLLOK', t.id); bad++; continue; }
  const raw = fs.readFileSync(f, 'utf8'), hay = norm(plain(raw));
  const parts = [];
  (function walk(items) {
    for (const it of items || []) {
      const v = it.value || {};
      if (it.type === 'title' && v.title && !IGN.test(plain(v.title).trim())) parts.push(v.title.replace(/^Aditional/i, 'Additional'));
      if (it.type === 'text-box') parts.push(v.content);
      if (it.type === 'icon-list') for (const x of v.tabs || []) parts.push(x.title || x.caption);
      if (it.type === 'toggle-box') for (const x of v.tabs || []) parts.push(x['head-text'], x.title, x.content);
      if (it.items) walk(it.items);
    }
  })(t.pb);
  parts.push(t.excerpt);
  const frag = parts.flatMap(p => plain(p).split('\n')).map(s => s.trim()).filter(s => norm(s).length > 2 && !LBL.test(s));
  const miss = [...new Set(frag.filter(s => !hay.includes(norm(s))))];
  const imgs = [...raw.matchAll(/(?:src|srcset)="([^"]+)"/g)].flatMap(m => m[1].split(',').map(x => x.trim().split(' ')[0])).filter(u => u.includes('/tg-img/'));
  const noimg = imgs.filter(u => !fs.existsSync(path.join(ROOT, 'assets', u.replace('/wp-content/uploads/', ''))));
  const gal = new Set((raw.match(/tg-tour__lb-list[\s\S]*?<\/dialog>/) || [''])[0].match(/<figure>/g) || []).size;
  const h1 = (raw.match(/<h1/g) || []).length, old = (raw.match(/feel-albania\.com/g) || []).length;
  if ((miss.length && t.id !== PILOT) || noimg.length || h1 !== 1) { bad++; console.log("  ^ PROBLEM", t.id, noimg.slice(0, 3)); }
  console.log(`${t.id} copëza ${frag.length} mungojnë ${miss.length} | foto pa skedar ${noimg.length} | h1 ${h1} | domeni i vjetër ${old}`);
  miss.forEach(m => console.log('    -', m.slice(0, 160)));
}
console.log(bad ? `PROBLEME: ${bad}` : 'OK: mungojnë 0');
