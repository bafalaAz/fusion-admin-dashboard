/* ==========================================================================
   Dashboard View (#/dashboard)
   ========================================================================== */

import { COUNTRY_META, SOURCE_COLORS, TEAM } from '../data.js';
import { countryFlag, icon, integrationLogo } from '../icons.js';
import {
  renderLeadSourcesDonut,
  renderProjectDealsBars,
  renderQuarterForecastRings,
  renderResponseGauge,
  renderRevenueVsTarget,
  renderVectorMapSvg,
} from '../charts.js';
import { downloadFile, escapeHtml, renderAvatar, store } from '../store.js';

const WEEK_DAYS = [
  { label: 'Sun, 6', short: 'Sun', num: 6 },
  { label: 'Mon, 7', short: 'Mon', num: 7 },
  { label: 'Tue, 8', short: 'Tue', num: 8 },
  { label: 'Wed, 9', short: 'Wed', num: 9 },
  { label: 'Thu, 10', short: 'Thu', num: 10 },
  { label: 'Fri, 11', short: 'Fri', num: 11 },
  { label: 'Sat, 12', short: 'Sat', num: 12 },
];
const TIME_SLOTS = ['8 AM', '10 AM', '12 PM', '3 PM', '5 PM'];

const ui = {
  country: 'US',
  dealsRange: 7,
  dealsMetric: 'deals',
  activeBarIdx: 3, // Sept
  activeDayIdx: 2, // Tue, 8
  selectedMeetingId: 'm2',
  floatDismissed: false,
  weekOffset: 0,
  monthLabel: 'December 2026',
  animatedHeroOnce: false,
};

