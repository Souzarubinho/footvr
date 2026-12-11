/* =====================================================================
   FootVR · v3.17 · LIGAS EXTRAS: Holanda, Bélgica, Escócia, Grécia, Áustria e Dinamarca
   - Clubes e elencos reais (js/ligas-extras-dados.js, ESPN). Criadas em qualquer carreira; se a
     temporada já começou, as rodadas passadas são simuladas.
   - Rodadas jogadas nos dias de liga; tabela nova a cada temporada.
   - Jogadores que trocaram de clube saem do clube antigo (nunca do seu clube).
   - Clubes que estavam nas copas europeias como "só das copas" passam a ser os clubes reais.
   ===================================================================== */
(function(){
  'use strict';
  if (!window.LIGAS_EXTRAS) return;
  const norm = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/ø/g, 'o').replace(/æ/g, 'ae').replace(/ı/g, 'i').toLowerCase().replace(/[^a-z]/g, '');
  const LIGAS = LIGAS_EXTRAS;
  const DIVS = LIGAS.map(l => l.div);
  const ABA = { NED: 'ned', BEL: 'bel', SCO: 'sco', GRE: 'gre', AUT: 'aut', DEN: 'den', MEX: 'mex', UKR: 'ukr' };
  const ZONAS = { NED: [2, 2, 2], BEL: [2, 2, 2], SCO: [1, 2, 1], GRE: [2, 2, 2], AUT: [1, 2, 1], DEN: [1, 2, 1], MEX: [4, 6, 0], UKR: [1, 3, 2] }; // vagas europeias, outras, rebaixados
  window.LIGAS_EXTRAS_DIVS = DIVS;

  function tirarDosClubesAntigos(t){
    const m = typeof meu === 'function' ? meu() : null;
    const chaves = new Map(t.players.map(p => [norm(p.name), p]));
    S.teams.forEach(o => {
      if (o === t || o === m || !o.players || DIVS.includes(o.div) && o.real_EXTRA_V1) return;
      const antes = o.players.length;
      o.players = o.players.filter(p => { const q = chaves.get(norm(p.name)); return !(q && Math.abs((p.age || 0) - (q.age || 0)) <= 2); });
      if (o.players.length !== antes) { o.lineup = []; try { autoEscalar(o); } catch (e) {} }
    });
  }
  function simularPassadas(div){
    if (!S.fixtures[div] || typeof criarPartida !== 'function') return;
    S.calendario.slice(0, S.dia).filter(d => d.tipo === 'liga').forEach(d => (S.fixtures[div][d.r] || []).forEach(([h, a]) => {
      try { autoEscalar(S.teams[h]); autoEscalar(S.teams[a]); const pt = criarPartida({ h, a, copa: false, div }); encerrarPartida(pt); aplicarResultado(pt); } catch (e) {}
    }));
  }
  function garantirLiga(L){
    if (!S || !S.teams) return;
    let criou = false;
    L.times.forEach(([n, sh, c1, c2, b, pais, logo, en]) => {
      let t = S.teams.find(x => x.name === n && (x.div === L.div || !x.div || x.div === 'E'));
      if (!t) { t = novoTime(n, sh, c1, c2, b, L.div, { pais, logo }); criou = true; t.caixa = Math.max(t.caixa || 0, Math.round(b * b * b * .3)); }
      else { t.div = L.div; t.pais = t.pais || pais; if (logo && !t.logo) t.logo = logo; }
      t.nomeEN = en;
      if (!t.real_EXTRA_V1) {
        const reais = jogadoresReaisGenerico(t, L.elencos, pais);
        if (reais && reais.length) {
          reais.forEach(p => { p.nac = p.pais; });
          t.players = reais; t.lineup = [];
          try { numerar(t); definirPapeis(t); autoEscalar(t); } catch (e) {}
          t.real_EXTRA_V1 = true;
          try { if (typeof aplicarEdicoesCustomizadasNoClube === 'function') aplicarEdicoesCustomizadasNoClube(t); } catch (e) {}
          tirarDosClubesAntigos(t);
        }
      }
    });
    if (!S.fixtures) S.fixtures = {};
    if (!S.fixtures[L.div] || !S.fixtures[L.div].length) {
      S.fixtures[L.div] = gerarTabela(S.teams.filter(t => t.div === L.div).map(t => t.id));
      if (criou) { S.teams.filter(t => t.div === L.div).forEach(t => { try { zeraStats(t); } catch (e) {} }); simularPassadas(L.div); }
    }
    return criou;
  }
  // clubes das copas europeias 2026-27 que eram "só das copas" viram os clubes reais
  function atualizarCopas(){
    try {
      const E = window.FOOTVR_COPAS_EUROPA && FOOTVR_COPAS_EUROPA.estado(); if (!E || !E.ed) return;
      const idx = {}; S.teams.filter(t => DIVS.includes(t.div)).forEach(t => { idx[norm(t.name)] = t; if (t.nomeEN) idx[norm(t.nomeEN)] = t; });
      Object.values(E.ed).forEach(ed => ['ucl', 'uel', 'uecl'].forEach(c => {
        const t = ed[c]; if (!t) return;
        Object.values(t.clubes).forEach(cl => { if (cl.real == null) { const tm = idx[norm(cl.nome)]; if (tm) { cl.real = tm.id; cl.nome = tm.name; } } });
      }));
    } catch (e) {}
  }
  function garantirTodas(){
    let algum = false;
    LIGAS.forEach(L => { if (garantirLiga(L)) algum = true; });
    atualizarCopas();
    return algum;
  }
  window.garantirLigasExtras = garantirTodas;
  window.acharTimeLigasExtras = nome => { const k = norm(nome); return S.teams.find(t => DIVS.includes(t.div) && (norm(t.name) === k || norm(t.nomeEN) === k)) || null; };

  // rodadas nos dias de liga
  { const _jd = jogosDoDia; jogosDoDia = function(d){
      const r = _jd.apply(this, arguments);
      try { if (d && d.tipo === 'liga' && S.fixtures) DIVS.forEach(div => { if (S.fixtures[div] && !r.some(x => x.div === div)) (S.fixtures[div][d.r] || []).forEach(([h, a]) => r.push({ h, a, copa: false, div })); }); } catch (e) {}
      return r;
    }; }
  { const _pt = prepararTemporada; prepararTemporada = function(){
      const r = _pt.apply(this, arguments);
      try { DIVS.forEach(div => { const ids = S.teams.filter(t => t.div === div).map(t => t.id); if (ids.length) S.fixtures[div] = gerarTabela(ids); }); } catch (e) {}
      return r;
    }; }
  { const _dn = divNome; divNome = function(t){ const L = t && LIGAS.find(l => l.div === t.div); return L ? `${L.nome} · ${L.pais}` : _dn.apply(this, arguments); }; }

  // competições: tabelas e estatísticas
  const porAba = Object.fromEntries(LIGAS.map(l => [ABA[l.div], l]));
  window.LIGAS_EXTRAS_ABAS = porAba;
  { const _cc = contextoComp; contextoComp = function(aba){
      const L = porAba[aba];
      if (L) { garantirLiga(L); return { comp: L.div, times: S.teams.filter(t => t.div === L.div), nome: L.nome, base: 'Tabela' }; }
      return _cc.apply(this, arguments);
    }; }
  { const _tc = telaComp; telaComp = function(){
      const aba = ui.comp || 'liga', L = porAba[aba];
      if (L && (ui.compSub || 'base') === 'base') {
        garantirLiga(L);
        const ctx = contextoComp(aba), z = ZONAS[L.div];
        const header = typeof renderHeaderCompeticoesModerno === 'function' ? renderHeaderCompeticoesModerno(aba, 'base', ctx) : '';
        return header + renderTabelaGenerica(L.div, L.nome, '', z[0], z[1], z[2]);
      }
      return _tc.apply(this, arguments);
    }; }
  // cria as ligas ao abrir qualquer carreira
  { const _r = render; let _sess = null; render = function(){
      try { if (S && S.teams && S.calendario && (_sess !== S || DIVS.some(div => !S.teams.some(t => t.div === div)))) { _sess = S; garantirTodas(); } } catch (e) { console.error(e); }
      return _r.apply(this, arguments);
    }; }
})();
