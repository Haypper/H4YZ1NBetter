# 🚀 H4YZ1N-Better Cloud

Script unificado para **Xbox Cloud Gaming + Remote Play** com DLSS 5, RHI, GTA V e pipeline Veyra.

**Versão atual: 9.4.0-h4yz1n-btr-unlock**

Feito por **H4YZ1N — Felipe S. D. Santos**
📸 Instagram: [@xzfelipezs](https://www.instagram.com/xzfelipezs)

## ✨ O que faz

- Força o site antigo (migration/clear)
- DLSS 5 + RHI + Bitrate Boost
- Funciona em Nuvem (video) e Remote Play (canvas)
- GTA V - Cheats oficiais (só história)
- Pipeline Veyra: SR/CAS, NR, FXAA, cor, HDR, FG Lite
- Screenshot (F7) / Gravação (F8)
- Roda direto no Safari sem "Adicionar à Tela Inicial"
- Painel flutuante com abas: GERAL, BAIXO LAG, XPAD, DLSS 5, RHI, GTA V, VEYRA, CONTROLE e KEEPER
- Mapeamento teclado-para-gamepad (XPAD), com remap e presets estilo PC
- Modo controle com IA, modo VR, filtros de cor
- GameSir Tarantula Pro via OTG no iPhone, controle de Xbox original
- Fix 0x87e10022, Safari Direct, XB-DIRECT/Oberon OFF por padrão
- BTR destravado por padrão, com toggle para travar em 5 Mb + jitterBuffer de 120 ms (FIX PL5/JIT1)

## ⚡ v9.4.0 — BTR destravado

- **BTR destravado por padrão:** sem trava de 5 Mb, o servidor negocia o bitrate livre
- Toggle **BTR destravado** na aba GERAL do painel, salvo em `h4yz1n_btr_unlocked`
- Se o PL voltar a subir, desliga o toggle que a trava de 5 Mb volta
- A trava só vale para novas negociações: troca de jogo ou reentra para valer
- Jitter de 120 ms mantido, aplicado a cada 5 s

## 🎯 v9.3.0 — BAIXO LAG

- Modo **BAIXO LAG ligado por padrão** (`h4yz1n_lowlag`)
- Com BAIXO LAG ligado, Veyra, DLSS 5, RHI, XPAD e CONTROLE ficam OFF e não rodam
- Nada foi removido, cada recurso tem seu toggle para ligar de volta
- CONTROLE com passthrough direto quando desligado: sem suavização, curva linear, sens 1.00x
- BTR travado em 5 Mb e jitter de 120 ms aplicado de verdade

## ⏰ v9.2.0 — Keeper integrado

- **Edge Background Keeper v1.0** integrado ao painel, na aba **KEEPER**
- Toggle ativar/desativar, status ON/OFF, padrão OFF, salvo em `h4yz1n_keeper_enabled`
- Mantém a aba viva, salva o estado e restaura rápido quando o Edge do Xbox suspende
- Sem painel flutuante separado do Keeper

## 📁 Arquivos do repo

- `H4YZ1N-Better-Cloud-UNIFIED-REMOTE-XCLOUD-FIX-PL5-JIT1.user.js` — script principal, v9.4.0
- `H4YZ1N-Edge-Background-Keeper.user.js` — Keeper standalone, v1.0
- `womic-xbox.user.js` — iPhone como microfone no Edge do Xbox One S via WebRTC, v1.0.0

## 📥 Como instalar

1. Instala a extensão **Tampermonkey** no navegador
2. Clica aqui para instalar o script:
   https://github.com/Haypper/H4YZ1NBetter/raw/main/H4YZ1N-Better-Cloud-UNIFIED-REMOTE-XCLOUD-FIX-PL5-JIT1.user.js
3. Clica em **Install**
4. Abre https://www.xbox.com/play e usa o painel 🚀

### Loader javascript:

Cola na barra de endereços no xbox.com/play:

```
javascript:(function(){fetch('https://raw.githubusercontent.com/Haypper/H4YZ1NBetter/main/H4YZ1N-Better-Cloud-UNIFIED-REMOTE-XCLOUD-FIX-PL5-JIT1.user.js').then(r=>r.text()).then(t=>{var s=document.createElement('script');s.textContent=t;document.documentElement.appendChild(s);});})();
```

## 🧾 Histórico

- **v9.4.0-h4yz1n-btr-unlock** — BTR destravado por padrão, toggle na aba GERAL para travar em 5 Mb de novo
- **v9.3.0-h4yz1n-lowlag** — BAIXO LAG, Veyra/DLSS5/RHI/XPAD/CONTROLE OFF por padrão, fix input lag, BTR 5 Mb
- **v9.2.0-h4yz1n-keeper** — Keeper v1.0 integrado ao painel, aba KEEPER
- **v9.1.0** — DLSS 5 + RHI + Bitrate Boost, Pipeline Veyra, GTA V, XPAD, CONTROLE

## © Créditos

© 2026 H4YZ1N — Todos os direitos reservados.
Base original: Better xCloud por redphx (MIT) — versão unificada / modificada por H4YZ1N.
