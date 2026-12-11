/* =====================================================================
   FootVR v4.48 · MENUS REORGANIZADOS (protótipo aprovado)
   Cada item do menu abre uma tela com um assunto só:
   - Elenco: Jogadores · Treino · Departamento médico · Vestiário · Base e peneira
   - Jogos: Calendário · Competições · Resultados pelo mundo · Clubes · Estatísticas e históricos · Seleções · Convocações
   - Mercado: Transferências · Scout
   - Clube: Estrutura · Finanças · Salários e contratos · Histórico do clube · Mais seguidos
   - Carreira: Minha carreira · Emprego e reputação · Mercado de técnicos
   As abas internas que viraram item de menu somem de dentro das telas.
   ===================================================================== */
(function(){
  'use strict';
  if (typeof render !== 'function') return;
  const E = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  // item virtual do menu → tela real + estado
  const VIRT = {
    jogadores: () => { tela = 'elenco'; if (['base', 'vestiario'].includes(ui.visElenco)) ui.visElenco = null; ui.m48 = 'jogadores'; },
    base48: () => { tela = 'elenco'; ui.visElenco = 'base'; ui.m48 = 'base48'; },
    estat48: () => { tela = 'comp'; ui.comp = 'tt'; ui.compSub = 'base'; ui.m48 = 'estat48'; },
    convoc48: () => { tela = 'calendario'; ui.m48 = 'convoc48'; },
    financas: () => { tela = 'financas'; ui.abaFinancas = 'financas'; ui.m48 = 'financas'; },
    salarios48: () => { tela = 'financas'; ui.abaFinancas = 'contratos'; ui.m48 = 'salarios48'; },
    emprego48: () => { tela = 'financas'; ui.abaFinancas = 'carreira'; ui.m48 = 'emprego48'; },
    mercadotec: () => { tela = 'mercadotec'; ui.m48 = 'mercadotec'; },
    calendario: () => { tela = 'calendario'; ui.m48 = 'calendario'; },
    comp: () => { tela = 'comp'; if (ui.comp === 'tt') ui.comp = 'liga'; ui.m48 = 'comp'; },
  };
  const TITULO = { jogadores: 'Jogadores', base48: 'Base e peneira', estat48: 'Estatísticas e históricos', convoc48: 'Convocações', financas: 'Finanças', salarios48: 'Salários e contratos', emprego48: 'Emprego e reputação', mercadotec: 'Mercado de técnicos', calendario: 'Calendário' };
  window.FV_M48_VIRT = VIRT;
  document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('[data-acao="tela"][data-v]'); if (!b || !S) return;
    const f = VIRT[b.dataset.v]; if (!f) { ui.m48 = null; return; }
    e.preventDefault(); e.stopImmediatePropagation();
    try { document.querySelectorAll('.v32-dd').forEach(d => d.blur && d.blur()); } catch (er) {}
    f(); render(); window.scrollTo(0, 0);
  }, true);
  // qualquer outra navegação limpa o item virtual
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-acao="vis-elenco"],[data-acao="ir-comp"],[data-acao="clube-ver"]'); if (b && ui) { if (ui.m48 === 'base48' && b.dataset.acao === 'vis-elenco') ui.m48 = 'jogadores'; } }, true);

  /* ---------- Mercado de técnicos ---------- */
  function telaMercadoTec(){
    const vagas = (S.vagas || []).filter(v => S.teams[v.tid]);
    const of = (S.ofertasTec || []).filter(o => S.teams[o.tid]);
    const cand = (S.candidaturas || []).filter(c => S.teams[c.tid]).slice(-8).reverse();
    const nivel = t => (window.FV_ESCADA ? FV_ESCADA.nivel(t) : 2), NIV = ['', 'Pequeno', 'Médio', 'Grande', 'Elite', 'Gigante'];
    const req = t => (window.FV_ESCADA ? FV_ESCADA.requisitos(t) : { ok: true });
    const crestDe = t => { try { return crest(t, 28); } catch (e) { return ''; } };
    const linhaVaga = v => { const t = S.teams[v.tid], r = req(t); return `<div class="m48-row">${crestDe(t)}<div class="nm"><b>${E(t.name)}</b><small>${E(typeof divNome === 'function' ? divNome(t) : t.div)} · clube ${NIV[nivel(t)]}${v.motivo ? ' · ' + E(v.motivo) : ''}</small></div>
      ${r.ok ? `<button type="button" class="m48-btn v" onclick="candidatarAoClube(${t.id})">Candidatar-se</button>` : `<button type="button" class="m48-btn" onclick="candidatarAoClube(${t.id})">🔒 ver o que falta</button>`}</div>`; };
    return `<div class="m48-wrap">
      <div class="m48-escada"></div>
      <div class="m48-g2">
        <section class="m48-card"><div class="m48-tit">Vagas abertas<span>${vagas.length} ${vagas.length === 1 ? 'clube' : 'clubes'} sem técnico</span></div>
          ${vagas.length ? vagas.map(linhaVaga).join('') : '<p class="m48-mudo">Nenhum clube está sem técnico agora. Quando alguém demitir, a vaga aparece aqui. Você também pode se candidatar a qualquer clube pela página dele (Jogos › Clubes).</p>'}</section>
        <section class="m48-card"><div class="m48-tit">Propostas e candidaturas</div>
          ${of.map(o => { const t = S.teams[o.tid]; return `<div class="m48-row">${crestDe(t)}<div class="nm"><b>${E(t.name)} quer você</b><small>meta: ${E(o.meta || '')} · ${o.anos || 2} anos · expira no dia ${o.expira}</small></div><button type="button" class="m48-btn v" data-acao="tec-aceitar" data-v="${o.id}">Ver proposta</button></div>`; }).join('')}
          ${cand.map(c => { const t = S.teams[c.tid]; const st = c.resposta === 'sim' ? '<span class="m48-pill ok">aceita</span>' : c.resposta === 'nao' ? '<span class="m48-pill bad">recusada</span>' : '<span class="m48-pill neu">aguardando</span>'; return `<div class="m48-row">${crestDe(t)}<div class="nm"><b>${E(t.name)}</b><small>sua candidatura</small></div>${st}</div>`; }).join('')}
          ${!of.length && !cand.length ? '<p class="m48-mudo">Nenhuma proposta ou candidatura em aberto.</p>' : ''}</section>
      </div></div>`;
  }

  /* ---------- arrumação das telas depois de desenhar ---------- */
  function some(el){ if (el) el.style.display = 'none'; }
  function arrumar(){
    if (!S) return;
    const area = document.querySelector('.fm-content') || document.querySelector('main') || document.body;
    const tit = ui.m48 && TITULO[ui.m48];
    if (tit) { const h = document.querySelector('.v32-pg h1, .v32-pg h2'); if (h && h.textContent.trim() !== tit) h.textContent = tit; }
    if (tela === 'elenco') {
      area.querySelectorAll('[data-acao="vis-elenco"][data-v="vestiario"],[data-acao="vis-elenco"][data-v="base"]').forEach(some);
      if (ui.visElenco === 'base') area.querySelectorAll('[data-acao="vis-elenco"]').forEach(b => { const g = b.closest('.seg'); if (g) some(g); });
    }
    if (tela === 'financas') area.querySelectorAll('.ct-abas').forEach(some);
    if (tela === 'calendario') {
      const conv = [...area.querySelectorAll('.fv8-card')].filter(c => /Data FIFA/.test((c.querySelector('.fv8-title') || {}).textContent || ''));
      if (ui.m48 === 'convoc48') { [...area.querySelectorAll('.fv8-card, section.card, .card')].forEach(c => { if (!conv.includes(c) && !conv.some(x => x.contains(c) || c.contains(x))) some(c); }); }
      else conv.forEach(some);
    }
    if (tela === 'comp' && ui.comp !== 'tt') area.querySelectorAll('button').forEach(b => { if (/^\s*📜?\s*Histórico\s*$/.test(b.textContent) && !b.closest('.j17-abas') && !b.dataset.h16) some(b); });
    if (tela === 'selecoes') area.querySelectorAll('button').forEach(b => { const t = b.textContent.trim(); if (/^Candidatar-se ao cargo/.test(t)) some(b); });
    if (tela === 'selecoes') { area.querySelectorAll('.sel-ch').forEach(some); area.querySelectorAll('.sel-cargo').forEach(c => c.querySelectorAll('span, small').forEach(x => { if (/Sua reputação|Títulos na carreira|Momento do seu time|Exigência|Técnico brasileiro/.test(x.textContent) && x.children.length === 0) some(x); })); }
    if (tela === 'mercadotec') {
      const lugar = area.querySelector('.m48-escada');
      if (lugar && window.FV_ESCADA && FV_ESCADA.cartao) lugar.innerHTML = FV_ESCADA.cartao();
    }
  }
  const _r = render;
  window.render = render = function(){
    if (S && S.teams && typeof tela !== 'undefined' && tela === 'mercadotec') {
      const app = document.getElementById('app'); document.body.classList.add('has-fm-app');
      app.innerHTML = shell(telaMercadoTec(), 'Mercado de técnicos'); if (typeof renderModal === 'function') renderModal();
      try { arrumar(); } catch (e) {}
      return;
    }
    if (S && typeof tela !== 'undefined') {
      // saiu das telas com item virtual por outro caminho
      const real = { jogadores: 'elenco', base48: 'elenco', estat48: 'comp', convoc48: 'calendario', financas: 'financas', salarios48: 'financas', emprego48: 'financas', calendario: 'calendario', comp: 'comp' }[ui.m48];
      if (ui.m48 && real && real !== tela) ui.m48 = null;
    }
    const r = _r.apply(this, arguments);
    try { arrumar(); } catch (e) { console.warn('menus', e); }
    return r;
  };

  const css = document.createElement('style');
  css.textContent = `
  .m48-wrap{max-width:1140px;margin:0 auto;padding:4px 0 30px;color:#0F172A}
  .m48-g2{display:grid;grid-template-columns:1fr 1fr;gap:16px}
  .m48-card{background:#fff;border:1px solid #E2E8F0;border-radius:14px;padding:16px 18px;margin-bottom:16px}
  .m48-tit{display:flex;align-items:baseline;gap:10px;flex-wrap:wrap;font:800 .98rem 'Barlow Condensed',sans-serif;letter-spacing:.06em;text-transform:uppercase;margin-bottom:12px}
  .m48-tit span{margin-left:auto;font:600 .78rem 'Inter Tight',sans-serif;letter-spacing:0;text-transform:none;color:#64748B}
  .m48-row{display:flex;align-items:center;gap:12px;padding:9px 0;border-bottom:1px solid #EEF0F4}.m48-row:last-child{border:0}
  .m48-row .nm{flex:1;min-width:0}.m48-row b{display:block;font-size:.88rem}.m48-row small{color:#64748B;font-size:.76rem}
  .m48-btn{border:1px solid #E2E8F0;background:#fff;border-radius:9px;padding:6px 12px;font-weight:800;font-size:.78rem;cursor:pointer;color:#0F172A;white-space:nowrap}
  .m48-btn.v{background:#16a34a;border-color:#16a34a;color:#fff}
  .m48-pill{display:inline-block;padding:2px 9px;border-radius:999px;font-size:.7rem;font-weight:800}.m48-pill.ok{background:#dcfce7;color:#15803d}.m48-pill.bad{background:#fee2e2;color:#b91c1c}.m48-pill.neu{background:#F1F5F9;color:#475569}
  .m48-mudo{color:#64748B;font-size:.84rem}
  @media (max-width:900px){.m48-g2{grid-template-columns:1fr}}
  `;
  document.head.appendChild(css);
})();

