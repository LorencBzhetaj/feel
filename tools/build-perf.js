/* PERFORMANCA e blloqeve — WebP + srcset/sizes + hero me përparësi + Leaflet i vonuar.
   node tools/build-perf.js <bllok1> [bllok2 …]     |  node tools/build-perf.js --all
   1) Për çdo <img src="…wp-content/uploads/…jpg|png"> krijon WebP (WIDTHS, ≤ gjerësia origjinale) te IMG_OUT/<shtegu>-<w>.webp
      dhe i jep <img> srcset + sizes + width/height. src mbetet origjinali (rezervë). Origjinalet s'preken.
      Hero (img i parë me klasë "hero") -> fetchpriority="high" pa lazy; të tjerat loading="lazy" decoding="async".
   2) Leaflet (unpkg, me SRI) ngarkohet vetëm kur harta afrohet (modeli init() + readyState; i panjohur = i paprekur).
   3) "sizes" të matura nga measure-sizes.js (tools/sizes-map.json), çelësi = klasa e img + 3 paraardhës tg-x__y.
   Idempotent: lexon gjithmonë nga PERF_BACKUP/<bllok>.html (krijohet herën e parë nga blloku aktual).
   KUJDES: kur ndryshon një bllok me gjenerator, KOPJOJE te PERF_BACKUP para se të rindërtosh perf-in.
   Emrat e WebP-ve = VETËM ASCII (unzip-i në server prish ç/–/’ -> 404). */
const fs = require('fs'), path = require('path'), sharp = require('sharp');
const C = require('./kit.config');
const SRC = path.join(__dirname, '.cache-orig');
const SIZES_MAP = (() => { try { return JSON.parse(fs.readFileSync(path.join(__dirname, 'sizes-map.json'), 'utf8')); } catch (e) { return {}; } })();
const VOID = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr', 'param']);
const KEY_RE = /^tg-[a-z0-9]+__[a-z0-9-]+$/;

