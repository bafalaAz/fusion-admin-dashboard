/* ==========================================================================
   Meeting Schedule View (#/meetings) — Corrected 7-Day Real Calendar Week
   ========================================================================== */

import { icon } from '../icons.js';
import { escapeHtml, renderAvatar, store } from '../store.js';

const WEEK_DAYS = [
  { short: 'Sun', num: 6, upper: 'SUN' },
  { short: 'Mon', num: 7, upper: 'MON' },
  { short: 'Tue', num: 8, upper: 'TUE' },
  { short: 'Wed', num: 9, upper: 'WED' },
  { short: 'Thu', num: 10, upper: 'THU' },
  { short: 'Fri', num: 11, upper: 'FRI' },
  { short: 'Sat', num: 12, upper: 'SAT' },
];
const TIME_SLOTS = ['8 AM', '10 AM', '12 PM', '3 PM', '5 PM'];

const ui = {
  activeDayIdx: 2, // Tue, 8 Dec 2026
  weekOffset: 0,
  month: 'December 2026',
  selectedMeetingId: 'm2',
};

export function renderMeetings() {
  const s = store.state;
  const shiftedDays = WEEK_DAYS.map((d, idx) => ({
    ...d,
    idx,
    displayNum: d.num + ui.weekOffset * 7,
  }));
  const activeDay = shiftedDays[ui.activeDayIdx] || shiftedDays[2];
  const bookedToday = s.meetings.filter((m) => m.dayIdx === ui.activeDayIdx).length;
  const focused =
    s.meetings.find((m) => m.id === ui.selectedMeetingId) ||
    s.meetings.find((m) => m.dayIdx === ui.activeDayIdx) ||
    s.meetings[0];

  const sortedUpcoming = [...s.meetings].sort((a, b) => a.dayIdx - b.dayIdx || TIME_SLOTS.indexOf(a.slot) - TIME_SLOTS.indexOf(b.slot));

  const gridRows = TIME_SLOTS.map((slot, rowIdx) => {
    const cols = shiftedDays
      .map((day, colIdx) => {
        const mtg = s.meetings.find((m) => m.dayIdx === day.idx && m.slot === slot);
        const isSelDay = day.idx === ui.activeDayIdx;
        let cls = 'sched-slot';
        let tip = `Free slot (${day.short} ${slot}) — click to book`;
        if (mtg) {
          cls += isSelDay ? ' sched-slot--active' : ' sched-slot--busy';
          tip = `${mtg.title} · ${mtg.project} (${mtg.timeRange})`;
        }
        return `
          <button class="${cls}"
            style="--i:${rowIdx * 7 + colIdx}"
            data-m-slot="${slot}"
            data-m-day="${day.idx}"
            data-m-id="${mtg ? mtg.id : ''}"
            data-tip="${escapeHtml(tip)}"
            aria-label="${escapeHtml(tip)}"></button>
        `;
      })
      .join('');
    return `
      <div class="sched-row" style="--r:${rowIdx}">
        <span class="sched-time">${slot}</span>
        ${cols}
      </div>
    `;
  }).join('');

  return `
    <div class="view-enter">
      <div class="phead">
        <div>
          <h1 class="phead__title">Meeting Schedule</h1>
          <p class="phead__sub">${s.meetings.length} meetings this week · ${bookedToday}h booked on ${activeDay.short} ${activeDay.displayNum} ${ui.month}</p>
        </div>
        <div class="phead__controls">
          <button class="btn btn--soft" id="meet-today-btn">${icon('target', 14)} Today</button>
          <div class="select-pill">
            <select id="meet-month-sel" aria-label="Select month">
              <option value="December 2026" ${ui.month === 'December 2026' ? 'selected' : ''}>December 2026</option>
              <option value="January 2027" ${ui.month === 'January 2027' ? 'selected' : ''}>January 2027</option>
            </select>
            <span class="select-pill__chev">${icon('chevronDown', 14)}</span>
          </div>
          <button class="btn btn--primary" data-open-modal="meeting">${icon('plus', 15)} Book meeting</button>
        </div>
      </div>

      <div class="meetings-layout">
        <article class="card">
          <div class="card__head">
            <div>
              <h2 class="card__title">Week of Sun ${shiftedDays[0].displayNum} ${ui.month}</h2>
              <p class="card__sub">Click any free circle to book a slot, or a booked circle to inspect it</p>
            </div>
          </div>

          <div class="sched-days">
            <button class="icon-btn icon-btn--sm" style="width:30px;height:30px" data-m-shift="-1" aria-label="Previous week">${icon('chevronLeft', 14)}</button>
            ${shiftedDays
              .map(
                (d, dIdx) => `
              <button class="sched-day ${d.idx === ui.activeDayIdx ? 'is-active' : ''}" style="--i:${dIdx}" data-m-pick-day="${d.idx}">
                ${d.short}, ${d.displayNum > 0 ? d.displayNum : d.displayNum + 30}
              </button>
            `
              )
              .join('')}
            <button class="icon-btn icon-btn--sm" style="width:30px;height:30px" data-m-shift="1" aria-label="Next week">${icon('chevronRight', 14)}</button>
          </div>

          <div class="sched-grid svg-interactive">
            ${gridRows}
          </div>

          ${
            focused
              ? `
            <div class="meet-float" style="margin-top:20px">
              <div class="meet-float__head">
                <span class="meet-float__title">${escapeHtml(focused.title)}</span>
                <button class="meet-float__close" data-del-meeting="${focused.id}" title="Cancel meeting" aria-label="Cancel meeting">${icon('trash', 13)}</button>
              </div>
              <div class="meet-float__pills">
                <span class="meet-float__proj">${escapeHtml(focused.project)}</span>
                <span class="meet-float__time">${icon('clock', 12)} ${escapeHtml(focused.timeRange)}</span>
              </div>
              <div class="meet-float__foot">
                <div style="display:flex;align-items:center;gap:12px">
                  <div class="avatar-stack">
                    ${focused.attendees.slice(0, 3).map((a) => renderAvatar(a)).join('')}
                    ${focused.attendees.length > 3 ? `<span class="avatar avatar--dark">+${focused.attendees.length - 3}</span>` : ''}
                  </div>
                  <button class="meet-float__link" data-join-room="${escapeHtml(focused.title)}">
                    Join meeting on Google Meet
                  </button>
                </div>
                <button class="meet-float__add" data-open-modal="meeting" title="Book another meeting" aria-label="Book another meeting">
                  ${icon('plus', 16)}
                </button>
              </div>
            </div>
          `
              : ''
          }
        </article>

        <article class="card">
          <div class="card__head">
            <div>
              <h2 class="card__title">Next up</h2>
              <p class="card__sub">Everything scheduled this week</p>
            </div>
            <span class="pill pill--grey">${sortedUpcoming.length}</span>
          </div>
          <div class="nextup-list">
            ${
              sortedUpcoming.length
                ? sortedUpcoming
                    .map((m) => {
                      const d = shiftedDays[m.dayIdx] || shiftedDays[2];
                      return `
                        <div class="nextup-item">
                          <div class="nextup-date">
                            <strong>${d.displayNum}</strong>
                            <span>${d.upper}</span>
                          </div>
                          <div class="nextup-item__info">
                            <div class="nextup-item__title">${escapeHtml(m.title)}</div>
                            <div class="nextup-item__sub">${escapeHtml(m.timeRange)} · ${escapeHtml(m.project)}</div>
                          </div>
                          <div class="avatar-stack" style="flex-shrink:0">
                            ${m.attendees.slice(0, 2).map((a) => renderAvatar(a)).join('')}
                            ${m.attendees.length > 2 ? `<span class="avatar avatar--dark">+${m.attendees.length - 2}</span>` : ''}
                          </div>
                          <button class="btn btn--soft btn--xs" data-join-room="${escapeHtml(m.title)}">${icon('video', 13)} Join</button>
                        </div>
                      `;
                    })
                    .join('')
                : `<div class="empty-state"><h4>Open calendar</h4><p>Click any slot on the left to schedule a call.</p></div>`
            }
          </div>
        </article>
      </div>
    </div>
  `;
}

