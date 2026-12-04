#!/usr/bin/env python3
"""Builds the free-materials pages from the data below.

Writes:
  guides/<slug>.html            one landing page per guide (email form -> PDF)
  courses/index.html            the library grid between <!-- LIBRARY:START --> and <!-- LIBRARY:END -->

To add a guide: put the PDF in guides/files/, the cover and 3 pages in images/guides/<slug>/
(cover.jpg, page-XX.jpg), the OG picture as images/guides/<slug>/og.jpg, add an entry to
GUIDES below and the same id to GUIDES in _setup/guide-leads/Code.gs (then redeploy the script).
Then run:
    python3 _setup/build-guides.py
    python3 _setup/render-chrome.py
    python3 _setup/sitemap-lastmod.py
"""
import html, json, pathlib, re

root = pathlib.Path(__file__).resolve().parent.parent
SITE = "https://www.content-chameleon.com/"
ENDPOINT = "https://script.google.com/macros/s/AKfycbxWREKi2mLVj7D6MZSeQy48rY-PU1rmybeBSJrPEPlAGqSI0JMP1oFNOEpBChvS-FM/exec"

# Order = order in the library. "page": None means the guide has its own hand-made page (href).
GUIDES = [
    dict(
        slug="algorytmy-linkedin", acc="green", tag="Новий", kind="Гайд · 12 сторінок",
        pdf="algorytmy-linkedin-lystopad-2026-content-chameleon.pdf",
        imgs=["cover.jpg", "page-03.jpg", "page-11.jpg"],
        title="Алгоритми LinkedIn: що змінилося в листопаді 2026",
        h1=("Алгоритми LinkedIn:", "що змінилося в листопаді 2026"),
        card="Ми прочитали 130+ сторінок звіту про оновлення LinkedIn і коротко переказали: що змінилося і що з цим робити.",
        desc="Безкоштовний гайд від Content Chameleon: що змінилося в алгоритмах LinkedIn у листопаді 2026 за Algorithm Insights Report і що з цим робити — перший рядок, регулярність, охоплення, формати, AI-пошук.",
        leads=["Ми прочитали 130+ сторінок звіту про оновлення LinkedIn, щоб не тягнути кота за алгоритми. І коротко розказуємо, що змінилося в листопаді 2026 і що з цим робити.",
               "Спокійна версія для всіх: з цифрами зі звіту і конкретним «що робити» до кожної зміни."],
        inside_h="Десять змін в алгоритмі. До кожної — що робити",
        inside=[
            ("Перший рядок допису", "Починайте з конкретики, а не з риторичного питання. Особиста історія на старті дає ×1,27 охоплення."),
            ("Регулярність", "Один вірусний допис не замінить регулярного контенту. 2–3 нішеві дописи на тиждень дають ×2,55 показів."),
            ("Корпоративні сторінки", "Сторінки компаній отримують менше охоплення, ніж особисті профілі. Залучайте фаундерів і команду, а не просто просіть Repost."),
            ("Охоплення", "Середнє охоплення впало на 14,9%, але взаємодіяти менше не стали. Дивіться на переходи в профіль, контакти й повідомлення."),
            ("Теми", "LinkedIn усе краще розуміє, про що ви і для кого. Оберіть кілька тем, у яких хочете бути впізнаваними."),
            ("Контент", "Менше загальних роздумів, більше того, що ви бачили на власні очі: випадки, рішення, помилки, цифри."),
            ("Публікація", "Значна частина охоплення приходить пізніше, ніж за дві години. Не робіть висновків через 40 хвилин."),
            ("Формати", "Не робіть карусель із того, що можна сказати одним абзацом. Обирайте формат під зміст."),
            ("AI-пошук", "ChatGPT, Claude і Perplexity цитують LinkedIn. Статті там цитуються в 3,6 раза частіше за звичайні дописи."),
            ("Висновок", "Короткий план на шість пунктів. І не перебудовуйте всю стратегію після кожного апдейту."),
        ],
        next=("Те саме, але з матюками?", "Є версія 18+ для тих, кого вже все втомило: той самий звіт, переказаний живою мовою, з цифрами і без цензури.",
              "algorytmy/", "Версія 18+ →"),
    ),
    dict(
        slug="algorytmy", page=None, href="algorytmy/", acc="orange", tag="18+ · з матюками",
        kind="Гайд · 14 сторінок", paid=True,
        # Платний: ціну тримати однаковою тут, у window.GUIDE.price на algorytmy/index.html і dyakuyu.html та в PAID_GUIDES у Code.gs
        price=299,
        title="Знов ці алгоритми: версія 18+",
        card="Той самий звіт про листопадові зміни LinkedIn, але живою мовою, з матюками і без цензури. Бо всіх уже все втомило.",
        imgs=["cover.jpg", "page-04.jpg", "page-13.jpg"],
    ),
    dict(
        slug="start-writing", acc="purple", kind="Гайд · 27 сторінок",
        pdf="yak-pochaty-pysaty-v-linkedin-content-chameleon.pdf",
        imgs=["cover.jpg", "page-04.jpg", "page-08.jpg"],
        title="Як почати писати в LinkedIn і про шо",
        h1=("Як почати писати", "в LinkedIn і про шо"),
        card="Що писати, коли «нема про що», навіщо хуки, як знайти свій тон і перестати циклитись на охопленнях.",
        desc="Безкоштовний гайд від Content Chameleon: про що писати в LinkedIn, як продавати текстом, не продаючи, навіщо хуки, як знайти тон оф войс і не циклитись на vanity metrics.",
        leads=["Короткий підсумок ефіру Хамелеонів про тексти. Що писати, коли «нема про що», навіщо хуки і чому коментарі важливіші за реакції.",
               "Живою мовою і з прикладами «не так, а так». Для фаундерів і експертів, які давно збираються почати."],
        inside_h="Від «шоб шо?» до лонгріду, який дочитують",
        inside=[
            ("З чого почати", "Спершу питання «шоб шо?». А теми вже є: за що вас хвалять клієнти і що вас постійно питають."),
            ("Сторітел без драматургії", "Не «ми покращили онбординг», а «новий менеджер перестав питати, де ця штука»."),
            ("Як продавати, не продаючи", "Довгий цикл продажу схожий на побачення: корисне, заперечення, процеси й результати замість «прівєт, купи»."),
            ("Хуки", "Причина спинитися серед мемів і котів. І чому хук заради хуку та штампи перетворюються на шум."),
            ("Моделі дописів", "«Як ми це зробили», спостереження, контраст, питання, кейс. Але в центрі завжди думка, а не модель."),
            ("Коментарі важливіші за реакції", "Коментар — це окремий допис. А потенційні клієнти часто взагалі не лайкають: читають мовчки."),
            ("Тон оф войс", "Звучати як у житті чи створити нове звучання: лексика, довжина речень, рівень конкретики."),
            ("Метрики, офер і розклад", "Чому допис на 800 переглядів приводить клієнта, слабкий офер текст не рятує, а «ідеального часу» немає."),
            ("Лонгріди", "Кожен абзац відкриває нове питання: теза, деталь, питання. І не закривайте інтригу в другому абзаці."),
        ],
        next=("Хочете глибше про історії й хуки?", "На курсі Ксенії Куцої розбираємо, як знаходити деталь, з якої читач сам добудує історію, і перше речення, на якому він зупиниться.",
              "courses/storytelling.html", "Курс «Сторітел та хуки» →"),
    ),
    dict(
        slug="storytelling", acc="purple", kind="Гайд · 19 сторінок",
        pdf="yak-pysaty-istorii-content-chameleon.pdf",
        imgs=["cover.jpg", "page-05.jpg", "page-08.jpg"],
        title="Як писати історії для соцмереж і не тільки",
        h1=("Як писати історії", "для соцмереж і не тільки"),
        card="Одна впізнавана деталь замість шляху героя. Три рівні деталей і алгоритм, як із буденної ситуації зробити допис.",
        desc="Безкоштовний конспект ефіру про сторітел від Content Chameleon: три рівні деталі, вправа на спостережливість і алгоритм, як із побутової ситуації зробити допис для LinkedIn.",
        leads=["Міні-конспект ефіру про сторітел. Не про шлях героя і драматургію, а про одну впізнавану деталь, з якої читач сам добудує цілу сцену.",
               "З прикладами з особистих історій, B2B-дописів і маркетингу продукту."],
        inside_h="Як побачити історію там, де інші бачать звичайний день",
        inside=[
            ("Впізнаваний досвід", "Чому «Буду за 5 хвилин» — уже історія: читач добудовує сцену зі свого досвіду."),
            ("Три рівні деталі", "Декорація, підтекст і деталь, з якої розгортається ціла історія. «На столі стояли три чашки. Всі Віталікові»."),
            ("Один принцип, різні контексти", "Особисті історії, професійні дописи, маркетинг продукту: показати момент, а не описати послугу."),
            ("Як помічати влучні деталі", "Вправа: берете абстрактне «він мікроменеджер» і перекладаєте в конкретну поведінку."),
            ("Чому впізнаване поширюють", "Людина впізнає себе й відправляє в чатик: «Гля, це ж ми!»"),
            ("З побутової ситуації в допис", "Чотири кроки: записати як було, знайти цікаве, пошукати схоже в професії, обрати ракурс."),
            ("Як знайти історію, коли тема вже є", "Відмотати тезу до конкретного вечора, коли це сталося з вами, і знайти конфлікт."),
            ("Як не зіпсувати хорошу історію", "Забагато декорацій, персонажі говорять як дописи в LinkedIn, штампи і зайві висновки."),
        ],
        next=("Хочете, щоб так виходило щоразу?", "Курс Ксенії Куцої «Сторітел та хуки»: як показувати, а не пояснювати, і писати перше речення, на якому читач зупиниться.",
              "courses/storytelling.html", "Курс «Сторітел та хуки» →"),
    ),
    dict(
        slug="post-review", acc="teal", kind="Карусель · 8 слайдів",
        pdf="7-tekhnik-revyu-dopysu-content-chameleon.pdf",
        imgs=["cover.jpg", "page-02.jpg", "page-06.jpg"],
        title="7 неочевидних технік ревʼю допису",
        h1=("7 технік ревʼю", "допису перед публікацією"),
        card="Як перевірити текст, коли очі вже замилились: від читання вголос до тесту «ну і що?».",
        desc="Безкоштовна карусель від Content Chameleon: 7 неочевидних технік, як перевірити допис для LinkedIn перед публікацією.",
        leads=["Неочевидні способи перевірити текст, коли очі вже замилились. До кожної техніки коротке «що робити»."],
        inside_h="Сім перевірок, які ловлять те, що пропускає вичитка",
        inside=[
            ("Прочитайте вголос", "Спіткнулися ви — спіткнеться читач. Читайте так, ніби розповідаєте другові за кавою."),
            ("Дайте прочитати тому, хто не з вашої ніші", "Спитайте, чи людина вловила суть і що її зачепило. «Гарно написано» — не відповідь."),
            ("Дайте допису настоятися 24 години", "Через годину ви бачите текст таким, яким хотіли. Через добу — таким, яким він є."),
            ("Змініть формат перед перевіркою", "Ніколи не перевіряйте у Word. Скопіюйте в прев'ю LinkedIn, нотатки чи Telegram."),
            ("Тест «ну і що?»", "Після кожного абзацу питайте: що з цього читачеві? Якщо нічого — видаляйте."),
            ("Перевірте на двозначності", "Те, що для вас іронія, для когось образа. Уявіть найчутливішого читача з вашої аудиторії."),
            ("Заберіть хук і прочитайте окремо", "Перший рядок працює як заголовок. Не звучить сам — переписуйте, поки не звучатиме."),
        ],
        next=("Техніка №4 у нас уже готова", "Вставте текст у безкоштовне прев'ю і побачте допис так, як його побачить читач у стрічці LinkedIn, з обрізанням після «…ще».",
              "tools/post-preview.html", "Прев'ю допису LinkedIn →"),
    ),
    dict(
        slug="vanity-metrics", acc="purple", kind="Карусель · 7 слайдів",
        pdf="6-vanity-metryk-linkedin-content-chameleon.pdf",
        imgs=["cover.jpg", "page-02.jpg", "page-04.jpg"],
        title="6 vanity-метрик у LinkedIn, які ви приймаєте за KPI",
        h1=("6 vanity-метрик", "які ви приймаєте за KPI"),
        card="Підписники, лайки, перегляди і навіть SSI. Що з них нічого не каже про клієнтів і на що дивитися натомість.",
        desc="Безкоштовна карусель від Content Chameleon: 6 vanity-метрик у LinkedIn і що міряти натомість, щоб бачити клієнтів, а не цифри.",
        leads=["Підписники, лайки, перегляди і навіть Social Selling Index. Що з цього нічого не каже про клієнтів і на що дивитися натомість."],
        inside_h="Шість цифр, які тішать, і що міряти замість них",
        inside=[
            ("Підписники", "30 тис. фоловерів — це 30 тис. людей, яких ви не знаєте. Натомість: хто підписався, перегляди профілю, пошукові запити."),
            ("Лайки", "Лайк ставлять і ті, хто не дочитав. Натомість: збереження, пересилання в DM і зміст коментарів."),
            ("Перегляди", "Перегляд ≠ прочитання. Натомість: engagement rate, частка збережень і переходи в профіль."),
            ("Кількість дописів", "90 дописів без результату — це 90 дописів у нікуди. Натомість: скільки з них принесли DM чи дзвінок."),
            ("Social Selling Index", "Навіть сам LinkedIn пише, що SSI не завжди корелює з продажами. Натомість: запити в DM, дзвінки, угоди."),
            ("Engagement rate без сегментації", "Якщо вас лайкають колеги, це не ваш ринок. Натомість: залучення саме від ICP."),
        ],
        next=("Хочете бачити в LinkedIn клієнтів, а не охоплення?", "Розкажіть, що у вас зараз, і ми покажемо, які цифри справді варто рахувати саме вам.",
              "contact.html", "Забронювати зустріч →"),
    ),
    dict(
        slug="outdated-tactics", acc="green", kind="Карусель · 7 слайдів",
        pdf="6-taktyk-mynuloi-epokhy-linkedin-2026-content-chameleon.pdf",
        imgs=["cover.jpg", "page-03.jpg", "page-04.jpg"],
        title="LinkedIn 2026: 6 тактик із минулої епохи",
        h1=("LinkedIn 2026:", "6 тактик із минулої епохи"),
        card="Pods, хештеги, «класні інсайти, дякую!». Що працювало раніше, як тепер і що робити замість.",
        desc="Безкоштовна карусель від Content Chameleon: 6 тактик у LinkedIn, які більше не працюють у 2026 році, і що робити натомість.",
        leads=["Engagement pods, підписка на хештеги, шаблонні коментарі. Що працювало раніше, як це працює тепер і що робити замість."],
        inside_h="Раніше, тепер і що робити",
        inside=[
            ("Hashtag follows", "LinkedIn прибрав підписку на хештеги. Вплітайте ключові слова своєї теми прямо в текст."),
            ("Engagement pods", "Скоординовані лайки алгоритм розпізнає і ріже охоплення. Коментуйте дописи своєї ЦА."),
            ("«Класні інсайти, дякую!»", "Шаблонні коментарі фільтруються. Пишіть коментарі як міні-дописи."),
            ("30-хвилинні вебінари в стрічці", "LinkedIn розвиває коротке вертикальне відео. Робіть нарізки по 60 секунд і з субтитрами."),
            ("Дописи з корпоративних сторінок", "Мережі працівників у середньому в 10 разів більші. Зробіть себе й команду обличчями бренду."),
            ("Один вірусний допис", "Алгоритм показує контент тим, кого цікавить ваша тема. 2–3 нішеві дописи на тиждень."),
        ],
        next=("А що ще змінилося в листопаді?", "У гайді про алгоритми переказали 130+ сторінок звіту про оновлення LinkedIn: 10 змін і що з кожною робити.",
              "guides/algorytmy-linkedin.html", "Гайд про алгоритми →"),
    ),
    dict(
        slug="linkedin-audit", acc="teal", kind="Карусель · 10 слайдів",
        pdf="audyt-linkedin-3-zony-content-chameleon.pdf",
        imgs=["cover.jpg", "page-06.jpg", "page-08.jpg"],
        title="Аудит LinkedIn: аутріч, контент і коментарі",
        h1=("Аудит LinkedIn:", "де саме не йде результат"),
        card="Контент є, аутріч робиться, коментарі пишуться. А результату нема. Що перевіряти в кожній із трьох зон.",
        desc="Безкоштовна карусель від Content Chameleon: як ми проводимо аудит LinkedIn у трьох зонах — outreach, content, engagement — і що отримуємо на виході.",
        leads=["Контент є. Аутріч робиться. Коментарі пишуться. А де ж тоді результат?",
               "Як ми дивимося на LinkedIn як на систему і що саме перевіряємо в аутрічі, контенті й коментарях."],
        inside_h="Три зони, які ми перевіряємо, поки ви не вклали ще кілька місяців не туди",
        inside=[
            ("Чому «робити більше» не працює", "Більше повідомлень, дописів і нових скриптів не допоможуть, якщо проблема взагалі не там."),
            ("Outreach audit", "ICP, stop / wish lists, валідація компаній, CRM, персоналізація повідомлень, follow-up і профіль."),
            ("Content audit", "Чи потрапляє контент у запит ICP, формати, перший рядок, баланс тем, регулярність, CTA в профілі."),
            ("Engagement audit", "Кого ви коментуєте, наскільки свіжі дописи, чи звучать коментарі як живі і чи профіль конвертує."),
            ("Що на виході", "Карта ICP, шаблон CRM, контент-план на 3 місяці, приклади хуків, шаблони коментарів."),
            ("7 варіантів аудиту", "Від аудиту коментарів за 2 тижні до Full Pipeline Audit за 4 місяці."),
        ],
        next=("Хочете такий аудит для себе?", "Подивіться формати й терміни або одразу забронюйте зустріч: скажемо, з якої зони почати.",
              "audits.html", "Аудити Content Chameleon →"),
    ),
    dict(
        slug="matrix", page=None, href="courses/matrix.html", acc="green", wide=True,
        kind="Відео + PDF · 38 сторінок",
        title="Матриця компетенцій LinkedIn-копірайтера",
        card="9 компетенцій на трьох рівнях і процес оцінки на 15–30 хвилин: для самооцінки копірайтера й оцінки команди.",
        imgs_abs=["images/matrix/cover.jpg", "images/matrix/levels.jpg", "images/matrix/table.jpg"],
    ),
]