/* v4.48: conversou com o jogador → o pedido de meta some do Vestiário */
document.addEventListener('click', e => {
  const b = e.target.closest && e.target.closest('[data-acao="conversar"][data-v]'); if (!b || typeof S === 'undefined' || !S) return;
  try { const m = meu(), p = (m.players || []).find(x => String(x.id) === String(b.dataset.v)); if (p) p.conversou48 = S.temporada; } catch (er) {}
}, true);

/* v4.48: Scout › "Remover lista atual" apaga o relatório para mandar o olheiro atrás de outra lista */
document.addEventListener('click', e => {
  const b = e.target.closest && e.target.closest('[data-sc-limpar]'); if (!b || typeof S === 'undefined' || !S) return;
  e.preventDefault(); e.stopPropagation();
  const acha = () => { const L = (S.scout && (S.scout.olheiros || S.scout.lista)) || S.olheiros || []; return (Array.isArray(L) ? L : []).find(o => String(o.id) === String(b.dataset.scLimpar)); };
  const o = acha(); if (!o) return;
  const ok = () => { o.relatorio = null; try { salvar(); } catch (er) {} try { aviso('Lista removida. Mande o olheiro numa nova missão.'); } catch (er) {} render(); };
  if (typeof confirmar === 'function') confirmar('Remover a lista atual?', `Os jogadores indicados por ${o.nome} saem da lista. Os que você marcou como favoritos continuam nos favoritos.`, ok); else ok();
}, true);

