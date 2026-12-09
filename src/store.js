/* ==========================================================================
   Reactive Application Store + localStorage Persistence + Formatting Utils
   ========================================================================== */

import { createSeedState, TEAM } from './data.js';

const STORAGE_KEY = 'fusion_crm_state_v2';

export const CURRENCIES = {
  USD: { code: 'USD', symbol: '$', label: '$ · US dollar', rate: 1 },
  EUR: { code: 'EUR', symbol: '€', label: '€ · Euro', rate: 0.92 },
  GBP: { code: 'GBP', symbol: '£', label: '£ · British pound', rate: 0.79 },
  JPY: { code: 'JPY', symbol: '¥', label: '¥ · Japanese yen', rate: 149 },
};

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createSeedState();
    const parsed = JSON.parse(raw);
    const seed = createSeedState();
    return {
      ...seed,
      ...parsed,
      profile: { ...seed.profile, ...(parsed.profile || {}) },
      settings: {
        ...seed.settings,
        ...(parsed.settings || {}),
        panels: { ...seed.settings.panels, ...((parsed.settings && parsed.settings.panels) || {}) },
      },
    };
  } catch {
    return createSeedState();
  }
}

class Store {
  constructor() {
    this.state = loadState();
    this.listeners = new Set();
    this.undoSnapshot = null;
    this.applyAppearance();
  }

