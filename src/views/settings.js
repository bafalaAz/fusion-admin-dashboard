/* ==========================================================================
   Settings View (#/settings) — Profile, Appearance, Workspace, Dashboard, Data
   ========================================================================== */

import { DASHBOARD_PANELS } from '../data.js';
import { icon } from '../icons.js';
import { CURRENCIES, escapeHtml, store } from '../store.js';

const ACCENTS = [
  { id: 'orange', label: 'Orange', hex: '#f1632d' },
  { id: 'blue', label: 'Blue', hex: '#2f6fd0' },
  { id: 'green', label: 'Green', hex: '#1e9c58' },
  { id: 'violet', label: 'Violet', hex: '#6a4ad8' },
  { id: 'rose', label: 'Rose', hex: '#d2447a' },
];

const ui = {
  tab: 'appearance', // profile | appearance | workspace | dashboard | data
};

export function setSettingsTab(tab) {
  if (['profile', 'appearance', 'workspace', 'dashboard', 'data'].includes(tab)) {
    ui.tab = tab;
  }
}

export function renderSettings() {
  const s = store.state;
  const st = s.settings;
  const visiblePanelsCount = DASHBOARD_PANELS.filter((p) => st.panels[p.id]).length;

  let bodyHtml = '';

  if (ui.tab === 'profile') {
    bodyHtml = `
      <article class="card">
        <div class="card__head">
          <div>
            <h2 class="card__title">Profile</h2>
            <p class="card__sub">Identity and workspace branding</p>
          </div>
        </div>
        <form id="profile-form" style="display:flex;flex-direction:column;gap:18px">
          <div class="form-grid">
            <div class="field">
              <label for="prof-name">Workspace name</label>
              <input id="prof-name" name="name" value="${escapeHtml(s.profile.name)}" required />
            </div>
            <div class="field">
              <label for="prof-role">Role</label>
              <input id="prof-role" name="role" value="${escapeHtml(s.profile.role)}" />
            </div>
            <div class="field">
              <label for="prof-email">Email</label>
              <input id="prof-email" name="email" type="email" value="${escapeHtml(s.profile.email)}" />
            </div>
            <div class="field">
              <label for="prof-brand">Brand shown in top bar</label>
              <input id="prof-brand" name="brand" value="${escapeHtml(s.profile.brand)}" required />
            </div>
          </div>
          <div style="display:flex;justify-content:flex-end;gap:10px">
            <button type="button" class="btn btn--soft" id="profile-reset">Reset</button>
            <button type="submit" class="btn btn--primary">Save profile</button>
          </div>
        </form>
      </article>
    `;
  } else if (ui.tab === 'appearance') {
    bodyHtml = `
      <article class="card">
        <div class="card__head">
          <div>
            <h2 class="card__title">Appearance</h2>
            <p class="card__sub">Colour, theme, density and motion</p>
          </div>
        </div>
        <div style="display:flex;flex-direction:column;gap:22px">
          <div>
            <div style="font-size:13px;font-weight:500;margin-bottom:10px;color:var(--ink-2)">Accent colour</div>
            <div class="swatches" role="radiogroup" aria-label="Accent colour">
              ${ACCENTS.map(
                (a) => `
                <button class="swatch ${st.accent === a.id ? 'is-active' : ''}"
                  style="background:${a.hex}"
                  data-set-accent="${a.id}"
                  title="${a.label}"
                  aria-label="${a.label}"
                  aria-checked="${st.accent === a.id}">
                  ${st.accent === a.id ? icon('check', 16) : ''}
                </button>
              `
              ).join('')}
            </div>
          </div>

          <div style="display:flex;gap:28px;flex-wrap:wrap">
            <div>
              <div style="font-size:13px;font-weight:500;margin-bottom:10px;color:var(--ink-2)">Theme surface</div>
              <div class="segmented" role="radiogroup" aria-label="Theme mode">
                <button class="segmented__btn ${st.theme === 'light' ? 'is-active' : ''}" data-set-theme="light">${icon('sun', 14)} Light</button>
                <button class="segmented__btn ${st.theme === 'dark' ? 'is-active' : ''}" data-set-theme="dark">${icon('moon', 14)} Dark</button>
              </div>
            </div>

            <div>
              <div style="font-size:13px;font-weight:500;margin-bottom:10px;color:var(--ink-2)">Density</div>
              <div class="segmented" role="radiogroup" aria-label="Density">
                <button class="segmented__btn ${st.density === 'cosy' ? 'is-active' : ''}" data-set-density="cosy">Cosy</button>
                <button class="segmented__btn ${st.density === 'compact' ? 'is-active' : ''}" data-set-density="compact">Compact</button>
              </div>
            </div>
          </div>

          <div class="toggle-row">
            <div>
              <div style="font-weight:600;color:var(--ink)">Reduce motion</div>
              <div style="font-size:12.5px;color:var(--mute)">Turns off entrance choreography and spring transitions</div>
            </div>
            <button class="switch" id="toggle-reduce-motion" role="switch" aria-checked="${st.reduceMotion ? 'true' : 'false'}" aria-label="Reduce motion"></button>
          </div>
        </div>
      </article>
    `;
  } else if (ui.tab === 'workspace') {
    bodyHtml = `
      <article class="card">
        <div class="card__head">
          <div>
            <h2 class="card__title">Workspace</h2>
            <p class="card__sub">Currency formatting and quarterly revenue target</p>
          </div>
        </div>
        <div style="display:flex;flex-direction:column;gap:20px;max-width:560px">
          <div class="field">
            <label for="ws-currency">Display currency</label>
            <select id="ws-currency">
              ${Object.values(CURRENCIES)
                .map((c) => `<option value="${c.code}" ${st.currency === c.code ? 'selected' : ''}>${c.label}</option>`)
                .join('')}
            </select>
          </div>
          <div class="field">
            <label for="ws-quota">Quarterly sales quota — <strong style="color:var(--accent)">${escapeHtml(store.formatMoney(st.quota))}</strong></label>
            <input id="ws-quota" type="range" min="600000" max="2500000" step="50000" value="${st.quota}" style="padding:0;accent-color:var(--accent)" />
            <div style="display:flex;justify-content:space-between;font-size:11.5px;color:var(--mute)">
              <span>${escapeHtml(store.formatMoney(600000, { compact: true }))}</span>
              <span>${escapeHtml(store.formatMoney(1200000, { compact: true }))}</span>
              <span>${escapeHtml(store.formatMoney(2500000, { compact: true }))}</span>
            </div>
          </div>
          <div class="toggle-row">
            <div>
              <div style="font-weight:600">Stored CRM records</div>
              <div style="font-size:12.5px;color:var(--mute)">${s.deals.length} deals · ${s.projects.length} projects · ${s.clients.length} clients · ${s.quotes.length} quotes · ${s.tasks.length} tasks</div>
            </div>
            <span class="pill pill--accent">${store.recordCount()} total</span>
          </div>
        </div>
      </article>
    `;
  } else if (ui.tab === 'dashboard') {
    bodyHtml = `
      <article class="card">
        <div class="card__head">
          <div>
            <h2 class="card__title">Dashboard</h2>
            <p class="card__sub">Show or hide each panel on your overview</p>
          </div>
          <span class="pill pill--grey">${visiblePanelsCount} of ${DASHBOARD_PANELS.length}</span>
        </div>
        <div class="toggle-grid">
          ${DASHBOARD_PANELS.map(
            (panel) => `
            <div class="toggle-row">
              <span style="font-size:13px;font-weight:500">${escapeHtml(panel.label)}</span>
              <button class="switch" data-toggle-panel="${panel.id}" role="switch" aria-checked="${st.panels[panel.id] ? 'true' : 'false'}" aria-label="Toggle ${escapeHtml(panel.label)}"></button>
            </div>
          `
          ).join('')}
        </div>
        <div style="display:flex;align-items:center;gap:10px;margin-top:18px">
          <button class="btn btn--soft" id="panels-show-all">Show all</button>
          <button class="btn btn--soft" data-nav="dashboard">${icon('arrowUpRight', 14)} See the dashboard</button>
        </div>
      </article>
    `;
  } else {
    bodyHtml = `
      <article class="card">
        <div class="card__head">
          <div>
            <h2 class="card__title">Data</h2>
            <p class="card__sub">Everything lives in this browser via localStorage</p>
          </div>
        </div>
        <div class="data-cards">
          <div class="data-card">
            <div class="tile__icon">${icon('download', 16)}</div>
            <h4>Back up</h4>
            <p>Download every record as a JSON file you can restore later.</p>
            <button class="btn btn--soft" id="data-export-json">${icon('download', 14)} Export JSON</button>
          </div>
          <div class="data-card">
            <div class="tile__icon">${icon('upload', 16)}</div>
            <h4>Restore</h4>
            <p>Load a JSON backup. The import can be undone from the toast.</p>
            <input type="file" id="data-import-input" accept="application/json" style="display:none" />
            <button class="btn btn--soft" id="data-import-btn">${icon('upload', 14)} Import JSON</button>
          </div>
          <div class="data-card">
            <div class="tile__icon">${icon('refresh', 16)}</div>
            <h4>Demo data</h4>
            <p>Put the sample clients, deals, quotes and meetings back.</p>
            <button class="btn btn--soft" id="data-reset-demo">${icon('refresh', 14)} Reset demo data</button>
          </div>
          <div class="data-card">
            <div class="tile__icon" style="background:var(--bad-bg);color:var(--bad)">${icon('trash', 16)}</div>
            <h4>Start empty</h4>
            <p>Clear every record and begin with a blank workspace.</p>
            <button class="btn btn--danger" id="data-clear-all">${icon('trash', 14)} Clear everything</button>
          </div>
        </div>
      </article>
    `;
  }

  return `
    <div class="view-enter">
      <div class="phead">
        <div>
          <h1 class="phead__title">Settings</h1>
          <p class="phead__sub">${store.recordCount()} records · saved in this browser</p>
        </div>
        <div class="phead__controls">
          <button class="btn btn--primary" id="settings-install-app">${icon('smartphone', 15)} Install &amp; Share App</button>
          <button class="btn btn--soft" data-nav="dashboard">${icon('arrowLeft', 15)} Back to dashboard</button>
        </div>
      </div>

      <nav class="settings-tabs" aria-label="Settings sections">
        <button class="settings-tab ${ui.tab === 'profile' ? 'is-active' : ''}" data-settings-tab="profile">${icon('user', 15)} Profile</button>
        <button class="settings-tab ${ui.tab === 'appearance' ? 'is-active' : ''}" data-settings-tab="appearance">${icon('sparkles', 15)} Appearance</button>
        <button class="settings-tab ${ui.tab === 'workspace' ? 'is-active' : ''}" data-settings-tab="workspace">${icon('target', 15)} Workspace</button>
        <button class="settings-tab ${ui.tab === 'dashboard' ? 'is-active' : ''}" data-settings-tab="dashboard">${icon('grid', 15)} Dashboard</button>
        <button class="settings-tab ${ui.tab === 'data' ? 'is-active' : ''}" data-settings-tab="data">${icon('download', 15)} Data</button>
      </nav>

      ${bodyHtml}
    </div>
  `;
}

