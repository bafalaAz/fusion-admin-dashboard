/* ==========================================================================
   Hand-Drawn SVG & CSS Chart Engine (Zero Third-Party Chart Libraries)
   Exact Dashboard v55 draw-in choreography driven by --accent CSS tokens
   ========================================================================== */

import { SOURCE_COLORS, STAGE_META } from './data.js';
import { escapeHtml, store } from './store.js';

function polarToCartesian(cx, cy, r, angleDeg) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
}

/* Activate all SVG & CSS chart draw-in transitions inside a container */
export function activateChartAnimations(root, { immediate = false } = {}) {
  if (!root) return;
  const calm = immediate || store.state.settings.reduceMotion;

  const apply = () => {
    root.querySelectorAll('[data-anim-chart]').forEach((el) => {
      el.setAttribute('data-on', 'true');
      el.querySelectorAll('[data-target-offset]').forEach((node) => {
        node.style.strokeDashoffset = node.getAttribute('data-target-offset');
      });
      el.querySelectorAll('[data-target-dasharray]').forEach((node) => {
        node.style.strokeDasharray = node.getAttribute('data-target-dasharray');
      });
    });

    root.querySelectorAll('[data-anim-bars]').forEach((el) => {
      el.setAttribute('data-grown', 'true');
    });
  };

  if (calm) {
    const els = Array.from(root.querySelectorAll('[data-anim-chart], [data-anim-bars]'));
    els.forEach((el) => el.classList.add('is-instant'));
    apply();
    // Flush layout then restore smooth hover transitions (unless Reduce motion is enabled)
    if (!store.state.settings.reduceMotion) {
      root.getBoundingClientRect();
      els.forEach((el) => el.classList.remove('is-instant'));
    }
    return;
  }

  // Double rAF guarantees initial CSS state is painted before transition triggers
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      apply();
    });
  });
}

/* 1. Semi-Circular Response Time Gauge (Integrations Tools) */
export function renderResponseGauge(seconds = 368) {
  const clamped = Math.max(120, Math.min(600, seconds));
  const pct = Math.max(0.2, Math.min(0.92, 1 - (clamped - 120) / 560));
  const r = 70;
  const arcLen = Math.PI * r; // 219.9115
  const targetOffset = (arcLen * (1 - pct)).toFixed(2);
  const pointerAngle = (-90 + 180 * pct).toFixed(1);
  const uid = `gg-${Math.random().toString(36).slice(2, 7)}`;

  return `
    <svg class="svg-interactive" data-anim-chart="gauge" data-on="false" viewBox="0 0 180 104" width="100%" height="100%" aria-label="Average response time gauge: ${seconds} seconds">
      <defs>
        <linearGradient id="${uid}" x1="0%" y1="100%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="var(--accent-200)" />
          <stop offset="55%" stop-color="var(--accent)" />
          <stop offset="100%" stop-color="var(--accent-700)" />
        </linearGradient>
      </defs>
      <path d="M 20 90 A 70 70 0 0 1 160 90" fill="none" stroke="var(--track)" stroke-width="16" stroke-linecap="round" />
      <path class="gauge__fill" d="M 20 90 A 70 70 0 0 1 160 90" fill="none" stroke="url(#${uid})" stroke-width="16" stroke-linecap="round"
        stroke-dasharray="${arcLen.toFixed(2)}"
        stroke-dashoffset="${arcLen.toFixed(2)}"
        data-target-offset="${targetOffset}"
        data-tip="Avg response: ${seconds}s (${Math.round(pct * 100)}% SLA health)" />
      <g class="gauge__pointer" style="--a:${pointerAngle}deg">
        <path d="M 90 50 L 97 70 L 90 66 L 83 70 Z" fill="var(--ink)" />
      </g>
    </svg>
  `;
}

