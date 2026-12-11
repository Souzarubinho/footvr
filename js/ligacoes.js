/* =====================================================================
   FootVR · v3.67 · FUNÇÕES NOVAS + SETAS DE LIGAÇÃO NA FORMAÇÃO (Opção A aprovada)
   - Funções novas em todas as posições (aparecem na escolha de função da tática).
   - Ligações entre posições, desenhadas como setas no campo da tática:
       🔵 Cobertura (ex.: lateral cobre zagueiro e volante)  → defesa de quem cobre
       🟡 Tabela (ex.: 9 com os pontas)                      → ataque dos dois
       🟣 Ultrapassagem (ex.: meia infiltra)                 → ataque, perde um pouco na defesa
       🟢 Lançamento (ex.: volante lança o ponta)            → criação no meio-campo
     Até 6 ligações. Elas entram no cálculo da partida junto com as funções.
   ===================================================================== */
(function(){
  'use strict';
  if (typeof FUNCOES === 'undefined' || typeof ROLES === 'undefined') return;

  /* ---------- funções novas ---------- */
  const NOVAS = {
    GOL: [['reposicao', 'Goleiro de reposição rápida', 'Repõe rápido com as mãos e puxa o contra-ataque.', { m: .05, contra: 1 }]],
    ZAG: [['cobertura', 'Zagueiro de cobertura', 'Fica atrás do companheiro e cobre as costas.', { d: .12, a: -.03 }],
          ['zag_lado', 'Zagueiro pelo lado', 'Na linha de 3: abre pelo lado e ajuda a sair jogando.', { d: .05, m: .1, w: 1.05 }]],
    LAT: [['fecha', 'Lateral que fecha', 'Vira terceiro zagueiro quando o time ataca.', { d: .2, a: -.1 }],
          ['lat_construtor', 'Lateral construtor', 'Sai jogando por dentro e ajuda na posse.', { m: .2, d: -.03, posse: 1 }]],
    VOL: [['destruidor', 'Volante destruidor', 'Desarma tudo e pressiona. Mais cartões.', { d: .25, m: -.05, cart: 1.6, dr: 1.1 }],
          ['segundo_vol', 'Segundo volante que chega', 'Aparece na área de surpresa.', { a: .15, d: .05, fin: 1.4, dr: 1.1 }]],
    MEI: [['trequartista', 'Trequartista', 'Livre entre as linhas: cria e finaliza, quase não marca.', { m: .2, a: .2, d: -.15, fin: 1.3 }],
          ['mezzala', 'Mezzala', 'Meia que abre pelo lado e infiltra na área.', { m: .1, a: .15, w: 1.1, dr: 1.1 }],
          ['meia_aberto', 'Meia aberto', 'Joga aberto para dar amplitude ao time.', { m: .05, w: 1.2 }]],
    PONTA: [['profundidade', 'Ponta de profundidade', 'Ataca as costas do lateral. Ótimo no contra-ataque.', { a: .15, w: 1.05, contra: 1 }],
            ['seg_atacante_p', 'Segundo atacante (pela ponta)', 'Fecha por dentro e vira dupla do 9.', { a: .2, w: .85, fin: 1.5 }]],
    ATA: [['completo', 'Atacante completo', 'Faz de tudo: finaliza, segura a bola e sai da área.', { a: .1, m: .1 }],
          ['pressiona', 'Atacante que pressiona', 'Primeiro defensor: pressiona a saída de bola. Cansa mais.', { d: .1, a: .05, dr: 1.2 }],
          ['seg_atacante', 'Segundo atacante', 'Joga atrás do 9 e chega de trás.', { m: .15, a: .1, fin: 1.3 }]],
  };
  Object.entries(NOVAS).forEach(([g, l]) => { if (!FUNCOES[g]) return; l.forEach(f => { if (!FUNCOES[g].some(x => x[0] === f[0])) { FUNCOES[g].push(f); ROLES[f[0]] = f[3]; } }); });

  /* ---------- ligações ---------- */
  const TIPOS = {
    cob: { nome: 'Cobertura', ico: '🔵', cor: '#38BDF8', dica: 'defesa de quem cobre', de: { d: .1 }, para: { d: .03 } },
    tab: { nome: 'Tabela', ico: '🟡', cor: '#FDE047', dica: 'ataque dos dois', de: { a: .06, m: .02 }, para: { a: .05 }, duplo: true },
    ult: { nome: 'Ultrapassagem', ico: '🟣', cor: '#C084FC', dica: 'ataque, cansa e marca menos', de: { a: .1, d: -.03 }, para: {} },
    lan: { nome: 'Lançamento', ico: '🟢', cor: '#22C55E', dica: 'criação no meio-campo', de: { m: .07 }, para: { a: .03 } },
  };
  const MAX = 6;
  const meuT = () => (S && S.teams ? S.teams[S.user] : null);
  function ligs(t){
    t = t || meuT(); if (!t) return [];
    if (t.ligForm !== t.formacao) { t.lig = []; t.ligForm = t.formacao; }    // mudou a formação: setas recomeçam
    if (!Array.isArray(t.lig)) t.lig = [];
    return t.lig;
  }
  // cada posição recebe os bônus das ligações
  if (typeof slotsDe === 'function') {
    const _sd = slotsDe;
    window.slotsDe = function(t){
      const sl = _sd.apply(this, arguments);
      try {
        const l = t && Array.isArray(t.lig) && t.ligForm === t.formacao ? t.lig : [];
        if (l.length) l.forEach(x => { const T = TIPOS[x.tipo]; if (!T) return;
          [[x.de, T.de], [x.para, T.para]].forEach(([i, ef]) => { const s = sl[i]; if (!s || !ef) return; s.ligEf = s.ligEf || { d: 0, m: 0, a: 0 }; Object.keys(ef).forEach(k => { s.ligEf[k] = (s.ligEf[k] || 0) + ef[k]; }); }); });
      } catch (e) {}
      return sl;
    };
  }
  if (typeof aplicaInstr === 'function') {
    const _ai = aplicaInstr;
    window.aplicaInstr = function(c, s){
      let r = _ai.apply(this, arguments);
      try { const e = s && s.ligEf; if (e) { r = { ...r }; r.d = Math.max(0, r.d + (e.d || 0)); r.m = Math.max(0, r.m + (e.m || 0)); r.a = Math.max(0, r.a + (e.a || 0)); } } catch (x) {}
      return r;
    };
  }

  /* ---------- desenho das setas no campo da tática ---------- */
  function posDe(i){
    const b = document.querySelector(`#campo .peca[data-acao="slot"][data-v="${i}"]`); if (!b) return null;
    const x = parseFloat(b.style.left), y = parseFloat(b.style.top);
    return isNaN(x) || isNaN(y) ? null : { x, y, el: b };
  }
  function nomePos(i){
    const t = meuT(); if (!t) return '#' + i;
    const id = (t.lineup || [])[i], p = id && (t.players || []).find(q => q.id === id);
    let s = null; try { s = slotsDe(t)[i]; } catch (e) {}
    return (p ? p.name.split(' ').slice(-1)[0] : 'Vago') + (s ? ' (' + (s.rot || s.pos) + ')' : '');
  }
  function desenhar(){
    try {
      if (typeof tela === 'undefined' || tela !== 'tatica') return;
      const campo = document.getElementById('campo'); if (!campo) return;
      let svg = campo.querySelector('svg.lg-setas');
      if (!svg) { svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); svg.setAttribute('class', 'lg-setas'); svg.setAttribute('viewBox', '0 0 100 100'); svg.setAttribute('preserveAspectRatio', 'none'); campo.appendChild(svg); }
      const defs = Object.entries(TIPOS).map(([k, T]) => `<marker id="lg-m-${k}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="${T.cor}"/></marker>`).join('');
      const paths = ligs().map(x => { const a = posDe(x.de), b = posDe(x.para), T = TIPOS[x.tipo]; if (!a || !b || !T) return '';
        const dx = b.x - a.x, dy = b.y - a.y, len = Math.hypot(dx, dy) || 1, enc = 4 / len;           // encurta para não cobrir o jogador
        const x1 = a.x + dx * enc, y1 = a.y + dy * enc, x2 = b.x - dx * enc * 1.4, y2 = b.y - dy * enc * 1.4;
        const cx = (x1 + x2) / 2 - dy * .18, cy = (y1 + y2) / 2 + dx * .18;
        return `<path d="M${x1} ${y1} Q${cx} ${cy} ${x2} ${y2}" stroke="${T.cor}" stroke-width="1.1" fill="none" vector-effect="non-scaling-stroke" style="stroke-width:4px" ${x.tipo === 'cob' ? 'stroke-dasharray="6 4"' : ''} marker-end="url(#lg-m-${x.tipo})" ${T.duplo ? `marker-start="url(#lg-m-${x.tipo})"` : ''}/>`; }).join('');
      svg.innerHTML = `<defs>${defs}</defs>${paths}`;
      campo.querySelectorAll('.peca.lg-de').forEach(e => e.classList.remove('lg-de'));
      if (ui.ligDe != null) { const a = posDe(ui.ligDe); if (a) a.el.classList.add('lg-de'); }
      painel(campo);
    } catch (e) {}
  }
  function painel(campo){
    const card = campo.closest('.tatica-v2-card') || campo.parentElement; if (!card) return;
    let box = document.getElementById('lg-painel');
    if (!box) { box = document.createElement('div'); box.id = 'lg-painel'; card.after(box); }
    const l = ligs(), tipo = ui.ligTipo || null;
    box.className = 'lg-painel';
    box.innerHTML = `<div class="lg-hd"><b>Ligações do time</b><small>${l.length}/${MAX} · escolha o tipo, clique no jogador e depois no colega</small></div>
      <div class="lg-tipos">${Object.entries(TIPOS).map(([k, T]) => `<button type="button" class="lg-t ${tipo === k ? 'on' : ''}" data-lg-tipo="${k}" style="--c:${T.cor}">${T.ico} ${T.nome}</button>`).join('')}
        ${l.length ? '<button type="button" class="lg-limpar" data-lg-limpar="1">Limpar setas</button>' : ''}</div>
      ${tipo ? `<div class="lg-modo">${ui.ligDe != null ? `De <b>${nomePos(ui.ligDe)}</b> → agora clique no colega` : `Modo <b>${TIPOS[tipo].nome}</b>: clique no primeiro jogador no campo`} <button type="button" data-lg-sair="1">Cancelar</button></div>` : ''}
      <div class="lg-lista">${l.map((x, i) => { const T = TIPOS[x.tipo]; return `<div class="lg-it"><span class="lg-c" style="background:${T.cor}"></span><b>${nomePos(x.de)} ${T.duplo ? '⇄' : '→'} ${nomePos(x.para)}</b><small>${T.nome}: ${T.dica}</small><button type="button" data-lg-del="${i}" title="Tirar">×</button></div>`; }).join('') || '<p class="lg-vazio">Nenhuma ligação ainda. Ex.: lateral direito 🔵 cobre o zagueiro; camisa 9 🟡 tabela com os pontas.</p>'}</div>`;
  }
  const _r = render; window.render = render = function(){ const r = _r.apply(this, arguments); desenhar(); return r; };

  // cliques: tipo, primeiro e segundo jogador, apagar (janela, em captura: antes do clique normal da peça)
  window.addEventListener('click', ev => {
    if (typeof tela === 'undefined' || tela !== 'tatica' || !ev.target.closest) return;
    const b = ev.target.closest('[data-lg-tipo],[data-lg-limpar],[data-lg-sair],[data-lg-del]');
    if (b) {
      ev.stopPropagation(); ev.preventDefault();
      const t = meuT(), l = ligs(t);
      if (b.dataset.lgTipo) { ui.ligTipo = ui.ligTipo === b.dataset.lgTipo ? null : b.dataset.lgTipo; ui.ligDe = null; }
      else if (b.dataset.lgLimpar) { t.lig = []; ui.ligDe = null; }
      else if (b.dataset.lgSair) { ui.ligTipo = null; ui.ligDe = null; }
      else if (b.dataset.lgDel != null) { l.splice(+b.dataset.lgDel, 1); }
      try { salvar(); } catch (e) {}
      desenhar(); return;
    }
    if (!ui.ligTipo) return;
    const pc = ev.target.closest('#campo .peca[data-acao="slot"]'); if (!pc) return;
    ev.stopPropagation(); ev.preventDefault();
    const i = +pc.dataset.v, t = meuT(), l = ligs(t);
    if (ui.ligDe == null) { ui.ligDe = i; desenhar(); return; }
    if (ui.ligDe === i) { ui.ligDe = null; desenhar(); return; }
    if (l.length >= MAX) { if (typeof aviso === 'function') aviso(`No máximo ${MAX} ligações. Apague uma para criar outra.`); ui.ligDe = null; desenhar(); return; }
    if (!l.some(x => x.de === ui.ligDe && x.para === i && x.tipo === ui.ligTipo)) l.push({ de: ui.ligDe, para: i, tipo: ui.ligTipo });
    ui.ligDe = null; try { salvar(); } catch (e) {}
    desenhar();
  }, true);

  /* ---------- v3.70: setas durante a partida ---------- */
  // quando a dupla ligada participa de um gol, a seta acende, o lance a lance avisa e a ligação ganha ponto
  const _min = window.minuto;
  if (typeof _min === 'function') {
    window.minuto = function(pt){
      const g0 = pt && pt.gols ? pt.gols.length : 0;
      const r = _min.apply(this, arguments);
      try {
        if (!pt || !pt.lados || pt.gols.length <= g0) return r;
        const k = pt.lados.h.tid === S.user ? 'h' : pt.lados.a.tid === S.user ? 'a' : null; if (!k) return r;
        const t = S.teams[S.user], l = Array.isArray(t.lig) && t.ligForm === t.formacao ? t.lig : []; if (!l.length) return r;
        const L = pt.lados[k];
        pt.gols.slice(g0).forEach(g => {
          if (g.t !== k) return;
          const iG = L.campo.indexOf(g.pid); if (iG < 0) return;
          let idx = l.findIndex(x => (x.tipo === 'tab' && (x.de === iG || x.para === iG)) || ((x.tipo === 'lan' || x.tipo === 'ult') && x.para === iG));
          if (idx < 0) return;
          const x = l[idx], parc = x.de === iG ? x.para : x.de, pidParc = L.campo[parc];
          if (!pidParc) return;
          if (g.ast !== pidParc && Math.random() < .4) g.ast = pidParc;     // a dupla treinada aparece mais junta no gol
          if (g.ast !== pidParc) return;
          pt._ligHits = pt._ligHits || {}; pt._ligHits[idx] = (pt._ligHits[idx] || 0) + 1;
          pt._ligFlash = { idx, ate: Date.now() + 4000 };
          const pa = jog(t, pidParc), pg = jog(t, g.pid), T = TIPOS[x.tipo];
          if (pa && pg && typeof lance === 'function') lance(pt, 'info', `${T.ico} ${T.nome}! ${pa.name} e ${pg.name}: a jogada treinada vira gol.`);
        });
      } catch (e) {}
      return r;
    };
  }
  function desenharLive(){
    try {
      if (typeof tela === 'undefined' || tela !== 'jogo' || typeof live === 'undefined' || !live || !live.meu) return;
      const pt = live.meu, k = pt.lados.h.tid === S.user ? 'h' : pt.lados.a.tid === S.user ? 'a' : null; if (!k) return;
      const campo = document.querySelector('#campo.campo-live-2d'); if (!campo) return;
      const t = S.teams[S.user], l = Array.isArray(t.lig) && t.ligForm === t.formacao ? t.lig : [];
      let svg = campo.querySelector('svg.lg-live');
      if (!svg) { svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); svg.setAttribute('class', 'lg-live'); svg.setAttribute('viewBox', '0 0 100 100'); svg.setAttribute('preserveAspectRatio', 'none'); campo.appendChild(svg); }
      let box = campo.querySelector('.lg-live-box');
      if (!l.length) { svg.innerHTML = ''; if (box) box.remove(); return; }
      const ligado = ui.ligLive !== false, fl = pt._ligFlash && pt._ligFlash.ate > Date.now() ? pt._ligFlash.idx : -1;
      const pos = i => { const el = document.getElementById(`pt-${k}-${i}`); if (!el || el.style.display === 'none') return null; const x = parseFloat(el.style.left), y = parseFloat(el.style.top); return isNaN(x) || isNaN(y) ? null : { x, y }; };
      const defs = Object.entries(TIPOS).map(([kk, T]) => `<marker id="lgl-${kk}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="4" markerHeight="4" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="${T.cor}"/></marker>`).join('');
      svg.innerHTML = !ligado ? '' : `<defs>${defs}</defs>` + l.map((x, i) => { const a = pos(x.de), b = pos(x.para), T = TIPOS[x.tipo]; if (!a || !b || !T) return '';
        const dx = b.x - a.x, dy = b.y - a.y, len = Math.hypot(dx, dy) || 1, e = 2.6 / len, x1 = a.x + dx * e, y1 = a.y + dy * e, x2 = b.x - dx * e * 1.3, y2 = b.y - dy * e * 1.3;
        const cx = (x1 + x2) / 2 - dy * .15, cy = (y1 + y2) / 2 + dx * .15, on = i === fl;
        return `<path d="M${x1} ${y1} Q${cx} ${cy} ${x2} ${y2}" stroke="${T.cor}" fill="none" vector-effect="non-scaling-stroke" style="stroke-width:${on ? 6 : 3}px;opacity:${on ? 1 : .55}${on ? ';filter:drop-shadow(0 0 4px ' + T.cor + ')' : ''}" ${x.tipo === 'cob' ? 'stroke-dasharray="6 4"' : ''} marker-end="url(#lgl-${x.tipo})" ${T.duplo ? `marker-start="url(#lgl-${x.tipo})"` : ''}/>`; }).join('');
      if (!box) { box = document.createElement('div'); box.className = 'lg-live-box'; campo.appendChild(box); }
      const hits = pt._ligHits || {};
      const flash = fl >= 0 ? (() => { const x = l[fl], T = TIPOS[x.tipo]; return `<div class="lg-flash" style="background:${T.cor}">${T.ico} ${T.nome.toUpperCase()}! ${nomePos(x.de).split(' (')[0]} ${T.duplo ? '⇄' : '→'} ${nomePos(x.para).split(' (')[0]}</div>`; })() : '';
      let fx = campo.querySelector('.lg-flash'); if (flash) { if (!fx) { fx = document.createElement('div'); campo.appendChild(fx); } fx.outerHTML = flash; } else if (fx) fx.remove();
      box.innerHTML = `<button type="button" class="lg-live-tog" data-lg-live="1">🔗 Setas ${ligado ? 'ligadas' : 'desligadas'}</button>${ligado ? `<div class="lg-live-l">${l.map((x, i) => { const T = TIPOS[x.tipo]; return `<div><i style="background:${T.cor}"></i>${nomePos(x.de).split(' (')[0]} ${T.duplo ? '⇄' : '→'} ${nomePos(x.para).split(' (')[0]}${hits[i] ? ` <b>· ${hits[i]} gol${hits[i] > 1 ? 's' : ''}</b>` : ''}</div>`; }).join('')}</div>` : ''}`;
    } catch (e) {}
  }
  // intervalo (Comando Técnico): setas no campinho do seu time
  function desenharCmd(){
    try {
      if (!ui.comando) return;
      const campo = document.querySelector('.modal-box.cmd .mc-campo'); if (!campo) return;
      const t = S.teams[S.user], l = Array.isArray(t.lig) && t.ligForm === t.formacao ? t.lig : []; if (!l.length) return;
      if (getComputedStyle(campo).position === 'static') campo.style.position = 'relative';
      let svg = campo.querySelector('svg.lg-cmd');
      if (!svg) { svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); svg.setAttribute('class', 'lg-cmd'); svg.setAttribute('viewBox', '0 0 100 100'); svg.setAttribute('preserveAspectRatio', 'none'); campo.appendChild(svg); }
      const pos = i => { const b = campo.querySelector(`[data-mc-peca="${i}"]`); if (!b) return null; const x = parseFloat(b.style.left), y = parseFloat(b.style.top); return isNaN(x) || isNaN(y) ? null : { x, y }; };
      const defs = Object.entries(TIPOS).map(([kk, T]) => `<marker id="lgc-${kk}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="4" markerHeight="4" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="${T.cor}"/></marker>`).join('');
      svg.innerHTML = `<defs>${defs}</defs>` + l.map(x => { const a = pos(x.de), b = pos(x.para), T = TIPOS[x.tipo]; if (!a || !b || !T) return '';
        const dx = b.x - a.x, dy = b.y - a.y, len = Math.hypot(dx, dy) || 1, e = 4 / len, x1 = a.x + dx * e, y1 = a.y + dy * e, x2 = b.x - dx * e * 1.4, y2 = b.y - dy * e * 1.4, cx = (x1 + x2) / 2 - dy * .15, cy = (y1 + y2) / 2 + dx * .15;
        return `<path d="M${x1} ${y1} Q${cx} ${cy} ${x2} ${y2}" stroke="${T.cor}" fill="none" vector-effect="non-scaling-stroke" style="stroke-width:3px" ${x.tipo === 'cob' ? 'stroke-dasharray="6 4"' : ''} marker-end="url(#lgc-${x.tipo})" ${T.duplo ? `marker-start="url(#lgc-${x.tipo})"` : ''}/>`; }).join('');
    } catch (e) {}
  }
  // v3.80: a pedido do usuário, as setas aparecem só ao planejar o time (Táticas), não na partida nem no intervalo.
  // As ligações continuam valendo no jogo (assistência da dupla e o lance no lance a lance). desenharLive/desenharCmd ficam desligadas.
  void desenharLive; void desenharCmd;

  const css = document.createElement('style');
  css.textContent = `
  #campo svg.lg-setas{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:12;overflow:visible}
  #campo .peca.lg-de{filter:drop-shadow(0 0 8px #FDE047) drop-shadow(0 0 3px #FDE047)}
  .lg-painel{margin-top:12px;background:#fff;border:1px solid #E5E7EB;border-radius:16px;padding:14px}
  .lg-hd{display:flex;justify-content:space-between;align-items:baseline;gap:10px;flex-wrap:wrap}.lg-hd b{font:900 .95rem var(--fonte,Inter,sans-serif);color:#0F172A}.lg-hd small{color:#475569;font-weight:700;font-size:.78rem}
  .lg-tipos{display:flex;gap:6px;flex-wrap:wrap;margin-top:10px}
  .lg-t{border:2px solid var(--c);background:#fff;border-radius:999px;padding:7px 12px;font:800 .82rem var(--fonte,Inter,sans-serif);color:#0F172A;cursor:pointer}
  .lg-t.on{background:var(--c);box-shadow:0 4px 10px rgba(0,0,0,.12)}
  .lg-limpar{margin-left:auto;border:1px solid #CBD5E1;background:#fff;border-radius:10px;padding:7px 12px;font:800 .8rem var(--fonte,Inter,sans-serif);color:#334155;cursor:pointer}
  .lg-modo{margin-top:10px;background:#FFFBEB;border:1px solid #FDE68A;color:#92400E;border-radius:10px;padding:8px 12px;font-weight:700;font-size:.85rem;display:flex;align-items:center;gap:8px}
  .lg-modo button{margin-left:auto;border:0;background:#92400E;color:#fff;border-radius:8px;padding:5px 10px;font-weight:800;cursor:pointer}
  .lg-lista{margin-top:8px}
  .lg-it{display:flex;align-items:center;gap:8px;padding:8px 0;border-bottom:1px solid #F1F5F9}
  .lg-it b{font-size:.86rem;color:#0F172A}.lg-it small{margin-left:auto;color:#475569;font-weight:700;font-size:.76rem;text-align:right}
  .lg-it button{border:0;background:#F1F5F9;color:#334155;border-radius:8px;width:26px;height:26px;font-size:1rem;cursor:pointer}
  .lg-c{width:24px;height:6px;border-radius:4px;flex:none}
  .lg-vazio{color:#475569;font-weight:600;font-size:.84rem;margin:6px 0 0}
  .mc-campo svg.lg-cmd{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:3}
  #campo.campo-live-2d svg.lg-live{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:4}
  .lg-live-box{position:absolute;right:8px;top:34px;z-index:40;display:flex;flex-direction:column;align-items:flex-end;gap:5px;max-width:46%}
  .lg-live-tog{border:0;background:rgba(15,23,42,.82);color:#fff;border-radius:999px;padding:5px 10px;font:800 .72rem var(--fonte,Inter,sans-serif);cursor:pointer}
  .lg-live-l{background:rgba(15,23,42,.78);border-radius:10px;padding:6px 9px;color:#fff;font:700 .7rem var(--fonte,Inter,sans-serif);display:grid;gap:3px}
  .lg-live-l i{display:inline-block;width:14px;height:4px;border-radius:3px;margin-right:5px;vertical-align:middle}.lg-live-l b{color:#FDE047}
  .lg-flash{position:absolute;left:50%;bottom:14px;transform:translateX(-50%);z-index:50;white-space:nowrap;color:#0F172A;font:900 .8rem var(--fonte,Inter,sans-serif);border-radius:10px;padding:6px 10px;box-shadow:0 6px 16px rgba(0,0,0,.35)}
  @keyframes lgpop{from{opacity:0}to{opacity:1}}
  `;
  document.head.appendChild(css);
})();
