'use strict';

/**
 * StadiumMind server.
 *
 * Endpoints:
 *   GET/HEAD  *            static prototype from /public
 *   GET       /api/health   { mode: 'genai'|'fallback' } — no model call made
 *   GET       /api/venues   venue configs (proves the venue-agnostic architecture)
 *   POST      /api/chat     real Gen AI reply when ANTHROPIC_API_KEY is set,
 *                           safe rule-based fallback otherwise
 *   GET       /api/alerts   recent organizer-submitted incident reports
 *   POST      /api/alerts   organizer submits a new incident report
 *
 * No external dependencies — uses only Node's built-in http/fetch/zlib so
 * the repo stays small and `node server.js` just works with zero install.
 */

const http = require('http');
const path = require('path');

const { fallbackReply, sanitizeInput, isSupportedLang } = require('./lib/intents');
const { callGenAI } = require('./lib/genai');
const { RateLimiter } = require('./lib/rate-limiter');
const { serveStatic } = require('./lib/static-server');
const { loadVenues } = require('./lib/venues');
const { AlertStore } = require('./lib/alerts-store');

const PORT = process.env.PORT || 3000;
const PUBLIC_DIR = path.join(__dirname, 'public');
const ANTHROPIC_API_KEY = process.env.ANTHROPIC_API_KEY || '';
const MODEL = process.env.ANTHROPIC_MODEL || 'claude-sonnet-4-6';
const MAX_CHAT_BODY = 4096; // bytes
const MAX_ALERT_BODY = 2048; // bytes

const chatLimiter = new RateLimiter({ windowMs: 60_000, max: 20 });
const alertLimiter = new RateLimiter({ windowMs: 60_000, max: 30 });
const alertStore = new AlertStore();

let venuesConfig;
try {
  venuesConfig = loadVenues();
} catch (err) {
  // Fail fast and loud at startup rather than serving a broken /api/venues silently.
  console.error('Failed to load venue config:', err.message);
  venuesConfig = { default: null, venues: [] };
}

function securityHeaders(res) {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'no-referrer');
  res.setHeader('Strict-Transport-Security', 'max-age=63072000; includeSubDomains');
  res.setHeader(
    'Content-Security-Policy',
    "default-src 'self'; style-src 'self' https://fonts.googleapis.com 'unsafe-inline'; " +
      "font-src https://fonts.gstatic.com; script-src 'self'; connect-src 'self';"
  );
}

function sendJSON(res, status, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(body),
    'Cache-Control': 'no-store',
  });
  res.end(body);
}

/** Reads and JSON-parses a request body, enforcing a byte-size cap. */
function readJsonBody(req, maxBytes) {
  return new Promise((resolve, reject) => {
    let raw = '';
    let received = 0;
    let tooLarge = false;
    req.on('data', (chunk) => {
      if (tooLarge) return; // keep draining so the client isn't reset mid-write
      received += chunk.length;
      if (received > maxBytes) {
        tooLarge = true;
        return;
      }
      raw += chunk;
    });
    req.on('end', () => {
      if (tooLarge) {
        reject(new Error('Payload too large'));
        return;
      }
      try {
        resolve(raw ? JSON.parse(raw) : {});
      } catch {
        reject(new Error('Invalid JSON body'));
      }
    });
    req.on('error', reject);
  });
}