/* v4.48: Transferências por tipo de jogador. "Lista de transferência" e "Fim de contrato" usam a lista de jogadores
   com o filtro certo já ligado; "Outros clubes" mostra todos (os que não estão à venda costumam recusar). */
window.addEventListener('click', e => {
  const b = e.target.closest && e.target.closest('[data-acao="merc"][data-v]'); if (!b || typeof S === 'undefined' || !S) return;
  const v = b.dataset.v;
  if (v === 'avenda' || v === 'fim') {
    e.preventDefault(); e.stopImmediatePropagation();
    ui.mercado = 'clubes'; ui.mn48 = v; ui.mnSo = v === 'avenda' ? { venda: true } : { fim: true };
    render(); return;
  }
  if (v === 'clubes') { ui.mn48 = null; ui.mnSo = {}; }
  else ui.mn48 = null;
}, true);
// Mercado pelo menu abre na Lista de transferência
window.addEventListener('click', e => {
  const b = e.target.closest && e.target.closest('[data-acao="tela"][data-v="mercado"]'); if (!b || typeof S === 'undefined' || !S) return;
  ui.mercado = 'clubes'; ui.mn48 = 'avenda'; ui.mnSo = { venda: true };
}, true);

/* =====================================================================
   v4.48 · Jogos › Clubes numa prateleira só: busca + países + ligas + clubes
   ===================================================================== */
