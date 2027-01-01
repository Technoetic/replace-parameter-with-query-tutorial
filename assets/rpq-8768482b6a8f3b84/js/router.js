import { next } from './ui.js';
import { hasUnstoredDraft } from './draft.js';

export function route(url) {
  const args = url.searchParams;
  const view = args.get('view') ?? 'lab';
  if (['view','mode','q'].some(key => args.getAll(key).length > 1)) return null;
  const mode = args.get('mode');
  const q = args.get('q');
  if (view === 'lab' && !args.has('q') && (mode === null || ['before','after'].includes(mode))) return { view, mode };
  if (mode !== null) return null;
  if (view === 'quiz' && (q === null || /^[1-4]$/.test(q))) return { view, index: Number(q || 1) - 1 };
  if (['code', 'guide'].includes(view) && !args.has('q')) return { view };
  return null;
}

export class Router {
  #turn = 0;

  constructor(root, screens, update) {
    this.root = root;
    this.screens = screens;
    this.update = update;
  }

  start() {
    const initial = new URL(location.href);
    const base = new URL('./', initial);
    if (initial.searchParams.has('_release')) {
      initial.searchParams.delete('_release');
      history.replaceState(null, '', initial);
    }
    history.scrollRestoration = 'manual';
    document.addEventListener('click', event => {
      const link = event.target.closest('a[data-route]');
      if (!link || event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey ||
          event.shiftKey || event.altKey || link.target || link.hasAttribute('download')) return;
      const url = new URL(link.href);
      if (url.origin !== base.origin || url.pathname !== base.pathname || url.hash) return;
      event.preventDefault();
      this.go(url, 'push');
    });
    addEventListener('popstate', () => this.go(new URL(location.href), 'pop'));
    const check = () => { if (document.visibilityState === 'visible') this.update.check(); };
    document.addEventListener('visibilitychange', check);
    addEventListener('pageshow', event => {
      // A restored document may predate the learner's latest answer in this same tab.
      if (event.persisted) this.draw(new URL(location.href));
      check();
    });
    addEventListener('beforeunload', event => {
      if (hasUnstoredDraft()) { event.preventDefault(); event.returnValue = true; }
    });
    this.draw(initial);
  }

  async go(url, kind) {
    const turn = ++this.#turn;
    const release = await this.update.due();
    if (turn !== this.#turn) return;
    if (release && !hasUnstoredDraft()) {
      url.searchParams.set('_release', release);
      if (kind === 'pop') location.replace(url);
      else location.assign(url);
      return;
    }
    if (kind === 'push' && url.href !== location.href) history.pushState(null, '', url);
    this.draw(url);
  }

  draw(url) {
    const match = route(url);
    this.root.replaceChildren();
    const screen = match ? new this.screens[match.view]() : null;
    for (const link of document.querySelectorAll('nav [data-route], .guide-link')) {
      if (link.dataset.route === match?.view) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    }
    try {
      if (screen) screen.render(this.root, match);
      else this.root.innerHTML = '<section class="wrap intro"><h1>해당 상영관을 찾을 수 없습니다.</h1>' + next('요금 실험으로', 'lab') + '</section>';
      document.title = (screen?.title ?? '페이지를 찾을 수 없습니다') + ' · 리팩토링 극장';
    } catch (error) {
      console.error(error);
      document.title = '실습 오류 · 리팩토링 극장';
      this.root.innerHTML = '<section class="wrap intro" role="alert"><h1>실습을 열지 못했습니다.</h1><button class="primary">다시 시도</button></section>';
      this.root.querySelector('button').onclick = () => this.draw(new URL(location.href));
    }
    this.root.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }
}
