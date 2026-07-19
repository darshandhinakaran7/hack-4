'use strict';

/**
 * Small fixed-window rate limiter keyed by an arbitrary string (usually IP).
 * Periodically sweeps expired entries so long-running processes don't
 * accumulate an ever-growing Map of stale clients — the previous inline
 * version in server.js never freed entries, which is a slow memory leak
 * under sustained traffic.
 */
class RateLimiter {
  /**
   * @param {object} opts
   * @param {number} opts.windowMs Window size in ms.
   * @param {number} opts.max Max requests allowed per window.
   * @param {number} [opts.sweepMs] How often to sweep expired entries.
   */
  constructor({ windowMs, max, sweepMs } = {}) {
    this.windowMs = windowMs || 60_000;
    this.max = max || 20;
    this.hits = new Map();
    const interval = sweepMs || this.windowMs;
    this.sweepTimer = setInterval(() => this.sweep(), interval);
    // Don't let the sweep timer keep the process (or tests) alive.
    if (typeof this.sweepTimer.unref === 'function') this.sweepTimer.unref();
  }

  /** Returns true if the given key has exceeded its request budget. */
  hit(key, now = Date.now()) {
    const entry = this.hits.get(key) || { count: 0, reset: now + this.windowMs };
    if (now > entry.reset) {
      entry.count = 0;
      entry.reset = now + this.windowMs;
    }
    entry.count += 1;
    this.hits.set(key, entry);
    return entry.count > this.max;
  }

  /** Removes entries whose window has already expired. */
  sweep(now = Date.now()) {
    for (const [key, entry] of this.hits) {
      if (now > entry.reset) this.hits.delete(key);
    }
  }

  /** Current tracked-key count — mainly for tests/inspection. */
  size() {
    return this.hits.size;
  }

  stop() {
    clearInterval(this.sweepTimer);
  }
}

module.exports = { RateLimiter };
