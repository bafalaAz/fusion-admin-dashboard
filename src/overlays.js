/* ==========================================================================
   Overlays: Command Palette (⌘K), Popovers, Creation Modals, Detail Drawers & Toasts
   All dismiss cleanly with Escape or outside click
   ========================================================================== */

import { COUNTRY_META, STAGE_META, TEAM } from './data.js';
import { countryFlag, icon, integrationLogo } from './icons.js';
import { renderRingProgress } from './charts.js';
import { canTriggerNativeInstall, detectPlatform, shareAppLink, triggerNativeInstall } from './pwa.js';
import { escapeHtml, renderAvatar, store } from './store.js';

export const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard' },
  { id: 'pipeline', label: 'Pipeline' },
  { id: 'projects', label: 'Projects' },
  { id: 'clients', label: 'Clients' },
  { id: 'quotes', label: 'Quotes' },
  { id: 'tasks', label: 'Tasks' },
  { id: 'meetings', label: 'Meetings' },
  { id: 'reports', label: 'Reports' },
  { id: 'notes', label: 'Notes' },
];

const WEEK_DAY_LABELS = [
  'Sun, 6 Dec',
  'Mon, 7 Dec',
  'Tue, 8 Dec',
  'Wed, 9 Dec',
  'Thu, 10 Dec',
  'Fri, 11 Dec',
  'Sat, 12 Dec',
];

/* ---- Confetti Celebration Burst (Accepted Quote / Deal Won) ---- */
export function launchConfetti() {
  if (store.state.settings.reduceMotion) return;
  const layer = document.createElement('div');
  layer.className = 'confetti-layer';
  const colors = ['var(--accent)', '#1e9c58', '#eb9b26', '#2f6fd0', '#6a4ad8', '#d2447a'];
  const cx = window.innerWidth * 0.5;
  const cy = window.innerHeight * 0.42;
  for (let i = 0; i < 34; i++) {
    const piece = document.createElement('span');
    piece.className = 'confetti-piece';
    const angle = (Math.PI * 2 * i) / 34 + (Math.random() - 0.5) * 0.35;
    const dist = 120 + Math.random() * 240;
    const dx = `${Math.round(Math.cos(angle) * dist)}px`;
    const dy = `${Math.round(Math.sin(angle) * dist + 110)}px`;
    const dr = `${Math.round((Math.random() - 0.5) * 720)}deg`;
    piece.style.left = `${cx}px`;
    piece.style.top = `${cy}px`;
    piece.style.background = colors[i % colors.length];
    piece.style.setProperty('--dx', dx);
    piece.style.setProperty('--dy', dy);
    piece.style.setProperty('--dr', dr);
    piece.style.animationDelay = `${Math.round(Math.random() * 140)}ms`;
    layer.appendChild(piece);
  }
  document.body.appendChild(layer);
  setTimeout(() => layer.remove(), 1700);
}

/* ---- Toast Notifications ---- */
export function showToast(message, { undo = false } = {}) {
  const root = document.getElementById('toast-root');
  if (!root) return;
  const el = document.createElement('div');
  el.className = 'toast';
  el.innerHTML = `
    <span>${escapeHtml(message)}</span>
    ${undo ? `<button class="toast__undo" type="button">Undo</button>` : ''}
  `;
  if (undo) {
    el.querySelector('.toast__undo')?.addEventListener('click', () => {
      if (store.undoImport()) {
        el.remove();
        showToast('Reverted previous workspace state');
      }
    });
  }
  root.appendChild(el);
  setTimeout(() => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(6px)';
    el.style.transition = 'all 180ms ease';
    setTimeout(() => el.remove(), 200);
  }, undo ? 5500 : 3000);
}

