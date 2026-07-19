'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { RateLimiter } = require('../lib/rate-limiter');

test('RateLimiter: allows requests under the max', () => {
  const rl = new RateLimiter({ windowMs: 1000, max: 3 });
  assert.equal(rl.hit('ip1'), false);
  assert.equal(rl.hit('ip1'), false);
  assert.equal(rl.hit('ip1'), false);
  rl.stop();
});

test('RateLimiter: blocks requests over the max within the window', () => {
  const rl = new RateLimiter({ windowMs: 1000, max: 2 });
  assert.equal(rl.hit('ip1'), false);
  assert.equal(rl.hit('ip1'), false);
  assert.equal(rl.hit('ip1'), true);
  rl.stop();
});

test('RateLimiter: resets after the window elapses', () => {
  const rl = new RateLimiter({ windowMs: 1000, max: 1 });
  const t0 = 1000;
  assert.equal(rl.hit('ip1', t0), false);
  assert.equal(rl.hit('ip1', t0 + 10), true); // still in window
  assert.equal(rl.hit('ip1', t0 + 1500), false); // window has rolled over
  rl.stop();
});

test('RateLimiter: tracks keys independently', () => {
  const rl = new RateLimiter({ windowMs: 1000, max: 1 });
  assert.equal(rl.hit('ip1'), false);
  assert.equal(rl.hit('ip2'), false);
  assert.equal(rl.hit('ip1'), true);
  assert.equal(rl.hit('ip2'), true);
  rl.stop();
});

test('RateLimiter: sweep removes expired entries so memory does not grow unbounded', () => {
  const rl = new RateLimiter({ windowMs: 100, max: 5 });
  const t0 = 10_000;
  rl.hit('a', t0);
  rl.hit('b', t0);
  rl.hit('c', t0);
  assert.equal(rl.size(), 3);
  rl.sweep(t0 + 500); // well past the 100ms window for all three
  assert.equal(rl.size(), 0);
  rl.stop();
});

test('RateLimiter: stop() clears the sweep interval without throwing', () => {
  const rl = new RateLimiter({ windowMs: 1000, max: 5 });
  assert.doesNotThrow(() => rl.stop());
});
