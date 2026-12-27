/**
 * Delat sidskal (header, mobilmeny, footer, dark mode, jultema & fallande snö)
 * för fristående HTML-sidor (Mina sidor & Instruktör).
 */

import { getAuthState, onAuthChange } from './auth.js';

function renderHeaderMarkup(activeNav = '') {
  const isActive = (key) => (activeNav === key ? ' active' : '');
  return `
    <canvas id="xmas-snow-canvas" class="xmas-snow-canvas" aria-hidden="true"></canvas>
    <header class="site-header" id="site-header">
      <div class="container header-inner">
        <a href="index.html#/" class="brand" aria-label="Chae Akademi Ängelholm Startsida">
          <span class="brand-logo-wrap">
            <img src="assets/chae-logo.png" alt="Chae Taekwondo logotyp" class="brand-logo" width="44" height="44" />
            <svg class="xmas-santa-hat" viewBox="0 0 48 36" width="28" height="21" aria-hidden="true">
              <path d="M8 26 C11 10, 26 2, 39 11 C41 12.5, 42 15, 40 17 C36 13, 30 14, 28 26 Z" fill="#c81e1e" />
              <path d="M35 12 C40 11, 43 16, 41 21" fill="none" stroke="#991b1b" stroke-width="2" stroke-linecap="round" opacity="0.35" />
              <rect x="4" y="23" width="28" height="7" rx="3.5" fill="#f8fafc" stroke="#e2e8f0" stroke-width="1" />
              <circle cx="42" cy="18" r="4.5" fill="#f8fafc" stroke="#e2e8f0" stroke-width="1" />
            </svg>
          </span>
          <div class="brand-text">
            <span class="brand-title">Chae Akademi</span>
            <span class="brand-sub">Ängelholms Taekwondoklubb</span>
          </div>
        </a>

        <nav class="main-nav" id="main-nav" aria-label="Huvudmeny">
          <a href="index.html#/" class="nav-link${isActive('home')}">Översikt</a>
          <a href="index.html#/monster" class="nav-link${isActive('monster')}">Mönster</a>
          <a href="index.html#/regler" class="nav-link${isActive('regler')}">Regler</a>
          <a href="index.html#/quiz" class="nav-link${isActive('quiz')}">Quiz</a>
          <a href="index.html#/prov" class="nav-link${isActive('prov')}">Prov</a>
          <a href="index.html#/nyheter" class="nav-link${isActive('nyheter')}">Nyheter</a>
          <a href="index.html#/sok" class="nav-link${isActive('sok')}">Sök</a>
          <span id="nav-auth-slot" class="nav-auth-slot"></span>
          <a href="https://engelholmstkd.se/" class="nav-external" target="_blank" rel="noopener noreferrer">
            engelholmstkd.se <span aria-hidden="true">↗</span>
          </a>
        </nav>

        <div class="header-actions">
          <button
            type="button"
            class="theme-toggle xmas-toggle"
            id="xmas-toggle"
            aria-label="Växla jultema"
            title="Växla jultema (på / av)"
          >
            <span aria-hidden="true">❄️</span>
          </button>

          <button
            type="button"
            class="theme-toggle"
            id="theme-toggle"
            aria-label="Växla mörkt eller ljust läge"
            title="Växla mörkt / ljust läge"
          >
            <span class="theme-icon-sun" aria-hidden="true">☀️</span>
            <span class="theme-icon-moon" aria-hidden="true">🌙</span>
          </button>

          <button
            type="button"
            class="menu-toggle"
            id="menu-toggle"
            aria-label="Öppna meny"
            aria-expanded="false"
            aria-controls="main-nav"
          >
            <span></span>
            <span></span>
            <span></span>
          </button>
        </div>
      </div>
    </header>
  `;
}

