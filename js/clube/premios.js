/* =====================================================================
   FootVR · v3.22 · PRÊMIOS DE FIM DE TEMPORADA
   - Na virada da temporada: Craque do Brasileirão, Artilheiro, Garçom (assistências), Melhor goleiro,
     Revelação (até 21 anos), Melhor técnico, Seleção do campeonato (4-3-3) e Bola de Ouro (mundo).
   - Vai para a caixa de entrada e para a tela Carreira (histórico por ano). Jogador do seu clube
     premiado ganha moral; você ganha reputação com a diretoria se for o melhor técnico.
   ===================================================================== */
(function(){
  'use strict';
  if (typeof novaTemporada !== 'function') return;
  const est = p => { try { return estTot(p, 'geral'); } catch (e) { return { j: 0, g: p.goals || 0, a: p.ast || 0 }; } };
  const nota = p => { const e = est(p); return (p.ovr || 60) * 1.2 + (e.g || 0) * 2.2 + (e.a || 0) * 1.4 + Math.min(e.j || 0, 38) * .25; };
  const grupo = pos => ({ GOL: 'GOL', ZAG: 'DEF', LAT: 'DEF', ALA: 'DEF', VOL: 'MEI', MEI: 'MEI', ATA: 'ATA', PONTA: 'ATA' }[pos] || 'MEI');

  function calcular(){
    const A = S.teams.filter(t => t.div === 'A');
    const todos = [], mundo = [];
    A.forEach(t => (t.players || []).forEach(p => todos.push({ p, t })));
    S.teams.forEach(t => (t.players || []).forEach(p => mundo.push({ p, t })));
    if (!todos.length) return null;
    const by = f => todos.slice().sort((x, y) => f(y) - f(x))[0];
    const craque = by(x => nota(x.p));
    const artilheiro = by(x => est(x.p).g || 0);
    const garcom = by(x => est(x.p).a || 0);
    const goleiro = todos.filter(x => grupo(x.p.pos) === 'GOL').sort((x, y) => nota(y.p) - nota(x.p))[0];
    const revel = todos.filter(x => (x.p.age || 30) <= 21).sort((x, y) => nota(y.p) - nota(x.p))[0];
    const bola = mundo.slice().sort((x, y) => nota(y.p) - nota(x.p))[0];
    // seleção do campeonato (4-3-3)
    const usados = new Set(), sel = [];
    [['GOL', 1], ['DEF', 4], ['MEI', 3], ['ATA', 3]].forEach(([g, n]) => todos.filter(x => grupo(x.p.pos) === g).sort((x, y) => nota(y.p) - nota(x.p)).slice(0, n).forEach(x => { usados.add(x.p.id); sel.push(x); }));
    // melhor técnico: maior diferença entre a posição final e a força do elenco
    let tecnico = null;
    try {
      const cl = classDiv('A'), forca = A.slice().sort((a, b) => b.base - a.base);
      tecnico = cl.map((t, i) => ({ t, ganho: forca.indexOf(t) - i + (i === 0 ? 3 : 0) })).sort((a, b) => b.ganho - a.ganho)[0];
    } catch (e) {}
    const reg = x => x ? { nome: x.p.name, pid: x.p.id, clube: x.t.name, tid: x.t.id, g: est(x.p).g || 0, a: est(x.p).a || 0, ovr: x.p.ovr } : null;
    return {
      ano: (S.anoIni || 2026) + S.temporada - 1, temp: S.temporada,
      craque: reg(craque), artilheiro: reg(artilheiro), garcom: garcom && (est(garcom.p).a || 0) > 0 ? reg(garcom) : null, goleiro: reg(goleiro), revelacao: reg(revel), bola: reg(bola),
      tecnico: tecnico ? { clube: tecnico.t.name, tid: tecnico.t.id, nome: tecnico.t.id === S.user ? (S.tecnico || 'Você') : (tecnico.t.manager || 'Técnico do ' + tecnico.t.name), voce: tecnico.t.id === S.user } : null,
      selecao: sel.map(reg),
    };
  }
  function anunciarExtras(P){
    try { inbox('not', `🏆 Mais prêmios da temporada ${P.ano}`, [P.garcom ? `🎯 Garçom: ${P.garcom.nome} (${P.garcom.clube}), ${P.garcom.a} assistências` : '', P.goleiro ? `🧤 Melhor goleiro: ${P.goleiro.nome} (${P.goleiro.clube})` : '', P.tecnico ? `📋 Melhor técnico: ${P.tecnico.nome} (${P.tecnico.clube})` : '', `⭐ Seleção do campeonato: ${P.selecao.map(x => x.nome).join(', ')}`].filter(Boolean).join(' · ')); } catch (e) {}
    try {
      const m = meu(); const premiados = new Set([P.garcom, P.goleiro, ...P.selecao].filter(Boolean).filter(x => x.tid === m.id).map(x => x.pid));
      m.players.forEach(p => { if (premiados.has(p.id)) p.morale = Math.min(100, (p.morale || 60) + 8); });
      if (P.tecnico && P.tecnico.voce && typeof ajustaClima === 'function') ajustaClima(4, 8);
    } catch (e) {}
  }
  function corrigirChuteiraMundial(){
    // a gala original trazia a Chuteira de Ouro mundial fixa (sempre o mesmo jogador): usa o artilheiro real
    try {
      let top = null; S.teams.forEach(t => (t.players || []).forEach(p => { const g = p.goals || 0; if (!top || g > top.g) top = { nome: p.name, clube: t.name, g }; }));
      const fix = g => { if (g && top) g.chuteiraOuroMundial = { name: top.nome, nome: top.nome, clube: top.clube, gols: top.g }; };
      fix(S.ultimaGala); if (S.historicoGala && S.historicoGala.length) fix(S.historicoGala[S.historicoGala.length - 1]);
    } catch (e) {}
  }
  function anunciar(P){
    const L = [`🏅 Craque do Brasileirão: ${P.craque.nome} (${P.craque.clube})`, `⚽ Artilheiro: ${P.artilheiro.nome} (${P.artilheiro.clube}), ${P.artilheiro.g} gols`,
      `🎯 Garçom: ${P.garcom.nome} (${P.garcom.clube}), ${P.garcom.a} assistências`, P.goleiro ? `🧤 Melhor goleiro: ${P.goleiro.nome} (${P.goleiro.clube})` : '',
      P.revelacao ? `🌱 Revelação: ${P.revelacao.nome} (${P.revelacao.clube})` : '', P.tecnico ? `📋 Melhor técnico: ${P.tecnico.nome} (${P.tecnico.clube})` : '',
      `🌍 Bola de Ouro: ${P.bola.nome} (${P.bola.clube})`].filter(Boolean);
    try { inbox('not', `🏆 Prêmios da temporada ${P.ano}`, L.join('\n') + `\n\nSeleção do campeonato: ${P.selecao.map(x => x.nome).join(', ')}.`); } catch (e) {}
    // efeitos no seu clube
    try {
      const m = meu(); const premiados = new Set([P.craque, P.artilheiro, P.garcom, P.goleiro, P.revelacao, ...P.selecao].filter(Boolean).filter(x => x.tid === m.id).map(x => x.pid));
      m.players.forEach(p => { if (premiados.has(p.id)) p.morale = Math.min(100, (p.morale || 60) + 10); });
      if (P.tecnico && P.tecnico.voce && typeof ajustaClima === 'function') ajustaClima(4, 8);
    } catch (e) {}
  }
  const _nt = novaTemporada;
  novaTemporada = function(){
    try { corrigirChuteiraMundial(); const P = calcular(); if (P) { S.premios = S.premios || []; if (!S.premios.some(x => x.temp === P.temp)) { S.premios.unshift(P); anunciarExtras(P); } } } catch (e) { console.error(e); }
    return _nt.apply(this, arguments);
  };

  // tela Carreira: prêmios por ano
  function secao(){
    const lista = S.premios || [];
    const linha = (ico, rot, x, extra) => x ? `<div class="pr-l"><span>${ico}</span><em>${rot}</em><b>${esc(x.nome)}</b><small>${esc(x.clube)}${extra ? ' · ' + extra : ''}</small></div>` : '';
    const galas = S.historicoGala || [];
    const anos = [...new Set(lista.map(P => P.ano).concat(galas.map(g => g.ano)))].sort((a, b) => b - a);
    const nm = x => x ? (x.nome || x.name || '') : '';
    const lg = (ico, rot, x, extra) => x && nm(x) ? `<div class="pr-l"><span>${ico}</span><em>${rot}</em><b>${esc(nm(x))}</b><small>${esc(x.clube || '')}${extra ? ' · ' + extra : ''}</small></div>` : '';
    return `<section class="card pr-card"><div class="card-tit"><h2 style="margin:0">Histórico de prêmios</h2><span class="mudo">Gala de fim de temporada, seleção do campeonato e melhor técnico, ano a ano</span></div>
      ${anos.length ? anos.map(ano => { const g = galas.find(x => x.ano === ano) || {}, P = lista.find(x => x.ano === ano); return `<div class="pr-ano"><h3>${ano}</h3><div class="pr-grid">
        ${lg('🥇', 'Bola de Ouro', g.bolaOuro)}${lg('🥈', 'Bola de Prata', g.bolaPrata)}${lg('🥉', 'Bola de Bronze', g.bolaBronze)}${lg('🌱', 'Revelação', g.revelacao)}
        ${lg('⚽', 'Chuteira de Ouro', g.chuteiraOuro, g.chuteiraOuro && g.chuteiraOuro.gols != null ? g.chuteiraOuro.gols + ' gols' : '')}${lg('🌍', 'Bola de Ouro mundial', g.bolaOuroMundial)}${lg('👟', 'Chuteira de Ouro mundial', g.chuteiraOuroMundial, g.chuteiraOuroMundial && g.chuteiraOuroMundial.gols != null ? g.chuteiraOuroMundial.gols + ' gols' : '')}
        ${P ? lg('🎯', 'Garçom', P.garcom, P.garcom && P.garcom.a + ' assist.') + lg('🧤', 'Melhor goleiro', P.goleiro) + (P.tecnico ? `<div class="pr-l ${P.tecnico.voce ? 'eu' : ''}"><span>📋</span><em>Melhor técnico</em><b>${esc(P.tecnico.nome)}</b><small>${esc(P.tecnico.clube)}</small></div>` : '') : ''}</div>
        ${P ? `<div class="pr-sel"><em>Seleção do campeonato</em>${P.selecao.map(x => `<span>${esc(x.nome)} <small>${esc(x.clube)}</small></span>`).join('')}</div>` : ''}</div>`; }).join('')
        : '<p class="vazio">Os prêmios são entregues no fim de cada temporada.</p>'}
    </section>`;
    // (versão anterior abaixo não é mais usada)
    return `<section class="card pr-card"><div class="card-tit"><h2 style="margin:0">Prêmios de fim de temporada</h2><span class="mudo">Craque, artilheiro, garçom, goleiro, revelação, técnico, Bola de Ouro e seleção do campeonato</span></div>
      ${lista.length ? lista.map(P => `<div class="pr-ano"><h3>${P.ano}</h3><div class="pr-grid">
        ${linha('🏅', 'Craque do Brasileirão', P.craque)}${linha('⚽', 'Artilheiro', P.artilheiro, P.artilheiro && P.artilheiro.g + ' gols')}${linha('🎯', 'Garçom', P.garcom, P.garcom && P.garcom.a + ' assist.')}
        ${linha('🧤', 'Melhor goleiro', P.goleiro)}${linha('🌱', 'Revelação', P.revelacao)}${P.tecnico ? `<div class="pr-l ${P.tecnico.voce ? 'eu' : ''}"><span>📋</span><em>Melhor técnico</em><b>${esc(P.tecnico.nome)}</b><small>${esc(P.tecnico.clube)}</small></div>` : ''}
        ${linha('🌍', 'Bola de Ouro', P.bola)}</div>
        <div class="pr-sel"><em>Seleção do campeonato</em>${P.selecao.map(x => `<span>${esc(x.nome)} <small>${esc(x.clube)}</small></span>`).join('')}</div></div>`).join('')
        : '<p class="vazio">Os prêmios são entregues no fim de cada temporada.</p>'}
    </section>`;
  }
  window.secaoPremios = secao;
  if (typeof telaTrofeus === 'function') {
    const _tt = telaTrofeus;
    telaTrofeus = function(){ const h = _tt.apply(this, arguments); try { return (typeof h === 'string' ? h : '') + secao(); } catch (e) { return h; } };
  }

  const css = document.createElement('style');
  css.textContent = `
  .pr-card{margin-top:16px}.pr-ano + .pr-ano{margin-top:18px;padding-top:14px;border-top:1px dashed var(--bd,#e5e7eb)}
  .pr-ano h3{margin:0 0 10px;font-size:1rem;font-weight:900;color:var(--ink,#0f172a)}
  .pr-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:10px}
  .pr-l{display:grid;grid-template-columns:30px 1fr;grid-template-rows:auto auto auto;column-gap:8px;background:var(--sf2,#f8fafc);border:1px solid var(--bd,#e5e7eb);border-radius:12px;padding:10px 12px}
  .pr-l span{grid-row:1/4;font-size:1.4rem;align-self:center}.pr-l em{font-style:normal;font-size:.66rem;font-weight:800;letter-spacing:.06em;text-transform:uppercase;color:var(--tx3,#94a3b8)}
  .pr-l b{font-size:.92rem;color:var(--ink,#0f172a)}.pr-l small{font-size:.74rem;color:var(--tx2,#475569)}
  .pr-l.eu{border-color:#16a34a;background:rgba(22,163,74,.08)}
  .pr-sel{margin-top:10px;display:flex;flex-wrap:wrap;gap:6px;align-items:center}.pr-sel em{font-style:normal;font-size:.7rem;font-weight:800;text-transform:uppercase;letter-spacing:.06em;color:var(--tx3,#94a3b8);margin-right:4px}
  .pr-sel span{font-size:.8rem;font-weight:700;background:var(--sf3,#eef1f5);border-radius:999px;padding:4px 10px;color:var(--ink,#0f172a)}.pr-sel small{font-weight:600;color:var(--tx3,#94a3b8)}
  `;
  document.head.appendChild(css);
})();
