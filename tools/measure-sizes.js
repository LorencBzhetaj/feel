/* Mat gjerësinë REALE të çdo <img> me srcset tg-img në 18 gjerësi ekrani -> tools/sizes-map.json ("sizes" e saktë).
   Çelësi = klasa e <img> + 3 klasat paraardhëse "tg-x__y" (i njëjti llogaritet te build-perf.js nga HTML-ja).
     node tools/measure-sizes.js                 të gjitha faqet e manifestit te BASE
     node tools/measure-sizes.js --only a,b      vetëm faqet e blloqeve a,b (pas ngarkimit të tyre)
     node tools/measure-sizes.js --url <URL>     një URL çfarëdo (p.sh. preview lokal i një blloku të ri)
     node tools/measure-sizes.js --from-raw      rillogarit sizes-map.json pa matur
   Rendi për një bllok të ri: build-perf (WebP) -> ngarko/preview -> measure-sizes -> build-perf (sizes të sakta).
   sizes-raw.json ruan MAKSIMUMIN e çdo çelësi: kur ndryshon struktura e një blloku, fshi çelësat e vjetër. */
const pc = require('puppeteer-core');
const fs = require('fs'), path = require('path');
const C = require('./kit.config');
const W = [320, 360, 375, 390, 414, 430, 480, 540, 600, 640, 700, 800, 900, 1024, 1100, 1280, 1440, 1920];
const RAW = path.join(__dirname, 'sizes-raw.json'), OUT = path.join(__dirname, 'sizes-map.json');
const RE_SRC = 'tg-img/';

async function measure(br, url) {
  const p = await br.newPage();
  await p.setRequestInterception(true);
  p.on('request', r => ['image', 'media', 'font'].includes(r.resourceType()) ? r.abort() : r.continue());
  await p.setViewport({ width: 390, height: 900 });
  try { await p.goto(url, { waitUntil: 'networkidle2', timeout: 60000 }); } catch (e) { await p.close(); return { url, err: e.message }; }
  const res = {};
  for (const w of W) {
    await p.setViewport({ width: w, height: 900 });
    await new Promise(r => setTimeout(r, 350));
    const m = await p.evaluate(src => {
      const RE = /^tg-[a-z0-9]+__[a-z0-9-]+$/;
      return [...document.images].filter(i => (i.getAttribute('srcset') || '').includes(src)).map(i => {
        let a = i.parentElement; const anc = [];
        while (a && anc.length < 3) { const c = [...a.classList].find(c => RE.test(c)); if (c) anc.push(c); a = a.parentElement; }
        const own = (i.getAttribute('class') || '').trim().split(/\s+/).filter(c => c !== 'tg-nat')[0] || '';
        return [own + '|' + anc.join('<'), Math.round(i.getBoundingClientRect().width)];
      });
    }, RE_SRC);
    for (const [k, px] of m) { if (!px) continue; (res[k] = res[k] || {})[w] = Math.max(res[k][w] || 0, px); }
  }
  await p.close();
  return { url, res };
}

/* pikat e njëpasnjëshme me gjerësi të ngjashme -> një segment (px kur s'ndryshon, vw e rrumbullakuar lart);
   mes dy matjeve fiton segmenti që jep foton MË TË MADHE -> asnjëherë foto më e vogël se ç'duhet */
function toSizes(v) {
  const pts = W.filter(w => v[w]).map(w => ({ w, px: v[w] }));
  if (pts.length < W.length) return null;   // s'u pa në çdo gjerësi (e fshehur diku) -> vlera e përgjithshme
  const groups = [];
  for (const p of pts) {
    const g = groups[groups.length - 1];
    if (g) {
      const px = g.pts.map(x => x.px).concat(p.px), rt = g.pts.map(x => x.px / x.w).concat(p.px / p.w);
      if (Math.max(...px) - Math.min(...px) <= 4 || Math.max(...rt) - Math.min(...rt) <= 0.04) { g.pts.push(p); continue; }
    }
    groups.push({ pts: [p] });
  }
  for (const g of groups) {
    const px = g.pts.map(x => x.px);
    g.fixed = Math.max(...px) - Math.min(...px) <= 4;
    g.val = g.fixed ? Math.max(...px) : Math.min(100, Math.ceil(Math.max(...g.pts.map(x => x.px / x.w)) * 100 + 1));
    g.expr = g.val + (g.fixed ? 'px' : 'vw');
    g.at = x => g.fixed ? g.val : g.val * x / 100;
  }
  const parts = [];
  for (let i = 0; i < groups.length; i++) {
    const g = groups[i], h = groups[i + 1];
    if (!h) { parts.push(g.expr); break; }
    const last = g.pts[g.pts.length - 1].w, first = h.pts[0].w, mid = (last + first) / 2;
    parts.push(`(max-width: ${g.at(mid) >= h.at(mid) ? first - 1 : last}px) ${g.expr}`);
  }
  const out = [];
  for (const p of parts) {
    const e = p.replace(/^\(max-width: \d+px\) /, ''), prev = out[out.length - 1];
    if (prev && prev.replace(/^\(max-width: \d+px\) /, '') === e) out[out.length - 1] = p; else out.push(p);
  }
  return out.join(', ');
}
function save(all) {
  fs.writeFileSync(RAW, JSON.stringify(all, null, 1));
  const map = {}; for (const [k, v] of Object.entries(all)) { const s = toSizes(v); if (s) map[k] = s; }
  fs.writeFileSync(OUT, JSON.stringify(map, null, 1));
  console.log(`Çelësa: ${Object.keys(all).length}, me sizes: ${Object.keys(map).length}`);
}

(async () => {
  const arg = process.argv[2];
  const all = fs.existsSync(RAW) ? JSON.parse(fs.readFileSync(RAW, 'utf8')) : {};
  if (arg === '--from-raw') return save(all);
  const man = fs.existsSync(C.MANIFEST) ? JSON.parse(fs.readFileSync(C.MANIFEST, 'utf8')) : {};
  let urls;
  if (arg === '--url') urls = [process.argv[3]];
  else if (arg === '--only') urls = process.argv[3].split(',').map(b => { if (!man[b]) throw new Error('s\'është te manifesti: ' + b); return C.BASE + man[b]; });
  else urls = [...new Set(Object.values(man))].map(u => C.BASE + u);
  const br = await pc.launch({ executablePath: C.CHROME, headless: 'new' });
  const errs = [], queue = urls.slice(); let i = 0;
  await Promise.all([0, 1, 2, 3].map(async () => {
    while (queue.length) {
      const u = queue.shift(); i++;
      let r; try { r = await measure(br, u); } catch (e) { r = { url: u, err: String(e.message).slice(0, 120) }; }
      if (r.err) { errs.push(u + ' ' + r.err); continue; }
      for (const [k, v] of Object.entries(r.res)) { all[k] = all[k] || {}; for (const [w, px] of Object.entries(v)) all[k][w] = Math.max(all[k][w] || 0, px); }
      if (i % 25 === 0) console.log(i + '/' + urls.length);
    }
  }));
  await br.close();
  console.log(`Faqe: ${urls.length}, gabime: ${errs.length}${errs.length ? '\n  ' + errs.join('\n  ') : ''}`);
  save(all);
})();
