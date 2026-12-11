/* =====================================================================
   FootVR · Início no modo SELEÇÃO (aditivo, seguro)
   - Só age quando o técnico comanda uma seleção (S.sel.tecnico definido).
   - Desenho do protótipo aprovado (prototipos/selecao-b.html), com dados reais do jogo.
   - Copa em andamento: tema da Copa (2026 / 2022 / 2018) e calendário da Copa.
   - Abas: Caminho ao título, Convocação, Calendário, Classificação, Estatísticas.
   - Clicar em jogador, seleção ou jogo abre a ficha correspondente (aba "detalhe", com voltar).
   - Sem jogo de Copa pendente: visual "Amistoso" mais calmo.
   - Qualquer erro cai de volta para a tela Início original do clube.
   - Para desligar: remover a linha <script src="js/inicio-selecao.js"> do index.html.
   ===================================================================== */
(function(){
  'use strict';
  if (typeof telaHub !== 'function') return;
  const telaHubOriginal = telaHub;

  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[c]));
  const enc = s => encodeURIComponent(String(s == null ? '' : s)).replace(/'/g, '%27');
  const dec = s => { try { return decodeURIComponent(String(s)); } catch (e) { return String(s); } };
  const F = () => window.FOOTVR_SELECOES;
  const MESES = ['jan','fev','mar','abr','mai','jun','jul','ago','set','out','nov','dez'];
  // Datas da Copa vêm com mês de 0 a 11 (igual ao Date do jogo): 5 = junho
  const dataCurta = d => Array.isArray(d) ? `${String(d[2]).padStart(2,'0')}/${MESES[d[1]] || ''}` : '—';
  const SEDES = { 2026:'EUA · Canadá · México', 2022:'Catar', 2018:'Rússia' };
  const FASES = [['g','Grupos'], ['r16','Oitavas'], ['qf','Quartas'], ['sf','Semifinal'], ['fin','Final']];
  // O jogo grava as rodadas como g1, g2, g3; aqui tudo isso é "grupos"
  const faseK = f => (f && /^g\d?$/.test(f)) ? 'g' : f;
  const NOME_FASE = { g:'Fase de grupos', g1:'Fase de grupos', g2:'Fase de grupos', g3:'Fase de grupos', liga:'Fase de liga', r32:'16-avos', r16:'Oitavas', qf:'Quartas', qf1:'Quartas (ida)', qf2:'Quartas (volta)', sf:'Semifinal', '3o':'3º lugar', fin:'Final' };
  const dataKey = d => Array.isArray(d) ? new Date(d[0], d[1], d[2]).getTime() : 0;

  // Todos os jogos da seleção nas competições do jogo (Copas, Nations League, Copa América)
  function competicoesDe(pais){
    const E = (S && S.sel) || {};
    const lista = [];
    const add = (t, rotulo) => (t && t.jogos ? t.jogos : []).forEach(j => {
      if (j.a === pais || j.b === pais) lista.push({ comp: rotulo || t.nome, fase: j.fase, a: j.a, b: j.b, data: j.data, ga: j.ga, gb: j.gb });
    });
    Object.values(E.copas || {}).forEach(c => add(c));
    Object.values(E.nl || {}).forEach(t => add(t));
    Object.values(E.ca || {}).forEach(t => add(t));
    return lista.sort((x, y) => dataKey(x.data) - dataKey(y.data));
  }

  // Bandeiras desenhadas à mão (SVG próprio). Seleção sem bandeira cadastrada: placa neutra com as iniciais.
  const BANDEIRA_ID = { 'Portugal':'fl-pt', 'Uruguai':'fl-uy', 'Gana':'fl-gh', 'Coreia do Sul':'fl-kr' };
  // Bandeira real de cada seleção (a mesma da tela do topo); se o país não tiver, cai no desenho manual ou na sigla
  const bandeiraReal = (pais, w) => { const f = window.FOOTVR_SELECOES && window.FOOTVR_SELECOES.bandeira; if (!f) return ''; const h = f(pais, w); return h && h.indexOf('sel-flag-x') < 0 ? h : ''; };
  const flag = pais => {
    const real = bandeiraReal(pais, 56);
    if (real) return `<span class="fl-box" aria-label="${esc(pais)}" role="img">${real}</span>`;
    return BANDEIRA_ID[pais]
      ? `<svg class="fl" aria-label="${esc(pais)}" role="img"><use href="#${BANDEIRA_ID[pais]}"/></svg>`
      : `<span class="fl" aria-label="${esc(pais)}" role="img" style="display:grid;place-items:center;background:#2a2a33;color:#cfd3dc;font:800 14px 'Saira Condensed',sans-serif">${esc(String(pais).slice(0,3).toUpperCase())}</span>`;
  };
  const flagPequena = pais => {
    const real = bandeiraReal(pais, 20);
    if (real) return real;
    return BANDEIRA_ID[pais] ? `<svg aria-hidden="true"><use href="#${BANDEIRA_ID[pais]}"/></svg>` : '';
  };
  const DEFS = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
    <symbol id="fl-pt" viewBox="0 0 60 40"><rect width="60" height="40" fill="#B3202A"/><rect width="24" height="40" fill="#046A38"/><circle cx="24" cy="20" r="7" fill="#FFC400"/><circle cx="24" cy="20" r="4" fill="#B3202A"/></symbol>
    <symbol id="fl-uy" viewBox="0 0 60 40"><rect width="60" height="40" fill="#fff"/><rect y="4.44" width="60" height="4.44" fill="#5EA3D6"/><rect y="13.33" width="60" height="4.44" fill="#5EA3D6"/><rect y="22.22" width="60" height="4.44" fill="#5EA3D6"/><rect y="31.11" width="60" height="4.44" fill="#5EA3D6"/><rect width="24" height="17.78" fill="#fff"/><circle cx="12" cy="8.9" r="4.6" fill="#FFC400"/></symbol>
    <symbol id="fl-gh" viewBox="0 0 60 40"><rect width="60" height="13.34" fill="#CE1126"/><rect y="13.33" width="60" height="13.34" fill="#FCD116"/><rect y="26.67" width="60" height="13.33" fill="#006B3F"/><polygon points="30,15 31.2,18.6 35,18.6 32,20.8 33.1,24.4 30,22.2 26.9,24.4 28,20.8 25,18.6 28.8,18.6" fill="#000"/></symbol>
    <symbol id="fl-kr" viewBox="0 0 60 40"><rect width="60" height="40" fill="#fff"/><circle cx="30" cy="20" r="9" fill="#C60C30"/><path d="M21 20A9 9 0 0 0 39 20A4.5 4.5 0 0 0 30 20A4.5 4.5 0 0 1 21 20Z" fill="#003478"/><rect x="6" y="6" width="8" height="2.2" fill="#000"/><rect x="46" y="6" width="8" height="2.2" fill="#000"/><rect x="6" y="31.8" width="8" height="2.2" fill="#000"/><rect x="46" y="31.8" width="8" height="2.2" fill="#000"/></symbol>
  </defs></svg>`;

  // Contexto da tela atual (preenchido a cada render; usado pelos cliques)
  let CTX = null; // { pais, copa, mapa, aba, voltar }

  function copaDaSelecao(pais){
    const E = S.sel || {};
    const todas = [...Object.values(E.copas || {}), ...Object.values(E.nl || {}), ...Object.values(E.ca || {})]
      .filter(c => c && (c.jogos || []).some(j => j.a === pais || j.b === pais));
    const dk = c => Math.min(...(c.jogos || []).filter(j => j.a === pais || j.b === pais).map(j => dataKey(j.data)));
    // a competição ativa é a que tem o próximo jogo; sem jogo pendente, a mais recente (campanha encerrada)
    const pend = todas.filter(c => (c.jogos || []).some(j => (j.a === pais || j.b === pais) && j.ga == null));
    if (pend.length) return pend.sort((x, y) => dk(x) - dk(y))[0];
    return todas.sort((x, y) => dk(y) - dk(x))[0] || null;
  }

  function tabelaGrupo(copa, nome){
    const linhas = {};
    (copa.grupos[nome] || []).forEach(t => linhas[t] = { t, j:0, v:0, e:0, d:0, gp:0, gc:0, pts:0 });
    (copa.jogos || []).filter(j => j.grupo === nome && j.ga != null).forEach(j => {
      const A = linhas[j.a], B = linhas[j.b]; if (!A || !B) return;
      A.j++; B.j++; A.gp += j.ga; A.gc += j.gb; B.gp += j.gb; B.gc += j.ga;
      if (j.ga > j.gb) { A.v++; A.pts += 3; B.d++; }
      else if (j.ga < j.gb) { B.v++; B.pts += 3; A.d++; }
      else { A.e++; B.e++; A.pts++; B.pts++; }
    });
    return Object.values(linhas).map(l => ({ ...l, sg: l.gp - l.gc }))
      .sort((x, y) => (y.pts - x.pts) || (y.sg - x.sg) || (y.gp - x.gp));
  }

  function classificacao(copa, pais){
    const g = Object.entries(copa.grupos || {}).find(([, t]) => t.includes(pais));
    if (!g) return null;
    return { nome: g[0], lista: tabelaGrupo(copa, g[0]) };
  }

  function elenco(pais){
    const f = F(); if (!f || !f.squad) return [];
    const s = f.squad(pais) || {};
    return (s.ids || []).map(id => f.resolver(id, pais)).filter(Boolean).map(x => x.p)
      .sort((a, b) => (b.ovr || 0) - (a.ovr || 0));
  }

  // id do jogador -> { p, pais } para todas as seleções da Copa
  function mapaJogadores(copa){
    const mapa = {};
    Object.entries(copa.grupos || {}).forEach(([, times]) => times.forEach(t => {
      elenco(t).forEach(p => { mapa[p.id] = { p, pais: t }; });
    }));
    return mapa;
  }

  // Estatísticas de Copa de um jogador (zeros se a Copa é antiga e não guardou esses dados)
  // Jogos disputados: o jogo só passou a gravar as escalações depois; para as partidas antigas, estimamos
  // com os 11 de melhor OVR de cada seleção que jogou (JOG_EST é recalculado a cada tela da seleção)
  let JOG_EST = {};
  function estimarJogos(copa){
    const m = {};
    const temReal = copa && copa.jog && Object.keys(copa.jog).length > 0;
    if (!copa || temReal) return m;
    (copa.jogos || []).filter(j => j.ga != null).forEach(j => {
      [j.a, j.b].forEach(t => elenco(t).slice(0, 11).forEach(p => { m[p.id] = (m[p.id] || 0) + 1; }));
    });
    return m;
  }
  function statsJ(copa, id){
    const c = (copa && copa.cart && copa.cart[id]) || {};
    return {
      j:  (copa && copa.jog && copa.jog[id]) || (JOG_EST[id] || 0),
      g:  (copa && copa.art && copa.art[id]) || 0,
      a:  (copa && copa.ast && copa.ast[id]) || 0,
      am: c.a || 0,
      vm: c.v || 0
    };
  }

  function jogosDe(copa, pais){
    return (copa && copa.jogos ? copa.jogos : []).filter(j => j.a === pais || j.b === pais)
      .sort((a, b) => ((a.data?.[1]||0) - (b.data?.[1]||0)) || ((a.data?.[2]||0) - (b.data?.[2]||0)));
  }
  const ladoDe = (j, pais) => j.a === pais ? 'a' : 'b';

  function nomeDe(id){ const x = CTX && CTX.mapa[id]; return x && x.p ? x.p.name : '—'; }

  // Lista de gols de um lado do jogo ("Fulano (2), Beltrano")
  function golsTxt(j, lado){
    const ids = (j.marc && j.marc[lado]) || [];
    if (!ids.length) return '';
    const cont = {}; ids.forEach(id => { cont[id] = (cont[id] || 0) + 1; });
    return Object.keys(cont).map(id => `${esc(nomeDe(id))}${cont[id] > 1 ? ' (' + cont[id] + ')' : ''}`).join(', ');
  }

  function golsDoJogador(copa, id){
    return (copa.jogos || []).filter(j => j.marc).map(j => {
      const n = (j.marc.a || []).concat(j.marc.b || []).filter(x => String(x) === String(id)).length;
      return n ? { j, n } : null;
    }).filter(Boolean);
  }

  // Clique numa linha abre a ficha, exceto quando o clique foi num botão (convocar/desconvocar)
  window.shClique = function(ev, idE, paisE){
    if (ev && ev.target && ev.target.closest && ev.target.closest('[data-sel]')) return;
    window.shVerJogador(idE, paisE);
  };

  // Status na convocação: lesionado, titular provável (11 melhores disponíveis) ou reserva
  function statusDoElenco(plantel){
    const disp = plantel.filter(p => !((p.lesao || 0) > 0)).sort((a, b) => (b.ovr || 0) - (a.ovr || 0));
    const titulares = new Set(disp.slice(0, 11).map(p => p.id));
    return p => (p.lesao || 0) > 0 ? { txt: 'lesionado · ' + p.lesao + ' d', cls: '' }
      : titulares.has(p.id) ? { txt: 'titular provável', cls: 'ok' } : { txt: 'reserva', cls: 'ok' };
  }

  function tabelaElenco(plantel, copa, pais, comAcao){
    const status = statusDoElenco(plantel);
    const linhas = plantel.map(p => {
      const st = copa ? statsJ(copa, p.id) : null;
      const v = k => st ? st[k] : '—';
      const s = status(p);
      const acao = comAcao ? `<button type="button" class="sel-btn tirar" data-sel="desconvocar" data-id="${esc(p.id)}" data-pais="${esc(pais)}">Desconvocar</button>` : '';
      return `<tr class="clic" onclick="shClique(event,'${enc(p.id)}','${enc(pais)}')"><td><b>${esc(p.name || '—')}</b></td><td>${esc(p.pos || '')}</td><td><span class="ovr ${(p.ovr || 0) >= 85 ? 'a' : ''}">${p.ovr || '—'}</span></td><td>${v('j')}</td><td>${v('g')}</td><td>${v('a')}</td><td>${v('am')}</td><td>${v('vm')}</td><td><span class="tag ${s.cls}">${esc(s.txt)}</span></td>${comAcao ? `<td>${acao}</td>` : ''}</tr>`;
    }).join('');
    return `<table class="tabela"><tr><th>Jogador</th><th>Pos.</th><th>OVR</th><th>J</th><th>G</th><th>A</th><th>AM</th><th>VM</th><th>Situação</th>${comAcao ? '<th></th>' : ''}</tr>${linhas || '<tr><td colspan="' + (comAcao ? 10 : 9) + '" class="vazio">Convocação ainda não montada.</td></tr>'}</table>`;
  }

  // Quem está fora da lista, para convocar (só nomes e OVR; mais forte primeiro)
  function tabelaCandidatos(pais, qtd){
    const F2 = F(); const lista = F2 && F2.candidatosDe ? F2.candidatosDe(pais).slice(0, 25) : [];
    const linhas = lista.map(p => `<tr class="clic" onclick="shClique(event,'${enc(p.id)}','${enc(pais)}')"><td><b>${esc(p.name || '—')}</b></td><td>${esc(p.pos || '')}</td><td><span class="ovr">${p.ovr || '—'}</span></td><td><button type="button" class="sel-btn por" data-sel="convocar" data-id="${esc(p.id)}" data-pais="${esc(pais)}">Convocar</button></td></tr>`).join('');
    return `<table class="tabela"><tr><th>Fora da lista</th><th>Pos.</th><th>OVR</th><th></th></tr>${linhas || '<tr><td colspan="4" class="vazio">Não há mais jogadores disponíveis.</td></tr>'}</table>`;
  }

  // Faixa de aviso da convocação final
  function bannerConvocacao(plantel, tam){
    const j = F() && F().janelaFinal ? F().janelaFinal() : null;
    if (!j) return '';
    const cont = `${plantel.length}/${tam} convocados`;
    if (j.ativa) return `<div class="conv-aviso ativa"><b>Convocação final · faltam ${j.dias} dias para a Copa</b><span>${cont} · a lista fecha quando a Copa começa</span></div>`;
    if (j.diasAbre > 0 && j.diasAbre < 400) return `<div class="conv-aviso"><b>Convocação final abre em ${j.diasAbre} dias</b><span>${cont} · use os amistosos para testar o elenco</span></div>`;
    return `<div class="conv-aviso"><span>${cont}</span></div>`;
  }

  function boardEstatistica(titulo, campo, rotulo, lista){
    const top = lista.filter(x => x.st[campo] > 0)
      .sort((a, b) => (b.st[campo] - a.st[campo]) || (b.st.j - a.st.j)).slice(0, 10);
    const corpo = top.map((x, i) => `<tr class="clic" onclick="shVerJogador('${enc(x.id)}','${enc(x.pais)}')"><td>${i + 1}</td><td><b>${esc(x.p.name)}</b></td><td><span class="lf">${flagPequena(x.pais)}${esc(x.pais)}</span></td><td><b>${x.st[campo]}</b></td></tr>`).join('')
      || '<tr><td colspan="4" class="vazio">Ninguém ainda</td></tr>';
    return `<section class="bloco"><h3>${titulo}</h3><table class="tabela"><tr><th>#</th><th>Jogador</th><th>Seleção</th><th>${rotulo}</th></tr>${corpo}</table></section>`;
  }

  // Táticas da seleção: 4-3-3 com os melhores convocados de cada posição (visão simples, sem controles de estilo)
  function taticaSel(pais){
    const F0 = F(); if (!F0 || !F0.squad) return '<p class="vazio">Convoque a seleção para ver a formação.</p>';
    const conv = F0.squad(pais).ids.map(id => F0.resolver(id, pais)).filter(Boolean).map(x => x.p).sort((a, b) => (b.ovr || 0) - (a.ovr || 0));
    if (conv.length < 11) return '<p class="vazio">Convoque pelo menos 11 jogadores para montar a formação.</p>';
    const slots = [['GOL', 50, 88], ['LAT', 12, 70], ['ZAG', 36, 74], ['ZAG', 64, 74], ['LAT', 88, 70], ['VOL', 50, 56], ['MEI', 28, 42], ['MEI', 72, 42], ['ATA', 20, 20], ['ATA', 50, 14], ['ATA', 80, 20]];
    const usados = new Set();
    const campo = slots.map(([g, x, y]) => {
      const p = conv.find(q => !usados.has(q.id) && grupoPosCand(q.pos) === g) || conv.find(q => !usados.has(q.id));
      if (p) usados.add(p.id);
      return p ? `<div style="position:absolute;left:${x}%;top:${y}%;transform:translate(-50%,-50%);text-align:center;background:rgba(0,0,0,.55);color:#fff;border-radius:8px;padding:3px 7px;font-size:11px;white-space:nowrap"><b>${esc(p.name)}</b><br><small>${esc(p.pos || '')} · ${p.ovr || ''}</small></div>` : '';
    }).join('');
    return `<div style="position:relative;height:340px;border-radius:14px;background:repeating-linear-gradient(90deg,#15803d 0 40px,#166534 40px 80px);border:2px solid rgba(255,255,255,.35)">${campo}</div>`;
  }
  function renderSelecao(pais, copa){
    const jogos = copa ? jogosDe(copa, pais) : [];
    const pendentes = jogos.filter(j => j.ga == null);
    const proximo = pendentes[0] || null;
    const modoCopa = !!proximo;
    const ano = copa ? copa.ano : null;
    const isMundial = !!copa && !/^(nl|ca)/.test(String(copa.id || ''));
    const rotComp = copa ? (copa.nome || 'Copa do Mundo') : 'Copa do Mundo';
    // cada Copa tem o seu tema: ele continua depois que a Copa termina, até a próxima começar
    const tema = isMundial ? ('copa-' + (SEDES[ano] ? ano : 2026)) : 'copa-amistoso';
    const classi = copa ? classificacao(copa, pais) : null;
    const posicao = classi ? classi.lista.findIndex(l => l.t === pais) + 1 : 0;
    const pontos = classi ? (classi.lista.find(l => l.t === pais) || {}).pts : 0;
    const adv = proximo ? (proximo.a === pais ? proximo.b : proximo.a) : null;
    const plantel = elenco(pais);
    const tamTorneio = (F() && F().TAM_TORNEIO) || 26;
    const tamAtual = (F() && F().squad) ? (F().squad(pais).n || tamTorneio) : tamTorneio;
    const jogados = jogos.filter(j => j.ga != null);

    CTX ={ pais, copa, mapa: copa ? mapaJogadores(copa) : {}, aba: 'trilha', voltar: 'trilha' };
    plantel.forEach(p => { if (!CTX.mapa[p.id]) CTX.mapa[p.id] = { p, pais }; });
    // Elenco: convocados primeiro (ordem por OVR), depois quem está fora; o usuário ordena clicando nas colunas
    JOG_EST = estimarJogos(copa);
    CTX.elenco = { linhas: linhasElenco(pais, copa, plantel), pais, ord: { k: 'sit', d: 1 } };

    // Copa encerrada: o duelo mostra a campanha e a última partida, e a trilha lista todos os jogos
    const ultJ = jogados[jogados.length - 1];
    const ultMeu = ultJ ? (ultJ.a === pais ? ultJ.ga : ultJ.gb) : 0;
    const ultOutro = ultJ ? (ultJ.a === pais ? ultJ.gb : ultJ.ga) : 0;
    const ultAdv = ultJ ? (ultJ.a === pais ? ultJ.b : ultJ.a) : null;
    const dueloEncerrada = !ultJ ? '' : `<div class="duelo">
          <div class="time">${flag(pais)}<div><b>${esc(pais)}</b><small>${posicao ? posicao + 'º do grupo · ' + pontos + ' pts' : 'Seleção'}</small></div></div>
          <div class="agenda"><small>última partida</small><b>${ultMeu} x ${ultOutro}</b><small>${esc(NOME_FASE[ultJ.fase] || '')}</small></div>
          <div class="time dir"><div><b>${esc(ultAdv)}</b><small>adversário</small></div>${flag(ultAdv)}</div>
        </div>`;
    const jogosCopaHtml = copa ? `<h3 class="sub-h3">Jogos na Copa</h3><div class="jogos-lista">${jogos.map(j => {
      const eu = j.a === pais ? j.b : j.a;
      const fa = j.a === pais ? j.ga : j.gb, fb = j.a === pais ? j.gb : j.ga;
      const cls = j.ga == null ? '' : (fa > fb ? 'v' : fa < fb ? 'd' : 'e');
      const placar = j.ga == null ? '—' : `${fa} x ${fb}`;
      return `<div class="jogo clic" onclick="shVerSelecao('${enc(eu)}')"><div><b>${esc(pais)} x ${esc(eu)}</b><small>${dataCurta(j.data)} · ${esc(NOME_FASE[j.fase] || '')}</small></div><span class="res ${cls}">${placar}</span></div>`;
    }).join('') || '<p class="vazio">Sem jogos.</p>'}</div>` : '';

    // Trilha até o título
    // Copa encerrada: a trilha mostra até onde a seleção foi (eliminada, vice ou campeã) e "não chegou" para o resto
    const encerradaCopa = !!copa && !modoCopa && !!ultJ;
    const kUlt = encerradaCopa ? faseK(ultJ.fase) : null;
    let idxUlt = encerradaCopa ? FASES.findIndex(([k]) => k === kUlt) : -1;
    if (encerradaCopa && idxUlt < 0) idxUlt = kUlt === 'g' ? 0 : 1;   // 16-avos entram como "Oitavas" na trilha
    const perdeuFinal = encerradaCopa && ultJ.fase === 'fin' && ultMeu < ultOutro;
    const campeaoCopa = encerradaCopa && ultJ.fase === 'fin' && ultMeu > ultOutro;
    const trilha = FASES.map(([fk, nome], i) => {
      const dos = jogos.filter(j => faseK(j.fase) === fk);
      if (encerradaCopa) {
        let cls = '', sub = 'não chegou';
        if (i < idxUlt) { cls = 'feito'; sub = fk === 'g' ? (posicao ? `${posicao}º · ${pontos} pts` : 'concluída') : (dos[0] ? dataCurta(dos[0].data) : 'concluída'); }
        else if (i === idxUlt) {
          if (fk === 'fin' && campeaoCopa) { cls = 'feito campeao'; sub = 'campeã'; }
          else if (fk === 'fin' && perdeuFinal) { cls = 'eliminado'; sub = 'vice'; }
          else { cls = 'eliminado'; sub = fk === 'g' ? (posicao ? `${posicao}º · ${pontos} pts` : 'eliminada') : 'eliminada'; }
        }
        return `<div class="etapa ${cls}"><b>${nome}</b><small>${esc(sub)}</small></div>`;
      }
      const feito = dos.length > 0 && dos.every(j => j.ga != null);
      const atual = !feito && dos.length > 0 && !FASES.slice(0, i).some(([k]) => jogos.some(j => faseK(j.fase) === k && j.ga == null));
      let sub = 'Sem data';
      if (fk === 'g') sub = posicao ? `${posicao}º · ${pontos} pts` : 'Sem grupo';
      else if (dos.length) sub = dataCurta(dos[0].data);
      return `<div class="etapa ${feito ? 'feito' : ''} ${atual ? 'atual' : ''}"><b>${nome}</b><small>${esc(sub)}</small></div>`;
    }).join('');

    // Dia de jogo da seleção nesta semana: o botão leva direto à partida (mesmo fluxo da aba Jogos)
    const jogarBtn = (modoCopa && typeof window.jogoSelecaoBloqueando === 'function' && window.jogoSelecaoBloqueando())
      ? `<button type="button" data-sj="jogar-vivo" style="display:block;margin:10px auto 0;position:relative;z-index:2;background:#16a34a;color:#fff;border:0;border-radius:10px;padding:10px 18px;font-weight:800;font-size:0.9rem;cursor:pointer">⚽ Jogar partida</button>`
      : '';
    const duelo = modoCopa
      ? `<div class="duelo">
          <div class="time">${flag(pais)}<div><b>${esc(pais)}</b><small>${posicao ? posicao + 'º do grupo' : 'Seleção'}</small></div></div>
          <div class="agenda"><small>próximo jogo</small><b>${dataCurta(proximo.data)}</b><small>${esc(NOME_FASE[proximo.fase] || '')}${proximo.grupo ? ' · Grupo ' + esc(proximo.grupo) : ''}</small>${jogarBtn}</div>
          <div class="time dir"><div><b>${esc(adv)}</b><small>adversário</small></div>${flag(adv)}</div>
        </div>`
      : `<div class="duelo">
          <div class="time">${flag(pais)}<div><b>${esc(pais)}</b><small>Seleção</small></div></div>
          <div class="agenda"><small>sem jogo de Copa</small><b>—</b><small>período de amistosos</small></div>
          <div class="time dir"><div><b>Amistoso</b><small>clima tranquilo</small></div></div>
        </div>`;

    // Classificação completa do grupo; clicar numa seleção abre a ficha dela
    // Classificação de TODOS os grupos da Copa; o grupo da seleção vem primeiro e a linha dela fica destacada
    const tabelaDe = lista => `<table class="grupo"><tr><th>#</th><th>Seleção</th><th>J</th><th>V</th><th>E</th><th>D</th><th>GP</th><th>GC</th><th>SG</th><th>Pts</th></tr>${lista.map((l, i) => `<tr class="${l.t === pais ? 'eu' : ''} clic" onclick="shVerSelecao('${enc(l.t)}')"><td>${i + 1}</td><td><span class="lf">${flagPequena(l.t)}${esc(l.t)}</span></td><td>${l.j}</td><td>${l.v}</td><td>${l.e}</td><td>${l.d}</td><td>${l.gp}</td><td>${l.gc}</td><td>${(l.sg > 0 ? '+' : '')}${l.sg}</td><td><b>${l.pts}</b></td></tr>`).join('')}</table>`;
    const gruposCopa = copa ? Object.keys(copa.grupos || {}).map(nome => ({ nome, lista: tabelaGrupo(copa, nome) })) : [];
    gruposCopa.sort((a, b) => (a.lista.some(l => l.t === pais) ? -1 : 0) - (b.lista.some(l => l.t === pais) ? -1 : 0));
    const tabela = gruposCopa.length
      ? gruposCopa.map(g => `<div class="grupo-bloco"><h4 class="grupo-tit">Grupo ${esc(g.nome)}</h4>${tabelaDe(g.lista)}</div>`).join('')
      : '<p class="vazio">Classificação aparece quando a Copa começar.</p>';

    // Calendário: todas as competições da seleção (Copa, Nations League, Copa América), em ordem de data
    const todos = competicoesDe(pais);
    const proxComp = todos.find(x => x.ga == null);
    const calendario = todos.map(j => {
      const eu = j.a === pais ? j.b : j.a;
      const lado = j.a === pais ? 'a' : 'b';
      const fa = lado === 'a' ? j.ga : j.gb, fb = lado === 'a' ? j.gb : j.ga;
      const res = j.ga == null ? '' : (fa > fb ? 'V' : fa < fb ? 'D' : 'E');
      const placar = j.ga == null ? '—' : `${fa} x ${fb} ${res}`;
      const marca = j === proxComp ? ' · próximo' : '';
      const clique = /^Copa do Mundo/.test(j.comp) ? ` clic" onclick="shVerSelecao('${enc(eu)}')` : '';
      return `<div class="jogo${clique}"><div><small>${esc(j.comp)}</small><b>vs ${esc(eu)}</b><small>${dataCurta(j.data)} · ${esc(NOME_FASE[j.fase] || j.fase || '')}${marca}</small></div><span class="res ${res.toLowerCase()}">${placar}</span></div>`;
    }).join('') || '<p class="vazio">Nenhum jogo marcado ainda.</p>';

    const destaques = plantel.slice(0, 3).map(p => `<div class="jogo"><b>${esc(p.name)}</b><span class="res">${p.ovr} OVR</span></div>`).join('') || '<p class="vazio">Sem destaques.</p>';
    const ultimos = jogados.slice(-3).reverse().map(j => {
      const eu = j.a === pais ? j.b : j.a;
      const fa = j.a === pais ? j.ga : j.gb, fb = j.a === pais ? j.gb : j.ga;
      const cls = fa > fb ? 'v' : fa < fb ? 'd' : 'e';
      return `<div class="msg"><small>${dataCurta(j.data)} · ${esc(NOME_FASE[j.fase] || '')}</small>${esc(pais)} ${fa} x ${fb} ${esc(eu)} <span class="res ${cls}">${fa > fb ? 'V' : fa < fb ? 'D' : 'E'}</span></div>`;
    }).join('') || '<p class="vazio">Nenhum jogo disputado ainda.</p>';

    // Estatísticas da Copa inteira (todas as seleções)
    let estat = '<p class="vazio">Estatísticas aparecem quando a Copa começar.</p>';
    if (copa) {
      const lista = Object.keys(CTX.mapa).map(id => ({ id, p: CTX.mapa[id].p, pais: CTX.mapa[id].pais, st: statsJ(copa, id) }));
      estat = boardEstatistica('Artilheiros', 'g', 'Gols', lista)
        + boardEstatistica('Assistências', 'a', 'Assist.', lista)
        + boardEstatistica('Jogos disputados', 'j', 'Jogos', lista)
        + boardEstatistica('Cartões amarelos', 'am', 'Amarelos', lista)
        + boardEstatistica('Expulsões', 'vm', 'Vermelhos', lista);
    }

    // ---- Início / Táticas / Competições (layout simples, igual ao do clube) ----
    const advP = proxComp ? (proxComp.a === pais ? proxComp.b : proxComp.a) : null;
    const jogarP = (proxComp && typeof window.jogoSelecaoBloqueando === 'function' && window.jogoSelecaoBloqueando())
      ? `<button type="button" data-sj="jogar-vivo" style="display:block;margin:10px auto 0;position:relative;z-index:2;background:#16a34a;color:#fff;border:0;border-radius:10px;padding:10px 18px;font-weight:800;font-size:0.9rem;cursor:pointer">⚽ Jogar partida</button>`
      : '';
    const heroProx = proxComp ? `<div class="duelo">
          <div class="time">${flag(pais)}<div><b>${esc(pais)}</b><small>${posicao ? posicao + 'º do grupo' : 'Seleção'}</small></div></div>
          <div class="agenda"><small>próximo jogo</small><b>${dataCurta(proxComp.data)}</b><small>${esc(proxComp.comp)}</small>${jogarP}</div>
          <div class="time dir"><div><b>${esc(advP)}</b><small>adversário</small></div>${flag(advP)}</div>
        </div>` : '<p class="vazio">Sem jogo pendente.</p>';
    const grupoPaisAch = gruposCopa.find(g => g.lista.some(l => l.t === pais));
    const grupoPais = grupoPaisAch ? tabelaDe(grupoPaisAch.lista) : '<p class="vazio">A classificação aparece quando a Copa começar.</p>';
    const agendaHtml = todos.filter(x => x.ga == null).slice(0, 6).map(j => {
      const eu = j.a === pais ? j.b : j.a;
      return `<div class="jogo"><div><b>vs ${esc(eu)}</b><small>${esc(j.comp)} · ${dataCurta(j.data)}</small></div></div>`;
    }).join('') || '<p class="vazio">Nenhum jogo marcado.</p>';
    const artHtml = plantel.map(p => ({ p, g: (copa && copa.art && copa.art[p.id]) || 0 })).filter(x => x.g > 0).sort((a, b) => b.g - a.g).slice(0, 5)
      .map(x => `<div class="jogo"><b>${esc(x.p.name)}</b><span class="res">${x.g} gol${x.g > 1 ? 's' : ''}</span></div>`).join('') || '<p class="vazio">Sem gols ainda.</p>';
    const lesHtml = plantel.filter(p => (p.lesao || 0) > 0).map(p => `<div class="jogo"><b>${esc(p.name)}</b><span class="res">${p.lesao} d</span></div>`).join('') || '<p class="vazio">Ninguém lesionado.</p>';
    const taticaHtml = taticaSel(pais);
    const nlX = ((F() && F().ABAS_EXTRA) || []).find(x => x.id === 'nl');
    const nlHtml = nlX ? nlX.render() : '<p class="vazio">Competição indisponível.</p>';


    return `
${DEFS}
<section class="sh-root ${tema}" aria-label="Início da seleção">
  <section class="copa-banner">
    <div>
      <small>${modoCopa ? esc(rotComp) : copa ? esc(rotComp) + ' · encerrada' : 'Amistoso internacional'}</small>
      <h2>${copa ? esc(ano) : 'Amistoso'}</h2>
    </div>
    <p class="copa-host">${modoCopa ? esc(isMundial ? (SEDES[ano] || (copa && copa.sede) || '') : ((copa && (copa.sede || copa.nome)) || '')) : copa ? (campeaoCopa ? 'Campeã' : perdeuFinal ? 'Vice-campeã' : encerradaCopa ? 'Eliminada · ' + esc(NOME_FASE[ultJ.fase] || 'fase final') : 'Copa encerrada') : 'Período de amistosos'}</p>
  </section>
  <div class="app">
    <nav class="painel" aria-label="Seções">
      <div class="item on" role="tab" tabindex="0" data-nav="trilha" onclick="shAba('trilha')">Início <i>${esc(pais)}</i></div>
      <div class="item" role="tab" tabindex="0" data-nav="taticas" onclick="shAba('taticas')">Táticas <i>4-3-3</i></div>
      <div class="item" role="tab" tabindex="0" data-nav="competicoes" onclick="shAba('competicoes')">Competições <i>Nations</i></div>
    </nav>
    <main class="col">
      <section class="bloco" data-aba="trilha">
        <h3>${esc(proxComp ? proxComp.comp : rotComp)} <small>${proxComp ? esc(NOME_FASE[proxComp.fase] || '') : 'sem jogo pendente'}</small></h3>
        ${typeof window.painelAoVivoSel === 'function' ? window.painelAoVivoSel() : ''}
        ${F() && F().blocoConfirmacao ? F().blocoConfirmacao(pais) : ''}
        ${heroProx}
        <div class="sh-grid2">
          <section class="bloco"><h3>Classificação do grupo</h3>${grupoPais}</section>
          <section class="bloco"><h3>Artilharia do time</h3>${artHtml}</section>
          <section class="bloco"><h3>Agenda</h3><div class="jogos-lista">${agendaHtml}</div></section>
          <section class="bloco"><h3>Lesionados e suspensos</h3>${lesHtml}</section>
        </div>
        <button type="button" class="btn-volta" onclick="shAba('convocacao')">Convocação e elenco →</button>
      </section>
      <section class="bloco" data-aba="convocacao" hidden>
        <h3>Elenco <small>${plantel.length} convocados de ${tamAtual} · clique no cabeçalho para ordenar · clique no jogador para ver a ficha</small></h3>
        ${seletorTamanho(pais)}
        ${painelCandidatos(pais)}
        ${bannerConvocacao(plantel, tamAtual)}
        <div class="prog-conv"><div class="prog-barra"><i style="width:${Math.min(100, Math.round(plantel.length / tamAtual * 100))}%"></i></div><span>${plantel.length} de ${tamAtual} convocados</span></div>
        <div id="sh-elenco">${tabelaElencoOrd()}</div>
      </section>
      <section class="bloco" data-aba="taticas" hidden><h3>Formação <small>titulares sugeridos pelo elenco convocado</small></h3>${taticaHtml}</section>
      <section class="bloco" data-aba="competicoes" hidden><h3>Nations League <small>única competição da seleção no momento</small></h3>${nlHtml}</section>
      <section class="bloco" id="sh-detalhe" data-aba="detalhe" hidden></section>
    </main>
  </div>
</section>`;
  }

  // Seletor de tamanho da convocação (só para o técnico da seleção)
  // Lista de candidatos da seleção (todos os jogadores da nacionalidade), com filtro por posição
  const POS_FILTRO = { todos: 'Todos', GOL: 'Goleiros', LAT: 'Laterais', ZAG: 'Zagueiros', VOL: 'Volantes', MEI: 'Meio-campistas', ATA: 'Atacantes' };
  const grupoPosCand = pos => ({ GOL: 'GOL', ZAG: 'ZAG', LAT: 'LAT', ALA: 'LAT', VOL: 'VOL', MEI: 'MEI', ATA: 'ATA', PONTA: 'ATA' }[pos] || 'MEI');
  window.FOOTVR_SEL_CAND = window.FOOTVR_SEL_CAND || { filtro: 'todos' };
  // Cor de cada posição (mesma em filtro, linha e chip dos convocados)
  const COR_POS = { GOL: '#eab308', LAT: '#3b82f6', ZAG: '#16a34a', VOL: '#f97316', MEI: '#a855f7', ATA: '#ef4444' };
  function painelCandidatos(pais){
    if (!(S.sel && S.sel.tecnico === pais) || !F() || !F().candidatosDe) return '';
    const s = F().squad(pais), cheia = s.ids.length >= s.n, f = window.FOOTVR_SEL_CAND.filtro;
    const todos = F().candidatosDe(pais);
    const cand = todos.filter(p => f === 'todos' || grupoPosCand(p.pos) === f);
    const convocados = s.ids.map(id => F().resolver(id, pais)).filter(Boolean).map(x => x.p);
    const clube = p => (F().clubeDeCand ? F().clubeDeCand(p.id) : '');
    const chipF = Object.keys(POS_FILTRO).map(k => {
      const on = k === f, cor = COR_POS[k] || '#0f172a';
      return `<button type="button" data-cfil="${k}" style="${BTN_TAM}${on ? ';background:' + cor + ';color:#fff;border-color:' + cor : ''}">${k !== 'todos' ? `<i style="width:8px;height:8px;border-radius:50%;background:${COR_POS[k]};display:inline-block;margin-right:6px${on ? ';background:#fff' : ''}"></i>` : ''}${POS_FILTRO[k]}</button>`;
    }).join('');
    const linhas = cand.map(p => {
      const g = grupoPosCand(p.pos), cor = COR_POS[g] || '#94a3b8';
      return `<div data-linha data-nome="${esc(String(p.name).toLowerCase())}" style="display:flex;align-items:center;gap:10px;padding:9px 10px;border:1px solid #e2e8f0;border-left:4px solid ${cor};border-radius:10px;margin-bottom:6px;background:#fff">
        <span data-ver="${esc(p.id)}" data-pais="${esc(pais)}" title="Ver estatísticas" style="flex:1;min-width:0;cursor:pointer"><b style="display:block;color:#0f172a;font-size:0.9rem">${esc(p.name)}</b><small style="color:#64748b;font-size:0.74rem">${esc(clube(p) || '—')}</small></span>
        <span style="background:${cor};color:#fff;font-size:0.68rem;font-weight:800;padding:3px 8px;border-radius:6px;min-width:40px;text-align:center">${esc(p.pos || '')}</span>
        <span style="color:#b45309;font-weight:900;width:30px;text-align:right">${p.ovr || ''}</span>
        <button type="button" data-conv="add" data-id="${esc(p.id)}" data-pais="${esc(pais)}" ${cheia ? 'disabled' : ''} style="${BTN_TAM}${cheia ? ';opacity:.45;cursor:not-allowed' : ''}">Convocar</button></div>`;
    }).join('');
    const faixaConv = ['GOL', 'LAT', 'ZAG', 'VOL', 'MEI', 'ATA'].map(g => {
      const lista = convocados.filter(p => grupoPosCand(p.pos) === g);
      if (!lista.length) return '';
      const cor = COR_POS[g];
      return `<div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-top:6px"><span style="min-width:96px;font-size:0.72rem;font-weight:800;color:${cor}">${POS_FILTRO[g]} (${lista.length})</span>${lista.map(p => `<button type="button" data-conv="rem" data-id="${esc(p.id)}" data-pais="${esc(pais)}" title="Toque para dispensar" style="display:inline-flex;align-items:center;gap:6px;padding:4px 10px;border-radius:8px;border:0;background:${cor};color:#fff;font-weight:700;font-size:0.74rem;cursor:pointer">${esc(p.name)} ✕</button>`).join('')}</div>`;
    }).join('');
    return `<div style="margin:12px 0;background:#ffffff;border:1px solid #e2e8f0;border-radius:14px;padding:14px;color:#0f172a">
      <div style="display:flex;justify-content:space-between;align-items:baseline;gap:8px;flex-wrap:wrap"><b>Jogadores para convocar</b><span style="color:#64748b;font-size:0.78rem">${cand.length} na lista · ${s.ids.length}/${s.n} convocados${cheia ? ' · lista cheia' : ''}</span></div>
      <input type="search" data-cbusca placeholder="Digite o nome do jogador..." style="width:100%;box-sizing:border-box;margin:10px 0 2px;padding:9px 12px;border-radius:10px;border:1px solid #cbd5e1;background:#fff;color:#0f172a;font-size:0.9rem;outline:none" />
      <div style="display:flex;flex-wrap:wrap;gap:6px;margin:10px 0">${chipF}</div>
      <div data-ficha-cand style="display:none;margin:0 0 10px;background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:12px"></div>
      <div style="max-height:360px;overflow:auto">${linhas || '<p style="color:#94a3b8">Ninguém nessa posição.</p>'}</div>
      <div style="margin-top:12px;padding-top:10px;border-top:1px solid #e2e8f0"><small style="color:#64748b;font-size:0.72rem;font-weight:700;letter-spacing:.04em;text-transform:uppercase">Convocados (${convocados.length}/${s.n}) · toque para dispensar</small><div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:6px">${faixaConv || '<span style="color:#94a3b8;font-size:0.8rem">Ninguém convocado ainda.</span>'}</div></div>
    </div>`;
  }
  function painelCandidatosAntigo(pais){
    if (!(S.sel && S.sel.tecnico === pais) || !F() || !F().candidatosDe) return '';
    const s = F().squad(pais), cheia = s.ids.length >= s.n, f = window.FOOTVR_SEL_CAND.filtro;
    const cand = F().candidatosDe(pais).filter(p => f === 'todos' || grupoPosCand(p.pos) === f);
    const convocados = s.ids.map(id => F().resolver(id, pais)).filter(Boolean).map(x => x.p);
    const chipF = Object.keys(POS_FILTRO).map(k => `<button type="button" data-cfil="${k}" style="${BTN_TAM}${k === f ? ';' + BTN_TAM_ON : ''}">${POS_FILTRO[k]}</button>`).join('');
    const linhas = cand.map(p => `<div data-linha data-nome="${esc(String(p.name).toLowerCase())}" style="display:flex;align-items:center;gap:10px;padding:8px 4px;border-bottom:1px solid #e5e7eb"><span data-ver="${esc(p.id)}" data-pais="${esc(pais)}" title="Ver estatísticas" style="flex:1;color:#0f172a;font-weight:600;cursor:pointer;text-decoration:underline dotted #94a3b8;text-underline-offset:3px">${esc(p.name)}</span><span style="color:#64748b;font-size:0.75rem;width:44px">${esc(p.pos || '')}</span><span style="color:#b45309;font-weight:800;width:32px;text-align:right">${p.ovr || ''}</span><button type="button" data-conv="add" data-id="${esc(p.id)}" data-pais="${esc(pais)}" ${cheia ? 'disabled' : ''} style="${BTN_TAM}${cheia ? ';opacity:.45;cursor:not-allowed' : ''}">Convocar</button></div>`).join('');
    return `<div style="margin:12px 0;background:#ffffff;border:1px solid #e2e8f0;border-radius:14px;padding:14px;color:#0f172a">
      <div style="display:flex;justify-content:space-between;align-items:baseline;gap:8px;flex-wrap:wrap"><b style="color:#0f172a">Jogadores de ${esc(pais)} para convocar</b><span style="color:#64748b;font-size:0.78rem">${cand.length} na lista · ${s.ids.length}/${s.n} convocados${cheia ? ' · lista cheia' : ''}</span></div>
      <input type="search" data-cbusca placeholder="Digite o nome do jogador..." style="width:100%;box-sizing:border-box;margin:10px 0 2px;padding:9px 12px;border-radius:10px;border:1px solid #cbd5e1;background:#fff;color:#0f172a;font-size:0.9rem;outline:none" />
      <div style="display:flex;flex-wrap:wrap;gap:6px;margin:10px 0">${chipF}</div>
      <div style="margin:8px 0 12px"><small style="color:#64748b;font-size:0.72rem;font-weight:700;letter-spacing:.04em;text-transform:uppercase">Convocados · toque para dispensar</small><div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:6px">${convocados.map(p => `<button type="button" data-conv="rem" data-id="${esc(p.id)}" data-pais="${esc(pais)}" style="${BTN_TAM_ON};padding:4px 10px;font-size:0.74rem">${esc(p.name)} ✕</button>`).join('')}</div></div>
      <div data-ficha-cand style="display:none;margin:0 0 10px;background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:12px"></div>
      <div style="max-height:360px;overflow:auto">${linhas || '<p style="color:#94a3b8">Ninguém nessa posição.</p>'}</div>
    </div>`;
  }
  const BTN_TAM = 'display:inline-flex;align-items:center;padding:6px 12px;border-radius:999px;border:1px solid #cbd5e1;background:#fff;color:#334155;font-weight:700;font-size:0.8rem;cursor:pointer';
  const BTN_TAM_ON = 'background:#0f172a;color:#fff;border-color:#0f172a';
  function seletorTamanho(pais){
    if (!(S.sel && S.sel.tecnico === pais) || !F() || !F().squad) return '';
    const n = F().squad(pais).n || 23;
    return `<div class="sel-tam-ini" style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:12px 0 4px"><span style="font-size:0.75rem;font-weight:700;color:#64748b;letter-spacing:.04em;text-transform:uppercase;margin-right:4px">Tamanho da lista</span>${[23, 24, 25, 26].map(k => `<button type="button" data-tam="${k}" data-pais="${esc(pais)}" style="${BTN_TAM}${k === n ? ';' + BTN_TAM_ON : ''}">${k} · ${k === 26 ? 'TORNEIO OFICIAL · AMISTOSOS' : 'AMISTOSOS'}</button>`).join('')}</div>`;
  }

  // ---------- Troca de abas (menu lateral) ----------
  window.shAba = function(aba){
    const raiz = document.querySelector('.sh-root'); if (!raiz) return;
    if (CTX && aba !== 'detalhe') CTX.aba = aba;
    const navAba = aba === 'detalhe' ? ((CTX && CTX.voltar) || 'trilha') : aba;
    raiz.querySelectorAll('.painel .item').forEach(x => x.classList.toggle('on', x.dataset.nav === navAba));
    raiz.querySelectorAll('[data-aba]').forEach(s => { s.hidden = s.dataset.aba !== aba; });
  };
  window.shVoltar = function(){ window.shAba((CTX && CTX.voltar) || 'trilha'); };

  // Elenco: convocados e quem está fora, numa tabela só, ordenável clicando no cabeçalho da coluna
  function linhasElenco(pais, copa, plantel){
    const status = statusDoElenco(plantel);
    const dentro = plantel.map(p => ({ p, conv: true, st: copa ? statsJ(copa, p.id) : null, sit: status(p) }));
    // só os convocados (23); quem está fora não aparece na lista
    return dentro;
  }
  function tabelaCandidatosLista(pais){
    const F2 = F(); return (F2 && F2.candidatosDe ? F2.candidatosDe(pais) : []).slice(0, 25);
  }
  // empréstimo de um jogador (mapa de empréstimos do jogo, pelo nome normalizado); null se não estiver emprestado
  function empDe(p){
    try {
      if (typeof MAPA_EMPRESTADOS_FORA_PADRAO === 'undefined' || typeof normTxt !== 'function') return null;
      const e = MAPA_EMPRESTADOS_FORA_PADRAO[normTxt(p.name)];
      return e ? { destino: e.destino, ate: e.ate } : null;
    } catch (err) { return null; }
  }
  function valorOrd(r, k){
    if (k === 'nome') return (r.p.name || '').toLowerCase();
    if (k === 'pos') return r.p.pos || '';
    if (k === 'ovr') return r.p.ovr || 0;
    if (k === 'sit') return r.conv ? 0 : 1;
    return r.st ? (r.st[k] || 0) : -1;
  }
  function tabelaElencoOrd(){
    const { linhas, pais, ord } = CTX.elenco;
    const cab = [['nome','Jogador'],['pos','Pos.'],['ovr','OVR'],['j','J'],['g','G'],['a','A'],['am','AM'],['vm','VM'],['sit','Situação']];
    const lista = linhas.slice().sort((x, y) => {
      const a = valorOrd(x, ord.k), b = valorOrd(y, ord.k);
      const c = typeof a === 'string' ? a.localeCompare(b) : a - b;
      return c * ord.d || (x.conv === y.conv ? (y.p.ovr || 0) - (x.p.ovr || 0) : (x.conv ? -1 : 1));
    });
    const th = cab.map(([k, rot]) => `<th class="ord${ord.k === k ? ' on' : ''}" onclick="shOrdenar('${k}')">${rot}${ord.k === k ? (ord.d > 0 ? ' ▲' : ' ▼') : ''}</th>`).join('');
    const corpo = lista.map(r => {
      const v = k => r.st ? r.st[k] : '—';
      // emprestado a outro clube (mesmo cadastro do jogo): linha cinza, com o clube de destino
      const emp = empDe(r.p);
      const sit = emp ? { txt: 'Emprestado ao ' + emp.destino, cls: 'emp' } : r.sit;
      return `<tr class="clic${emp ? ' emp-l' : ''}" onclick="shClique(event,'${enc(r.p.id)}','${enc(pais)}')"><td><b>${esc(r.p.name || '—')}</b></td><td>${esc(r.p.pos || '')}</td><td><span class="ovr ${(r.p.ovr || 0) >= 85 ? 'a' : ''}">${r.p.ovr || '—'}</span></td><td>${v('j')}</td><td>${v('g')}</td><td>${v('a')}</td><td>${v('am')}</td><td>${v('vm')}</td><td><span class="tag ${sit.cls}">${esc(sit.txt)}</span></td></tr>`;
    }).join('');
    return `<table class="tabela"><tr>${th}</tr>${corpo || '<tr><td colspan="9" class="vazio">Sem jogadores.</td></tr>'}</table>`;
  }
  window.shOrdenar = function(k){
    if (!CTX || !CTX.elenco) return;
    const o = CTX.elenco.ord;
    CTX.elenco.ord = o.k === k ? { k, d: -o.d } : { k, d: (k === 'nome' || k === 'pos') ? 1 : -1 };
    const box = document.getElementById('sh-elenco'); if (box) box.innerHTML = tabelaElencoOrd();
  };

  function mostrarDetalhe(html){
    const box = document.getElementById('sh-detalhe'); if (!box || !CTX) return;
    box.innerHTML = html;
    if (CTX.aba !== 'detalhe') CTX.voltar = CTX.aba;
    window.shAba('detalhe');
  }

  // ---------- Fichas (jogador e seleção) ----------
  window.shVerJogador = function(idE, paisE){
    if (!CTX) return;
    const id = dec(idE);
    const info = CTX.mapa[id]; if (!info || !info.p) return;
    const p = info.p, pais = info.pais || dec(paisE);
    const st = statsJ(CTX.copa, id);
    const gols = CTX.copa ? golsDoJogador(CTX.copa, id) : [];
    const lista = gols.map(({ j, n }) => `<div class="jogo"><div><b>${esc(j.a)} x ${esc(j.b)}</b><small>${dataCurta(j.data)} · ${esc(NOME_FASE[j.fase] || '')}</small></div><span class="res v">${n} gol${n > 1 ? 's' : ''}</span></div>`).join('')
      || `<p class="vazio">${CTX.copa ? 'Nenhum gol na Copa ainda.' : 'Sem dados de Copa.'}</p>`;
    const v = k => CTX.copa ? st[k] : '—';
    const cards = [['Jogos', v('j')], ['Gols', v('g')], ['Assistências', v('a')], ['Amarelos', v('am')], ['Vermelhos', v('vm')]];
    const lesao = (p.lesao || 0) > 0 ? ` · lesionado (${p.lesao} d)` : '';
    mostrarDetalhe(`
      <div class="det-head">${flag(pais)}<div><small>${esc(pais)}</small><h3>${esc(p.name || '—')}</h3><small>${esc(p.pos || '')}${p.age ? ' · ' + p.age + ' anos' : ''} · OVR ${p.ovr || '—'}${esc(lesao)}</small></div><button type="button" class="btn-volta" onclick="shVoltar()">← voltar</button></div>
      <div class="det-stats">${cards.map(([k, val]) => `<div><b>${val}</b><small>${k}</small></div>`).join('')}</div>
      <h4 class="det-sub">Gols na Copa</h4>
      <div class="jogos-lista">${lista}</div>`);
  };

  window.shVerSelecao = function(paisE){
    if (!CTX) return;
    const pais = dec(paisE), copa = CTX.copa;
    const classi = copa ? classificacao(copa, pais) : null;
    const linha = classi ? classi.lista.find(l => l.t === pais) : null;
    const pos = linha ? classi.lista.indexOf(linha) + 1 : 0;
    const resumo = linha ? [
      ['Posição', pos + 'º'], ['Jogos', linha.j], ['Vitórias', linha.v], ['Empates', linha.e], ['Derrotas', linha.d],
      ['Gols pró', linha.gp], ['Gols contra', linha.gc], ['Saldo', (linha.sg > 0 ? '+' : '') + linha.sg], ['Pontos', linha.pts]
    ] : [];
    const jogosT = copa ? jogosDe(copa, pais) : [];
    const jogosHtml = jogosT.map(j => {
      const eu = j.a === pais ? j.b : j.a;
      const lado = ladoDe(j, pais);
      const fa = lado === 'a' ? j.ga : j.gb, fb = lado === 'a' ? j.gb : j.ga;
      const res = j.ga == null ? '' : (fa > fb ? 'V' : fa < fb ? 'D' : 'E');
      const placar = j.ga == null ? '—' : `${fa} x ${fb} ${res}`;
      const gols = j.ga == null ? '' : golsTxt(j, lado);
      return `<div class="jogo clic" onclick="shVerSelecao('${enc(eu)}')"><div><b>${esc(pais)} x ${esc(eu)}</b><small>${dataCurta(j.data)} · ${esc(NOME_FASE[j.fase] || '')}${gols ? ' · gols: ' + gols : ''}</small></div><span class="res ${res.toLowerCase()}">${placar}</span></div>`;
    }).join('');
    mostrarDetalhe(`
      <div class="det-head">${flag(pais)}<div><small>Seleção</small><h3>${esc(pais)}</h3><small>${classi ? 'Grupo ' + esc(classi.nome) : (copa ? 'Fora da Copa' : 'Sem dados de Copa')}</small></div><button type="button" class="btn-volta" onclick="shVoltar()">← voltar</button></div>
      ${resumo.length ? `<div class="det-stats">${resumo.map(([k, val]) => `<div><b>${val}</b><small>${k}</small></div>`).join('')}</div>` : ''}
      <h4 class="det-sub">Jogos na Copa</h4>
      <div class="jogos-lista">${jogosHtml || '<p class="vazio">Sem jogos.</p>'}</div>
      <h4 class="det-sub">Elenco</h4>
      ${tabelaElenco(elenco(pais), copa, pais)}`);
  };

  function selecaoAtiva(){
    return (S && S.sel && S.sel.v === 1 && S.sel.tecnico) || null;
  }

  // A Início do CLUBE não é mais trocada. A seleção abre pelo botão da bandeira (selecoes.js chama esta função).
  // Sem seleção comandada, devolve null e a tela antiga da seleção é usada.
  // dados para a tela da seleção no visual do clube (selecao-tela.js)
  window.FOOTVR_SEL_DADOS = { competicoesDe, copaDaSelecao, classificacao, elenco, statsJ, dataCurta, tabelaGrupo, NOME_FASE };
  window.FOOTVR_TELA_SELECAO_INICIO = function(){
    try {
      const pais = selecaoAtiva();
      if (!pais) return null;
      return renderSelecao(pais, copaDaSelecao(pais));
    } catch (e) {
      console.warn('[inicio-selecao] tela da seleção voltou ao padrão:', e);
      return null;
    }
  };
})();

