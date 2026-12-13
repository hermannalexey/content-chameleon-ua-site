/* Content Chameleon — shared JS */

const NAV = (b, alt) => `
<nav class="site-nav">
  <div class="nav-inner">
    <a href="${b || './'}" class="nav-logo"><img src="${b}images/logo.png" alt="Content Chameleon" width="140" height="38"></a>
    <div class="nav-links" id="navLinks">
      <a href="${b}sales.html" title="Клієнти з LinkedIn">Клієнти</a>
      <a href="${b}brand.html" title="Особистий бренд у LinkedIn">Бренд</a>
      <a href="${b}systems/">Офери</a>
      <a href="${b}conferences/">Конференції</a>
      <a href="${b}courses/">Навчання</a>
      <a href="${b}pricing.html">Ціни</a>
      <a href="${b}faq.html">Питання</a>
      <a href="${b}about.html">Про нас</a>
      <a href="${alt}" class="nav-lang" lang="en" hreflang="en" aria-label="English version">EN</a>
      <a href="${b}contact.html" class="nav-cta">Забронювати зустріч</a>
    </div>
    <button class="nav-burger" id="navBurger" aria-label="Меню" aria-expanded="false">
      <span></span><span></span><span></span>
    </button>
  </div>
</nav>`;

// English pages (en/): b points to the en/ folder, so shared files sit one level higher
const NAV_EN = (b, alt) => `
<nav class="site-nav">
  <div class="nav-inner">
    <a href="${b || './'}" class="nav-logo"><img src="${b}../images/logo.png" alt="Content Chameleon" width="140" height="38"></a>
    <div class="nav-links" id="navLinks">
      <a href="${b}sales.html" title="Clients from LinkedIn">Clients</a>
      <a href="${b}brand.html" title="Personal branding on LinkedIn">Brand</a>
      <a href="${b}systems/">Services</a>
      <a href="${b}conferences/">Conferences</a>
      <a href="${b}pricing.html">Pricing</a>
      <a href="${b}faq.html">FAQ</a>
      <a href="${b}about.html">About</a>
      <a href="${alt}" class="nav-lang" lang="uk" hreflang="uk" aria-label="Українська версія">UA</a>
      <a href="${b}contact.html" class="nav-cta">Book a call</a>
    </div>
    <button class="nav-burger" id="navBurger" aria-label="Menu" aria-expanded="false">
      <span></span><span></span><span></span>
    </button>
  </div>
</nav>`;

const FOOTER = (b) => `
<footer class="site-footer">
  <div class="footer-inner">
    <div class="footer-grid">
      <div>
        <div class="footer-logo"><img src="${b}images/logo.png" alt="Content Chameleon" width="162" height="44" loading="lazy"></div>
        <p class="footer-tagline">LinkedIn-присутність і пайплайн з конференцій для B2B компаній, які виходять на західні ринки.</p>
      </div>
      <div>
        <div class="footer-col-heading">Сайт</div>
        <div class="footer-col-links">
          <a href="${b}sales.html">Клієнти з LinkedIn</a>
          <a href="${b}brand.html">Особистий бренд</a>
          <a href="${b}systems/">Офери</a>
          <a href="${b}conferences/">Конференції</a>
          <a href="${b}courses/">Навчання</a>
          <a href="${b}courses/community.html">Спільнота</a>
          <a href="${b}tools/">Інструменти</a>
          <a href="${b}pricing.html">Ціни</a>
          <a href="${b}about.html">Про нас</a>
          <a href="${b}compare.html">Порівняння</a>
          <a href="${b}faq.html">Питання й відповіді</a>
          <a href="${b}vacancies.html">Вакансії</a>
        </div>
      </div>
      <div>
        <div class="footer-col-heading">Контакти</div>
        <div class="footer-col-links">
          <a href="${b}contact.html">Забронювати зустріч з нашим CEO →</a>
          <a href="mailto:alex@content-chameleon.com">alex@content-chameleon.com</a>
          <a href="https://www.linkedin.com/in/hermannalex/" target="_blank" rel="noopener">LinkedIn (Алекс)</a>
          <a href="https://www.linkedin.com/company/content-chameleon-sales-agency/" target="_blank" rel="noopener">LinkedIn (сторінка компанії)</a>
        </div>
        <div class="footer-col-heading footer-social-heading">Соцмережі</div>
        <div class="footer-social">
          <a href="https://www.youtube.com/@content_chameleon" target="_blank" rel="noopener">YouTube</a>
          <a href="https://t.me/dontpanicgendem" target="_blank" rel="noopener">Telegram</a>
          <a href="https://www.instagram.com/content_chameleon/" target="_blank" rel="noopener">Instagram</a>
          <a href="https://www.facebook.com/content.chameleon.sales/" target="_blank" rel="noopener">Facebook</a>
          <a href="https://www.tiktok.com/@content.chameleon" target="_blank" rel="noopener">TikTok</a>
        </div>
      </div>
    </div>
    <div class="footer-bar">
      <span>© 2026 Content Chameleon</span>
      <div class="footer-legal">
        <a href="#">Політика конфіденційності</a>
        <a href="#">Умови використання</a>
      </div>
    </div>
  </div>
</footer>`;

