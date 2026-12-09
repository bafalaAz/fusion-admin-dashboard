/* ==========================================================================
   Inline SVG Icons, Brand Mark, Circular Country Flags & Integration Badges
   ========================================================================== */

export function brandMark() {
  return `
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M5 6.5H19L12.6 12.2H18.5L6.5 19.5L10.4 13.1H5L11.4 6.5" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>
  `;
}

const ICONS = {
  search: `<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>`,
  bell: `<path d="M18 8a6 6 0 1 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/>`,
  settings: `<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h.08a1.65 1.65 0 0 0 .92-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v.08a1.65 1.65 0 0 0 1.51.92H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>`,
  plus: `<path d="M12 5v14M5 12h14"/>`,
  arrowUpRight: `<path d="M7 17 17 7M8 7h9v9"/>`,
  arrowLeft: `<path d="M19 12H5M12 19l-7-7 7-7"/>`,
  arrowRight: `<path d="M5 12h14M12 5l7 7-7 7"/>`,
  chevronDown: `<path d="m6 9 6 6 6-6"/>`,
  chevronLeft: `<path d="m15 18-6-6 6-6"/>`,
  chevronRight: `<path d="m9 18 6-6-6-6"/>`,
  x: `<path d="M18 6 6 18M6 6l12 12"/>`,
  check: `<path d="M20 6 9 17l-5-5"/>`,
  clock: `<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>`,
  calendar: `<rect x="3" y="4" width="18" height="18" rx="3"/><path d="M16 2v4M8 2v4M3 10h18"/>`,
  users: `<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>`,
  user: `<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>`,
  folder: `<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7z"/>`,
  fileText: `<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M16 13H8M16 17H8M10 9H8"/>`,
  target: `<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5"/>`,
  trendingUp: `<path d="m22 7-8.5 8.5-5-5L2 17"/><path d="M16 7h6v6"/>`,
  upload: `<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m17 8-5-5-5 5M12 3v12"/>`,
  download: `<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5M12 15V3"/>`,
  copy: `<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>`,
  send: `<path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/>`,
  trash: `<path d="M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>`,
  pin: `<path d="m12 17 0 5"/><path d="M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16h14v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z"/>`,
  grid: `<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>`,
  list: `<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>`,
  video: `<rect x="2" y="6" width="14" height="12" rx="2.5"/><path d="m22 8-6 4 6 4V8z"/>`,
  more: `<circle cx="5" cy="12" r="1.5" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.5" fill="currentColor" stroke="none"/><circle cx="19" cy="12" r="1.5" fill="currentColor" stroke="none"/>`,
  sparkles: `<path d="m12 3 1.9 5.8L20 11l-6.1 2.2L12 19l-1.9-5.8L4 11l6.1-2.2z"/><path d="M5 3v4M3 5h4M19 17v4M17 19h4"/>`,
  logOut: `<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5M21 12H9"/>`,
  moon: `<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>`,
  sun: `<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/>`,
  refresh: `<path d="M21 12a9 9 0 1 1-2.64-6.36L21 8"/><path d="M21 3v5h-5"/>`,
  edit: `<path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 1 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>`,
  link: `<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>`,
  home: `<path d="m3 10 9-7 9 7v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M9 22V12h6v10"/>`,
  barChart: `<path d="M12 20V10M18 20V4M6 20v-4"/>`,
  smartphone: `<rect x="5" y="2" width="14" height="20" rx="3"/><path d="M12 18h.01"/>`,
  share: `<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.59 13.51 6.83 3.98M15.41 6.51l-6.82 3.98"/>`,
};

export function icon(name, size = 16, extraClass = '') {
  const path = ICONS[name] || ICONS.sparkles;
  return `<svg class="${extraClass}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${path}</svg>`;
}

