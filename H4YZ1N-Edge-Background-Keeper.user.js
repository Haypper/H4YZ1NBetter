// ==UserScript==
// @name         H4YZ1N Edge Background Keeper - YouTube + 【entity-SoundCloud¦canonical_name=SoundCloud】
// @namespace    https://github.com/Haypper/H4YZ1NBetter
// @version      1.2
// @description  Segura musica do YouTube e 【entity-SoundCloud¦canonical_name=SoundCloud】, bloqueia pause automatico no 【entity-Xbox¦canonical_name=Xbox】 One S
// @match        *://*.youtube.com/*
// @match        *://*.soundcloud.com/*
// @match        *://*/*
// @grant        none
// @run-at       document-start
// ==/UserScript==
(function() {
  'use strict';
  window.__h4yz1n_keepMusic = false;
  window.__h4yz1n_userPaused = false;

  const isYT = location.hostname.includes('youtube.com');
  const isSC = location.hostname.includes('soundcloud.com');

  // 1. Engana o site pra nao pausar
  try {
    Object.defineProperty(document, 'hidden', { get: () => false, configurable: true });
    Object.defineProperty(document, 'visibilityState', { get: () => 'visible', configurable: true });
  } catch(e) {}
  window.addEventListener('visibilitychange', (e) => { e.stopImmediatePropagation(); forcarPlay(); }, true);
  document.addEventListener('visibilitychange', (e) => { e.stopImmediatePropagation(); forcarPlay(); }, true);

  // 2. Bloqueia pause automatico
  const pauseOriginal = HTMLMediaElement.prototype.pause;
  HTMLMediaElement.prototype.pause = function() {
    if (window.__h4yz1n_keepMusic && !window.__h4yz1n_userPaused) {
      this.play().catch(()=>{});
      return;
    }
    return pauseOriginal.call(this);
  };

  // Detecta se VOCE pausou de verdade
  document.addEventListener('click', (e) => {
    const t = e.target.closest('button, a');
    if (t && (t.getAttribute('aria-label') || '').toLowerCase().includes('paus')) {
      window.__h4yz1n_userPaused = true;
      setTimeout(()=>{ window.__h4yz1n_userPaused = false; }, 3000);
    }
  }, true);

  function forcarPlay() {
    if (!window.__h4yz1n_keepMusic) return;

    // Geral: audio e video
    document.querySelectorAll('audio, video').forEach(m => {
      if (m.paused && !window.__h4yz1n_userPaused) m.play().catch(()=>{});
    });

    // YouTube: clica no play se tiver pausado
    if (isYT) {
      const btn = document.querySelector('.ytp-play-button');
      if (btn && (btn.getAttribute('aria-label') || '').toLowerCase().includes('reproduzir')) {
        btn.click();
      }
      const video = document.querySelector('video');
      if (video && video.paused && !window.__h4yz1n_userPaused) video.play().catch(()=>{});
    }

    // SoundCloud: clica no play se tiver pausado
    if (isSC) {
      const scBtn = document.querySelector('.playButton:not(.playing), .sc-button-play');
      if (scBtn && !document.querySelector('audio')?.paused === false) {
        // so clica se nenhum audio ta tocando
        const aud = document.querySelector('audio');
        if (aud && aud.paused) scBtn.click();
      }
      const aud2 = document.querySelector('audio');
      if (aud2 && aud2.paused && !window.__h4yz1n_userPaused) aud2.play().catch(()=>{});
    }

    try { if ('mediaSession' in navigator) navigator.mediaSession.playbackState = 'playing'; } catch(e) {}
    if (window.__h4yz1n_audioCtx && window.__h4yz1n_audioCtx.state === 'suspended') window.__h4yz1n_audioCtx.resume().catch(()=>{});
  }

  // Vigia a cada 400ms
  setInterval(forcarPlay, 400);

  // Audio silencioso pra segurar sessao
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

  // Painel
  function criarPainel() {
    if (document.getElementById('h4yz1n-keeper')) return;
    const div = document.createElement('div');
    div.id = 'h4yz1n-keeper';
    div.style.cssText = 'position:fixed;bottom:12px;right:12px;z-index:999999;background:#000;color:#0f0;padding:10px 12px;border:2px solid #0f0;border-radius:10px;font-family:sans-serif;font-size:14px;';
    div.innerHTML = '<b>H4YZ1N KEEPER v1.2</b><br><span id="h4yz1n-status">OFF - ' + (isYT ? 'YOUTUBE' : isSC ? 'SOUNDCLOUD' : 'SITE') + '</span><br><button id="h4yz1n-btn" style="margin-top:6px;padding:8px 10px;background:#0f0;border:0;border-radius:6px;font-weight:bold;width:100%;">ATIVAR MUSICA</button>';
    (document.body || document.documentElement).appendChild(div);
    document.getElementById('h4yz1n-btn').onclick = async () => {
      const ligado = !window.__h4yz1n_keepMusic;
      window.__h4yz1n_keepMusic = ligado;
      window.__h4yz1n_userPaused = false;
      if (ligado) {
        await pedirWakeLock();
        iniciarAudio();
        forcarPlay();
        document.getElementById('h4yz1n-status').textContent = 'ON - MUSICA SEGURADA';
        document.getElementById('h4yz1n-btn').textContent = 'DESATIVAR';
      } else {
        document.getElementById('h4yz1n-status').textContent = 'OFF';
        document.getElementById('h4yz1n-btn').textContent = 'ATIVAR MUSICA';
      }
    };
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', criarPainel);
  else criarPainel();
})();