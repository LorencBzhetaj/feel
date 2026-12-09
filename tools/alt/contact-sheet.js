/* Fletë kontakti (3×3) për të PARË fotot para se të shkruash alt-et.
     node tools/alt/contact-sheet.js inv.json [dosja-dalëse]
   Shkarkon miniaturat (fusha "thumb" e alt-inv.php, një herë për foto) -> sheet0.jpg, sheet1.jpg … me ID-në e fotos sipër.
   URL me shkronja jo-ASCII kodohen me encodeURI (përndryshe serveri kthen HTML në vend të fotos). */
const fs = require('fs'), path = require('path'), sharp = require('sharp');
const [inv, outDir = path.join(path.dirname(inv || '.'), 'sheets')] = process.argv.slice(2);
if (!inv) { console.log('node tools/alt/contact-sheet.js inv.json [dosja]'); process.exit(1); }
(async () => {
  const rows = JSON.parse(fs.readFileSync(inv, 'utf8')).filter(r => r.t && r.thumb);
  const seen = new Set(), items = rows.filter(r => !seen.has(r.t) && seen.add(r.t));
  const img = path.join(outDir, 'img'); fs.mkdirSync(img, { recursive: true });
  for (const r of items) {
    const f = path.join(img, r.t + '.jpg'); if (fs.existsSync(f)) continue;
    const res = await fetch(encodeURI(decodeURI(r.thumb)));
    if (!res.ok || !/^image\//.test(res.headers.get('content-type') || '')) { console.log('s\'u shkarkua', r.t, res.status); continue; }
    await sharp(Buffer.from(await res.arrayBuffer())).jpeg({ quality: 85 }).toFile(f);
  }
  const ids = items.map(r => r.t).filter(t => fs.existsSync(path.join(img, t + '.jpg')));
  const W = 420, H = 300;
  for (let s = 0; s * 9 < ids.length; s++) {
    const part = ids.slice(s * 9, s * 9 + 9), comp = [];
    for (let i = 0; i < part.length; i++) {
      comp.push({ input: await sharp(path.join(img, part[i] + '.jpg')).resize(W, H - 30, { fit: 'contain', background: '#fff' }).toBuffer(), left: (i % 3) * W, top: Math.floor(i / 3) * H + 30 });
      comp.push({ input: Buffer.from(`<svg width="${W}" height="30"><text x="8" y="22" font-size="22" font-family="Arial" font-weight="bold">${part[i]}</text></svg>`), left: (i % 3) * W, top: Math.floor(i / 3) * H });
    }
    await sharp({ create: { width: W * 3, height: H * 3, channels: 3, background: '#fff' } }).composite(comp).jpeg({ quality: 80 }).toFile(path.join(outDir, 'sheet' + s + '.jpg'));
  }
  console.log(`${ids.length} foto -> ${Math.ceil(ids.length / 9)} fletë te ${outDir}`);
})();
