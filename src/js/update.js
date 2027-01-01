export class Update {
  #sequence = 0;

  constructor(api, current, notify) {
    this.api = api;
    this.current = current;
    this.latest = current;
    this.notify = notify;
  }

  async check() {
    const sequence = ++this.#sequence;
    try {
      const id = await this.api.version();
      if (sequence !== this.#sequence) return;
      this.latest = id;
      this.notify(id !== this.current);
    } catch { /* Local lessons keep working when the version service is unavailable. */ }
  }

  async due() {
    await Promise.race([this.check(), new Promise(done => setTimeout(done, 285))]);
    return this.latest === this.current ? null : this.latest;
  }
}
