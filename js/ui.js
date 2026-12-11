/* =====================================================================
   FootVR · v3.1 · TELAS MAIS INTUITIVAS
   Carregado DEPOIS de js/app.js. Estende telaHub() sem reescrevê-la.

   Painel "Antes do próximo jogo" no topo do Início: mostra o que
   precisa da sua atenção, cada item com um botão que leva direto
   à tela certa. Quando está tudo certo, vira um atalho para jogar.
   ===================================================================== */
(function(){
  'use strict';
  if (typeof telaHub !== 'function') return;

  /* v3.4: VISUAL CLÁSSICO x NOVO. A escolha fica no navegador (localStorage 'footvr_visual').
     No clássico, o jogo volta ao visual original (menu lateral escuro, topo na cor do clube) e
     nenhuma camada do visual novo é carregada. */
  const CLASSICO = (() => { try { return localStorage.getItem('footvr_visual') === 'classico'; } catch (e) { return false; } })();
  window.FOOTVR_CLASSICO = CLASSICO;
  window.trocarVisual = function(modo){
    if (typeof live !== 'undefined' && live && live.meu && !live.fim) { if (typeof aviso === 'function') aviso('Termine a partida antes de trocar o visual.'); return; }
    // mostra o "Carregando" na hora; salvar e recarregar vêm logo depois, quando a tela já apareceu
    document.documentElement.classList.add('trocando-visual');
    const emJogo = typeof S !== 'undefined' && S && S.teams && typeof tela !== 'undefined' && tela !== 'inicio';
    // pequena espera para a tela de carregamento ser desenhada antes do trabalho pesado (salvar ~6 MB)
    setTimeout(() => {
      try { if (emJogo && typeof salvar === 'function') salvar(); } catch (e) {}
      try { localStorage.setItem('footvr_visual', modo === 'classico' ? 'classico' : 'novo'); } catch (e) {}
      try { sessionStorage.setItem('footvr_voltar_hub', emJogo ? '1' : 'capa'); } catch (e) {}
      // v3.18: espera o save terminar de gravar no IndexedDB antes de recarregar
      // (antes a página recarregava no meio da gravação e perdia, por exemplo, as mensagens marcadas como lidas)
      let foi = false; const ir = () => { if (!foi) { foi = true; location.reload(); } };
      setTimeout(ir, 5000);
      try {
        if (emJogo && typeof openSfootDB === 'function' && typeof KEY !== 'undefined') {
          openSfootDB().then(db => {
            if (!db) return ir();
            try {
              const tx = db.transaction(IDB_STORE, 'readwrite');
              tx.objectStore(IDB_STORE).put(S, KEY);
              if (S.autoSlot && typeof chaveSlot === 'function' && typeof metaSave === 'function') tx.objectStore(IDB_STORE).put({ meta: metaSave(), data: S }, chaveSlot(S.autoSlot));
              tx.oncomplete = ir; tx.onerror = ir; tx.onabort = ir;
            } catch (e) { ir(); }
          }).catch(ir);
        } else ir();
      } catch (e) { ir(); }
    }, 60);
  };
  // depois de trocar o visual: volta direto ao Início da carreira e só então tira o "Carregando"
  try {
    const voltar = sessionStorage.getItem('footvr_voltar_hub');
    if (voltar) {
      sessionStorage.removeItem('footvr_voltar_hub');
      // tira o 'Carregando' um instante depois do Início ser desenhado (temporizador funciona mesmo com a aba em segundo plano)
      const tirar = () => setTimeout(() => document.documentElement.classList.remove('trocando-visual'), 150);
      const t0 = Date.now();
      // só depois de todos os scripts (design.js troca a moldura): senão o Início sai com a moldura errada
      const esperar = function(){
        let pronto = false;
        try { pronto = voltar !== '1' || (typeof S !== 'undefined' && S && S.teams); } catch (e) {}
        if (pronto) {
          try { if (voltar === '1') { tela = 'hub'; render(); window.scrollTo(0, 0); } } catch (e) {}
          tirar();
        } else if (Date.now() - t0 < 6000) setTimeout(esperar, 60);
        else tirar();   // sem save carregado: não prende a tela
      };
      if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => setTimeout(esperar, 0)); else setTimeout(esperar, 0);
    }
  } catch (e) { document.documentElement.classList.remove('trocando-visual'); }
  /* cores originais do jogo (o código usa variáveis como --sf/--tx desde a v3.2); o tema novo sobrescreve */
  const base = document.createElement('style');
  base.id = 'cores-base';
  base.textContent = ':root{--sf:#ffffff;--sf2:#f8fafc;--sf3:#f1f5f9;--sf4:#e2e8f0;--sf5:#cbd5e1;--tx:#0f172a;--ink:#0f172a;--tx2:#475569;--tx3:#64748b;--tx4:#94a3b8;'
    + '--bd:#e2e8f0;--bd2:#cbd5e1;--ok-bg:#f0fdf4;--ok-tx:#166534;--ok-bd:#bbf7d0;--warn-bg:#fef3c7;--warn-tx:#92400e;--warn-bd:#fde68a;'
    + '--info-bg:#eff6ff;--info-tx:#1d4ed8;--info-bd:#bfdbfe;--bad-bg:#fef2f2;--bad-tx:#991b1b;--bad-bd:#fecaca;--roxo-bg:#faf5ff;--marca-tx:#881337}';
  document.head.insertBefore(base, document.head.firstChild);

  /* v3.2: tema "escuro premium" (css/tema.css). O app.js injeta <style> enquanto roda;
     o tema é mantido sempre como último estilo da página para ter a palavra final. */
  if (!CLASSICO) {
  const tema = document.createElement('link');
  tema.rel = 'stylesheet'; tema.href = 'css/tema.css?v=20261114_v3_202'; tema.id = 'tema-v32';
  const estrutura = document.createElement('link');
  estrutura.rel = 'stylesheet'; estrutura.href = 'css/design.css?v=20261116_v3_224'; estrutura.id = 'design-v32';
  /* v4.0: estilo "Transmissão de TV" (css/transmissao.css) por cima de tudo */
  const tv = document.createElement('link');
  tv.rel = 'stylesheet'; tv.href = 'css/transmissao.css?v=20261123_v5_99'; tv.id = 'transmissao-v40';
  /* v7.5: camada Mobile & Tablet SEMPRE por último no <head> para vencer qualquer estilo desktop */
  const mob = document.getElementById('mobile-tablet-v75') || document.createElement('link');
  mob.rel = 'stylesheet'; mob.href = 'css/mobile-tablet.css?v=20261201_v46_0'; mob.id = 'mobile-tablet-v75';
  document.head.appendChild(tema); document.head.appendChild(estrutura); document.head.appendChild(tv); document.head.appendChild(mob);
  try {
    new MutationObserver(() => {
      if (document.head.lastElementChild !== mob) {
        document.head.appendChild(tema); document.head.appendChild(estrutura); document.head.appendChild(tv); document.head.appendChild(mob);
      }
    }).observe(document.head, { childList: true });
  } catch (e) {}

  /* Cores claras montadas pelo JavaScript na hora (ex.: sel ? '#f0fdf4' : '#ffffff') não aparecem
     como texto no código e vêm com !important embutido, que nenhuma folha de estilo vence.
     Este tradutor reescreve o atributo style quando o elemento entra na tela. */
  const MAPA = {
    bg: { 'ffffff':'--sf','fff':'--sf','f8fafc':'--sf2','f1f5f9':'--sf3','e2e8f0':'--sf4','eaedf1':'--sf3','cbd5e1':'--sf5',
          'f0fdf4':'--ok-bg','dcfce7':'--ok-bg','ecfdf5':'--ok-bg','d1fae5':'--ok-bg','fef3c7':'--warn-bg','fef9c3':'--warn-bg','fffbeb':'--warn-bg','fefce8':'--warn-bg',
          'eff6ff':'--info-bg','dbeafe':'--info-bg','e0f2fe':'--info-bg','fef2f2':'--bad-bg','fee2e2':'--bad-bg','fff1f2':'--bad-bg','ffe4e6':'--bad-bg','fdf2f4':'--bad-bg' },
    tx: { '0f172a':'--tx','1e293b':'--tx','13213a':'--tx','111827':'--tx','334155':'--tx2','475569':'--tx2','64748b':'--tx3','94a3b8':'--tx4',
          '166534':'--ok-tx','15803d':'--ok-tx','047857':'--ok-tx','065f46':'--ok-tx','92400e':'--warn-tx','b45309':'--warn-tx','78350f':'--warn-tx',
          '991b1b':'--bad-tx','b91c1c':'--bad-tx','1d4ed8':'--info-tx','1e40af':'--info-tx','881337':'--marca-tx' },
    bd: { 'e2e8f0':'--bd','cbd5e1':'--bd2','f1f5f9':'--bd','dce1e8':'--bd','bbf7d0':'--ok-bd','86efac':'--ok-bd','fde68a':'--warn-bd','fef08a':'--warn-bd',
          'fecaca':'--bad-bd','fca5a5':'--bad-bd','bfdbfe':'--info-bd' }
  };
  const RX_BG = /(background(?:-color)?\s*:\s*)#([0-9a-fA-F]{3,6})\b/g;
  const RX_TX = /((?:^|[;\s{])color\s*:\s*)#([0-9a-fA-F]{3,6})\b/g;
  const RX_BD = /(border(?:-(?:top|bottom|left|right))?(?:-color)?\s*:\s*(?:[0-9.]+px\s+(?:solid|dashed|dotted)\s+)?)#([0-9a-fA-F]{3,6})\b/g;
  const RX_GRAD = /linear-gradient\(([^;]*?)\)/g;
  const tradCache = new Map();
  function traduzir(st){
    const hit = tradCache.get(st);
    if (hit !== undefined) return hit;
    let s = st.replace(RX_BG, (m, a, h) => { const v = MAPA.bg[h.toLowerCase()]; return v ? a + 'var(' + v + ')' : m; })
              .replace(RX_TX, (m, a, h) => { const v = MAPA.tx[h.toLowerCase()]; return v ? a + 'var(' + v + ')' : m; })
              .replace(RX_BD, (m, a, h) => { const v = MAPA.bd[h.toLowerCase()]; return v ? a + 'var(' + v + ')' : m; });
    // gradientes claros (ex.: #ffffff → #f8fafc) viram o fundo do cartão
    s = s.replace(RX_GRAD, (m, dentro) => {
      const hex = dentro.match(/#[0-9a-fA-F]{3,6}\b/g) || [];
      return hex.length && hex.every(h => MAPA.bg[h.slice(1).toLowerCase()]) ? 'linear-gradient(var(--sf), var(--sf2))' : m;
    });
    if (tradCache.size > 1500) tradCache.clear();
    tradCache.set(st, s);
    return s;
  }
  const IGNORA = '#campo, .arena, .radar, svg, canvas, .tv3d, .pc-gol, .camisa';
  let _mutandoTema = false;
  function tematizarUm(el){
    if (!el || el.nodeType !== 1) return;
    const st = el.getAttribute('style');
    if (!st || st.indexOf('#') < 0) return;
    if (el.closest(IGNORA)) return;
    const novo = traduzir(st);
    if (novo !== st) {
      _mutandoTema = true;
      el.setAttribute('style', novo);
      _mutandoTema = false;
    }
  }
  function tematizar(raiz){
    if (!raiz || raiz.nodeType !== 1) return;
    if (raiz.hasAttribute('style')) tematizarUm(raiz);
    const filhos = raiz.querySelectorAll('[style]');
    for (let i = 0; i < filhos.length; i++) tematizarUm(filhos[i]);
  }
  try {
    const filaSub = new Set(), filaAttr = new Set();
    let rafTema = 0;
    const flushTema = () => {
      rafTema = 0;
      if (filaSub.size) {
        filaSub.forEach(n => { if (n.isConnected) tematizar(n); });
        filaSub.clear();
      }
      if (filaAttr.size) {
        filaAttr.forEach(n => { if (n.isConnected) tematizarUm(n); });
        filaAttr.clear();
      }
    };
    const obs = new MutationObserver(muts => {
      if (_mutandoTema) return;
      for (let i = 0; i < muts.length; i++){
        const m = muts[i];
        if (m.type === 'childList') {
          for (let j = 0; j < m.addedNodes.length; j++) {
            const n = m.addedNodes[j];
            if (n.nodeType === 1) filaSub.add(n);
          }
        } else if (m.type === 'attributes' && m.target.nodeType === 1) {
          filaAttr.add(m.target);
        }
      }
      if (!rafTema && (filaSub.size || filaAttr.size)) {
        rafTema = requestAnimationFrame(flushTema);
      }
    });
    const iniciar = () => { tematizar(document.body); obs.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['style'] }); };
    if (document.body) iniciar(); else document.addEventListener('DOMContentLoaded', iniciar);
  } catch (e) {}
  } // fim: camadas do visual novo

  const css = document.createElement('style');
  css.textContent = `
    .fm-nav-footer{flex-wrap:wrap !important}
    .fm-nav-footer > .fm-nav-btn-sec{flex:1 1 0 !important;min-width:0 !important}
    .v31-pend{margin:10px 14px 4px;padding:12px 14px;background:var(--sf);border:1px solid var(--bd);border-radius:12px;
      display:flex;align-items:center;gap:12px;flex-wrap:wrap;box-shadow:0 1px 2px rgba(0,0,0,.03)}
    .v31-pend-tit{font:900 .78rem/1.2 'Inter Tight',system-ui,sans-serif;text-transform:uppercase;letter-spacing:.04em;color:var(--tx);white-space:nowrap}
    .v31-pend-itens{display:flex;gap:8px;flex-wrap:wrap;flex:1;min-width:0}
    .v31-chip{display:inline-flex;align-items:center;gap:6px;padding:6px 12px;border-radius:999px;border:1px solid;
      font:700 .8rem/1.2 system-ui,sans-serif;cursor:pointer;background:var(--sf);transition:transform .12s ease, box-shadow .12s ease}
    .v31-chip:hover{transform:translateY(-1px);box-shadow:0 3px 8px rgba(0,0,0,.08)}
    .v31-chip:focus-visible{outline:2px solid #2563eb;outline-offset:2px}
    .v31-chip b{font-weight:900}
    .v31-chip.alto{background:var(--bad-bg);border-color:var(--bad-bd);color:var(--bad-tx)}
    .v31-chip.medio{background:var(--warn-bg);border-color:var(--warn-bd);color:var(--warn-tx)}
    .v31-chip.info{background:var(--info-bg);border-color:var(--info-bd);color:var(--info-tx)}
    .v31-chip.ok{background:var(--ok-bg);border-color:var(--ok-bd);color:var(--ok-tx)}
    .v31-chip .seta{opacity:.6;font-weight:900}
    /* título do passo 2 da nova carreira estava cinza-escuro sobre fundo escuro */
    .abertura .setup-header-bar h2{color:#ffffff !important}
    /* relatório pós-jogo: o único botão para seguir ficava escondido no fim do relatório.
       Agora o rodapé fica preso embaixo, sempre visível. */
    div:has(> [data-acao="fechar-relpos"]){position:sticky !important;bottom:0 !important;z-index:5;background:var(--sf);
      padding:10px 0 4px !important;box-shadow:0 -10px 16px -8px rgba(15,23,42,.15)}
    /* com uma janela aberta, os avisos flutuantes sobem para o topo e não cobrem os botões do rodapé */
    body:has(.modal) #aviso{bottom:auto !important;top:18px !important}
    /* câmeras da TV 3D: em telas estreitas os botões quebravam linha, cortavam e cobriam a faixa */
    .tv3d-cams{max-width:calc(100% - 24px) !important;overflow-x:auto !important;scrollbar-width:none;flex-wrap:nowrap !important}
    .tv3d-cams::-webkit-scrollbar{display:none}
    .tv3d-cams button{white-space:nowrap !important;flex-shrink:0 !important}
    @media (max-width:1100px){.tv3d-cams button{padding:4px 9px !important;font-size:.7rem !important}}
  `;
  document.head.appendChild(css);

  function pendencias(){
    const m = meu(), out = [];
    const nTit = (m.lineup || []).filter(Boolean).length;
    if (nTit < 11) out.push({ n: 'alto', txt: `Falta${11 - nTit > 1 ? 'm' : ''} <b>${11 - nTit}</b> titular${11 - nTit > 1 ? 'es' : ''} na escalação`, acao: 'tela', v: 'tatica', dica: 'Abrir Táticas para completar o time' });

    // titular escalado que não pode jogar (lesão/suspensão)
    const indisp = (m.lineup || []).filter(Boolean).map(id => m.players.find(p => p.id === id)).filter(p => p && typeof disponivel === 'function' && !disponivel(p));
    if (indisp.length) out.push({ n: 'alto', txt: `<b>${indisp.length}</b> titular${indisp.length > 1 ? 'es' : ''} sem condição de jogo (${indisp.slice(0, 2).map(p => esc(p.name)).join(', ')}${indisp.length > 2 ? '…' : ''})`, acao: 'tela', v: 'tatica', dica: 'Trocar na escalação' });

    const inbox = S.inbox || [];
    const urg = typeof propostasPendentesInbox === 'function'
      ? propostasPendentesInbox().length
      : inbox.filter(x => x && !x.arquivada && !x.processada && ((S.propostas || []).some(pr => String(pr.id) === String(x.propId)) || (typeof empregoPendente === 'function' && empregoPendente(x)))).length;
    const novas = inbox.filter(x => x && !x.arquivada && !x.lida).length;
    if (urg) out.push({ n: 'alto', txt: `<b>${urg}</b> proposta${urg > 1 ? 's' : ''} esperando resposta`, acao: 'ir-pendencia', v: 'propostas', dica: 'Abrir propostas pendentes na Caixa de entrada' });
    else if (novas) out.push({ n: 'info', txt: `<b>${novas}</b> mensage${novas > 1 ? 'ns novas' : 'm nova'}`, acao: 'ir-pendencia', v: 'nao-lidas', dica: 'Abrir mensagens não lidas na Caixa de entrada' });

    const lesionados = m.players.filter(p => p.lesao > 0).length;
    if (lesionados) out.push({ n: 'medio', txt: `<b>${lesionados}</b> no departamento médico`, acao: 'ir-pendencia', v: 'dm', dica: 'Ver prazos de recuperação' });

    const cansados = (m.lineup || []).filter(Boolean).map(id => m.players.find(p => p.id === id)).filter(p => p && p.energy < 70).length;
    if (cansados) out.push({ n: 'medio', txt: `<b>${cansados}</b> titular${cansados > 1 ? 'es' : ''} cansado${cansados > 1 ? 's' : ''} (energia abaixo de 70%)`, acao: 'ir-pendencia', v: 'tatica', dica: 'Considere poupar na escalação' });

    const contr = m.players.filter(p => p.anos <= 1).length;
    if (contr) out.push({ n: 'info', txt: `<b>${contr}</b> contrato${contr > 1 ? 's' : ''} no último ano`, acao: 'ir-pendencia', v: 'contratos', dica: 'Abrir Contratos e Salários para renovar' });

    return out;
  }

  function painel(){
    let itens;
    try { itens = pendencias(); } catch (e) { return ''; }
    // só problema de escalação impede o jogo; propostas e contratos podem esperar
    const serios = itens.filter(i => i.n === 'alto' && i.v === 'tatica').length;
    const chips = itens.map(i => `<button type="button" class="v31-chip ${i.n}" data-acao="${i.acao}" data-v="${i.v}" title="${i.dica}">${i.txt} <span class="seta">→</span></button>`).join('');
    const pronto = serios ? '' : `<button type="button" class="v31-chip ok" data-acao="tela" data-v="prejogo" title="Ir para a relação da partida">✅ Time pronto para o jogo <span class="seta">→</span></button>`;
    return `<div class="v31-pend" role="region" aria-label="Antes do próximo jogo">
      <span class="v31-pend-tit">${serios ? '⚠️' : '📋'} Antes do próximo jogo</span>
      <div class="v31-pend-itens">${chips}${pronto}</div>
    </div>`;
  }

  // horário, árbitro, clima e público do jogo eram sorteados de novo a cada recarga da página.
  // Agora ficam guardados no save até o dia do jogo passar.
  if (typeof dadosPreJogo === 'function'){
    const _dp = dadosPreJogo;
    dadosPreJogo = function(a){
      try { if (!ui.pre && S && S.preJogo && S.preJogo.dia === S.dia && S.preJogo.temp === S.temporada) ui.pre = S.preJogo; } catch (e) {}
      const r = _dp.apply(this, arguments);
      try { if (S && r) S.preJogo = r; } catch (e) {}
      return r;
    };
  }

  // Proteção: uma disputa de pênaltis de um jogo que já acabou não pode ficar "presa" na tela.
  // Se ficasse, a janela de pênaltis quebrava (jogador inexistente) e travava o dia seguinte.
  if (typeof iniciarDia === 'function'){
    const _id = iniciarDia;
    iniciarDia = function(){
      try { if (ui.pen && (!live || live.fim || live.pensFeitos)) ui.pen = null; } catch (e) {}
      try { if (typeof repararCont === 'function') repararCont(); } catch (e) {}
      // rede de segurança: se as convocações deixarem menos de 11 disponíveis, o clube libera os
      // convocados necessários (antes a carreira travava em "Complete o time na Formação")
      try {
        const m = meu(), disp = m.players.filter(p => disponivel(p)).length;
        if (disp < 11) {
          const conv = m.players.filter(p => p.convocado && p.convocado.jogos > 0).sort((a, b) => a.ovr - b.ovr);
          const lib = conv.slice(0, 11 - disp);
          lib.forEach(p => { p.convocado = null; });
          if (lib.length && typeof inbox === 'function') inbox('med', 'Convocados liberados', `Sem jogadores suficientes para a partida, o clube negociou a liberação de ${lib.map(p => p.name).join(', ')}. Agora dá para completar a escalação.`);
        }
      } catch (e) {}
      return _id.apply(this, arguments);
    };
  }

  const _th = telaHub;
  telaHub = function(){
    try { if (typeof repararCont === 'function') repararCont(); } catch (e) {}
    const html = _th.apply(this, arguments);
    if (typeof html !== 'string' || !S || !S.teams) return html;
    if (CLASSICO) return html;
    const p = painel();
    if (!p) return html;
    const i = html.indexOf('<div class="fm-campaign-banner"');
    return i >= 0 ? html.slice(0, i) + p + html.slice(i) : p + html;
  };
})();

/* v3.19: cartão "Backup no computador" removido da tela de saves (nos dois visuais) */
(function(){ try { const st = document.createElement('style'); st.textContent = '.svm-arq{display:none !important}'; document.head.appendChild(st); } catch (e) {} })();
