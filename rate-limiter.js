'use strict';

const { sendJSON, readJsonBody, clientKey } = require('../lib/http-helpers');
const { fallbackReply, sanitizeInput, isSupportedLang } = require('../lib/intents');
const { callGenAI } = require('../lib/genai');
const { RateLimiter } = require('../lib/rate-limiter');

const ANTHROPIC_API_KEY = process.env.ANTHROPIC_API_KEY || '';
const MODEL = process.env.ANTHROPIC_MODEL || 'claude-sonnet-4-6';
const MAX_CHAT_BODY = 4096; // bytes

// Module-level state persists across invocations on the same warm serverless
// instance (best-effort rate limiting). It resets on cold starts, which is
// an inherent tradeoff of serverless — acceptable here since the goal is
// abuse mitigation, not a hard guarantee.
const chatLimiter = new RateLimiter({ windowMs: 60_000, max: 20 });

module.exports = async (req, res) => {
  if (req.method !== 'POST') {
    return sendJSON(res, 405, { error: 'Method not allowed' });
  }

  if (chatLimiter.hit(clientKey(req))) {
    return sendJSON(res, 429, { error: 'Too many requests, please slow down.' });
  }

  let body;
  try {
    body = await readJsonBody(req, MAX_CHAT_BODY);
  } catch (err) {
    const status = err.message === 'Payload too large' ? 413 : 400;
    return sendJSON(res, status, { error: err.message || 'Invalid JSON body.' });
  }

  const message = sanitizeInput(body.message);
  const requestedLang = typeof body.lang === 'string' ? body.lang : 'en';

  if (!message) {
    return sendJSON(res, 400, { error: 'Message is required.' });
  }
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
};