async function handleChat(req, res) {
  const ip = req.socket.remoteAddress || 'unknown';
  if (chatLimiter.hit(ip)) {
    return sendJSON(res, 429, { error: 'Too many requests, please slow down.' });
  }

  let body;
  try {
    body = await readJsonBody(req, MAX_CHAT_BODY);
  } catch (err) {
    if (err.message === 'Payload too large') return sendJSON(res, 413, { error: err.message });
    return sendJSON(res, 400, { error: 'Invalid JSON body.' });
  }

  const message = sanitizeInput(body.message);
  const requestedLang = typeof body.lang === 'string' ? body.lang : 'en';

  if (!message) {
    return sendJSON(res, 400, { error: 'Message is required.' });
  }
  // Reject unsupported/malicious lang values outright rather than silently
  // coercing them — this value flows directly into the Gen AI system prompt.
  if (!isSupportedLang(requestedLang)) {
    return sendJSON(res, 400, { error: `Unsupported language: ${requestedLang}` });
  }

  if (ANTHROPIC_API_KEY) {
    try {
      const reply = await callGenAI({ apiKey: ANTHROPIC_API_KEY, message, lang: requestedLang, model: MODEL });
      return sendJSON(res, 200, { reply, source: 'genai' });
    } catch (err) {
      console.error('Gen AI call failed, using fallback:', err.message);
    }
  }

  const { reply } = fallbackReply(message, requestedLang);
  sendJSON(res, 200, { reply, source: 'fallback' });
}

function handleHealth(req, res) {
  // Reports which mode chat will run in WITHOUT spending a model call —
  // the UI uses this on load instead of priming with a throwaway "hello".
  sendJSON(res, 200, { mode: ANTHROPIC_API_KEY ? 'genai' : 'fallback' });
}

function handleVenues(req, res) {
  sendJSON(res, 200, venuesConfig);
}

async function handleAlerts(req, res) {
  if (req.method === 'GET') {
    return sendJSON(res, 200, { alerts: alertStore.list() });
  }

  const ip = req.socket.remoteAddress || 'unknown';
  if (alertLimiter.hit(ip)) {
    return sendJSON(res, 429, { error: 'Too many requests, please slow down.' });
  }

  let body;
  try {
    body = await readJsonBody(req, MAX_ALERT_BODY);
  } catch (err) {
    if (err.message === 'Payload too large') return sendJSON(res, 413, { error: err.message });
    return sendJSON(res, 400, { error: 'Invalid JSON body.' });
  }

  const result = alertStore.add(body);
  if (!result.ok) {
    return sendJSON(res, 400, { error: result.error });
  }
  sendJSON(res, 201, { alert: result.alert });
}

const server = http.createServer((req, res) => {
  securityHeaders(res);
  const url = req.url.split('?')[0];

  if (req.method === 'POST' && url === '/api/chat') return handleChat(req, res);
  if (req.method === 'GET' && url === '/api/health') return handleHealth(req, res);
  if (req.method === 'GET' && url === '/api/venues') return handleVenues(req, res);
  if ((req.method === 'GET' || req.method === 'POST') && url === '/api/alerts') return handleAlerts(req, res);

  if (req.method === 'GET' || req.method === 'HEAD') return serveStatic(req, res, PUBLIC_DIR);

  res.writeHead(405, { 'Content-Type': 'text/plain' });
  res.end('Method not allowed');
});

if (require.main === module) {
  const listener = server.listen(PORT, () => {
    console.log(`StadiumMind running at http://localhost:${PORT}`);
    console.log(
      ANTHROPIC_API_KEY
        ? 'Gen AI mode: LIVE (ANTHROPIC_API_KEY detected)'
        : 'Gen AI mode: FALLBACK (set ANTHROPIC_API_KEY to enable live model calls)'
    );
  });

  // Graceful shutdown: stop accepting new connections, let in-flight
  // requests finish, and free the rate limiters' background sweep timers
  // instead of relying on the process to be killed abruptly.
  function shutdown(signal) {
    console.log(`\n${signal} received, shutting down gracefully...`);
    chatLimiter.stop();
    alertLimiter.stop();
    listener.close(() => {
      console.log('Server closed.');
      process.exit(0);
    });
    // Failsafe in case a connection never drains.
    setTimeout(() => process.exit(1), 5000).unref();
  }
  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));

  // Never let one bad request or a missed promise rejection crash the whole
  // process silently — log it with full context so it's debuggable.
  process.on('uncaughtException', (err) => {
    console.error('Uncaught exception:', err);
  });
  process.on('unhandledRejection', (reason) => {
    console.error('Unhandled promise rejection:', reason);
  });
}

module.exports = { server, chatLimiter, alertLimiter, alertStore, venuesConfig };
