// Content Chameleon — збір пошт з лендінгів гайдів (content-chameleon.com/algorytmy/ і /guides/*)
// Окремий проєкт Apps Script, пише в таблицю за SHEET_ID. Інструкція: _setup/guide-leads/README.md у репозиторії сайту.
// Що робить: кожна заявка = новий рядок у вкладці «Ліди» + лист людині з посиланням на гайд.
// Платні гайди (PAID_GUIDES): створює рахунок у monobank (інтернет-еквайринг), після оплати
// перевіряє її через API mono і надсилає PDF вкладенням. Усі замовлення — у вкладці «Оплати».

// ===== НАЛАШТУВАННЯ =====
var SITE = 'https://www.content-chameleon.com/';
// Усі гайди, які роздає форма. Ключ = поле guide на сторінці (window.GUIDE.id).
// url: повне посилання на PDF. title: назва в листі. note: додатковий рядок у листі (необов'язково).
var GUIDES = {
  'algorytmy-linkedin': {
    url: SITE + 'guides/files/algorytmy-linkedin-lystopad-2026-content-chameleon.pdf',
    title: 'Алгоритми LinkedIn: що змінилося в листопаді 2026 і що з цим робити',
    subject: 'Ваш гайд: алгоритми LinkedIn (листопад 2026)'
  },
  'storytelling': {
    url: SITE + 'guides/files/yak-pysaty-istorii-content-chameleon.pdf',
    title: 'Як писати історії для соцмереж і не тільки',
    subject: 'Ваш гайд: як писати історії для соцмереж'
  },
  'start-writing': {
    url: SITE + 'guides/files/yak-pochaty-pysaty-v-linkedin-content-chameleon.pdf',
    title: 'Як почати писати в LinkedIn і про шо',
    subject: 'Ваш гайд: як почати писати в LinkedIn'
  },
  'post-review': {
    url: SITE + 'guides/files/7-tekhnik-revyu-dopysu-content-chameleon.pdf',
    title: '7 неочевидних технік ревʼю допису',
    subject: 'Ваша карусель: 7 технік ревʼю допису'
  },
  'vanity-metrics': {
    url: SITE + 'guides/files/6-vanity-metryk-linkedin-content-chameleon.pdf',
    title: '6 vanity-метрик у LinkedIn, які ви приймаєте за KPI',
    subject: 'Ваша карусель: 6 vanity-метрик у LinkedIn'
  },
  'outdated-tactics': {
    url: SITE + 'guides/files/6-taktyk-mynuloi-epokhy-linkedin-2026-content-chameleon.pdf',
    title: 'LinkedIn 2026: 6 тактик із минулої епохи',
    subject: 'Ваша карусель: 6 тактик із минулої епохи LinkedIn'
  },
  'linkedin-audit': {
    url: SITE + 'guides/files/audyt-linkedin-3-zony-content-chameleon.pdf',
    title: 'Аудит LinkedIn: що перевіряти в аутрічі, контенті й коментарях',
    subject: 'Ваша карусель: аудит LinkedIn у трьох зонах'
  }
};

