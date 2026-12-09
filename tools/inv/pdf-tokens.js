// Nxjerr ngjyrat (operatorët rg/RG) dhe fontet (/BaseFont) nga PDF-të e template-it.
// node pdf-tokens.js <pdf> [<pdf>...]
const fs = require('fs'), zlib = require('zlib');
const colors = {}, fonts = {};
for (const f of process.argv.slice(2)) {
  const buf = fs.readFileSync(f);
  const s = buf.toString('latin1');
  for (const m of s.matchAll(/\/BaseFont\s*\/([A-Za-z0-9+_-]+)/g)) fonts[m[1].replace(/^[A-Z]{6}\+/, '')] = (fonts[m[1].replace(/^[A-Z]{6}\+/, '')] || 0) + 1;
  let i = 0;
  while ((i = s.indexOf('stream', i)) !== -1) {
    let st = i + 6; if (s[st] === '\r') st++; if (s[st] === '\n') st++;
    const end = s.indexOf('endstream', st); if (end === -1) break;
    const dict = s.slice(Math.max(0, i - 300), i);
    let data = buf.subarray(st, end), txt = null;
    if (/FlateDecode/.test(dict)) { try { txt = zlib.inflateSync(data).toString('latin1'); } catch (e) { try { txt = zlib.inflateRawSync(data).toString('latin1'); } catch (e2) {} } }
    else txt = data.toString('latin1');
    if (txt && txt.length < 5e6) {
      for (const m of txt.matchAll(/(?:^|[\s\[])(\d*\.?\d+)\s+(\d*\.?\d+)\s+(\d*\.?\d+)\s+(rg|RG|sc|scn)\b/g)) {
        const hex = '#' + [m[1], m[2], m[3]].map(v => Math.round(Math.min(1, parseFloat(v)) * 255).toString(16).padStart(2, '0')).join('');
        colors[hex] = (colors[hex] || 0) + 1;
      }
    }
    i = end + 9;
  }
}
console.log('FONTET:', Object.entries(fonts).sort((a, b) => b[1] - a[1]).map(([k, v]) => k + '(' + v + ')').join(', '));
console.log('NGJYRAT (më të shpeshtat):');
for (const [k, v] of Object.entries(colors).sort((a, b) => b[1] - a[1]).slice(0, 30)) console.log(k, v);