const FOOTER_EN = (b) => `
<footer class="site-footer">
  <div class="footer-inner">
    <div class="footer-grid">
      <div>
        <div class="footer-logo"><img src="${b}../images/logo.png" alt="Content Chameleon" width="162" height="44" loading="lazy"></div>
        <p class="footer-tagline">LinkedIn presence and conference pipeline for B2B companies entering Western markets.</p>
      </div>
      <div>
        <div class="footer-col-heading">Site</div>
        <div class="footer-col-links">
          <a href="${b}sales.html">Clients from LinkedIn</a>
          <a href="${b}brand.html">Personal brand</a>
          <a href="${b}systems/">Services</a>
          <a href="${b}conferences/">Conferences</a>
            <a href="${b}pricing.html">Pricing</a>
          <a href="${b}about.html">About</a>
          <a href="${b}compare.html">Comparison</a>
          <a href="${b}faq.html">FAQ</a>
          <a href="${b}../courses/" hreflang="uk">Training (in Ukrainian)</a>
          <a href="${b}../tools/" hreflang="uk">Tools (in Ukrainian)</a>
          <a href="${b}../vacancies.html" hreflang="uk">Vacancies (in Ukrainian)</a>
        </div>
      </div>
      <div>
        <div class="footer-col-heading">Contact</div>
        <div class="footer-col-links">
          <a href="${b}contact.html">Book a call with our CEO →</a>
          <a href="mailto:alex@content-chameleon.com">alex@content-chameleon.com</a>
          <a href="https://www.linkedin.com/in/hermannalex/" target="_blank" rel="noopener">LinkedIn (Alex)</a>
          <a href="https://www.linkedin.com/company/content-chameleon-sales-agency/" target="_blank" rel="noopener">LinkedIn (company page)</a>
        </div>
        <div class="footer-col-heading footer-social-heading">Social media</div>
        <div class="footer-social">
          <a href="https://www.youtube.com/@content_chameleon" target="_blank" rel="noopener">YouTube</a>
          <a href="https://t.me/dontpanicgendem" target="_blank" rel="noopener">Telegram</a>
          <a href="https://www.instagram.com/content_chameleon/" target="_blank" rel="noopener">Instagram</a>
          <a href="https://www.facebook.com/content.chameleon.sales/" target="_blank" rel="noopener">Facebook</a>
          <a href="https://www.tiktok.com/@content.chameleon" target="_blank" rel="noopener">TikTok</a>
        </div>
      </div>
    </div>
    <div class="footer-bar">
      <span>© 2026 Content Chameleon</span>
      <div class="footer-legal">
        <a href="#">Privacy policy</a>
        <a href="#">Terms of use</a>
      </div>
    </div>
  </div>
</footer>`;

document.addEventListener('DOMContentLoaded', () => {
  const b = window.BASE_PATH || '';
  const en = document.documentElement.lang === 'en';

  // Pages normally arrive with the menu and footer already in the HTML
  // (_setup/render-chrome.py); inject only into a placeholder that is still empty.
  const headerEl = document.getElementById('site-header');
  if (headerEl && !headerEl.children.length) headerEl.innerHTML = en ? NAV_EN(b, b + '../') : NAV(b, b + 'en/');

  const footerEl = document.getElementById('site-footer');
  if (footerEl && !footerEl.children.length) footerEl.innerHTML = en ? FOOTER_EN(b) : FOOTER(b);

  // Active nav state
  (function () {
    const path = window.location.pathname;
    document.querySelectorAll('.nav-links a:not(.nav-cta):not(.nav-lang)').forEach(a => {
      const href = a.getAttribute('href');
      if (!href) return;
      // Strip any leading ../ to get the bare relative path
      const bare = href.replace(/^(\.\.\/)+/, '');
      const parts = bare.split('/');
      let active = false;
      if (parts.length >= 2) {
        // Subdirectory link (e.g. "systems/outreach.html", "case-studies/index.html")
        // Match only by the directory segment — never by filename — to avoid
        // two index.html links both matching at the same time.
        active = path.includes('/' + parts[0] + '/');
      } else {
        // Root-level link (e.g. "pricing.html", "about.html")
        const file = parts[0];
        if (file === 'index.html') {
          active = path === '/' || path === '/index.html';
        } else {
          active = path.endsWith('/' + file);
        }
      }
      if (active) a.classList.add('active');
    });
  })();

  // Mobile nav toggle
  document.addEventListener('click', (e) => {
    const burger = e.target.closest('#navBurger');
    if (burger) {
      const links = document.getElementById('navLinks');
      const open = links.classList.toggle('open');
      burger.classList.toggle('open', open);
      burger.setAttribute('aria-expanded', open);
    } else if (!e.target.closest('.site-nav')) {
      const links = document.getElementById('navLinks');
      const burger = document.getElementById('navBurger');
      if (links) links.classList.remove('open');
      if (burger) { burger.classList.remove('open'); burger.setAttribute('aria-expanded', false); }
    }
  });

  // Close mobile nav on link click
  document.addEventListener('click', (e) => {
    if (e.target.closest('#navLinks a')) {
      const links = document.getElementById('navLinks');
      const burger = document.getElementById('navBurger');
      if (links) links.classList.remove('open');
      if (burger) { burger.classList.remove('open'); burger.setAttribute('aria-expanded', false); }
    }
  });
});
