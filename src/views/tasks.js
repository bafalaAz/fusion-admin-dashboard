/* ==========================================================================
   Tasks View (#/tasks)
   ========================================================================== */

import { TEAM } from '../data.js';
import { renderPolarSpokeChart, renderRingProgress } from '../charts.js';
import { icon } from '../icons.js';
import { escapeHtml, renderAvatar, store } from '../store.js';

const QUICK_PICKS = [
  'Chase the signed order form',
  'Send the security one-pager',
  'Book a discovery call',
  'Update the forecast',
  'Call the main contact',
];

const ui = {
  search: '',
  type: 'All',
  owner: 'All',
  state: 'Open', // Open | Done | All
  newType: 'Call',
};

function priorityPill(priority) {
  if (priority === 'high') return `<span class="pill pill--bad">high</span>`;
  if (priority === 'low') return `<span class="pill pill--grey">low</span>`;
  return `<span class="pill pill--warn">normal</span>`;
}

export function renderTasks() {
  const s = store.state;
  const dueNow = s.tasks.filter((t) => !t.done && (t.dueBucket === 'overdue' || t.dueBucket === 'today')).length;
  const doneCount = s.tasks.filter((t) => t.done).length;
  const todayDone = s.tasks.filter((t) => t.done).length;
  const todayLeft = Math.max(0, dueNow);
  const todayTotal = Math.max(1, todayDone + todayLeft);
  const todayPct = Math.round((todayDone / todayTotal) * 100);

  const types = ['Admin', 'Call', 'Email', 'Meeting', 'Follow-up'];
  const typeSpokes = types.map((label) => ({
    label,
    count: s.tasks.filter((t) => t.type === label).length,
  }));

  const owners = ['All', ...new Set(s.tasks.map((t) => t.owner))];

  const filtered = s.tasks.filter((t) => {
    if (ui.state === 'Open' && t.done) return false;
    if (ui.state === 'Done' && !t.done) return false;
    if (ui.type !== 'All' && t.type !== ui.type) return false;
    if (ui.owner !== 'All' && t.owner !== ui.owner) return false;
    const q = ui.search.trim().toLowerCase();
    if (q && !t.title.toLowerCase().includes(q) && !t.client.toLowerCase().includes(q)) return false;
    return true;
  });

  const renderGroup = (title, items, accentColor = 'var(--ink)') => {
    if (!items.length) return '';
    return `
      <article class="card">
        <div class="card__head" style="margin-bottom:12px">
          <div>
            <h2 class="card__title" style="color:${accentColor}">${title}</h2>
            <p class="card__sub">${items.length} task${items.length === 1 ? '' : 's'}</p>
          </div>
        </div>
        <div class="task-group">
          ${items
            .map(
              (t) => `
            <div class="task-row ${t.done ? 'is-done' : ''}">
              <button class="task-check ${t.done ? 'is-checked' : ''}" data-toggle-task="${t.id}" role="checkbox" aria-checked="${t.done}" aria-label="Toggle ${escapeHtml(t.title)}">
                ${icon('check', 13)}
              </button>
              <div class="task-row__info">
                <div class="task-row__title">${escapeHtml(t.title)}</div>
                <div class="task-row__meta">${escapeHtml(t.client)} · ${escapeHtml(t.dueText)} · ${escapeHtml(t.type)}</div>
              </div>
              ${priorityPill(t.priority)}
              ${renderAvatar(t.owner)}
              <button class="icon-btn icon-btn--sm" style="width:28px;height:28px" data-delete-task="${t.id}" aria-label="Delete task">${icon('trash', 13)}</button>
            </div>
          `
            )
            .join('')}
        </div>
      </article>
    `;
  };

  const overdue = filtered.filter((t) => !t.done && t.dueBucket === 'overdue');
  const today = filtered.filter((t) => !t.done && t.dueBucket === 'today');
  const upcoming = filtered.filter((t) => !t.done && t.dueBucket === 'upcoming');
  const completed = filtered.filter((t) => t.done);

  return `
    <div class="view-enter">
      <div class="phead">
        <div>
          <h1 class="phead__title">Tasks</h1>
          <p class="phead__sub">${dueNow} due now · ${doneCount} done · ${s.tasks.length} in total</p>
        </div>
        <div class="phead__controls">
          <div class="input-pill">
            ${icon('search', 15)}
            <input type="search" id="task-search" value="${escapeHtml(ui.search)}" placeholder="Search tasks..." aria-label="Search tasks" />
          </div>
          <div class="select-pill">
            <span class="select-pill__prefix">Type</span>
            <select id="task-type-filter" aria-label="Filter by type">
              <option value="All" ${ui.type === 'All' ? 'selected' : ''}>All</option>
              ${types.map((tp) => `<option value="${tp}" ${ui.type === tp ? 'selected' : ''}>${tp}</option>`).join('')}
            </select>
            <span class="select-pill__chev">${icon('chevronDown', 14)}</span>
          </div>
          <div class="select-pill">
            <span class="select-pill__prefix">Owner</span>
            <select id="task-owner-filter" aria-label="Filter by owner">
              ${owners
                .map(
                  (o) =>
                    `<option value="${o}" ${ui.owner === o ? 'selected' : ''}>${o === 'All' ? 'All' : (TEAM[o] && TEAM[o].name) || o}</option>`
                )
                .join('')}
            </select>
            <span class="select-pill__chev">${icon('chevronDown', 14)}</span>
          </div>
          <div class="segmented" role="tablist">
            ${['Open', 'Done', 'All']
              .map(
                (st) =>
                  `<button class="segmented__btn ${ui.state === st ? 'is-active' : ''}" data-task-state="${st}">${st}</button>`
              )
              .join('')}
          </div>
        </div>
      </div>

      <div class="tasks-layout">
        <div style="display:flex;flex-direction:column;gap:var(--gap)">
          <article class="card">
            <div class="card__head" style="margin-bottom:12px">
              <div>
                <h2 class="card__title">Add a task</h2>
                <p class="card__sub">It lands on today</p>
              </div>
            </div>
            <form id="quick-task-form" class="quick-add-row">
              <input class="quick-add-input" id="quick-task-input" type="text" placeholder="Call Mila about the renewal..." aria-label="New task title" />
              <div class="select-pill" style="height:44px">
                <select id="quick-task-type" aria-label="Task type">
                  ${types.map((tp) => `<option value="${tp}" ${ui.newType === tp ? 'selected' : ''}>${tp}</option>`).join('')}
                </select>
                <span class="select-pill__chev">${icon('chevronDown', 14)}</span>
              </div>
              <button class="btn btn--primary" type="submit" style="height:44px">${icon('plus', 15)} Add</button>
            </form>
            <div style="font-size:12px;color:var(--mute);margin-top:10px">Press <span class="kbd">Enter</span> to add it straight away.</div>
            <div style="border-top:1px solid var(--line-soft);margin-top:14px;padding-top:12px">
              <div style="font-size:10.5px;font-weight:600;letter-spacing:0.08em;text-transform:uppercase;color:var(--mute)">Quick picks</div>
              <div class="quick-picks">
                ${QUICK_PICKS.map((qp) => `<button class="quick-pick" data-quick-pick="${escapeHtml(qp)}">${escapeHtml(qp)}</button>`).join('')}
              </div>
            </div>
          </article>

          ${renderGroup('Overdue', overdue, 'var(--bad)')}
          ${renderGroup('Today', today)}
          ${renderGroup('Upcoming', upcoming)}
          ${renderGroup('Completed', completed, 'var(--good)')}
          ${!filtered.length ? `<div class="empty-state"><h4>All clear</h4><p>No tasks match the current filter.</p></div>` : ''}
        </div>

        <div style="display:flex;flex-direction:column;gap:var(--gap)">
          <article class="card">
            <div class="card__head">
              <div>
                <h2 class="card__title">Today</h2>
                <p class="card__sub">How far through</p>
              </div>
            </div>
            <div class="chart-center">
              ${renderRingProgress(todayPct, `${todayPct}%`, 124, 11, 'var(--accent)')}
            </div>
            <div class="legend-list">
              <div class="legend-row">
                <span class="legend-row__left"><span class="dot" style="background:#1e9c58"></span>Done</span>
                <span class="legend-row__val">${todayDone}</span>
              </div>
              <div class="legend-row">
                <span class="legend-row__left"><span class="dot" style="background:var(--accent)"></span>Left</span>
                <span class="legend-row__val">${todayLeft}</span>
              </div>
            </div>
          </article>

          <article class="card">
            <div class="card__head">
              <div>
                <h2 class="card__title">By type</h2>
                <p class="card__sub">All open and done</p>
              </div>
            </div>
            <div class="chart-center">
              ${renderPolarSpokeChart(typeSpokes, String(s.tasks.length), 'total', 228)}
            </div>
          </article>
        </div>
      </div>
    </div>
  `;
}

