/* =====================================================================
   FootVR · v3.14 · MENU "CAMPEONATOS"
   - Linha 1: país ou região com bandeira de verdade (Brasil, Internacionais, Inglaterra, Espanha…).
   - Linha 2: competições daquele país (Ligas: 1ª e 2ª divisão · Copas), ou das competições
     internacionais (Libertadores, Sul-Americana, Champions, Liga Europa, Conference, Copa do Mundo,
     Nations League, Copa América).
   - Linha 3: Tabela · Artilheiros · Assistências · Cartões (quando a competição tem).
   - Bandeiras em emoji (que no Windows viram letras "AR", "CO", "BR"…) são trocadas por imagens em todo o jogo.
   ===================================================================== */
(function(){
  'use strict';
  if (typeof telaComp !== 'function') return;
  const flag = (iso, w = 20) => `<img class="cp-flag" src="https://flagcdn.com/w40/${iso}.png" width="${w}" height="${Math.round(w * .7)}" alt="" loading="eager">`;

  // [chave da aba, nome, detalhe]; 'liga:A' / 'liga:B' = Brasileirão por divisão
  const CAMP = [
    { id: 'br', nome: 'Brasil', iso: 'br', grupos: [
      ['Ligas', [['liga:A', 'Série A', '1ª divisão'], ['liga:B', 'Série B', '2ª divisão']]],
      ['Copas', [['copa', 'Copa do Brasil', 'mata-mata'], ['estaduais', 'Estaduais', 'Carioca, Paulista…'], ['copinha', 'Copinha', 'Sub-20 · janeiro'], ['sub20', 'Brasileirão Sub-20', '20 clubes · base'], ['amis', 'Amistosos', 'pré-temporada']]] ] },
    { id: 'int', nome: 'Internacionais', ico: '🏆', grupos: [
      ['Competições internacionais', [['lib', 'Libertadores', 'CONMEBOL'], ['sul', 'Sul-Americana', 'CONMEBOL'], ['ucl', 'Champions League', 'UEFA'], ['uel', 'Liga Europa', 'UEFA'], ['uecl', 'Conference League', 'UEFA']]],
      ['Seleções', [['wc', 'Copa do Mundo', 'FIFA'], ['nl', 'Nations League', 'UEFA'], ['ca', 'Copa América', 'CONMEBOL']]] ] },
    { id: 'eng', nome: 'Inglaterra', iso: 'gb-eng', grupos: [[null, [['pl', 'Premier League', '1ª divisão'], ['ch', 'Championship', '2ª divisão']]]] },
    { id: 'esp', nome: 'Espanha', iso: 'es', grupos: [[null, [['ll', 'La Liga', '1ª divisão'], ['ll2', 'LaLiga 2', '2ª divisão']]]] },
    { id: 'ita', nome: 'Itália', iso: 'it', grupos: [[null, [['sa', 'Serie A', '1ª divisão'], ['sb', 'Serie B', '2ª divisão']]]] },
    { id: 'ale', nome: 'Alemanha', iso: 'de', grupos: [[null, [['bl', 'Bundesliga', '1ª divisão'], ['bl2', '2. Bundesliga', '2ª divisão']]]] },
    { id: 'fra', nome: 'França', iso: 'fr', grupos: [[null, [['l1', 'Ligue 1', '1ª divisão'], ['l2', 'Ligue 2', '2ª divisão']]]] },
    { id: 'por', nome: 'Portugal', iso: 'pt', grupos: [[null, [['lp', 'Liga Portugal', '1ª divisão'], ['lp2', 'Liga Portugal 2', '2ª divisão']]]] },
    { id: 'tur', nome: 'Turquia', iso: 'tr', grupos: [[null, [['tr', 'Süper Lig', '1ª divisão']]]] },
    { id: 'hol', nome: 'Holanda', iso: 'nl', grupos: [[null, [['ned', 'Eredivisie', '1ª divisão']]]] },
    { id: 'bel', nome: 'Bélgica', iso: 'be', grupos: [[null, [['bel', 'Pro League', '1ª divisão']]]] },
    { id: 'esc', nome: 'Escócia', iso: 'gb-sct', grupos: [[null, [['sco', 'Premiership', '1ª divisão']]]] },
    { id: 'gre', nome: 'Grécia', iso: 'gr', grupos: [[null, [['gre', 'Super League', '1ª divisão']]]] },
    { id: 'aus', nome: 'Áustria', iso: 'at', grupos: [[null, [['aut', 'Bundesliga', '1ª divisão']]]] },
    { id: 'din', nome: 'Dinamarca', iso: 'dk', grupos: [[null, [['den', 'Superliga', '1ª divisão']]]] },
    { id: 'ucr', nome: 'Ucrânia', iso: 'ua', grupos: [[null, [['ukr', 'Premier League', '1ª divisão']]]] },
    { id: 'mex', nome: 'México', iso: 'mx', grupos: [[null, [['mex', 'Liga MX', '1ª divisão']]]] },
    { id: 'ara', nome: 'Arábia Saudita', iso: 'sa', grupos: [[null, [['spl', 'Saudi Pro League', '1ª divisão']]]] },
    { id: 'eua', nome: 'Estados Unidos', iso: 'us', grupos: [[null, [['mls', 'MLS', 'liga dos EUA e Canadá']]]] },
    { id: 'hist', nome: 'Histórico', ico: '📜', grupos: [[null, [['tt', 'Todos os tempos', 'campeões e recordes']]]] },
  ];
  /* v6.0: copas domésticas 2026 — uma entrada por copa, no país correspondente */
  const TODAS_COPAS = window.COPAS_DOMESTICAS || [];
  const itemCopa = c => ['cd_' + c.id, c.nome, c.tipo === 'supercopa' ? 'supercopa' : c.tipo === 'liga' ? 'taça da liga' : c.grupos ? 'grupos + mata-mata' : c.duplas.length ? 'ida e volta' : 'mata-mata'];
  const PAISES_SUL = ['Argentina','Bolívia','Chile','Colômbia','Equador','Paraguai','Peru','Uruguai','Venezuela'];
  TODAS_COPAS.forEach(c => {
    if (PAISES_SUL.includes(c.pais)) return; // essas entram dentro do país, na aba América do Sul
    const pais = CAMP.find(x => x.iso && x.nome === c.pais);
    if (pais) {
      const g = pais.grupos.find(x => x[0] === 'Copas');
      if (g) g[1].push(itemCopa(c)); else pais.grupos.push(['Copas', [itemCopa(c)]]);
    }
  });
  // América do Sul: cada país é uma aba própria, ao lado dos demais países.
  const SUL_PAISES = [
    ['arg', 'Argentina', 'ar'], ['bol', 'Bolívia', 'bo'],
    ['chi', 'Chile', 'cl'], ['col', 'Colômbia', 'co'], ['ecu', 'Equador', 'ec'],
    ['par', 'Paraguai', 'py'], ['per', 'Peru', 'pe'], ['uru', 'Uruguai', 'uy'],
    ['ven', 'Venezuela', 've']
  ];
  const GRUPOS_SUL = { liga: 'Ligas', copa: 'Copas', supercopa: 'Supercopas', 'taça da liga': 'Taças da liga', internacional: 'Internacionais', playoffs: 'Playoffs', histórico: 'Histórico' };
  const ORDEM_SUL = ['Ligas', 'Copas', 'Supercopas', 'Taças da liga', 'Internacionais', 'Playoffs', 'Histórico', 'Outras'];
  function gruposDoPaisSul(key){
    const cat = (window.CATALOGO_COMPETICOES || {})[key];
    if (!cat) return [];
    const por = {};
    (cat.comps || []).forEach(x => {
      const g = GRUPOS_SUL[x.tipo] || 'Outras';
      (por[g] || (por[g] = [])).push([x.chave || null, x.nome, x.oficial || x.formato || '', x.tipo || '']);
    });
    return ORDEM_SUL.filter(g => por[g]).map(g => [g, por[g]]);
  }
  // Argentina, Bolívia, Chile… entram logo depois do Brasil, cada uma com suas competições.
  // (Brasil já tem entrada própria, com Série A/B, copas e estaduais.)
  const _iBR = CAMP.findIndex(c => c.id === 'br');
  CAMP.splice(_iBR + 1, 0, ...SUL_PAISES.map(([key, nome, iso]) => ({ id: key, nome, iso, grupos: gruposDoPaisSul(key) })));
  // saves antigos podem ter a aba "América do Sul" aberta: cai na Argentina
  try { if (ui && (ui.comp === 'sula' || ui.campPais === 'sula')) { ui.comp = 'arg'; ui.campPais = 'arg'; ui.sulaPais = null; } } catch (e) {}
  const INTER = { ucl: 1, uel: 1, uecl: 1, wc: 1, nl: 1, ca: 1 };
  const chaveAtual = () => { const a = ui.comp || 'liga'; return a === 'liga' ? 'liga:' + (ui.divTabela === 'B' ? 'B' : 'A') : a; };
  const campDe = k => CAMP.find(c => c.id === 'int' && c.grupos.some(([, l]) => l.some(x => x[0] === k))) || CAMP.find(c => c.grupos.some(([, l]) => l.some(x => x[0] === k)));

  /* v8.0 · painel vivo na lista: progresso, próximo jogo e destaque do seu clube */
  const vivo = ch => { try { return window.FOOTVR_VIVO ? window.FOOTVR_VIVO(ch) : null; } catch (e) { return null; } };
  const É_ISO = /^[a-z]{2}(-[a-z]{2,3})?$/i;
  const flagOuIco = (iso, ico) => É_ISO.test(String(iso || '')) ? flag(iso, 30) : `<span class="cpv-ico">${ico || '⚽'}</span>`;
  function cartaoVivo(key, nome, det, on, attrs, iso, ico){
    const v = key ? vivo(key) : null;
    const esconderMeu = key === 'liga:A' || key === 'liga:B';
    const cls = ['cpv', on ? 'on' : '', attrs ? '' : 'info-only', v && v.cls ? 's-' + v.cls : '', v && v.campeao != null ? 'campea' : '', v && v.meu && !esconderMeu ? 'meu' : ''].filter(Boolean).join(' ');
    const chip = v && v.chip
      ? `<span class="cpv-chip ${v.cls || ''}">${v.cls === 'live' ? '<i></i>' : ''}${esc(v.chip)}</span>`
      : '<span class="cpv-chip ref">info</span>';
    return `<button type="button" class="${cls}" ${attrs}>
      <span class="cpv-topo"><span class="cpv-flag">${flagOuIco(iso, ico)}</span><span class="cpv-tit"><b>${esc(nome)}</b><small>${esc(det)}</small></span>${chip}</span>
      <span class="cpv-bar"><i style="width:${v ? v.pct : 0}%"></i></span>
      ${v && v.linha ? `<span class="cpv-next">${v.linha}</span>` : ''}
      ${v && v.meu && !esconderMeu ? '<span class="cpv-meu">⭐ Seu clube está na disputa</span>' : ''}
    </button>`;
  }
  function header(aba, sub, ctx){
    if (ui.comp === 'sula' || ui.campPais === 'sula') { ui.comp = 'arg'; ui.campPais = 'arg'; ui.sulaPais = null; }
    try { if (typeof window.FOOTVR_VIVO_RESET === 'function') window.FOOTVR_VIVO_RESET(); } catch (e) {}
    const k = chaveAtual();
    const cSel = ui.campPais ? CAMP.find(c => c.id === ui.campPais) : null;
    let cAt = (cSel && cSel.grupos.some(([, l]) => l.some(x => x[0] === k))) ? cSel : (campDe(k) || cSel || CAMP[0]);
    ui.campPais = cAt.id;
    const linha1 = CAMP.map(c => `<button type="button" class="${c.id === cAt.id ? 'on' : ''}" data-acao="camp-pais" data-v="${c.id}">${c.iso ? flag(c.iso) : `<span class="cp-ico">${c.ico}</span>`}${c.nome}</button>`).join('');
    const linha2 = cAt.grupos.map(([g, lista], gi) => `${gi ? '<span class="cp-sep"></span>' : ''}${g ? `<span class="cp-grp">${esc(g)}</span>` : ''}${lista.map(([key, nome, det, tipo]) => {
      const on = key === k;
      const [a, div] = String(key || '').split(':');
      const attrs = div ? `data-acao="camp-liga" data-v="${div}"` : (key ? `data-acao="comp" data-v="${a}"` : '');
      return cartaoVivo(key, nome, det, on, attrs, tipo === 'internacional' ? null : (cAt.iso || (É_ISO.test(String(det || '')) ? det : null)), tipo === 'internacional' ? '🏆' : (cAt.ico || '⚽'));
    }).join('')}`).join('');
    const temSub = (ctx && !['tt', 'amis', 'recopa', 'copinha', 'estaduais'].includes(aba)) || !!INTER[aba];
    const labelBase = (ctx && ctx.base) ? ctx.base : INTER[aba] ? 'Tabela e jogos' : 'Tabela';
    const linha3 = temSub ? `<div class="cp-l3"><div class="cp-seg">${[['base', labelBase], ['art', 'Artilheiros'], ['ast', 'Assistências'], ['cart', 'Cartões']].map(([s, n]) => `<button type="button" class="${sub === s ? 'on' : ''}" data-acao="comp-sub" data-v="${s}">${n}</button>`).join('')}</div><span class="cp-nome">${ctx ? esc(ctx.nome || '') : INTER[aba] ? esc(NOMES_INTER[aba] || '') : ''}</span></div>` : '';
    return `<section class="cp-nav"><div class="cp-l1">${linha1}</div>${linha2 ? `<div class="cp-l2">${linha2}</div>` : ''}${linha3}</section>`;
  }
  // tabelas das ligas sul-americanas: sigla (ARG, COL…) vira bandeira
  if (typeof renderTabelaPais === 'function') {
    const _rtp = renderTabelaPais;
    renderTabelaPais = function(pais, nome, sigla){
      const h = _rtp.apply(this, arguments);
      try { const info = window.PAISES_FOOTVR && PAISES_FOOTVR.info(pais); if (info && sigla && typeof h === 'string') return h.replace('>' + sigla + '<', '>' + flag(info.iso, 22) + '<'); } catch (e) {}
      return h;
    };
  }
  window.renderHeaderCompeticoesModerno = header;
  try { renderHeaderCompeticoesModerno = header; } catch (e) {}

  // conteúdo das competições internacionais que vivem em outras telas
  const _tc = telaComp;
  telaComp = function(){
    if (ui.comp === 'sula' || ui.campPais === 'sula') { ui.comp = 'arg'; ui.campPais = 'arg'; ui.sulaPais = null; }
    const aba = ui.comp || 'liga';
    if (INTER[aba]) {
      let corpo = '';
      const sub = ui.compSub || 'base';
      if (sub !== 'base') { try { corpo = rankingInter(aba, sub); } catch (e) { console.error(e); } return header(aba, sub, null) + corpo; }
      try {
        if (['ucl', 'uel', 'uecl'].includes(aba) && window.FOOTVR_COPAS_EUROPA && FOOTVR_COPAS_EUROPA.compHtml) corpo = FOOTVR_COPAS_EUROPA.compHtml(aba);
        else if (window.FOOTVR_SELECOES_ABA) corpo = FOOTVR_SELECOES_ABA(aba === 'wc' ? 'copa' : aba);
      } catch (e) { console.error(e); }
      return header(aba, 'base', null) + corpo;
    }
    return _tc.apply(this, arguments);
  };

  /* ---------- estatísticas das competições internacionais ---------- */
  const NOMES_INTER = { ucl: 'Champions League', uel: 'Liga Europa', uecl: 'Conference League', wc: 'Copa do Mundo', nl: 'Nations League', ca: 'Copa América' };
  function torneioInter(aba){
    if (['ucl', 'uel', 'uecl'].includes(aba)) {
      const ed = window.FOOTVR_COPAS_EUROPA && FOOTVR_COPAS_EUROPA.edAtual && FOOTVR_COPAS_EUROPA.edAtual(); const t = ed && ed[aba]; if (!t) return null;
      const quem = id => { const c = t.clubes[t.artClube[id]] || {}; return { nome: t.artNome[id] || '?', time: c.nome || '', iso: null, pais: c.pais, real: c.real }; };
      return { t, quem };
    }
    const F = window.FOOTVR_SELECOES; if (!F) return null; const E = F.estado();
    const lista = aba === 'wc' ? Object.values(E.copas || {}) : Object.values((aba === 'nl' ? E.nl : E.ca) || {});
    const t = lista.sort((a, b) => b.ano - a.ano).find(x => !x.campeao && x.jogos.some(j => j.ga != null)) || lista.sort((a, b) => b.ano - a.ano)[0]; if (!t) return null;
    const quem = id => { const pais = (t.artPais || {})[id]; return { nome: F.nomeJogador(id, pais), time: pais || '', pais }; };
    return { t, quem };
  }
  function rankingInter(aba, sub){
    const T = torneioInter(aba);
    if (!T) return '<section class="cp-rk"><p class="vazio">A competição ainda não começou.</p></section>';
    const { t, quem } = T;
    const fonte = sub === 'art' ? t.art || {} : sub === 'ast' ? t.ast || {} : t.cart || {};
    let linhas = Object.entries(fonte).map(([id, v]) => sub === 'cart' ? { id, a: v.a || 0, v: v.v || 0, n: (v.a || 0) + (v.v || 0) * 3 } : { id, n: v });
    linhas = linhas.sort((x, y) => y.n - x.n || (y.v || 0) - (x.v || 0)).slice(0, 25);
    const tit = { art: 'Artilheiros', ast: 'Assistências', cart: 'Cartões' }[sub];
    const escudo = q => {
      if (q.real != null && typeof crest === 'function') { const tm = S.teams.find(x => x.id === q.real); if (tm) try { return crest(tm, 20); } catch (e) {} }
      const info = q.pais && window.PAISES_FOOTVR && PAISES_FOOTVR.info(q.pais);
      return info ? flag(info.iso, 20) : '';
    };
    return `<section class="cp-rk"><h3>${tit} · ${esc(t.nome || NOMES_INTER[aba])}</h3>
      ${linhas.length ? `<div class="cp-rk-t"><div class="cp-rk-l cab"><em>#</em><b>Jogador</b><span>${['ucl', 'uel', 'uecl'].includes(aba) ? 'Clube' : 'Seleção'}</span>${sub === 'cart' ? '<em>🟨</em><em>🟥</em>' : `<em>${sub === 'art' ? 'Gols' : 'Assist.'}</em>`}</div>
        ${linhas.map((l, i) => { const q = quem(l.id); return `<div class="cp-rk-l"><em>${i + 1}</em><b>${esc(q.nome)}</b><span>${escudo(q)} ${esc(q.time)}</span>${sub === 'cart' ? `<em>${l.a}</em><em>${l.v}</em>` : `<em class="n">${l.n}</em>`}</div>`; }).join('')}</div>`
        : '<p class="vazio">Nenhum registro ainda. Os números aparecem quando os jogos começarem.</p>'}
    </section>`;
  }

  document.addEventListener('click', e => {
    const el = e.target.closest && e.target.closest('[data-acao="camp-pais"],[data-acao="camp-liga"]'); if (!el || !S) return;
    e.stopPropagation();
    if (el.dataset.acao === 'camp-pais') {
      const c = CAMP.find(x => x.id === el.dataset.v); if (!c) return;
      ui.campPais = c.id;
      const [a, div] = c.grupos[0][1][0][0].split(':');
      ui.comp = a; ui.compSub = 'base'; ui.copaFase = null;
      if (div) { ui.divTabela = div; if (div === 'B' && typeof garantirSerieB === 'function') try { garantirSerieB(); } catch (e2) {} }
      else if (a === 'liga') ui.divTabela = meu().div === 'B' ? 'B' : 'A';
    } else {
      ui.comp = 'liga'; ui.compSub = 'base'; ui.divTabela = el.dataset.v;
      if (el.dataset.v === 'B' && typeof garantirSerieB === 'function') try { garantirSerieB(); } catch (e2) {}
    }
    render();
  }, true);

  /* ---------- bandeiras em emoji → imagem (no Windows o emoji vira "BR", "AR"…) ---------- */
  const RE = /(\uD83C[\uDDE6-\uDDFF]\uD83C[\uDDE6-\uDDFF])|(🏴󠁧󠁢(?:\uDB40[\uDC61-\uDC7A])+󠁿)/g;
  const isoDe = m => {
    if (m.length === 4) return [...m].map(c => String.fromCharCode(c.codePointAt(0) - 0x1F1E6 + 97)).join('');
    const tag = [...m].slice(1, -1).map(c => String.fromCharCode(c.codePointAt(0) - 0xE0000)).join('');
    return tag.length >= 5 ? tag.slice(0, 2) + '-' + tag.slice(2) : tag;
  };
  function trocarBandeiras(raiz){
    if (!raiz) return;
    const w = document.createTreeWalker(raiz, NodeFilter.SHOW_TEXT, { acceptNode: n => (RE.lastIndex = 0, RE.test(n.nodeValue)) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP });
    const nos = []; let n; while ((n = w.nextNode())) nos.push(n);
    nos.forEach(t => {
      const p = t.parentNode; if (!p) return;
      const semImg = p.closest && (p.closest('option,select,textarea,svg,title') || p.tagName === 'OPTION');
      RE.lastIndex = 0;
      if (semImg) { t.nodeValue = t.nodeValue.replace(RE, '').replace(/^\s+/, ''); return; }
      const frag = document.createDocumentFragment(); let ult = 0, m; const s = t.nodeValue;
      RE.lastIndex = 0;
      while ((m = RE.exec(s))) {
        if (m.index > ult) frag.appendChild(document.createTextNode(s.slice(ult, m.index)));
        const img = document.createElement('img'); const iso = isoDe(m[0]);
        img.src = `https://flagcdn.com/w40/${iso}.png`; img.className = 'cp-flag cp-flag-txt'; img.alt = ''; img.width = 18; img.height = 13;
        img.onerror = () => img.remove();
        frag.appendChild(img); ult = m.index + m[0].length;
      }
      if (ult < s.length) frag.appendChild(document.createTextNode(s.slice(ult)));
      p.replaceChild(frag, t);
    });
  }
  // botões de filtro com nome de liga (mercado, clubes…): bandeira na frente de todas
  const LIGA_ISO = {
    'brasileirao': 'br', 'serie a brasil': 'br', 'brasileirao serie a': 'br', 'brasileirao serie b': 'br', 'serie c': 'br', 'clubes dos estaduais': 'br', 'estaduais': 'br', 'copa do brasil': 'br',
    'premier league': 'gb-eng', 'championship': 'gb-eng', 'la liga': 'es', 'laliga': 'es', 'laliga 2': 'es', 'bundesliga': 'de', '2 bundesliga': 'de',
    'serie a': 'it', 'serie b': 'it', 'ligue 1': 'fr', 'ligue 2': 'fr', 'liga portugal': 'pt', 'liga portugal 2': 'pt', 'super lig': 'tr', 'saudi league': 'sa', 'saudi pro league': 'sa',
    'mls': 'us', 'mls eua': 'us', 'eredivisie': 'nl', 'pro league': 'be', 'premiership': 'gb-sct', 'super league': 'gr', 'bundesliga austria': 'at', 'superliga': 'dk', 'liga europeia': 'eu', 'argentina': 'ar', 'colombia': 'co', 'chile': 'cl', 'equador': 'ec', 'peru': 'pe', 'uruguai': 'uy', 'paraguai': 'py', 'bolivia': 'bo', 'venezuela': 've'
  };
  const nl = t => String(t || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/\((ing|esp|ale|ita|fra|por) ?\d\)|\((arabia|turquia|eua)\)/g, '').replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();
  function bandeirasNosFiltros(raiz){
    if (!raiz) return;
    raiz.querySelectorAll('button, .seg a, [role="tab"]').forEach(b => {
      if (b.querySelector('img.cp-flag, img.sel-flag, svg, .cp-flag') || b.closest('.cp-l2, .cp-l1, .c3d, .modal-box')) return;
      if (b.children.length > 1) return;
      const iso = LIGA_ISO[nl(b.textContent)]; if (!iso) return;
      b.insertAdjacentHTML('afterbegin', `<img class="cp-flag cp-flag-txt" src="https://flagcdn.com/w40/${iso}.png" width="18" height="13" alt="">`);
      if (getComputedStyle(b).display === 'inline-block' || getComputedStyle(b).display === 'block') { b.style.display = 'inline-flex'; b.style.alignItems = 'center'; }
    });
  }
  window.trocarBandeirasEmoji = trocarBandeiras;
  const _r = render;
  render = function(){
    const r = _r.apply(this, arguments);
    try { trocarBandeiras(document.getElementById('app')); trocarBandeiras(document.getElementById('modal') || document.querySelector('.modal')); bandeirasNosFiltros(document.getElementById('app')); } catch (e) {}
    return r;
  };
  if (typeof renderModal === 'function') { const _rm = renderModal; renderModal = function(){ const r = _rm.apply(this, arguments); try { document.querySelectorAll('.modal').forEach(trocarBandeiras); } catch (e) {} return r; }; }

  const css = document.createElement('style');
  css.textContent = `
  .cp-flag{border-radius:3px;object-fit:cover;box-shadow:0 0 0 1px rgba(0,0,0,.12);flex-shrink:0;vertical-align:-2px}
  .cp-flag-txt{display:inline-block;margin-right:5px}
  .cp-nav{background:var(--sf,#fff);border:1px solid var(--bd,#e5e7eb);border-radius:18px;padding:14px 18px;margin-bottom:16px}
  .cp-l1{display:flex;flex-wrap:wrap;gap:6px;padding-bottom:12px;border-bottom:1px solid var(--bd,#e5e7eb)}
  .cp-l1 button{display:inline-flex;align-items:center;gap:7px;border:1px solid var(--bd,#e5e7eb);background:var(--sf2,#f8fafc);color:#334155;border-radius:999px;padding:8px 14px;font:700 .84rem var(--fonte,system-ui);white-space:nowrap;cursor:pointer}
  .cp-l1 button.on{background:var(--ink,#0f172a);color:#fff;border-color:var(--ink,#0f172a)}
  .cp-ico{font-size:1rem;line-height:1}
  .cp-l2{display:flex;gap:8px;flex-wrap:wrap;padding:12px 0 2px;align-items:stretch}
  .cp-l2 button{border:1.5px solid var(--bd,#e5e7eb);background:var(--sf,#fff);border-radius:12px;padding:8px 15px;font:700 .86rem var(--fonte,system-ui);color:var(--ink,#0f172a);display:flex;flex-direction:column;align-items:flex-start;gap:1px;min-width:118px;cursor:pointer;text-align:left}
  .cp-l2 button small{font-size:.68rem;font-weight:700;color:var(--tx3,#94a3b8)}
  .cp-l2 button.on{background:#2563EB;border-color:#2563EB;color:#fff}.cp-l2 button.on small{color:#DBEAFE}
  .cp-l2 button.cp-pais{flex-direction:row;align-items:center;gap:8px;min-width:0}
  /* v8.0 · cards vivos */
  .cp-l2 .cpv{position:relative;overflow:hidden;min-width:214px;max-width:262px;border:1.5px solid var(--bd,#e5e7eb);border-radius:14px;background:var(--sf,#fff);padding:10px 11px;display:flex;flex-direction:column;align-items:stretch;gap:0;cursor:pointer;text-align:left;color:var(--ink,#0f172a);transition:transform .16s,box-shadow .16s,border-color .16s}
  .cp-l2 .cpv:hover{transform:translateY(-3px);border-color:#16a34a;box-shadow:0 10px 22px rgba(15,23,42,.12)}
  .cp-l2 .cpv.s-live{border-color:rgba(22,163,74,.5);background:linear-gradient(150deg,rgba(22,163,74,.09),var(--sf,#fff) 58%)}
  .cp-l2 .cpv.s-cam{border-color:rgba(234,179,8,.6);background:linear-gradient(150deg,rgba(234,179,8,.14),var(--sf,#fff) 58%)}
  .cp-l2 .cpv.s-soon{border-color:rgba(59,130,246,.4)}
  .cp-l2 .cpv.meu{box-shadow:0 0 0 2px rgba(22,163,74,.22)}
  .cp-l2 .cpv.on{background:#2563EB;border-color:#2563EB;color:#fff}
  .cp-l2 .cpv.on.s-live,.cp-l2 .cpv.on.s-cam{background:#2563EB}
  .cpv-topo{display:flex;align-items:flex-start;gap:8px;width:100%}
  .cpv-flag{flex:0 0 30px;height:30px;display:flex;align-items:center;justify-content:center}
  .cpv-flag img{width:30px;height:21px;border-radius:5px;object-fit:cover;box-shadow:0 0 0 1px rgba(0,0,0,.14)}
  .cpv-ico{font-size:1.55rem;line-height:1}
  .cpv-tit{flex:1;min-width:0;display:flex;flex-direction:column;gap:1px}
  .cpv-tit b{font-size:.82rem;line-height:1.2;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .cp-l2 .cpv .cpv-tit small{font-size:.62rem;font-weight:700;color:var(--tx3,#94a3b8);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .cpv-chip{font-size:.52rem;font-weight:900;text-transform:uppercase;letter-spacing:.05em;padding:3px 6px;border-radius:999px;background:rgba(100,116,139,.14);color:#64748b;white-space:nowrap;display:inline-flex;align-items:center;gap:4px;max-width:82px;overflow:hidden}
  .cpv-chip.live{background:rgba(22,163,74,.16);color:#15803d}
  .cpv-chip.cam{background:rgba(234,179,8,.2);color:#a16207}
  .cpv-chip.soon{background:rgba(59,130,246,.14);color:#1d4ed8}
  .cpv-chip.temp{background:rgba(99,102,241,.14);color:#4338ca}
  .cpv-chip i{width:5px;height:5px;border-radius:50%;background:#16a34a;animation:cpv-pulse 1.4s infinite;flex-shrink:0}
  @keyframes cpv-pulse{0%,100%{opacity:1}50%{opacity:.3}}
  .cpv-bar{display:block;height:4px;border-radius:99px;background:var(--bd,#e5e7eb);width:100%;margin:9px 0 7px;overflow:hidden}
  .cpv-bar i{display:block;height:100%;border-radius:99px;background:linear-gradient(90deg,#16a34a,#86efac)}
  .cpv-next{display:block;font-size:.66rem;color:var(--tx2,#475569);line-height:1.35;min-height:1.8em;width:100%}
  .cpv-next img{vertical-align:-3px}
  .cpv-meu{display:block;margin-top:5px;font-size:.6rem;font-weight:900;color:#15803d}
  .cp-l2 .cpv.on .cpv-tit small,.cp-l2 .cpv.on .cpv-next,.cp-l2 .cpv.on .cpv-meu{color:#DBEAFE}
  .cp-l2 .cpv.on .cpv-bar{background:rgba(255,255,255,.3)}
  .cp-l2 .cpv.on .cpv-bar i{background:#86efac}
  .cp-l2 .cpv.info-only{cursor:default;opacity:.82}
  .cp-l2 .cpv.info-only:hover{transform:none;border-color:var(--bd,#e5e7eb);box-shadow:none}
  .cp-sep{width:1px;background:var(--bd,#e5e7eb);margin:0 4px}
  .cp-grp{font:800 .66rem var(--fonte,system-ui);text-transform:uppercase;letter-spacing:.08em;color:var(--tx3,#94a3b8);align-self:center;margin-right:2px}
  .cp-l3{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-top:12px;padding-top:12px;border-top:1px solid var(--bd,#e5e7eb)}
  .cp-seg{display:inline-flex;background:var(--sf3,#eef1f5);border-radius:12px;padding:3px;gap:2px}
  .cp-seg button{border:0;background:none;padding:7px 14px;border-radius:9px;font:700 .8rem var(--fonte,system-ui);color:var(--tx2,#475569);cursor:pointer}
  .cp-seg button.on{background:#fff;color:var(--ink,#0f172a);box-shadow:0 1px 3px rgba(0,0,0,.08)}
  .cp-nome{font-size:.8rem;color:var(--tx3,#94a3b8);font-weight:700}
  .cp-rk{background:var(--sf,#fff);border:1px solid var(--bd,#e5e7eb);border-radius:18px;padding:16px 18px}
  .cp-rk h3{margin:0 0 12px;font-size:1rem;font-weight:900;color:var(--ink,#0f172a)}
  .cp-rk-l{display:grid;grid-template-columns:30px minmax(0,1.3fr) minmax(0,1fr) 54px 54px;align-items:center;gap:8px;padding:8px 6px;border-radius:8px;font-size:.86rem}
  .cp-rk-l:nth-child(even){background:var(--sf2,#f8fafc)}
  .cp-rk-l.cab{font-size:.66rem;text-transform:uppercase;letter-spacing:.06em;color:var(--tx3,#94a3b8);font-weight:800;background:none !important}
  .cp-rk-l em{font-style:normal;text-align:center;color:var(--tx2,#475569)}.cp-rk-l em.n{font-weight:900;color:var(--ink,#0f172a)}
  .cp-rk-l b{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .cp-rk-l span{display:flex;align-items:center;gap:6px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:var(--tx2,#475569)}
  `;
  document.head.appendChild(css);
})();