/* ---- Popovers (Notifications, Quick Preferences, Account Menu) ---- */
export function renderPopover(type, anchorRect, ctx) {
  const root = document.getElementById('popover-root');
  if (!root) return;
  if (!type) {
    root.innerHTML = '';
    return;
  }

  const s = store.state;
  const right = Math.max(16, window.innerWidth - (anchorRect?.right || window.innerWidth - 24));
  const top = Math.min(window.innerHeight - 260, (anchorRect?.bottom || 76) + 10);

  let content = '';
  if (type === 'notifications') {
    content = `
      <div class="popover__head">
        <strong style="font-size:14px">Activity</strong>
        ${s.notifications.length ? `<button class="btn btn--soft btn--xs" id="pop-clear-notifs">Clear all</button>` : ''}
      </div>
      ${
        s.notifications.length
          ? `<div style="display:flex;flex-direction:column;gap:8px;max-height:320px;overflow-y:auto">
              ${s.notifications
                .map(
                  (n) => `
                <div style="padding:10px;border-radius:12px;background:var(--sunk);display:flex;gap:10px;align-items:flex-start">
                  <span class="dot" style="margin-top:6px;background:${n.unread ? 'var(--accent)' : 'var(--mute-2)'}"></span>
                  <div style="min-width:0;flex:1">
                    <div style="font-size:12.5px;font-weight:600;color:var(--ink)">${escapeHtml(n.title)}</div>
                    <div style="font-size:11.5px;color:var(--mute)">${escapeHtml(n.detail)}</div>
                    <div style="font-size:10.5px;color:var(--mute-2);margin-top:3px">${escapeHtml(n.time)}</div>
                  </div>
                </div>
              `
                )
                .join('')}
            </div>`
          : `<div style="padding:20px 10px;text-align:center;color:var(--mute);font-size:12.5px">All caught up!</div>`
      }
    `;
  } else if (type === 'preferences') {
    const st = s.settings;
    content = `
      <div class="popover__head">
        <strong style="font-size:14px">Preferences</strong>
        <button class="btn btn--soft btn--xs" id="pop-all-settings">All settings</button>
      </div>
      <div style="display:flex;flex-direction:column;gap:10px">
        <div class="toggle-row" style="padding:10px 12px">
          <span style="font-size:12.5px;font-weight:500">Dark mode</span>
          <button class="switch" id="pop-dark-mode" role="switch" aria-checked="${st.theme === 'dark' ? 'true' : 'false'}" aria-label="Dark mode"></button>
        </div>
        <div class="toggle-row" style="padding:10px 12px">
          <span style="font-size:12.5px;font-weight:500">Compact density</span>
          <button class="switch" id="pop-compact" role="switch" aria-checked="${st.density === 'compact' ? 'true' : 'false'}" aria-label="Compact density"></button>
        </div>
        <div class="toggle-row" style="padding:10px 12px">
          <span style="font-size:12.5px;font-weight:500">Reduce motion</span>
          <button class="switch" id="pop-calm" role="switch" aria-checked="${st.reduceMotion ? 'true' : 'false'}" aria-label="Reduce motion"></button>
        </div>
      </div>
    `;
  } else if (type === 'account') {
    content = `
      <div style="display:flex;align-items:center;gap:12px;padding:6px 6px 12px;border-bottom:1px solid var(--line-soft);margin-bottom:6px">
        <span class="avatar avatar--lg avatar--amber">${escapeHtml(s.profile.initials)}</span>
        <div>
          <div style="font-size:14px;font-weight:600;color:var(--ink)">${escapeHtml(s.profile.name)}</div>
          <div style="font-size:11.5px;color:var(--mute)">${escapeHtml(s.profile.role)}</div>
        </div>
      </div>
      <button class="popover__menu-item" data-pop-nav="clients">${icon('users', 15)} My clients</button>
      <button class="popover__menu-item" data-pop-nav="notes">${icon('fileText', 15)} My notes</button>
      <button class="popover__menu-item" data-pop-nav="settings">${icon('settings', 15)} Settings</button>
      <div style="height:1px;background:var(--line-soft);margin:6px 0"></div>
      <button class="popover__menu-item" id="pop-install-app">${icon('smartphone', 15)} Install app (Desktop &amp; Mobile)</button>
      <button class="popover__menu-item" id="pop-share-link">${icon('share', 15)} Share review link</button>
      <div style="height:1px;background:var(--line-soft);margin:6px 0"></div>
      <button class="popover__menu-item" id="pop-signout">${icon('logOut', 15)} Sign out</button>
    `;
  }

  root.innerHTML = `<div class="popover" style="top:${top}px;right:${right}px" role="dialog" aria-label="${type} menu">${content}</div>`;

  root.querySelector('#pop-clear-notifs')?.addEventListener('click', () => {
    store.clearNotifications();
    ctx.closePopover();
    ctx.toast('Notifications cleared');
  });
  root.querySelector('#pop-all-settings')?.addEventListener('click', () => {
    ctx.closePopover();
    ctx.navigate('settings');
  });
  root.querySelector('#pop-dark-mode')?.addEventListener('click', () => {
    store.updateSettings({ theme: store.state.settings.theme === 'dark' ? 'light' : 'dark' });
    renderPopover('preferences', anchorRect, ctx);
  });
  root.querySelector('#pop-compact')?.addEventListener('click', () => {
    store.updateSettings({ density: store.state.settings.density === 'compact' ? 'cosy' : 'compact' });
    renderPopover('preferences', anchorRect, ctx);
  });
  root.querySelector('#pop-calm')?.addEventListener('click', () => {
    store.updateSettings({ reduceMotion: !store.state.settings.reduceMotion });
    renderPopover('preferences', anchorRect, ctx);
  });
  root.querySelectorAll('[data-pop-nav]').forEach((btn) => {
    btn.addEventListener('click', () => {
      ctx.closePopover();
      ctx.navigate(btn.dataset.popNav);
    });
  });
  root.querySelector('#pop-install-app')?.addEventListener('click', () => {
    ctx.closePopover();
    ctx.openInstallModal();
  });
  root.querySelector('#pop-share-link')?.addEventListener('click', async () => {
    ctx.closePopover();
    const res = await shareAppLink();
    if (res === 'copied') ctx.toast('Copied app link to clipboard');
    else if (res === 'shared') ctx.toast('Shared Fusion CRM link');
  });
  root.querySelector('#pop-signout')?.addEventListener('click', () => {
    ctx.closePopover();
    ctx.toast(`Signed out of ${store.state.profile.brand} demo session`);
  });
}

