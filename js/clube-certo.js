/* =====================================================================
   FootVR · v3.64 · CLUBE CERTO NOS BOTÕES
   Em saves antigos, o número interno de alguns clubes (ligas adicionadas depois,
   como a saudita) pode não bater com a posição do clube na lista. Aí os botões
   Negociar / Sondar / Empréstimo / Comparar / Ver ficha procuravam o jogador no
   clube errado e não faziam nada. Aqui o clube é sempre achado pelo próprio jogador.
   Vale nos dois visuais.
   ===================================================================== */
(function(){
  'use strict';
  function idxDoJogador(pid){
    if (pid == null || !S || !Array.isArray(S.teams)) return -1;
    return S.teams.findIndex(t => t && (t.players || []).some(p => String(p.id) === String(pid)));
  }
  function certo(pid, tid){
    if (tid === -1 || tid === '-1' || tid === 'base') return tid;
    const t = S && S.teams ? S.teams[+tid] : null;
    if (t && (t.players || []).some(p => String(p.id) === String(pid))) return tid;
    const i = idxDoJogador(pid);
    return i >= 0 ? i : tid;
  }
  // funções do jogo que recebem (jogador, clube)
  ['abrirNeg', 'sondar', 'abrirCompararJogador', 'iniciarPedidoEmprestimo'].forEach(nome => {
    const f = window[nome]; if (typeof f !== 'function') return;
    window[nome] = function(pid, tid){
      const args = [...arguments];
      if (args.length >= 2) { const c = certo(pid, tid); args[1] = typeof tid === 'number' ? +c : c; }
      return f.apply(this, args);
    };
  });
  // botões com data-v (jogador) + data-t (clube), e data-pid + data-tid
  // (na janela, em captura: roda antes de todos os outros cliques do jogo)
  window.addEventListener('click', ev => {
    const el = ev.target.closest && ev.target.closest('[data-acao]'); if (!el || !S || !S.teams) return;
    const d = el.dataset;
    try {
      if (d.v != null && d.t != null && /^(neg|sondar|neg-emp|ver-jog|comp-negociar)$/.test(d.acao)) { const c = certo(d.v, d.t); if (String(c) !== String(d.t)) el.dataset.t = c; }
      if (d.pid != null && d.tid != null && /^(comparar-jog|comp-negociar|rumor-acelerar)$/.test(d.acao)) { const c = certo(d.pid, d.tid); if (String(c) !== String(d.tid)) el.dataset.tid = c; }
    } catch (e) {}
  }, true);
})();
