/* =====================================================================
   FootVR · v3.31 · NOTAS MAIS JUSTAS + MELHOR EM CAMPO
   - Quem faz gol ou dá assistência não fica com nota de quem não apareceu:
     piso de 6,0 + 1,2 por gol + 0,7 por assistência (+0,3 na vitória, −0,2 na derrota).
   - Goleiro que faz muitas defesas sobe: 6,0 + 0,3 por defesa − 0,45 por gol sofrido (+0,5 sem sofrer gol).
   - Cartão amarelo continua tirando um pouco (já vinha da partida).
   - Melhor em campo de cada jogo assistido conta para o jogador (temporada e carreira) e aparece na ficha.
   ===================================================================== */
(function(){
  'use strict';
  if (typeof notaLiveDe !== 'function') return;
  const lim = v => Math.round(Math.max(3, Math.min(10, v)) * 10) / 10;

  const _nota = notaLiveDe;
  notaLiveDe = function(pt, k, id){
    let n = _nota.apply(this, arguments);
    try {
      if (!pt || !pt.lados || !pt.lados[k]) return n;
      const o = k === 'h' ? 'a' : 'h';
      const gp = (pt.gols || []).filter(g => g.t === k).length, gc = (pt.gols || []).filter(g => g.t === o).length;
      const res = gp > gc ? .3 : gp < gc ? -.2 : 0;
      const gols = (pt.gols || []).filter(g => g.t === k && g.pid === id).length;
      const ast = (pt.gols || []).filter(g => g.t === k && g.ast === id).length;
      if (gols || ast) n = Math.max(n, 6 + gols * 1.2 + ast * .7 + res);
      const L = pt.lados[k];
      if (L.campo && String(L.campo[0]) === String(id)) {
        // v3.97: goleiro perde nota por gol sofrido e tem teto, a não ser que faça muitas defesas
        const def = (pt.st && pt.st[k] && pt.st[k].defesas) || 0;
        n -= gc * .3;
        if (def >= 3 || gc === 0) n = Math.max(n, 6 + def * .2 - gc * .45 + (gc === 0 && (pt.min || 0) >= 80 ? .4 : 0));
        n = Math.min(n, def >= 6 ? 9 : def >= 4 ? 8.2 : 7.6);
      }
      if (L.amar && L.amar[id]) n -= 0;   // (o desconto do amarelo já vem da partida)
    } catch (e) {}
    return lim(n);
  };

  // melhor em campo: conta ao fim de cada jogo que teve notas
  function melhorDoJogo(pt){
    let melhor = null;
    ['h', 'a'].forEach(k => {
      const L = pt.lados[k]; if (!L || !L.notasLive) return;
      const t = S.teams[L.tid]; if (!t) return;
      const ids = [...new Set([...(L.jogaram || []), ...(L.campo || []).filter(Boolean)])];
      const o = k === 'h' ? 'a' : 'h', gp = (pt.gols || []).filter(g => g.t === k).length, gc = (pt.gols || []).filter(g => g.t === o).length, gk = String((L.campo || [])[0]);
      ids.forEach(id => { const p = typeof jog === 'function' ? jog(t, id) : null; if (!p) return; const nota = notaLiveDe(pt, k, id);
        // v3.97: melhor em campo pesa o resultado e quem decidiu (gol/assistência); goleiro só leva se foi muito acima
        const gols = (pt.gols || []).filter(g => g.t === k && g.pid === id).length, ast = (pt.gols || []).filter(g => g.t === k && g.ast === id).length;
        const n = nota + (gp > gc ? .25 : gp < gc ? -.4 : 0) + gols * .2 + ast * .1 + (String(id) === gk ? -.3 : 0);
        if (!melhor || n > melhor.n || (n === melhor.n && p.ovr > melhor.p.ovr)) melhor = { p, n, t }; });
    });
    return melhor;
  }
  window.FOOTVR_MELHOR_DO_JOGO = melhorDoJogo;
  if (typeof aplicarResultado === 'function') {
    const _ar = aplicarResultado;
    aplicarResultado = function(pt){
      const r = _ar.apply(this, arguments);
      try {
        if (pt && pt.lados && (pt.lados.h.notasLive || pt.lados.a.notasLive) && !pt._momContado) {
          pt._momContado = true;
          const m = (window.FOOTVR_MELHOR_DO_JOGO || melhorDoJogo)(pt);
          if (m) {
            const p = m.p;
            p.mom = (p.mom || 0) + 1;
            if (!p.momT || p.momT.temp !== S.temporada) p.momT = { temp: S.temporada, n: 0 };
            p.momT.n++;
          }
        }
      } catch (e) {}
      return r;
    };
  }

  // ficha do jogador: quantas vezes foi o melhor em campo
  if (typeof tabelaEstatJog === 'function') {
    const _te = tabelaEstatJog;
    tabelaEstatJog = function(p, t){
      const h = _te.apply(this, arguments);
      try {
        if (typeof h !== 'string' || !p) return h;
        const temp = p.momT && p.momT.temp === S.temporada ? p.momT.n : 0, total = p.mom || 0;
        return h + `<div style="display:flex;align-items:center;gap:10px;margin-top:8px;padding:9px 12px;border-radius:10px;background:#FEF9C3;border:1px solid #FDE68A;color:#713F12;font-size:.84rem;font-weight:700">
          <span style="font-size:1.05rem">⭐</span><span>Melhor em campo: <b>${temp}</b> ${temp === 1 ? 'vez' : 'vezes'} nesta temporada · <b>${total}</b> na carreira</span></div>`;
      } catch (e) { return h; }
    };
  }
})();

/* v4.45: goleiro que pega pênalti na disputa (ou 2 no jogo) é o melhor em campo, e a nota sobe a cada defesa */
(function(){
  'use strict';
  if (typeof notaLiveDe !== 'function' || typeof window.FOOTVR_MELHOR_DO_JOGO !== 'function') return;
  const _n = notaLiveDe;
  notaLiveDe = function(pt, k, id){
    let n = _n.apply(this, arguments);
    try { const d = pt && pt._defPen && pt._defPen[String(id)]; if (d) n = Math.min(10, Math.round((Math.max(n, 7.2) + d * .6) * 10) / 10); } catch (e) {}
    return n;
  };
  const _m = window.FOOTVR_MELHOR_DO_JOGO;
  window.FOOTVR_MELHOR_DO_JOGO = function(pt){
    try {
      const D = pt && pt._defPen, DD = (pt && pt._defPenDisp) || {};
      if (D) {
        let best = null;
        Object.keys(D).forEach(id => { const tot = D[id], disp = DD[id] || 0; if (disp >= 1 || tot >= 2) { if (!best || tot > best.tot) best = { id, tot }; } });
        if (best) for (const k of ['h', 'a']) { const L = pt.lados[k], t = S.teams[L.tid], p = t && jog(t, best.id); if (p) return { p, n: notaLiveDe(pt, k, best.id) + 1, t }; }
      }
    } catch (e) {}
    return _m.apply(this, arguments);
  };
})();
