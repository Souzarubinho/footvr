/* =====================================================================
   FootVR v4.42 · RESULTADOS PELO MUNDO
   Depois dos Resultados da rodada do Brasil, abre uma tela com os jogos das ligas de fora
   desde a rodada anterior (abas por liga, brasileiros lá fora, líderes). Dá para pular,
   e "Não abrir mais esta tela" desliga (religa no menu ••• do topo).
   Só abre se alguma liga de fora jogou. Os placares vêm de js/calendario-ligas.js.
   ===================================================================== */
(function(){
  'use strict';
  if (typeof render !== 'function') return;
  const E = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const PAIS = { PL: 'Inglaterra', CH: 'Inglaterra 2', LL: 'Espanha', LL2: 'Espanha 2', SA: 'Itália', SB: 'Itália 2', BL: 'Alemanha', BL2: 'Alemanha 2', L1: 'França', L2: 'França 2', LP: 'Portugal', LP2: 'Portugal 2', TR: 'Turquia', NED: 'Holanda', BEL: 'Bélgica', SCO: 'Escócia', GRE: 'Grécia', AUT: 'Áustria', DEN: 'Dinamarca', UKR: 'Ucrânia', SPL: 'Arábia Saudita', MEX: 'México', MLS: 'EUA' };
  const ORDEM = ['PL', 'LL', 'SA', 'BL', 'L1', 'LP', 'TR', 'NED', 'BEL', 'SCO', 'GRE', 'AUT', 'DEN', 'UKR', 'SPL', 'MEX', 'MLS', 'CH', 'LL2', 'SB', 'BL2', 'L2', 'LP2'];
  const nomeLiga = d => (window.FV_CAL14 && FV_CAL14.NOME && FV_CAL14.NOME[d]) || d;
  const fmt = ts => { const d = new Date(ts); return String(d.getDate()).padStart(2, '0') + '/' + String(d.getMonth() + 1).padStart(2, '0'); };

  function pendentes(){
    const C = S && S.cal14; if (!C || !C.res) return [];
    const visto = C.visto || 0;
    return C.res.filter(l => l.seq > visto && l.j && l.j.length);
  }
  function aMostrar(){
    const p = pendentes(); if (p.length || !ui.mundoManual) return p;
    const C = S && S.cal14, l = ((C && C.res) || []).filter(x => x.j && x.j.length); if (!l.length) return [];
    const ult = Math.max(...l.map(x => x.dt));
    return l.filter(x => x.dt > ult - 6 * 864e5);
  }
  // lotes agrupados por liga (se a liga jogou duas rodadas desde a última vez, as duas aparecem)
  function porLiga(lotes){
    const m = new Map();
    lotes.forEach(l => { if (!m.has(l.d)) m.set(l.d, []); m.get(l.d).push(l); });
    return [...m.entries()].sort((a, b) => (ORDEM.indexOf(a[0]) + 99 * (ORDEM.indexOf(a[0]) < 0)) - (ORDEM.indexOf(b[0]) + 99 * (ORDEM.indexOf(b[0]) < 0)));
  }
  const esc = (t, n) => { try { return typeof crest === 'function' ? crest(t, n || 18) : ''; } catch (e) { return ''; } };
  function linhaJogo([h, a, gh, ga, br]){
    const th = S.teams[h], ta = S.teams[a]; if (!th || !ta) return '';
    const eu = h === S.user || a === S.user;
    return `<div class="rm-jogo ${br ? 'br' : ''} ${eu ? 'eu' : ''}" data-mundo="det" data-v="${h}-${a}" title="Ver gols, assistências e cartões"><span class="rm-t">${esc(th)}<span>${E(th.name)}</span></span><b>${gh} × ${ga}</b><span class="rm-t a"><span>${E(ta.name)}</span>${esc(ta)}</span></div>`;
  }
  function cartaoLiga(div, lotes, tudo){
    const jogos = lotes.flatMap(l => l.j), ult = lotes[lotes.length - 1];
    const abertos = ui.mundoAbertos || {};
    const mostra = jogos;   // v4.48: todos os jogos, sempre
    const rod = lotes.length > 1 ? `rodadas ${lotes[0].r} e ${ult.r}` : `rodada ${ult.r}`;
    return `<section class="rm-card">
      <div class="rm-tit"><span>${E(nomeLiga(div))}</span><small>${E(rod)} de ${ult.n} · ${E(ult.temp)}</small><button type="button" class="rm-link" data-mundo="tabela" data-v="${div}">ver tabela ›</button></div>
      <div class="rm-grade">${mostra.map(linhaJogo).join('')}</div>
    </section>`;
  }
  function brasileiros(lotes){
    const ev = lotes.flatMap(l => (l.br || []).map(e => ({ ...e, liga: nomeLiga(l.d) })));
    const peso = { g: 0, a: 1, v: 2, cs: 3 };
    ev.sort((x, y) => peso[x.tipo] - peso[y.tipo] || y.n - x.n);
    const ico = e => e.tipo === 'g' ? `<span class="rm-pill ok">⚽ ${e.n}</span>` : e.tipo === 'a' ? `<span class="rm-pill az">assist. ${e.n}</span>` : e.tipo === 'v' ? '<span class="rm-pill bad">🟥</span>' : '<span class="rm-pill neu">🧤</span>';
    const txt = e => e.tipo === 'cs' ? ' · sem sofrer gol' : e.tipo === 'v' ? ' · expulso' : '';
    const lista = ev.slice(0, 10).map(e => `<div class="rm-row">${ico(e)}<div><b>${E(e.nome)}</b><small>${E(e.jogo)} · ${E(e.liga)}${txt(e)}</small></div></div>`).join('');
    return `<section class="rm-card"><div class="rm-tit"><span>Brasileiros lá fora</span></div>${lista || '<p class="rm-mudo">Nenhum brasileiro marcou, deu assistência ou foi expulso nestes jogos.</p>'}<p class="rm-mudo">Jogos com brasileiro em campo ficam com a borda verde.</p></section>`;
  }
  function lideres(ligas){
    const ord = d => { try { return FV_CAL14.ordem(d); } catch (e) { return []; } };
    const pts = t => t.st.v * 3 + t.st.e;
    const linhas = ligas.slice(0, 8).map(([d]) => { const t = ord(d)[0]; return t ? `<div class="rm-lid"><span>${E(nomeLiga(d))}</span><b>${E(t.name)}</b><em>${pts(t)} pts</em></div>` : ''; }).join('');
    return `<section class="rm-card"><div class="rm-tit"><span>Líderes depois da rodada</span></div>${linhas}</section>`;
  }
  function tabelaResumo(div){
    let cl = []; try { cl = FV_CAL14.ordem(div); } catch (e) {}
    const pts = t => t.st.v * 3 + t.st.e;
    const ln = (t, i) => `<div class="rm-tb ${t.id === S.user ? 'eu' : ''}"><span>${i + 1}</span><span>${esc(t, 16)} ${E(t.name)}</span><span>${t.st.j}</span><b>${pts(t)}</b></div>`;
    const topo = cl.slice(0, 6).map(ln).join(''), fim = cl.length > 9 ? cl.slice(-3).map((t, k) => ln(t, cl.length - 3 + k)).join('') : '';
    return `<section class="rm-card"><div class="rm-tit"><span>Tabela</span><small>6 primeiros e os 3 últimos</small></div>
      <div class="rm-tb h"><span>#</span><span>Clube</span><span>J</span><span>P</span></div>${topo}${fim ? '<div class="rm-tb gap">…</div>' + fim : ''}</section>`;
  }
  function telaMundo(){
    const lotes = aMostrar(), ligas = porLiga(lotes);
    if (!lotes.length) return `<div class="rm-wrap"><div class="rm-topo"><h1>Resultados pelo mundo</h1><p>Nenhuma liga de fora jogou ainda nesta carreira. Os placares aparecem aqui a partir da próxima rodada das ligas de fora.</p></div></div>`;
    const dts = lotes.map(l => l.dt), de = Math.min(...dts), ate = Math.max(...dts);
    const sel = ui.mundoLiga && ligas.some(([d]) => d === ui.mundoLiga) ? ui.mundoLiga : 'todas';
    const chips = `<div class="rm-chips"><button type="button" class="${sel === 'todas' ? 'on' : ''}" data-mundo="liga" data-v="todas">Todas</button>${ligas.map(([d, ls]) => `<button type="button" class="${sel === d ? 'on' : ''}" data-mundo="liga" data-v="${d}">${E(PAIS[d] || nomeLiga(d))} <i>${ls.reduce((s, l) => s + l.j.length, 0)}</i></button>`).join('')}</div>`;
    const principal = sel === 'todas' ? ligas.map(([d, ls]) => cartaoLiga(d, ls, false)).join('') : cartaoLiga(sel, ligas.find(([d]) => d === sel)[1], true);
    const lado = sel === 'todas' ? brasileiros(lotes) + lideres(ligas) : tabelaResumo(sel) + brasileiros(lotes.filter(l => l.d === sel));
    return `<div class="rm-wrap">
      <div class="rm-topo"><h1>Resultados pelo mundo</h1><p>${de === ate ? fmt(de) : `${fmt(de)} a ${fmt(ate)}`} · ${ligas.length} ${ligas.length === 1 ? 'liga jogou' : 'ligas jogaram'} · <span class="rm-leg"><i></i>borda verde = jogo com brasileiro em campo</span></p></div>
      ${chips}
      <div class="rm-g12"><div>${principal}</div><div>${lado}</div></div>
      <p class="rm-mudo">Toque num jogo para ver gols, assistências e cartões.</p>
    </div>`;
  }
  function sair(){
    const C = S.cal14; if (C && C.res && C.res.length) C.visto = Math.max(C.visto || 0, ...C.res.map(l => l.seq));
    ui.mundoLiga = 'todas'; ui.mundoAbertos = {}; ui.mundoManual = false;
    tela = 'hub'; try { salvar(); } catch (e) {} render(); window.scrollTo(0, 0);
  }

  // "Continuar" dos Resultados da rodada: passa por aqui antes do Início
  document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('[data-acao="concluir-rodada"]');
    if (!b || !S || typeof tela === 'undefined' || tela !== 'resultados' || S.mundoOff || !S.mundoAuto) return;   // v4.45: os resultados de fora agora ficam no seletor da própria tela; esta só pelo menu
    if (S.dia >= (S.calendario || []).length) return;   // fim de temporada segue o caminho normal
    try {
      if (window.FV_CAL14 && FV_CAL14.devidos && FV_CAL14.devidos() > 0) {
        try { if (window.FV_CARREGANDO) FV_CARREGANDO.mostrar('Fechando a rodada lá fora…'); } catch (er) {}
        try { FV_CAL14.avancar(Infinity); } catch (er) {}
        try { if (window.FV_CARREGANDO) FV_CARREGANDO.esconder(); } catch (er) {}
      }
    } catch (er) {}
    if (!pendentes().length) return;
    e.preventDefault(); e.stopImmediatePropagation();
    try { if (typeof purgarTorneioRJSP === 'function') purgarTorneioRJSP(); } catch (er) {}
    live = null; ui.comando = false;
    tela = 'mundo'; ui.mundoLiga = 'todas'; ui.mundoAbertos = {}; ui.mundoManual = false;
    try { salvar(); } catch (er) {}
    render(); window.scrollTo(0, 0);
  }, true);
  document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('[data-mundo]'); if (!b || !S) return;
    const a = b.dataset.mundo, v = b.dataset.v;
    if (a === 'off') { S.mundoOff = !!b.checked; try { salvar(); } catch (er) {} return; }
    e.preventDefault();
    if (a === 'det') {
      try { const [h, aw] = v.split('-').map(Number), l = (window.FV_J17 ? FV_J17.L().j : []).filter(x => x.h === h && x.a === aw); const x = l[l.length - 1]; if (x) FV_J17.abrir(x); else if (typeof aviso === 'function') aviso('Os detalhes deste jogo não foram guardados (jogo de antes do registro).'); } catch (er) {}
      return;
    }
    if (a === 'liga') { ui.mundoLiga = v; render(); }
    else if (a === 'todos') { ui.mundoAbertos = { ...(ui.mundoAbertos || {}), [v]: true }; render(); }
    else if (a === 'tabela') { ui.mundoLiga = v; render(); window.scrollTo(0, 0); }
    else if (a === 'sair') sair();
    else if (a === 'religar') { S.mundoOff = false; try { salvar(); } catch (er) {} try { aviso('Resultados pelo mundo vai abrir de novo depois de cada rodada.'); } catch (er) {} render(); }
  }, true);

  // aberto pelo menu Jogos › Resultados pelo mundo
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-acao="tela"][data-v="mundo"]'); if (b && S) { ui.mundoManual = true; ui.mundoLiga = 'todas'; ui.mundoAbertos = {}; } }, true);
  const _r = render;
  window.render = render = function(){
    if (S && S.teams && typeof tela !== 'undefined' && tela === 'mundo') {
      if (!aMostrar().length && !ui.mundoManual) { tela = 'hub'; return _r.apply(this, arguments); }
      const app = document.getElementById('app');
      document.body.classList.add('has-fm-app');
      app.innerHTML = shell(telaMundo(), 'Resultados pelo mundo');
      if (typeof renderModal === 'function') renderModal();
      return;
    }
    return _r.apply(this, arguments);
  };

  const css = document.createElement('style');
  css.textContent = `
  .rm-wrap{max-width:1120px;margin:0 auto;padding:4px 0 30px}
  .rm-topo h1{display:none;margin:0;font:900 1.9rem/1 'Barlow Condensed',var(--fonte,sans-serif);text-transform:uppercase;color:#0F172A}
  .rm-topo p{margin:4px 0 14px;color:#64748B;font-size:.86rem}
  .rm-leg{display:inline-flex;align-items:center;gap:5px}.rm-leg i{display:inline-block;width:16px;height:11px;border:1.5px solid #86efac;background:#f0fdf4;border-radius:3px}
  .rm-chips{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:14px}
  .rm-chips button{border:1px solid #E2E8F0;background:#fff;border-radius:999px;padding:6px 12px;font-weight:800;font-size:.78rem;cursor:pointer;color:#0F172A}
  .rm-chips button.on{background:#0F172A;color:#fff;border-color:#0F172A}
  .rm-chips i{font-style:normal;font-weight:700;color:#64748B;margin-left:4px}.rm-chips button.on i{color:#cbd5e1}
  .rm-g12{display:grid;grid-template-columns:minmax(0,1fr) 330px;gap:16px;align-items:start}
  .rm-card{background:#fff;border:1px solid #E2E8F0;border-radius:14px;padding:14px 16px;margin-bottom:14px;box-shadow:0 1px 2px rgba(15,23,42,.04)}
  .rm-tit{display:flex;align-items:baseline;gap:10px;margin-bottom:10px}
  .rm-tit span{font:800 1rem 'Barlow Condensed',sans-serif;letter-spacing:.04em;text-transform:uppercase;color:#0F172A}
  .rm-tit small{color:#64748B;font-size:.78rem}
  .rm-link{margin-left:auto;border:0;background:none;color:#2563eb;font-weight:700;font-size:.8rem;cursor:pointer}
  .rm-grade{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
  .rm-jogo{cursor:pointer;display:grid;grid-template-columns:minmax(0,1fr) auto minmax(0,1fr);align-items:center;gap:8px;border:1px solid #EEF0F4;border-radius:10px;padding:7px 10px;font-weight:700;font-size:.84rem;color:#0F172A}
  .rm-jogo.br{border-color:#86efac;background:#f0fdf4}.rm-jogo.eu{border-color:#f97316}
  .rm-jogo b{background:#F1F5F9;border:1px solid #E2E8F0;border-radius:7px;padding:2px 9px;font-weight:800;white-space:nowrap}
  .rm-t{display:flex;align-items:center;gap:6px;min-width:0}.rm-t span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.rm-t.a{justify-content:flex-end;text-align:right}
  .rm-mais{margin-top:8px;border:0;background:none;color:#475569;font-size:.8rem;font-weight:700;cursor:pointer;text-decoration:underline;padding:0}
  .rm-row{display:flex;gap:10px;align-items:flex-start;padding:8px 0;border-bottom:1px solid #EEF0F4}
  .rm-row b{display:block;font-size:.86rem;color:#0F172A}.rm-row small{display:block;color:#64748B;font-size:.76rem}
  .rm-pill{display:inline-block;padding:2px 8px;border-radius:999px;font-size:.7rem;font-weight:800;white-space:nowrap;margin-top:1px}
  .rm-pill.ok{background:#dcfce7;color:#15803d}.rm-pill.az{background:#dbeafe;color:#1d4ed8}.rm-pill.bad{background:#fee2e2;color:#b91c1c}.rm-pill.neu{background:#F1F5F9;color:#475569}
  .rm-mudo{color:#64748B;font-size:.8rem;margin:8px 0 0}
  .rm-lid{display:grid;grid-template-columns:1fr auto auto;gap:10px;padding:6px 0;border-bottom:1px solid #EEF0F4;font-size:.82rem;color:#334155}
  .rm-lid b{color:#0F172A}.rm-lid em{font-style:normal;color:#64748B;font-weight:700}
  .rm-tb{display:grid;grid-template-columns:24px 1fr 30px 34px;gap:6px;padding:5px 0;border-bottom:1px solid #EEF0F4;font-size:.82rem;align-items:center;color:#0F172A}
  .rm-tb span:nth-child(2){display:flex;align-items:center;gap:6px;min-width:0;white-space:nowrap;overflow:hidden}
  .rm-tb.h{font-size:.66rem;font-weight:800;text-transform:uppercase;color:#64748B}.rm-tb.gap{display:block;color:#94A3B8}.rm-tb.eu{background:#fff7ed}
  .rm-rodape{position:sticky;bottom:8px;display:flex;align-items:center;gap:10px;background:#fff;border:1px solid #E2E8F0;border-radius:14px;padding:12px 16px;box-shadow:0 -8px 24px -18px rgba(15,23,42,.4);margin-top:6px}
  .rm-rodape label{display:flex;gap:6px;align-items:center;color:#475569;font-size:.84rem}
  .rm-btn{border:1px solid #E2E8F0;background:#fff;border-radius:10px;padding:9px 16px;font-weight:800;font-size:.86rem;cursor:pointer;color:#0F172A}
  .rm-rodape .rm-btn:first-of-type{margin-left:auto}
  .rm-btn.v{background:#22c55e;border-color:#22c55e;color:#06210f}
  @media (max-width:900px){.rm-g12{grid-template-columns:1fr}.rm-grade{grid-template-columns:1fr}.rm-rodape{flex-wrap:wrap}}
  `;
  document.head.appendChild(css);
  window.FV_MUNDO = { pendentes, telaMundo };
})();
