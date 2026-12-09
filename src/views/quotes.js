/* ==========================================================================
   Quotes View (#/quotes)
   ========================================================================== */

import { icon } from '../icons.js';
import { escapeHtml, store } from '../store.js';

const ui = {
  search: '',
  status: 'All',
  sort: 'newest',
};

function quoteBadge(status) {
  switch (status) {
    case 'Accepted':
      return `<span class="pill pill--good">Accepted</span>`;
    case 'Sent':
      return `<span class="pill pill--warn">Sent</span>`;
    case 'Declined':
      return `<span class="pill pill--bad">Declined</span>`;
    default:
      return `<span class="pill pill--grey">Draft</span>`;
  }
}

export function renderQuotes() {
  const s = store.state;
  const totalVal = s.quotes.reduce((sum, q) => sum + q.amount, 0);
  const acceptedVal = s.quotes.filter((q) => q.status === 'Accepted').reduce((sum, q) => sum + q.amount, 0);
  const awaitingVal = s.quotes.filter((q) => q.status === 'Sent').reduce((sum, q) => sum + q.amount, 0);
  const acceptedCount = s.quotes.filter((q) => q.status === 'Accepted').length;
  const winRate = s.quotes.length ? Math.round((acceptedCount / s.quotes.length) * 100) : 0;

  const counts = {
    All: s.quotes.length,
    Draft: s.quotes.filter((q) => q.status === 'Draft').length,
    Sent: s.quotes.filter((q) => q.status === 'Sent').length,
    Accepted: acceptedCount,
    Declined: s.quotes.filter((q) => q.status === 'Declined').length,
  };

  let list = s.quotes.filter((q) => {
    const matchStatus = ui.status === 'All' || q.status === ui.status;
    const term = ui.search.trim().toLowerCase();
    const matchSearch =
      !term ||
      q.id.toLowerCase().includes(term) ||
      q.client.toLowerCase().includes(term) ||
      q.project.toLowerCase().includes(term);
    return matchStatus && matchSearch;
  });

  if (ui.sort === 'highest') list = [...list].sort((a, b) => b.amount - a.amount);
  else if (ui.sort === 'lowest') list = [...list].sort((a, b) => a.amount - b.amount);

  return `
    <div class="view-enter">
      <div class="phead">
        <div>
          <h1 class="phead__title">Quotes</h1>
          <p class="phead__sub">${s.quotes.length} quotes · ${escapeHtml(store.formatMoney(totalVal))} on the table</p>
        </div>
        <div class="phead__controls">
          <div class="input-pill" style="min-width:255px">
            ${icon('search', 15)}
            <input type="search" id="quote-search" value="${escapeHtml(ui.search)}" placeholder="Search number, client or project..." aria-label="Search quotes" />
          </div>
          <div class="select-pill">
            <select id="quote-sort" aria-label="Sort quotes">
              <option value="newest" ${ui.sort === 'newest' ? 'selected' : ''}>Newest first</option>
              <option value="highest" ${ui.sort === 'highest' ? 'selected' : ''}>Highest amount</option>
              <option value="lowest" ${ui.sort === 'lowest' ? 'selected' : ''}>Lowest amount</option>
            </select>
            <span class="select-pill__chev">${icon('chevronDown', 14)}</span>
          </div>
          <button class="btn btn--primary" data-open-modal="quote">${icon('plus', 15)} New quote</button>
        </div>
      </div>

      <section class="tiles">
        <div class="tile">
          <div class="tile__icon">${icon('fileText', 17)}</div>
          <div class="tile__value">${escapeHtml(store.formatMoney(totalVal))}</div>
          <div class="tile__label">Total value</div>
        </div>
        <div class="tile">
          <div class="tile__icon">${icon('check', 17)}</div>
          <div class="tile__value">${escapeHtml(store.formatMoney(acceptedVal))}</div>
          <div class="tile__label">Accepted</div>
        </div>
        <div class="tile">
          <div class="tile__icon">${icon('clock', 17)}</div>
          <div class="tile__value">${escapeHtml(store.formatMoney(awaitingVal))}</div>
          <div class="tile__label">Awaiting reply</div>
        </div>
        <div class="tile">
          <div class="tile__icon">${icon('target', 17)}</div>
          <div class="tile__value">${winRate}%</div>
          <div class="tile__label">Win rate</div>
        </div>
      </section>

      <div class="chips" role="tablist" aria-label="Filter quotes by status">
        ${['All', 'Draft', 'Sent', 'Accepted', 'Declined']
          .map(
            (st) => `
          <button class="chip ${ui.status === st ? 'is-active' : ''}" data-quote-status="${st}">
            ${st} <span style="color:var(--mute)">(${counts[st]})</span>
          </button>
        `
          )
          .join('')}
      </div>

      ${
        list.length
          ? `
        <div class="quotes-grid">
          ${list
            .map((q) => {
              const validLabel =
                q.status === 'Accepted'
                  ? 'Signed'
                  : q.validDays < 0
                    ? `expired ${Math.abs(q.validDays)}d ago`
                    : `valid ${q.validDays}d`;
              const barColor =
                q.status === 'Accepted' ? '#1e9c58' : q.status === 'Declined' ? 'var(--bad)' : 'var(--accent)';

              let primaryActions = '';
              if (q.status === 'Draft') {
                primaryActions = `<button class="btn btn--primary btn--sm" data-quote-action="send" data-quote-id="${q.id}">${icon('send', 13)} Send</button>`;
              } else if (q.status === 'Sent') {
                primaryActions = `
                  <button class="btn btn--primary btn--sm" data-quote-action="accept" data-quote-id="${q.id}">${icon('check', 13)} Accept</button>
                  <button class="btn btn--soft btn--sm" data-quote-action="decline" data-quote-id="${q.id}">${icon('x', 13)} Decline</button>
                `;
              } else {
                primaryActions = `<button class="btn btn--soft btn--sm" data-quote-action="duplicate" data-quote-id="${q.id}">${icon('copy', 13)} Duplicate</button>`;
              }

              return `
                <article class="quote-card">
                  <div class="quote-card__top">
                    <span class="quote-card__num">${escapeHtml(q.id)}</span>
                    <div style="display:flex;align-items:center;gap:8px">
                      ${quoteBadge(q.status)}
                      <button class="icon-btn icon-btn--sm" style="width:28px;height:28px" data-quote-action="delete" data-quote-id="${q.id}" title="Delete quote" aria-label="Delete ${escapeHtml(q.id)}">${icon('trash', 13)}</button>
                    </div>
                  </div>
                  <div>
                    <h3 class="proj-card__name">${escapeHtml(q.client)}</h3>
                    <div class="proj-card__client">${escapeHtml(q.project)}</div>
                  </div>
                  <div class="quote-card__amount">${escapeHtml(store.formatMoney(q.amount))}</div>
                  <div style="font-size:12px;color:var(--mute)">${q.lines} ${q.lines === 1 ? 'line' : 'lines'} · issued ${escapeHtml(q.issued)}</div>
                  <div class="quote-card__bar-row">
                    <div class="progress-track">
                      <div class="progress-fill" style="width:${q.progress}%;background:${barColor}"></div>
                    </div>
                    <span style="font-size:11.5px;color:var(--mute);white-space:nowrap">${validLabel}</span>
                  </div>
                  <div class="quote-card__actions">
                    <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">${primaryActions}</div>
                    <button class="btn btn--soft btn--sm" data-quote-action="copy" data-quote-id="${q.id}">${icon('link', 13)} Copy</button>
                  </div>
                </article>
              `;
            })
            .join('')}
        </div>
      `
          : `<div class="empty-state"><h4>No quotes in this view</h4><p>Create a new quote or clear your filters.</p></div>`
      }
    </div>
  `;
}

