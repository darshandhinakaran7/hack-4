'use strict';

/**
 * Response/request helpers shared between the local dev server (server.js)
 * and the Vercel serverless functions in /api. Kept dependency-free so both
 * environments can require it identically.
 */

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
  securityHeaders(res);
  res.setHeader('Cache-Control', 'no-store');
  res.status ? res.status(status) : (res.statusCode = status);
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(payload));
}

/** Reads and JSON-parses a request body, enforcing a byte-size cap. */
function readJsonBody(req, maxBytes) {
  return new Promise((resolve, reject) => {
    // Vercel's Node runtime may already have parsed the body onto req.body
    // for application/json requests. Support both shapes.
    if (req.body !== undefined) {
      if (typeof req.body === 'object' && req.body !== null) return resolve(req.body);
      try {
        return resolve(req.body ? JSON.parse(req.body) : {});
      } catch {
        return reject(new Error('Invalid JSON body'));
      }
    }

    let raw = '';
    let received = 0;
    let tooLarge = false;
    req.on('data', (chunk) => {
      if (tooLarge) return;
      received += chunk.length;
      if (received > maxBytes) {
        tooLarge = true;
        return;
      }
      raw += chunk;
    });
    req.on('end', () => {
      if (tooLarge) return reject(new Error('Payload too large'));
      try {
        resolve(raw ? JSON.parse(raw) : {});
      } catch {
        reject(new Error('Invalid JSON body'));
      }
    });
    req.on('error', reject);
  });
}

/** Best-effort client identifier for rate limiting in both environments. */
function clientKey(req) {
  const forwarded = req.headers && req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.length) return forwarded.split(',')[0].trim();
  return (req.socket && req.socket.remoteAddress) || 'unknown';
}

module.exports = { securityHeaders, sendJSON, readJsonBody, clientKey };