(function(){
  'use strict';
  if (typeof telaClubesAba !== 'function') return;
  const E = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const nk = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  const BR = new Set(['A', 'B', 'C', 'D', 'L']);
  const paisDe = t => BR.has(t.div) ? 'Brasil' : t.div === 'MLS' ? 'Estados Unidos' : (t.pais || 'Outros');
  const NOME_LIGA = d => ({ A: 'Série A', B: 'Série B', C: 'Série C', D: 'Série D', L: 'Estaduais', S: 'Primeira divisão', E: 'Outros clubes' }[d] || (window.FV_CAL14 && FV_CAL14.NOME && FV_CAL14.NOME[d]) || d);
  const ORD_PAIS = ['Brasil', 'Inglaterra', 'Espanha', 'Itália', 'Alemanha', 'França', 'Portugal', 'Holanda', 'Turquia', 'Bélgica', 'Escócia', 'Grécia', 'Áustria', 'Dinamarca', 'Ucrânia', 'Arábia Saudita', 'Estados Unidos', 'México', 'Argentina', 'Colômbia', 'Uruguai', 'Chile', 'Peru', 'Equador', 'Paraguai', 'Bolívia', 'Venezuela'];
  const ORD_LIGA = ['A', 'B', 'C', 'D', 'L', 'PL', 'CH', 'LL', 'LL2', 'SA', 'SB', 'BL', 'BL2', 'L1', 'L2', 'LP', 'LP2'];
  const flag = p => { try { const u = window.PAISES_FOOTVR && PAISES_FOOTVR.bandeira(p, 40); return u ? `<img src="${u}" width="20" height="14" alt="" class="cl48-fl">` : ''; } catch (e) { return ''; } };
  const crestDe = (t, n) => { try { return crest(t, n || 30); } catch (e) { return ''; } };
  function times(){ return S.teams.filter(t => t && t.name && !t.oculto && t.div !== 'DUP' && (t.players || []).length); }
  function cartaClube(t){
    const forca = Math.round(t.base || 0);
    const ehMeu = t.id === S.user;
    return `<button type="button" class="cl48-clube${ehMeu ? ' meu' : ''}" data-acao="clube-ver" data-v="${t.id}"${ehMeu ? ' style="border-color:#16a34a;background:#f0fdf4"' : ''}>${crestDe(t, 30)}<span><b>${E(t.name)}</b><small>${E(NOME_LIGA(t.div))}${t.pais && !BR.has(t.div) ? ' · ' + E(t.pais) : ''}${ehMeu ? ' · <strong style="color:#15803d;font-weight:800">★ Você</strong>' : ''}</small></span>${forca ? `<i>${forca}</i>` : ''}</button>`;
  }
  function resultadoBusca(q){
    const k = nk(String(q || '').trim()); if (!k) return '';
    const l = times().filter(t => nk(t.name).includes(k) || nk(paisDe(t)).includes(k) || nk(NOME_LIGA(t.div)).includes(k)).sort((a, b) => (b.base || 0) - (a.base || 0)).slice(0, 60);
    return l.length ? `<div class="cl48-grid">${l.map(cartaClube).join('')}</div>` : '<p class="cl48-mudo">Nenhum clube encontrado.</p>';
  }
  function tela48(){
    const ts = times(), porPais = new Map();
    ts.forEach(t => { const p = paisDe(t); if (!porPais.has(p)) porPais.set(p, []); porPais.get(p).push(t); });
    const paises = [...porPais.keys()].sort((a, b) => ((ORD_PAIS.indexOf(a) + 1) || 99) - ((ORD_PAIS.indexOf(b) + 1) || 99) || a.localeCompare(b));
    const pais = porPais.has(ui.cl48Pais) ? ui.cl48Pais : paises[0];
    const ligas = [...new Set(porPais.get(pais).map(t => t.div))].sort((a, b) => ((ORD_LIGA.indexOf(a) + 1) || 50) - ((ORD_LIGA.indexOf(b) + 1) || 50));
    const liga = ligas.includes(ui.cl48Liga) ? ui.cl48Liga : ligas[0];
    const clubes = porPais.get(pais).filter(t => t.div === liga).sort((a, b) => a.name.localeCompare(b.name));
    const busca = ui.cl48Busca || '';
    return `<div class="cl48">
      <div class="cl48-card"><input class="cl48-busca" data-cl48-busca placeholder="🔎 Buscar clube, país ou liga (ex.: Benfica, Argentina, Premier)" value="${E(busca)}" aria-label="Buscar clube">
        <div class="cl48-res">${resultadoBusca(busca)}</div></div>
      <div class="cl48-card ${busca.trim() ? 'cl48-off' : ''}">
        <div class="cl48-paises">${paises.map(p => `<button type="button" class="cl48-pais ${p === pais ? 'on' : ''}" data-cl48-pais="${E(p)}">${flag(p)}<span><b>${E(p)}</b><small>${porPais.get(p).length} clubes</small></span></button>`).join('')}</div>
        <div class="cl48-ligas">${ligas.map(d => `<button type="button" class="${d === liga ? 'on' : ''}" data-cl48-liga="${E(d)}">${E(NOME_LIGA(d))} <i>${porPais.get(pais).filter(t => t.div === d).length}</i></button>`).join('')}</div>
        <div class="cl48-grid">${clubes.map(cartaClube).join('')}</div>
        <p class="cl48-mudo">Toque no clube para abrir a página dele: elenco, partidas, estatísticas, histórico e candidatura.</p>
      </div></div>`;
  }
  const _tca = telaClubesAba;
  window.telaClubesAba = telaClubesAba = function(){
    if (ui.clubeVer != null) return _tca.apply(this, arguments);
    try { return tela48(); } catch (e) { console.warn('clubes', e); return _tca.apply(this, arguments); }
  };
  document.addEventListener('click', e => {
    const p = e.target.closest && e.target.closest('[data-cl48-pais]'), l = e.target.closest && e.target.closest('[data-cl48-liga]');
    if (!p && !l) return; e.preventDefault(); e.stopPropagation();
    if (p) { ui.cl48Pais = p.dataset.cl48Pais; ui.cl48Liga = null; } else ui.cl48Liga = l.dataset.cl48Liga;
    const y = window.scrollY; render(); window.scrollTo(0, y);
  }, true);
  document.addEventListener('input', e => {
    const i = e.target.closest && e.target.closest('[data-cl48-busca]'); if (!i) return;
    ui.cl48Busca = i.value;
    const box = document.querySelector('.cl48-res'); if (box) box.innerHTML = resultadoBusca(i.value);
    const prat = document.querySelectorAll('.cl48-card')[1]; if (prat) prat.classList.toggle('cl48-off', !!i.value.trim());
  }, true);
  const css = document.createElement('style');
  css.textContent = `
  .cl48{max-width:1180px;margin:0 auto;color:#0F172A}
  .cl48-card{background:#fff;border:1px solid #E2E8F0;border-radius:14px;padding:14px 16px;margin-bottom:14px}
  .cl48-off{display:none}
  .cl48-busca{width:100%;border:1px solid #E2E8F0;border-radius:10px;padding:11px 14px;font:600 .92rem 'Inter Tight',sans-serif;color:#0F172A;background:#fff}
  .cl48-res:not(:empty){margin-top:12px}
  .cl48-paises{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px;margin-bottom:12px}
  .cl48-pais{display:flex;align-items:center;gap:8px;border:1px solid #E2E8F0;background:#fff;border-radius:10px;padding:8px 10px;cursor:pointer;text-align:left;color:#0F172A}
  .cl48-pais:hover{border-color:#94a3b8}.cl48-pais.on{border:2px solid #0F172A;padding:7px 9px}
  .cl48-pais b{display:block;font-size:.84rem}.cl48-pais small{color:#64748B;font-size:.72rem}
  .cl48-fl{border-radius:2px;box-shadow:0 0 0 1px rgba(0,0,0,.1);flex-shrink:0}
  .cl48-ligas{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:12px;background:#F8FAFC;border:1px solid #E2E8F0;border-radius:999px;padding:5px;width:max-content;max-width:100%}
  .cl48-ligas button{border:0;background:transparent;border-radius:999px;padding:7px 14px;font-weight:800;font-size:.8rem;color:#475569;cursor:pointer}.cl48-ligas button.on{background:#0F172A;color:#fff}
  .cl48-ligas i{font-style:normal;color:#94A3B8;margin-left:3px}.cl48-ligas button.on i{color:#cbd5e1}
  .cl48-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:8px}
  .cl48-clube{display:flex;align-items:center;gap:10px;border:1px solid #EEF0F4;background:#fff;border-radius:10px;padding:9px 10px;cursor:pointer;text-align:left;color:#0F172A}
  .cl48-clube:hover{border-color:#94a3b8;background:#F8FAFC}
  .cl48-clube > :first-child{width:30px !important;height:30px !important;flex:0 0 30px !important;overflow:hidden;display:grid;place-items:center}.cl48-clube > :first-child svg,.cl48-clube > :first-child img,.cl48-clube > svg,.cl48-clube > img{width:30px !important;height:30px !important;max-width:30px;max-height:30px}
  .cl48-clube span{flex:1;min-width:0}.cl48-clube b{display:block;font-size:.86rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.cl48-clube small{color:#64748B;font-size:.72rem}
  .cl48-clube i{font-style:normal;font-weight:800;font-size:.78rem;background:#F1F5F9;border-radius:7px;padding:2px 7px;color:#334155}
  .cl48-mudo{color:#64748B;font-size:.8rem;margin:10px 0 0}
  `;
  document.head.appendChild(css);
})();