/* 2. Hatched / Solid Accent Pill Bar Chart (Dashboard Project Deals) */
export function renderProjectDealsBars(data, activeIdx, metricKey = 'deals') {
  const values = data.map((d) => d[metricKey]);
  const rawMax = Math.max(...values, 100);
  const step = rawMax <= 100 ? 25 : rawMax <= 260 ? 50 : 100;
  const axisMax = Math.ceil(rawMax / step) * step;
  const ticks = [axisMax, Math.round(axisMax * 0.8), Math.round(axisMax * 0.6), Math.round(axisMax * 0.4), Math.round(axisMax * 0.2), 0];

  const cols = data
    .map((item, idx) => {
      const val = item[metricKey];
      const hPct = Math.max(10, Math.round((val / axisMax) * 100));
      const formatted = metricKey === 'revenue' ? `$${val}k` : `${val}`;
      return `
        <div class="deals-col ${idx === activeIdx ? 'is-active' : ''}" data-deal-bar="${idx}" role="button" tabindex="0" aria-label="${item.month}: ${formatted}">
          <div class="deals-col__bar" style="--h:${hPct}%;--i:${idx}">
            <span class="deals-col__hatch" aria-hidden="true"></span>
            <span class="deals-col__solid" aria-hidden="true"></span>
            <span class="deals-col__tip">${formatted}</span>
            <span class="deals-col__dot"></span>
          </div>
          <span class="deals-col__label">${escapeHtml(item.month)}</span>
        </div>
      `;
    })
    .join('');

  return `
    <div class="deals-chart" data-anim-bars data-grown="false">
      <div class="deals-chart__yaxis">
        ${ticks.map((t) => `<span>${t}</span>`).join('')}
      </div>
      <div class="deals-chart__plot">
        <div class="deals-chart__grid">
          ${ticks.map(() => `<div class="deals-chart__gridline"></div>`).join('')}
        </div>
        <div class="deals-chart__bars">${cols}</div>
      </div>
    </div>
  `;
}

/* 3. Concentric 3-Ring Quarter Forecast (Dashboard, Pipeline, Reports) */
export function renderQuarterForecastRings({ forecastWon, commit, bestCase, quota, quotaPct }, size = 184) {
  const rings = [
    { label: 'Won', value: forecastWon, r: 78, color: '#1e9c58', pct: Math.min(0.95, forecastWon / quota) },
    { label: 'Commit', value: commit, r: 60, color: 'var(--accent)', pct: Math.min(0.92, (forecastWon + commit) / (quota * 1.15)) },
    { label: 'Best case', value: bestCase, r: 42, color: '#eb9b26', pct: Math.min(0.9, (commit + bestCase) / (quota * 0.55)) },
  ];

  const paths = rings
    .map((ring, idx) => {
      const circ = 2 * Math.PI * ring.r;
      const targetOffset = (circ * (1 - Math.max(0.06, ring.pct))).toFixed(2);
      return `
        <circle cx="96" cy="96" r="${ring.r}" fill="none" stroke="var(--track)" stroke-width="11" />
        <circle class="radial__arc" cx="96" cy="96" r="${ring.r}" fill="none" stroke="${ring.color}" stroke-width="11" stroke-linecap="round"
          transform="rotate(-90 96 96)"
          style="--i:${idx}"
          stroke-dasharray="${circ.toFixed(2)}"
          stroke-dashoffset="${circ.toFixed(2)}"
          data-target-offset="${targetOffset}"
          data-tip="${ring.label}: ${store.formatMoney(ring.value)}" />
      `;
    })
    .join('');

  return `
    <svg class="svg-interactive" data-anim-chart="radial" data-on="false" viewBox="0 0 192 192" width="${size}" height="${size}" aria-label="Quarter forecast ${quotaPct}% of quota won">
      ${paths}
      <text x="96" y="92" text-anchor="middle" fill="var(--ink)" font-size="14" font-weight="600">${quotaPct}%</text>
      <text x="96" y="107" text-anchor="middle" fill="var(--mute)" font-size="10.5">quota won</text>
    </svg>
  `;
}

