/* =====================================================================
   FootVR v4.38 · CALENDÁRIO PRÓPRIO DAS LIGAS DE FORA (opção A aprovada)
   - Cada liga joga nos fins de semana entre a sua data de início e de fim (com pausa de inverno).
   - Europa: agosto → maio, atravessando a virada do ano do jogo (a tabela não zera em janeiro).
   - Liga MX: Clausura (jan → mai) e Apertura (jul → dez), cada torneio com tabela própria. MLS: fev → nov.
   - Save novo: as europeias esperam a data de início e começam do zero. Nada é sorteado de uma vez.
   - Save antigo com a tabela real de 22/11/2026: continua dali. As outras ligas recomeçam e jogam
     as rodadas que já passaram no calendário delas.
   - Fim de temporada da liga: campeão e artilheiro no noticiário; acesso/rebaixamento na virada.
   ===================================================================== */
(function(){
  'use strict';
  const DIA = 864e5;
  const EU = (ini, fim, pausa) => ({ tipo: 'eu', ini, fim, pausa });
  const CFG = {
    PL: EU([8, 22], [5, 30]), CH: EU([8, 8], [5, 2]),
    LL: EU([8, 15], [5, 30]), LL2: EU([8, 15], [6, 6]),
    SA: EU([8, 23], [5, 30]), SB: EU([8, 22], [5, 15]),
    BL: EU([8, 28], [5, 22], [[12, 20], [1, 15]]), BL2: EU([8, 1], [5, 23], [[12, 20], [1, 22]]),
    L1: EU([8, 22], [5, 22]), L2: EU([8, 1], [5, 15]),
    LP: EU([8, 8], [5, 23]), LP2: EU([8, 8], [5, 23]),
    TR: EU([8, 8], [5, 30]), NED: EU([8, 8], [5, 23]), BEL: EU([7, 24], [5, 24]), SCO: EU([8, 1], [5, 23]),
    GRE: EU([8, 22], [5, 17]), AUT: EU([7, 24], [5, 23]), DEN: EU([7, 17], [5, 25], [[12, 8], [2, 14]]),
    UKR: EU([8, 1], [5, 30], [[12, 10], [2, 25]]), SPL: EU([8, 27], [5, 28]),
    MEX: { tipo: 'mx', fases: [{ nome: 'Clausura', ini: [1, 9], fim: [5, 24] }, { nome: 'Apertura', ini: [7, 17], fim: [12, 12] }] },
    MLS: { tipo: 'ano', ini: [2, 21], fim: [11, 7], max: 34 },
  };
  const NOME = { PL: 'Premier League', CH: 'Championship', LL: 'LaLiga', LL2: 'LaLiga 2', SA: 'Serie A', SB: 'Serie B (Itália)', BL: 'Bundesliga', BL2: '2. Bundesliga', L1: 'Ligue 1', L2: 'Ligue 2', LP: 'Liga Portugal', LP2: 'Liga Portugal 2', TR: 'Süper Lig', NED: 'Eredivisie', BEL: 'Pro League (Bélgica)', SCO: 'Premiership (Escócia)', GRE: 'Super League (Grécia)', AUT: 'Bundesliga (Áustria)', DEN: 'Superliga (Dinamarca)', UKR: 'Premier Liga (Ucrânia)', SPL: 'Saudi Pro League', MEX: 'Liga MX', MLS: 'MLS' };
  // 1ª divisão → [2ª divisão, quantos sobem/caem]
  const PAR = { PL: ['CH', 3], LL: ['LL2', 3], SA: ['SB', 3], BL: ['BL2', 2], L1: ['L2', 2], LP: ['LP2', 2] };
  const SEG = Object.fromEntries(Object.entries(PAR).map(([a, [b]]) => [b, a]));
  const dt = (a, m, d) => new Date(a, m - 1, d, 12).getTime();
  const fmt = ts => { const d = new Date(ts); return String(d.getDate()).padStart(2, '0') + '/' + String(d.getMonth() + 1).padStart(2, '0'); };
  const fmtA = ts => fmt(ts) + '/' + new Date(ts).getFullYear();
  const E = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  /* ---------- temporadas de cada liga ---------- */
  function temporadasDoAno(div, ano){
    const c = CFG[div]; if (!c) return [];
    if (c.tipo === 'eu') {
      const p = c.pausa ? [dt(ano, c.pausa[0][0], c.pausa[0][1]), dt(c.pausa[1][0] < c.pausa[0][0] ? ano + 1 : ano, c.pausa[1][0], c.pausa[1][1])] : null;
      return [{ id: `${ano}-${String(ano + 1).slice(2)}`, ini: dt(ano, c.ini[0], c.ini[1]), fim: dt(ano + 1, c.fim[0], c.fim[1]), pausa: p }];
    }
    if (c.tipo === 'mx') return c.fases.map(f => ({ id: `${f.nome} ${ano}`, ini: dt(ano, f.ini[0], f.ini[1]), fim: dt(ano, f.fim[0], f.fim[1]), turno: 1 }));
    return [{ id: String(ano), ini: dt(ano, c.ini[0], c.ini[1]), fim: dt(ano, c.fim[0], c.fim[1]), max: c.max }];
  }
  function temporadas(div, de, ate){ const out = []; for (let a = new Date(de).getFullYear() - 1; a <= new Date(ate).getFullYear() + 1; a++) out.push(...temporadasDoAno(div, a)); return out.sort((x, y) => x.ini - y.ini); }
  // sábados entre ini e fim (fora da pausa), n rodadas bem espalhadas
  function datasRodadas(ini, fim, n, pausa){
    const slots = []; let d = new Date(ini); while (d.getDay() !== 6) d = new Date(d.getTime() + DIA);
    for (let t = d.getTime(); t <= fim; t += 7 * DIA) if (!pausa || t < pausa[0] || t >= pausa[1]) slots.push(t);
    if (!n) return [];
    if (!slots.length) slots.push(ini);
    return Array.from({ length: n }, (_, k) => slots[n === 1 ? 0 : Math.round(k * (slots.length - 1) / (n - 1))]);
  }

  /* ---------- estado ---------- */
  const hoje = () => { try { return dataDia(Math.min(S.dia || 0, (S.calendario || []).length - 1)).getTime(); } catch (e) { return Date.now(); } };
  const timesDe = div => S.teams.filter(t => t && t.div === div);
  const meuDiv = () => { try { return meu().div; } catch (e) { return null; } };
  function gerenciadas(){
    const md = meuDiv();
    return Object.keys(CFG).filter(div => div !== md && timesDe(div).length >= 4);
  }
  function estado(){
    if (!S) return null;
    if (!S.cal14) S.cal14 = { ini: hoje(), ligas: {}, hist: {} };
    return S.cal14;
  }
  function zerarLiga(div){
    timesDe(div).forEach(t => {
      try { zeraStats(t); } catch (e) { t.st = { j: 0, v: 0, e: 0, d: 0, gp: 0, gc: 0 }; t.ult = []; }
      (t.players || []).forEach(p => {
        const o = p.est && p.est[div];
        if (o) { p.goals = Math.max(0, (p.goals || 0) - (o.g || 0)); p.ast = Math.max(0, (p.ast || 0) - (o.a || 0)); delete p.est[div]; }
      });
    });
  }
  function tabela(div, ids){
    let fx = []; try { fx = gerarTabela(ids); } catch (e) {}
    const c = CFG[div];
    if (c.tipo === 'mx') fx = fx.slice(0, ids.length - 1 + (ids.length % 2));
    if (c.max && fx.length > c.max) fx = fx.slice(0, c.max);
    return fx;
  }
  function montar(div, T, prox){
    const ids = timesDe(div).map(t => t.id);
    const fx = tabela(div, ids);
    const L = { id: T.id, ini: T.ini, fim: T.fim, pausa: T.pausa || null, fx, prox: prox || 0, acabou: false };
    L.datas = datasRodadas(T.ini, T.fim, fx.length, T.pausa);
    return L;
  }
  // primeira vez que a liga aparece neste save
  function criarLiga(div, C, agora){
    const real = !S.ligasDoZero && window.FV_TABELAS_REAIS && FV_TABELAS_REAIS.foiReal && FV_TABELAS_REAIS.foiReal(div);
    const ts = temporadas(div, agora - 400 * DIA, agora + 400 * DIA);
    if (real) {
      // tabela real de 22/11/2026: segue dali, as rodadas que faltam vão até o fim da temporada
      const T = ts.filter(t => t.ini <= agora).pop() || ts.find(t => t.ini > agora);   // MLS 2026 já acabou: fica a 2026, encerrada
      const L = montar(div, T);
      const js = timesDe(div).map(t => (t.st && t.st.j) || 0);
      L.prox = Math.min(L.fx.length, Math.round(js.reduce((a, b) => a + b, 0) / Math.max(1, js.length)));
      const resto = datasRodadas(agora, T.fim, L.fx.length - L.prox, T.pausa);
      L.datas = L.datas.slice(0, L.prox).map(() => agora - DIA).concat(resto);
      return L;
    }
    // save antigo: a temporada em andamento recomeça do zero e joga o que já passou no calendário da liga.
    // save novo: só vale temporada que começou depois do início do save (ou que acabou de começar).
    const limite = S.ligasDoZero ? C.ini - 21 * DIA : -Infinity;
    const T = ts.find(t => t.fim >= agora && t.ini >= limite);
    zerarLiga(div);
    return montar(div, T, 0);
  }
  // v4.42: brasileiro? (nacionalidade do jogador; sem ela, não conta)
  const ehBR = p => { const n = p && (p.nac || p.pais || (window.FV_V12 && FV_V12.nacDe ? FV_V12.nacDe(p) : null)); return n === 'BRA' || n === 'Brasil'; };
  function registrarJogo(pt, lote){
    const gh = pt.gols.filter(g => g.t === 'h').length, ga = pt.gols.length - gh;
    const th = S.teams[pt.h], ta = S.teams[pt.a], txt = `${th.name} ${gh} × ${ga} ${ta.name}`;
    let br = false; const ev = new Map();
    const marca = (p, t, tipo) => { if (!p || !ehBR(p)) return; br = true; const k = p.id + tipo; const e = ev.get(k) || { nome: p.name, clube: t.name, tipo, n: 0, jogo: txt }; e.n++; ev.set(k, e); };
    pt.gols.forEach(g => { const t = g.t === 'h' ? th : ta; try { marca(jog(t, g.pid), t, 'g'); if (g.ast) marca(jog(t, g.ast), t, 'a'); } catch (e) {} });
    ['h', 'a'].forEach(k => {
      const t = k === 'h' ? th : ta, L = pt.lados && pt.lados[k]; if (!L) return;
      (L.campo || []).forEach(id => { try { const p = id && jog(t, id); if (p && ehBR(p)) br = true; } catch (e) {} });
      const gk = L.campo && L.campo[0], sofreu = k === 'h' ? ga : gh;
      try { const p = gk && jog(t, gk); if (p && p.pos === 'GOL' && !sofreu) marca(p, t, 'cs'); } catch (e) {}
    });
    (pt.lances || []).filter(l => l.tipo === 'vermelho').forEach(l => ['h', 'a'].forEach(k => { const t = k === 'h' ? th : ta; (t.players || []).forEach(p => { if (ehBR(p) && String(l.txt).includes(p.name)) marca(p, t, 'v'); }); }));
    lote.j.push([pt.h, pt.a, gh, ga, br ? 1 : 0]);
    ev.forEach(e => lote.br.push(e));
  }
  function jogarRodada(div, L){
    const ids = new Set(timesDe(div).map(t => t.id)), C = S.cal14;
    // só guarda o placar das rodadas recentes (as atrasadas de quando a liga nasce não viram "resultados do fim de semana")
    const quando = L.datas[L.prox], guardar = quando >= hoje() - 10 * DIA;
    const lote = guardar ? { seq: (C.seq = (C.seq || 0) + 1), d: div, r: L.prox + 1, n: L.fx.length, temp: L.id, dt: quando, j: [], br: [] } : null;
    (L.fx[L.prox] || []).forEach(([h, a]) => {
      if (!ids.has(h) || !ids.has(a)) return;
      try { autoEscalar(S.teams[h]); autoEscalar(S.teams[a]); const pt = criarPartida({ h, a, copa: false, div }); pt.rod17 = L.prox + 1; pt.dt17 = quando; encerrarPartida(pt); aplicarResultado(pt); if (lote) registrarJogo(pt, lote); } catch (e) {}
    });
    L.prox++;
    if (lote && lote.j.length) { C.res = (C.res || []).concat([lote]).slice(-80); }
  }
  const ordem = div => { try { if (typeof classDiv === 'function') return classDiv(div); } catch (e) {} return timesDe(div).slice().sort((a, b) => ((b.st.v * 3 + b.st.e) - (a.st.v * 3 + a.st.e)) || ((b.st.gp - b.st.gc) - (a.st.gp - a.st.gc)) || (b.st.gp - a.st.gp)); };
  function artilheiro(div){
    let best = null;
    timesDe(div).forEach(t => (t.players || []).forEach(p => { const g = (p.est && p.est[div] && p.est[div].g) || 0; if (g && (!best || g > best.g)) best = { nome: p.name, clube: t.name, g }; }));
    return best;
  }
  function encerrar(div, L, C){
    L.acabou = true;
    const cl = ordem(div); if (!cl.length) return;
    const art = artilheiro(div);
    C.hist[div] = C.hist[div] || [];
    C.hist[div].unshift({ id: L.id, campeao: cl[0].name, vice: cl[1] && cl[1].name, art, tabela: cl.map(t => [t.name, t.st.v * 3 + t.st.e, t.st.j, t.st.gp - t.st.gc]) });
    C.hist[div] = C.hist[div].slice(0, 6);
    try { noticia(`🏆 ${cl[0].name} campeão da ${NOME[div] || div} ${L.id}.${art ? ` Artilheiro: ${art.nome} (${art.g} gols).` : ''}`); } catch (e) {}
  }
  // acesso e rebaixamento entre a 1ª e a 2ª divisão do país
  function trocar(pri, C){
    const [seg, n] = PAR[pri]; const md = meuDiv();
    if (md === pri || md === seg) return;
    const Lp = C.ligas[pri], Ls = C.ligas[seg];
    if (!Lp || !Ls || !Lp.acabou || !Ls.acabou || Lp.trocou) return;
    const cp = ordem(pri), cs = ordem(seg); if (cp.length < 10 || cs.length < 10) return;
    const caem = cp.slice(-n), sobem = cs.slice(0, n);
    caem.forEach(t => { t.div = seg; }); sobem.forEach(t => { t.div = pri; });
    [...caem, ...sobem].forEach(t => { try { zeraStats(t); } catch (e) {} });
    Lp.trocou = true;
    try { noticia(`⬆️ Sobem para a ${NOME[pri]}: ${sobem.map(t => t.name).join(', ')}. ⬇️ Caem: ${caem.map(t => t.name).join(', ')}.`); } catch (e) {}
  }
  function novaTemporada(div, L, C, agora){
    const prox = temporadas(div, L.fim, L.fim + 400 * DIA).find(t => t.ini > L.fim);
    if (!prox || agora < prox.ini - 14 * DIA) return false;
    if (PAR[div]) trocar(div, C);
    if (SEG[div]) trocar(SEG[div], C);
    zerarLiga(div);
    C.ligas[div] = montar(div, prox, 0);
    return true;
  }

  /* ---------- relógio: joga o que já passou ---------- */
  let ocupado = false;
  function avancar(limite){
    if (!S || !S.teams || !S.calendario || typeof criarPartida !== 'function' || ocupado) return false;
    const C = estado(), agora = hoje();
    let jogadas = 0, mexeu = false, resta = false;
    ocupado = true;
    try {
      gerenciadas().forEach(div => {
        S.ligaIni33 = S.ligaIni33 || {}; S.ligaIni33[div] = S.temporada;   // o resync antigo não mexe mais nelas
        if (!C.ligas[div]) { C.ligas[div] = criarLiga(div, C, agora); C.desde = C.desde || {}; C.desde[div] = C.ligas[div].ini; mexeu = true; }
        for (let volta = 0; volta < 4; volta++) {   // pode fechar um torneio e abrir o próximo na mesma chamada
          let L = C.ligas[div];
          if (L.acabou) { if (novaTemporada(div, L, C, agora)) { L = C.ligas[div]; mexeu = true; } else break; }
          while (L.prox < L.fx.length && L.datas[L.prox] < agora) {
            if (jogadas >= limite) { resta = true; return; }
            jogarRodada(div, L); jogadas += (L.fx[L.prox - 1] || []).length; mexeu = true;
          }
          if (!L.acabou && L.prox >= L.fx.length && L.fx.length && agora > L.datas[L.datas.length - 1]) { encerrar(div, L, C); mexeu = true; }
          else break;
        }
      });
    } finally { ocupado = false; }
    return resta ? 'mais' : mexeu;
  }
  function devidos(){
    const C = S && S.cal14; if (!C) return 0; const agora = hoje(); let n = 0;
    gerenciadas().forEach(div => { const L = C.ligas[div]; if (!L) { n += 999; return; }
      for (let k = L.prox; k < L.fx.length && L.datas[k] < agora; k++) n += (L.fx[k] || []).length;
      if (L.acabou || (L.prox >= L.fx.length && L.fx.length)) n += 1; });
    return n;
  }
  let agendado = false, aviso = false;
  function agendar(){
    if (agendado) return; agendado = true;
    setTimeout(() => {
      agendado = false;
      if (typeof live !== 'undefined' && live && !live.fim) { agendar(); return; }   // não disputa CPU com a partida ao vivo
      let r = false;
      if (!aviso && devidos() > 300) { aviso = true; try { if (window.FV_CARREGANDO) FV_CARREGANDO.mostrar('Atualizando as ligas de fora…'); } catch (e) {} }
      try { r = avancar(40); } catch (e) { console.warn('calendário das ligas', e); }
      if (r === 'mais') { agendar(); return; }
      if (aviso) { aviso = false; try { if (window.FV_CARREGANDO) FV_CARREGANDO.esconder(); } catch (e) {} }
      if (r) { try { if (typeof salvar === 'function') salvar(); } catch (e) {} try { if (typeof tela !== 'undefined' && tela === 'comp') render(); else faixa(); } catch (e) {} }
    }, 30);
  }

  /* ---------- ganchos ---------- */
  // as ligas com calendário próprio saem do dia de liga do Brasileirão
  if (typeof jogosDoDia === 'function') {
    const _jd = jogosDoDia;
    window.jogosDoDia = jogosDoDia = function(d){
      const r = _jd.apply(this, arguments);
      try {
        if (Array.isArray(r) && S && S.cal14) {
          const g = new Set(Object.keys(S.cal14.ligas));
          const md = meuDiv(); g.delete(md);
          return r.filter(j => !(j && !j.copa && g.has(j.div)));
        }
      } catch (e) {}
      return r;
    };
  }
  // virada do ano: Brasileirão zera, as ligas de fora continuam de onde pararam
  if (typeof prepararTemporada === 'function') {
    const _pt = prepararTemporada;
    window.prepararTemporada = prepararTemporada = function(){
      const C = S && S.cal14, guard = [];
      if (C) Object.keys(C.ligas).forEach(div => timesDe(div).forEach(t => guard.push({ t, div, st: { ...t.st }, ult: (t.ult || []).slice(), ps: (t.players || []).map(p => [p, p.est && p.est[div]]) })));
      const r = _pt.apply(this, arguments);
      try {
        guard.forEach(({ t, div, st, ult, ps }) => {
          if (t.div !== div) return;
          t.st = st; t.ult = ult;
          ps.forEach(([p, o]) => { if (!o) return; try { const e = estDe(p); e[div] = o; } catch (e) {} });
        });
        if (C) { S.ligaIni33 = S.ligaIni33 || {}; Object.keys(C.ligas).forEach(div => { S.ligaIni33[div] = S.temporada; }); }
      } catch (e) { console.warn('virada das ligas', e); }
      return r;
    };
  }
  if (typeof fimDoDia === 'function') {
    const _fd = fimDoDia;
    window.fimDoDia = fimDoDia = function(){ const r = _fd.apply(this, arguments); try { if (devidos()) agendar(); } catch (e) {} return r; };
  }

  /* ---------- telas ---------- */
  function status(div){
    const C = S.cal14, L = C && C.ligas[div]; if (!L) return null;
    const agora = hoje(), nome = NOME[div] || div;
    if (L.acabou) {
      const prox = temporadas(div, L.fim, L.fim + 400 * DIA).find(t => t.ini > L.fim);
      const h = (C.hist[div] || [])[0];
      return { tipo: 'fim', tit: `${nome} ${L.id} encerrada`, txt: `${h ? `Campeão: ${h.campeao}.` : ''} Nova temporada (${prox ? prox.id : ''}) começa em ${prox ? fmtA(prox.ini) : '—'}.`, dias: prox ? Math.ceil((prox.ini - agora) / DIA) : null, pill: 'encerrada' };
    }
    if (L.prox === 0 && agora < L.datas[0]) return { tipo: 'espera', tit: `${nome} ${L.id} ainda não começou`, txt: `Primeira rodada em ${fmtA(L.datas[0])}. Os ${timesDe(div).length} clubes começam do zero. Termina em ${fmtA(L.fim)}.`, dias: Math.ceil((L.datas[0] - agora) / DIA), pill: 'em breve' };
    const prox = L.datas[L.prox];
    if (L.pausa && agora >= L.pausa[0] && agora < L.pausa[1]) return { tipo: 'pausa', tit: `${nome} ${L.id} · pausa de inverno`, txt: `Rodada ${L.prox} de ${L.fx.length} jogada. Volta em ${fmt(L.pausa[1])}.`, pill: 'pausa' };
    return { tipo: 'jogando', tit: `${nome} ${L.id} · rodada ${L.prox} de ${L.fx.length}`, txt: prox ? `Próxima rodada em ${fmt(prox)} · termina em ${fmtA(L.fim)}.` : 'Última rodada jogada.', pill: 'jogando' };
  }
  const CORES = { eu: '#2563eb', mx: '#7c3aed', ano: '#ea580c' };
  function calendarioHTML(){
    const agora = hoje(), ano = new Date(agora).getFullYear(), de = dt(ano, 1, 1), ate = dt(ano + 2, 1, 1), span = ate - de;
    const C = S.cal14 || { ligas: {} };
    const divs = gerenciadas();
    const pos = ts => Math.max(0, Math.min(100, (ts - de) / span * 100));
    const meses = 'JFMAMJJASOND'.split('');
    const barras = div => {
      const c = CFG[div], L = C.ligas[div];
      const desde = (C.desde && C.desde[div]) || (L && L.ini) || 0;
      return temporadas(div, de, ate).filter(t => t.fim > de && t.ini < ate && t.ini >= desde).map(t => {
        const seg = t.pausa ? [[t.ini, t.pausa[0], 1], [t.pausa[0], t.pausa[1], 0], [t.pausa[1], t.fim, 1]] : [[t.ini, t.fim, 1]];
        return seg.map(([a, b, on], k) => `<i class="cl14-b" style="left:${pos(a)}%;width:${Math.max(.4, pos(b) - pos(a))}%;background:${on ? CORES[c.tipo] : '#CBD5E1'}">${k === 0 ? E(t.id) : ''}</i>`).join('');
      }).join('');
    };
    const linhas = divs.map(div => `<div class="cl14-lin"><span>${E(NOME[div] || div)}</span><div class="cl14-tr">${barras(div)}</div></div>`).join('');
    const agoraTxt = divs.map(div => ({ div, s: status(div) })).filter(x => x.s);
    const grupo = tp => agoraTxt.filter(x => x.s.tipo === tp).map(x => `<div class="cl14-row"><span class="cl14-pill ${tp}">${E(x.s.pill)}</span><div><b>${E(NOME[x.div] || x.div)}</b><small>${E(x.s.txt)}</small></div></div>`).join('');
    return `<div class="cl14-tl">
      <div class="cl14-anos"><span></span><span>${ano}</span><span>${ano + 1}</span></div>
      <div class="cl14-meses"><span></span>${[...meses, ...meses].map(m => `<span>${m}</span>`).join('')}</div>
      <div class="cl14-corpo">${linhas}<div class="cl14-hoje" style="left:calc(150px + (100% - 150px) * ${pos(agora) / 100})"><em>hoje ${fmt(agora)}</em></div></div>
      <div class="cl14-leg"><span><i style="background:#2563eb"></i>Europa (ago → mai)</span><span><i style="background:#7c3aed"></i>Liga MX (Clausura / Apertura)</span><span><i style="background:#ea580c"></i>MLS</span><span><i style="background:#CBD5E1"></i>pausa de inverno</span></div>
    </div>
    <div class="cl14-g2">
      <div><h4>Rodando agora</h4>${grupo('jogando') || '<p class="cl14-mudo">Nenhuma liga de fora jogando nesta semana.</p>'}${grupo('pausa')}</div>
      <div><h4>Próximas a começar</h4>${grupo('espera') || ''}${grupo('fim') || ''}${!grupo('espera') && !grupo('fim') ? '<p class="cl14-mudo">Todas já estão em andamento.</p>' : ''}</div>
    </div>`;
  }
  function abrirCalendario(){
    fecharCalendario();
    const el = document.createElement('div'); el.id = 'cl14-modal';
    el.innerHTML = `<div class="cl14-caixa" role="dialog" aria-label="Calendário das ligas"><div class="cl14-topo"><b>Calendário das ligas</b><button type="button" data-cl14="fechar" aria-label="Fechar">✕</button></div>${calendarioHTML()}</div>`;
    document.body.appendChild(el);
  }
  function fecharCalendario(){ const el = document.getElementById('cl14-modal'); if (el) el.remove(); }
  document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('[data-cl14]');
    if (b) { e.preventDefault(); e.stopPropagation(); if (b.dataset.cl14 === 'abrir') abrirCalendario(); else fecharCalendario(); return; }
    if (e.target && e.target.id === 'cl14-modal') fecharCalendario();
  }, true);
  document.addEventListener('keydown', e => { if (e.key === 'Escape') fecharCalendario(); });

  function divDaTela(){
    try { if (typeof tela !== 'undefined' && tela === 'comp' && typeof contextoComp === 'function') { const c = contextoComp(ui.comp || 'liga'); return c && c.comp; } } catch (e) {}
    return null;
  }
  function faixa(){
    const div = divDaTela(); const velho = document.getElementById('cl14-faixa');
    if (!div || !CFG[div] || !S.cal14 || !S.cal14.ligas[div]) { if (velho) velho.remove(); return; }
    const s = status(div); if (!s) return;
    const html = `<div id="cl14-faixa" class="cl14-faixa ${s.tipo}">
      ${s.dias != null && s.dias > 0 ? `<div class="cl14-cont"><b>${s.dias}</b><span>${s.dias === 1 ? 'dia' : 'dias'}</span></div>` : ''}
      <div class="cl14-ft"><b>${E(s.tit)}</b><small>${E(s.txt)}</small></div>
      <button type="button" class="cl14-btn" data-cl14="abrir">📅 Calendário das ligas</button></div>`;
    if (velho) { velho.outerHTML = html; return; }
    // logo abaixo do cabeçalho de competições (abas de país / divisão)
    const alvo = [...document.querySelectorAll('.card, section, div')].find(x => /^(TABELA|ARTILHEIROS|ASSIST)/i.test((x.querySelector && x.querySelector('button') && x.textContent.trim()) || '') && x.querySelectorAll('button').length >= 3 && x.querySelectorAll('button').length <= 8 && x.offsetHeight < 90);
    const cont = alvo ? alvo.closest('.card') || alvo : null;
    if (cont && cont.parentNode) cont.insertAdjacentHTML('afterend', html);
    else { const m = document.querySelector('main, #app, #conteudo') || document.body; m.insertAdjacentHTML('afterbegin', html); }
  }

  const css = document.createElement('style');
  css.textContent = `
  .cl14-faixa{display:flex;align-items:center;gap:16px;background:#fff;border:1px solid #E2E8F0;border-radius:14px;padding:14px 18px;margin:14px 0;box-shadow:0 1px 2px rgba(15,23,42,.04)}
  .cl14-faixa.jogando{border-left:4px solid #16a34a}.cl14-faixa.espera{border-left:4px solid #2563eb}.cl14-faixa.pausa{border-left:4px solid #94A3B8}.cl14-faixa.fim{border-left:4px solid #ea580c}
  .cl14-cont{min-width:96px;text-align:center;border:1px solid #E2E8F0;border-radius:12px;padding:8px 10px;background:#F8FAFC}
  .cl14-cont b{display:block;font:900 2.2rem/1 'Barlow Condensed',sans-serif;color:#0F172A}.cl14-cont span{font-size:.7rem;font-weight:700;color:#64748B;text-transform:uppercase;letter-spacing:.06em}
  .cl14-ft{flex:1;min-width:0}.cl14-ft b{display:block;font-size:1rem;color:#0F172A}.cl14-ft small{display:block;color:#64748B;font-size:.84rem;margin-top:2px}
  .cl14-btn{border:1px solid #E2E8F0;background:#fff;border-radius:10px;padding:8px 14px;font-weight:700;font-size:.84rem;cursor:pointer;color:#0F172A;white-space:nowrap}
  .cl14-btn:hover{background:#F1F5F9}
  #cl14-modal{position:fixed;inset:0;background:rgba(15,23,42,.45);z-index:9000;display:grid;place-items:center;padding:16px}
  .cl14-caixa{background:#fff;border-radius:16px;width:min(1100px,100%);max-height:calc(100vh - 32px);overflow:auto;padding:18px 20px;color:#0F172A}
  .cl14-topo{display:flex;align-items:center;margin-bottom:12px}.cl14-topo b{font:900 1.5rem 'Barlow Condensed',sans-serif;text-transform:uppercase}
  .cl14-topo button{margin-left:auto;border:1px solid #E2E8F0;background:#fff;border-radius:999px;width:34px;height:34px;cursor:pointer;font-size:1rem}
  .cl14-anos,.cl14-meses{display:grid;grid-template-columns:150px repeat(var(--n,24),1fr);font-size:.66rem;font-weight:800;color:#64748B;text-transform:uppercase}
  .cl14-anos{grid-template-columns:150px 1fr 1fr;font-size:.76rem;color:#475569;text-align:center}
  .cl14-meses span{text-align:center;border-left:1px solid #EEF0F4}
  .cl14-corpo{position:relative;margin-top:4px}
  .cl14-lin{display:grid;grid-template-columns:150px 1fr;align-items:center;height:24px}
  .cl14-lin>span{font-weight:700;font-size:.78rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;padding-right:8px}
  .cl14-tr{position:relative;height:13px;background:#F1F5F9;border-radius:7px}
  .cl14-b{position:absolute;top:0;height:13px;border-radius:7px;font-style:normal;font-size:.58rem;color:#fff;font-weight:800;padding-left:6px;line-height:13px;white-space:nowrap;overflow:hidden}
  .cl14-hoje{position:absolute;top:-4px;bottom:-4px;width:2px;background:#dc2626}
  .cl14-hoje em{position:absolute;bottom:-16px;left:-26px;font-style:normal;font-size:.64rem;font-weight:800;color:#dc2626;white-space:nowrap}
  .cl14-leg{display:flex;gap:14px;flex-wrap:wrap;font-size:.76rem;color:#475569;margin-top:22px}.cl14-leg i{display:inline-block;width:18px;height:8px;border-radius:4px;margin-right:5px;vertical-align:middle}
  .cl14-g2{display:grid;grid-template-columns:1fr 1fr;gap:18px;margin-top:16px}
  .cl14-g2 h4{margin:0 0 6px;font:800 .95rem 'Barlow Condensed',sans-serif;letter-spacing:.06em;text-transform:uppercase}
  .cl14-row{display:flex;gap:10px;align-items:flex-start;padding:8px 0;border-bottom:1px solid #EEF0F4}
  .cl14-row b{display:block;font-size:.86rem}.cl14-row small{display:block;color:#64748B;font-size:.78rem}
  .cl14-pill{display:inline-block;padding:2px 9px;border-radius:999px;font-size:.7rem;font-weight:700;white-space:nowrap;margin-top:1px}
  .cl14-pill.jogando{background:#dcfce7;color:#15803d}.cl14-pill.espera{background:#dbeafe;color:#1d4ed8}.cl14-pill.pausa{background:#F1F5F9;color:#475569}.cl14-pill.fim{background:#ffedd5;color:#9a3412}
  .cl14-mudo{color:#64748B;font-size:.84rem}
  @media (max-width:720px){.cl14-faixa{flex-wrap:wrap}.cl14-g2{grid-template-columns:1fr}.cl14-lin,.cl14-anos,.cl14-meses{grid-template-columns:90px repeat(24,1fr)}.cl14-anos{grid-template-columns:90px 1fr 1fr}}
  `;
  document.head.appendChild(css);

  const _r = render;
  window.render = render = function(){
    try { if (S && S.cal14) { S.ligaIni33 = S.ligaIni33 || {}; Object.keys(S.cal14.ligas).forEach(div => { S.ligaIni33[div] = S.temporada; }); } } catch (e) {}
    const r = _r.apply(this, arguments);
    try {
      if (S && S.teams && S.calendario) {
        estado(); if (devidos()) agendar();
      }
      faixa();
    } catch (e) { console.warn('calendário das ligas', e); }
    return r;
  };
  window.FV_CAL14 = { CFG, NOME, temporadas, datasRodadas, avancar, status, abrirCalendario, gerenciadas, devidos: () => devidos(), ordem: div => ordem(div) };
})();