/* ---- Command Palette (⌘K / Ctrl+K) ---- */
export function openCommandPalette(initialQuery, ctx) {
  const root = document.getElementById('palette-root');
  if (!root) return;

  let query = initialQuery || '';
  let selectedIdx = 0;

  const getItems = (q) => {
    const term = q.trim().toLowerCase();
    const actions = [
      { group: 'Actions', label: 'New deal', iconName: 'target', run: () => ctx.openModal('deal') },
      { group: 'Actions', label: 'New quote', iconName: 'fileText', run: () => ctx.openModal('quote') },
      { group: 'Actions', label: 'New task', iconName: 'check', run: () => ctx.navigate('tasks') },
      { group: 'Actions', label: 'Book a meeting', iconName: 'calendar', run: () => ctx.openModal('meeting') },
      { group: 'Actions', label: 'Add a client', iconName: 'users', run: () => ctx.openModal('client') },
      { group: 'Actions', label: 'New note', iconName: 'edit', run: () => ctx.openModal('note') },
      { group: 'Actions', label: 'Toggle dark mode', iconName: 'moon', run: () => store.updateSettings({ theme: store.state.settings.theme === 'dark' ? 'light' : 'dark' }) },
      { group: 'Actions', label: 'Install app (macOS, Windows, Linux, iOS, Android)', iconName: 'smartphone', run: () => ctx.openInstallModal() },
      { group: 'Actions', label: 'Share public review link', iconName: 'share', run: async () => { const r = await shareAppLink(); if (r === 'copied') ctx.toast('Copied app link to clipboard'); } },
      { group: 'Actions', label: 'Open settings', iconName: 'settings', run: () => ctx.navigate('settings') },
    ];
    const navs = NAV_ITEMS.map((item) => ({
      group: 'Go to',
      label: item.label,
      iconName: 'arrowRight',
      run: () => ctx.navigate(item.id),
    }));

    const records = [];
    if (term) {
      store.state.clients.forEach((c) => {
        if (c.name.toLowerCase().includes(term) || c.contact.toLowerCase().includes(term)) {
          records.push({
            group: 'Clients',
            label: c.name,
            meta: store.formatMoney(c.revenue),
            iconName: 'users',
            run: () => ctx.openClientDrawer(c.id),
          });
        }
      });
      store.state.deals.forEach((d) => {
        if (d.title.toLowerCase().includes(term) || d.client.toLowerCase().includes(term)) {
          records.push({
            group: 'Deals',
            label: d.title,
            meta: `${d.stage} · ${store.formatMoney(d.value)}`,
            iconName: 'target',
            run: () => ctx.navigate('pipeline'),
          });
        }
      });
      store.state.projects.forEach((p) => {
        if (p.name.toLowerCase().includes(term) || p.client.toLowerCase().includes(term)) {
          records.push({
            group: 'Projects',
            label: p.name,
            meta: `${p.progress}% · ${p.status}`,
            iconName: 'folder',
            run: () => ctx.openProjectDrawer(p.id),
          });
        }
      });
      store.state.quotes.forEach((qt) => {
        if (qt.id.toLowerCase().includes(term) || qt.client.toLowerCase().includes(term)) {
          records.push({
            group: 'Quotes',
            label: `${qt.id} — ${qt.client}`,
            meta: store.formatMoney(qt.amount),
            iconName: 'fileText',
            run: () => ctx.navigate('quotes'),
          });
        }
      });
    }

    const combined = [...records, ...actions, ...navs];
    return term ? combined.filter((i) => i.label.toLowerCase().includes(term) || (i.meta && i.meta.toLowerCase().includes(term))) : combined;
  };

  const close = () => {
    root.innerHTML = '';
    document.removeEventListener('keydown', onKey);
  };

  const renderList = () => {
    const items = getItems(query);
    if (selectedIdx >= items.length) selectedIdx = Math.max(0, items.length - 1);
    const listEl = root.querySelector('#palette-list');
    if (!listEl) return;

    if (!items.length) {
      listEl.innerHTML = `<div style="padding:26px;text-align:center;color:var(--mute);font-size:13px">No matching commands or records.</div>`;
      return;
    }

    let lastGroup = '';
    listEl.innerHTML = items
      .map((item, idx) => {
        const hdr = item.group !== lastGroup ? `<div class="palette__group">${escapeHtml(item.group)}</div>` : '';
        lastGroup = item.group;
        return `
          ${hdr}
          <button class="palette__item ${idx === selectedIdx ? 'is-selected' : ''}" style="--i:${idx}" data-pal-idx="${idx}">
            <span class="palette__item-icon">${icon(item.iconName, 15)}</span>
            <span>${escapeHtml(item.label)}</span>
            ${item.meta ? `<span class="palette__item-meta">${escapeHtml(item.meta)}</span>` : `<span class="palette__item-meta">${idx === selectedIdx ? '→' : ''}</span>`}
          </button>
        `;
      })
      .join('');

    listEl.querySelectorAll('[data-pal-idx]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const chosen = items[Number(btn.dataset.palIdx)];
        close();
        chosen?.run();
      });
    });
  };

  const onKey = (e) => {
    const items = getItems(query);
    if (e.key === 'Escape') {
      e.preventDefault();
      close();
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      selectedIdx = items.length ? (selectedIdx + 1) % items.length : 0;
      renderList();
      root.querySelector('.palette__item.is-selected')?.scrollIntoView({ block: 'nearest' });
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      selectedIdx = items.length ? (selectedIdx - 1 + items.length) % items.length : 0;
      renderList();
      root.querySelector('.palette__item.is-selected')?.scrollIntoView({ block: 'nearest' });
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const chosen = items[selectedIdx];
      close();
      chosen?.run();
    }
  };

  root.innerHTML = `
    <div class="veil" id="palette-veil">
      <div class="palette" role="dialog" aria-modal="true" aria-label="Command palette">
        <div class="palette__search">
          <span style="color:var(--mute)">${icon('search', 18)}</span>
          <input id="palette-input" type="text" value="${escapeHtml(query)}" placeholder="Search deals, clients, quotes — or type a command" autocomplete="off" />
          <button class="kbd" id="palette-esc">esc</button>
        </div>
        <div class="palette__list" id="palette-list"></div>
        <div class="palette__foot">
          <span><span class="kbd">↑</span> <span class="kbd">↓</span> move</span>
          <span><span class="kbd">↵</span> open</span>
          <span><span class="kbd">⌘K</span> anywhere</span>
        </div>
      </div>
    </div>
  `;

  renderList();
  document.addEventListener('keydown', onKey);

  const input = root.querySelector('#palette-input');
  input?.focus();
  input?.setSelectionRange(query.length, query.length);
  input?.addEventListener('input', (e) => {
    query = e.target.value;
    selectedIdx = 0;
    renderList();
  });
  root.querySelector('#palette-esc')?.addEventListener('click', close);
  root.querySelector('#palette-veil')?.addEventListener('click', (e) => {
    if (e.target.id === 'palette-veil') close();
  });
}

