/* Faqja e turit: kërkesa "Ask for this date" (hapi 1: data/njerëz/nisja → hapi 2: emri + kontakti → POST /wp-json/tg/v1/request)
   + WhatsApp me mesazh të parapërgatitur + shiriti i poshtëm në celular. Pa varësi. */
(function () {
  var f = document.getElementById('tg-ask'); if (!f) return;
  var t0 = Date.now(), step2 = f.querySelector('.tg-tour__step2'), msg = f.querySelector('.tg-tour__msg'),
      btn = f.querySelector('.tg-tour__ask'), wa = f.querySelector('.tg-tour__wa'), base = wa.getAttribute('href');
  var d = f.querySelector('input[name=date]'); if (d) d.min = new Date().toISOString().slice(0, 10);
  function val(n) { var e = f.elements[n]; return e ? String(e.value || '').trim() : ''; }
  function waText() {
    var s = 'Hi Feel Albania, I would like to ask about: ' + val('tour') + '.';
    if (val('date')) s += ' Date: ' + val('date') + '.';
    if (val('people')) s += ' People: ' + val('people') + '.';
    if (val('start')) s += ' Start from: ' + val('start') + '.';
    return s;
  }
  function syncWa() { wa.setAttribute('href', base + '?text=' + encodeURIComponent(waText())); }
  f.addEventListener('input', syncWa); f.addEventListener('change', syncWa); syncWa();
  function say(text, ok) { msg.textContent = text; msg.className = 'tg-tour__msg ' + (ok ? 'is-ok' : 'is-bad'); }
  f.addEventListener('submit', function (e) {
    e.preventDefault();
    if (step2.hidden) { step2.hidden = false; btn.textContent = 'Send my request'; f.elements.name.focus(); return; }
    if (!val('name') || !val('contact')) { say('Please fill in your name and an email or WhatsApp number.', false); return; }
    btn.disabled = true; btn.textContent = 'Sending…';
    var data = { t: t0, page: location.pathname };
    ['tour', 'date', 'people', 'start', 'name', 'contact', 'message', 'website'].forEach(function (n) { data[n] = val(n); });
    fetch('/wp-json/tg/v1/request', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data), credentials: 'same-origin' })
      .then(function (r) { return r.json().catch(function () { return { ok: false }; }); })
      .then(function (r) {
        if (r && r.ok) {
          step2.hidden = true; f.querySelectorAll('label').forEach(function (l) { l.hidden = true; });
          btn.hidden = true;
          say('Thank you! We received your request and will answer you personally.', true);
        } else { btn.disabled = false; btn.textContent = 'Send my request'; say((r && r.error) || 'Sorry, something went wrong. Please write to us on WhatsApp.', false); }
      })
      .catch(function () { btn.disabled = false; btn.textContent = 'Send my request'; say('No connection. Please try again or write to us on WhatsApp.', false); });
  });
  /* "See all photos": dialog me të gjitha fotot; klikimi te një foto e galerisë hap te ajo foto */
  var lb = document.querySelector('.tg-tour__lb');
  if (lb && lb.showModal) {
    var list = lb.querySelectorAll('.tg-tour__lb-list img');
    var open = function (src) {
      lb.showModal(); document.documentElement.style.overflow = 'hidden';
      var name = src ? src.split('/').pop().replace(/-\d+\.webp$/, '') : '', hit = null;
      list.forEach(function (im) { if (!hit && name && im.getAttribute('src').indexOf('/' + name + '-') > -1) hit = im; });
      lb.scrollTop = 0; if (hit) hit.closest('figure').scrollIntoView({ block: 'start' });
    };
    document.querySelector('.tg-tour__g-all').addEventListener('click', function () { open(); });
    document.querySelectorAll('.tg-tour__gallery img').forEach(function (im) { im.addEventListener('click', function () { open(im.getAttribute('src')); }); });
    lb.querySelector('.tg-tour__lb-x').addEventListener('click', function () { lb.close(); });
    lb.addEventListener('close', function () { document.documentElement.style.overflow = ''; });
    lb.addEventListener('click', function (e) { if (e.target === lb) lb.close(); });
  } else { var ga = document.querySelector('.tg-tour__g-all'); if (ga) ga.hidden = true; }
  /* karuseli "Along the way" */
  var car = document.querySelector('.tg-tour__along'), pv = document.querySelector('.tg-tour__prev'), nx = document.querySelector('.tg-tour__next');
  if (car && pv && nx) {
    var step = function (dir) { var it = car.querySelector('.tg-tour__along-item'); car.scrollBy({ left: dir * (it ? it.offsetWidth + 16 : 300), behavior: 'smooth' }); };
    var upd = function () { pv.disabled = car.scrollLeft < 4; nx.disabled = car.scrollLeft + car.clientWidth > car.scrollWidth - 4; };
    pv.addEventListener('click', function () { step(-1); }); nx.addEventListener('click', function () { step(1); });
    car.addEventListener('scroll', upd, { passive: true }); window.addEventListener('resize', upd); upd();
    car.addEventListener('keydown', function (e) { if (e.key === 'ArrowRight') { e.preventDefault(); step(1); } if (e.key === 'ArrowLeft') { e.preventDefault(); step(-1); } });
  }
  /* shiriti i poshtëm (celular): fshihet kur karta e kërkesës është në ekran */
  var bar = document.querySelector('.tg-tour__bar');
  if (bar && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (es) { es.forEach(function (x) { bar.classList.toggle('is-hidden', x.isIntersecting); }); }).observe(f);
    bar.querySelector('a').addEventListener('click', function (e) { e.preventDefault(); f.scrollIntoView({ behavior: 'smooth', block: 'center' }); setTimeout(function () { f.elements.date.focus(); }, 400); });
  }
})();
