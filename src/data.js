/* ==========================================================================
   Seed Dataset for Fusion Sales CRM
   Includes all corrections over dashboard-v55:
   - "United States" spelling fixed everywhere
   - Real 7-day calendar week (Sun 6 Dec – Sat 12 Dec 2026)
   - "Google Meet" capitalization fixed
   - Delivered projects show Completed rather than overdue warning
   - Consistent 65 records persisted in localStorage
   ========================================================================== */

export const TEAM = {
  MH: { id: 'MH', name: 'Mila Hart', role: 'Senior AE', tone: 'pink', won: 28, meetings: 38, revenue: 318000, score: 106 },
  OR: { id: 'OR', name: 'Owen Reed', role: 'Enterprise AE', tone: 'lavender', won: 24, meetings: 44, revenue: 286000, score: 102 },
  JW: { id: 'JW', name: 'Jonas Weber', role: 'Account Lead', tone: 'green', won: 21, meetings: 31, revenue: 241000, score: 93 },
  NK: { id: 'NK', name: 'Nadia Khan', role: 'Solutions AE', tone: 'pink', won: 17, meetings: 27, revenue: 188000, score: 85 },
  IC: { id: 'IC', name: 'Ivy Chen', role: 'Mid-Market AE', tone: 'amber', won: 15, meetings: 23, revenue: 162000, score: 81 },
  TB: { id: 'TB', name: 'Theo Blake', role: 'Account Manager', tone: 'blue', won: 11, meetings: 19, revenue: 124000, score: 78 },
  LF: { id: 'LF', name: 'Lena Fischer', role: 'Delivery Lead', tone: 'amber', won: 9, meetings: 16, revenue: 98000, score: 76 },
  CX: { id: 'CX', name: 'Codexr', role: 'Workspace owner', tone: 'amber', won: 14, meetings: 20, revenue: 190000, score: 95 },
};

export const COUNTRY_META = {
  US: { code: 'US', name: 'United States', count: 48, x: 42, y: 50 },
  DE: { code: 'DE', name: 'Germany', count: 31, x: 64, y: 42 },
  JP: { code: 'JP', name: 'Japan', count: 24, x: 76, y: 56 },
  UK: { code: 'UK', name: 'United Kingdom', count: 19, x: 30, y: 40 },
  CA: { code: 'CA', name: 'Canada', count: 14, x: 36, y: 34 },
  BR: { code: 'BR', name: 'Brazil', count: 11, x: 52, y: 62 },
};

export const STAGE_META = [
  { id: 'Lead', label: 'Lead', color: '#8a95a5', prob: 20 },
  { id: 'Qualified', label: 'Qualified', color: '#2f6fd0', prob: 40 },
  { id: 'Proposal', label: 'Proposal', color: '#eb9b26', prob: 65 },
  { id: 'Negotiation', label: 'Negotiation', color: '#f1632d', prob: 85 },
  { id: 'Won', label: 'Won', color: '#1e9c58', prob: 100 },
];

export const SOURCE_COLORS = {
  Inbound: 'var(--accent)',
  Referral: '#eb9b26',
  Outbound: '#2f6fd0',
  Events: '#6a4ad8',
  Partners: '#1e9c58',
};

export const DASHBOARD_PANELS = [
  { id: 'integrations', label: 'Integrations Tools' },
  { id: 'manageQuotes', label: 'Manage Quotes' },
  { id: 'meetingNotes', label: 'Meeting Notes' },
  { id: 'clientsByCountry', label: 'Clients by country' },
  { id: 'projectDeals', label: 'Project Deals chart' },
  { id: 'meetingSchedule', label: 'Meeting Schedule' },
  { id: 'quarterForecast', label: 'Quarter forecast' },
  { id: 'leadSources', label: 'Lead sources' },
  { id: 'revenueTarget', label: 'Revenue vs target' },
  { id: 'recentActivity', label: 'Recent activity' },
  { id: 'pipelineGlance', label: 'Pipeline at a glance' },
  { id: 'topClients', label: 'Top clients' },
];