// Платні гайди. Ключ = поле guide на сторінці. Ціна тут — та, яку реально спише mono (на сторінці вона лише для показу).
// fileId: id PDF на Google Drive (з посилання .../file/d/<ID>/view). Файл може бути приватним: скрипт бере його від вашого імені.
var PAID_GUIDES = {
  'algorytmy-2026-11': {
    price: 299, // грн. 0 = продаж вимкнено
    fileId: '1iR345ZUYgVaN1xjiHrR6PHlbFQomJn_F', // PDF «Знов ці алгоритми» у папці з таблицею лідів на Drive
    title: 'Знов ці алгоритми: що змінилося в LinkedIn у листопаді 2026 і що з цим робити',
    subject: 'Ваш гайд: знов ці алгоритми LinkedIn (листопад 2026)',
    filename: 'znov-ci-algorytmy-linkedin-2026-11.pdf',
    note: 'Попереджаємо ще раз: там матюки. Якщо вам менше 18 — зробіть собі чаю.',
    returnUrl: SITE + 'algorytmy/dyakuyu.html'
  },
  // Майстерклас: замість вкладення — сторінка доступу з відео і PDF (файли завеликі для листа).
  // videoProp: назва Script Property з id відео YouTube (доступ «за посиланням»). Id відео не пишемо в код: репозиторій публічний.
  // files: PDF у папці «Майстерклас «Інтерв'ю з експертом» — матеріали» на Drive. Папка й файли ПРИВАТНІ (доступ «Обмежено»):
  // скрипт сам читає файл від вашого імені і віддає його лише за номером оплаченого замовлення (action=file).
  // Тому id файлів у коді безпечні: без доступу до вашого Drive за ними нічого не відкрити.
  'interviews-masterclass': {
    price: 4506,
    item: "Майстерклас «Інтерв'ю з експертом»",
    title: "Інтерв'ю з експертом: як дістати матеріал для сильного контенту",
    subject: "Ваш доступ до майстеркласу «Інтерв'ю з експертом»",
    videoProp: 'VIDEO_INTERVIEWS',
    files: [
      { title: "Шпаргалка-карта інтерв'ю", about: 'Що перевіряти у відповіді експерта. 10 сторінок', id: '175MlXEddJ-DsLPQr8gMp0pXY-Jp5uST8' },
      { title: "Банк питань для інтерв'ю", about: '600+ питань і уточнень під різні прогалини. 49 сторінок', id: '1UawhQek-cL5guMGRjE0XJmIgdSliSZUN' },
      { title: 'Слайди майстеркласу', about: 'Усі схеми й приклади з відео. 35 слайдів', id: '13EFHXqr2ZXxLO0ISRHVvsmGCgi1JAnDB' }
    ],
    returnUrl: SITE + 'courses/interviews-dostup.html'
  }
};
// У відео в TikTok, Instagram і YouTube гайд 18+ обіцяли безкоштовно: хто прийшов звідти (utm_source=tiktok|instagram|youtube
// або перехід з цих сайтів), отримує його безкоштовно. Хто прийшов з сайту чи напряму — платить.
// SOCIAL_FREE_UNTIL: дата, з якої безкоштовно більше не даємо ('' = без кінцевої дати). Та сама дата — socialFreeUntil на сторінці.
var SOCIAL_FREE_GUIDE = 'algorytmy-2026-11';
var SOCIAL_FREE_UNTIL = '';
// Адреса цього web app (/exec). Сюди mono шле повідомлення про оплату.
var WEBAPP_URL = 'https://script.google.com/macros/s/AKfycbxWREKi2mLVj7D6MZSeQy48rY-PU1rmybeBSJrPEPlAGqSI0JMP1oFNOEpBChvS-FM/exec';
// Токен mono НЕ пишемо в код: Project Settings → Script Properties → MONO_TOKEN = X-Token з кабінету еквайрингу
// (web.monobank.ua або застосунок monobank для ФОП → Еквайринг → Інтернет-еквайринг → токен).
var MONO_API = 'https://api.monobank.ua/api/merchant/invoice/';
var ORDERS_SHEET_NAME = 'Оплати';
var MAX_INVOICES_PER_HOUR = 60; // захист від ботів, які клацають «Купити»

var SENDER_NAME = 'Content Chameleon';
var REPLY_TO = ''; // напр. адреса, на яку мають приходити відповіді; порожньо = ваша пошта
var SHEET_NAME = 'Ліди';
// Таблиця «Ліди — гайд «Знов ці алгоритми» (листопад 2026)» у папці на Drive (тепер у ній ліди з усіх гайдів, колонка «Гайд»)
var SHEET_ID = '1WswMXhNskF8mfC_9ntD-IWHzTgp1fQLTnbilo1IeFR8';
// Захист від спаму: скільки листів максимум за годину і за добу (решта заявок все одно пишеться в таблицю)
var MAX_MAILS_PER_HOUR = 30;
var MAX_MAILS_PER_DAY = 80;
// =========================