/* për çdo <img> (pozicioni) -> çelësi "klasa|paraardhës1<paraardhës2<paraardhës3" (i njëjti si te measure-sizes) */
function imgKeys(h) {
  const keys = new Map(), stack = [];
  const tok = /<!--[\s\S]*?-->|<(script|style)\b[^>]*>[\s\S]*?<\/\1\s*>|<(\/?)([a-zA-Z][a-zA-Z0-9-]*)\b([^>]*)>/g;
  let m;
  while ((m = tok.exec(h))) {
    if (!m[3]) continue;
    const name = m[3].toLowerCase(), cls = ((m[4].match(/\sclass=["']([^"']*)["']/) || [])[1] || '').trim().split(/\s+/).filter(Boolean);
    if (m[2]) { const i = stack.map(x => x.name).lastIndexOf(name); if (i > -1) stack.length = i; continue; }
    if (name === 'img') {
      const anc = [];
      for (let i = stack.length - 1; i >= 0 && anc.length < 3; i--) { const c = stack[i].cls.find(c => KEY_RE.test(c)); if (c) anc.push(c); }
      keys.set(m.index, (cls.filter(c => c !== 'tg-nat')[0] || '') + '|' + anc.join('<'));
      continue;
    }
    if (VOID.has(name) || /\/\s*$/.test(m[4])) continue;
    stack.push({ name, cls });
  }
  return keys;
}
const LEAF_CSS = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css', LEAF_CSS_SRI = 'sha256-p4NxAoJBhIIN+hmNHrzRCf9tD/miZyoHS5obTRR9BMY=';
const LEAF_JS = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js', LEAF_JS_SRI = 'sha256-20nQCchB9co0qIjJZRGuk2/Z9VM+kNiyxNV1lvTlZBo=';
const IMG_RE = /src="((?:\.\.\/)*)(wp-content\/uploads\/[^"]+\.(?:jpe?g|png))"/i;
const ascii = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[’‘']/g, '').replace(/[^\x20-\x7E]/g, '-');

async function getOrig(rel) {
  const f = path.join(SRC, rel.replace(/\//g, '_'));
  if (!fs.existsSync(f)) {
    /* foto merret nga ORIGIN (live); nëse s'është atje (foto e re e ngarkuar vetëm te testi) -> BASE */
    let r = await fetch(C.ORIGIN + '/' + rel);
    if (r.status !== 200) r = await fetch(C.BASE + '/' + rel);
    if (r.status !== 200) throw new Error(r.status + ' ' + rel);
    fs.mkdirSync(SRC, { recursive: true }); fs.writeFileSync(f, Buffer.from(await r.arrayBuffer()));
  }
  return f;
}
const stats = { imgs: 0, origKB: 0, webpKB: 0, mapped: 0, unmapped: 0 };
async function variants(rel, cap) {
  const file = await getOrig(rel);
  const { width: W, height: H } = await sharp(file).metadata();
  const top = Math.min(W, cap);
  const ws = [...new Set([...C.WIDTHS.filter(w => w < top), top])].sort((a, b) => a - b);
  const relNoExt = ascii(decodeURIComponent(rel).replace(/^wp-content\/uploads\//, '').replace(/\.(jpe?g|png)$/i, ''));
  const out = [];
  for (const w of ws) {
    const o = path.join(C.IMG_OUT, relNoExt + '-' + w + '.webp');
    if (!fs.existsSync(o)) { fs.mkdirSync(path.dirname(o), { recursive: true }); await sharp(file).rotate().resize({ width: w, withoutEnlargement: true }).webp({ quality: 72 }).toFile(o); }
    out.push({ w, url: 'wp-content/uploads/tg-img/' + encodeURI(relNoExt) + '-' + w + '.webp', kb: fs.statSync(o).size / 1024 });
  }
  stats.imgs++; stats.origKB += fs.statSync(file).size / 1024; stats.webpKB += (out.find(v => v.w === 960) || out[out.length - 1]).kb;
  return { W, H, out };
}

function lazyLeaflet(h) {
  if (!/<script src="https:\/\/unpkg\.com\/leaflet@1\.9\.4\/dist\/leaflet\.js"/.test(h) || /tgLeafletLoad/.test(h)) return { h, n: 0 };
  const orig = h;
  h = h.replace(/<link rel="stylesheet" href="https:\/\/unpkg\.com\/leaflet@1\.9\.4\/dist\/leaflet\.css"[^>]*>\s*/g, '');
  h = h.replace(/<script src="https:\/\/unpkg\.com\/leaflet@1\.9\.4\/dist\/leaflet\.js"[^>]*><\/script>\s*/g, '');
  const loader = `/* Leaflet ngarkohet vetëm kur harta afrohet */
window.tgLeafletLoad = window.tgLeafletLoad || function () {
  if (window.L || document.querySelector('script[data-tg-leaflet]')) return;
  var c = document.createElement('link'); c.rel = 'stylesheet'; c.href = '${LEAF_CSS}'; c.integrity = '${LEAF_CSS_SRI}'; c.crossOrigin = 'anonymous'; document.head.appendChild(c);
  var s = document.createElement('script'); s.src = '${LEAF_JS}'; s.integrity = '${LEAF_JS_SRI}'; s.crossOrigin = 'anonymous'; s.setAttribute('data-tg-leaflet', '1'); document.head.appendChild(s);
};
window.tgWhenNear = window.tgWhenNear || function (el, fn) {
  if (!el || !('IntersectionObserver' in window)) { window.tgLeafletLoad(); fn(); return; }
  var io = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { io.disconnect(); window.tgLeafletLoad(); fn(); } }, { rootMargin: '400px 0px' });
  io.observe(el);
};`;
  let n = 0;
  /* modeli i pritur: (function(){ … var el = document.getElementById('X'); … if (!window.L) {…pret…} … DOMContentLoaded/init })() */
  h = h.replace(/<script>\s*\(function \(\) \{([\s\S]*?)var el = document\.getElementById\('([^']+)'\);([\s\S]*?)if \(document\.readyState === 'loading'\) \{ document\.addEventListener\('DOMContentLoaded', init\); \} else \{ init\(\); \}/g,
    (m, a, id, b) => { n++; return `<script>\n${loader}\n(function () {${a}var el = document.getElementById('${id}');${b}tgWhenNear(document.getElementById('${id}'), init);`; });
  if (!n || !/if ?\(!window\.L\)/.test(h)) return { h: orig, n: 0, unknown: true };
  return { h, n };
}

async function transform(h) {
  let heroDone = false, n = 0;
  const keys = imgKeys(h);
  for (const { tag, key } of [...h.matchAll(/<img\b[^>]*>/g)].map(m => ({ tag: m[0], key: keys.get(m.index) }))) {
    const m = tag.match(IMG_RE);
    if (!m || /srcset=/.test(tag)) continue;
    const isHero = !heroDone && /class="[^"]*hero[^"]*"/.test(tag);
    const full = isHero || /hero|__bg|cta-bg/.test(tag);
    const { W, H, out } = await variants(m[2], full ? C.FULL_MAX : C.CARD_MAX);
    if (isHero) heroDone = true;
    const measured = key && SIZES_MAP[key];
    const sizes = measured || (full ? '100vw' : '(max-width: 640px) 92vw, (max-width: 1100px) 46vw, 420px');
    if (measured) stats.mapped++; else stats.unmapped++;
    let t = tag.replace(/\s*\/?>$/, '').replace(/\s(width|height|loading|decoding|fetchpriority)="[^"]*"/g, '');
    t += ` srcset="${out.map(v => m[1] + v.url + ' ' + v.w + 'w').join(', ')}" sizes="${sizes}" width="${W}" height="${H}"`
      + (isHero ? ' fetchpriority="high" decoding="async"' : ' loading="lazy" decoding="async"') + '>';
    h = h.replace(tag, t); n++;
  }
  const L = lazyLeaflet(h);
  return { h: L.h, n, maps: L.n, heroDone, mapUnknown: !!L.unknown };
}
module.exports = { transform, imgKeys, stats };

if (require.main === module) (async () => {
  const all = process.argv[2] === '--all';
  const skip = new Set(C.GLOBAL_BLOCKS);
  const blocks = all ? fs.readdirSync(C.BLOCKS_DIR).filter(f => f.endsWith('.html') && !f.startsWith('_')).map(f => f.slice(0, -5)).filter(b => !skip.has(b))
    : process.argv.slice(2);
  if (!blocks.length) { console.log('Përdorimi: node tools/build-perf.js <bllok …> | --all'); process.exit(1); }
  fs.mkdirSync(C.PERF_BACKUP, { recursive: true });
  const sum = { blocks: 0, img: 0, maps: 0, hero: 0, unknown: [], errors: [] };
  for (const b of blocks) {
    const f = path.join(C.BLOCKS_DIR, b + '.html'), bk = path.join(C.PERF_BACKUP, b + '.html');
    try {
      if (!fs.existsSync(bk)) fs.copyFileSync(f, bk);
      const r = await transform(fs.readFileSync(bk, 'utf8'));
      if (r.n || r.maps || (!all && r.h !== fs.readFileSync(f, 'utf8'))) fs.writeFileSync(f, r.h);
      sum.blocks++; sum.img += r.n; sum.maps += r.maps; if (r.heroDone) sum.hero++; if (r.mapUnknown) sum.unknown.push(b);
      if (!all) console.log(`${b}: ${r.n} foto me WebP${r.heroDone ? ' (hero me përparësi)' : ''}${r.maps ? ` · ${r.maps} hartë e vonuar` : ''}`);
    } catch (e) { sum.errors.push(b + ': ' + e.message); }
  }
  console.log(`Blloqe: ${sum.blocks} · <img> me WebP: ${sum.img} · hero: ${sum.hero} · harta të vonuara: ${sum.maps}`);
  console.log(`Harta me model të panjohur (të paprekura): ${sum.unknown.join(', ') || 'asnjë'}`);
  console.log(`Gabime: ${sum.errors.length ? '\n  ' + sum.errors.join('\n  ') : 'asnjë'}`);
  console.log(`Foto unike: ${stats.imgs} · origjinale ${Math.round(stats.origKB)} KB -> WebP 960 ${Math.round(stats.webpKB)} KB · sizes të matura ${stats.mapped} / të përgjithshme ${stats.unmapped}`);
})().catch(e => { console.error('GABIM', e.message); process.exit(1); });
