/* ZERO HUMBJE — a është çdo copë teksti e faqes origjinale brenda bllokut tonë?
     node tools/zero-loss.js <URL-ose-skedar-origjinal.html> <bllok> [--dump]
   1) Nxjerr nga origjinali çdo h1–h6 / p / li / td / figcaption / blockquote të përmbajtjes (Divi: #main-content / .et_pb_section;
      tjetër: <main> ose <body>), me EXTRACTOR ME THELLËSI DIV-ESH (jo regex non-greedy: `et_pb_text_inner">(.*?)</div>`
      ndalon te </div> i parë i brendshëm dhe HUMBET tekstin pas tij).
   2) Heq dublikatat (modulet responsive të Divi kapin të njëjtin paragraf 2–3 herë).
   3) Për çdo copë: e gjetur nëse fraza e normalizuar është te blloku, ose (copat e gjata) ≥ 80% e fjalëve janë atje.
   Raporton ✗ për çdo copë që mungon. Mungesat e qëllimshme (tekst i shabllonit, butona sociale…) shënohen nga ti në raport.
   --dump: shkruan copat e origjinalit te tools/zero-loss/<bllok>.txt (inventari për raportin para punës). */
const fs = require('fs'), path = require('path');
const C = require('./kit.config');
const [src, block, flag] = process.argv.slice(2);
if (!src || !block) { console.log('Përdorimi: node tools/zero-loss.js <URL|skedar.html> <bllok> [--dump]'); process.exit(1); }

const norm = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/&[a-z]+;|&#\d+;/g, ' ').replace(/[^a-z0-9€$%]+/g, ' ').trim();
const decode = s => s.replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&#8217;|&rsquo;/g, '’').replace(/&#8211;|&ndash;/g, '–').replace(/&#8220;|&#8221;/g, '"').replace(/&quot;/g, '"').replace(/&#039;/g, "'");
const text = s => decode(s.replace(/<br\s*\/?>/gi, ' ').replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();

/* elementi i plotë që fillon në pozicionin i (numëron thellësinë e etiketës me të njëjtin emër) */
function balanced(h, i) {
  const tag = h.slice(i + 1).match(/^[a-zA-Z0-9]+/)[0].toLowerCase();
  const re = new RegExp(`<(/?)${tag}\\b[^>]*>`, 'gi'); re.lastIndex = i;
  let d = 0, m;
  while ((m = re.exec(h))) { if (m[1]) { if (--d === 0) return h.slice(i, re.lastIndex); } else if (!/\/>$/.test(m[0])) d++; }
  return h.slice(i);
}
function contentRoot(h) {
  h = h.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<!--[\s\S]*?-->|<noscript[\s\S]*?<\/noscript>/gi, ' ');
  for (const sel of [/<div[^>]+id="main-content"/i, /<main\b/i, /<article\b/i, /<body\b/i]) {
    const m = h.match(sel); if (m) return balanced(h, m.index);
  }
  return h;
}
function items(html) {
  const root = contentRoot(html)
    .replace(/<(header|footer|nav)\b[\s\S]*?<\/\1>/gi, ' ');           // menu/footer s'janë përmbajtje e faqes
  const out = [], seen = new Set();
  /* elementet bllok: merr vetëm ato pa elemente të tjera bllok brenda (gjethet) */
  const re = /<(h[1-6]|p|li|td|th|figcaption|blockquote|dt|dd)\b[^>]*>/gi; let m;
  while ((m = re.exec(root))) {
    const el = balanced(root, m.index);
    if (/<(p|li|h[1-6]|blockquote|td)\b/i.test(el.slice(m[0].length)) && !/^<(li|td|th|blockquote|dd)/i.test(m[0])) continue;
    const t = text(el); if (t.length < 2) continue;
    const k = norm(t); if (!k || seen.has(k)) continue;                  // dedupe responsive
    seen.add(k); out.push(m[1].toLowerCase() + ': ' + t);
  }
  return out;
}

(async () => {
  const html = /^https?:/.test(src) ? await (await fetch(src)).text() : fs.readFileSync(src, 'utf8');
  const list = items(html);
  if (flag === '--dump') {
    const d = path.join(__dirname, 'zero-loss'); fs.mkdirSync(d, { recursive: true });
    fs.writeFileSync(path.join(d, block + '.txt'), list.join('\n'));
  }
  const B = fs.readFileSync(path.join(C.BLOCKS_DIR, block + '.html'), 'utf8').replace(/<style[\s\S]*?<\/style>|<script[\s\S]*?<\/script>/g, ' ');
  const bt = ' ' + norm(decode(B.replace(/<[^>]+>/g, ' '))) + ' ', bw = new Set(bt.split(' '));
  let miss = 0;
  for (const l of list) {
    const t = l.replace(/^\w+: /, ''), phrase = norm(t);
    const w = phrase.split(' ').filter(x => x.length > 2 || /^\d+$/.test(x));
    if (!w.length) continue;
    const ok = bt.includes(' ' + phrase + ' ') || (w.length > 4 && w.filter(x => bw.has(x)).length / w.length >= 0.8) || (w.length <= 4 && w.every(x => bw.has(x)));
    if (!ok) { miss++; console.log('  ✗', l.slice(0, 170)); }
  }
  console.log(`${block}: ${list.length} copë në origjinal · mungojnë ${miss}`);
})();
