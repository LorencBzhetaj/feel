/* Feel the …: filtrat e vendeve/tureve dhe teksti i WhatsApp-it nga "Suggest my trip". Pa JS duket gjithçka. */
(function () {
  var r = document.querySelector('.tg-feel'); if (!r) return;
  function fit(el, set, v) {
    if (set === 'places') return !v || el.getAttribute('data-g') === v;
    var d = +el.getAttribute('data-days'); return !v || (v === '1' ? d === 1 : v === '2' ? d === 2 || d === 3 : d >= 4);
  }
  function apply(box, v) {
    var set = box.getAttribute('data-for');
    r.querySelectorAll(set === 'places' ? '.tg-feel__grp' : '.tg-feel__tours .fa-tcard').forEach(function (e) { e.hidden = !fit(e, set, v); });
    box.querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.value === v)); });
  }
  r.querySelectorAll('.tg-feel__chips').forEach(function (box) {
    var set = box.getAttribute('data-for'), els = [].slice.call(r.querySelectorAll(set === 'places' ? '.tg-feel__grp' : '.tg-feel__tours .fa-tcard'));
    box.querySelectorAll('button').forEach(function (b) { if (!els.some(function (e) { return fit(e, set, b.value); })) b.remove(); });   // pa rezultat → pa buton
    box.hidden = false;
    box.addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) apply(box, b.value); });
  });
  // pika e hartës drejt një vendi të fshehur nga filtri → hiqet filtri para kërcimit
  r.addEventListener('click', function (e) {
    var a = e.target.closest('.tg-feel__map a'), box = r.querySelector('.tg-feel__chips[data-for=places]'); if (a && box) apply(box, '');
  });
  var f = r.querySelector('.tg-feel__plan form'), w = f && f.querySelector('a');
  if (w) {
    var base = w.href.split('?')[0], up = function () {
      w.href = base + '?text=' + encodeURIComponent('Hi Feel Albania, I would like to feel the ' + f.feel.value + '. I have: ' + f.days.value + '. ' + f.like.parentNode.firstChild.nodeValue + ': ' + f.like.value + '.');
    };
    f.addEventListener('change', up); up();
  }
})();