export function bindTasks(root, ctx) {
  root.querySelector('#task-search')?.addEventListener('input', (e) => {
    ui.search = e.target.value;
    ctx.rerender({ keepFocusId: 'task-search', caret: e.target.selectionStart });
  });
  root.querySelector('#task-type-filter')?.addEventListener('change', (e) => {
    ui.type = e.target.value;
    ctx.rerender();
  });
  root.querySelector('#task-owner-filter')?.addEventListener('change', (e) => {
    ui.owner = e.target.value;
    ctx.rerender();
  });
  root.querySelectorAll('[data-task-state]').forEach((btn) => {
    btn.addEventListener('click', () => {
      ui.state = btn.dataset.taskState;
      ctx.rerender();
    });
  });
  root.querySelector('#quick-task-type')?.addEventListener('change', (e) => {
    ui.newType = e.target.value;
  });

  root.querySelector('#quick-task-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const input = root.querySelector('#quick-task-input');
    const title = input?.value?.trim();
    if (!title) return;
    store.addTask({ title, type: ui.newType });
    ctx.toast(`Task added: "${title}"`);
  });

  root.querySelectorAll('[data-quick-pick]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const title = btn.dataset.quickPick;
      store.addTask({ title, type: ui.newType });
      ctx.toast(`Added quick task: "${title}"`);
    });
  });

  root.querySelectorAll('[data-toggle-task]').forEach((btn) => {
    btn.addEventListener('click', () => {
      store.toggleTask(btn.dataset.toggleTask);
    });
  });

  root.querySelectorAll('[data-delete-task]').forEach((btn) => {
    btn.addEventListener('click', () => {
      store.deleteTask(btn.dataset.deleteTask);
      ctx.toast('Task deleted');
    });
  });
}
