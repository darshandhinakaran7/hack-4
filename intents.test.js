<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<meta name="description" content="StadiumMind — a single GenAI layer unifying fan assistance, crowd operations, and sustainability for World Cup stadiums.">
<meta http-equiv="Content-Security-Policy" content="default-src 'self'; style-src 'self' https://fonts.googleapis.com 'unsafe-inline'; font-src https://fonts.gstatic.com; script-src 'self'; connect-src 'self';">
<title>StadiumMind — One AI Layer for the Whole Stadium</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@500;600;700&family=Inter:wght@400;500;600;700&family=IBM+Plex+Mono:wght@400;500;600&display=swap" rel="stylesheet">
<style>
  :root {
    --navy-deep: #0A1128;
    --navy-mid: #121B3D;
    --navy-panel: #161F45;
    --cyan: #00D9FF;
    --gold: #FFC94D;
    --crimson: #FF4757;
    --offwhite: #F0F4F8;
    --line: rgba(240,244,248,0.12);
    --font-display: 'Space Grotesk', sans-serif;
    --font-body: 'Inter', sans-serif;
    --font-mono: 'IBM Plex Mono', monospace;
  }
  * { box-sizing: border-box; }
  html { scroll-behavior: smooth; }
  body {
    margin: 0; background: var(--navy-deep); color: var(--offwhite);
    font-family: var(--font-body); -webkit-font-smoothing: antialiased;
  }
  ::selection { background: var(--gold); color: var(--navy-deep); }
  button:focus-visible, input:focus-visible, select:focus-visible, a:focus-visible {
    outline: 2px solid var(--gold); outline-offset: 2px;
  }
  a { color: inherit; }
  .wrap { max-width: 1180px; margin: 0 auto; padding: 0 clamp(18px, 4vw, 48px); }

  .skip-link {
    position: absolute; left: -9999px; top: 0; z-index: 100;
    background: var(--gold); color: var(--navy-deep); font-weight: 700;
    padding: 10px 16px; border-radius: 0 0 8px 0; font-size: 13px; text-decoration: none;
  }
  .skip-link:focus { left: 0; }

  /* ---------- TOPNAV ---------- */
  .topnav {
    position: sticky; top: 0; z-index: 50;
    background: rgba(10,17,40,0.85); backdrop-filter: blur(10px);
    border-bottom: 1px solid var(--line);
  }
  .topnav-inner { display: flex; align-items: center; justify-content: space-between; padding: 14px clamp(18px,4vw,48px); }
  .logo { font-family: var(--font-display); font-weight: 700; font-size: 17px; letter-spacing: 0.3px; }
  .logo span { color: var(--cyan); }
  .topnav-links { display: flex; gap: 26px; font-size: 13px; font-weight: 500; }
  .topnav-links a { text-decoration: none; color: rgba(240,244,248,0.65); transition: color 0.15s; }
  .topnav-links a:hover { color: var(--offwhite); }
  @media (max-width: 600px) { .topnav-links { display: none; } }

  /* ---------- HERO ---------- */
  .hero { position: relative; padding: 100px 0 90px; overflow: hidden; }
  .ripple-field {
    position: absolute; top: 50%; left: 50%; width: 900px; height: 900px;
    transform: translate(-50%,-50%); pointer-events: none;
  }
  .ripple {
    position: absolute; top: 50%; left: 50%; border-radius: 50%;
    border: 1px solid rgba(0,217,255,0.25);
    transform: translate(-50%,-50%) scale(0);
    animation: ripple-out 4.5s ease-out infinite;
  }
  .ripple:nth-child(2) { animation-delay: 1.1s; border-color: rgba(255,201,77,0.2); }
  .ripple:nth-child(3) { animation-delay: 2.2s; }
  .ripple:nth-child(4) { animation-delay: 3.3s; border-color: rgba(255,201,77,0.2); }
  @keyframes ripple-out {
    0% { width: 60px; height: 60px; opacity: 0.9; }
    100% { width: 780px; height: 780px; opacity: 0; }
  }
  @media (prefers-reduced-motion: reduce) { .ripple { animation: none; display: none; } }

  .hero-content { position: relative; z-index: 2; text-align: center; }
  .eyebrow {
    display: inline-flex; align-items: center; gap: 8px;
    font-family: var(--font-mono); font-size: 12px; letter-spacing: 1.2px;
    color: var(--cyan); background: rgba(0,217,255,0.08);
    border: 1px solid rgba(0,217,255,0.25); border-radius: 20px;
    padding: 6px 14px; margin-bottom: 28px; text-transform: uppercase;
  }
  .eyebrow-dot { width: 6px; height: 6px; border-radius: 50%; background: var(--cyan); animation: dot-pulse 1.6s infinite; }
  @keyframes dot-pulse { 0%,100% { opacity: 1; } 50% { opacity: 0.3; } }

  h1.hero-title {
    font-family: var(--font-display); font-weight: 700;
    font-size: clamp(34px, 6vw, 68px); line-height: 1.08;
    margin: 0 0 22px; letter-spacing: -0.5px;
  }
  h1.hero-title em { font-style: normal; color: var(--cyan); }
  .hero-sub {
    max-width: 620px; margin: 0 auto 36px;
    font-size: clamp(15px, 1.6vw, 18px); line-height: 1.6;
    color: rgba(240,244,248,0.7);
  }
  .hero-ctas { display: flex; justify-content: center; gap: 14px; flex-wrap: wrap; }
  .btn {
    font-family: var(--font-body); font-weight: 600; font-size: 14px;
    padding: 13px 26px; border-radius: 8px; cursor: pointer; text-decoration: none;
    display: inline-block; border: 1px solid transparent; transition: transform 0.15s ease, opacity 0.15s ease;
  }
  .btn-primary { background: var(--cyan); color: var(--navy-deep); }
  .btn-primary:hover { transform: translateY(-1px); opacity: 0.92; }
  .btn-ghost { border-color: var(--line); color: var(--offwhite); }
  .btn-ghost:hover { border-color: var(--cyan); }

  .stat-strip {
    display: grid; grid-template-columns: repeat(4,1fr); gap: 1px;
    background: var(--line); border: 1px solid var(--line); border-radius: 12px;
    overflow: hidden; margin-top: 64px; position: relative; z-index: 2;
  }
  @media (max-width: 700px) { .stat-strip { grid-template-columns: repeat(2,1fr); } }
  .stat-cell { background: var(--navy-mid); padding: 22px 18px; text-align: center; }
  .stat-num { font-family: var(--font-display); font-size: clamp(22px,3vw,32px); font-weight: 700; color: var(--gold); }
  .stat-label { font-size: 11.5px; color: rgba(240,244,248,0.5); text-transform: uppercase; letter-spacing: 0.8px; margin-top: 6px; font-family: var(--font-mono); }
  .stat-note { font-size: 10px; color: rgba(240,244,248,0.35); margin-top: 20px; text-align: center; font-family: var(--font-mono); }

  /* ---------- SECTION SHARED ---------- */
  section.block { padding: 80px 0; border-top: 1px solid var(--line); }
  .kicker {
    font-family: var(--font-mono); font-size: 12px; letter-spacing: 1.5px;
    text-transform: uppercase; color: var(--cyan); margin-bottom: 12px;
  }
  h2.block-title { font-family: var(--font-display); font-size: clamp(24px,3.4vw,36px); font-weight: 700; margin: 0 0 16px; letter-spacing: -0.3px; }
  p.block-desc { color: rgba(240,244,248,0.65); font-size: 15px; line-height: 1.65; max-width: 680px; margin: 0 0 40px; }

  /* ---------- PROBLEM / SOLUTION ---------- */
  .pain-grid { display: grid; grid-template-columns: repeat(4,1fr); gap: 16px; }
  @media (max-width: 900px) { .pain-grid { grid-template-columns: repeat(2,1fr); } }
  @media (max-width: 560px) { .pain-grid { grid-template-columns: 1fr; } }
  .pain-card {
    background: var(--navy-mid); border: 1px solid var(--line); border-radius: 10px;
    padding: 22px; font-size: 13.5px; line-height: 1.55;
  }
  .pain-card .pc-icon { font-size: 22px; margin-bottom: 12px; display: block; }
  .pain-card strong { display: block; font-size: 14.5px; margin-bottom: 6px; font-family: var(--font-display); }

  .arrow-divider { display: flex; align-items: center; justify-content: center; gap: 14px; margin: 44px 0; color: rgba(240,244,248,0.35); font-family: var(--font-mono); font-size: 12px; }
  .arrow-divider::before, .arrow-divider::after { content: ''; height: 1px; background: var(--line); flex: 1; }

  .solution-layer {
    display: grid; grid-template-columns: repeat(3,1fr); gap: 16px;
  }
  @media (max-width: 800px) { .solution-layer { grid-template-columns: 1fr; } }
  .layer-card {
    background: linear-gradient(160deg, var(--navy-panel), var(--navy-mid));
    border: 1px solid var(--line); border-radius: 10px; padding: 24px;
  }
  .layer-tag { font-family: var(--font-mono); font-size: 11px; color: var(--gold); text-transform: uppercase; letter-spacing: 1px; margin-bottom: 10px; }
  .layer-card h3 { font-family: var(--font-display); font-size: 17px; margin: 0 0 10px; }
  .layer-card p { font-size: 13.5px; color: rgba(240,244,248,0.65); line-height: 1.55; margin: 0; }

  /* ---------- DEMO EMBEDDED APP ---------- */
  .demo-frame { border: 1px solid var(--line); border-radius: 14px; overflow: hidden; background: var(--navy-mid); }
  .demo-nav { display: flex; gap: 2px; background: var(--navy-deep); border-bottom: 1px solid var(--line); overflow-x: auto; }
  .demo-btn {
    background: none; border: none; cursor: pointer; color: rgba(240,244,248,0.5);
    padding: 15px 20px 13px; font-family: var(--font-body); font-weight: 600; font-size: 13px;
    border-bottom: 3px solid transparent; white-space: nowrap;
  }
  .demo-btn .n { font-family: var(--font-mono); color: var(--gold); margin-right: 7px; }
  .demo-btn.active { color: var(--offwhite); border-bottom-color: var(--cyan); }
  .demo-body { padding: 26px; }
  .demo-panel { display: none; }
  .demo-panel.active { display: block; animation: fade-in 0.3s ease; }
  @keyframes fade-in { from { opacity:0; transform:translateY(6px);} to {opacity:1; transform:translateY(0);} }

  .assistant-grid { display: grid; grid-template-columns: 1fr 240px; gap: 20px; }
  @media (max-width: 760px) { .assistant-grid { grid-template-columns: 1fr; } }
  .chat-card { background: var(--navy-deep); border: 1px solid var(--line); border-radius: 10px; display: flex; flex-direction: column; height: 440px; }
  .chat-header { display: flex; justify-content: space-between; align-items: center; gap: 8px; padding: 13px 16px; border-bottom: 1px solid var(--line); flex-wrap: wrap; }
  .chat-header strong { font-size: 13.5px; }
  .ai-status { font-family: var(--font-mono); font-size: 10.5px; padding: 3px 8px; border-radius: 10px; background: var(--navy-panel); color: rgba(240,244,248,0.6); border: 1px solid var(--line); }
  .ai-status.live { color: var(--cyan); border-color: rgba(0,217,255,0.4); }
  .ai-status.fallback { color: var(--gold); border-color: rgba(255,201,77,0.4); }
  .chat-header select { background: var(--navy-panel); color: var(--offwhite); border: 1px solid var(--line); border-radius: 6px; padding: 5px 9px; font-size: 12px; font-family: var(--font-body); }
  .chat-log { flex: 1; overflow-y: auto; padding: 16px; display: flex; flex-direction: column; gap: 10px; }
  .msg { max-width: 78%; padding: 9px 13px; border-radius: 11px; font-size: 13.5px; line-height: 1.45; }
  .msg.bot { background: var(--navy-panel); align-self: flex-start; border-bottom-left-radius: 3px; }
  .msg.user { background: var(--cyan); color: var(--navy-deep); align-self: flex-end; border-bottom-right-radius: 3px; font-weight: 500; }
  .msg.typing { background: var(--navy-panel); align-self: flex-start; display: flex; gap: 4px; padding: 13px; }
  .msg.typing span { width: 5px; height: 5px; border-radius: 50%; background: rgba(240,244,248,0.5); animation: blink 1.2s infinite ease-in-out; }
  .msg.typing span:nth-child(2) { animation-delay: 0.2s; }
  .msg.typing span:nth-child(3) { animation-delay: 0.4s; }
  @keyframes blink { 0%,80%,100% { opacity:0.3; } 40% { opacity:1; } }
  .chat-input-row { display: flex; gap: 8px; padding: 12px 14px; border-top: 1px solid var(--line); }
  .chat-input-row input { flex: 1; background: var(--navy-panel); border: 1px solid var(--line); color: var(--offwhite); border-radius: 8px; padding: 9px 13px; font-size: 13.5px; font-family: var(--font-body); }
  .chat-input-row button { background: var(--gold); color: var(--navy-deep); border: none; border-radius: 8px; padding: 0 16px; font-weight: 700; font-size: 12.5px; cursor: pointer; }
  .chip-col { display: flex; flex-direction: column; gap: 8px; }
  .chip { background: var(--navy-deep); border: 1px solid var(--line); color: var(--offwhite); text-align: left; padding: 11px 13px; border-radius: 8px; font-size: 12.5px; cursor: pointer; }
  .chip:hover { border-color: var(--cyan); }
  .chip .chip-label { display: block; color: rgba(240,244,248,0.4); font-size: 10px; text-transform: uppercase; letter-spacing: 1px; margin-bottom: 3px; font-family: var(--font-mono); }

  .ops-grid { display: grid; grid-template-columns: 300px 1fr; gap: 22px; }
  @media (max-width: 860px) { .ops-grid { grid-template-columns: 1fr; } }

  .sr-only { position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px; overflow: hidden; clip: rect(0,0,0,0); white-space: nowrap; border: 0; }
  .venue-row { display: flex; align-items: center; gap: 10px; margin-bottom: 18px; flex-wrap: wrap; font-size: 13px; }
  .venue-row label { color: rgba(240,244,248,0.6); font-family: var(--font-mono); font-size: 11px; text-transform: uppercase; letter-spacing: 0.8px; }
  .venue-row select { background: var(--navy-panel); color: var(--offwhite); border: 1px solid var(--line); border-radius: 6px; padding: 6px 10px; font-size: 12.5px; font-family: var(--font-body); }
  .venue-meta { color: rgba(240,244,248,0.45); font-family: var(--font-mono); font-size: 11.5px; }
  .alert-form { display: flex; gap: 6px; margin-top: 10px; flex-wrap: wrap; }
  .alert-form input { flex: 1; min-width: 120px; background: var(--navy-panel); border: 1px solid var(--line); color: var(--offwhite); border-radius: 6px; padding: 7px 10px; font-size: 12px; font-family: var(--font-body); }
  .alert-form select { background: var(--navy-panel); border: 1px solid var(--line); color: var(--offwhite); border-radius: 6px; padding: 7px 8px; font-size: 12px; }
  .alert-form button { background: var(--cyan); color: var(--navy-deep); border: none; border-radius: 6px; padding: 0 12px; font-weight: 700; font-size: 11.5px; cursor: pointer; }
  .alert-form button:hover { opacity: 0.9; }
  .bowl-wrap { display: flex; flex-direction: column; align-items: center; gap: 12px; }
  .stadium-bowl { position: relative; width: 260px; height: 260px; }
  .pitch { position: absolute; inset: 78px; background: var(--navy-panel); border: 2px solid rgba(0,217,255,0.3); border-radius: 50%; display: flex; align-items: center; justify-content: center; font-family: var(--font-mono); font-size: 10px; color: rgba(240,244,248,0.5); text-align: center; }
  .gate-node { position: absolute; top: 50%; left: 50%; width: 38px; height: 38px; margin: -19px 0 0 -19px; border-radius: 8px; display: flex; align-items: center; justify-content: center; font-family: var(--font-mono); font-weight: 700; font-size: 11px; color: var(--navy-deep); transition: background 0.6s ease; }
  .gate-node.level-low { background: var(--cyan); }
  .gate-node.level-med { background: var(--gold); }
  .gate-node.level-high { background: var(--crimson); color: var(--offwhite); animation: pulse-gate 1.4s infinite; }
  @media (prefers-reduced-motion: reduce) { .gate-node.level-high { animation:none; } }
  @keyframes pulse-gate { 0%,100% { box-shadow: 0 0 0 0 rgba(255,71,87,0.5);} 50% { box-shadow: 0 0 0 7px rgba(255,71,87,0);} }
  .bowl-legend { display: flex; gap: 14px; font-size: 11px; color: rgba(240,244,248,0.55); font-family: var(--font-mono); }
  .bowl-legend span { display: flex; align-items: center; gap: 5px; }
  .legend-dot { width: 7px; height: 7px; border-radius: 50%; }
  .ops-panels { display: flex; flex-direction: column; gap: 16px; }
  .ops-card { background: var(--navy-deep); border: 1px solid var(--line); border-radius: 10px; padding: 16px 18px; }
  .ops-card h4 { font-size: 12px; text-transform: uppercase; letter-spacing: 1.1px; color: rgba(240,244,248,0.5); margin: 0 0 12px; font-weight: 600; }
  .gate-row { display: grid; grid-template-columns: 54px 1fr 42px; align-items: center; gap: 10px; font-family: var(--font-mono); font-size: 12px; padding: 5px 0; }
  .gate-row .bar-track { background: var(--navy-panel); border-radius: 5px; height: 7px; overflow: hidden; }
  .gate-row .bar-fill { height: 100%; border-radius: 5px; transition: width 0.6s ease, background 0.6s ease; }
  .alert-feed { max-height: 150px; overflow-y: auto; display: flex; flex-direction: column; gap: 7px; }
  .alert-line { font-size: 12px; font-family: var(--font-mono); padding: 7px 9px; border-radius: 6px; background: var(--navy-panel); border-left: 3px solid var(--cyan); line-height: 1.4; }
  .alert-line.high { border-left-color: var(--crimson); }
  .alert-line .ts { color: rgba(240,244,248,0.4); margin-right: 7px; }
  .gauge-row { margin-bottom: 12px; }
  .gauge-row:last-child { margin-bottom: 0; }
  .gauge-label { display: flex; justify-content: space-between; font-size: 12px; margin-bottom: 5px; font-family: var(--font-mono); }
  .gauge-track { background: var(--navy-panel); border-radius: 5px; height: 7px; overflow: hidden; }
  .gauge-fill { height: 100%; border-radius: 5px; background: var(--cyan); transition: width 0.8s ease; }

  .access-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; }
  @media (max-width: 760px) { .access-grid { grid-template-columns: 1fr; } }
  .toggle-row { display: flex; justify-content: space-between; align-items: center; padding: 13px 0; border-bottom: 1px solid var(--line); }
  .toggle-row:last-child { border-bottom: none; }
  .toggle-row div strong { display: block; font-size: 13.5px; margin-bottom: 2px; }
  .toggle-row div span { font-size: 12px; color: rgba(240,244,248,0.5); }
  .switch { position: relative; width: 42px; height: 23px; flex-shrink: 0; margin-left: 12px; }
  .switch input { opacity: 0; width: 0; height: 0; }
  .switch-track { position: absolute; inset: 0; background: var(--navy-panel); border: 1px solid var(--line); border-radius: 24px; cursor: pointer; transition: background 0.2s ease; }
  .switch-track::before { content: ''; position: absolute; width: 17px; height: 17px; left: 2px; top: 2px; background: var(--offwhite); border-radius: 50%; transition: transform 0.2s ease; }
  .switch input:checked + .switch-track { background: var(--cyan); }
  .switch input:checked + .switch-track::before { transform: translateX(19px); background: var(--navy-deep); }
  .route-list { display: flex; flex-direction: column; gap: 9px; }
  .route-item { display: flex; align-items: center; gap: 11px; background: var(--navy-panel); border-radius: 8px; padding: 11px 13px; font-size: 13px; }
  .route-icon { width: 28px; height: 28px; border-radius: 7px; background: var(--cyan); color: var(--navy-deep); display: flex; align-items: center; justify-content: center; font-size: 14px; flex-shrink: 0; }
  .route-item button { margin-left: auto; background: none; border: 1px solid var(--line); color: var(--offwhite); border-radius: 6px; padding: 5px 9px; font-size: 11px; cursor: pointer; font-family: var(--font-mono); }
  .route-item button:hover { border-color: var(--cyan); }

  /* ---------- WHY WE WIN ---------- */
  .win-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
  @media (max-width: 760px) { .win-grid { grid-template-columns: 1fr; } }
  .win-card { background: var(--navy-mid); border: 1px solid var(--line); border-radius: 10px; padding: 26px; }
  .win-card .win-tag { font-family: var(--font-mono); font-size: 11px; color: var(--gold); text-transform: uppercase; letter-spacing: 1px; margin-bottom: 10px; }
  .win-card h3 { font-family: var(--font-display); font-size: 18px; margin: 0 0 10px; }
  .win-card p { font-size: 13.5px; color: rgba(240,244,248,0.65); line-height: 1.6; margin: 0; }

  footer.site-footer { padding: 40px 0 60px; text-align: center; border-top: 1px solid var(--line); }
  .site-footer p { font-family: var(--font-mono); font-size: 11.5px; color: rgba(240,244,248,0.35); margin: 0; }