var ORDER_HEADERS = ['Створено', 'invoiceId', 'Замовлення', 'Email', "Ім'я", 'Гайд', 'Сума, грн', 'Статус mono',
  'Оплачено', 'Лист надіслано', 'Джерело (utm_source)', 'utm_campaign', 'Referrer', 'Відкрито разів', 'Останнє відкриття'];
// Номери колонок у «Оплати» (з 1)
var OC = { invoice: 2, order: 3, email: 4, name: 5, guide: 6, amount: 7, status: 8, paid: 9, mailed: 10, opens: 14, lastOpen: 15 };
// Щоб вимкнути доступ до майстеркласу (посилання пішло по руках), впишіть це слово в «Лист надіслано» цього замовлення.
var REVOKED = 'вимкнено';

var HEADERS = ['Дата', 'Email', "Ім'я", 'Джерело (utm_source)', 'utm_medium', 'utm_campaign', 'utm_content',
  'Referrer', 'Гайд', 'Повторно?', 'Лист надіслано', 'Статус у CRM'];

function doPost(e) {
  var p = (e && e.parameter) || {};
  if (p.mono === '1') return monoWebhook(e);
  if (p.action === 'buy') return json(createOrder(p));
  if (p.action === 'check') return json(checkOrder(p.order));
  if (p.action === 'file') return json(orderFile(p.order, p.i));
  return freeLead(p);
}

function freeLead(p) {
  var email = String(p.email || '').trim().toLowerCase();
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return out('bad email');
  // Бот: заповнив приховане поле або прийшов не з нашої форми. Відповідаємо «ok», щоб не підказувати.
  var guide = GUIDES.hasOwnProperty(p.guide) ? GUIDES[p.guide] : null;
  if (!guide && p.guide === SOCIAL_FREE_GUIDE && socialFree(p)) guide = PAID_GUIDES[SOCIAL_FREE_GUIDE];
  if (p.website || !guide) return out('ok');

  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var sheet = getSheet();
    // Повтор = ця пошта вже брала саме цей гайд (колонки B = Email, I = Гайд)
    var key = email + '|' + p.guide;
    var existing = sheet.getLastRow() > 1
      ? sheet.getRange(2, 2, sheet.getLastRow() - 1, 8).getValues().map(function (r) { return String(r[0]).toLowerCase() + '|' + r[7]; })
      : [];
    var repeat = existing.indexOf(key) !== -1;

    var mailed = 'ні';
    if (!repeat && !underMailLimit()) {
      mailed = 'ні (ліміт спаму)';
    } else if (!repeat) {
      try { sendGuide(email, safeName(p.name), guide); mailed = 'так'; }
      catch (err) { mailed = 'помилка: ' + err.message; }
    } else {
      mailed = 'ні (повтор)';
    }

    sheet.appendRow([new Date(), email, clean(p.name), clean(p.utm_source) || sourceFromReferrer(p.referrer),
      clean(p.utm_medium), clean(p.utm_campaign), clean(p.utm_content), clean(p.referrer), clean(p.guide),
      repeat ? 'так' : '', mailed, '']);
  } finally {
    lock.releaseLock();
  }
  return out('ok');
}

// Людина прийшла з TikTok, Instagram чи YouTube, а безкоштовний період ще триває
function socialFree(p) {
  if (SOCIAL_FREE_UNTIL && new Date() >= new Date(SOCIAL_FREE_UNTIL + 'T00:00:00+02:00')) return false;
  var host = String(p.referrer || '').split('/')[2] || '';
  return /tiktok|instagram|youtube/i.test(String(p.utm_source || '')) ||
    /(^|\.)(tiktok\.com|instagram\.com|youtube\.com|youtu\.be)$/i.test(host);
}