function renderFooterMarkup() {
  return `
    <footer class="site-footer">
      <div class="xmas-footer-scene container" aria-hidden="true">
        <div class="xmas-footer-greeting">God Jul önskar Chae Taekwondo Ängelholm</div>
        <svg class="xmas-scene-svg" viewBox="0 0 240 62" width="210" height="54" xmlns="http://www.w3.org/2000/svg">
          <path d="M0 58 Q60 46 125 54 T240 52 L240 62 L0 62 Z" fill="var(--xmas-snow-hill, #e8eef5)" />
          <polygon points="32,18 19,38 45,38" fill="#166534" />
          <polygon points="32,27 16,49 48,49" fill="#15803d" />
          <rect x="29.5" y="49" width="5" height="7" rx="1" fill="#78350f" />
          <circle cx="32" cy="17" r="2.2" fill="#f59e0b" />
          <circle cx="27" cy="34" r="1.6" fill="#dc2626" />
          <circle cx="37" cy="42" r="1.6" fill="#f59e0b" />
          <circle cx="25" cy="44" r="1.5" fill="#dc2626" />
          <g transform="translate(88, 12)">
            <path d="M8 31 C8 22, 28 22, 28 31 L30 43 L6 43 Z" fill="#c81e1e" />
            <rect x="7" y="34" width="22" height="4" rx="1" fill="#1e293b" />
            <rect x="15.5" y="33.5" width="5" height="5" rx="1" fill="#f59e0b" />
            <circle cx="18" cy="19" r="7.5" fill="#fde6d2" />
            <path d="M11 20 C11 29, 25 29, 25 20 C22 23, 14 23, 11 20 Z" fill="#f8fafc" />
            <circle cx="15.5" cy="17.5" r="1.1" fill="#1e293b" />
            <circle cx="20.5" cy="17.5" r="1.1" fill="#1e293b" />
            <circle cx="18" cy="20" r="1.5" fill="#dc2626" opacity="0.65" />
            <path d="M10 14 C12 4, 24 2, 28 11 L25 14 Z" fill="#c81e1e" />
            <rect x="9.5" y="12.5" width="17" height="3.8" rx="1.9" fill="#f8fafc" />
            <circle cx="29" cy="11.5" r="2.6" fill="#f8fafc" />
          </g>
          <g transform="translate(152, 13)">
            <circle cx="16" cy="36" r="10.5" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1" />
            <circle cx="16" cy="21" r="7.5" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1" />
            <path d="M9 29 L2 23 M23 29 L30 23" stroke="#78350f" stroke-width="1.6" stroke-linecap="round" />
            <path d="M9.5 26.5 Q16 29 22.5 26.5" fill="none" stroke="#c81e1e" stroke-width="3.2" stroke-linecap="round" />
            <path d="M20 27.5 L22.5 34" stroke="#c81e1e" stroke-width="2.6" stroke-linecap="round" />
            <circle cx="13.5" cy="19.5" r="1.1" fill="#1e293b" />
            <circle cx="18.5" cy="19.5" r="1.1" fill="#1e293b" />
            <polygon points="16,21 22.5,22.2 16,23.2" fill="#ea580c" />
            <circle cx="16" cy="33" r="1.2" fill="#1e293b" />
            <circle cx="16" cy="38" r="1.2" fill="#1e293b" />
            <rect x="9.5" y="13.5" width="13" height="2.4" rx="1" fill="#1e293b" />
            <rect x="11.5" y="7" width="9" height="7" rx="1" fill="#1e293b" />
            <rect x="11.5" y="11.8" width="9" height="1.8" fill="#c81e1e" />
          </g>
          <polygon points="208,24 198,40 218,40" fill="#15803d" />
          <polygon points="208,32 195,50 221,50" fill="#166534" />
          <rect x="206" y="50" width="4" height="6" rx="1" fill="#78350f" />
          <circle cx="208" cy="23" r="1.8" fill="#f59e0b" />
          <circle cx="204" cy="43" r="1.4" fill="#dc2626" />
          <circle cx="212" cy="38" r="1.4" fill="#f59e0b" />
        </svg>
      </div>
      <div class="container footer-inner">
        <div class="footer-brand">
          <img src="assets/chae-logo.png" alt="Chae Taekwondo" class="footer-logo" width="36" height="36" />
          <div>
            <strong>Chae Taekwondo Ängelholm – Akademi</strong>
            <p class="footer-meta">Baserad på Graderingshäfte v4.02 (2026) · 1–3 Dan graderas på klubben av Huvudinstruktör Stefan; 4 Dan+ av Master Ali.</p>
          </div>
        </div>
        <div class="footer-links">
          <a href="index.html#/">Alla grader</a>
          <a href="index.html#/monster">Mönster</a>
          <a href="index.html#/regler">Tävlingsregler</a>
          <a href="index.html#/ordlista">Ordlista</a>
          <a href="index.html#/sok">Sök</a>
          <a href="index.html#/nyheter">Nyheter</a>
          <a href="index.html#/gradering">Om gradering</a>
          <a href="https://engelholmstkd.se/" target="_blank" rel="noopener noreferrer">Klubbsidan (SportAdmin) ↗</a>
        </div>
      </div>
    </footer>
  `;
}

