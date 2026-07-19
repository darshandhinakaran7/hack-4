'use strict';

const fs = require('fs');
const path = require('path');

const CONFIG_PATH = path.join(__dirname, '..', 'config', 'venues.json');

/**
 * Validates a single venue record has the shape the app depends on.
 * Throws with a clear message rather than letting a malformed config
 * fail silently deep in a template.
 */
function assertValidVenue(v) {
  if (!v || typeof v.id !== 'string' || typeof v.name !== 'string') {
    throw new Error('Venue config missing required id/name fields');
  }
  if (!Array.isArray(v.gates) || v.gates.length === 0) {
    throw new Error(`Venue "${v.id}" must define a non-empty gates array`);
  }
  if (!Array.isArray(v.primaryLanguages) || v.primaryLanguages.length === 0) {
    throw new Error(`Venue "${v.id}" must define primaryLanguages`);
  }
  if (typeof v.capacity !== 'number' || v.capacity <= 0) {
    throw new Error(`Venue "${v.id}" must define a positive numeric capacity`);
  }
}

/**
 * Loads and validates venues.json. Accepts a raw JSON string so it can be
 * unit tested without touching the filesystem.
 */
function parseVenues(rawJson) {
  const parsed = JSON.parse(rawJson);
  if (!Array.isArray(parsed.venues) || parsed.venues.length === 0) {
    throw new Error('Config must define a non-empty venues array');
  }
  parsed.venues.forEach(assertValidVenue);
  const ids = parsed.venues.map((v) => v.id);
  if (new Set(ids).size !== ids.length) {
    throw new Error('Venue ids must be unique');
  }
  if (parsed.default && !ids.includes(parsed.default)) {
    throw new Error(`Default venue "${parsed.default}" is not defined in venues[]`);
  }
  return parsed;
}

function loadVenues(configPath = CONFIG_PATH) {
  const raw = fs.readFileSync(configPath, 'utf8');
  return parseVenues(raw);
}

function findVenue(config, id) {
  return config.venues.find((v) => v.id === id) || null;
}

module.exports = { parseVenues, loadVenues, findVenue, CONFIG_PATH };