/* ---- Creation & Configuration Modals ---- */
export function openModal(type, payload = {}, ctx) {
  const root = document.getElementById('modal-root');
  if (!root) return;

  const clientOptions = store.state.clients.map((c) => c.name);
  const projectOptions = ['Internal', ...store.state.projects.map((p) => p.name)];
  const repOptions = Object.values(TEAM);

  const close = () => {
    root.innerHTML = '';
  };

  let title = '';
  let body = '';
  let submitLabel = 'Save';

  if (type === 'deal') {
    title = 'New Deal';
    submitLabel = 'Create deal';
    body = `
      <div class="field"><label>Deal title</label><input name="title" placeholder="e.g. Enterprise Analytics Expansion" required /></div>
      <div class="form-grid">
        <div class="field">
          <label>Client</label>
          <select name="client">${clientOptions.map((c) => `<option>${escapeHtml(c)}</option>`).join('')}</select>
        </div>
        <div class="field"><label>Deal value (USD)</label><input name="value" type="number" min="1000" step="500" value="65000" required /></div>
        <div class="field">
          <label>Stage</label>
          <select name="stage">${STAGE_META.map((s) => `<option value="${s.id}">${s.label}</option>`).join('')}</select>
        </div>
        <div class="field">
          <label>Source</label>
          <select name="source">
            <option>Inbound</option><option>Referral</option><option>Outbound</option><option>Events</option><option>Partners</option>
          </select>
        </div>
        <div class="field">
          <label>Owner</label>
          <select name="owner">${repOptions.map((r) => `<option value="${r.id}">${escapeHtml(r.name)}</option>`).join('')}</select>
        </div>
        <div class="field"><label>Probability (%)</label><input name="prob" type="number" min="5" max="100" value="40" /></div>
      </div>
    `;
  } else if (type === 'quote') {
    title = 'Create New Quote';
    submitLabel = 'Create quote';
    body = `
      <div class="form-grid">
        <div class="field">
          <label>Client</label>
          <select name="client">${clientOptions.map((c) => `<option>${escapeHtml(c)}</option>`).join('')}</select>
        </div>
        <div class="field"><label>Project name</label><input name="project" placeholder="e.g. Mazla Enterprise Portal" required /></div>
        <div class="field"><label>Total amount (USD)</label><input name="amount" type="number" min="500" step="500" value="36000" required /></div>
        <div class="field"><label>Line items</label><input name="lines" type="number" min="1" max="20" value="2" /></div>
        <div class="field"><label>Valid for (days)</label><input name="validDays" type="number" min="1" max="90" value="14" /></div>
        <div class="field">
          <label>Initial status</label>
          <select name="status"><option>Draft</option><option>Sent</option></select>
        </div>
      </div>
    `;
  } else if (type === 'project') {
    title = 'New Project';
    submitLabel = 'Create project';
    body = `
      <div class="field"><label>Project name</label><input name="name" placeholder="e.g. Atlas Portal Phase 2" required /></div>
      <div class="form-grid">
        <div class="field">
          <label>Client</label>
          <select name="client">${clientOptions.map((c) => `<option>${escapeHtml(c)}</option>`).join('')}</select>
        </div>
        <div class="field">
          <label>Category</label>
          <select name="category"><option>Product</option><option>Platform</option><option>Commerce</option><option>Mobile</option><option>Brand</option></select>
        </div>
        <div class="field"><label>Budget (USD)</label><input name="budget" type="number" min="2000" step="1000" value="52000" required /></div>
        <div class="field">
          <label>Project lead</label>
          <select name="lead">${repOptions.map((r) => `<option value="${r.id}">${escapeHtml(r.name)}</option>`).join('')}</select>
        </div>
      </div>
      <div class="field"><label>Summary</label><textarea name="summary" placeholder="Key deliverables and scope..."></textarea></div>
    `;
  } else if (type === 'client') {
    title = 'Add Client Account';
    submitLabel = 'Add client';
    body = `
      <div class="form-grid">
        <div class="field"><label>Company name</label><input name="name" placeholder="e.g. Meridian Labs" required /></div>
        <div class="field"><label>Primary contact</label><input name="contact" placeholder="e.g. Elena Rossi" required /></div>
        <div class="field"><label>Contact email</label><input name="email" type="email" placeholder="elena@meridian.io" required /></div>
        <div class="field">
          <label>Country</label>
          <select name="country">${Object.values(COUNTRY_META).map((c) => `<option value="${c.code}">${c.name}</option>`).join('')}</select>
        </div>
        <div class="field">
          <label>Tier</label>
          <select name="tier"><option>Enterprise</option><option selected>Growth</option><option>Starter</option></select>
        </div>
        <div class="field"><label>Initial revenue (USD)</label><input name="revenue" type="number" min="0" step="1000" value="45000" /></div>
      </div>
    `;
  } else if (type === 'meeting') {
    title = 'Book a Meeting';
    submitLabel = 'Book meeting';
    const defDay = payload.dayIdx ?? 2;
    const defSlot = payload.slot || '10 AM';
    body = `
      <div class="field"><label>Meeting title</label><input name="title" placeholder="e.g. Enterprise Security Review" required /></div>
      <div class="form-grid">
        <div class="field">
          <label>Project</label>
          <select name="project">${projectOptions.map((p) => `<option>${escapeHtml(p)}</option>`).join('')}</select>
        </div>
        <div class="field">
          <label>Day (Week of Dec 6)</label>
          <select name="dayIdx">
            ${WEEK_DAY_LABELS.map((lbl, idx) => `<option value="${idx}" ${idx === Number(defDay) ? 'selected' : ''}>${lbl}</option>`).join('')}
          </select>
        </div>
        <div class="field">
          <label>Time slot</label>
          <select name="slot">
            ${['8 AM', '10 AM', '12 PM', '3 PM', '5 PM'].map((sl) => `<option ${sl === defSlot ? 'selected' : ''}>${sl}</option>`).join('')}
          </select>
        </div>
        <div class="field">
          <label>Host</label>
          <select name="host">${repOptions.map((r) => `<option value="${r.id}">${escapeHtml(r.name)}</option>`).join('')}</select>
        </div>
      </div>
    `;
  } else if (type === 'note') {
    const editing = !!payload.id;
    title = editing ? 'Edit Note' : 'New Meeting Note';
    submitLabel = editing ? 'Save changes' : 'Create note';
    body = `
      <div class="field"><label>Title</label><input name="title" value="${escapeHtml(payload.title || '')}" placeholder="e.g. Q1 Discovery Takeaways" required /></div>
      <div class="form-grid">
        <div class="field">
          <label>Project</label>
          <select name="project">
            ${projectOptions.map((p) => `<option ${p === payload.project ? 'selected' : ''}>${escapeHtml(p)}</option>`).join('')}
          </select>
        </div>
        <div class="field">
          <label>Card colour tint</label>
          <select name="tint">
            ${['orange', 'green', 'blue', 'purple', 'plain'].map((t) => `<option value="${t}" ${t === (payload.tint || 'orange') ? 'selected' : ''}>${t[0].toUpperCase() + t.slice(1)}</option>`).join('')}
          </select>
        </div>
      </div>
      <div class="field"><label>Note details</label><textarea name="body" required placeholder="Capture decisions, next steps, or talking points...">${escapeHtml(payload.body || '')}</textarea></div>
      <label style="display:flex;align-items:center;gap:8px;font-size:13px;cursor:pointer">
        <input type="checkbox" name="pinned" ${payload.pinned ? 'checked' : ''} style="accent-color:var(--accent)" /> Pin this note to the top
      </label>
    `;
  } else if (type === 'integrations') {
    title = 'Connected Integrations';
    root.innerHTML = `
      <div class="veil" id="modal-veil">
        <div class="modal" role="dialog" aria-modal="true" aria-label="${title}">
          <div class="modal__head">
            <h3>${title}</h3>
            <button class="icon-btn icon-btn--sm" id="modal-close" aria-label="Close">${icon('x', 15)}</button>
          </div>
          <div class="modal__body">
            ${store.state.integrations
              .map(
                (item) => `
              <div class="toggle-row">
                <div style="display:flex;align-items:center;gap:12px;min-width:0">
                  ${integrationLogo(item.id, 28)}
                  <div style="min-width:0">
                    <div style="font-weight:600;font-size:13.5px">${escapeHtml(item.name)}</div>
                    <div style="font-size:11.5px;color:var(--mute);white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${escapeHtml(item.lastMsg)}</div>
                  </div>
                </div>
                <button class="switch" data-modal-toggle-integ="${item.id}" role="switch" aria-checked="${item.connected ? 'true' : 'false'}" aria-label="Toggle ${escapeHtml(item.name)}"></button>
              </div>
            `
              )
              .join('')}
          </div>
          <div class="modal__foot">
            <button class="btn btn--primary" id="modal-done">Done</button>
          </div>
        </div>
      </div>
    `;
    root.querySelector('#modal-close')?.addEventListener('click', close);
    root.querySelector('#modal-done')?.addEventListener('click', close);
    root.querySelector('#modal-veil')?.addEventListener('click', (e) => {
      if (e.target.id === 'modal-veil') close();
    });
    root.querySelectorAll('[data-modal-toggle-integ]').forEach((sw) => {
      sw.addEventListener('click', () => {
        store.toggleIntegration(sw.dataset.modalToggleInteg);
        openModal('integrations', {}, ctx);
      });
    });
    return;
  }

  root.innerHTML = `
    <div class="veil" id="modal-veil">
      <form class="modal" id="modal-form" role="dialog" aria-modal="true" aria-label="${escapeHtml(title)}">
        <div class="modal__head">
          <h3>${escapeHtml(title)}</h3>
          <button type="button" class="icon-btn icon-btn--sm" id="modal-close" aria-label="Close">${icon('x', 15)}</button>
        </div>
        <div class="modal__body">${body}</div>
        <div class="modal__foot">
          <button type="button" class="btn btn--soft" id="modal-cancel">Cancel</button>
          <button type="submit" class="btn btn--primary">${escapeHtml(submitLabel)}</button>
        </div>
      </form>
    </div>
  `;

  root.querySelector('#modal-close')?.addEventListener('click', close);
  root.querySelector('#modal-cancel')?.addEventListener('click', close);
  root.querySelector('#modal-veil')?.addEventListener('click', (e) => {
    if (e.target.id === 'modal-veil') close();
  });
  root.querySelector('#modal-form input, #modal-form textarea')?.focus();

  root.querySelector('#modal-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    if (type === 'deal') {
      const created = store.addDeal(Object.fromEntries(fd));
      ctx.toast(`Created deal "${created.title}"`);
    } else if (type === 'quote') {
      const created = store.addQuote(Object.fromEntries(fd));
      ctx.toast(`Created quote ${created.id}`);
    } else if (type === 'project') {
      const created = store.addProject(Object.fromEntries(fd));
      ctx.toast(`Created project "${created.name}"`);
    } else if (type === 'client') {
      const created = store.addClient(Object.fromEntries(fd));
      ctx.toast(`Added client "${created.name}"`);
    } else if (type === 'meeting') {
      const raw = Object.fromEntries(fd);
      const created = store.addMeeting({ ...raw, attendees: [raw.host || 'MH', 'OR'] });
      ctx.toast(`Booked "${created.title}"`);
    } else if (type === 'note') {
      const raw = Object.fromEntries(fd);
      const data = { title: raw.title, body: raw.body, project: raw.project, tint: raw.tint, pinned: fd.get('pinned') === 'on' };
      if (payload.id) {
        store.updateNote(payload.id, data);
        ctx.toast('Note updated');
      } else {
        store.addNote(data);
        ctx.toast('Note created');
      }
    }
    close();
  });
}

