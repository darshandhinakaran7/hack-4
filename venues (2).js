'use strict';

const { sendJSON, readJsonBody, clientKey } = require('../lib/http-helpers');
const { RateLimiter } = require('../lib/rate-limiter');
const { AlertStore } = require('../lib/alerts-store');

const MAX_ALERT_BODY = 2048; // bytes

// See api/chat.js for the note on module-level state across warm invocations.
const alertLimiter = new RateLimiter({ windowMs: 60_000, max: 30 });
const alertStore = new AlertStore();

module.exports = async (req, res) => {
  if (req.method === 'GET') {
    return sendJSON(res, 200, { alerts: alertStore.list() });
  }

  if (req.method !== 'POST') {
    return sendJSON(res, 405, { error: 'Method not allowed' });
  }

  if (alertLimiter.hit(clientKey(req))) {
    return sendJSON(res, 429, { error: 'Too many requests, please slow down.' });
  }

  let body;
  try {
    body = await readJsonBody(req, MAX_ALERT_BODY);
  } catch (err) {
    const status = err.message === 'Payload too large' ? 413 : 400;
    return sendJSON(res, status, { error: err.message || 'Invalid JSON body.' });
  }

  const result = alertStore.add(body);
  if (!result.ok) {
    return sendJSON(res, 400, { error: result.error });
  }
  sendJSON(res, 201, { alert: result.alert });
};
