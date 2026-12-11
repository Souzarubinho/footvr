/* =====================================================================
   FootVR · CLÁUSULAS DE VENDA (revenda, base do comprador, bônus de metas, recompra)
   - revenda: você recebe X% quando o comprador revender o jogador que você vendeu.
   - base: você recebe X% da primeira venda de jogador da base do comprador (até 21 anos).
   - metas: bônus que o comprador paga sozinho quando o jogador vendido bate a meta no clube dele.
   - recompra: aviso quando a janela de 2 temporadas abre (o botão de exercer ainda não existe).
   - opção de compra: jogador emprestado de contrapartida fica com opção de compra (contrato de empréstimo).
   Cláusulas ficam em S.clausulasVenda e aparecem na ficha da venda/proposta na caixa de entrada.
   ===================================================================== */
(function () {
  'use strict';
  if (typeof registrarTransf !== 'function' || typeof concluirDeal !== 'function') return;

  const norm = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
  const din = v => (typeof dinheiro === 'function' ? dinheiro(v || 0) : String(v || 0));
  const escH = s => (typeof esc === 'function' ? esc(String(s == null ? '' : s)) : String(s == null ? '' : s));
  const dataDe = dia => {
    try { return typeof dataTxt === 'function' ? dataTxt(Math.min(dia || 0, (S.calendario || []).length - 1)) : ''; } catch (e) { return ''; }
  };
  const ehBase = p => !!p && (p.daBase === true || p.papel === 'Jovem da base' || (+p.age || 99) <= 21);
  const acharJog = nome => {
    const alvo = norm(nome);
    for (const t of (S.teams || [])) { const p = (t.players || []).find(x => norm(x.name) === alvo); if (p) return p; }
    return null;
  };
  const novoId = () => 'cl' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const clubeDe = nome => (S.teams || []).find(t => norm(t.name) === norm(nome)) || null;
  const semPais = s => String(s || '').replace(/\s*\(.*\)\s*$/, '');

  const ROT_META = { jogos: 'jogos', gols: 'gols', assist: 'assistências', part: 'participações em gol' };
  // alvos da meta; cláusulas antigas (metaTipo/alvo) continuam funcionando
  const alvosDe = c => c.alvos || (c.metaTipo ? { [c.metaTipo]: c.alvo || 1 } : {});
  const alvosTxt = (c, comProg) => Object.keys(alvosDe(c)).map(k => {
    const n = alvosDe(c)[k];
    return comProg ? `${Math.min((c.prog || {})[k] || 0, n)}/${n} ${ROT_META[k]}` : `${n} ${ROT_META[k]}`;
  }).join(' e ');

  // Liga a cláusula às mensagens da venda/proposta criadas nesta conclusão
  function attach(cl) {
    (S.inbox || []).forEach(x => {
      if (!x || x.tipo !== 'mer' || x.dia !== S.dia) return;
      const nomeMsg = (x.venda && x.venda.nome) || (x.atleta && x.atleta.name) || '';
      const bate = norm(nomeMsg) === norm(cl.vendido) || norm(x.titulo).includes(norm(cl.vendido));
      if (!bate || !(x.venda || x.fechado)) return;
      [x.venda, x.fechado].forEach(h => {
        if (h && typeof h === 'object') h.clausulaIds = [...new Set([...(h.clausulaIds || []), cl.id])];
      });
    });
  }

  function creditar(valor, deNome) {
    const m = meu();
    m.caixa = (+m.caixa || 0) + valor;
    const dono = clubeDe(deNome);
    if (dono && dono.id !== m.id) dono.caixa = (+dono.caixa || 0) - valor;
  }

  // Revenda: o comprador revende o jogador que você vendeu
  function pagarRevenda(c, o) {
    const valor = Math.round(o.valor * c.pct / 100);
    creditar(valor, o.de);
    Object.assign(c, { status: 'paga', pago: valor, paraRevenda: String(o.para || ''), valorRevenda: o.valor, diaPago: S.dia, tempPago: S.temporada });
    inbox('mer', `💰 Revenda: ${c.pct}% da venda de ${o.nome}`,
      `O ${c.comprador} revendeu ${o.nome} para ${semPais(o.para)} por ${din(o.valor)}. Sua cláusula de revenda (${c.pct}%, combinada na venda de ${c.vendido}, em ${dataDe(c.dia)}) rendeu ${din(valor)} para o caixa.`,
      { clausula: c.id });
    aviso(`💰 Revenda: ${din(valor)} do ${c.comprador} entraram no caixa.`);
    salvar();
  }

  // Base: a primeira venda de jogador da base do comprador
  function pagarBase(c, o, p) {
    const valor = Math.round(o.valor * c.pct / 100);
    creditar(valor, o.de);
    Object.assign(c, { status: 'paga', pago: valor, jogadorBase: o.nome, idadeBase: p.age, posBase: p.pos, paraBase: String(o.para || ''), valorBase: o.valor, diaPago: S.dia, tempPago: S.temporada });
    inbox('mer', `💰 Cláusula ativada: ${c.pct}% da venda de ${o.nome}`,
      `O ${c.comprador} vendeu ${o.nome} (${p.pos}, ${p.age} anos), o primeiro jogador da base deles desde o seu acordo, para ${semPais(o.para)} por ${din(o.valor)}. ` +
      `Pela cláusula de base do negócio de ${c.vendido} (fechado em ${dataDe(c.dia)}), você recebe ${c.pct}% desse valor: ${din(valor)} entraram no caixa do clube.`,
      { clausula: c.id });
    aviso(`💰 Cláusula de base: ${din(valor)} do ${c.comprador} entraram no caixa.`);
    salvar();
  }

  // Metas: o comprador paga o bônus quando o jogador bate a meta
  function pagarMeta(c) {
    creditar(c.valor, c.comprador);
    Object.assign(c, { status: 'paga', pago: c.valor, diaPago: S.dia, tempPago: S.temporada });
    inbox('mer', `🎯 Meta batida: ${din(c.valor)} de ${c.vendido}`,
      `${c.vendido} bateu as metas no ${c.comprador}: ${alvosTxt(c, false)}. O bônus combinado na venda (${din(c.valor)}) entrou no caixa do clube.`,
      { clausula: c.id });
    aviso(`🎯 Meta batida: ${din(c.valor)} entraram no caixa.`);
    salvar();
  }

  // Acompanha as metas a cada dia de liga (estatística da temporada, com reset quando a temporada vira)
  function checarClausulasDia() {
    if (!Array.isArray(S.clausulasVenda)) return;
    S.clausulasVenda.forEach(c => {
      if (c.status !== 'pendente') return;
      const pj = acharJog(c.vendido);
      if (!pj) return;
      let est = { j: 0, g: 0 };
      try { est = estTot(pj, 'geral') || est; } catch (e) {}
      const j = est.j || 0, g = est.g || 0;
      if (c.kind === 'meta') {
        const a = est.a || 0;
        if (c.lastJ == null) { c.lastJ = j; c.lastG = g; c.lastA = a; }
        if (c.lastA == null) c.lastA = a;
        const dJ = j >= c.lastJ ? j - c.lastJ : j, dG = g >= c.lastG ? g - c.lastG : g, dA = a >= c.lastA ? a - c.lastA : a;
        const dd = { jogos: dJ, gols: dG, assist: dA, part: dG + dA };
        const alvos = alvosDe(c);
        c.prog = c.prog || {};
        Object.keys(alvos).forEach(k => { c.prog[k] = (c.prog[k] || 0) + (dd[k] || 0); });
        c.lastJ = j; c.lastG = g; c.lastA = a;
        if (Object.keys(alvos).length && Object.keys(alvos).every(k => (c.prog[k] || 0) >= alvos[k])) pagarMeta(c);
      }
      if (c.kind === 'recompra' && !c.avisado && S.temporada >= (c.temp || 0) + 2) {
        c.avisado = true;
        inbox('mer', `🔁 Recompra liberada: ${c.vendido}`,
          `Já passaram 2 temporadas desde a venda de ${c.vendido} ao ${c.comprador}. Sua cláusula de recompra vale ${din(c.valor)}. Procure a diretoria do ${c.comprador} pela aba Mercado.`,
          { clausula: c.id });
        salvar();
      }
    });
  }

  // 1) Ao concluir uma venda, guarda as cláusulas do acordo para registrar quando a venda sair
  const _cd = concluirDeal;
  concluirDeal = function () {
    const d = ui.deal;
    let pends = [];
    let opc = 0;
    try {
      if (d && (d.tipo === 'venda' || d.tipo === 'compraProp') && d.atual) {
        const p = jog(meu(), d.pid);
        const oferta = d.tipo === 'venda'
          ? (typeof ofertasVenda === 'function' ? (ofertasVenda(p) || {}).lista?.[d.ref] : null)
          : (S.propostas || []).find(x => String(x.id) === String(d.ref));
        const tid = oferta && oferta.tid != null ? oferta.tid : d.tid;
        const comp = tid != null ? S.teams[tid] : null;
        const ext = !!((oferta && oferta.ext) || d.ext);
        const campos = d.campos || {};
        const revenda = Math.round(+(d.atual.pctFutura != null ? d.atual.pctFutura : campos.pctFutura) || 0);
        const pb = Math.round(+(d.atual.pctBase != null ? d.atual.pctBase : campos.pctBase) || 0);
        const bm = Math.round(+(d.atual.bonusMetas != null ? d.atual.bonusMetas : campos.bonusMetas) || 0);
        opc = d.atual.opcJovem != null ? +d.atual.opcJovem : (+campos.opcJovem || 0);
        const rec = Math.round(+(d.atual.recompraMult != null ? d.atual.recompraMult : campos.recompraMult) || 0);
        if (bm > 0 && d.atual.vistaPuro != null) d.atual.valor = d.atual.vistaPuro; // bônus não entra no valor à vista
        if (p && comp && !ext) {
          const base = { comprador: comp.name, vendido: p.name, dia: S.dia, temp: S.temporada, status: 'pendente', pago: 0 };
          if (revenda > 0) pends.push({ ...base, id: novoId(), kind: 'revenda', pct: revenda });
          if (pb > 0) pends.push({ ...base, id: novoId(), kind: 'base', pct: pb });
          if (bm > 0) {
            const cm = d.campos || {}, alvos = {};
            if (+cm.metaJogos > 0) alvos.jogos = +cm.metaJogos;
            if (+cm.metaGols > 0) alvos.gols = +cm.metaGols;
            if (+cm.metaAssist > 0) alvos.assist = +cm.metaAssist;
            if (Object.keys(alvos).length) pends.push({ ...base, id: novoId(), kind: 'meta', valor: bm, alvos, prog: {}, lastJ: null, lastG: null, lastA: null });
          }
          if (rec > 0 && p.age <= 24) pends.push({ ...base, id: novoId(), kind: 'recompra', pct: 0, valor: Math.round(d.atual.valor * rec / 100) * 100 });
        }
      }
    } catch (e) { pends = []; }

    window.__clausulasPend = pends;
    let res;
    try { res = _cd.apply(this, arguments); }
    finally { window.__clausulasPend = null; }
    try {
      const reg = pends.filter(c => c.registrado);
      if (reg.length) { reg.forEach(attach); salvar(); }
      // opção de compra no jogador emprestado de contrapartida
      if (d && d.atual && d.atual.empJovem && opc) {
        const nome = d.atual.empJovem.name;
        const pJov = (meu().players || []).find(x => norm(x.name) === norm(nome));
        if (pJov && !pJov.opcaoCompra) {
          const valorOpc = Math.round(valor(pJov) * 1.1 / 100) * 100;
          pJov.opcaoCompra = { valor: valorOpc, tid: d.tid };
          inbox('mer', `🛒 Opção de compra: ${pJov.name}`,
            `${pJov.name} (${pJov.pos}, ${pJov.age} anos, OVR ${pJov.ovr}) chegou por empréstimo sem custos com opção de compra por ${din(valorOpc)}. Você pode exercer a compra pelo perfil do jogador.`);
          salvar();
        }
      }
    } catch (e) {}
    return res;
  };

  // 2) Registra a cláusula quando a venda sai; depois paga revenda e base quando o comprador vende
  const _rt = registrarTransf;
  registrarTransf = function (o) {
    const r = _rt.apply(this, arguments);
    try {
      if (!o || !(o.valor > 0) || o.emp || o.tipo === 'emp' || o.pos === 'JOG') return r;
      const pends = window.__clausulasPend || [];
      S.clausulasVenda = S.clausulasVenda || [];
      if (o.de === meu().name) {
        pends.forEach(c => {
          if (c.registrado || norm(o.nome) !== norm(c.vendido)) return;
          c.registrado = true;
          const cp = Object.assign({}, c); delete cp.registrado;
          const pj = acharJog(c.vendido);
          if (cp.kind === 'meta' && pj) { let est = { j: 0, g: 0 }; try { est = estTot(pj, 'geral') || est; } catch (e) {} cp.lastJ = est.j || 0; cp.lastG = est.g || 0; cp.lastA = est.a || 0; }
          S.clausulasVenda.push(cp);
        });
      } else {
        S.clausulasVenda.filter(c => c.status === 'pendente' && c.kind === 'revenda' && norm(c.vendido) === norm(o.nome) && norm(c.comprador) === norm(o.de))
          .forEach(c => pagarRevenda(c, o));
        const cl = S.clausulasVenda.find(c => c.status === 'pendente' && c.kind === 'base' && norm(c.comprador) === norm(o.de));
        if (cl) { const pj = acharJog(o.nome); if (ehBase(pj)) pagarBase(cl, o, pj); }
      }
    } catch (e) {}
    return r;
  };

  // 3) Dia de liga: metas e recompra
  const _fd = fimDoDia;
  fimDoDia = function (partidas, d) {
    const r = _fd.apply(this, arguments);
    try { if (d && d.tipo === 'liga') checarClausulasDia(); } catch (e) {}
    return r;
  };

  // 4) Elenco inteiro do comprador com disponibilidade (titular, craque, lesionado e emprestado ficam de fora)
  window.elencoEmprestavel = function (d) {
    const clube = d && d.tid != null ? S.teams[d.tid] : null;
    if (!clube || !Array.isArray(clube.players)) return [];
    return clube.players.filter(x => x).map(p => {
      let motivo = '';
      if ((clube.lineup || []).includes(p.id)) motivo = 'titular';
      else if (p.ovr >= 78) motivo = 'peça-chave';
      else if (p.lesao > 0) motivo = 'lesionado';
      else if (p.emp !== undefined || (typeof estaEmprestadoFora === 'function' && estaEmprestadoFora(p))) motivo = 'já emprestado';
      return { p, disp: !motivo, motivo };
    }).sort((a, b) => (b.disp - a.disp) || (b.p.ovr - a.p.ovr));
  };
  const _lj = window.listarJovensClubeComprador;
  window.listarJovensClubeComprador = function (d) {
    const clube = d && d.tid != null ? S.teams[d.tid] : null;
    if (clube) {
      const lista = window.elencoEmprestavel(d).filter(x => x.disp).slice(0, 12).map(({ p }) => ({
        id: p.id, name: p.name, pos: p.pos, age: p.age, ovr: p.ovr, pot: p.pot || p.ovr + 6, realRef: p, clubeOrigemId: clube.id
      }));
      if (lista.length) return lista;
    }
    return typeof _lj === 'function' ? _lj(d) : [];
  };

  // 5) Bloco com as cláusulas, usado na ficha da venda e na carta da proposta
  window.clausulasBloco = function (ids) {
    const lista = (ids || []).map(id => (S.clausulasVenda || []).find(c => c.id === id)).filter(Boolean);
    if (!lista.length) return '';
    const estilo = 'background:var(--sf2,#F8FAFC);border:1.5px solid var(--bd,#E2E8F0);border-radius:12px;padding:12px 14px;margin-top:10px';
    const status = c => c.status === 'paga' ? `✅ <b>Paga em ${escH(dataDe(c.diaPago))}: ${din(c.pago)}.</b>` : '⏳ <b>Pendente.</b>';
    return lista.map(c => {
      let linha;
      if (c.kind === 'revenda') linha = `🔁 <b>Revenda de ${c.pct}%</b>: você recebe quando o ${escH(c.comprador)} revender ${escH(c.vendido)}. ${c.status === 'paga' ? `✅ <b>Paga em ${escH(dataDe(c.diaPago))}: ${din(c.pago)}</b> (revendido para ${escH(semPais(c.paraRevenda))} por ${din(c.valorRevenda)}).` : '⏳ <b>Pendente.</b> Ainda não foi revendido.'}`;
      else if (c.kind === 'base') linha = `📈 <b>${c.pct}% da base do ${escH(c.comprador)}</b>: vale na primeira venda de jogador da base (até 21 anos). ${c.status === 'paga' ? `✅ <b>Paga em ${escH(dataDe(c.diaPago))}: ${din(c.pago)}.</b> Gatilho: ${escH(c.jogadorBase)} (${c.idadeBase} anos) ao ${escH(semPais(c.paraBase))} por ${din(c.valorBase)}.` : '⏳ <b>Pendente.</b>'}`;
      else if (c.kind === 'meta') linha = `🎯 <b>Bônus de ${din(c.valor)}</b> quando ${escH(c.vendido)} bater no ${escH(c.comprador)}: ${escH(alvosTxt(c, true))}. ${status(c)}`;
      else if (c.kind === 'recompra') linha = `🔁 <b>Recompra por ${din(c.valor)}</b>: libera 2 temporadas depois da venda de ${escH(c.vendido)}. ${c.avisado ? '🔔 Já liberada (veja a caixa de entrada).' : '⏳ Ainda não liberada.'}`;
      else linha = '';
      return `<div style="${estilo}"><div style="font-size:.72rem;font-weight:900;letter-spacing:.08em;text-transform:uppercase;color:#64748B;margin-bottom:8px">Cláusula do negócio</div><p style="margin:0;font-size:.88rem;line-height:1.45;color:var(--tx,#1E293B)">${linha}</p></div>`;
    }).join('');
  };
})();
