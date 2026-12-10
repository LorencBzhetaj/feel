/* Filtrat e listës së tureve. Pa JS duken të gjitha turet. Zgjedhja ruhet te URL-ja (?feel=water&days=1&start=tirana). */
(function () {
  var r = document.querySelector('.tg-tours'); if (!r) return;
  var f = r.querySelector('.tg-tours__filter'), cards = [].slice.call(r.querySelectorAll('.fa-tcard')), n = r.querySelector('.tg-tours__n span'),
      none = r.querySelector('.tg-tours__none'), clear = r.querySelector('.tg-tours__clear'), st = { feel: '', days: '', start: '' };
  f.hidden = false;
  function hasDays(c) { var d = +c.getAttribute('data-days'); return !st.days || (st.days === '1' ? d === 1 : st.days === '2-3' ? d === 2 || d === 3 : d >= 4); }
  function has(c, k) { return !st[k] || (' ' + c.getAttribute('data-' + k) + ' ').indexOf(' ' + st[k] + ' ') > -1; }
  function draw(save) {
    var k = 0;
    cards.forEach(function (c) { var ok = has(c, 'feel') && has(c, 'start') && hasDays(c); c.hidden = !ok; if (ok) k++; });
    f.querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', String(st[b.getAttribute('data-k')] === b.value)); });
    n.textContent = k + (k === 1 ? ' tour shown' : ' tours shown'); none.hidden = k > 0; clear.hidden = !(st.feel || st.days || st.start);
    if (save && history.replaceState) {
      var q = Object.keys(st).filter(function (x) { return st[x]; }).map(function (x) { return x + '=' + encodeURIComponent(st[x]); }).join('&');
      history.replaceState(null, '', location.pathname + (q ? '?' + q : ''));
    }
  }
  f.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return; var k = b.getAttribute('data-k');
    st[k] = st[k] === b.value ? '' : b.value; draw(true);
  });
  clear.addEventListener('click', function () { st = { feel: '', days: '', start: '' }; draw(true); f.querySelector('button').focus(); });
  var p = new URLSearchParams(location.search);
  Object.keys(st).forEach(function (k) { var v = p.get(k) || ''; if (v && [].some.call(f.querySelectorAll('button[data-k=' + k + ']'), function (b) { return b.value === v; })) st[k] = v; });
  draw(false);
})();
