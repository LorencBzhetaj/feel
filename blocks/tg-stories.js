/* /stories/: filtrat (tema, lloji, viti, autori) + "Load more". URL: ?topic= &type= &year= &by= . Pa JS duken të gjitha (noscript). */
(function () {
  var r = document.querySelector('.tg-stories'); if (!r) return;
  var $ = function (s) { return [].slice.call(r.querySelectorAll(s)); }, one = function (s) { return r.querySelector(s); };
  var cards = $('.fa-scard'), top = one('.tg-stories__top'), bar = one('.tg-stories__n'), more = one('.tg-stories__more'), none = one('.tg-stories__none'), step = +r.getAttribute('data-step'), show = step;
  var NAME = { t: 'topic', k: 'type', y: 'year', by: 'by' }, v = { t: '', k: '', y: '', by: '' }, btns = $('button[data-k]');
  var q = new URLSearchParams(location.search);
  Object.keys(NAME).forEach(function (k) { var x = (q.get(NAME[k]) || '').toLowerCase(); if (x && cards.some(function (c) { return c.getAttribute('data-' + k) === x; })) v[k] = x; });
  function draw(write) {
    var on = v.t || v.k || v.y || v.by, n = 0;
    cards.forEach(function (c) {
      var ok = Object.keys(v).every(function (k) { return !v[k] || c.getAttribute('data-' + k) === v[k]; }) && (on || !c.hasAttribute('data-top'));
      if (ok) n++;
      c.hidden = !ok || n > show;
    });
    top.hidden = !!on; bar.hidden = !on; none.hidden = n > 0; more.hidden = n <= show;
    btns.forEach(function (b) { b.setAttribute('aria-pressed', String(v[b.getAttribute('data-k')] === b.value)); });
    bar.firstChild.textContent = n + (n === 1 ? ' story' : ' stories') + (v.by ? ' by ' + (v.by === 'gentiana' ? 'Gentiana Gjyshka' : 'Feel Albania') : '') + (v.y ? ' from ' + v.y : '');
    if (write && history.replaceState) {
      var p = new URLSearchParams(); Object.keys(v).forEach(function (k) { if (v[k]) p.set(NAME[k], v[k]); });
      history.replaceState(null, '', location.pathname + (String(p) ? '?' + p : ''));
    }
  }
  r.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    var k = b.getAttribute('data-k');
    if (k) {
      v[k] = k === 'y' && v.y === b.value ? '' : b.value; show = step; draw(true);
      if (k === 'y') { if (v.y) { v.t = v.k = v.by = ''; draw(true); } one('#all').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); }
    } else if (b.parentNode === bar) { v = { t: '', k: '', y: '', by: '' }; show = step; draw(true); one('#all button').focus(); }
    else if (b.parentNode === more) {
      var before = cards.filter(function (c) { return !c.hidden; }).length; show += step; draw();
      var nxt = cards.filter(function (c) { return !c.hidden; })[before], a = nxt && nxt.querySelector('a'); if (a) a.focus({ preventScroll: true });
    }
  });
  one('.tg-stories__f').hidden = false; draw();
})();