/* =====================================================================
   v4.48 · Salários acima do mercado: Justificar (peça-chave) e Renegociar
   ===================================================================== */
(function(){
  'use strict';
  const din = v => (typeof dinheiro === 'function' ? dinheiro(v) : v);
  const jogador = pid => { try { return (meu().players || []).find(p => String(p.id) === String(pid)); } catch (e) { return null; } };
  // rende? titular (jogou bastante), gols, assistências ou nota alta
  function motivo(p){
    const m = meu(), maxJ = Math.max(1, ...(m.players || []).map(x => x.cj || 0));
    const j = p.cj || 0, g = p.goals || 0, a = p.ast || 0, nota = j && p.notaTot ? p.notaTot / j : 0;
    const top = (m.players || []).slice().sort((x, y) => y.ovr - x.ovr).slice(0, 3).includes(p);
    const pts = [];
    if (g >= 8) pts.push(`${g} gols na temporada`);
    if (a >= 6) pts.push(`${a} assistências`);
    if (j >= maxJ * .6 && j >= 5) pts.push(`titular em ${Math.round(j / maxJ * 100)}% dos jogos`);
    if (nota >= 7) pts.push(`nota média ${nota.toFixed(1).replace('.', ',')}`);
    if (top && !pts.length && j >= 3) pts.push('um dos três melhores do elenco');
    return pts.length ? pts.join(', ') + '.' : null;
  }
  function justificado(p){
    if (!p || !p.just48 || p.just48.temp !== S.temporada) return null;
    return p.just48.texto || motivo(p) || 'Peça-chave confirmada pelo técnico.';
  }
  function fecharModalJust48(){
    const el = document.getElementById('fv-just48-ov');
    if (el) el.remove();
  }
  function aplicarJustificativa(pid, texto){
    const p = jogador(pid); if (!p) return;
    fecharModalJust48();
    p.just48 = { temp: S.temporada, texto };
    try { noticia(`Diretoria aceita sua justificativa pelo salário de ${p.name}: ${texto.replace(/\.$/, '')}.`); } catch (e) {}
    try { aviso(`🛡️ Salário de ${p.name} justificado junto à diretoria!`); } catch (e) {}
    try { salvar(); } catch (e) {}
    render();
  }
  function justificar(pid){
    const p = jogador(pid); if (!p) return;
    const mt = motivo(p);
    const opcoes = [];
    if (mt) opcoes.push({ ic: '⚽', tit: 'Rendimento em campo', desc: mt, txt: mt });
    opcoes.push(
      { ic: '⭐', tit: 'Titular / Peça-chave do esquema', desc: `Indispensável na montagem do time titular (${p.pos} · OVR ${p.ovr}).`, txt: `Peça-chave do esquema tático (${p.pos}, OVR ${p.ovr}).` },
      { ic: '🏆', tit: 'Liderança, experiência & peso de camisa', desc: 'Referência no vestiário, ajuda na pressão de jogos grandes e venda de camisas.', txt: 'Liderança no vestiário, experiência em jogos grandes e retorno comercial.' },
      { ic: '💎', tit: 'Projeto esportivo / Investimento do técnico', desc: 'Aposta pessoal da comissão técnica para a temporada.', txt: 'Aposta estratégica do projeto esportivo da comissão técnica.' }
    );
    fecharModalJust48();
    const ov = document.createElement('div');
    ov.id = 'fv-just48-ov';
    ov.style.cssText = 'position:fixed;inset:0;z-index:100002;background:rgba(15,23,42,.75);display:flex;align-items:center;justify-content:center;padding:14px';
    ov.addEventListener('click', e => { if (e.target === ov) fecharModalJust48(); });
    ov.innerHTML = `<div style="width:min(480px,96vw);background:#fff;color:#0f172a;border-radius:18px;overflow:hidden;box-shadow:0 24px 60px rgba(0,0,0,.45);font-family:var(--fonte,Inter,sans-serif)">
      <div style="padding:16px 20px;background:#0f172a;color:#fff;display:flex;justify-content:space-between;align-items:center;gap:10px">
        <div>
          <span style="font-size:.66rem;font-weight:900;letter-spacing:.08em;color:#facc15;text-transform:uppercase">🛡️ Justificativa à Diretoria</span>
          <h3 style="margin:3px 0 0;font-size:1.05rem">${p.name} · ${din(p.sal)}/rod</h3>
        </div>
        <button type="button" onclick="document.getElementById('fv-just48-ov').remove()" style="width:32px;height:32px;border-radius:50%;border:0;background:rgba(255,255,255,.16);color:#fff;cursor:pointer">✕</button>
      </div>
      <div style="padding:16px 20px;display:flex;flex-direction:column;gap:8px">
        <p style="margin:0 0 4px;font-size:.82rem;color:#475569">Escolha o argumento para defender o salário de <b>${p.name}</b> junto à diretoria (funciona mesmo antes de estrear):</p>
        ${opcoes.map((o, idx) => `<button type="button" data-j48="${idx}" style="text-align:left;border:1.5px solid #e2e8f0;background:#f8fafc;border-radius:12px;padding:11px 13px;cursor:pointer;display:flex;gap:10px;align-items:flex-start;color:#0f172a">
          <span style="font-size:1.2rem;line-height:1">${o.ic}</span>
          <span><b style="display:block;font-size:.86rem">${o.tit}</b><small style="font-size:.76rem;color:#64748b">${o.desc}</small></span>
        </button>`).join('')}
      </div>
    </div>`;
    ov.querySelectorAll('[data-j48]').forEach(btn => {
      btn.onclick = () => aplicarJustificativa(pid, opcoes[Number(btn.dataset.j48)].txt);
    });
    document.body.appendChild(ov);
  }
  function renegociar(pid){
    const p = jogador(pid); if (!p) return;
    if (p.reneg48 === S.temporada) { try { aviso(`${p.name} já conversou sobre salário nesta temporada. Só na próxima.`); } catch (e) {} return; }
    const novo = Math.round(p.sal * .78), anos = (p.anos || 1) + 1;
    const ok = () => {
      p.reneg48 = S.temporada;
      const ch = .35 + ((p.morale || 60) - 50) / 100 + (p.age >= 30 ? .25 : 0) + (p.anos <= 1 ? .15 : 0);
      if (Math.random() < ch) {
        const antes = p.sal; p.sal = novo; p.anos = anos;
        try { aviso(`${p.name} aceitou: salário de ${din(antes)} para ${din(novo)} por rodada, contrato até mais ${anos} ${anos === 1 ? 'ano' : 'anos'}.`); } catch (e) {}
        try { noticia(`${p.name} topa reduzir o salário em troca de mais tempo de contrato.`); } catch (e) {}
      } else {
        p.morale = Math.max(5, (p.morale || 60) - 8);
        try { aviso(`${p.name} recusou a redução e ficou chateado (moral −8). Dá para tentar de novo na próxima temporada.`); } catch (e) {}
      }
      try { salvar(); } catch (e) {} render();
    };
    const txt = `Proposta: salário de ${din(p.sal)} para ${din(novo)} por rodada, em troca de contrato até mais ${anos} ${anos === 1 ? 'ano' : 'anos'}. Jogadores mais velhos, com contrato curto ou moral alta aceitam mais fácil. Se ele recusar, a moral cai.`;
    if (typeof confirmar === 'function') confirmar(`Renegociar com ${p.name}?`, txt, ok); else ok();
  }
  window.FV_SAL48 = { justificado, justificar, renegociar, motivo };
  const css = document.createElement('style');
  css.textContent = `.ce-just48{margin:-2px 0 8px;background:#f0fdf4;border:1px solid #86efac;border-radius:10px;padding:8px 10px;font-size:.8rem;color:#166534}
  .ce-val .pos48{font-style:normal;color:#15803d;font-weight:800}
  /* v4.48b: botões numa faixa embaixo da linha, lado a lado */
  .ce-lin.caro{row-gap:6px}
  .ce-lin.caro .ce-acao{grid-column:2 / -1;display:flex !important;gap:8px;justify-content:flex-end;flex-wrap:wrap;padding-top:2px}
  .ce-lin.caro .ce-acao .btn{display:inline-flex !important;align-items:center;gap:5px;white-space:nowrap;padding:5px 12px !important;font-size:.78rem !important;line-height:1.2;border-radius:8px}
  .ce-just48{margin:-2px 0 8px 52px}`;
  document.head.appendChild(css);
})();