/* ---- Slide-Over Detail Drawers (Project & Client) ---- */
export function openProjectDrawer(projectId, ctx) {
  const root = document.getElementById('drawer-root');
  const p = store.state.projects.find((x) => x.id === projectId);
  if (!root || !p) return;

  const close = () => {
    root.innerHTML = '';
  };

  const lead = TEAM[p.lead] || { name: p.lead };
  const relatedNotes = store.state.notes.filter((n) => n.project === p.name);
  const relatedQuotes = store.state.quotes.filter((q) => q.project === p.name);

  root.innerHTML = `
    <div class="drawer-veil" id="drawer-veil">
      <aside class="drawer" role="dialog" aria-modal="true" aria-label="${escapeHtml(p.name)}">
        <div class="drawer__head">
          <div>
            <span class="pill pill--grey" style="margin-bottom:8px">${escapeHtml(p.category)}</span>
            <h2 style="margin:0;font-size:20px;letter-spacing:-0.025em">${escapeHtml(p.name)}</h2>
            <p class="card__sub">${escapeHtml(p.client)} · Lead: ${escapeHtml(lead.name)}</p>
          </div>
          <button class="icon-btn icon-btn--sm" id="drawer-close" aria-label="Close drawer">${icon('x', 16)}</button>
        </div>

        <div class="drawer__body">
          <div style="display:flex;align-items:center;gap:18px;padding:16px;border-radius:18px;background:var(--sunk)">
            ${renderRingProgress(p.progress, `${p.progress}%`, 76, 7, p.status === 'Delivered' ? '#1e9c58' : 'var(--accent)')}
            <div>
              <div style="font-size:12px;color:var(--mute)">Committed budget</div>
              <div style="font-size:22px;font-weight:600;letter-spacing:-0.03em">${escapeHtml(store.formatMoney(p.budget))}</div>
              <div style="font-size:12px;color:var(--mute)">Schedule: ${escapeHtml(p.dueLabel)}</div>
            </div>
          </div>

          <p style="margin:0;font-size:13.5px;color:var(--ink-2);line-height:1.6">${escapeHtml(p.summary)}</p>

          <div class="field">
            <label>Completion progress (<strong id="drw-prog-val">${p.progress}%</strong>)</label>
            <input type="range" id="drw-prog-range" min="0" max="100" step="5" value="${p.progress}" style="padding:0;accent-color:var(--accent)" />
          </div>

          <div class="field">
            <label>Project status</label>
            <select id="drw-status-sel">
              ${['Active', 'In review', 'Delivered', 'On hold'].map((st) => `<option ${p.status === st ? 'selected' : ''}>${st}</option>`).join('')}
            </select>
          </div>

          <div>
            <div class="section-label">Team (${p.team.length})</div>
            <div style="display:flex;flex-wrap:wrap;gap:8px">
              ${p.team.map((id) => `<span class="chip">${renderAvatar(id)} ${escapeHtml((TEAM[id] && TEAM[id].name) || id)}</span>`).join('')}
            </div>
          </div>

          <div>
            <div class="section-label">Linked Quotes (${relatedQuotes.length})</div>
            ${
              relatedQuotes.length
                ? relatedQuotes
                    .map(
                      (q) =>
                        `<div class="toggle-row" style="margin-bottom:8px"><span><strong>${escapeHtml(q.id)}</strong> · ${escapeHtml(q.status)}</span><strong>${escapeHtml(store.formatMoney(q.amount))}</strong></div>`
                    )
                    .join('')
                : `<p class="card__sub">No quotes linked to this project yet.</p>`
            }
          </div>

          <div>
            <div class="section-label">Linked Notes (${relatedNotes.length})</div>
            ${
              relatedNotes.length
                ? relatedNotes
                    .map(
                      (n) =>
                        `<div class="toggle-row" style="margin-bottom:8px;flex-direction:column;align-items:flex-start;gap:4px"><strong>${escapeHtml(n.title)}</strong><span style="font-size:12px;color:var(--mute)">${escapeHtml(n.body)}</span></div>`
                    )
                    .join('')
                : `<p class="card__sub">No notes attached yet.</p>`
            }
          </div>
        </div>

        <div class="drawer__foot">
          <button class="btn btn--danger btn--sm" id="drw-del-proj">${icon('trash', 14)} Delete</button>
          <button class="btn btn--primary btn--sm" id="drw-save-proj">Save updates</button>
        </div>
      </aside>
    </div>
  `;

  const range = root.querySelector('#drw-prog-range');
  const valLbl = root.querySelector('#drw-prog-val');
  range?.addEventListener('input', () => {
    if (valLbl) valLbl.textContent = `${range.value}%`;
  });

  root.querySelector('#drawer-close')?.addEventListener('click', close);
  root.querySelector('#drawer-veil')?.addEventListener('click', (e) => {
    if (e.target.id === 'drawer-veil') close();
  });
  root.querySelector('#drw-save-proj')?.addEventListener('click', () => {
    const progress = Number(range.value);
    const status = root.querySelector('#drw-status-sel').value;
    store.updateProject(p.id, { progress, status });
    ctx.toast(`Updated "${p.name}"`);
    close();
  });
  root.querySelector('#drw-del-proj')?.addEventListener('click', () => {
    store.deleteProject(p.id);
    ctx.toast(`Deleted "${p.name}"`);
    close();
  });
}

