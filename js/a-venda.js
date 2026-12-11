/* =====================================================================
   FootVR · v3.65 · JOGADORES À VENDA (pelos outros clubes)
   Cada clube coloca à venda quem tem pouca importância no elenco:
     - fora dos 11 titulares, sem estrela de craque (nada de Mbappé, Kane, Arrascaeta…)
     - pouco usados (fora dos 14 principais), veteranos de 31+ fora dos 8 principais,
       ou insatisfeitos (moral < 40) que não estão entre os 6 principais
   No máximo 3 por clube; a lista muda a cada 2 semanas.
   Quem está à venda sai mais barato: o clube aceita ~8% a 22% abaixo do valor.
   ===================================================================== */
(function(){
  'use strict';
  if (typeof abrirNeg !== 'function') return;
  let cache = null, chave = '';
  const hash = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0) / 4294967295; };
  function estrela(p, t){ try { if (p.craque || p.fenomeno) return true; return !!(typeof tipoEstrela === 'function' && tipoEstrela(p, t)); } catch (e) { return false; } }
  function lista(){
    if (!S || !Array.isArray(S.teams)) return new Map();
    const k = S.temporada + ':' + Math.floor((S.dia || 0) / 14) + ':' + S.teams.length;
    if (cache && chave === k) return cache;
    chave = k; cache = new Map();
    S.teams.forEach((t, idx) => {
      if (!t || idx === S.user || t.id === S.user || !(t.players || []).length || t.players.length < 16) return;
      const tit = new Set((t.lineup || []).slice(0, 11));
      const ord = [...t.players].sort((a, b) => b.ovr - a.ovr), rank = new Map(ord.map((p, i) => [p.id, i]));
      const cand = t.players.filter(p => {
        if (p.emp !== undefined || tit.has(p.id) || estrela(p, t)) return false;
        try { if (typeof situacaoNoTime === 'function' && situacaoNoTime(t, p) === 'Titular') return false; } catch (e) {}
        const r = rank.get(p.id);
        return r >= 14 || (p.age >= 31 && r >= 8) || ((p.morale || 60) < 40 && r >= 6);
      }).map(p => ({ p, s: hash(String(p.id) + k) })).filter(x => x.s < .45).sort((a, b) => a.s - b.s).slice(0, 3);
      cand.forEach(({ p, s }) => cache.set(String(p.id), { tid: idx, desc: Math.round(8 + s * 31) }));   // desconto 8%–22%
    });
    return cache;
  }
  window.FOOTVR_AVENDA = function(pid){ return lista().get(String(pid)) || null; };

  // negociar quem está à venda: o clube já parte de um mínimo abaixo do valor
  const _an = abrirNeg;
  window.abrirNeg = abrirNeg = function(pid, tid, renov){
    const r = _an.apply(this, arguments);
    try {
      const v = !renov && tid !== -1 ? window.FOOTVR_AVENDA(pid) : null;
      if (v && ui.neg && String(ui.neg.pid) === String(pid) && ui.neg.minClube == null) {
        const de = S.teams[ui.neg.tid], p = de && (de.players || []).find(x => String(x.id) === String(pid));
        if (p) {
          ui.neg.minClube = Math.max(10, Math.round(valor(p) * (100 - v.desc) / 100 / 10) * 10);
          ui.neg.aVendaIA = true;
          if (ui.neg.form) ui.neg.form.fee = ui.neg.minClube;
          if (typeof msgNeg === 'function') msgNeg(ui.neg, 'sis', `🏷️ ${p.name} está à venda: o ${de.name} quer negociá-lo e aceita valores abaixo do mercado.`);
          if (typeof renderModal === 'function') renderModal();
        }
      }
    } catch (e) {}
    return r;
  };
})();