/* =====================================================================
   v4.48 · Cartões que fecham e abrem (▾/▸). Fechado fica fechado na próxima vez.
   ===================================================================== */
(function(){
  'use strict';
  const TELAS = new Set(['hub', 'financas', 'vestiario', 'selecoes', 'trofeus', 'estrutura', 'dm']);
  const SEL_CARD = '.v32-box, section.card, .at-card, .v6-card, .fv8-card, .fm-card, .v12-rea, .v9-hub, .ct-card, .card';
  const SEL_TIT = 'h2, h3, h4, .at-tit, .fv8-title, .fm-card-title, .v6-tit, .v12-tit, .card-tit, .ct-tit, [class$="-tit"]';
  const chave = 'fv48-fechados';
  let fechados;
  const ler = () => { if (fechados) return fechados; try { fechados = new Set(JSON.parse(localStorage.getItem(chave) || '[]')); } catch (e) { fechados = new Set(); } return fechados; };
  const gravar = () => { try { localStorage.setItem(chave, JSON.stringify([...ler()])); } catch (e) {} };
  const idDe = (tit) => (tela + ':' + String(tit.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 40)).toLowerCase();
  function aplicar(){
    if (typeof tela === 'undefined' || !TELAS.has(tela)) return;
    if (tela === 'hub' && ui.hubAba && ui.hubAba !== 'visao') return;
    const area = document.querySelector('.fm-content') || document.querySelector('main'); if (!area) return;
    const cards = [...area.querySelectorAll(SEL_CARD)].filter(c => !c.dataset.c48 && !c.parentElement.closest(SEL_CARD) && c.childElementCount >= 2);
    cards.forEach(card => {
      card.dataset.c48 = '1';
      const tit = card.querySelector(SEL_TIT); if (!tit || tit.closest('button') || tit.textContent.trim().length < 3) return;
      const r = tit.getBoundingClientRect(), rc = card.getBoundingClientRect(); if (r.top - rc.top > 90) return;   // título tem que estar no topo do cartão
      const id = idDe(tit);
      let topo = tit; while (topo.parentElement && topo.parentElement !== card) topo = topo.parentElement;
      const b = document.createElement('button'); b.type = 'button'; b.className = 'c48-tog'; b.title = 'Fechar / abrir'; b.dataset.c48id = id;
      tit.appendChild(b);
      const estado = fechado => {
        b.textContent = fechado ? '▸' : '▾'; card.classList.toggle('c48-fechado', fechado);
        [...card.children].forEach(ch => { if (ch !== topo) ch.style.display = fechado ? 'none' : ''; });
        // título dentro de um bloco com mais coisas: esconde os irmãos do título também
        if (topo !== tit) [...topo.querySelectorAll('*')].forEach(x => { if (x.parentElement === topo && !x.contains(tit)) x.style.display = fechado ? 'none' : ''; });
      };
      estado(ler().has(id));
      b.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); const f = !ler().has(id); if (f) ler().add(id); else ler().delete(id); gravar(); estado(f); });
    });
  }
  let _t48 = 0;
  const _r = render;
  window.render = render = function(){
    const r = _r.apply(this, arguments);
    try {
      aplicar();
      clearTimeout(_t48);
      _t48 = setTimeout(() => { try { if (typeof S !== 'undefined' && S) aplicar(); } catch (e) {} }, 180);
    } catch (e) {}
    return r;
  };
  const css = document.createElement('style');
  css.textContent = `.c48-tog{margin-left:8px;border:1px solid #E2E8F0;background:#fff;border-radius:7px;width:24px;height:22px;line-height:18px;font-size:.72rem;font-weight:900;color:#475569;cursor:pointer;vertical-align:middle;padding:0;flex-shrink:0;text-transform:none;letter-spacing:0}
  .c48-tog:hover{background:#F1F5F9;color:#0F172A}
  .c48-fechado{padding-top:10px !important;padding-bottom:10px !important;min-height:0 !important}`;
  document.head.appendChild(css);
})();

