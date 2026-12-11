/* =====================================================================
   FootVR · v3.2 · DESIGN NOVO
   Carregado depois de app.js, vivo.js e ui.js. Substitui a moldura
   do jogo (shell: menu + topo) e dá ao Início um destaque do próximo
   jogo e uma faixa de números do clube. Os botões continuam usando as
   mesmas ações (data-acao) do jogo, então nada da lógica muda.
   ===================================================================== */
(function(){
  'use strict';
  if (typeof shell !== 'function') return;

  /* v3.4: no visual clássico, só põe o botão para voltar ao visual novo na barra lateral antiga */
  if (window.FOOTVR_CLASSICO) {
    const _shellOrig = shell;
    shell = function(){
      let html = _shellOrig.apply(this, arguments);
      if (typeof html !== 'string') return html;
      // fica no rodapé fixo do menu, acima de Salvar/Sair (sempre visível)
      const botao = `<button type="button" onclick="trocarVisual('novo')" title="Trocar para o visual novo" `
        + 'style="flex:1 0 100%;display:flex;align-items:center;justify-content:center;gap:8px;padding:9px 10px;border-radius:10px;cursor:pointer;'
        + 'background:linear-gradient(90deg,#22c55e,#16a34a);color:#fff;border:0;font-weight:800;font-size:.82rem">✨ Usar visual novo</button>';
      // item 'Seleções & Copa' no menu lateral antigo, depois de Competições
      const _tecSelCls = (typeof S !== 'undefined' && S && S.sel && S.sel.tecnico) ? S.sel.tecnico : null;
      const btnSel = '<button class="fm-nav-btn' + (tela === 'selecoes' ? ' active' : '') + '" onclick="if(window.FOOTVR_SELECOES&&window.FOOTVR_SELECOES.abrirMinhaSelecao){window.FOOTVR_SELECOES.abrirMinhaSelecao();}else{tela=\'selecoes\';render();}"><span class="fm-nav-ico">🌎</span> <span>' + (_tecSelCls ? 'Seleção · ' + esc(_tecSelCls) : 'Seleção') + '</span></button>';
      const btnEu = '<button class="fm-nav-btn' + (tela === 'copaseu' ? ' active' : '') + '" data-acao="tela" data-v="copaseu"><span class="fm-nav-ico">🏆</span> <span>Copas Europeias</span></button>';
      const ic = html.indexOf('data-v="comp"'); if (ic >= 0) { const fb = html.indexOf('</button>', ic) + 9; html = html.slice(0, fb) + btnSel + html.slice(fb); }
      const i = html.indexOf('<div class="fm-nav-footer"');
      if (i < 0) return html;
      const fimTag = html.indexOf('>', i) + 1;
      return html.slice(0, fimTag) + botao + html.slice(fimTag);
    };
    return;
  }

  /* ---------------- CONCEITO C: menu no topo, agrupado ---------------- */
  // ordem pedida: o que se usa mais primeiro; itens relacionados ficam numa lista (▾)
  const MENU = [
    ['hub', 'Início'],
    ['tatica', 'Táticas'],
    ['Elenco', [['jogadores', 'Jogadores', 'lista, posições e cartas'], ['treinos', 'Treino', 'carga e foco da semana'], ['dm', 'Departamento médico', 'lesões e recuperação'], ['vestiario', 'Vestiário', 'líderes, grupos e clima'], ['bastidores', 'Bastidores (Celular)', 'grupo do elenco e empresários'], ['base48', 'Base e peneira', 'categorias de base e peneiras']]],
    ['Jogos', [['calendario', 'Calendário', 'próximos jogos e resultados'], ['comp', 'Competições', 'tabelas e chaveamentos'], ['mundo', 'Resultados pelo mundo', 'placares das ligas de fora'], ['clubes', 'Clubes', 'todos os clubes e elencos'], ['estat48', 'Estatísticas e históricos', 'campeões e recordes de todos os tempos'], ['selecoes', 'Seleções', 'seleções, Copa e convites'], ['convoc48', 'Convocações', 'datas FIFA e seus convocados']]],
    ['Mercado', [['mercado', 'Transferências', 'comprar, vender e emprestar'], ['scout', 'Scout', 'olheiros e indicações de jogadores']]],
    ['Clube', [['diretoria', 'Diretoria', 'presidente, vice, bicho e eleições'], ['parcerias', 'Parcerias (Satélites)', 'clubes parceiros e empréstimos de base'], ['estrutura', 'Estrutura', 'estádio, CT e base'], ['financas', 'Finanças', 'caixa, receitas e patrocínio'], ['salarios48', 'Salários e contratos', 'folha e contratos do elenco'], ['historico', 'Histórico do clube', 'títulos, temporadas, vendas e jogos'], ['seguidores', 'Mais seguidos', 'ranking de torcida nas redes']]],
    ['Carreira', [['trofeus', 'Minha carreira', 'seus títulos, temporadas e clubes'], ['emprego48', 'Emprego e reputação', 'diretoria, vestiário e torcida'], ['mercadotec', 'Mercado de técnicos', 'vagas, escada da carreira e candidaturas']]],
  ];
  const TITULO = { bastidores:'Celular do Técnico', parcerias:'Clubes Parceiros', diretoria:'Administrativo do clube', mercadotec:'Mercado de técnicos', trofeus:'Minha carreira', mundo:'Resultados pelo mundo', historico:'Histórico do clube', hub:'Início', inbox:'Caixa de entrada', elenco:'Plantel', tatica:'Táticas', treinos:'Treino', dm:'Departamento médico', vestiario:'Vestiário',
    calendario:'Calendário', comp:'Competições', mercado:'Transferências', clubes:'Clubes', estrutura:'Estrutura do clube', financas:'Finanças',
    seguidores:'Clubes mais seguidos', selecoes:'Seleção', copaseu:'Copas Europeias', prejogo:'Relação da partida', jogo:'Partida ao vivo', resultados:'Resultados da rodada' };

  const P = {
    inbox:'<path d="M4 6h16v12H4z"/><path d="m4 7 8 6 8-6"/>',
    save:'<path d="M5 3h11l3 3v15H5z"/><path d="M8 3v6h8V3M8 21v-7h8v7"/>',
    exit:'<path d="M14 4h5v16h-5"/><path d="M10 8l-4 4 4 4M6 12h10"/>',
    play:'<path d="M8 5v14l11-7z"/>',
    pin:'<path d="M12 21s-6-5.6-6-11a6 6 0 0 1 12 0c0 5.4-6 11-6 11z"/><circle cx="12" cy="10" r="2.2"/>',
    chev:'<path d="m6 9 6 6 6-6"/>',
  };
  const ic = (n, s = 20) => `<svg class="v32-ic" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[n] || ''}</svg>`;

  function botaoAcao(a){
    const st = 'class="fm-btn-continue v32-cta"';
    // v3.43: na tela de resultados o botão conclui a rodada (antes, com a partida ainda em memória, mandava para a mesma tela)
    if (tela === 'resultados') return `<button ${st} data-acao="concluir-rodada">Continuar ${ic('play',15)}</button>`;
    if (live && live.fim) return `<button ${st} data-acao="ir-resultados">Continuar ${ic('play',15)}</button>`;
    if (live && !live.fim) return `<span class="v32-live"><i></i>Ao vivo${live.d && typeof rotuloDia === 'function' ? ' · ' + esc(String(rotuloDia(live.d)).split('·')[0].trim()) : ''}</span>`;
    if (tela === 'resultados') return `<button ${st} data-acao="concluir-rodada">Continuar ${ic('play',15)}</button>`;
    if (tela === 'prejogo') return `<button ${st} data-acao="iniciar-partida-oficial">Rolar a bola ${ic('play',15)}</button>`;
    if (tela === 'hub') return `<button ${st} data-acao="abrir-prejogo-hub">${a ? 'Jogar' : 'Avançar dia'} ${ic('play',15)}</button>`;
    return `<button ${st} data-acao="jogar">${a ? 'Jogar' : 'Avançar dia'} ${ic('play',15)}</button>`;
  }

  function menuTopo(){
    const base = MENU.map(([a, b]) => {
      if (!Array.isArray(b)) return `<button type="button" class="v32-mi ${tela === a ? 'on' : ''}" data-acao="tela" data-v="${a}" ${tela === a ? 'aria-current="page"' : ''}>${b}</button>`;
      const atual = (typeof ui !== 'undefined' && ui.m48) || tela, ativo = b.some(([v]) => v === atual || v === tela && !(typeof ui !== 'undefined' && ui.m48));
      return `<div class="v32-mg ${ativo ? 'on' : ''}">
        <button type="button" class="v32-mi ${ativo ? 'on' : ''}" data-acao="tela" data-v="${b[0][0]}" aria-haspopup="true">${a}${ic('chev', 14)}</button>
        <div class="v32-dd" role="menu">${b.map(([v, nome, sub]) => `<button type="button" role="menuitem" class="v32-ddi ${(((typeof ui !== 'undefined' && ui.m48) || tela) === v) ? 'on' : ''}" data-acao="tela" data-v="${v}"><b>${nome}</b><small>${sub}</small></button>`).join('')}</div>
      </div>`;
    }).join('');
    const tecSel = (typeof S !== 'undefined' && S && S.sel && S.sel.tecnico) ? S.sel.tecnico : null;
    if (!tecSel) return base;
    const flagHtml = (window.FOOTVR_SELECOES && window.FOOTVR_SELECOES.bandeira) ? window.FOOTVR_SELECOES.bandeira(tecSel, 18) : '🌍';
    const pendSel = typeof window.jogoPendenteSelecao === 'function' ? window.jogoPendenteSelecao() : null;
    const bgSel = pendSel ? '#f59e0b' : (tela === 'selecoes' ? '#16a34a' : 'rgba(22,163,74,.14)');
    const txSel = (pendSel || tela === 'selecoes') ? '#fff' : '#15803d';
    const bdSel = pendSel ? '#d97706' : (tela === 'selecoes' ? '#16a34a' : 'rgba(22,163,74,.35)');
    return base + `<button type="button" class="v32-mi ${tela === 'selecoes' ? 'on' : ''}" onclick="if(window.FOOTVR_SELECOES&&window.FOOTVR_SELECOES.abrirMinhaSelecao){window.FOOTVR_SELECOES.abrirMinhaSelecao('jogos');}else{tela='selecoes';render();}" title="${pendSel ? 'DIA DE JOGO DA SELEÇÃO: ' + esc(pendSel.j.a + ' x ' + pendSel.j.b) : 'Comandar a seleção de ' + esc(tecSel) + ' (Escalação, Tática, Convocação e Jogos)'}" style="display:inline-flex;align-items:center;gap:6px;background:${bgSel};color:${txSel};border:1px solid ${bdSel};border-radius:999px;padding:5px 12px;font-weight:800">${flagHtml}<span>${pendSel ? '⚽ JOGAR · ' : ''}${esc(tecSel)}</span></button>`;
  }

  shell = function(conteudo){
    const m = meu(), a = adversarioDoDia(), d = S.calendario[S.dia];
    const naoLidas = (S.inbox || []).filter(x => !x.lida).length;
    const c1 = m.c1 || '#7A0A2E', c2 = m.c2 || '#ffffff';
    const data = dataTxt(Math.min(S.dia, S.calendario.length - 1), true);
    const iniLiga = (S.calendario || []).findIndex(c => c.tipo === 'liga');
    const pre = iniLiga < 0 || S.dia < iniLiga;
    // v3.98: na tela de resultados o subtítulo é o dia que acabou de ser jogado (antes mostrava o próximo dia)
    const dJogado = tela === 'resultados' ? ((window._ultimosResultadosLive && window._ultimosResultadosLive.d) || (typeof live !== 'undefined' && live && live.d) || (S.dia > 0 ? S.calendario[S.dia - 1] : null)) : null;
    const dd = dJogado || d;
    const fase = dd ? (dd.tipo === 'liga' ? `Brasileirão Série ${m.div} · ${rotuloDia(dd)}` : rotuloDia(dd)) : 'Fim de temporada';
    const semAbas = tela === 'jogo' || tela === 'prejogo' || tela === 'resultados';
    return `
    <div class="fm-app v32-app v32c" style="--club-c1:${c1};--club-c2:${c2};">
      <header class="v32-nav-top">
        <button type="button" class="v32-brand" data-acao="tela" data-v="hub" title="Início">${crest(m, 30)}<span><b>${esc(m.name)}</b><small>${esc(S.tecnico || 'Técnico')}</small></span></button>
        <nav class="v32-menu" aria-label="Menu principal">${menuTopo()}</nav>
        <div class="v32-nav-dir fm-topbar-right">
          <button type="button" class="v32-ib ${tela === 'inbox' ? 'on' : ''}" data-acao="tela" data-v="inbox" title="Caixa de entrada">${ic('inbox', 18)}${naoLidas ? `<span class="v32-badge">${naoLidas > 99 ? '99+' : naoLidas}</span>` : ''}</button>
          <span class="v32-data">${data}</span>
          <div class="v32-mg v32-mais">
            <button type="button" class="v32-ib" title="Salvar ou sair" aria-haspopup="true">⋯</button>
            <div class="v32-dd v32-dd-dir" role="menu">
              <button type="button" role="menuitem" class="v32-ddi" data-acao="salvar-rapido" id="btn-salvar-lateral" onclick="if(window.executarSalvarRapido) window.executarSalvarRapido(this);"><b>${ic('save', 15)} Salvar jogo</b><small>grava a carreira agora</small></button>
              <button type="button" role="menuitem" class="v32-ddi" onclick="if(window.abrirEscolhaSalvamento) window.abrirEscolhaSalvamento();"><b>🔁 Salvamento automático</b><small>${window.FOOTVR_MODO_SAVE ? 'hoje: ' + window.FOOTVR_MODO_SAVE() + ' · toque para mudar' : 'escolha de quanto em quanto tempo salvar'}</small></button>
              ${S && S.mundoOff ? '<button type="button" role="menuitem" class="v32-ddi" data-mundo="religar"><b>🌍 Resultados pelo mundo</b><small>desligado · toque para voltar a abrir depois de cada rodada</small></button>' : ''}
              <button type="button" role="menuitem" class="v32-ddi" onclick="trocarVisual('classico')"><b>🎨 Visual clássico</b><small>volta ao visual antigo (dá para trocar de novo)</small></button>
              <button type="button" role="menuitem" class="v32-ddi" data-acao="sair-jogo"><b>${ic('exit', 15)} Sair</b><small>volta ao menu inicial</small></button>
            </div>
          </div>
          ${botaoAcao(a)}
        </div>
      </header>
      <main class="fm-main v32-main">
        ${(tela === 'hub' || tela === 'jogo') ? '' : `<div class="v32-pg"><h1>${tela === 'selecoes' && S && S.sel && S.sel.tecnico ? 'Seleção · ' + esc(S.sel.tecnico) : (TITULO[tela] || '')}</h1><span>${pre ? 'Pré-temporada · ' : ''}${esc(fase)}</span></div>`}
        <div class="fm-subnav v32-subnav" style="${semAbas ? 'display:none !important' : ''}">${typeof renderFmSubnavContextual === 'function' ? renderFmSubnavContextual(tela) : ''}</div>
        <div class="fm-content v32-content">${conteudo}</div>
      </main>
    </div>`;
  };

  /* ---------------- INÍCIO: saudação + destaque estilo transmissão + cartões ---------------- */
  const lumi = c => { const x = String(c || '').replace('#', ''); if (x.length < 6) return 0.5; const n = parseInt(x.slice(0, 6), 16); return (0.2126 * (n >> 16 & 255) + 0.7152 * (n >> 8 & 255) + 0.0722 * (n & 255)) / 255; };
  // cor da faixa de cada time: a cor do clube, mas nunca preta demais nem branca demais (texto branco por cima)
  const corFaixa = t => { const c = t.c1 || '#26282E', l = lumi(c); return (l < 0.07 || l > 0.72) ? '#26282E' : c; };
  const corBarra = t => [t.c1, t.c2, '#A1A1AA'].find(x => x && lumi(x) > 0.18 && lumi(x) < 0.92) || '#A1A1AA';
  // v3.31: barras de estatística na cor da camisa de cada time, sempre diferentes entre si
  const hexRgb = c => { const x = String(c || '').replace('#', ''); const n = parseInt((x.length === 3 ? x.replace(/./g, '$&$&') : x).slice(0, 6), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
  const distCor = (a, b) => { const p = hexRgb(a), q = hexRgb(b); return Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]); };
  const corCamisa = t => [t.c1, t.c2].filter(Boolean).find(x => lumi(x) > .05 && lumi(x) < .93) || '#64748B';
  function coresBarras(th, ta){
    const h = corCamisa(th);
    const opc = [ta.c1, ta.c2].filter(Boolean).filter(x => lumi(x) > .05 && lumi(x) < .93);
    let a = opc.find(x => distCor(x, h) > 110) || null;
    if (!a) a = distCor('#94A3B8', h) > 110 ? '#94A3B8' : '#F59E0B';
    return [h, a];
  }
  window.FOOTVR_CORES_BARRAS = coresBarras;

  function saudacao(m){
    const h = new Date().getHours(), oi = h < 12 ? 'Bom dia' : h < 18 ? 'Boa tarde' : 'Boa noite';
    let prox = null; try { prox = proximoConfrontoReal(m); } catch (e) {}
    const nome = String(S.tecnico || '').split(' ')[0] || 'treinador';
    return `<div class="v32-hello"><h1>${oi}, ${esc(nome)}.</h1><p>${prox && prox.opp ? `${esc(prox.compNome || 'Próximo jogo')} contra o ${esc(prox.opp.name)} é o próximo compromisso.` : 'Sem jogos marcados por enquanto.'}</p></div>`;
  }

  function hero(m){
    let prox = null; try { prox = proximoConfrontoReal(m); } catch (e) {}
    if (!prox || !prox.opp) return '';
    const opp = prox.opp, casa = prox.casa, h = casa ? m : opp, aw = casa ? opp : m;
    let pre = null;
    try { const aH = adversarioDoDia(); if (aH && aH.opp && aH.opp.id === opp.id) pre = dadosPreJogo(aH); } catch (e) {}
    const est = (!casa && opp.estadio && opp.estadio.nome) ? opp.estadio.nome : (m.estadio && m.estadio.nome) || '';
    let odds = '';
    try {
      const dd = (mediaOvr(m) - mediaOvr(opp)) + (casa ? 2.5 : -2.5), pE = 0.28 - Math.min(0.14, Math.abs(dd) * 0.01);
      const pV = (1 - pE) / (1 + Math.exp(-dd / 4.5)), pD = 1 - pE - pV, pH = casa ? pV : pD, pA = casa ? pD : pV;
      odds = `<small>${esc(h.short || h.name)} ${Math.round(pH*100)}%</small>
        <div class="v32-odds" title="Chance estimada: ${esc(h.short)} ${Math.round(pH*100)}% · empate ${Math.round(pE*100)}% · ${esc(aw.short)} ${Math.round(pA*100)}%">
          <i style="flex:${pH};background:${corBarra(h)}"></i><i style="flex:${pE};background:#52525b"></i><i style="flex:${pA};background:${corBarra(aw)}"></i></div>
        <small>${esc(aw.short || aw.name)} ${Math.round(pA*100)}%</small>`;
    } catch (e) {}
    const pos = t => typeof posDe === 'function' ? posDe(t) + 'º' : '';
    const dia = (prox.dataStr || '').split(',')[0];
    return `<section class="v32-tv" style="--cor-h:${corFaixa(h)};--cor-a:${corFaixa(aw)}">
      <div class="v32-tv-in">
        <div class="v32-tv-t">${crest(h, 96)}<div><span>Mandante · ${pos(h)}</span><b class="${h.name.length > 14 ? 'longo' : ''}">${esc(h.name)}</b></div></div>
        <div class="v32-tv-bug"><span class="c">${esc(prox.compNome || '')}</span><span class="hr">${pre ? esc(pre.hora) : 'VS'}</span><span class="d">${esc(dia)}${est ? ' · ' + esc(est) : ''}</span></div>
        <div class="v32-tv-t r"><div><span>Visitante · ${pos(aw)}</span><b class="${aw.name.length > 14 ? 'longo' : ''}">${esc(aw.name)}</b></div>${crest(aw, 96)}</div>
      </div>
      <div class="v32-tv-pe">${odds}<button type="button" class="v32-tv-btn" data-acao="tela" data-v="prejogo">Escalar time</button></div>
    </section>`;
  }

  function bento(m){
    try {
      const dir = S.diretoria ?? 50, tor = S.torcida ?? 50;
      let meta = ''; try { const mt = typeof metaPara === 'function' ? metaPara(m.div, typeof rankBase === 'function' ? rankBase(S.teams, m) : 1, m) : null; meta = mt ? mt.txt : ''; } catch (e) {}
      const corDir = dir >= 60 ? 'var(--ok-tx)' : dir >= 35 ? 'var(--warn-tx)' : 'var(--bad-tx)';
      const c1 = `<div class="v32-box"><h4>Confiança da diretoria</h4><div class="v32-big">${dir}%</div><div class="v32-muted">${meta ? 'Meta: ' + esc(meta) : 'confiança no seu trabalho'}</div>
        <div class="v32-ring" style="--p:${dir};--cor:${corDir}"><span>${dir}</span></div>
        <h4 style="margin-top:18px">Torcida</h4><div class="v32-linha"><div class="v32-bar"><i style="width:${tor}%;background:var(--warn-tx)"></i></div><b>${tor}%</b></div>${window.FV_EMPREGO ? FV_EMPREGO.mini() : ''}</div>`;

      // atenção hoje: o que precisa de ação, cada item leva direto ao problema para resolver
      const it = [], ps = m.players || [];
      const nTit = (m.lineup || []).filter(Boolean).length;
      if (nTit < 11) it.push(['var(--bad-tx)', `Faltam ${11 - nTit} titular${11 - nTit > 1 ? 'es' : ''} na escalação`, 'tatica']);
      const risco = ps.filter(p => p.lesao > 0).length; if (risco) it.push(['var(--bad-tx)', `${risco} no departamento médico`, 'dm']);
      const propLista = typeof propostasPendentesInbox === 'function'
        ? propostasPendentesInbox()
        : (S.inbox || []).filter(x => x && !x.arquivada && !x.processada && ((S.propostas || []).some(pr => String(pr.id) === String(x.propId)) || (typeof empregoPendente === 'function' && empregoPendente(x))));
      const prop = propLista.length;
      if (prop) it.push(['var(--warn-tx)', `${prop} proposta${prop > 1 ? 's' : ''} para responder`, 'propostas']);
      const tit = (m.lineup || []).filter(Boolean).map(id => ps.find(p => p.id === id)).filter(Boolean);
      const cans = tit.filter(p => p.energy < 70).length; if (cans) it.push(['var(--warn-tx)', `${cans} titular${cans > 1 ? 'es' : ''} cansado${cans > 1 ? 's' : ''}`, 'tatica']);
      const fimP = ps.filter(p => p.anos <= 1 && !p.emp).length, fimE = ps.filter(p => p.anos <= 1 && p.emp).length;
      if (fimP) it.push(['#64D2FF', `${fimP} contrato${fimP > 1 ? 's' : ''} no último ano`, 'contratos']);
      if (fimE) it.push(['#a855f7', `${fimE} empréstimo${fimE > 1 ? 's' : ''} termina${fimE > 1 ? 'm' : ''} no fim da temporada`, 'contratos']);
      const nl = (S.inbox || []).filter(x => x && !x.arquivada && !x.lida).length; if (nl && !prop) it.push(['#64D2FF', `${nl} mensage${nl > 1 ? 'ns' : 'm'} nova${nl > 1 ? 's' : ''}`, 'nao-lidas']);
      const c2 = `<div class="v32-box"><h4>Atenção hoje</h4>${it.length ? it.slice(0, 5).map(([cor, txt, v]) =>
        `<button type="button" class="v32-row v32-row-btn" data-acao="ir-pendencia" data-v="${v}"><span class="v32-dot" style="background:${cor}"></span><b>${txt}</b><span class="v32-seta">›</span></button>`).join('')
        : `<div class="v32-row"><span class="v32-dot" style="background:var(--ok-tx)"></span><b>Tudo pronto para o jogo</b></div>`}</div>`;

      const forma = ps.filter(p => !(p.lesao > 0)).sort((a, b) => b.ovr - a.ovr).slice(0, 5);
      const corEn = e => e >= 75 ? 'var(--ok-tx)' : e >= 50 ? 'var(--warn-tx)' : 'var(--bad-tx)';
      const c3 = `<div class="v32-box"><h4>Em forma</h4>${forma.map(p => `<button type="button" class="v32-row v32-row-btn" data-acao="ver-jog" data-v="${p.id}" data-t="${m.id}">
        <span class="v32-av">${p.ovr}</span><b>${esc(p.name)}</b><div class="v32-bar v32-bar-s"><i style="width:${Math.round(p.energy)}%;background:${corEn(p.energy)}"></i></div></button>`).join('')}</div>`;

      const cl = typeof classDiv === 'function' ? classDiv(m.div) : [];
      const pts = t => (t.st ? t.st.v * 3 + t.st.e : 0);
      const idx = cl.findIndex(t => t.id === m.id);
      const lista = cl.slice(0, 4).map((t, i) => [t, i]);
      if (idx >= 4) lista.push([cl[idx], idx]);
      const c4 = `<div class="v32-box"><h4>${m.div === 'A' ? 'Brasileirão' : 'Série ' + esc(m.div)}</h4>${lista.map(([t, i]) =>
        `<div class="v32-row ${t.id === m.id ? 'eu' : ''}"><em>${i + 1}</em>${crest(t, 20)}<b>${esc(t.name)}</b><em>${pts(t)}</em></div>`).join('')}
        <button type="button" class="v32-link" data-acao="tela" data-v="comp">Ver tabela completa ›</button></div>`;
      // v3.97: a mini-tabela saiu daqui (a tabela completa já aparece logo abaixo no Início)
      return `<section class="v32-bento v32-bento3">${c1}${c2}${c3}</section>`;
    } catch (e) { return ''; }
  }

  /* ---------------- PLANTEL: painel-resumo do elenco ---------------- */
  function resumoElenco(m){
    try {
      const ps = m.players || [], n = ps.length || 1;
      const med = f => ps.reduce((s, p) => s + (f(p) || 0), 0) / n;
      const ovr = med(p => p.ovr), idade = med(p => p.age);
      const valorTot = ps.reduce((s, p) => s + (typeof valor === 'function' ? valor(p) : 0), 0);
      const fol = typeof folha === 'function' ? folha(m) : ps.reduce((s, p) => s + (p.sal || 0), 0);
      const din = v => typeof dinheiro === 'function' ? dinheiro(v) : Math.round(v);
      const les = ps.filter(p => p.lesao > 0).length, fim = ps.filter(p => p.anos <= 1).length;
      const top = ps.slice().sort((a, b) => b.ovr - a.ovr)[0];
      const est = ps.filter(p => { const s = typeof selecaoDoJogador === 'function' ? selecaoDoJogador(p) : (p.nac || 'Brasil'); return s && !/^bra/i.test(s); }).length;
      const t = (rot, val, sub, cor) => `<div class="v32-st"><span class="v32-st-r">${rot}</span><b${cor ? ` style="color:${cor}"` : ''}>${val}</b><span class="v32-st-s">${sub}</span></div>`;
      return `<section class="v32-resumo">
        <div class="v32-res-dest">${top ? `<div class="v32-res-top"><span>Destaque do elenco</span><b>${esc(top.name)}</b><em>${top.ovr} · ${esc(top.pos)} · ${top.age} anos</em></div>` : ''}</div>
        ${t('Jogadores', ps.length, `${est} estrangeiros`)}
        ${t('Força média', ovr.toFixed(1), `idade média ${idade.toFixed(1)}`)}
        ${t('Valor do elenco', din(valorTot), 'estimativa de mercado')}
        ${t('Folha salarial', din(fol), 'por mês')}
        ${t('Dep. médico', les, les === 1 ? 'lesionado' : 'lesionados', les ? 'var(--bad-tx)' : '')}
        ${t('Contratos', fim, 'no último ano', fim ? 'var(--warn-tx)' : '')}
      </section>`;
    } catch (e) { return ''; }
  }
  /* v3.31: fundo da cartinha puxa a cor do clube (a mais forte entre c1 e c2, nunca branca nem preta demais) */
  if (typeof cartaJogador === 'function'){
    const _cj = cartaJogador;
    cartaJogador = function(t, p){
      const h = _cj.apply(this, arguments);
      try {
        if (typeof h !== 'string' || !t) return h;
        const cs = [t.c1, t.c2].filter(Boolean), boa = cs.find(c => { const l = lumi(c); return l > .06 && l < .8; });
        if (!boa) return h;
        return h.replace(/<div([^>]*?)class="([^"]*pcard[^"]*)"([^>]*?)style="([^"]*)"/, (m0, a1, cl, a2, st) => `<div${a1}class="${cl}"${a2}style="--tc:${boa};${st}"`);
      } catch (e) { return h; }
    };
  }
  if (typeof telaElenco === 'function'){
    const _te = telaElenco;
    telaElenco = function(){
      const html = _te.apply(this, arguments);
      if (typeof html !== 'string' || !S || !S.teams) return html;
      return `<div class="v32-plantel">${resumoElenco(meu())}${html}</div>`;
    };
  }

  /* ---------------- PARTIDA AO VIVO: placar de TV ---------------- */
  if (typeof telaJogo === 'function'){
    const _tj = telaJogo;
    telaJogo = function(){
      const html = _tj.apply(this, arguments);
      if (typeof html !== 'string' || !live || !live.meu) return html;
      const pt = live.meu, th = S.teams[pt.h], ta = S.teams[pt.a];
      const [bh, ba] = coresBarras(th, ta);
      return `<div class="v32-jogo" style="--cor-h:${corFaixa(th)};--cor-a:${corFaixa(ta)};--bar-h:${bh};--bar-a:${ba}">${html}</div>`;
    };
  }
  // quem marcou, embaixo do nome de cada time (o jogo não mostrava no placar)
  function marcadores(){
    try {
      if (tela !== 'jogo' || !live || !live.meu) return;
      const pt = live.meu, raiz = document.querySelector('.v32-jogo .placar'); if (!raiz) return;
      ['h', 'a'].forEach(k => {
        const caixa = raiz.querySelector(k === 'h' ? '.placar-faixa > .t:not(.dir)' : '.placar-faixa > .t.dir'); if (!caixa) return;
        const alvo = caixa.querySelector('b') && caixa.querySelector('b').parentElement; if (!alvo) return;
        let el = alvo.querySelector('.v32-marc'); if (!el) { el = document.createElement('small'); el.className = 'v32-marc'; alvo.appendChild(el); }
        const t = S.teams[pt.lados[k].tid];
        const txt = pt.gols.filter(g => g.t === k).map(g => { const p = typeof jog === 'function' ? jog(t, g.pid) : null; const nm = p ? p.name.split(' ').slice(-1)[0] : 'Gol'; return `${nm} ${g.min}'`; }).join(' · ');
        const novo = txt ? '⚽ ' + txt : '';
        if (el.textContent !== novo) el.textContent = novo;
      });
      const tp = document.querySelector('.v32-jogo .placar-centro .v32-tempo');
      const tempo = live.fim ? 'Encerrado' : pt.min <= 45 ? '1º tempo' : '2º tempo';
      if (!tp) { const c = document.querySelector('.v32-jogo .placar-centro'); if (c) { const s = document.createElement('span'); s.className = 'v32-tempo'; s.textContent = tempo; c.appendChild(s); } }
      else if (tp.textContent !== tempo) tp.textContent = tempo;
    } catch (e) {}
  }
  // estatísticas: o jogo gera spans soltos (valor, nome, valor, barra); viram cartõezinhos
  function agruparStats(){
    try {
      const box = document.querySelector('.v32-jogo #stats'); if (!box || box.querySelector('.v32-stat')) return;
      const k = [...box.children]; if (k.length < 4) return;
      let out = '';
      for (let i = 0; i + 3 < k.length; i += 4){
        const [a, rot, b, bar] = k.slice(i, i + 4);
        out += `<div class="v32-stat"><div class="v32-stat-l"><span>${a.textContent}</span><small>${rot.textContent}</small><span>${b.textContent}</span></div>${bar.outerHTML}</div>`;
      }
      box.innerHTML = out;
    } catch (e) {}
  }
  if (typeof atualizarLive === 'function'){
    const _al = atualizarLive;
    atualizarLive = function(){ const r = _al.apply(this, arguments); marcadores(); agruparStats(); return r; };
  }

  /* ---------------- CLUBES: mesma lista de cartões do Mercado + cabeçalho de destaque ---------------- */
  if (typeof telaClubesAba === 'function'){
    const _tc = telaClubesAba;
    telaClubesAba = function(){
      const html = _tc.apply(this, arguments);
      return typeof html === 'string' ? `<div class="v32-mercado v32-clubes">${html}</div>` : html;
    };
  }

  /* ---------------- MERCADO: moldura moderna ---------------- */
  if (typeof telaMercado === 'function'){
    const _tm = telaMercado;
    telaMercado = function(){
      const html = _tm.apply(this, arguments);
      if (typeof html !== 'string') return html;
      return `<div class="v32-mercado">${html}</div>`;
    };
  }

  if (typeof telaHub === 'function'){
    const _th = telaHub;
    telaHub = function(){
      let html = _th.apply(this, arguments);
      if (typeof html !== 'string' || !S || !S.teams) return html;
      const m = meu();
      // v3.27: nas outras abas (Próxima partida, Estatísticas, Rumores) o conteúdo da aba vai direto para o topo do meio
      const visao = !ui.hubAba || ui.hubAba === 'visao';
      // algumas abas antigas trazem um </div> sobrando, que fechava a moldura e jogava a coluna da direita para baixo
      try { const tp = document.createElement('template'); tp.innerHTML = html; html = tp.innerHTML; } catch (e) {}
      const centro = visao ? `<div class="v32-hub">${saudacao(m)}${hero(m)}${bento(m)}${html}</div>` : `<div class="v32-hub v32-hub-aba">${html}</div>`;
      let esq = '', dir = '';
      try { esq = ladoEsq(m); dir = ladoDir(m); } catch (e) {}
      if (!esq && !dir) return centro;
      return `<div class="v32-hubw"><aside class="v32-lado">${esq}</aside>${centro}<aside class="v32-lado">${dir}</aside></div>`;
    };
  }

  /* ---------------- v3.23: colunas laterais do Início (só em tela larga) ---------------- */
  const din = v => typeof dinheiro === 'function' ? dinheiro(v) : Math.round(v);
  const vazio = t => `<div class="v32-row"><span class="v32-dot" style="background:var(--tx4)"></span><b style="color:var(--tx3);font-weight:500">${t}</b></div>`;
  function formaDe(t){
    const r = [];
    (S.resultados || []).forEach(x => (x.jogos || []).forEach(j => {
      if (j.h !== t.id && j.a !== t.id) return;
      const c = j.h === t.id; let gp = c ? j.gh : j.ga, gc = c ? j.ga : j.gh;
      if (j.pen) { gp = c ? j.pen[0] : j.pen[1]; gc = c ? j.pen[1] : j.pen[0]; }
      r.push(gp > gc ? 'V' : gp < gc ? 'D' : 'E');
    }));
    const ult = t.ult || [];
    return (r.length > ult.length ? r : ult).slice(-5);
  }
  function boxClube(m){
    const cl = typeof classDiv === 'function' ? classDiv(m.div) : [];
    const idx = cl.findIndex(t => t.id === m.id);
    const f = formaDe(m);
    const ps = m.players || [];
    const moral = ps.length ? Math.round(ps.reduce((s, p) => s + (p.morale || 60), 0) / ps.length) : 0;
    const liga = typeof divNome === 'function' ? divNome(m) : (m.div === 'A' ? 'Série A' : 'Série ' + m.div);
    const lin = (r, v) => `<div class="v32-lr"><span>${r}</span><b>${v}</b></div>`;
    return `<div class="v32-box v32-lclube">
      <div class="v32-lc-top">${crest(m, 52)}<div><b>${esc(m.name)}</b><small>${esc(String(liga).split('·')[0].trim())}${idx >= 0 ? ' · ' + (idx + 1) + 'º' : ''} · força ${m.base || '-'}</small></div></div>
      <div class="v32-lr"><span>Últimos jogos</span><span class="v32-forma">${f.length ? f.map(k => `<i class="${k}">${k}</i>`).join('') : '<small>sem jogos</small>'}</span></div>
      ${lin('Caixa', din(m.caixa ?? S.caixa ?? 0))}
      ${lin('Técnico', esc(S.tecnico || '-'))}
      ${lin('Moral do elenco', moral + '%')}
    </div>`;
  }
  function corCompAgenda(rot) {
    const t = String(rot || '').toLowerCase();
    if (/libertadores/.test(t)) return 'background:#fef3c7;color:#92400e;border:1px solid #f59e0b';
    if (/sul-?americana/.test(t)) return 'background:#e0f2fe;color:#0369a1;border:1px solid #38bdf8';
    if (/copa do brasil|copa/.test(t)) return 'background:#d1fae5;color:#065f46;border:1px solid #10b981';
    if (/brasileir|série a|serie a/.test(t)) return 'background:#dcfce7;color:#15803d;border:1px solid #4ade80';
    if (/série b|serie b/.test(t)) return 'background:#ecfccb;color:#3f6212;border:1px solid #84cc16';
    if (/mundial|intercontinental|recopa|supercopa/.test(t)) return 'background:#fee2e2;color:#991b1b;border:1px solid #f87171';
    return 'background:#f3e8ff;color:#6d28d9;border:1px solid #c084fc';
  }
  function boxAgenda(m){
    const cal = S.calendario || [], it = [];
    for (let i = S.dia; i < cal.length && it.length < 6; i++){
      const d = cal[i]; let j = null;
      try { j = (typeof jogosDoDia === 'function' ? jogosDoDia(d) || [] : []).find(x => x && (x.h === m.id || x.a === m.id)); } catch (e) {}
      let rot = ''; try { rot = typeof rotuloDia === 'function' ? String(rotuloDia(d)).split(',')[0].replace('Campeonato ', '').replace(/\s*\(.*\)\s*/, '') : ''; } catch (e) {}
      if (d && d.tipo === 'liga' || /^Rodada/i.test(rot)) rot = m.div === 'A' ? 'Brasileirão' : (typeof divNome === 'function' ? String(divNome(m)).split('·')[0].trim() : 'Liga');
      else if (d && d.tipo === 'copa') rot = 'Copa do Brasil';
      const data = typeof dataTxt === 'function' ? dataTxt(i, false) : i + 1;
      if (j) {
        const casa = j.h === m.id;
        const o = S.teams[casa ? j.a : j.h];
        const escRiv = o && typeof crest === 'function' ? crest(o, 18) : '';
        const badgeLocal = casa
          ? '<span style="background:#16a34a;color:#fff;font-size:.62rem;font-weight:900;padding:2px 6px;border-radius:6px;letter-spacing:.03em;flex-shrink:0">🏠 CASA</span>'
          : '<span style="background:#ea580c;color:#fff;font-size:.62rem;font-weight:900;padding:2px 6px;border-radius:6px;letter-spacing:.03em;flex-shrink:0">✈️ FORA</span>';
        it.push(`<div class="v32-row" style="padding:7px 8px;border-radius:10px;background:${casa ? '#f0fdf4' : '#fff7ed'};border:1px solid ${casa ? '#bbf7d0' : '#fed7aa'};margin-bottom:5px;gap:6px">
          <em class="v32-dt" style="font-weight:800;color:#475569;min-width:34px !important">${data}</em>
          ${badgeLocal}
          ${escRiv}
          <b style="font-size:.8rem;color:#0f172a">${o ? esc(o.short || o.name) : 'Jogo'}</b>
          <small style="${corCompAgenda(rot)};font-size:.64rem;font-weight:800;padding:2px 7px;border-radius:999px;max-width:86px;overflow:hidden;text-overflow:ellipsis">${esc(rot || 'Jogo')}</small>
        </div>`);
      } else {
        it.push(`<div class="v32-row v32-folga" style="padding:5px 8px;border-radius:8px;background:#f8fafc;margin-bottom:4px"><em class="v32-dt">${data}</em><b style="font-size:.78rem">Treino · sem jogo</b><small class="v32-tg">${esc(rot || 'rodada')}</small></div>`);
      }
    }
    return `<div class="v32-box"><h4>Agenda</h4>${it.join('') || vazio('Temporada encerrada')}<button type="button" class="v32-link" data-acao="tela" data-v="calendario">Ver calendário ›</button></div>`;
  }
  function boxDM(m){
    const ps = m.players || [], l = [];
    ps.filter(p => p.lesao > 0).sort((a, b) => b.lesao - a.lesao).forEach(p => l.push(['🩹', p, `${p.lesao} ${p.lesao > 1 ? 'jogos' : 'jogo'}`, 'var(--bad-tx)']));
    ps.filter(p => p.susp > 0).forEach(p => l.push(['🟥', p, `suspenso ${p.susp > 1 ? p.susp + ' jogos' : '1 jogo'}`, 'var(--bad-tx)']));
    ps.filter(p => !(p.susp > 0) && (p.amarelos || 0) >= 2).forEach(p => l.push(['🟨', p, 'pendurado', 'var(--warn-tx)']));
    return `<div class="v32-box"><h4>Lesões e suspensões</h4>${l.slice(0, 6).map(([ic, p, t, c]) => `<button type="button" class="v32-row v32-row-btn" data-acao="ver-jog" data-v="${p.id}" data-t="${m.id}"><span>${ic}</span><b>${esc(p.name)}</b><small style="color:${c};font-weight:700">${t}</small></button>`).join('') || vazio('Elenco todo disponível')}
      ${l.length > 6 ? `<button type="button" class="v32-link" data-acao="tela" data-v="dm">+${l.length - 6} no departamento médico ›</button>` : ''}</div>`;
  }
  function estiloNoticia(txt) {
    const t = String(txt || '').toLowerCase();
    if (/multa|demit|protest|crise|vet[ao]/.test(t)) return ['🚨', '#dc2626', '#fef2f2', 'ALERTA'];
    if (/conquista|campe[aã]o|t[ií]tulo|ta[cç]a/.test(t)) return ['🏆', '#d97706', '#fffbeb', 'TÍTULO'];
    if (/mercado|proposta|troca|contrat|vend|empr[eé]st/.test(t)) return ['🔄', '#2563eb', '#eff6ff', 'MERCADO'];
    if (/les[aã]o|dm|sacrif[íi]cio|m[ée]dic/.test(t)) return ['🏥', '#ea580c', '#fff7ed', 'DM'];
    return ['⚽', '#16a34a', '#f0fdf4', 'CLUBE'];
  }
  function boxNoticias(){
    const l = (S.noticias || []).filter(n => n.temp === S.temporada).slice(0, 5);
    return `<div class="v32-box"><h4>Notícias e rumores</h4>${l.map((n, i) => {
      const [ic, cor, bg, tag] = estiloNoticia(n.txt);
      const dt = typeof dataTxt === 'function' && n.dia != null ? dataTxt(Math.max(0, n.dia), false) : '';
      return `<button type="button" class="v32-row v32-row-btn v32-not" data-noticia="${i}" title="Ler a matéria" style="background:${bg};border:1px solid ${cor}26;border-left:3.5px solid ${cor};border-radius:10px;padding:8px 10px;margin:0 0 6px;width:100%;align-items:flex-start;gap:8px">
        <span style="font-size:1rem;line-height:1.2;flex-shrink:0">${ic}</span>
        <div style="flex:1;min-width:0;text-align:left">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;margin-bottom:2px">
            <span style="font-size:.6rem;font-weight:900;color:${cor};letter-spacing:.06em">${tag}</span>
            <em style="font-size:.66rem !important;color:#64748b !important;font-weight:700">${dt}</em>
          </div>
          <b style="font-size:.78rem;line-height:1.35;color:#0f172a !important;white-space:normal !important;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden">${esc(n.txt)}</b>
        </div>
      </button>`;
    }).join('') || vazio('Nenhuma notícia por enquanto')}</div>`;
  }

  /* ---------- v3.26: matéria completa ao clicar numa notícia ---------- */
  const VEICULOS = ['ge.globo', 'ESPN', 'UOL Esporte', 'Lance!', 'TNT Sports', 'Placar', 'CNN Esportes', 'Gazeta Esportiva'];
  const hashTxt = s => { let h = 0; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return Math.abs(h); };
  function materia(n){
    const txt = String(n.txt || ''), h = hashTxt(txt), pk = l => l[h % l.length];
    const m = meu(), tec = S.tecnico || 'o técnico';
    const frases = txt.split(/(?<=[.!?])\s+/);
    let titulo = frases[0].replace(/[.:]\s*$/, ''), lead = frases.slice(1).join(' ');
    const ti = txt.indexOf(':'); if (!lead && ti > 0 && ti < 90) { titulo = txt.slice(0, ti); lead = txt.slice(ti + 1).trim(); }
    if (titulo.length > 110) { titulo = titulo.slice(0, 100).replace(/\s+\S*$/, '') + '…'; lead = txt; }
    const t = txt.toLowerCase();
    let cat = 'geral';
    if (/conquista|campe[aã]o|t[ií]tulo|ta[cç]a/.test(t)) cat = 'titulo';
    else if (/fim de carreira|aposent|pendura/.test(t)) cat = 'aposent';
    else if (/sem clube|livres?|ouvem propostas/.test(t)) cat = 'livres';
    else if (/contrat|acert|vend|transfer|empr[eé]st|negocia|proposta|sonda/.test(t)) cat = 'mercado';
    else if (/les[aã]o|machuc|departamento m[eé]dico|cirurgia/.test(t)) cat = 'lesao';
    else if (/demit|demiss|cargo|t[eé]cnico|treinador|coletiva|imprensa/.test(t)) cat = 'tecnico';
    else if (/vit[oó]ria|derrota|empate|goleada|vence|perde/.test(t)) cat = 'jogo';
    const P = {
      titulo: [`A conquista coroa uma campanha de regularidade e entra para a história do clube. Nos bastidores, dirigentes já falam em manter a base do elenco para a próxima temporada.`,
        `Torcedores lotaram as ruas para comemorar. Para os rivais, fica o recado: a disputa no próximo ano promete ser ainda mais equilibrada.`],
      aposent: [`Os veteranos se despedem depois de longas trajetórias no futebol. Alguns já estudam cursos de treinador e cargos de gestão; outros devem seguir ligados ao esporte como comentaristas.`,
        `A renovação dos elencos abre espaço para jovens da base, tendência que vem crescendo entre os clubes brasileiros.`],
      livres: [`Sem vínculo, os jogadores podem assinar a qualquer momento e sem custo de transferência, o que atrai clubes com pouco caixa. Os salários pedidos, porém, ainda assustam boa parte do mercado.`,
        `Empresários confirmam conversas com equipes do Brasil e do exterior. A expectativa é que os primeiros acertos saiam nas próximas semanas.`],
      mercado: [`As conversas seguem em andamento e nenhum lado confirma valores oficialmente. Pessoas próximas à negociação falam em acerto nos próximos dias, mas detalhes contratuais ainda travam o negócio.`,
        `A movimentação mexe com o mercado: outros clubes acompanham de perto e podem entrar na disputa caso as partes não se entendam.`],
      lesao: [`O departamento médico ainda avalia o tempo de recuperação. A comissão técnica terá de buscar alternativas no elenco para os próximos compromissos.`,
        `Exames complementares devem ser feitos nos próximos dias para definir o tratamento.`],
      tecnico: [`A declaração repercutiu entre torcedores e conselheiros. Nos bastidores, a diretoria acompanha o ambiente de perto e avalia o trabalho rodada a rodada.`,
        `Analistas dividem opiniões: parte vê a postura como sinal de liderança, parte acha que a pressão só aumenta a cada jogo.`],
      jogo: [`O resultado mexe com a tabela e com o ânimo dos elencos. A comissão técnica já trabalha nos ajustes para a próxima partida.`,
        `Os números do jogo mostram equilíbrio em boa parte do tempo, decidido nos detalhes.`],
      geral: [`O assunto movimentou os bastidores do futebol nesta semana e deve render novos capítulos nos próximos dias.`,
        `A reportagem procurou os envolvidos, que preferiram não se manifestar oficialmente por enquanto.`],
    }[cat];
    let ctx = '';
    try {
      const cl = typeof classDiv === 'function' ? classDiv(m.div) : [];
      const pos = cl.findIndex(x => x.id === m.id) + 1;
      if (cat === 'tecnico' && txt.includes(String(S.tecnico || '§'))) ctx = `No ${m.name}, ${tec} ${pos ? `vê o time em ${pos}º lugar` : 'segue no comando'} e sabe que os próximos jogos serão decisivos.`;
      else if (txt.includes(m.name)) ctx = `No ${m.name}, o assunto chegou ao vestiário. ${pos ? `O time ocupa a ${pos}ª posição` : 'O elenco segue focado'} e ${tec} evita comentar o tema publicamente.`;
    } catch (e) {}
    return { titulo, lead: lead || txt, p: P, ctx, veic: pk(VEICULOS), cat };
  }
  function abrirNoticia(i){
    const l = (S.noticias || []).filter(n => n.temp === S.temporada).slice(0, 5), n = l[i]; if (!n) return;
    const a = materia(n), data = typeof dataTxt === 'function' && n.dia != null ? dataTxt(Math.max(0, n.dia), true) : '';
    const rot = { titulo: 'Título', aposent: 'Aposentadoria', livres: 'Mercado', mercado: 'Mercado', lesao: 'Departamento médico', tecnico: 'Bastidores', jogo: 'Resultado', geral: 'Futebol' }[a.cat];
    let el = document.getElementById('v32-materia'); if (!el) { el = document.createElement('div'); el.id = 'v32-materia'; document.body.appendChild(el); }
    el.innerHTML = `<div class="v32-mat-fundo" data-mat="fechar"><article class="v32-mat" role="dialog" aria-modal="true">
      <button type="button" class="v32-mat-x" data-mat="fechar" aria-label="Fechar">✕</button>
      <div class="v32-mat-tag"><span>${esc(rot)}</span>${esc(a.veic)}${data ? ' · ' + esc(data) : ''}</div>
      <h2>${esc(a.titulo)}</h2>
      ${a.lead && a.lead !== a.titulo ? `<p class="v32-mat-lead">${esc(a.lead)}</p>` : ''}
      ${a.ctx ? `<p>${esc(a.ctx)}</p>` : ''}
      ${a.p.map(x => `<p>${esc(x)}</p>`).join('')}
      <div class="v32-mat-pe">${l.length > 1 ? `<button type="button" data-mat="ant" data-i="${i}" ${i === 0 ? 'disabled' : ''}>‹ Anterior</button><button type="button" data-mat="prox" data-i="${i}" ${i >= l.length - 1 ? 'disabled' : ''}>Próxima ›</button>` : ''}</div>
    </article></div>`;
  }
  document.addEventListener('click', ev => {
    const b = ev.target.closest && ev.target.closest('[data-noticia],[data-mat]'); if (!b) return;
    if (b.dataset.noticia != null) { abrirNoticia(+b.dataset.noticia); return; }
    const a = b.dataset.mat;
    if (a === 'fechar' && b.classList.contains('v32-mat-fundo') && ev.target !== b) return;
    if (a === 'fechar') { const el = document.getElementById('v32-materia'); if (el) el.remove(); }
    else if (a === 'ant') abrirNoticia(+b.dataset.i - 1);
    else if (a === 'prox') abrirNoticia(+b.dataset.i + 1);
  });
  document.addEventListener('keydown', ev => {
    if (ev.key === 'Escape') {
      const el = document.getElementById('v32-materia'); if (el) el.remove();
      fecharSheetMobile();
      document.querySelectorAll('.v32-mg.open').forEach(g => g.classList.remove('open'));
    }
  });
  // Portal nativo para menus mobile/touch (evita corte de overflow-x no iOS Safari em pé e deitado!)
  function fecharSheetMobile() {
    const s = document.getElementById('v32-mob-sheet');
    if (s) s.remove();
  }
  function abrirSheetMobile(titulo, ddEl) {
    fecharSheetMobile();
    const itens = [...ddEl.querySelectorAll('.v32-ddi')];
    if (!itens.length) return;
    const ov = document.createElement('div');
    ov.id = 'v32-mob-sheet';
    ov.className = 'v32-ms-ov';
    const box = document.createElement('div');
    box.className = 'v32-ms-box';
    box.innerHTML = `<div class="v32-ms-head"><b>${esc(titulo || 'Menu')}</b><button type="button" class="v32-ms-x" aria-label="Fechar">✕</button></div><div class="v32-ms-list"></div>`;
    const list = box.querySelector('.v32-ms-list');
    itens.forEach(origBtn => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'v32-ms-item' + (origBtn.classList.contains('on') ? ' on' : '');
      b.innerHTML = origBtn.innerHTML;
      b.addEventListener('click', () => {
        fecharSheetMobile();
        origBtn.click();
      });
      list.appendChild(b);
    });
    ov.appendChild(box);
    ov.addEventListener('click', ev => { if (ev.target === ov) fecharSheetMobile(); });
    box.querySelector('.v32-ms-x').addEventListener('click', fecharSheetMobile);
    document.body.appendChild(ov);
  }
  document.addEventListener('click', ev => {
    const isTouchOrSmall = window.matchMedia && (window.matchMedia('(max-width: 960px)').matches || window.matchMedia('(pointer: coarse)').matches);
    const gatilho = ev.target.closest && ev.target.closest('.v32-mg > .v32-mi, .v32-mg.v32-mais > .v32-ib');
    if (gatilho && isTouchOrSmall) {
      const grp = gatilho.closest('.v32-mg');
      const dd = grp && grp.querySelector('.v32-dd');
      if (grp && dd) {
        ev.preventDefault();
        ev.stopImmediatePropagation();
        const tit = grp.classList.contains('v32-mais') ? 'Opções do Jogo' : (gatilho.textContent || 'Menu').replace(/[▾▼]/g, '').trim();
        abrirSheetMobile(tit, dd);
        return;
      }
    }
  }, true);
  function boxArt(m){
    const ps = (m.players || []).filter(p => (p.goals || 0) + (p.ast || 0) > 0).sort((a, b) => (b.goals || 0) - (a.goals || 0) || (b.ast || 0) - (a.ast || 0)).slice(0, 5);
    const med = ['🥇', '🥈', '🥉'];
    return `<div class="v32-box"><h4>Artilharia do time</h4>${ps.map((p, i) => {
      const g = p.goals || 0, a = p.ast || 0;
      const rank = i < 3
        ? `<span style="font-size:1rem;width:22px;text-align:center;flex-shrink:0">${med[i]}</span>`
        : `<span style="width:20px;height:20px;border-radius:50%;background:#f1f5f9;color:#475569;font-size:.7rem;font-weight:800;display:grid;place-items:center;flex-shrink:0">${i + 1}</span>`;
      return `<button type="button" class="v32-row v32-row-btn" data-acao="ver-jog" data-v="${p.id}" data-t="${m.id}" style="padding:7px 8px;border-radius:10px;background:${i === 0 ? '#fffbeb' : '#f8fafc'};border:1px solid ${i === 0 ? '#fde68a' : '#e2e8f0'};margin:0 0 5px;width:100%;gap:8px">
        ${rank}
        <div style="flex:1;min-width:0;text-align:left">
          <b style="display:block;font-size:.82rem;color:#0f172a;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(p.name)}</b>
          <small style="font-size:.68rem;color:#64748b;font-weight:700">${esc(p.pos)} · OVR ${p.ovr}</small>
        </div>
        <div style="display:flex;gap:4px;align-items:center;flex-shrink:0">
          <span style="background:#dcfce7;color:#15803d;font-size:.72rem;font-weight:900;padding:2px 7px;border-radius:999px">${g} ⚽</span>
          <span style="background:#eff6ff;color:#1d4ed8;font-size:.7rem;font-weight:800;padding:2px 6px;border-radius:999px">${a} A</span>
        </div>
      </button>`;
    }).join('') || vazio('Ninguém marcou ainda')}</div>`;
  }
  function boxAlvos(m){
    const favs = Array.isArray(S.favoritosMercado) ? S.favoritosMercado : [];
    const l = [];
    favs.forEach(f => { const t = S.teams[f.tid]; const p = t && (t.players || []).find(x => x.id === f.pid); if (p && t.id !== m.id) l.push([p, t]); });
    return `<div class="v32-box"><h4>Mercado · seus alvos</h4>${l.slice(0, 5).map(([p, t]) => `<button type="button" class="v32-row v32-row-btn" data-acao="ver-jog" data-v="${p.id}" data-t="${t.id}"><span class="v32-av">${p.ovr}</span><b>${esc(p.name)}<small class="v32-sub">${esc(p.pos)} · ${esc(t.name)}</small></b><small>${typeof valor === 'function' ? din(valor(p)) : ''}</small></button>`).join('') || vazio('Marque jogadores com ★ no Mercado')}
      <button type="button" class="v32-link" data-acao="tela" data-v="mercado">Ir para o mercado ›</button></div>`;
  }
  function ladoEsq(m){ return boxClube(m) + boxAgenda(m) + boxDM(m); }
  function ladoDir(m){ return boxNoticias() + boxArt(m) + boxAlvos(m); }
})();
