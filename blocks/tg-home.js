/* PROVË: ?look=white ose ?look=glass për krahasimin (hiqet pas vendimit) */
(function(){var m=/[?&]look=(white|glass)/.exec(location.search),t=document.querySelector('.tg-home__top');if(m&&t)t.classList.toggle('is-glass',m[1]==='glass')})();
/* Home, "Find my tour": rezultatet dalin te vetë faqja (kartat janë te <template id="tg-find-cards">, nga gjeneratori).
   Përputhje e saktë = ndjesia ose vendi + ditët + nisja + grupi. Nëse janë pak, dalin edhe turet e afërta, me arsyen e shkruar.
   Ndjesia/vendi s'lirohet kurrë. Zgjedhja ruhet te URL-ja që "back" nga turi t'i kthejë rezultatet. Pa JS formulari hap /tours/. */
(function () {
  var f = document.querySelector('.tg-home__find'), box = document.querySelector('.tg-home__res'), tpl = document.getElementById('tg-find-cards');
  if (!f || !box || !tpl || !('content' in tpl)) return;
  var btn = f.querySelector('button'), shown = false, all = false, touched = false, KEYS = ['feel', 'days', 'people', 'start'];
  var head = box.querySelector('h2'), sum = box.querySelector('.tg-home__res-s'), more = box.querySelector('.tg-home__res-more'),
      A = box.querySelector('.tg-home__res-a'), nearBox = box.querySelector('.tg-home__res-near'), B = nearBox.querySelector('.fa-tcards'),
      nearH = nearBox.querySelector('h3'), wa = box.querySelector('[data-wa]'), waBase = wa.getAttribute('href');
  var list = [].map.call(tpl.content.querySelectorAll('.fa-tcard'), function (el) {
    var d = function (k) { return el.getAttribute('data-' + k) || ''; };
    return { el: el, feel: d('feel').split(' '), main: d('main').split(' '), places: d('places').split(' '), days: +d('days'), start: d('start').split(' '),
      startText: d('start-text'), max: +d('max') || 0, from: +d('from'), prices: JSON.parse(d('prices') || '{}') };
  });
  function money(n) { return '€' + String(n).replace(/\B(?=(\d{3})+$)/g, ','); }
  function dayText(n) { return n + (n === 1 ? ' day' : ' days'); }
  function pplText(n) { return n + (n === 1 ? ' person' : ' people'); }
  function label(n) { var s = f.elements[n]; return s.options[s.selectedIndex].text; }
  function read() {
    var d = f.elements.days.value.split('-'), p = Number(f.elements.people.value);
    return { feel: f.elements.feel.value, lo: +d[0] || 0, hi: +d[1] || +d[0] || 0, start: f.elements.start.value, people: p >= 1 && p <= 30 && p % 1 === 0 ? p : 0 };
  }
  /* sa larg është turi nga kërkesa: 0 = përputhet plotësisht; null = ndjesi/vend tjetër */
  function judge(t, q) {
    if (q.feel && t.feel.indexOf(q.feel) < 0 && t.places.indexOf(q.feel) < 0) return null;
    var cost = 0, why = [];
    if (q.lo && t.days < q.lo) { cost += q.lo - t.days; why.push(dayText(t.days)); }
    if (q.hi && t.days > q.hi) { cost += 1.5 * (t.days - q.hi); why.push(dayText(t.days)); }
    if (q.start && t.start.indexOf(q.start) < 0) { cost += 1.5; why.push('Starts in ' + t.startText); }
    if (q.people && t.max && q.people > t.max) { cost += 3; why.push('Up to ' + t.max + ' people'); }
    return { t: t, cost: cost, why: why, main: !q.feel || t.places.indexOf(q.feel) > -1 ? 0 : t.main.indexOf(q.feel) < 0 ? 9 : t.main.indexOf(q.feel), price: t.prices[q.people] || 0 };
  }
  function find(q) {
    var r = list.map(function (t) { return judge(t, q); }).filter(Boolean);
    var hit = r.filter(function (x) { return !x.cost; }).sort(function (a, b) { return a.main - b.main || (a.price || 1e6) - (b.price || 1e6) || a.t.from - b.t.from; });
    var rest = r.filter(function (x) { return x.cost; }).sort(function (a, b) { return a.cost - b.cost || a.main - b.main || a.t.from - b.t.from; });
    var near = rest.filter(function (x) { return x.cost <= 3; });
    if (!hit.length && !near.length) near = rest;
    return { hit: hit, near: hit.length >= 3 ? [] : near.slice(0, 3) };
  }
  function cardOf(x, q, isNear) {
    var c = document.importNode(x.t.el, true), s = c.querySelector('.fa-tcard__f strong'), a = c.querySelector('h3 a'), small = document.createElement('small'), qs = [];
    if (q.people) {
      if (x.price) { s.textContent = money(x.price); small.textContent = 'for ' + pplText(q.people); }
      else small.textContent = 'Ask for the price for ' + q.people;
      s.appendChild(small); qs.push('people=' + q.people);
    }
    if (q.start && x.t.start.indexOf(q.start) > -1) qs.push('start=' + q.start);
    if (qs.length) a.setAttribute('href', a.getAttribute('href') + '?' + qs.join('&'));
    if (isNear) { var w = document.createElement('p'); w.className = 'tg-home__why'; w.textContent = x.why.join(' · '); c.querySelector('.fa-tcard__b').insertBefore(w, c.querySelector('h3')); }
    return c;
  }
  function fill(el, rows, q, isNear) { el.textContent = ''; rows.forEach(function (x) { el.appendChild(cardOf(x, q, isNear)); }); el.hidden = !rows.length; }
  function words(q) {
    return [q.feel && label('feel'), q.lo && label('days'), q.people && pplText(q.people), q.start && 'from ' + label('start')].filter(Boolean);
  }
  function draw() {
    var q = read(), r = find(q), n = r.hit.length, w = words(q);
    btn.textContent = !touched ? 'Find my tour' : n ? 'Show ' + n + (n === 1 ? ' tour' : ' tours') : 'Show the closest tours';
    if (!shown) return;
    head.textContent = n ? n + (n === 1 ? ' tour for you' : ' tours for you') : 'No tour matches all of this';
    sum.textContent = w.length ? w.join(' · ') : 'All our tours';
    fill(A, all ? r.hit : r.hit.slice(0, 3), q, false);
    more.hidden = all || n <= 3; more.textContent = 'Show all ' + n + ' tours';
    nearBox.hidden = !r.near.length; nearH.textContent = n ? 'Close to what you want' : 'These come closest';
    fill(B, r.near, q, true);
    wa.setAttribute('href', waBase + '?text=' + encodeURIComponent('Hi Feel Albania, I am looking for a tour' + (w.length ? ': ' + w.join(', ') : '') + '.'));
    if (history.replaceState) {
      var s = KEYS.filter(function (k) { return f.elements[k].value; }).map(function (k) { return k + '=' + encodeURIComponent(f.elements[k].value); }).join('&');
      history.replaceState(null, '', location.pathname + '?' + s);
    }
  }
  f.addEventListener('change', function () { touched = true; all = false; draw(); });
  f.addEventListener('input', function () { touched = true; all = false; draw(); });
  f.addEventListener('submit', function (e) {
    e.preventDefault(); touched = true; shown = true; all = false; box.hidden = false; draw();
    box.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
    head.focus({ preventScroll: true });
  });
  more.addEventListener('click', function () { all = true; draw(); var x = A.querySelectorAll('h3 a')[3]; if (x) x.focus({ preventScroll: true }); });
  box.querySelector('.tg-home__res-x').addEventListener('click', function () {
    shown = touched = false; box.hidden = true; f.reset(); draw(); if (history.replaceState) history.replaceState(null, '', location.pathname);
    f.elements.feel.focus();
  });
  var p = new URLSearchParams(location.search), any = false;
  KEYS.forEach(function (k) {
    var v = p.get(k), el = f.elements[k]; if (!v) return;
    if (el.options ? [].some.call(el.options, function (o) { return o.value === v; }) : /^\d{1,2}$/.test(v)) { el.value = v; any = true; }
  });
  if (any) { touched = shown = true; box.hidden = false; }
  draw();
})();
