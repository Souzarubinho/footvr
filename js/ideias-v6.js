/* =====================================================================
   FootVR · v4.11 · AS 8 IDEIAS APROVADAS (protótipo ideias-v6)
   1. Hierarquia do vestiário: a tela Vestiário já existia (capitão, influentes, grupos, mentorias, reunião).
      Aqui ganha os cartões de Metas pessoais e de Entrosamento das duplas.
   2. Metas pessoais: jogadores ambiciosos pedem uma conversa para definir a meta (gols ou jogos).
   3. Imprensa antes do jogo: duas perguntas no pré-jogo; cada resposta mexe com moral, torcida e diretoria.
      "Vamos ganhar" vira promessa pública: se não ganhar, a torcida cobra.
   4. Auxiliar no intervalo: quanto melhor o auxiliar contratado (Comissão técnica), mais ele enxerga
      (nível 1: quem está mal e pendurado; 2: + cansaço e craque rival; 3: + tática do rival e estilo que encaixa)
      e mais o plano rende no 2º tempo (+1%, +2%, +3,5% de força dos titulares).
   5. Entrosamento das duplas: cada jogo juntos conta; titulares bem entrosados rendem até +3%.
   6. Prognóstico de lesão: o médico dá o prazo e o risco de recaída; você escolhe seguir, apressar ou poupar.
   7. Clubes sondando você: painel na Carreira com as propostas e quem está de olho; recusar com classe ou usar para renovar.
   8. Treino da semana: plano de 7 sessões aplicado em sequência nos dias de treino, com modelos prontos.
   ===================================================================== */
