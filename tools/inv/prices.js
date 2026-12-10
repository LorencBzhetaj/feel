// Një herë: tabelat e çmimeve të sitit të vjetër (burimi/tours-all.json) → cfg/cmimet.json (TOTALI i grupit sipas numrit të personave).
// Pas kësaj burimi është cfg/cmimet.json: ndryshohet atje. null = çmim i dyshimtë, faqja thotë "we will send you the price".
const fs = require('fs'), path = require('path'), R = path.resolve(__dirname, '../..');
const HOLD = { 6572: { 5: 475 } };   // 4 persona = 600, 6 = 715: 475 duket gabim shtypi; pret konfirmim
const out = {};
for (const t of require(path.join(R, 'burimi/tours-all.json'))) {
  const p = {};
  for (const d of t.opt['date-price'] || []) for (const k of d.package || []) {
    const n = parseInt((String(k.title).match(/\d+/) || [])[0], 10); if (!n) continue;
    // "initial-price" = shuma e shfaqur e paketës kur person-price është sasia (6138: 2 Persons, person-price 2, initial 320)
    const v = +(k['initial-price'] || k['group-price'] || k['person-price']);
    p[n] = HOLD[t.id] && HOLD[t.id][n] === v ? null : v;
  }
  out[t.id] = p;
}
fs.writeFileSync(path.join(R, 'cfg/cmimet.json'), '{\n' + Object.entries(out).map(([k, v]) => `  "${k}": ${JSON.stringify(v)}`).join(',\n') + '\n}\n');