/* =====================================================================
   v4.48 · Copa do Mundo: o futebol de clubes no Brasil para de 11/06 a 19/07 (anos de Copa: 2026, 2030…).
   As rodadas que cairiam na pausa vão para depois, em quarta e domingo, até voltar ao calendário normal:
   a temporada termina na mesma data.
   Seleções: sai a candidatura; a seleção é que te chama quando sua carreira chama atenção.
   ===================================================================== */
(function(){
  'use strict';
  const DIA = 864e5;
  const anoDe = () => { try { return anoTemp(); } catch (e) { return (S.anoIni || 2026) + (S.temporada || 1) - 1; } };
  const ehCopa = a => a >= 2026 && (a - 2026) % 4 === 0;
  const janela = a => [new Date(a, 5, 11, 0).getTime(), new Date(a, 6, 19, 23).getTime()];
  if (typeof dataDia === 'function') {
    const _dd = dataDia;
    let cache = { key: null, delta: null };
    function mapa(){
      const cal = S.calendario || [], a = anoDe(), key = S.temporada + '|' + cal.length + '|' + a;
      if (cache.key === key) return cache;
      cache = { key, delta: null };
      if (!ehCopa(a)) return cache;
      const [ini, fim] = janela(a), delta = new Array(cal.length).fill(0);
      let cursor = null, alt = 0, ultNovo = -Infinity, deltaLiga = 0;
      const volta = new Date(a, 6, 22, 12); while (volta.getDay() !== 3) volta.setDate(volta.getDate() + 1);   // primeira quarta depois da final
      const fin = new Array(cal.length).fill(0);
      cal.forEach((d, i) => {
        const o = _dd(i).getTime();
        if (!d || d.tipo !== 'liga') { fin[i] = deltaLiga; ultNovo = Math.max(ultNovo, o + deltaLiga); return; }
        if (cursor == null) {
          if (o >= ini && o <= fim) { cursor = Math.max(volta.getTime(), ultNovo + 3 * DIA); deltaLiga = cursor - o; }
          else deltaLiga = 0;
        } else {
          let prox = cursor + (alt ? 3 : 4) * DIA; alt ^= 1;
          prox = Math.max(prox, ultNovo + 3 * DIA);   // pelo menos 3 dias depois do jogo anterior (copa, Libertadores…)
          if (prox <= o) { cursor = null; deltaLiga = 0; }   // a data original já está depois da remarcada: volta ao normal
          else { cursor = prox; deltaLiga = cursor - o; }
        }
        fin[i] = deltaLiga; ultNovo = Math.max(ultNovo, o + deltaLiga);
      });
      cache.delta = fin; return cache;
    }
    window.dataDia = dataDia = function(i){
      const r = _dd.apply(this, arguments);
      try { const m = mapa(); if (m.delta) { const k = Math.min(Math.max(0, i | 0), m.delta.length - 1); if (m.delta[k]) return new Date(r.getTime() + m.delta[k]); } } catch (e) {}
      return r;
    };
    window.FV_COPA48 = { mapa, janela, ehCopa };
  }

  /* ---------- convite da seleção ---------- */
  const SEL = () => window.FOOTVR_SELECOES;
  function repDe(){ try { return typeof calcularCurriculoTreinador === 'function' ? calcularCurriculoTreinador() : (S.reputacaoTec || 60); } catch (e) { return 60; } }
  function talvezConvidar(){
    const X = SEL(); if (!X || !X.estado) return;
    const E2 = X.estado(); if (E2.tecnico) return;
    if (S.sel48conv && S.sel48conv.ate > S.dia && S.sel48conv.temp === S.temporada) return;
    if ((S.sel48ult || -99) > S.dia - 15 && S.sel48ultT === S.temporada) return;
    S.sel48ult = S.dia; S.sel48ultT = S.temporada;
    const rep = repDe(), tit = (S.titulos || []).length, m = meu(), j = (m.st && m.st.j) || 0, apr = j ? (m.st.v * 3 + m.st.e) / (j * 3) : 0;
    if (rep < 75 || !(tit >= 1 || (j >= 10 && apr >= .62))) return;
    if (Math.random() > .3) return;
    let paises = []; try { paises = (window.PAISES_FOOTVR && PAISES_FOOTVR.lista ? PAISES_FOOTVR.lista.map(p => p.nome) : []); } catch (e) {}
    const teto = 58 + (rep - 60) * 1.15;
    const cands = paises.map(p => { let f = 0; try { f = X.forcaSelecao(p); } catch (e) {} return { p, f }; }).filter(x => x.f && x.f <= teto && (x.p !== 'Brasil' || (rep >= 90 && tit >= 2)));
    if (!cands.length) return;
    cands.sort((a, b) => b.f - a.f);
    const c = cands[Math.floor(Math.random() * Math.min(6, cands.length))];
    S.sel48conv = { pais: c.p, ate: S.dia + 12, temp: S.temporada };
    try { inbox('dir', `🌎 Convite: a seleção de ${c.p} quer você como técnico`, `A federação de ${c.p} acompanha o seu trabalho no ${m.name} (${j} jogos, ${Math.round(apr * 100)}% de aproveitamento${tit ? `, ${tit} ${tit === 1 ? 'título' : 'títulos'}` : ''}) e quer você no comando da seleção, acumulando com o clube. Responda em Jogos › Seleções.`); } catch (e) {}
  }
  if (typeof fimDoDia === 'function') {
    const _fd = fimDoDia;
    window.fimDoDia = fimDoDia = function(){ const r = _fd.apply(this, arguments); try { talvezConvidar(); } catch (e) {} return r; };
  }
  function cartaoConvite(){
    const c = S.sel48conv; if (!c || c.ate <= S.dia || c.temp !== S.temporada) return '';
    const X = SEL(); if (X && X.estado().tecnico) return '';
    return `<section class="sel48-conv"><div><b>🌎 A seleção de ${c.pais} quer você como técnico</b><span>Você acumula o cargo com o clube e faz as convocações. O convite vale até o dia ${c.ate} da temporada.</span></div><button type="button" class="sel48-b v" data-sel48="aceitar">Aceitar</button><button type="button" class="sel48-b" data-sel48="recusar">Recusar</button></section>`;
  }
  function cartaoCopa(){
    const a = anoDe(); if (!ehCopa(a)) return '';
    const XS = SEL(); if (XS && XS.estado && XS.estado().tecnico) return ''; // técnico de seleção: a Copa já está em Jogos › Competições
    const [ini, fim] = janela(a), hoje = (() => { try { return dataDia(S.dia).getTime(); } catch (e) { return 0; } })();
    const antes = hoje < ini, durante = hoje >= ini && hoje <= fim;
    return `<section class="sel48-copa ${durante ? 'on' : ''}"><b>🏆 Copa do Mundo ${a}</b><span>${durante ? 'Pausa no futebol de clubes no Brasil até 19/07. Treine, mexa no mercado e acompanhe a Copa.' : antes ? 'De 11/06 a 19/07 o futebol de clubes para no Brasil. As rodadas desses dias foram para depois da Copa (quarta e domingo).' : 'A Copa acabou. As rodadas adiadas já foram remarcadas.'}</span></section>`;
  }
  document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('[data-sel48]'); if (!b || !S) return;
    e.preventDefault(); e.stopPropagation();
    const c = S.sel48conv; if (!c) return;
    if (b.dataset.sel48 === 'aceitar') { const X = SEL(); if (X) { X.estado().tecnico = c.pais; if (X.reabrirParaTecnico) X.reabrirParaTecnico(c.pais); } try { inbox('dir', `Você é o novo técnico da seleção de ${c.pais}`, 'Você acumula o cargo com o clube e passa a fazer as convocações da seleção.'); } catch (er) {} try { aviso(`Você aceitou: agora também treina a seleção de ${c.pais}.`); } catch (er) {} }
    else { try { aviso(`Você recusou o convite da seleção de ${c.pais}.`); } catch (er) {} }
    S.sel48conv = null; try { salvar(); } catch (er) {} render();
  }, true);
  const _r = render;
  window.render = render = function(){
    const r = _r.apply(this, arguments);
    try {
      const area = document.querySelector('.fm-content') || document.querySelector('main');
      if (area && typeof tela !== 'undefined' && tela === 'selecoes' && !area.querySelector('.sel48-topo')) area.insertAdjacentHTML('afterbegin', `<div class="sel48-topo">${cartaoConvite()}${cartaoCopa()}</div>`);
    } catch (e) {}
    return r;
  };
  const css = document.createElement('style');
  css.textContent = `.sel48-topo{max-width:1180px;margin:0 auto}
  .sel48-conv,.sel48-copa{display:flex;align-items:center;gap:12px;background:#fff;border:1px solid #E2E8F0;border-radius:14px;padding:12px 16px;margin-bottom:12px;color:#0F172A}
  .sel48-conv{border-left:4px solid #16a34a}.sel48-copa{border-left:4px solid #f59e0b}.sel48-copa.on{background:#fffbeb}
  .sel48-conv div,.sel48-copa{flex-wrap:wrap}.sel48-conv div{flex:1}.sel48-conv b,.sel48-copa b{display:block;font-size:.92rem}.sel48-conv span,.sel48-copa span{color:#475569;font-size:.82rem}
  .sel48-b{border:1px solid #E2E8F0;background:#fff;border-radius:9px;padding:7px 14px;font-weight:800;cursor:pointer;color:#0F172A}.sel48-b.v{background:#16a34a;border-color:#16a34a;color:#fff}`;
  document.head.appendChild(css);
})();