// Ім'я потрапляє в лист. Дозволяємо тільки літери, пробіли, апостроф і дефіс; якщо є щось інше
// (посилання, HTML, цифри) — звертаємось без імені, щоб форму не можна було використати для розсилки чужого тексту.
function safeName(v) {
  var n = String(v || '').replace(/\s+/g, ' ').trim();
  return /^[\p{L}' ’ʼ-]{2,40}$/u.test(n) ? n : '';
}

// Лічильники листів за годину і за добу (ScriptProperties; викликається під LockService). true = ще можна надсилати.
function underMailLimit() {
  return underLimit('mailCount', MAX_MAILS_PER_HOUR, MAX_MAILS_PER_DAY);
}

function underLimit(key, perHour, perDay) {
  var props = PropertiesService.getScriptProperties();
  var hour = Utilities.formatDate(new Date(), 'UTC', 'yyyyMMddHH');
  var day = hour.slice(0, 8);
  var c = JSON.parse(props.getProperty(key) || '{}');
  if (c.day !== day) c = { day: day, d: 0, hour: hour, h: 0 };
  if (c.hour !== hour) { c.hour = hour; c.h = 0; }
  if (c.h >= perHour || c.d >= perDay) return false;
  c.h++; c.d++;
  props.setProperty(key, JSON.stringify(c));
  return true;
}

function sendGuide(email, name, guide) {
  var hi = name ? 'Привіт, ' + name + '!' : 'Привіт!';
  var html =
    '<div style="font-family:Arial,sans-serif;font-size:16px;line-height:1.6;color:#1a1a1a;max-width:560px">' +
    '<p>' + hi + '</p>' +
    (guide.fileId
      ? '<p>Тримайте «' + guide.title + '». PDF у вкладенні до цього листа.</p>'
      : '<p>Тримайте «' + guide.title + '».</p>' +
        '<p><a href="' + guide.url + '" style="display:inline-block;background:#4F9D5F;color:#0E0F11;padding:12px 22px;' +
        'border-radius:3px;text-decoration:none;font-weight:bold">Відкрити PDF</a></p>') +
    (guide.note ? '<p>' + guide.note + '</p>' : '') +
    '<p>Решта безкоштовних матеріалів: <a href="' + SITE + 'courses/#free">content-chameleon.com/courses</a></p>' +
    '<p>Якщо щось відгукнулося або хочете розібрати свій профіль, просто відповідайте на цей лист.</p>' +
    '<p>Алекс, Content Chameleon<br><a href="' + SITE + '">content-chameleon.com</a></p>' +
    '</div>';
  var opts = { name: SENDER_NAME, htmlBody: html };
  if (guide.fileId) opts.attachments = [DriveApp.getFileById(guide.fileId).getBlob().setName(guide.filename)];
  if (REPLY_TO) opts.replyTo = REPLY_TO;
  MailApp.sendEmail(email, guide.subject,
    hi + '\n\nТримайте «' + guide.title + '»' + (guide.fileId ? ' (PDF у вкладенні)' : ': ' + guide.url) +
    '\n\nАлекс, Content Chameleon', opts);
}

// ===== ПЛАТНІ ГАЙДИ (monobank) =====

// Кнопка «Купити» на сторінці: створюємо рахунок у mono і віддаємо сторінці посилання на оплату.
function createOrder(p) {
  var email = String(p.email || '').trim().toLowerCase();
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return { error: 'email' };
  var g = PAID_GUIDES.hasOwnProperty(p.guide) ? PAID_GUIDES[p.guide] : null;
  if (p.website || !g) return { error: 'guide' };
  var token = monoToken();
  if (!g.price || !(g.fileId || g.files) || !token) return { error: 'closed' };

  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    if (!underLimit('invoiceCount', MAX_INVOICES_PER_HOUR, MAX_INVOICES_PER_HOUR * 10)) return { error: 'busy' };
    var order = 'cc-' + Utilities.getUuid().replace(/-/g, '').slice(0, 16);
    var amount = Math.round(g.price * 100); // копійки
    var res = UrlFetchApp.fetch(MONO_API + 'create', {
      method: 'post', contentType: 'application/json', muteHttpExceptions: true,
      headers: { 'X-Token': token },
      payload: JSON.stringify({
        amount: amount, ccy: 980,
        merchantPaymInfo: {
          reference: order, destination: g.item || 'Гайд «' + g.title + '»',
          basketOrder: [{ name: g.item || 'PDF-гайд «' + g.title + '»', qty: 1, sum: amount, total: amount, unit: 'шт.', code: p.guide }]
        },
        redirectUrl: g.returnUrl + '?order=' + order,
        webHookUrl: WEBAPP_URL + '?mono=1',
        validity: 86400, paymentType: 'debit'
      })
    });
    var r = {};
    try { r = JSON.parse(res.getContentText()); } catch (err) {}
    if (res.getResponseCode() !== 200 || !r.invoiceId || !r.pageUrl) {
      console.error('mono create ' + res.getResponseCode() + ': ' + res.getContentText());
      return { error: 'pay' };
    }
    getOrdersSheet().appendRow([new Date(), r.invoiceId, order, email, clean(p.name), p.guide, g.price, 'created', '', '',
      clean(p.utm_source) || sourceFromReferrer(p.referrer), clean(p.utm_campaign), clean(p.referrer)]);
    return { pageUrl: r.pageUrl };
  } finally {
    lock.releaseLock();
  }
}

