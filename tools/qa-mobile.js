/* QA në celular (390×844, touch) për QA_PAGES te kit.config.js.
   Kontrollon: status, gabime JS, scroll horizontal, H1 = 1, foto të prishura, burime 4xx, lidhje me ngjyrën/italikun e temës,
   header/footer në gjuhën e faqes (klasat tg-head--<lang>/tg-foot--<lang>), elemente më të gjera se ekrani. Screenshot i krye.
   node tools/qa-mobile.js -> tools/qa-mobile/*.png + qa-mobile.json */
const pc = require('puppeteer-core');
const fs = require('fs'), path = require('path');
const C = require('./kit.config');
const OUT = path.join(__dirname, 'qa-mobile'); fs.mkdirSync(OUT, { recursive: true });
const HOST = new URL(C.BASE).host;
(async () => {
  const br = await pc.launch({ executablePath: C.CHROME, headless: 'new' });
  const res = [];
  for (const [n, u, lang] of C.QA_PAGES) {
    const p = await br.newPage();
    await p.setViewport({ width: 390, height: 844, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
    await p.setUserAgent('Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0 Mobile Safari/537.36 TGcheck');
    const errs = [], bad = [];
    p.on('pageerror', e => errs.push(e.message.slice(0, 120)));
    p.on('response', r => { const t = r.request().resourceType(); if (r.status() >= 400 && r.url().includes(HOST) && ['image', 'script', 'stylesheet', 'font'].includes(t)) bad.push(r.status() + ' ' + r.url().replace(C.BASE, '').slice(0, 90)); });
    let st = 0;
    try { st = (await p.goto(C.BASE + u, { waitUntil: 'networkidle2', timeout: 60000 })).status(); } catch (e) { errs.push('goto: ' + e.message); }
    /* scroll deri në fund që të ngarkohen fotot lazy */
    await p.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 700) { scrollTo(0, y); await new Promise(r => setTimeout(r, 90)); } scrollTo(0, 0); });
    await new Promise(r => setTimeout(r, 900));
    const o = await p.evaluate(themeRgb => {
      const W = document.documentElement.clientWidth;
      const wide = [...document.querySelectorAll('body *')].filter(e => { const r = e.getBoundingClientRect(); return r.width > 0 && (r.right > W + 2 || r.left < -2) && getComputedStyle(e).position !== 'fixed' && !e.closest('.leaflet-container,[aria-hidden="true"],[hidden]') && getComputedStyle(e.parentElement).overflowX === 'visible'; })
        .slice(0, 4).map(e => e.tagName.toLowerCase() + '.' + String(e.className).split(' ')[0] + ' ' + Math.round(e.getBoundingClientRect().right));
      const themeLinks = [...document.querySelectorAll('main a, #et-main-area a, .tg-foot a, .tg-head a')].filter(a => { const c = getComputedStyle(a); return a.offsetParent && (c.color === themeRgb || c.fontStyle === 'italic'); }).slice(0, 3).map(a => (a.textContent || '').trim().slice(0, 30));
      const brokenImg = [...document.images].filter(i => i.complete && i.naturalWidth === 0 && i.getAttribute('src')).map(i => i.getAttribute('src').slice(-50));
      const head = document.querySelector('.tg-head'), foot = document.querySelector('.tg-foot');
      const lg = el => { const m = el && el.className.match(/tg-(?:head|foot)--([a-z]{2})\b/); return m ? m[1] : '-'; };
      return { W, sw: document.documentElement.scrollWidth, lang: document.documentElement.lang, h1: document.querySelectorAll('h1').length, wide, themeLinks, brokenImg, head: lg(head), foot: lg(foot), title: document.title.slice(0, 60) };
    }, C.THEME_LINK_RGB);
    await p.screenshot({ path: path.join(OUT, n + '.png') });
    const issues = [];
    if (st !== 200) issues.push('status ' + st);
    if (o.sw > o.W + 1) issues.push('scroll horizontal ' + o.sw);
    if (o.h1 !== 1) issues.push('H1=' + o.h1);
    if (errs.length) issues.push('JS: ' + errs.join(' | '));
    if (bad.length) issues.push('burime 4xx: ' + bad.slice(0, 3).join(' | '));
    if (o.brokenImg.length) issues.push('foto të prishura: ' + o.brokenImg.slice(0, 3).join(', '));
    if (o.themeLinks.length) issues.push('lidhje me stilin e temës (e kuqe/italike): ' + o.themeLinks.join(', '));
    if (o.wide.length) issues.push('më të gjera se ekrani: ' + o.wide.join(', '));
    if (lang && ((o.head !== '-' && o.head !== lang) || (o.foot !== '-' && o.foot !== lang))) issues.push(`gjuha: pritej ${lang}, header=${o.head} footer=${o.foot}`);
    res.push({ n, u, st, ...o, errs, bad, issues });
    console.log((issues.length ? 'KUJDES ' : 'OK     ') + n.padEnd(12) + u.padEnd(50) + (issues.join(' || ') || ''));
    await p.close();
  }
  await br.close();
  fs.writeFileSync(path.join(__dirname, 'qa-mobile.json'), JSON.stringify(res, null, 1));
  console.log('\n' + res.filter(r => !r.issues.length).length + '/' + res.length + ' pa probleme');
})();
