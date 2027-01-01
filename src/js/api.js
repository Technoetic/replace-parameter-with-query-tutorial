export class Api {
  async version() {
    const target = new URL('./version.json', location.href);
    target.searchParams.set('check', String(Date.now()));
    const response = await fetch(target, { cache: 'no-store', signal: AbortSignal.timeout(5000) });
    if (!response.ok) throw new Error('Version request failed');
    const { buildId } = await response.json();
    if (!/^rpq-[a-f0-9]{16}$/.test(buildId)) throw new Error('Invalid version');
    return buildId;
  }
}
