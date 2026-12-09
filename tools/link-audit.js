/* Auditi i lidhjeve të TË GJITHA blloqeve: çdo href/src + lidhjet në JS (link:/url:/img:) zgjidhen ndaj URL-së reale
   të faqes (manifest.json) dhe kontrollohen te BASE pa ndjekur ridrejtimet (301 = lidhje që duhet përditësuar).
   node tools/link-audit.js   -> printon problemet + tools/link-audit.json
   (bllok pa hyrje te manifesti = s'kontrollohet; shtoje atje sapo të montohet) */
const fs = require('fs'), path = require('path');
const C = require('./kit.config');
const pages = JSON.parse(fs.readFileSync(C.MANIFEST, 'utf8'));
const refs = new Map();
for (const [file, u] of Object.entries(pages)) {
  const f = path.join(C.BLOCKS_DIR, file + '.html'); if (!fs.existsSync(f)) continue;
  const h = fs.readFileSync(f, 'utf8').replace(/<!--[\s\S]*?-->/g, '');
  const found = new Set();
  for (const m of h.matchAll(/\s(?:href|src)="([^"#]+)"/g)) found.add(m[1]);
  for (const m of h.matchAll(/\s(?:srcset)="([^"]+)"/g)) m[1].split(',').forEach(x => found.add(x.trim().split(/\s+/)[0]));
  for (const m of h.matchAll(/\b(?:link|url|img)\s*:\s*'([^']+)'/g)) found.add(m[1]);
  for (let r of found) {
    r = r.replace(/&amp;/g, '&');
    if (/^(tel:|mailto:|javascript:|data:)/.test(r) || r.includes('${') || /' *\+|\+ *'/.test(r)) continue;
    let abs; try { abs = new URL(r, C.BASE + u).href; } catch (e) { continue; }
    if (!abs.startsWith(C.BASE + '/')) continue;           // vetëm të brendshmet
    abs = abs.split('#')[0];
    if (!refs.has(abs)) refs.set(abs, new Set());
    refs.get(abs).add(file);
  }
}
(async () => {
  const urls = [...refs.keys()], res = {}; let i = 0;
  async function worker() {
    while (i < urls.length) {
      const u = urls[i++];
      try {
        let r = await fetch(u, { method: 'HEAD', redirect: 'manual' });
        if (r.status === 405 || r.status === 403) r = await fetch(u, { redirect: 'manual' });
        res[u] = { s: r.status, loc: r.headers.get('location') || '' };
      } catch (e) { res[u] = { s: 0, loc: String(e.message || e) }; }
      await new Promise(r => setTimeout(r, 60));   // i butë me serverin (disa hostime bllokojnë IP-në për kërkesa të shpejta)
    }
  }
  await Promise.all(Array.from({ length: 6 }, worker));
  const bad = urls.filter(u => res[u].s !== 200).map(u => ({ u: u.replace(C.BASE, ''), ...res[u], loc: res[u].loc.replace(C.BASE, ''), from: [...refs.get(u)] }));
  const pend = bad.filter(b => C.PENDING.includes(b.u)), real = bad.filter(b => !C.PENDING.includes(b.u));
  console.log(`Blloqe: ${Object.keys(pages).length} · URL të brendshme: ${urls.length} · jo-200: ${bad.length} (${pend.length} = faqe që presin krijimin)`);
  for (const b of real.sort((a, b) => a.s - b.s || a.u.localeCompare(b.u))) console.log(`  ${b.s} ${b.u}${b.loc ? '  -> ' + b.loc : ''}\n        nga: ${b.from.join(', ')}`);
  fs.writeFileSync(path.join(__dirname, 'link-audit.json'), JSON.stringify({ bad, pending: pend }, null, 1));
})();