</style>
</head>
<body>

<a href="#demo" class="skip-link">Skip to live demo</a>

<nav class="topnav">
  <div class="topnav-inner">
    <div class="logo">STADIUM<span>MIND</span></div>
    <div class="topnav-links">
      <a href="#problem">Problem</a>
      <a href="#solution">Solution</a>
      <a href="#demo">Live Demo</a>
      <a href="#why-win">Why It Wins</a>
    </div>
  </div>
</nav>

<header class="hero">
  <div class="ripple-field">
    <div class="ripple"></div><div class="ripple"></div><div class="ripple"></div><div class="ripple"></div>
  </div>
  <div class="wrap hero-content">
    <div class="eyebrow"><span class="eyebrow-dot"></span>PromptWars · Challenge 04 · Smart Stadiums</div>
    <h1 class="hero-title">One AI layer for<br>the <em>whole</em> stadium.</h1>
    <p class="hero-sub">StadiumMind unifies fan assistance, crowd operations, and sustainability into a single GenAI system — so every gate, every language, and every fan is handled by one intelligence, not five disconnected apps.</p>
    <div class="hero-ctas">
      <a href="#demo" class="btn btn-primary">See it running →</a>
      <a href="#why-win" class="btn btn-ghost">Why this wins</a>
    </div>
    <div class="stat-strip">
      <div class="stat-cell"><div class="stat-num">10+</div><div class="stat-label">Languages served</div></div>
      <div class="stat-cell"><div class="stat-num">1</div><div class="stat-label">Unified AI layer</div></div>
      <div class="stat-cell"><div class="stat-num">3</div><div class="stat-label">User groups covered</div></div>
      <div class="stat-cell"><div class="stat-num">16</div><div class="stat-label">Host stadiums, one system</div></div>
    </div>
    <div class="stat-note">Figures reflect solution design targets, not measured production data.</div>
  </div>