export function renderDashboard(ctx) {
  const s = store.state;
  const p = s.settings.panels;
  const metrics = store.getPipelineMetrics();

  const totalDealsHero = s.heroBase.dealsOffset + s.deals.length;
  const totalClientsHero = s.heroBase.clientsOffset + s.clients.length;
  const totalQuotesHero = s.heroBase.quotesOffset + s.quotes.length;

  const avgResponseSec = Math.round(
    s.integrations.reduce((acc, i) => acc + i.avgSec, 0) / Math.max(1, s.integrations.length)
  );
  const slack = s.integrations.find((i) => i.id === 'slack') || s.integrations[0];
  const circleIntegs = s.integrations.filter((i) => i.id !== 'slack').slice(0, 3);

  const topNote = s.notes.find((n) => n.pinned) || s.notes[0];
  const activeCountry = COUNTRY_META[ui.country] || COUNTRY_META.US;
  // Reflect dynamic client additions in country count
  const countryExtra = Math.max(0, s.clients.filter((c) => c.country === activeCountry.code).length - (activeCountry.code === 'US' || activeCountry.code === 'DE' ? 3 : 1));
  const countryDisplayCount = activeCountry.count + countryExtra;

  // Deals chart slice
  const dealsSlice = s.monthlyDeals.slice(-ui.dealsRange);
  if (ui.activeBarIdx >= dealsSlice.length) ui.activeBarIdx = Math.max(0, dealsSlice.length - 1);

  // Schedule active meeting for dark floating card
  const focusedMeeting =
    s.meetings.find((m) => m.id === ui.selectedMeetingId) ||
    s.meetings.find((m) => m.dayIdx === ui.activeDayIdx) ||
    s.meetings[0];

  // Pipeline at a glance
  const openQuotesCount = s.quotes.filter((q) => q.status === 'Sent').length;
  const acceptedQuotesVal = s.quotes
    .filter((q) => q.status === 'Accepted')
    .reduce((sum, q) => sum + q.amount, 0);
  const liveProjectsCount = s.projects.filter((pr) => pr.status === 'Active').length;

  // Top 4 clients by revenue
  const topClients = [...s.clients].sort((a, b) => b.revenue - a.revenue).slice(0, 4);

  // Row visibility helpers
  const row1Cards = [];
  if (p.integrations) {
    row1Cards.push(`
      <article class="card card--tools" style="--d:0ms">
        <div class="card__head">
          <h2 class="card__title">Integrations Tools</h2>
          <button class="icon-btn icon-btn--sm" data-open-modal="integrations" title="Manage integrations" aria-label="Manage integrations">
            ${icon('plus', 16)}
          </button>
        </div>
        <div class="tools__top">
          <div>
            <div class="tools__label">Avg Response Time:</div>
            <div class="tools__metric-row">
              <span class="tools__val">${avgResponseSec}</span>
              <span class="pill pill--good">${icon('trendingUp', 12)} Fast</span>
            </div>
            <div class="tools__unit">Seconds</div>
          </div>
          <div class="tools__gauge">${renderResponseGauge(avgResponseSec)}</div>
        </div>
        <div class="tools__bar">
          ${circleIntegs
            .map(
              (item, idx) => `
            <button class="integ-circle" style="--i:${idx}" data-read-integ="${item.id}" title="${escapeHtml(item.name)}: ${escapeHtml(item.lastMsg)}">
              ${integrationLogo(item.id, 22)}
              ${item.unread > 0 ? `<span class="integ-badge">${item.unread}</span>` : ''}
            </button>
          `
            )
            .join('')}
          ${
            slack
              ? `
            <button class="slack-pill" data-read-integ="${slack.id}" title="${escapeHtml(slack.lastMsg)}">
              ${integrationLogo('slack', 22)}
              <div class="slack-pill__info">
                <div class="slack-pill__title">${escapeHtml(slack.name)}</div>
                <div class="slack-pill__sub">
                  ${slack.unread > 0 ? `<span class="slack-pill__count">${slack.unread}</span>` : ''}
                  <span>${slack.unread > 0 ? `New message${slack.unread === 1 ? '' : 's'}` : 'All caught up'}</span>
                </div>
              </div>
              <span class="icon-btn icon-btn--sm slack-pill__go" style="width:30px;height:30px;pointer-events:none">${icon('arrowUpRight', 14)}</span>
            </button>
          `
              : ''
          }
        </div>
      </article>
    `);
  }

  if (p.manageQuotes) {
    const monthlyAvg = 119 + s.quotes.length;
    row1Cards.push(`
      <article class="card card--quotes" style="--d:70ms">
        <div class="card__head">
          <h2 class="card__title">Manage<br/>Quotes</h2>
          <button class="quotes-arrow" data-nav="quotes" title="Open Quotes" aria-label="Open Quotes">
            ${icon('arrowUpRight', 17)}
          </button>
        </div>
        <button class="quotes-cta" data-open-modal="quote">
          <span class="quotes-cta__plus">${icon('plus', 15)}</span>
          <span>Create New</span>
        </button>
        <div class="quotes-bottom">
          <span class="quotes-bottom__val">${monthlyAvg}</span>
          <span class="quotes-bottom__label">Average per month</span>
        </div>
      </article>
    `);
  }

  if (p.meetingNotes) {
    row1Cards.push(`
      <article class="card" style="--d:140ms">
        <div class="card__head">
          <h2 class="card__title">Meeting<br/>Notes</h2>
          <button class="icon-btn icon-btn--sm" data-open-modal="note" title="New note" aria-label="New note">
            ${icon('plus', 16)}
          </button>
        </div>
        ${
          topNote
            ? `
          <div class="notepeek">
            <div class="notepeek__back" aria-hidden="true"></div>
            <button class="notepeek__front" data-nav="notes" title="Open Notes">
              <div class="notepeek__meta">
                <span class="notepeek__time">${icon('clock', 11)} ${escapeHtml(topNote.updated)}</span>
                <span style="color:var(--mute)">${icon('more', 15)}</span>
              </div>
              <p class="notepeek__title">${escapeHtml(topNote.title)}</p>
              <span class="notepeek__tag">
                <span class="dot" style="background:var(--accent)"></span>
                ${escapeHtml(topNote.project)}
              </span>
            </button>
          </div>
        `
            : `<p class="card__sub">No notes yet. Click + to add one.</p>`
        }
      </article>
    `);
  }

  if (p.clientsByCountry) {
    row1Cards.push(`
      <article class="card card--map" style="--d:210ms">
        <div class="card__head">
          <h2 class="card__title">Most Clients<br/>by Country</h2>
          <button class="icon-btn icon-btn--sm icon-btn--arrow" data-clients-country="${activeCountry.code}" title="See clients in ${activeCountry.name}" aria-label="See clients in ${activeCountry.name}">
            ${icon('arrowUpRight', 16)}
          </button>
        </div>
        <div class="map-box">
          ${renderVectorMapSvg()}
          <div class="map-flags" role="group" aria-label="Select country">
            ${['US', 'DE', 'JP', 'UK']
              .map(
                (code) => `
              <button class="map-flag-btn ${ui.country === code ? 'is-active' : ''}" data-map-country="${code}" title="${COUNTRY_META[code].name}" aria-label="${COUNTRY_META[code].name}">
                ${countryFlag(code, 20)}
              </button>
            `
              )
              .join('')}
          </div>
          <div class="map-pin" style="left:${activeCountry.x}%;top:${activeCountry.y}%">
            <span class="map-pin__pulse"></span>
            <div class="map-pin__badge">${countryFlag(activeCountry.code, 22)}</div>
          </div>
          <div class="map-bar">
            ${countryFlag(activeCountry.code, 24)}
            <span class="map-bar__count">${countryDisplayCount}</span>
            <span class="map-bar__name">${escapeHtml(activeCountry.name)}</span>
            <button class="map-bar__go" data-clients-country="${activeCountry.code}" title="Filter clients by ${activeCountry.name}" aria-label="View clients in ${activeCountry.name}">
              ${icon('arrowUpRight', 15)}
            </button>
          </div>
        </div>
      </article>
    `);
  }

  const row2Cards = [];
  if (p.projectDeals) {
    row2Cards.push(`
      <article class="card" style="--d:280ms">
        <div class="card__head" style="align-items:center">
          <div class="select-pill" style="background:transparent;border:none;padding:0;height:auto">
            <select data-deals-metric style="font-size:16px;font-weight:600;letter-spacing:-0.025em;padding-right:22px" aria-label="Chart metric">
              <option value="deals" ${ui.dealsMetric === 'deals' ? 'selected' : ''}>Project Deals</option>
              <option value="revenue" ${ui.dealsMetric === 'revenue' ? 'selected' : ''}>Revenue ($k)</option>
              <option value="won" ${ui.dealsMetric === 'won' ? 'selected' : ''}>Deals Won</option>
            </select>
            <span class="select-pill__chev" style="right:2px">${icon('chevronDown', 15)}</span>
          </div>
          <div style="display:flex;align-items:center;gap:8px">
            <div class="select-pill" style="height:34px;font-size:12.5px">
              <select data-deals-range aria-label="Time range">
                <option value="7" ${ui.dealsRange === 7 ? 'selected' : ''}>Last 7 months</option>
                <option value="5" ${ui.dealsRange === 5 ? 'selected' : ''}>Last 5 months</option>
                <option value="3" ${ui.dealsRange === 3 ? 'selected' : ''}>Last 3 months</option>
              </select>
              <span class="select-pill__chev">${icon('chevronDown', 13)}</span>
            </div>
            <button class="icon-btn icon-btn--sm" data-export-deals-csv title="Export CSV" aria-label="Export CSV">
              ${icon('upload', 15)}
            </button>
          </div>
        </div>
        ${renderProjectDealsBars(dealsSlice, ui.activeBarIdx, ui.dealsMetric)}
      </article>
    `);
  }

  if (p.meetingSchedule) {
    const shiftedDays = WEEK_DAYS.map((d, idx) => ({
      ...d,
      idx,
      displayNum: d.num + ui.weekOffset * 7,
    }));

    const scheduleRows = TIME_SLOTS.map((slot, rowIdx) => {
      const cells = shiftedDays
        .map((day, colIdx) => {
          const meeting = s.meetings.find((m) => m.dayIdx === day.idx && m.slot === slot);
          const isSelectedDay = day.idx === ui.activeDayIdx;
          let cls = 'sched-slot';
          let tip = `Free slot (${day.short} ${slot}) — click to book`;
          if (meeting) {
            cls += isSelectedDay ? ' sched-slot--active' : ' sched-slot--busy';
            tip = `${meeting.title} · ${meeting.project} (${meeting.timeRange})`;
          }
          const cellIndex = rowIdx * 7 + colIdx;
          return `
            <button class="${cls}"
              style="--i:${cellIndex}"
              data-sched-day="${day.idx}"
              data-sched-slot="${slot}"
              data-meeting-id="${meeting ? meeting.id : ''}"
              data-tip="${escapeHtml(tip)}"
              aria-label="${escapeHtml(tip)}"></button>
          `;
        })
        .join('');
      return `
        <div class="sched-row" style="--r:${rowIdx}">
          <span class="sched-time">${slot}</span>
          ${cells}
        </div>
      `;
    }).join('');

    row2Cards.push(`
      <article class="card" style="--d:350ms">
        <div class="card__head" style="align-items:center">
          <h2 class="card__title">Meeting Schedule</h2>
          <div style="display:flex;align-items:center;gap:8px">
            <div class="select-pill" style="height:34px;font-size:12.5px">
              <select data-sched-month aria-label="Schedule month">
                <option value="December 2026" ${ui.monthLabel === 'December 2026' ? 'selected' : ''}>December 2026</option>
                <option value="January 2027" ${ui.monthLabel === 'January 2027' ? 'selected' : ''}>January 2027</option>
              </select>
              <span class="select-pill__chev">${icon('chevronDown', 13)}</span>
            </div>
            <button class="icon-btn icon-btn--sm" data-open-modal="meeting" title="Book a meeting" aria-label="Book a meeting">
              ${icon('plus', 16)}
            </button>
          </div>
        </div>

        <div class="sched-days">
          <button class="icon-btn icon-btn--sm" style="width:30px;height:30px" data-sched-shift="-1" aria-label="Previous week">${icon('chevronLeft', 14)}</button>
          ${shiftedDays
            .map(
              (d, dIdx) => `
            <button class="sched-day ${d.idx === ui.activeDayIdx ? 'is-active' : ''}" style="--i:${dIdx}" data-sched-pick-day="${d.idx}">
              ${d.short}, ${d.displayNum > 0 ? d.displayNum : d.displayNum + 30}
            </button>
          `
            )
            .join('')}
          <button class="icon-btn icon-btn--sm" style="width:30px;height:30px" data-sched-shift="1" aria-label="Next week">${icon('chevronRight', 14)}</button>
        </div>

        <div class="sched-grid svg-interactive">
          ${scheduleRows}
          ${
            focusedMeeting && !ui.floatDismissed
              ? `
            <div class="meet-float meet-float--overlay">
              <div class="meet-float__head">
                <span class="meet-float__title">${escapeHtml(focusedMeeting.title)}</span>
                <button class="meet-float__close" data-dismiss-float aria-label="Dismiss card">${icon('x', 13)}</button>
              </div>
              <div class="meet-float__pills">
                <span class="meet-float__proj">${escapeHtml(focusedMeeting.project)}</span>
                <span class="meet-float__time">${icon('clock', 12)} ${escapeHtml(focusedMeeting.timeRange)}</span>
              </div>
              <div class="meet-float__foot">
                <div style="display:flex;align-items:center;gap:10px;min-width:0">
                  <div class="avatar-stack">
                    ${focusedMeeting.attendees.slice(0, 2).map((a) => renderAvatar(a)).join('')}
                    ${focusedMeeting.attendees.length > 2 ? `<span class="avatar avatar--dark">+${focusedMeeting.attendees.length - 2}</span>` : ''}
                  </div>
                  <button class="meet-float__link" data-join-meet="${escapeHtml(focusedMeeting.title)}">
                    Join meeting on<br/>Google Meet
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
        </div>
      </article>
    `);
  }

  const row3Cards = [];
  if (p.quarterForecast) {
    row3Cards.push(`
      <article class="card" style="--d:420ms">
        <div class="card__head">
          <div>
            <h2 class="card__title">Quarter forecast</h2>
            <p class="card__sub">Won, commit and best case against quota</p>
          </div>
          <button class="card__link" data-nav="reports">${icon('arrowUpRight', 13)} Reports</button>
        </div>
        <div class="chart-center">
          ${renderQuarterForecastRings(metrics, 184)}
        </div>
        <div class="legend-list">
          <div class="legend-row">
            <span class="legend-row__left"><span class="dot" style="background:#1e9c58"></span>Won</span>
            <span class="legend-row__val">${escapeHtml(store.formatCompactValue(metrics.forecastWon))}</span>
          </div>
          <div class="legend-row">
            <span class="legend-row__left"><span class="dot" style="background:var(--accent)"></span>Commit</span>
            <span class="legend-row__val">${escapeHtml(store.formatCompactValue(metrics.commit))}</span>
          </div>
          <div class="legend-row">
            <span class="legend-row__left"><span class="dot" style="background:#eb9b26"></span>Best case</span>
            <span class="legend-row__val">${escapeHtml(store.formatCompactValue(metrics.bestCase))}</span>
          </div>
        </div>
      </article>
    `);
  }

  if (p.leadSources) {
    row3Cards.push(`
      <article class="card" style="--d:490ms">
        <div class="card__head">
          <div>
            <h2 class="card__title">Lead sources</h2>
            <p class="card__sub">Pipeline value by origin</p>
          </div>
          <button class="card__link" data-nav="pipeline">${icon('arrowUpRight', 13)} Pipeline</button>
        </div>
        <div class="chart-center">
          ${renderLeadSourcesDonut(metrics.sources, metrics.totalPipeline, 184)}
        </div>
        <div class="legend-list">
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
      </article>
    `);
  }

  if (p.revenueTarget) {
    row3Cards.push(`
      <article class="card" style="--d:560ms">
        <div class="card__head">
          <div>
            <h2 class="card__title">Revenue vs target</h2>
            <p class="card__sub">Each month, in thousands</p>
          </div>
        </div>
        ${renderRevenueVsTarget(s.monthlyDeals)}
      </article>
    `);
  }

  const row4Cards = [];
  if (p.recentActivity) {
    row4Cards.push(`
      <article class="card" style="--d:630ms">
        <div class="card__head">
          <div>
            <h2 class="card__title">Recent activity</h2>
            <p class="card__sub">Everything your team touched today</p>
          </div>
          <button class="card__link" data-nav="projects">${icon('arrowUpRight', 13)} All projects</button>
        </div>
        <div class="activity-list">
          ${s.activities
            .slice(0, 4)
            .map((a) => {
              const member = TEAM[a.actor] || { name: a.actor };
              return `
                <div class="activity-item">
                  ${renderAvatar(a.actor, 'avatar--lg')}
                  <div class="activity-item__body">
                    <strong>${escapeHtml(member.name)}</strong> ${escapeHtml(a.text)}
                  </div>
                  <span class="activity-item__time">${escapeHtml(a.time)}</span>
                </div>
              `;
            })
            .join('')}
        </div>
      </article>
    `);
  }

  if (p.pipelineGlance) {
    row4Cards.push(`
      <article class="card" style="--d:700ms">
        <div class="card__head">
          <div>
            <h2 class="card__title">Pipeline at a glance</h2>
            <p class="card__sub">${s.projects.length} projects · ${s.clients.length} clients</p>
          </div>
          <span class="pill pill--good">${icon('trendingUp', 12)} on track</span>
        </div>
        <div class="glance-grid">
          <button class="glance-box" data-nav="quotes">
            <span class="glance-box__icon">${icon('fileText', 17)}</span>
            <div>
              <div class="glance-box__val">${openQuotesCount}</div>
              <div class="glance-box__label">Open quotes</div>
            </div>
          </button>
          <button class="glance-box" data-nav="quotes">
            <span class="glance-box__icon">${icon('check', 17)}</span>
            <div>
              <div class="glance-box__val">${escapeHtml(store.formatMoney(acceptedQuotesVal))}</div>
              <div class="glance-box__label">Accepted value</div>
            </div>
          </button>
          <button class="glance-box" data-nav="meetings">
            <span class="glance-box__icon">${icon('calendar', 17)}</span>
            <div>
              <div class="glance-box__val">${s.meetings.length}</div>
              <div class="glance-box__label">Meetings this week</div>
            </div>
          </button>
          <button class="glance-box" data-nav="projects">
            <span class="glance-box__icon">${icon('folder', 17)}</span>
            <div>
              <div class="glance-box__val">${liveProjectsCount}</div>
              <div class="glance-box__label">Live projects</div>
            </div>
          </button>
        </div>
      </article>
    `);
  }

  if (p.topClients) {
    row4Cards.push(`
      <article class="card" style="--d:770ms">
        <div class="card__head">
          <div>
            <h2 class="card__title">Top clients</h2>
            <p class="card__sub">By revenue this year</p>
          </div>
          <button class="card__link" data-nav="clients">${icon('arrowUpRight', 13)} See all</button>
        </div>
        <div class="top-clients">
          ${topClients
            .map(
              (c) => `
            <button class="top-client" data-open-client="${c.id}">
              ${countryFlag(c.country, 24)}
              <span class="top-client__name">${escapeHtml(c.name)}</span>
              <span class="top-client__rev">${escapeHtml(store.formatCompactValue(c.revenue))}</span>
            </button>
          `
            )
            .join('')}
        </div>
      </article>
    `);
  }

  const allHidden = !row1Cards.length && !row2Cards.length && !row3Cards.length && !row4Cards.length;

  return `
    <div class="view-enter dash-stack">
      <section class="hero" aria-label="Quick search and key metrics">
        <form class="hero__search" id="hero-search-form">
          <input class="hero__input" id="hero-search-input" type="search" placeholder="Search something..." aria-label="Search workspace" />
          <button class="hero__search-btn" type="submit" aria-label="Open command search">
            ${icon('search', 18)}
          </button>
        </form>
        <div class="hero__stats">
          <button class="stat" style="--i:0" data-nav="pipeline">
            <div class="stat__label">Total Project Deals</div>
            <div class="stat__row">
              <span class="stat__value" data-countup="${totalDealsHero}" data-count-idx="0">${totalDealsHero.toLocaleString()}</span>
              <span class="pill pill--good">${s.heroBase.dealsDelta}</span>
            </div>
          </button>
          <button class="stat" style="--i:1" data-nav="clients">
            <div class="stat__label">Total Clients</div>
            <div class="stat__row">
              <span class="stat__value" data-countup="${totalClientsHero}" data-count-idx="1">${totalClientsHero.toLocaleString()}</span>
              <span class="pill pill--down">${s.heroBase.clientsDelta}</span>
            </div>
          </button>
          <button class="stat" style="--i:2" data-nav="quotes">
            <div class="stat__label">Total Quotes</div>
            <div class="stat__row">
              <span class="stat__value" data-countup="${totalQuotesHero}" data-count-idx="2">${totalQuotesHero.toLocaleString()}</span>
              <span class="pill pill--good">${s.heroBase.quotesDelta}</span>
            </div>
          </button>
        </div>
      </section>

      ${
        allHidden
          ? `<div class="empty-state">
              <h4>All dashboard panels are hidden</h4>
              <p>Enable panels in Settings → Dashboard to customize your overview.</p>
              <button class="btn btn--primary" data-nav="settings">Open Settings</button>
            </div>`
          : ''
      }

      ${row1Cards.length ? `<section class="grid--a">${row1Cards.join('')}</section>` : ''}
      ${row2Cards.length ? `<section class="grid--b">${row2Cards.join('')}</section>` : ''}
      ${row3Cards.length ? `<section class="grid--c">${row3Cards.join('')}</section>` : ''}
      ${row4Cards.length ? `<section class="grid--c">${row4Cards.join('')}</section>` : ''}
    </div>
  `;
}

export function bindDashboard(root, ctx) {
  // Exact Dashboard v55 staggered exponential ease-out KPI count-up on fresh visit
  if (ctx.freshVisit && !store.state.settings.reduceMotion) {
    root.querySelectorAll('[data-countup]').forEach((el) => {
      const target = Number(el.dataset.countup);
      const idx = Number(el.dataset.countIdx) || 0;
      const delay = 140 + idx * 80;
      const dur = 1100;
      el.textContent = '0';
      setTimeout(() => {
        const t0 = performance.now();
        const step = (now) => {
          const k = Math.min(1, (now - t0) / dur);
          const eased = k >= 1 ? 1 : 1 - Math.pow(2, -10 * k);
          el.textContent = Math.round(target * eased).toLocaleString();
          if (k < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
      }, delay);
    });
  }

  // Hero search -> open Command Palette with query
  const heroForm = root.querySelector('#hero-search-form');
  if (heroForm) {
    heroForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const q = root.querySelector('#hero-search-input')?.value || '';
      ctx.openPalette(q);
    });
  }

  // Integrations mark-read
  root.querySelectorAll('[data-read-integ]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.readInteg;
      const integ = store.state.integrations.find((i) => i.id === id);
      if (integ && integ.unread > 0) {
        store.markIntegrationRead(id);
        ctx.toast(`Marked ${integ.name} messages as read`);
      } else {
        ctx.openModal('integrations');
      }
    });
  });

  // Country map switcher with smooth pin glide + spring drop bounce
  root.querySelectorAll('[data-map-country]').forEach((btn) => {
    btn.addEventListener('click', () => {
      ui.country = btn.dataset.mapCountry;
      ctx.rerender();
      const pin = document.querySelector('.map-pin');
      if (pin && !store.state.settings.reduceMotion) {
        pin.style.animation = 'none';
        pin.getBoundingClientRect();
        pin.style.animation = 'fus-drop 700ms var(--spring) backwards';
      }
    });
  });

  root.querySelectorAll('[data-clients-country]').forEach((btn) => {
    btn.addEventListener('click', () => {
      ctx.navigate('clients', { country: btn.dataset.clientsCountry });
    });
  });

  // Project Deals chart interactions — smooth in-place crossfade without re-growing bars
  root.querySelectorAll('[data-deal-bar]').forEach((el) => {
    const activate = () => {
      ui.activeBarIdx = Number(el.dataset.dealBar);
      root.querySelectorAll('[data-deal-bar]').forEach((bar) => {
        bar.classList.toggle('is-active', Number(bar.dataset.dealBar) === ui.activeBarIdx);
      });
    };
    el.addEventListener('click', activate);
    el.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        activate();
      }
    });
  });

  root.querySelector('[data-deals-range]')?.addEventListener('change', (e) => {
    ui.dealsRange = Number(e.target.value);
    ui.activeBarIdx = Math.min(ui.activeBarIdx, ui.dealsRange - 1);
    ctx.rerender({ animateCharts: true });
  });

  root.querySelector('[data-deals-metric]')?.addEventListener('change', (e) => {
    ui.dealsMetric = e.target.value;
    ctx.rerender({ animateCharts: true });
  });

  root.querySelector('[data-export-deals-csv]')?.addEventListener('click', () => {
    const rows = ['Month,Deals,Revenue_k,Target_k,Created,Won'].concat(
      store.state.monthlyDeals.map((m) => `${m.month},${m.deals},${m.revenue},${m.target},${m.created},${m.won}`)
    );
    downloadFile(rows.join('\n'), 'fusion-project-deals.csv', 'text/csv');
    ctx.toast('Exported fusion-project-deals.csv');
  });

  // Schedule interactions
  root.querySelectorAll('[data-sched-pick-day]').forEach((btn) => {
    btn.addEventListener('click', () => {
      ui.activeDayIdx = Number(btn.dataset.schedPickDay);
      const match = store.state.meetings.find((m) => m.dayIdx === ui.activeDayIdx);
      if (match) {
        ui.selectedMeetingId = match.id;
        ui.floatDismissed = false;
      }
      ctx.rerender();
    });
  });

  root.querySelectorAll('[data-sched-shift]').forEach((btn) => {
    btn.addEventListener('click', () => {
      ui.weekOffset += Number(btn.dataset.schedShift);
      ctx.rerender();
    });
  });

  root.querySelector('[data-sched-month]')?.addEventListener('change', (e) => {
    ui.monthLabel = e.target.value;
    ctx.rerender();
  });

  root.querySelectorAll('[data-sched-slot]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const mid = btn.dataset.meetingId;
      const dayIdx = Number(btn.dataset.schedDay);
      const slot = btn.dataset.schedSlot;
      if (mid) {
        ui.activeDayIdx = dayIdx;
        ui.selectedMeetingId = mid;
        ui.floatDismissed = false;
        ctx.rerender();
      } else {
        ctx.openModal('meeting', { dayIdx, slot });
      }
    });
  });

  root.querySelector('[data-dismiss-float]')?.addEventListener('click', () => {
    ui.floatDismissed = true;
    ctx.rerender();
  });

  root.querySelectorAll('[data-join-meet]').forEach((btn) => {
    btn.addEventListener('click', () => {
      ctx.toast(`Launching Google Meet room for "${btn.dataset.joinMeet}"`);
    });
  });
}
