/* /contact/: formulari → POST /wp-json/tg/v1/request (tg-request.php) + harta me klikim (Google s'ngarkohet pa kërkesë). */
(function () {
  var f = document.getElementById('tg-contact'); if (!f) return;
  var t0 = Date.now(), msg = f.querySelector('.tg-contact__msg'), btn = f.querySelector('button[type=submit]');
  function val(n) { var e = f.elements[n]; return e ? String(e.value || '').trim() : ''; }
  function say(t, ok) { msg.textContent = t; msg.className = 'tg-contact__msg ' + (ok ? 'is-ok' : 'is-bad'); }
  f.addEventListener('submit', function (e) {
    e.preventDefault();
    var bad = ['name', 'contact'].filter(function (n) { var b = !val(n); f.elements[n].setAttribute('aria-invalid', b); return b; });
    if (bad.length) { say('Please fill in your name and an email or WhatsApp number.', false); f.elements[bad[0]].focus(); return; }
    btn.disabled = true; btn.textContent = 'Sending…';
    var d = { t: t0, page: location.pathname };
    ['name', 'contact', 'tour', 'date', 'people', 'start', 'message', 'website'].forEach(function (n) { d[n] = val(n); });
    function fail(t) { btn.disabled = false; btn.textContent = 'Send my request'; say(t, false); }
    fetch('/wp-json/tg/v1/request', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(d), credentials: 'same-origin' })
      .then(function (r) { return r.json().catch(function () { return { ok: false }; }); })
      .then(function (r) {
        if (!r || !r.ok) { fail((r && r.error) || 'Sorry, something went wrong. Please write to us on WhatsApp.'); return; }
        f.querySelector('.tg-contact__fields').hidden = true; f.querySelector('.tg-contact__send').hidden = true;
        say('Thank you! We received your request and will answer you personally.', true); msg.focus();
      })
      .catch(function () { fail('No connection. Please try again or write to us on WhatsApp.'); });
  });
  // nga faqet "Feel the …": ?wish= ose ?feel=&days=&like= → mesazhi i plotësuar, që vizitori e ndryshon si të dojë
  var q = new URLSearchParams(location.search), g = function (k) { return (q.get(k) || '').slice(0, 160); }, b = f.elements.message;
  if (b && !b.value) {
    if (q.has('story')) b.value = 'I would like to write a story for Feel Stories.\nThe place I visited: \nWhen: \nMy blog or Instagram: ';
    else if (g('wish')) b.value = 'I would like to visit: ' + g('wish') + '.';
    else if (g('feel')) b.value = 'I want to feel the ' + g('feel') + '.' + (g('days') ? ' I have: ' + g('days') + '.' : '') + (g('like') ? ' I prefer: ' + g('like') + '.' : '');
  }
  var m = document.querySelector('[data-map]');
  if (m) m.addEventListener('click', function () {
    var i = document.createElement('iframe'), b = m.parentNode;
    i.src = m.getAttribute('data-map'); i.title = 'Map: Feel Albania, Rruga Lord Bajron, Tirana';
    b.textContent = ''; b.appendChild(i);
  });
})();