// mono повідомляє про зміну статусу. Тілу повідомлення не віримо: статус перепитуємо в mono з нашим токеном.
function monoWebhook(e) {
  var body = {};
  try { body = JSON.parse((e.postData && e.postData.contents) || '{}'); } catch (err) {}
  if (typeof body.invoiceId === 'string') settle('invoice', body.invoiceId);
  return out('ok');
}

// Сторінка «Дякую» питає, чи пройшла оплата (і заодно добиває лист, якщо повідомлення від mono загубилося).
// Для майстеркласу після оплати віддає ще й матеріали (відео + PDF): номер замовлення працює як ключ доступу.
function checkOrder(order) {
  if (!/^cc-[0-9a-f]{16}$/.test(String(order || ''))) return { status: 'unknown' };
  var res = { status: settle('order', order) };
  if (res.status === 'success') {
    var sheet = getOrdersSheet();
    var rowNo = findOrderRow(sheet, OC.order, order);
    var g = rowNo ? PAID_GUIDES[sheet.getRange(rowNo, OC.guide).getValue()] : null;
    if (g && g.files) {
      res.materials = materials(g);
      countOpen(sheet, rowNo);
    }
  }
  return res;
}

// Лічильник відкриттів сторінки доступу: колонки «Відкрито разів» і «Останнє відкриття» в «Оплати».
// Багато відкриттів одного замовлення = посилання, схоже, переслали.
function countOpen(sheet, rowNo) {
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    if (sheet.getRange(1, OC.opens).getValue() === '') {
      sheet.getRange(1, OC.opens, 1, 2).setValues([['Відкрито разів', 'Останнє відкриття']]).setFontWeight('bold');
    }
    var cell = sheet.getRange(rowNo, OC.opens);
    cell.setValue((Number(cell.getValue()) || 0) + 1);
    sheet.getRange(rowNo, OC.lastOpen).setValue(new Date());
  } finally {
    lock.releaseLock();
  }
}

// Що бачить сторінка доступу: назви файлів і номери, без id на Drive. Самі файли — через orderFile.
function materials(g) {
  return {
    title: g.item || g.title,
    video: videoId(g),
    files: g.files.map(function (f, i) { return { title: f.title, about: f.about || '', i: i }; })
  };
}

function videoId(g) {
  return (g.videoProp && PropertiesService.getScriptProperties().getProperty(g.videoProp)) || '';
}

// Сторінка доступу просить PDF: віддаємо файл (base64) лише для оплаченого й не вимкненого замовлення.
// Файл на Drive приватний, тож іншого шляху до нього немає.
function orderFile(order, i) {
  if (!/^cc-[0-9a-f]{16}$/.test(String(order || ''))) return { error: 'order' };
  if (settle('order', order) !== 'success') return { error: 'access' };
  var sheet = getOrdersSheet();
  var rowNo = findOrderRow(sheet, OC.order, order);
  var g = rowNo ? PAID_GUIDES[sheet.getRange(rowNo, OC.guide).getValue()] : null;
  var f = g && g.files && /^\d{1,2}$/.test(String(i)) ? g.files[Number(i)] : null;
  if (!f) return { error: 'file' };
  var file = DriveApp.getFileById(f.id);
  return { name: f.filename || file.getName(), data: Utilities.base64Encode(file.getBlob().getBytes()) };
}

