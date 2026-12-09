// Nxjerr imazhet JPEG nga PDF-të e template-it dhe numëron ngjyrat e sheshta (zona njëngjyrëshe).
// node pdf-palette.js <dosja-dalje> <pdf> [<pdf>...]
const fs = require('fs'), path = require('path'), sharp = require('sharp');
const [out, ...pdfs] = process.argv.slice(2);
fs.mkdirSync(out, { recursive: true });
(async () => {
  const buckets = {};
  for (const f of pdfs) {
    const buf = fs.readFileSync(f), s = buf.toString('latin1');
    let n = 0;
    for (const m of s.matchAll(/\/Subtype\s*\/Image[\s\S]*?\/Filter\s*\/DCTDecode[\s\S]*?>>\s*stream\r?\n/g)) {
      const st = m.index + m[0].length, end = s.indexOf('endstream', st);
      const jpg = buf.subarray(st, end);
      const name = path.join(out, path.basename(f, '.pdf').replace(/[^A-Za-z0-9]+/g, '-') + '-' + (++n) + '.jpg');
      fs.writeFileSync(name, jpg);
      const { data, info } = await sharp(jpg).resize({ width: 900 }).raw().toBuffer({ resolveWithObject: true });
      const W = info.width, H = info.height, C = info.channels;
      // vetëm pikselë ku fqinjët 2px majtas/djathtas/lart/poshtë janë pothuajse të njëjtë (zonë e sheshtë)
      for (let y = 2; y < H - 2; y += 2) for (let x = 2; x < W - 2; x += 2) {
        const i = (y * W + x) * C, px = [data[i], data[i + 1], data[i + 2]];
        let flat = true;
        for (const [dx, dy] of [[2, 0], [-2, 0], [0, 2], [0, -2]]) {
          const j = ((y + dy) * W + (x + dx)) * C;
          if (Math.abs(data[j] - px[0]) + Math.abs(data[j + 1] - px[1]) + Math.abs(data[j + 2] - px[2]) > 6) { flat = false; break; }
        }
        if (!flat) continue;
        const k = px.map(v => v >> 3).join(',');
        (buckets[k] = buckets[k] || { n: 0, r: [], g: [], b: [] }).n++;
        const b = buckets[k]; if (b.r.length < 400) { b.r.push(px[0]); b.g.push(px[1]); b.b.push(px[2]); }
      }
    }
  }
  const med = a => a.slice().sort((x, y) => x - y)[a.length >> 1];
  const rows = Object.values(buckets).map(b => ({ n: b.n, hex: '#' + [med(b.r), med(b.g), med(b.b)].map(v => v.toString(16).padStart(2, '0')).join('') }));
  rows.sort((a, b) => b.n - a.n);
  // bashko ngjyrat shumë të afërta
  const seen = [];
  for (const r of rows) {
    const c = [1, 3, 5].map(i => parseInt(r.hex.slice(i, i + 2), 16));
    const hit = seen.find(s => Math.abs(s.c[0] - c[0]) + Math.abs(s.c[1] - c[1]) + Math.abs(s.c[2] - c[2]) < 18);
    if (hit) hit.n += r.n; else seen.push({ ...r, c });
  }
  for (const s of seen.sort((a, b) => b.n - a.n).slice(0, 25)) console.log(s.hex, s.n);
})();
