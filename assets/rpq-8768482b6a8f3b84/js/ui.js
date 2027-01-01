const icons = {
  screen: '<rect x="2.5" y="4" width="19" height="13" rx="2"/><path d="m9 21 3-4 3 4M10 8l4 2.5-4 2.5z"/>',
  code: '<path d="m7 7-5 5 5 5m10-10 5 5-5 5M14 4l-4 16"/>',
  quiz: '<circle cx="12" cy="12" r="9"/><path d="m8 12 2.8 2.8L16.5 9"/>',
  book: '<path d="M12 6C9 4 5 4 2 5v14c3-1 7-1 10 1 3-2 7-2 10-1V5c-3-1-7-1-10 1Zm0 0v14"/>',
  external: '<path d="M5 19 19 5M6 5h13v13"/>',
  ticket: '<path d="M3 5h18v4a3 3 0 0 0 0 6v4H3v-4a3 3 0 0 0 0-6V5Zm12 0v2m0 4v2m0 4v2"/>',
  reset: '<path d="M4 10a8 8 0 1 1 1 7M4 4v6h6"/>',
  flow: '<rect x="2.5" y="2.5" width="7" height="7" rx="1.4"/><rect x="14.5" y="14.5" width="7" height="7" rx="1.4"/><path d="M6 10v5q0 3 3 3h5M10 6h5q3 0 3 3v1m-2-1 2 2 2-2"/>',
  minus: '<path d="M5 12h14"/>',
  plus: '<path d="M5 12h14m-7-7v14"/>',
  check: '<path d="m5 12 4 4L19 6"/>',
  arrow: '<path d="M3 12h17m-6-6 6 6-6 6"/>',
  back: '<path d="M21 12H4m6-6-6 6 6 6"/>',
  warning: '<path d="M10.2 4.1a2.1 2.1 0 0 1 3.6 0l8 14a2 2 0 0 1-1.8 3H4a2 2 0 0 1-1.8-3l8-14ZM12 9v5m0 3v.1"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/>',
  receipt: '<path d="M5 3v18l3.5-2 3.5 2 3.5-2 3.5 2V3l-3.5 2L12 3 8.5 5 5 3Zm4 6h6m-6 4h6"/>',
  monitor: '<rect x="2" y="3.5" width="20" height="14.5" rx="2"/><path d="M8 21h8m-4 0v-3M2 8h20M5.5 5.8h.1m2.3 0H8"/>',
  bulb: '<path d="M9 17c0-3-4-4-4-9a7 7 0 0 1 14 0c0 5-4 6-4 9H9Zm1 4h4m-4-12 2 2 2-2m-2 2v6"/>',
  play: '<path fill="currentColor" d="m6 4 13 8-13 8z"/>',
  spark: '<path d="M9 3c0 5-2 8-7 9 5 1 7 4 7 9 1-5 3-8 8-9-5-1-7-4-8-9Zm10-1v6m-3-3h6"/>',
  chevron: '<path d="m9 5 7 7-7 7"/>',
  dot: '<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5m0-9v.2"/>',
  close: '<path d="m6 6 12 12m0-12L6 18"/>',
  keyboard: '<rect x="1.5" y="5" width="21" height="14" rx="2"/><path d="M5 9h.1M9 9h.1M13 9h.1M17 9h.1M5 12h.1M9 12h.1M13 12h.1M17 12h.1M8 15h8"/>'
};
export function icon(name) {
  return '<svg aria-hidden="true" class="icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + icons[name] + '</svg>';
}
export function head(label, title, copy) {
  return `<header class="subhead"><span class="eyebrow">${label}</span><h1>${title}</h1><p>${copy}</p></header>`;
}
export function next(label, view) {
  return `<a data-route="${view}" href="${view === 'lab' ? './' : '?view=' + view}" class="primary">${label}${icon('arrow')}</a>`;
}
export function back(label, view) {
  return `<a data-route="${view}" href="${view === 'lab' ? './' : '?view=' + view}" class="plain">${icon('back')}${label}</a>`;
}
export const escapeHtml = text => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
