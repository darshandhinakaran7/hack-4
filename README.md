# StadiumMind

**PromptWars · Challenge 04 · Smart Stadiums & Tournament Operations**

[![CI](https://github.com/OWNER/REPO/actions/workflows/ci.yml/badge.svg)](https://github.com/OWNER/REPO/actions/workflows/ci.yml)

One GenAI layer serving three audiences at any World Cup host stadium:
- **Fans** — a multilingual concierge for gates, food, restrooms, accessibility, and transport.
- **Organizers** — a live crowd-density dashboard, an incident-reporting feed, and sustainability metrics.
- **Every venue** — the same build runs at any stadium by swapping one JSON config, no rebuild.

> Replace `OWNER/REPO` in the badge URL above once pushed to GitHub.

## Run it

```bash
npm start
# open http://localhost:3000
```

No `npm install` required to run the app — the server uses only Node's
built-in `http`, `fetch`, `zlib`, and `crypto` modules, so the repo has zero
runtime dependencies and starts instantly. (`eslint` is an optional
`devDependency` for local linting only — see `npm run lint`.)

## Gen AI integration (required for this challenge)

The Fan Assistant chat calls the real Anthropic Messages API
(`lib/genai.js` → `callGenAI`), not a canned script:

1. Copy `.env.example` to `.env` and set `ANTHROPIC_API_KEY`.
2. Restart the server. `GET /api/health` and the chat header will report
   **"Gen AI: live"**.
3. Every free-text message and quick-ask chip is sent to `POST /api/chat`,
   which forwards it to the model with a scoped, venue-aware system prompt
   (stadium topics only, replies under 40 words, in the selected language).

**Without a key**, the same endpoint transparently falls back to a tested
rule-based responder (`lib/intents.js`) so the demo still works end-to-end —
the UI honestly reports **"Gen AI: fallback mode"** rather than faking a
live call. If a live call fails at runtime (timeout, rate limit, outage),
the server catches it and falls back automatically per-request.

## Deploying on Vercel

This repo is set up to deploy on Vercel with **no build step and no config
beyond what's already committed**:

1. Push to GitHub, then import the repo in Vercel (or run `vercel --prod`
   from the project root with the Vercel CLI).
2. In the Vercel project's **Settings → Environment Variables**, add
   `ANTHROPIC_API_KEY` (and optionally `ANTHROPIC_MODEL`) to enable live
   Gen AI replies — same as running locally.
3. Deploy. Vercel auto-detects each file in `/api` as its own serverless
   function (`api/chat.js` → `POST /api/chat`, etc.) and serves everything
   in `/public` as static output, per `vercel.json`.

**Why the project has two "entry points":** `server.js` is a single
long-running Node process for local dev (`npm start`) — it's what Vercel
*cannot* run, since Vercel invokes one function per request rather than
calling `.listen()`. So each route also exists as a small serverless
function in `/api/*.js`, and both entry points import the exact same
`lib/*.js` modules — there's no duplicated business logic, only two thin
adapters (`server.js`'s router vs. Vercel's file-based routing) over the
same code.

**Known serverless tradeoff:** the rate limiter and the in-memory alerts
store live in module scope, so they persist across requests on a warm
Vercel instance but reset on a cold start. That's an inherent property of
serverless functions, not a bug — for a swappable, persistent alert log in
production you'd back `lib/alerts-store.js` with a real datastore (Redis,
Postgres, etc.) instead of an in-memory array.

## Architecture

```
public/index.html         — markup + styles
public/app.js              — UI: chat, venue switcher, ops dashboard, a11y controls
config/venues.json         — venue-agnostic config: gates, capacity, languages per stadium
lib/intents.js             — pure functions: intent detection, sanitization, i18n replies
lib/genai.js                — Gen AI system prompt + API call (mockable in tests)
lib/venues.js                — loads & validates venues.json, fails fast on bad config
lib/alerts-store.js          — in-memory organizer incident feed (bounded, sanitized)
lib/rate-limiter.js          — self-sweeping fixed-window rate limiter (no memory leak)
lib/static-server.js         — gzip + ETag/304 + tuned Cache-Control static file serving (local dev only)
lib/http-helpers.js          — sendJSON/readJsonBody/clientKey shared by BOTH entry points below
server.js                    — local dev: persistent http.Server + graceful shutdown
api/health.js, venues.js,
    chat.js, alerts.js       — Vercel: one serverless function per route, same lib/ modules
vercel.json                  — static output dir + security headers + function file bundling
test/*.test.js                — unit + integration tests for every module above
.github/workflows/ci.yml      — runs the full suite on Node 18/20/22 on every push
```

All business logic is pure and dependency-injectable (see `lib/`), kept
separate from both HTTP layers, which is what makes 95%+ of it
independently unit-testable without a live server, a real API key, or a
Vercel deployment.

## Multi-venue scalability

`config/venues.json` defines multiple stadiums (gates, capacity, primary
languages). `GET /api/venues` serves this config, and the Ops Center's
venue switcher redraws gates and the chat's language options from it live —
turning the pitch's "swap in a stadium's gate map, same system runs
everywhere" claim into working, tested code (`lib/venues.js` validates the
config at load time and fails loudly on a malformed file rather than
serving something broken).

