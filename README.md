# 🚀 H4YZ1N-Better Cloud

Userscript unificado para **Xbox Cloud Gaming** e **Remote Play**, com BAIXO LAG,
BTR destravado, Keeper, Veyra, DLSS 5, RHI, XPAD, CONTROLE e KeyStrokes /
ControlStrokes estilo Minecraft.

**Versão atual: 9.5.0-h4yz1n-strokes**

Feito por **H4YZ1N**
📸 Instagram: [@xzfelipezs](https://www.instagram.com/xzfelipezs)

## ✨ O que faz

- Força o site antigo (migration/clear)
- **BAIXO LAG** ligado por padrão: Veyra, DLSS 5, RHI, XPAD e CONTROLE OFF por padrão
- **BTR destravado** por padrão, com toggle para travar em 5 Mb + jitterBuffer de 120 ms (FIX PL5/JIT1)
- **Keeper** integrado na aba KEEPER: mantém a aba viva no Edge do Xbox
- **KeyStrokes / ControlStrokes**: teclado (WASD, Espaço, Shift, clique, CPS) e controle (A/B/X/Y, LB/RB, LT/RT, D-pad, sticks) na tela, aba STROKES
- DLSS 5 + RHI + Bitrate Boost
- Funciona em Nuvem (vídeo) e Remote Play (canvas)
- GTA V — cheats oficiais (só história)
- Pipeline Veyra: SR/CAS, NR, FXAA, cor, HDR, FG Lite
- Screenshot (F7) / Gravação (F8)
- Roda direto no Safari, sem "Adicionar à Tela Inicial"
- Painel flutuante com abas: GERAL, BAIXO LAG, XPAD, DLSS 5, RHI, GTA V, VEYRA, CONTROLE, KEEPER e STROKES
- Mapeamento teclado-para-gamepad (XPAD), com remap e presets estilo PC
- Modo controle com IA, modo VR, filtros de cor
- GameSir Tarantula Pro via OTG no iPhone, controle de Xbox original
- Fix 0x87e10022, Safari Direct, XB-DIRECT/Oberon OFF por padrão

## 📁 Arquivos

- `H4YZ1N-Better-Cloud-UNIFIED-REMOTE-XCLOUD-FIX-PL5-JIT1.user.js` — script principal, v9.5.0
- `H4YZ1N-Edge-Background-Keeper.user.js` — Keeper standalone, v1.0
- `LICENSE` — MIT

## 📥 Como instalar

### Opção 1 — Tampermonkey (recomendada)

1. Instala a extensão **Tampermonkey** no navegador
2. Clica aqui para instalar o script:
   https://github.com/Haypper/H4YZ1NBetter/raw/main/H4YZ1N-Better-Cloud-UNIFIED-REMOTE-XCLOUD-FIX-PL5-JIT1.user.js
3. Clica em **Install**
4. Abre https://www.xbox.com/play e usa o painel 🚀

### Opção 2 — Loader `javascript:` (sem extensão)

Cola na barra de endereços no xbox.com/play:

```
javascript:(function(){fetch('https://raw.githubusercontent.com/Haypper/H4YZ1NBetter/main/H4YZ1N-Better-Cloud-UNIFIED-REMOTE-XCLOUD-FIX-PL5-JIT1.user.js').then(r=>r.text()).then(t=>{var s=document.createElement('script');s.textContent=t;document.documentElement.appendChild(s);});})();
```

## ✅ Requisitos

- Xbox Game Pass Ultimate (para jogar na nuvem)
- Navegador: Safari no iOS, Edge no Xbox One, ou Chrome/Edge no PC
- Controle de Xbox, GameSir ou teclado + mouse

## 🧾 Histórico

- **v9.5.0-h4yz1n-strokes** — KeyStrokes e ControlStrokes estilo Minecraft, aba STROKES
- **v9.4.0-h4yz1n-btr-unlock** — BTR destravado por padrão, toggle na aba GERAL
- **v9.3.0-h4yz1n-lowlag** — BAIXO LAG, Veyra/DLSS5/RHI/XPAD/CONTROLE OFF por padrão, fix input lag, BTR 5 Mb
- **v9.2.0-h4yz1n-keeper** — Keeper v1.0 integrado ao painel, aba KEEPER
- **v9.1.0** — DLSS 5 + RHI + Bitrate Boost, Pipeline Veyra, GTA V, XPAD, CONTROLE

## ⚠️ Aviso

Uso por sua conta e risco. Recursos que alteram parâmetros de rede e input podem
não funcionar em todos os jogos e podem ser detectados como entrada sintética.
Não use macros ou automação em jogos competitivos.

## © Créditos

© 2026 H4YZ1N — Todos os direitos reservados.
Base original: Better xCloud por redphx (MIT) — versão unificada / modificada por H4YZ1N.
