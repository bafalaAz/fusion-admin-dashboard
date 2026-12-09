/* ==========================================================================
   Clients View (#/clients) — Sortable Accounts Table + Country Breakdown
   ========================================================================== */

import { COUNTRY_META } from '../data.js';
import { countryFlag, icon } from '../icons.js';
import { downloadFile, escapeHtml, store } from '../store.js';

const ui = {
  search: '',
  country: 'All',
  tier: 'All',
  sortBy: 'revenue',
  sortDir: 'desc',
};

export function setClientCountryFilter(code) {
  ui.country = code || 'All';
}

function tierBadge(tier) {
  if (tier === 'Enterprise') return `<span class="pill pill--blue">Enterprise</span>`;
  if (tier === 'Growth') return `<span class="pill pill--good">Growth</span>`;
  return `<span class="pill pill--grey">Starter</span>`;
}

function healthBadge(health) {
  if (health >= 85) return `<span class="pill pill--good">${health}%</span>`;
  if (health >= 65) return `<span class="pill pill--warn">${health}%</span>`;
  return `<span class="pill pill--bad">${health}%</span>`;
}

export function renderClients() {
  const s = store.state;
  const lifetime = s.clients.reduce((sum, c) => sum + c.revenue, 0);
  const dealsWon = s.clients.reduce((sum, c) => sum + c.deals, 0);
  const avgHealth = s.clients.length
    ? Math.round(s.clients.reduce((sum, c) => sum + c.health, 0) / s.clients.length)
    : 0;

  let list = s.clients.filter((c) => {
    const matchCountry = ui.country === 'All' || c.country === ui.country;
    const matchTier = ui.tier === 'All' || c.tier === ui.tier;
    const q = ui.search.trim().toLowerCase();
    const cname = (COUNTRY_META[c.country] && COUNTRY_META[c.country].name) || c.country;
    const matchSearch =
      !q ||
      c.name.toLowerCase().includes(q) ||
      c.contact.toLowerCase().includes(q) ||
      c.email.toLowerCase().includes(q) ||
      cname.toLowerCase().includes(q);
    return matchCountry && matchTier && matchSearch;
  });

  list = [...list].sort((a, b) => {
    let va = a[ui.sortBy];
    let vb = b[ui.sortBy];
    if (typeof va === 'string') {
      va = va.toLowerCase();
      vb = String(vb).toLowerCase();
      return ui.sortDir === 'asc' ? va.localeCompare(vb) : vb.localeCompare(va);
    }
    return ui.sortDir === 'asc' ? va - vb : vb - va;
  });

  // Country distribution across all accounts
  const countryCounts = Object.values(COUNTRY_META)
    .map((m) => ({
      ...m,
      accounts: s.clients.filter((c) => c.country === m.code).length,
    }))
    .filter((x) => x.accounts > 0)
    .sort((a, b) => b.accounts - a.accounts);

  const thSort = (col, label) => {
    const sorted = ui.sortBy === col;
    const arrow = sorted ? (ui.sortDir === 'asc' ? '↑' : '↓') : '⌄';
    return `<th class="is-sortable ${sorted ? 'is-sorted' : ''}" data-client-sort="${col}">${label} ${arrow}</th>`;
  };

  return `
    <div class="view-enter">
      <div class="phead">
        <div>
          <h1 class="phead__title">Clients</h1>
          <p class="phead__sub">${s.clients.length} accounts · ${escapeHtml(store.formatMoney(lifetime))} lifetime</p>
        </div>
        <div class="phead__controls">
          <div class="input-pill">
            ${icon('search', 15)}
            <input type="search" id="client-search" value="${escapeHtml(ui.search)}" placeholder="Search company, contact or email..." aria-label="Search clients" />
          </div>
          <div class="select-pill">
            <span class="select-pill__prefix">Country</span>
            <select id="client-country" aria-label="Filter by country">
              <option value="All" ${ui.country === 'All' ? 'selected' : ''}>All</option>
              ${Object.values(COUNTRY_META)
                .map((m) => `<option value="${m.code}" ${ui.country === m.code ? 'selected' : ''}>${m.name}</option>`)
                .join('')}
            </select>
            <span class="select-pill__chev">${icon('chevronDown', 14)}</span>
          </div>
          <div class="select-pill">
            <span class="select-pill__prefix">Tier</span>
            <select id="client-tier" aria-label="Filter by tier">
              ${['All', 'Enterprise', 'Growth', 'Starter']
                .map((t) => `<option value="${t}" ${ui.tier === t ? 'selected' : ''}>${t}</option>`)
                .join('')}
            </select>
            <span class="select-pill__chev">${icon('chevronDown', 14)}</span>
          </div>
          <button class="btn btn--soft" id="export-clients-csv">${icon('download', 15)} Export</button>
          <button class="btn btn--primary" data-open-modal="client">${icon('plus', 15)} Add client</button>
        </div>
      </div>

      <section class="tiles">
        <div class="tile">
          <div class="tile__icon">${icon('users', 17)}</div>
          <div class="tile__value">${s.clients.length}</div>
          <div class="tile__label">Total clients</div>
        </div>
        <div class="tile">
          <div class="tile__icon">${icon('trendingUp', 17)}</div>
          <div class="tile__value">${escapeHtml(store.formatMoney(lifetime))}</div>
          <div class="tile__label">Lifetime revenue</div>
        </div>
        <div class="tile">
          <div class="tile__icon">${icon('check', 17)}</div>
          <div class="tile__value">${dealsWon}</div>
          <div class="tile__label">Deals won</div>
        </div>
        <div class="tile">
          <div class="tile__icon">${icon('target', 17)}</div>
          <div class="tile__value">${avgHealth}%</div>
          <div class="tile__label">Average health</div>
        </div>
      </section>

      <article class="card" style="margin-bottom:var(--gap)">
        <div class="card__head">
          <div>
            <h2 class="card__title">Accounts</h2>
            <p class="card__sub">${list.length} shown · click any row for account details</p>
          </div>
          ${ui.country !== 'All' || ui.tier !== 'All' || ui.search ? `<button class="btn btn--soft btn--xs" id="clear-client-filters">Clear filters</button>` : ''}
        </div>
        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                ${thSort('name', 'Company')}
                ${thSort('contact', 'Contact')}
                ${thSort('country', 'Country')}
                ${thSort('tier', 'Tier')}
                ${thSort('deals', 'Deals')}
                ${thSort('revenue', 'Revenue')}
                ${thSort('health', 'Health')}
              </tr>
            </thead>
            <tbody>
              ${
                list.length
                  ? list
                      .map((c) => {
                        const cname = (COUNTRY_META[c.country] && COUNTRY_META[c.country].name) || c.country;
                        return `
                          <tr data-open-client="${c.id}" style="cursor:pointer">
                            <td>
                              <div class="cell-company">
                                <span class="avatar avatar--lg avatar--${c.tone}">${escapeHtml(c.initials)}</span>
                                <strong>${escapeHtml(c.name)}</strong>
                              </div>
                            </td>
                            <td>
                              <span>${escapeHtml(c.contact)}</span>
                              <span class="cell-sub">${escapeHtml(c.email)}</span>
                            </td>
                            <td>
                              <span class="cell-country">${countryFlag(c.country, 20)} <span>${escapeHtml(cname)}</span></span>
                            </td>
                            <td>${tierBadge(c.tier)}</td>
                            <td class="num">${c.deals}</td>
                            <td class="num">${escapeHtml(store.formatMoney(c.revenue))}</td>
                            <td>${healthBadge(c.health)}</td>
                          </tr>
                        `;
                      })
                      .join('')
                  : `<tr><td colspan="7" style="text-align:center;padding:28px;color:var(--mute)">No matching accounts found.</td></tr>`
              }
            </tbody>
          </table>
        </div>
      </article>

      <article class="card">
        <div class="card__head">
          <div>
            <h2 class="card__title">By country</h2>
            <p class="card__sub">Share of all accounts — click a country to filter</p>
          </div>
        </div>
        <div class="bar-rows" data-anim-chart="rank" data-on="false">
          ${countryCounts
            .map((cc, idx) => {
              const pct = Math.round((cc.accounts / Math.max(1, s.clients.length)) * 100);
              return `
                <button class="bar-row" data-pick-country="${cc.code}" style="text-align:left;width:100%">
                  <span class="bar-row__label">${countryFlag(cc.code, 18)} <span>${escapeHtml(cc.name)}</span></span>
                  <div class="bar-row__track"><div class="bar-row__fill rank__fill" style="--i:${idx};width:${pct}%;background:var(--accent)"></div></div>
                  <span class="bar-row__val">${cc.accounts} <span style="color:var(--mute);font-weight:400">(${pct}%)</span></span>
                </button>
              `;
            })
            .join('')}
        </div>
      </article>
    </div>
  `;
}

