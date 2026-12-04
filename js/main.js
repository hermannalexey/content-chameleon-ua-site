/* Content Chameleon — shared JS */

const NAV = (b) => `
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
      <a href="${b}contact.html" class="nav-cta">Забронювати зустріч</a>
    </div>
    <button class="nav-burger" id="navBurger" aria-label="Меню" aria-expanded="false">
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

document.addEventListener('DOMContentLoaded', () => {
  const b = window.BASE_PATH || '';

  // Pages normally arrive with the menu and footer already in the HTML
  // (_setup/render-chrome.py); inject only into a placeholder that is still empty.
  const headerEl = document.getElementById('site-header');
  if (headerEl && !headerEl.children.length) headerEl.innerHTML = NAV(b);

  const footerEl = document.getElementById('site-footer');
  if (footerEl && !footerEl.children.length) footerEl.innerHTML = FOOTER(b);

  // Active nav state
  (function () {
    const path = window.location.pathname;
    document.querySelectorAll('.nav-links a:not(.nav-cta)').forEach(a => {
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
