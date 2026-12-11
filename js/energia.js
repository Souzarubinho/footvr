/* =====================================================================
   FootVR · v3.36 · ENERGIA REALISTA
   Desgaste num jogo inteiro (90 min), antes dos ajustes de posição e tática:
     até 27 anos: ~5 · 28 a 32: ~8 · 33 a 49: ~10 · 50+: ~16
   Posição: goleiro ×0,35 · zagueiro ×0,75 · meia ×0,92 · volante ×1,02 · atacante ×1,05 · ponta ×1,08 · lateral/ala ×1,1
   Tática: pressão alta +15% · ofensiva +5% · marcação individual +5% · bloco +5% · jogar com menos gente aumenta.
   Físico alto cansa um pouco menos. (A recuperação entre jogos fica em fimDoDia, no app.js.)
   ===================================================================== */
(function(){
  'use strict';
  if (typeof minuto !== 'function') return;

  function desgasteJogo(p){
    const a = p.age || 25;
    return a <= 27 ? 5 : a <= 32 ? 8 : a <= 49 ? 10 : 16;
  }
  const FPOS = { GOL: .35, ZAG: .75, MEI: .92, MC: .95, SA: .95, VOL: 1.02, ATA: 1.05, CA: 1.05, PONTA: 1.08, PE: 1.08, PD: 1.08, LAT: 1.1, LD: 1.1, LE: 1.1, ALA: 1.1, ALD: 1.1, ALE: 1.1, 'ALA D': 1.1, 'ALA E': 1.1 };
  window.FOOTVR_DESGASTE = desgasteJogo;

  const _m = minuto;
  minuto = function(pt){
    const antes = {};
    try { ['h', 'a'].forEach(k => { const L = pt.lados[k]; antes[k] = {}; (L.campo || []).forEach(id => { if (id && L.en && L.en[id] != null) antes[k][id] = L.en[id]; }); }); } catch (e) {}
    const r = _m.apply(this, arguments);
    try {
      ['h', 'a'].forEach(k => {
        const L = pt.lados[k], t = S.teams[L.tid]; if (!L || !L.en || !t) return;
        const n = (L.campo || []).filter(Boolean).length, tac = L.tac || {};
        const fTac = (tac.estilo === 'pressao' ? 1.15 : tac.estilo === 'retranca' ? .92 : 1) * (tac.ment === 'ofensiva' ? 1.05 : 1) * (tac.marc === 'individual' ? 1.05 : 1) * (tac.bloco ? 1.05 : 1) * (1 + Math.max(0, 11 - n) * .06);
        (L.campo || []).forEach((id, si) => {
          if (!id || antes[k][id] == null) return;
          const depois = L.en[id];
          if (depois >= antes[k][id]) return;            // só substitui o desgaste (ganhos de energia ficam como estão)
          const p = typeof jog === 'function' ? jog(t, id) : null; if (!p) return;
          const slot = L.slots && L.slots[si], pos = (slot && (slot.rot || slot.pos)) || p.pos;
          const fp = FPOS[pos] || FPOS[p.pos] || 1;
          const fis = p.at && p.at.fis != null ? p.at.fis : 65;
          const fInstr = (typeof DRENO !== 'undefined' && slot && DRENO[slot.instr]) ? (1 + (DRENO[slot.instr] - 1) * .5) : 1;
          const porMin = desgasteJogo(p) * fp * fTac * fInstr * (1.12 - fis / 540) / 90;
          L.en[id] = Math.max(10, antes[k][id] - porMin * (.85 + Math.random() * .3));
        });
      });
    } catch (e) {}
    return r;
  };
})();