export function countryFlag(code, size = 22) {
  const id = `flg-${code}-${Math.random().toString(36).slice(2, 7)}`;
  let inner = '';
  switch (code) {
    case 'US':
      inner = `
        <rect width="24" height="24" fill="#fff"/>
        <rect y="0" width="24" height="2.4" fill="#d63638"/>
        <rect y="4.8" width="24" height="2.4" fill="#d63638"/>
        <rect y="9.6" width="24" height="2.4" fill="#d63638"/>
        <rect y="14.4" width="24" height="2.4" fill="#d63638"/>
        <rect y="19.2" width="24" height="2.4" fill="#d63638"/>
        <rect width="12" height="12" fill="#234890"/>
        <circle cx="3.5" cy="3.5" r="0.9" fill="#fff"/><circle cx="7" cy="3.5" r="0.9" fill="#fff"/><circle cx="10" cy="3.5" r="0.9" fill="#fff"/>
        <circle cx="5.2" cy="6.2" r="0.9" fill="#fff"/><circle cx="8.5" cy="6.2" r="0.9" fill="#fff"/>
        <circle cx="3.5" cy="9" r="0.9" fill="#fff"/><circle cx="7" cy="9" r="0.9" fill="#fff"/><circle cx="10" cy="9" r="0.9" fill="#fff"/>
      `;
      break;
    case 'DE':
      inner = `
        <rect y="0" width="24" height="8" fill="#1b1b1b"/>
        <rect y="8" width="24" height="8" fill="#dc2626"/>
        <rect y="16" width="24" height="8" fill="#f5b82e"/>
      `;
      break;
    case 'JP':
      inner = `
        <rect width="24" height="24" fill="#ffffff"/>
        <circle cx="12" cy="12" r="5.5" fill="#d92b43"/>
      `;
      break;
    case 'UK':
      inner = `
        <rect width="24" height="24" fill="#1e3a8a"/>
        <path d="M0 0 L24 24 M24 0 L0 24" stroke="#fff" stroke-width="4"/>
        <path d="M0 0 L24 24 M24 0 L0 24" stroke="#dc2626" stroke-width="1.8"/>
        <path d="M12 0 V24 M0 12 H24" stroke="#fff" stroke-width="5.6"/>
        <path d="M12 0 V24 M0 12 H24" stroke="#dc2626" stroke-width="3.2"/>
      `;
      break;
    case 'BR':
      inner = `
        <rect width="24" height="24" fill="#19964b"/>
        <polygon points="12,3 21,12 12,21 3,12" fill="#f6c728"/>
        <circle cx="12" cy="12" r="4.2" fill="#21469c"/>
        <path d="M8.5 11.4 Q12 10 15.5 12.2" stroke="#fff" stroke-width="1.1" fill="none"/>
      `;
      break;
    case 'CA':
      inner = `
        <rect width="24" height="24" fill="#fff"/>
        <rect x="0" width="6.5" height="24" fill="#d92b3a"/>
        <rect x="17.5" width="6.5" height="24" fill="#d92b3a"/>
        <path d="M12 6.5 L13.4 10 L16 9.5 L14.3 12 L15.5 13.5 L12.7 13.5 L12.7 17 L11.3 17 L11.3 13.5 L8.5 13.5 L9.7 12 L8 9.5 L10.6 10 Z" fill="#d92b3a"/>
      `;
      break;
    default:
      inner = `<rect width="24" height="24" fill="#e5e7eb"/><circle cx="12" cy="12" r="5" fill="#9ca3af"/>`;
  }
  return `
    <svg width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true" style="border-radius:50%;flex-shrink:0;box-shadow:inset 0 0 0 1px rgba(0,0,0,0.08)">
      <defs><clipPath id="${id}"><circle cx="12" cy="12" r="12"/></clipPath></defs>
      <g clip-path="url(#${id})">${inner}</g>
    </svg>
  `;
}

export function integrationLogo(id, size = 20) {
  switch (id) {
    case 'whatsapp':
      return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="10" fill="#25D366"/><path d="M9.4 8.5c-.2-.4-.5-.4-.8-.4-.3 0-.6.1-.9.4-.3.3-1.1 1.1-1.1 2.6 0 1.5 1.1 3 1.3 3.2.2.2 2.1 3.3 5.2 4.5 2.5 1 3.1.8 3.6.7.6-.1 1.8-.7 2-1.4.3-.7.3-1.3.2-1.4-.1-.1-.3-.2-.7-.4s-1.8-.9-2.1-1c-.3-.1-.5-.1-.7.2-.2.3-.8 1-.9 1.2-.2.2-.3.2-.7.1-.3-.2-1.4-.5-2.6-1.6-1-.9-1.6-1.9-1.8-2.3-.2-.3 0-.5.1-.7.2-.1.3-.4.5-.5.2-.2.2-.3.3-.5.1-.2 0-.4 0-.6-.1-.2-.6-1.6-.9-2.1z" fill="#fff"/></svg>`;
    case 'telegram':
      return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="10" fill="#24A1DE"/><path d="M16.8 7.8 6.4 11.9c-.7.3-.7.7-.1.9l2.7.8 6.2-3.9c.3-.2.6-.1.3.1l-5 4.5-.2 2.8c.3 0 .4-.1.6-.3l1.3-1.3 2.7 2c.5.3.9.1 1-.5l1.8-8.4c.2-.7-.3-1-.9-.8z" fill="#fff"/></svg>`;
    case 'discord':
      return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="10" fill="#5865F2"/><path d="M15.9 9.1a8.8 8.8 0 0 0-2.2-.7l-.3.6a8 8 0 0 0-2.8 0l-.3-.6a8.8 8.8 0 0 0-2.2.7C6.8 11 6.4 13 6.6 14.9a9 9 0 0 0 2.7 1.4l.6-.9a5.8 5.8 0 0 1-.9-.4l.2-.2a6.4 6.4 0 0 0 5.6 0l.2.2c-.3.2-.6.3-.9.4l.6.9a9 9 0 0 0 2.7-1.4c.2-2.2-.4-4.1-1.5-5.8zM10.1 13.7c-.5 0-.9-.5-.9-1s.4-1 .9-1 .9.5.9 1-.4 1-.9 1zm3.8 0c-.5 0-.9-.5-.9-1s.4-1 .9-1 .9.5.9 1-.4 1-.9 1z" fill="#fff"/></svg>`;
    case 'slack':
      return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none"><rect x="3" y="10" width="6" height="2.6" rx="1.3" fill="#E01E5A"/><rect x="10" y="3" width="2.6" height="6" rx="1.3" fill="#36C5F0"/><rect x="15" y="11.4" width="6" height="2.6" rx="1.3" fill="#2EB67D"/><rect x="11.4" y="15" width="2.6" height="6" rx="1.3" fill="#ECB22E"/><circle cx="7.7" cy="7.7" r="1.4" fill="#36C5F0"/><circle cx="16.3" cy="7.7" r="1.4" fill="#2EB67D"/><circle cx="16.3" cy="16.3" r="1.4" fill="#ECB22E"/><circle cx="7.7" cy="16.3" r="1.4" fill="#E01E5A"/></svg>`;
    default:
      return icon('sparkles', size);
  }
}