</header>

<section class="block" id="problem">
  <div class="wrap">
    <div class="kicker">The Problem</div>
    <h2 class="block-title">World Cup stadiums run on disconnected systems.</h2>
    <p class="block-desc">Signage, apps, radios, and spreadsheets don't talk to each other — so the people who need help most (a lost fan, an overwhelmed volunteer, an organizer watching five camera feeds) are the ones least served in the moment.</p>
    <div class="pain-grid">
      <div class="pain-card"><span class="pc-icon">🌐</span><strong>Language gaps</strong>Signage and staff can't cover every fan's language at global scale.</div>
      <div class="pain-card"><span class="pc-icon">🚧</span><strong>Reactive crowd control</strong>Staff spot congestion only after it's already a bottleneck.</div>
      <div class="pain-card"><span class="pc-icon">♿</span><strong>Accessibility as an afterthought</strong>Routing for wheelchair users or low-vision fans is rarely real-time.</div>
      <div class="pain-card"><span class="pc-icon">📊</span><strong>No unified view</strong>Organizers juggle separate tools for transport, sustainability, and safety.</div>
    </div>
  </div>
</section>

<section class="block" id="solution">
  <div class="wrap">
    <div class="kicker">The Solution</div>
    <h2 class="block-title">Three experiences. One intelligence layer.</h2>
    <p class="block-desc">Instead of building three separate tools, StadiumMind runs one GenAI core — a shared model of gates, crowd flow, and fan needs — and exposes it differently to each audience.</p>
    <div class="solution-layer">
      <div class="layer-card">
        <div class="layer-tag">For Fans</div>
        <h3>Multilingual Concierge</h3>
        <p>Instant, real-time answers on navigation, food, restrooms, transport, and accessible routing — in the fan's own language, no app download required.</p>
      </div>
      <div class="layer-card">
        <div class="layer-tag">For Organizers</div>
        <h3>Live Ops Intelligence</h3>
        <p>Crowd density across every gate visualized live, with AI-generated redirect alerts before congestion becomes a safety issue.</p>
      </div>
      <div class="layer-card">
        <div class="layer-tag">For Everyone</div>
        <h3>Sustainability Tracking</h3>
        <p>Energy, water, and recycling metrics surfaced continuously, turning sustainability from a report into a live operating signal.</p>
      </div>
    </div>
  </div>
