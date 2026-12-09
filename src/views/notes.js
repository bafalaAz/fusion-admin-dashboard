/* ==========================================================================
   Notes View (#/notes)
   ========================================================================== */

import { icon } from '../icons.js';
import { escapeHtml, store } from '../store.js';

const ui = {
  search: '',
  project: 'All',
  sort: 'recent',
  viewMode: 'grid',
};

const TINT_LABEL = {
  orange: 'Orange',
  green: 'Green',
  blue: 'Blue',
  purple: 'Purple',
  plain: 'Plain',
};

export function renderNotes() {
  const s = store.state;
  const projects = ['All', ...new Set(s.notes.map((n) => n.project))];
  const pinnedTotal = s.notes.filter((n) => n.pinned).length;

  let list = s.notes.filter((n) => {
    const matchProj = ui.project === 'All' || n.project === ui.project;
    const q = ui.search.trim().toLowerCase();
    const matchSearch =
      !q ||
      n.title.toLowerCase().includes(q) ||
      n.body.toLowerCase().includes(q) ||
      n.project.toLowerCase().includes(q);
    return matchProj && matchSearch;
  });

  if (ui.sort === 'alpha') list = [...list].sort((a, b) => a.title.localeCompare(b.title));

  const pinned = list.filter((n) => n.pinned);
  const others = list.filter((n) => !n.pinned);

  const renderCard = (n) => `
    <article class="note-card note-card--${escapeHtml(n.tint || 'plain')}">
      <div class="note-card__head">
        <span class="notepeek__time">${icon('clock', 11)} ${escapeHtml(n.updated)}</span>
        <div style="display:flex;align-items:center;gap:4px">
          <button class="pin-btn ${n.pinned ? 'is-pinned' : ''}" data-pin-note="${n.id}" title="${n.pinned ? 'Unpin' : 'Pin note'}" aria-label="${n.pinned ? 'Unpin' : 'Pin'} ${escapeHtml(n.title)}">
            ${icon('pin', 14)}
          </button>
          <button class="pin-btn" data-edit-note="${n.id}" title="Edit note" aria-label="Edit ${escapeHtml(n.title)}">
            ${icon('edit', 14)}
          </button>
          <button class="pin-btn" data-del-note="${n.id}" title="Delete note" aria-label="Delete ${escapeHtml(n.title)}">
            ${icon('trash', 14)}
          </button>
        </div>
      </div>
      <h3 class="note-card__title">${escapeHtml(n.title)}</h3>
      <p class="note-card__body">${escapeHtml(n.body)}</p>
      <div class="note-card__foot">
        <span class="notepeek__tag"><span class="dot" style="background:var(--accent)"></span>${escapeHtml(n.project)}</span>
        <span class="pill pill--grey" style="font-size:11px">${TINT_LABEL[n.tint] || 'Plain'}</span>
      </div>
    </article>
  `;

  return `
    <div class="view-enter">
      <div class="phead">
        <div>
          <h1 class="phead__title">Notes</h1>
          <p class="phead__sub">${s.notes.length} notes · ${pinnedTotal} pinned</p>
        </div>
        <div class="phead__controls">
          <div class="input-pill">
            ${icon('search', 15)}
            <input type="search" id="note-search" value="${escapeHtml(ui.search)}" placeholder="Search titles and text..." aria-label="Search notes" />
          </div>
          <div class="select-pill">
            <span class="select-pill__prefix">Project</span>
            <select id="note-project" aria-label="Filter by project">
              ${projects.map((p) => `<option value="${escapeHtml(p)}" ${ui.project === p ? 'selected' : ''}>${escapeHtml(p)}</option>`).join('')}
            </select>
            <span class="select-pill__chev">${icon('chevronDown', 14)}</span>
          </div>
          <div class="select-pill">
            <select id="note-sort" aria-label="Sort notes">
              <option value="recent" ${ui.sort === 'recent' ? 'selected' : ''}>Recently updated</option>
              <option value="alpha" ${ui.sort === 'alpha' ? 'selected' : ''}>Alphabetical</option>
            </select>
            <span class="select-pill__chev">${icon('chevronDown', 14)}</span>
          </div>
          <div class="segmented segmented--icon">
            <button class="segmented__btn ${ui.viewMode === 'grid' ? 'is-active' : ''}" data-note-view="grid" aria-label="Grid view">${icon('grid', 15)}</button>
            <button class="segmented__btn ${ui.viewMode === 'list' ? 'is-active' : ''}" data-note-view="list" aria-label="List view">${icon('list', 15)}</button>
          </div>
          <button class="btn btn--primary" data-open-modal="note">${icon('plus', 15)} New note</button>
        </div>
      </div>

      ${
        pinned.length
          ? `
        <div class="section-label">${icon('pin', 13)} Pinned</div>
        <div class="notes-grid ${ui.viewMode === 'list' ? 'notes-grid--list' : ''}">
          ${pinned.map(renderCard).join('')}
        </div>
      `
          : ''
      }

      ${
        others.length
          ? `
        <div class="section-label">${icon('fileText', 13)} Everything else</div>
        <div class="notes-grid ${ui.viewMode === 'list' ? 'notes-grid--list' : ''}">
          ${others.map(renderCard).join('')}
        </div>
      `
          : ''
      }

      ${!list.length ? `<div class="empty-state"><h4>No notes found</h4><p>Create a note to capture meeting ideas or scripts.</p></div>` : ''}
    </div>
  `;
}

export function bindNotes(root, ctx) {
  root.querySelector('#note-search')?.addEventListener('input', (e) => {
    ui.search = e.target.value;
    ctx.rerender({ keepFocusId: 'note-search', caret: e.target.selectionStart });
  });
  root.querySelector('#note-project')?.addEventListener('change', (e) => {
    ui.project = e.target.value;
    ctx.rerender();
  });
  root.querySelector('#note-sort')?.addEventListener('change', (e) => {
    ui.sort = e.target.value;
    ctx.rerender();
  });
  root.querySelectorAll('[data-note-view]').forEach((btn) => {
    btn.addEventListener('click', () => {
      ui.viewMode = btn.dataset.noteView;
      ctx.rerender();
    });
  });
  root.querySelectorAll('[data-pin-note]').forEach((btn) => {
    btn.addEventListener('click', () => {
      store.togglePinNote(btn.dataset.pinNote);
    });
  });
  root.querySelectorAll('[data-edit-note]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const note = store.state.notes.find((n) => n.id === btn.dataset.editNote);
      if (note) ctx.openModal('note', note);
    });
  });
  root.querySelectorAll('[data-del-note]').forEach((btn) => {
    btn.addEventListener('click', () => {
      store.deleteNote(btn.dataset.delNote);
      ctx.toast('Note deleted');
    });
  });
}