(function(){
  'use strict';
  const E = s => (typeof esc === 'function' ? esc(s) : String(s == null ? '' : s));
  const C = (v, a, b) => Math.max(a, Math.min(b, v));
  const ini = s => String(s || '').split(' ').map(x => x[0]).join('').slice(0, 2).toUpperCase();
  const R = v => (typeof dinheiro === 'function' ? dinheiro(v) : v);
  const fx = l => `<span class="v6-fx">${l.map(([t, c]) => `<i class="${c || ''}">${E(t)}</i>`).join('')}</span>`;
  const sal = () => { try { if (typeof salvar === 'function') salvar(); } catch (e) {} };

  /* ================= 5. ENTROSAMENTO ================= */
  const chaveDupla = (a, b) => [String(a), String(b)].sort().join('|');
  function entros(){ if (!S.entros) S.entros = {}; return S.entros; }
  window.fEntro = function(p){
    try {
      if (!S || !p) return 1; const m = meu(); if (!m || !(m.lineup || []).includes(p.id)) return 1;
      const E2 = entros(); let n = 0;
      (m.lineup || []).forEach(q => { if (q && q !== p.id && (E2[chaveDupla(p.id, q)] || 0) >= 8) n++; });
      return 1 + Math.min(.03, n * .004);
    } catch (e) { return 1; }
  };
  function cartaoDuplas(m){
    const L = (m.lineup || []).filter(Boolean), E2 = entros(), pares = [];
    for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) { const a = (m.players || []).find(x => x.id === L[i]), b = (m.players || []).find(x => x.id === L[j]); if (a && b) pares.push({ a, b, n: E2[chaveDupla(a.id, b.id)] || 0 }); }
    if (!pares.length) return '';
    const ord = pares.sort((x, y) => y.n - x.n), top = ord.slice(0, 5), piores = ord.slice(-2).filter(x => !top.includes(x));
    const linha = ({ a, b, n }) => { const v = Math.min(100, n / 20 * 100), c = n >= 12 ? '#22c55e' : n >= 5 ? '#f59e0b' : '#ef4444', t = n >= 12 ? ['Muito entrosados', 'ok'] : n >= 5 ? ['Em formação', 'am'] : ['Pouco entrosados', 'bad'];
      return `<div class="v6-row"><div class="v6-nm" style="flex:1">${E(a.name)} + ${E(b.name)}<small>${n} jogo${n !== 1 ? 's' : ''} juntos</small><div class="v6-bar"><i style="width:${v}%;background:${c}"></i></div></div><span class="v6-pill ${t[1]}">${t[0]}</span></div>`; };
    const bonus = Math.round((L.map(id => fEntro((m.players || []).find(x => x.id === id))).reduce((s, x) => s + x, 0) / L.length - 1) * 1000) / 10;
    return `<section class="v6-card"><div class="v6-tit">Entrosamento dos titulares<span class="r">time hoje: +${bonus}% de rendimento</span></div>
      ${top.map(linha).join('')}${piores.length ? `<div class="v6-sub">Duplas que ainda não se conhecem</div>${piores.map(linha).join('')}` : ''}
      <p class="v6-mudo">Cada jogo que dois jogadores fazem juntos conta. Com 8 ou mais, a dupla rende mais; trocar muito o time quebra o entrosamento.</p></section>`;
  }

  /* ================= 2. METAS PESSOAIS ================= */
  function cartaoMetas(m){
    const lst = (m.players || []).filter(p => p.metaPessoal && p.metaPessoal.temp === S.temporada);
    const ped = (m.players || []).filter(p => p.pedidoMeta === S.temporada && p.conversou48 !== S.temporada && !(p.metaPessoal && p.metaPessoal.temp === S.temporada));   // v4.48: depois da conversa o pedido some
    if (!lst.length && !ped.length) return `<section class="v6-card"><div class="v6-tit">Metas pessoais</div><p class="v6-mudo">Nenhum jogador definiu meta ainda. Os ambiciosos costumam pedir uma conversa; você também pode puxar o assunto em "Conversar".</p></section>`;
    return `<section class="v6-card"><div class="v6-tit">Metas pessoais da temporada</div>
      ${ped.map(p => `<div class="v6-row"><span class="v6-av">${ini(p.name)}</span><div class="v6-nm" style="flex:1">${E(p.name)}<small>pediu para conversar sobre uma meta</small></div><button class="btn peq" data-acao="conversar" data-v="${p.id}">Conversar</button></div>`).join('')}
      ${lst.map(p => { const mt = p.metaPessoal, at = mt.tipo === 'gols' ? (p.goals || 0) : (p.cj || 0), pc = Math.min(100, at / mt.alvo * 100);
        const st = mt.ok ? ['Cumprida ✓', 'ok'] : pc >= 70 ? ['Bem perto', 'ok'] : pc >= 35 ? ['No ritmo', 'am'] : ['Atrasado', 'bad'];
        return `<div class="v6-row"><span class="v6-av">${ini(p.name)}</span><div class="v6-nm" style="flex:1">${E(p.name)}<small>${E(p.pos)} · ${mt.alvo} ${mt.tipo} na temporada</small><div class="v6-bar"><i style="width:${pc}%;background:${st[1] === 'ok' ? '#22c55e' : st[1] === 'am' ? '#f59e0b' : '#ef4444'}"></i></div></div><b>${at}/${mt.alvo}</b><span class="v6-pill ${st[1]}">${st[0]}</span></div>`; }).join('')}
    </section>`;
  }
  if (typeof temasConversa === 'function') {
    const _tc = temasConversa;
    temasConversa = function(p, base){
      const t = _tc.apply(this, arguments);
      try { if (!base && p.pedidoMeta === S.temporada && !(p.metaPessoal && p.metaPessoal.temp === S.temporada)) { const i = t.findIndex(x => x[0] === 'meta'); if (i >= 0) t.splice(i, 1); t.unshift(['meta', 'Sobre a meta que você me pediu']); } } catch (e) {}
      return t;
    };
  }

  // Vestiário: cartões novos no fim da tela
  if (typeof render === 'function') {
    const _r = render;
    window.render = render = function(){
      const r = _r.apply(this, arguments);
      try {
        if (S && Array.isArray(S.inbox) && S.inbox.some(x => /Conquista desbloqueada/i.test(x.titulo || ''))) S.inbox = S.inbox.filter(x => !/Conquista desbloqueada/i.test(x.titulo || ''));   // tira as mensagens de conquista antigas
        if (tela === 'vestiario' && S) { const c = document.querySelector('.v32-content'); if (c && !c.querySelector('.v6-vest')) c.insertAdjacentHTML('beforeend', `<div class="v6-vest">${cartaoMetas(meu())}${cartaoDuplas(meu())}</div>`); }
        if (tela === 'prejogo' && S) { const c = document.querySelector('.v32-content'); if (c && !c.querySelector('.v6-col')) { const h = cartaoColetiva(); if (h) { const kpi = c.querySelector('.fm-dm-kpi-grid'); if (kpi) kpi.insertAdjacentHTML('afterend', h); else { const alvo = c.querySelector('.card, section'); (alvo ? alvo : c).insertAdjacentHTML('beforebegin', h); } } }
          // v4.34: o botão "Melhorar DM" vai para dentro do cartão da estrutura (antes ocupava um cartão sozinho)
          try { const g = c.querySelector('.fm-dm-kpi-grid'); if (g && !g.dataset.v6) { g.dataset.v6 = '1'; const cards = g.querySelectorAll(':scope > .fm-dm-kpi'); const ult = cards[cards.length - 1], est = cards[cards.length - 2]; if (ult && est && !ult.querySelector('.fm-dm-kpi-ico')) { const bt = ult.firstElementChild; if (bt) { bt.classList.add('v6-dm-bt'); est.querySelector(':scope > div:last-child').appendChild(bt); } ult.remove(); g.classList.add('v6-dm-3'); } } } catch (e) {} }
        if (tela === 'treinos' && S && (ui.treinoAba || 'geral') === 'geral') { const c = document.querySelector('.v32-content'); if (c && !c.querySelector('.v6-sem')) { const alvo = c.querySelector('.treino-v2-grid'); if (alvo) alvo.insertAdjacentHTML('beforebegin', cartaoSemana()); } }   // v4.15: só na aba Treinos, logo acima dos treinos
        if (tela === 'dm' && S) { const c = document.querySelector('.v32-content'); if (c && !c.querySelector('.v6-dm')) { const h = cartaoLesoes(); if (h) { const kpi = c.querySelector('.fm-dm-kpi-grid'); if (kpi) kpi.insertAdjacentHTML('afterend', h); else { const alvo = c.querySelector('.card, section'); (alvo ? alvo : c).insertAdjacentHTML('beforebegin', h); } } }
          // v4.34: o botão "Melhorar DM" vai para dentro do cartão da estrutura (antes ocupava um cartão sozinho)
          try { const g = c.querySelector('.fm-dm-kpi-grid'); if (g && !g.dataset.v6) { g.dataset.v6 = '1'; const cards = g.querySelectorAll(':scope > .fm-dm-kpi'); const ult = cards[cards.length - 1], est = cards[cards.length - 2]; if (ult && est && !ult.querySelector('.fm-dm-kpi-ico')) { const bt = ult.firstElementChild; if (bt) { bt.classList.add('v6-dm-bt'); est.querySelector(':scope > div:last-child').appendChild(bt); } ult.remove(); g.classList.add('v6-dm-3'); } } } catch (e) {} }
      } catch (e) { console.warn('ideias-v6', e); }
      return r;
    };
  }

  /* ================= 3. IMPRENSA ANTES DO JOGO ================= */
  // v4.15: a coletiva do pré-jogo não acontece toda rodada (cerca de 1 em 3 jogos comuns; nos jogos grandes
  // já existe a coletiva do Início) e as perguntas saem de um banco conforme o momento, sem repetir as recentes.
  const hsd = s => { let h = 0; String(s).split('').forEach(c => { h = (h * 31 + c.charCodeAt(0)) >>> 0; }); return h; };
  function ult3(){ try { return ((S.emprego && S.emprego.res) || []).slice(-3).map(x => typeof x === 'string' ? x : x.r); } catch (e) { return []; } }
  function candidatas(a){
    const m = meu(), ps = m.players || [], tit = (m.lineup || []).map(id => ps.find(p => p.id === id)).filter(Boolean), nm = p => p.name.split(' ')[0];
    const mor = (p, d) => { if (p) p.morale = C((p.morale ?? 60) + d, 5, 100); }, todos = d => ps.forEach(p => mor(p, d));
    const Q = [];
    const banco = ps.filter(p => (p.bancoCont || 0) >= 2 && p.ovr >= 68).sort((x, y) => y.ovr - x.ovr)[0];
    if (banco) Q.push({ k: 'banco:' + banco.id, txt: `O ${banco.name} merece voltar a ser titular?`, ops: [
      ['sim', '"Sim, ele está pronto e vai jogar"', [[`${nm(banco)} moral +8`, 'p'], ['concorrente moral −4', 'n']], () => { mor(banco, 8); mor(tit.find(p => p.pos === banco.pos), -4); }],
      ['treino', '"Quem decide é o treino"', [['vestiário +2', 'p']], () => todos(1)],
      ['render', '"Ele precisa render mais"', [[`${nm(banco)} moral −10`, 'n'], ['torcida +3', 'p']], () => { mor(banco, -10); ajustaClima(3, 0); }]] });
    const fase = ps.filter(p => (p.notas || []).length >= 3).map(p => ({ p, n: (p.notas || []).slice(-3).reduce((s, n) => s + +n, 0) / 3 })).filter(x => x.n >= 7).sort((x, y) => y.n - x.n)[0];
    if (fase) Q.push({ k: 'fase:' + fase.p.id, txt: `O ${fase.p.name} vive a melhor fase da carreira?`, ops: [
      ['elogio', '"Está voando, é fundamental para nós"', [[`${nm(fase.p)} moral +6`, 'p'], ['outros −1', 'n']], () => { mor(fase.p, 6); ps.forEach(p => { if (p !== fase.p) mor(p, -1); }); }],
      ['grupo', '"O destaque é o grupo"', [['vestiário +2', 'p']], () => todos(1)]] });
    const forte = (a.opp.base || 60) > (m.base || 60) + 2;
    Q.push({ k: 'favorito', txt: `O ${a.opp.name} é favorito?`, ops: [
      ['neutro', '"Jogo de futebol não tem favorito"', [['neutro', '']], () => {}],
      ['ganhar', `"Vamos ganhar ${a.casa ? 'em casa' : 'lá'}"`, [['torcida +5', 'p'], ['se não ganhar: torcida −6', 'n']], () => { ajustaClima(5, 0); S.promPub = { dia: S.dia, opp: a.opp.id }; }],
      ...(forte ? [['humilde', '"Eles são favoritos, vamos competir"', [['diretoria −1', 'n'], ['pressão menor', 'p']], () => ajustaClima(0, -1)]] : [])] });
    const u = ult3(), d = u.filter(x => x === 'D').length, v = u.filter(x => x === 'V').length;
    if (d >= 2) Q.push({ k: 'pressao', txt: 'A pressão aumentou depois dos últimos resultados. O seu cargo está em risco?', ops: [
      ['calma', '"Confio no trabalho, vai virar"', [['vestiário +2', 'p']], () => todos(2)],
      ['culpa', '"A responsabilidade é toda minha"', [['torcida +3', 'p'], ['diretoria −2', 'n']], () => ajustaClima(3, -2)],
      ['cobra', '"Os jogadores precisam render mais"', [['diretoria +2', 'p'], ['moral do elenco −3', 'n']], () => { ajustaClima(0, 2); todos(-3); }]] });
    if (v >= 2) Q.push({ k: 'embalado', txt: 'O time está embalado. Dá para brigar pelo título?', ops: [
      ['pe', '"Pé no chão, jogo a jogo"', [['diretoria +1', 'p']], () => ajustaClima(0, 1)],
      ['titulo', '"Vamos brigar por tudo"', [['torcida +4', 'p'], ['moral +2', 'p'], ['diretoria −1', 'n']], () => { ajustaClima(4, -1); todos(2); }]] });
    const les = ps.filter(p => p.lesao > 0 && p.ovr >= 70).sort((x, y) => y.ovr - x.ovr)[0];
    if (les) Q.push({ k: 'lesao:' + les.id, txt: `Como fica o time sem o ${les.name}?`, ops: [
      ['elenco', '"Temos elenco para isso"', [['vestiário +2', 'p']], () => todos(1)],
      ['falta', '"Vai fazer muita falta"', [[`${nm(les)} moral +4`, 'p'], ['reservas −1', 'n']], () => { mor(les, 4); ps.filter(p => !tit.includes(p)).forEach(p => mor(p, -1)); }]] });
    const alvoMer = (S.rumorAlvos || []).slice(-3).map(id => ps.find(p => p.id === id)).filter(Boolean).pop();
    if (alvoMer) Q.push({ k: 'mercado:' + alvoMer.id, txt: `Os rumores dizem que o ${alvoMer.name} pode sair. Ele fica?`, ops: [
      ['fica', '"Ele fica, é peça importante"', [[`${nm(alvoMer)} moral +6`, 'p'], ['diretoria −1', 'n']], () => { mor(alvoMer, 6); ajustaClima(0, -1); }],
      ['mercado', '"Futebol é mercado, tudo pode acontecer"', [[`${nm(alvoMer)} moral −4`, 'n'], ['diretoria +2', 'p']], () => { mor(alvoMer, -4); ajustaClima(0, 2); }]] });
    const jovem = ps.filter(p => p.age <= 20).sort((x, y) => y.ovr - x.ovr)[0];
    if (jovem) Q.push({ k: 'jovem:' + jovem.id, txt: `O garoto ${jovem.name} está pronto para o time principal?`, ops: [
      ['sim', '"Tem muito futuro e vai ter chances"', [[`${nm(jovem)} moral +6`, 'p'], ['torcida +2', 'p']], () => { mor(jovem, 6); ajustaClima(2, 0); }],
      ['calma', '"Calma, ele ainda está aprendendo"', [[`${nm(jovem)} moral −2`, 'n'], ['diretoria +1', 'p']], () => { mor(jovem, -2); ajustaClima(0, 1); }]] });
    try { const cal = S.calendario || []; let n = 0; for (let i = S.dia + 1; i < Math.min(cal.length, S.dia + 3); i++) { const j = jogosDoDia(cal[i]).find(x => x.h === S.user || x.a === S.user); if (j && (dataDia(i) - dataDia(S.dia)) / 864e5 <= 5) n++; }
      if (n) Q.push({ k: 'rodizio', txt: 'São dois jogos em poucos dias. Vai poupar jogadores?', ops: [
        ['rodar', '"Vamos rodar o elenco"', [['reservas moral +3', 'p'], ['torcida −1', 'n']], () => { ps.filter(p => !tit.includes(p)).forEach(p => mor(p, 3)); ajustaClima(-1, 0); }],
        ['maximo', '"Vamos com força máxima"', [['torcida +2', 'p'], ['risco de cansaço', 'n']], () => ajustaClima(2, 0)]] }); } catch (e) {}
    if ((S.torcida ?? 60) < 45) Q.push({ k: 'torcida', txt: 'A torcida está impaciente. Que recado você manda para ela?', ops: [
      ['apoio', '"Peço apoio: juntos somos mais fortes"', [['torcida +4', 'p']], () => ajustaClima(4, 0)],
      ['foco', '"Meu foco é o campo"', [['vestiário +1', 'p'], ['torcida −2', 'n']], () => { todos(1); ajustaClima(-2, 0); }]] });
    return Q;
  }
  function perguntas(){
    const a = typeof adversarioDoDia === 'function' ? adversarioDoDia() : null; if (!a) return null;
    const m = meu();
    let grande = false; try { grande = (typeof buscarDadosClassico === 'function' && !!buscarDadosClassico(m, a.opp)) || (a.opp.base || 60) > (m.base || 60) + 3; } catch (e) {}
    const c = S.coletivaPre && S.coletivaPre.dia === S.dia && S.coletivaPre.temp === S.temporada && S.coletivaPre.ks ? S.coletivaPre : null;
    if (!c) {
      const sorte = hsd(S.temporada + ':' + S.dia + ':' + m.id) % 100;
      const nova = { dia: S.dia, temp: S.temporada, resp: {}, ks: [] };
      if (!grande && sorte < 35) {
        const hist = S.colHist || [], todas = candidatas(a), cand = todas.filter(q => !hist.includes(q.k.split(':')[0]));
        const pool = cand.length ? cand : todas;
        const n = 1 + (sorte % 2), esc_ = [];
        pool.slice().sort((x, y) => hsd(x.k + S.dia) - hsd(y.k + S.dia)).forEach(q => { if (esc_.length < n) esc_.push(q.k); });
        nova.ks = esc_; S.colHist = hist.concat(esc_.map(k => k.split(':')[0])).slice(-6);
      }
      S.coletivaPre = nova;
    }
    const C_ = S.coletivaPre; if (!C_.ks || !C_.ks.length) return null;
    const todas = candidatas(a), qs = C_.ks.map(k => todas.find(q => q.k === k)).filter(Boolean);
    return qs.length ? { a, qs } : null;
  }
  function cartaoColetiva(){
    const P = perguntas(); if (!P) return '';
    const c = S.coletivaPre;
    const jorn = [['ML', 'Marcos Lemos · O Globo'], ['PR', 'Paula Rocha · Lance!'], ['TB', 'Tiago Braga · ESPN'], ['CF', 'Carla Fontes · ge']];
    const j0 = hsd(S.temporada + ':' + S.dia) % jorn.length;
    return `<section class="v6-card v6-col"><div class="v6-tit">Coletiva antes do jogo<span class="r">contra o ${E(P.a.opp.name)}</span></div>
      ${P.qs.map((q, i) => { const r = c.resp[i], J = jorn[(j0 + i) % jorn.length];
        return `<div class="v6-mic"><span class="v6-av dk">${J[0]}</span><div><small>${J[1]}</small><div>“${E(q.txt)}”</div></div></div>
          ${r ? `<div class="v6-op on"><span class="t">${E((q.ops.find(o => o[0] === r) || [, ''])[1])}</span>${fx([['respondido', 'p']])}</div>`
            : q.ops.map(([k, t, ef]) => `<button class="v6-op" data-v6="col" data-q="${i}" data-r="${k}"><span class="t">${E(t)}</span>${fx(ef)}</button>`).join('')}`; }).join('')}
    </section>`;
  }
  function responderColetiva(i, r){
    const P = perguntas(); if (!P) return; const q = P.qs[i]; if (!q) return;
    const c = S.coletivaPre; if (c.resp[i]) return;
    const op = q.ops.find(o => o[0] === r); if (!op) return;
    c.resp[i] = r; try { op[3](); } catch (e) {}
    sal(); render();
  }

  /* ================= 6. PROGNÓSTICO DE LESÃO ================= */
  const MED = ['Dr. Pedro Lima', 'Dra. Ana Costa', 'Dr. Rafael Moura'];
  const riscoVolta = (falta, adiant) => C(25 + adiant * 20, 5, 85);
  function cartaoLesoes(){
    const m = meu(), les = (m.players || []).filter(p => p.lesao > 0); if (!les.length) return '';
    const med = MED[(S.infra && S.infra.med || 1) % MED.length];
    return `<section class="v6-card v6-dm"><div class="v6-tit">Prognóstico do médico<span class="r">${E(med)}</span></div>
      ${les.map(p => { const L = p.lesao, esc_ = p.progEsc;
        const barras = [[L - 1, riscoVolta(L, 1)], [L, riscoVolta(L, 0)], [L + 1, riscoVolta(L, -1)]].filter(x => x[0] >= 1);
        return `<div class="v6-les"><div class="v6-row" style="border:0"><span class="v6-av">${ini(p.name)}</span><div class="v6-nm" style="flex:1">${E(p.name)}${esc_ === 'poupar' ? ' <span class="v6-pill am" style="margin-left:4px;font-weight:800">🛑 Poupado · fora da relação</span>' : ''}<small>${E(p.pos)} · volta em ${L} rodada${L > 1 ? 's' : ''}</small></div>${p.riscoRec ? `<span class="v6-pill ${p.riscoRec >= .4 ? 'bad' : p.riscoRec >= .2 ? 'am' : 'ok'}">recaída ${Math.round(p.riscoRec * 100)}%</span>` : ''}</div>
          <div class="v6-lgrid"><div class="v6-rk">${barras.map(([r, v]) => `<div><b>${v}%</b><i style="height:${v * 1.1}px;background:${v >= 40 ? '#ef4444' : v >= 20 ? '#f59e0b' : '#22c55e'}"></i>${r} rod.</div>`).join('')}</div>
          <div>${esc_ ? `<div class="v6-op on"><span class="t">Decisão: ${esc_ === 'prazo' ? 'seguir o prazo' : esc_ === 'apressar' ? 'apressar a volta' : 'poupar até 100%'}</span></div>`
            : `${L > 1 ? `<button class="v6-op" data-v6="les" data-pid="${p.id}" data-r="apressar"><span class="t">Apressar (${L - 1} rod.)</span>${fx([[`recaída ${riscoVolta(L, 1)}%`, 'n'], ['volta antes', '']])}</button>` : ''}
               <button class="v6-op" data-v6="les" data-pid="${p.id}" data-r="prazo"><span class="t">Seguir o prazo (${L} rod.)</span>${fx([[`recaída ${riscoVolta(L, 0)}%`, ''], ['moral +3', 'p']])}</button>
               <button class="v6-op" data-v6="les" data-pid="${p.id}" data-r="poupar"><span class="t">Poupar até 100% (${L + 1} rod.)</span>${fx([[`recaída ${riscoVolta(L, -1)}%`, 'p'], ['perde 1 jogo a mais', 'n']])}</button>`}</div></div></div>`; }).join('')}
      <p class="v6-mudo">Quanto antes ele volta, maior o risco de se machucar de novo no primeiro jogo. Um departamento médico melhor encurta as lesões.</p></section>`;
  }
  function decidirLesao(pid, r){
    const p = (meu().players || []).find(x => String(x.id) === String(pid)); if (!p || p.progEsc) return;
    const L = p.lesao; p.progEsc = r;
    if (r === 'apressar') { p.lesao = Math.max(1, L - 1); p.riscoRec = riscoVolta(L, 1) / 100; p.morale = C((p.morale ?? 60) + (p.per && p.per.leal >= 4 ? 1 : -2), 5, 100); }
    else if (r === 'prazo') { p.riscoRec = riscoVolta(L, 0) / 100; p.morale = C((p.morale ?? 60) + 3, 5, 100); }
    else { p.lesao = L + 1; p.riscoRec = riscoVolta(L, -1) / 100; }
    sal(); render();
  }

  /* ================= 7. CLUBES SONDANDO VOCÊ ================= */
  window.FV6_sondagens = function(){
    try {
      if (typeof garantirTec === 'function') garantirTec();
      const of = S.ofertasTec || [], rep = typeof repTecnico === 'function' ? repTecnico() : 50, m = meu();
      // v4.28: ser observado tem que ser difícil. Clube do Brasil: reputação acima do exigido e meia temporada no cargo.
      // Clube de fora: duas temporadas completas, títulos e reputação bem acima do exigido (técnico brasileiro raramente vai).
      const c = S.carreira || { j: 0 }, jogos = c.j || 0, titulos = (S.titulos || []).length, temps = (S.histTemp || []).length, metasOk = (S.histTemp || []).filter(h => h.metaOk).length;
      const BR = ['A', 'B'], FORA = ['PL', 'LL', 'BL', 'SA', 'L1', 'LP'];
      const merece = t => {
        if (typeof reqClube !== 'function') return false;
        const rq = reqClube(t);
        if (BR.includes(t.div)) return jogos >= 19 && rep >= rq + 2 && (t.base || 60) >= (m.base || 60);
        if (FORA.includes(t.div)) return temps >= 2 && titulos >= 2 && metasOk >= 1 && rep >= rq + 6 && rep >= 88;
        return false;
      };
      const olho = S.teams.filter(t => t.id !== S.user && !of.some(o => o.tid === t.id) && merece(t)).sort((a, b) => (b.base || 0) - (a.base || 0)).slice(0, 4);
      const card = o => { const t = S.teams[o.tid]; if (!t) return '';
        return `<div class="v6-prop"><span class="v6-esc" style="background:${t.c1 || '#334155'}">${E(t.short || ini(t.name))}</span><div style="flex:1"><b class="v6-pn">${E(t.name)} quer conversar</b><div class="v6-mudo">${o.origem === 'convite' ? 'A diretoria sondou seu empresário' : 'Resposta à sua candidatura'} · meta: ${E(o.meta || '—')} · ${o.anos || 1} ano(s) · responder até ${typeof dataTxt === 'function' ? dataTxt(o.expira) : 'logo'}</div></div></div>
          <button class="v6-op" data-acao="tec-aceitar" data-v="${o.id}"><span class="t">Ouvir a proposta</span>${fx([['abre a negociação', ''], ['pode vazar na imprensa', 'n']])}</button>
          <button class="v6-op" data-v6="sond" data-r="recusar" data-id="${o.id}"><span class="t">Recusar: estou feliz aqui</span>${fx([['diretoria +6', 'p'], ['torcida +4', 'p']])}</button>
          <button class="v6-op" data-v6="sond" data-r="renovar" data-id="${o.id}"><span class="t">Usar para renovar com o ${E(m.short || m.name)}</span>${fx([['+1 ano de contrato', 'p'], ['diretoria −3', 'n']])}</button>`; };
      return `<section class="card cx-sec"><div class="card-tit"><h2 style="margin:0">Clubes sondando você</h2><span class="mudo">Reputação ${rep}: quanto maior, maiores os clubes</span></div>
        ${of.length ? of.map(card).join('') : '<p class="v6-mudo" style="margin:0 0 8px">Nenhuma proposta agora. Boas sequências e títulos atraem sondagens.</p>'}
        ${!olho.length ? `<p class="v6-mudo" style="margin:0">Ninguém de olho por enquanto. Clubes grandes do Brasil olham depois de meia temporada com reputação acima do que exigem; os da Europa só depois de duas temporadas, títulos e metas cumpridas.</p>` : ''}
        ${olho.length ? `<div class="v6-sub">De olho em você</div>${olho.map(t => `<div class="v6-row"><span class="v6-av dk" style="background:${t.c1 || '#334155'}">${E(t.short || ini(t.name))}</span><div class="v6-nm" style="flex:1">${E(t.name)}<small>${E(t.div === 'A' ? 'Brasileirão' : t.div === 'B' ? 'Série B' : t.div)}</small></div><span class="v6-pill ${(S.vagas || []).some(v => v.tid === t.id) ? 'neu' : 'am'}">${(S.vagas || []).some(v => v.tid === t.id) ? 'Sem técnico' : 'Observando'}</span></div>`).join('')}` : ''}
      </section>`;
    } catch (e) { console.warn('sondagens', e); return ''; }
  };
  function decidirSondagem(id, r){
    const o = (S.ofertasTec || []).find(x => String(x.id) === String(id)); if (!o) return; const t = S.teams[o.tid];
    S.ofertasTec = S.ofertasTec.filter(x => x !== o);
    if (r === 'recusar') { ajustaClima(4, 6); inbox('dir', `Você recusou o ${t.name}`, 'A diretoria e a torcida souberam e gostaram da sua lealdade (diretoria +6, torcida +4).'); noticia(`${S.tecnico} recusa o ${t.name}: "Estou feliz aqui".`); }
    else { S.contratoTec = S.contratoTec || { anos: 1, ate: S.temporada, clube: meu().name }; S.contratoTec.anos = (S.contratoTec.anos || 1) + 1; S.contratoTec.ate = (S.contratoTec.ate || S.temporada) + 1; ajustaClima(0, -3); inbox('dir', 'Contrato renovado', `Você usou o interesse do ${t.name} para renovar: +1 ano de contrato. A diretoria não gostou muito da pressão (−3).`); }
    sal(); render();
  }

  /* ================= 8. TREINO DA SEMANA ================= */
  const SES = { reg: ['Regenerativo', 'leve', 'leve', 's-leve'], ati: ['Ativação', 'leve', 'normal', 's-leve'], tec: ['Técnico', 'tecnico', 'normal', 's-norm'], fis: ['Físico forte', 'fisico', 'forte', 's-forte'], tat: ['Tático', 'tatico', 'normal', 's-tat'], tatf: ['Tático intenso', 'tatico', 'forte', 's-forte'], eq: ['Equilibrado', 'equilibrado', 'normal', 's-norm'], folga: ['Folga', 'leve', 'leve', 's-folga'] };
  const MODELOS = { classico: ['reg', 'fis', 'tec', 'tat', 'ati', 'folga', 'tat'], normal: ['reg', 'tec', 'eq', 'tat', 'eq', 'ati', 'folga'], pre: ['fis', 'fis', 'tec', 'fis', 'tatf', 'tec', 'reg'], dois: ['reg', 'ati', 'tat', 'reg', 'ati', 'tat', 'folga'] };
  const NOME_MOD = { classico: 'Semana de clássico', normal: 'Semana normal', pre: 'Pré-temporada', dois: 'Dois jogos na semana' };
  function semana(){ if (!S.semana) S.semana = { ativo: false, dias: MODELOS.normal.slice(), i: 0, mod: 'normal' }; return S.semana; }
  function efeitos(d){
    const n = k => d.filter(x => SES[x][1] === k).length, forte = d.filter(x => SES[x][2] === 'forte').length, leve = d.filter(x => SES[x][2] === 'leve').length;
    return [['Evolução dos atributos', C(30 + n('tecnico') * 18 + n('equilibrado') * 8 + forte * 6, 5, 100)], ['Entrosamento tático', C(25 + n('tatico') * 22, 5, 100)], ['Condição física', C(35 + n('fisico') * 18 + leve * 4, 5, 100)], ['Cansaço', C(15 + forte * 18 - leve * 4, 5, 100)], ['Risco de lesão', C(8 + forte * 14, 5, 100)]];
  }
  function cartaoSemana(){
    const s = semana(), DIAS = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'], ef = efeitos(s.dias);
    const cor = (n, v) => (n === 'Cansaço' || n === 'Risco de lesão') ? (v >= 55 ? '#ef4444' : v >= 35 ? '#f59e0b' : '#22c55e') : (v >= 60 ? '#22c55e' : v >= 35 ? '#f59e0b' : '#94a3b8');
    return `<section class="v6-card v6-sem-card v6-sem"><div class="v6-tit">Plano da semana<span class="r"><label class="v6-tog"><input type="checkbox" data-v6="sem-ativo" ${s.ativo ? 'checked' : ''}> ${s.ativo ? 'Ativo: comanda o treino de cada dia' : 'Desligado: vale o treino abaixo'}</label></span></div>
      <div class="v6-mods">${Object.keys(MODELOS).map(k => `<button class="v6-chip ${s.mod === k ? 'on' : ''}" data-v6="sem-mod" data-r="${k}">${NOME_MOD[k]}</button>`).join('')}</div>
      <div class="v6-semana">${DIAS.map((d, i) => `<div class="v6-dia ${s.ativo && (s.i % 7) === i ? 'hoje' : ''}"><h4>${d}${s.ativo && (s.i % 7) === i ? ' · próximo' : ''}</h4><div class="v6-ses ${SES[s.dias[i]][3]}">${SES[s.dias[i]][0]}</div>
        <select data-v6="sem-dia" data-i="${i}">${Object.entries(SES).map(([k, v]) => `<option value="${k}" ${s.dias[i] === k ? 'selected' : ''}>${v[0]}</option>`).join('')}</select></div>`).join('')}</div>
      <div class="v6-efe">${ef.map(([n, v]) => `<div class="v6-ef"><span>${n}</span><div class="v6-bar"><i style="width:${v}%;background:${cor(n, v)}"></i></div><b>${v >= 60 ? 'alto' : v >= 35 ? 'médio' : 'baixo'}</b></div>`).join('')}</div>
      <p class="v6-mudo">Cada dia de treino do calendário usa a próxima sessão do plano. Sessões fortes evoluem mais e cansam; táticas aumentam a familiaridade com o estilo.</p></section>`;
  }
  if (typeof treinoDia === 'function') {
    const _td = treinoDia;
    treinoDia = function(){
      try { const s = S && S.semana; if (s && s.ativo) { if (!S.treino) S.treino = {}; const k = s.dias[s.i % 7], v = SES[k]; S.treino.foco = v[1]; S.treino.int = v[2]; s.i++; } } catch (e) {}
      return _td.apply(this, arguments);
    };
  }

  /* ================= 4. AUXILIAR NO INTERVALO (melhor auxiliar = análise mais completa e plano que rende mais) ================= */
  const AUX = { lucas_fontes: [1, 'Lucas Fontes'], emiliano_diaz: [2, 'Emiliano Díaz'], cuquinha: [3, 'Cuquinha'] };
  const BONUS_AUX = { 1: .8, 2: 1.5, 3: 2.5 };          // pontos de forma por titular no 2º tempo (≈ +1%, +2%, +3,5%)
  const PCT_AUX = { 1: '+1%', 2: '+2%', 3: '+3,5%' };
  function auxAtual(){ const id = S.comissao && S.comissao.aux; const a = AUX[id]; return a ? { nivel: a[0], nome: a[1] } : { nivel: id ? 2 : 1, nome: 'Seu auxiliar' }; }
  function contraEstilo(r){ try { let best = null, v = -9; Object.keys(MATCHUP).forEach(a => { const x = (MATCHUP[a] || {})[r] ?? 0; if (x > v) { v = x; best = a; } }); return v > .15 ? best : null; } catch (e) { return null; } }
  function relatorioAux(){
    const pt = live && live.meu; if (!pt) return '';
    const A = auxAtual(), N = A.nivel;
    const k = live.k, o = k === 'h' ? 'a' : 'h', L = pt.lados[k], LO = pt.lados[o], m = meu(), opp = S.teams[LO.tid];
    const nota = (kk, id) => { try { return notaLiveDe(pt, kk, id); } catch (e) { return 6; } };
    const meus = (L.campo || []).filter(Boolean).map(id => ({ p: (m.players || []).find(x => x.id === id), n: nota(k, id), en: Math.round((L.en || {})[id] || 100) })).filter(x => x.p);
    const deles = (LO.campo || []).filter(Boolean).map(id => ({ p: (opp.players || []).find(x => x.id === id), n: nota(o, id) })).filter(x => x.p);
    const itens = [];
    // goleiro só entra se estiver muito mal; nota 6,0 é jogo normal, não motivo para trocar
    const LIM = x => x.p.pos === 'GOL' ? 5.4 : 5.9;
    const pior = meus.filter(x => x.n < LIM(x)).sort((a, b) => a.n - b.n)[0];
    const slotDe = p => (L.campo || []).indexOf(p.id);
    if (pior) itens.push(['bad', `${pior.p.name} está mal (nota ${pior.n.toFixed(1).replace('.', ',')}${(pior.p.morale ?? 60) < 40 ? `, moral ${pior.p.morale}` : ''}).`, `Substituir ${pior.p.name.split(' ')[0]}`, slotDe(pior.p)]);
    if (pior && (L.amar || {})[pior.p.id] && itens[0]) itens[0][1] = itens[0][1].replace(/\.$/, ' e já tem amarelo.');
    meus.filter(x => (L.amar || {})[x.p.id] && !(pior && x.p === pior.p)).forEach(x => itens.push(['am', `${x.p.name} tem amarelo: o segundo é expulsão.`, `Substituir ${x.p.name.split(' ')[0]}`, slotDe(x.p)]));
    if (N >= 2) {
      const cans = meus.filter(x => x.en < 60).sort((a, b) => a.en - b.en)[0]; if (cans) itens.push(['am', `${cans.p.name} está cansado (${cans.en}% de energia).`, `Substituir ${cans.p.name.split(' ')[0]}`, slotDe(cans.p)]);
      const craque = deles.slice().sort((a, b) => b.n - a.n)[0]; if (craque && craque.n >= 7) itens.push(['neu', `${craque.p.name} (${opp.short || opp.name}) está decidindo: nota ${craque.n.toFixed(1).replace('.', ',')}.`, 'Marcar mais perto']);
      const sh = (pt.st && pt.st[k]) || {}, so = (pt.st && pt.st[o]) || {};
      if ((so.fin || so.finalizacoes || 0) > (sh.fin || sh.finalizacoes || 0) + 3) itens.push(['bad', 'Eles finalizam muito mais que a gente.', 'Linha mais baixa']);
    }
    let contra = null;
    if (N >= 3) {
      const est = LO.tac && LO.tac.estilo, c = est ? contraEstilo(est) : null;
      if (est && c && c !== (L.tac && L.tac.estilo)) { contra = c; itens.push(['neu', `Eles jogam em ${String(NOME_ESTILO[est] || est).toLowerCase()}. ${NOME_ESTILO[c] || c} encaixa melhor contra isso.`, `Mudar para ${String(NOME_ESTILO[c] || c).toLowerCase()}`]); }
    }
    if (!itens.length) itens.push(['ok', 'O time está bem. Nenhum ajuste urgente.', 'Manter tudo']);
    const max = N === 1 ? 2 : N === 2 ? 4 : 5, feito = pt._auxPlano;
    const est = `<b class="v6-st">${'★'.repeat(N)}</b><b class="v6-st off">${'★'.repeat(3 - N)}</b>`;
    return `<div class="v6-aux" id="v6-aux"><div class="v6-aux-h"><span>🧢</span><b>Relatório do auxiliar</b><i class="v6-aux-n">${E(A.nome)} · ${est}</i></div>
      ${itens.slice(0, max).map(([c, t, s, slot]) => `<div class="v6-aux-i ${c}"><span>${E(t)}</span>${slot != null && slot >= 0 ? `<button type="button" class="v6-aux-sub" data-acao="sub-ao-vivo-clique" data-slot="${slot}" title="Abre as substituições com ele já escolhido para sair">⇄ ${E(s)}</button>` : `<em>${E(s)}</em>`}</div>`).join('')}
      ${feito ? `<div class="v6-aux-b"><span class="v6-aux-ok">✓ Plano para o 2º tempo: ${E((PLANOS[pt._auxPlanoTipo] || PLANOS.manter).nome)}</span>` : `<div class="v6-planos-t">Plano para o 2º tempo</div><div class="v6-planos">${planosHtml(pt, N, LO, opp)}</div><div class="v6-aux-b">`}
        ${contra && !pt._auxEstilo ? `<button type="button" class="sec" data-v6="aux-estilo" data-r="${contra}">Mudar para ${E(String(NOME_ESTILO[contra] || contra).toLowerCase())}</button>` : ''}</div>
      <small>${N < 3 ? `Um auxiliar melhor (Treinos › Comissão técnica) enxerga mais coisas${N < 2 ? ' (cansaço, craque do rival)' : ''}${N < 3 ? ', lê a tática do rival' : ''} e o plano rende mais.` : 'Auxiliar de elite: lê a tática do rival e o plano rende o máximo.'}</small></div>`;
  }
  // v4.31: o intervalo vira uma escolha de verdade: cada plano tem ganho e custo
  const PLANOS = {
    pressao: { ic: '⚡', nome: 'Pressionar tudo', txt: 'Linha alta e marcação na saída de bola. Bom quando está perdendo.', fx: [['ataque +8%', 'p'], ['energia −12', 'n'], ['defesa −3%', 'n']] },
    segurar: { ic: '🛡️', nome: 'Segurar o resultado', txt: 'Time compacto, sem se expor. Bom quando está ganhando.', fx: [['defesa +8%', 'p'], ['ataque −6%', 'n']] },
    lado: { ic: '🎯', nome: 'Explorar o lado fraco', txt: '', fx: [] },
    manter: { ic: '🧘', nome: 'Manter o plano', txt: 'Nada muda. O time só descansa a cabeça.', fx: [['energia +3', 'p'], ['sem bônus', '']] }
  };
  const ATK = /^(ATA|CA|SA|PD|PE|MEI|MD|ME)$/, DEF = /^(GOL|ZAG|LD|LE|LAT|VOL)$/;
  function ladoFraco(LO, opp){
    try { const defs = (LO.campo || []).filter(Boolean).map(id => ({ p: (opp.players || []).find(x => x.id === id), en: Math.round((LO.en || {})[id] || 100) })).filter(x => x.p && /^(LD|LE|LAT|ZAG)$/.test(x.p.pos)).sort((a, b) => a.en - b.en)[0];
      return defs ? `${defs.p.name.split(' ').slice(-1)[0]} (${defs.p.pos}) está com ${defs.en}% de energia: dá para atacar por ali.` : 'O auxiliar procura o ponto fraco da defesa deles.'; } catch (e) { return 'O auxiliar procura o ponto fraco da defesa deles.'; }
  }
  function planosHtml(pt, N, LO, opp){
    const gh = pt.gols.filter(g => g.t === live.k).length, go = pt.gols.length - gh;
    const sug = go > gh ? 'pressao' : gh > go ? 'segurar' : (N >= 2 ? 'lado' : 'manter');
    const pctLado = { 1: '+3%', 2: '+5%', 3: '+7%' }[N];
    return Object.entries(PLANOS).map(([k, P]) => {
      const txt = k === 'lado' ? ladoFraco(LO, opp) : P.txt;
      const fx = k === 'lado' ? [[`time ${pctLado}`, 'p'], [N < 3 ? 'rende mais com auxiliar melhor' : 'auxiliar de elite', '']] : P.fx;
      return `<button type="button" class="v6-plano ${k === sug ? 'sug' : ''}" data-v6="aux-plano" data-r="${k}"><span class="ic">${P.ic}</span><b>${E(P.nome)}</b><span class="tx">${E(txt)}</span><span class="v6-fx">${fx.map(([t, c]) => `<i class="${c}">${E(t)}</i>`).join('')}</span>${k === sug ? '<em>sugestão do auxiliar</em>' : ''}</button>`;
    }).join('');
  }
  function aplicarPlanoAux(tipo){
    const pt = live && live.meu; if (!pt || pt._auxPlano) return;
    tipo = PLANOS[tipo] ? tipo : 'manter';
    const A = auxAtual(), L = pt.lados[live.k], m = meu();
    const pos = id => { const p = (m.players || []).find(x => x.id === id); return p ? p.pos : ''; };
    L.en = L.en || {};
    (L.campo || []).filter(Boolean).forEach(id => {
      const ps = pos(id), atk = ATK.test(ps), def = DEF.test(ps);
      if (tipo === 'pressao') { L.forma[id] = (L.forma[id] || 0) + (atk ? 6 : def ? -2 : 3); L.en[id] = Math.max(5, (L.en[id] ?? 100) - 12); }
      else if (tipo === 'segurar') { L.forma[id] = (L.forma[id] || 0) + (def ? 6 : atk ? -4.5 : 1.5); }
      else if (tipo === 'lado') { L.forma[id] = (L.forma[id] || 0) + ({ 1: 2.2, 2: 3.8, 3: 5.3 }[A.nivel] || 2.2); }
      else { L.en[id] = Math.min(100, (L.en[id] ?? 100) + 3); }
    });
    pt._auxPlano = true; pt._auxPlanoTipo = tipo;
    try { lance(pt, 'tatica', `🧢 Intervalo: o time volta com o plano "${PLANOS[tipo].nome}".`); } catch (e) {}
    renderModal();
  }
  function aplicarPlanoAuxAntigo(){
    const pt = live && live.meu; if (!pt || pt._auxPlano) return;
    const A = auxAtual(), L = pt.lados[live.k], b = BONUS_AUX[A.nivel] || .8;
    (L.campo || []).filter(Boolean).forEach(id => { L.forma[id] = (L.forma[id] || 0) + b; });
    pt._auxPlano = true;
    try { lance(pt, 'tatica', `🧢 Plano do ${A.nome}: ajustes no intervalo, o time volta ${PCT_AUX[A.nivel]} mais forte.`); } catch (e) {}
    renderModal();
  }
  function mudarEstiloAux(est){
    const pt = live && live.meu; if (!pt || !est) return;
    const L = pt.lados[live.k]; L.tac.estilo = est; try { meu().tac.estilo = est; } catch (e) {}
    pt._auxEstilo = true;
    try { lance(pt, 'tatica', `🧢 Seguindo o auxiliar, você muda o estilo para ${String(NOME_ESTILO[est] || est).toLowerCase()}.`); } catch (e) {}
    renderModal();
  }
  if (typeof renderModal === 'function') {
    const _rm = renderModal;
    window.renderModal = renderModal = function(){
      const r = _rm.apply(this, arguments);
      try { if (live && live.intervalo) { const col = document.querySelector('.modal-box.cmd .cmd-grid2 > :nth-child(2)'); if (col && !col.querySelector('#v6-aux')) { const ivs = col.querySelector('#ivs'); (ivs || col).insertAdjacentHTML(ivs ? 'afterend' : 'afterbegin', relatorioAux()); } } } catch (e) {}
      return r;
    };
  }

  /* ================= depois de cada jogo ================= */
  if (typeof posResultadoUsuario === 'function') {
    const _pr = posResultadoUsuario;
    posResultadoUsuario = function(){
      const r = _pr.apply(this, arguments);
      try {
        if (!live || live.amistoso || !live.meu) return r;
        const pt = live.meu, k = live.k, L = pt.lados[k], m = meu(), E2 = entros();
        const jog_ = [...(L.jogaram || [])].filter(Boolean);
        for (let i = 0; i < jog_.length; i++) for (let j = i + 1; j < jog_.length; j++) { const c = chaveDupla(jog_[i], jog_[j]); E2[c] = (E2[c] || 0) + 1; }
        // recaída de quem voltou antes da hora
        (m.players || []).forEach(p => { if (p.riscoRec && !p.lesao && jog_.includes(p.id)) { if (Math.random() < p.riscoRec) { p.lesao = 2 + ((Math.random() * 2) | 0); inbox('med', `${p.name} sentiu de novo`, `Recaída da lesão: ${p.lesao} rodadas fora. Ele voltou com risco de ${Math.round(p.riscoRec * 100)}%.`); } p.riscoRec = 0; p.progEsc = null; } if (!p.lesao && p.progEsc && !jog_.includes(p.id)) { /* ainda não jogou */ } });
        (m.players || []).forEach(p => { if (p.lesao > 0 && p.progEsc && p.lesaoVista !== p.lesao) p.lesaoVista = p.lesao; });
        // promessa pública da coletiva
        const rr = (live.res || []).find(x => x.h === S.user || x.a === S.user);
        if (S.promPub && rr) { const casa = rr.h === S.user, gp = casa ? rr.gh : rr.ga, gc = casa ? rr.ga : rr.gh; if (gp > gc) { ajustaClima(3, 0); } else { ajustaClima(-6, -2); inbox('dir', 'A torcida cobra a promessa', 'Você disse na coletiva que ia ganhar e não ganhou. A torcida cobrou (−6) e a diretoria não gostou (−2).'); } S.promPub = null; }
        // jogadores ambiciosos pedem meta pessoal
        if (Math.random() < .06) { const c = (m.players || []).filter(p => (m.lineup || []).includes(p.id) && (p.per?.amb ?? 3) >= 4 && p.pedidoMeta !== S.temporada && !(p.metaPessoal && p.metaPessoal.temp === S.temporada)); if (c.length) { const p = c[(Math.random() * c.length) | 0]; p.pedidoMeta = S.temporada; inbox('jog', `${p.name} quer conversar sobre uma meta`, `${p.name} pediu uma conversa: quer definir uma meta pessoal para a temporada. Abra a ficha dele e clique em Conversar (ou veja em Plantel › Vestiário).`, { pid: p.id }); } }
      } catch (e) { console.warn('ideias-v6 jogo', e); }
      return r;
    };
  }
  // lesão nova: limpa a decisão antiga
  if (typeof logDia === 'function') {
    const _ld = logDia;
    logDia = function(){ const r = _ld.apply(this, arguments); try { (meu().players || []).forEach(p => { if (!p.lesao && p.progEsc && !p.riscoRec) p.progEsc = null; }); } catch (e) {} return r; };
  }

  /* ================= cliques ================= */
  document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('[data-v6]'); if (!b || !S) return;
    const a = b.dataset.v6;
    if (a === 'col') responderColetiva(+b.dataset.q, b.dataset.r);
    else if (a === 'les') decidirLesao(b.dataset.pid, b.dataset.r);
    else if (a === 'sond') decidirSondagem(b.dataset.id, b.dataset.r);
    else if (a === 'aux-plano') aplicarPlanoAux(b.dataset.r);
    else if (a === 'aux-estilo') mudarEstiloAux(b.dataset.r);
    else if (a === 'sem-mod') { const s = semana(); s.mod = b.dataset.r; s.dias = MODELOS[s.mod].slice(); s.i = 0; sal(); render(); }
  }, true);
  document.addEventListener('change', e => {
    const b = e.target.closest && e.target.closest('[data-v6]'); if (!b || !S) return;
    const s = semana();
    if (b.dataset.v6 === 'sem-ativo') { s.ativo = !!b.checked; sal(); render(); }
    else if (b.dataset.v6 === 'sem-dia') { s.dias[+b.dataset.i] = b.value; s.mod = ''; sal(); render(); }
  }, true);

  const css = document.createElement('style');
  css.id = 'ideias-v6-css';
  css.textContent = `
  .v6-vest{display:grid;grid-template-columns:1fr 1fr;gap:16px;margin-top:16px}
  @media (max-width:900px){.v6-vest{grid-template-columns:1fr}}
  .v6-card{background:#fff;border:1px solid var(--bd,#E2E8F0);border-radius:14px;padding:14px 16px;margin-bottom:16px}
  .v6-tit{display:flex;align-items:center;gap:8px;font:800 .92rem 'Barlow Condensed','Saira Condensed',sans-serif;letter-spacing:.08em;text-transform:uppercase;color:var(--ink,#0F172A);margin:0 0 10px}
  .v6-tit::before{content:"";width:4px;height:14px;background:var(--ink,#0F172A);border-radius:2px}
  .v6-tit .r{margin-left:auto;font:600 .78rem var(--fonte,system-ui);letter-spacing:0;text-transform:none;color:var(--tx3,#64748B)}
  .v6-sub{font:800 .76rem 'Barlow Condensed',sans-serif;letter-spacing:.1em;text-transform:uppercase;color:#64748B;margin:10px 0 2px}
  .v6-mudo{color:var(--tx3,#64748B);font-size:.8rem;margin:8px 0 0}
  .v6-row{display:flex;align-items:center;gap:10px;padding:8px 0;border-bottom:1px solid #EEF0F4}.v6-row:last-child{border-bottom:0}
  .v6-av{width:34px;height:34px;border-radius:50%;display:grid;place-items:center;color:#fff;font:800 .74rem var(--fonte,system-ui);flex-shrink:0;background:#7a1c2e}
  .v6-av.dk{background:#334155}
  .v6-nm{font-weight:700;font-size:.88rem;color:#0F172A}.v6-nm small{display:block;font-weight:500;color:#64748B;font-size:.74rem}
  .v6-bar{height:7px;background:#E3E6EC;border-radius:4px;overflow:hidden;margin-top:5px}.v6-bar i{display:block;height:100%;border-radius:4px}
  .v6-pill{display:inline-block;padding:2px 9px;border-radius:999px;font-size:.7rem;font-weight:700;white-space:nowrap}
  .v6-pill.ok{background:#dcfce7;color:#15803d}.v6-pill.am{background:#fef3c7;color:#92400e}.v6-pill.bad{background:#fee2e2;color:#b91c1c}.v6-pill.neu{background:#F1F5F9;color:#475569}
  .v6-fx{display:flex;flex-wrap:wrap;justify-content:flex-end;gap:4px}.v6-fx i{font-style:normal;font-size:.7rem;font-weight:700;padding:2px 8px;border-radius:999px;background:#F1F5F9;color:#475569;white-space:nowrap}.v6-fx i.p{background:#dcfce7;color:#15803d}.v6-fx i.n{background:#fee2e2;color:#b91c1c}
  .v6-op{display:flex;width:100%;justify-content:space-between;align-items:center;gap:12px;padding:10px 13px;border:1px solid #E2E8F0;border-radius:12px;margin-top:7px;background:#fff;cursor:pointer;font:inherit;text-align:left}
  .v6-op:hover{border-color:#0F172A}.v6-op.on{cursor:default;background:#F6F7F9}
  .v6-op .t{font-weight:600;font-size:.86rem;color:#0F172A}
  .v6-mic{display:flex;gap:10px;align-items:flex-start;padding:12px;border-radius:12px;background:#F6F7F9;border:1px solid #E2E8F0;color:#0F172A;margin-top:10px;font-weight:700}
  .v6-mic small{color:#64748B;font-weight:800;font-size:.7rem;text-transform:uppercase;letter-spacing:.06em}
  .v6-les{border:1px solid #EEF0F4;border-radius:12px;padding:6px 12px 12px;margin-bottom:10px}
  .v6-lgrid{display:grid;grid-template-columns:200px minmax(0,640px);gap:18px;align-items:center}
  .v6-dm{margin:0 0 16px !important}.v6-dm .v6-op{padding:9px 12px}
  .fm-dm-kpi-grid.v6-dm-3{grid-template-columns:repeat(3,1fr) !important}
  .fm-dm-kpi-grid .fm-dm-kpi{display:flex !important;flex-direction:row !important;align-items:center !important;gap:14px !important;text-align:left !important}
  .fm-dm-kpi-grid .fm-dm-kpi > div:last-child{display:flex;flex-direction:column;gap:2px;flex:1;min-width:0}
  .fm-dm-kpi-grid .fm-dm-kpi-ico{flex:none;margin:0 !important}
  .v6-dm-bt{margin-top:8px !important;width:auto !important;align-self:flex-start;padding:7px 12px !important;font-size:.8rem !important;border-radius:999px !important}
  @media (max-width:900px){.fm-dm-kpi-grid.v6-dm-3{grid-template-columns:1fr !important}}
  @media (max-width:700px){.v6-lgrid{grid-template-columns:1fr}}
  .v6-rk{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;align-items:end;height:120px}
  .v6-rk div{display:flex;flex-direction:column;align-items:center;justify-content:flex-end;gap:3px;height:100%;font-size:.7rem;color:#64748B}
  .v6-rk div i{width:100%;border-radius:6px 6px 0 0}.v6-rk div b{font-size:.8rem;color:#0F172A}
  .v6-prop{display:flex;gap:12px;align-items:center;padding:12px;border-radius:12px;background:linear-gradient(100deg,#f0fdf4,#fff);border:1px solid #bbf7d0;margin-top:4px}
  .v6-esc{width:52px;height:56px;border-radius:12px 12px 26px 26px;display:grid;place-items:center;color:#fff;font:900 1rem 'Barlow Condensed',sans-serif;flex-shrink:0;text-shadow:0 1px 3px rgba(0,0,0,.5)}
  .v6-pn{font:900 1.15rem 'Barlow Condensed',sans-serif;text-transform:uppercase;color:#0F172A}
  .v6-mods{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px}
  .v6-chip{border:1px solid #E2E8F0;background:#fff;border-radius:999px;padding:5px 12px;font:600 .8rem var(--fonte,system-ui);cursor:pointer;color:#475569}
  .v6-chip.on{background:#0F172A;border-color:#0F172A;color:#fff}
  .v6-semana{display:grid;grid-template-columns:repeat(7,1fr);gap:8px}
  @media (max-width:900px){.v6-semana{grid-template-columns:repeat(4,1fr)}}
  .v6-dia{border:1px solid #E2E8F0;border-radius:12px;padding:8px;display:flex;flex-direction:column;gap:6px}
  .v6-dia.hoje{border-color:#0F172A;box-shadow:0 0 0 2px rgba(15,23,42,.08)}
  .v6-dia h4{margin:0;font:800 .78rem 'Barlow Condensed',sans-serif;letter-spacing:.08em;text-transform:uppercase}
  .v6-dia select{width:100%;font-size:.74rem;padding:3px;border-radius:6px;border:1px solid #CBD5E1}
  .v6-ses{border-radius:8px;padding:6px 8px;font-size:.74rem;font-weight:600}
  .s-leve{background:#dcfce7;color:#14532d}.s-norm{background:#dbeafe;color:#1e3a8a}.s-forte{background:#fee2e2;color:#7f1d1d}.s-tat{background:#ede9fe;color:#4c1d95}.s-folga{background:#F1F5F9;color:#64748B}
  .v6-efe{display:grid;grid-template-columns:1fr 1fr;gap:4px 18px;margin-top:12px}
  .v6-ef{display:grid;grid-template-columns:150px 1fr 48px;gap:10px;align-items:center;font-size:.82rem}.v6-ef .v6-bar{margin:0}.v6-ef b{font-size:.76rem;text-align:right}
  .v6-tog{display:flex;align-items:center;gap:6px;cursor:pointer}
  .v6-aux{background:#fff;color:#0F172A;border:1px solid #E2E8F0;border-radius:14px;padding:12px 14px;margin-bottom:14px}
  .v6-aux-h{display:flex;align-items:center;gap:8px;margin-bottom:8px}.v6-aux-h b{font:800 .9rem 'Barlow Condensed',sans-serif;letter-spacing:.08em;text-transform:uppercase;color:#0F172A}
  .v6-aux-i{display:flex;justify-content:space-between;gap:10px;align-items:center;padding:7px 0;border-top:1px solid #EEF0F4;font-size:.82rem}
  .v6-aux-i em{font-style:normal;font-size:.7rem;font-weight:700;padding:2px 8px;border-radius:999px;background:#F1F5F9;color:#475569;white-space:nowrap}
  .v6-aux-i.bad em{background:#fee2e2;color:#b91c1c}.v6-aux-i.am em{background:#ffedd5;color:#9a3412}.v6-aux-i.ok em{background:#dcfce7;color:#15803d}
  .v6-aux small{display:block;margin-top:6px;color:#64748B;font-size:.72rem}
  .v6-aux-n{margin-left:auto;font-style:normal;font-size:.74rem;color:#64748B;font-weight:600}
  .v6-aux-b{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}
  .v6-aux-b button{border:0;border-radius:10px;padding:8px 12px;font:700 .8rem var(--fonte,system-ui);cursor:pointer;background:#16a34a;color:#fff}
  .v6-aux-b button.sec{background:#fff;color:#0F172A;border:1px solid #E2E8F0}
  .v6-aux-ok{font-size:.8rem;font-weight:700;color:#15803d}
  .v6-planos-t{margin-top:10px;font:800 .78rem 'Barlow Condensed',sans-serif;letter-spacing:.08em;text-transform:uppercase;color:#475569}
  .v6-planos{display:grid;grid-template-columns:repeat(2,1fr);gap:8px;margin-top:6px}
  .v6-plano{display:flex;flex-direction:column;align-items:flex-start;gap:4px;text-align:left;border:1.5px solid #E2E8F0;border-radius:12px;padding:10px;background:#fff;cursor:pointer;font:inherit;color:#0F172A}
  .v6-plano:hover{border-color:#16a34a;background:#F0FDF4}.v6-plano.sug{border-color:#86efac}
  .v6-plano .ic{font-size:1.2rem}.v6-plano b{font:800 1rem 'Barlow Condensed',sans-serif;text-transform:uppercase}.v6-plano .tx{font-size:.74rem;color:#475569;line-height:1.3}
  .v6-fx{display:flex;flex-wrap:wrap;gap:4px}.v6-fx i{font-style:normal;font-size:.66rem;font-weight:700;padding:2px 7px;border-radius:999px;background:#F1F5F9;color:#475569}.v6-fx i.p{background:#dcfce7;color:#15803d}.v6-fx i.n{background:#fee2e2;color:#b91c1c}
  .v6-plano em{font-style:normal;font-size:.66rem;font-weight:800;color:#15803d}
  .v6-aux-sub{border:1px solid #0F172A;background:#0F172A;color:#fff;border-radius:999px;padding:4px 10px;font:700 .72rem var(--fonte,system-ui);cursor:pointer;white-space:nowrap}.v6-aux-sub:hover{background:#1e293b}
  .v6-st{color:#f59e0b;font-weight:400}.v6-st.off{color:#CBD5E1}
  `;
  document.head.appendChild(css);
})();