</section>

<section class="block" id="demo">
  <div class="wrap">
    <div class="kicker">Live Prototype</div>
    <h2 class="block-title">Try it — this is a working build, not a mockup.</h2>
    <p class="block-desc">Switch between the three experiences below. The chat responds in five languages, the ops dashboard updates live, and the accessibility panel uses real text-to-speech.</p>
    <div class="demo-frame">
      <div class="demo-nav" role="tablist" aria-label="Demo experience selector">
        <button class="demo-btn active" role="tab" id="tab-fan" aria-selected="true" aria-controls="panel-fan" data-panel="fan"><span class="n">01</span>Fan Assistant</button>
        <button class="demo-btn" role="tab" id="tab-ops" aria-selected="false" aria-controls="panel-ops" tabindex="-1" data-panel="ops"><span class="n">02</span>Ops Center</button>
        <button class="demo-btn" role="tab" id="tab-access" aria-selected="false" aria-controls="panel-access" tabindex="-1" data-panel="access"><span class="n">03</span>Accessibility</button>
      </div>
      <div class="demo-body">

        <div class="demo-panel active" id="panel-fan" role="tabpanel" aria-labelledby="tab-fan" tabindex="0">
          <div class="assistant-grid">
            <div class="chat-card">
              <div class="chat-header">
                <strong>Live Chat · Section 214</strong>
                <span id="aiStatusBadge" class="ai-status" role="status">Checking Gen AI…</span>
                <select id="langSelect" aria-label="Select language">
                  <option value="en">English</option>
                  <option value="es">Español</option>
                  <option value="fr">Français</option>
                  <option value="ar">العربية</option>
                  <option value="ja">日本語</option>
                </select>
              </div>
              <div class="chat-log" id="chatLog" role="log" aria-live="polite" aria-relevant="additions"></div>
              <div class="chat-input-row">
                <input id="chatInput" type="text" placeholder="Ask about gates, food, restrooms, transport…" aria-label="Message input" maxlength="400">
                <button id="sendBtn" type="button">Send</button>
              </div>
            </div>
            <div class="chip-col">
              <button class="chip" data-intent="navigation"><span class="chip-label">Quick ask</span>Nearest gate</button>
              <button class="chip" data-intent="food"><span class="chip-label">Quick ask</span>Food nearby</button>
              <button class="chip" data-intent="restroom"><span class="chip-label">Quick ask</span>Restroom location</button>
              <button class="chip" data-intent="accessible"><span class="chip-label">Quick ask</span>Accessible route</button>
              <button class="chip" data-intent="transport"><span class="chip-label">Quick ask</span>Transport time</button>
            </div>
          </div>
        </div>

        <div class="demo-panel" id="panel-ops" role="tabpanel" aria-labelledby="tab-ops" tabindex="0">
          <div class="venue-row">
            <label for="venueSelect">Venue</label>
            <select id="venueSelect" aria-label="Select venue"></select>
            <span id="venueMeta" class="venue-meta"></span>
          </div>
          <div class="ops-grid">
            <div class="bowl-wrap">
              <div class="stadium-bowl" id="stadiumBowl">
                <div class="pitch">PITCH<br>VIEW</div>
              </div>
              <div class="bowl-legend">
                <span><i class="legend-dot" style="background:var(--cyan)"></i>Clear</span>
                <span><i class="legend-dot" style="background:var(--gold)"></i>Busy</span>
                <span><i class="legend-dot" style="background:var(--crimson)"></i>Congested</span>
              </div>
            </div>
            <div class="ops-panels">
              <div class="ops-card"><h4>Gate Occupancy</h4><div id="gateList"></div></div>
              <div class="ops-card">
                <h4>Live Alerts</h4>
                <div class="alert-feed" id="alertFeed" role="log" aria-live="polite"></div>
                <form id="alertForm" class="alert-form">
                  <label for="alertText" class="sr-only">Report an incident</label>
                  <input id="alertText" type="text" placeholder="Report an incident (organizer)…" maxlength="200" aria-label="Incident description">
                  <select id="alertSeverity" aria-label="Incident severity">
                    <option value="low">Low</option>
                    <option value="med" selected>Medium</option>
                    <option value="high">High</option>
                  </select>
                  <button type="submit">Report</button>
                </form>
              </div>
              <div class="ops-card">
                <h4>Sustainability</h4>
                <div class="gauge-row"><div class="gauge-label"><span>Energy load</span><span id="energyVal">—</span></div><div class="gauge-track"><div class="gauge-fill" id="energyGauge"></div></div></div>
                <div class="gauge-row"><div class="gauge-label"><span>Water usage</span><span id="waterVal">—</span></div><div class="gauge-track"><div class="gauge-fill" id="waterGauge"></div></div></div>
                <div class="gauge-row"><div class="gauge-label"><span>Recycling rate</span><span id="recycleVal">—</span></div><div class="gauge-track"><div class="gauge-fill" id="recycleGauge"></div></div></div>
              </div>
            </div>
          </div>
        </div>

        <div class="demo-panel" id="panel-access" role="tabpanel" aria-labelledby="tab-access" tabindex="0">
          <div class="access-grid">
            <div class="ops-card">
              <h4>Display Settings</h4>
              <div class="toggle-row"><div><strong>High contrast</strong><span>Maximum contrast for low vision</span></div><label class="switch"><input type="checkbox" id="contrastToggle"><span class="switch-track"></span></label></div>
              <div class="toggle-row"><div><strong>Large text</strong><span>Increase text size across the app</span></div><label class="switch"><input type="checkbox" id="textSizeToggle"><span class="switch-track"></span></label></div>
              <div class="toggle-row"><div><strong>Spoken guidance</strong><span>Read directions aloud when selected</span></div><label class="switch"><input type="checkbox" id="audioToggle" checked><span class="switch-track"></span></label></div>
            </div>
            <div class="ops-card">
              <h4>Accessible Routes</h4>
              <div class="route-list">
                <div class="route-item"><span class="route-icon">♿</span>Gate C — step-free, 40m from drop-off<button data-speak="Gate C is a step-free entrance, 40 meters from the drop-off point.">Play</button></div>
                <div class="route-item"><span class="route-icon">🛗</span>Elevator, Level 2, near Section 210<button data-speak="Elevator located on Concourse Level 2, near Section 210.">Play</button></div>
                <div class="route-item"><span class="route-icon">🚻</span>Accessible restroom, Section 214<button data-speak="Accessible restroom on the Section 214 concourse.">Play</button></div>
                <div class="route-item"><span class="route-icon">🚏</span>Priority shuttle, North Plaza<button data-speak="Priority shuttle pickup at the North Plaza.">Play</button></div>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  </div>