export function bindSettings(root, ctx) {
  root.querySelector('#settings-install-app')?.addEventListener('click', () => {
    ctx.openInstallModal();
  });
  root.querySelectorAll('[data-settings-tab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      ui.tab = btn.dataset.settingsTab;
      ctx.rerender();
    });
  });

  // Profile
  root.querySelector('#profile-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    store.updateProfile({
      name: String(fd.get('name') || 'Codexr'),
      role: String(fd.get('role') || 'Workspace owner'),
      email: String(fd.get('email') || ''),
      brand: String(fd.get('brand') || 'Fusion'),
    });
    ctx.toast('Profile saved');
  });
  root.querySelector('#profile-reset')?.addEventListener('click', () => {
    store.updateProfile({ name: 'Codexr', role: 'Workspace owner', email: 'hello@fusioncrm.io', brand: 'Fusion' });
    ctx.toast('Profile restored to defaults');
  });

  // Appearance
  root.querySelectorAll('[data-set-accent]').forEach((btn) => {
    btn.addEventListener('click', () => {
      store.updateSettings({ accent: btn.dataset.setAccent });
    });
  });
  root.querySelectorAll('[data-set-theme]').forEach((btn) => {
    btn.addEventListener('click', () => {
      store.updateSettings({ theme: btn.dataset.setTheme });
    });
  });
  root.querySelectorAll('[data-set-density]').forEach((btn) => {
    btn.addEventListener('click', () => {
      store.updateSettings({ density: btn.dataset.setDensity });
    });
  });
  root.querySelector('#toggle-reduce-motion')?.addEventListener('click', () => {
    store.updateSettings({ reduceMotion: !store.state.settings.reduceMotion });
  });

  // Workspace
  root.querySelector('#ws-currency')?.addEventListener('change', (e) => {
    store.updateSettings({ currency: e.target.value });
    ctx.toast(`Currency switched to ${e.target.value}`);
  });
  root.querySelector('#ws-quota')?.addEventListener('input', (e) => {
    store.updateSettings({ quota: Number(e.target.value) });
  });

  // Dashboard panels
  root.querySelectorAll('[data-toggle-panel]').forEach((btn) => {
    btn.addEventListener('click', () => {
      store.togglePanel(btn.dataset.togglePanel);
    });
  });
  root.querySelector('#panels-show-all')?.addEventListener('click', () => {
    store.showAllPanels();
    ctx.toast('All 12 dashboard panels enabled');
  });

  // Data
  root.querySelector('#data-export-json')?.addEventListener('click', () => {
    store.exportJSON();
    ctx.toast('Downloaded JSON backup');
  });
  root.querySelector('#data-import-btn')?.addEventListener('click', () => {
    root.querySelector('#data-import-input')?.click();
  });
  root.querySelector('#data-import-input')?.addEventListener('change', (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        store.importJSON(String(reader.result));
        ctx.toast('Backup restored', { undo: true });
      } catch (err) {
        ctx.toast(err.message || 'Could not import JSON');
      }
    };
    reader.readAsText(file);
  });
  root.querySelector('#data-reset-demo')?.addEventListener('click', () => {
    store.resetDemo();
    ctx.toast('Demo workspace restored', { undo: true });
  });
  root.querySelector('#data-clear-all')?.addEventListener('click', () => {
    store.clearEverything();
    ctx.toast('All records cleared', { undo: true });
  });
}
