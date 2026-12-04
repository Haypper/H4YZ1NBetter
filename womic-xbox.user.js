// ==UserScript==
// @name         H4YZ1N WO Mic Xbox - iPhone como Mic no Edge
// @namespace    https://github.com/Haypper/H4YZ1NBetter
// @version      1.0.0
// @description  Usa o iPhone 14 como microfone no Edge do Xbox One S via WebRTC (substituto do WO Mic dentro do navegador)
// @match        *://*/*
// @grant        none
// @run-at       document-end
// ==/UserScript==

(function () {
  if (window.__H4YZ1N_WOMIC_XBOX) return;
  window.__H4YZ1N_WOMIC_XBOX = true;

  const isIPhone = /iPhone|iPad|iPod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  let peer = null, localStream = null, remoteStream = null, currentCall = null;
  let analyser = null, audioCtx = null, meterTimer = null;
  let muted = false;

  // --- Override do getUserMedia: xCloud passa a receber o mic do iPhone ---
  const origGUM = navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices);
  navigator.mediaDevices.getUserMedia = async function (constraints) {
    if (constraints && constraints.audio && window.__H4YZ1N_REMOTE_MIC) {
      console.log('[H4YZ1N WO Mic] Devolvendo mic do iPhone');
      return new MediaStream(window.__H4YZ1N_REMOTE_MIC.getAudioTracks().map(t => t.clone()));
    }
    return origGUM(constraints);
  };

  // --- Painel ---
  const panel = document.createElement('div');
  panel.id = 'h4yz1n-womic-panel';
  panel.innerHTML = `
    <div id="h4w-head" style="cursor:move;background:#7c3aed;color:#fff;padding:10px 12px;font-weight:800;border-radius:12px 12px 0 0;display:flex;justify-content:space-between;align-items:center;">
      <span>🎤 H4YZ1N WO Mic Xbox</span>
      <button id="h4w-close" style="background:#fff;color:#000;border:0;border-radius:8px;padding:2px 8px;font-weight:800;">X</button>
    </div>
    <div style="padding:12px;background:#111;color:#fff;border-radius:0 0 12px 12px;font-family:sans-serif;font-size:14px;">
      <div style="opacity:.8;margin-bottom:8px;">Modo detectado: <b>${isIPhone ? 'iPhone - Transmissor' : 'Xbox / PC - Receptor'}</b></div>
      <label>Código da sala</label>
      <input id="h4w-code" value="1234" inputmode="numeric" style="width:100%;padding:10px;margin:6px 0 10px;border-radius:8px;border:0;background:#222;color:#fff;font-size:18px;text-align:center;letter-spacing:4px;" />
      <div style="display:flex;gap:8px;">
        <button id="h4w-tx" style="flex:1;background:#22c55e;color:#000;border:0;border-radius:10px;padding:12px;font-weight:800;">📱 Transmitir Mic</button>
        <button id="h4w-rx" style="flex:1;background:#3b82f6;color:#fff;border:0;border-radius:10px;padding:12px;font-weight:800;">🎮 Conectar no iPhone</button>
      </div>
      <div id="h4w-status" style="margin:10px 0;padding:10px;background:#222;border-radius:8px;">Aguardando...</div>
      <div style="display:flex;align-items:center;gap:8px;">
        <span>Nível</span>
        <div style="flex:1;height:12px;background:#222;border-radius:99px;overflow:hidden;"><div id="h4w-meter" style="height:100%;width:0%;background:#22c55e;"></div></div>
        <button id="h4w-mute" style="background:#f59e0b;border:0;border-radius:8px;padding:6px 10px;font-weight:800;">Mutar</button>
      </div>
      <label style="display:flex;gap:8px;align-items:center;margin-top:10px;"><input id="h4w-monitor" type="checkbox" /> Ouvir teste no Xbox (só pra testar, depois desliga)</label>
      <audio id="h4w-audio" playsinline style="width:100%;margin-top:8px;"></audio>
      <div style="opacity:.6;font-size:12px;margin-top:8px;">Mesmo Wi-Fi nos dois. Código igual nos dois. No Xbox, abra xbox.com/play DEPOIS de conectar.</div>
    </div>
  `;
  panel.style.cssText = 'position:fixed;right:12px;bottom:12px;width:340px;max-width:92vw;z-index:999999;box-shadow:0 10px 40px rgba(0,0,0,.5);border-radius:12px;';
  document.body.appendChild(panel);

  const $ = id => document.getElementById(id);
  const statusEl = $('h4w-status');
  const log = m => { statusEl.textContent = m; console.log('[H4YZ1N WO Mic]', m); };
  const getCode = () => ($('h4w-code').value || '1234').trim().replace(/[^a-zA-Z0-9]/g, '') || '1234';

  // Arrastar painel
  (function () {
    let sx = 0, sy = 0, dragging = false;
    $('h4w-head').addEventListener('pointerdown', e => { dragging = true; sx = e.clientX - panel.offsetLeft; sy = e.clientY - panel.offsetTop; });
    window.addEventListener('pointermove', e => { if (!dragging) return; panel.style.left = (e.clientX - sx) + 'px'; panel.style.right = 'auto'; panel.style.top = (e.clientY - sy) + 'px'; panel.style.bottom = 'auto'; });
    window.addEventListener('pointerup', () => dragging = false);
  })();
  $('h4w-close').onclick = () => panel.style.display = 'none';

  function loadPeerJS() {
    return new Promise((res, rej) => {
      if (window.Peer) return res();
      const s = document.createElement('script');
      s.src = 'https://cdn.jsdelivr.net/npm/peerjs@1.5.4/dist/peerjs.min.js';
      s.onload = res; s.onerror = rej;
      document.head.appendChild(s);
    });
  }

  function startMeter(stream) {
    try {
      if (audioCtx) audioCtx.close();
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      const src = audioCtx.createMediaStreamSource(stream);
      analyser = audioCtx.createAnalyser();
      analyser.fftSize = 256;
      src.connect(analyser);
      clearInterval(meterTimer);
      meterTimer = setInterval(() => {
        if (!analyser) return;
        const data = new Uint8Array(analyser.frequencyBinCount);
        analyser.getByteFrequencyData(data);
        let sum = 0; data.forEach(v => sum += v);
        const avg = sum / data.length;
        $('h4w-meter').style.width = Math.min(100, avg * 2) + '%';
      }, 100);
    } catch (e) { console.log(e); }
  }

  async function createPeer(type) {
    await loadPeerJS();
    if (peer) { try { peer.destroy(); } catch (e) {} }
    const code = getCode();
    const id = type === 'tx' ? 'h4yz1n-womic-tx-' + code : 'h4yz1n-womic-rx-' + code;
    return new Promise((resolve) => {
      peer = new Peer(id);
      peer.on('open', () => { log('Pronto! ID: ' + id); resolve(peer); });
      peer.on('error', err => log('Erro Peer: ' + err.type + ' - troque o código se for unavailable-id'));
      peer.on('disconnected', () => { try { peer.reconnect(); } catch (e) {} });
    });
  }

  // iPhone: transmitir
  $('h4w-tx').onclick = async () => {
    try {
      log('Pedindo microfone do iPhone...');
      localStream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false },
        video: false
      });
      startMeter(localStream);
      await createPeer('tx');
      peer.on('call', call => {
        currentCall = call;
        call.answer(localStream);
        call.on('close', () => log('Xbox desconectou'));
        log('Xbox conectou! Transmitindo...');
      });
      log('Transmitindo! Agora conecta no Xbox com o mesmo código.');
      // Mantém tela acordada no iPhone
      if ('wakeLock' in navigator) { try { await navigator.wakeLock.request('screen'); } catch (e) {} }
    } catch (e) {
      log('Erro no iPhone: ' + e.message + ' - permite o mic no Safari e tenta de novo.');
    }
  };

  // Xbox: receber
  $('h4w-rx').onclick = async () => {
    try {
      log('Conectando no iPhone...');
      await createPeer('rx');
      const txId = 'h4yz1n-womic-tx-' + getCode();
      const call = peer.call(txId, new MediaStream());
      currentCall = call;
      call.on('stream', s => {
        remoteStream = s;
        window.__H4YZ1N_REMOTE_MIC = s;
        startMeter(s);
        const audioEl = $('h4w-audio');
        if ($('h4w-monitor').checked) { audioEl.srcObject = s; audioEl.play().catch(() => {}); }
        log('Conectado - Mic do iPhone ativo! Agora abre o xbox.com/play.');
      });
      call.on('close', () => log('iPhone desconectou'));
      call.on('error', () => log('Erro na chamada - confere se o iPhone clicou em Transmitir e o código é igual.'));
      setTimeout(() => { if (!window.__H4YZ1N_REMOTE_MIC) log('Ainda sem áudio - confere se o iPhone está transmitindo com o mesmo código.'); }, 8000);
    } catch (e) {
      log('Erro no Xbox: ' + e.message);
    }
  };

  $('h4w-mute').onclick = () => {
    muted = !muted;
    const stream = localStream || remoteStream;
    if (stream) stream.getAudioTracks().forEach(t => t.enabled = !muted);
    $('h4w-mute').textContent = muted ? 'Desmutar' : 'Mutar';
    log(muted ? 'Mutado' : 'Desmutado');
  };

  $('h4w-monitor').onchange = e => {
    const audioEl = $('h4w-audio');
    if (e.target.checked && remoteStream) { audioEl.srcObject = remoteStream; audioEl.play().catch(() => {}); }
    else { audioEl.pause(); audioEl.srcObject = null; }
  };
})();