export function openClientDrawer(clientId, ctx) {
  const root = document.getElementById('drawer-root');
  const c = store.state.clients.find((x) => x.id === clientId);
  if (!root || !c) return;

  const close = () => {
    root.innerHTML = '';
  };

  const countryName = (COUNTRY_META[c.country] && COUNTRY_META[c.country].name) || c.country;
  const deals = store.state.deals.filter((d) => d.client === c.name);
  const projects = store.state.projects.filter((p) => p.client === c.name);
  const quotes = store.state.quotes.filter((q) => q.client === c.name);

  root.innerHTML = `
    <div class="drawer-veil" id="drawer-veil">
      <aside class="drawer" role="dialog" aria-modal="true" aria-label="${escapeHtml(c.name)}">
        <div class="drawer__head">
          <div style="display:flex;align-items:center;gap:14px">
            <span class="avatar avatar--lg avatar--${c.tone}" style="width:46px;height:46px;font-size:15px">${escapeHtml(c.initials)}</span>
            <div>
              <h2 style="margin:0;font-size:20px;letter-spacing:-0.025em">${escapeHtml(c.name)}</h2>
              <p class="card__sub">${escapeHtml(c.contact)} · ${escapeHtml(c.email)}</p>
            </div>
          </div>
          <button class="icon-btn icon-btn--sm" id="drawer-close" aria-label="Close drawer">${icon('x', 16)}</button>
        </div>

        <div class="drawer__body">
          <div class="glance-grid" style="flex:none">
            <div class="glance-box">
              <div class="glance-box__label">Lifetime revenue</div>
              <div class="glance-box__val">${escapeHtml(store.formatMoney(c.revenue))}</div>
            </div>
            <div class="glance-box">
              <div class="glance-box__label">Account health</div>
              <div class="glance-box__val">${c.health}%</div>
            </div>
            <div class="glance-box">
              <div class="glance-box__label">Country</div>
              <div style="display:flex;align-items:center;gap:8px;font-weight:600">${countryFlag(c.country, 18)} ${escapeHtml(countryName)}</div>
            </div>
            <div class="glance-box">
              <div class="glance-box__label">Tier & Deals won</div>
              <div style="font-weight:600">${escapeHtml(c.tier)} · ${c.deals} deals</div>
            </div>
          </div>

          <div>
            <div class="section-label">Active Deals (${deals.length})</div>
            ${
              deals.length
                ? deals
                    .map(
                      (d) =>
                        `<div class="toggle-row" style="margin-bottom:8px"><div><strong>${escapeHtml(d.title)}</strong><div style="font-size:11.5px;color:var(--mute)">${escapeHtml(d.stage)} · ${d.prob}%</div></div><strong>${escapeHtml(store.formatMoney(d.value))}</strong></div>`
                    )
                    .join('')
                : `<p class="card__sub">No active pipeline deals for this client.</p>`
            }
          </div>

          <div>
            <div class="section-label">Projects (${projects.length})</div>
            ${
              projects.length
                ? projects
                    .map(
                      (p) =>
                        `<div class="toggle-row" style="margin-bottom:8px"><div><strong>${escapeHtml(p.name)}</strong><div style="font-size:11.5px;color:var(--mute)">${escapeHtml(p.status)} · ${p.progress}%</div></div><strong>${escapeHtml(store.formatMoney(p.budget))}</strong></div>`
                    )
                    .join('')
                : `<p class="card__sub">No active projects.</p>`
            }
          </div>

          <div>
            <div class="section-label">Quotes (${quotes.length})</div>
            ${
              quotes.length
                ? quotes
                    .map(
                      (q) =>
                        `<div class="toggle-row" style="margin-bottom:8px"><span><strong>${escapeHtml(q.id)}</strong> · ${escapeHtml(q.status)}</span><strong>${escapeHtml(store.formatMoney(q.amount))}</strong></div>`
                    )
                    .join('')
                : `<p class="card__sub">No quotes issued.</p>`
            }
          </div>
        </div>

        <div class="drawer__foot">
          <button class="btn btn--danger btn--sm" id="drw-del-client">${icon('trash', 14)} Remove</button>
          <button class="btn btn--primary btn--sm" id="drw-new-quote">${icon('plus', 14)} New quote</button>
        </div>
      </aside>
    </div>
  `;

  root.querySelector('#drawer-close')?.addEventListener('click', close);
  root.querySelector('#drawer-veil')?.addEventListener('click', (e) => {
    if (e.target.id === 'drawer-veil') close();
  });
  root.querySelector('#drw-del-client')?.addEventListener('click', () => {
    store.deleteClient(c.id);
    ctx.toast(`Removed "${c.name}"`);
    close();
  });
  root.querySelector('#drw-new-quote')?.addEventListener('click', () => {
    close();
    ctx.openModal('quote');
  });
}