def esc(s): return html.escape(s, quote=True)

def imgs_of(g, base):
    if "imgs_abs" in g: return [base + p for p in g["imgs_abs"]]
    return [f"{base}images/guides/{g['slug']}/{p}" for p in g["imgs"]]

def href_of(g, base):
    return base + (g["href"] if g.get("page", True) is None else f"guides/{g['slug']}.html")

def stack(g, base, alt):
    srcs = imgs_of(g, base)
    w, h = (1400, 788) if g.get("wide") else (608, 760)
    out = [f'<img src="{srcs[0]}" alt="{esc(alt)}" width="{w}" height="{h}" loading="lazy">']
    out += [f'<img src="{s}" alt="" width="{w}" height="{h}" loading="lazy">' for s in srcs[1:]]
    cls = "pg-stack pg-stack--wide" if g.get("wide") else "pg-stack"
    return f'<div class="{cls}">' + "".join(out) + "</div>"

def price_label(g):
    if not g.get("paid"): return "Безкоштовно"
    return f"{g['price']} грн" if g.get("price") else "Платний"

def card(g, base):
    tag = f'<span class="lib-tag">{esc(g["tag"])}</span>' if g.get("tag") else ""
    return f'''<a class="lib-card acc-{g['acc']}" href="{href_of(g, base)}">
          <div class="lib-vis">{tag}{stack(g, base, "Обкладинка: " + g["title"])}</div>
          <div class="lib-body">
            <span class="lib-kind">{esc(g['kind'])} · {price_label(g)}</span>
            <h3>{esc(g['title'])}</h3>
            <p>{esc(g['card'])}</p>
            <span class="lib-go">{"Купити" if g.get("paid") else "Отримати"} →</span>
          </div>
        </a>'''