// Seletor de tamanho da convocação (23 a 26): fica fora do IIFE para funcionar mesmo sem a tela da seleção carregada
document.addEventListener('click', e => {
  const b = e.target && e.target.closest ? e.target.closest('[data-tam]') : null;
  if (!b || !window.FOOTVR_SELECOES || !window.FOOTVR_SELECOES.definirTamanho) return;
  window.FOOTVR_SELECOES.definirTamanho(b.dataset.pais, +b.dataset.tam);
  if (typeof salvar === 'function') salvar();
  if (typeof render === 'function') render();
  if (window.shAba) window.shAba('convocacao');
}, true);

// Convocar / dispensar e filtro por posição na aba Elenco da seleção
document.addEventListener('click', e => {
  const t = e.target && e.target.closest ? e.target.closest('[data-conv],[data-cfil]') : null;
  if (!t || !window.FOOTVR_SELECOES) return;
  if (t.dataset.cfil) { window.FOOTVR_SEL_CAND.filtro = t.dataset.cfil; }
  else if (t.dataset.conv === 'rem') { window.FOOTVR_SELECOES.dispensarJog(t.dataset.pais, t.dataset.id); }
  else if (t.dataset.conv === 'add') {
    const r = window.FOOTVR_SELECOES.convocarJog(t.dataset.pais, t.dataset.id);
    if (r === 'cheia' && typeof aviso === 'function') aviso('Lista cheia: o torneio aceita 23 e os amistosos 26.');
  }
  else { return; }
  if (typeof salvar === 'function') salvar();
  if (typeof render === 'function') render();
  if (window.shAba) window.shAba('convocacao');
}, true);

