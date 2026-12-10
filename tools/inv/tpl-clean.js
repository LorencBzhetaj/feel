// Heq buzët e bardha dhe qoshet e rrumbullakosura nga fotot e prera prej template-it (burimi/img-tpl). Origjinalet: burimi/img-tpl-orig.
// Përdorim: node tools/inv/tpl-clean.js
const sharp = require('sharp'), fs = require('fs'), path = require('path');
const CUT = { "taste-burek.jpg": [0, 0, 606, 550] }; // sfond i bardhë i vërtetë: prerje me dorë
const D = 'burimi/img-tpl/', O = 'burimi/img-tpl-orig/', SKIP = /-(wide|logo)\.jpg$/;
(async () => {
  fs.mkdirSync(O, { recursive: true });
  for (const f of fs.readdirSync(D)) {
    if (!/\.jpg$/.test(f) || SKIP.test(f)) continue;
    if (CUT[f]) { if (!fs.existsSync(O + f)) { fs.copyFileSync(D + f, O + f); const [a, e, x, y] = CUT[f]; fs.writeFileSync(D + f, await sharp(O + f).extract({ left: a, top: e, width: x, height: y }).jpeg({ quality: 94 }).toBuffer()); console.log(f, "me dorë"); } continue; }
    const { data, info } = await sharp(D + f).removeAlpha().raw().toBuffer({ resolveWithObject: true });
    const { width: w, height: h, channels: c } = info;
    const W = (x, y) => { const i = (y * w + x) * c; return data[i] > 243 && data[i + 1] > 243 && data[i + 2] > 243; };
    let l = 0, t = 0, r = w - 1, b = h - 1;
    const col = x => { let n = 0; for (let y = t; y <= b; y++) n += W(x, y); return n / (b - t + 1) > .6; };
    const row = y => { let n = 0; for (let x = l; x <= r; x++) n += W(x, y); return n / (r - l + 1) > .6; };
    const mx = w * .06, my = h * .06;
    while (l < mx && col(l)) l++; while (w - 1 - r < mx && col(r)) r--; while (t < my && row(t)) t++; while (h - 1 - b < my && row(b)) b--;
    // qoshet: hyj brenda derisa të 4 qoshet të mos jenë të bardha (maksimumi 6%)
    const L = l, T = t, R = r, B = b; let k = 0; const step = () => [W(l, t), W(r, t), W(l, b), W(r, b)];
    while (step().some(Boolean) && k < Math.min(w, h) * .06) { const [a, e, g, i] = step(); if (a || g) l++; if (e || i) r--; if (a || e) t++; if (g || i) b--; k++; }
    if (step().some(Boolean)) { l = L; t = T; r = R; b = B; console.log('KUJDES, qoshe e bardhë mbetet:', f); }
    if (l || t || r < w - 1 || b < h - 1) {
      if (!l && !t && r === w - 1 && b === h - 1) continue;
      if (r < w - 1) r -= 2; if (b < h - 1) b -= 2; if (l) l += 2; if (t) t += 2; // skaji i zbutur
      fs.copyFileSync(D + f, O + f);
      const buf = await sharp(O + f).extract({ left: l, top: t, width: r - l + 1, height: b - t + 1 }).jpeg({ quality: 94 }).toBuffer();
      fs.writeFileSync(D + f, buf); console.log(f, `${w}x${h} → ${r - l + 1}x${b - t + 1}`);
    }
  }
})();
