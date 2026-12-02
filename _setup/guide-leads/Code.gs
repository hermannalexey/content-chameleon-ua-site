// Content Chameleon — збір пошт з лендінгів гайдів (content-chameleon.com/algorytmy/ і /guides/*)
// Окремий проєкт Apps Script, пише в таблицю за SHEET_ID. Інструкція: _setup/guide-leads/README.md у репозиторії сайту.
// Що робить: кожна заявка = новий рядок у вкладці «Ліди» + лист людині з посиланням на гайд.

// ===== НАЛАШТУВАННЯ =====
var SITE = 'https://www.content-chameleon.com/';
// Усі гайди, які роздає форма. Ключ = поле guide на сторінці (window.GUIDE.id).
// url: повне посилання на PDF. title: назва в листі. note: додатковий рядок у листі (необов'язково).
var GUIDES = {
  'algorytmy-2026-11': {
    url: SITE + 'algorytmy/znov-ci-algorytmy-linkedin-2026-11.pdf',
    title: 'Знов ці алгоритми: що змінилося в LinkedIn у листопаді 2026 і що з цим робити',
    subject: 'Ваш гайд: знов ці алгоритми LinkedIn (листопад 2026)',
    note: 'Попереджаємо ще раз: там матюки. Якщо вам менше 18 — зробіть собі чаю.'
  },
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
var SENDER_NAME = 'Content Chameleon';
var REPLY_TO = ''; // напр. адреса, на яку мають приходити відповіді; порожньо = ваша пошта
var SHEET_NAME = 'Ліди';
// Таблиця «Ліди — гайд «Знов ці алгоритми» (листопад 2026)» у папці на Drive (тепер у ній ліди з усіх гайдів, колонка «Гайд»)
var SHEET_ID = '1WswMXhNskF8mfC_9ntD-IWHzTgp1fQLTnbilo1IeFR8';
// Захист від спаму: скільки листів максимум за годину і за добу (решта заявок все одно пишеться в таблицю)
var MAX_MAILS_PER_HOUR = 30;
var MAX_MAILS_PER_DAY = 80;
// =========================

var HEADERS = ['Дата', 'Email', "Ім'я", 'Джерело (utm_source)', 'utm_medium', 'utm_campaign', 'utm_content',
  'Referrer', 'Гайд', 'Повторно?', 'Лист надіслано', 'Статус у CRM'];

function doPost(e) {
  var p = (e && e.parameter) || {};
  var email = String(p.email || '').trim().toLowerCase();
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return out('bad email');
  // Бот: заповнив приховане поле або прийшов не з нашої форми. Відповідаємо «ok», щоб не підказувати.
  var guide = GUIDES.hasOwnProperty(p.guide) ? GUIDES[p.guide] : null;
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

// Ім'я потрапляє в лист. Дозволяємо тільки літери, пробіли, апостроф і дефіс; якщо є щось інше
// (посилання, HTML, цифри) — звертаємось без імені, щоб форму не можна було використати для розсилки чужого тексту.
function safeName(v) {
  var n = String(v || '').replace(/\s+/g, ' ').trim();
  return /^[\p{L}' ’ʼ-]{2,40}$/u.test(n) ? n : '';
}

// Лічильники листів за годину і за добу (ScriptProperties; викликається під LockService). true = ще можна надсилати.
function underMailLimit() {
  var props = PropertiesService.getScriptProperties();
  var now = new Date();
  var hour = Utilities.formatDate(now, 'UTC', 'yyyyMMddHH');
  var day = hour.slice(0, 8);
  var c = JSON.parse(props.getProperty('mailCount') || '{}');
  if (c.day !== day) c = { day: day, d: 0, hour: hour, h: 0 };
  if (c.hour !== hour) { c.hour = hour; c.h = 0; }
  if (c.h >= MAX_MAILS_PER_HOUR || c.d >= MAX_MAILS_PER_DAY) return false;
  c.h++; c.d++;
  props.setProperty('mailCount', JSON.stringify(c));
  return true;
}

function sendGuide(email, name, guide) {
  var hi = name ? 'Привіт, ' + name + '!' : 'Привіт!';
  var html =
    '<div style="font-family:Arial,sans-serif;font-size:16px;line-height:1.6;color:#1a1a1a;max-width:560px">' +
    '<p>' + hi + '</p>' +
    '<p>Тримайте «' + guide.title + '».</p>' +
    '<p><a href="' + guide.url + '" style="display:inline-block;background:#4F9D5F;color:#0E0F11;padding:12px 22px;' +
    'border-radius:3px;text-decoration:none;font-weight:bold">Відкрити PDF</a></p>' +
    (guide.note ? '<p>' + guide.note + '</p>' : '') +
    '<p>Решта безкоштовних матеріалів: <a href="' + SITE + 'courses/#free">content-chameleon.com/courses</a></p>' +
    '<p>Якщо щось відгукнулося або хочете розібрати свій профіль, просто відповідайте на цей лист.</p>' +
    '<p>Алекс, Content Chameleon<br><a href="' + SITE + '">content-chameleon.com</a></p>' +
    '</div>';
  var opts = { name: SENDER_NAME, htmlBody: html };
  if (REPLY_TO) opts.replyTo = REPLY_TO;
  MailApp.sendEmail(email, guide.subject,
    hi + '\n\nТримайте «' + guide.title + '»: ' + guide.url + '\n\nАлекс, Content Chameleon', opts);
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

function out(s) {
  return ContentService.createTextOutput(s).setMimeType(ContentService.MimeType.TEXT);
}

// Запустіть один раз вручну (кнопка Run), щоб дати дозволи і отримати тестовий лист на свою пошту
function testSetup() {
  getSheet();
  sendGuide(Session.getActiveUser().getEmail(), 'Тест', GUIDES['storytelling']);
}
