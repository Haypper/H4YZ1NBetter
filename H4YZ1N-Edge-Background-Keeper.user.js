// ==UserScript==
// @name         H4YZ1N Edge Background Keeper - Xbox One S
// @namespace    https://github.com/Haypper/H4YZ1NBetter
// @version      1.0
// @description  Mantem a aba viva, salva estado e restaura rapido quando o Xbox suspende o Edge
// @match        *://*/*
// @grant        none
// @run-at       document-start
// ==/UserScript==
(function() {
  'use strict';

  // 1. Engana sites que pausam quando a aba fica oculta
  try {
    Object.defineProperty(document, 'hidden', { get: () => false, configurable: true });
    Object.defineProperty(document, 'visibilityState', { get: () => 'visible', configurable: true });
  } catch(e) {}

  // Bloqueia o evento que faz o site pausar
  window.addEventListener('visibilitychange', (e) => { e.stopImmediatePropagation(); }, true);
  document.addEventListener('visibilitychange', (e) => { e.stopImmediatePropagation(); }, true);
  window.addEventListener('pagehide', (e) => { e.preventDefault(); }, true);

  // 2. Tenta nao deixar a pagina descarregar
  window.addEventListener('beforeunload', (e) => {
    e.preventDefault();
    e.returnValue = '';
    return '';
  });

  // 3. Salva estado a cada 2s pra restaurar na volta
  setInterval(() => {
    try {
      localStorage.setItem('h4yz1n_last_alive', String(Date.now()));
      localStorage.setItem('h4yz1n_last_url', location.href);
      localStorage.setItem('h4yz1n_scroll', String(window.scrollY || 0));
    } catch(e) {}
  }, 2000);

  // Restaura scroll quando voltar
  window.addEventListener('load', () => {
    try {
      const y = parseInt(localStorage.getItem('h4yz1n_scroll') || '0', 10);
      if (y > 0) window.scrollTo(0, y);
    } catch(e) {}
  });

  // 4. Keep-alive: Wake Lock + audio silencioso
  let audioCtx = null, wakeLock = null, ativo = false;

  async function pedirWakeLock() {
    try {
      if ('wakeLock' in navigator) {
        wakeLock = await navigator.wakeLock.request('screen');
        wakeLock.addEventListener('release', () => { wakeLock = null; });
      }
    } catch(e) {}
  }

  function iniciarAudioSilencioso() {
    try {
      if (audioCtx) return;
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      gain.gain.value = 0.0001; // inaudivel, so pra segurar sessao de midia
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      if (audioCtx.resume) audioCtx.resume();
    } catch(e) {}
  }

  // Heartbeat pra manter timers vivos
  setInterval(() => {
    // so mantem o loop acordado, nao faz requisicao pesada
    document.title = document.title;
  }, 1000);

  // 5. Painel flutuante
  function criarPainel() {
    if (document.getElementById('h4yz1n-keeper')) return;
    const div = document.createElement('div');
    div.id = 'h4yz1n-keeper';
    div.style.cssText = 'position:fixed;bottom:12px;right:12px;z-index:999999;background:#000;color:#0f0;padding:10px 12px;border:2px solid #0f0;border-radius:10px;font-family:sans-serif;font-size:14px;';
    div.innerHTML = '<b>H4YZ1N KEEPER</b><br><span id="h4yz1n-status">OFF - clique pra ativar</span><br><button id="h4yz1n-btn" style="margin-top:6px;padding:6px 10px;background:#0f0;border:0;border-radius:6px;font-weight:bold;">ATIVAR KEEP-ALIVE</button>';
    (document.body || document.documentElement).appendChild(div);

    document.getElementById('h4yz1n-btn').onclick = async () => {
      ativo = !ativo;
      if (ativo) {
        await pedirWakeLock();
        iniciarAudioSilencioso();
        document.getElementById('h4yz1n-status').textContent = 'ON - tentando manter vivo';
        document.getElementById('h4yz1n-btn').textContent = 'DESATIVAR';
      } else {
        if (wakeLock) { try { await wakeLock.release(); } catch(e){} }
        document.getElementById('h4yz1n-status').textContent = 'OFF';
        document.getElementById('h4yz1n-btn').textContent = 'ATIVAR KEEP-ALIVE';
      }
    };
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', criarPainel);
  } else {
    criarPainel();
  }

  // Tenta reativar Wake Lock quando voltar
  document.addEventListener('visibilitychange', () => { if (ativo) pedirWakeLock(); });
})();
