/* ==========================================================================
   Fusion CRM Main Application Bootstrap, Hash Router, Stage Choreography & Pill
   ========================================================================== */

import { activateChartAnimations } from './charts.js';
import { brandMark, icon } from './icons.js';
import { initPWA } from './pwa.js';
import { escapeHtml, store } from './store.js';
import {
  launchConfetti,
  NAV_ITEMS,
  openClientDrawer,
  openCommandPalette,
  openInstallModal,
  openMobileMoreSheet,
  openModal,
  openProjectDrawer,
  renderPopover,
  showToast,
} from './overlays.js';
import { bindDashboard, renderDashboard } from './views/dashboard.js';
import { bindPipeline, renderPipeline } from './views/pipeline.js';
import { bindProjects, renderProjects } from './views/projects.js';
import { bindClients, renderClients, setClientCountryFilter } from './views/clients.js';
import { bindQuotes, renderQuotes } from './views/quotes.js';
import { bindTasks, renderTasks } from './views/tasks.js';
import { bindMeetings, renderMeetings } from './views/meetings.js';
import { bindReports, renderReports } from './views/reports.js';
import { bindNotes, renderNotes } from './views/notes.js';
import { bindSettings, renderSettings, setSettingsTab } from './views/settings.js';

const VIEWS = {
  dashboard: { render: renderDashboard, bind: bindDashboard },
  pipeline: { render: renderPipeline, bind: bindPipeline },
  projects: { render: renderProjects, bind: bindProjects },
  clients: { render: renderClients, bind: bindClients },
  quotes: { render: renderQuotes, bind: bindQuotes },
  tasks: { render: renderTasks, bind: bindTasks },
  meetings: { render: renderMeetings, bind: bindMeetings },
  reports: { render: renderReports, bind: bindReports },
  notes: { render: renderNotes, bind: bindNotes },
  settings: { render: renderSettings, bind: bindSettings },
};

let currentRoute = 'dashboard';
let openPopoverType = null;
let tooltipEl = null;
let settleTimer = null;
let leaveTimer = null;

