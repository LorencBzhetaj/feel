// <img> WebP me srcset për faqet (jo turet): burimi lokal → assets/tg-img/<dir>/<emri>-<w>.webp
const fs = require('fs'), path = require('path'), sharp = require('sharp');
const ROOT = path.resolve(__dirname, '../..');
const esc = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const baseName = src => path.basename(src).replace(/\.[^.]+$/, '').replace(/^\d{4}_\d{2}_/, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const used = {};   // dir/emri → burimi: dy foto të ndryshme me të njëjtin emër marrin -v2, -v3…
function outName(dir, src) { const b = baseName(src); let n = b, i = 2; while (used[dir + '/' + n] && used[dir + '/' + n] !== src) n = `${b}-v${i++}`; if (n !== b && !used[dir + '/' + n]) console.log('emër i dyfishtë:', dir, src, '→', n); used[dir + '/' + n] = src; return n; }
async function img(dir, src, { widths = [480, 800, 1200], sizes = '100vw', alt = '', cls = '', high = false } = {}) {
  const abs = path.join(ROOT, src), m = await sharp(abs).metadata(), out = path.join(ROOT, 'assets/tg-img', dir), b = outName(dir, src);
  fs.mkdirSync(out, { recursive: true });
  const ws = widths.filter(w => w <= m.width); if (!ws.length || (ws[ws.length - 1] < m.width && m.width < widths[widths.length - 1])) ws.push(m.width);
  for (const w of ws) { const f = path.join(out, `${b}-${w}.webp`); if (!fs.existsSync(f)) await sharp(abs).rotate().resize({ width: w }).webp({ quality: 78 }).toFile(f); }
  const u = w => `/wp-content/uploads/tg-img/${dir}/${b}-${w}.webp`, big = ws[ws.length - 1];
  return `<img${cls ? ` class="${cls}"` : ''} src="${u(ws[Math.min(1, ws.length - 1)])}" srcset="${ws.map(w => `${u(w)} ${w}w`).join(', ')}" sizes="${sizes}" width="${big}" height="${Math.round(m.height * big / m.width)}" alt="${esc(alt)}"${high ? ' fetchpriority="high"' : ' loading="lazy"'} decoding="async">`;
}
module.exports = { ROOT, esc, img };