export function bindClients(root, ctx) {
  root.querySelector('#client-search')?.addEventListener('input', (e) => {
    ui.search = e.target.value;
    ctx.rerender({ keepFocusId: 'client-search', caret: e.target.selectionStart });
  });
  root.querySelector('#client-country')?.addEventListener('change', (e) => {
    ui.country = e.target.value;
    ctx.rerender();
  });
  root.querySelector('#client-tier')?.addEventListener('change', (e) => {
    ui.tier = e.target.value;
    ctx.rerender();
  });
  root.querySelector('#clear-client-filters')?.addEventListener('click', () => {
    ui.search = '';
    ui.country = 'All';
    ui.tier = 'All';
    ctx.rerender();
  });
  root.querySelectorAll('[data-client-sort]').forEach((th) => {
    th.addEventListener('click', () => {
      const col = th.dataset.clientSort;
      if (ui.sortBy === col) ui.sortDir = ui.sortDir === 'asc' ? 'desc' : 'asc';
      else {
        ui.sortBy = col;
        ui.sortDir = col === 'revenue' || col === 'deals' || col === 'health' ? 'desc' : 'asc';
      }
      ctx.rerender();
    });
  });
  root.querySelectorAll('[data-pick-country]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const code = btn.dataset.pickCountry;
      ui.country = ui.country === code ? 'All' : code;
      ctx.rerender();
    });
  });
  root.querySelector('#export-clients-csv')?.addEventListener('click', () => {
    const rows = ['Company,Contact,Email,Country,Tier,Deals,Revenue,Health'].concat(
      store.state.clients.map(
        (c) =>
          `"${c.name}","${c.contact}","${c.email}","${(COUNTRY_META[c.country] && COUNTRY_META[c.country].name) || c.country}",${c.tier},${c.deals},${c.revenue},${c.health}%`
      )
    );
    downloadFile(rows.join('\n'), 'fusion-clients.csv', 'text/csv');
    ctx.toast('Exported fusion-clients.csv');
  });
}
