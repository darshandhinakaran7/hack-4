'use strict';

const fs = require('fs');
const path = require('path');
const zlib = require('zlib');
const crypto = require('crypto');

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
};

const COMPRESSIBLE = new Set(['.html', '.js', '.css', '.json', '.svg']);

/**
 * Serves a file from `publicDir`, with:
 * - path-traversal protection (resolved path must stay inside publicDir)
 * - weak ETag + conditional 304 responses
 * - Cache-Control tuned per asset type (HTML revalidates, JS/CSS can be cached longer)
 * - gzip compression when the client advertises support and the asset is text-like
 *
 * Kept as a standalone function (not a class) so it's easy to unit test by
 * passing in a fake request/response-like object if ever needed, and easy
 * to reuse from server.js without pulling in the whole HTTP module.
 */
function serveStatic(req, res, publicDir) {
  let reqPath = decodeURIComponent(req.url.split('?')[0]);
  if (reqPath === '/') reqPath = '/index.html';
  const filePath = path.normalize(path.join(publicDir, reqPath));

  if (!filePath.startsWith(publicDir)) {
    res.writeHead(403, { 'Content-Type': 'text/plain' });
    return res.end('Forbidden');
  }

  fs.readFile(filePath, (err, data) => {
    if (err) {
      res.writeHead(404, { 'Content-Type': 'text/plain' });
      return res.end('Not found');
    }

    const ext = path.extname(filePath);
    const etag = '"' + crypto.createHash('sha1').update(data).digest('hex') + '"';

    if (req.headers['if-none-match'] === etag) {
      res.writeHead(304);
      return res.end();
    }

    const headers = {
      'Content-Type': MIME[ext] || 'application/octet-stream',
      ETag: etag,
      // index.html should always revalidate; static assets can cache longer
      // since this demo has no build hashing to bust the cache otherwise.
      'Cache-Control': ext === '.html' ? 'no-cache' : 'public, max-age=300',
    };

    const acceptsGzip = (req.headers['accept-encoding'] || '').includes('gzip');
    if (acceptsGzip && COMPRESSIBLE.has(ext) && data.length > 512) {
      zlib.gzip(data, (gzErr, compressed) => {
        if (gzErr) {
          res.writeHead(200, headers);
          return res.end(data);
        }
        res.writeHead(200, { ...headers, 'Content-Encoding': 'gzip', Vary: 'Accept-Encoding' });
        res.end(compressed);
      });
      return;
    }

    res.writeHead(200, headers);
    res.end(data);
  });
}

module.exports = { serveStatic, MIME, COMPRESSIBLE };
