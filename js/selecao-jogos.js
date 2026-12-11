/* =====================================================================
   FootVR · v3.22 / v66 · JOGOS AO VIVO E ESCALAÇÃO DA SELEÇÃO
   - Quando você é o técnico de uma seleção, os jogos dela NÃO são mais
     simulados escondidos: no dia do jogo, o calendário pausa e você
     comanda a partida ao vivo (minuto a minuto, postura tática e até 5
     substituições) ou simula na hora com sua escalação titular.
   - Formação, postura, prancheta visual e 11 titulares sempre visíveis.
   ===================================================================== */
(function(){
  'use strict';
  const F = window.FOOTVR_SELECOES; if (!F) return;
  const esc2 = F.esc || (s => String(s));
  const GP = pos => ({ GOL: 'GOL', ZAG: 'DEF', LAT: 'DEF', ALA: 'DEF', VOL: 'MEI', MEI: 'MEI', ATA: 'ATA', PONTA: 'ATA' }[pos] || 'MEI');
  const FORM = { '4-3-3': { DEF: 4, MEI: 3, ATA: 3 }, '4-4-2': { DEF: 4, MEI: 4, ATA: 2 }, '4-2-3-1': { DEF: 4, MEI: 5, ATA: 1 }, '3-5-2': { DEF: 3, MEI: 5, ATA: 2 }, '5-3-2': { DEF: 5, MEI: 3, ATA: 2 } };
  const POST = { defensiva: ['Defensiva', .85, .8], equilibrada: ['Equilibrada', 1, 1], ofensiva: ['Ofensiva', 1.18, 1.12] };

  const E = () => F.estado();
  const dataJogo = j => new Date(j.data[0], j.data[1], j.data[2]);
  const hojeJogo = () => (S && S.calendario && typeof dataDia === 'function') ? dataDia(Math.min(S.dia, S.calendario.length - 1)) : new Date(2026, 0, 1);
  const plano = pais => { const e = E(); e.plano = e.plano || {}; return e.plano[pais] || (e.plano[pais] = { form: '4-3-3', post: 'equilibrada', xi: null }); };
  // Time da seleção no formato do clube: a tela de Táticas do clube lê e grava neste objeto (salvo no save da seleção)
  const selProxyTeamBase = function(pais){
    const e = E(); e.tatProxy = e.tatProxy || {};
    const pl = plano(pais), conv = F.squad(pais).ids.map(id => F.resolver(id, pais)).filter(Boolean).map(x => x.p);
    let t = e.tatProxy[pais];
    if (!t) {
      const xi = (pl.xi && pl.xi.length === 11) ? pl.xi.slice() : null;
      const minha = pais === e.tecnico;
      t = e.tatProxy[pais] = { id: 'sel-' + pais, name: pais, short: pais.slice(0, 3).toUpperCase(), c1: minha ? '#b91c1c' : '#1d4ed8', c2: minha ? '#15803d' : '#ffffff', div: 'Seleção', est: { nome: 'Seleção de ' + pais }, formacao: pl.form || '4-3-3', tac: { ...(typeof TAC_PADRAO !== 'undefined' ? TAC_PADRAO : {}) }, lineup: xi || [], bancoRelacionados: [], players: [], posic: null, lig: {}, ligForm: {}, bp: {}, st: {}, ult: [], base: [], fora: [], caixa: 0 };
      if (!xi) t.lineup = xiAuto(pais, pl.form);
    }
    // jogadores virtuais (sem clube no banco) não têm at/energia/moral: o motor do clube precisa desses campos
    // (sem eles a bola e os jogadores viram NaN). Cópia só para o espelho; o save não muda.
    // capacidade do estádio (o clube calcula o público com est.cap; sem ela aparecia NaN)
    if (!t.est || !t.est.cap) t.est = { ...(t.est || {}), nome: t.est && t.est.nome ? t.est.nome : 'Seleção de ' + pais, cap: 45000 };
    t.players = conv.map(p => {
      if (p.at && typeof p.energy === 'number' && typeof p.morale === 'number') return p;
      const o = Math.max(40, Math.min(95, p.ovr || 60));
      return { ...p, at: { def: o, dri: o, fin: o, fis: o, pas: o, rit: o, ...(p.at || {}) }, energy: typeof p.energy === 'number' ? p.energy : 100, morale: typeof p.morale === 'number' ? p.morale : 70, per: p.per || { amb: 3, gan: 3, leal: 3 }, goals: p.goals || 0, amarelos: p.amarelos || 0, susp: p.susp || 0, lesao: p.lesao || null, sal: p.sal || 0, anos: p.anos || 1, pot: p.pot || p.ovr || o, pe: p.pe || 'D', seq: p.seq || 0 };
    });
    if (t.posic && !Array.isArray(t.posic)) t.posic = null; // o clube usa posic só quando é lista
    const ids = new Set(conv.map(p => p.id));
    t.lineup = (t.lineup || []).map(id => (id && ids.has(id)) ? id : null);
    if (!t.lineup.some(Boolean)) t.lineup = xiAuto(pais, t.formacao || '4-3-3'); // espelho vazio: monta a escalação automática
    while (t.lineup.length < 11) t.lineup.push(null);
    return t;
  };
  // meu() chama isto milhares de vezes por clique (ex.: verificação de 761 times) — guarda o resultado só durante a mesma ação
  let _proxyCache = {}, _proxyS = null, _proxyAgendado = false;
  window.selProxyTeam = function(pais){
    if (_proxyS !== S) { _proxyCache = {}; _proxyS = S; }
    if (_proxyCache[pais]) return _proxyCache[pais];
    const t = selProxyTeamBase(pais);
    _proxyCache[pais] = t;
    if (!_proxyAgendado) { _proxyAgendado = true; Promise.resolve().then(() => { _proxyCache = {}; _proxyAgendado = false; }); }
    return t;
  };
  const convocados = pais => F.squad(pais).ids.map(id => F.resolver(id, pais)).filter(Boolean).map(x => x.p);
  // expostos para a tela da seleção no visual do clube (selecao-tela.js)
  window.FOOTVR_SEL_TITULARES = pais => titulares(pais);
  window.FOOTVR_SEL_PLANO = pais => plano(pais);

  function xiAuto(pais, form){
    const l = convocados(pais), f = FORM[form] || FORM['4-3-3'], xi = [];
    const melhor = g => l.filter(p => GP(p.pos) === g && !xi.includes(p.id)).sort((a, b) => b.ovr - a.ovr);
    const gk = melhor('GOL')[0]; if (gk) xi.push(gk.id);
    ['DEF', 'MEI', 'ATA'].forEach(g => melhor(g).slice(0, f[g]).forEach(p => xi.push(p.id)));
    l.filter(p => !xi.includes(p.id) && GP(p.pos) !== 'GOL').sort((a, b) => b.ovr - a.ovr).forEach(p => { if (xi.length < 11) xi.push(p.id); });
    return xi.slice(0, 11);
  }
  function titulares(pais){
    const px = window.selProxyTeam(pais), ids = new Set(F.squad(pais).ids);
    const xi = px.lineup.filter(id => id && ids.has(id));
    return xi.length === 11 ? xi : xiAuto(pais, px.formacao || '4-3-3');
  }
  function forcaPlano(pais, customIds){
    const pl = plano(pais);
    const xi = (customIds || titulares(pais)).map(id => F.resolver(id, pais)).filter(Boolean).map(x => x.p);
    if (!xi.length) return null;
    let f = xi.reduce((a, p) => a + p.ovr, 0) / xi.length;
    const n = g => xi.filter(p => GP(p.pos) === g).length, alvo = FORM[pl.form] || FORM['4-3-3'];
    if (!n('GOL')) f -= 6;
    const enc = ['DEF', 'MEI', 'ATA'].reduce((a, g) => a + Math.abs(n(g) - alvo[g]), 0);
    f += enc === 0 ? 1.5 : enc <= 2 ? 0 : -1.5;
    return { f, enc, xi };
  }
  // gancho chamado por simular() em selecoes.js
  window.ajusteSelecao = function(a, b){
    const tec = E().tecnico; if (!tec || (a !== tec && b !== tec)) return null;
    const fp = forcaPlano(tec); if (!fp) return null;
    const post = POST[plano(tec).post] || POST.equilibrada;
    return a === tec ? { fa: fp.f, ma: post[1], mb: post[2] } : { fb: fp.f, mb: post[1], ma: post[2] };
  };

  function jogosDa(pais){
    const e = E(), l = [];
    Object.values(e.copas || {}).forEach(c => (c.jogos || []).forEach(j => {
      if (j.a === pais || j.b === pais) l.push({ j, comp: c.nome || 'Copa do Mundo', torneio: c, tipo: 'copa', mata: j.fase.length > 2 || ['r32', 'r16', 'qf', 'sf', '3o', 'fin'].includes(j.fase) });
    }));
    Object.values(e.nl || {}).forEach(t => (t.jogos || []).forEach(j => {
      if (j.a === pais || j.b === pais) l.push({ j, comp: t.nome, torneio: t, tipo: 'nl', mata: j.fase === 'sf' || j.fase === 'fin' || j.fase === '3o' });
    }));
    Object.values(e.ca || {}).forEach(t => (t.jogos || []).forEach(j => {
      if (j.a === pais || j.b === pais) l.push({ j, comp: t.nome, torneio: t, tipo: 'ca', mata: j.fase !== 'g' });
    }));
    return l.sort((x, y) => dataJogo(x.j) - dataJogo(y.j));
  }
  const dd = j => `${String(j.data[2]).padStart(2, '0')}/${String(j.data[1] + 1).padStart(2, '0')}/${j.data[0]}`;

  const proxJogo = () => (S && S.calendario && typeof dataDia === 'function') ? dataDia(Math.min(S.dia + 1, S.calendario.length - 1)) : hojeJogo();
  window.jogoPendenteSelecao = function(){
    if (!S || !S.sel || !S.sel.tecnico) return null;
    const tec = S.sel.tecnico, lim = proxJogo();
    const lista = jogosDa(tec);
    return lista.find(x => x.j.ga == null && dataJogo(x.j) <= lim) || null;
  };
  // Na semana do jogo da seleção, o clube não joga até a partida da seleção ser disputada
  window.jogoSelecaoBloqueando = function(){ return semanaComJogoSelecao() ? window.jogoPendenteSelecao() : null; };
  // próximo jogo da seleção nos próximos 3 dias: a convocação é confirmada com essa antecedência
  // Copa do Mundo: a convocação abre 30 dias antes do jogo; Liga das Nações e Copa América: 7 dias antes
  // Convocado pela sua seleção fica indisponível para o clube só na semana (seg–dom) em que a seleção tem jogo.
  let memoSemana = { dia: -1, tec: null, ativa: false };
  function semanaComJogoSelecao(){
    const tec = E().tecnico; if (!tec || !S || !S.calendario) return false;
    if (memoSemana.dia === S.dia && memoSemana.tec === tec) return memoSemana.ativa;
    const hoje = dataDia(Math.min(S.dia, S.calendario.length - 1));
    const seg = new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate() - ((hoje.getDay() + 6) % 7));
    const dom = new Date(seg.getFullYear(), seg.getMonth(), seg.getDate() + 7);
    const ativa = jogosDa(tec).some(x => { const d = dataJogo(x.j); return d >= seg && d < dom; });
    memoSemana = { dia: S.dia, tec, ativa };
    return ativa;
  }
  window.selecaoBloqueiaClube = function(p){
    if (!p || !semanaComJogoSelecao()) return false;
    // na tela/partida da própria seleção o convocado joga (não fica "bloqueado para o clube")
    if ((window.selTaticaAtiva && window.selTaticaAtiva()) || (window.selPreAtivo && window.selPreAtivo()) || (window.selMotorAtivo && window.selMotorAtivo())) return false;
    const s = E().squads && E().squads[E().tecnico];
    return !!(s && s.ids && s.ids.includes(p.id));
  };
  window.jogoConvocacao = function(){
    if (!S || !S.sel || !S.sel.tecnico) return null;
    const tec = S.sel.tecnico, hoje = (S.calendario && typeof dataDia === 'function') ? dataDia(Math.min(S.dia, S.calendario.length - 1)) : hojeJogo();
    const prox = jogosDa(tec).find(x => x.j.ga == null);
    if (!prox) return null;
    const dias = Math.ceil((dataJogo(prox.j) - hoje) / 864e5);
    const copa = prox.tipo === 'copa' || /Copa do Mundo/.test(prox.comp || '');
    return dias <= (copa ? 30 : 7) ? prox : null;
  };

  /* ---------------- motor ao vivo da seleção ---------------- */
  let liveSel = null, liveTimer = null;
  // painel do jogo ao vivo para a tela principal da seleção (aba Copa)
  window.painelAoVivoSel = () => (liveSel ? renderLivePanel() : '');

  function pararTimer(){ if (liveTimer) { clearInterval(liveTimer); liveTimer = null; } }

  function finalizarPartidaSelecao(item, ga, gb, pen, prorr, marcA, marcB){
    const j = item.j, t = item.torneio, tec = E().tecnico;
    j.ga = ga; j.gb = gb; j.pen = pen || null; j.prorr = !!prorr;
    j.marc = { a: marcA || [], b: marcB || [] };
    j.avisadoTec = 1;
    t.art = t.art || {}; t.artPais = t.artPais || {};
    (j.marc.a || []).forEach(id => { t.art[id] = (t.art[id] || 0) + 1; t.artPais[id] = j.a; });
    (j.marc.b || []).forEach(id => { t.art[id] = (t.art[id] || 0) + 1; t.artPais[id] = j.b; });
    try { F.registrarExtras(t, j.a, j.marc.a || []); F.registrarExtras(t, j.b, j.marc.b || []); } catch (e) {}
    try {
      const pl = plano(tec);
      const penTxt = j.pen ? ` (pênaltis ${j.pen[0]} x ${j.pen[1]})` : j.prorr ? ' (prorrogação)' : '';
      const golsTxt = [...(j.marc.a || []).map(id => `${F.nomeJogador(id, j.a)} (${j.a})`), ...(j.marc.b || []).map(id => `${F.nomeJogador(id, j.b)} (${j.b})`)].join(', ') || 'sem gols';
      inbox('not', `Seleção: ${j.a} ${j.ga} x ${j.gb} ${j.b}${penTxt}`, `${item.comp} · ${dd(j)}. Gols: ${golsTxt}. Formação ${pl.form}, postura ${(POST[pl.post] || POST.equilibrada)[0].toLowerCase()}.`, { ir: { acao: 'ir-selecao', rotulo: 'Ver na Seleção ↗' } });
    } catch (e) {}
    try { F.processar(); } catch (e) {}
    try { if (typeof salvar === 'function') salvar(); } catch (e) {}
  }

  function escolherMarcadorCampo(ids, pais){
    const cands = ids.map(id => F.resolver(id, pais)).filter(Boolean).filter(x => x.p.pos !== 'GOL');
    if (!cands.length) return null;
    const peso = x => ({ ATA: 6, MEI: 3, DEF: 1 }[GP(x.p.pos)] || 1) * Math.pow(Math.max(40, x.p.ovr) / 70, 3);
    const tot = cands.reduce((a, x) => a + peso(x), 0);
    let r = Math.random() * tot;
    for (const x of cands) { r -= peso(x); if (r <= 0) return x.p; }
    return cands[0].p;
  }

  function iniciarAoVivo(item){
    pararTimer();
    const tec = E().tecnico, pl = plano(tec);
    const euA = item.j.a === tec;
    const adv = euA ? item.j.b : item.j.a;
    const meusIds = titulares(tec).slice();
    const bancoIds = convocados(tec).map(p => p.id).filter(id => !meusIds.includes(id));
    const advIds = F.squad(adv).ids.slice(0, 11);
    liveSel = {
      item, tec, adv, euA,
      min: 0, maxMin: 90, ga: 0, gb: 0, prorr: false, pen: null, fim: false,
      pausado: false, vel: 1, post: pl.post || 'equilibrada',
      campo: meusIds, banco: bancoIds, advIds, subs: 0, subAberto: false, saiId: null,
      marcA: [], marcB: [],
      intro: 'relacao', hist: [], cam: 'tatica', resumo: false, torcida: false, st: { posSoma: 0, posMin: 0, A: { fin: 0, alvo: 0, xg: 0, esc: 0, fal: 0, imp: 0, def: 0, des: 0, blq: 0 }, B: { fin: 0, alvo: 0, xg: 0, esc: 0, fal: 0, imp: 0, def: 0, des: 0, blq: 0 } },
      log: [{ min: 0, tipo: 'info', txt: `Apita o árbitro! Começa ${item.j.a} x ${item.j.b} pela ${item.comp}.` }],
    };
    render();
  }

  function iniciarLoop(){
    pararTimer();
    if (!liveSel || liveSel.pausado || liveSel.fim) return;
    const ms = liveSel.vel >= 2 ? 320 : liveSel.vel > 1 ? 420 : 620;
    liveTimer = setInterval(passoAoVivo, ms);
  }

  function passoAoVivo(){
    if (!liveSel || liveSel.pausado || liveSel.fim) { pararTimer(); return; }
    const L = liveSel;
    L.min++;
    const fp = forcaPlano(L.tec, L.campo);
    const fEu = fp ? fp.f : F.forcaSelecao(L.tec);
    const fAdv = F.forcaSelecao(L.adv);
    const post = POST[L.post] || POST.equilibrada;
    const ra = (L.euA ? fEu : fAdv) + (L.item.j.mando === 'a' ? 2.5 : 0);
    const rb = (L.euA ? fAdv : fEu) + (L.item.j.mando === 'b' ? 2.5 : 0);
    const d = ra - rb;
    const ma = L.euA ? post[1] : post[2], mb = L.euA ? post[2] : post[1];
    // Taxa por minuto calibrada para ~1.25 gols/90m em jogos equilibrados
    const pA = Math.max(.002, Math.min(.048, (1.28 / 90) * Math.exp(d / 13) * ma));
    const pB = Math.max(.002, Math.min(.048, (1.28 / 90) * Math.exp(-d / 13) * mb));
    const posA = Math.max(30, Math.min(70, 50 + d * 2.2));
    L.st.posSoma += posA; L.st.posMin++; L.hist.push(posA);
    const SA = L.st.A, SB = L.st.B;

    if (Math.random() < pA) {
      L.ga++; SA.fin++; SA.alvo++; SA.xg += .3;
      const idsA = L.euA ? L.campo : L.advIds;
      const p = escolherMarcadorCampo(idsA, L.item.j.a);
      if (p) L.marcA.push(p.id);
      L.log.unshift({ min: L.min, tipo: L.euA ? 'gol-eu' : 'gol-adv', txt: `⚽ GOL DE ${L.item.j.a.toUpperCase()}! ${p ? p.name : 'Atacante'} balança as redes! (${L.ga} x ${L.gb})` });
    } else if (Math.random() < pB) {
      L.gb++; SB.fin++; SB.alvo++; SB.xg += .3;
      const idsB = L.euA ? L.advIds : L.campo;
      const p = escolherMarcadorCampo(idsB, L.item.j.b);
      if (p) L.marcB.push(p.id);
      L.log.unshift({ min: L.min, tipo: L.euA ? 'gol-adv' : 'gol-eu', txt: `⚽ GOL DE ${L.item.j.b.toUpperCase()}! ${p ? p.name : 'Atacante'} marca! (${L.ga} x ${L.gb})` });
    } else if (Math.random() < .045) {
      const ladoA = Math.random() < (pA / (pA + pB));
      const pais = ladoA ? L.item.j.a : L.item.j.b;
      const ids = ladoA ? (L.euA ? L.campo : L.advIds) : (L.euA ? L.advIds : L.campo);
      const p = escolherMarcadorCampo(ids, pais);
      { const S = ladoA ? SA : SB, O = ladoA ? SB : SA; S.fin++; S.alvo++; S.xg += .12; O.def++; if (Math.random() < .4) O.des++; if (Math.random() < .3) S.blq++; }
      L.log.unshift({ min: L.min, tipo: 'lance', txt: `🎯 Grande chance para ${pais}! ${p ? p.name + ' finaliza com perigo, mas o goleiro defende!' : 'A bola passa raspando a trave!'}` });
    } else if (Math.random() < .02) {
      const ladoA = Math.random() < .5;
      const pais = ladoA ? L.item.j.a : L.item.j.b;
      const ids = ladoA ? (L.euA ? L.campo : L.advIds) : (L.euA ? L.advIds : L.campo);
      const p = escolherMarcadorCampo(ids, pais);
      if (p) L.log.unshift({ min: L.min, tipo: 'card', txt: `🟨 Cartão amarelo para ${p.name} (${pais}).` });
    }

    if (Math.random() < .03) (Math.random() < .5 ? SA : SB).esc++;
    if (Math.random() < .035) (Math.random() < .5 ? SA : SB).fal++;
    if (Math.random() < .015) (Math.random() < .5 ? SA : SB).imp++;

    if (L.min === 45 && L.maxMin === 90) {
      L.pausado = true;
      L.log.unshift({ min: 45, tipo: 'info', txt: `⏱️ Intervalo! Placar parcial: ${L.item.j.a} ${L.ga} x ${L.gb} ${L.item.j.b}. Ajuste postura ou faça substituições e clique em Continuar.` });
      pararTimer();
    } else if (L.min >= L.maxMin) {
      if (L.item.mata && L.ga === L.gb && !L.prorr) {
        L.prorr = true; L.maxMin = 120; L.pausado = true;
        L.log.unshift({ min: 90, tipo: 'info', txt: `⏳ Fim do tempo normal (${L.ga} x ${L.gb})! Vamos para a PRORROGAÇÃO!` });
        pararTimer();
      } else {
        if (L.item.mata && L.ga === L.gb) {
          let pa = 0, pb = 0;
          for (let i = 0; i < 5; i++) { if (Math.random() < .76 + d / 400) pa++; if (Math.random() < .76 - d / 400) pb++; }
          while (pa === pb) { if (Math.random() < .75) pa++; if (Math.random() < .75) pb++; }
          L.pen = [pa, pb];
          L.log.unshift({ min: 120, tipo: 'info', txt: `🥅 DISPUTA DE PÊNALTIS: ${L.item.j.a} ${pa} x ${pb} ${L.item.j.b}!` });
        }
        L.fim = true;
        L.log.unshift({ min: L.min, tipo: 'fim', txt: `🏁 FIM DE JOGO! ${L.item.j.a} ${L.ga} x ${L.gb} ${L.item.j.b}${L.pen ? ` (pênaltis ${L.pen[0]} x ${L.pen[1]})` : ''}.` });
        pararTimer();
      }
    }
    if (tela === 'selecoes') render();
  }

  /* Partida da Seleção no layout do clube: placar, controles, campo + estatísticas, lance a lance e energia em campo */
  // Relação da partida (mesmo esqueleto da tela do clube: cabeçalho, dois times, barra de ação)
  function relacaoHtml(){
    const L = liveSel;
    const pr = (id, pais) => { const r = F.resolver(id, pais); return r && r.p; };
    const nome = (id, pais) => { try { return F.nomeJogador(id, pais) || ''; } catch (e) { return ''; } };
    const lista = (ids, pais) => ids.map(id => pr(id, pais)).filter(Boolean).map((p, i) =>
      `<li style="display:flex;align-items:center;gap:10px;padding:7px 10px;border-bottom:1px solid var(--bd)">
        <span style="width:18px;font-weight:900;color:var(--tx3)">${i + 1}</span>
        <span style="background:var(--sf3);border-radius:6px;padding:2px 6px;font-size:.72rem;font-weight:800">${esc2(p.pos || '')}</span>
        <b style="flex:1">${esc2(nome(p.id || '', pais) || p.name || '')}</b>
        <span style="font-weight:900">${p.ovr}</span></li>`).join('');
    const casa = L.euA ? L.tec : L.adv, fora = L.euA ? L.adv : L.tec;
    const campoCasa = L.euA ? L.campo : L.advIds, campoFora = L.euA ? L.advIds : L.campo;
    const bancoM = L.banco.map(id => pr(id, L.tec)).filter(Boolean);
    return `<section class="card" style="padding:0;overflow:hidden;border-radius:18px;border:1.5px solid var(--bd2);background:var(--sf);margin-bottom:12px">
      <div style="background:linear-gradient(135deg,#7f1d1d,#0b1322 50%,#14532d);color:#fff;padding:22px 26px">
        <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px;margin-bottom:16px;font-size:.82rem;font-weight:800;letter-spacing:.04em;text-transform:uppercase;color:rgba(255,255,255,.85)">
          <span>🏆 ${esc2(L.item.comp)} · ${L.euA ? 'Mando de Campo' : 'Fora de Casa'}</span>
          <span>📅 ${esc2(dd(L.item.j))}</span>
        </div>
        <div style="display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:20px;text-align:center">
          <div style="display:flex;align-items:center;gap:18px;justify-content:flex-start">
            <div>${F.bandeira(casa, 72)}</div>
            <div style="text-align:left"><h2 class="prejogo-club-title" style="margin:0;font-size:1.65rem;font-weight:900;color:#fff !important">${esc2(casa)}</h2>
              <span style="font-size:.82rem;font-weight:700;color:rgba(255,255,255,.75)">${casa === L.tec ? 'Seleção (Mandante)' : 'Mandante'}</span></div>
          </div>
          <div style="display:flex;flex-direction:column;align-items:center">
            <span style="font-size:1.8rem;font-weight:900;letter-spacing:3px;color:#facc15">VS</span>
            <span style="font-size:.74rem;font-weight:800;color:rgba(255,255,255,.7);text-transform:uppercase;letter-spacing:1px;margin-top:2px">Relação Oficial</span>
          </div>
          <div style="display:flex;align-items:center;gap:18px;justify-content:flex-end">
            <div style="text-align:right"><h2 class="prejogo-club-title" style="margin:0;font-size:1.65rem;font-weight:900;color:#fff !important">${esc2(fora)}</h2>
              <span style="font-size:.82rem;font-weight:700;color:rgba(255,255,255,.75)">${fora === L.tec ? 'Seleção (Visitante)' : 'Visitante'}</span></div>
            <div>${F.bandeira(fora, 72)}</div>
          </div>
        </div>
      </div>
    </section>
    <div style="display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:14px;align-items:start">
      <section class="card" style="padding:14px 16px;border-radius:16px;border:1.5px solid var(--bd2)">
        <div style="font-weight:900;margin-bottom:8px">${esc2(casa)} · Titulares Oficiais</div>
        <ul style="list-style:none;padding:0;margin:0">${lista(campoCasa, casa)}</ul>
      </section>
      <section class="card" style="padding:14px 16px;border-radius:16px;border:1.5px solid var(--bd2)">
        <div style="font-weight:900;margin-bottom:8px">${esc2(fora)} · Titulares Oficiais</div>
        <ul style="list-style:none;padding:0;margin:0">${lista(campoFora, fora)}</ul>
      </section>
    </div>
    <section class="card" style="margin-top:12px;padding:14px 16px;border-radius:16px;border:1.5px solid var(--bd2)">
      <div style="font-weight:900;margin-bottom:8px">Banco de Reservas (${bancoM.length} disponíveis)</div>
      <ul style="list-style:none;padding:0;margin:0">${lista(L.banco, L.tec)}</ul>
    </section>
    <section class="card" style="margin-top:12px;padding:16px 22px;border-radius:16px;border:1.5px solid var(--bd2);display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:12px">
      <span style="font-size:.82rem;color:var(--tx3)">Tudo pronto para a partida! Confira os titulares antes do apito inicial.</span>
      <button type="button" data-sj="rolar-bola" style="padding:14px 34px;font-size:1.15rem;font-weight:900;background:linear-gradient(135deg,#16a34a,#15803d);color:#fff;border-radius:12px;border:none;box-shadow:0 6px 20px rgba(22,163,74,.35);cursor:pointer">⚽ Rolar a Bola / Iniciar Partida ▶</button>
    </section>`;
  }

  // Entrada dos times no campo (mesma sequência e tempos da entrada do clube)
  let entradaSel = null;
  function pontosEntrada(ids, pais, lado){
    const ps = ids.map(id => F.resolver(id, pais)).filter(Boolean).map(r => r.p).slice(0, 11);
    const linhas = { GOL: [], DEF: [], MEI: [], ATA: [] };
    ps.forEach(p => (linhas[GP(p.pos)] || linhas.MEI).push(p));
    const yH = { GOL: 88, DEF: 72, MEI: 54, ATA: 36 };
    const out = [];
    ['GOL', 'DEF', 'MEI', 'ATA'].forEach(k => linhas[k].forEach((p, j, arr) => {
      const x = (100 / (arr.length + 1)) * (j + 1);
      out.push({ p, x, y: lado === 'h' ? yH[k] : 100 - yH[k], lado });
    }));
    return out;
  }
  function iniciarEntrada(){
    const L = liveSel; if (!L) return;
    L.intro = 'entrada';
    const H = pontosEntrada(L.euA ? L.campo : L.advIds, L.euA ? L.tec : L.adv, 'h');
    const A = pontosEntrada(L.euA ? L.advIds : L.campo, L.euA ? L.adv : L.tec, 'a');
    const casa = L.euA ? L.tec : L.adv, fora = L.euA ? L.adv : L.tec;
    const ov = document.createElement('div');
    ov.className = 'entrada'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-label', 'Os times entram em campo');
    const dot = (d, i) => `<i class="ej ${d.lado}" data-i="${i}" style="--c:${d.lado === 'h' ? '#b91c1c' : '#15803d'};--b:${d.lado === 'h' ? '#fde047' : '#ffffff'}"><b>${d.p.num ?? ''}</b></i>`;
    ov.innerHTML = `<div class="ent-campo">${LINHAS_CAMPO}<div class="ent-tunel"></div>${H.map(dot).join('')}${A.map((d, i) => dot(d, i + 11)).join('')}</div>
      <div class="ent-txt"><small>${esc2(L.item.comp)}</small><b id="ent-leg">Os times entram em campo</b><span>${esc2(casa)} x ${esc2(fora)}</span></div>
      <button class="btn ent-pular" data-sj="pular-entrada">Pular</button>`;
    document.body.appendChild(ov);
    entradaSel = { ov, T: [] };
    const dots = [...ov.querySelectorAll('.ej')];
    const pos = (el, x, y) => { el.style.left = x + '%'; el.style.top = y + '%'; };
    const leg = t => { const l = ov.querySelector('#ent-leg'); if (l) l.textContent = t; };
    const em = (ms, f) => entradaSel.T.push(setTimeout(f, ms));
    dots.forEach(el => pos(el, 50, 103));
    em(60, () => dots.forEach((el, k) => { el.style.transitionDelay = ((k % 11) * .07) + 's'; pos(el, 10 + (k % 11) * 8, el.classList.contains('h') ? 47 : 53); el.classList.add('vis'); }));
    em(2500, () => leg('Perfilados para o hino'));
    em(4000, () => leg('Cumprimentos antes da partida'));
    em(6300, () => { leg('Cada time para o seu lado'); const fin = [...H, ...A]; dots.forEach((el, k) => { el.style.transition = 'left 1.3s ease,top 1.3s ease'; el.style.transitionDelay = ((k % 11) * .03) + 's'; pos(el, fin[k].x, fin[k].y); }); });
    em(8000, () => leg('Bola rolando!'));
    em(8700, () => fecharEntrada());
  }
  function fecharEntrada(){
    if (entradaSel) { entradaSel.T.forEach(clearTimeout); entradaSel.ov.remove(); entradaSel = null; }
    const L = liveSel; if (!L) return;
    L.intro = false; if (!L.fim) iniciarLoop(); render();
  }

  // Pré-jogo: a tela de Pré-jogo do clube (telaPreJogo) com os times da seleção; a relação própria é só reserva
  function telaPreJogoSel(){
    try { const h = telaPreJogo(); const comp = liveSel && liveSel.item && liveSel.item.comp; if (!comp) return h; return h.split('Série Seleção, amistoso').join(comp).split('Série Seleção').join(comp); }
    catch (e) { console.error('[selPreJogo] tela do clube falhou, usando a relação simples', e); return relacaoHtml(); }
  }
  window.selPreAtivo = () => !!(liveSel && liveSel.intro);
  // sai da Relação da partida sem jogar: volta para a tela da seleção (aba pedida), sem passar pelo clube
  window.selCancelarPre = function(aba){
    if (!liveSel || !liveSel.intro) return false;
    pararTimer(); liveSel = null;
    try { if (typeof live !== 'undefined' && live && live.selecao) live = null; } catch (e) {}
    tela = 'selecoes';
    if (window.FV_SEL_UI) window.FV_SEL_UI.aba = aba || 'inicio';
    render();
    return true;
  };
  window.selEntrando = () => !!(liveSel && liveSel.intro === 'entrada');
  // data oficial do jogo da seleção (a mesma do calendário da Nations League), para a relação não usar o dia do clube
  window.selDataJogo = () => {
    const d = liveSel && liveSel.item && liveSel.item.j && liveSel.item.j.data;
    if (!d) return null;
    const dt = new Date(d[0], d[1], d[2]);
    return `${DIAS_SEM[dt.getDay()]}, ${dt.getDate()} de ${MESES[dt.getMonth()]} de ${dt.getFullYear()}`;
  };
  window.selJogoInfo = () => liveSel ? { tec: liveSel.tec, adv: liveSel.adv, euA: liveSel.euA, comp: liveSel.item.comp, casaPais: liveSel.euA ? liveSel.tec : liveSel.adv, foraPais: liveSel.euA ? liveSel.adv : liveSel.tec } : null;
  // "Rolar a Bola" do clube chama iniciarDia(): aqui a sequência vira: entrada do clube -> partida da seleção
  window.selAposPreJogo = function(){
    const L = liveSel; if (!L) return;
    // sem a tela "Perfilados para o hino": o clube atual vai direto da relação para a partida (o túnel do carregamento já cobre a transição)
    L.intro = false; window.selIniciarMotor(); render();
  };

  // ---- Partida da seleção no MOTOR DO CLUBE (mesmo jogo, mesmo painel, mesma câmera 3D, mesmas trocas) ----
  // Os times da seleção entram em S.teams como propriedades NÃO enumeráveis: não aparecem em listas nem no salvamento.
  window.selRegistraTimes = function(){
    const pa = window.selProxyTeam(liveSel.tec), pb = window.selProxyTeam(liveSel.adv);
    [pa, pb].forEach(t => Object.defineProperty(S.teams, t.id, { value: t, enumerable: false, configurable: true, writable: true }));
  };
  window.selMotorAtivo = () => !!(typeof live !== 'undefined' && live && live.selecao);
  window.selIniciarMotor = function(){
    const L = liveSel; if (!L) return;
    window.selRegistraTimes();
    const pa = window.selProxyTeam(L.tec), pb = window.selProxyTeam(L.adv);
    const casa = L.euA ? pa : pb, fora = L.euA ? pb : pa;
    const pm = criarPartida({ h: casa.id, a: fora.id, comp: L.item.comp, tipo: 'amistoso' });
    L.motor = true;
    live = { d: { tipo: 'amistoso', r: 0 }, partidas: [pm], meu: pm, k: L.euA ? 'h' : 'a', rapido: false, vel: 1, pausa: false, intervalo: false, fim: false, subSel: null, subsAberto: false, selecao: true };
    live.uni = uniformesDoJogo(pm.h, pm.a, 'principal'); S.uniEscolha = null;
    ui.visual = 'tv';   // começa na Câmera TV, como o clube
    tela = 'jogo'; render(); window.scrollTo(0, 0);
    tick();
  };
  // Fim da partida (ver Resultado, fim do 2º tempo ou fim natural): grava o resultado na Copa/Competição da seleção
  window.selFinalizarMotor = function(){
    const L = liveSel, pm = live && live.meu;
    if (!L || !pm) { live = null; tela = 'selecoes'; render(); return; }
    live.fim = true; try { clearTimeout(live.timer); } catch (e) {}
    const ours = live.k, opp = ours === 'h' ? 'a' : 'h';
    const euA = L.euA;
    const gols = g => (pm.gols || []).filter(x => x.t === g).length;
    const pidsOf = g => (pm.gols || []).filter(x => x.t === g).map(x => x.pid);
    const gA = euA ? gols(ours) : gols(opp), gB = euA ? gols(opp) : gols(ours);
    const marcA = euA ? pidsOf(ours) : pidsOf(opp), marcB = euA ? pidsOf(opp) : pidsOf(ours);
    const pen = pm.pen ? (euA ? pm.pen : [pm.pen[1], pm.pen[0]]) : null;
    liveSel = null; live = null;
    try { finalizarPartidaSelecao(L.item, gA, gB, pen, false, marcA, marcB); } catch (e) { console.error('[selFinalizar]', e); }
    // Guarda o resumo completo (gols com minuto) para o clique no resultado do calendário abrir o Gols & Resumo
    try {
      const jj = L.item.j, key = [jj.data, jj.a, jj.b].join('|');
      const golsPm = pm.gols || [];
      S.selResumos = (S.selResumos || []).filter(x => x.key !== key).concat([{ key, h: pm.h, a: pm.a, gh: golsPm.filter(g => g.t === 'h').length, ga: golsPm.filter(g => g.t === 'a').length, gols: golsPm.map(g => ({ ...g })), pen: pm.pen || null, comp: jj.comp }]).slice(-12);
      if (typeof salvar === 'function') salvar();
    } catch (e) { console.error('[selResumo]', e); }
    tela = 'selecoes'; render();
    try { F.abrirMinhaSelecao('copa'); } catch (e) {}
  };
  // Qualquer término de dia do clube (ver Resultado / fim natural) passa por aqui: se for a partida da seleção, cai no término dela
  {
    const fdClube = finalizarDia;
    finalizarDia = function(){
      if (typeof live !== 'undefined' && live && live.selecao) return window.selFinalizarMotor();
      return fdClube.apply(this, arguments);
    };
  }

  function renderLivePanel(){
    const L = liveSel;
    if (!L) return '';
    if (L.intro) return telaPreJogoSel();
    const campoP = L.campo.map(id => F.resolver(id, L.tec)).filter(Boolean).map(x => x.p);
    const bancoP = L.banco.map(id => F.resolver(id, L.tec)).filter(Boolean).map(x => x.p);
    const posA = L.st.posMin ? Math.round(L.st.posSoma / L.st.posMin) : 50, posB = 100 - posA;
    const grupos = { ATA: [], MEI: [], DEF: [], GOL: [] };
    campoP.forEach(p => (grupos[GP(p.pos)] || grupos.MEI).push(p));
    const topo = { ATA: 18, MEI: 42, DEF: 68, GOL: 88 };
    // Marcadores no mesmo formato do clube (.ponto / pt-num / pt-nome), com os dois times em campo
    const tEu = window.selProxyTeam(L.tec), tAdv = window.selProxyTeam(L.adv);
    const tcOf = c => (typeof txtSobre === 'function' ? txtSobre(c) : '#ffffff');
    const advP = (L.advIds || []).map(id => F.resolver(id, L.adv)).filter(Boolean).map(x => x.p);
    const advG = { ATA: [], MEI: [], DEF: [], GOL: [] };
    advP.forEach(p => (advG[GP(p.pos)] || advG.MEI).push(p));
    const ponto = (p, i, arr, cls, lado, top) => `<span class="ponto ${cls}" title="${esc2(p.name)} · OVR ${p.ovr}" style="--c:${lado.c1};--b:${lado.c2 || lado.c1};--tc:${tcOf(lado.c1)};top:${top}%;left:${(100 * (i + 1) / (arr.length + 1)).toFixed(1)}%"><b class="pt-num">${p.num || ''}</b><i class="pt-nome">${esc2(p.name.split(' ').slice(-1)[0])}</i></span>`;
    const dots = Object.keys(grupos).map(g => grupos[g].map((p, i, arr) => ponto(p, i, arr, 'pt-casa', tEu, topo[g])).join('')).join('')
      + Object.keys(advG).map(g => advG[g].map((p, i, arr) => ponto(p, i, arr, 'pt-fora', tAdv, 100 - topo[g])).join('')).join('');
    const st = (lbl, a, b, fmt) => `<div class="pp-st"><div class="pp-st-v"><b>${fmt ? fmt(a) : a}</b><span>${lbl}</span><b>${fmt ? fmt(b) : b}</b></div><div class="pp-st-bar"><i style="width:${(a + b) ? Math.round(100 * a / (a + b)) : 50}%"></i></div></div>`;
    const stats = `<div class="pp-stats">
      ${st('Posse de bola', posA, posB, v => v + '%')}
      ${st('Finalizações', L.st.A.fin, L.st.B.fin)}
      ${st('No alvo', L.st.A.alvo, L.st.B.alvo)}
      ${st('Gols esperados', +L.st.A.xg.toFixed(1), +L.st.B.xg.toFixed(1), v => v.toFixed ? v.toFixed(1) : v)}
      ${st('Escanteios', L.st.A.esc, L.st.B.esc)}
      ${st('Faltas', L.st.A.fal, L.st.B.fal)}
      ${st('Impedimentos', L.st.A.imp, L.st.B.imp)}
      ${st('Defesas do goleiro', L.st.A.def, L.st.B.def)}
      ${st('Desarmes', L.st.A.des, L.st.B.des)}
      ${st('Chutes bloqueados', L.st.A.blq, L.st.B.blq)}
    </div>`;
    const termo = (L.hist || []).map(v => { const d = (v - 50) * 2; return `<div class="pp-term-col"><i class="up" style="height:${Math.min(50, Math.max(0, d))}%"></i><i class="dn" style="height:${Math.min(50, Math.max(0, -d))}%"></i></div>`; }).join('');
    const sub = L.subAberto && !L.fim ? `<div class="pp-subs">
      <div><h5>1. Escolha quem SAI de campo</h5>${campoP.map(p => `<button type="button" class="pp-j ${L.saiId === p.id ? 'on' : ''}" data-sj="live-sai" data-v="${esc2(p.id)}"><span class="sel-pos sel-pos-${GP(p.pos)}">${esc2(p.pos)}</span><b>${esc2(p.name)}</b><span class="sel-ovr">${p.ovr}</span><i>${L.saiId === p.id ? 'Sai' : 'Em campo'}</i></button>`).join('')}</div>
      <div><h5>2. Escolha quem ENTRA do banco</h5>${L.saiId ? bancoP.map(p => `<button type="button" class="pp-j" data-sj="live-entra" data-v="${esc2(p.id)}"><span class="sel-pos sel-pos-${GP(p.pos)}">${esc2(p.pos)}</span><b>${esc2(p.name)}</b><span class="sel-ovr">${p.ovr}</span><i>Entrar</i></button>`).join('') : '<p class="sel-vazio">Selecione primeiro um titular à esquerda.</p>'}</div>
    </div>` : '';
    const evs = L.resumo ? L.log.filter(e => /gol|card|fim/.test(e.tipo)) : L.log;
    const lance = evs.slice(0, 60).map(ev => `<div class="pp-ev ${ev.tipo}"><b>${ev.min}'</b><span>${esc2(ev.txt)}</span></div>`).join('') || '<p class="sel-vazio">Nada ainda.</p>';
    const energia = campoP.map(p => { const en = Math.round(p.energy != null ? p.energy : 100); return `<div class="pp-en"><span class="sel-pos sel-pos-${GP(p.pos)}">${esc2(p.pos)}</span><b>${esc2(p.name)}</b><span class="pp-nota">6,0<small>NOTA</small></span><div class="pp-en-bar"><i style="width:${en}%"></i></div><em>${en}%</em></div>`; }).join('');
    const minTxt = L.fim ? 'FIM' : L.pausado ? (L.min === 45 ? 'INTERVALO' : 'PAUSADO') : `${L.min}'`;
    const tempo = L.fim ? 'FIM DE JOGO' : L.min > 45 ? '2º TEMPO' : '1º TEMPO';
    const cam = L.cam || 'tv';
    const CAM = [['tv', 'Câmera TV'], ['tatica', 'Tática'], ['2d', '2D']];
    const ladoA = L.euA ? 'SEU TIME · MANDANTE' : 'MANDANTE', ladoB = L.euA ? 'VISITANTE' : 'SEU TIME · VISITANTE';
    const ctrlEsq = L.fim ? '' : `<button type="button" class="pp-btn" data-sj="live-pausa">${L.pausado ? '▶ Continuar' : '⏸ Pausar'}</button>
      <button type="button" class="pp-btn grn" data-sj="live-sub-toggle">📋 Instruções &amp; Trocas (${L.subs}/5)</button>
      <div class="pp-seg">${[[1, '1x'], [1.5, '1.5x'], [2, '2x']].map(([v, n]) => `<button type="button" class="${L.vel === v ? 'on' : ''}" data-sj="live-vel" data-v="${v}">${n}</button>`).join('')}</div>
      <div class="pp-seg">${Object.entries(POST).map(([k, x]) => `<button type="button" class="${L.post === k ? 'on' : ''}" data-sj="live-post" data-v="${k}">${x[0]}</button>`).join('')}</div>`;
    const ctrlDir = L.fim
      ? `<button type="button" class="pp-btn grn" data-sj="live-concluir">✅ Concluir partida e continuar</button>`
      : `<button type="button" class="pp-btn" data-sj="resumo">📊 Gols &amp; Resumo</button>
         <button type="button" class="pp-btn" data-sj="ir-2t">⏭ Ir ao 2º Tempo (45')</button>
         <button type="button" class="pp-btn" data-sj="simular-agora">⏩ Ver Resultado (90')</button>`;
    return `<section class="pp-live">
      <div class="pp-score">
        <div class="pp-side a">${F.bandeira(L.item.j.a, 56)}<div><b>${esc2(L.item.j.a)}</b><small>${ladoA}</small></div></div>
        <div class="pp-placar"><div class="pp-nums"><span>${L.ga}</span><em>x</em><span>${L.gb}</span></div><div class="pp-min">${minTxt}</div><small>${tempo}${L.pen ? ` · pên. ${L.pen[0]}-${L.pen[1]}` : ''}</small></div>
        <div class="pp-side b"><div style="text-align:right"><b>${esc2(L.item.j.b)}</b><small>${ladoB}</small></div>${F.bandeira(L.item.j.b, 56)}</div>
        <div class="pp-bar"><i style="width:${Math.min(100, L.min / 90 * 100)}%"></i><span>🏆 ${esc2(L.item.comp)} · ${dd(L.item.j)}</span></div>
      </div>
      <div class="pp-ctrl"><div class="pp-ctrl-l">${ctrlEsq}</div><div class="pp-ctrl-r">${ctrlDir}</div></div>
      ${sub}
      <div class="pp-body">
        <div class="pp-col">
          <div class="pp-card">
            <div class="pp-cam-top"><span class="pp-ao-vivo">Ao vivo · <b>Câmera Oficial</b></span>
              <div class="pp-seg">${CAM.map(([k, n]) => `<button type="button" class="${cam === k ? 'on' : ''}" data-sj="live-cam" data-v="${k}">${n}</button>`).join('')}</div>
              <button type="button" class="pp-btn sm ${L.torcida ? 'on' : ''}" data-sj="torcida">🔊 Torcida</button></div>
            <div class="pp-pitch ${cam === 'tv' ? 'tv' : ''}"><div class="radar campo-live-2d" id="campo">${window.LINHAS_CAMPO_PRO ? window.LINHAS_CAMPO_PRO(L.euA ? tEu : tAdv, L.euA ? tAdv : tEu) : ''}${dots}</div></div>
          </div>
          ${stats}
          <div class="pp-card"><h5>Termômetro do jogo · Pressão e Dominância <small>${esc2(L.item.j.a)} vs ${esc2(L.item.j.b)}</small></h5>
            <div class="pp-term">${termo || '<p class="sel-vazio">Começa com o apito inicial.</p>'}</div></div>
        </div>
        <div class="pp-col">
          <div class="pp-card"><h5>${L.resumo ? 'Gols &amp; Resumo' : 'Lance a lance'} <small>${L.resumo ? 'só gols e cartões' : 'tempo real'}</small></h5><div class="pp-log">${lance}</div></div>
          <div class="pp-card"><h5>Energia em campo <small>${5 - L.subs} trocas restantes</small></h5>${energia}</div>
        </div>
      </div>
    </section>`;
  }
  window.selLiveAtiva = () => !!liveSel;
  window.selLivePagina = () => {
    if (!liveSel) return '';
    const topo = `<header class="sel-topo"><div class="sel-topo-b"><span class="sel-topo-bandeira">${F.bandeira(liveSel.tec, 44)}</span><span><small>Seleção</small><b>${esc2(liveSel.tec)}</b></span></div></header>`;
    // Partida no motor do clube: a tela de jogo é a do clube (telaJogo), só com o nome da competição da seleção
    if (liveSel.motor && window.selMotorAtivo()) {
      const corpo = telaJogo().split('🏆 Amistoso').join('🏆 ' + esc2(liveSel.item.comp));
      return `<div class="sel-full-app">${topo}${corpo}</div>`;
    }
    return `<div class="sel-full-app">${topo}${renderLivePanel()}</div>`;
  };

  window.abaJogosSelecao = function(){
    const tec = E().tecnico;
    if (!tec) return `<section class="sj-vazio"><b>Você ainda não treina nenhuma seleção.</b><span>Em Convocações, escolha uma seleção ou aguarde um convite de federação. Como técnico, você convoca, escala e comanda os jogos ao vivo.</span><button type="button" class="sel-btn por" data-sel="aba" data-v="conv">Ir para Convocações</button></section>`;
    const pl = plano(tec), fp = forcaPlano(tec), lista = jogosDa(tec);
    const prox = lista.filter(x => x.j.ga == null), feitos = lista.filter(x => x.j.ga != null).reverse();
    const pend = window.jogoPendenteSelecao();
    const pj = pend || prox[0], adv = pj ? (pj.j.a === tec ? pj.j.b : pj.j.a) : null, fAdv = adv ? F.forcaSelecao(adv) : null;
    const xiIds = titulares(tec);
    const xiSet = new Set(xiIds), conv = convocados(tec).sort((a, b) => ['GOL', 'DEF', 'MEI', 'ATA'].indexOf(GP(a.pos)) - ['GOL', 'DEF', 'MEI', 'ATA'].indexOf(GP(b.pos)) || b.ovr - a.ovr);
    const xiJogs = conv.filter(p => xiSet.has(p.id));
    const linhaCampo = g => xiJogs.filter(p => GP(p.pos) === g).map(p => `<div class="sj-pc" title="${esc2(p.name)} · ${esc2(p.pos)} · OVR ${p.ovr}"><span class="sj-pc-ovr">${p.ovr}</span><b>${esc2(p.name.split(' ').slice(-1)[0])}</b><small>${esc2(p.pos)}</small></div>`).join('') || `<span class="sj-pc-vazio">Sem ${g}</span>`;
    const v = feitos.filter(x => { const w = x.j.pen ? (x.j.pen[0] > x.j.pen[1] ? x.j.a : x.j.b) : x.j.ga > x.j.gb ? x.j.a : x.j.ga < x.j.gb ? x.j.b : null; return w === tec; }).length;
    const emp = feitos.filter(x => x.j.ga === x.j.gb && !x.j.pen).length;

    return `<div class="sj">
      ${liveSel ? renderLivePanel() : ''}
      <section class="sel-hero">
        <div class="sel-hero-l">${F.bandeira(tec, 64)}<div><span>Você é o técnico da seleção</span><b>${esc2(tec)}</b><em>${feitos.length} jogos · ${v} vitórias · ${emp} empates · ${feitos.length - v - emp} derrotas · Força do 11 titular: ${fp ? fp.f.toFixed(1) : '—'}</em></div></div>
        <div class="sel-hero-r">
          <button type="button" class="sel-auto" data-sel="aba" data-v="conv">📋 Convocações (${conv.length})</button>
          <button type="button" class="sel-btn tirar" data-sel="sair-cargo" style="background:rgba(255,255,255,.12);color:#fff;border-color:rgba(255,255,255,.25)">Deixar o cargo</button>
        </div>
      </section>
      ${!liveSel && pend ? `<section class="sel-box sj-dia-jogo">
        <h4>🔥 DIA DE JOGO DA SELEÇÃO · ${esc2(pend.comp)} · ${dd(pend.j)}</h4>
        <div class="sj-vs">${F.bandeira(pend.j.a, 44)}<b>${esc2(pend.j.a)}</b><em>${(pend.j.a === tec ? (fp ? fp.f : F.forcaSelecao(tec)) : fAdv).toFixed(1)}</em><span>x</span><em>${(pend.j.b === tec ? (fp ? fp.f : F.forcaSelecao(tec)) : fAdv).toFixed(1)}</em><b>${esc2(pend.j.b)}</b>${F.bandeira(pend.j.b, 44)}</div>
        <div class="sj-dia-btns">
          <button type="button" class="sel-auto" data-sj="jogar-vivo" style="padding:11px 22px;font-size:.94rem">⚽ Jogar ao vivo (Minuto a minuto)</button>
          <button type="button" class="sel-btn por" data-sj="simular-agora" style="padding:10px 18px;font-size:.86rem">⚡ Simular jogo agora</button>
        </div>
      </section>` : !liveSel && pj ? `<section class="sel-box sj-prox"><h4>Próximo jogo · ${esc2(pj.comp)} · ${dd(pj.j)}</h4>
        <div class="sj-vs">${F.bandeira(tec, 40)}<b>${esc2(tec)}</b><em>${fp ? fp.f.toFixed(1) : '—'}</em><span>x</span><em>${fAdv ? fAdv.toFixed(1) : '—'}</em><b>${esc2(adv)}</b>${F.bandeira(adv, 40)}</div>
      </section>` : !liveSel ? `<section class="sel-box"><h4 style="margin-bottom:4px">Agenda da Seleção</h4><p class="sel-vazio" style="margin:0">Nenhum jogo oficial marcado para esta semana. Deixe sua formação, postura e os 11 titulares prontos abaixo para a próxima Data FIFA ou torneio.</p></section>` : ''}
      <section class="sel-box sj-tatica">
        <h4>Tática &amp; Prancheta da Seleção <small>Formação ${esc2(pl.form)} · Postura ${(POST[pl.post] || POST.equilibrada)[0]} · Força ${fp ? fp.f.toFixed(1) : '—'}</small></h4>
        <div class="sj-ops">
          <div><small>Formação</small><div class="sel-filtro">${Object.keys(FORM).map(f => `<button type="button" class="${pl.form === f ? 'on' : ''}" data-sj="form" data-v="${f}">${f}</button>`).join('')}</div></div>
          <div><small>Postura</small><div class="sel-filtro">${Object.entries(POST).map(([k, x]) => `<button type="button" class="${pl.post === k ? 'on' : ''}" data-sj="post" data-v="${k}">${x[0]}</button>`).join('')}</div></div>
        </div>
        <p class="sj-dica">${fp && fp.enc === 0 ? '✅ Os 11 titulares combinam perfeitamente com a formação (+1,5 de força).' : fp && fp.enc > 2 ? '⚠️ Os titulares não combinam com a formação escolhida (−1,5 de força).' : 'Formação razoável para estes titulares.'} ${pl.post === 'ofensiva' ? 'Postura ofensiva: mais gols para os dois lados.' : pl.post === 'defensiva' ? 'Postura defensiva: jogo mais fechado.' : ''}</p>
        <div class="sj-campo">
          <div class="sj-linha">${linhaCampo('ATA')}</div>
          <div class="sj-linha">${linhaCampo('MEI')}</div>
          <div class="sj-linha">${linhaCampo('DEF')}</div>
          <div class="sj-linha">${linhaCampo('GOL')}</div>
        </div>
      </section>
      <div class="sel-cols">
        <section class="sel-box"><h4>Escalação · Titulares e Reservas <small>${xiSet.size}/11 · clique para trocar</small> ${pl.xi ? '<button type="button" class="sj-auto" data-sj="auto">↺ automático</button>' : ''}</h4>
          ${conv.map(p => `<button type="button" class="sj-j ${xiSet.has(p.id) ? 'on' : ''}" data-sj="xi" data-v="${esc2(p.id)}"><span class="sel-pos sel-pos-${GP(p.pos)}">${esc2(p.pos)}</span><b>${esc2(p.name)}</b><span class="sel-ovr">${p.ovr}</span><i>${xiSet.has(p.id) ? 'Titular' : 'Reserva'}</i></button>`).join('') || '<p class="sel-vazio">Convoque jogadores primeiro.</p>'}
        </section>
        <section class="sel-box"><h4>Próximos jogos</h4>${prox.slice(0, 8).map(x => `<div class="sj-l"><small>${dd(x.j)}</small><span>${esc2(x.j.a)} x ${esc2(x.j.b)}</span><em>${esc2(x.comp)}</em></div>`).join('') || '<p class="sel-vazio">—</p>'}
          <h4 style="margin-top:14px">Resultados</h4>${feitos.slice(0, 10).map(x => `<button type="button" data-acao="sel-resumo" data-key="${esc2([x.j.data, x.j.a, x.j.b].join('|'))}" data-hn="${esc2(x.j.a)}" data-an="${esc2(x.j.b)}" data-gh="${x.j.ga}" data-ga="${x.j.gb}" class="sj-l" style="cursor:pointer;border:0;background:none;padding:0;font:inherit;text-align:left;width:100%"><small>${dd(x.j)}</small><span>${esc2(x.j.a)} <b>${x.j.ga} x ${x.j.gb}</b> ${esc2(x.j.b)}${x.j.pen ? ` <i>(pên. ${x.j.pen[0]}-${x.j.pen[1]})</i>` : ''}</span><em>${esc2(x.comp)}</em></button>`).join('') || '<p class="sel-vazio">Nenhum jogo ainda.</p>'}
        </section>
      </div>
    </div>`;
  };

  /* pausa o avanço do dia quando a sua seleção tem jogo pendente hoje */
  document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('[data-acao="jogar"],[data-acao="abrir-prejogo-hub"]');
    if (!b || !S) return;
    const pend = window.jogoPendenteSelecao && window.jogoPendenteSelecao();
    if (!pend) return;
    e.preventDefault(); e.stopImmediatePropagation();
    if (F.convocConfirmada && !F.convocConfirmada(S.sel.tecnico, pend.j)) {
      if (typeof aviso === 'function') aviso(`Confirme a convocação antes de ${pend.j.a} x ${pend.j.b}.`);
      if (F.abrirMinhaSelecao) F.abrirMinhaSelecao('conv');
      return;
    }
    if (typeof aviso === 'function') aviso(`⚽ Dia de jogo da seleção! ${pend.j.a} x ${pend.j.b} (${pend.comp}).`);
    if (F.abrirMinhaSelecao) F.abrirMinhaSelecao('jogos');
  }, true);

  document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('[data-sj]'); if (!b || !S) return;
    const tec = E().tecnico; if (!tec) return; const pl = plano(tec), a = b.dataset.sj, v = b.dataset.v;
    if (a === 'form') { pl.form = v; }
    else if (a === 'post') pl.post = v;
    else if (a === 'auto') pl.xi = null;
    else if (a === 'xi') {
      const xi = titulares(tec).slice(); const i = xi.indexOf(v);
      if (i >= 0) xi.splice(i, 1); else { if (xi.length >= 11) { if (typeof aviso === 'function') aviso('Já são 11 titulares. Tire alguém antes.'); pl.xi = xi; render(); return; } xi.push(v); }
      pl.xi = xi;
      if (xi.length < 11 && typeof aviso === 'function') aviso(`Escolha mais ${11 - xi.length} titular(es). Enquanto isso, vale a escalação automática.`);
    }
    else if (a === 'jogar-vivo') {
      const pend = window.jogoPendenteSelecao(); if (!pend) return;
      if (F.convocConfirmada && !F.convocConfirmada(tec, pend.j)) { if (typeof aviso === 'function') aviso('Confirme a convocação antes do jogo.'); F.abrirMinhaSelecao('conv'); return; }
      iniciarAoVivo(pend);
      // o jogo ao vivo aparece no topo da tela principal da seleção
      if (F.abrirMinhaSelecao) F.abrirMinhaSelecao('copa');
      return;
    }
    else if (a === 'simular-agora') {
      const pend = window.jogoPendenteSelecao(); if (!pend) return;
      if (F.convocConfirmada && !F.convocConfirmada(tec, pend.j)) { if (typeof aviso === 'function') aviso('Confirme a convocação antes do jogo.'); F.abrirMinhaSelecao('conv'); return; }
      const r = F.simular(pend.j.a, pend.j.b, pend.mata, pend.torneio.ano || 0, pend.j.mando);
      const ma = F.marcadores(pend.j.a, r.ga), mb = F.marcadores(pend.j.b, r.gb);
      finalizarPartidaSelecao(pend, r.ga, r.gb, r.pen, r.prorr, ma, mb);
      if (typeof aviso === 'function') aviso(`Fim de jogo: ${pend.j.a} ${r.ga} x ${r.gb} ${pend.j.b}${r.pen ? ` (pên. ${r.pen[0]}-${r.pen[1]})` : ''}`);
      render();
      return;
    }
    else if (a === 'live-pausa' && liveSel) { liveSel.pausado = !liveSel.pausado; if (liveSel.pausado) pararTimer(); else iniciarLoop(); render(); return; }
    else if (a === 'live-vel' && liveSel) { liveSel.vel = parseFloat(v) || 1; iniciarLoop(); render(); return; }
    else if (a === 'live-post' && liveSel) { liveSel.post = v; pl.post = v; liveSel.log.unshift({ min: liveSel.min, tipo: 'info', txt: `📋 Você mudou a postura para ${(POST[v] || POST.equilibrada)[0]}.` }); render(); return; }
    else if (a === 'rolar-bola' && liveSel && liveSel.intro === 'relacao') { iniciarEntrada(); return; }
    else if (a === 'pular-entrada') { fecharEntrada(); return; }
    else if (a === 'live-cam' && liveSel) { liveSel.cam = v; render(); return; }
    else if (a === 'torcida' && liveSel) { liveSel.torcida = !liveSel.torcida; render(); return; }
    else if (a === 'resumo' && liveSel) { liveSel.resumo = !liveSel.resumo; render(); return; }
    else if (a === 'ir-2t' && liveSel && !liveSel.fim) {
      const L = liveSel; pararTimer();
      if (L.min < 45) { L.pausado = false; let n = 0; while (L.min < 45 && !L.fim && n++ < 200) passoAoVivo(); }
      else if (L.min === 45 && L.pausado) L.pausado = false;
      if (!L.fim && !L.pausado) iniciarLoop();
      render(); return;
    }
    else if (a === 'live-sub-toggle' && liveSel) { liveSel.subAberto = !liveSel.subAberto; liveSel.saiId = null; render(); return; }
    else if (a === 'live-sai' && liveSel) { liveSel.saiId = v; render(); return; }
    else if (a === 'live-entra' && liveSel && liveSel.saiId) {
      if (liveSel.subs >= 5) { if (typeof aviso === 'function') aviso('Limite de 5 substituições atingido.'); return; }
      const idx = liveSel.campo.indexOf(liveSel.saiId);
      const bIdx = liveSel.banco.indexOf(v);
      if (idx >= 0 && bIdx >= 0) {
        const pSai = F.resolver(liveSel.saiId, tec), pEnt = F.resolver(v, tec);
        liveSel.campo[idx] = v;
        liveSel.banco.splice(bIdx, 1);
        liveSel.subs++;
        liveSel.saiId = null;
        liveSel.subAberto = false;
        liveSel.log.unshift({ min: liveSel.min, tipo: 'info', txt: `🔄 Substituição (${tec}): sai ${pSai ? pSai.p.name : '?'} e entra ${pEnt ? pEnt.p.name : '?'}.` });
      }
      render(); return;
    }
    else if (a === 'live-concluir' && liveSel) {
      const L = liveSel;
      pararTimer();
      liveSel = null;
      finalizarPartidaSelecao(L.item, L.ga, L.gb, L.pen, L.prorr, L.marcA, L.marcB);
      render(); return;
    }
    try { salvar(); } catch (e2) {}
    render();
  });

  // avisa o resultado dos jogos da sua seleção (somente jogos A PARTIR da data em que você assumiu!)
  const vistos = new Set();
  if (typeof render === 'function') {
    const _r = render;
    render = function(){
      try {
        const tec = S && S.sel && S.sel.tecnico;
        const desde = (S && S.sel && S.sel.tecnicoDesde) || 0;
        if (tec) jogosDa(tec).filter(x => x.j.ga != null).forEach(x => {
          const k = x.comp + dd(x.j) + x.j.a + x.j.b;
          if (x.j.avisadoTec || vistos.has(k)) return;
          vistos.add(k);
          x.j.avisadoTec = 1;
          if (desde && dataJogo(x.j).getTime() < desde) return;
          try { inbox('not', `Seleção: ${x.j.a} ${x.j.ga} x ${x.j.gb} ${x.j.b}`, `${x.comp} · ${dd(x.j)}. Formação ${plano(tec).form}, postura ${POST[plano(tec).post][0].toLowerCase()}.`); } catch (e) {}
        });
      } catch (e) {}
      return _r.apply(this, arguments);
    };
  }

  const css = document.createElement('style');
  css.textContent = `
  .pcard.conv-sel{filter:grayscale(.75);opacity:.55}
  .pcard.conv-sel:hover{opacity:.8}
  .sj{display:flex;flex-direction:column;gap:16px}
  .sj-vazio{display:flex;flex-direction:column;gap:8px;align-items:flex-start;background:var(--sf,#fff);border:1px solid var(--bd,#e5e7eb);border-radius:16px;padding:18px}
  .sj-vazio b{color:var(--ink,#0f172a)}.sj-vazio span{color:var(--tx2,#475569);font-size:.86rem}
  .sj-vs{display:flex;align-items:center;justify-content:center;gap:12px;font-size:1.05rem;margin:6px 0 12px;flex-wrap:wrap}.sj-vs b{font-weight:900;color:var(--ink,#0f172a)}
  .sj-vs em{font-style:normal;font:900 .9rem var(--fonte-num,system-ui);background:var(--sf3,#eef1f5);border-radius:8px;padding:2px 8px}.sj-vs span{color:var(--tx3,#94a3b8);font-weight:800}
  .sj-ops{display:flex;gap:18px;flex-wrap:wrap}.sj-ops small{display:block;font-size:.68rem;font-weight:800;text-transform:uppercase;letter-spacing:.06em;color:var(--tx3,#94a3b8);margin-bottom:6px}
  .sj-dica{margin:10px 0 0;font-size:.82rem;color:var(--tx2,#475569)}
  .sj-j{display:grid;grid-template-columns:42px minmax(0,1fr) 34px 62px;align-items:center;gap:8px;width:100%;text-align:left;border:1px solid transparent;background:none;border-radius:10px;padding:6px 8px;cursor:pointer;font:inherit}
  .sj-j:hover{background:var(--sf2,#f8fafc)}.sj-j.on{background:rgba(22,163,74,.08);border-color:rgba(22,163,74,.3)}
  .sj-j b{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:var(--ink,#0f172a)}.sj-j i{font-style:normal;font-size:.72rem;font-weight:800;color:var(--tx3,#94a3b8);text-align:right}.sj-j.on i{color:#15803d}
  .sj-auto{margin-left:8px;border:1px solid var(--bd2,#cbd5e1);background:var(--sf,#fff);border-radius:999px;padding:2px 10px;font:700 .72rem var(--fonte,system-ui);cursor:pointer;text-transform:none;letter-spacing:0}
  .sj-l{display:grid;grid-template-columns:86px minmax(0,1fr) auto;gap:8px;align-items:center;padding:6px 0;border-bottom:1px dashed var(--bd,#e5e7eb);font-size:.84rem}
  .sj-l small{color:var(--tx3,#94a3b8);font-weight:700}.sj-l em{font-style:normal;font-size:.72rem;color:var(--tx3,#94a3b8)}.sj-l i{font-style:normal;color:var(--tx3,#94a3b8);font-size:.74rem}
  .sj-campo{margin-top:14px;border-radius:16px;padding:18px 14px;display:flex;flex-direction:column;gap:14px;background:repeating-linear-gradient(180deg,#15803d 0 42px,#166534 42px 84px);border:2px solid rgba(255,255,255,.22);box-shadow:inset 0 0 0 1px rgba(255,255,255,.15)}
  .sj-linha{display:flex;justify-content:center;gap:10px;flex-wrap:wrap}
  .sj-pc{min-width:86px;max-width:118px;background:rgba(15,23,42,.88);color:#fff;border:1px solid rgba(255,255,255,.22);border-radius:12px;padding:7px 9px;display:flex;flex-direction:column;align-items:center;gap:2px;box-shadow:0 6px 14px rgba(0,0,0,.28)}
  .sj-pc-ovr{background:#22c55e;color:#052e16;font:900 .72rem var(--fonte-num,system-ui);padding:1px 7px;border-radius:999px}
  .sj-pc b{font-size:.78rem;font-weight:800;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%}
  .sj-pc small{font-size:.64rem;font-weight:800;color:rgba(255,255,255,.7);letter-spacing:.04em}
  .sj-pc-vazio{color:rgba(255,255,255,.75);font-size:.76rem;font-weight:700;padding:6px 12px;border:1px dashed rgba(255,255,255,.35);border-radius:10px}
  .sj-dia-jogo{border:2px solid #f59e0b !important;background:linear-gradient(135deg,#fffbeb,#ffffff) !important}
  .sj-dia-jogo h4{color:#b45309 !important}
  .sj-dia-btns{display:flex;justify-content:center;gap:10px;flex-wrap:wrap;margin-top:8px}
  .sj-live{background:linear-gradient(90deg,#7f1d1d 0 40%,#0f172a 40% 60%,#14532d 60%);color:#fff;border-radius:18px;padding:0;overflow:hidden;box-shadow:0 10px 30px -14px rgba(15,23,42,.6);display:flex;flex-direction:column;gap:0}
  .sj-live-top,.sj-live-score,.sj-live-ctrl,.sj-live-log{position:relative}
  .sj-live-top{padding:16px 22px 0}
  .sj-live-score{padding:14px 22px 16px}
  .sj-live-team b{color:#fff;font-size:1.25rem}
  .sj-live-top{display:flex;justify-content:space-between;align-items:center;gap:10px;font-size:.78rem;font-weight:800;text-transform:uppercase;letter-spacing:.08em;color:rgba(255,255,255,.75)}
  .sj-live-clock{background:#16a34a;color:#fff;padding:4px 12px;border-radius:999px;font-weight:900}
  .sj-live-clock.pausa{background:#f59e0b;color:#0f172a}
  .sj-live-clock.fim{background:#334155;color:#fff}
  .sj-live-score{display:flex;align-items:center;justify-content:center;gap:22px;flex-wrap:wrap}
  .sj-live-team{display:flex;flex-direction:column;align-items:center;gap:6px;min-width:120px}
  .sj-live-team b{font:900 1.15rem var(--fonte-num,system-ui);text-transform:uppercase}
  .sj-live-placar{display:flex;align-items:center;gap:10px;font:900 3rem var(--fonte-num,system-ui);background:rgba(2,6,23,.85);border-radius:14px;padding:6px 18px;min-width:150px;justify-content:center}
  .sj-live-placar em{font-style:normal;font-size:1.2rem;color:rgba(255,255,255,.5)}
  .sj-live-placar small{font-size:.75rem;background:rgba(255,255,255,.15);padding:3px 8px;border-radius:8px}
  .sj-live-ctrl{display:flex;align-items:center;justify-content:flex-start;gap:8px;flex-wrap:wrap;background:#fff;border:1.5px solid #e2e8f0;border-radius:12px;padding:8px 12px;margin:12px 0 0;box-shadow:0 4px 14px rgba(0,0,0,.06)}
  .sj-pill{border:1px solid #cbd5e1;background:#f8fafc;color:#0f172a;border-radius:8px;padding:7px 14px;font:800 .8rem var(--fonte,system-ui);cursor:pointer;display:inline-flex;align-items:center;gap:6px}
  .sj-pill.dk{background:#0f172a;border-color:#0f172a;color:#fff}
  .sj-pill.grn{background:#16a34a;border-color:#16a34a;color:#fff}
  .sj-live-ctrl .sel-filtro{margin:0}
  .pp-live{max-width:1280px;margin:0 auto;padding:12px 16px}
  .pp-score{background:linear-gradient(90deg,#7f1d1d 0%,#0b1322 38%,#0b1322 62%,#14532d 100%);color:#fff;border-radius:14px;padding:16px 20px 14px;display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:12px}
  .pp-side{display:flex;align-items:center;gap:12px}
  .pp-side.b{justify-content:flex-end}
  .pp-side b{font:900 1.5rem/1.1 system-ui;text-transform:uppercase;display:block}
  .pp-side small{font-size:.7rem;opacity:.75;text-transform:uppercase;letter-spacing:.06em;font-weight:800}
  .pp-placar{background:#0b1322;border:1px solid rgba(255,255,255,.12);border-radius:12px;padding:8px 22px;text-align:center}
  .pp-nums{display:flex;align-items:center;gap:12px;justify-content:center;font:900 2.6rem/1 system-ui}
  .pp-nums em{font-size:1rem;opacity:.5;font-style:normal}
  .pp-min{color:#4ade80;font-weight:900;margin-top:4px}
  .pp-placar small{font-size:.7rem;opacity:.7;font-weight:800;text-transform:uppercase}
  .pp-bar{grid-column:1/-1;position:relative;height:6px;background:rgba(255,255,255,.15);border-radius:6px;margin-top:14px}
  .pp-bar i{position:absolute;left:0;top:0;bottom:0;background:#fff;border-radius:6px}
  .pp-bar span{position:absolute;top:12px;left:0;font-size:.74rem;opacity:.8;font-weight:700}
  .pp-ctrl{display:flex;justify-content:space-between;flex-wrap:wrap;gap:8px;margin:12px 0}
  .pp-ctrl-l,.pp-ctrl-r{display:flex;gap:8px;flex-wrap:wrap;align-items:center}
  .pp-btn{background:#fff;border:1px solid #d1d5db;border-radius:10px;padding:8px 14px;font-weight:800;font-size:.84rem;color:#0f172a;cursor:pointer}
  .pp-btn.grn{border-color:#16a34a;color:#15803d;background:#f0fdf4}
  .pp-btn.sm{padding:6px 12px;font-size:.78rem}
  .pp-btn.on{background:#0f172a;color:#fff}
  .pp-seg{display:inline-flex;border:1px solid #d1d5db;border-radius:10px;overflow:hidden;background:#fff}
  .pp-seg button{border:0;background:transparent;padding:7px 12px;font-weight:800;font-size:.8rem;cursor:pointer;color:#334155}
  .pp-seg button.on{background:#0f172a;color:#fff}
  .pp-body{display:grid;grid-template-columns:minmax(0,1.25fr) minmax(0,1fr);gap:14px;align-items:start}
  .pp-col{display:flex;flex-direction:column;gap:12px;min-width:0}
  .pp-card{background:#fff;border:1px solid #e5e7eb;border-radius:14px;padding:12px 14px}
  .pp-card h5{margin:0 0 8px;font-size:.82rem;font-weight:900;text-transform:uppercase;letter-spacing:.04em;display:flex;justify-content:space-between;gap:8px}
  .pp-card h5 small{font-weight:700;text-transform:none;color:#64748b;letter-spacing:0}
  .pp-cam-top{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-bottom:8px}
  .pp-ao-vivo{font-size:.78rem;color:#64748b;font-weight:700}
  .pp-pitch{position:relative;aspect-ratio:68/44;border-radius:12px;overflow:hidden;background:#2f7a3e;transition:transform .4s}
  .pp-pitch.tv{transform:perspective(800px) rotateX(22deg);transform-origin:50% 100%;aspect-ratio:68/38}
  .pp-stats{display:grid;grid-template-columns:1fr 1fr;gap:8px}
  .pp-st{background:#f1f5f9;border-radius:10px;padding:8px 10px}
  .pp-st-v{display:flex;justify-content:space-between;align-items:baseline;font-size:.8rem;font-weight:800}
  .pp-st-v span{color:#64748b;font-weight:700;font-size:.72rem}
  .pp-st-bar{height:5px;background:#e2e8f0;border-radius:5px;margin-top:6px;overflow:hidden}
  .pp-st-bar i{display:block;height:100%;background:#16a34a}
  .pp-term{position:relative;display:flex;align-items:stretch;height:90px;background:#0b1322;border-radius:10px;padding:6px;gap:1px}
  .pp-term-col{flex:1;position:relative}
  .pp-term-col i{position:absolute;left:0;right:0;display:block}
  .pp-term-col i.up{background:#facc15;bottom:50%}
  .pp-term-col i.dn{background:#60a5fa;top:50%}
  .pp-log{max-height:420px;overflow:auto}
  .pp-ev{display:flex;gap:10px;padding:8px 10px;border-bottom:1px solid #f1f5f9;font-size:.82rem}
  .pp-ev b{color:#94a3b8;min-width:30px}
  .pp-en{display:grid;grid-template-columns:44px minmax(0,1fr) 44px 120px 40px;gap:8px;align-items:center;padding:6px 4px;border-bottom:1px solid #f1f5f9;font-size:.82rem}
  .pp-en b{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  .pp-nota{background:#475569;color:#fff;border-radius:6px;text-align:center;font-weight:900;padding:2px 0;line-height:1.1}
  .pp-nota small{display:block;font-size:.5rem;letter-spacing:.08em}
  .pp-en-bar{height:6px;background:#e2e8f0;border-radius:6px;overflow:hidden}
  .pp-en-bar i{display:block;height:100%;background:#16a34a}
  .pp-en em{font-style:normal;color:#16a34a;font-weight:800;text-align:right}
  .pp-subs{display:grid;grid-template-columns:1fr 1fr;gap:12px;background:#fff;border:1px solid #e5e7eb;border-radius:14px;padding:12px;margin:0 0 12px}
  .pp-subs h5{margin:0 0 8px;font-size:.8rem;text-transform:uppercase}
  .pp-j{display:flex;gap:8px;align-items:center;width:100%;padding:7px 8px;border:1px solid #e5e7eb;border-radius:8px;background:#fff;margin-bottom:6px;cursor:pointer;text-align:left}
  .pp-j.on{border-color:#16a34a;background:#f0fdf4}
  .pp-j b{flex:1}
  .pp-j i{font-style:normal;font-size:.74rem;color:#64748b;font-weight:800}
  @media (max-width:900px){.pp-body,.pp-subs{grid-template-columns:1fr}}
  .sj-intro{display:grid;grid-template-columns:1fr auto 1fr;min-height:260px;position:relative;background:#0f172a;color:#fff;border-radius:18px;overflow:hidden}
  .sj-intro-band{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;padding:24px}
  .sj-intro-band.a{background:#7f1d1d}
  .sj-intro-band.b{background:#14532d}
  .sj-intro-band b{font:900 1.6rem var(--fonte-num,system-ui);text-transform:uppercase}
  .sj-intro-band small,.sj-intro-mid small{font-size:.72rem;text-transform:uppercase;letter-spacing:.08em;opacity:.8}
  .sj-intro-mid{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;padding:0 24px;background:#020617}
  .sj-intro-mid span{font:900 2.4rem var(--fonte-num,system-ui);color:#facc15}
  .sj-intro-load{position:absolute;bottom:14px;left:0;right:0;text-align:center;font-weight:800;font-size:.85rem;animation:sjpulse 1.2s infinite}
  .sj-intro-go{animation:none}
  @keyframes sjpulse{50%{opacity:.35}}
  .sj-live-body{display:grid;grid-template-columns:minmax(0,1.4fr) minmax(0,1fr);gap:12px;padding:12px;background:#f1f5f9;color:#0f172a}
  .sj-live-col{display:flex;flex-direction:column;gap:12px;min-width:0}
  .sj-card{background:#fff;border-radius:14px;padding:12px 14px;box-shadow:0 1px 3px rgba(0,0,0,.06);min-width:0}
  .sj-card h5{margin:0 0 8px;font-size:.78rem;font-weight:900;letter-spacing:.06em;text-transform:uppercase;display:flex;justify-content:space-between;align-items:center}
  .sj-card h5 small{font-weight:700;color:#64748b;text-transform:none;letter-spacing:0}
  .sj-pitch{position:relative;height:380px;border-radius:12px;background:repeating-linear-gradient(180deg,#2f8a46 0 11%,#3a9d52 11% 22%);overflow:hidden}
  .sj-dot{position:absolute;transform:translate(-50%,-50%);display:flex;flex-direction:column;align-items:center;gap:2px;font-size:.66rem;font-weight:800;color:#fff}
  .sj-dot span{background:#fff;color:#15803d;border-radius:999px;min-width:26px;text-align:center;padding:2px 6px;font-weight:900}
  .sj-dot b{background:rgba(2,6,23,.75);padding:1px 6px;border-radius:6px;white-space:nowrap}
  .sj-stats{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
  .sj-st{background:#fff;border-radius:12px;padding:10px 12px;box-shadow:0 1px 3px rgba(0,0,0,.06)}
  .sj-st-v{display:flex;justify-content:space-between;align-items:center;font-size:.8rem;color:#475569}
  .sj-st-v b{color:#0f172a;font-size:.95rem}
  .sj-st-bar{height:5px;border-radius:4px;background:#e2e8f0;margin-top:6px;overflow:hidden}
  .sj-st-bar i{display:block;height:100%;background:#15803d}
  .sj-en{display:grid;grid-template-columns:34px minmax(0,1fr) 32px 80px 40px;gap:8px;align-items:center;padding:6px 0;border-bottom:1px solid #f1f5f9;font-size:.84rem}
  .sj-en-bar{height:6px;border-radius:4px;background:#e2e8f0;overflow:hidden}
  .sj-en-bar i{display:block;height:100%;background:#16a34a}
  .sj-en small{text-align:right;color:#475569}
  .sj-live-subs{display:grid;grid-template-columns:1fr 1fr;gap:12px;background:rgba(255,255,255,.96);color:#0f172a;border-radius:14px;padding:12px}
  .sj-live-subs h5{margin:0 0 8px;font-size:.76rem;text-transform:uppercase;letter-spacing:.06em;color:#475569}
  .sj-live-log{max-height:220px;overflow-y:auto;display:flex;flex-direction:column;gap:6px;background:#fff;color:#0f172a;border-radius:0 0 18px 18px;padding:12px 16px}
  .sj-ev{display:flex;gap:10px;font-size:.84rem;padding:6px 10px;border-radius:9px;background:rgba(255,255,255,.06)}
  .sj-ev b{min-width:30px;color:#94a3b8;font-weight:900}
  .sj-ev.gol-eu{background:rgba(34,197,94,.24);border-left:3px solid #22c55e;font-weight:800}
  .sj-ev.gol-adv{background:rgba(239,68,68,.24);border-left:3px solid #ef4444;font-weight:800}
  .sj-ev.fim{background:rgba(245,158,11,.22);border-left:3px solid #f59e0b;font-weight:800}
  `;
  document.head.appendChild(css);
})();