/* 4. Multi-Segment Lead Sources Donut (Dashboard, Pipeline, Reports) */
export function renderLeadSourcesDonut(sources, totalValue, size = 184) {
  const total = Math.max(1, sources.reduce((s, x) => s + x.value, 0));
  const r = 68;
  const cx = 96;
  const cy = 96;
  const circ = 2 * Math.PI * r;
  let cursor = 0;

  const arcs = sources
    .filter((s) => s.value > 0)
    .map((src, idx) => {
      const segLen = (src.value / total) * circ;
      const visibleLen = Math.max(3, segLen - 3);
      const offset = -cursor;
      cursor += segLen;
      const color = SOURCE_COLORS[src.name] || 'var(--accent)';
      const pct = Math.round((src.value / total) * 100);
      return `
        <circle class="donut__arc" cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${color}" stroke-width="22"
          transform="rotate(-90 ${cx} ${cy})"
          style="--i:${idx}"
          stroke-dasharray="0 ${circ.toFixed(2)}"
          data-target-dasharray="${visibleLen.toFixed(2)} ${circ.toFixed(2)}"
          stroke-dashoffset="${offset.toFixed(2)}"
          data-tip="${escapeHtml(src.name)}: ${store.formatMoney(src.value)} (${pct}%)" />
      `;
    })
    .join('');

  return `
    <svg class="svg-interactive donut-svg" data-anim-chart="donut" data-on="false" viewBox="0 0 192 192" width="${size}" height="${size}" aria-label="Lead sources total ${store.formatCompactValue(totalValue)}">
      <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="var(--track)" stroke-width="22" />
      ${arcs}
      <text x="${cx}" y="94" text-anchor="middle" fill="var(--ink)" font-size="22" font-weight="600" letter-spacing="-0.6">${escapeHtml(store.formatCompactValue(totalValue))}</text>
      <text x="${cx}" y="112" text-anchor="middle" fill="var(--mute)" font-size="11.5">total</text>
    </svg>
  `;
}

/* 5. Grouped Dual-Bar Revenue vs Target Chart (Dashboard, Reports) */
export function renderRevenueVsTarget(monthly) {
  const slice = monthly.slice(-6);
  const maxVal = Math.max(...slice.flatMap((m) => [m.revenue, m.target]), 220);
  const axisMax = Math.ceil(maxVal / 55) * 55;
  const ticks = [axisMax, Math.round(axisMax * 0.75), Math.round(axisMax * 0.5), Math.round(axisMax * 0.25), 0];

  const width = 340;
  const height = 210;
  const padL = 34;
  const padR = 10;
  const padT = 12;
  const padB = 26;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;
  const groupW = plotW / slice.length;

  const gridSvg = ticks
    .map((t, i) => {
      const y = padT + (i / (ticks.length - 1)) * plotH;
      return `
        <line x1="${padL}" y1="${y}" x2="${width - padR}" y2="${y}" stroke="var(--line-soft)" stroke-width="1" />
        <text x="${padL - 8}" y="${y + 3.5}" text-anchor="end" fill="var(--mute-2)" font-size="10">${t}</text>
      `;
    })
    .join('');

  const barsSvg = slice
    .map((m, idx) => {
      const gx = padL + idx * groupW + groupW / 2;
      const revH = Math.max(6, (m.revenue / axisMax) * plotH);
      const tgtH = Math.max(6, (m.target / axisMax) * plotH);
      const barW = 13;
      const gap = 4;
      return `
        <rect class="gbar__col" style="--i:${idx};--j:0" x="${gx - barW - gap / 2}" y="${padT + plotH - revH}" width="${barW}" height="${revH}" rx="6.5" fill="var(--accent)"
          data-tip="${m.month} Revenue: $${m.revenue}k" />
        <rect class="gbar__col" style="--i:${idx};--j:1" x="${gx + gap / 2}" y="${padT + plotH - tgtH}" width="${barW}" height="${tgtH}" rx="6.5" fill="var(--line-strong)" opacity="0.72"
          data-tip="${m.month} Target: $${m.target}k" />
        <text x="${gx}" y="${height - 6}" text-anchor="middle" fill="var(--mute)" font-size="10.5">${escapeHtml(m.month)}</text>
      `;
    })
    .join('');

  return `
    <div style="display:flex;align-items:center;gap:14px;margin-bottom:8px;font-size:12px;color:var(--ink-2)">
      <span style="display:inline-flex;align-items:center;gap:6px"><span class="dot" style="background:var(--accent)"></span>Revenue</span>
      <span style="display:inline-flex;align-items:center;gap:6px"><span class="dot" style="background:var(--line-strong)"></span>Target</span>
    </div>
    <svg class="svg-interactive" data-anim-bars data-grown="false" viewBox="0 0 ${width} ${height}" width="100%" height="205" preserveAspectRatio="xMidYMid meet">
      ${gridSvg}
      ${barsSvg}
    </svg>
  `;
}

