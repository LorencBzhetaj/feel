/* WebP për fotot e Media Library që dalin realisht në faqe (postet, modulet Divi, faqet e vjetra) — për tg-media.php.
     node tools/media-webp.js crawl   -> tools/media-list.json  (çdo post/faqe nga REST + faqet e manifestit; foto jashtë tg-img,
                                         jashtë <meta>/JSON-LD/href)
     node tools/media-webp.js build   -> IMG_OUT/m/<shtegu>.<ext>.webp + plugin/tg-blocks/tg-media-webp.php (harta)
   Mbahet vetëm WebP që del ≥10% më e vogël. Emra VETËM ASCII. Pas build: ngarko tg-img/m/ + tg-media-webp.php.
   Polylang: REST pranon ?lang=<kodi>; pa Polylang parametri injorohet.
   Pse jo .htaccess me "Accept: image/webp": Cloudflare (plani falas) s'respekton Vary -> ruan një version për URL. */
const fs = require('fs'), path = require('path');
const C = require('./kit.config');
const LIST = path.join(__dirname, 'media-list.json');
const MAP = process.env.TG_MEDIA_MAP || path.join(C.ROOT, 'plugin', 'tg-blocks', 'tg-media-webp.php');
const LANGS = (process.env.TG_LANGS || 'en').split(',');
const ascii = p => p.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[’‘']/g, '').replace(/[^\x20-\x7E]/g, '-').replace(/ /g, '-');
const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

async function j(u) { try { const r = await fetch(u); return r.ok ? r.json() : []; } catch (e) { return []; } }
function extract(h) {
  h = h.replace(/<img\b[^>]*tg-img\/[^>]*>/g, '').replace(/<meta\b[^>]*>/g, '').replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/g, '').replace(/\shref=(["'])[^"']*\1/g, '');
  const host = new URL(C.BASE).origin, base = new URL(C.BASE).pathname.replace(/\/$/, '');
  const re = new RegExp(`(?:${esc(host)}${esc(base)}/|(?:\\.\\./)+|${esc(base)}/|/)wp-content/uploads/((?!tg-img/)[^"'\\s),<>]+?\\.(?:jpe?g|png))(?=["'\\s),<>?])`, 'gi');
  const set = new Set();
  for (const m of h.matchAll(re)) { try { set.add(decodeURIComponent(m[1])); } catch (e) { set.add(m[1]); } }
  return set;
}
async function crawl() {
  const pages = new Set(['/']);
  if (fs.existsSync(C.MANIFEST)) Object.values(JSON.parse(fs.readFileSync(C.MANIFEST, 'utf8'))).forEach(u => pages.add(u));
  for (const t of ['posts', 'pages']) for (const l of LANGS) for (let pg = 1; pg < 30; pg++) {
    const a = await j(`${C.BASE}/wp-json/wp/v2/${t}?per_page=100&page=${pg}&lang=${l}&_fields=link`);
    if (!Array.isArray(a) || !a.length) break;
    a.forEach(x => pages.add(x.link.replace(C.BASE, '')));
    if (a.length < 100) break;
  }
  console.log('faqe:', pages.size);
  const media = {}, list = [...pages]; let err = 0;
  await Promise.all([0, 1, 2, 3].map(async () => {
    while (list.length) {
      const u = list.shift();
      try { const r = await fetch(C.BASE + u); if (!r.ok) { err++; continue; } for (const p of extract(await r.text())) { media[p] = media[p] || { pages: 0 }; media[p].pages++; } }
      catch (e) { err++; }
      await new Promise(r => setTimeout(r, 80));
    }
  }));
  fs.writeFileSync(LIST, JSON.stringify(media, null, 1));
  console.log(`foto të Media Library: ${Object.keys(media).length} · gabime: ${err}`);
}
async function build() {
  const sharp = require('sharp');
  const SRC = path.join(__dirname, '.cache-media');
  fs.mkdirSync(SRC, { recursive: true });
  const map = {}; let a0 = 0, b0 = 0; const skipped = [], missing = [];
  for (const rel of Object.keys(JSON.parse(fs.readFileSync(LIST, 'utf8'))).sort()) {
    const f = path.join(SRC, rel.replace(/[\\/]/g, '_'));
    if (!fs.existsSync(f)) {
      const r = await fetch(C.BASE + '/wp-content/uploads/' + rel.split('/').map(encodeURIComponent).join('/'));
      if (r.status !== 200 || !/^image\//.test(r.headers.get('content-type') || '')) { missing.push(r.status + ' ' + rel); continue; }
      fs.writeFileSync(f, Buffer.from(await r.arrayBuffer()));
    }
    const outRel = 'm/' + ascii(rel) + '.webp', o = path.join(C.IMG_OUT, outRel);
    if (!fs.existsSync(o)) { fs.mkdirSync(path.dirname(o), { recursive: true }); await sharp(f).rotate().webp(/\.png$/i.test(rel) ? { quality: 85, alphaQuality: 100 } : { quality: 75 }).toFile(o); }
    const a = fs.statSync(f).size, b = fs.statSync(o).size;
    if (b > a * 0.9) { skipped.push(rel); fs.unlinkSync(o); continue; }
    map[rel] = outRel; a0 += a / 1024; b0 += b / 1024;
  }
  const q = s => s.replace(/\\/g, '\\\\').replace(/'/g, "\\'");
  fs.mkdirSync(path.dirname(MAP), { recursive: true });
  fs.writeFileSync(MAP, "<?php\n/* GJENERUAR nga tools/media-webp.js — mos e edito me dorë. */\nreturn array(\n" + Object.entries(map).map(([k, v]) => `\t'${q(k)}' => '${q(v)}',`).join('\n') + '\n);\n');
  console.log(`WebP: ${Object.keys(map).length} · ${Math.round(a0)} KB -> ${Math.round(b0)} KB · pa fitim: ${skipped.length} · mungojnë: ${missing.length}`);
}
(process.argv[2] === 'build' ? build() : process.argv[2] === 'crawl' ? crawl() : Promise.resolve(console.log('node tools/media-webp.js crawl|build'))).catch(e => { console.error(e); process.exit(1); });
