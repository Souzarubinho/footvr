/* =====================================================================
   v4.52 · Cada save é individual
   O Editor de Elencos grava as edições (força, posição, estrela, idade…) num lugar só, que vale para o jogo todo.
   Antes, editar um clube com o save aberto gravava o elenco DO SAVE: jogador contratado no save (ex.: Bontempo
   no Fluminense) passava a ser do Fluminense em qualquer save novo, e quem saiu no save sumia das edições.
   Agora (v4.53):
   - o editor mostra e mexe SEMPRE no jogo base (dados oficiais + suas edições), mesmo com um save carregado
     na memória (o jogo carrega o último save já na tela inicial);
   - suas edições (força, posição, estrela…) melhoram o jogo base e também entram no save aberto, mas ninguém
     muda de clube por causa de um save;
   - edição gravada por engano a partir de um save sai do jogo base: jogador de outro clube volta para o clube
     de origem; jogador que não é do clube nos dados oficiais (contratado, gerado ou da base no save) sai da lista;
   - jogador criado no editor ("Adicionar jogador") continua no clube onde foi criado.
   ===================================================================== */
(function(){
  'use strict';
  if (typeof KEY_CUSTOM_EDITS === 'undefined') return;
  const nk = s => { try { return typeof normNomeJog === 'function' ? normNomeJog(s) : String(s || '').toLowerCase().trim(); } catch (e) { return String(s || '').toLowerCase().trim(); } };
  const nc = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]/g, '');

  /* ---------- elencos oficiais: jogador -> clubes de origem ---------- */
  let BASE = null;   // { porJog: Map(nomeJog -> Set(clubeNorm)), clubes: Set(clubeNorm), nomeDe: Map(clubeNorm -> nome) }
  function base(){
    if (BASE) return BASE;
    const porJog = new Map(), clubes = new Set(), nomeDe = new Map();
    const add = (clube, jog) => {
      if (!clube || !jog) return; const c = nc(clube), j = nk(jog); if (!c || !j) return;
      clubes.add(c); if (!nomeDe.has(c)) nomeDe.set(c, clube);
      if (!porJog.has(j)) porJog.set(j, new Set()); porJog.get(j).add(c);
    };
    const doObj = o => { if (!o || typeof o !== 'object') return; Object.keys(o).forEach(cl => { const v = o[cl]; if (typeof v === 'string') v.split('|').forEach(l => add(cl, l.split(';')[0])); }); };
    try { String(BR2026).split('\n').slice(1).forEach(l => { const f = l.split(';'); if (f.length > 6) add(f[0], f[5]); }); } catch (e) {}
    const objs = [];
    try { objs.push(ELENCOS_PL); } catch (e) {} try { objs.push(ELENCOS_LL); } catch (e) {} try { objs.push(ELENCOS_BL); } catch (e) {}
    try { objs.push(ELENCOS_SA); } catch (e) {} try { objs.push(ELENCOS_MLS); } catch (e) {} try { objs.push(ELENCOS_L1); } catch (e) {}
    try { objs.push(ELENCOS_LP); } catch (e) {} try { objs.push(ELENCOS_SPL); } catch (e) {} try { objs.push(ELENCOS_EURO); } catch (e) {}
    try { objs.push(ELENCOS_SUL); } catch (e) {} try { objs.push(ELENCOS_TM); } catch (e) {} try { objs.push(ELENCOS_SPL_COMPLETO); } catch (e) {}
    try { objs.push(ELENCOS_SPL_ESPN_OFICIAL); } catch (e) {}
    objs.push(window.ELENCOS_TR);
    (window.LIGAS_EXTRAS || []).forEach(L => objs.push(L && L.elencos));
    objs.forEach(doObj);
    BASE = { porJog, clubes, nomeDe };
    return BASE;
  }
  // clube de origem do jogador, quando ele NÃO é do clube "clube" nos dados oficiais (senão null)
  function origemFora(clube, jog){
    const B = base(), c = nc(clube); if (!B.clubes.has(c)) return null;   // não conheço o elenco oficial deste clube: não mexo
    const s = B.porJog.get(nk(jog)); if (!s || s.has(c)) return null;     // jogador criado no editor, ou é mesmo do clube
    return B.nomeDe.get([...s][0]) || null;
  }
  const ehDoClube = (clube, jog) => { const B = base(), s = B.porJog.get(nk(jog)); return !!(s && s.has(nc(clube))); };

  function ler(){ try { return JSON.parse(localStorage.getItem(KEY_CUSTOM_EDITS) || '{}') || {}; } catch (e) { return {}; } }
  function gravar(o){ try { localStorage.setItem(KEY_CUSTOM_EDITS, JSON.stringify(o)); } catch (e) { console.warn('editor: não gravou', e); } }
  // nome do clube como o jogo usa (a chave das edições é o nome do time no jogo)
  function chaveDe(nomeOficial){
    const alvo = nc(nomeOficial), listas = [(typeof S !== 'undefined' && S && S.teams) || [], (typeof ui !== 'undefined' && ui && ui.preset) || []];
    for (const l of listas) for (const t of l) if (t && t.name && nc(t.name) === alvo) return t.name;
    return nomeOficial;
  }
  function mover(o, de, ep, para){
    const k = chaveDe(para);
    o[de].players = o[de].players.filter(x => x !== ep);
    if (!o[k]) o[k] = { players: [] };
    if (!Array.isArray(o[k].players)) o[k].players = [];
    if (!o[k].players.some(x => nk(x.name) === nk(ep.name))) o[k].players.push(ep);
  }

  /* ---------- limpeza: o que um save gravou no jogo base sai de lá ---------- */
  function sanear(o){
    let mudou = 0; const B = base();
    Object.keys(o).forEach(cl => {
      const e = o[cl]; if (!e || !Array.isArray(e.players)) return;
      const conhecido = B.clubes.has(nc(cl));
      e.players.slice().forEach(ep => {
        if (!ep || !ep.name) return;
        if (String(ep.id || '').startsWith('p_add_')) return;            // criado no editor: fica onde foi criado
        const y = origemFora(cl, ep.name);
        if (y) { mover(o, cl, ep, y); mudou++; return; }                   // é de outro clube nos dados oficiais: volta para lá
        if (conhecido && !ehDoClube(cl, ep.name)) { e.players = e.players.filter(x => x !== ep); mudou++; }   // não é do clube oficialmente nem foi criado no editor: veio de um save (contratado, gerado ou da base)
      });
      if (!e.players.length) delete o[cl];
    });
    return mudou;
  }
  function limparAgora(){
    try {
      const o = ler(), n = sanear(o);
      if (n) { gravar(o); window.FV_EDITOR_LIMPOU = (window.FV_EDITOR_LIMPOU || 0) + n; console.info(`FootVR: ${n} ${n === 1 ? 'edição de save saiu' : 'edições de save saíram'} do jogo base.`); }
      return n;
    } catch (e) { console.warn('editor-isolado', e); return 0; }
  }
  limparAgora();

  /* ---------- o editor trabalha sempre no jogo base, nunca no save carregado ---------- */
  // o jogo carrega o último save na memória já na tela inicial; enquanto o editor roda, ele não enxerga esse save
  let presetConferido = false;
  const semSave = fn => function(){
    const s = (typeof S !== 'undefined') ? S : null;
    try { S = null; return fn.apply(this, arguments); } finally { S = s; }
  };
  ['obterClubesLigaEditor', 'obterClubeEditorAtual', 'salvarAjusteEditorInstantaneo', 'agendarGravacaoDiscoEditor', 'acharClubeDoJogador',
   'editorFiltrarBusca', 'editorMudarOvrDireto', '_editorAcharClube', 'editorMudarIdade', 'editorMudarNac', 'sincronizarEditorInputs',
   'editorMudarEstrelaInline', 'editorMudarPosPrincipal', 'editorFecharSugestoesPos', 'editorAbrirSugestoesPos', 'editorTogglePosSec',
   'editorOvrDelta', 'editorTrocarLiga', 'editorTrocarClube', 'editorAddJog', 'editorDelJog', 'aplicarEstrelaSugerida',
   'abrirNoEditorPeloGuia', 'renderGuiaEstrelasESPN', 'modalEditorJogo', 'editorMudarEstrela', 'editorMudarNome'
  ].forEach(n => { const f = window[n]; if (typeof f === 'function' && !f.__semSave) { const w = semSave(f); w.__semSave = 1; window[n] = w; } });
  if (typeof window.editorSalvar === 'function') {
    const _es = window.editorSalvar;
    window.editorSalvar = function(){
      const r = semSave(_es).apply(this, arguments);
      // o save aberto recebe as edições novas do jogo base (só força/posição/estrela de quem existe nele; ninguém muda de clube)
      try { if (typeof S !== 'undefined' && S && S.teams) { aplicarTodasEdicoesCustomizadas(); if (typeof salvar === 'function') salvar(); } } catch (e) {}
      try { if (typeof render === 'function') render(); } catch (e) {}
      return r;
    };
  }

  /* ---------- gravar: sempre no jogo base, sem levar nada de save ---------- */
  if (typeof salvarEdicoesClubeCustom === 'function') {
    const _s = salvarEdicoesClubeCustom;
    const novo = function(c){
      const r = semSave(_s).apply(this, arguments);
      limparAgora();
      return r;
    };
    try { salvarEdicoesClubeCustom = novo; } catch (e) {}
    window.salvarEdicoesClubeCustom = novo;
  }
  // ao abrir o editor: limpa de novo (agora com o save na memória dá para saber quem foi contratado nele) e
  // refaz a lista de clubes do jogo base do zero, uma vez por abertura do jogo
  if (typeof garantirEstadoEditor === 'function') {
    const _g = garantirEstadoEditor;
    const g2 = function(){
      if (!presetConferido) { presetConferido = true; limparAgora(); try { ui.preset = null; ui.presetInternacional = null; } catch (e) {} }
      return semSave(_g).apply(this, arguments);
    };
    try { garantirEstadoEditor = g2; } catch (e) {} window.garantirEstadoEditor = g2;
  }
  // edição do jogo base entra num save uma vez só por jogador: depois disso, o que mudar no save (no editor
  // com o save aberto, evolução, etc.) não é desfeito. Se a edição base mudar de novo, ela entra de novo.
  if (typeof aplicarEdicaoEmTime === 'function') {
    const _a = aplicarEdicaoEmTime;
    const marca = ep => { try { return JSON.stringify([ep.name, ep.pd || ep.pos, ep.pds, ep.ovr, ep.age, ep.nac, ep.estrela]); } catch (e) { return ''; } };
    const acha = (t, ep) => (t.players || []).concat(t.fora || []).find(x => (x.id && ep.id && String(x.id) === String(ep.id)) || (x.name && ep.name && nk(x.name) === nk(ep.name)));
    const a2 = function(t, edit){
      const doSave = typeof S !== 'undefined' && S && S.teams && t && S.teams.includes(t);
      if (!doSave || !edit || !Array.isArray(edit.players)) return _a.apply(this, arguments);
      const novos = edit.players.filter(ep => { const p = acha(t, ep); return !p || p.ed52 !== marca(ep); });
      if (!novos.length) return;
      const r = _a.call(this, t, { ...edit, players: novos });
      novos.forEach(ep => { const p = acha(t, ep); if (p) p.ed52 = marca(ep); });
      return r;
    };
    try { aplicarEdicaoEmTime = a2; } catch (e) {} window.aplicarEdicaoEmTime = a2;
  }
  window.FV_EDITOR_ISOLADO = { base, origemFora, sanear };
})();