// Busca por nome dentro do painel de candidatos (filtra na hora, sem recarregar a tela)
document.addEventListener('input', e => {
  const q = e.target && e.target.matches && e.target.matches('[data-cbusca]') ? e.target : null;
  if (!q) return;
  const termo = q.value.trim().toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  document.querySelectorAll('[data-linha]').forEach(l => {
    const nome = (l.dataset.nome || '').normalize('NFD').replace(/[̀-ͯ]/g, '');
    l.style.display = !termo || nome.includes(termo) ? 'flex' : 'none';
  });
});

// Estatísticas do jogador ao clicar no nome (no painel de candidatos)
function fichaCandidato(id, pais){
  const x = window.FOOTVR_SELECOES && window.FOOTVR_SELECOES.resolver(id, pais);
  const box = document.querySelector('[data-ficha-cand]');
  if (!x || !x.p || !box) return;
  const p = x.p, n = v => (v || 0);
  const item = (rot, val) => `<div style="background:#fff;border:1px solid #e2e8f0;border-radius:10px;padding:8px 10px;text-align:center"><div style="font-size:1.25rem;font-weight:800;color:#0f172a">${val}</div><div style="font-size:0.7rem;color:#64748b;font-weight:700;text-transform:uppercase;letter-spacing:.03em">${rot}</div></div>`;
  box.innerHTML = `<div style="display:flex;justify-content:space-between;align-items:baseline;gap:8px;flex-wrap:wrap;margin-bottom:8px"><b style="color:#0f172a">${esc(p.name)}</b><small style="color:#64748b">${esc(p.pos || '')} · OVR ${p.ovr || '—'} · no save atual</small></div>
    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(90px,1fr));gap:8px">${item('Jogos', n(p.jogosCarr))}${item('Gols', n(p.goals))}${item('Assistências', n(p.ast))}${item('Amarelos', n(p.amarelos))}${item('Vermelhos', n(p.vermelhos))}${item('Lesões', n(p.lesCarr))}</div>`;
  box.style.display = 'block';
}
document.addEventListener('click', e => {
  const t = e.target && e.target.closest ? e.target.closest('[data-ver]') : null;
  if (!t) return;
  fichaCandidato(t.dataset.ver, t.dataset.pais);
}, true);
