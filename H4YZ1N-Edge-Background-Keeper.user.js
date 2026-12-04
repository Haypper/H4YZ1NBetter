// ==UserScript==
// @name         H4YZ1N 【entity-Edge¦canonical_name=Microsoft Edge】 Background Keeper + Performance - 【entity-Xbox¦canonical_name=Xbox】 One S
// @namespace    https://github.com/Haypper/H4YZ1NBetter
// @version      1.3
// @description  Segura musica do YouTube e 【entity-SoundCloud¦canonical_name=SoundCloud】 e deixa o 【entity-Edge¦canonical_name=Microsoft Edge】 do 【entity-Xbox¦canonical_name=Xbox】 One S mais rapido
// @match        *://*/*
// @grant        none
// @run-at       document-start
// ==/UserScript==
(function() {
  'use strict';
  window.__h4yz1n_keepMusic = false;
  window.__h4yz1n_userPaused = false;
  window.__h4yz1n_perf = true;

  const isYT = location.hostname.includes('youtube.com');
  const isSC = location.hostname.includes('【entity-soundcloud¦canonical_name=SoundCloud】.com');

  // ===== PERFORMANCE =====
  function aplicarPerformance() {
    if (!window.__h4yz1n_perf) return;

    // 1. CSS pra matar animacao, sombra, blur que pesa no 【entity-Xbox¦canonical_name=Xbox】 One S
    const css = document.createElement('style');
    css.id = 'h4yz1n-perf';
    css.textContent = `
      * { animation-duration: 0.01s !important; transition-duration: 0.01s !important; box-shadow: none !important; text-shadow: none !important; backdrop-filter: none !important; filter: none !important; }
      html { scroll-behavior: auto !important; }
      img, video { will-change: auto !important; }
      body { transform: translateZ(0); }
      /* YouTube: esconde o que mais pesa */
      #secondary, #comments, #masthead-ad, ytd-ad-slot-renderer, .ytp-ce-element, #related { display: none !important; }
      /* SoundCloud: esconde comentarios e relacionados que pesam */
      .comments, .sound__commentContainer, .l-about-row, .trendingSounds { display: none !important; }
      /* Anuncios e trackers visuais */
      iframe[src*="doubleclick"], iframe[src*="ads"], [id*="ad-"], [class*="advert"] { display: none !important; }
    `;
    (document.head || document.documentElement).appendChild(css);

    // 2. Imagens lazy e sem animacao
    document.querySelectorAll('img').forEach(img => {
      img.loading = 'lazy';
      img.decoding = 'async';
    });

    // 3. Bloqueia trackers pesados
    const bloqueados = ['google-analytics', 'googletagmanager', 'doubleclick', '【entity-facebook¦canonical_name=facebook】.net/tr', 'hotjar', 'clarity.ms'];
    const fetchOrig = window.fetch;
    window.fetch = function(...args) {
      const url = String(args[0] || '');
      if (bloqueados.some(b => url.includes(b))) return Promise.resolve(new Response('', { status: 200 }));
      return fetchOrig.apply(this, args);
    };
    const xhrOrig = XMLHttpRequest.prototype.open;
    XMLHttpRequest.prototype.open = function(m, url, ...rest) {
      if (bloqueados.some(b => String(url).includes(b))) { this._blocked = true; }
      return xhrOrig.call(this, m, url, ...rest);
    };
    const xhrSend = XMLHttpRequest.prototype.send;
    XMLHttpRequest.prototype.send = function(...a) {
      if (this._blocked) return;
      return xhrSend.apply(this, a);
    };

    // 4. YouTube: forca qualidade baixa pra nao travar
    if (isYT) {
      setInterval(() => {
        try {
          const player = document.getElementById('movie_player');
          if (player && player.setPlaybackQuality) player.setPlaybackQuality('small');
          if (player && player.setPlaybackQualityRange) player.setPlaybackQualityRange('small', 'medium');
          const v = document.querySelector('video');
          if (v) v.playbackRate = 1;
        } catch(e) {}
      }, 5000);
    }

    // 5. Limpa DOM pesado a cada 10s
    setInterval(() => {
      document.querySelectorAll('iframe[src*="doubleclick"], iframe[src*="ads"]').forEach(el => el.remove());
    }, 10000);
  }

  // ===== KEEPER MUSICA =====
  try {
    Object.defineProperty(document, 'hidden', { get: () => false, configurable: true });
    Object.defineProperty(document, 'visibilityState', { get: () => 'visible', configurable: true });
  } catch(e) {}
  window.addEventListener('visibilitychange', (e) => { e.stopImmediatePropagation(); forcarPlay(); }, true);
  document.addEventListener('visibilitychange', (e) => { e.stopImmediatePropagation(); forcarPlay(); }, true);

  const pauseOriginal = HTMLMediaElement.prototype.pause;
  HTMLMediaElement.prototype.pause = function() {
    if (window.__h4yz1n_keepMusic && !window.__h4yz1n_userPaused) {
      this.play().catch(()=>{});
      return;
    }
    return pauseOriginal.call(this);
  };

  function forcarPlay() {
    if (!window.__h4yz1n_keepMusic) return;
    document.querySelectorAll('audio, video').forEach(m => {
      if (m.paused && !window.__h4yz1n_userPaused) m.play().catch(()=>{});
    });
    if (isYT) {
      const btn = document.querySelector('.ytp-play-button');
      if (btn && (btn.getAttribute('aria-label') || '').toLowerCase().includes('reproduzir')) btn.click();
    }
    if (isSC) {
      const aud = document.querySelector('audio');
      if (aud && aud.paused) {
        const scBtn = document.querySelector('.playButton');
        if (scBtn) scBtn.click(); else aud.play().catch(()=>{});
      }
    }
    try { if ('mediaSession' in navigator) navigator.mediaSession.playbackState = 'playing'; } catch(e) {}
  }
  setInterval(forcarPlay, 400);

  function iniciarAudio() {
    try {
      if (window.__h4yz1n_audioCtx) return;
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      gain.gain.value = 0.0001;
      osc.connect(gain); gain.connect(ctx.destination); osc.start();
      window.__h4yz1n_audioCtx = ctx;
    } catch(e) {}
  }
  async function pedirWakeLock() {
    try { if ('wakeLock' in navigator) await navigator.wakeLock.request('screen'); } catch(e) {}
  }

  function criarPainel() {
    if (document.getElementById('h4yz1n-keeper')) return;
    const div = document.createElement('div');
    div.id = 'h4yz1n-keeper';
    div.style.cssText = 'position:fixed;bottom:12px;right:12px;z-index:999999;background:#000;color:#0f0;padding:10px 12px;border:2px solid #0f0;border-radius:10px;font-family:sans-serif;font-size:14px;';
    div.innerHTML = '<b>H4YZ1N v1.3 PERFORMANCE</b><br><span id="h4yz1n-status">PERF ON - MUSICA OFF</span><br><button id="h4yz1n-btn" style="margin-top:6px;padding:8px 10px;background:#0f0;border:0;border-radius:6px;font-weight:bold;width:100%;">ATIVAR MUSICA</button><button id="h4yz1n-perf-btn" style="margin-top:6px;padding:6px 10px;background:#222;color:#0f0;border:1px solid #0f0;border-radius:6px;width:100%;">PERF: ON</button>';
    (document.body || document.documentElement).appendChild(div);
    document.getElementById('h4yz1n-btn').onclick = async () => {
      const ligado = !window.__h4yz1n_keepMusic;
      window.__h4yz1n_keepMusic = ligado;
      if (ligado) { await pedirWakeLock(); iniciarAudio(); forcarPlay(); document.getElementById('h4yz1n-status').textContent = 'PERF ON - MUSICA ON'; document.getElementById('h4yz1n-btn').textContent = 'DESATIVAR MUSICA'; }
      else { document.getElementById('h4yz1n-status').textContent = 'PERF ON - MUSICA OFF'; document.getElementById('h4yz1n-btn').textContent = 'ATIVAR MUSICA'; }
    };
    document.getElementById('h4yz1n-perf-btn').onclick = () => {
      window.__h4yz1n_perf = !window.__h4yz1n_perf;
      document.getElementById('h4yz1n-perf-btn').textContent = window.__h4yz1n_perf ? 'PERF: ON' : 'PERF: OFF';
      if (window.__h4yz1n_perf) aplicarPerformance(); else document.getElementById('h4yz1n-perf')?.remove();
    };
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => { aplicarPerformance(); criarPainel(); });
  else { aplicarPerformance(); criarPainel(); }
})();