/* 6. Stylized Vector Street Map Background (Most Clients by Country) */
export function renderVectorMapSvg() {
  return `
    <svg class="map-svg" viewBox="0 0 320 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <rect width="320" height="200" fill="var(--map-bg)" />
      <rect x="14" y="14" width="66" height="44" rx="8" fill="var(--map-block)" />
      <rect x="94" y="14" width="84" height="44" rx="8" fill="var(--map-block)" />
      <rect x="194" y="14" width="110" height="44" rx="8" fill="var(--map-block)" />
      <rect x="14" y="74" width="66" height="58" rx="8" fill="var(--map-block)" />
      <rect x="94" y="74" width="84" height="58" rx="8" fill="var(--map-block)" />
      <rect x="194" y="74" width="110" height="58" rx="8" fill="var(--map-block)" />
      <rect x="14" y="146" width="164" height="42" rx="8" fill="var(--map-block)" />
      <rect x="194" y="146" width="110" height="42" rx="8" fill="var(--map-block)" />
      <path d="M0 66 H320 M0 139 H320 M87 0 V200 M186 0 V200" stroke="var(--map-road)" stroke-width="8" />
      <path d="M0 164 L240 20" stroke="var(--map-road)" stroke-width="5.5" opacity="0.88" />
      <path d="M128 0 L310 184" stroke="var(--map-road)" stroke-width="4" opacity="0.7" />
    </svg>
  `;
}

/* 7. Circular Progress Ring (Projects, Tasks Today & Rep Score) */
export function renderRingProgress(pct, label, size = 66, strokeWidth = 6, color = 'var(--accent)') {
  const clamped = Math.max(0, Math.min(100, pct));
  const r = (size - strokeWidth) / 2;
  const cx = size / 2;
  const cy = size / 2;
  const circ = 2 * Math.PI * r;
  const targetOffset = (circ * (1 - clamped / 100)).toFixed(2);

  return `
    <svg data-anim-chart="ring" data-on="false" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" style="flex-shrink:0">
      <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="var(--track)" stroke-width="${strokeWidth}" />
      ${
        clamped > 0
          ? `<circle class="ring__fill" cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${color}" stroke-width="${strokeWidth}" stroke-linecap="round"
              transform="rotate(-90 ${cx} ${cy})"
              stroke-dasharray="${circ.toFixed(2)}"
              stroke-dashoffset="${circ.toFixed(2)}"
              data-target-offset="${targetOffset}" />`
          : ''
      }
      <text x="${cx}" y="${cy + 4}" text-anchor="middle" fill="var(--ink)" font-size="${size < 52 ? 11.5 : 13.5}" font-weight="600">${escapeHtml(label)}</text>
    </svg>
  `;
}