// Знаходить замовлення, перепитує статус у mono, оновлює рядок і один раз надсилає гайд.
// Повертає: success | processing | failure | revoked | unknown
function settle(by, id) {
  var lock = LockService.getScriptLock();
  lock.waitLock(25000);
  try {
    var sheet = getOrdersSheet();
    var rowNo = findOrderRow(sheet, by === 'invoice' ? OC.invoice : OC.order, id);
    if (!rowNo) return 'unknown';
    var row = sheet.getRange(rowNo, 1, 1, ORDER_HEADERS.length).getValues()[0];
    if (row[OC.mailed - 1] === REVOKED) return 'revoked';
    if (row[OC.mailed - 1] === 'так') return 'success';

    var res = UrlFetchApp.fetch(MONO_API + 'status?invoiceId=' + encodeURIComponent(row[OC.invoice - 1]), {
      headers: { 'X-Token': monoToken() }, muteHttpExceptions: true
    });
    var st = {};
    try { st = JSON.parse(res.getContentText()); } catch (err) {}
    if (res.getResponseCode() !== 200 || !st.status) return 'processing';
    sheet.getRange(rowNo, OC.status).setValue(st.status);

    if (st.status === 'success') {
      var g = PAID_GUIDES[row[OC.guide - 1]];
      var paidOk = g && st.ccy === 980 && st.amount === Math.round(Number(row[OC.amount - 1]) * 100);
      if (!paidOk) { sheet.getRange(rowNo, OC.mailed).setValue('ні: сума не збігається, перевірте вручну'); return 'processing'; }
      sheet.getRange(rowNo, OC.paid).setValue(new Date());
      try {
        sendPaidGuide(row[OC.email - 1], safeName(row[OC.name - 1]), g, row[OC.order - 1]);
        sheet.getRange(rowNo, OC.mailed).setValue('так');
      } catch (err) {
        sheet.getRange(rowNo, OC.mailed).setValue('помилка: ' + err.message);
      }
      return 'success';
    }
    if (st.status === 'failure' || st.status === 'expired' || st.status === 'reversed') return 'failure';
    return 'processing'; // created | processing | hold
  } finally {
    lock.releaseLock();
  }
}

function monoToken() {
  return PropertiesService.getScriptProperties().getProperty('MONO_TOKEN') || '';
}

function findOrderRow(sheet, col, id) {
  var n = sheet.getLastRow() - 1;
  if (n < 1) return 0;
  var vals = sheet.getRange(2, col, n, 1).getValues();
  for (var i = n - 1; i >= 0; i--) if (String(vals[i][0]) === id) return i + 2;
  return 0;
}

function sendPaidGuide(email, name, g, order) {
  if (g.files) return sendCourseAccess(email, name, g, order);
  var hi = name ? 'Привіт, ' + name + '!' : 'Привіт!';
  var pdf = DriveApp.getFileById(g.fileId).getBlob().setName(g.filename);
  var html =
    '<div style="font-family:Arial,sans-serif;font-size:16px;line-height:1.6;color:#1a1a1a;max-width:560px">' +
    '<p>' + hi + '</p>' +
    '<p>Дякуємо за покупку! Гайд «' + g.title + '» у вкладенні до цього листа.</p>' +
    (g.note ? '<p>' + g.note + '</p>' : '') +
    '<p>Безкоштовні матеріали: <a href="' + SITE + 'courses/#free">content-chameleon.com/courses</a></p>' +
    '<p>Якщо щось не відкривається або є питання, просто відповідайте на цей лист.</p>' +
    '<p>Алекс, Content Chameleon<br><a href="' + SITE + '">content-chameleon.com</a></p>' +
    '</div>';
  var opts = { name: SENDER_NAME, htmlBody: html, attachments: [pdf] };
  if (REPLY_TO) opts.replyTo = REPLY_TO;
  MailApp.sendEmail(email, g.subject,
    hi + '\n\nДякуємо за покупку! Гайд «' + g.title + '» у вкладенні.\n\nАлекс, Content Chameleon', opts);
}