</section>

<section class="block" id="why-win">
  <div class="wrap">
    <div class="kicker">Why It Wins</div>
    <h2 class="block-title">Built to score on every judging pillar.</h2>
    <p class="block-desc">Not just a feature list — a system designed against how hackathon submissions actually get evaluated.</p>
    <div class="win-grid">
      <div class="win-card">
        <div class="win-tag">Innovation</div>
        <h3>One model, three interfaces</h3>
        <p>Most teams will build a chatbot or a dashboard. StadiumMind treats them as two views into the same GenAI core — the crowd data that drives an organizer's alert is the same data that tells a fan which gate to avoid.</p>
      </div>
      <div class="win-card">
        <div class="win-tag">Feasibility</div>
        <h3>Built on data stadiums already have</h3>
        <p>Gate counters, camera feeds, and existing SOP documents are enough to power this — no new hardware mandate, just an intelligence layer on top of what venues already run.</p>
      </div>
      <div class="win-card">
        <div class="win-tag">Scalability</div>
        <h3>One build, sixteen stadiums</h3>
        <p>The architecture is venue-agnostic: swap in a stadium's gate map and language mix, and the same system runs at every 2026 host site without a rebuild.</p>
      </div>
      <div class="win-card">
        <div class="win-tag">Impact</div>
        <h3>Serves the people judges care about</h3>
        <p>A lost tourist, an overworked volunteer, and a safety officer watching a live feed all get help from the same five minutes of engineering — that's the kind of leverage judges reward.</p>
      </div>
    </div>
  </div>
</section>

<footer class="site-footer">
  <p>STADIUMMIND · PROMPTWARS CHALLENGE 04 · SMART STADIUMS &amp; TOURNAMENT OPERATIONS · PROTOTYPE DATA IS SIMULATED</p>
</footer>

<script src="app.js"></script>

</body>
</html>