function parseHash() {
  const raw = (window.location.hash || '#/dashboard').replace(/^#\/?/, '').split('?')[0].toLowerCase();
  if (raw === 'project') return 'projects';
  return VIEWS[raw] ? raw : 'dashboard';
}

function positionNavThumb(instant = false) {
  const rail = document.getElementById('nav-rail');
  const thumb = document.getElementById('nav-thumb');
  if (!rail || !thumb) return;
  const active = rail.querySelector(`.nav__tab[data-route="${currentRoute}"]`);
  if (!active) {
    thumb.style.opacity = '0';
    return;
  }
  if (instant) thumb.style.transition = 'none';
  thumb.style.opacity = '1';
  thumb.style.width = `${active.offsetWidth}px`;
  thumb.style.transform = `translateX(${active.offsetLeft}px)`;
  if (instant) {
    thumb.getBoundingClientRect();
    thumb.style.transition = '';
  }
}

function closePopover() {
  openPopoverType = null;
  renderPopover(null, null, appCtx);
}

/* Split page heading words into animated .word spans + index tiles/cards/rows */
function decorateViewChoreography(main) {
  // Word-by-word heading reveal (exact Dashboard v55 fus-word choreography)
  main.querySelectorAll('.phead__title').forEach((h) => {
    if (h.querySelector('.word')) return;
    const words = (h.textContent || '').trim().split(/\s+/);
    h.innerHTML = words
      .map((w, idx) => `<span class="word" style="--i:${idx}">${escapeHtml(w)}</span>`)
      .join(' ');
  });

  // Stagger KPI tiles (0..3)
  main.querySelectorAll('.tiles .tile').forEach((el, idx) => {
    el.style.setProperty('--i', String(idx));
  });

  // Stagger Kanban columns & deal cards
  main.querySelectorAll('.board-col').forEach((col, cIdx) => {
    col.style.setProperty('--i', String(cIdx));
    col.querySelectorAll('.deal-card').forEach((card, dIdx) => {
      card.style.setProperty('--i', String(dIdx));
    });
  });

  // Stagger project, quote, note cards
  main.querySelectorAll('.proj-card, .quote-card, .note-card').forEach((el, idx) => {
    el.style.setProperty('--i', String(idx));
  });

  // Stagger list rows & table rows
  main.querySelectorAll('.activity-list, .top-clients, .nextup-list, .task-group, .data-table tbody').forEach((group) => {
    Array.from(group.children).forEach((child, idx) => {
      child.style.setProperty('--i', String(idx));
    });
  });

  // Stagger stacked avatars
  main.querySelectorAll('.avatar-stack').forEach((stack) => {
    Array.from(stack.children).forEach((av, idx) => {
      av.style.setProperty('--i', String(idx));
    });
  });

  // Stagger non-dashboard cards smoothly if they don't specify --d
  main.querySelectorAll('.card').forEach((card, idx) => {
    if (!card.style.getPropertyValue('--d')) {
      card.style.setProperty('--d', `${Math.min(idx, 10) * 70}ms`);
    }
  });
}

function renderTopbar(preserveThumbAnimation = false) {
  const header = document.getElementById('topbar');
  if (!header) return;
  const s = store.state;
  const unreadNotifs = s.notifications.some((n) => n.unread);

  // If already rendered and brand/initials/unread match, only update active states smoothly
  const existingBrand = header.querySelector('.brand__name')?.textContent;
  const existingInit = header.querySelector('.account-btn span')?.textContent;
  const existingDot = !!header.querySelector('.icon-btn__dot');
  if (
    preserveThumbAnimation &&
    existingBrand === s.profile.brand &&
    existingInit === s.profile.initials &&
    existingDot === unreadNotifs
  ) {
    header.querySelectorAll('.nav__tab').forEach((t) => {
      t.classList.toggle('is-active', t.dataset.route === currentRoute);
    });
    header.querySelector('#btn-preferences')?.classList.toggle('is-active', currentRoute === 'settings' || openPopoverType === 'preferences');
    positionNavThumb(false);
    return;
  }

  header.innerHTML = `
    <a class="brand" href="#/dashboard" data-nav="dashboard" aria-label="${escapeHtml(s.profile.brand)} Home">
      <span class="brand__mark">${brandMark()}</span>
      <span class="brand__name">${escapeHtml(s.profile.brand)}</span>
    </a>

    <nav class="nav" aria-label="Primary navigation">
      <div class="nav__rail" id="nav-rail">
        <div class="nav__thumb" id="nav-thumb" aria-hidden="true"></div>
        ${NAV_ITEMS.map(
          (item) => `
          <a href="#/${item.id}" class="nav__tab ${currentRoute === item.id ? 'is-active' : ''}" data-route="${item.id}">
            ${item.label}
          </a>
        `
        ).join('')}
      </div>
    </nav>

    <div class="actions">
      <button class="search-trigger" id="btn-open-palette" title="Open Command Palette (⌘K)" aria-label="Search workspace">
        ${icon('search', 16)}
        <span>Search</span>
        <span class="kbd">⌘K</span>
      </button>
      <button class="icon-btn ${openPopoverType === 'notifications' ? 'is-active' : ''}" id="btn-notifications" title="Activity & Notifications" aria-label="Notifications">
        ${icon('bell', 18)}
        ${unreadNotifs ? `<span class="icon-btn__dot" aria-hidden="true"></span>` : ''}
      </button>
      <button class="icon-btn ${currentRoute === 'settings' || openPopoverType === 'preferences' ? 'is-active' : ''}" id="btn-preferences" title="Quick preferences" aria-label="Settings">
        ${icon('settings', 18)}
      </button>
      <button class="account-btn" id="btn-account" title="${escapeHtml(s.profile.name)} (${escapeHtml(s.profile.role)})" aria-label="Account menu">
        <span>${escapeHtml(s.profile.initials)}</span>
      </button>
    </div>
  `;

  header.querySelectorAll('[data-route]').forEach((link) => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      navigate(link.dataset.route);
    });
  });

  header.querySelector('#btn-open-palette')?.addEventListener('click', () => {
    closePopover();
    openCommandPalette('', appCtx);
  });

  const bindPopoverBtn = (selector, type) => {
    const btn = header.querySelector(selector);
    btn?.addEventListener('click', (e) => {
      e.stopPropagation();
      if (openPopoverType === type) {
        closePopover();
      } else {
        openPopoverType = type;
        if (type === 'notifications') store.markNotificationsRead();
        renderPopover(type, btn.getBoundingClientRect(), appCtx);
      }
    });
  };

  bindPopoverBtn('#btn-notifications', 'notifications');
  bindPopoverBtn('#btn-preferences', 'preferences');
  bindPopoverBtn('#btn-account', 'account');

  requestAnimationFrame(() => positionNavThumb(true));
}

