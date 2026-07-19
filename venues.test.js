'use strict';

/**
 * StadiumMind front-end.
 * Chat messages are sent to /api/chat, which calls a real Gen AI model when
 * configured and falls back to a rule-based responder otherwise. Ops Center
 * data is venue-aware (loaded from /api/venues) to demonstrate the same
 * build running across different stadium configurations without a rebuild.
 */

/* ---------- Demo tabs (full ARIA tablist pattern incl. keyboard nav) ---------- */
(function initDemoTabs() {
  const tabs = Array.from(document.querySelectorAll('.demo-btn[role="tab"]'));

  function activate(tab) {
    tabs.forEach((t) => {
      const selected = t === tab;
      t.classList.toggle('active', selected);
      t.setAttribute('aria-selected', String(selected));
      t.tabIndex = selected ? 0 : -1;
      document.getElementById(t.getAttribute('aria-controls')).classList.toggle('active', selected);
    });
    tab.focus();
  }

  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => activate(tab));
    tab.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        e.preventDefault();
        const next = e.key === 'ArrowRight' ? (i + 1) % tabs.length : (i - 1 + tabs.length) % tabs.length;
        activate(tabs[next]);
      } else if (e.key === 'Home') {
        e.preventDefault();
        activate(tabs[0]);
      } else if (e.key === 'End') {
        e.preventDefault();
        activate(tabs[tabs.length - 1]);
      }
    });
  });
})();

/* ---------- Fan Assistant chat (real Gen AI + safe fallback) ---------- */
(function initChat() {
  const chatLog = document.getElementById('chatLog');
  const langSelect = document.getElementById('langSelect');
  const statusBadge = document.getElementById('aiStatusBadge');
  const input = document.getElementById('chatInput');
  const sendBtn = document.getElementById('sendBtn');

  const greetings = {
    en: 'Hi! I can help with directions, food, restrooms, accessibility, or transport. What do you need?',
    es: '¡Hola! Puedo ayudarte con direcciones, comida, baños, accesibilidad o transporte.',
    fr: "Bonjour ! Je peux vous aider pour l'orientation, la nourriture, les toilettes ou le transport.",
    ar: 'مرحبًا! يمكنني مساعدتك في الاتجاهات أو الطعام أو الحمامات أو النقل.',
    ja: 'こんにちは。道案内、飲食、お手洗い、交通についてお手伝いできます。',
  };

  function addMessage(text, sender) {
    const div = document.createElement('div');
    div.className = 'msg ' + sender;
    div.lang = langSelect.value;
    div.textContent = text; // textContent only — never innerHTML with remote/user content
    chatLog.appendChild(div);
    chatLog.scrollTop = chatLog.scrollHeight;
  }

  function showTyping() {
    const div = document.createElement('div');
    div.className = 'msg typing';
    div.id = 'typingIndicator';
    div.innerHTML = '<span></span><span></span><span></span>';
    chatLog.appendChild(div);
    chatLog.scrollTop = chatLog.scrollHeight;
  }

  function removeTyping() {
    const el = document.getElementById('typingIndicator');
    if (el) el.remove();
  }

  function setStatus(mode) {
    statusBadge.classList.remove('live', 'fallback');
    if (mode === 'genai') {
      statusBadge.textContent = 'Gen AI: live';
      statusBadge.classList.add('live');
    } else if (mode === 'fallback') {
      statusBadge.textContent = 'Gen AI: fallback mode';
      statusBadge.classList.add('fallback');
    } else {
      statusBadge.textContent = 'Gen AI: checking…';
    }
  }

  // Check server mode via a dedicated health endpoint — this costs nothing
  // and never spends a Gen AI call just to paint a status badge.
  fetch('/api/health')
    .then((r) => r.json())
    .then((data) => setStatus(data.mode))
    .catch(() => setStatus('fallback'));

  async function askAssistant(message) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 8000);
    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message, lang: langSelect.value }),
        signal: controller.signal,
      });
      clearTimeout(timeout);
      if (!res.ok) throw new Error('Request failed: ' + res.status);
      const data = await res.json();
      setStatus(data.source === 'genai' ? 'genai' : 'fallback');
      return data.reply;
    } catch (err) {
      clearTimeout(timeout);
      return greetings[langSelect.value] || greetings.en;
    }
  }

  async function sendMessage() {
    const text = input.value.trim();
    if (!text) return;
    addMessage(text, 'user');
    input.value = '';
    showTyping();
    const reply = await askAssistant(text);
    removeTyping();
    addMessage(reply, 'bot');
  }

  sendBtn.addEventListener('click', sendMessage);
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') sendMessage();
  });
  document.querySelectorAll('.chip').forEach((chip) => {
    chip.addEventListener('click', async () => {
      const question = chip.textContent.replace('Quick ask', '').trim();
      addMessage(question, 'user');
      showTyping();
      const reply = await askAssistant(question);
      removeTyping();
      addMessage(reply, 'bot');
    });
  });

  langSelect.addEventListener('change', () => {
    addMessage(greetings[langSelect.value] || greetings.en, 'bot');
  });

  addMessage(greetings[langSelect.value], 'bot');
})();