## Testing

```bash
npm test              # run the full suite (Node's built-in test runner)
npm run test:coverage # same, with a line/branch/function coverage report
```

Zero extra dependencies. 60 tests across 6 files cover:
- Intent detection in 5 languages, edge cases (empty/undefined/case-insensitive).
- Congestion-tier boundaries and invalid-input handling.
- Input sanitization (control-character stripping, length capping).
- Gen AI client: success, multi-block replies, non-OK API responses, empty
  responses, and request timeouts — all via a mocked `fetch`, no real key needed.
- Venue config parsing/validation (missing fields, duplicate ids, bad defaults).
- The rate limiter's sweep/expiry behavior.
- The organizer alert store (validation, capacity cap).
- The live HTTP server end-to-end: static serving, ETags/304s/gzip, path
  traversal protection, all API routes, malformed/oversized payloads, and
  security headers.

CI (`.github/workflows/ci.yml`) runs this suite plus a syntax check on
Node 18, 20, and 22 for every push and pull request.

## Security

- **Input handling:** all user text passes through `sanitizeInput` (strips
  control characters, caps length) before it reaches a prompt, a log line, or the DOM.
- **XSS:** all dynamic text is inserted via `textContent`/`createTextNode`, never `innerHTML`.
- **Headers:** every response sets `Content-Security-Policy`, `X-Content-Type-Options: nosniff`,
  `X-Frame-Options: DENY`, `Referrer-Policy: no-referrer`, and `Strict-Transport-Security`.
- **Path traversal:** the static file handler resolves and validates paths stay inside `public/`.
- **Rate limiting:** `/api/chat` and `/api/alerts` are capped per IP, with expired
  entries swept automatically so the limiter can't leak memory under sustained traffic.
- **Payload limits:** request bodies are capped (4KB chat / 2KB alerts) before parsing.
- **Secrets:** the API key is read from an environment variable only; `.env` is git-ignored.
- **Language allow-list:** `/api/chat` rejects any `lang` value outside the
  five supported codes before it can reach the Gen AI system prompt.

## Accessibility

- `aria-live` regions on the chat log and alert feed so screen readers announce new content.
- Visible skip-link to jump straight to the live demo.
- High-contrast mode, adjustable text size, and spoken (text-to-speech) directions.
- All interactive controls are real, labeled `<button>`/`<select>`/`<input>`/`<form>` elements.

## Efficiency

- Static assets are gzip-compressed and served with ETags + conditional
  `304 Not Modified` responses, plus tuned `Cache-Control` (HTML revalidates,
  JS/CSS cache for 5 minutes) — repeat loads cost almost nothing.
- Ops/sustainability simulation timers pause on `visibilitychange` instead
  of running unattended in a hidden tab.
- The rate limiter self-sweeps expired entries instead of growing unbounded.
- Zero build step and zero runtime dependencies — fast install, fast cold start.
- Graceful shutdown on `SIGTERM`/`SIGINT` closes the listener and stops
  background timers cleanly instead of leaving handles open.

## Notes on the prototype data

Gate occupancy, sustainability gauges, and the stadium bowl visualization
are simulated client-side for demonstration — this mirrors data a stadium's
existing gate counters and energy meters would already produce, without
requiring live hardware for a hackathon submission. The Fan Assistant chat
and the venue-config-driven architecture are the two genuinely functional,
tested systems this submission stands on.
