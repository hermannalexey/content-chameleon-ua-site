/* Email form on guide pages (/guides/*). Settings come from window.GUIDE = { id, endpoint, pdf }.
   The form posts to the Google Apps Script in _setup/guide-leads/Code.gs, which logs the lead
   to the Google Sheet and emails the PDF link. The guide opens on the page right away. */
(function () {
  var cfg = window.GUIDE || {};
  var form = document.getElementById('gdForm');
  if (!form) return;
  var card = document.getElementById('gdCard');
  var email = document.getElementById('gdEmail');
  var btn = document.getElementById('gdSubmit');
  var err = document.getElementById('gdError');
  var label = btn.textContent;
  document.getElementById('gdDownload').href = cfg.pdf;

  // Where the visitor came from: utm_* in the link (e.g. ?utm_source=instagram), else the referrer
  var qs = new URLSearchParams(location.search);
  var utm = {};
  ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content'].forEach(function (k) { utm[k] = qs.get(k) || ''; });
  if (!utm.utm_source && qs.get('s')) utm.utm_source = qs.get('s');

  function showDone(addr) {
    document.getElementById('gdDoneEmail').textContent = addr;
    card.classList.add('is-done');
  }
  function fail(msg) { err.textContent = msg; err.style.display = 'block'; }

  document.querySelectorAll('[data-gd-jump]').forEach(function (a) {
    a.addEventListener('click', function () {
      setTimeout(function () { if (!card.classList.contains('is-done')) email.focus({ preventScroll: true }); }, 400);
    });
  });

  form.addEventListener('submit', function (ev) {
    ev.preventDefault();
    err.style.display = 'none';
    var addr = email.value.trim().toLowerCase();
    var ok = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(addr);
    email.setAttribute('aria-invalid', ok ? 'false' : 'true');
    if (!ok) { fail('Схоже, в пошті помилка. Перевірте, будь ласка.'); email.focus(); return; }
    if (form.website.value) { showDone(addr); return; } // bot

    var data = new URLSearchParams({
      email: addr,
      name: form.name.value.trim(),
      utm_source: utm.utm_source,
      utm_medium: utm.utm_medium,
      utm_campaign: utm.utm_campaign,
      utm_content: utm.utm_content,
      referrer: document.referrer || '',
      page: location.origin + location.pathname,
      guide: cfg.id
    });

    btn.disabled = true;
    btn.textContent = 'Секунду…';
    var send = cfg.endpoint
      // Apps Script sends no CORS headers, so the response is opaque: a resolved fetch means it was delivered
      ? fetch(cfg.endpoint, { method: 'POST', mode: 'no-cors', body: data, keepalive: true })
      : Promise.resolve();

    send.then(function () {
      if (window.gtag) gtag('event', 'generate_lead', { lead_source: utm.utm_source || 'direct', guide: cfg.id });
      showDone(addr);
    }).catch(function () {
      btn.disabled = false;
      btn.textContent = label;
      fail('Не вийшло відправити. Перевірте інтернет і спробуйте ще раз.');
    });
  });
})();