export function bindQuotes(root, ctx) {
  root.querySelector('#quote-search')?.addEventListener('input', (e) => {
    ui.search = e.target.value;
    ctx.rerender({ keepFocusId: 'quote-search', caret: e.target.selectionStart });
  });
  root.querySelector('#quote-sort')?.addEventListener('change', (e) => {
    ui.sort = e.target.value;
    ctx.rerender();
  });
  root.querySelectorAll('[data-quote-status]').forEach((btn) => {
    btn.addEventListener('click', () => {
      ui.status = btn.dataset.quoteStatus;
      ctx.rerender();
    });
  });
  root.querySelectorAll('[data-quote-action]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const action = btn.dataset.quoteAction;
      const id = btn.dataset.quoteId;
      if (action === 'send') {
        store.setQuoteStatus(id, 'Sent');
        ctx.toast(`Quote ${id} marked as Sent`);
      } else if (action === 'accept') {
        store.setQuoteStatus(id, 'Accepted');
        ctx.toast(`Quote ${id} accepted!`);
        ctx.confetti();
      } else if (action === 'decline') {
        store.setQuoteStatus(id, 'Declined');
        ctx.toast(`Quote ${id} marked as Declined`);
      } else if (action === 'duplicate') {
        const copy = store.duplicateQuote(id);
        if (copy) ctx.toast(`Duplicated as ${copy.id}`);
      } else if (action === 'copy') {
        const link = `https://fusioncrm.io/q/${id.toLowerCase()}`;
        navigator.clipboard?.writeText(link).catch(() => {});
        ctx.toast(`Copied share link for ${id}`);
      } else if (action === 'delete') {
        store.deleteQuote(id);
        ctx.toast(`Deleted quote ${id}`);
      }
    });
  });
}
