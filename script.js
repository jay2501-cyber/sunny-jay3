'use strict';

document.addEventListener('DOMContentLoaded', () => {
  initThemeToggle();
  initMobileNav();
  initCardFilter();
  initScrollSpy();
  initBackToTop();
  initMemoForm();
  initCurrentYear();
});

function initThemeToggle() {
  const toggleBtn = document.getElementById('theme-toggle');
  const iconEl = toggleBtn ? toggleBtn.querySelector('.theme-icon') : null;
  const storageKey = 'sunny-jay3-theme';

  const getSavedTheme = () => {
    try {
      return window.localStorage.getItem(storageKey);
    } catch {
      return null;
    }
  };

  const saveTheme = (theme) => {
    try {
      window.localStorage.setItem(storageKey, theme);
    } catch {
      // 스토리지가 제한된 환경에서는 현재 세션에만 적용
    }
  };

  const applyTheme = (theme) => {
    const isDark = theme === 'dark';
    document.documentElement.setAttribute('data-theme', isDark ? 'dark' : 'light');

    if (toggleBtn) {
      toggleBtn.setAttribute('aria-pressed', String(isDark));
      toggleBtn.setAttribute('aria-label', isDark ? '라이트 모드로 전환' : '다크 모드로 전환');
    }

    if (iconEl) {
      iconEl.textContent = isDark ? '☀' : '🌙';
    }
  };

  const prefersDark =
    window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  const initialTheme = getSavedTheme() || (prefersDark ? 'dark' : 'light');
  applyTheme(initialTheme);

  if (!toggleBtn) return;

  toggleBtn.addEventListener('click', () => {
    const current = document.documentElement.getAttribute('data-theme');
    const next = current === 'dark' ? 'light' : 'dark';
    applyTheme(next);
    saveTheme(next);
  });
}

function initMobileNav() {
  const menuToggle = document.getElementById('menu-toggle');
  const nav = document.getElementById('primary-nav');

  if (!menuToggle || !nav) return;

  const setMenuState = (open) => {
    nav.classList.toggle('is-open', open);
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.setAttribute('aria-label', open ? '메뉴 닫기' : '메뉴 열기');
  };

  menuToggle.addEventListener('click', () => {
    const isOpen = nav.classList.contains('is-open');
    setMenuState(!isOpen);
  });

  nav.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => setMenuState(false));
  });

  document.addEventListener('click', (event) => {
    if (!nav.classList.contains('is-open')) return;
    if (nav.contains(event.target) || menuToggle.contains(event.target)) return;
    setMenuState(false);
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && nav.classList.contains('is-open')) {
      setMenuState(false);
      menuToggle.focus();
    }
  });
}

function initCardFilter() {
  const buttons = document.querySelectorAll('.filter-btn');
  const cards = document.querySelectorAll('#project-grid .project-card');
  const emptyState = document.getElementById('empty-state');

  if (!buttons.length || !cards.length) return;

  buttons.forEach((button) => {
    button.addEventListener('click', () => {
      const selected = button.dataset.filter || 'all';

      buttons.forEach((btn) => {
        const isSelected = btn === button;
        btn.classList.toggle('is-active', isSelected);
        btn.setAttribute('aria-pressed', String(isSelected));
      });

      let visibleCount = 0;
      cards.forEach((card) => {
        const matches = selected === 'all' || card.dataset.category === selected;
        card.hidden = !matches;
        if (matches) visibleCount += 1;
      });

      if (emptyState) {
        emptyState.hidden = visibleCount > 0;
      }
    });
  });
}

function initScrollSpy() {
  const navLinks = Array.from(document.querySelectorAll('.nav-link[href^="#"]'));
  if (!navLinks.length || typeof IntersectionObserver === 'undefined') return;

  const sections = navLinks
    .map((link) => document.querySelector(link.getAttribute('href')))
    .filter(Boolean);

  if (!sections.length) return;

  const setActiveLink = (id) => {
    navLinks.forEach((link) => {
      const isMatch = link.getAttribute('href') === `#${id}`;
      link.classList.toggle('is-active', isMatch);
    });
  };

  const observer = new IntersectionObserver(
    (entries) => {
      const visible = entries
        .filter((entry) => entry.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio);

      if (visible.length > 0 && visible[0].target.id) {
        setActiveLink(visible[0].target.id);
      }
    },
    {
      rootMargin: '-25% 0px -55% 0px',
      threshold: [0.1, 0.4, 0.7],
    }
  );

  sections.forEach((section) => observer.observe(section));
}

function initBackToTop() {
  const button = document.getElementById('back-to-top');
  if (!button) return;

  const updateVisibility = () => {
    button.hidden = window.scrollY < 320;
  };

  window.addEventListener('scroll', updateVisibility, { passive: true });
  updateVisibility();

  button.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}

function initMemoForm() {
  const form = document.getElementById('memo-form');
  const statusEl = document.getElementById('form-status');
  if (!form || !statusEl) return;

  form.addEventListener('submit', async (event) => {
    event.preventDefault();

    const name = form.elements.name.value.trim();
    const message = form.elements.message.value.trim();

    if (!name || !message) {
      statusEl.textContent = '이름과 내용을 모두 입력해 주세요.';
      return;
    }

    const draft = `[sunny-jay3 메시지 초안]\n보내는 사람: ${name}\n내용: ${message}`;

    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(draft);
        statusEl.textContent = '메시지 초안을 클립보드에 복사했습니다.';
      } else {
        copyFallback(draft);
        statusEl.textContent = '메시지 초안을 클립보드에 복사했습니다.';
      }
    } catch {
      statusEl.textContent = '클립보드 복사에 실패했습니다. 내용을 직접 복사해 주세요.';
    }
  });

  form.addEventListener('reset', () => {
    statusEl.textContent = '';
  });
}

function copyFallback(text) {
  const temp = document.createElement('textarea');
  temp.value = text;
  temp.setAttribute('readonly', '');
  temp.style.position = 'fixed';
  temp.style.opacity = '0';
  document.body.appendChild(temp);
  temp.select();
  const ok = document.execCommand('copy');
  document.body.removeChild(temp);
  if (!ok) {
    throw new Error('Fallback copy failed');
  }
}

function initCurrentYear() {
  const yearEl = document.getElementById('current-year');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }
}
