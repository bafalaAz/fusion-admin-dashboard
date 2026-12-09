/* ==========================================================================
   Reports View (#/reports) — 10 Hand-Drawn SVG & CSS Analytics Visualizations
   ========================================================================== */

import { SOURCE_COLORS, STAGE_META, TEAM } from '../data.js';
import {
  renderLeadSourcesDonut,
  renderPolarSpokeChart,
  renderQuarterForecastRings,
  renderRepRadar,
  renderRevenueVsTarget,
  renderRingProgress,
  renderTeamHeatmap,
  renderTrendSpline,
} from '../charts.js';
import { icon } from '../icons.js';
import { downloadFile, escapeHtml, renderAvatar, store } from '../store.js';

const ui = {
  range: 7,
  trendMetric: 'revenue', // revenue | created | won
};

export function renderReports() {
  const s = store.state;
  const metrics = store.getPipelineMetrics();
  const slice = s.monthlyDeals.slice(-ui.range);

  const totalRevK = slice.reduce((sum, m) => sum + m.revenue, 0);
  const totalTgtK = slice.reduce((sum, m) => sum + m.target, 0);
  const attainment = Math.round((totalRevK / Math.max(1, totalTgtK)) * 100);
  const totalCreated = slice.reduce((sum, m) => sum + m.created, 0);
  const totalWon = slice.reduce((sum, m) => sum + m.won, 0);
  const winRate = Math.round((totalWon / Math.max(1, totalCreated)) * 100);

  const reps = ['MH', 'OR', 'JW', 'NK', 'IC'].map((id) => TEAM[id]);
  const maxRepRev = Math.max(...reps.map((r) => r.revenue), 1);

  const stageTotals = STAGE_META.map((st) => ({
    ...st,
    value: s.deals.filter((d) => d.stage === st.id).reduce((sum, d) => sum + d.value, 0),
  }));
  const maxStageVal = Math.max(...stageTotals.map((st) => st.value), 1);

  const maxFunnel = Math.max(...s.funnel.map((f) => f.count), 1);
  const weekTotal = s.weeklyVelocity.reduce((sum, w) => sum + w.count, 0);
  const totalTouches = s.heatmap.reduce((sum, c) => sum + c.count, 0);

  return `
    <div class="view-enter dash-stack">
      <div class="phead" style="margin-bottom:4px">
        <div>
          <h1 class="phead__title">Reports</h1>
          <p class="phead__sub">${attainment}% of target over ${slice.length} months · ${totalWon} deals won</p>
        </div>
        <div class="phead__controls">
          <div class="select-pill">
            <select id="rep-range" aria-label="Report range">
              <option value="7" ${ui.range === 7 ? 'selected' : ''}>Last 7 months</option>
              <option value="5" ${ui.range === 5 ? 'selected' : ''}>Last 5 months</option>
              <option value="3" ${ui.range === 3 ? 'selected' : ''}>Last 3 months</option>
            </select>
            <span class="select-pill__chev">${icon('chevronDown', 14)}</span>
          </div>
          <button class="btn btn--soft" id="rep-export-csv">${icon('download', 15)} Export CSV</button>
        </div>
      </div>

      <section class="tiles" style="margin-bottom:0">
        <div class="tile">
          <div class="tile__icon">${icon('trendingUp', 17)}</div>
          <div class="tile__value">${escapeHtml(store.formatMoney(totalRevK * 1000, { compact: true }))}</div>
          <div class="tile__label">Revenue</div>
        </div>
        <div class="tile">
          <div class="tile__icon">${icon('target', 17)}</div>
          <div class="tile__value">${attainment}%</div>
          <div class="tile__label">Attainment</div>
        </div>
        <div class="tile">
          <div class="tile__icon">${icon('fileText', 17)}</div>
          <div class="tile__value">${totalCreated}</div>
          <div class="tile__label">Deals created</div>
        </div>
        <div class="tile">
          <div class="tile__icon">${icon('check', 17)}</div>
          <div class="tile__value">${winRate}%</div>
          <div class="tile__label">Win rate</div>
        </div>
      </section>

      <article class="card">
        <div class="card__head">
          <div>
            <h2 class="card__title">Trend</h2>
            <p class="card__sub">${ui.trendMetric === 'revenue' ? 'Revenue in thousands' : ui.trendMetric === 'created' ? 'New deals created per month' : 'Closed-won deals per month'}</p>
          </div>
          <div class="segmented" role="tablist">
            <button class="segmented__btn ${ui.trendMetric === 'revenue' ? 'is-active' : ''}" data-trend-tab="revenue">Revenue</button>
            <button class="segmented__btn ${ui.trendMetric === 'created' ? 'is-active' : ''}" data-trend-tab="created">Created</button>
            <button class="segmented__btn ${ui.trendMetric === 'won' ? 'is-active' : ''}" data-trend-tab="won">Won</button>
          </div>
        </div>
        ${renderTrendSpline(slice, ui.trendMetric)}
      </article>

      <section class="grid--2">
        <article class="card">
          <div class="card__head">
            <div>
              <h2 class="card__title">Quarter forecast</h2>
              <p class="card__sub">Won, commit and best case</p>
            </div>
          </div>
          <div class="chart-split">
            ${renderQuarterForecastRings(metrics, 180)}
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
              <h2 class="card__title">Revenue vs target</h2>
              <p class="card__sub">${attainment}% attained across window</p>
            </div>
          </div>
          ${renderRevenueVsTarget(slice)}
        </article>
      </section>

      <section class="grid--c">
        <article class="card">
          <div class="card__head">
            <div>
              <h2 class="card__title">Conversion funnel</h2>
              <p class="card__sub">Visitors through closed-won</p>
            </div>
          </div>
          <div class="bar-rows" data-anim-chart="funnel" data-on="false" style="margin-top:6px">
            ${s.funnel
              .map((f, idx) => {
                // Visual logarithmic floor so Won bar remains substantial & crisp
                const pct = Math.max(12, Math.round((Math.log10(f.count + 10) / Math.log10(maxFunnel + 10)) * 100));
                const fill = idx === s.funnel.length - 1 ? '#1e9c58' : 'linear-gradient(90deg, var(--accent-200), var(--accent))';
                return `
                  <div class="bar-row" style="grid-template-columns:86px 1fr 64px">
                    <span class="bar-row__label">${escapeHtml(f.stage)}</span>
                    <div class="bar-row__track" style="height:12px"><div class="bar-row__fill funnel__bar" style="--i:${idx};width:${pct}%;background:${fill}"></div></div>
                    <span class="bar-row__val">${f.count.toLocaleString()}</span>
                  </div>
                `;
              })
              .join('')}
          </div>
        </article>

        <article class="card">
          <div class="card__head">
            <div>
              <h2 class="card__title">Lead sources</h2>
              <p class="card__sub">Pipeline value by channel</p>
            </div>
          </div>
          <div class="chart-center">
            ${renderLeadSourcesDonut(metrics.sources, metrics.totalPipeline, 174)}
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

        <article class="card">
          <div class="card__head">
            <div>
              <h2 class="card__title">When deals move</h2>
              <p class="card__sub">Stage changes by weekday</p>
            </div>
          </div>
          <div class="chart-center" style="flex:1">
            ${renderPolarSpokeChart(
              s.weeklyVelocity.map((w) => ({ label: w.day, count: w.count })),
              String(weekTotal),
              'week',
              232
            )}
          </div>
        </article>
      </section>

      <section class="grid--2">
        <article class="card">
          <div class="card__head">
            <div>
              <h2 class="card__title">Top two reps</h2>
              <p class="card__sub">Mila Hart vs Owen Reed</p>
            </div>
          </div>
          <div class="chart-center" style="flex:1">
            ${renderRepRadar(s.repRadar)}
          </div>
          <div style="display:flex;align-items:center;gap:18px;font-size:12.5px;color:var(--ink-2)">
            <span style="display:inline-flex;align-items:center;gap:6px"><span class="dot" style="background:var(--accent)"></span>Mila Hart</span>
            <span style="display:inline-flex;align-items:center;gap:6px"><span class="dot" style="background:#2f6fd0"></span>Owen Reed</span>
          </div>
        </article>

        <article class="card">
          <div class="card__head">
            <div>
              <h2 class="card__title">Rep leaderboard</h2>
              <p class="card__sub">Revenue closed this quarter</p>
            </div>
          </div>
          <div class="bar-rows" data-anim-chart="rank" data-on="false">
            ${reps
              .map((r, i) => {
                const pct = Math.round((r.revenue / maxRepRev) * 100);
                return `
                  <div class="bar-row">
                    <span class="bar-row__label">
                      <span class="rank-badge ${i === 0 ? 'rank-badge--top' : ''}">${i + 1}</span>
                      <span>${escapeHtml(r.name)}</span>
                    </span>
                    <div class="bar-row__track"><div class="bar-row__fill rank__fill" style="--i:${i};width:${pct}%;background:var(--accent)"></div></div>
                    <span class="bar-row__val">${escapeHtml(store.formatMoney(r.revenue, { compact: true }))}</span>
                  </div>
                `;
              })
              .join('')}
          </div>
          <div class="rep-scores">
            ${reps
              .map(
                (r) => `
              <div class="rep-score-row">
                <div style="display:flex;align-items:center;gap:12px">
                  ${renderAvatar(r.id, 'avatar--lg')}
                  <div>
                    <div style="font-size:13.5px;font-weight:600;color:var(--ink)">${escapeHtml(r.name)}</div>
                    <div style="font-size:11.5px;color:var(--mute)">${r.won} won · ${r.meetings} meetings</div>
                  </div>
                </div>
                ${renderRingProgress(Math.min(100, r.score), String(r.score), 44, 4, 'var(--accent)')}
              </div>
            `
              )
              .join('')}
          </div>
        </article>
      </section>

      <article class="card">
        <div class="card__head">
          <div>
            <h2 class="card__title">Value by stage</h2>
            <p class="card__sub">Where the money is sitting</p>
          </div>
        </div>
        <div class="bar-rows" data-anim-chart="rank" data-on="false">
          ${stageTotals
            .map((st, idx) => {
              const pct = Math.max(4, Math.round((st.value / maxStageVal) * 100));
              return `
                <div class="bar-row">
                  <span class="bar-row__label">
                    <span class="rank-badge ${idx === 0 ? 'rank-badge--top' : ''}">${idx + 1}</span>
                    <span>${st.label}</span>
                  </span>
                  <div class="bar-row__track"><div class="bar-row__fill rank__fill" style="--i:${idx};width:${pct}%;background:${st.color}"></div></div>
                  <span class="bar-row__val">${escapeHtml(store.formatMoney(st.value, { compact: true }))}</span>
                </div>
              `;
            })
            .join('')}
        </div>
        <div class="stage-summary">
          <div class="stage-summary__box">
            <span>Open</span>
            <strong>${escapeHtml(store.formatMoney(metrics.openValue))}</strong>
          </div>
          <div class="stage-summary__box">
            <span>Won</span>
            <strong>${escapeHtml(store.formatMoney(metrics.wonValue))}</strong>
          </div>
        </div>
      </article>

      <article class="card">
        <div class="card__head">
          <div>
            <h2 class="card__title">Team activity</h2>
            <p class="card__sub">Calls, emails and meetings over the last year</p>
          </div>
          <span class="pill pill--grey">${totalTouches.toLocaleString()} touches</span>
        </div>
        ${renderTeamHeatmap(s.heatmap)}
      </article>
    </div>
  `;
}

export function bindReports(root, ctx) {
  root.querySelector('#rep-range')?.addEventListener('change', (e) => {
    ui.range = Number(e.target.value);
    ctx.rerender({ animateCharts: true });
  });
  root.querySelectorAll('[data-trend-tab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      ui.trendMetric = btn.dataset.trendTab;
      ctx.rerender({ animateCharts: true });
    });
  });
  root.querySelector('#rep-export-csv')?.addEventListener('click', () => {
    const rows = ['Month,Revenue_k,Target_k,Created,Won'].concat(
      store.state.monthlyDeals.map((m) => `${m.month},${m.revenue},${m.target},${m.created},${m.won}`)
    );
    downloadFile(rows.join('\n'), 'fusion-reports.csv', 'text/csv');
    ctx.toast('Exported fusion-reports.csv');
  });
}