function initChristmasSnow() {
  const canvas = document.getElementById('xmas-snow-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const prefersReduced =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReduced) return;

  let width = 0;
  let height = 0;
  let flakes = [];
  let rafId = null;

  function resize() {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
  }

  function createFlake(startRandomY = false) {
    return {
      x: Math.random() * width,
      y: startRandomY ? Math.random() * height : -10,
      r: 1.2 + Math.random() * 2.6,
      speedY: 0.35 + Math.random() * 0.75,
      drift: (Math.random() - 0.5) * 0.35,
      swayOffset: Math.random() * Math.PI * 2,
      swaySpeed: 0.008 + Math.random() * 0.012,
      alpha: 0.32 + Math.random() * 0.45
    };
  }

  function seedFlakes() {
    const count = Math.min(44, Math.max(20, Math.round(window.innerWidth / 34)));
    flakes = Array.from({ length: count }, () => createFlake(true));
  }

  function frame() {
    if (document.documentElement.dataset.xmas !== 'on' || document.hidden) {
      ctx.clearRect(0, 0, width, height);
      rafId = null;
      return;
    }
    const isDark = document.documentElement.dataset.theme === 'dark';
    ctx.clearRect(0, 0, width, height);
    for (const f of flakes) {
      f.swayOffset += f.swaySpeed;
      f.y += f.speedY;
      f.x += f.drift + Math.sin(f.swayOffset) * 0.35;
      if (f.y > height + 8) {
        f.y = -8;
        f.x = Math.random() * width;
      }
      if (f.x > width + 8) f.x = -8;
      if (f.x < -8) f.x = width + 8;
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fillStyle = isDark
        ? `rgba(241, 245, 249, ${f.alpha * 0.85})`
        : `rgba(148, 163, 184, ${f.alpha * 0.55})`;
      ctx.fill();
    }
    rafId = window.requestAnimationFrame(frame);
  }

  function syncSnowLoop() {
    const active = document.documentElement.dataset.xmas === 'on' && !document.hidden;
    if (active && !rafId) {
      resize();
      if (!flakes.length) seedFlakes();
      rafId = window.requestAnimationFrame(frame);
    } else if (!active && rafId) {
      window.cancelAnimationFrame(rafId);
      rafId = null;
      ctx.clearRect(0, 0, width, height);
    }
  }

  window.addEventListener('resize', () => {
    if (document.documentElement.dataset.xmas === 'on') {
      resize();
      seedFlakes();
    }
  });
  document.addEventListener('visibilitychange', syncSnowLoop);
  window.__syncXmasSnow = syncSnowLoop;
  syncSnowLoop();
}

export function initPageShell({ activeNav = '' } = {}) {
  const headerMount = document.getElementById('shell-header');
  const footerMount = document.getElementById('shell-footer');

  if (headerMount) headerMount.outerHTML = renderHeaderMarkup(activeNav);
  if (footerMount) footerMount.outerHTML = renderFooterMarkup();

  const navEl = document.getElementById('main-nav');
  const navAuthSlot = document.getElementById('nav-auth-slot');
  const menuToggle = document.getElementById('menu-toggle');

  function updateAuthNav() {
    if (!navAuthSlot) return;
    const auth = getAuthState();
    if (!auth.isLoggedIn) {
      navAuthSlot.innerHTML = `<a href="mina-sidor.html" class="nav-link${activeNav === 'konto' ? ' active' : ''}">Logga in</a>`;
    } else {
      navAuthSlot.innerHTML = `
        ${auth.isStaff ? `<a href="instruktor.html" class="nav-link${activeNav === 'instruktor' ? ' active' : ''}">Instruktör</a>` : ''}
        <a href="mina-sidor.html" class="nav-link${activeNav === 'konto' ? ' active' : ''}">Mina sidor</a>
      `;
    }
  }

  menuToggle?.addEventListener('click', () => {
    const isOpen = navEl.classList.toggle('open');
    menuToggle.setAttribute('aria-expanded', String(isOpen));
  });

  const themeToggleBtn = document.getElementById('theme-toggle');
  if (themeToggleBtn) {
    const syncThemeLabel = () => {
      const isDark = document.documentElement.dataset.theme === 'dark';
      themeToggleBtn.setAttribute('aria-label', isDark ? 'Byt till ljust läge' : 'Byt till mörkt läge');
      themeToggleBtn.setAttribute('title', isDark ? 'Byt till ljust läge' : 'Byt till mörkt läge');
    };
    syncThemeLabel();
    themeToggleBtn.addEventListener('click', () => {
      const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
      document.documentElement.dataset.theme = next;
      try {
        localStorage.setItem('chae-theme', next);
      } catch {}
      syncThemeLabel();
    });
  }

  const xmasToggleBtn = document.getElementById('xmas-toggle');
  if (xmasToggleBtn) {
    const syncXmasLabel = () => {
      const isOn = document.documentElement.dataset.xmas !== 'off';
      xmasToggleBtn.setAttribute('aria-pressed', String(isOn));
      xmasToggleBtn.setAttribute('aria-label', isOn ? 'Stäng av jultema' : 'Slå på jultema');
      xmasToggleBtn.setAttribute('title', isOn ? 'Stäng av jultema' : 'Slå på jultema');
    };
    syncXmasLabel();
    xmasToggleBtn.addEventListener('click', () => {
      const next = document.documentElement.dataset.xmas === 'off' ? 'on' : 'off';
      document.documentElement.dataset.xmas = next;
      try {
        localStorage.setItem('chae-xmas-mode', next);
      } catch {}
      syncXmasLabel();
      if (typeof window.__syncXmasSnow === 'function') window.__syncXmasSnow();
    });
  }

  updateAuthNav();
  onAuthChange(updateAuthNav);
  initChristmasSnow();
}

/**
 * Renderar tydlig sidnavigation för Mina sidor (riktiga HTML-länkar).
 */
export function renderAccountSubNav(activeSection = 'profile') {
  const items = [
    { key: 'profile', href: 'mina-sidor.html', label: 'Mina uppgifter' },
    { key: 'files', href: 'mina-filer.html', label: 'Mina filer & utvärderingar' },
    { key: 'exams', href: 'mina-prov.html', label: 'Mina provresultat' }
  ];
  return `
    <nav class="subpage-nav" aria-label="Mina sidor">
      ${items
        .map(
          (item) =>
            `<a href="${item.href}" class="subpage-nav-link${activeSection === item.key ? ' active' : ''}">${item.label}</a>`
        )
        .join('')}
    </nav>
  `;
}

/**
 * Renderar tydlig sidnavigation för Instruktörssidorna (riktiga HTML-länkar).
 */
export function renderInstructorSubNav(activeSection = 'results', { counts = {}, isAdmin = false } = {}) {
  const fmt = (n) => (typeof n === 'number' ? ` (${n})` : '');
  const items = [
    { key: 'results', href: 'instruktor.html', label: `Alla provresultat${fmt(counts.results)}` },
    {
      key: 'users',
      href: 'instruktor-anvandare.html',
      label: `${isAdmin ? 'Användare & roller' : 'Registrerade elever'}${fmt(counts.users)}`
    },
    { key: 'folders', href: 'instruktor-mappar.html', label: `Personmappar${fmt(counts.folders)}` },
    { key: 'create-exam', href: 'instruktor-prov.html', label: `Skapa graderingsprov${fmt(counts.exams)}` },
    { key: 'news', href: 'instruktor-nyheter.html', label: `Nyheter${fmt(counts.news)}` }
  ];
  return `
    <nav class="subpage-nav" aria-label="Instruktörsmeny">
      ${items
        .map(
          (item) =>
            `<a href="${item.href}" class="subpage-nav-link${activeSection === item.key ? ' active' : ''}">${item.label}</a>`
        )
        .join('')}
    </nav>
  `;
}
