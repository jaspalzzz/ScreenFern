/** Counts recorded time, leaving out pauses. */
export class Stopwatch {
  private total = 0;
  private since: number | null = null;

  constructor(private readonly now: () => number = () => performance.now()) {}

  start() {
    this.since ??= this.now();
  }

  pause() {
    this.total = this.elapsedMs;
    this.since = null;
  }

  get elapsedMs(): number {
    return this.total + (this.since === null ? 0 : this.now() - this.since);
  }
}
