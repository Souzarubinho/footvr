/* FootVR v4.31 — ideias aprovadas (protótipo ideias-v12)
   3. Promessa da base: a "temporada de estreia" de um garoto, com metas. Bateu, o potencial sobe e a torcida adota;
      ficou no banco, ele pede empréstimo e clubes de fora sondam.
   4. Imprensa e torcida reagem às suas decisões: vender ídolo, poupar no clássico, vencer com garoto da base.
   5. Fim de temporada com cara de evento: prêmios, seleção do campeonato, nota da diretoria e pedidos do elenco.
   (A ideia 1, plano do intervalo, está no ideias-v6.js.) */
(function(){
  'use strict';
  if (typeof render !== 'function') return;
  const E = s => (typeof esc === 'function' ? esc(String(s == null ? '' : s)) : String(s == null ? '' : s));
  const din = v => (typeof dinheiro === 'function' ? dinheiro(v) : 'R$ ' + v);
  const C = (v, a, b) => Math.max(a, Math.min(b, v));
  const R = (a, b) => a + Math.random() * (b - a);
  const sobren = n => String(n || '').split(' ').slice(-1)[0];
  const est = p => { try { return estTot(p, 'geral') || {}; } catch (e) { return { j: p.cj || 0, g: p.goals || 0, a: p.ast || 0 }; } };
  const notaMed = (p, n) => { const l = (p.notas || []).map(Number).filter(x => x > 0).slice(-(n || 10)); return l.length ? l.reduce((a, b) => a + b, 0) / l.length : 0; };
  const ATK = /^(ATA|CA|SA|PD|PE|MEI)$/;

  /* ===================== 3. PROMESSA DA BASE ===================== */
  function promessa(){
    if (!S) return null; const m = meu(); if (!m) return null;
    let pr = S.prom12;
    if (!pr || pr.temp !== S.temporada || !(m.players || []).some(p => String(p.id) === String(pr.pid))) {
      if (pr && pr.temp === S.temporada && pr.fim) return null;   // a promessa da temporada saiu do clube
      const cand = (m.players || []).filter(p => p.age <= 20 && p.emp === undefined && ((p.pot || p.ovr) - p.ovr) >= 6).sort((a, b) => (b.pot || b.ovr) - (a.pot || a.ovr) || b.ovr - a.ovr)[0];
      if (!cand) { S.prom12 = { temp: S.temporada, pid: null }; return null; }
      S.prom12 = pr = { temp: S.temporada, pid: cand.id, j0: est(cand).j || 0, g0: (est(cand).g || 0) + (est(cand).a || 0), lastJ: est(cand).j || 0, banco: 0, pediu: false, n0: (cand.notas || []).length };
    }
    if (!pr.pid) return null;
    const p = (m.players || []).find(x => String(x.id) === String(pr.pid)); if (!p) return null;
    const e = est(p), jogos = Math.max(0, (e.j || 0) - (pr.j0 || 0)), ga = Math.max(0, (e.g || 0) + (e.a || 0) - (pr.g0 || 0));
    const notas = (p.notas || []).slice(pr.n0 || 0).map(Number).filter(x => x > 0), nota = notas.length ? notas.reduce((a, b) => a + b, 0) / notas.length : 0;
    const atk = ATK.test(p.pos);
    const metas = [{ nome: 'Jogos na temporada', v: jogos, alvo: 10, txt: `${jogos} de 10` },
      { nome: 'Nota média', v: nota, alvo: 6.8, txt: nota ? `${nota.toFixed(1).replace('.', ',')} · meta 6,8` : 'sem jogos · meta 6,8' }];
    if (atk) metas.push({ nome: 'Gols + assistências', v: ga, alvo: 4, txt: `${ga} de 4` });
    const ok = metas.every(x => x.v >= x.alvo);
    return { p, pr, metas, ok, jogos, nota, ga };
  }
  function cartaoPromessa(){
    const P = promessa(); if (!P) return '';
    const { p, pr, metas, ok, jogos } = P;
    const marcos = [['Estreia', jogos >= 1], ['1º gol ou nota 7', (P.ga >= 1) || P.nota >= 7], ['Meta de jogos', jogos >= 10], ['Potencial sobe', ok && pr.fim], ['Ídolo da torcida', ok && pr.fim]];
    const atual = marcos.findIndex(x => !x[1]);
    const status = pr.fim ? (pr.ok ? ['Meta batida', 'ok'] : ['Metas não batidas', 'bad']) : pr.banco >= 3 ? [`${pr.banco} jogos sem entrar`, 'am'] : ok ? ['Metas batidas', 'ok'] : jogos ? ['No caminho certo', 'ok'] : ['Esperando a estreia', 'neu'];
    return `<section class="card v12-prom"><div class="v12-tit">Temporada de estreia · promessa da base<span>${E(p.name)}</span></div>
      <div class="v12-prom-g"><div class="v12-carta"><small>${E(p.pos)} · ${p.age} anos</small><b>${p.ovr}</b><small>pot. ${p.pot || p.ovr}</small><i>${E(sobren(p.name))}</i></div>
        <div class="v12-metas">${metas.map(x => `<div class="v12-meta"><div><span>${E(x.nome)}</span><b>${E(x.txt)}</b></div><div class="v12-bar"><i style="width:${C(x.v / x.alvo * 100, 0, 100)}%;background:${x.v >= x.alvo ? '#16a34a' : x.v / x.alvo > .5 ? '#f59e0b' : '#94a3b8'}"></i></div></div>`).join('')}
          <div class="v12-tl">${marcos.map(([n, f], i) => `<div class="${f ? 'f' : i === atual ? 'a' : ''}">${E(n)}</div>`).join('')}</div></div>
        <div class="v12-prom-st"><span class="v12-pill ${status[1]}">${E(status[0])}</span><p>Batendo as metas até o fim da temporada, o potencial sobe até +4 e a torcida adota o garoto. Se ele ficar 5 jogos seguidos sem entrar, pede para ser emprestado.</p></div></div></section>`;
  }
  // depois de cada jogo: conta jogos seguidos sem entrar
  function promessaPosJogo(){
    const P = promessa(); if (!P || P.pr.fim) return;
    const { p, pr } = P, j = est(p).j || 0;
    if (j > (pr.lastJ || 0)) pr.banco = 0; else if (!p.lesao) pr.banco = (pr.banco || 0) + 1;
    pr.lastJ = j;
    if (pr.banco >= 5 && !pr.pediu) {
      pr.pediu = true; p.morale = C((p.morale ?? 60) - 6, 5, 100);
      try { inbox('jog', `${p.name} pede para ser emprestado`, `"Professor, preciso jogar para crescer. Se não tem espaço aqui, prefiro ser emprestado e voltar pronto." ${p.name} está há ${pr.banco} jogos sem entrar.`); } catch (e) {}
      try { noticia(`Parado no ${meu().name}, a promessa ${p.name} desperta interesse de clubes da Europa, que pedem relatórios.`); } catch (e) {}
    }
  }
  function promessaFim(){
    const P = promessa(); if (!P || P.pr.fim) return null;
    const { p, pr, ok } = P; pr.fim = true; pr.ok = ok;
    if (ok) { const ganho = Math.round(R(2, 4.4)); p.pot = Math.min(99, (p.pot || p.ovr) + ganho); p.vb = (p.vb || 0) + .15; p.morale = C((p.morale ?? 60) + 8, 5, 100);
      try { ajustaClima(5, 2); } catch (e) {}
      try { noticia(`Cria da base, ${p.name} bate todas as metas da temporada de estreia e vira xodó da torcida do ${meu().name}.`); } catch (e) {}
      try { inbox('dir', `${p.name} bateu as metas da estreia`, `Potencial +${ganho} (agora ${p.pot}). A torcida adotou o garoto e o valor de mercado subiu.`); } catch (e) {}
      return `${p.name} bateu as metas: potencial +${ganho}`; }
    return `${p.name} não bateu as metas da estreia`;
  }

  /* ===================== 4. IMPRENSA E TORCIDA REAGEM ===================== */
  function reagir(r){
    S.rea12 = (S.rea12 || []).filter(x => S.dia - x.dia <= 30); r.dia = S.dia; S.rea12.unshift(r); S.rea12 = S.rea12.slice(0, 8);
    S.imprensa12 = C((S.imprensa12 ?? 55) + (r.imp || 0), 5, 100);
    try { if (r.tor || r.dir) ajustaClima(r.tor || 0, r.dir || 0); } catch (e) {}
    try { if (r.manchete) noticia(r.manchete); } catch (e) {}
  }
  // vender ídolo
  if (typeof registrarTransf === 'function') {
    const _rt = registrarTransf;
    window.registrarTransf = registrarTransf = function(o){
      const r = _rt.apply(this, arguments);
      try {
        const m = meu(); if (o && m && o.de === m.name && !o._v12) {
          const destNome = String(o.para || '').replace(/\s*\(.*$/, '').trim().toLowerCase();
          const tDest = (S.teams || []).find(t => t && t.name && t.name.toLowerCase() === destNome);
          const pool = tDest ? (tDest.players || []) : [];
          const p = pool.find(x => x.name === o.nome && (!o.pos || x.pos === o.pos)) || pool.find(x => x.name === o.nome);
          const top = (m.players || []).map(x => x.ovr).sort((a, b) => b - a)[2] || 99;
          const ehDestaque = p && p.ovr >= 74 && (p.ovr >= top || (est(p).g || 0) >= 8 || ((p.cj || 0) >= 15 && p.ovr >= top - 2));
          const idolo = ehDestaque || (p && p.ovr >= 73 && (o.valor || 0) >= 60000);
          if (idolo) reagir({ ic: '💸', tit: `Venda de ídolo (${o.nome})`, sub: `torcida −8 · ocupação do estádio cai por alguns jogos`, tag: 'protesto', tom: 'bad', tor: -8, imp: -6,
            manchete: `${m.name} vende ${o.nome} e a torcida protesta`, corpo: `Um dos destaques do time, ${o.nome} foi negociado por ${din(o.valor || 0)} com o ${String(o.para).replace(/ \(.*$/, '')}. A torcida promete protesto no próximo jogo em casa.` });
        }
      } catch (e) {}
      return r;
    };
  }
  // depois do jogo: poupou no clássico / venceu com garoto da base
  function reacoesPosJogo(){
    try {
      if (!live || !live.res) return;
      const r = live.res.find(x => x.h === S.user || x.a === S.user); if (!r) return;
      const m = meu(), casa = r.h === S.user, gp = casa ? r.gh : r.ga, gc = casa ? r.ga : r.gh, opp = S.teams[casa ? r.a : r.h];
      const classico = typeof buscarDadosClassico === 'function' && (() => { try { return !!buscarDadosClassico(m, opp); } catch (e) { return false; } })();
      const titulares = (m.players || []).filter(p => !p.lesao && !p.susp).sort((a, b) => b.ovr - a.ovr).slice(0, 11).map(p => p.id);
      const escal = new Set((m.lineup || []).filter(Boolean));
      const fora = titulares.filter(id => !escal.has(id)).length;
      if (classico && fora >= 4) reagir({ ic: '🔄', tit: `Reservas no clássico contra o ${opp.name}`, sub: `${fora} titulares fora · diretoria −3`, tag: gp > gc ? 'deu certo' : 'cobrança', tom: gp > gc ? 'ok' : 'am',
        dir: gp > gc ? 0 : -3, tor: gp > gc ? 0 : -3, imp: -4, manchete: gp > gc ? `Mesmo com reservas, ${m.name} vence o clássico` : `${m.name} poupa titulares no clássico e a torcida cobra`, corpo: `O técnico deixou ${fora} titulares de fora contra o ${opp.name}.` });
      const pt = live.meu, k = live.k;
      if (pt && gp > gc) {
        const jovem = (pt.gols || []).filter(g => g.t === k).map(g => (m.players || []).find(p => p.id === g.pid)).find(p => p && p.age <= 20);
        if (jovem && !(S.rea12 || []).some(x => x.pid === jovem.id && S.dia - x.dia < 6)) reagir({ pid: jovem.id, ic: '🌱', tit: `Vitória com gol de ${jovem.name} (${jovem.age} anos)`, sub: 'torcida +4 · "a base salva"', tag: 'elogio', tom: 'ok', tor: 4, imp: 5,
          manchete: `A base salva: ${jovem.name}, de ${jovem.age} anos, decide para o ${m.name}`, corpo: `O garoto marcou na vitória por ${gp} a ${gc} sobre o ${opp.name}.` });
      }
    } catch (e) {}
  }
  function cartaoReacoes(){
    const l = (S.rea12 || []).filter(x => S.dia - x.dia <= 10); if (!l.length) return '';
    const ult = l.find(x => !x.lida), imp = Math.round(S.imprensa12 ?? 55), tor = Math.round(S.torcida ?? 60);   // v4.42: manchete lida some
    if (!ult) return '';   // v4.43: sem manchete nova, o cartão (reações + termômetro) não aparece
    let ocup = null; try { if (window.FV_V11 && FV_V11.ocupacao) ocup = Math.round(FV_V11.ocupacao({ opp: {} }) * 100); } catch (e) {}
    const barra = (n, v) => `<div class="v12-term"><span>${n}</span><div class="v12-bar"><i style="width:${v}%;background:${v >= 65 ? '#16a34a' : v >= 45 ? '#f59e0b' : '#dc2626'}"></i></div><b>${v}${n === 'Ocupação' ? '%' : ''}</b></div>`;
    const protesto = l.some(x => x.tag === 'protesto');
    return `<section class="card v12-rea"><div class="v12-rea-g"><div>
        ${ult ? `<div class="v12-manch"><button type="button" class="v12-lida" data-v12-lida="${l.indexOf(ult)}" title="Marcar como lida">✓ Marcar como lida</button><small>MANCHETE · ${S.dia - ult.dia === 0 ? 'HOJE' : `HÁ ${S.dia - ult.dia} RODADA${S.dia - ult.dia > 1 ? 'S' : ''}`}</small><h3>${E(ult.manchete || ult.tit)}</h3>${ult.corpo ? `<p>${E(ult.corpo)}</p>` : ''}</div>` : ''}
        <div class="v12-tit" style="${ult ? 'margin-top:12px' : ''}">Reação às suas decisões<span>últimas rodadas</span></div>
        ${l.slice(0, 4).map(x => `<div class="v12-reac"><span class="ic">${x.ic}</span><div><b>${E(x.tit)}</b><small>${E(x.sub)}</small></div><span class="v12-pill ${x.tom}">${E(x.tag)}</span></div>`).join('')}</div>
      <div class="v12-termo"><div class="v12-tit">Termômetro</div>${barra('Torcida', tor)}${barra('Imprensa', imp)}${ocup != null ? barra('Ocupação', ocup) : ''}
        ${protesto ? '<div class="v12-aviso">📣 Torcida na bronca: vencer bem nos próximos jogos acalma; perder pode virar vaia.</div>' : ''}</div></div></section>`;
  }

  document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('[data-v12-lida]'); if (!b || !S) return;
    e.preventDefault(); e.stopPropagation();
    const l = (S.rea12 || []).filter(x => S.dia - x.dia <= 10), x = l[+b.dataset.v12Lida];
    if (x) { x.lida = true; try { salvar(); } catch (er) {} const y = window.scrollY; render(); window.scrollTo(0, y); }
  }, true);
  /* ===================== 5. FIM DE TEMPORADA ===================== */
  const pontos = (p, t) => { const e = est(p); return (e.g || 0) * 1 + (e.a || 0) * .7 + (p.ovr - 70) * .35 + (notaMed(p) ? (notaMed(p) - 6.5) * 4 : 0) + ((e.j || 0) >= 10 ? 0 : -50); };
  function resumoTemporada(){
    const m = meu(), div = m.div === 'B' ? 'B' : 'A', times = S.teams.filter(t => t.div === div);
    const todos = times.flatMap(t => (t.players || []).map(p => ({ p, t, s: pontos(p, t) })));
    const craque = todos.slice().sort((a, b) => b.s - a.s)[0];
    const rev = todos.filter(x => x.p.age <= 21).sort((a, b) => b.s - a.s)[0];
    const cl = typeof classDiv === 'function' ? classDiv(div) : times;
    const menosGols = cl.slice().sort((a, b) => ((a.st && a.st.gc) || 0) - ((b.st && b.st.gc) || 0))[0];
    const gol = menosGols ? (menosGols.players || []).filter(p => p.pos === 'GOL').sort((a, b) => b.ovr - a.ovr)[0] : null;
    const grupo = (re, n) => todos.filter(x => re.test(x.p.pos)).sort((a, b) => b.s - a.s).slice(0, n);
    const sel = { gol: gol ? [{ p: gol, t: menosGols }] : grupo(/^GOL$/, 1), zag: grupo(/^ZAG$/, 2), lat: grupo(/^(LD|LE|LAT)$/, 2), mei: grupo(/^(VOL|MC|MEI|MD|ME)$/, 3), ata: grupo(/^(ATA|CA|SA|PD|PE)$/, 3) };
    const pos = cl.findIndex(t => t.id === S.user) + 1, meta = (S.meta && S.meta.pos) || 10;
    const titulosTemp = (S.titulos || []).filter(t => t.temporada === S.temporada).length;
    const nota = Math.round(C(6 + (meta - pos) * .45 + titulosTemp * .9, 1.5, 10) * 10) / 10;
    const titulo = nota >= 8.5 ? 'Temporada excelente' : nota >= 7 ? 'Boa temporada' : nota >= 5.5 ? 'Temporada regular' : 'Temporada ruim';
    const meus = (m.players || []).map(p => ({ p, s: pontos(p) })).sort((a, b) => b.s - a.s);
    const pedidos = [];
    if (meus[0]) pedidos.push({ p: meus[0].p, txt: `${meus[0].p.name} pede aumento`, sub: '"Fui um dos melhores do time na temporada."' });
    (m.players || []).filter(p => (p.morale ?? 60) < 40 && p.age < 31 && p.emp === undefined).slice(0, 2).forEach(p => pedidos.push({ p, txt: `${p.name} quer sair`, sub: 'pouco tempo de jogo e moral baixo' }));
    return { div, craque, rev, gol: gol ? { p: gol, t: menosGols } : null, sel, pos, meta, nota, titulo, titulosTemp, pedidos, dir: Math.round((nota - 6) * 2), temporada: (() => { try { return dataDia(S.dia).getFullYear(); } catch (e) { return S.temporada; } })() };
  }
  if (typeof encerrarTemporada === 'function') {
    const _et = encerrarTemporada;
    window.encerrarTemporada = encerrarTemporada = function(){
      let resumo = null, prom = null;
      try { prom = promessaFim(); } catch (e) {}
      try { resumo = resumoTemporada(); resumo.prom = prom; } catch (e) { console.warn('fim de temporada v12', e); }
      const r = _et.apply(this, arguments);
      try { if (resumo) { if (resumo.dir) ajustaClima(0, resumo.dir); S.ft12 = { pend: true, r: resumo }; setTimeout(() => desenharFim(), 300); } } catch (e) {}
      return r;
    };
  }
  const mini = x => x ? { nome: x.p.name, clube: x.t ? x.t.name : '', c1: x.t ? x.t.c1 : '#334155', meu: x.t && x.t.id === S.user, pid: x.p.id } : null;
  function desenharFim(){
    if (!S || !S.ft12 || !S.ft12.pend) return; const r = S.ft12.r; if (!r) return;
    let o = document.getElementById('v12-fim'); if (!o) { o = document.createElement('div'); o.id = 'v12-fim'; document.body.appendChild(o); }
    const j = (x, l, t) => { if (!x) return ''; const t2 = x.t || {}; return `<div class="j" style="left:${l}%;top:${t}%"><i style="background:${t2.c1 || '#334155'}"></i>${E(sobren(x.p.name))}</div>`; };
    const s = r.sel, campo = [j(s.gol[0], 8, 50), j(s.lat[0], 26, 16), j(s.zag[0], 25, 39), j(s.zag[1], 25, 61), j(s.lat[1], 26, 84), j(s.mei[0], 52, 26), j(s.mei[1], 50, 50), j(s.mei[2], 52, 74), j(s.ata[0], 80, 20), j(s.ata[1], 84, 50), j(s.ata[2], 80, 80)].join('');
    const nossos = Object.values(s).flat().filter(x => x && x.t && x.t.id === S.user).length;
    const premio = (ic, t, x, extra) => x ? `<div class="v12-premio"><span>${ic}</span><b>${t}</b><small>${E(x.p.name)} · ${E(x.t ? x.t.name : '')}${extra ? ' · ' + extra : ''}</small></div>` : '';
    o.innerHTML = `<div class="v12-fim-box"><div class="v12-fim-top"><small>FIM DA TEMPORADA ${E(r.temporada)}</small><h2>${E(r.titulo)}</h2><button type="button" class="v12-x" data-v12="fim-ok" aria-label="Fechar">×</button></div>
      <div class="v12-fim-corpo">
        <div class="v12-premios">${premio('🏆', `Craque da Série ${r.div}`, r.craque, (est(r.craque.p).g || 0) + ' gols')}${premio('🌱', 'Revelação', r.rev, r.rev ? r.rev.p.age + ' anos' : '')}${premio('🧤', 'Melhor goleiro', r.gol, 'defesa menos vazada')}</div>
        <div class="v12-fim-g"><div class="v12-box"><div class="v12-tit">Seleção do campeonato<span>${nossos} do ${E(meu().name)}</span></div><div class="v12-campo">${campo}</div></div>
          <div class="v12-box"><div class="v12-tit">Avaliação da diretoria</div>
            <div class="v12-nota"><div class="big ${r.nota >= 7 ? 'ok' : r.nota >= 5.5 ? 'am' : 'bad'}">${String(r.nota).replace('.', ',')}</div><div><b>${E(r.titulo)}</b><small>Meta: até o ${r.meta}º · terminou em ${r.pos || '—'}º${r.titulosTemp ? ` · ${r.titulosTemp} título(s)` : ''}</small><small>Confiança da diretoria ${r.dir >= 0 ? '+' : ''}${r.dir}</small></div></div>
            ${r.prom ? `<div class="v12-aviso" style="margin-top:10px">🌱 ${E(r.prom)}</div>` : ''}
            ${r.pedidos.length ? `<div class="v12-tit" style="margin-top:12px">Pedidos do elenco</div>${r.pedidos.map(x => `<div class="v12-ped"><span class="av">${E(String(x.p.name).split(' ').map(w => w[0]).slice(0, 2).join(''))}</span><div><b>${E(x.txt)}</b><small>${E(x.sub)}</small></div><button type="button" class="v12-b" data-v12="conversar" data-pid="${E(x.p.id)}">Conversar</button></div>`).join('')}` : ''}</div></div>
        <div style="display:flex;justify-content:flex-end;margin-top:14px"><button type="button" class="v12-b ok" data-v12="fim-ok">Continuar</button></div></div></div>`;
  }
  document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('[data-v12]'); if (!b || !S) return;
    e.stopPropagation(); const a = b.dataset.v12;
    if (a === 'fim-ok') { if (S.ft12) S.ft12.pend = false; const o = document.getElementById('v12-fim'); if (o) o.remove(); try { salvar(); } catch (x) {} }
    else if (a === 'conversar') { if (S.ft12) S.ft12.pend = false; const o = document.getElementById('v12-fim'); if (o) o.remove(); try { abrirConversa(b.dataset.pid, false); } catch (x) {} }
  }, true);

  /* ===================== PROPOSTA DE EMPREGO DE MEIO DE TEMPORADA ===================== */
  // v4.31: antes vinha só um texto com o salário (e bastava estar no G8 ou ter a diretoria a favor).
  // Agora usa a proposta completa do jogo (salário, anos, meta, força do elenco, mesa de negociação)
  // e só chega para quem tem reputação para o clube.
  function propostaCompleta(t, origem){
    const sal = typeof salarioTecnicoOferta === 'function' ? salarioTecnicoOferta(t) : Math.round((t.base || 70) * 13);
    const anos = Math.random() < .5 ? 2 : 3;
    S.propostaEmpregoAtiva = { tid: t.id, clube: t.name, salario: sal, anos, dia: S.dia };
    return { sal, anos };
  }
  if (typeof checarPropostasMeioTemporada === 'function') {
    window.checarPropostasMeioTemporada = checarPropostasMeioTemporada = function(){
      try {
        if (!S || S.propostaMeioFeita === S.temporada) return;
        const m = meu(), d = S.calendario && S.calendario[S.dia];
        if (!(d && d.tipo === 'liga' && d.r >= 18 && S.dia >= 18)) return;
        S.propostaMeioFeita = S.temporada;
        if (S.propostaEmpregoAtiva) return;
        const rep = typeof repTecnico === 'function' ? repTecnico() : 50;
        let pos = 10; try { pos = classDiv(m.div).findIndex(t => t.id === S.user) + 1 || 10; } catch (e) {}
        if (pos > 4 || S.diretoria < 55) return;                     // só quem faz campanha forte
        const cands = S.teams.filter(t => t.id !== S.user && (t.div === 'A' || t.div === 'B') && (t.base || 65) >= (m.base || 65) - 2 && typeof reqClube === 'function' && reqClube(t) <= rep);
        if (!cands.length || Math.random() > .55) return;
        const t = cands[Math.floor(Math.random() * cands.length)], { sal, anos } = propostaCompleta(t);
        inbox('dir', `💼 Proposta de Contrato: Assumir o ${t.name}`, `A diretoria do ${t.name} demitiu o treinador e procurou seus representantes. Querem você no comando imediatamente, com contrato de ${anos} anos e salário de ${din(sal)} por rodada. Os termos podem ser negociados.`, { acao: 'ver-proposta-emprego', acaoTexto: 'Analisar proposta', tid: t.id, salario: sal, anos, urgente: true });
      } catch (e) { console.warn('proposta meio de temporada', e); }
    };
  }
  // mensagens antigas no formato simples viram a proposta completa (se ainda estiverem de pé)
  function converterPropostasAntigas(){
    (S.inbox || []).forEach(x => {
      if (!x || x.acao || x._v12emp || !/^👔 Proposta Oficial de Emprego: /.test(x.titulo || '')) return;
      x._v12emp = 1;
      const nome = x.titulo.replace(/^👔 Proposta Oficial de Emprego: /, '').trim(), t = S.teams.find(z => z.name === nome);
      if (!t || t.id === S.user) return;
      const recente = x.dia == null || S.dia - x.dia <= 12;
      if (recente && !S.propostaEmpregoAtiva) {
        const { sal, anos } = propostaCompleta(t);
        x.acao = 'ver-proposta-emprego'; x.acaoTexto = 'Analisar proposta'; x.tid = t.id; x.salario = sal; x.anos = anos;
        x.texto = `A diretoria do ${t.name} demitiu o treinador e procurou seus representantes. Querem você no comando imediatamente, com contrato de ${anos} anos e salário de ${din(sal)} por rodada. Os termos podem ser negociados.`;
      }
    });
  }

  /* ===================== RUMORES QUE SE RENOVAM ===================== */
  // v4.32: antes era sempre "Clube estrangeiro monitora X e prepara investida" e os antigos nunca saíam.
  // Agora: rumores velhos expiram, os textos variam, o clube é de verdade e entram rumores de outros clubes.
  const LIGAS_FORA = ['PL', 'LL', 'SA', 'BL', 'L1', 'LP', 'SPL', 'MLS', 'TR', 'NED'];
  const PAIS = { PL: 'Inglaterra', LL: 'Espanha', SA: 'Itália', BL: 'Alemanha', L1: 'França', LP: 'Portugal', SPL: 'Arábia Saudita', MLS: 'Estados Unidos', TR: 'Turquia', NED: 'Holanda' };
  const pk = a => a[Math.floor(Math.random() * a.length)];
  function clubeParaJogador(p){
    const fora = S.teams.filter(t => LIGAS_FORA.includes(t.div) && t.players && t.players.length);
    const nivel = t => { try { return mediaOvr(t); } catch (e) { return t.base || 70; } };
    const bom = fora.filter(t => Math.abs(nivel(t) - p.ovr) <= 6);
    return pk(bom.length ? bom : fora);
  }
  const T_SEU = [
    (n, c) => `${c} manda olheiros para ver ${n} de perto`,
    (n, c) => `${c} consulta o empresário de ${n}`,
    (n, c) => `${n} aceitaria ouvir o ${c}, diz pessoa próxima`,
    (n, c) => `${c} coloca ${n} na lista de reforços da próxima janela`,
    (n, c) => `Empresário de ${n} viaja para conversar com o ${c}`,
    (n, c) => `${c} prepara proposta por ${n}, mas ainda não oficializou`,
    (n, c) => `Técnico do ${c} pediu a contratação de ${n}`
  ];
  const T_OUTROS = [
    (j, v, c) => `${c} perto de fechar com ${j}, do ${v}`,
    (j, v, c) => `${c} faz primeira proposta por ${j}, do ${v}`,
    (j, v, c) => `${j} pode deixar o ${v} na próxima janela; ${c} acompanha`,
    (j, v, c) => `${v} recusa proposta do ${c} por ${j}`,
    (j, v, c) => `${c} e ${v} discutem valores por ${j}`
  ];
  function rumorOutros(){
    const comps = S.teams.filter(t => t.id !== S.user && (t.div === 'A' || LIGAS_FORA.includes(t.div)) && t.players && t.players.length);
    const c = pk(comps); if (!c) return null;
    const nv = (() => { try { return mediaOvr(c); } catch (e) { return 70; } })();
    const vend = pk(S.teams.filter(t => t.id !== S.user && t.id !== c.id && t.players && t.players.some(q => q.ovr >= nv - 3 && q.ovr <= nv + 5)));
    if (!vend) return null;
    const j = pk(vend.players.filter(q => q.ovr >= nv - 3 && q.ovr <= nv + 5)); if (!j) return null;
    const jor = pk(S.jornalistas || [{ id: 'j_a', acerto: 60 }]);
    return { id: 'rum_o_' + Date.now() + '_' + Math.floor(Math.random() * 999), dia: S.dia || 0, novo: true, tipo: 'outros_clubes', pid: j.id, tid: vend.id, clubeInt: c.name,
      titulo: pk(T_OUTROS)(j.name, vend.name, c.name), jornalistaId: jor.id, acerto: jor.acerto, verdadeiro: Math.random() * 100 < jor.acerto };
  }
  function variarTitulos(){
    const m = meu(); if (!m || !Array.isArray(S.rumores)) return false; let mudou = false;
    S.rumores.filter(x => x && x.tipo === 'seu_jogador' && /^Clube (estrangeiro|europeu)/.test(x.titulo || '')).forEach(x => {
      const p = (m.players || []).find(q => q.id === x.pid); if (!p) return;
      const c = clubeParaJogador(p); if (!c) return;
      x.clubeInt = c.name; x.pais = PAIS[c.div] || ''; x.titulo = pk(T_SEU)(p.name, c.name); mudou = true;
    });
    return mudou;
  }
  if (typeof gerarRumoresRodada === 'function') {
    const _gr = gerarRumoresRodada;
    window.gerarRumoresRodada = gerarRumoresRodada = function(inicial){
      const antes = new Set((S && S.rumores || []).map(r => r.id));
      const r = _gr.apply(this, arguments);
      try {
        if (!S || !Array.isArray(S.rumores)) return r;
        const m = meu();
        S.rumores.forEach(x => { if (antes.has(x.id)) x.novo = false; });
        // rumor novo sobre o seu jogador: clube de verdade e texto variado
        variarTitulos();
        // 1 ou 2 rumores de outros clubes por rodada
        const n = Math.random() < .5 ? 2 : 1;
        for (let i = 0; i < n; i++) { const o = rumorOutros(); if (o) S.rumores.unshift(o); }
        // rumores antigos expiram (menos os que ainda vão virar proposta)
        S.rumores = S.rumores.filter(x => !x || (S.dia || 0) - (x.dia || 0) <= 9 || (x.verdadeiro && x.rodadasParaProposta > 0 && !x.desmentido));
        // sem repetir o mesmo título
        const vistos = new Set(); S.rumores = S.rumores.filter(x => { const k = x.titulo; if (vistos.has(k)) return false; vistos.add(k); return true; }).slice(0, 8);
      } catch (e) { console.warn('rumores v12', e); }
      return r;
    };
  }

  /* ===================== SÉRIE A COM 20 TIMES ===================== */
  // v4.33: abrir a aba Série B tirava Coritiba e Chapecoense da Série A (ficavam 18) e eles jogavam nas duas divisões.
  // Conserta saves afetados: volta os dois para a Série A, tira os jogos deles da Série B e ajusta os números deles.
  // v4.38: clube que voltou da Série B trouxe os jogos de lá (ex.: 25 jogos contra 22 dos outros): fica proporcional
  function igualarJogosA(){
    if (!S || !S.teams) return false;
    const A = S.teams.filter(t => t.div === 'A' && t.st); if (A.length < 10) return false;
    const js = A.map(t => t.st.j || 0).sort((a, b) => a - b), rodadas = js[Math.floor(js.length / 2)];
    const mexeu = [];
    A.forEach(t => {
      const st = t.st; if (!rodadas || st.j <= rodadas + 1) return;
      const f = rodadas / st.j; st.v = Math.round(st.v * f); st.e = Math.round(st.e * f); st.d = Math.max(0, rodadas - st.v - st.e); st.v = Math.max(0, rodadas - st.e - st.d);
      st.gp = Math.round(st.gp * f); st.gc = Math.round(st.gc * f); st.j = rodadas; mexeu.push(t.name);
    });
    return mexeu.length ? mexeu : false;
  }
  function repararSerieA(){
    if (!S || !S.fixtures || !Array.isArray(S.fixtures.A) || S._fixA434 === S.temporada) return false;
    S._fixA434 = S.temporada;
    const idsA = new Set(S.fixtures.A.flat().flat());
    const errados = S.teams.filter(t => idsA.has(t.id) && t.div !== 'A');
    if (!errados.length) {
      // caso 2: a tabela da Série A já foi refeita com 18 times (Coritiba e Chapecoense ficaram na Série B)
      const nA = S.teams.filter(t => t.div === 'A').length;
      if (nA >= 20 || typeof gerarTabela !== 'function') return false;
      const voltam = S.teams.filter(t => t.div === 'B' && ['Coritiba', 'Chapecoense'].includes(t.name)).slice(0, 20 - nA);
      if (!voltam.length) return false;
      voltam.forEach(t => { t.div = 'A'; });
      const ids = S.teams.filter(t => t.div === 'A').map(t => t.id);
      const prox = (S.calendario || []).slice(S.dia || 0).find(d => d && d.tipo === 'liga'), r0 = prox ? prox.r : S.fixtures.A.length;
      if (ids.length % 2 === 0) { const nova = gerarTabela(ids); S.fixtures.A = S.fixtures.A.map((r, i) => i >= r0 ? (nova[i] || []) : r); }
      const fora = new Set(voltam.map(t => t.id));
      if (Array.isArray(S.fixtures.B)) S.fixtures.B = S.fixtures.B.map((r, i) => i >= r0 ? (r || []).filter(([h, a]) => !fora.has(h) && !fora.has(a)) : r);
      try { noticia(`Correção na tabela: ${voltam.map(t => t.name).join(' e ')} ${voltam.length > 1 ? 'voltam' : 'volta'} para a Série A. As rodadas que faltam foram refeitas com os 20 clubes.`); } catch (e) {}
      igualarJogosA();
      return true;
    }
    const certos = S.teams.filter(t => t.div === 'A' && t.st), js = certos.map(t => t.st.j || 0).sort((a, b) => a - b);
    const rodadas = js.length ? js[Math.floor(js.length / 2)] : 0;
    errados.forEach(t => {
      t.div = 'A';
      const st = t.st; if (st && rodadas && st.j > rodadas) {
        const f = rodadas / st.j; st.v = Math.round(st.v * f); st.e = Math.round(st.e * f); st.d = Math.max(0, rodadas - st.v - st.e); st.v = Math.max(0, rodadas - st.e - st.d);
        st.gp = Math.round(st.gp * f); st.gc = Math.round(st.gc * f); st.j = rodadas;
      }
    });
    const fora = new Set(errados.map(t => t.id));
    if (Array.isArray(S.fixtures.B)) S.fixtures.B = S.fixtures.B.map(r => (r || []).filter(([h, a]) => !fora.has(h) && !fora.has(a)));
    try { noticia(`Correção na tabela: ${errados.map(t => t.name).join(' e ')} ${errados.length > 1 ? 'voltam' : 'volta'} para a Série A.`); } catch (e) {}
    return true;
  }
  // v4.33: abrir a 2ª divisão de um país puxava para ela quem tinha subido (ex.: Coventry, Hull, Leeds e Sunderland saíam da Premier League)
  const SEGUNDA = { CH: 'PL', LL2: 'LL', BL2: 'BL', SB: 'SA', L2: 'L1', LP2: 'LP' };
  function repararLigas2(){
    if (!S || !S.fixtures || S._fixL2_433 === S.temporada) return false;
    S._fixL2_433 = S.temporada; let mexeu = false;
    Object.entries(SEGUNDA).forEach(([seg, pri]) => {
      const F = S.fixtures[pri]; if (!Array.isArray(F)) return;
      const ids = new Set(F.flat().flat());
      const errados = S.teams.filter(t => t.div === seg && ids.has(t.id)); if (!errados.length) return;
      errados.forEach(t => { t.div = pri; });
      const fora = new Set(errados.map(t => t.id));
      if (Array.isArray(S.fixtures[seg])) S.fixtures[seg] = S.fixtures[seg].map(r => (r || []).filter(([h, a]) => !fora.has(h) && !fora.has(a)));
      try { S.tabReaisFeitas && delete S.tabReaisFeitas[pri]; } catch (e) {}
      mexeu = true;
    });
    return mexeu;
  }
  // nova temporada sempre com 20 na Série A e 20 na Série B
  function equilibrarDivisoes(){
    try {
      const A = () => S.teams.filter(t => t.div === 'A'), B = () => S.teams.filter(t => t.div === 'B');
      const forca = t => t.base || 60;
      while (A().length < 20 && B().length) { const t = B().sort((a, b) => forca(b) - forca(a))[0]; t.div = 'A'; }
      while (A().length > 20) { const t = A().filter(x => x.id !== S.user).sort((a, b) => forca(a) - forca(b))[0]; t.div = 'B'; }
      const brC = S.teams.filter(t => t.div === 'C' && (!t.pais || t.pais === 'Brasil'));
      while (B().length >= 10 && B().length < 20 && brC.length) { brC.sort((a, b) => forca(b) - forca(a)); brC.shift().div = 'B'; }
    } catch (e) { console.warn('divisões', e); }
  }
  if (typeof prepararTemporada === 'function') {
    const _pt = prepararTemporada;
    window.prepararTemporada = prepararTemporada = function(){
      if (S && S.teams) {
        equilibrarDivisoes();
      }
      const r = _pt.apply(this, arguments);
      try { S.ligaIni33 = {}; } catch (e) {}
      return r;
    };
  }

  /* ===================== LIGAS DE FORA COM NÚMEROS DE VERDADE ===================== */
  // v4.33: (1) cada time joga uma partida por rodada (antes City, Chelsea… jogavam na "liga do exterior" E na Premier League);
  // (2) liga criada no meio da temporada começa do zero e joga as rodadas que faltaram com o motor do jogo.
  if (typeof jogosDoDia === 'function') {
    const _jd = jogosDoDia;
    window.jogosDoDia = jogosDoDia = function(d){
      const r = _jd.apply(this, arguments);
      try {
        if (d && d.tipo === 'liga' && Array.isArray(r)) {
          const vistos = new Set();
          return r.filter(j => {
            const th = S.teams[j.h], ta = S.teams[j.a]; if (!th || !ta) return false;
            if (j.div && (th.div !== j.div || ta.div !== j.div)) return false;   // time que mudou de liga não joga a antiga
            if (vistos.has(j.h) || vistos.has(j.a)) return false;
            vistos.add(j.h); vistos.add(j.a); return true;
          });
        }
      } catch (e) {}
      return r;
    };
  }
  /* ===================== COPA DO BRASIL: CHAVEAMENTO CERTO ===================== */
  // v4.33: cada fase é sorteada com o número certo de clubes (antes um erro deixava 5 vivos e a chave quebrava).
  function acertarVivosCopa(f){
    const c = S.copa; if (!c || !Array.isArray(c.fases) || c.fases[f] || !Array.isArray(c.participantes)) return;
    const quer = c.participantes.length >> f; if (quer < 2) return;
    const ant = f > 0 ? c.fases[f - 1] : null;
    let vivos = ant && ant.length ? ant.filter(p => p.venc != null).map(p => p.venc) : (c.vivos || []).slice();
    if (ant && ant.some(p => p.venc == null)) vivos = (c.vivos || []).slice();
    vivos = [...new Set(vivos)];
    if (vivos.length > quer) vivos = vivos.sort((a, b) => (b === S.user) - (a === S.user) || (S.teams[b].base || 0) - (S.teams[a].base || 0)).slice(0, quer);
    if (vivos.length < quer) {
      const perdedores = (c.fases.slice(0, f).flat() || []).filter(p => p && p.venc != null).map(p => p.venc === p.h ? p.a : p.h).filter(id => !vivos.includes(id)).reverse();
      const extras = [...new Set(perdedores)].sort((a, b) => (S.teams[b].base || 0) - (S.teams[a].base || 0));
      while (vivos.length < quer && extras.length) vivos.push(extras.shift());
      try { noticia(`Copa do Brasil: a CBF ajustou a chave da ${String(fasesCopa()[f] || 'fase').toLowerCase()} com clubes repescados.`); } catch (e) {}
    }
    if (vivos.length === quer && (vivos.length !== (c.vivos || []).length || vivos.some(id => !(c.vivos || []).includes(id)))) c.vivos = vivos;
  }
  if (typeof jogosDoDia === 'function') {
    const _jdc = jogosDoDia;
    window.jogosDoDia = jogosDoDia = function(d){
      try { if (d && d.tipo === 'copa' && S.copa && !S.copa.fases[d.fase]) acertarVivosCopa(d.fase); } catch (e) {}
      return _jdc.apply(this, arguments);
    };
  }
  // tela: chaveamento com todas as fases lado a lado
  if (typeof telaCopa64 === 'function') {
    const _tc = telaCopa64;
    window.telaCopa64 = telaCopa64 = function(){
      try {
        const c = S.copa, nomes = fasesCopa(), premios = premiosCopa();
        const part = c.participantes.includes(S.user);
        const status = c.campeao != null ? `Campeão: ${E(S.teams[c.campeao].name)}.` : !part ? 'Seu time não está na Copa.' : c.vivos.includes(S.user) ? `Seu time segue vivo · ${c.vivos.length} clubes na disputa.` : 'Seu time foi eliminado.';
        const dataFase = f => { try { const i = S.calendario.findIndex(d => d && d.tipo === 'copa' && d.fase === f); return i >= 0 ? dataTxt(i) : ''; } catch (e) { return ''; } };
        const atual = c.fases.length - 1;
        const nome = id => { const t = S.teams[id]; return t ? `<i class="v12-esc">${typeof crest === 'function' ? crest(t, 16) : ''}</i><span>${E(t.short && t.name.length > 16 ? t.short : t.name)}</span>${t.div && t.div !== 'C' ? `<small>${E(t.div === 'A' || t.div === 'B' ? 'Série ' + t.div : t.div)}</small>` : ''}` : '<span class="mudo">A definir</span>'; };
        const dupla = f => typeof copaDupla === 'function' && copaDupla(f);
        // v4.55: oitavas, quartas e semi em ida e volta: "ida · volta" e a soma em negrito
        const pl = (p, id, g, pn, f) => {
          if (!dupla(f)) return `${g ?? ''}${p.pen && g != null ? ` <i>(${pn})</i>` : ''}`;
          const i1 = p.j1 && p.j1.gh != null ? (id === p.h ? p.j1.gh : p.j1.ga) : '-', i2 = p.j2 && p.j2.gh != null ? (id === p.a ? p.j2.gh : p.j2.ga) : '-';
          return `<u class="v12-ida">${i1} · ${i2}</u>${p.venc != null ? ` ${g}` : ''}${p.pen && p.venc != null ? ` <i>(${pn})</i>` : ''}`;
        };
        // v4.56: ida e volta mostrado como "1º jogo: A x B" e "2º jogo: B x A", com a soma e quem passa
        const curto = id => { const t = S.teams[id]; return t ? E(t.name.length > 13 && t.short ? t.short : t.name) : 'A definir'; };
        const esc2 = id => { const t = S.teams[id]; return t && typeof crest === 'function' ? crest(t, 14) : ''; };
        const jogoL = (n, ca, fo, j) => `<div class="v12-jg"><small>${n}º jogo</small><span class="${ca === S.user || fo === S.user ? 'eu' : ''}">${esc2(ca)}${curto(ca)} <b>${j && j.gh != null ? `${j.gh} x ${j.ga}` : 'x'}</b> ${curto(fo)}${esc2(fo)}</span></div>`;
        const tie2 = (p, meuT) => {
          const fim = p.venc != null;
          const soma = fim ? `<div class="v12-soma">Soma ${curto(p.h)} ${p.gh} x ${p.ga} ${curto(p.a)}${p.pen ? ` · pênaltis ${p.pen[0]} x ${p.pen[1]}` : ''} · <b>${curto(p.venc)} passa</b></div>` : '';
          return `<div class="v12-tie v12-tie2 ${meuT ? 'meu' : ''}">${jogoL(1, p.h, p.a, p.j1)}${jogoL(2, p.a, p.h, p.j2)}${soma}</div>`;
        };
        const lado = (p, id, g, pn, f) => `<div class="v12-cl ${p.venc === id ? 'venc' : p.venc != null ? 'perd' : ''} ${id === S.user ? 'eu' : ''}">${nome(id)}<b>${pl(p, id, g, pn, f)}</b></div>`;
        const colunas = nomes.map((n, f) => {
          const pares = c.fases[f], total = c.participantes.length >> (f + 1);
          const meu = (pares || []).filter(p => p.h === S.user || p.a === S.user), outros = (pares || []).filter(p => !(p.h === S.user || p.a === S.user));
          const st = !pares ? `a sortear · ${dataFase(f)}` : pares.every(p => p.venc != null) ? 'concluída' : 'em andamento';
          const corpo = pares && dupla(f) ? meu.concat(outros).map(p => tie2(p, meu.includes(p))).join('') : pares ? meu.concat(outros).map(p => `<div class="v12-tie ${meu.includes(p) ? 'meu' : ''}">${lado(p, p.h, p.gh, p.pen && p.pen[0], f)}${lado(p, p.a, p.ga, p.pen && p.pen[1], f)}</div>`).join('')
            : `<div class="v12-tie vazio">${total} confronto${total > 1 ? 's' : ''}</div>`;
          return `<div class="v12-fase ${f === atual ? 'atual' : ''}"><div class="v12-fase-h"><b>${E(n)}</b><span>${E(st)}${dupla(f) ? ' · ida e volta' : ''}</span><em>${premios[f] ? 'prêmio ' + E(typeof dinheiro === 'function' ? dinheiro(premios[f]) : premios[f]) : ''}</em></div><div class="v12-fase-l">${corpo}</div></div>`;
        }).join('');
        return `<section class="card" style="margin-top:18px"><div class="card-tit"><h2 style="margin:0">Copa do Brasil</h2><span class="mudo">${c.participantes.length} clubes · ${S.calendario.some(x => x && x.tipo === 'copa' && x.perna === 2) ? 'oitavas, quartas e semifinal em ida e volta (soma dos placares, pênaltis se empatar) · demais fases em jogo único' : 'jogo único · pênaltis se empatar'}</span></div>
          <p style="margin:0 0 12px"><b>${status}</b></p><div class="v12-chave">${colunas}</div></section>`;
      } catch (e) { console.warn('copa v12', e); return _tc.apply(this, arguments); }
    };
  }

  /* ===================== TREINO ESPECIAL: 3 POR SEMESTRE ===================== */
  function semestre(){ try { const d = dataDia(S.dia); return d.getFullYear() + '-' + (d.getMonth() < 6 ? 1 : 2); } catch (e) { return S.temporada + '-' + ((S.dia || 0) < 180 ? 1 : 2); } }
  function treinosSem(){ const k = semestre(); if (!S.treinoSem12 || S.treinoSem12.k !== k) S.treinoSem12 = { k, n: 0 }; return S.treinoSem12; }
  if (typeof iniciarPlano === 'function') {
    const _ip = iniciarPlano;
    window.iniciarPlano = iniciarPlano = function(p){
      const T = treinosSem();
      if (T.n >= 3) { try { aviso(`Limite de 3 treinos especiais por semestre atingido. O próximo semestre começa em ${String(T.k).endsWith('-1') ? 'julho' : 'janeiro'}.`); } catch (e) {} return; }
      const antes = p && p.plano && p.plano.ini;
      const r = _ip.apply(this, arguments);
      try { if (p && p.plano && p.plano.ini !== antes) { T.n++; salvar(); render(); } } catch (e) {}
      return r;
    };
  }
  function avisoTreinos(){
    const sub = document.querySelector('.treino-v2-sub');
    if (!sub) return;
    // Só exibe o limite de treinos especiais na aba 'treinos' (nunca em Individual, Familiaridade ou Comissão)
    const abaAt = (typeof ui !== 'undefined' && ui && ui.treinoAba) || 'treinos';
    if (abaAt !== 'treinos') return;
    if (sub.dataset.v12) return;
    const T = treinosSem(); sub.dataset.v12 = '1';
    sub.insertAdjacentHTML('afterend', `<p class="v12-treino-lim ${T.n >= 3 ? 'cheio' : ''}">Limite: 3 treinos especiais por semestre · usados <b>${T.n}/3</b>${T.n >= 3 ? ` · libera em ${String(T.k).endsWith('-1') ? 'julho' : 'janeiro'}` : ''}</p>`);
  }

  /* ===================== NACIONALIDADES (bandeira de todos) ===================== */
  // v4.33: jogador sem nacionalidade (ou com um valor que não vira bandeira) ganha a nacionalidade real dos dados do jogo.
  let idxNac = null;
  function indiceNac(){
    if (idxNac) return idxNac; idxNac = new Map();
    const P = window.PAISES_FOOTVR; if (!P) return idxNac;
    const ok = v => typeof v === 'string' && v.length < 40 && P.canon(v);
    const nk = n => String(n || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
    const lerTexto = txt => String(txt).split('|').forEach(reg => { const f = reg.split(';'); if (f.length < 3) return; const pais = f.slice(1).find(ok); if (pais && !idxNac.has(nk(f[0]))) idxNac.set(nk(f[0]), P.canon(pais)); });
    const visitar = (obj, prof) => {
      if (!obj || prof > 4) return;
      if (typeof obj === 'string') { if (obj.includes(';')) lerTexto(obj); return; }
      if (Array.isArray(obj)) { obj.slice(0, 5000).forEach(x => visitar(x, prof + 1)); return; }
      if (typeof obj === 'object') Object.entries(obj).slice(0, 5000).forEach(([k, v]) => { if (ok(v) && !idxNac.has(nk(k))) idxNac.set(nk(k), P.canon(v)); else visitar(v, prof + 1); });
    };
    try { Object.getOwnPropertyNames(window).filter(n => /^(ELENCOS|BR20|DADOS_|JOGADORES_|ELENCO_)/.test(n)).forEach(n => { try { visitar(window[n], 0); } catch (e) {} }); } catch (e) {}
    try { ['ELENCOS_TM', 'ELENCOS_LL', 'ELENCOS_BL', 'ELENCOS_SA', 'ELENCOS_L1', 'ELENCOS_LP', 'DADOS_DATAS_FIFA_ESPN'].forEach(n => { try { visitar(eval(n), 0); } catch (e) {} }); } catch (e) {}
    return idxNac;
  }
  function corrigirNacionalidades(){
    const P = window.PAISES_FOOTVR, m = meu(); if (!P || !m || S._nac433 === S.dia) return;
    S._nac433 = S.dia;
    const nk = n => String(n || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
    const I = indiceNac(); let n = 0;
    (m.players || []).forEach(p => {
      const atual = p.nac || p.pais, valido = atual && P.bandeira(atual, 40);
      if (valido && p.nacV !== 'inferida') return;
      let real = I.get(nk(p.name));
      if (!real) { const sob = nk(p.name).split(' ').slice(-1)[0]; const cand = [...I.entries()].filter(([k]) => k.endsWith(' ' + sob)); if (cand.length === 1) real = cand[0][1]; }
      if (real && real !== atual) { p.nac = real; p.nacV = 'dados'; n++; }
      else if (!valido && atual) { const c = P.canon(atual); if (c) { p.nac = c; n++; } }
    });
    return n;
  }

  /* ===================== ESTATÍSTICAS DAS LIGAS DE FORA ===================== */
  // v4.34: jogos das ligas de fora contavam gols/assistências/cartões como "Brasileirão" (liga); a aba de artilheiros da liga ficava vazia.
  const BR_DIVS = new Set(['A', 'B', 'C']);
  if (typeof registrarStats === 'function') {
    const _rs = registrarStats;
    window.registrarStats = registrarStats = function(pt){
      try { if (pt && !pt.compK && !pt.copa && !pt.amistoso) { const t = S.teams[pt.lados.h.tid], d = t && t.div; if (d && !BR_DIVS.has(d) && d !== 'E') pt.compK = d; } } catch (e) {}
      return _rs.apply(this, arguments);
    };
  }
  function migrarStatsFora(){
    if (!S || S._statsFora434 === S.temporada) return;
    S._statsFora434 = S.temporada;
    S.teams.forEach(t => { if (!t.div || BR_DIVS.has(t.div) || t.div === 'E' || t.id === S.user) return;
      (t.players || []).forEach(p => { const e = p.est; if (!e || e.temp !== S.temporada || !e.liga || !e.liga.j) return;
        const d = e[t.div] || (e[t.div] = { j: 0, g: 0, a: 0, am: 0, vm: 0 }); Object.keys(e.liga).forEach(k => { d[k] = (d[k] || 0) + (e.liga[k] || 0); e.liga[k] = 0; }); }); });
  }

  const NAO_LIGA = new Set(['A', 'B', 'C', 'E', 'S', 'L']);
  // uma liga por vez, fora do desenho da tela, com aviso de carregando
  let agendado = false;
  function agendarSync(){
    if (agendado) return; agendado = true;
    setTimeout(() => {
      agendado = false;
      const pend = sincronizarLigas(true);
      if (pend === 'mais') agendarSync();
      else if (pend && typeof tela !== 'undefined' && tela === 'comp') { try { render(); } catch (e) {} }
    }, 400);
  }
  function sincronizarLigas(umaSo){
    if (!S || !S.fixtures || !S.calendario || typeof criarPartida !== 'function') return false;
    S.ligaIni33 = S.ligaIni33 || {};
    const passadas = S.calendario.slice(0, S.dia || 0).filter(d => d && d.tipo === 'liga');
    let mexeu = false, feitas = 0, resta = false;
    Object.keys(S.fixtures).forEach(div => {
      if (NAO_LIGA.has(div) || S.ligaIni33[div] === S.temporada) return;
      if (umaSo && feitas >= 1) { resta = true; return; }
      const F = S.fixtures[div]; if (!Array.isArray(F) || !F.length) return;
      const times = S.teams.filter(t => t.div === div); if (times.length < 4) return;
      const esperado = passadas.filter(d => (F[d.r] || []).length).length;
      const ok = times.every(t => Math.abs(((t.st && t.st.j) || 0) - esperado) <= 1);
      S.ligaIni33[div] = S.temporada;
      if (ok) return;
      feitas++;
      try { if (window.FV_CARREGANDO) FV_CARREGANDO.mostrar('Atualizando as ligas de fora…'); } catch (e) {}
      // começa do zero e joga as rodadas que já passaram
      times.forEach(t => { try { zeraStats(t); } catch (e) {} (t.players || []).forEach(p => { p.goals = 0; p.ast = 0; }); });
      const ids = new Set(times.map(t => t.id));
      passadas.forEach(d => (F[d.r] || []).forEach(([h, a]) => {
        if (!ids.has(h) || !ids.has(a)) return;
        try { autoEscalar(S.teams[h]); autoEscalar(S.teams[a]); const pt = criarPartida({ h, a, copa: false, div }); encerrarPartida(pt); aplicarResultado(pt); } catch (e) {}
      }));
      mexeu = true;
    });
    try { if (window.FV_CARREGANDO) FV_CARREGANDO.esconder(); } catch (e) {}
    return resta ? 'mais' : mexeu;
  }

  /* v4.34: botão "Ver lista dos 23 de Ancelotti" não tinha ação */
  document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('[data-acao="ver-todos-23-ancelotti"]'); if (!b || !S) return;
    e.preventDefault(); e.stopImmediatePropagation();
    ui.verLista23Ancelotti = !ui.verLista23Ancelotti; const y = window.scrollY; render(); window.scrollTo(0, y);
  }, true);

  /* ===================== ganchos ===================== */
  if (typeof posResultadoUsuario === 'function') {
    const _pr = posResultadoUsuario;
    window.posResultadoUsuario = posResultadoUsuario = function(){
      const r = _pr.apply(this, arguments);
      try { promessaPosJogo(); } catch (e) {}
      try { reacoesPosJogo(); } catch (e) {}
      return r;
    };
  }
  const _r = render;
  window.render = render = function(){
    const r = _r.apply(this, arguments);
    try {
      if (!S) return r;
      if (S && S.teams && S._jogosA438 !== S.temporada) { S._jogosA438 = S.temporada; const nm = igualarJogosA(); if (nm) { try { noticia(`Correção na tabela: ${nm.join(' e ')} tinham jogos da Série B contados na Série A. A campanha ficou proporcional aos jogos dos outros clubes.`); } catch (e) {} } }
      if (repararSerieA() | repararLigas2()) return render.apply(this, arguments);
      try { agendarSync(); } catch (e) { console.warn('ligas', e); }
      try { avisoTreinos(); } catch (e) {}
      try { migrarStatsFora(); } catch (e) {}
      if (tela === 'tatica' || tela === 'elenco' || tela === 'prejogo') { try { if (corrigirNacionalidades()) return render.apply(this, arguments); } catch (e) {} }
      if (tela === 'mercado' && (S.rumores || []).some(x => x && x.tipo === 'seu_jogador' && /^Clube (estrangeiro|europeu)/.test(x.titulo || '')) && variarTitulos()) return render.apply(this, arguments);
      if (tela === 'inbox' && (S.inbox || []).some(x => x && !x._v12emp && /^👔 Proposta Oficial de Emprego: /.test(x.titulo || ''))) { converterPropostasAntigas(); return render.apply(this, arguments); }
      const c = document.querySelector('.v32-content'); if (!c) return r;
      if (tela === 'elenco' && ui.visElenco !== 'base' && !c.querySelector('.v12-prom')) { const h = cartaoPromessa(); if (h) c.insertAdjacentHTML('afterbegin', h); }
      if (tela === 'hub' && !c.querySelector('.v12-rea')) { const h = cartaoReacoes(); if (h) { const alvo = c.querySelector('.v15-jan'); if (alvo) alvo.insertAdjacentHTML('afterend', h); else c.insertAdjacentHTML('afterbegin', h); } }
      if (S.ft12 && S.ft12.pend && !document.getElementById('v12-fim')) desenharFim();
    } catch (e) { console.warn('v12 tela', e); }
    return r;
  };
  window.FV_V12 = { nacDe: p => { try { const k = String(p.name || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim(); return indiceNac().get(k) || null; } catch (e) { return null; } }, corrigirNacionalidades: () => corrigirNacionalidades(), indiceNac: () => indiceNac(), sincronizarLigas: () => sincronizarLigas(), promessa, cartaoPromessa, reagir, cartaoReacoes, resumoTemporada, desenharFim, promessaFim };

  const css = document.createElement('style');
  css.textContent = `
  .fv8-btn-dark{border:0 !important;border-radius:999px !important;padding:8px 14px !important;background:#0F172A !important;color:#fff !important;font:800 .8rem var(--fonte,Inter,sans-serif) !important;cursor:pointer;white-space:nowrap}.fv8-btn-dark:hover{background:#1e293b !important}
  .v12-chave{display:flex;gap:12px;overflow-x:auto;padding-bottom:8px}
  .v12-fase{flex:0 0 230px;display:flex;flex-direction:column;gap:6px}
  .v12-fase-h{background:#F1F5F9;border-radius:10px;padding:8px 10px;display:flex;flex-direction:column}
  .v12-fase.atual .v12-fase-h{background:#0F172A;color:#fff}.v12-fase.atual .v12-fase-h span,.v12-fase.atual .v12-fase-h em{color:#cbd5e1}
  .v12-fase-h b{font:800 .95rem 'Barlow Condensed',sans-serif;text-transform:uppercase}.v12-fase-h span{font-size:.72rem;color:#64748B;font-weight:700}.v12-fase-h em{font-style:normal;font-size:.68rem;color:#64748B}
  .v12-fase-l{display:flex;flex-direction:column;gap:6px;max-height:520px;overflow-y:auto;padding-right:2px}
  .v12-esc{flex:none;width:18px;height:18px;display:inline-grid;place-items:center;overflow:hidden;font-style:normal}.v12-esc>*{max-width:18px !important;max-height:18px !important;width:auto !important;height:auto !important}
  .v12-tie2{padding:6px 8px;display:flex;flex-direction:column;gap:4px}.v12-jg small{display:block;font-size:.62rem;font-weight:800;color:#64748B;text-transform:uppercase;letter-spacing:.04em}.v12-jg span{display:flex;align-items:center;gap:4px;font-size:.76rem;font-weight:700;color:#0F172A;white-space:nowrap}.v12-jg span.eu{color:#15803d}.v12-jg b{font-weight:900;margin:0 2px}.v12-soma{border-top:1px solid #EEF0F4;padding-top:4px;font-size:.7rem;color:#475569}.v12-soma b{color:#15803d}
  .v12-tie{flex:none;border:1px solid #E2E8F0;border-radius:10px;background:#fff;overflow:hidden}.v12-tie.meu{border-color:#16a34a;box-shadow:0 0 0 2px rgba(22,163,74,.15)}
  .v12-tie.vazio{padding:14px;text-align:center;color:#94A3B8;font-size:.78rem;border-style:dashed}
  .v12-cl{display:flex;align-items:center;gap:6px;padding:6px 8px;font-size:.8rem}.v12-cl+.v12-cl{border-top:1px solid #EEF0F4}
  .v12-cl span{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.v12-cl small{font-size:.64rem;color:#94A3B8;font-weight:700}
  .v12-cl b{font-weight:900;min-width:22px;text-align:right}.v12-cl b u.v12-ida{text-decoration:none;font-weight:600;color:#64748B;font-size:.74rem;margin-right:4px}.v12-cl b i{font-style:normal;font-weight:600;color:#64748B;font-size:.7rem}
  .v12-cl.venc{font-weight:800;color:#15803d}.v12-cl.perd{color:#94A3B8}.v12-cl.eu span{text-decoration:underline;text-decoration-color:#16a34a}
  .v12-treino-lim{margin:4px 0 8px;font-size:.78rem;color:#475569;background:#F1F5F9;border-radius:8px;padding:6px 10px}.v12-treino-lim.cheio{background:#FEF2F2;color:#B91C1C}
  .v12-tit{display:flex;align-items:center;gap:8px;font:800 .9rem 'Barlow Condensed',sans-serif;letter-spacing:.08em;text-transform:uppercase;margin:0 0 10px;color:#0F172A}
  .v12-tit::before{content:"";width:4px;height:14px;background:#0F172A;border-radius:2px}
  .v12-tit span{margin-left:auto;font:600 .78rem var(--fonte,Inter,sans-serif);letter-spacing:0;text-transform:none;color:#64748B}
  .v12-bar{height:8px;background:#E3E6EC;border-radius:4px;overflow:hidden;flex:1}.v12-bar i{display:block;height:100%;border-radius:4px}
  .v12-pill{display:inline-block;padding:3px 10px;border-radius:999px;font-size:.72rem;font-weight:800;white-space:nowrap}
  .v12-pill.ok{background:#dcfce7;color:#15803d}.v12-pill.am{background:#ffedd5;color:#9a3412}.v12-pill.bad{background:#fee2e2;color:#b91c1c}.v12-pill.neu{background:#F1F5F9;color:#475569}
  .v12-prom{margin-bottom:14px}.v12-prom-g{display:grid;grid-template-columns:auto 1fr 230px;gap:18px;align-items:center}
  .v12-carta{width:112px;border-radius:14px;padding:10px;color:#fff;background:linear-gradient(160deg,var(--club-c1,#7a1c2e),#1e293b);text-align:center;display:flex;flex-direction:column;gap:2px}
  .v12-carta b{font:900 2.4rem/1 'Barlow Condensed',sans-serif}.v12-carta small{font-weight:700;font-size:.72rem;opacity:.9}.v12-carta i{font-style:normal;font-weight:800;margin-top:4px}
  .v12-meta{margin-bottom:8px}.v12-meta>div:first-child{display:flex;justify-content:space-between;font-size:.82rem;margin-bottom:4px}
  .v12-tl{display:flex;margin-top:8px}.v12-tl div{flex:1;text-align:center;font-size:.72rem;color:#64748B;position:relative;padding-top:16px}
  .v12-tl div::before{content:"";position:absolute;top:3px;left:50%;width:10px;height:10px;border-radius:50%;background:#CBD5E1;transform:translateX(-50%)}
  .v12-tl div.f::before{background:#16a34a}.v12-tl div.a::before{background:#f97316;box-shadow:0 0 0 4px rgba(249,115,22,.2)}
  .v12-prom-st p{margin:8px 0 0;font-size:.78rem;color:#64748B}
  .v12-rea{margin-bottom:14px}.v12-rea-g{display:grid;grid-template-columns:1.5fr 1fr;gap:18px}
  .v12-manch{position:relative;border-radius:12px;background:#0F172A;color:#fff;padding:12px 14px}
  .v12-lida{position:absolute;top:10px;right:10px;border:1px solid rgba(255,255,255,.25);background:rgba(255,255,255,.08);color:#e2e8f0;border-radius:999px;padding:4px 10px;font-size:.72rem;font-weight:800;cursor:pointer}
  .v12-lida:hover{background:rgba(255,255,255,.18);color:#fff}.v12-manch small{font:800 .7rem 'Barlow Condensed',sans-serif;letter-spacing:.12em;color:#93c5fd}
  .v12-manch h3{margin:4px 0 0 !important;font:900 1.35rem/1.05 'Barlow Condensed',sans-serif !important;text-transform:uppercase;color:#fff !important;display:block !important}.v12-manch p{margin:6px 0 0;font-size:.82rem;color:#cbd5e1}
  .v12-reac{display:flex;align-items:center;gap:10px;padding:8px 0;border-bottom:1px solid #EEF0F4}.v12-reac:last-child{border:0}
  .v12-reac .ic{width:34px;height:34px;border-radius:10px;display:grid;place-items:center;background:#F1F5F9;flex:none}
  .v12-reac>div{flex:1}.v12-reac b{display:block;font-size:.86rem}.v12-reac small{color:#64748B;font-size:.74rem}
  .v12-term{display:flex;align-items:center;gap:10px;margin-bottom:10px;font-size:.8rem}.v12-term span{width:70px;color:#64748B}.v12-term b{width:40px;text-align:right}
  .v12-aviso{background:#FFF7ED;border:1px solid #FED7AA;border-radius:10px;padding:8px 10px;font-size:.8rem}
  #v12-fim{position:fixed;inset:0;z-index:9400;background:rgba(15,23,42,.5);display:flex;align-items:center;justify-content:center;padding:16px}
  .v12-fim-box{background:#F3F4F7;border-radius:18px;width:min(1040px,100%);max-height:calc(100vh - 32px);overflow:auto;box-shadow:0 24px 70px rgba(15,23,42,.4);font-family:var(--fonte,Inter,sans-serif);color:#0F172A}
  .v12-fim-top{position:relative;background:#0F172A;color:#fff;padding:16px 20px;border-radius:18px 18px 0 0}.v12-fim-top small{font:800 .74rem 'Barlow Condensed',sans-serif;letter-spacing:.14em;color:#86efac}
  .v12-fim-top h2{margin:2px 0 0 !important;font:900 1.9rem 'Barlow Condensed',sans-serif !important;text-transform:uppercase;color:#fff !important;display:block !important}
  .v12-x{position:absolute;right:14px;top:14px;border:0;background:rgba(255,255,255,.12);color:#fff;width:32px;height:32px;border-radius:50%;font-size:1.1rem;cursor:pointer}
  .v12-fim-corpo{padding:16px 20px 18px}
  .v12-premios{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin-bottom:14px}
  .v12-premio{background:#fff;border:1px solid #E2E8F0;border-radius:14px;padding:12px;text-align:center}.v12-premio span{font-size:1.6rem}
  .v12-premio b{display:block;font:800 1.1rem 'Barlow Condensed',sans-serif;text-transform:uppercase}.v12-premio small{color:#64748B;font-weight:600;font-size:.78rem}
  .v12-fim-g{display:grid;grid-template-columns:1.3fr 1fr;gap:14px}.v12-box{background:#fff;border:1px solid #E2E8F0;border-radius:14px;padding:14px}
  .v12-campo{position:relative;height:250px;border-radius:12px;background:repeating-linear-gradient(90deg,#3f9a46 0 44px,#47a74e 44px 88px);overflow:hidden}
  .v12-campo .j{position:absolute;transform:translate(-50%,-50%);text-align:center;font:700 .7rem var(--fonte,Inter,sans-serif);color:#fff;text-shadow:0 1px 2px rgba(0,0,0,.7);white-space:nowrap}
  .v12-campo .j i{display:block;width:24px;height:24px;border-radius:50%;margin:0 auto 2px;border:2px solid #fff}
  .v12-nota{display:flex;align-items:center;gap:14px}.v12-nota .big{width:78px;height:78px;border-radius:50%;display:grid;place-items:center;font:900 2rem 'Barlow Condensed',sans-serif;flex:none}
  .v12-nota .big.ok{color:#15803d;background:#dcfce7;border:4px solid #86efac}.v12-nota .big.am{color:#9a3412;background:#ffedd5;border:4px solid #fdba74}.v12-nota .big.bad{color:#b91c1c;background:#fee2e2;border:4px solid #fca5a5}
  .v12-nota b{display:block}.v12-nota small{display:block;color:#64748B;font-size:.78rem}
  .v12-ped{display:flex;align-items:center;gap:10px;padding:8px 0;border-bottom:1px solid #EEF0F4}.v12-ped:last-child{border:0}.v12-ped>div{flex:1}.v12-ped b{display:block;font-size:.86rem}.v12-ped small{color:#64748B;font-size:.74rem}
  .v12-ped .av{width:34px;height:34px;border-radius:50%;display:grid;place-items:center;background:var(--club-c1,#7a1c2e);color:#fff;font-weight:800;font-size:.74rem;flex:none}
  .v12-b{border:1px solid #CBD5E1;background:#fff;border-radius:10px;padding:7px 12px;font:700 .8rem var(--fonte,Inter,sans-serif);cursor:pointer;color:#0F172A}.v12-b.ok{background:#16a34a;border-color:#16a34a;color:#fff;padding:9px 18px}
  @media (max-width:860px){.v12-prom-g,.v12-rea-g,.v12-fim-g,.v12-premios{grid-template-columns:1fr}}
  `;
  document.head.appendChild(css);
})();
