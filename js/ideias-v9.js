/* =====================================================================
   FootVR · v4.14 · IDEIAS v9 (protótipo ideias-v9 aprovado: "Todas")
   1. Seleção: painel dos convocados do seu elenco (usa as convocações de data FIFA que o jogo já tem),
      quem está no radar, desfalques, pedir liberação à CBF; moral ao ser chamado e cansaço na volta.
      + Convite da seleção: uma federação pode convidar VOCÊ para treinar a seleção (aceitar/recusar).
   2. Mudança de posição: treinar um jogador numa posição nova pela ficha (barra de adaptação);
      ao chegar a 100% a posição vira secundária de verdade.
   3. Análise de vídeo: depois de cada jogo, os 3 lances que decidiram; a lição escolhida dá +3%
      ao setor no jogo seguinte.
   4. Sócio-torcedor: 3 planos com preço próprio (alimenta a mensalidade que o jogo já usa),
      sócios mês a mês e o que faz ganhar ou perder sócios.
   5. Vida fora de campo: acontecimentos com os jogadores (festa, filho, comercial, folga, briga,
      ação social) com escolhas e efeitos.
   ===================================================================== */
(function(){
  'use strict';
  const E = s => (typeof esc === 'function' ? esc(s) : String(s == null ? '' : s));
  const C = (v, a, b) => Math.max(a, Math.min(b, v));
  const R = v => (typeof dinheiro === 'function' ? dinheiro(Math.round(v)) : Math.round(v));
  const rnd = (a, b) => a + Math.random() * (b - a);
  const pick = a => a[(Math.random() * a.length) | 0];
  const ini = s => String(s || '').split(' ').map(x => x[0]).join('').slice(0, 2).toUpperCase();
  const fx = l => `<span class="at-fx">${l.map(([t, c]) => `<i class="${c || ''}">${E(t)}</i>`).join('')}</span>`;
  const sal = () => { try { if (typeof salvar === 'function') salvar(); } catch (e) {} };
  const mov = (desc, v) => { v = Math.round(v); if (!v) return; const m = meu(); m.caixa += v; try { lancar(desc, v); } catch (e) {} if (S.caixaRef != null) S.caixaRef += v; };
  const mes = i => { try { return dataDia(i ?? S.dia).getMonth(); } catch (e) { return 5; } };
  const MESES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
  const NOMEPOS = { ZAG: 'Zagueiro', LAT: 'Lateral', VOL: 'Volante', MEI: 'Meia', ATA: 'Atacante', GOL: 'Goleiro' };
  const moral = (p, d) => { p.morale = C(Math.round((p.morale ?? 60) + d), 5, 100); };

  /* ===================== 1. SELEÇÃO ===================== */
  const SEL = () => window.FOOTVR_SELECOES;
  function chanceConv(p){
    try {
      const sel = selecaoDoJogador(p), media = (typeof mediaNotas === 'function' && mediaNotas(p)) || 6.5;
      let ch = sel === 'Brasil' ? (p.ovr >= 84 ? .85 : p.ovr >= 80 ? .45 : p.ovr >= 77 ? .12 : 0) : (p.ovr >= 80 ? .8 : p.ovr >= 76 ? .45 : p.ovr >= 72 ? .15 : .03);
      try { if (DADOS_DATAS_FIFA_ESPN.convocadosFrequentes[p.name]) ch = Math.max(ch, .72); } catch (e) {}
      if (media >= 7.2) ch += .15;
      return { sel, ch: C(ch, 0, .97) };
    } catch (e) { return { sel: p.nac || '', ch: 0 }; }
  }
  function proxJanelaFifa(){
    try { const ms = DADOS_DATAS_FIFA_ESPN.janelas.map(j => j.mes), m0 = mes(); const prox = ms.map(m => (m - m0 + 12) % 12).sort((a, b) => a - b).find(d => d >= 0); const mm = (m0 + prox) % 12; return { mes: mm, txt: `${MESES[mm]}${prox === 0 ? ' (este mês)' : ''}` }; } catch (e) { return null; }
  }
  function diaSelecao(){
    const m = meu(); S.conv9 = S.conv9 || { lib: {} };
    (m.players || []).forEach(p => {
      if (p.convocado && p.convocado.jogos > 0 && !p._conv9) { p._conv9 = 1; moral(p, 6); }
      else if (p._conv9 && !(p.convocado && p.convocado.jogos > 0)) { delete p._conv9; p.energy = Math.max(40, (p.energy ?? 100) - (p.convocado === null && p.nac && p.nac !== 'Brasil' ? 15 : 10)); }
    });
    // convite da seleção para você (uma checagem por mês)
    const chave = S.temporada + '-' + mes();
    if (S.conv9.mesChk !== chave) {
      S.conv9.mesChk = chave;
      const Es = SEL() && SEL().estado(); if (!Es || Es.tecnico || S.convite9) return;
      let rep = 60; try { rep = calcularCurriculoTreinador(); } catch (e) {}
      const ch = rep >= 80 ? .3 : rep >= 70 ? .16 : rep >= 60 ? .07 : .02;
      if (Math.random() > ch) return;
      const lim = 66 + (rep - 50) * .8;
      const cand = ['Brasil', 'Argentina', 'Uruguai', 'Colômbia', 'Equador', 'Paraguai', 'Chile', 'Peru', 'Venezuela', 'Bolívia', 'Costa Rica', 'Japão', 'Estados Unidos', 'México', 'Portugal']
        .map(n => { try { return [n, SEL().forcaSelecao(n)]; } catch (e) { return [n, 99]; } }).filter(([n, f]) => f <= lim && (n !== 'Brasil' || rep >= 80)).sort((a, b) => b[1] - a[1]).slice(0, 3);
      if (!cand.length) return;
      const [pais, forca] = pick(cand);
      S.convite9 = { pais, forca: Math.round(forca), dia: S.dia, temp: S.temporada };
      inbox('dir', `Convite: a seleção de ${pais} quer você`, `A federação de ${pais} gostou do seu trabalho e convida você para ser o técnico da seleção, acumulando com o clube. Você passa a fazer as convocações nas datas FIFA. Responda no Início.`, { urgente: true });
      noticia(`Federação de ${pais} sonda ${S.tecnico} para comandar a seleção.`);
    }
  }
  function cartaoConvite(){
    const c = S.convite9; if (!c) return '';
    return `<section class="at-card v9-convite"><div class="at-tit">Convite da seleção<span class="r">acumula com o clube</span></div>
      <div class="v9-conv"><span class="v9-flag">${E(String(c.pais).slice(0, 3).toUpperCase())}</span><div style="flex:1"><b>A seleção de ${E(c.pais)} quer você como técnico</b><div class="at-mudo" style="margin:2px 0 0">Força da seleção: ${c.forca}. Você faz as convocações nas datas FIFA e comanda os jogos dela, sem sair do clube.</div></div></div>
      <button class="at-op" data-v9="convite" data-r="aceitar"><span class="t">Aceitar o cargo</span>${fx([['reputação de técnico de seleção', 'p'], ['jogadores convocados desfalcam o clube', 'n']])}</button>
      <button class="at-op" data-v9="convite" data-r="recusar"><span class="t">Recusar</span>${fx([['foco total no clube', ''], ['diretoria +2', 'p']])}</button></section>`;
  }
  function decidirConvite(r){
    const c = S.convite9; if (!c) return; const Es = SEL() && SEL().estado();
    if (r === 'aceitar' && Es) { Es.tecnico = c.pais; if (SEL() && SEL().reabrirParaTecnico) SEL().reabrirParaTecnico(c.pais); if (SEL() && SEL().marcarPassadosVistos) SEL().marcarPassadosVistos(c.pais); inbox('dir', `Você é o novo técnico da seleção de ${c.pais}`, `Você aceitou o convite e acumula o cargo com o clube. Escalação, tática, convocações e jogos ao vivo ficam na tela Seleção (${c.pais}).`); noticia(`${S.tecnico} aceita o convite e vai comandar a seleção de ${c.pais}.`); }
    else { ajustaClima(0, 2); noticia(`${S.tecnico} recusa a seleção de ${c.pais}: "Meu foco é o ${meu().name}".`); }
    S.convite9 = null; sal(); render();
  }
  function cartaoSelecao(){
    const m = meu(), conv = (m.players || []).filter(p => p.convocado && p.convocado.jogos > 0);
    const radar = (m.players || []).filter(p => !(p.convocado && p.convocado.jogos > 0)).map(p => ({ p, ...chanceConv(p) })).filter(x => x.ch >= .1).sort((a, b) => b.ch - a.ch).slice(0, 4);
    if (!conv.length && !radar.length) return '';
    const jan = proxJanelaFifa(), lib = (S.conv9 && S.conv9.lib) || {};
    const cards = conv.map(p => { const c = p.convocado, ja = lib[p.id] === S.temporada + '-' + mes();
      return `<div class="v9-cv"><div class="v9-h"><span class="v9-flag">${E(String(c.sel).slice(0, 3).toUpperCase())}</span><div style="flex:1"><b>${E(p.name)}</b><small>${E(p.pos)} · ${E(c.sel)}</small></div><span class="at-pill ok">Convocado</span></div>
        <div class="v9-dt"><div class="x"><b>${c.jogos}</b>rodada${c.jogos > 1 ? 's' : ''} fora</div><div><b>+${c.valBonus || 4}%</b>no valor</div><div><b>+6</b>moral</div></div>
        ${ja ? '<div class="at-mudo" style="margin-top:6px">Você já pediu a liberação dele nesta data FIFA.</div>' : `<button class="btn peq" data-v9="liberar" data-pid="${p.id}" style="width:auto;margin-top:8px">Pedir à federação para liberar</button>`}</div>`; }).join('');
    const rad = radar.map(x => `<div class="v8-row"><span class="at-av">${ini(x.p.name)}</span><div style="flex:1"><b>${E(x.p.name)}</b><small>${E(x.p.pos)} · ${x.p.age} anos · ${E(x.sel || '')}</small></div><div style="width:170px"><div class="at-bar"><i style="width:${Math.round(x.ch * 100)}%;background:${x.ch >= .6 ? '#22c55e' : x.ch >= .3 ? '#2563eb' : '#94a3b8'}"></i></div><small class="at-mudo">${Math.round(x.ch * 100)}% de chance na próxima data</small></div></div>`).join('');
    return `<section class="at-card v9-sel"><div class="at-tit">Seleção${conv.length ? ' · convocados do seu elenco' : ''}<span class="r">${jan ? `próxima data FIFA: ${E(jan.txt)}` : ''}</span></div>
      ${conv.length ? `<div class="v9-cvs">${cards}</div>` : ''}
      ${rad ? `<div class="at-sub" style="margin-top:${conv.length ? 12 : 0}px">No radar da seleção</div>${rad}<p class="at-mudo">Força alta, nota média acima de 7,2 e ser chamado com frequência aumentam a chance. Convocado ganha valor e moral, mas desfalca o time e volta cansado.</p>` : ''}</section>`;
  }
  function liberar(pid){
    const m = meu(), p = (m.players || []).find(x => x.id === pid); if (!p || !p.convocado) return;
    S.conv9 = S.conv9 || { lib: {} }; S.conv9.lib = S.conv9.lib || {}; S.conv9.lib[p.id] = S.temporada + '-' + mes();
    if (Math.random() < .4) { const sel = p.convocado.sel; p.convocado = null; delete p._conv9; moral(p, -5); aviso(`A federação liberou ${p.name}. Ele fica, mas chateado por perder a seleção.`); noticia(`${meu().name} consegue a liberação de ${p.name}, que não vai defender ${sel} nesta data FIFA.`); }
    else aviso(`A federação negou a liberação de ${p.name}.`);
    sal(); render();
  }

  /* ===================== 2. MUDANÇA DE POSIÇÃO ===================== */
  const baseDe = p => { try { return (POS_BASE[p.pd] || p.pos); } catch (e) { return p.pos; } };
  const basesDe = p => { const s = new Set([p.pos]); try { (p.pds || []).forEach(x => s.add(POS_BASE[x] || x)); } catch (e) {} return s; };
  const COD = { ZAG: 'ZAG', LAT: 'LD', VOL: 'VOL', MEI: 'MEI', ATA: 'CA' };
  let _fitOrig = null;
  if (typeof fitP === 'function') {
    _fitOrig = fitP;
    fitP = function(slot, p){
      let f = _fitOrig.apply(this, arguments);
      try {
        if (p && p.novaPos && p.pos !== 'GOL') {
          const sPos = (typeof slot === 'object' && slot) ? (slot.pos || slot.rot) : slot, base = (typeof POS_BASE !== 'undefined' && POS_BASE[sPos]) || sPos;
          if (base === p.novaPos.pos && f < .975) f = f + (.975 - f) * C(p.novaPos.prog, 0, 100) / 100;
        }
      } catch (e) {}
      return f;
    };
  }
  const fitBase = (p, pos) => { try { return _fitOrig ? _fitOrig(pos, p) : 1; } catch (e) { return 1; } };
  function taxaPos(p){ const idade = p.age <= 23 ? 1.3 : p.age <= 29 ? 1 : .75; const prof = ((p.per && p.per.gan) || 3) >= 4 ? 1.15 : 1; return 6 * idade * prof; }
  function diaPosicao(jogaram){
    const m = meu();
    (m.players || []).forEach(p => {
      const n = p.novaPos; if (!n) return;
      n.prog = C(n.prog + taxaPos(p) * (jogaram ? 0 : 1) + (jogaram && jogaram.includes(p.id) && n.escalar ? taxaPos(p) : 0), 0, 100);
      if (n.prog >= 100) {
        const cod = n.pos === 'LAT' ? (/E$/.test(p.pd || '') ? 'LE' : 'LD') : COD[n.pos];
        p.pds = Array.isArray(p.pds) && p.pds.length ? p.pds : [p.pd || p.pos]; if (!p.pds.includes(cod)) p.pds.push(cod);
        inbox('jog', `${p.name} está adaptado como ${NOMEPOS[n.pos].toLowerCase()}`, `Depois das semanas de treino, ${p.name} já joga como ${NOMEPOS[n.pos].toLowerCase()} quase como na posição de origem. A posição passa a aparecer como secundária.`);
        delete p.novaPos;
      }
    });
  }
  function blocoPosicao(p){
    if (!p || p.pos === 'GOL') return '';
    const tem = basesDe(p), opcoes = ['ZAG', 'LAT', 'VOL', 'MEI', 'ATA'].filter(x => !tem.has(x)), n = p.novaPos;
    if (n) {
      const f0 = fitBase(p, n.pos), fNow = f0 + (.975 - f0) * n.prog / 100, dias = Math.ceil((100 - n.prog) / taxaPos(p) / (n.escalar ? 1.6 : 1));
      const linha = (rot, f, st) => `<tr><td>${rot}</td><td class="n">${Math.round(p.ovr * f)}</td><td><span class="at-pill ${st[1]}">${st[0]}</span></td></tr>`;
      return `<div class="ffm-card v9-pos"><div class="ffm-tit">Treinando posição nova: ${NOMEPOS[n.pos]}<span class="r">${Math.round(n.prog)}%</span></div>
        <div class="v9-prog"><div class="at-bar" style="height:12px"><i style="width:${n.prog}%;background:#16a34a"></i></div><b>${Math.round(n.prog)}%</b></div>
        <p class="at-mudo" style="margin:4px 0 8px">Faltam cerca de ${dias} rodadas do calendário${n.escalar ? ', jogando ali' : ''}.</p>
        <table class="v8-t"><tr><th>Etapa</th><th>Força como ${NOMEPOS[n.pos].toLowerCase()}</th><th>Situação</th></tr>${linha('Começo', f0, ['Improvisado', 'bad'])}${linha(`Agora (${Math.round(n.prog)}%)`, fNow, ['Aprendendo', ''])}${linha('Adaptado', .975, ['Natural', 'ok'])}</table>
        <div class="v8-bt"><button class="btn peq" data-v9="posesc" data-pid="${p.id}">${n.escalar ? '✓ ' : ''}Escalar ali nos jogos (adapta mais rápido)</button><button class="btn peq" data-v9="poscancel" data-pid="${p.id}">Parar o treino</button></div></div>`;
    }
    if (!opcoes.length) return '';
    return `<div class="ffm-card v9-pos"><div class="ffm-tit">Treinar posição nova<span class="r">hoje: ${E((p.pds || [p.pd || p.pos]).join(', '))}</span></div>
      <p class="at-mudo" style="margin:0 0 8px">Escolha uma posição: em algumas semanas ele passa a jogar ali quase como na de origem. Jovens e jogadores dedicados aprendem mais rápido.</p>
      <div class="v8-bt">${opcoes.map(x => `<button class="btn peq" data-v9="posnova" data-pid="${p.id}" data-pos="${x}">${NOMEPOS[x]} (hoje ${Math.round(p.ovr * fitBase(p, x))})</button>`).join('')}</div></div>`;
  }

  /* ===================== 3. ANÁLISE DE VÍDEO ===================== */
  const LICOES = { def: ['Treinar a linha defensiva', ['ZAG', 'LAT', 'VOL']], aer: ['Treinar a bola aérea', ['ZAG', 'GOL', 'VOL']], bp: ['Treinar a defesa de bola parada', ['ZAG', 'GOL', 'VOL', 'LAT']], trans: ['Treinar a recomposição', ['VOL', 'MEI', 'LAT']], fin: ['Treinar finalização', ['ATA', 'MEI']] };
  function analisar(){
    const pt = live.meu, k = live.k, o = k === 'h' ? 'a' : 'h', m = meu();
    const tO = S.teams[pt.lados[o].tid], tU = S.teams[pt.lados[k].tid];
    const nome = (t, id) => { try { const p = jog(t, id); return p ? p.name : ''; } catch (e) { return ''; } };
    const lances = [];
    pt.gols.filter(g => g.t === o).slice(0, 2).forEach(g => {
      const f = g.forma || '', tipo = /escanteio|falta/.test(f) ? 'bp' : f === 'cabeca' ? 'aer' : f === 'penalti' ? 'def' : f === 'contra' || f === 'contraataque' ? 'trans' : 'def';
      const quem = nome(tO, g.pid), zags = (pt.lados[k].campo || []).filter(Boolean).map(id => jog(tU, id)).filter(p => p && /ZAG|LAT|VOL/.test(p.pos)), culpado = zags.length ? pick(zags).name : 'a defesa';
      const txt = { bp: `Gol de bola parada do ${tO.short}: ninguém acompanhou ${quem} na área.`, aer: `${quem} ganhou pelo alto: ${culpado} chegou atrasado no cabeceio.`, trans: `Contra-ataque: o time perdeu a bola com muita gente à frente e ${culpado} ficou sozinho.`, def: `A linha não subiu junto: ${culpado} ficou parado e deu condição para ${quem}.` }[tipo];
      lances.push({ min: g.min, t: 'Gol sofrido', d: txt, tipo, tag: { bp: 'Bola parada', aer: 'Bola aérea', trans: 'Transição', def: 'Linha defensiva' }[tipo], ruim: true });
    });
    const st = pt.st[k], golsU = pt.gols.filter(g => g.t === k).length;
    if (st && st.xg - golsU >= .6) {
      const ch = pt.lances.filter(l => l.tipo === 'chance' && (l.txt || '').startsWith(tU.short + ':')).concat(pt.lances.filter(l => l.tipo === 'chance')).find(Boolean);
      lances.push({ min: ch ? ch.min : 30, t: 'Chances perdidas', d: `O time criou ${st.xg.toFixed(1).replace('.', ',')} de gols esperados e fez ${golsU}. Faltou capricho na finalização.`, tipo: 'fin', tag: 'Finalização', ruim: true });
    }
    if (lances.length < 3) pt.gols.filter(g => g.t === k).slice(0, 3 - lances.length).forEach(g => lances.push({ min: g.min, t: 'Gol marcado', d: `${nome(tU, g.pid)} marcou${g.ast ? ` depois de passe de ${nome(tU, g.ast)}` : ''}. Jogada para repetir.`, tipo: null, tag: 'Acerto', ruim: false }));
    if (lances.length < 3) pt.lances.filter(l => l.tipo === 'chance' && !(l.txt || '').startsWith(tU.short + ':') && !lances.some(x => x.min === l.min)).slice(-(3 - lances.length)).forEach(l => lances.push({ min: l.min || 0, t: 'Chance do rival', d: String(l.txt || '').replace(/^[A-Z]{2,4}: /, '') + ' O rival chegou livre: a marcação na entrada da área falhou.', tipo: 'def', tag: 'Marcação', ruim: true }));
    const mn = x => { const s = String(x.min); return s.includes('+') ? s.split('+').reduce((a, b) => a + Number(b) / 100, 0) : Number(s) || 0; }; lances.sort((a, b) => mn(a) - mn(b));
    const rr = (live.res || []).find(x => x.h === S.user || x.a === S.user);
    S.video9 = { dia: S.dia, temp: S.temporada, placar: rr ? `${S.teams[rr.h].name} ${rr.gh} x ${rr.ga} ${S.teams[rr.a].name}` : '', lances: lances.slice(0, 3), sel: 0, licao: null };
  }
  function svgLance(l){
    const pitch = '<rect width="560" height="230" fill="#2a7d36"/><g stroke="rgba(255,255,255,.55)" stroke-width="2" fill="none"><rect x="10" y="10" width="540" height="210"/><rect x="460" y="55" width="90" height="120"/><line x1="280" y1="10" x2="280" y2="220"/></g>';
    const v = (x, y) => `<circle cx="${x}" cy="${y}" r="9" fill="#7a1c2e" stroke="#fff" stroke-width="2"/>`, a = (x, y) => `<circle cx="${x}" cy="${y}" r="9" fill="#1e3a8a" stroke="#fff" stroke-width="2"/>`;
    const err = (x, y) => `<circle cx="${x}" cy="${y}" r="22" fill="none" stroke="#ef4444" stroke-width="3" stroke-dasharray="5 4"/>`;
    const seta = (x1, y1, x2, y2, c) => `<path d="M${x1} ${y1} L${x2} ${y2}" stroke="${c || '#facc15'}" stroke-width="2.5" stroke-dasharray="6 4" fill="none"/>`;
    const T = { def: v(400, 130) + v(390, 80) + a(450, 95) + a(370, 110) + err(400, 130) + seta(370, 110, 470, 115), aer: v(480, 110) + v(470, 140) + a(490, 100) + err(470, 140) + seta(552, 15, 488, 102), bp: v(470, 90) + v(490, 140) + a(495, 115) + a(475, 160) + err(495, 115) + seta(552, 218, 497, 118), trans: v(250, 60) + v(330, 70) + a(300, 140) + a(420, 150) + err(330, 140) + seta(300, 140, 470, 120), fin: a(480, 120) + v(495, 100) + seta(480, 120, 545, 70, '#fff') + err(480, 120), null: a(470, 120) + a(420, 90) + v(480, 100) + seta(420, 90, 470, 118, '#fff') };
    return `<svg viewBox="0 0 560 230">${pitch}${T[l.tipo] || T.null}</svg>`;
  }
  function cartaoVideo(){
    const v = S.video9; if (!v || v.temp !== S.temporada || !v.lances.length) return '';
    const l = v.lances[v.sel] || v.lances[0];
    const opcoes = [...new Set(v.lances.filter(x => x.tipo).map(x => x.tipo))].concat(['def', 'fin']).filter((x, i, a) => a.indexOf(x) === i).slice(0, 3);
    return `<section class="at-card v9-video"><div class="at-tit">Análise de vídeo · ${E(v.placar)}<span class="r">analista de desempenho</span></div>
      <div class="at-g2"><div><div class="v9-vid"><span class="tag">LANCE ${v.sel + 1} DE ${v.lances.length}</span><span class="min">${l.min}'</span>${svgLance(l)}</div><p style="margin:8px 0 0;font-size:.88rem"><b>${E(l.t)}:</b> ${E(l.d)}</p></div>
      <div><div class="at-sub">Os lances que decidiram</div>${v.lances.map((x, i) => `<button class="v9-ln ${i === v.sel ? 'on' : ''}" data-v9="vidsel" data-i="${i}"><span class="m">${x.min}'</span><span style="flex:1;text-align:left"><b>${E(x.t)}</b><small>${E(x.tag)}</small></span><span class="at-pill ${x.ruim ? 'bad' : 'ok'}">${E(x.tag)}</span></button>`).join('')}
        <div class="at-sub" style="margin-top:10px">Lição para a semana</div>
        ${v.licao ? `<p class="at-mudo" style="margin:0"><b>Escolhida:</b> ${E(LICOES[v.licao][0])}. Vale +3% para ${LICOES[v.licao][1].join(', ')} no próximo jogo.</p>` : opcoes.map(x => `<button class="at-op" data-v9="licao" data-k="${x}"><span class="t">${E(LICOES[x][0])}</span>${fx([[`+3% para ${LICOES[x][1].join(', ')} no próximo jogo`, 'p']])}</button>`).join('')}</div></div></section>`;
  }

  /* ===================== 4. SÓCIO-TORCEDOR ===================== */
  const PLANOS = [['Básico', 'Guerreiro', 30, .46, ['Prioridade na compra de ingresso', '10% de desconto na loja'], [10, 80]], ['Mais vendido', 'Tricolor', 70, .44, ['Ingresso grátis nos jogos do Brasileirão', 'Camisa no aniversário'], [40, 160]], ['Premium', 'Eterno', 180, .10, ['Todos os jogos, inclusive copas', 'Visita ao CT e encontro com o elenco'], [100, 400]]];
  const r5 = v => Math.max(5, Math.round(v / 5) * 5);
  // os planos seguem a mensalidade da bilheteria (se ela mudar lá, os preços acompanham)
  function soc(){
    if (!S.soc9) S.soc9 = { p: PLANOS.map(x => x[2]), hist: [], ult: null, canc: 0, ultMens: null };
    const s = S.soc9, alvo = S.bilheteria && S.bilheteria.mensalidade;
    // Só reescala se a mensalidade da bilheteria tiver mudado externamente (nunca sobrescreve os sliders dos planos)
    if (alvo && s.ultMens !== alvo && Math.abs(precoMedioDe(s.p) - alvo) > 3) {
      const f = alvo / Math.max(1, precoMedioDe(s.p));
      s.p = s.p.map(v => r5(v * f));
      s.ultMens = alvo;
    }
    return s;
  }
  function partesDe(pp){ const esc_ = pp.reduce((a, v) => a + v, 0) / PLANOS.reduce((a, x) => a + x[2], 0); let w = PLANOS.map((x, i) => x[3] * Math.pow(x[2] * esc_ / Math.max(5, pp[i]), 1.4)); const t = w.reduce((a, b) => a + b, 0); return w.map(x => x / t); }
  function precoMedioDe(pp){ return partesDe(pp).reduce((a, x, i) => a + x * pp[i], 0); }
  function partes(){ return partesDe(S.soc9 ? S.soc9.p : PLANOS.map(x => x[2])); }
  function precoMedio(){ return precoMedioDe(S.soc9 ? S.soc9.p : PLANOS.map(x => x[2])); }
  function aplicarPlanos(){
    if (!S.bilheteria) return;
    const novaMens = C(Math.round(precoMedio()), 10, 250);
    S.bilheteria.mensalidade = novaMens;
    if (S.soc9) S.soc9.ultMens = novaMens;
  }
  function diaSocios(){
    if (!S.bilheteria) return; const s = soc(), ms = mes(), tot = S.bilheteria.socios || 0;
    if (!s.hist.length || s.hist[s.hist.length - 1][0] !== ms) { if (s.hist.length) { const ant = s.hist[s.hist.length - 1][1]; s.canc = Math.max(0, Math.round((ant - tot) > 0 ? ant - tot : tot * .012)); s.delta = tot - ant; } s.hist.push([ms, tot]); s.hist = s.hist.slice(-6); }
  }
  function cartaoSocios(){
    const bil = S.bilheteria; if (!bil) return ''; const s = soc(), pa = partes(), tot = bil.socios || 0;
    const renda = Math.round(tot * bil.mensalidade / 1000), cap = bil.cap || 50000;
    const hist = s.hist.length ? s.hist : [[mes(), tot]], mx = Math.max(...hist.map(x => x[1])), mn = Math.min(...hist.map(x => x[1])) * .9;
    const planos = PLANOS.map((x, i) => `<div class="v9-pl ${i === 1 ? 'dest' : ''}"><span class="at-pill ${i === 1 ? 'ok' : i === 2 ? 'az' : ''}">${x[0]}</span><h3>${x[1]}</h3><div class="pr">R$ ${s.p[i]}<small>/mês</small></div><ul>${x[4].map(b => `<li>${b}</li>`).join('')}</ul>
      <div class="v9-sl"><span class="at-mudo" style="margin:0">Preço</span><input type="range" min="5" max="${Math.max(r5(s.p[i] * 2.5), x[5][1] / 2)}" step="5" value="${s.p[i]}" data-v9plano="${i}"></div><div class="at-mudo" style="margin:4px 0 0">${Math.round(tot * pa[i]).toLocaleString('pt-BR')} sócios</div></div>`).join('');
    return `<section class="at-card v9-soc"><div class="at-tit">Sócio-torcedor · planos<span class="r">o preço médio vira a mensalidade usada na bilheteria</span></div>
      <div class="at-kpi"><div><span>Sócios ativos</span><b>${tot.toLocaleString('pt-BR')}</b>${s.delta ? `<em class="${s.delta >= 0 ? 'up' : 'dn'}">${s.delta >= 0 ? '▲' : '▼'} ${Math.abs(s.delta).toLocaleString('pt-BR')} no mês</em>` : ''}</div><div><span>Renda por mês</span><b>${R(renda)}</b></div><div><span>Sócios / capacidade</span><b>${Math.round(tot / cap * 100)}%</b></div><div><span>Mensalidade média</span><b>R$ ${bil.mensalidade}</b></div></div>
      <div class="v9-pls">${planos}</div>
      <div class="at-g2" style="margin-top:12px"><div><div class="at-sub">Sócios mês a mês</div><div class="v9-chart">${hist.map(([m_, v]) => `<div style="height:${Math.round((v - mn) / Math.max(1, mx - mn) * 80 + 20)}%"><span>${Math.round(v / 1000)}k</span><em>${MESES[m_]}</em></div>`).join('')}</div></div>
      <div><div class="at-sub">O que mexe com os sócios</div><div class="v8-row"><div style="flex:1">Vitória</div><span class="at-pill ok">+180 a +520</span></div><div class="v8-row"><div style="flex:1">Derrota</div><span class="at-pill bad">−150 a −420</span></div><div class="v8-row"><div style="flex:1">Preço médio alto (mensalidade acima de R$ 65)</div><span class="at-pill bad">cancelamentos todo mês</span></div><div class="v8-row"><div style="flex:1">Plano mais barato atrai mais gente, o caro rende mais por sócio</div><span class="at-pill">equilíbrio</span></div></div></div></section>`;
  }

  /* ===================== 5. VIDA FORA DE CAMPO ===================== */
  const EV = {
    festa: { ic: '🎉', n: 2, tit: ps => 'Festa vazada nas redes', txt: ps => `${ps[0].name} e ${ps[1].name} apareceram em vídeo numa festa de madrugada, antes do próximo jogo. O vídeo passou de 1 milhão de visualizações.`,
      op: [['multar', 'Multar os dois e falar com a imprensa', [['diretoria +3', 'p'], ['moral dos dois −8', 'n']]], ['vest', 'Resolver só no vestiário', [['vestiário +2', 'p'], ['torcida −3', 'n']]], ['barrar', 'Barrar do próximo jogo', [['torcida +4', 'p'], ['os dois ficam fora 1 jogo', 'n']]]] },
    pai: { ic: '👶', n: 1, tit: ps => `${ps[0].name} vai ser pai`, txt: ps => `O filho deve nascer na semana do próximo jogo. ${ps[0].name} pede para ser liberado.`,
      op: [['liberar', 'Liberar', [['moral +10', 'p'], ['vestiário +2', 'p'], ['fora do próximo jogo', 'n']]], ['jogar', 'Pedir para jogar', [['moral −12', 'n'], ['joga', '']]]] },
    comercial: { ic: '📺', n: 1, tit: ps => `${ps[0].name} recebeu convite para um comercial`, txt: ps => `Uma marca quer ${ps[0].name} numa campanha. Parte do cachê fica com o clube, mas são dois dias de gravação.`,
      op: [['aceitar', 'Autorizar', [['+R$ 300 mil para o clube', 'p'], ['moral +3', 'p'], ['energia −10', 'n']]], ['recusar', 'Não autorizar', [['moral −4', 'n']]]] },
    folga: { ic: '🏖', n: 1, tit: ps => `${ps[0].name} pede uma folga`, txt: ps => `${ps[0].name} diz que está esgotado e pede dois dias de folga para descansar com a família.`,
      op: [['dar', 'Dar a folga', [['moral +5', 'p'], ['energia +15', 'p'], ['vestiário: "por que ele?" −1', 'n']]], ['negar', 'Negar', [['moral −6', 'n']]]] },
    briga: { ic: '💢', n: 1, tit: ps => `${ps[0].name} discutiu com um torcedor`, txt: ps => `Um vídeo mostra ${ps[0].name} batendo boca com um torcedor na saída do treino. A torcida cobra uma posição do clube.`,
      op: [['multar', 'Multar e pedir desculpas públicas', [['torcida +2', 'p'], ['moral −6', 'n']]], ['defender', 'Defender o jogador', [['moral +4', 'p'], ['torcida −4', 'n']]]] },
    social: { ic: '🤝', n: 1, tit: ps => `${ps[0].name} quer fazer uma ação social`, txt: ps => `${ps[0].name} quer levar o elenco para uma visita a um hospital infantil e pede apoio do clube.`,
      op: [['apoiar', 'Apoiar e divulgar', [['torcida +3', 'p'], ['moral +4', 'p'], ['custo R$ 100 mil', 'n']]], ['so', 'Deixar ele ir sozinho', [['moral +1', 'p']]]] },
  };
  function vida(){ if (!S.vida9) S.vida9 = { pend: [], hist: [] }; return S.vida9; }
  function diaVida(){
    const v = vida(), m = meu();
    v.pend = v.pend.filter(e => { if (S.dia - e.dia > 12) { v.hist.unshift({ t: `${e.tit} (sem resposta)`, s: 'O caso esfriou sozinho. Moral −3.', ini: e.ini }); (e.pids || []).forEach(id => { const p = jog(m, id); if (p) moral(p, -3); }); return false; } return true; });
    if (v.pend.length >= 2 || Math.random() > .2) return;
    const tipo = pick(Object.keys(EV)), def = EV[tipo];
    const peso = p => { const leal = (p.per && p.per.leal) || 3; return tipo === 'festa' || tipo === 'briga' ? (leal >= 4 ? .3 : 1) * (p.age <= 27 ? 1.4 : .8) : 1; };
    const pool = (m.players || []).filter(p => !(p.lesao > 0)).flatMap(p => Array(Math.max(1, Math.round(peso(p) * 3))).fill(p));
    const ps = []; while (ps.length < def.n && pool.length) { const p = pick(pool); if (!ps.includes(p)) ps.push(p); if (ps.length < def.n && new Set(pool).size <= ps.length) break; }
    if (ps.length < def.n) return;
    const e = { id: 'v' + Date.now(), tipo, pids: ps.map(p => p.id), dia: S.dia, tit: def.tit(ps), txt: def.txt(ps), ini: ini(ps[0].name) };
    v.pend.push(e);
    inbox(tipo === 'festa' || tipo === 'briga' ? 'imp' : 'jog', e.tit, `${e.txt} Escolha abaixo o que fazer (ou no Início).`, { vida9: e.id });
  }
  function decidirVida(id, r){
    const v = vida(), e = v.pend.find(x => x.id === id); if (!e) return; const m = meu(), ps = e.pids.map(x => jog(m, x)).filter(Boolean); if (!ps.length) { v.pend = v.pend.filter(x => x !== e); render(); return; }
    const todos = d => (m.players || []).forEach(p => { if (!ps.includes(p)) moral(p, d); });
    let s = '';
    const K = e.tipo + ':' + r;
    if (K === 'festa:multar') { ajustaClima(0, 3); ps.forEach(p => moral(p, -8)); s = 'Você multou os dois. Diretoria +3, moral dos dois −8.'; }
    else if (K === 'festa:vest') { todos(2); ajustaClima(-3, 0); s = 'Resolvido no vestiário. Elenco +2, torcida −3.'; }
    else if (K === 'festa:barrar') { ajustaClima(4, 0); ps.forEach(p => { p.susp = Math.max(p.susp || 0, 1); moral(p, -5); }); s = 'Os dois ficam fora do próximo jogo. Torcida +4.'; }
    else if (K === 'pai:liberar') { moral(ps[0], 10); todos(1); ps[0].susp = Math.max(ps[0].susp || 0, 1); s = 'Você liberou. Moral +10, fica fora do próximo jogo.'; }
    else if (K === 'pai:jogar') { moral(ps[0], -12); s = 'Ele joga, mas ficou magoado. Moral −12.'; }
    else if (K === 'comercial:aceitar') { mov(`Comercial: ${ps[0].name}`, 300); moral(ps[0], 3); ps[0].energy = Math.max(30, (ps[0].energy ?? 100) - 10); s = 'Comercial autorizado: +R$ 300 mil para o clube.'; }
    else if (K === 'comercial:recusar') { moral(ps[0], -4); s = 'Você não autorizou. Moral −4.'; }
    else if (K === 'folga:dar') { moral(ps[0], 5); ps[0].energy = Math.min(100, (ps[0].energy ?? 80) + 15); todos(-1); s = 'Folga dada. Moral +5, energia +15.'; }
    else if (K === 'folga:negar') { moral(ps[0], -6); s = 'Folga negada. Moral −6.'; }
    else if (K === 'briga:multar') { ajustaClima(2, 0); moral(ps[0], -6); s = 'Multa e pedido de desculpas. Torcida +2, moral −6.'; }
    else if (K === 'briga:defender') { ajustaClima(-4, 0); moral(ps[0], 4); s = 'Você defendeu o jogador. Moral +4, torcida −4.'; }
    else if (K === 'social:apoiar') { ajustaClima(3, 0); mov('Ação social do elenco', -100); ps.forEach(p => moral(p, 4)); todos(1); s = 'Ação social apoiada. Torcida +3, elenco feliz.'; }
    else if (K === 'social:so') { moral(ps[0], 1); s = 'Ele foi sozinho. Moral +1.'; }
    v.hist.unshift({ t: e.tit, s, ini: e.ini, id: e.id, tipo: e.tipo, r, pids: e.pids }); v.hist = v.hist.slice(0, 6);
    v.pend = v.pend.filter(x => x !== e); sal(); render();
  }
  function renderizarVidaInbox(e, h, sel) {
    const m = meu();
    const tipo = (e && e.tipo) || (h && h.tipo) || (
      /pai/i.test(sel.titulo) ? 'pai' :
      /festa/i.test(sel.titulo) ? 'festa' :
      /comercial/i.test(sel.titulo) ? 'comercial' :
      /folga/i.test(sel.titulo) ? 'folga' :
      /torcedor|discutiu/i.test(sel.titulo) ? 'briga' : 'social'
    );
    const pids = (e && e.pids) || (h && h.pids) || [];
    let ps = pids.map(id => jog(m, id)).filter(Boolean);
    if (!ps.length && m && m.players) {
      const ach = m.players.find(x => sel.titulo && sel.titulo.toLowerCase().includes(x.name.toLowerCase()));
      if (ach) ps = [ach];
    }
    const p0 = ps[0], p1 = ps[1];
    const nome0 = p0 ? p0.name : (sel.titulo || 'Atleta').split(' ')[0];
    const nome1 = p1 ? p1.name : 'companheiro';
    const proxDia = S.calendario && S.calendario[S.dia];
    const proxJ = proxDia && typeof jogosDoDia === 'function' ? jogosDoDia(proxDia).find(x => x && (x.h === S.user || x.a === S.user)) : null;
    const opp = proxJ && S.teams ? S.teams[proxJ.h === S.user ? proxJ.a : proxJ.h] : null;
    const proxTxt = opp ? `${opp.name} (${proxJ.h === S.user ? 'em casa' : 'fora'})` : 'próxima partida oficial';
    const tit = p0 && m.lineup && m.lineup.includes(p0.id);

    const NARR = {
      pai: {
        tag: '👶 LICENÇA-PATERNIDADE · BASTIDORES DO ELENCO',
        cor: '#0ea5e9',
        fala: `"Professor, minha esposa está prevista para entrar em trabalho de parto nos próximos dias, bem na semana do jogo contra o ${opp ? opp.name : 'próximo adversário'}. Sei da importância da partida, mas não queria perder o nascimento do meu filho por nada. O senhor me libera?"`,
        contexto: `O departamento de futebol informou que ${nome0} treinou normalmente hoje, mas está visivelmente ansioso. ${tit ? 'Como titular absoluto, sua ausência exigirá ajuste na escalação.' : 'Ele faz parte da rotação do elenco.'} O vestiário observa de perto a postura humana da comissão técnica.`,
        pos: h && h.r === 'jogar'
          ? `Você pediu que ${nome0} permanecesse concentrado para enfrentar o ${opp ? opp.name : 'adversário'}. Ele aceitou de forma profissional, mas saiu cabisbaixo da sala e o clima com o atleta esfriou.`
          : `Você autorizou a licença-paternidade imediatamente. ${nome0} agradeceu emocionado, o vestiário elogiou o gesto humano da comissão técnica e o clube publicou uma nota desejando saúde à família.`
      },
      festa: {
        tag: '🚨 INDISCIPLINA · REPERCUSSÃO NA IMPRENSA',
        cor: '#dc2626',
        fala: `"Chefe, foi um aniversário de família que acabou se estendendo além da conta. Sabemos que erramos no horário antes de semana de jogo e vamos acatar o que o senhor decidir."`,
        contexto: `Imagens de ${nome0} e ${nome1} na madrugada viralizaram nas redes sociais e já renderam cobranças de torcidas organizadas e telefonemas da diretoria exigindo posicionamento firme antes do duelo contra o ${opp ? opp.name : 'próximo rival'}.`,
        pos: h ? `Decisão registrada pela diretoria e comunicada ao elenco: ${h.s}` : ''
      },
      comercial: {
        tag: '📺 MARKETING & DIREITOS DE IMAGEM',
        cor: '#8b5cf6',
        fala: `"Professor, recebi um convite de uma grande marca nacional para gravar uma campanha nesta semana. Parte do cachê entra direto no caixa do clube, mas precisaria de dois turnos livres no CT."`,
        contexto: `O departamento comercial confirmou que o repasse de R$ 300 mil ajuda no fluxo de caixa, porém a fisiologia alerta que a agenda de gravações derruba a energia física do atleta em ~10% antes do jogo contra o ${opp ? opp.name : 'adversário'}.`,
        pos: h ? `Retorno oficial enviado ao departamento comercial: ${h.s}` : ''
      },
      folga: {
        tag: '🔋 DESGASTE FÍSICO & GESTÃO DE PESSOAS',
        cor: '#f59e0b',
        fala: `"Treinador, sendo bem sincero com o senhor: estou sentindo o peso da sequência de jogos e viagens. Dois dias em casa com a família me devolveriam 100% inteiro para o resto do mês."`,
        contexto: `O monitoramento físico mostra ${nome0} com ${p0 ? Math.round(p0.energy ?? 80) : 70}% de energia. Liberá-lo acelera muito a recuperação, mas alguns colegas mais desgastados podem questionar privilégios no vestiário.`,
        pos: h ? `Posicionamento comunicado ao atleta e à preparação física: ${h.s}` : ''
      },
      briga: {
        tag: '💢 CRISE DE IMAGEM · SAÍDA DO CT',
        cor: '#ef4444',
        fala: `"Eu sei que não deveria ter respondido, professor, mas o cara passou do limite e ofendeu a minha família na frente de todo mundo na saída do treino."`,
        contexto: `O vídeo da discussão já circula nos principais portais esportivos. A torcida está dividida e espera um posicionamento oficial do ${m ? m.name : 'clube'} ainda hoje.`,
        pos: h ? `Nota oficial definida pela comissão técnica: ${h.s}` : ''
      },
      social: {
        tag: '🤝 RESPONSABILIDADE SOCIAL & IMAGEM DO CLUBE',
        cor: '#16a34a',
        fala: `"Professor, estamos organizando uma visita a um hospital infantil da cidade com parte do elenco. Se o clube entrar junto com a logística e os kits oficiais, vai ser um dia inesquecível para as crianças."`,
        contexto: `A assessoria de imprensa destaca que a ação gera enorme repercussão positiva com a torcida e fortalece a união interna do grupo, com custo operacional de R$ 100 mil.`,
        pos: h ? `Ação encaminhada com o departamento social: ${h.s}` : ''
      }
    };
    const info = NARR[tipo] || NARR.pai;
    const cardAtleta = ps.length ? `<div class="v9-in-jogs">${ps.map(p => {
      const cam = typeof camisa === 'function' ? camisa(m, p.num, 38) : `<span class="at-av">${E(ini(p.name))}</span>`;
      const papel = m.lineup && m.lineup.includes(p.id) ? 'Titular' : (p.papel || 'Rotação');
      return `<div class="v9-in-jog">
        ${cam}
        <div style="flex:1;min-width:0">
          <b>${E(p.name)}</b>
          <small>${E(p.pos)} · ${p.age} anos · OVR ${p.ovr} · ${papel}</small>
        </div>
        <div class="v9-in-st">
          <span>Moral <b>${Math.round(p.morale ?? 70)}</b></span>
          <span>Energia <b>${Math.round(p.energy ?? 80)}%</b></span>
        </div>
      </div>`;
    }).join('')}</div>` : '';

    const acoes = e
      ? `<div class="v9-in-ops">
          <div class="v9-in-lbl">SUA DECISÃO COMO TÉCNICO</div>
          ${EV[e.tipo].op.map(([k, t, l]) => `<button class="at-op v9-in-btn" data-v9="vida" data-id="${e.id}" data-r="${k}"><span class="t">${E(t)}</span>${fx(l)}</button>`).join('')}
        </div>`
      : `<div class="v9-in-res">
          <div class="v9-in-res-hd"><span>✅ DECISÃO TOMADA PELO TÉCNICO</span><span class="v9-in-pill">${E(h.s)}</span></div>
          <p>${E(info.pos || h.s)}</p>
        </div>`;

    return `<div class="v9-vida-msg v9-in-wrap">
      <div class="v9-in-meta">
        <span class="v9-in-tag" style="background:${info.cor}18;color:${info.cor};border-color:${info.cor}44">${info.tag}</span>
        <span class="v9-in-prox">📅 Próximo jogo: <b>${E(proxTxt)}</b></span>
      </div>
      ${cardAtleta}
      <blockquote class="v9-in-quote" style="border-left-color:${info.cor}">
        <small>💬 Fala de ${E(nome0)} na sua sala:</small>
        <p>${E(info.fala)}</p>
      </blockquote>
      <div class="v9-in-ctx">
        <b>📋 Relatório do Departamento de Futebol</b>
        <p>${E(info.contexto)}</p>
      </div>
      ${acoes}
    </div>`;
  }
  function cartaoVida(){
    const v = vida(); if (!v.pend.length && !v.hist.length) return '';
    const pend = v.pend.map(e => { const d = EV[e.tipo]; return `<div class="v9-ev"><div class="ic">${d.ic}</div><div style="flex:1"><h3>${E(e.tit)}</h3><div class="at-mudo" style="margin:2px 0 4px">${E(e.txt)}</div>${d.op.map(([k, t, l]) => `<button class="at-op" data-v9="vida" data-id="${e.id}" data-r="${k}"><span class="t">${E(t)}</span>${fx(l)}</button>`).join('')}</div></div>`; }).join('');
    const hist = v.hist.slice(0, 4).map(h => `<div class="v8-row"><span class="at-av">${E(h.ini)}</span><div style="flex:1"><b>${E(h.t)}</b><small>${E(h.s)}</small></div></div>`).join('');
    return `<section class="at-card v9-vida"><div class="at-tit">Vida fora de campo<span class="r">${v.pend.length ? v.pend.length + ' para decidir' : 'nada pendente'}</span></div><div class="${pend && hist ? 'at-g2' : ''}">${pend ? `<div>${pend}</div>` : ''}${hist ? `<div><div class="at-sub">Últimos acontecimentos</div>${hist}<p class="at-mudo">Acontece de vez em quando. Jogador leal ao clube se mete menos em confusão.</p></div>` : ''}</div></section>`;
  }

  /* ===================== ganchos ===================== */
  if (typeof logDia === 'function') {
    const _ld = logDia;
    logDia = function(rotulo){
      const r = _ld.apply(this, arguments);
      try { if (rotulo !== 'amistoso') { diaSelecao(); diaPosicao(null); diaSocios(); diaVida(); } } catch (e) { console.warn('v9 dia', e); }
      return r;
    };
  }
  if (typeof posResultadoUsuario === 'function') {
    const _pr = posResultadoUsuario;
    posResultadoUsuario = function(){
      const r0 = _pr.apply(this, arguments);
      try {
        if (!live || live.amistoso || !live.meu) return r0;
        const chv = S.temporada + ':' + JSON.stringify(live.d ?? S.dia); if (window.FV_V9_POS === chv) return r0; window.FV_V9_POS = chv;
        analisar(); diaPosicao([...(live.meu.lados[live.k].jogaram || [])].filter(Boolean));
      } catch (e) { console.warn('v9 pos', e); }
      return r0;
    };
  }
  // lição do vídeo vale no jogo seguinte
  if (typeof minuto === 'function') {
    const _mn = minuto;
    minuto = function(pt){
      const r = _mn.apply(this, arguments);
      try {
        const v = S.video9;
        if (pt && pt.lados && v && v.licao && !v.usada && (pt.h === S.user || pt.a === S.user) && live && !live.amistoso && S.dia > v.dia && !pt._v9lic) {
          pt._v9lic = 1; v.usada = true; const k = pt.h === S.user ? 'h' : 'a', L = pt.lados[k], t = S.teams[L.tid]; L.forma = L.forma || {};
          (L.campo || []).filter(Boolean).forEach(id => { const p = jog(t, id); if (p && LICOES[v.licao][1].includes(p.pos)) L.forma[id] = (L.forma[id] || 0) + 2.5; });
          lance(pt, 'info', `🎬 A lição do vídeo foi treinada a semana toda: ${LICOES[v.licao][0].replace('Treinar ', '').toLowerCase()} (+3% para ${LICOES[v.licao][1].join(', ')}).`);
        }
      } catch (e) {}
      return r;
    };
  }
  document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('[data-v9]'); if (!b || !S) return;
    const a = b.dataset.v9; e.preventDefault(); e.stopPropagation();
    const m = meu(), p = b.dataset.pid ? (m.players || []).find(x => x.id === b.dataset.pid) : null;
    if (a === 'convite') decidirConvite(b.dataset.r);
    else if (a === 'liberar') liberar(b.dataset.pid);
    else if (a === 'posnova' && p) { p.novaPos = { pos: b.dataset.pos, prog: 0, escalar: false, dia: S.dia }; sal(); renderModal(); }
    else if (a === 'posesc' && p && p.novaPos) { p.novaPos.escalar = !p.novaPos.escalar; sal(); renderModal(); }
    else if (a === 'poscancel' && p) { delete p.novaPos; sal(); renderModal(); }
    else if (a === 'vidsel' && S.video9) { S.video9.sel = Number(b.dataset.i); render(); }
    else if (a === 'licao' && S.video9 && !S.video9.licao) { S.video9.licao = b.dataset.k; S.video9.usada = false; sal(); render(); }
    else if (a === 'vida') decidirVida(b.dataset.id, b.dataset.r);
  }, true);
  function atualizarCardSociosAoVivo(idx, val) {
    const s = soc();
    s.p[idx] = val;
    aplicarPlanos();
    const bil = S.bilheteria; if (!bil) return;
    const pa = partes(), tot = bil.socios || 0, renda = Math.round(tot * bil.mensalidade / 1000);
    const card = document.querySelector('.v9-soc'); if (!card) return;
    const pls = card.querySelectorAll('.v9-pl');
    pls.forEach((pl, i) => {
      const prEl = pl.querySelector('.pr');
      if (prEl) prEl.innerHTML = `R$ ${s.p[i]}<small>/mês</small>`;
      const subEl = pl.querySelector('.v9-sl + .at-mudo');
      if (subEl) subEl.textContent = `${Math.round(tot * pa[i]).toLocaleString('pt-BR')} sócios`;
    });
    const kpis = card.querySelectorAll('.at-kpi > div b');
    if (kpis[1]) kpis[1].textContent = R(renda);
    if (kpis[3]) kpis[3].textContent = `R$ ${bil.mensalidade}`;
  }
  document.addEventListener('input', e => {
    const el = e.target; if (!el || !el.dataset || el.dataset.v9plano == null || !S) return;
    atualizarCardSociosAoVivo(Number(el.dataset.v9plano), Number(el.value));
  }, true);
  document.addEventListener('change', e => {
    const el = e.target; if (!el || !el.dataset || el.dataset.v9plano == null || !S) return;
    atualizarCardSociosAoVivo(Number(el.dataset.v9plano), Number(el.value));
    sal();
  }, true);

  if (typeof render === 'function') {
    const _r = render;
    window.render = render = function(){
      const r = _r.apply(this, arguments);
      try {
        if (!S) return r; const c = document.querySelector('.v32-content'); if (!c) return r;
        if (tela === 'hub' && (ui.hubAba || 'visao') === 'visao' && !c.querySelector('.v9-hub')) {
          const conv = (meu().players || []).some(p => p.convocado && p.convocado.jogos > 0);
          const h = cartaoConvite() + cartaoVida() + cartaoVideo() + (conv ? cartaoSelecao() : '');
          if (h) { const alvo = c.querySelector('.v8-ele') || c.querySelector('.at-hub'); const w = `<div class="v9-hub">${h}</div>`; if (alvo) alvo.insertAdjacentHTML('beforebegin', w); else c.insertAdjacentHTML('afterbegin', w); }
        }
        if (tela === 'inbox' && !document.querySelector('.v9-vida-msg')) {
          const v = vida(), sel = (S.inbox || []).find(x => x.id === (ui.inboxSelId ?? ui.inboxSel ?? ui.msgSel));
          if (sel) {
            const e = v.pend.find(x => x.id === sel.vida9 || x.tit === sel.titulo), h = !e && v.hist.find(x => x.id === sel.vida9 || x.t === sel.titulo);
            if (e || h) {
              const alvo = [...c.querySelectorAll('p, div')].filter(el => el.children.length === 0 && /Escolha abaixo|Decida no Início/.test(el.textContent)).pop();
              const html = renderizarVidaInbox(e, h, sel);
              if (alvo) {
                alvo.style.display = 'none';
                alvo.insertAdjacentHTML('afterend', html);
              }
            }
          }
        }
        if (tela === 'elenco' && ui.visElenco !== 'base' && !c.querySelector('.v9-sel')) { const h = cartaoSelecao(); if (h) { const alvo = c.querySelector('.v8-contcard'); if (alvo) alvo.insertAdjacentHTML('afterend', h); else c.insertAdjacentHTML('afterbegin', h); } }
        if (tela === 'financas' && (ui.abaFinancas || 'financas') === 'financas' && !c.querySelector('.v9-soc')) { const h = cartaoSocios(); const alvo = c.querySelector('.fv8-card'); if (h) { if (alvo) alvo.insertAdjacentHTML('afterend', h); else c.insertAdjacentHTML('afterbegin', h); } }
      } catch (e) { console.warn('v9 tela', e); }
      return r;
    };
  }
  if (typeof fichaJogador === 'function') {
    const _fj = fichaJogador;
    fichaJogador = function(){
      const h = _fj.apply(this, arguments);
      try {
        const j = ui.jogador; if (!j || typeof h !== 'string') return h;
        const p = (meu().players || []).find(x => x.id === j.pid); if (!p) return h;
        const bloco = blocoPosicao(p); if (!bloco) return h;
        const k = h.indexOf('<!-- Informações e Contrato -->');
        return k >= 0 ? h.slice(0, k) + bloco + h.slice(k) : h + bloco;
      } catch (e) { return h; }
    };
  }
  window.FV_V9 = { diaSelecao, diaVida, diaSocios, analisar, diaPosicao };

  const css = document.createElement('style');
  css.textContent = `
  .v9-hub{display:flex;flex-direction:column;gap:16px;margin:16px 0}.v9-hub .at-card{margin:0}
  .v9-flag{display:inline-grid;place-items:center;min-width:38px;height:26px;padding:0 6px;border-radius:6px;background:#0F172A;color:#fff;font:800 .7rem var(--fonte,system-ui);letter-spacing:.04em}
  .v9-conv{display:flex;gap:12px;align-items:center;padding:12px;border-radius:12px;border:1px solid #E2E8F0;background:#F8FAFC;margin-bottom:6px}.v9-conv b{font-size:.95rem}
  .v9-cvs{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:10px}
  .v9-cv{border:1px solid #E2E8F0;border-radius:12px;padding:12px}.v9-h{display:flex;align-items:center;gap:10px}.v9-h small{display:block;color:#64748B;font-size:.76rem}
  .v9-dt{display:flex;gap:8px;margin-top:10px}.v9-dt div{flex:1;border-radius:10px;padding:7px;text-align:center;font-size:.74rem;border:1px solid #E2E8F0}.v9-dt b{display:block;font:900 1.05rem 'Barlow Condensed',sans-serif}
  .v9-dt div.x{background:#fff5f5;border-color:#fecaca;color:#b91c1c}
  .v9-prog{display:flex;align-items:center;gap:10px}.v9-prog .at-bar{flex:1}.v9-prog b{font:900 1.3rem 'Barlow Condensed',sans-serif}
  .v9-pos .v8-bt .btn{width:auto !important}
  .v9-vid{position:relative;border-radius:12px;overflow:hidden}.v9-vid svg{display:block;width:100%;height:auto}
  .v9-vid .tag{position:absolute;left:10px;top:10px;background:#0F172A;color:#fff;font:800 .74rem 'Barlow Condensed',sans-serif;letter-spacing:.1em;padding:3px 9px;border-radius:6px}
  .v9-vid .min{position:absolute;right:10px;top:10px;background:rgba(15,23,42,.85);color:#fff;font:700 .74rem var(--fonte,system-ui);padding:3px 9px;border-radius:6px}
  .v9-ln{display:flex;gap:10px;align-items:center;width:100%;padding:9px 12px;border:1px solid #E2E8F0;border-radius:12px;background:#fff;margin-bottom:7px;cursor:pointer;font:inherit;color:#0F172A}
  .v9-ln.on{border-color:#0F172A;box-shadow:0 0 0 2px #0F172A inset}.v9-ln .m{font:900 1.15rem 'Barlow Condensed',sans-serif;min-width:36px}.v9-ln small{display:block;color:#64748B;font-size:.74rem}
  .v9-pls{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}
  .v9-in-wrap{display:flex;flex-direction:column;gap:18px;padding:18px 22px 22px;font-family:var(--fonte,Inter,sans-serif)}
  .v9-in-meta{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap}
  .v9-in-tag{font-size:.7rem;font-weight:900;letter-spacing:.05em;padding:5px 12px;border-radius:999px;border:1px solid}
  .v9-in-prox{font-size:.78rem;color:#475569;background:#f8fafc;border:1px solid #e2e8f0;padding:5px 12px;border-radius:999px}
  .v9-in-prox b{color:#0f172a}
  .v9-in-jogs{display:grid;gap:10px}
  .v9-in-jog{display:flex;align-items:center;gap:14px;padding:14px 18px;border-radius:14px;background:#f8fafc;border:1px solid #e2e8f0}
  .v9-in-jog b{display:block;font-size:.96rem;color:#0f172a;margin-bottom:2px}
  .v9-in-jog small{font-size:.78rem;color:#64748b;font-weight:600}
  .v9-in-st{display:flex;gap:10px;font-size:.76rem;color:#475569}
  .v9-in-st span{background:#fff;border:1px solid #e2e8f0;padding:6px 12px;border-radius:10px}
  .v9-in-st b{display:inline;color:#0f172a;font-size:.82rem}
  .v9-in-quote{margin:0;padding:16px 20px;border-left:4px solid #0ea5e9;background:#f8fafc;border-radius:0 14px 14px 0}
  .v9-in-quote small{display:block;font-size:.72rem;font-weight:800;color:#64748b;margin-bottom:8px;text-transform:uppercase;letter-spacing:.04em}
  .v9-in-quote p{margin:0;font-size:.92rem;line-height:1.65;color:#0f172a;font-style:italic}
  .v9-in-ctx{padding:16px 20px;border-radius:14px;background:#fff;border:1px solid #e2e8f0}
  .v9-in-ctx b{display:block;font-size:.74rem;text-transform:uppercase;letter-spacing:.05em;color:#334155;margin-bottom:8px}
  .v9-in-ctx p{margin:0;font-size:.86rem;line-height:1.65;color:#475569}
  .v9-in-ops{display:flex;flex-direction:column;gap:10px;margin-top:4px}
  .v9-in-lbl{font-size:.72rem;font-weight:900;color:#334155;letter-spacing:.05em}
  .v9-in-btn{border-radius:14px !important;padding:13px 16px !important}
  .v9-in-res{padding:16px 20px;border-radius:14px;background:#f0fdf4;border:1.5px solid #bbf7d0;margin-top:4px}
  .v9-in-res-hd{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:10px;font-size:.76rem;font-weight:900;color:#166534}
  .v9-in-pill{background:#dcfce7;color:#15803d;padding:4px 12px;border-radius:999px;font-size:.76rem;font-weight:800}
  .v9-in-res p{margin:0;font-size:.86rem;line-height:1.65;color:#14532d}
  .v9-pl{border:1px solid #E2E8F0;border-radius:14px;padding:12px 14px}.v9-pl.dest{border-color:#0F172A;box-shadow:0 0 0 2px #0F172A inset}
  .v9-pl h3{margin:4px 0 0;font:900 1.15rem 'Barlow Condensed',sans-serif;text-transform:uppercase}.v9-pl .pr{font:900 1.7rem 'Barlow Condensed',sans-serif}.v9-pl .pr small{font:600 .78rem var(--fonte,system-ui);color:#64748B}
  .v9-pl ul{margin:4px 0 8px;padding-left:18px;font-size:.82rem}.v9-sl{display:flex;align-items:center;gap:8px}.v9-sl input{flex:1}
  .at-pill.az{background:#dbeafe;color:#1d4ed8}
  .v9-chart{display:flex;align-items:flex-end;justify-content:center;gap:12px;height:124px;padding:24px 14px 24px;background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px}.v9-chart div{flex:1;max-width:52px;min-width:26px;background:linear-gradient(180deg,#10b981,#059669);border-radius:6px 6px 0 0;position:relative;box-shadow:0 2px 6px rgba(16,185,129,.25)}
  .v9-chart div span{position:absolute;top:-19px;left:0;right:0;text-align:center;font-size:.72rem;font-weight:800;color:#0f172a}.v9-chart div em{position:absolute;bottom:-20px;left:0;right:0;text-align:center;font-style:normal;font-size:.72rem;font-weight:700;color:#334155}
  .v9-vida-msg{margin-top:14px;display:flex;flex-direction:column;gap:16px}
  .v9-ev{display:flex;gap:12px;align-items:flex-start;padding:12px;border:1px solid #E2E8F0;border-radius:14px;margin-bottom:10px}
  .v9-ev .ic{width:44px;height:44px;border-radius:12px;display:grid;place-items:center;font-size:1.4rem;background:#F1F5F9;flex-shrink:0}
  .v9-ev h3{margin:0;font:900 1.1rem 'Barlow Condensed',sans-serif;text-transform:uppercase}
  @media (max-width:820px){.v9-pls{grid-template-columns:1fr}}
  `;
  document.head.appendChild(css);
})();