export function bindMeetings(root, ctx) {
  root.querySelector('#meet-today-btn')?.addEventListener('click', () => {
    ui.activeDayIdx = 2;
    ui.weekOffset = 0;
    ui.month = 'December 2026';
    ctx.rerender();
  });
  root.querySelector('#meet-month-sel')?.addEventListener('change', (e) => {
    ui.month = e.target.value;
    ctx.rerender();
  });
  root.querySelectorAll('[data-m-shift]').forEach((btn) => {
    btn.addEventListener('click', () => {
      ui.weekOffset += Number(btn.dataset.mShift);
      ctx.rerender();
    });
  });
  root.querySelectorAll('[data-m-pick-day]').forEach((btn) => {
    btn.addEventListener('click', () => {
      ui.activeDayIdx = Number(btn.dataset.mPickDay);
      const match = store.state.meetings.find((m) => m.dayIdx === ui.activeDayIdx);
      if (match) ui.selectedMeetingId = match.id;
      ctx.rerender();
    });
  });
  root.querySelectorAll('[data-m-slot]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.mId;
      const dayIdx = Number(btn.dataset.mDay);
      const slot = btn.dataset.mSlot;
      if (id) {
        ui.activeDayIdx = dayIdx;
        ui.selectedMeetingId = id;
        ctx.rerender();
      } else {
        ctx.openModal('meeting', { dayIdx, slot });
      }
    });
  });
  root.querySelectorAll('[data-del-meeting]').forEach((btn) => {
    btn.addEventListener('click', () => {
      store.deleteMeeting(btn.dataset.delMeeting);
      ctx.toast('Meeting cancelled');
    });
  });
  root.querySelectorAll('[data-join-room]').forEach((btn) => {
    btn.addEventListener('click', () => {
      ctx.toast(`Joining "${btn.dataset.joinRoom}" on Google Meet`);
    });
  });
}
