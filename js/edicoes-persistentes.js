/* =====================================================================
   FootVR · v3.24 · EDIÇÕES DO EDITOR SEMPRE APLICADAS
   As edições (força, posição, estrela, nacionalidade, nome...) ficam gravadas em SFOOT_CUSTOM_EDITS_V2
   (memória + IndexedDB, ver armazenamento.js). Na carreira elas já voltavam, mas as listas de clubes da
   tela inicial (editor antes de começar e escolha de clube) são montadas depois do carregamento e
   ficavam com os valores originais: parecia que nada tinha sido salvo.
   Aqui toda lista de clubes nova recebe as edições antes de aparecer.
   ===================================================================== */
(function(){
  'use strict';
  const CHAVE = 'SFOOT_CUSTOM_EDITS_V2';
  const feitas = new WeakSet();
  let rawVisto = null;

  function edicoes(){
    try { const r = localStorage.getItem(CHAVE); if (!r) return null; return { raw: r, obj: JSON.parse(r) }; } catch (e) { return null; }
  }
  function listas(){
    const l = [];
    try {
      // (S.teams da carreira não entra: o jogo já reaplica ao carregar, e jogadores vendidos não podem voltar)
      if (typeof ui !== 'undefined' && ui) {
        if (Array.isArray(ui.preset)) l.push(ui.preset);
        ['presetExtrasEditor', 'presetInternacional'].forEach(k => { const o = ui[k]; if (o && typeof o === 'object') Object.values(o).forEach(x => { if (Array.isArray(x)) l.push(x); }); });
      }
    } catch (e) {}
    return l;
  }
  function aplicar(){
    if (typeof aplicarEdicaoEmTime !== 'function') return;
    const e = edicoes(); if (!e || !e.obj) return;
    const mudou = e.raw !== rawVisto; rawVisto = e.raw;
    listas().forEach(lista => {
      if (!mudou && feitas.has(lista)) return;   // cada lista recebe as edições uma vez (e de novo se elas mudarem)
      feitas.add(lista);
      lista.forEach(t => { if (t && t.name && e.obj[t.name]) { try { aplicarEdicaoEmTime(t, e.obj[t.name]); } catch (x) {} } });
    });
  }
  window.FOOTVR_APLICAR_EDICOES = aplicar;

  ['render', 'renderModal'].forEach(nome => {
    const orig = window[nome];
    if (typeof orig !== 'function') return;
    const novo = function(){ try { aplicar(); } catch (e) {} return orig.apply(this, arguments); };
    window[nome] = novo;
    try { if (nome === 'render') render = novo; else renderModal = novo; } catch (e) {}
  });
})();