export function generateHeatmapData() {
  // Deterministic 52-week × 7-day activity matrix totaling ~1,606 touches
  const cells = [];
  let seed = 4219;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  const start = new Date(2025, 11, 14); // 52 weeks ending Dec 2026
  for (let w = 0; w < 52; w++) {
    for (let d = 0; d < 7; d++) {
      const date = new Date(start);
      date.setDate(start.getDate() + w * 7 + d);
      const isWeekend = d === 0 || d === 6;
      const r = rand();
      let count = 0;
      if (isWeekend) {
        count = r > 0.72 ? Math.floor(r * 5) : 0;
      } else {
        count = Math.floor(r * 11) + (w > 34 ? 2 : 0);
      }
      const level = count === 0 ? 0 : count <= 2 ? 1 : count <= 5 ? 2 : count <= 8 ? 3 : 4;
      cells.push({
        date: date.toISOString().slice(0, 10),
        count,
        level,
      });
    }
  }
  return cells;
}

export function createSeedState() {
  return {
    profile: {
      name: 'Codexr',
      role: 'Workspace owner',
      email: 'hello@fusioncrm.io',
      brand: 'Fusion',
      initials: 'C',
    },
    settings: {
      accent: 'orange',
      theme: 'light',
      density: 'cosy',
      reduceMotion: false,
      currency: 'USD',
      quota: 1200000,
      panels: DASHBOARD_PANELS.reduce((acc, p) => {
        acc[p.id] = true;
        return acc;
      }, {}),
    },
    heroBase: {
      dealsOffset: 1356,
      clientsOffset: 583,
      quotesOffset: 952,
      dealsDelta: '+18%',
      clientsDelta: '-5%',
      quotesDelta: '+12%',
    },
    integrations: [
      { id: 'whatsapp', name: 'WhatsApp Business', unread: 10, connected: true, avgSec: 295, lastMsg: 'Amir Haddad confirmed the enterprise rollout call.' },
      { id: 'telegram', name: 'Telegram Alerts', unread: 8, connected: true, avgSec: 340, lastMsg: 'Pipeline bot: Q-2050 signed by Atlas Capital.' },
      { id: 'discord', name: 'Discord Community', unread: 4, connected: true, avgSec: 420, lastMsg: 'Mazla Studio shared UI feedback in #partner-room.' },
      { id: 'slack', name: 'Slack Workspace', unread: 16, connected: true, avgSec: 368, lastMsg: '#deals-enterprise: Northwind security review cleared.' },
    ],
    monthlyDeals: [
      { month: 'Jun', deals: 148, revenue: 132, target: 125, created: 44, won: 21 },
      { month: 'Jul', deals: 96, revenue: 96, target: 130, created: 38, won: 18 },
      { month: 'Aug', deals: 173, revenue: 147, target: 140, created: 52, won: 27 },
      { month: 'Sept', deals: 230, revenue: 196, target: 150, created: 64, won: 34 },
      { month: 'Oct', deals: 124, revenue: 124, target: 150, created: 46, won: 23 },
      { month: 'Nov', deals: 187, revenue: 178, target: 160, created: 56, won: 31 },
      { month: 'Dec', deals: 141, revenue: 141, target: 160, created: 43, won: 25 },
    ],
    funnel: [
      { stage: 'Visitors', count: 12480 },
      { stage: 'Leads', count: 3120 },
      { stage: 'Qualified', count: 1180 },
      { stage: 'Proposals', count: 420 },
      { stage: 'Won', count: 148 },
    ],
    weeklyVelocity: [
      { day: 'Sun', count: 14 },
      { day: 'Mon', count: 42 },
      { day: 'Tue', count: 52 },
      { day: 'Wed', count: 58 },
      { day: 'Thu', count: 46 },
      { day: 'Fri', count: 32 },
      { day: 'Sat', count: 12 },
    ],
    repRadar: {
      axes: ['Quota', 'Calls', 'Meetings', 'Emails', 'Speed', 'Retention'],
      mila: [96, 88, 79, 92, 85, 91],
      owen: [92, 74, 94, 81, 78, 87],
    },
    heatmap: generateHeatmapData(),
    clients: [
      { id: 'c1', name: 'Atlas Capital', initials: 'AC', tone: 'blue', contact: 'Owen Reed', email: 'owen@atlas.us', country: 'US', tier: 'Enterprise', deals: 18, revenue: 341000, health: 95 },
      { id: 'c2', name: 'Northwind Co.', initials: 'NC', tone: 'amber', contact: 'Jonas Weber', email: 'jonas@northwind.de', country: 'DE', tier: 'Enterprise', deals: 11, revenue: 224500, health: 88 },
      { id: 'c3', name: 'Cedar Finance', initials: 'CF', tone: 'pink', contact: 'Amir Haddad', email: 'amir@cedar.us', country: 'US', tier: 'Enterprise', deals: 12, revenue: 196000, health: 90 },
      { id: 'c4', name: 'Mazla Studio', initials: 'MS', tone: 'pink', contact: 'Mila Hart', email: 'mila@mazla.co', country: 'US', tier: 'Enterprise', deals: 14, revenue: 182000, health: 92 },
      { id: 'c5', name: 'Lumen Health', initials: 'LH', tone: 'amber', contact: 'Ivy Chen', email: 'ivy@lumen.jp', country: 'JP', tier: 'Growth', deals: 9, revenue: 118000, health: 83 },
      { id: 'c6', name: 'Kite Labs', initials: 'KL', tone: 'amber', contact: 'Nadia Khan', email: 'nadia@kitelabs.io', country: 'UK', tier: 'Growth', deals: 7, revenue: 76400, health: 74 },
      { id: 'c7', name: 'Harbor Freight', initials: 'HF', tone: 'pink', contact: 'Theo Blake', email: 'theo@harbor.ca', country: 'CA', tier: 'Growth', deals: 6, revenue: 64800, health: 66 },
      { id: 'c8', name: 'Solaris Energy', initials: 'SE', tone: 'amber', contact: 'Felix Moreau', email: 'felix@solaris.de', country: 'DE', tier: 'Growth', deals: 5, revenue: 58000, health: 61 },
      { id: 'c9', name: 'Verde Market', initials: 'VM', tone: 'green', contact: 'Sara Oliveira', email: 'sara@verde.br', country: 'BR', tier: 'Starter', deals: 4, revenue: 27500, health: 70 },
      { id: 'c10', name: 'Nordic Grid', initials: 'NG', tone: 'lavender', contact: 'Lukas Lind', email: 'lukas@nordicgrid.de', country: 'DE', tier: 'Starter', deals: 2, revenue: 19400, health: 64 },
    ],
    deals: [
      { id: 'd1', title: 'Global Treasury Expansion', client: 'Atlas Capital', value: 185000, stage: 'Negotiation', prob: 85, owner: 'OR', age: '19d', source: 'Referral' },
      { id: 'd2', title: 'Multi-Region CRM Rollout', client: 'Northwind Co.', value: 120000, stage: 'Negotiation', prob: 80, owner: 'JW', age: '24d', source: 'Outbound' },
      { id: 'd3', title: 'Client Data Room Suite', client: 'Cedar Finance', value: 98500, stage: 'Proposal', prob: 65, owner: 'MH', age: '14d', source: 'Referral' },
      { id: 'd4', title: 'Mazla Enterprise Portal', client: 'Mazla Studio', value: 82000, stage: 'Proposal', prob: 70, owner: 'MH', age: '11d', source: 'Inbound' },
      { id: 'd5', title: 'Clinical Analytics Upgrade', client: 'Lumen Health', value: 59000, stage: 'Proposal', prob: 60, owner: 'IC', age: '29d', source: 'Events' },
      { id: 'd6', title: 'Fleet Telemetry API', client: 'Harbor Freight', value: 52400, stage: 'Qualified', prob: 40, owner: 'TB', age: '16d', source: 'Outbound' },
      { id: 'd7', title: 'Mobile SDK Licensing', client: 'Kite Labs', value: 42500, stage: 'Qualified', prob: 45, owner: 'NK', age: '21d', source: 'Inbound' },
      { id: 'd8', title: 'Solaris Grid Dashboard', client: 'Solaris Energy', value: 67500, stage: 'Lead', prob: 25, owner: 'JW', age: '37d', source: 'Events' },
      { id: 'd9', title: 'Verde Commerce Integration', client: 'Verde Market', value: 37700, stage: 'Lead', prob: 20, owner: 'IC', age: '9d', source: 'Partners' },
      { id: 'd10', title: 'Atlas Q4 Security Add-on', client: 'Atlas Capital', value: 61000, stage: 'Won', prob: 100, owner: 'OR', age: 'closed', source: 'Referral' },
      { id: 'd11', title: 'Mazla Design System Retainer', client: 'Mazla Studio', value: 53300, stage: 'Won', prob: 100, owner: 'MH', age: 'closed', source: 'Inbound' },
      { id: 'd12', title: 'Nordic Telemetry Starter', client: 'Nordic Grid', value: 32300, stage: 'Won', prob: 100, owner: 'JW', age: 'closed', source: 'Partners' },
    ],
    projects: [
      { id: 'p1', name: 'Atlas Data Room', client: 'Atlas Capital', category: 'Platform', progress: 100, budget: 91000, lead: 'OR', dueLabel: 'Delivered on time', overdue: false, status: 'Delivered', team: ['OR', 'IC', 'JW'], summary: 'Zero-trust virtual data room with watermarking, audit trails, and SSO.' },
      { id: 'p2', name: 'Northwind CRM', client: 'Northwind Co.', category: 'Platform', progress: 90, budget: 76500, lead: 'JW', dueLabel: '3d left', overdue: false, status: 'In review', team: ['JW', 'LF'], summary: 'Legacy CRM migration covering 42k accounts and automated quote syncing.' },
      { id: 'p3', name: 'Lumen Dashboard', client: 'Lumen Health', category: 'Product', progress: 83, budget: 64000, lead: 'IC', dueLabel: '6d left', overdue: false, status: 'In review', team: ['IC', 'TB'], summary: 'Real-time clinical operations KPI suite with role-based permissions.' },
      { id: 'p4', name: 'Mazla Project', client: 'Mazla Studio', category: 'Product', progress: 72, budget: 48000, lead: 'MH', dueLabel: '11d left', overdue: false, status: 'Active', team: ['MH', 'OR', 'IC'], summary: 'Shared quote templates, client portal, and in-app e-signature workflow.' },
      { id: 'p5', name: 'Verde Storefront', client: 'Verde Market', category: 'Commerce', progress: 58, budget: 27500, lead: 'NK', dueLabel: '15d left', overdue: false, status: 'Active', team: ['NK', 'TB'], summary: 'Headless B2B wholesale ordering portal with tiered pricing tables.' },
      { id: 'p6', name: 'Kite Mobile App', client: 'Kite Labs', category: 'Mobile', progress: 46, budget: 32000, lead: 'NK', dueLabel: '19d left', overdue: false, status: 'Active', team: ['NK', 'MH'], summary: 'Offline-first field sales companion for iOS and Android teams.' },
      { id: 'p7', name: 'Harbor Logistics', client: 'Harbor Freight', category: 'Platform', progress: 38, budget: 54800, lead: 'TB', dueLabel: '24d left', overdue: false, status: 'Active', team: ['TB', 'JW'], summary: 'Dispatch routing board with automated customs document packets.' },
      { id: 'p8', name: 'Solaris Rebrand', client: 'Solaris Energy', category: 'Brand', progress: 25, budget: 38000, lead: 'LF', dueLabel: 'Paused', overdue: false, status: 'On hold', team: ['LF', 'MH'], summary: 'Design language refresh and interactive partner sales microsite.' },
    ],
    quotes: [
      { id: 'Q-2044', client: 'Harbor Freight', project: 'Harbor Logistics', amount: 22000, lines: 1, issued: 'Tue 8 December 2026', validDays: 20, progress: 34, status: 'Draft' },
      { id: 'Q-2049', client: 'Kite Labs', project: 'Kite Mobile App', amount: 26000, lines: 1, issued: 'Mon 7 December 2026', validDays: 13, progress: 55, status: 'Draft' },
      { id: 'Q-2045', client: 'Northwind Co.', project: 'Northwind CRM', amount: 48800, lines: 2, issued: 'Sat 5 December 2026', validDays: 10, progress: 65, status: 'Sent' },
      { id: 'Q-2051', client: 'Mazla Studio', project: 'Mazla Project', amount: 31000, lines: 2, issued: 'Fri 4 December 2026', validDays: 9, progress: 70, status: 'Sent' },
      { id: 'Q-2048', client: 'Lumen Health', project: 'Lumen Dashboard', amount: 29300, lines: 3, issued: 'Wed 2 December 2026', validDays: 6, progress: 80, status: 'Sent' },
      { id: 'Q-2050', client: 'Atlas Capital', project: 'Atlas Data Room', amount: 46500, lines: 3, issued: 'Mon 30 November 2026', validDays: 0, progress: 100, status: 'Accepted' },
      { id: 'Q-2047', client: 'Cedar Finance', project: 'Client Data Room Suite', amount: 30600, lines: 2, issued: 'Fri 27 November 2026', validDays: 0, progress: 100, status: 'Accepted' },
      { id: 'Q-2046', client: 'Solaris Energy', project: 'Solaris Rebrand', amount: 34000, lines: 2, issued: 'Tue 24 November 2026', validDays: -3, progress: 100, status: 'Declined' },
    ],
    tasks: [
      { id: 't1', title: 'Send revised MSA redlines to legal', client: 'Northwind Co.', dueBucket: 'overdue', dueText: 'Yesterday', type: 'Email', priority: 'high', owner: 'JW', done: false },
      { id: 't2', title: 'Confirm Q4 seat count with finance', client: 'Atlas Capital', dueBucket: 'overdue', dueText: '2 days ago', type: 'Call', priority: 'high', owner: 'OR', done: false },
      { id: 't3', title: 'Walk through Mazla quote line items', client: 'Mazla Studio', dueBucket: 'today', dueText: 'Today · 2:00 PM', type: 'Meeting', priority: 'high', owner: 'MH', done: false },
      { id: 't4', title: 'Share SOC 2 Type II letter & security pack', client: 'Cedar Finance', dueBucket: 'today', dueText: 'Today · 4:30 PM', type: 'Email', priority: 'normal', owner: 'MH', done: false },
      { id: 't5', title: 'Review mobile filter UX notes with team', client: 'Kite Labs', dueBucket: 'upcoming', dueText: 'Thu 10 Dec', type: 'Follow-up', priority: 'normal', owner: 'NK', done: false },
      { id: 't6', title: 'Prepare renewal usage deck (400+ sessions)', client: 'Atlas Capital', dueBucket: 'upcoming', dueText: 'Fri 11 Dec', type: 'Admin', priority: 'normal', owner: 'OR', done: false },
      { id: 't7', title: 'Follow up on Harbor Logistics API scope', client: 'Harbor Freight', dueBucket: 'upcoming', dueText: 'Fri 11 Dec', type: 'Call', priority: 'low', owner: 'TB', done: false },
      { id: 't8', title: 'Audit Q4 pipeline weighted forecast', client: 'Internal', dueBucket: 'upcoming', dueText: 'Mon 14 Dec', type: 'Admin', priority: 'normal', owner: 'CX', done: false },
      { id: 't9', title: 'Send signed order form receipt Q-2050', client: 'Atlas Capital', dueBucket: 'today', dueText: 'Completed · 9:40 AM', type: 'Email', priority: 'normal', owner: 'MH', done: true },
      { id: 't10', title: 'Sync kickoff schedule with Lumen lead', client: 'Lumen Health', dueBucket: 'today', dueText: 'Completed · 11:15 AM', type: 'Call', priority: 'low', owner: 'IC', done: true },
    ],
    // Real 7-day calendar week: Sun 6 Dec (0) through Sat 12 Dec (6); Tue 8 Dec is index 2
    meetings: [
      { id: 'm1', title: 'Weekly Sync — Northwind', project: 'Northwind CRM', dayIdx: 1, slot: '8 AM', timeRange: '8 - 9 AM', attendees: ['JW', 'LF'], link: 'https://meet.google.com/fzn-nrth-wnd' },
      { id: 'm2', title: "Upcoming Today's Meeting", project: 'Mazla Project', dayIdx: 2, slot: '10 AM', timeRange: '10 - 11 AM', attendees: ['MH', 'OR', 'IC', 'NK'], link: 'https://meet.google.com/fzn-mzla-prd' },
      { id: 'm3', title: 'Quote walkthrough', project: 'Northwind CRM', dayIdx: 2, slot: '3 PM', timeRange: '3 - 4 PM', attendees: ['JW', 'LF'], link: 'https://meet.google.com/fzn-quot-wlk' },
      { id: 'm4', title: 'Pipeline standup', project: 'Internal', dayIdx: 3, slot: '8 AM', timeRange: '8 - 8:30 AM', attendees: ['CX', 'MH'], link: 'https://meet.google.com/fzn-pipe-std' },
      { id: 'm5', title: 'Design critique', project: 'Kite Mobile App', dayIdx: 3, slot: '12 PM', timeRange: '12 - 1 PM', attendees: ['NK', 'TB'], link: 'https://meet.google.com/fzn-kite-ux' },
      { id: 'm6', title: 'Renewal check-in', project: 'Atlas Data Room', dayIdx: 4, slot: '5 PM', timeRange: '5 - 6 PM', attendees: ['OR', 'MH'], link: 'https://meet.google.com/fzn-atls-rnw' },
      { id: 'm7', title: 'Security architecture Q&A', project: 'Cedar Finance', dayIdx: 5, slot: '10 AM', timeRange: '10 - 11 AM', attendees: ['MH', 'IC'], link: 'https://meet.google.com/fzn-cedr-sec' },
      { id: 'm8', title: 'Q4 Demo Dry Run', project: 'Lumen Dashboard', dayIdx: 6, slot: '12 PM', timeRange: '12 - 1 PM', attendees: ['IC', 'TB'], link: 'https://meet.google.com/fzn-lumn-dmo' },
    ],
    notes: [
      { id: 'n1', title: 'Brainstorming for Product Development', body: 'Three directions for Q1: shared quote templates, a client portal, and in-app signing. Mila to size the portal, Owen to check the signing vendor.', project: 'Mazla Project', tint: 'orange', pinned: true, updated: '2h ago', order: 1 },
      { id: 'n2', title: 'Pricing objection script', body: 'When the buyer anchors on headcount: reframe on recovered hours per rep per week, then show the 90-day payback slide.', project: 'Internal', tint: 'green', pinned: true, updated: '1d ago', order: 2 },
      { id: 'n3', title: 'Northwind migration risks', body: 'Legacy CRM exports lose custom fields. Need a mapping pass before the cutover weekend, otherwise support loses deal history.', project: 'Northwind CRM', tint: 'blue', pinned: false, updated: '5h ago', order: 3 },
      { id: 'n4', title: 'Kite app — what the users said', body: 'Five of six testers missed the filter button. Move it beside search and keep the chips visible on scroll.', project: 'Kite Mobile App', tint: 'purple', pinned: false, updated: '2d ago', order: 4 },
      { id: 'n5', title: 'Renewal talking points', body: 'Atlas uses 11 of 12 seats and opened the data room 400+ times last quarter. Lead the renewal with usage, not discount.', project: 'Atlas Data Room', tint: 'plain', pinned: false, updated: '3d ago', order: 5 },
      { id: 'n6', title: 'Follow-ups after the demo', body: 'Send the security one-pager, the SOC 2 letter, and a trimmed quote without the training line items.', project: 'Verde Storefront', tint: 'orange', pinned: false, updated: '4d ago', order: 6 },
    ],
    activities: [
      { id: 'a1', actor: 'MH', text: 'accepted quote Q-2050', time: '18m ago' },
      { id: 'a2', actor: 'JW', text: 'moved Northwind CRM to In review', time: '2h ago' },
      { id: 'a3', actor: 'NK', text: 'added 3 notes to Kite Mobile App', time: '4h ago' },
      { id: 'a4', actor: 'OR', text: 'booked a renewal call with Atlas Capital', time: '7h ago' },
    ],
    notifications: [
      { id: 'nt1', title: 'Quote Q-2050 accepted', detail: 'Atlas Capital signed for $46,500', time: '18m ago', unread: true },
      { id: 'nt2', title: 'Upcoming meeting in 45m', detail: 'Mazla Project · 10 - 11 AM on Google Meet', time: '40m ago', unread: true },
      { id: 'nt3', title: 'Deal moved to Negotiation', detail: 'Northwind Co. ($120,000) updated by Jonas Weber', time: '2h ago', unread: true },
      { id: 'nt4', title: '2 tasks overdue', detail: 'Northwind MSA redlines & Atlas seat count', time: '5h ago', unread: false },
    ],
  };
}
