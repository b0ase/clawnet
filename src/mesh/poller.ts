/** Simple interval poller with message deduplication */
export class Poller {
  private interval: ReturnType<typeof setInterval> | null = null;
  private seen = new Set<string>();
  private maxSeen = 10_000;

  constructor(
    private fn: () => Promise<void>,
    private intervalMs: number,
  ) {}

  start(): void {
    if (this.interval) return;
    this.interval = setInterval(() => {
      this.fn().catch(() => {
        // Swallow polling errors — mesh handles reconnection
      });
    }, this.intervalMs);
    // Run immediately on start
    this.fn().catch(() => {});
  }

  stop(): void {
    if (this.interval) {
      clearInterval(this.interval);
      this.interval = null;
    }
  }

  get running(): boolean {
    return this.interval !== null;
  }

  /** Check if a message ID has been seen before. Returns true if new. */
  dedupe(id: string): boolean {
    if (this.seen.has(id)) return false;
    this.seen.add(id);
    // Prevent unbounded growth
    if (this.seen.size > this.maxSeen) {
      const toDelete = Array.from(this.seen).slice(0, this.maxSeen / 2);
      for (const key of toDelete) this.seen.delete(key);
    }
    return true;
  }

  /** Clear dedup cache */
  clearSeen(): void {
    this.seen.clear();
  }
}
