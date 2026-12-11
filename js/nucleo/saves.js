/* =====================================================================
   FootVR · v3.25 · JOGOS SALVOS NOVOS
   - Cada carreira fica no IndexedDB (sfoot_slot_N = {meta, data}); a carreira ativa também fica no save
     principal (KEY), como sempre. Sem os "espaços livres": a lista mostra só as carreiras que existem.
   - Índice pequeno no localStorage (footvr_saves) com a etiqueta de cada carreira.
   - Carreira nova: no primeiro save ela ganha um número novo (a antiga nunca é apagada sem perguntar)
     e aparece a pergunta "Criar outro save" ou "Salvar por cima de ...".
   - Salvamento automático: a cada jogo / a cada 3 / a cada 5 / só manual (footvr_autosave),
     com popup no começo da carreira e opção "não mostrar de novo".
   ===================================================================== */
(function(){
  'use strict';
  if (typeof salvar !== 'function' || typeof KEY === 'undefined') return;

  const IDX = 'footvr_saves', PREF = 'footvr_autosave', PREF_OK = 'footvr_autosave_ok';
  const slotKey = n => 'sfoot_slot_' + n;
  const lsGet = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const lsSet = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };
  const escH = s => (typeof esc === 'function' ? esc(s) : String(s == null ? '' : s));
  const din = v => (typeof dinheiro === 'function' ? dinheiro(v || 0) : String(v || 0));
  const st = { forcar: 0, conf: null, destinoSel: 'novo', autoSel: null, naoMostrar: true, migrado: false };

  /* ---------- preferências do salvamento automático ---------- */
  const MODOS = [['1', 'A cada jogo', 'Nunca perde nada', '⚽', true], ['3', 'A cada 3 jogos', 'Equilíbrio entre segurança e liberdade', '3️⃣'], ['5', 'A cada 5 jogos', 'Salva menos vezes', '5️⃣'], ['manual', 'Só quando eu mandar', 'Você salva no botão Salvar. Se fechar sem salvar, perde o que jogou', '✋']];
  const modo = () => { const m = lsGet(PREF); return ['1', '3', '5', 'manual'].includes(m) ? m : '1'; };
  const nomeModo = m => ({ '1': 'a cada jogo', '3': 'a cada 3 jogos', '5': 'a cada 5 jogos', manual: 'só manual' })[m];

  /* ---------- índice de carreiras ---------- */
  function lerIdx(){ try { const o = JSON.parse(lsGet(IDX) || 'null'); return o && typeof o === 'object' ? o : null; } catch (e) { return null; } }
  function gravarIdx(o){ lsSet(IDX, JSON.stringify(o)); }
  function metaDe(d, base){
    const m = Object.assign({}, base || {});
    try {
      const t = d && d.teams && d.teams[d.user];
      if (t) {
        Object.assign(m, { clube: t.name, short: t.short, c1: t.c1, c2: t.c2, tid: t.id, div: t.div, caixa: t.caixa, forca: t.base, tecnico: d.tecnico || m.tecnico || '', temporada: d.temporada, ano: (d.anoIni || 2026) + (d.temporada || 1) - 1 });
        try { const cl = typeof classDiv === 'function' && d === S ? classDiv(t.div) : null; if (cl) { const i = cl.findIndex(x => x.id === t.id); if (i >= 0) m.pos = i + 1; } } catch (e) {}
        try { const dd = d.calendario && d.calendario[Math.min(d.dia, d.calendario.length - 1)]; if (dd && typeof rotuloDia === 'function' && d === S) m.rodada = rotuloDia(dd); } catch (e) {}
      }
      m.quando = d && (d.salvoEm || d.quando) || m.quando || Date.now();
    } catch (e) {}
    return m;
  }
  function atualizarAtivo(){
    if (!S || !S.teams || !S.autoSlot) return;
    const o = lerIdx() || {};
    o[S.autoSlot] = metaDe(S, typeof metaSave === 'function' ? metaSave() : {});
    gravarIdx(o);
  }
  function idbKeys(){
    return new Promise(res => {
      if (typeof openSfootDB !== 'function') return res([]);
      openSfootDB().then(db => {
        if (!db) return res([]);
        try { const r = db.transaction(IDB_STORE, 'readonly').objectStore(IDB_STORE).getAllKeys(); r.onsuccess = () => res(r.result || []); r.onerror = () => res([]); } catch (e) { res([]); }
      }).catch(() => res([]));
    });
  }
  function idbPut(key, val){
    return new Promise(res => {
      openSfootDB().then(db => {
        if (!db) return res(false);
        try { const tx = db.transaction(IDB_STORE, 'readwrite'); tx.objectStore(IDB_STORE).put(val, key); tx.oncomplete = () => res(true); tx.onerror = () => res(false); tx.onabort = () => res(false); } catch (e) { res(false); }
      }).catch(() => res(false));
    });
  }
  // monta o índice a partir do que já existe (saves antigos de 1 a 3 espaços)
  async function migrar(){
    if (st.migrado) return; st.migrado = true;
    const o = lerIdx() || {};
    const keys = (await idbKeys()).filter(k => /^sfoot_slot_\d+$/.test(k));
    let mudou = false;
    for (const k of keys) {
      const n = +k.slice(11);
      if (o[n]) continue;
      const v = await idbCarregar(k);
      if (v && v.data && v.data.teams) { o[n] = metaDe(v.data, v.meta); mudou = true; }
    }
    // etiquetas sem save de verdade por trás (sobras do sistema antigo) saem da lista
    for (const n of Object.keys(o)) { if (!keys.includes(slotKey(n)) && !(S && S.autoSlot === +n)) { delete o[n]; mudou = true; } }
    if (S && S.teams && S.autoSlot && !o[S.autoSlot]) { o[S.autoSlot] = metaDe(S, typeof metaSave === 'function' ? metaSave() : {}); mudou = true; }
    if (mudou || !lerIdx()) gravarIdx(o);
    if (typeof ui !== 'undefined' && ui.saves && typeof renderModal === 'function') renderModal();
  }
  function outras(){ const o = lerIdx() || {}; return Object.keys(o).map(Number).filter(n => !(S && S.autoSlot === n)).sort((a, b) => (o[b].quando || 0) - (o[a].quando || 0)).map(n => [n, o[n]]); }
  function proximoNumero(){
    const o = lerIdx() || {}; let max = 0;
    Object.keys(o).forEach(n => { max = Math.max(max, +n); });
    for (let n = 1; n <= 3; n++) if (lsGet(slotKey(n))) max = Math.max(max, n);   // não reaproveita números antigos
    return max + 1;
  }

  /* ---------- contador de jogos desde o último save ---------- */
  if (typeof aplicarResultado === 'function') {
    const _ar = aplicarResultado;
    aplicarResultado = function(pt){
      const r = _ar.apply(this, arguments);
      try { if (S && pt && pt.lados && !pt.amistoso && (pt.lados.h.tid === S.user || pt.lados.a.tid === S.user)) S.jogosDesdeSave = (S.jogosDesdeSave || 0) + 1; } catch (e) {}
      return r;
    };
  }

  /* ---------- salvar com o modo escolhido ---------- */
  const _salvar = salvar;
  salvar = function(){
    if (!S || !S.teams) return _salvar.apply(this, arguments);
    const m = modo();
    if (!st.forcar && m !== '1') {
      if (m === 'manual' || (S.jogosDesdeSave || 0) < +m) { S.naoSalvo = true; return; }
    }
    const nova = !S.autoSlot;
    if (nova) { S.autoSlot = proximoNumero(); if (outras().length) S.savePendente = true; }
    S.jogosDesdeSave = 0; S.naoSalvo = false;
    const r = _salvar.apply(this, arguments);
    try { atualizarAtivo(); } catch (e) {}
    if (S.savePendente) setTimeout(abrirDestino, 30);
    return r;
  };
  function salvarManual(){ st.forcar++; try { salvar(); if (typeof window.salvarAgora === 'function') window.salvarAgora(); } finally { st.forcar--; } }
  window.salvarManual = salvarManual;
  if (typeof window.executarSalvarRapido === 'function') {
    const _esr = window.executarSalvarRapido;
    window.executarSalvarRapido = function(){ st.forcar++; try { return _esr.apply(this, arguments); } finally { st.forcar--; } };
  }

  /* ---------- trocar de carreira / apagar ---------- */
  async function carregarCarreira(n){
    const v = await idbCarregar(slotKey(n));
    if (!v || !v.data || !v.data.teams) { aviso('Não encontrei os dados desse save.'); return; }
    document.documentElement.classList.add('trocando-visual');
    S = v.data; S.autoSlot = n; S.savePendente = false;
    salvarManual();
    await idbPut(KEY, S);
    await idbPut(slotKey(n), { meta: typeof metaSave === 'function' ? metaSave() : {}, data: S });
    try { sessionStorage.setItem('footvr_voltar_hub', '1'); } catch (e) {}
    location.reload();
  }
  async function apagarCarreira(n){
    await idbRemover(slotKey(n));
    try { localStorage.removeItem(slotKey(n)); } catch (e) {}
    const o = lerIdx() || {}; delete o[n]; gravarIdx(o);
  }
  // exclusão segura: o jeito antigo também apagava os espaços 1-3 de outras carreiras (todos marcados "isCurrent")
  function excluirAtivaSeguro(){
    const n = S && S.autoSlot;
    try { localStorage.removeItem(KEY); } catch (e) {}
    try { idbRemover(KEY); } catch (e) {}
    if (n) apagarCarreira(n);
    try { clearTimeout(live && live.timer); } catch (e) {}
    S = null; live = null;
  }
  if (typeof executarExclusaoSaveTotal === 'function') {
    const _ex = executarExclusaoSaveTotal;
    executarExclusaoSaveTotal = function(target){
      if (target === 'ativo') return excluirAtivaSeguro();
      if (target != null && !isNaN(+target) && !(S && S.autoSlot === +target)) return apagarCarreira(+target);
      if (target != null && S && S.autoSlot === +target) return excluirAtivaSeguro();
      return _ex.apply(this, arguments);
    };
  }
  async function apagarAtiva(){
    excluirAtivaSeguro();
    ui.saves = false; st.conf = null;
    tela = 'inicio'; ui.etapa = 'capa';
    if (typeof renderModal === 'function') renderModal();
    render(); aviso('Carreira excluída.');
  }

  /* ---------- tela Jogos salvos ---------- */
  const crestM = (m, s) => (typeof crest === 'function' ? crest({ id: m.tid != null ? m.tid : 0, name: m.clube, short: m.short || '', c1: m.c1, c2: m.c2 }, s) : '');
  const quando = q => { if (!q) return ''; try { return typeof tempoAtras === 'function' ? tempoAtras(q) : new Date(q).toLocaleDateString('pt-BR'); } catch (e) { return ''; } };
  const dataCurta = q => { try { const d = new Date(q); return String(d.getDate()).padStart(2, '0') + '/' + String(d.getMonth() + 1).padStart(2, '0') + '/' + d.getFullYear(); } catch (e) { return ''; } };
  function confHtml(txt, ok, okTxt){
    return `<div class="sv2-conf"><span>${txt}</span><div><button type="button" class="sv2-b sec" data-sv2="nao">Cancelar</button><button type="button" class="sv2-b ${ok === 'carregar' ? 'pri' : 'perigo'}" data-sv2="${ok}">${okTxt}</button></div></div>`;
  }
  function telaSaves(){
    if (!st.migrado) migrar();
    const o = lerIdx() || {};
    const ativo = S && S.teams && S.teams[S.user] ? S : null;
    let cardAtivo = '';
    if (ativo) {
      const m = metaDe(S, Object.assign({}, o[S.autoSlot] || {}, typeof metaSave === 'function' ? metaSave() : {}));
      const chips = ['Caixa ' + din(m.caixa), m.forca ? 'Força ' + m.forca : '', m.rodada ? String(m.rodada).split(',')[0] : ''].filter(Boolean);
      const status = !S.autoSlot ? '<span class="sv2-st warn"><i></i>Carreira nova · ainda não foi salva</span>'
        : S.naoSalvo ? `<span class="sv2-st warn"><i></i>Jogo atual · tem progresso não salvo (último save ${quando(S.salvoEm)})</span>`
        : `<span class="sv2-st"><i></i>Jogo atual · salvo ${quando(S.salvoEm || m.quando)}</span>`;
      cardAtivo = `<div class="sv2-ativo">${crestM(m, 54)}
        <div class="sv2-inf"><b>${escH(m.clube)}</b><div class="sv2-l">Técnico <b>${escH(m.tecnico || '-')}</b> · Temporada ${m.ano || ''}${m.div ? ' · ' + (m.div === 'A' || m.div === 'B' ? 'Série ' + m.div : escH(typeof divNome === 'function' ? String(divNome(S.teams[S.user])).split('·')[0].trim() : m.div)) : ''}${m.pos ? ' · ' + m.pos + 'º' : ''}</div>
          <div class="sv2-chips">${chips.map(c => `<span>${escH(c)}</span>`).join('')}</div>${status}</div>
        <div class="sv2-acts"><button type="button" class="sv2-b pri" data-sv2="salvar">💾 Salvar agora</button><button type="button" class="sv2-b sec" data-sv2="pedir-apagar-ativo">🗑 Excluir</button></div>
        ${st.conf && st.conf.acao === 'apagar-ativo' ? confHtml(`Excluir a carreira do ${escH(m.clube)} para sempre?`, 'apagar-ativo', 'Excluir') : ''}</div>`;
    }
    const lista = outras().map(([n, m]) => `<div class="sv2-item">${crestM(m, 44)}<div class="sv2-inf"><b>${escH(m.clube || 'Carreira')}</b><small>Técnico ${escH(m.tecnico || '-')} · Temporada ${m.ano || ''} · salvo em ${dataCurta(m.quando)}</small></div>
        <button type="button" class="sv2-b pri peq" data-sv2="pedir-carregar" data-n="${n}">▶ Carregar</button><button type="button" class="sv2-b sec peq" data-sv2="pedir-apagar" data-n="${n}" title="Excluir">🗑</button>
        ${st.conf && st.conf.n === n ? (st.conf.acao === 'carregar'
          ? confHtml(ativo && (S.naoSalvo || !S.autoSlot) ? `Carregar o ${escH(m.clube)}? O progresso não salvo do ${escH(S.teams[S.user].name)} será perdido.` : `Carregar a carreira do ${escH(m.clube)}?`, 'carregar', 'Carregar')
          : confHtml(`Excluir a carreira do ${escH(m.clube)} para sempre?`, 'apagar', 'Excluir')) : ''}</div>`).join('');
    const vazio = !ativo && !lista ? '<p class="sv2-vazio">Nenhum jogo salvo ainda.</p>' : '';
    const md = modo();
    return `<div class="modal sv2-fundo" data-sv2="fechar-fundo"><div class="sv2-box" role="dialog" aria-modal="true">
      <div class="sv2-topo"><div><span class="sv2-eb">Carreira</span><h2>Jogos salvos</h2><p>${ativo ? 'Seu jogo atual e as outras carreiras que você guardou.' : 'Escolha uma carreira para continuar.'}</p></div><button type="button" class="sv2-x" data-sv2="fechar" aria-label="Fechar">✕</button></div>
      ${cardAtivo}${lista}${vazio}
      ${ativo ? '<button type="button" class="sv2-add" data-sv2="nova">＋ Começar outra carreira</button>' : ''}
      <div class="sv2-auto"><h4>Salvar automaticamente</h4><div class="sv2-seg">${MODOS.map(([k, n]) => `<button type="button" class="${k === md ? 'on' : ''}" data-sv2="modo" data-m="${k}">${k === '1' ? 'A cada jogo' : k === 'manual' ? 'Só manual' : 'A cada ' + k}</button>`).join('')}</div>
        <small>${md === 'manual' ? 'O jogo só grava quando você clica em Salvar.' : md === '1' ? 'O jogo grava sozinho depois de cada jogo e de cada mudança.' : `O jogo grava sozinho a cada ${md} jogos do seu time.`}</small></div>
      <div class="sv2-auto" style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:space-between">
        <div>
          <h4 style="margin-bottom:4px">Backup seguro (SHA-256)</h4>
          <small style="margin:0">No iPhone/Safari, faça backup .json periodicamente (o iOS pode limpar dados após 7 dias sem abrir).</small>
        </div>
        <div style="display:flex;gap:6px;flex-wrap:wrap">
          ${ativo ? '<button type="button" class="sv2-b sec peq" onclick="if(typeof exportarSave===\'function\')exportarSave()">⬇ Exportar .json</button>' : ''}
          <label class="sv2-b sec peq" style="cursor:pointer;display:inline-flex;align-items:center">⬆ Importar .json<input type="file" accept=".json,application/json" data-acao="carregar-save" style="display:none"></label>
        </div>
      </div>
      <div style="margin-top:12px;padding-top:10px;border-top:1px solid #e5e7eb;font-size:.72rem;color:#64748b;line-height:1.45">
        🔒 <b>Privacidade (LGPD):</b> Nenhum dado pessoal é coletado ou enviado a servidores externos — todo o progresso fica salvo apenas no seu navegador.<br>
        ⚖️ <b>Aviso legal:</b> FootVR é um projeto independente sem fins lucrativos e sem afiliação oficial com FIFA, CBF, ligas ou clubes.
      </div>
    </div></div>`;
  }
  popupSaves = telaSaves;

  /* ---------- popups próprios (salvamento automático e destino do save) ---------- */
  function overlay(html){
    let el = document.getElementById('sv2-ov');
    if (!html) { if (el) el.remove(); return; }
    if (!el) { el = document.createElement('div'); el.id = 'sv2-ov'; document.body.appendChild(el); }
    el.innerHTML = `<div class="sv2-fundo">${html}</div>`;
  }
  function htmlAuto(){
    const sel = st.autoSel || modo();
    const menu = !!st.modoMenu;
    return `<div class="sv2-box sv2-pop"><span class="sv2-eb">Salvamento automático</span><h2>${menu ? 'De quanto em quanto tempo salvar?' : 'Como você quer salvar o jogo?'}</h2>
      <p>${menu ? `Hoje está: <b>${nomeModo(modo())}</b>. Escolha outra opção e confirme. Dá para trocar quando quiser no menu <b>•••</b> (três pontinhos) do topo.` : 'Escolha de quanto em quanto tempo o jogo grava sozinho. Dá para trocar depois no menu <b>•••</b> (três pontinhos) do topo ou em <b>Jogos salvos</b>.'}</p>
      ${MODOS.map(([k, n, d, ic, rec]) => `<button type="button" class="sv2-op ${k === sel ? 'on' : ''}" data-sv2="auto-sel" data-m="${k}"><span class="ic">${ic}</span><span class="tx"><b>${n}${rec ? ' <em>recomendado</em>' : ''}</b><small>${d}</small></span><span class="rd"></span></button>`).join('')}
      ${menu ? '' : `<button type="button" class="sv2-chk ${st.naoMostrar ? 'on' : ''}" data-sv2="auto-chk"><i>${st.naoMostrar ? '✓' : ''}</i>Não mostrar esta mensagem de novo</button>`}
      <div class="sv2-bts">${menu ? '<button type="button" class="sv2-b" data-sv2="auto-cancel">Cancelar</button>' : ''}<button type="button" class="sv2-b pri grande" data-sv2="auto-ok">${menu ? 'Salvar escolha' : 'Começar'}</button></div></div>`;
  }
  function abrirAuto(){ st.autoSel = modo(); st.modoMenu = false; overlay(htmlAuto()); }
  // v3.54: aberto pelo menu ⋯ (dá para trocar no meio da temporada)
  window.abrirEscolhaSalvamento = function(){ st.autoSel = modo(); st.modoMenu = true; overlay(htmlAuto()); };
  window.FOOTVR_MODO_SAVE = function(){ return nomeModo(modo()); };
  function htmlDestino(){
    const l = outras(), nome = S.teams[S.user].name;
    const sel = st.destinoSel;
    return `<div class="sv2-box sv2-pop"><span class="sv2-eb">Salvar jogo</span><h2>Onde salvar esta carreira?</h2>
      <p>${l.length === 1 ? `Você já tem um jogo salvo do <b>${escH(l[0][1].clube)}</b>.` : `Você já tem ${l.length} jogos salvos.`} O que fazer com a carreira nova do <b>${escH(nome)}</b>?</p>
      <button type="button" class="sv2-ch ${sel === 'novo' ? 'on' : ''}" data-sv2="dest-sel" data-n="novo">${crestM({ clube: nome, short: S.teams[S.user].short, c1: S.teams[S.user].c1, c2: S.teams[S.user].c2, tid: S.user }, 44)}<span><b>Criar outro save</b><small>Guarda o ${escH(nome)} à parte. ${l.length === 1 ? `O ${escH(l[0][1].clube)} continua salvo` : 'Os outros continuam salvos'} e você pode voltar quando quiser.</small></span></button>
      ${l.map(([n, m]) => `<button type="button" class="sv2-ch ${String(sel) === String(n) ? 'on' : ''}" data-sv2="dest-sel" data-n="${n}">${crestM(m, 44)}<span><b>Salvar por cima do ${escH(m.clube)}</b><small>Substitui esse save (temporada ${m.ano || ''}, técnico ${escH(m.tecnico || '-')}) pela carreira nova.</small></span></button>`).join('')}
      ${sel !== 'novo' ? `<div class="sv2-warn">⚠ Salvar por cima apaga a carreira do ${escH((l.find(x => String(x[0]) === String(sel)) || [0, {}])[1].clube || '')} para sempre.</div>` : ''}
      <div class="sv2-bts"><button type="button" class="sv2-b pri grande" data-sv2="dest-ok">Salvar</button></div></div>`;
  }
  function abrirDestino(){
    if (!S || !S.savePendente) return;
    if (!outras().length) { S.savePendente = false; return; }
    if (document.getElementById('sv2-ov')) return;
    st.destinoSel = 'novo'; overlay(htmlDestino());
  }
  // popup do salvamento automático: no começo de cada carreira, até a pessoa marcar "não mostrar"
  function talvezAuto(){
    try {
      if (!S || !S.teams || lsGet(PREF_OK) === '1' || S.autoSaveVisto) return;
      if (typeof tela === 'undefined' || tela !== 'hub' || document.getElementById('sv2-ov')) return;
      if (typeof live !== 'undefined' && live && live.meu && !live.fim) return;
      abrirAuto();
    } catch (e) {}
  }
  const _render = render;
  render = function(){ const r = _render.apply(this, arguments); setTimeout(talvezAuto, 400); return r; };

  /* ---------- cliques ---------- */
  document.addEventListener('click', ev => {
    const b = ev.target.closest && ev.target.closest('[data-sv2]'); if (!b) return;
    const a = b.dataset.sv2;
    if (a === 'fechar-fundo' && b !== ev.target) return;   // clique dentro da caixa
    ev.preventDefault(); ev.stopPropagation();
    const n = b.dataset.n != null && b.dataset.n !== 'novo' ? +b.dataset.n : b.dataset.n;
    const re = () => { if (typeof renderModal === 'function') renderModal(); };
    switch (a) {
      case 'fechar': case 'fechar-fundo': ui.saves = false; st.conf = null; re(); break;
      case 'salvar':
        if (typeof live !== 'undefined' && live && tela === 'jogo' && !live.fim) { aviso('Termine a partida antes de salvar.'); break; }
        salvarManual(); aviso('Jogo salvo.'); re(); break;
      case 'pedir-apagar-ativo': st.conf = { acao: 'apagar-ativo' }; re(); break;
      case 'pedir-carregar': st.conf = { acao: 'carregar', n }; re(); break;
      case 'pedir-apagar': st.conf = { acao: 'apagar', n }; re(); break;
      case 'nao': st.conf = null; re(); break;
      case 'apagar-ativo': apagarAtiva(); break;
      case 'carregar': { const x = st.conf && st.conf.n; st.conf = null; if (x != null) carregarCarreira(x); break; }
      case 'apagar': { const x = st.conf && st.conf.n; st.conf = null; if (x != null) apagarCarreira(x).then(() => { aviso('Save excluído.'); re(); }); break; }
      case 'nova':
        if (S && (S.naoSalvo || !S.autoSlot) && !confirm('Você tem progresso não salvo nesta carreira. Começar outra mesmo assim?')) break;
        ui.saves = false; st.conf = null; re(); tela = 'inicio'; ui.etapa = 'capa'; render(); window.scrollTo(0, 0); break;
      case 'modo': lsSet(PREF, b.dataset.m); lsSet(PREF_OK, '1'); re(); aviso('Salvar automaticamente: ' + nomeModo(b.dataset.m)); break;
      case 'auto-sel': st.autoSel = b.dataset.m; overlay(htmlAuto()); break;
      case 'auto-chk': st.naoMostrar = !st.naoMostrar; overlay(htmlAuto()); break;
      case 'auto-cancel': st.modoMenu = false; overlay(null); break;
      case 'auto-ok':
        lsSet(PREF, st.autoSel || modo()); if (st.naoMostrar || st.modoMenu) lsSet(PREF_OK, '1'); st.modoMenu = false; try { render(); } catch (e) {}
        if (S) S.autoSaveVisto = true;
        overlay(null); aviso('Salvar automaticamente: ' + nomeModo(modo()));
        break;
      case 'dest-sel': st.destinoSel = n; overlay(htmlDestino()); break;
      case 'dest-ok': {
        const alvo = st.destinoSel; S.savePendente = false; overlay(null);
        if (alvo !== 'novo' && alvo != null) {
          const nome = ((lerIdx() || {})[alvo] || {}).clube || 'save antigo';
          apagarCarreira(alvo).then(() => { salvarManual(); aviso(`Salvo por cima do ${nome}.`); });
        } else { salvarManual(); aviso('Carreira salva em um save novo.'); }
        break;
      }
    }
  }, true);

  // depois de carregar: confere o índice
  setTimeout(() => { migrar(); }, 1500);

  const css = document.createElement('style');
  css.textContent = `
  .sv2-fundo{position:fixed;inset:0;background:rgba(15,23,42,.72);backdrop-filter:blur(6px);z-index:99999;display:flex;align-items:center;justify-content:center;padding:16px}
  .sv2-box{background:#fff;color:#0f172a;border-radius:26px;padding:26px;width:100%;max-width:640px;max-height:92vh;overflow:auto;box-shadow:0 30px 60px rgba(0,0,0,.35);font-family:var(--fonte,Inter,system-ui,sans-serif)}
  .sv2-pop{max-width:520px}
  .sv2-box h2{margin:4px 0 4px;font-size:1.4rem;font-weight:800;color:#0f172a}
  .sv2-box p{margin:0 0 16px;color:#475569;font-size:.9rem;line-height:1.45}
  .sv2-eb{color:#16a34a;font-weight:800;font-size:.7rem;letter-spacing:.12em;text-transform:uppercase}
  .sv2-topo{display:flex;justify-content:space-between;align-items:flex-start;gap:12px}
  .sv2-x{width:34px;height:34px;border-radius:50%;border:1px solid #e5e7eb;background:#fff;color:#64748b;cursor:pointer;font-size:.9rem;flex-shrink:0}
  .sv2-ativo{position:relative;border:2px solid #16a34a;background:linear-gradient(135deg,#f0fdf4,#fff);border-radius:20px;padding:18px;display:flex;flex-wrap:wrap;gap:16px;align-items:center}
  .sv2-inf{flex:1;min-width:0}.sv2-inf>b{font-size:1.1rem;color:#0f172a}
  .sv2-l{color:#475569;font-size:.82rem;margin:3px 0 8px}.sv2-l b{color:#0f172a}
  .sv2-chips{display:flex;gap:6px;flex-wrap:wrap}.sv2-chips span{background:#fff;border:1px solid #e5e7eb;border-radius:999px;padding:3px 10px;font-weight:700;font-size:.72rem;color:#334155}
  .sv2-st{display:flex;align-items:center;gap:8px;margin-top:10px;font-size:.78rem;color:#166534;font-weight:700}
  .sv2-st i{width:8px;height:8px;border-radius:50%;background:#22c55e;box-shadow:0 0 0 4px #dcfce7;flex-shrink:0}
  .sv2-st.warn{color:#9a3412}.sv2-st.warn i{background:#f97316;box-shadow:0 0 0 4px #ffedd5}
  .sv2-acts{display:flex;flex-direction:column;gap:8px}
  .sv2-b{border:0;border-radius:999px;padding:10px 18px;font-weight:800;font-size:.84rem;cursor:pointer;font-family:inherit;white-space:nowrap}
  .sv2-b.pri{background:#22c55e !important;color:#fff !important}.sv2-b.pri:hover{background:#16a34a !important}
  .sv2-b.sec{background:#f1f5f9 !important;color:#0f172a !important}
  .sv2-b.perigo{background:#dc2626 !important;color:#fff !important}
  .sv2-b.peq{padding:8px 14px;font-size:.8rem}.sv2-b.grande{padding:12px 26px;font-size:.92rem}
  .sv2-item{border:1.5px solid #e5e7eb;border-radius:18px;padding:12px 16px;display:flex;flex-wrap:wrap;gap:12px;align-items:center;margin-top:12px}
  .sv2-item .sv2-inf>b{font-size:.95rem}.sv2-item small{display:block;color:#64748b;font-size:.76rem;margin-top:2px}
  .sv2-conf{flex:1 0 100%;display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;background:#fff7ed;border:1px solid #fdba74;border-radius:12px;padding:10px 12px;font-size:.82rem;font-weight:700;color:#9a3412}
  .sv2-conf div{display:flex;gap:6px}
  .sv2-add{width:100%;margin-top:14px;border:2px dashed #cbd5e1;background:transparent;border-radius:16px;padding:12px;font-weight:800;font-size:.86rem;color:#475569;cursor:pointer;font-family:inherit}
  .sv2-add:hover{border-color:#16a34a;color:#166534}
  .sv2-vazio{text-align:center;padding:18px;color:#64748b}
  .sv2-auto{margin-top:18px;border-top:1px solid #e5e7eb;padding-top:16px}
  .sv2-auto h4{margin:0 0 10px;font-weight:800;font-size:.7rem;letter-spacing:.1em;text-transform:uppercase;color:#64748b}
  .sv2-auto small{display:block;margin-top:8px;color:#64748b;font-size:.76rem}
  .sv2-seg{display:grid;grid-template-columns:repeat(4,1fr);background:#f1f5f9;border-radius:14px;padding:4px;gap:4px}
  .sv2-seg button{border:0;background:transparent;padding:9px 4px;border-radius:10px;font-weight:700;font-size:.8rem;color:#475569;cursor:pointer;font-family:inherit}
  .sv2-seg button.on{background:#fff !important;color:#0f172a !important;box-shadow:0 2px 6px rgba(15,23,42,.12)}
  .sv2-op{width:100%;display:flex;align-items:center;gap:14px;border:2px solid #e5e7eb;background:#fff;border-radius:16px;padding:12px 16px;margin-bottom:10px;cursor:pointer;text-align:left;font-family:inherit;color:#0f172a}
  .sv2-op .ic{width:42px;height:42px;border-radius:12px;background:#f1f5f9;display:grid;place-items:center;font-size:1.2rem;flex-shrink:0}
  .sv2-op .tx{flex:1}.sv2-op b{display:block;font-size:.95rem}.sv2-op small{color:#64748b;font-size:.78rem}
  .sv2-op em{font-style:normal;font-size:.62rem;font-weight:800;background:#dcfce7;color:#166534;padding:2px 8px;border-radius:999px;margin-left:6px;vertical-align:2px}
  .sv2-op .rd{width:22px;height:22px;border-radius:50%;border:2px solid #cbd5e1;flex-shrink:0}
  .sv2-op.on{border-color:#16a34a;background:#f0fdf4}.sv2-op.on .ic{background:#dcfce7}.sv2-op.on .rd{border:7px solid #16a34a}
  .sv2-chk{display:flex;align-items:center;gap:10px;margin:14px 0 18px;font-size:.88rem;color:#334155;background:none;border:0;padding:0;cursor:pointer;font-family:inherit}
  .sv2-chk i{width:20px;height:20px;border-radius:6px;border:2px solid #cbd5e1;display:grid;place-items:center;font-style:normal;font-size:.8rem;font-weight:900;color:#fff}
  .sv2-chk.on i{border-color:#16a34a;background:#16a34a}
  .sv2-bts{display:flex;justify-content:flex-end;gap:10px}
  .sv2-ch{width:100%;border:2px solid #e5e7eb;background:#fff;border-radius:18px;padding:14px 16px;display:flex;gap:14px;align-items:center;margin-bottom:12px;cursor:pointer;text-align:left;font-family:inherit;color:#0f172a}
  .sv2-ch.on{border-color:#16a34a;background:#f0fdf4}
  .sv2-ch b{display:block;font-size:.95rem}.sv2-ch small{color:#64748b;font-size:.78rem;line-height:1.4;display:block}
  .sv2-warn{background:#fff7ed;border:1px solid #fdba74;color:#9a3412;border-radius:12px;padding:10px 12px;font-size:.8rem;font-weight:600;margin:2px 0 16px}
  @media (max-width:560px){ .sv2-acts{flex-direction:row;width:100%} .sv2-seg{grid-template-columns:repeat(2,1fr)} }
  `;
  document.head.appendChild(css);
})();