function renderBottomNav() {
  const nav = document.getElementById('bottom-nav');
  if (!nav) return;
  const primary = [
    { id: 'dashboard', label: 'Home', iconName: 'home' },
    { id: 'pipeline', label: 'Pipeline', iconName: 'target' },
    { id: 'clients', label: 'Clients', iconName: 'users' },
    { id: 'quotes', label: 'Quotes', iconName: 'fileText' },
  ];
  const isMoreActive = !primary.some((p) => p.id === currentRoute);

  nav.innerHTML = `
    ${primary
      .map(
        (item) => `
      <button class="bnav-item ${currentRoute === item.id ? 'is-active' : ''}" data-bnav="${item.id}" aria-label="${item.label}">
        ${icon(item.iconName, 19)}
        <span>${item.label}</span>
      </button>
    `
      )
      .join('')}
    <button class="bnav-item ${isMoreActive ? 'is-active' : ''}" id="bnav-more" aria-label="More views">
      ${icon('grid', 19)}
      <span>More</span>
    </button>
  `;

  nav.querySelectorAll('[data-bnav]').forEach((btn) => {
    btn.addEventListener('click', () => navigate(btn.dataset.bnav));
  });
  nav.querySelector('#bnav-more')?.addEventListener('click', () => {
    openMobileMoreSheet(currentRoute, appCtx);
  });
}

function renderView(opts = {}) {
  const main = document.getElementById('main-content');
  if (!main) return;
  const freshVisit = !!opts.freshVisit;

  if (freshVisit) {
    clearTimeout(settleTimer);
    main.classList.remove('is-settled');
  }

  const view = VIEWS[currentRoute] || VIEWS.dashboard;
  main.innerHTML = view.render({ ...appCtx, freshVisit });
  decorateViewChoreography(main);

  // Global view-level delegation for navigation, modals & detail drawers
  main.querySelectorAll('[data-nav]').forEach((el) => {
    el.addEventListener('click', (e) => {
      e.preventDefault();
      navigate(el.dataset.nav);
    });
  });
  main.querySelectorAll('[data-open-modal]').forEach((el) => {
    el.addEventListener('click', () => {
      openModal(el.dataset.openModal, {}, appCtx);
    });
  });
  main.querySelectorAll('[data-open-project]').forEach((el) => {
    el.addEventListener('click', () => {
      openProjectDrawer(el.dataset.openProject, appCtx);
    });
  });
  main.querySelectorAll('[data-open-client]').forEach((el) => {
    el.addEventListener('click', () => {
      openClientDrawer(el.dataset.openClient, appCtx);
    });
  });

  view.bind(main, { ...appCtx, freshVisit });

  // Trigger smooth SVG & CSS chart draw-ins
  activateChartAnimations(main, { immediate: !freshVisit && main.classList.contains('is-settled') && !opts.animateCharts });

  if (freshVisit) {
    settleTimer = setTimeout(() => {
      main.classList.add('is-settled');
    }, 1150);
  }

  if (opts.keepFocusId) {
    const target = document.getElementById(opts.keepFocusId);
    if (target) {
      target.focus();
      if (typeof opts.caret === 'number' && target.setSelectionRange) {
        target.setSelectionRange(opts.caret, opts.caret);
      }
    }
  }
}

