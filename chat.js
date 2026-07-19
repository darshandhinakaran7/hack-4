'use strict';

const { sendJSON } = require('../lib/http-helpers');
const { loadVenues } = require('../lib/venues');

let venuesConfig;
let loadError;
try {
  venuesConfig = loadVenues();
} catch (err) {
  loadError = err.message;
  venuesConfig = { default: null, venues: [] };
}

module.exports = (req, res) => {
  if (req.method !== 'GET') {
    return sendJSON(res, 405, { error: 'Method not allowed' });
  }
  if (loadError) {
    console.error('Failed to load venue config:', loadError);
  }
  sendJSON(res, 200, venuesConfig);
};