/* 8. Pipeline Value by Stage Vertical Bar Chart */
export function renderValueByStageVertical(deals) {
  const stages = STAGE_META.map((s) => ({
    ...s,
    value: deals.filter((d) => d.stage === s.id).reduce((sum, d) => sum + d.value, 0),
  }));
  const maxVal = Math.max(...stages.map((s) => s.value), 100000);
  const width = 760;
  const height = 215;
  const padT = 30;
  const padB = 34;
  const plotH = height - padT - padB;
  const colW = width / stages.length;

  const bars = stages
    .map((s, idx) => {
      const cx = idx * colW + colW / 2;
      const barH = Math.max(10, (s.value / maxVal) * plotH);
      const y = padT + plotH - barH;
      const fill = s.id === 'Won' ? '#1e9c58' : 'var(--accent)';
      const kLabel = `${Math.round(s.value / 1000)}k`;
      return `
        <text x="${cx}" y="${y - 9}" text-anchor="middle" fill="var(--ink)" font-size="12" font-weight="600">${kLabel}</text>
        <rect class="sbar__seg" style="--i:${idx}" x="${cx - 22}" y="${y}" width="44" height="${barH}" rx="10" fill="${fill}"
          data-tip="${s.label}: ${store.formatMoney(s.value)}" />
        <text x="${cx}" y="${height - 10}" text-anchor="middle" fill="var(--mute)" font-size="12">${s.label}</text>
      `;
    })
    .join('');

  return `
    <svg class="svg-interactive" data-anim-bars data-grown="false" viewBox="0 0 ${width} ${height}" width="100%" height="210" preserveAspectRatio="xMidYMid meet">
      ${bars}
    </svg>
    <div style="display:flex;align-items:center;gap:16px;margin-top:6px;font-size:12px;color:var(--ink-2)">
      <span style="display:inline-flex;align-items:center;gap:6px"><span class="dot" style="background:var(--accent)"></span>Open</span>
      <span style="display:inline-flex;align-items:center;gap:6px"><span class="dot" style="background:#1e9c58"></span>Won</span>
    </div>
  `;
}

