/* =====================================================================
   FootVR · v6.0 · "JOGAR OS DOIS" — ida e volta de verdade em TODAS as competições
   ---------------------------------------------------------------------
   Problema: em confrontos de duas partidas, a fase podia ser sorteada antes de a fase
   anterior terminar. No dia da ida o confronto ainda estava sem times, então só a volta
   acontecia. A chave mostrava "1º jogo · não disputado" e a classificação era decidida
   com metade do placar (ou pênaltis inventados).

   Solução em duas camadas:
   1) PREVENÇÃO: quando chega o dia da volta e a ida ainda não foi jogada, a ida entra
      na mesma rodada (os dois jogos são disputados e somados). Vale para Libertadores,
      Sul-Americana, Copa do Brasil e estaduais.
   2) REPARO: saves antigos com "só a volta" têm a ida simulada com a força atual dos
      clubes, o agregado e o classificado recalculados, e a próxima fase reencadeada.
      Copas do Brasil antigas de jogo único também são convertidas em ida e volta.
   ===================================================================== */
(function(){
  'use strict';

  const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const pen = () => (typeof penaltis === 'function' ? penaltis() : [rnd(3, 5), rnd(2, 5)]);

  function forca(id){
    const t = S && S.teams && S.teams[id];
    if (!t) return 60;
    if (typeof mediaOvr === 'function') { try { const v = mediaOvr(t); if (v > 20) return v; } catch (e) {} }
    return t.base || 60;
  }
  function gols(casa, fora){
    let l = .95 + (forca(casa) - forca(fora)) / 26 + (casa === fora ? 0 : .24);
    l = Math.max(.18, Math.min(3.6, l));
    const E = Math.exp(-l); let k = 0, p = 1;
    do { k++; p *= Math.random(); } while (p > E);
    return k - 1;
  }
  // um resultado plausível para a perna que não chegou a ser disputada
  function perna(casa, fora){ return { gh: gols(casa, fora), ga: gols(fora, casa) }; }

  const jog = t => !!t && ((t.j1 && t.j1.gh != null) || (t.j2 && t.j2.gh != null) || t.gh != null);
  const vazio = t => !!t && t.h != null && t.a != null && !jog(t);
  const decidida = t => !!t && (t.venc != null || (t.j2 && t.j2.gh != null));

  /* ---------- 1) prevenção: ida na mesma rodada da volta, se a ida faltou ---------- */

  // Libertadores / Sul-Americana (ida: t.a em casa; volta: t.h em casa)
  if (typeof jogosCont === 'function') {
    const _jc = jogosCont;
    window.jogosCont = jogosCont = function(C, slot){
      const out = _jc.apply(this, arguments);
      try {
        const f = String(slot || '').replace(/[ab]$/, '');
        if (String(slot || '').endsWith('b') && C && ['r16', 'qf', 'sf'].includes(f) && Array.isArray(C[f])) {
          const extras = [];
          C[f].forEach((t, i) => {
            if (!t || t.h == null || t.a == null) return;
            if (t.j1 && t.j1.gh != null) return;
            extras.push({ compK: C.chave, copa: false, contNovo: true, h: t.a, a: t.h, etapa: f + '1', idx: i, div: S.teams[t.a] ? S.teams[t.a].div : 'A' });
          });
          if (extras.length) out.unshift.apply(out, extras);
        }
      } catch (e) {}
      return out;
    };
  }

  // Copa do Brasil (ida: p.h em casa; volta: p.a em casa)
  if (typeof jogosDoDia === 'function') {
    const _jd = jogosDoDia;
    window.jogosDoDia = jogosDoDia = function(d){
      const out = _jd.apply(this, arguments);
      try {
        if (d && d.tipo === 'copa' && d.perna === 2 && S.copa && S.copa.fases[d.fase]) {
          const extras = [];
          S.copa.fases[d.fase].forEach((p, idx) => {
            if (!p || p.j1 && p.j1.gh != null) return;
            extras.push({ h: p.h, a: p.a, copa: true, fase: d.fase, idx, copaPerna: 1 });
          });
          if (extras.length) out.unshift.apply(out, extras);
        }
      } catch (e) {}
      return out;
    };
  }

  // Estaduais (ida: t.a em casa; volta: t.h em casa)
  if (typeof jogosEstSlot === 'function') {
    const _je = jogosEstSlot;
    window.jogosEstSlot = jogosEstSlot = function(E, k){
      const out = _je.apply(this, arguments);
      try {
        const s = E && E.slots && E.slots[k];
        const par = s && ({ sf2: ['sf1', 'sf'], f2: ['f1', 'fin'] })[s.t];
        if (!par || !E || !S.calendario) return out;
        const chave = par[1] === 'fin' ? 'fin' : 'sf';
        const lista = chave === 'fin' ? (E.fin ? [E.fin] : []) : (E.sf || []);
        const extras = [];
        lista.forEach((t, i) => {
          if (!t || t.h == null || t.a == null || t.j1 && t.j1.gh != null) return;
          const ant = E.slots[k];
          E.slots[k] = { t: par[0] };
          try { _je.call(this, E, k).forEach(g => extras.push(g)); } catch (e) {}
          E.slots[k] = ant;
        });
        if (extras.length) out.unshift.apply(out, extras);
      } catch (e) {}
      return out;
    };
  }

  /* ---------- 2) reparo: completa a ida que faltou em saves antigos ---------- */

  function resultadoCont(t, estilo){ /* estilo: 'idaVolta' (t.a em casa na ida) ou 'copa' (p.h em casa na ida) */
    const j1 = t.j1, j2 = t.j2;
    if (!j1 || j1.gh == null || !j2 || j2.gh == null) return null;
    const th = estilo === 'copa' ? j1.gh + j2.ga : j1.ga + j2.gh;
    const ta = estilo === 'copa' ? j1.ga + j2.gh : j1.gh + j2.ga;
    if (th !== ta) return { th, ta, venc: th > ta ? t.h : t.a, pen: null };
    if (!j2.pen) j2.pen = pen();
    const p = j2.pen;
    return { th, ta, venc: p[0] > p[1] ? t.h : t.a, pen: estilo === 'copa' ? [p[1], p[0]] : p.slice() };
  }

  function consertarCont(C){
    if (!C) return 0;
    let n = 0;
    ['r16', 'qf', 'sf'].forEach(f => (C[f] || []).forEach(t => {
      if (!t || t.h == null || t.a == null) return;
      if (t.j2 && t.j2.gh != null && (!t.j1 || t.j1.gh == null)) {
        t.j1 = perna(t.a, t.h);            // ida: visitante da volta mandava
        const r = resultadoCont(t, 'idaVolta');
        if (r) { t.j2.pen = r.pen || t.j2.pen; }
        n++;
      }
    }));
    return n;
  }

  function consertarEst(E){
    if (!E) return 0;
    let n = 0;
    [['sf', E.sf], ['fin', E.fin]].forEach(([f, lista]) => (lista ? (Array.isArray(lista) ? lista : [lista]) : []).forEach(t => {
      if (!t || t.h == null || t.a == null) return;
      if (t.j2 && t.j2.gh != null && (!t.j1 || t.j1.gh == null)) {
        t.j1 = perna(t.a, t.h);
        const r = resultadoCont(t, 'idaVolta');
        if (r) t.j2.pen = r.pen || t.j2.pen;
        n++;
      }
    }));
    return n;
  }

  // Copa do Brasil: saves sem volta viram ida (o jogo já disputado) + volta simulada
  let copaDuplaAjustada = false;
  function ajustarCopaDupla(){
    if (copaDuplaAjustada || typeof copaDupla !== 'function') return;
    copaDuplaAjustada = true;
    const _cd = copaDupla;
    // a interface antiga escondia a volta; passa a mostrar as duas pernas
    copaDupla = window.copaDupla = function(f){
      return !!_cd(f) || !!(S.copa && f >= 2 && f <= 4 && (S.copa.fases[f] || []).some(p => p && p.j1 && p.j2));
    };
  }

  function consertarCopa(){
    if (!S || !S.copa || !Array.isArray(S.copa.fases)) return 0;
    let n = 0;
    // formato 2026: só oitavas, quartas e semifinal são em duas partidas
    S.copa.fases.forEach((fase, f) => {
      if (f < 2 || f > 4) return;
      (fase || []).forEach(p => {
        if (!p || p.h == null || p.a == null) return;
        if (p.j1 && p.j1.gh != null && p.j2 && p.j2.gh != null) {
          const r = resultadoCont(p, 'copa');
          if (r) { p.gh = r.th; p.ga = r.ta; p.pen = r.pen; p.venc = r.venc; if (!p.j2.pen) p.j2.pen = pen(); }
          return;
        }
        if (!p.j1 && !p.j2 && p.gh != null && p.venc != null) {
          p.j1 = { gh: p.gh, ga: p.ga };          // jogo único vira a ida
          p.j2 = perna(p.a, p.h);                 // volta: mandante invertido
          p.j2.pen = p.pen ? p.pen.slice() : null;
          const r = resultadoCont(p, 'copa');
          if (r) { p.gh = r.th; p.ga = r.ta; p.venc = r.venc; p.pen = r.pen; }
          n++;
        }
      });
    });
    if (n) ajustarCopaDupla();
    return n;
  }

  // reencadeia apenas fases que ainda não foram jogadas (não mexe no que já passou)
  function reencadear(C){
    if (!C) return;
    const prox = (de, para) => {
      if (!Array.isArray(de) || !para) return;
      const pares = Array.isArray(para) ? para : [para];
      pares.forEach((t, i) => {
        if (!t || jog(t)) return;
        const a = de[2 * i], b = de[2 * i + 1];
        if (!a || !b) return;
        const va = resultadoCont(a, 'idaVolta') ? resultadoCont(a, 'idaVolta').venc : (typeof venceTie === 'function' ? venceTie(a) : a.venc);
        const vb = resultadoCont(b, 'idaVolta') ? resultadoCont(b, 'idaVolta').venc : (typeof venceTie === 'function' ? venceTie(b) : b.venc);
        if (va != null) t.h = va;
        if (vb != null) t.a = vb;
      });
    };
    prox(C.r16, C.qf); prox(C.qf, C.sf); prox(C.sf, C.fin);
  }

  let ultimo = '';
  function normalizar(){
    if (!S || !S.teams) return;
    let mudou = 0;
    ['lib', 'sul'].forEach(k => { const C = S.cont && S.cont[k]; if (!C) return; mudou += consertarCont(C); reencadear(C); });
    Object.keys(S.est || {}).forEach(uf => { mudou += consertarEst(S.est[uf]); });
    mudou += consertarCopa();
    if (mudou) {
      try { salvar(); } catch (e) {}
      try { noticia(`${mudou} ${mudou === 1 ? 'confronto teve a ida jogada' : 'confrontos tiveram a ida jogada'} e o agregado foi recalculado.`); } catch (e) {}
    }
    ultimo = mudou ? '' : ultimo;
  }

  // roda ao carregar a carreira e no início de cada dia, antes de sortear os jogos
  if (typeof render === 'function') {
    const _r = render;
    window.render = render = function(){
      try { normalizar(); } catch (e) {}
      return _r.apply(this, arguments);
    };
  }
  if (typeof iniciarDia === 'function') {
    const _i = iniciarDia;
    window.iniciarDia = iniciarDia = function(){
      try { normalizar(); } catch (e) {}
      return _i.apply(this, arguments);
    };
  }

  window.FOOTVR_IDA_VOLTA = { normalizar, consertarCont, consertarEst, consertarCopa, perna, resultadoCont };
})();
