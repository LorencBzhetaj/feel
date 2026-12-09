/* Konfigurimi i përbashkët i mjeteve. Kopjoje te <projekti>/tools/ bashkë me mjetet dhe plotësoje.
   Varësitë (një herë, te rrënja e projektit):  npm init -y && npm i sharp puppeteer-core
   Çdo vlerë mund të mbishkruhet me variabël mjedisi (p.sh. TG_BASE=https://example.com/clone node tools/link-audit.js). */
const path = require('path');
const ROOT = path.resolve(__dirname, '..');

module.exports = {
  ROOT,
  /* siti ku testohet (kopja test, p.sh. https://example.com/clone) — mjetet lexojnë/masin këtu */
  BASE: (process.env.TG_BASE || 'https://example.com/clone').replace(/\/$/, ''),
  /* siti origjinal (live) — burimi i tekstit për kontrollin zero-humbje dhe i fotove origjinale */
  ORIGIN: (process.env.TG_ORIGIN || 'https://example.com').replace(/\/$/, ''),
  /* blloqet .html (një skedar = një bllok) */
  BLOCKS_DIR: path.join(ROOT, 'blocks'),
  /* burimi i paprekur i blloqeve para perf-it (build-perf.js lexon GJITHMONË prej këtu) */
  PERF_BACKUP: path.join(ROOT, '_backup', 'perf'),
  /* WebP-të e gjeneruara -> ngarkohen te wp-content/uploads/tg-img/ */
  IMG_OUT: path.join(ROOT, 'tg-img'),
  /* manifesti: { "emri-i-bllokut": "/shtegu/i/faqes/" } — burimi i vetëm i hartës bllok -> URL */
  MANIFEST: path.join(ROOT, 'manifest.json'),
  /* blloqet globale (URL absolute, pa perf/sizes) */
  GLOBAL_BLOCKS: ['tg-header', 'tg-footer', 'page-404'],
  /* Chrome për puppeteer-core (Edge headless u prish nga një përditësim — preferoje Chrome) */
  CHROME: process.env.TG_CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  /* gjerësitë e WebP-ve; kartat kufizohen te CARD_MAX, fotot në gjithë gjerësinë te FULL_MAX */
  WIDTHS: [480, 640, 960, 1200, 1600], CARD_MAX: 960, FULL_MAX: 1600,
  /* faqet e QA-së në celular: [emri, shtegu, gjuha] */
  QA_PAGES: [
    ['home', '/', 'en'],
    // ['home-sq', '/sq/', 'sq'],
  ],
  /* faqet që presin krijimin (404 e pritshme te link-audit) */
  PENDING: [],
  /* ngjyra/stil i lidhjeve të temës që s'duhet të shfaqet (Divi: a{color:#e02b20!important;font-style:italic}) */
  THEME_LINK_RGB: 'rgb(224, 43, 32)',
};