/* 9. Radial Polar Spoke Chart (Tasks By Type & Reports Weekly Velocity) */
export function renderPolarSpokeChart(items, centerTop, centerSub, size = 210) {
  const cx = 120;
  const cy = 112;
  const innerR = 34;
  const maxLen = 40;
  const maxVal = Math.max(...items.map((i) => i.count), 1);

  const rings = [46, 62, 78]
    .map((r) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="var(--line-soft)" stroke-width="1" />`)
    .join('');

  const spokes = items
    .map((item, idx) => {
      const deg = (idx / items.length) * 360;
      const len = Math.max(8, (item.count / maxVal) * maxLen);
      const p1 = polarToCartesian(cx, cy, innerR, deg);
      const p2 = polarToCartesian(cx, cy, innerR + len, deg);
      const lbl = polarToCartesian(cx, cy, 94, deg);
      return `
        <line class="polar__spoke" style="--i:${idx}"
          x1="${p1.x.toFixed(1)}" y1="${p1.y.toFixed(1)}" x2="${p2.x.toFixed(1)}" y2="${p2.y.toFixed(1)}"
          pathLength="1" stroke-dasharray="1" stroke-dashoffset="1" data-target-offset="0"
          stroke="var(--accent)" stroke-width="9" stroke-linecap="round"
          data-tip="${escapeHtml(item.label)}: ${item.count}" />
        <text x="${lbl.x.toFixed(1)}" y="${(lbl.y + 3.5).toFixed(1)}" text-anchor="middle" fill="var(--mute)" font-size="10.5" font-weight="500">${escapeHtml(item.label)}</text>
      `;
    })
    .join('');

  return `
    <svg class="svg-interactive polar-svg" data-anim-chart="polar" data-on="false" viewBox="0 0 240 226" width="${size}" height="${size}" aria-label="${escapeHtml(centerTop)} ${escapeHtml(centerSub)}">
      ${rings}
      ${spokes}
      <text x="${cx}" y="${cy + 1}" text-anchor="middle" fill="var(--ink)" font-size="20" font-weight="600">${escapeHtml(centerTop)}</text>
      <text x="${cx}" y="${cy + 16}" text-anchor="middle" fill="var(--mute)" font-size="10.5">${escapeHtml(centerSub)}</text>
    </svg>
  `;
}

/* 10. Smooth Cubic Spline Area Trend Chart (Reports — Exact pathLength="1" draw-in!) */
export function renderTrendSpline(monthly, metric = 'revenue') {
  const width = 760;
  const height = 240;
  const padL = 24;
  const padR = 24;
  const padT = 26;
  const padB = 34;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;
  const uid = `tr-${Math.random().toString(36).slice(2, 7)}`;

  const values = monthly.map((m) => m[metric]);
  const maxVal = Math.max(...values, 10) * 1.12;
  const minVal = Math.min(...values, 0) * 0.65;
  const span = Math.max(1, maxVal - minVal);

  const pts = monthly.map((m, i) => ({
    x: padL + (monthly.length === 1 ? plotW / 2 : (i / (monthly.length - 1)) * plotW),
    y: padT + plotH - ((m[metric] - minVal) / span) * plotH,
    month: m.month,
    val: m[metric],
  }));

  let linePath = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[Math.min(pts.length - 1, i + 2)];
    const cp1x = p1.x + (p2.x - p0.x) / 6;
    const cp1y = p1.y + (p2.y - p0.y) / 6;
    const cp2x = p2.x - (p3.x - p1.x) / 6;
    const cp2y = p2.y - (p3.y - p1.y) / 6;
    linePath += ` C ${cp1x.toFixed(1)} ${cp1y.toFixed(1)}, ${cp2x.toFixed(1)} ${cp2y.toFixed(1)}, ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
  }

  const baselineY = padT + plotH;
  const areaPath = `${linePath} L ${pts[pts.length - 1].x.toFixed(1)} ${baselineY} L ${pts[0].x.toFixed(1)} ${baselineY} Z`;

  const hGrid = [0, 0.33, 0.66, 1]
    .map((f) => `<line x1="${padL}" y1="${(padT + f * plotH).toFixed(1)}" x2="${width - padR}" y2="${(padT + f * plotH).toFixed(1)}" stroke="var(--line-soft)" stroke-width="1" />`)
    .join('');

  const dots = pts
    .map((p, idx) => {
      const tipVal = metric === 'revenue' ? `$${p.val}k revenue` : metric === 'created' ? `${p.val} deals created` : `${p.val} deals won`;
      return `
        <circle class="area__dot" style="--i:${idx}" cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="5.5" fill="var(--card)" stroke="var(--accent)" stroke-width="2.6"
          data-tip="${p.month}: ${tipVal}" />
        <text x="${p.x.toFixed(1)}" y="${height - 8}" text-anchor="middle" fill="var(--mute)" font-size="11.5">${escapeHtml(p.month)}</text>
      `;
    })
    .join('');

  return `
    <svg class="svg-interactive" data-anim-chart="area" data-on="false" viewBox="0 0 ${width} ${height}" width="100%" height="232" preserveAspectRatio="xMidYMid meet">
      <defs>
        <linearGradient id="${uid}" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="var(--accent)" stop-opacity="0.28" />
          <stop offset="100%" stop-color="var(--accent)" stop-opacity="0.01" />
        </linearGradient>
      </defs>
      ${hGrid}
      <path class="area__fill" d="${areaPath}" fill="url(#${uid})" />
      <path class="area__line" pathLength="1" d="${linePath}" fill="none" stroke="var(--accent)" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" />
      ${dots}
    </svg>
  `;
}

