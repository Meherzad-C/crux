(() => {
  const root = document.documentElement;
  const system = window.matchMedia('(prefers-color-scheme: dark)');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const storageKey = 'crux-reader-theme';
  const openingKey = 'crux-opening-book';
  const menuKey = 'crux-menu-state';
  let preference;
  let incoming;
  let departing = false;

  try {
    const saved = localStorage.getItem(storageKey);
    if (saved === 'light' || saved === 'dark') preference = saved;
  } catch {
    // The reader can still follow the system or switch theme without persistence.
  }

  try {
    const pending = JSON.parse(sessionStorage.getItem(openingKey) ?? 'null');
    if (root.dataset.view === 'reader' && pending?.path === location.pathname && !reducedMotion.matches
        && pending.expiresAt > Date.now() && Number.isFinite(pending.x) && Number.isFinite(pending.y)) {
      incoming = pending;
      setOrigin(pending.x, pending.y);
      root.dataset.opening = '';
    }
    if (pending?.path === location.pathname || pending?.expiresAt <= Date.now()) sessionStorage.removeItem(openingKey);
  } catch {
    // Direct reading still works when session storage is unavailable.
  }

  function readMenu() {
    try {
      root.toggleAttribute('data-menu-collapsed', localStorage.getItem(menuKey) === 'collapsed');
    } catch {
      // The menu stays as it is when browser storage is unavailable.
    }
  }

  function saveMenu(collapsed) {
    try {
      localStorage.setItem(menuKey, collapsed ? 'collapsed' : 'open');
    } catch {
      // The menu can still be toggled on this page.
    }
  }

  // Apply the saved state before the first paint so the menu does not flash open.
  readMenu();

  function setOrigin(x, y) {
    root.style.setProperty('--wave-x', x * 100 + '%');
    root.style.setProperty('--wave-y', y * 100 + '%');
  }

  function applyTheme() {
    root.dataset.theme = preference ?? (system.matches ? 'dark' : 'light');
    document.getElementById('theme-toggle')?.setAttribute('aria-checked', String(root.dataset.theme === 'dark'));
  }

  applyTheme();
  system.addEventListener('change', applyTheme);

  window.addEventListener('pageshow', (event) => {
    // The library can be restored from the back-forward cache with its wash in progress.
    if (!event.persisted) return;
    departing = false;
    delete root.dataset.departing;
    document.getElementById('opening-wash')?.getAnimations().forEach((animation) => animation.cancel());
  });

  window.addEventListener('DOMContentLoaded', () => {
    const toggle = document.getElementById('theme-toggle');
    toggle.hidden = false;
    toggle.addEventListener('click', () => {
      preference = root.dataset.theme === 'dark' ? 'light' : 'dark';
      try {
        localStorage.setItem(storageKey, preference);
      } catch {
        // Keep the current tab's choice when browser storage is unavailable.
      }
      applyTheme();
    });
    applyTheme();

    const wash = document.getElementById('opening-wash');
    if (incoming) {
      const heading = document.getElementById('chapter-heading');
      heading?.focus({ preventScroll: true });
      const fade = wash.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 330, easing: 'ease-out' });
      fade.finished.catch(() => {}).finally(() => { delete root.dataset.opening; });
    }

    document.addEventListener('click', async (event) => {
      const link = event.target.closest('a[data-open-book]');
      if (!link || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey
          || event.shiftKey || event.altKey || reducedMotion.matches || typeof wash.animate !== 'function') return;
      if (departing) {
        event.preventDefault();
        return;
      }

      const rect = link.getBoundingClientRect();
      const x = Math.max(0, Math.min(1, (rect.left + rect.width / 2) / innerWidth));
      const y = Math.max(0, Math.min(1, (rect.top + rect.height / 2) / innerHeight));
      const target = new URL(link.href);
      try {
        sessionStorage.setItem(openingKey, JSON.stringify({ path: target.pathname, x, y, expiresAt: Date.now() + 5000 }));
      } catch {
        return;
      }
      event.preventDefault();
      departing = true;
      setOrigin(x, y);
      wash.style.setProperty('--opening-accent', getComputedStyle(link).getPropertyValue('--accent'));
      root.dataset.departing = '';
      const radius = Math.ceil(Math.hypot(Math.max(x, 1 - x) * innerWidth, Math.max(y, 1 - y) * innerHeight)) + 3;
      const origin = ' at ' + x * 100 + '% ' + y * 100 + '%)';
      const wave = wash.animate([
        { clipPath: 'circle(0px' + origin, opacity: .58 },
        { clipPath: 'circle(' + radius + 'px' + origin, opacity: 1 },
      ], { duration: 400, easing: 'cubic-bezier(.22,.64,.33,1)', fill: 'forwards' });
      await wave.finished.catch(() => {});
      location.assign(target.href);
    });

    const startReading = document.getElementById('start-reading');
    if (startReading && document.referrer) {
      // A reader who came from a chapter returns to it instead of starting over.
      const previous = [...document.querySelectorAll('.chapter-list a')]
        .find((link) => link.href === document.referrer.split(/[?#]/)[0]);
      if (previous) {
        startReading.href = previous.href;
        startReading.firstElementChild.textContent = 'Continue Chapter ' + previous.querySelector('.chapter-number').textContent;
      }
    }

    const rail = document.getElementById('chapter-rail');
    if (rail) {
      const sectionToggle = document.getElementById('section-toggle');
      const sectionList = document.getElementById('chapter-sections');
      if (sectionToggle && sectionList) {
        sectionToggle.hidden = false;
        sectionToggle.addEventListener('click', () => {
          sectionList.hidden = !sectionList.hidden;
          sectionToggle.setAttribute('aria-expanded', String(!sectionList.hidden));
        });
      }
      const narrow = matchMedia('(max-width: 580px)');
      const refreshRail = () => { rail.open = !narrow.matches; };
      const showCurrentChapter = () => {
        if (narrow.matches) return;
        const active = rail.querySelector('.chapter-link[aria-current="page"]');
        const { top, bottom } = rail.getBoundingClientRect();
        const chapter = active.getBoundingClientRect();
        if (chapter.top < top || chapter.bottom > bottom) rail.scrollTop += chapter.top - top - 6;
      };
      const menuToggle = document.getElementById('menu-toggle');
      const refreshMenuToggle = () => {
        const collapsed = root.hasAttribute('data-menu-collapsed');
        menuToggle.setAttribute('aria-expanded', String(!collapsed));
        menuToggle.title = collapsed ? 'Show chapters' : 'Hide chapters';
      };
      menuToggle.hidden = false;
      refreshMenuToggle();
      menuToggle.addEventListener('click', () => {
        saveMenu(root.toggleAttribute('data-menu-collapsed'));
        refreshMenuToggle();
        showCurrentChapter();
      });
      window.addEventListener('pageshow', (event) => {
        if (!event.persisted) return;
        readMenu();
        refreshMenuToggle();
      });
      refreshRail();
      showCurrentChapter();
      document.fonts.ready.then(showCurrentChapter);
      narrow.addEventListener('change', () => {
        refreshRail();
        showCurrentChapter();
      });
      const markSection = () => {
        for (const link of rail.querySelectorAll('.section-list a')) {
          if (link.hash === location.hash) link.setAttribute('aria-current', 'location');
          else link.removeAttribute('aria-current');
        }
      };
      markSection();
      window.addEventListener('hashchange', markSection);
      rail.addEventListener('click', (event) => {
        if (narrow.matches && event.target.closest('a')) rail.open = false;
      });
      // On phones the open list covers the text, so a tap outside puts it away.
      document.addEventListener('click', (event) => {
        if (narrow.matches && !rail.contains(event.target)) rail.open = false;
      });
    }

    const surfaces = document.querySelectorAll('.diagram-surface');
    if (surfaces.length) {
      const sizeObserver = new ResizeObserver((entries) => {
        for (const { target } of entries) {
          const hint = target.previousElementSibling;
          if (hint?.classList.contains('diagram-hint')) {
            hint.hidden = target.scrollWidth <= target.clientWidth + 1;
          }
        }
      });
      for (const surface of surfaces) sizeObserver.observe(surface);
    }
  }, { once: true });
})();
