/* =====================================================================
   FootVR · v3.10 · SÜPER LIG (Turquia) · divisão 'TR'
   - 18 clubes da temporada 2026-27 com elencos reais (js/liga-turca-dados.js).
   - Criada automaticamente em qualquer carreira (inclusive saves antigos); se a temporada já
     começou, as rodadas que passaram são simuladas para a tabela ficar em dia.
   - Jogadores que trocaram de clube na vida real saem do clube antigo (exceto do seu clube).
   - Aparece em Competições › Ligas Europeias, no mercado, nas Copas Europeias (vagas da Turquia)
     e pode ser escolhida para treinar.
   ===================================================================== */
(function(){
  'use strict';
  if (!window.SUPER_LIG_TEAMS || !window.ELENCOS_TR) return;
  const DIV = 'TR', PAIS = 'Turquia';
  const norm = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/ı/g, 'i').toLowerCase().replace(/[^a-z ]/g, '').trim();

  function simularRodadasPassadas(){
    if (!S.fixtures[DIV] || typeof criarPartida !== 'function') return;
    const feitas = S.calendario.slice(0, S.dia).filter(d => d.tipo === 'liga');
    feitas.forEach(d => (S.fixtures[DIV][d.r] || []).forEach(([h, a]) => {
      try { autoEscalar(S.teams[h]); autoEscalar(S.teams[a]); const pt = criarPartida({ h, a, copa: false, div: DIV }); encerrarPartida(pt); aplicarResultado(pt); } catch (e) {}
    }));
  }
  function tirarDosClubesAntigos(t){
    const m = typeof meu === 'function' ? meu() : null;
    const chaves = new Map(t.players.map(p => [norm(p.name), p]));
    S.teams.forEach(o => {
      if (o.div === DIV || o === m || !o.players) return;
      const antes = o.players.length;
      o.players = o.players.filter(p => { const q = chaves.get(norm(p.name)); return !(q && Math.abs((p.age || 0) - (q.age || 0)) <= 2); });
      if (o.players.length !== antes) { o.lineup = []; try { autoEscalar(o); } catch (e) {} }
    });
  }
  const ESTADIOS = {
    'Galatasaray': ['RAMS Park', 52280], 'Fenerbahçe': ['Chobani Stadyumu (Şükrü Saracoğlu)', 47430], 'Beşiktaş': ['Tüpraş Stadyumu', 42590],
    'Trabzonspor': ['Papara Park', 40782], 'Başakşehir': ['Başakşehir Fatih Terim', 17319], 'Göztepe': ['Gürsel Aksel', 19713],
    'Samsunspor': ['Samsun 19 Mayıs', 33919], 'Kasımpaşa': ['Recep Tayyip Erdoğan', 14234], 'Alanyaspor': ['Alanya Oba', 10128],
    'Çaykur Rizespor': ['Çaykur Didi', 15558], 'Konyaspor': ['Konya Büyükşehir', 42000], 'Gaziantep FK': ['Gaziantep Stadyumu', 33502],
    'Eyüpspor': ['Eyüp Stadyumu', 6000], 'Kocaelispor': ['Kocaeli Stadyumu', 34712], 'Gençlerbirliği': ['Eryaman Stadyumu', 20560],
    'Amed SK': ['Diyarbakır Stadyumu', 33000], 'Çorum FK': ['Çorum Şehir Stadyumu', 15000], 'Erzurumspor': ['Kazım Karabekir', 21374],
  };
  function ajustarClube(t){
    const e = ESTADIOS[t.name]; if (e) t.est = Object.assign({}, t.est || {}, { nome: e[0], cap: e[1], nivel: Math.max((t.est && t.est.nivel) || 0, t.base >= 77 ? 7 : t.base >= 72 ? 5 : 4) });
    t.caixa = Math.max(t.caixa || 0, Math.round(t.base * t.base * t.base * .35));
  }
  function garantirSuperLig(forcar){
    if (!S || !S.teams) return;
    let criou = false;
    SUPER_LIG_TEAMS.forEach(([n, sh, c1, c2, b, pais, logo]) => {
      let t = S.teams.find(x => x.name === n);
      if (!t) { t = novoTime(n, sh, c1, c2, b, DIV, { pais, logo }); criou = true; ajustarClube(t); }
      else { t.div = DIV; t.pais = t.pais || pais; if (logo && !t.logo) t.logo = logo; }
      if (!t.real_TR_V1 || forcar) {
        const reais = jogadoresReaisGenerico(t, ELENCOS_TR, PAIS);
        if (reais && reais.length) {
          try { t.players.forEach(p => typeof USADOS !== 'undefined' && USADOS.delete(p.name)); } catch (e) {}
          reais.forEach(p => { p.nac = p.pais; });
          t.players = reais; t.lineup = [];
          try { numerar(t); definirPapeis(t); autoEscalar(t); } catch (e) {}
          t.real_TR_V1 = true;
          try { if (typeof aplicarEdicoesCustomizadasNoClube === 'function') aplicarEdicoesCustomizadasNoClube(t); } catch (e) {}
          tirarDosClubesAntigos(t);
        }
      }
    });
    const ids = S.teams.filter(t => t.div === DIV).map(t => t.id);
    if (!S.fixtures) S.fixtures = {};
    if (!S.fixtures[DIV] || !S.fixtures[DIV].length) {
      S.fixtures[DIV] = gerarTabela(ids);
      if (criou) { S.teams.filter(t => t.div === DIV).forEach(t => { try { zeraStats(t); } catch (e) {} }); simularRodadasPassadas(); }
    }
  }
  window.garantirSuperLig = garantirSuperLig;
  window.telaSuperLig = function(){ garantirSuperLig(); return renderTabelaGenerica(DIV, 'Süper Lig', '🇹🇷', 2, 2, 3); };

  { const _dn = divNome; divNome = function(t){ return t && t.div === DIV ? 'Süper Lig · Turquia' : _dn.apply(this, arguments); }; }
  // rodadas da Süper Lig nos dias de liga
  { const _jd = jogosDoDia; jogosDoDia = function(d){
      const r = _jd.apply(this, arguments);
      try { if (d && d.tipo === 'liga' && S.fixtures && S.fixtures[DIV] && !r.some(x => x.div === DIV)) (S.fixtures[DIV][d.r] || []).forEach(([h, a]) => r.push({ h, a, copa: false, div: DIV })); } catch (e) {}
      return r;
    }; }
  // nova temporada: nova tabela (prepararTemporada recria S.fixtures só com A e B)
  { const _pt = prepararTemporada; prepararTemporada = function(){
      const r = _pt.apply(this, arguments);
      try { const ids = S.teams.filter(t => t.div === DIV).map(t => t.id); if (ids.length) S.fixtures[DIV] = gerarTabela(ids); } catch (e) {}
      return r;
    }; }
  // aba em Competições
  try { if (Array.isArray(ABAS_COMP) && !ABAS_COMP.some(a => a[0] === 'tr')) { const i = ABAS_COMP.findIndex(a => a[0] === 'spl'); ABAS_COMP.splice(i >= 0 ? i : ABAS_COMP.length, 0, ['tr', '🇹🇷 Süper Lig']); } } catch (e) {}
  { const _cc = contextoComp; contextoComp = function(aba){
      if (aba === 'tr') { garantirSuperLig(); return { comp: DIV, times: S.teams.filter(t => t.div === DIV), nome: 'Süper Lig', base: 'Tabela' }; }
      return _cc.apply(this, arguments);
    }; }
  // cria a liga ao abrir qualquer carreira
  { const _r = render; render = function(){
      try { if (S && S.teams && S.calendario && !S.teams.some(t => t.div === DIV)) garantirSuperLig(); } catch (e) { console.error(e); }
      return _r.apply(this, arguments);
    }; }
})();
