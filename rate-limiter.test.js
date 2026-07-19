'use strict';

const { sanitizeInput } = require('./intents');

const MAX_ALERTS = 50;
const VALID_SEVERITIES = new Set(['low', 'med', 'high']);

class AlertStore {
  constructor() {
    this.alerts = [];
  }

  /**
   * Adds an organizer-submitted incident report.
   * @returns {{ok:true, alert:object}|{ok:false, error:string}}
   */
  add({ text, severity, gate }) {
    const cleanText = sanitizeInput(text, 200);
    if (!cleanText) return { ok: false, error: 'Alert text is required.' };

    const cleanSeverity = VALID_SEVERITIES.has(severity) ? severity : 'med';
    const cleanGate = typeof gate === 'string' ? sanitizeInput(gate, 8) : '';

    const alert = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      text: cleanText,
      severity: cleanSeverity,
      gate: cleanGate,
      source: 'organizer',
      createdAt: new Date().toISOString(),
    };

    this.alerts.unshift(alert);
    if (this.alerts.length > MAX_ALERTS) this.alerts.length = MAX_ALERTS;
    return { ok: true, alert };
  }

  list(limit = 20) {
    return this.alerts.slice(0, limit);
  }
}

module.exports = { AlertStore, MAX_ALERTS, VALID_SEVERITIES };
