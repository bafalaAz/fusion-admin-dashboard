/* ==========================================================================
   Pipeline View (#/pipeline) — Drag-and-Drop Kanban + Analytics + List Mode
   ========================================================================== */

import { SOURCE_COLORS, STAGE_META, TEAM } from '../data.js';
import {
  renderLeadSourcesDonut,
  renderQuarterForecastRings,
  renderValueByStageVertical,
} from '../charts.js';
import { icon } from '../icons.js';
import { escapeHtml, renderAvatar, store } from '../store.js';

const ui = {
  search: '',
  owner: 'All',
  viewMode: 'board', // 'board' | 'list'
};

export function renderPipeline() {
  const s = store.state;
  const metrics = store.getPipelineMetrics();
  const owners = ['All', ...new Set(s.deals.map((d) => d.owner))];

  const filtered = s.deals.filter((d) => {
    const matchesOwner = ui.owner === 'All' || d.owner === ui.owner;
    const q = ui.search.trim().toLowerCase();
    const matchesSearch =
      !q ||
      d.title.toLowerCase().includes(q) ||
      d.client.toLowerCase().includes(q) ||
      d.source.toLowerCase().includes(q);
    return matchesOwner && matchesSearch;
  });

  const boardHtml = `
    <div class="board" id="kanban-board">
      ${STAGE_META.map((stage) => {
        const colDeals = filtered.filter((d) => d.stage === stage.id);
        const colSum = colDeals.reduce((sum, d) => sum + d.value, 0);
        return `
          <div class="board-col" data-drop-stage="${stage.id}">
            <div class="board-col__head">
              <div class="board-col__bar" style="background:${stage.color}"></div>
              <div class="board-col__top">
                <span class="board-col__title">${stage.label}</span>
                <span class="board-col__count">${colDeals.length}</span>
              </div>
              <div class="board-col__sum">${escapeHtml(store.formatMoney(colSum))}</div>
            </div>
            ${
              colDeals.length
                ? colDeals
                    .map(
                      (d) => `
                <article class="deal-card" draggable="true" data-deal-id="${d.id}">
                  <div style="display:flex;align-items:center;justify-content:space-between;gap:6px">
                    <span class="deal-card__val">${escapeHtml(store.formatMoney(d.value))}</span>
                    <button class="icon-btn icon-btn--sm" style="width:26px;height:26px" data-delete-deal="${d.id}" title="Remove deal" aria-label="Remove deal">${icon('trash', 12)}</button>
                  </div>
                  <div class="deal-card__title">${escapeHtml(d.title)}</div>
                  <div class="deal-card__client">${escapeHtml(d.client)}</div>
                  <div class="deal-card__meta">
                    <div class="deal-card__foot">
                      ${renderAvatar(d.owner)}
                      <span>${d.prob}% · ${escapeHtml(d.age)}</span>
                    </div>
                    <span class="pill pill--grey" style="font-size:10.5px">${escapeHtml(d.source)}</span>
                  </div>
                </article>
              `
                    )
                    .join('')
                : `<div style="padding:18px 8px;text-align:center;font-size:12px;color:var(--mute)">Drop deals here</div>`
            }
          </div>
        `;
      }).join('')}
    </div>
  `;

  const listHtml = `
    <div class="card" style="margin-top:var(--gap)">
      <div class="table-wrap">
        <table class="data-table">
          <thead>
            <tr>
              <th>Deal</th>
              <th>Client</th>
              <th>Stage</th>
              <th>Source</th>
              <th>Owner</th>
              <th>Prob.</th>
              <th>Value</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            ${filtered
              .map(
                (d) => `
              <tr>
                <td><strong>${escapeHtml(d.title)}</strong><span class="cell-sub">${escapeHtml(d.age)}</span></td>
                <td>${escapeHtml(d.client)}</td>
                <td>
                  <div class="select-pill" style="height:30px;padding:0 10px;font-size:12px">
                    <select data-move-deal-select="${d.id}" aria-label="Move stage">
                      ${STAGE_META.map((st) => `<option value="${st.id}" ${d.stage === st.id ? 'selected' : ''}>${st.label}</option>`).join('')}
                    </select>
                    <span class="select-pill__chev" style="right:8px">${icon('chevronDown', 12)}</span>
                  </div>
                </td>
                <td><span class="pill pill--grey">${escapeHtml(d.source)}</span></td>
                <td><div style="display:flex;align-items:center;gap:8px">${renderAvatar(d.owner)}<span>${escapeHtml((TEAM[d.owner] && TEAM[d.owner].name) || d.owner)}</span></div></td>
                <td class="num">${d.prob}%</td>
                <td class="num">${escapeHtml(store.formatMoney(d.value))}</td>
                <td><button class="icon-btn icon-btn--sm" data-delete-deal="${d.id}" aria-label="Delete deal">${icon('trash', 13)}</button></td>
              </tr>
            `
              )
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
          <h1 class="phead__title">Pipeline</h1>
          <p class="phead__sub">${s.deals.length} deals · ${escapeHtml(store.formatMoney(metrics.openValue))} open · ${escapeHtml(store.formatMoney(metrics.wonValue))} won</p>
        </div>
        <div class="phead__controls">
          <div class="input-pill">
            ${icon('search', 15)}
            <input type="search" id="pipe-search" value="${escapeHtml(ui.search)}" placeholder="Search deals or clients..." aria-label="Search deals" />
          </div>
          <div class="select-pill">
            <span class="select-pill__prefix">Owner</span>
            <select id="pipe-owner" aria-label="Filter by owner">
              ${owners
                .map(
                  (o) =>
                    `<option value="${o}" ${ui.owner === o ? 'selected' : ''}>${o === 'All' ? 'All' : (TEAM[o] && TEAM[o].name) || o}</option>`
                )
                .join('')}
            </select>
            <span class="select-pill__chev">${icon('chevronDown', 14)}</span>
          </div>
          <div class="segmented segmented--icon" role="group" aria-label="View mode">
            <button class="segmented__btn ${ui.viewMode === 'board' ? 'is-active' : ''}" data-pipe-view="board" title="Board view" aria-label="Board view">${icon('grid', 15)}</button>
            <button class="segmented__btn ${ui.viewMode === 'list' ? 'is-active' : ''}" data-pipe-view="list" title="List view" aria-label="List view">${icon('list', 15)}</button>
          </div>
          <button class="btn btn--primary" data-open-modal="deal">${icon('plus', 15)} New deal</button>
        </div>
      </div>

      <section class="tiles">
        <div class="tile">
          <div class="tile__icon">${icon('trendingUp', 17)}</div>
          <div class="tile__value">${escapeHtml(store.formatMoney(metrics.openValue))}</div>
          <div class="tile__label">Open pipeline</div>
        </div>
        <div class="tile">
          <div class="tile__icon">${icon('target', 17)}</div>
          <div class="tile__value">${escapeHtml(store.formatMoney(metrics.weighted))}</div>
          <div class="tile__label">Weighted forecast</div>
        </div>
        <div class="tile">
          <div class="tile__icon">${icon('check', 17)}</div>
          <div class="tile__value">${escapeHtml(store.formatMoney(metrics.wonValue))}</div>
          <div class="tile__label">Won this quarter</div>
        </div>
        <div class="tile">
          <div class="tile__icon">${icon('fileText', 17)}</div>
          <div class="tile__value">${escapeHtml(store.formatMoney(metrics.avgDeal))}</div>
          <div class="tile__label">Average deal</div>
        </div>
      </section>

      <section class="grid--2" style="margin-bottom:var(--gap)">
        <article class="card">
          <div class="card__head">
            <div>
              <h2 class="card__title">Quarter forecast</h2>
              <p class="card__sub">Against a ${escapeHtml(store.formatMoney(metrics.quota, { compact: true }))} quota</p>
            </div>
          </div>
          <div class="chart-split">
            ${renderQuarterForecastRings(metrics, 174)}
            <div class="legend-list" style="margin-top:0">
              <div class="legend-row"><span class="legend-row__left"><span class="dot" style="background:#1e9c58"></span>Won</span><span class="legend-row__val">${escapeHtml(store.formatCompactValue(metrics.forecastWon))}</span></div>
              <div class="legend-row"><span class="legend-row__left"><span class="dot" style="background:var(--accent)"></span>Commit</span><span class="legend-row__val">${escapeHtml(store.formatCompactValue(metrics.commit))}</span></div>
              <div class="legend-row"><span class="legend-row__left"><span class="dot" style="background:#eb9b26"></span>Best case</span><span class="legend-row__val">${escapeHtml(store.formatCompactValue(metrics.bestCase))}</span></div>
            </div>
          </div>
        </article>

        <article class="card">
          <div class="card__head">
            <div>
              <h2 class="card__title">Where deals come from</h2>
              <p class="card__sub">Pipeline value by source</p>
            </div>
          </div>
          <div class="chart-split">
            ${renderLeadSourcesDonut(metrics.sources, metrics.totalPipeline, 174)}
            <div class="legend-list" style="margin-top:0">
              ${metrics.sources
                .map(
                  (src) => `
                <div class="legend-row">
                  <span class="legend-row__left"><span class="dot" style="background:${SOURCE_COLORS[src.name]}"></span>${escapeHtml(src.name)}</span>
                  <span class="legend-row__val">${escapeHtml(store.formatCompactValue(src.value))}</span>
                </div>
              `
                )
                .join('')}
            </div>
          </div>
        </article>
      </section>

      <article class="card">
        <div class="card__head">
          <div>
            <h2 class="card__title">Value by stage</h2>
            <p class="card__sub">Drag cards below across stages to update forecast live</p>
          </div>
        </div>
        ${renderValueByStageVertical(filtered)}
      </article>

      ${ui.viewMode === 'board' ? boardHtml : listHtml}
    </div>
  `;
}