// Лист з доступом до майстеркласу: кнопка на сторінку доступу, відео і всі PDF посиланнями (у вкладення не влазять).
function sendCourseAccess(email, name, g, order) {
  var hi = name ? 'Привіт, ' + name + '!' : 'Привіт!';
  var m = materials(g);
  var page = g.returnUrl + '?order=' + order;
  var video = m.video ? 'https://youtu.be/' + m.video : page;
  var btn = 'display:inline-block;background:#4F9D5F;color:#0E0F11;padding:12px 22px;border-radius:3px;text-decoration:none;font-weight:bold';
  var html =
    '<div style="font-family:Arial,sans-serif;font-size:16px;line-height:1.6;color:#1a1a1a;max-width:560px">' +
    '<p>' + hi + '</p>' +
    '<p>Дякуємо за покупку! Ось ваш доступ до майстеркласу «' + g.title + '». Усе зібрали на одній сторінці: відео і матеріали.</p>' +
    '<p><a href="' + page + '" style="' + btn + '">Відкрити майстерклас</a></p>' +
    '<p style="margin-top:24px"><b>Відео:</b> <a href="' + video + '">дивитися на YouTube</a></p>' +
    '<p style="margin-bottom:4px"><b>Матеріали (PDF), завантажити можна на сторінці майстеркласу:</b></p><ul style="padding-left:20px;margin-top:0">' +
    m.files.map(function (f) {
      return '<li style="margin-bottom:6px">' + f.title +
        (f.about ? '<br><span style="color:#666;font-size:14px">' + f.about + '</span>' : '') + '</li>';
    }).join('') + '</ul>' +
    '<p>Збережіть цей лист: посилання постійне. Будь ласка, не пересилайте його іншим, це навчання за гроші й праця Євгена.</p>' +
    '<p>Якщо щось не відкривається або є питання до Євгена, просто відповідайте на цей лист.</p>' +
    '<p>Алекс, Content Chameleon<br><a href="' + SITE + '">content-chameleon.com</a></p>' +
    '</div>';
  var text = hi + '\n\nДякуємо за покупку! Майстерклас «' + g.title + '» (відео і PDF):\n' + page +
    '\n\nВідео: ' + video +
    '\n\nАлекс, Content Chameleon';
  var opts = { name: SENDER_NAME, htmlBody: html };
  if (REPLY_TO) opts.replyTo = REPLY_TO;
  MailApp.sendEmail(email, g.subject, text, opts);
}

// Видати доступ вручну (оплатили напряму, не через сайт). Впишіть пошту й ім'я, натисніть Run.
// Створює рядок у «Оплати» (invoiceId = manual) і надсилає той самий лист, що й після оплати на сайті.
function grantManual() {
  var EMAIL = '';
  var NAME = '';
  var GUIDE = 'interviews-masterclass';
  if (!EMAIL) throw new Error('Впишіть EMAIL');
  grantAccess(EMAIL, NAME, GUIDE, 'manual');
}

function grantAccess(email, name, guide, kind) {
  var g = PAID_GUIDES[guide];
  if (!g) throw new Error('Немає такого продукту: ' + guide);
  var order = 'cc-' + Utilities.getUuid().replace(/-/g, '').slice(0, 16);
  var sheet = getOrdersSheet();
  sheet.appendRow([new Date(), kind, order, String(email).trim().toLowerCase(), name, guide, kind === 'test' ? 0 : g.price, kind,
    new Date(), '', kind, '', '']);
  var row = sheet.getLastRow();
  sendPaidGuide(String(email).trim(), safeName(name), g, order);
  sheet.getRange(row, OC.mailed).setValue('так');
  console.log('Надіслано на ' + email + ', сторінка доступу: ' + (g.returnUrl + '?order=' + order));
}

