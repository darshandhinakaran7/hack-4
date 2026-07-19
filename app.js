'use strict';

const { isSupportedLang } = require('./intents');

const DEFAULT_MODEL = 'claude-sonnet-4-6';
const REQUEST_TIMEOUT_MS = 8000;

/**
 * Builds the scoped system prompt for the Fan Assistant.
 * Kept as a pure function so prompt content is unit-testable without
 * making a real network call.
 * @param {string} lang A pre-validated supported language code.
 */
function buildSystemPrompt(lang) {
  return (
    'You are StadiumMind, a concise multilingual stadium concierge for a World Cup host venue. ' +
    'Answer in the language code "' + lang + '". ' +
    'Only answer questions about: navigation/gates, food, restrooms, accessibility, and transport inside the stadium. ' +
    'If asked anything unrelated, politely redirect to those five topics. ' +
    'Keep replies under 40 words, concrete, and friendly. Never invent unsafe instructions.'
  );
}

/**
 * Calls the Anthropic Messages API with a bounded timeout.
 * @param {object} opts
 * @param {string} opts.apiKey
 * @param {string} opts.message Sanitized user message.
 * @param {string} opts.lang Must already be validated with isSupportedLang.
 * @param {string} [opts.model]
 * @throws if lang is not a supported code, the request times out, or the API errors.
 */
async function callGenAI({ apiKey, message, lang, model = DEFAULT_MODEL, timeoutMs = REQUEST_TIMEOUT_MS }) {
  if (!isSupportedLang(lang)) {
    throw new Error(`Unsupported language code: ${lang}`);
  }
  if (!apiKey) {
    throw new Error('Missing Anthropic API key');
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model,
        max_tokens: 150,
        system: buildSystemPrompt(lang),
        messages: [{ role: 'user', content: message }],
      }),
      signal: controller.signal,
    });

    if (!response.ok) {
      throw new Error(`Anthropic API responded with ${response.status}`);
    }

    const data = await response.json();
    const text = (data.content || [])
      .map((block) => (block.type === 'text' ? block.text : ''))
      .filter(Boolean)
      .join('\n')
      .trim();

    if (!text) throw new Error('Empty Gen AI response');
    return text;
  } finally {
    clearTimeout(timeout);
  }
}

module.exports = { buildSystemPrompt, callGenAI, DEFAULT_MODEL, REQUEST_TIMEOUT_MS };
