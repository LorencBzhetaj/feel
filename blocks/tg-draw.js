/* /draw-your-feel-albania/: vendet e prekura → vija në hartë, turet që shkojnë andej, karta PNG (canvas), WhatsApp. URL: ?places=theth,berat */
(function () {
  var r = document.querySelector('.tg-draw'); if (!r) return;
  var one = function (s) { return r.querySelector(s); }, all = function (s) { return [].slice.call(r.querySelectorAll(s)); };
  var chips = all('.tg-draw__chips button'), cards = all('.fa-tcard'), cv = one('canvas'), LIM = 6, lim = LIM, pick = [], turn = 0, BY = {};
  chips.forEach(function (b) { BY[b.value] = { b: b, n: b.getAttribute('data-n'), x: +b.getAttribute('data-x'), y: +b.getAttribute('data-y'), img: b.getAttribute('data-img'), none: b.hasAttribute('data-none'), g: one('g[data-p="' + b.value + '"]') }; });
  var names = function (l) { return l.map(function (s) { return BY[s].n; }); };
  var list = function (a) { return a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]; };
  var route = function () { return names(pick).join(' → '); };
  var link = function () { return location.origin + location.pathname + '?places=' + pick.join(','); };

  function showTours() {
    var hit = cards.map(function (c) {
      var p = c.getAttribute('data-places').split(' ').filter(Boolean), m = pick.filter(function (s) { return p.indexOf(s) > -1; });
      return { c: c, m: m, x: p.length - m.length, d: +c.getAttribute('data-days') };
    }).filter(function (o) { return o.m.length; }).sort(function (a, b) { return b.m.length - a.m.length || a.x - b.x || a.d - b.d; });
    cards.forEach(function (c) { c.hidden = true; });
    hit.forEach(function (o, i) {
      var w = o.c.querySelector('.tg-draw__why'), b = o.c.querySelector('.fa-tcard__b');
      if (!w) { w = document.createElement('p'); w.className = 'tg-draw__why'; b.insertBefore(w, b.firstChild); }
      w.textContent = pick.length > 1 && o.m.length === pick.length ? (pick.length === 2 ? 'Goes to both your places' : 'Goes to all ' + pick.length + ' places') : 'Goes to ' + list(names(o.m));
      o.c.parentNode.appendChild(o.c); o.c.hidden = i >= lim;
    });
    var none = pick.filter(function (s) { return BY[s].none; }), t = [];
    if (hit.length && hit[0].m.length < pick.length) t.push('No single tour goes to all your places. Send us your route and we will build one around you.');
    else if (!hit.length) t.push('Send us your route and we will build a tour around you.');
    if (none.length) t.unshift('We have no fixed tour to ' + list(names(none)) + ' yet.');
    one('.tg-draw__note').textContent = t.join(' '); one('.tg-draw__note').hidden = !t.length;
    one('[data-do=more]').parentNode.hidden = hit.length <= lim;
    one('#dr-t').textContent = hit.length ? 'Tours that go there' : 'A tour made for you';
    return hit.length;
  }

  /* karta 1080×1350 */
  var pics = {};
  function load(u) { return pics[u] = pics[u] || new Promise(function (ok) { var i = new Image(); i.onload = function () { ok(i); }; i.onerror = function () { delete pics[u]; ok(null); }; i.src = u; }); }
  function paint() {
    var me = ++turn, p = pick.slice(), fonts = document.fonts ? Promise.all(['400 80px "Kaushan Script"', '700 40px Montserrat', '800 40px Montserrat'].map(function (f) { return document.fonts.load(f); })).catch(function () {}) : 0;
    return Promise.all([load(BY[p[0]].img), load('/wp-content/uploads/tg-img/brand/logo.png'), fonts]).then(function (a) {
      if (me !== turn) return;
      var c = cv.getContext('2d'), W = 1080, H = 1350, ph = 520, i = a[0], ink = '#2e2e2e', col = ['#88ed2f', '#1ee0e0', '#e28436', '#ffc522'];
      c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = '#fff'; c.fillRect(0, 0, W, H);
      if (i) { var k = Math.max(W / i.naturalWidth, ph / i.naturalHeight), w = W / k, h = ph / k; c.drawImage(i, (i.naturalWidth - w) / 2, (i.naturalHeight - h) / 2, w, h, 0, 0, W, ph); }
      col.forEach(function (x, n) { c.fillStyle = x; c.fillRect(n * W / 4, ph, W / 4, 14); });
      c.textBaseline = 'alphabetic'; c.textAlign = 'left'; c.fillStyle = ink; c.font = '400 78px "Kaushan Script", cursive'; c.fillText('My Feel Albania', 60, ph + 130);
      // itinerari: rreshta sa nxë kolona, shkronjat zvogëlohen vetëm kur janë shumë vende
      var size = 62, rows; do {
        c.font = '800 ' + size + 'px Montserrat, sans-serif'; rows = [''];
        names(p).forEach(function (n, j) { var s = n + (j < p.length - 1 ? ' →' : ''), l = rows[rows.length - 1], t = l ? l + ' ' + s : s; if (c.measureText(t).width > 560 && l) rows.push(s); else rows[rows.length - 1] = t; });
      } while (rows.length * size * 1.35 > 400 && (size -= 3) > 20);
      rows.forEach(function (t, j) { c.fillText(t, 60, ph + 240 + j * size * 1.35); });
      c.fillStyle = '#5e5e5e'; c.font = '700 34px Montserrat, sans-serif'; c.fillText('#FeelAlbania', 60, H - 168);
      var lg = a[1]; if (lg) c.drawImage(lg, 60, H - 135, 75 * lg.naturalWidth / lg.naturalHeight, 75);
      // harta
      var z = 1.2; c.save(); c.translate(680 - 124 * z, ph + 66 + 80 * z); c.scale(z, z);
      c.lineWidth = 1.4; c.strokeStyle = ink; c.lineJoin = 'round';
      all('.is-land').forEach(function (l) { var d = new Path2D(l.getAttribute('d')); c.fillStyle = '#f0f1ed'; c.fill(d); c.stroke(d); });
      c.beginPath(); p.forEach(function (s, j) { c[j ? 'lineTo' : 'moveTo'](BY[s].x, BY[s].y); }); c.lineWidth = 3; c.lineCap = 'round'; c.setLineDash([.1, 6]); c.stroke(); c.setLineDash([]);
      p.forEach(function (s, j) { c.beginPath(); c.arc(BY[s].x, BY[s].y, 11, 0, 7); c.fillStyle = col[j % 4]; c.fill(); c.lineWidth = 1.6; c.stroke(); c.fillStyle = ink; c.textAlign = 'center'; c.font = '800 13px Montserrat, sans-serif'; c.fillText(j + 1, BY[s].x, BY[s].y + 4.6); });
      c.restore();
    });
  }
  function file() { return new Promise(function (ok, no) { cv.toBlob(function (b) { b ? ok(new File([b], 'my-feel-albania.png', { type: 'image/png' })) : no(); }, 'image/png'); }); }

  function draw(write) {
    var on = pick.length > 0, n = 0;
    Object.keys(BY).forEach(function (s) { var i = pick.indexOf(s), o = BY[s]; o.b.setAttribute('aria-pressed', String(i > -1)); o.g.classList.toggle('is-on', i > -1); o.g.querySelector('.is-n').textContent = i > -1 ? i + 1 : ''; });
    one('polyline').setAttribute('points', pick.map(function (s) { return BY[s].x + ',' + BY[s].y; }).join(' '));
    one('#tours').hidden = one('#card').hidden = one('.tg-draw__act').hidden = !on;
    one('.tg-draw__route').textContent = on ? route() : 'Tap your first place.';
    if (on) {
      n = showTours();
      one('.tg-draw__act a').textContent = n ? 'See ' + n + (n === 1 ? ' tour' : ' tours') : 'Plan it with us';
      one('a[data-wa]').href = r.getAttribute('data-wa') + '?text=' + encodeURIComponent('Hi Feel Albania! This is my Feel Albania: ' + route() + '. Can you plan it for me?\n' + link());
      one('[data-mail]').href = '/contact/?wish=' + encodeURIComponent(names(pick).join(', '));
      cv.setAttribute('aria-label', 'My Feel Albania: ' + names(pick).join(', ')); one('.tg-draw__msg').textContent = '';
      paint();
    }
    if (write && history.replaceState) history.replaceState(null, '', location.pathname + (on ? '?places=' + pick.join(',') : ''));
  }
  function tap(s) { var i = pick.indexOf(s); if (i > -1) pick.splice(i, 1); else pick.push(s); lim = LIM; draw(true); }
  r.addEventListener('click', function (e) {
    var g = e.target.closest('g[data-p]'); if (g) return tap(g.getAttribute('data-p'));
    var b = e.target.closest('button'); if (!b) return;
    if (b.value) return tap(b.value);
    var d = b.getAttribute('data-do'), msg = one('.tg-draw__msg');
    if (d === 'undo') { pick.pop(); lim = LIM; draw(true); if (!pick.length) chips[0].focus({ preventScroll: true }); }
    if (d === 'clear') { pick = []; draw(true); chips[0].focus({ preventScroll: true }); }
    if (d === 'more') { lim = 99; showTours(); }
    if (d === 'save') paint().then(file).then(function (f) { var a = document.createElement('a'), u = URL.createObjectURL(f); a.href = u; a.download = f.name; a.click(); setTimeout(function () { URL.revokeObjectURL(u); }, 4000); msg.textContent = 'Saved as my-feel-albania.png in the downloads of your device.'; }).catch(function () { msg.textContent = 'Sorry, the card could not be saved.'; });
    if (d === 'copy') {
      var u = link(), ok = function () { msg.textContent = 'Link copied. Open it any time to see your map again.'; }, no = function () {   // pa clipboard API (shfletues i vjetër, jo https)
        var t = document.createElement('textarea'), y = false; t.value = u; t.style.cssText = 'position:fixed;top:0;opacity:0'; document.body.appendChild(t); t.select();
        try { y = document.execCommand('copy'); } catch (x) {}
        document.body.removeChild(t); b.focus({ preventScroll: true }); if (y) ok(); else msg.textContent = 'Copy this link: ' + u;
      };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(u).then(ok, no); else no();
    }
    if (d === 'share') paint().then(file).then(function (f) { return navigator.share({ files: [f], text: 'My Feel Albania: ' + route() + ' #FeelAlbania ' + link() }); }).catch(function (x) { if (!x || x.name !== 'AbortError') msg.textContent = 'Sharing did not work here. Save the card and share it from your photos.'; });
  });
  try { if (navigator.canShare && navigator.canShare({ files: [new File([''], 'a.png', { type: 'image/png' })] })) one('[data-do=share]').hidden = false; } catch (e) {}
  (new URLSearchParams(location.search).get('places') || '').split(',').forEach(function (s) { if (BY.hasOwnProperty(s) && pick.indexOf(s) < 0) pick.push(s); });
  draw();
})();