/* 11. 6-Axis Radar Comparison Chart (Reports — Top Two Reps) */
export function renderRepRadar({ axes, mila, owen }) {
  const cx = 140;
  const cy = 126;
  const maxR = 82;
  const levels = [0.25, 0.5, 0.75, 1];

  const web = levels
    .map((lv) => {
      const pts = axes
        .map((_, i) => {
          const p = polarToCartesian(cx, cy, maxR * lv, (i / axes.length) * 360);
          return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
        })
        .join(' ');
      return `<polygon points="${pts}" fill="none" stroke="var(--line)" stroke-width="1" />`;
    })
    .join('');

  const spokes = axes
    .map((axis, i) => {
      const p = polarToCartesian(cx, cy, maxR, (i / axes.length) * 360);
      const l = polarToCartesian(cx, cy, maxR + 20, (i / axes.length) * 360);
      return `
        <line x1="${cx}" y1="${cy}" x2="${p.x.toFixed(1)}" y2="${p.y.toFixed(1)}" stroke="var(--line-soft)" stroke-width="1" />
        <text x="${l.x.toFixed(1)}" y="${(l.y + 4).toFixed(1)}" text-anchor="middle" fill="var(--mute)" font-size="11">${escapeHtml(axis)}</text>
      `;
    })
    .join('');

  const buildPoly = (vals, color, name, seriesIdx) => {
    const pts = vals.map((v, i) => polarToCartesian(cx, cy, (v / 100) * maxR, (i / axes.length) * 360));
    const polyStr = pts.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
    const dots = pts
      .map(
        (p, i) =>
          `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="3.6" fill="${color}" data-tip="${name} · ${axes[i]}: ${vals[i]}/100" />`
      )
      .join('');
    return `
      <g class="radar__group" style="--i:${seriesIdx}">
        <polygon points="${polyStr}" fill="${color}" fill-opacity="0.16" stroke="${color}" stroke-width="2" />
        ${dots}
      </g>
    `;
  };

  return `
    <svg class="svg-interactive" data-anim-chart="radar" data-on="false" viewBox="0 0 280 254" width="268" height="244" aria-label="Top two reps radar chart">
      ${web}
      ${spokes}
      ${buildPoly(mila, 'var(--accent)', 'Mila Hart', 0)}
      ${buildPoly(owen, '#2f6fd0', 'Owen Reed', 1)}
    </svg>
  `;
}

/* 12. Responsive 52-Week Team Activity Heatmap (Wave Reveal + Zero Overflow!) */
export function renderTeamHeatmap(cells) {
  const total = cells.reduce((s, c) => s + c.count, 0);
  const gridCells = cells
    .map((c, idx) => {
      const w = Math.floor(idx / 7);
      const d = idx % 7;
      return `<div class="heatmap-cell" style="--w:${w};--d:${d}" data-level="${c.level}" data-tip="${c.date}: ${c.count} team touch${c.count === 1 ? '' : 'es'}"></div>`;
    })
    .join('');

  return `
    <div class="heatmap-wrap">
      <div class="heatmap-body">
        <div class="heatmap-days">
          <span></span><span>Mon</span><span></span><span>Wed</span><span></span><span>Fri</span><span></span>
        </div>
        <div class="heatmap-grid svg-interactive" data-anim-chart="heat" data-on="false" aria-label="52 week team activity heatmap, ${total.toLocaleString()} touches">
          ${gridCells}
        </div>
      </div>
      <div class="heatmap-foot">
        <span>Past 52 weeks</span>
        <div class="heatmap-legend">
          <span>Less</span>
          <span class="heatmap-legend__swatch" style="background:var(--sunk)"></span>
          <span class="heatmap-legend__swatch" style="background:color-mix(in srgb, var(--accent) 20%, var(--sunk))"></span>
          <span class="heatmap-legend__swatch" style="background:color-mix(in srgb, var(--accent) 44%, var(--sunk))"></span>
          <span class="heatmap-legend__swatch" style="background:color-mix(in srgb, var(--accent) 72%, var(--sunk))"></span>
          <span class="heatmap-legend__swatch" style="background:var(--accent)"></span>
          <span>More</span>
        </div>
      </div>
    </div>
  `;
}