function navigate(route, params = {}) {
  if (!VIEWS[route]) route = 'dashboard';
  if (route === 'clients' && params.country) {
    setClientCountryFilter(params.country);
  }
  if (route === 'settings' && params.tab) {
    setSettingsTab(params.tab);
  }
  closePopover();
  const changed = currentRoute !== route;
  currentRoute = route;
  if (window.location.hash !== `#/${route}`) {
    window.history.replaceState(null, '', `#/${route}`);
  }

  // Slide dark pill immediately with 0.46s spring physics
  renderTopbar(true);
  renderBottomNav();

  if (changed || params.country || params.tab) {
    const main = document.getElementById('main-content');
    const calm = store.state.settings.reduceMotion;
    clearTimeout(leaveTimer);

    if (main && !calm) {
      // Exact Dashboard v55 stage exit blur-scale transition (180ms)
      main.classList.add('is-leaving');
      leaveTimer = setTimeout(() => {
        main.classList.remove('is-leaving');
        renderView({ freshVisit: true });
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }, 175);
    } else {
      renderView({ freshVisit: true });
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }
}

const appCtx = {
  navigate,
  rerender: (opts = {}) => renderView(opts),
  openPalette: (q) => openCommandPalette(q, appCtx),
  openModal: (type, payload) => openModal(type, payload, appCtx),
  openProjectDrawer: (id) => openProjectDrawer(id, appCtx),
  openClientDrawer: (id) => openClientDrawer(id, appCtx),
  openInstallModal: () => openInstallModal(appCtx),
  closePopover,
  toast: showToast,
  confetti: launchConfetti,
};

/* ---- Lightweight Floating Tooltip System for All Charts & Schedule Slots ---- */
function initTooltips() {
  tooltipEl = document.createElement('div');
  tooltipEl.className = 'chart-tooltip';
  tooltipEl.setAttribute('role', 'tooltip');
  document.body.appendChild(tooltipEl);

  document.addEventListener('pointerover', (e) => {
    const target = e.target.closest?.('[data-tip]');
    if (!target) return;
    tooltipEl.textContent = target.getAttribute('data-tip');
    tooltipEl.classList.add('is-visible');
  });

  document.addEventListener('pointermove', (e) => {
    if (!tooltipEl.classList.contains('is-visible')) return;
    tooltipEl.style.left = `${e.clientX}px`;
    tooltipEl.style.top = `${e.clientY}px`;
  });

  document.addEventListener('pointerout', (e) => {
    const target = e.target.closest?.('[data-tip]');
    if (!target) return;
    tooltipEl.classList.remove('is-visible');
  });
}

/* ---- Global Keyboard Shortcuts & Dismissal ---- */
function initGlobalEvents() {
  window.addEventListener('hashchange', () => {
    const next = parseHash();
    if (next !== currentRoute) navigate(next);
  });

  window.addEventListener('resize', () => {
    positionNavThumb(true);
    if (openPopoverType) closePopover();
  });

  document.addEventListener('click', (e) => {
    if (openPopoverType && !e.target.closest('#popover-root') && !e.target.closest('.actions')) {
      closePopover();
    }
  });

  document.addEventListener('keydown', (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      closePopover();
      const palRoot = document.getElementById('palette-root');
      if (palRoot && palRoot.innerHTML) palRoot.innerHTML = '';
      else openCommandPalette('', appCtx);
      return;
    }

    if (e.key === 'Escape') {
      if (openPopoverType) {
        closePopover();
        return;
      }
      const sheetRoot = document.getElementById('sheet-root');
      if (sheetRoot && sheetRoot.innerHTML) {
        sheetRoot.innerHTML = '';
        return;
      }
      const modalRoot = document.getElementById('modal-root');
      if (modalRoot && modalRoot.innerHTML) {
        modalRoot.innerHTML = '';
        return;
      }
      const drawerRoot = document.getElementById('drawer-root');
      if (drawerRoot && drawerRoot.innerHTML) {
        drawerRoot.innerHTML = '';
      }
    }
  });
}

/* ---- Bootstrap ---- */
function boot() {
  initPWA();
  currentRoute = parseHash();
  initTooltips();
  initGlobalEvents();
  renderTopbar(false);
  renderBottomNav();
  renderView({ freshVisit: true });

  store.subscribe(() => {
    renderTopbar(true);
    renderBottomNav();
    renderView({ freshVisit: false });
  });
}

boot();