export function bindPipeline(root, ctx) {
  const search = root.querySelector('#pipe-search');
  if (search) {
    search.addEventListener('input', (e) => {
      ui.search = e.target.value;
      ctx.rerender({ keepFocusId: 'pipe-search', caret: e.target.selectionStart });
    });
  }

  root.querySelector('#pipe-owner')?.addEventListener('change', (e) => {
    ui.owner = e.target.value;
    ctx.rerender();
  });

  root.querySelectorAll('[data-pipe-view]').forEach((btn) => {
    btn.addEventListener('click', () => {
      ui.viewMode = btn.dataset.pipeView;
      ctx.rerender();
    });
  });

  root.querySelectorAll('[data-delete-deal]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      store.deleteDeal(btn.dataset.deleteDeal);
      ctx.toast('Deal removed');
    });
  });

  root.querySelectorAll('[data-move-deal-select]').forEach((sel) => {
    sel.addEventListener('change', (e) => {
      store.moveDealStage(sel.dataset.moveDealSelect, e.target.value);
      ctx.toast(`Moved deal to ${e.target.value}`);
      if (e.target.value === 'Won') ctx.confetti();
    });
  });

  // HTML5 Drag & Drop for Kanban
  let draggedId = null;
  root.querySelectorAll('.deal-card[draggable="true"]').forEach((card) => {
    card.addEventListener('dragstart', (e) => {
      draggedId = card.dataset.dealId;
      card.classList.add('is-dragging');
      e.dataTransfer.effectAllowed = 'move';
      e.dataTransfer.setData('text/plain', draggedId);
    });
    card.addEventListener('dragend', () => {
      card.classList.remove('is-dragging');
      root.querySelectorAll('.board-col.is-dragover').forEach((c) => c.classList.remove('is-dragover'));
    });
  });

  root.querySelectorAll('[data-drop-stage]').forEach((col) => {
    col.addEventListener('dragover', (e) => {
      e.preventDefault();
      e.dataTransfer.dropEffect = 'move';
      col.classList.add('is-dragover');
    });
    col.addEventListener('dragleave', () => {
      col.classList.remove('is-dragover');
    });
    col.addEventListener('drop', (e) => {
      e.preventDefault();
      col.classList.remove('is-dragover');
      const id = draggedId || e.dataTransfer.getData('text/plain');
      const stage = col.dataset.dropStage;
      if (id && stage) {
        store.moveDealStage(id, stage);
        ctx.toast(`Moved deal to ${stage}`);
        if (stage === 'Won') ctx.confetti();
      }
    });
  });
}