/* ---- Mobile "More" Bottom Sheet (iPhone & Android) ---- */
export function openMobileMoreSheet(currentRoute, ctx) {
  const root = document.getElementById('sheet-root');
  if (!root) return;
  const close = () => {
    root.innerHTML = '';
  };

  const items = [
    { id: 'projects', label: 'Projects', iconName: 'folder' },
    { id: 'tasks', label: 'Tasks', iconName: 'check' },
    { id: 'meetings', label: 'Meetings', iconName: 'calendar' },
    { id: 'reports', label: 'Reports', iconName: 'barChart' },
    { id: 'notes', label: 'Notes', iconName: 'edit' },
    { id: 'settings', label: 'Settings', iconName: 'settings' },
  ];

  root.innerHTML = `
    <div class="veil" id="sheet-veil">
      <div class="modal" role="dialog" aria-modal="true" aria-label="More views">
        <div class="modal__head">
          <h3>More Views</h3>
          <button type="button" class="icon-btn icon-btn--sm" id="sheet-close" aria-label="Close">${icon('x', 15)}</button>
        </div>
        <div class="modal__body">
          <div class="sheet-grid">
            ${items
              .map(
                (it) => `
              <button class="sheet-tile ${currentRoute === it.id ? 'is-active' : ''}" data-sheet-nav="${it.id}">
                <span class="sheet-tile__icon">${icon(it.iconName, 18)}</span>
                <span>${it.label}</span>
              </button>
            `
              )
              .join('')}
          </div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:4px">
            <button class="btn btn--primary" id="sheet-install">${icon('smartphone', 15)} Install App</button>
            <button class="btn btn--soft" id="sheet-share">${icon('share', 15)} Share Link</button>
          </div>
        </div>
      </div>
    </div>
  `;

  root.querySelector('#sheet-close')?.addEventListener('click', close);
  root.querySelector('#sheet-veil')?.addEventListener('click', (e) => {
    if (e.target.id === 'sheet-veil') close();
  });
  root.querySelectorAll('[data-sheet-nav]').forEach((btn) => {
    btn.addEventListener('click', () => {
      close();
      ctx.navigate(btn.dataset.sheetNav);
    });
  });
  root.querySelector('#sheet-install')?.addEventListener('click', () => {
    close();
    ctx.openInstallModal();
  });
  root.querySelector('#sheet-share')?.addEventListener('click', async () => {
    close();
    const res = await shareAppLink();
    if (res === 'copied') ctx.toast('Copied app link to clipboard');
  });
}