function getOrdersSheet() {
  var ss = SpreadsheetApp.openById(SHEET_ID);
  var sheet = ss.getSheetByName(ORDERS_SHEET_NAME) || ss.insertSheet(ORDERS_SHEET_NAME);
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(ORDER_HEADERS);
    sheet.setFrozenRows(1);
    sheet.getRange(1, 1, 1, ORDER_HEADERS.length).setFontWeight('bold');
  }
  return sheet;
}

// Запасний варіант, якщо повідомлення від mono загубилося і людина не повернулася на сторінку «Дякую»:
// перевіряє всі неоплачені замовлення за останні 2 доби. Можна запускати вручну або тригером раз на 15 хвилин.
function recheckPending() {
  var sheet = getOrdersSheet();
  var n = sheet.getLastRow() - 1;
  if (n < 1) return;
  var rows = sheet.getRange(2, 1, n, ORDER_HEADERS.length).getValues();
  var since = Date.now() - 2 * 24 * 3600 * 1000;
  rows.forEach(function (r) {
    var done = r[OC.mailed - 1] === 'так' || r[OC.mailed - 1] === REVOKED || /^(failure|expired|reversed)$/.test(r[OC.status - 1]);
    if (!done && new Date(r[0]).getTime() > since) settle('invoice', String(r[OC.invoice - 1]));
  });
}

// Запустіть вручну (Run) після налаштування оплати: дасть дозволи (Drive, зовнішні запити),
// перевірить токен mono і надішле вам на пошту платний гайд, як його отримає покупець.
function testPaidSetup() {
  getOrdersSheet();
  if (!monoToken()) throw new Error('Немає MONO_TOKEN у Script Properties');
  var res = UrlFetchApp.fetch('https://api.monobank.ua/api/merchant/details', { headers: { 'X-Token': monoToken() }, muteHttpExceptions: true });
  console.log('mono: ' + res.getResponseCode() + ' ' + res.getContentText());
  if (res.getResponseCode() !== 200) throw new Error('mono не прийняв токен');
  sendPaidGuide(Session.getActiveUser().getEmail(), 'Тест', PAID_GUIDES['algorytmy-2026-11']);
}

// Надсилає вам справжній лист з доступом до майстеркласу, як його отримає покупець (з робочою кнопкою).
// У «Оплати» з'явиться рядок «test» із сумою 0.
function testCourseMail() {
  grantAccess(Session.getActiveUser().getEmail(), 'Тест', 'interviews-masterclass', 'test');
}

function getSheet() {
  var ss = SpreadsheetApp.openById(SHEET_ID);
  var sheet = ss.getSheetByName(SHEET_NAME) || ss.insertSheet(SHEET_NAME);
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(HEADERS);
    sheet.setFrozenRows(1);
    sheet.getRange(1, 1, 1, HEADERS.length).setFontWeight('bold');
  }
  return sheet;
}

function sourceFromReferrer(ref) {
  ref = String(ref || '').toLowerCase();
  if (!ref) return 'direct';
  if (ref.indexOf('tiktok') !== -1) return 'tiktok';
  if (ref.indexOf('instagram') !== -1) return 'instagram';
  if (ref.indexOf('youtube') !== -1 || ref.indexOf('youtu.be') !== -1) return 'youtube';
  if (ref.indexOf('linkedin') !== -1 || ref.indexOf('lnkd.in') !== -1) return 'linkedin';
  if (ref.indexOf('facebook') !== -1) return 'facebook';
  return 'other';
}

// Блокує формули в клітинках (хтось може ввести "=..." замість імені)
function clean(v) {
  v = String(v || '').trim().slice(0, 300);
  return /^[=+\-@]/.test(v) ? "'" + v : v;
}

function json(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}

function out(s) {
  return ContentService.createTextOutput(s).setMimeType(ContentService.MimeType.TEXT);
}

// Запустіть один раз вручну (кнопка Run), щоб дати дозволи і отримати тестовий лист на свою пошту
function testSetup() {
  getSheet();
  sendGuide(Session.getActiveUser().getEmail(), 'Тест', GUIDES['storytelling']);
}
