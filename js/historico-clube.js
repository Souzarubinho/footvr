/* =====================================================================
   FootVR v4.43 · HISTÓRICO DO CLUBE (aprovado: opção A, só o que acontece na carreira)
   Clube › Histórico do clube (seu time) e botão "Histórico" na ficha de qualquer clube.
   Abas: Resumo (troféus, recordes, artilheiros) · Temporadas · Transferências · Partidas.
   Dados guardados em S.h16:
     jogos  — todos os jogos do seu clube (competição, rodada, data), sem zerar na virada do ano
     temps  — fechamento de cada temporada para todos os clubes (posição, copas, estadual, artilheiro)
     tit    — títulos de qualquer clube
     tr     — transferências (cópia permanente; S.transf guarda só as 800 últimas)
     art    — artilheiros do seu clube somando as temporadas
   ===================================================================== */
(function(){
  'use strict';
  if (typeof render !== 'function') return;
  const E = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const din = v => (typeof dinheiro === 'function' ? dinheiro(v) : 'R$ ' + v);
  const ano = () => { try { return anoTemp(); } catch (e) { return (S.anoIni || 2026) + (S.temporada || 1) - 1; } };
  const anoDe = temp => (S.anoIni || 2026) + (temp || 1) - 1;
  const MES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
  const quando = x => { if (x.dt) { const d = new Date(x.dt); return `${MES[d.getMonth()]} de ${d.getFullYear()}`; } return String(x.ano || ''); };
  const dataCurta = ts => { const d = new Date(ts); return `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${String(d.getFullYear()).slice(2)}`; };
  const hojeTs = () => { try { return dataDia(Math.min(S.dia || 0, (S.calendario || []).length - 1)).getTime(); } catch (e) { return Date.now(); } };
  const crestDe = (t, n) => { try { return t && typeof crest === 'function' ? crest(t, n) : ''; } catch (e) { return ''; } };

  const ehEmprestimo = x => !!(x && (x.emp || x.tipo === 'emp' || /empr/i.test(String(x.tipo || ''))));
  function H(){
    if (!S.h16) S.h16 = { jogos: [], temps: [], tit: [], tr: [], art: {} };
    const h = S.h16;
    // primeira vez: traz o que o jogo já tinha
    if (!h.importado) {
      h.importado = true;
      (S.h2h || []).forEach(j => h.jogos.push({ ano: j.ano, temp: j.temp, h: j.h, a: j.a, gh: j.gh, ga: j.ga, pen: j.pen, comp: j.copa ? 'Copa do Brasil' : 'Jogo' }));
      (S.transf || []).slice().reverse().forEach(t => h.tr.push({ ano: anoDe(t.temp), temp: t.temp, de: t.de, para: t.para, nome: t.nome, pos: t.pos, valor: t.valor || 0, emp: ehEmprestimo(t) }));
      (S.titulos || []).forEach(t => h.tit.push({ ano: anoDe(t.temporada), temp: t.temporada, id: S.user, nome: t.det || t.nome }));
      (S.histTemp || []).forEach(x => { if (x.campA != null) addTit(x.ano, x.temporada, x.campA, 'Brasileirão'); if (x.campCopa != null) addTit(x.ano, x.temporada, x.campCopa, 'Copa do Brasil'); });
    }
    return h;
  }
  function addTit(a, temp, id, nome){
    const h = S.h16; if (id == null || typeof id !== 'number' && isNaN(+id)) return;
    if (h.tit.some(x => x.ano === a && x.id === +id && x.nome === nome)) return;
    h.tit.push({ ano: a, temp, id: +id, nome });
  }

  /* ---------- registro ---------- */
  function compDe(pt){
    if (pt.amistoso) return 'Amistoso';
    const k = pt.compK;
    if (k === 'est') { const e = S.est && S.est[pt.uf]; return e ? e.nome : 'Estadual'; }
    if (k === 'lib') return 'Libertadores';
    if (k === 'sul') return 'Sul-Americana';
    if (k === 'rec') return 'Recopa';
    if (k === 'tor') return 'Torneio Rio-São Paulo';
    if (pt.copa) return 'Copa do Brasil';
    if (pt.div === 'A') return 'Brasileirão';
    if (pt.div === 'B') return 'Série B';
    return k ? String(k) : 'Jogo';
  }
  if (typeof aplicarResultado === 'function') {
    const _ar = aplicarResultado;
    window.aplicarResultado = aplicarResultado = function(pt){
      const r = _ar.apply(this, arguments);
      try {
        if (S && pt && (pt.h === S.user || pt.a === S.user)) {
          const h = H(), d = S.calendario && S.calendario[S.dia];
          const rod = d && d.tipo === 'liga' && (pt.div === 'A' || pt.div === 'B') ? d.r + 1 : null;
          const gh = r && r.gh != null ? r.gh : pt.gols.filter(g => g.t === 'h').length, ga = r && r.ga != null ? r.ga : pt.gols.length - gh;
          h.jogos.push({ ano: ano(), temp: S.temporada, dt: hojeTs(), h: pt.h, a: pt.a, gh, ga, pen: (r && r.pen) || pt.pen || null, comp: compDe(pt), rod });
          if (h.jogos.length > 3000) h.jogos = h.jogos.slice(-3000);
        }
      } catch (e) {}
      return r;
    };
  }
  if (typeof registrarTransf === 'function') {
    const _rt = registrarTransf;
    window.registrarTransf = registrarTransf = function(o){
      const n = (S && S.transf || []).length;
      const r = _rt.apply(this, arguments);
      try { if (S && (S.transf || []).length > n || (S.transf && S.transf[0] && S.transf[0].nome === (o && o.nome))) { const h = H(); h.tr.push({ ano: ano(), temp: S.temporada, dt: hojeTs(), de: o.de, para: o.para, nome: o.nome, pos: o.pos, valor: o.valor || 0, emp: !!(o.emp || o.tipo === 'emp' || /empr/i.test(o.tipo || '')) }); if (h.tr.length > 5000) h.tr = h.tr.slice(-5000); } } catch (e) {}
      return r;
    };
  }
  if (typeof tituloEsp === 'function') {
    const _te = tituloEsp;
    window.tituloEsp = tituloEsp = function(id, nome, det){ const r = _te.apply(this, arguments); try { H(); addTit(ano(), S.temporada, id, det || nome); } catch (e) {} return r; };
  }

  /* ---------- fechamento da temporada (todos os clubes) ---------- */
  function faseCopa(id){
    const c = S.copa; if (!c || !(c.participantes || []).includes(id)) return null;
    if (c.campeao === id) return 'campeão'; if (c.vice === id) return 'vice';
    let nomes = []; try { nomes = typeof fasesCopa === 'function' ? fasesCopa() : (c.nomes || []); } catch (e) { nomes = c.nomes || []; }
    let ult = -1; (c.fases || []).forEach((f, i) => { if ((f || []).some(p => p && (p.h === id || p.a === id))) ult = i; });
    return ult >= 0 ? String(nomes[ult] || `fase ${ult + 1}`).toLowerCase() : null;
  }
  function faseCont(C, id){
    if (!C) return null;
    const em = l => (l || []).some(t => t && (t.h === id || t.a === id));
    if (C.campeao === id) return 'campeão'; if (C.vice === id) return 'vice';
    if (C.fin && (C.fin.h === id || C.fin.a === id)) return 'final';
    if (em(C.sf)) return 'semifinal'; if (em(C.qf)) return 'quartas'; if (em(C.r16)) return 'oitavas';
    if (C.grupos && Object.values(C.grupos).some(g => (g || []).includes(id))) return 'fase de grupos';
    return null;
  }
  function estadualDe(id){
    const t = S.teams[id]; if (!S.est) return null;
    for (const E2 of Object.values(S.est)) {
      if (!E2 || !(E2.ids || []).includes(id)) continue;
      if (E2.campeao === id) return 'campeão'; if (E2.vice === id) return 'vice';
      if (E2.fin && (E2.fin.h === id || E2.fin.a === id)) return 'final';
      if ((E2.sf || []).some(p => p && (p.h === id || p.a === id))) return 'semifinal';
      if ((E2.qf || []).some(p => p && (p.h === id || p.a === id))) return 'quartas';
      return 'fase de grupos';
    }
    return t ? null : null;
  }
  const posDiv = div => { try { const m = {}; classDiv(div).forEach((t, i) => { m[t.id] = i + 1; }); return m; } catch (e) { return {}; } };
  function linhaTemporada(id, final){
    const t = S.teams[id]; if (!t) return null;
    const pa = posDiv('A')[id], pb = posDiv('B')[id];
    let art = null; (t.players || []).forEach(p => { if ((p.goals || 0) > 0 && (!art || p.goals > art.g)) art = { nome: p.name, g: p.goals }; });
    const C = S.cont || {};
    return { ano: ano(), temp: S.temporada, div: pa ? 'A' : pb ? 'B' : t.div, pos: pa || pb || null, j: (t.st && t.st.j) || 0,
      copa: faseCopa(id), lib: faseCont(C.lib, id), sul: faseCont(C.sul, id), est: estadualDe(id), art, tec: id === S.user ? (S.tecnico || 'Você') : null, final };
  }
  function fecharTemporada(){
    const h = H(); if (h.temps.some(x => x.temp === S.temporada)) return;
    const reg = { temp: S.temporada, ano: ano(), clubes: {} };
    S.teams.forEach(t => { if (!t || !['A', 'B'].includes(t.div) && t.id !== S.user) return; const l = linhaTemporada(t.id, true); if (l) reg.clubes[t.id] = l; });
    h.temps.push(reg);
    // títulos que não passam pelo tituloEsp
    try { const a = classDiv('A'); if (a[0]) addTit(ano(), S.temporada, a[0].id, 'Brasileirão'); } catch (e) {}
    try { const b = classDiv('B'); if (b[0]) addTit(ano(), S.temporada, b[0].id, 'Série B'); } catch (e) {}
    if (S.copa && S.copa.campeao != null) addTit(ano(), S.temporada, S.copa.campeao, 'Copa do Brasil');
    const C = S.cont || {};
    if (C.lib && C.lib.campeao != null) addTit(ano(), S.temporada, C.lib.campeao, 'Libertadores');
    if (C.sul && C.sul.campeao != null) addTit(ano(), S.temporada, C.sul.campeao, 'Sul-Americana');
    // artilheiros do seu clube somando as temporadas
    const m = S.teams[S.user], A = h.art[S.user] = h.art[S.user] || {};
    (m.players || []).forEach(p => { const x = A[p.id] = A[p.id] || { nome: p.name, j: 0, g: 0, a: 0 }; x.j += p.cj || 0; x.g += p.goals || 0; x.a += p.ast || 0; x.nome = p.name; });
  }
  if (typeof encerrarTemporada === 'function') {
    const _et = encerrarTemporada;
    window.encerrarTemporada = encerrarTemporada = function(){ try { if (S) fecharTemporada(); } catch (e) { console.warn('histórico', e); } return _et.apply(this, arguments); };
  }

  /* ---------- consultas ---------- */
  const nomeDe = id => (S.teams[id] || {}).name || '';
  const eqNome = (a, b) => String(a || '').toLowerCase() === String(b || '').toLowerCase();
  function titulosDe(id){ return H().tit.filter(x => x.id === id).sort((a, b) => b.ano - a.ano); }
  function jogosDe(id){ return H().jogos.filter(j => j.h === id || j.a === id); }
  function trDe(id){
    const n = nomeDe(id);
    // Filtra apenas transferências definitivas (exclui empréstimos, inclusive legados de saves antigos)
    const empMsgs = new Set((S.inbox || []).filter(m => m && /emprestado ao/i.test(String(m.t || ''))).map(m => String(m.t || '').toLowerCase()));
    const ehEmpLegado = x => {
      if (ehEmprestimo(x)) return true;
      const chave = `${String(x.nome || '').toLowerCase()} emprestado ao ${String(x.para || '').toLowerCase()}`;
      if (empMsgs.has(chave)) return true;
      return false;
    };
    const tr = H().tr.filter(x => !ehEmpLegado(x));
    return {
      vendas: tr.filter(x => eqNome(x.de, n)),
      compras: tr.filter(x => eqNome(x.para, n))
    };
  }
  function temporadasDe(id){
    const h = H(), l = h.temps.filter(r => r.clubes[id]).map(r => r.clubes[id]);
    if (!h.temps.some(r => r.temp === S.temporada)) { const a = linhaTemporada(id, false); if (a) l.push(a); }
    return l.sort((a, b) => b.ano - a.ano);
  }
  const res = (j, id) => { const eu = j.h === id, gp = eu ? j.gh : j.ga, gc = eu ? j.ga : j.gh; return gp > gc ? 'V' : gp < gc ? 'D' : (j.pen ? ((eu ? j.pen[0] : j.pen[1]) > (eu ? j.pen[1] : j.pen[0]) ? 'V' : 'D') : 'E'); };
  const saldoJogo = (j, id) => (j.h === id ? j.gh - j.ga : j.ga - j.gh);
  const placar = j => `${E(nomeDe(j.h))} <b>${j.gh} × ${j.ga}</b> ${E(nomeDe(j.a))}${j.pen ? ` <small>(pên. ${j.pen[0]}-${j.pen[1]})</small>` : ''}`;
  const somaValor = l => l.filter(x => !x.emp).reduce((s, x) => s + (x.valor || 0), 0);

  /* ---------- telas ---------- */
  const pill = (txt, c) => `<span class="h16-pill ${c || 'neu'}">${txt}</span>`;
  const fase = f => !f ? '<span class="h16-mudo">—</span>' : f === 'campeão' ? pill('🏆 campeão', 'ouro') : f === 'vice' ? pill('vice', 'az') : E(f);
  function hero(id, kpis){
    const t = S.teams[id], cor = (t && t.c1) || '#0F172A';
    return `<div class="h16-hero" style="border-left-color:${E(cor)}">${crestDe(t, 60)}<div><h1>${E(t.name)}</h1><p>Histórico do clube · desde ${anoDe(1)}${id === S.user ? ' · seu clube' : ''}</p></div>
      <div class="h16-kpis">${kpis.map(([v, n, c]) => `<div><b class="${c || ''}">${v}</b><span>${n}</span></div>`).join('')}</div></div>`;
  }
  function abaResumo(id){
    const tit = titulosDe(id), jg = jogosDe(id), tr = trDe(id);
    const grupos = {}; tit.forEach(x => { (grupos[x.nome] = grupos[x.nome] || []).push(x.ano); });
    const sala = Object.keys(grupos).length ? Object.entries(grupos).sort((a, b) => b[1].length - a[1].length).map(([n, anos]) => `<div><div class="ic">🏆</div><b>${anos.length}</b><span>${E(n)}</span><small>${anos.sort().join(', ')}</small></div>`).join('')
      : `<p class="h16-mudo">${id === S.user ? 'Nenhum título ainda na sua carreira.' : 'Nenhum título conquistado neste save ainda.'}</p>`;
    const R = window.FV_TIT_REAIS ? FV_TIT_REAIS.de(S.teams[id]) : null;
    const reais = !R ? '<p class="h16-mudo">Os títulos históricos deste clube ainda não foram cadastrados.</p>'
      : R.nenhum ? '<p class="h16-mudo">Sem títulos de liga nacional, copa nacional ou competição continental até 2025.</p>'
      : `<div class="h16-trof">${R.itens.map(x => `<div><div class="ic">${x.ic}</div><b>${x.n}</b><span>${E(x.nome)}</span></div>`).join('')}${(() => { const h = typeof HISTORICO_CLUBES !== 'undefined' && (HISTORICO_CLUBES[S.teams[id].name]); return h && h.estaduais ? `<div><div class="ic">🏆</div><b>${h.estaduais}</b><span>Estaduais</span></div>` : ''; })()}</div>${R.outros.length ? `<div class="h16-out">${R.outros.map(o => `<span>🏅 ${E(o)}</span>`).join('')}</div>` : ''}`;
    const rec = [];
    if (id === S.user && jg.length) {
      const porSaldo = jg.slice().sort((a, b) => saldoJogo(b, id) - saldoJogo(a, id));
      const mv = porSaldo[0], md = porSaldo[porSaldo.length - 1];
      if (mv && saldoJogo(mv, id) > 0) rec.push(`<div class="h16-row">${pill('maior vitória', 'ok')}<div class="nm">${placar(mv)}<small>${E(mv.comp)} ${mv.ano}${mv.rod ? ` · rodada ${mv.rod}` : ''}</small></div></div>`);
      if (md && saldoJogo(md, id) < 0) rec.push(`<div class="h16-row">${pill('maior derrota', 'bad')}<div class="nm">${placar(md)}<small>${E(md.comp)} ${md.ano}${md.rod ? ` · rodada ${md.rod}` : ''}</small></div></div>`);
      let seq = 0, best = 0; jg.forEach(j => { if (res(j, id) !== 'D') { seq++; best = Math.max(best, seq); } else seq = 0; });
      if (best >= 3) rec.push(`<div class="h16-row">${pill('invencibilidade', 'az')}<div class="nm">${best} jogos sem perder<small>maior sequência no save</small></div></div>`);
    }
    const mvd = tr.vendas.filter(x => !x.emp).sort((a, b) => b.valor - a.valor)[0], mcp = tr.compras.filter(x => !x.emp).sort((a, b) => b.valor - a.valor)[0];
    if (mvd) rec.push(`<div class="h16-row">${pill('maior venda', 'ouro')}<div class="nm">${E(mvd.nome)} → ${E(mvd.para)}<small>${quando(mvd)}</small></div><span class="v">${din(mvd.valor)}</span></div>`);
    if (mcp) rec.push(`<div class="h16-row">${pill('maior compra', 'neu')}<div class="nm">${E(mcp.nome)} ← ${E(mcp.de)}<small>${quando(mcp)}</small></div><span class="v">${din(mcp.valor)}</span></div>`);
    // artilheiros: temporadas fechadas + a atual
    const t = S.teams[id], A = {};
    Object.entries((H().art[id]) || {}).forEach(([pid, x]) => { A[pid] = { ...x }; });
    if (id === S.user && !H().temps.some(r => r.temp === S.temporada)) (t.players || []).forEach(p => { const x = A[p.id] = A[p.id] || { nome: p.name, j: 0, g: 0, a: 0 }; x.j += p.cj || 0; x.g += p.goals || 0; x.a += p.ast || 0; });
    if (id !== S.user) (t.players || []).forEach(p => { if (p.goals) A[p.id] = { nome: p.name, j: p.cj || 0, g: p.goals || 0, a: p.ast || 0 }; });
    const noElenco = new Set((t.players || []).map(p => String(p.id)));
    const art = Object.entries(A).filter(([, x]) => x.g > 0).sort((a, b) => b[1].g - a[1].g || b[1].a - a[1].a).slice(0, 8);
    const tabArt = art.length ? `<table class="h16-tb"><tr><th>#</th><th>Jogador</th><th class="n">J</th><th class="n">G</th><th class="n">A</th></tr>${art.map(([pid, x], i) => `<tr><td>${i + 1}</td><td>${E(x.nome)}${noElenco.has(String(pid)) ? '' : ` ${pill('saiu')}`}</td><td class="n">${x.j}</td><td class="n"><b>${x.g}</b></td><td class="n">${x.a}</td></tr>`).join('')}</table>` : '<p class="h16-mudo">Ninguém marcou ainda.</p>';
    return `<div class="h16-card"><div class="h16-tit">Sala de troféus<span>história real do clube, até 2025</span></div>${reais}
      <div class="h16-sub">Conquistados neste save</div>${Object.keys(grupos).length ? `<div class="h16-trof">${sala}</div>` : sala}</div>
      <div class="h16-g2"><div class="h16-card"><div class="h16-tit">Recordes</div>${rec.join('') || '<p class="h16-mudo">Os recordes aparecem conforme os jogos e as negociações acontecem.</p>'}</div>
      <div class="h16-card"><div class="h16-tit">Artilheiros do clube<span>${id === S.user ? 'somando as temporadas' : 'nesta temporada'}</span></div>${tabArt}</div></div>`;
  }
  function abaTemporadas(id){
    const l = temporadasDe(id), tr = H().tr, n = nomeDe(id);
    const saldo = a => { const v = tr.filter(x => x.ano === a && !x.emp && eqNome(x.de, n)).reduce((s, x) => s + x.valor, 0) - tr.filter(x => x.ano === a && !x.emp && eqNome(x.para, n)).reduce((s, x) => s + x.valor, 0); return v ? `<span class="${v > 0 ? 'up' : 'dn'}">${v > 0 ? '+' : '−'}${din(Math.abs(v))}</span>` : '<span class="h16-mudo">—</span>'; };
    const liga = x => !x.pos || (!x.final && !x.j) ? '<span class="h16-mudo">—</span>' : (x.pos === 1 && x.final ? pill(`🏆 1º${x.div === 'B' ? ' (B)' : ''}`, 'ouro') : `${x.pos}º${x.div === 'B' ? ' <small>Série B</small>' : ''}${x.final ? '' : ` <small class="h16-mudo">(${x.j} j)</small>`}`);
    const rows = l.map(x => `<tr><td><b>${x.ano}</b>${x.final ? '' : ` ${pill('em andamento', 'az')}`}</td>${id === S.user ? `<td>${E(x.tec || '—')}</td>` : ''}<td class="n">${liga(x)}</td><td>${fase(x.copa)}</td><td>${fase(x.lib || x.sul ? (x.lib || x.sul) + (x.lib ? '' : ' (Sula)') : null)}</td><td>${fase(x.est)}</td><td>${x.art ? `${E(x.art.nome)} · ${x.art.g}` : '<span class="h16-mudo">—</span>'}</td><td class="r">${saldo(x.ano)}</td></tr>`).join('');
    const barras = l.filter(x => x.pos && x.div === 'A' && (x.final || x.j)).slice().reverse().map(x => `<div class="h16-bar"><div style="height:${Math.max(10, 110 - (x.pos - 1) * 5)}px;background:${x.pos === 1 ? '#16a34a' : x.pos <= 6 ? '#2563eb' : x.pos >= 17 ? '#dc2626' : '#94a3b8'}${x.final ? '' : ';opacity:.6'}"></div><b>${x.pos}º</b><span>${x.ano}${x.final ? '' : '*'}</span></div>`).join('');
    return `<div class="h16-card"><div class="h16-tit">Temporada a temporada</div><div class="h16-scroll"><table class="h16-tb"><tr><th>Ano</th>${id === S.user ? '<th>Técnico</th>' : ''}<th class="n">Brasileirão</th><th>Copa do Brasil</th><th>Continental</th><th>Estadual</th><th>Artilheiro</th><th class="r">Saldo transf.</th></tr>${rows}</table></div></div>
      ${barras ? `<div class="h16-card"><div class="h16-tit">Campanha por ano<span>posição na Série A${l.some(x => !x.final) ? ' · * em andamento' : ''}</span></div><div class="h16-barras">${barras}</div></div>` : ''}`;
  }
  function abaTransf(id){
    const { vendas, compras } = trDe(id);
    const todasMov = [
      ...vendas.map(x => ({ ...x, _dir: 'venda', _clube: x.para })),
      ...compras.map(x => ({ ...x, _dir: 'compra', _clube: x.de }))
    ].sort((a, b) => (b.ano || 0) - (a.ano || 0) || (b.dt || 0) - (a.dt || 0) || (b.valor || 0) - (a.valor || 0));

    const anosDisp = [...new Set([ano(), ...todasMov.map(x => x.ano).filter(Boolean)])].sort((a, b) => b - a);
    const anoSel = ui.h16TrAno || String(ano());
    const filtraAno = l => anoSel === 'todos' ? l : l.filter(x => String(x.ano) === String(anoSel));

    const movAno = filtraAno(todasMov);
    const vAno = filtraAno(vendas);
    const cAno = filtraAno(compras);
    const totV = somaValor(vAno), totC = somaValor(cAno), salAno = totV - totC;

    const acharClube = nm => {
      const limpo = String(nm || '').replace(/\s*\(.*\)\s*$/, '').trim();
      return (S.teams || []).find(t => t && eqNome(t.name, limpo)) || (typeof timePorNome === 'function' ? timePorNome(limpo) : null);
    };

    const tabelaMov = movAno.length
      ? `<div class="h16-scroll"><table class="h16-tb">
          <tr><th>Tipo</th><th>Jogador</th><th>Clube</th><th>Data</th><th class="r">Valor</th></tr>
          ${movAno.map(x => {
            const ehV = x._dir === 'venda';
            const tc = acharClube(x._clube);
            const escClube = tc ? crestDe(tc, 18) : '';
            return `<tr>
              <td>${ehV ? pill('📤 VENDA', 'ok') : pill('📥 COMPRA', 'az')}</td>
              <td><b>${E(x.nome)}</b>${x.pos ? ` <small class="h16-mudo">· ${E(x.pos)}</small>` : ''}</td>
              <td><span style="display:inline-flex;align-items:center;gap:6px">${escClube}<span>${ehV ? '→ ' : '← '}${E(x._clube || '—')}</span></span></td>
              <td class="h16-mudo">${E(quando(x))}</td>
              <td class="r"><b class="${ehV ? 'up' : 'dn'}">${x.valor ? din(x.valor) : '<span class="h16-mudo">Livre</span>'}</b></td>
            </tr>`;
          }).join('')}
        </table></div>`
      : `<p class="h16-mudo">Nenhuma transferência definitiva registrada ${anoSel === 'todos' ? 'ainda' : 'em ' + E(anoSel)} (empréstimos não entram nesta lista).</p>`;

    const lista = (l, venda) => {
      const ord = l.slice().sort((a, b) => (b.valor || 0) - (a.valor || 0) || (b.dt || 0) - (a.dt || 0));
      const todos = ui.h16Todos && ui.h16Todos[venda ? 'v' : 'c'], mostra = todos ? ord : ord.slice(0, 10);
      return (mostra.map((x, i) => `<div class="h16-row">${pill(i + 1, i === 0 && x.valor ? 'ouro' : 'neu')}<div class="nm">${E(x.nome)}${x.pos ? ` · ${E(x.pos)}` : ''}<small>${venda ? '→ ' + E(x.para) : '← ' + E(x.de)} · ${quando(x)}</small></div><span class="v">${x.valor ? din(x.valor) : '<span class="h16-mudo">livre</span>'}</span></div>`).join('') || '<p class="h16-mudo">Nenhuma transferência definitiva neste período.</p>')
        + (!todos && ord.length > 10 ? `<button type="button" class="h16-mais" data-h16="todos" data-v="${venda ? 'v' : 'c'}">+ ${ord.length - 10} · ver todas</button>` : '');
    };
    const europa = new Set(Object.keys(window.FV_CAL14 && FV_CAL14.CFG || {}).filter(d => !['MEX', 'MLS', 'SPL'].includes(d)));
    const destino = x => { const t = acharClube(x.para); return !t ? 'outros' : ['A', 'B', 'C', 'L'].includes(t.div) ? 'Brasil' : europa.has(t.div) ? 'Europa' : 'outros'; };
    const cont = { Europa: 0, Brasil: 0, outros: 0 }; vAno.forEach(x => { cont[destino(x)]++; });
    const tot = vAno.length || 1, cores = { Europa: '#2563eb', Brasil: '#16a34a', outros: '#f59e0b' };

    return `<div class="h16-card">
        <div class="h16-tit">Histórico de Transferências ${anoSel === 'todos' ? '(Todos os anos)' : '· ' + E(anoSel)}
          <span>
            <select class="h16-sel" data-h16sel="trAno">
              ${anosDisp.map(a => `<option value="${a}" ${String(a) === String(anoSel) ? 'selected' : ''}>Temporada ${a}</option>`).join('')}
              <option value="todos" ${anoSel === 'todos' ? 'selected' : ''}>Todos os anos</option>
            </select>
          </span>
        </div>
        <div style="display:flex;gap:10px;flex-wrap:wrap;margin-bottom:12px;font-size:.82rem">
          <span class="h16-pill ok">Vendas (${vAno.length}): ${totV ? din(totV) : 'R$ 0'}</span>
          <span class="h16-pill az">Compras (${cAno.length}): ${totC ? din(totC) : 'R$ 0'}</span>
          <span class="h16-pill ${salAno > 0 ? 'ok' : salAno < 0 ? 'bad' : 'neu'}">Saldo: ${salAno > 0 ? '+' : salAno < 0 ? '−' : ''}${din(Math.abs(salAno))}</span>
          <span class="h16-mudo" style="margin-left:auto;align-self:center">Apenas transferências definitivas (sem empréstimos)</span>
        </div>
        ${tabelaMov}
      </div>
      <div class="h16-g2"><div class="h16-card"><div class="h16-tit">Vendas<span>${vAno.length} ${vAno.length === 1 ? 'venda' : 'vendas'} · mais caras primeiro</span></div>${lista(vAno, true)}</div>
      <div class="h16-card"><div class="h16-tit">Compras<span>${cAno.length} ${cAno.length === 1 ? 'contratação' : 'contratações'}</span></div>${lista(cAno, false)}</div></div>
      ${vAno.length ? `<div class="h16-card"><div class="h16-tit">Para onde vão os jogadores vendidos</div><div class="h16-barra">${Object.entries(cont).filter(([, n]) => n).map(([k, n]) => `<i style="width:${n / tot * 100}%;background:${cores[k]}"></i>`).join('')}</div>
        <p class="h16-mudo">${Object.entries(cont).filter(([, n]) => n).map(([k, n]) => `<b style="color:${cores[k]}">■</b> ${k} ${Math.round(n / tot * 100)}%`).join(' · ')}</p></div>` : ''}`;
  }
  function abaPartidas(id){
    const jg = jogosDe(id).slice().reverse();
    const comps = [...new Set(jg.map(j => j.comp))], anos = [...new Set(jg.map(j => j.ano))];
    const fc = ui.h16Comp || 'todas', fa = ui.h16Ano || 'todos';
    const filt = jg.filter(j => (fc === 'todas' || j.comp === fc) && (fa === 'todos' || String(j.ano) === String(fa)));
    const lim = ui.h16Lim || 30;
    const linhas = filt.slice(0, lim).map(j => { const r = res(j, id); return `<tr><td>${j.dt ? dataCurta(j.dt) : j.ano}</td><td>${E(j.comp)}${j.rod ? ` · ${j.rod}ª` : ''}</td><td>${placar(j)}</td><td class="n">${pill(r, r === 'V' ? 'ok' : r === 'D' ? 'bad' : 'neu')}</td></tr>`; }).join('');
    // confronto direto
    const adv = {}; jg.forEach(j => { const o = j.h === id ? j.a : j.h; (adv[o] = adv[o] || []).push(j); });
    const advIds = Object.keys(adv).sort((a, b) => adv[b].length - adv[a].length);
    const sel = ui.h16Adv && adv[ui.h16Adv] ? ui.h16Adv : advIds[0];
    let cd = '<p class="h16-mudo">Sem jogos ainda.</p>';
    if (sel) {
      const l = adv[sel], v = l.filter(j => res(j, id) === 'V').length, d = l.filter(j => res(j, id) === 'D').length, e = l.length - v - d;
      const gp = l.reduce((s, j) => s + (j.h === id ? j.gh : j.ga), 0), gc = l.reduce((s, j) => s + (j.h === id ? j.ga : j.gh), 0);
      cd = `<select class="h16-sel" data-h16sel="adv">${advIds.map(o => `<option value="${o}" ${o === sel ? 'selected' : ''}>${E(nomeDe(+o))} (${adv[o].length})</option>`).join('')}</select>
        <div class="h16-barra" style="height:14px;margin-top:8px"><i style="width:${v / l.length * 100}%;background:#16a34a"></i><i style="width:${e / l.length * 100}%;background:#94a3b8"></i><i style="width:${d / l.length * 100}%;background:#dc2626"></i></div>
        <p style="margin:8px 0 0;font-size:.84rem"><b class="up">${v} ${v === 1 ? 'vitória' : 'vitórias'}</b> · ${e} ${e === 1 ? 'empate' : 'empates'} · <b class="dn">${d} ${d === 1 ? 'derrota' : 'derrotas'}</b> · gols ${gp} × ${gc}</p>
        <div class="h16-form">${l.slice(0, 8).map(j => { const r = res(j, id); return `<i class="${r}">${r}</i>`; }).join('')}</div>`;
    }
    const freg = advIds.filter(o => adv[o].length >= 3).map(o => { const l = adv[o], v = l.filter(j => res(j, id) === 'V').length, d = l.filter(j => res(j, id) === 'D').length; return { o, n: l.length, v, d }; });
    const fregueses = freg.filter(x => x.v / x.n >= .7).sort((a, b) => b.v / b.n - a.v / a.n).slice(0, 3), carrascos = freg.filter(x => x.d / x.n >= .5).sort((a, b) => b.d / b.n - a.d / a.n).slice(0, 3);
    const fc2 = [...fregueses.map(x => `<div class="h16-row">${pill('freguês', 'ok')}<div class="nm">${E(nomeDe(+x.o))}<small>${x.n} jogos, ${x.v} ${x.v === 1 ? 'vitória' : 'vitórias'}</small></div></div>`), ...carrascos.map(x => `<div class="h16-row">${pill('carrasco', 'bad')}<div class="nm">${E(nomeDe(+x.o))}<small>${x.n} jogos, ${x.d} ${x.d === 1 ? 'derrota' : 'derrotas'}</small></div></div>`)].join('');
    return `<div class="h16-g12"><div class="h16-card"><div class="h16-tit">${id === S.user ? 'Todos os jogos' : 'Jogos contra você'}<span>
        <select class="h16-sel" data-h16sel="comp"><option value="todas">todas as competições</option>${comps.map(c => `<option ${c === fc ? 'selected' : ''}>${E(c)}</option>`).join('')}</select>
        <select class="h16-sel" data-h16sel="ano"><option value="todos">todos os anos</option>${anos.map(a => `<option ${String(a) === String(fa) ? 'selected' : ''}>${a}</option>`).join('')}</select></span></div>
        ${linhas ? `<table class="h16-tb"><tr><th>Data</th><th>Competição</th><th>Jogo</th><th class="n"></th></tr>${linhas}</table>` : '<p class="h16-mudo">Nenhum jogo com esse filtro.</p>'}
        ${filt.length > lim ? `<button type="button" class="h16-mais" data-h16="mais">+ ${filt.length - lim} jogos · ver mais</button>` : ''}</div>
      <div><div class="h16-card"><div class="h16-tit">Confronto direto</div>${cd}</div>
        <div class="h16-card"><div class="h16-tit">Fregueses e carrascos<span>3 jogos ou mais</span></div>${fc2 || '<p class="h16-mudo">Ainda sem adversário com 3 jogos ou mais.</p>'}</div></div></div>`;
  }
  // seletor: qualquer clube do jogo (o seu primeiro, depois Brasil e as ligas de fora)
  function seletor(id){
    const NOMES = (window.FV_CAL14 && FV_CAL14.NOME) || {};
    const grupo = { A: 'Brasileirão Série A', B: 'Série B', C: 'Série C', L: 'Estaduais' };
    const por = {};
    S.teams.forEach(t => { if (!t || !t.name || t.id === S.user) return; const g = grupo[t.div] || NOMES[t.div] || null; if (!g) return; (por[g] = por[g] || []).push(t); });
    const ordem = Object.keys(por).sort((a, b) => (Object.values(grupo).indexOf(a) + 1 || 99) - (Object.values(grupo).indexOf(b) + 1 || 99) || a.localeCompare(b));
    return `<label class="h16-escolha">Ver histórico de <select class="h16-sel" data-h16sel="clube"><option value="${S.user}" ${id === S.user ? 'selected' : ''}>${E(nomeDe(S.user))} (seu clube)</option>
      ${ordem.map(g => `<optgroup label="${E(g)}">${por[g].sort((a, b) => a.name.localeCompare(b.name)).map(t => `<option value="${t.id}" ${t.id === id ? 'selected' : ''}>${E(t.name)}</option>`).join('')}</optgroup>`).join('')}</select></label>`;
  }
  function telaHistorico(){
    H();
    const id = ui.h16Clube != null && S.teams[ui.h16Clube] ? ui.h16Clube : S.user, eu = id === S.user;
    const volta = !eu && ui.h16Volta && ui.h16Volta.tela === 'clubes' ? `<button type="button" class="h16-volta" data-h16="voltar">← Voltar para a ficha do clube</button>` : '';
    const jg = jogosDe(id), v = jg.filter(j => res(j, id) === 'V').length, e = jg.filter(j => res(j, id) === 'E').length, d = jg.length - v - e;
    const tr = trDe(id), saldo = somaValor(tr.vendas) - somaValor(tr.compras);
    const aba = ui.h16Aba || 'resumo';
    const sal = [saldo ? `${saldo > 0 ? '+' : '−'}${din(Math.abs(saldo))}` : '—', 'Saldo transf.', saldo > 0 ? 'up' : saldo < 0 ? 'dn' : ''];
    const kpis = aba === 'transf' ? [[somaValor(tr.vendas) ? din(somaValor(tr.vendas)) : '—', 'Vendas', 'up'], [somaValor(tr.compras) ? din(somaValor(tr.compras)) : '—', 'Compras', 'dn'], [sal[0], 'Saldo', sal[2]]]
      : aba === 'partidas' ? [[jg.length, eu ? 'Jogos' : 'Contra você'], [v, 'Vitórias', 'up'], [e, 'Empates'], [d, 'Derrotas', 'dn']]
      : eu ? [[titulosDe(id).length, 'Títulos no save'], [jg.length, 'Jogos'], [jg.length ? Math.round((v * 3 + e) / (jg.length * 3) * 100) + '%' : '—', 'Aproveit.'], sal]
      : [[titulosDe(id).length, 'Títulos no save'], [temporadasDe(id).length, 'Temporadas'], sal];
    const abas = [['resumo', 'Resumo'], ['temporadas', 'Temporadas'], ['transf', 'Transferências'], ['partidas', eu ? 'Partidas' : 'Jogos contra você']];
    const corpo = aba === 'temporadas' ? abaTemporadas(id) : aba === 'transf' ? abaTransf(id) : aba === 'partidas' ? abaPartidas(id) : abaResumo(id);
    const nota = !eu && aba === 'partidas' ? '<p class="h16-mudo">Dos outros clubes o jogo guarda os confrontos com você (as partidas de centenas de clubes não ficam salvas). Os números estão do lado do ' + E(nomeDe(id)) + '.</p>' : '';
    return `<div class="h16-wrap"><div class="h16-topo">${volta}${seletor(id)}</div>${hero(id, kpis)}<div class="h16-abas">${abas.map(([k, n]) => `<button type="button" class="${k === aba ? 'on' : ''}" data-h16="aba" data-v="${k}">${n}</button>`).join('')}</div>${nota}${corpo}</div>`;
  }

  /* ---------- ações ---------- */
  document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('[data-h16]'); if (!b || !S) return;
    e.preventDefault(); e.stopPropagation();
    const a = b.dataset.h16, v = b.dataset.v;
    if (a === 'aba') { ui.h16Aba = v; ui.h16Lim = 30; }
    else if (a === 'todos') ui.h16Todos = { ...(ui.h16Todos || {}), [v]: true };
    else if (a === 'mais') ui.h16Lim = (ui.h16Lim || 30) + 30;
    else if (a === 'abrir') { ui.h16Clube = +v === S.user ? null : +v; if (+v === S.user) ui.h16Aba = 'partidas'; ui.h16Volta = { tela, clube: ui.clubeVer }; tela = 'historico'; render(); window.scrollTo(0, 0); return; }
    else if (a === 'voltar') { const vt = ui.h16Volta || {}; ui.h16Clube = null; tela = vt.tela || 'clubes'; ui.clubeVer = vt.clube != null ? vt.clube : ui.clubeVer; render(); window.scrollTo(0, 0); return; }
    const y = window.scrollY; render(); window.scrollTo(0, y);
  }, true);
  document.addEventListener('change', e => {
    const s = e.target.closest && e.target.closest('[data-h16sel]'); if (!s) return;
    const k = s.dataset.h16sel;
    if (k === 'clube') { ui.h16Clube = +s.value === S.user ? null : +s.value; ui.h16Adv = null; ui.h16Comp = 'todas'; ui.h16Ano = 'todos'; ui.h16TrAno = null; ui.h16Todos = {}; }
    else if (k === 'adv') ui.h16Adv = s.value; else if (k === 'comp') { ui.h16Comp = s.value; ui.h16Lim = 30; } else if (k === 'ano') { ui.h16Ano = s.value; ui.h16Lim = 30; } else if (k === 'trAno') { ui.h16TrAno = s.value; ui.h16Todos = {}; }
    const y = window.scrollY; render(); window.scrollTo(0, y);
  }, true);
  // menu Clube › Histórico do clube abre sempre o seu clube
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-acao="tela"][data-v="historico"]'); if (b && S) { ui.h16Clube = null; ui.h16Aba = ui.h16Aba || 'resumo'; } }, true);

  // botão "Histórico" na ficha de outro clube
  function botaoFicha(){
    if (typeof tela === 'undefined' || tela !== 'clubes' || ui.clubeVer == null || ui.clubeVer === S.user) return;
    if (document.querySelector('[data-h16="abrir"]')) return;
    const t = S.teams[ui.clubeVer]; if (!t) return;
    const area = document.querySelector('.fm-content') || document.querySelector('main') || document.body;
    const alvo = [...area.querySelectorAll('h1,h2,h3')].find(h => h.textContent.trim().includes(t.name));
    const btn = `<button type="button" class="h16-btn-ficha" data-h16="abrir" data-v="${t.id}">📜 Histórico do clube</button>`;
    if (alvo) alvo.insertAdjacentHTML('afterend', btn); else area.insertAdjacentHTML('afterbegin', btn);
  }

  const _r = render;
  window.render = render = function(){
    if (S && S.teams && typeof tela !== 'undefined' && tela === 'historico') {
      const app = document.getElementById('app');
      document.body.classList.add('has-fm-app');
      let html = ''; try { html = telaHistorico(); } catch (er) { console.warn('histórico', er); html = '<p class="h16-mudo">Não foi possível montar o histórico.</p>'; }
      app.innerHTML = shell(html, 'Histórico do clube');
      if (typeof renderModal === 'function') renderModal();
      return;
    }
    const r = _r.apply(this, arguments);
    try { if (S && S.teams) { H(); botaoFicha(); } } catch (er) {}
    return r;
  };

  const css = document.createElement('style');
  css.textContent = `
  .h16-wrap{max-width:1140px;margin:0 auto;padding:4px 0 30px;color:#0F172A}
  .h16-hero{display:flex;align-items:center;gap:18px;background:#fff;border:1px solid #E2E8F0;border-left:6px solid #0F172A;border-radius:16px;padding:16px 20px;margin-bottom:14px;flex-wrap:wrap}
  .h16-hero h1{margin:0;font:900 2rem/1 'Barlow Condensed',sans-serif;text-transform:uppercase;color:#0F172A}
  .h16-hero p{margin:4px 0 0;color:#64748B;font-size:.86rem}
  .h16-kpis{margin-left:auto;display:flex;gap:10px;flex-wrap:wrap}
  .h16-kpis div{border:1px solid #E2E8F0;border-radius:12px;padding:8px 14px;text-align:center;min-width:90px}
  .h16-kpis b{display:block;font:900 1.5rem/1 'Barlow Condensed',sans-serif}.h16-kpis span{font-size:.66rem;font-weight:800;color:#64748B;text-transform:uppercase;letter-spacing:.05em}
  .h16-abas{display:flex;gap:6px;margin-bottom:14px;background:#fff;border:1px solid #E2E8F0;border-radius:999px;padding:5px;width:max-content;max-width:100%;flex-wrap:wrap}
  .h16-abas button{border:0;background:transparent;padding:7px 16px;border-radius:999px;font-weight:800;font-size:.82rem;color:#475569;cursor:pointer}.h16-abas button.on{background:#0F172A;color:#fff}
  .h16-card{background:#fff;border:1px solid #E2E8F0;border-radius:14px;padding:16px 18px;box-shadow:0 1px 2px rgba(15,23,42,.04);margin-bottom:16px}
  .h16-tit{display:flex;align-items:center;gap:8px;font:800 .98rem 'Barlow Condensed',sans-serif;letter-spacing:.06em;text-transform:uppercase;margin:0 0 12px;flex-wrap:wrap}
  .h16-tit::before{content:"";width:4px;height:15px;background:#0F172A;border-radius:2px}
  .h16-tit span{margin-left:auto;font:600 .78rem 'Inter Tight',sans-serif;letter-spacing:0;text-transform:none;color:#64748B;display:flex;gap:6px;align-items:center}
  .h16-g2{display:grid;grid-template-columns:1fr 1fr;gap:16px}.h16-g12{display:grid;grid-template-columns:minmax(0,1.5fr) minmax(0,1fr);gap:16px;align-items:start}
  .h16-trof{display:grid;grid-template-columns:repeat(auto-fill,minmax(170px,1fr));gap:10px}
  .h16-trof>div{border:1px solid #E2E8F0;border-radius:12px;padding:12px;text-align:center}
  .h16-sub{font-size:.74rem;font-weight:800;color:#64748B;text-transform:uppercase;letter-spacing:.04em;margin:16px 0 8px;padding-top:12px;border-top:1px solid #EEF0F4}
  .h16-out{display:flex;flex-wrap:wrap;gap:6px;margin-top:10px}.h16-out span{background:#F8FAFC;border:1px solid #E2E8F0;border-radius:999px;padding:4px 10px;font-size:.76rem;font-weight:700;color:#334155}
  .h16-trof .ic{font-size:1.5rem}.h16-trof b{display:block;font:900 1.7rem/1 'Barlow Condensed',sans-serif}.h16-trof span{font-size:.78rem;color:#475569;font-weight:700}.h16-trof small{display:block;color:#64748B;font-size:.72rem;margin-top:3px}
  .h16-tb{width:100%;border-collapse:collapse;font-size:.85rem}
  .h16-tb th{font-size:.66rem;text-transform:uppercase;letter-spacing:.06em;color:#64748B;text-align:left;padding:6px;border-bottom:1px solid #E2E8F0}
  .h16-tb td{padding:8px 6px;border-bottom:1px solid #EEF0F4}.h16-tb .n{text-align:center}.h16-tb .r{text-align:right}
  .h16-scroll{overflow-x:auto}
  .h16-pill{display:inline-block;padding:2px 9px;border-radius:999px;font-size:.7rem;font-weight:800;white-space:nowrap}
  .h16-pill.ok{background:#dcfce7;color:#15803d}.h16-pill.az{background:#dbeafe;color:#1d4ed8}.h16-pill.bad{background:#fee2e2;color:#b91c1c}.h16-pill.neu{background:#F1F5F9;color:#475569}.h16-pill.ouro{background:#fef3c7;color:#92400e}
  .h16-row{display:flex;align-items:center;gap:12px;padding:9px 0;border-bottom:1px solid #EEF0F4}.h16-row:last-child{border:0}
  .h16-row .nm{font-weight:700;font-size:.86rem;min-width:0}.h16-row .nm small{display:block;font-weight:500;color:#64748B;font-size:.76rem}
  .h16-row .v{margin-left:auto;font-weight:800;white-space:nowrap}
  .h16-mudo{color:#64748B;font-size:.82rem}
  .h16 .up,.h16-wrap .up{color:#16a34a}.h16-wrap .dn{color:#dc2626}
  .h16-barra{height:10px;border-radius:5px;background:#E2E8F0;overflow:hidden;display:flex}.h16-barra i{display:block;height:100%}
  .h16-form{display:flex;gap:3px;margin-top:8px}.h16-form i{width:20px;height:20px;border-radius:5px;display:grid;place-items:center;font-style:normal;font-size:.66rem;font-weight:900;color:#fff}
  .h16-form .V{background:#16a34a}.h16-form .E{background:#94a3b8}.h16-form .D{background:#dc2626}
  .h16-barras{display:flex;gap:26px;align-items:flex-end;height:150px;padding:0 10px;overflow-x:auto}
  .h16-bar{text-align:center;font-size:.8rem}.h16-bar div{width:44px;border-radius:8px 8px 0 0}.h16-bar span{display:block;color:#64748B;font-size:.74rem}
  .h16-mais{margin-top:8px;border:0;background:none;color:#475569;font-size:.8rem;font-weight:700;cursor:pointer;text-decoration:underline;padding:0}
  .h16-sel{border:1px solid #E2E8F0;border-radius:8px;padding:4px 8px;font-size:.8rem;background:#fff;color:#0F172A}
  .h16-topo{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:12px}.h16-topo .h16-volta{margin:0}
  .h16-escolha{display:flex;align-items:center;gap:8px;font-size:.84rem;color:#475569;font-weight:700;margin-left:auto}.h16-escolha select{min-width:220px;padding:6px 10px}
  .h16-volta{border:1px solid #E2E8F0;background:#fff;border-radius:10px;padding:7px 14px;font-weight:700;font-size:.82rem;cursor:pointer;margin-bottom:12px;color:#0F172A}
  .h16-btn-ficha{border:1px solid #E2E8F0;background:#fff;border-radius:10px;padding:7px 14px;font-weight:800;font-size:.82rem;cursor:pointer;color:#0F172A;margin:8px 0}
  .h16-btn-ficha:hover{background:#F1F5F9}
  @media (max-width:900px){.h16-g2,.h16-g12{grid-template-columns:1fr}.h16-kpis{margin-left:0}}
  `;
  document.head.appendChild(css);
  window.FV_H16 = { H, telaHistorico, fecharTemporada, titulosDe, jogosDe, trDe, temporadasDe };
})();