/* ---------- Ops Center: venue-aware simulated telemetry + organizer alerts ---------- */
(function initOps() {
  const bowl = document.getElementById('stadiumBowl');
  const gateList = document.getElementById('gateList');
  const venueSelect = document.getElementById('venueSelect');
  const venueMeta = document.getElementById('venueMeta');
  const alertFeed = document.getElementById('alertFeed');
  const alertForm = document.getElementById('alertForm');
  const alertText = document.getElementById('alertText');
  const alertSeverity = document.getElementById('alertSeverity');

  let gates = [];
  let gateData = [];
  let opsTimer = null;

  function levelFor(v) {
    return v < 45 ? 'low' : v < 75 ? 'med' : 'high';
  }
  function colorFor(level) {
    return level === 'low' ? 'var(--cyan)' : level === 'med' ? 'var(--gold)' : 'var(--crimson)';
  }

  function pushAlertLine(text, level, timestamp) {
    const line = document.createElement('div');
    line.className = 'alert-line' + (level === 'high' ? ' high' : '');
    const time = timestamp
      ? new Date(timestamp).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', second: '2-digit' })
      : new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    const ts = document.createElement('span');
    ts.className = 'ts';
    ts.textContent = time;
    line.appendChild(ts);
    line.appendChild(document.createTextNode(text)); // safe: no innerHTML with dynamic text
    alertFeed.prepend(line);
    while (alertFeed.children.length > 8) alertFeed.removeChild(alertFeed.lastChild);
  }

  function renderGatesForVenue(venue) {
    gates = venue.gates;
    gateData = gates.map(() => Math.floor(Math.random() * 40) + 20);

    bowl.querySelectorAll('.gate-node').forEach((n) => n.remove());
    gateList.innerHTML = '';

    gates.forEach((g, i) => {
      const angle = i * (360 / gates.length);
      const node = document.createElement('div');
      node.className = 'gate-node';
      node.id = 'gate-node-' + g;
      node.textContent = g;
      node.setAttribute('aria-label', 'Gate ' + g + ' occupancy');
      const radius = gates.length > 8 ? 118 : 108;
      node.style.transform = `rotate(${angle}deg) translate(0, -${radius}px) rotate(${-angle}deg)`;
      bowl.appendChild(node);

      const row = document.createElement('div');
      row.className = 'gate-row';
      row.innerHTML =
        `<span>GATE ${g}</span><div class="bar-track"><div class="bar-fill" id="bar-${g}"></div></div><span id="pct-${g}">0%</span>`;
      gateList.appendChild(row);
    });

    venueMeta.textContent = `Capacity ${venue.capacity.toLocaleString()} · Languages: ${venue.primaryLanguages.join(', ').toUpperCase()}`;
  }

  function updateOps() {
    gates.forEach((g, i) => {
      let v = gateData[i] + (Math.random() * 20 - 10);
      v = Math.max(10, Math.min(96, v));
      gateData[i] = v;
      const level = levelFor(v);
      const bar = document.getElementById('bar-' + g);
      const pct = document.getElementById('pct-' + g);
      const node = document.getElementById('gate-node-' + g);
      if (!bar || !pct || !node) return; // venue may have just changed mid-tick
      bar.style.width = v + '%';
      bar.style.background = colorFor(level);
      pct.textContent = Math.round(v) + '%';
      node.className = 'gate-node level-' + level;
      if (level === 'high' && Math.random() > 0.55) {
        pushAlertLine(`Gate ${g} approaching capacity — redirect advised.`, 'high');
      }
    });
  }

  async function loadVenues() {
    try {
      const res = await fetch('/api/venues');
      const config = await res.json();
      venueSelect.innerHTML = '';
      config.venues.forEach((v) => {
        const opt = document.createElement('option');
        opt.value = v.id;
        opt.textContent = v.name;
        venueSelect.appendChild(opt);
      });
      const startId = config.default || config.venues[0].id;
      venueSelect.value = startId;
      const startVenue = config.venues.find((v) => v.id === startId) || config.venues[0];
      renderGatesForVenue(startVenue);

      venueSelect.addEventListener('change', () => {
        const venue = config.venues.find((v) => v.id === venueSelect.value);
        if (venue) {
          renderGatesForVenue(venue);
          pushAlertLine(`Switched to ${venue.name} — gate map and languages updated.`, 'low');
        }
      });
    } catch {
      venueMeta.textContent = 'Venue config unavailable — using defaults.';
      renderGatesForVenue({ gates: ['A', 'B', 'C', 'D'], capacity: 0, primaryLanguages: ['en'] });
    }
    updateOps();
    pushAlertLine('Ops monitoring initialized — all gates nominal.', 'low');
    opsTimer = setInterval(updateOps, 3200);
  }

  alertForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const text = alertText.value.trim();
    if (!text) return;
    try {
      const res = await fetch('/api/alerts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, severity: alertSeverity.value }),
      });
      if (!res.ok) throw new Error('Failed to submit');
      const { alert } = await res.json();
      pushAlertLine(`[Organizer] ${alert.text}`, alert.severity, alert.createdAt);
      alertText.value = '';
    } catch {
      pushAlertLine('Could not submit report — check connection and retry.', 'high');
    }
  });

  let energy = 62;
  let water = 48;
  let recycle = 74;
  function updateSustain() {
    energy = Math.max(30, Math.min(90, energy + (Math.random() * 10 - 5)));
    water = Math.max(20, Math.min(85, water + (Math.random() * 8 - 4)));
    recycle = Math.max(50, Math.min(95, recycle + (Math.random() * 4 - 2)));
    document.getElementById('energyGauge').style.width = energy + '%';
    document.getElementById('waterGauge').style.width = water + '%';
    document.getElementById('recycleGauge').style.width = recycle + '%';
    document.getElementById('energyVal').textContent = Math.round(energy) + '%';
    document.getElementById('waterVal').textContent = Math.round(water) + '%';
    document.getElementById('recycleVal').textContent = Math.round(recycle) + '%';
  }

  updateSustain();
  let sustainTimer = setInterval(updateSustain, 4000);
  loadVenues();

  // Efficiency: pause background simulation timers while the tab is hidden
  // instead of burning CPU/battery for content nobody is looking at.
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      clearInterval(opsTimer);
      clearInterval(sustainTimer);
    } else {
      opsTimer = setInterval(updateOps, 3200);
      sustainTimer = setInterval(updateSustain, 4000);
    }
  });
})();

/* ---------- Accessibility panel ---------- */
(function initAccessibility() {
  document.getElementById('contrastToggle').addEventListener('change', (e) => {
    document.documentElement.style.setProperty('--navy-deep', e.target.checked ? '#000000' : '#0A1128');
    document.documentElement.style.setProperty('--navy-mid', e.target.checked ? '#000000' : '#121B3D');
  });
  document.getElementById('textSizeToggle').addEventListener('change', (e) => {
    document.body.style.fontSize = e.target.checked ? '1.12em' : '';
  });
  document.querySelectorAll('[data-speak]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (!document.getElementById('audioToggle').checked) return;
      if ('speechSynthesis' in window) {
        const utter = new SpeechSynthesisUtterance(btn.dataset.speak);
        speechSynthesis.cancel();
        speechSynthesis.speak(utter);
      }
    });
  });
})();