/* ---- Cross-Platform Install App & Share Modal ---- */
export function openInstallModal(ctx) {
  const root = document.getElementById('modal-root');
  if (!root) return;
  const info = detectPlatform();
  const canPrompt = canTriggerNativeInstall();

  const close = () => {
    root.innerHTML = '';
  };

  const platforms = [
    {
      key: 'mac',
      title: 'macOS',
      active: info.isMac,
      desc: 'In Chrome/Edge click the Install icon in the address bar; in Safari choose File → Add to Dock. Or build the native .dmg via Electron.',
    },
    {
      key: 'win',
      title: 'Windows',
      active: info.isWindows,
      desc: 'In Edge or Chrome click the Install icon in the address bar to pin Fusion to the Start Menu & Taskbar. Or build the .exe installer.',
    },
    {
      key: 'linux',
      title: 'Linux',
      active: info.isLinux,
      desc: 'In Chrome/Chromium/Brave click Install in the address bar for a standalone app window, or package .AppImage / .deb via Electron.',
    },
    {
      key: 'ios',
      title: 'iPhone & iPad (iOS)',
      active: info.isIOS,
      desc: 'Open in Safari, tap the Share button (↑), then tap "Add to Home Screen" for full-screen standalone mode with native bottom navigation.',
    },
    {
      key: 'android',
      title: 'Android',
      active: info.isAndroid,
      desc: 'Tap "Install Now" below or open Chrome menu (⋮) → "Install app" / "Add to Home screen". Capacitor APK build also included.',
    },
    {
      key: 'web',
      title: 'Public Webpage',
      active: !info.isMac && !info.isWindows && !info.isLinux && !info.isIOS && !info.isAndroid,
      desc: 'Works offline in any modern browser. Share the live URL with your manager or deploy free to GitHub Pages, Netlify, or Vercel.',
    },
  ];

  root.innerHTML = `
    <div class="veil" id="modal-veil">
      <div class="modal" style="width:min(620px,100%)" role="dialog" aria-modal="true" aria-label="Install Fusion App">
        <div class="modal__head">
          <div style="display:flex;align-items:center;gap:12px">
            <img src="./icons/icon-192.png" alt="Fusion App Icon" width="40" height="40" style="border-radius:11px;box-shadow:var(--sh-card)" />
            <div>
              <h3 style="margin:0">Install &amp; Share Fusion</h3>
              <div style="font-size:12px;color:var(--mute)">Detected device: <strong>${escapeHtml(info.label)}</strong> · ${info.isStandalone ? 'Running as installed app' : 'Offline-ready PWA'}</div>
            </div>
          </div>
          <button type="button" class="icon-btn icon-btn--sm" id="modal-close" aria-label="Close">${icon('x', 15)}</button>
        </div>

        <div class="modal__body">
          <div style="display:flex;flex-wrap:wrap;gap:10px">
            ${
              canPrompt
                ? `<button class="btn btn--primary" id="install-native-btn" style="flex:1">${icon('download', 15)} Install App Now</button>`
                : info.isStandalone
                  ? `<span class="pill pill--good" style="padding:8px 14px;font-size:12.5px">${icon('check', 14)} Installed on this device</span>`
                  : ''
            }
            <button class="btn ${canPrompt ? 'btn--soft' : 'btn--primary'}" id="install-share-btn" style="flex:1">${icon('share', 15)} Copy / Share Review Link</button>
          </div>

          <div class="platform-grid">
            ${platforms
              .map(
                (p) => `
              <div class="platform-card ${p.active ? 'is-current' : ''}">
                <div class="platform-card__title">
                  <span>${p.title}</span>
                  ${p.active ? `<span class="pill pill--accent" style="font-size:10px">This device</span>` : ''}
                </div>
                <div class="platform-card__desc">${p.desc}</div>
              </div>
            `
              )
              .join('')}
          </div>
        </div>

        <div class="modal__foot">
          <button type="button" class="btn btn--soft" id="modal-done">Close</button>
        </div>
      </div>
    </div>
  `;

  root.querySelector('#modal-close')?.addEventListener('click', close);
  root.querySelector('#modal-done')?.addEventListener('click', close);
  root.querySelector('#modal-veil')?.addEventListener('click', (e) => {
    if (e.target.id === 'modal-veil') close();
  });

  root.querySelector('#install-native-btn')?.addEventListener('click', async () => {
    const res = await triggerNativeInstall();
    if (res.outcome === 'accepted') {
      ctx.toast('Fusion installed on your device!');
      close();
    }
  });

  root.querySelector('#install-share-btn')?.addEventListener('click', async () => {
    const res = await shareAppLink();
    if (res === 'copied') ctx.toast('Copied app link to clipboard');
    else if (res === 'shared') ctx.toast('Shared Fusion CRM link');
  });
}
