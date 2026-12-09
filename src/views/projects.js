/* ==========================================================================
   Projects View (#/projects) — Cards & List + Slide-Over Detail Drawer
   ========================================================================== */

import { TEAM } from '../data.js';
import { renderRingProgress } from '../charts.js';
import { icon } from '../icons.js';
import { escapeHtml, renderAvatar, store } from '../store.js';

const ui = {
  search: '',
  status: 'All',
  sort: 'soonest',
  viewMode: 'grid',
};

function statusBadge(status) {
  switch (status) {
    case 'Delivered':
      return `<span class="pill pill--blue">Delivered</span>`;
    case 'In review':
      return `<span class="pill pill--warn">In review</span>`;
    case 'Active':
      return `<span class="pill pill--good">Active</span>`;
    default:
      return `<span class="pill pill--grey">${escapeHtml(status)}</span>`;
  }
}

export function renderProjects() {
  const s = store.state;
  const committed = s.projects.reduce((sum, p) => sum + p.budget, 0);
  const liveCount = s.projects.filter((p) => p.status === 'Active').length;
  const deliveredCount = s.projects.filter((p) => p.status === 'Delivered').length;
  const avgProgress = s.projects.length
    ? Math.round(s.projects.reduce((sum, p) => sum + p.progress, 0) / s.projects.length)
    : 0;

  let list = s.projects.filter((p) => {
    const matchesStatus = ui.status === 'All' || p.status === ui.status;
    const q = ui.search.trim().toLowerCase();
    const leadName = (TEAM[p.lead] && TEAM[p.lead].name) || p.lead;
    const matchesSearch =
      !q ||
      p.name.toLowerCase().includes(q) ||
      p.client.toLowerCase().includes(q) ||
      leadName.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q);
    return matchesStatus && matchesSearch;
  });

  if (ui.sort === 'budget') list = [...list].sort((a, b) => b.budget - a.budget);
  else if (ui.sort === 'progress') list = [...list].sort((a, b) => b.progress - a.progress);

  const gridHtml = `
    <div class="projects-grid">
      ${list
        .map((p) => {
          const leadName = (TEAM[p.lead] && TEAM[p.lead].name) || p.lead;
          const dueColor = p.status === 'Delivered' ? 'var(--good)' : p.overdue ? 'var(--bad)' : p.dueLabel.includes('3d') || p.dueLabel.includes('6d') ? 'var(--warn)' : 'var(--ink)';
          return `
            <article class="proj-card">
              <div class="proj-card__top">
                <span class="pill pill--grey">${escapeHtml(p.category)}</span>
                <button class="icon-btn icon-btn--sm" style="width:28px;height:28px" data-open-project="${p.id}" aria-label="Inspect ${escapeHtml(p.name)}">${icon('more', 15)}</button>
              </div>
              <div>
                <h3 class="proj-card__name">${escapeHtml(p.name)}</h3>
                <div class="proj-card__client">${escapeHtml(p.client)}</div>
              </div>
              <div class="proj-card__mid">
                ${renderRingProgress(p.progress, `${p.progress}%`, 68, 6, p.status === 'Delivered' ? '#1e9c58' : 'var(--accent)')}
                <div class="proj-card__specs">
                  <div class="proj-card__spec"><span>Budget</span><strong>${escapeHtml(store.formatMoney(p.budget))}</strong></div>
                  <div class="proj-card__spec"><span>Lead</span><strong>${escapeHtml(leadName)}</strong></div>
                  <div class="proj-card__spec"><span>Due</span><strong style="color:${dueColor}">${escapeHtml(p.dueLabel)}</strong></div>
                </div>
              </div>
              <div class="proj-card__foot">
                <div style="display:flex;align-items:center;gap:8px">
                  ${statusBadge(p.status)}
                  <div class="avatar-stack">
                    ${p.team.map((m) => renderAvatar(m)).join('')}
                  </div>
                </div>
                <button class="btn btn--soft btn--xs" data-open-project="${p.id}">Open ${icon('arrowUpRight', 13)}</button>
              </div>
            </article>
          `;
        })
        .join('')}
    </div>
  `;

  const listHtml = `
    <div class="card">
      <div class="table-wrap">
        <table class="data-table">
          <thead>
            <tr>
              <th>Project</th>
              <th>Category</th>
              <th>Lead</th>
              <th>Budget</th>
              <th>Progress</th>
              <th>Due</th>
              <th>Status</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            ${list
              .map((p) => {
                const leadName = (TEAM[p.lead] && TEAM[p.lead].name) || p.lead;
                return `
                  <tr>
                    <td><strong>${escapeHtml(p.name)}</strong><span class="cell-sub">${escapeHtml(p.client)}</span></td>
                    <td><span class="pill pill--grey">${escapeHtml(p.category)}</span></td>
                    <td><div style="display:flex;align-items:center;gap:8px">${renderAvatar(p.lead)}<span>${escapeHtml(leadName)}</span></div></td>
                    <td class="num">${escapeHtml(store.formatMoney(p.budget))}</td>
                    <td style="min-width:130px">
                      <div style="display:flex;align-items:center;gap:8px">
                        <div class="progress-track"><div class="progress-fill" style="width:${p.progress}%"></div></div>
                        <span class="num" style="font-size:12px">${p.progress}%</span>
                      </div>
                    </td>
                    <td>${escapeHtml(p.dueLabel)}</td>
                    <td>${statusBadge(p.status)}</td>
                    <td><button class="btn btn--soft btn--xs" data-open-project="${p.id}">Open ${icon('arrowUpRight', 12)}</button></td>
                  </tr>
                `;
              })
              .join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;

  return `
    <div class="view-enter">
      <div class="phead">
        <div>
          <h1 class="phead__title">Projects</h1>
          <p class="phead__sub">${s.projects.length} in flight · ${escapeHtml(store.formatMoney(committed))} committed</p>
        </div>
        <div class="phead__controls">
          <div class="input-pill">
            ${icon('search', 15)}
            <input type="search" id="proj-search" value="${escapeHtml(ui.search)}" placeholder="Search projects, clients, leads..." aria-label="Search projects" />
          </div>
          <div class="select-pill">
            <span class="select-pill__prefix">Status</span>
            <select id="proj-status" aria-label="Filter status">
              ${['All', 'Active', 'In review', 'Delivered', 'On hold']
                .map((st) => `<option value="${st}" ${ui.status === st ? 'selected' : ''}>${st}</option>`)
                .join('')}
            </select>
            <span class="select-pill__chev">${icon('chevronDown', 14)}</span>
          </div>
          <div class="select-pill">
            <select id="proj-sort" aria-label="Sort projects">
              <option value="soonest" ${ui.sort === 'soonest' ? 'selected' : ''}>Soonest due</option>
              <option value="budget" ${ui.sort === 'budget' ? 'selected' : ''}>Highest budget</option>
              <option value="progress" ${ui.sort === 'progress' ? 'selected' : ''}>Most progress</option>
            </select>
            <span class="select-pill__chev">${icon('chevronDown', 14)}</span>
          </div>
          <div class="segmented segmented--icon">
            <button class="segmented__btn ${ui.viewMode === 'grid' ? 'is-active' : ''}" data-proj-view="grid" aria-label="Grid view">${icon('grid', 15)}</button>
            <button class="segmented__btn ${ui.viewMode === 'list' ? 'is-active' : ''}" data-proj-view="list" aria-label="List view">${icon('list', 15)}</button>
          </div>
          <button class="btn btn--primary" data-open-modal="project">${icon('plus', 15)} New project</button>
        </div>
      </div>

      <section class="tiles">
        <div class="tile">
          <div class="tile__icon">${icon('folder', 17)}</div>
          <div class="tile__value">${liveCount}</div>
          <div class="tile__label">Live projects</div>
        </div>
        <div class="tile">
          <div class="tile__icon">${icon('target', 17)}</div>
          <div class="tile__value">${escapeHtml(store.formatMoney(committed))}</div>
          <div class="tile__label">Committed value</div>
        </div>
        <div class="tile">
          <div class="tile__icon">${icon('trendingUp', 17)}</div>
          <div class="tile__value">${avgProgress}%</div>
          <div class="tile__label">Average progress</div>
        </div>
        <div class="tile">
          <div class="tile__icon">${icon('check', 17)}</div>
          <div class="tile__value">${deliveredCount}</div>
          <div class="tile__label">Delivered</div>
        </div>
      </section>

      ${list.length ? (ui.viewMode === 'grid' ? gridHtml : listHtml) : `<div class="empty-state"><h4>No matching projects</h4><p>Try clearing your filters or create a new project.</p></div>`}
    </div>
  `;
}

export function bindProjects(root, ctx) {
  root.querySelector('#proj-search')?.addEventListener('input', (e) => {
    ui.search = e.target.value;
    ctx.rerender({ keepFocusId: 'proj-search', caret: e.target.selectionStart });
  });
  root.querySelector('#proj-status')?.addEventListener('change', (e) => {
    ui.status = e.target.value;
    ctx.rerender();
  });
  root.querySelector('#proj-sort')?.addEventListener('change', (e) => {
    ui.sort = e.target.value;
    ctx.rerender();
  });
  root.querySelectorAll('[data-proj-view]').forEach((btn) => {
    btn.addEventListener('click', () => {
      ui.viewMode = btn.dataset.projView;
      ctx.rerender();
    });
  });
}