  subscribe(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.state));
    } catch {
      // Ignore storage quota issues in restricted environments
    }
  }

  emit() {
    this.applyAppearance();
    this.save();
    this.listeners.forEach((fn) => fn(this.state));
  }

  applyAppearance() {
    const { accent, theme, density, reduceMotion } = this.state.settings;
    const root = document.documentElement;
    root.setAttribute('data-accent', accent || 'orange');
    root.setAttribute('data-theme', theme || 'light');
    root.setAttribute('data-density', density || 'cosy');
    root.setAttribute('data-calm', reduceMotion ? 'true' : 'false');
    const metaTheme = document.getElementById('meta-theme-color');
    if (metaTheme) {
      metaTheme.setAttribute('content', theme === 'dark' ? '#141416' : '#fcfcfd');
    }
  }

  getCurrency() {
    return CURRENCIES[this.state.settings.currency] || CURRENCIES.USD;
  }

  formatMoney(amountUSD, { compact = false } = {}) {
    const cur = this.getCurrency();
    const converted = Math.round(amountUSD * cur.rate);
    if (compact) {
      if (Math.abs(converted) >= 1_000_000) {
        return `${cur.symbol}${(converted / 1_000_000).toFixed(2)}M`;
      }
      if (Math.abs(converted) >= 1_000) {
        return `${cur.symbol}${(converted / 1_000).toFixed(1)}k`;
      }
    }
    return `${cur.symbol}${converted.toLocaleString('en-US')}`;
  }

  formatCompactValue(amountUSD) {
    const cur = this.getCurrency();
    const converted = amountUSD * cur.rate;
    if (Math.abs(converted) >= 1_000_000) return `${(converted / 1_000_000).toFixed(2)}M`;
    if (Math.abs(converted) >= 1_000) return `${(converted / 1_000).toFixed(1)}k`;
    return `${Math.round(converted)}`;
  }

  recordCount() {
    const s = this.state;
    return (
      s.deals.length +
      s.projects.length +
      s.clients.length +
      s.quotes.length +
      s.tasks.length +
      s.meetings.length +
      s.notes.length +
      s.notifications.length
    );
  }

  logActivity(actor, text) {
    this.state.activities.unshift({
      id: `a-${Date.now()}`,
      actor: actor || 'CX',
      text,
      time: 'Just now',
    });
    if (this.state.activities.length > 12) this.state.activities.length = 12;
  }

  pushNotification(title, detail) {
    this.state.notifications.unshift({
      id: `nt-${Date.now()}`,
      title,
      detail,
      time: 'Just now',
      unread: true,
    });
  }

  /* ---- Computed Selectors ---- */
  getPipelineMetrics() {
    const deals = this.state.deals;
    const openDeals = deals.filter((d) => d.stage !== 'Won');
    const wonDeals = deals.filter((d) => d.stage === 'Won');
    const openValue = openDeals.reduce((sum, d) => sum + d.value, 0);
    const wonValue = wonDeals.reduce((sum, d) => sum + d.value, 0);
    const weighted = Math.round(openDeals.reduce((sum, d) => sum + (d.value * d.prob) / 100, 0));
    const avgDeal = openDeals.length ? Math.round(openValue / openDeals.length) : 0;

    // Quarter forecast numbers (base closed QTD + active pipeline deals)
    const baseQtdWon = 595400; // prior months QTD closed
    const forecastWon = wonValue + baseQtdWon;
    const commit = Math.round(
      deals.filter((d) => d.stage === 'Negotiation').reduce((s, d) => s + d.value * 0.88, 0)
    );
    const bestCase = Math.round(
      deals.filter((d) => d.stage === 'Proposal').reduce((s, d) => s + d.value * 0.64, 0)
    );
    const quota = this.state.settings.quota || 1200000;
    const quotaPct = Math.min(100, Math.round((forecastWon / quota) * 100));

    // Sources
    const sources = ['Inbound', 'Referral', 'Outbound', 'Events', 'Partners'].map((name) => ({
      name,
      value: deals.filter((d) => d.source === name).reduce((s, d) => s + d.value, 0),
    }));
    const totalPipeline = deals.reduce((s, d) => s + d.value, 0);

    return {
      openValue,
      wonValue,
      weighted,
      avgDeal,
      totalPipeline,
      forecastWon,
      commit,
      bestCase,
      quota,
      quotaPct,
      sources,
    };
  }

  /* ---- Mutations ---- */
  updateSettings(patch) {
    this.state.settings = { ...this.state.settings, ...patch };
    this.emit();
  }

  togglePanel(panelId) {
    const cur = this.state.settings.panels[panelId];
    this.state.settings.panels[panelId] = !cur;
    this.emit();
  }

  showAllPanels() {
    Object.keys(this.state.settings.panels).forEach((k) => {
      this.state.settings.panels[k] = true;
    });
    this.emit();
  }

  updateProfile(patch) {
    const next = { ...this.state.profile, ...patch };
    if (patch.name) {
      next.initials = patch.name.trim().charAt(0).toUpperCase() || 'C';
    }
    this.state.profile = next;
    this.emit();
  }

  addDeal(deal) {
    const newDeal = {
      id: `d-${Date.now()}`,
      title: deal.title.trim(),
      client: deal.client,
      value: Number(deal.value) || 25000,
      stage: deal.stage || 'Lead',
      prob: Number(deal.prob) || 35,
      owner: deal.owner || 'MH',
      age: deal.stage === 'Won' ? 'closed' : '1d',
      source: deal.source || 'Inbound',
    };
    this.state.deals.unshift(newDeal);
    this.logActivity(newDeal.owner, `created deal ${newDeal.title}`);
    this.pushNotification('New deal created', `${newDeal.title} · ${this.formatMoney(newDeal.value)}`);
    this.emit();
    return newDeal;
  }

  moveDealStage(dealId, stage) {
    const deal = this.state.deals.find((d) => d.id === dealId);
    if (!deal || deal.stage === stage) return;
    const probs = { Lead: 20, Qualified: 40, Proposal: 65, Negotiation: 85, Won: 100 };
    deal.stage = stage;
    deal.prob = probs[stage] ?? deal.prob;
    if (stage === 'Won') deal.age = 'closed';
    else if (deal.age === 'closed') deal.age = '1d';
    this.logActivity(deal.owner, `moved ${deal.title} to ${stage}`);
    this.emit();
  }

  deleteDeal(dealId) {
    this.state.deals = this.state.deals.filter((d) => d.id !== dealId);
    this.emit();
  }

  addProject(proj) {
    const item = {
      id: `p-${Date.now()}`,
      name: proj.name.trim(),
      client: proj.client,
      category: proj.category || 'Product',
      progress: Number(proj.progress) || 15,
      budget: Number(proj.budget) || 40000,
      lead: proj.lead || 'MH',
      dueLabel: proj.dueLabel || '21d left',
      overdue: false,
      status: proj.status || 'Active',
      team: [proj.lead || 'MH', 'OR'],
      summary: proj.summary || 'Client engagement tracked in Fusion CRM.',
    };
    this.state.projects.unshift(item);
    this.logActivity(item.lead, `started project ${item.name}`);
    this.emit();
    return item;
  }

  updateProject(id, patch) {
    const p = this.state.projects.find((x) => x.id === id);
    if (!p) return;
    Object.assign(p, patch);
    if (p.status === 'Delivered') {
      p.progress = 100;
      p.dueLabel = 'Delivered on time';
      p.overdue = false;
    }
    this.logActivity(p.lead, `updated ${p.name} (${p.progress}% · ${p.status})`);
    this.emit();
  }

  deleteProject(id) {
    this.state.projects = this.state.projects.filter((p) => p.id !== id);
    this.emit();
  }

  addClient(client) {
    const words = client.name.trim().split(/\s+/);
    const initials = (words[0]?.[0] || 'C') + (words[1]?.[0] || words[0]?.[1] || 'L');
    const tones = ['blue', 'amber', 'pink', 'green', 'lavender'];
    const item = {
      id: `c-${Date.now()}`,
      name: client.name.trim(),
      initials: initials.toUpperCase(),
      tone: tones[this.state.clients.length % tones.length],
      contact: client.contact.trim(),
      email: client.email.trim(),
      country: client.country || 'US',
      tier: client.tier || 'Growth',
      deals: Number(client.deals) || 1,
      revenue: Number(client.revenue) || 35000,
      health: Number(client.health) || 84,
    };
    this.state.clients.unshift(item);
    this.logActivity('CX', `added client ${item.name}`);
    this.emit();
    return item;
  }

  deleteClient(id) {
    this.state.clients = this.state.clients.filter((c) => c.id !== id);
    this.emit();
  }

  addQuote(q) {
    const maxNum = this.state.quotes.reduce((m, item) => {
      const n = parseInt(item.id.replace(/\D/g, ''), 10) || 2051;
      return Math.max(m, n);
    }, 2051);
    const item = {
      id: `Q-${maxNum + 1}`,
      client: q.client,
      project: q.project.trim(),
      amount: Number(q.amount) || 18000,
      lines: Number(q.lines) || 1,
      issued: 'Tue 8 December 2026',
      validDays: Number(q.validDays) || 14,
      progress: 25,
      status: q.status || 'Draft',
    };
    this.state.quotes.unshift(item);
    this.logActivity('MH', `created quote ${item.id} for ${item.client}`);
    this.pushNotification(`Quote ${item.id} created`, `${item.client} · ${this.formatMoney(item.amount)}`);
    this.emit();
    return item;
  }

  setQuoteStatus(id, status) {
    const q = this.state.quotes.find((x) => x.id === id);
    if (!q) return;
    q.status = status;
    if (status === 'Accepted' || status === 'Declined') q.progress = 100;
    else if (status === 'Sent') q.progress = Math.max(q.progress, 60);
    this.logActivity('MH', `marked quote ${q.id} as ${status}`);
    this.emit();
  }

  duplicateQuote(id) {
    const q = this.state.quotes.find((x) => x.id === id);
    if (!q) return null;
    return this.addQuote({
      client: q.client,
      project: `${q.project} (Copy)`,
      amount: q.amount,
      lines: q.lines,
      validDays: 14,
      status: 'Draft',
    });
  }

  deleteQuote(id) {
    this.state.quotes = this.state.quotes.filter((x) => x.id !== id);
    this.emit();
  }

  addTask({ title, type = 'Call', priority = 'normal', client = 'Internal', owner = 'MH' }) {
    const item = {
      id: `t-${Date.now()}`,
      title: title.trim(),
      client,
      dueBucket: 'today',
      dueText: 'Today',
      type,
      priority,
      owner,
      done: false,
    };
    this.state.tasks.unshift(item);
    this.emit();
    return item;
  }

  toggleTask(id) {
    const t = this.state.tasks.find((x) => x.id === id);
    if (!t) return;
    t.done = !t.done;
    if (t.done) {
      t.dueText = 'Completed · Just now';
      this.logActivity(t.owner, `completed task "${t.title}"`);
    } else {
      t.dueText = t.dueBucket === 'overdue' ? 'Overdue' : 'Today';
    }
    this.emit();
  }

  deleteTask(id) {
    this.state.tasks = this.state.tasks.filter((x) => x.id !== id);
    this.emit();
  }

  addMeeting(m) {
    const slotEnd = { '8 AM': '8 - 9 AM', '10 AM': '10 - 11 AM', '12 PM': '12 - 1 PM', '3 PM': '3 - 4 PM', '5 PM': '5 - 6 PM' };
    const item = {
      id: `m-${Date.now()}`,
      title: m.title.trim(),
      project: m.project || 'Internal',
      dayIdx: Number(m.dayIdx),
      slot: m.slot || '10 AM',
      timeRange: slotEnd[m.slot] || '10 - 11 AM',
      attendees: m.attendees && m.attendees.length ? m.attendees : ['MH', 'OR'],
      link: `https://meet.google.com/fzn-${Math.random().toString(36).slice(2, 6)}-${Math.random().toString(36).slice(2, 5)}`,
    };
    this.state.meetings.push(item);
    this.logActivity('CX', `booked "${item.title}" (${item.timeRange})`);
    this.pushNotification('Meeting booked', `${item.title} · ${item.timeRange}`);
    this.emit();
    return item;
  }

  deleteMeeting(id) {
    this.state.meetings = this.state.meetings.filter((m) => m.id !== id);
    this.emit();
  }

  addNote(n) {
    const item = {
      id: `n-${Date.now()}`,
      title: n.title.trim(),
      body: n.body.trim(),
      project: n.project || 'Internal',
      tint: n.tint || 'orange',
      pinned: !!n.pinned,
      updated: 'Just now',
      order: 0,
    };
    this.state.notes.unshift(item);
    this.logActivity('CX', `created note "${item.title}"`);
    this.emit();
    return item;
  }

  updateNote(id, patch) {
    const n = this.state.notes.find((x) => x.id === id);
    if (!n) return;
    Object.assign(n, patch, { updated: 'Just now' });
    this.emit();
  }

  togglePinNote(id) {
    const n = this.state.notes.find((x) => x.id === id);
    if (!n) return;
    n.pinned = !n.pinned;
    this.emit();
  }

  deleteNote(id) {
    this.state.notes = this.state.notes.filter((x) => x.id !== id);
    this.emit();
  }

  markIntegrationRead(id) {
    const item = this.state.integrations.find((x) => x.id === id);
    if (!item) return;
    item.unread = 0;
    this.emit();
  }

  toggleIntegration(id) {
    const item = this.state.integrations.find((x) => x.id === id);
    if (!item) return;
    item.connected = !item.connected;
    this.emit();
  }

  clearNotifications() {
    this.state.notifications = [];
    this.emit();
  }

  markNotificationsRead() {
    this.state.notifications.forEach((n) => { n.unread = false; });
    this.emit();
  }

  /* ---- Data Backup / Restore / Reset ---- */
  exportJSON() {
    downloadFile(
      JSON.stringify(this.state, null, 2),
      `fusion-crm-backup-${new Date().toISOString().slice(0, 10)}.json`,
      'application/json'
    );
  }

  importJSON(jsonText) {
    const parsed = JSON.parse(jsonText);
    if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.deals)) {
      throw new Error('Invalid Fusion CRM backup file.');
    }
    this.undoSnapshot = JSON.parse(JSON.stringify(this.state));
    const seed = createSeedState();
    this.state = { ...seed, ...parsed };
    this.emit();
  }

  undoImport() {
    if (!this.undoSnapshot) return false;
    this.state = this.undoSnapshot;
    this.undoSnapshot = null;
    this.emit();
    return true;
  }

  resetDemo() {
    this.undoSnapshot = JSON.parse(JSON.stringify(this.state));
    this.state = createSeedState();
    this.emit();
  }

  clearEverything() {
    this.undoSnapshot = JSON.parse(JSON.stringify(this.state));
    const seed = createSeedState();
    this.state = {
      ...seed,
      clients: [],
      deals: [],
      projects: [],
      quotes: [],
      tasks: [],
      meetings: [],
      notes: [],
      activities: [],
      notifications: [],
      heroBase: { ...seed.heroBase, dealsOffset: 0, clientsOffset: 0, quotesOffset: 0 },
    };
    this.emit();
  }
}

export function downloadFile(content, filename, mime = 'text/plain') {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function renderAvatar(memberId, extraClass = '') {
  const m = TEAM[memberId] || { id: memberId || 'CX', name: memberId || 'Member', tone: 'amber' };
  return `<span class="avatar avatar--${m.tone} ${extraClass}" title="${escapeHtml(m.name)}">${escapeHtml(m.id)}</span>`;
}

export const store = new Store();