GA = '''  <!-- Google Analytics 4: runs only on the production domain, not on the GitHub Pages test copy -->
  <script>
    if (/(^|\\.)content-chameleon\\.com$/.test(location.hostname)) {
      var gaScript = document.createElement('script');
      gaScript.async = true;
      gaScript.src = 'https://www.googletagmanager.com/gtag/js?id=G-2GRVBJKWJ1';
      document.head.appendChild(gaScript);
      window.dataLayer = window.dataLayer || [];
      window.gtag = function () { dataLayer.push(arguments); };
      gtag('js', new Date());
      gtag('config', 'G-2GRVBJKWJ1');
    }
  </script>'''

def video_section(g, noun):
    v = g.get("video")
    if not v:
        return ""
    src = f"https://www.youtube-nocookie.com/embed/{v['id']}?rel=0&modestbranding=1"
    return f'''  <section class="section gd-video">
    <div class="gd-video-inner">
      <div class="gd-video-text">
        <span class="eyebrow">— Повний ефір{(' · ' + esc(v['by'])) if v.get('by') else ''}</span>
        <h2>{esc(v['title'])}</h2>
        <p>{esc(v['text'])}</p>
        <div class="cta-row"><a href="#gdCard" class="btn btn-primary" data-gd-jump>Забрати {noun} →</a><a href="https://youtu.be/{v['id']}" class="btn btn-ghost" target="_blank" rel="noopener">Дивитися на YouTube</a></div>
      </div>
      <div class="gd-video-frame">
        <iframe src="{src}" title="{esc(v['title'])} — Content Chameleon на YouTube" loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>
      </div>
    </div>
  </section>

'''

def page(g):
    b = "../"
    url = f"{SITE}guides/{g['slug']}.html"
    og = f"{SITE}images/guides/{g['slug']}/og.jpg"
    title = f"{g['title']} — безкоштовно від Content Chameleon"
    is_carousel = g["kind"].startswith("Карусель")
    noun = "карусель" if is_carousel else "гайд"
    crumbs = json.dumps({"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": [
        {"@type": "ListItem", "position": 1, "name": "Головна", "item": SITE},
        {"@type": "ListItem", "position": 2, "name": "Навчання", "item": SITE + "courses/"},
        {"@type": "ListItem", "position": 3, "name": g["title"], "item": url}]}, ensure_ascii=False, indent=2)
    leads = "\n".join(f'        <p class="gd-lead">{esc(p)}</p>' for p in g["leads"])
    items = "\n".join(
        f'        <div class="gd-item"><span class="gd-num">{i:02d}</span><h3>{esc(t)}</h3><p>{esc(d)}</p></div>'
        for i, (t, d) in enumerate(g["inside"], 1))
    # Show the three nearest neighbours in library order, so every page links to different guides
    i = GUIDES.index(g)
    more = [GUIDES[(i + k) % len(GUIDES)] for k in (1, 2, 3)]
    more_cards = "\n        ".join(card(o, b) for o in more)
    nh, np_, nhref, nlabel = g["next"]
    pages = g["kind"].split("·")[1].strip()
    return f'''<!DOCTYPE html>
<html lang="uk">
<head>
{GA}
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <!-- PREVIEW BUILD: remove this noindex (and the Disallow in robots.txt) when the real domain launches -->
  <meta name="robots" content="noindex, nofollow">
  <!-- Generated by _setup/build-guides.py: edit the data there, not this file -->
  <title>{esc(title)}</title>
  <meta name="description" content="{esc(g['desc'])}">
  <meta property="og:type" content="website">
  <meta property="og:title" content="{esc(g['title'])}">
  <meta property="og:description" content="{esc(g['card'])}">
  <meta property="og:url" content="{url}">
  <meta property="og:image" content="{og}">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="{esc(g['title'])}: сторінки">
  <link rel="canonical" href="{url}">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="{esc(g['title'])}">
  <meta name="twitter:description" content="{esc(g['card'])}">
  <meta name="twitter:image" content="{og}">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans:wght@400;600&family=Roboto+Flex:opsz,wght@8..144,300;8..144,400;8..144,500&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="../css/styles.css">
  <link rel="icon" href="../favicon.ico" sizes="any">
  <link rel="icon" type="image/png" href="../images/favicon-32.png">
  <link rel="apple-touch-icon" href="../images/apple-touch-icon.png">
  <script type="application/ld+json" id="cc-breadcrumbs">
{crumbs}
  </script>
  <script>
    /* Form settings. id must match a key in GUIDES in _setup/guide-leads/Code.gs */
    window.GUIDE = {{
      id: '{g['slug']}',
      endpoint: '{ENDPOINT}',
      pdf: 'files/{g['pdf']}'
    }};
  </script>
</head>
<body class="acc-{g['acc']}">
<script>window.BASE_PATH = '../';</script>
<div id="site-header"></div>

<main>
  <section class="gd-hero">
    <div class="gd-hero-inner">
      <div>
        <div class="gd-crumbs"><a href="../courses/">Навчання</a> / <a href="../courses/#free">Безкоштовні матеріали</a></div>
        <h1>{esc(g['h1'][0])}<span>{esc(g['h1'][1])}</span></h1>
{leads}
        <div class="gd-meta"><span>{esc(g['kind'].split('·')[0].strip())}</span><span>{esc(pages)}</span><span>PDF</span><span>Безкоштовно</span></div>

      <div class="gd-card" id="gdCard">
        <form class="gd-form" id="gdForm" novalidate>
          <h2>Забрати {noun}</h2>
          <p class="gd-intro">Залиште пошту, і {noun} відкриється тут же. Копію надішлемо листом, щоб не загубили.</p>
          <label class="gd-field">
            <span>Пошта</span>
            <input type="email" name="email" id="gdEmail" autocomplete="email" inputmode="email" placeholder="you@company.com" required>
          </label>
          <label class="gd-field">
            <span>Ім'я (необов'язково)</span>
            <input type="text" name="name" autocomplete="given-name" placeholder="Як до вас звертатися">
          </label>
          <label class="gd-hp" aria-hidden="true">Не заповнюйте <input type="text" name="website" tabindex="-1" autocomplete="off"></label>
          <button type="submit" class="btn btn-primary" id="gdSubmit">Отримати PDF →</button>
          <p class="gd-error" id="gdError" role="alert"></p>
          <p class="gd-consent">Залишаючи пошту, ви погоджуєтеся отримувати листи від Content Chameleon про LinkedIn і продажі. Без спаму, відписатися можна будь-коли.</p>
        </form>

        <div class="gd-done" aria-live="polite">
          <h2>Тримайте</h2>
          <a class="btn btn-primary" id="gdDownload" href="#" target="_blank" rel="noopener">Відкрити PDF →</a>
          <p>Копія вже летить на <b id="gdDoneEmail"></b>. Не бачите листа за кілька хвилин? Загляньте в «Промоакції» або «Спам».</p>
          <p class="gd-community">Хочете розібратися з LinkedIn ґрунтовно? У нашій спільноті шість блоків від профілю до продажів і команда практиків, $10 на місяць. <a href="../courses/community.html">Що всередині →</a></p>
          <a class="gd-more" href="../courses/#free">Інші безкоштовні матеріали →</a>
        </div>
      </div>
      </div>
      <div class="gd-visual">{stack(g, b, "Сторінки: " + g["title"])}</div>
    </div>
  </section>

{video_section(g, noun)}  <section class="section gd-inside">
    <div class="section-inner">
      <span class="eyebrow">— Що всередині</span>
      <h2>{esc(g['inside_h'])}</h2>
      <div class="gd-list">
{items}
      </div>
      <div class="cta-row" style="margin-top:40px"><a href="#gdCard" class="btn btn-primary" data-gd-jump>Забрати {noun} →</a></div>
    </div>
  </section>

  <section class="section gd-next">
    <div class="gd-next-inner">
      <div>
        <h2>{esc(nh)}</h2>
        <p>{esc(np_)}</p>
      </div>
      <div class="cta-row"><a href="{b}{nhref}" class="btn btn-ghost">{esc(nlabel)}</a></div>
    </div>
  </section>

  <section class="section">
    <div class="section-inner">
      <div class="cr-section-head">
        <h2>Ще безкоштовно</h2>
        <a href="../courses/#free" class="system-link">Усі матеріали →</a>
      </div>
      <div class="lib-grid gd-more-grid">
        {more_cards}
      </div>
    </div>
  </section>
</main>
<div id="site-footer"></div>
<script src="../js/main.js"></script>
<script src="../js/guide-form.js"></script>
</body>
</html>
'''

(root / "guides").mkdir(exist_ok=True)
for g in GUIDES:
    if g.get("page", True) is None:
        continue
    assert (root / "guides/files" / g["pdf"]).exists(), g["pdf"]
    for p in imgs_of(g, "") + [f"images/guides/{g['slug']}/og.jpg"]:
        assert (root / p).exists(), p
    (root / "guides" / f"{g['slug']}.html").write_text(page(g), encoding="utf-8")

# Library block on /courses/
ci = root / "courses/index.html"
s = ci.read_text(encoding="utf-8")
block = "\n        ".join(card(g, "../") for g in GUIDES)
s, n = re.subn(r"(<!-- LIBRARY:START[^>]*-->\n).*?([ \t]*<!-- LIBRARY:END -->)",
               lambda m: m.group(1) + "        " + block + "\n" + m.group(2), s, flags=re.S)
assert n == 1, "LIBRARY markers not found in courses/index.html"
ci.write_text(s, encoding="utf-8")
print(f"Built {sum(1 for g in GUIDES if g.get('page', True) is not None)} guide pages and the library ({len(GUIDES)} cards)")
