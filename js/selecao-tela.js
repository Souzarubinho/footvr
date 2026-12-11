/* =====================================================================
   FootVR · SELEÇÃO NO VISUAL DO CLUBE
   A tela da seleção usa as mesmas classes do clube (v32-*, cal-lista,
   campo, LINHAS_CAMPO), com os dados da seleção e o fundo da competição
   que está disputando (Nations League azul, Copa dourada).
   Menu: Início · Táticas · Jogos (Calendário e Competições).
   As ações de partida e escalação são as da seleção (selecao-jogos.js: data-sj).
   ===================================================================== */
(function(){
  'use strict';
  const F = window.FOOTVR_SELECOES; if (!F) return;
  const UI = window.FV_SEL_UI = window.FV_SEL_UI || { aba: 'inicio' };
  const DD = () => window.FOOTVR_SEL_DADOS || {};
  const GP = pos => ({ GOL: 'GOL', ZAG: 'DEF', LAT: 'DEF', ALA: 'DEF', VOL: 'MEI', MEI: 'MEI', ATA: 'ATA', PONTA: 'ATA' }[pos] || 'MEI');
  const ROW_Y = { ATA: 17, MEI: 42, DEF: 66, GOL: 88 };
  const FORM_OPC = ['4-3-3', '4-4-2', '4-2-3-1', '3-5-2', '5-3-2'];
  const POST_OPC = [['defensiva', 'Defensiva'], ['equilibrada', 'Equilibrada'], ['ofensiva', 'Ofensiva']];
  const PAL = [['#1d4ed8', '#f8fafc'], ['#0f766e', '#fde047'], ['#7c3aed', '#f8fafc'], ['#ea580c', '#111827'], ['#0ea5e9', '#1e3a8a']];
  const CORES = { Portugal: ['#B91C1C', '#15803D'] };

  // fundo da tela por competição
  const TEMAS = {
    nl:   { nome: 'NL', fundo: 'radial-gradient(1100px 520px at 0% 0%,rgba(59,130,246,.14),transparent 65%),#f2f5fb', chip: '#2563eb' },
    copa: { nome: 'CM', fundo: 'radial-gradient(1100px 520px at 0% 0%,rgba(234,179,8,.16),transparent 65%),#f7f5ee', chip: '#ca8a04' },
    ca:   { nome: 'CA', fundo: 'radial-gradient(1100px 520px at 0% 0%,rgba(234,179,8,.12),transparent 65%),#f7f4ee', chip: '#a16207' },
    outro:{ nome: 'AM', fundo: '#f3f4f6', chip: '#64748b' }
  };
  const temaDe = nome => { const s = String(nome || ''); if (/Nations/i.test(s)) return TEMAS.nl; if (/Copa Am/i.test(s)) return TEMAS.ca; if (/Copa do Mundo/i.test(s)) return TEMAS.copa; return TEMAS.outro; };

  const st = document.createElement('style');
  st.textContent = `.v32-tabs{display:flex;gap:6px;flex-wrap:wrap;margin:4px 0 12px}
  .v32-tabs button{padding:6px 12px;border-radius:8px;border:1px solid var(--line,#cbd5e1);background:var(--card,#fff);color:var(--ink,#0f172a);font-weight:700;font-size:.82rem;cursor:pointer}
  .v32-tabs button.on{background:var(--ink,#0f172a);color:#fff;border-color:transparent}
  .v32-row.on{outline:2px solid var(--ok-tx,#16a34a);outline-offset:-2px}
  .sel-tat{display:grid;gap:14px;grid-template-columns:minmax(0,1fr);align-items:start}
  .sel-tat-l,.sel-tat-r{display:flex;flex-direction:column;gap:14px;min-width:0}
  @media (min-width:1100px){.sel-tat{grid-template-columns:minmax(340px,1.05fr) minmax(0,1.2fr) 300px}}
  body[data-sel-tela="1"] .sel48-copa{display:none !important}
  .sel-er{display:grid !important;grid-template-columns:minmax(0,1fr) 46px 64px 36px 40px !important;gap:8px !important;align-items:center}
  .sel-eh{display:grid;grid-template-columns:minmax(0,1fr) 46px 64px 36px 40px;gap:8px;font-size:.66rem;font-weight:800;color:#64748b;padding:0 8px 4px}
  .sel-col2{display:grid;grid-template-columns:minmax(0,1fr);gap:16px;align-items:start}
  .sel-col3{display:grid;grid-template-columns:minmax(0,1fr);gap:16px;margin-bottom:14px}
  @media (min-width:1000px){.sel-col3{grid-template-columns:repeat(3,minmax(0,1fr))}}
  .sel-solo{display:grid;gap:12px;min-width:0;width:100%}
  .sel-aviso{background:#fff;border-left:3.5px solid #b45309;border-radius:12px;padding:12px 16px;box-shadow:0 1px 3px rgba(0,0,0,.06);font-size:.85rem}
  .sel-hdr{display:flex;flex-direction:column;gap:2px;padding:4px 2px}
  .sel-hdr b{font-family:var(--fonte);font-size:1.25rem;font-weight:900;text-transform:uppercase;letter-spacing:.02em}
  .sel-hdr small{color:#64748b;font-size:.8rem}
  .sel-box{background:#fff;border-radius:14px;padding:16px 18px;box-shadow:0 1px 3px rgba(0,0,0,.06);min-width:0}
  .sel-box h5{margin:0 0 10px;font-family:var(--fonte);font-size:.8rem;font-weight:900;letter-spacing:.08em;text-transform:uppercase;color:#0f172a}
  .sel-estilos{display:grid;grid-template-columns:repeat(auto-fill,minmax(190px,1fr));gap:10px}
  .sel-est{background:#f1f5f9;border:1px solid #e2e8f0;border-radius:12px;padding:12px;display:flex;flex-direction:column;gap:6px}
  .sel-est b{font-size:.85rem}
  .sel-est small{color:#475569;font-size:.74rem;line-height:1.35}
  .sel-grid4{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:12px}
  .sel-grid2{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px}
  @media (max-width:820px){.sel-grid2{grid-template-columns:minmax(0,1fr)}}
  .sel-solo{padding:14px 0 0}
  .sel-solo > .sel-hdr{margin-top:12px}
  .sel-bloco{background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:10px;min-width:0}
  .sel-bloco h5{font-size:.72rem;margin-bottom:8px}
  .sel-chips{display:flex;flex-wrap:wrap;gap:6px}
  .sel-chip{font-size:.72rem;font-weight:800;padding:6px 10px;border-radius:999px;background:#fff;border:1px solid #cbd5e1;color:#475569}
  .sel-chip.on{background:#0f172a;border-color:#0f172a;color:#fff}
  .sel-txt{width:100%;min-height:90px;border:1px solid #cbd5e1;border-radius:10px;padding:10px;font:inherit;background:#f8fafc;resize:none}
  .sel-rodape{display:flex;justify-content:space-between;align-items:center;margin-top:8px;gap:8px}
  .sel-btn{background:#0f172a;color:#fff;border:0;border-radius:10px;padding:8px 14px;font-weight:800;opacity:.5}
  .sel-lbl{display:flex;flex-direction:column;gap:4px}
  .sel-lbl small{font-weight:800;font-size:.7rem;text-transform:uppercase;color:#475569}
  .sel-sel{width:100%;padding:8px;border-radius:8px;border:1px solid #cbd5e1;background:#fff;font:inherit}
  .sel-cob{display:grid;grid-template-columns:minmax(0,1fr) minmax(200px,340px);gap:12px;align-items:center;padding:8px 0;border-bottom:1px solid #f1f5f9;font-size:.85rem}
  .sel-dupla{display:flex;justify-content:space-between;align-items:center;padding:10px 0;border-bottom:1px solid #f1f5f9}
  .sel-dupla small{display:block;color:#64748b;font-size:.74rem}
  .sel-tag{font-size:.66rem;font-weight:900;padding:4px 8px;border-radius:6px;background:#e2e8f0;color:#475569;text-transform:uppercase}
  .sel-lr{display:flex;justify-content:space-between;align-items:center;padding:8px 0;border-bottom:1px solid #f1f5f9;font-size:.85rem}
  .sel-lr small{color:#64748b}
  .sel-solo .v32-box{min-width:0}
  .sel-solo .seg{display:grid;grid-template-columns:repeat(auto-fit,minmax(120px,1fr));gap:6px}
  .sel-solo .seg button{min-width:0;white-space:normal;padding:9px 8px;opacity:1}
  .sel-solo .seg button.on{opacity:1}
  @media (min-width:1000px){.sel-col2{grid-template-columns:minmax(0,1fr) minmax(0,1fr)}}
  .sel-stats{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;margin:14px 0}
  .sel-stats>div{background:var(--card,#fff);border-radius:14px;padding:14px;text-align:center;border:1px solid var(--line,#e5e7eb)}
  .sel-stats b{display:block;font:700 1.8rem/1 var(--fonte);color:var(--ink)}
  .sel-stats span{font-size:.72rem;color:var(--tx3);text-transform:uppercase;letter-spacing:.06em}`;
  document.head.appendChild(st);

  const abbr = p => String(p).normalize('NFD').replace(/[̀-ͯ]/g, '').slice(0, 3).toUpperCase();
  function timeSel(pais){
    const h = [...String(pais)].reduce((a, c) => a + c.charCodeAt(0), 0);
    const c = CORES[pais] || PAL[h % PAL.length];
    return { id: 900 + (h % 90), name: pais, short: abbr(pais), c1: c[0], c2: c[1] };
  }
  const advDe = (j, pais) => (j.a === pais ? j.b : j.a);
  const resDe = (j, pais) => { const eu = j.a === pais; const gp = eu ? j.ga : j.gb, gc = eu ? j.gb : j.ga; return gp > gc ? 'V' : gp < gc ? 'D' : 'E'; };
  const dataC = d => (DD().dataCurta ? DD().dataCurta(d) : '');
  const vazio = t => `<div class="v32-row"><span class="v32-dot" style="background:var(--tx4)"></span><b style="color:var(--tx3);font-weight:500">${t}</b></div>`;

  function ctx(){
    const E = F.estado(), pais = E.tecnico; if (!pais) return null;
    const todos = DD().competicoesDe ? DD().competicoesDe(pais) : [];
    const proxComp = todos.find(x => x.ga == null) || null;
    const copa = DD().copaDaSelecao ? DD().copaDaSelecao(pais) : null;
    const plantel = F.squad(pais).ids.map(id => F.resolver(id, pais)).filter(Boolean).map(x => x.p);
    const xiIds = window.FOOTVR_SEL_TITULARES ? window.FOOTVR_SEL_TITULARES(pais) : [];
    const xiP = xiIds.map(id => plantel.find(p => p.id === id)).filter(Boolean);
    const banco = plantel.filter(p => !xiIds.includes(p.id)).sort((a, b) => (b.ovr || 0) - (a.ovr || 0));
    const pl = window.FOOTVR_SEL_PLANO ? window.FOOTVR_SEL_PLANO(pais) : { form: '4-3-3', post: 'equilibrada' };
    return { pais, tec: S.tecnico || '', todos, proxComp, copa, plantel, xiP, banco, pl };
  }
  const compAtual = c => c.copa ? c.copa.nome : (c.proxComp ? c.proxComp.comp : (c.todos.length ? c.todos[c.todos.length - 1].comp : ''));

  /* ---------------- INÍCIO (mesmo layout do Início do clube) ---------------- */
  function inicioHtml(c){
    const { pais, tec, todos, proxComp, copa, plantel, xiP } = c;
    const advX = proxComp ? advDe(proxComp, pais) : null;
    const casa = !proxComp || proxComp.a === pais;
    const hT = casa ? pais : advX, aT = casa ? advX : pais;
    const pendJogo = proxComp && window.jogoSelecaoBloqueando && window.jogoSelecaoBloqueando();
    const hora = new Date().getHours(), oi = hora < 12 ? 'Bom dia' : hora < 18 ? 'Boa tarde' : 'Boa noite';
    const nome = String(tec).split(' ')[0] || 'treinador';

    const saud = `<div class="v32-hello"><h1>${oi}, ${esc(nome)}.</h1><p>${proxComp ? `${esc(proxComp.comp)} contra ${esc(advX)} é o próximo compromisso.` : 'Sem jogos marcados por enquanto.'}</p></div>`;

    const jogarBtn = pendJogo ? `<button type="button" class="v32-tv-btn" data-sj="jogar-vivo">⚽ Jogar partida</button>` : '';
    const hero = proxComp ? `<section class="v32-tv" style="--cor-h:${timeSel(hT).c1};--cor-a:${timeSel(aT).c1}">
      <div class="v32-tv-in">
        <div class="v32-tv-t">${F.bandeira(hT, 96)}<div><span>Mandante</span><b>${esc(hT)}</b></div></div>
        <div class="v32-tv-bug"><span class="c">${esc(proxComp.comp)}</span><span class="hr">VS</span><span class="d">${esc(dataC(proxComp.data))}${proxComp.fase && DD().NOME_FASE ? ' · ' + esc(DD().NOME_FASE[proxComp.fase] || '') : ''}</span></div>
        <div class="v32-tv-t r"><div><span>Visitante</span><b>${esc(aT)}</b></div>${F.bandeira(aT, 96)}</div>
      </div>
      <div class="v32-tv-pe"><small>Força ${F.forcaSelecao(pais).toFixed(1)} x ${F.forcaSelecao(aT).toFixed(1)}</small>${jogarBtn}<button type="button" class="v32-tv-btn" data-sv="aba" data-v="tatica">Escalar time</button></div>
    </section>` : `<section class="v32-box"><h4>Sem jogo marcado</h4>${vazio('Aguarde a próxima data de convocação')}</section>`;

    const tam = F.squad(pais).n || 26;
    const pct = Math.min(100, Math.round(plantel.length / tam * 100));
    const confirmada = !proxComp || !F.convocConfirmada || F.convocConfirmada(pais, proxComp);
    const b1 = `<div class="v32-box"><h4>Convocação</h4><div class="v32-big">${plantel.length}/${tam}</div><div class="v32-muted">jogadores convocados</div>
      <div class="v32-ring" style="--p:${pct};--cor:var(--ok-tx)"><span>${pct}</span></div>
      <button type="button" class="v32-link" data-sv="aba" data-v="conv">Gerenciar convocação ›</button></div>`;
    const it = [];
    if (xiP.length < 11) it.push(['var(--bad-tx)', `Faltam ${11 - xiP.length} titular(es) na escalação`, 'data-sv="aba" data-v="tatica"']);
    const les = plantel.filter(p => (p.lesao || 0) > 0).length;
    if (les) it.push(['var(--bad-tx)', `${les} lesionado(s)`, 'data-sv="aba" data-v="tatica"']);
    if (proxComp && !confirmada) it.push(['var(--warn-tx)', 'Confirmar convocação', 'data-sv="aba" data-v="conv"']);
    if (pendJogo) it.push(['var(--ok-tx)', 'Dia de jogo da seleção', 'data-sj="jogar-vivo"']);
    const b2 = `<div class="v32-box"><h4>Atenção hoje</h4>${it.length ? it.slice(0, 5).map(([cor, txt, attr]) =>
      `<button type="button" class="v32-row v32-row-btn" ${attr}><span class="v32-dot" style="background:${cor}"></span><b>${txt}</b><span class="v32-seta">›</span></button>`).join('')
      : `<div class="v32-row"><span class="v32-dot" style="background:var(--ok-tx)"></span><b>Tudo pronto para o jogo</b></div>`}</div>`;
    const forma = plantel.filter(p => !((p.lesao || 0) > 0)).sort((a, b) => (b.ovr || 0) - (a.ovr || 0)).slice(0, 5);
    const b3 = `<div class="v32-box"><h4>Em forma</h4>${forma.map(p => `<div class="v32-row">
      <span class="v32-av">${p.ovr}</span><b>${esc(p.name)}</b><div class="v32-bar v32-bar-s"><i style="width:${Math.round(p.energy != null ? p.energy : 90)}%;background:var(--ok-tx)"></i></div></div>`).join('') || vazio('Sem jogadores')}</div>`;
    const bento = `<section class="v32-bento v32-bento3">${b1}${b2}${b3}</section>`;

    const ult = todos.filter(j => j.ga != null).slice(-5).map(j => resDe(j, pais));
    const esq = `<div class="v32-box v32-lclube">
        <div class="v32-lc-top">${F.bandeira(pais, 52)}<div><b>${esc(pais)}</b><small>Técnico: ${esc(tec)}</small></div></div>
        <div class="v32-lr"><span>Últimos jogos</span><span class="v32-forma">${ult.length ? ult.map(k => `<i class="${k}">${k}</i>`).join('') : '<small>sem jogos</small>'}</span></div>
        <div class="v32-lr"><span>Força do time</span><b>${F.forcaSelecao(pais).toFixed(1)}</b></div>
        <div class="v32-lr"><span>Convocados</span><b>${plantel.length}</b></div>
      </div>
      <div class="v32-box"><h4>Agenda</h4>${todos.filter(x => x.ga == null).slice(0, 5).map(j =>
        `<div class="v32-row"><em>${esc(dataC(j.data))}</em><b>vs ${esc(advDe(j, pais))}</b><small>${esc(j.comp)}</small></div>`).join('') || vazio('Nenhum jogo marcado')}</div>
      <div class="v32-box"><h4>Lesões e suspensões</h4>${plantel.filter(p => (p.lesao || 0) > 0).map(p =>
        `<div class="v32-row"><span class="v32-dot" style="background:var(--bad-tx)"></span><b>${esc(p.name)}</b><em>${p.lesao} d</em></div>`).join('') || vazio('Ninguém lesionado')}</div>`;

    const noticias = todos.filter(j => j.ga != null).slice(-4).reverse().map(j =>
      `<div class="v32-row"><b>${esc(j.a)} ${j.ga} x ${j.gb} ${esc(j.b)}</b><small>${esc(j.comp)} · ${resDe(j, pais)}</small></div>`).join('') || vazio('Nenhum jogo disputado ainda');
    const gols = (copa && copa.art) || {};
    const art = plantel.map(p => ({ p, g: gols[p.id] || 0 })).filter(x => x.g > 0).sort((a, b) => b.g - a.g).slice(0, 5)
      .map(x => `<div class="v32-row"><span class="v32-av">${x.g}</span><b>${esc(x.p.name)}</b></div>`).join('') || vazio('Sem gols ainda');
    const cls = DD().classificacao && copa ? DD().classificacao(copa, pais) : null;
    const tab = cls ? cls.lista.slice(0, 4).map((l, i) => `<div class="v32-row ${l.t === pais ? 'eu' : ''}"><em>${i + 1}</em><b>${esc(l.t)}</b><em>${l.pts}</em></div>`).join('') : vazio('Aparece quando a Copa começar');
    const dir = `<div class="v32-box"><h4>Notícias e rumores</h4>${noticias}</div>
      <div class="v32-box"><h4>Artilharia do time</h4>${art}</div>
      <div class="v32-box"><h4>${cls ? 'Grupo ' + esc(cls.nome) : 'Classificação'}</h4>${tab}</div>`;

    const hubAbas = [['visao', 'Visão geral'], ['prox', 'Próxima partida'], ['est', 'Estatísticas do elenco'], ['rum', 'Rumores & bastidores']];
    const subnav = `<div class="v32-subnav"><div class="fm-subnav-tabs">${hubAbas.map(([k, n]) => `<button type="button" class="fm-tab ${(UI.hub || 'visao') === k ? 'active' : ''}" data-sv="hub" data-v="${k}">${n}</button>`).join('')}</div></div>`;
    const aba = UI.hub || 'visao';
    const centro = aba === 'visao' ? `${saud}${hero}${bento}`
      : aba === 'prox' ? `${hero}${boxAgendaSel(c)}`
      : aba === 'est' ? boxPlantelSel(c)
      : boxNoticiasSel(c, true);
    const feitosC = todos.filter(j => j.ga != null);
    const vC = feitosC.filter(j => resDe(j, pais) === 'V').length, eC = feitosC.filter(j => resDe(j, pais) === 'E').length, dC = feitosC.filter(j => resDe(j, pais) === 'D').length;
    const aprov = feitosC.length ? Math.round(100 * (vC * 3 + eC) / (feitosC.length * 3)) : 0;
    const campanha = `<div class="v32-box" style="margin-top:12px;display:flex;gap:14px;align-items:center;flex-wrap:wrap;padding:10px 14px">
      <b style="color:#dc2626;letter-spacing:.04em">CAMPANHA ATUAL:</b><span>${feitosC.length} jogos</span><span style="color:#16a34a;font-weight:700">${vC} vitórias</span>
      <span style="color:#d97706;font-weight:700">${eC} empates</span><span style="color:#dc2626;font-weight:700">${dC} derrotas</span>
      <span>Aproveitamento: <b>${aprov}%</b></span></div>`;
    return `<div class="v32-hubw"><aside class="v32-lado">${ladoEsqSel(c)}</aside>
      <div class="v32-hub">${window.painelAoVivoSel ? window.painelAoVivoSel() : ''}${subnav}${centro}${campanha}</div>
      <aside class="v32-lado">${ladoDirSel(c)}</aside></div>`;
  }

  /* ---------- colunas do Início: mesmas caixas do clube (cores, pílulas e ícones) ---------- */
  const corComp = nome => {
    const t = String(nome || '').toLowerCase();
    if (/nations/.test(t)) return 'background:#dbeafe;color:#1e40af;border:1px solid #60a5fa';
    if (/copa do mundo/.test(t)) return 'background:#fef3c7;color:#92400e;border:1px solid #f59e0b';
    if (/copa am/.test(t)) return 'background:#dcfce7;color:#15803d;border:1px solid #4ade80';
    return 'background:#f3e8ff;color:#6d28d9;border:1px solid #c084fc';
  };
  function ladoEsqSel(c){
    const { pais, tec, todos, plantel } = c;
    const ult = todos.filter(j => j.ga != null).slice(-5).map(j => resDe(j, pais));
    const clube = `<div class="v32-box v32-lclube">
      <div class="v32-lc-top">${F.bandeira(pais, 52)}<div><b>${esc(pais)}</b><small>Seleção · força ${F.forcaSelecao(pais).toFixed(1)}</small></div></div>
      <div class="v32-lr"><span>Últimos jogos</span><span class="v32-forma">${ult.length ? ult.map(k => `<i class="${k}">${k}</i>`).join('') : '<small>sem jogos</small>'}</span></div>
      <div class="v32-lr"><span>Técnico</span><b>${esc(tec || '-')}</b></div>
      <div class="v32-lr"><span>Convocados</span><b>${plantel.length}</b></div>
    </div>`;
    return clube + boxAgendaSel(c) + boxDMSel(c);
  }
  function ladoDirSel(c){ return boxNoticiasSel(c) + boxArtSel(c) + boxGrupoSel(c); }
  function boxAgendaSel(c){
    const { pais, todos } = c;
    const it = todos.filter(j => j.ga == null).slice(0, 6).map(j => {
      const casa = j.a === pais, adv = advDe(j, pais);
      const badge = casa
        ? '<span style="background:#16a34a;color:#fff;font-size:.62rem;font-weight:900;padding:2px 6px;border-radius:6px;letter-spacing:.03em;flex-shrink:0">🏠 CASA</span>'
        : '<span style="background:#ea580c;color:#fff;font-size:.62rem;font-weight:900;padding:2px 6px;border-radius:6px;letter-spacing:.03em;flex-shrink:0">✈️ FORA</span>';
      return `<div class="v32-row" style="padding:7px 8px;border-radius:10px;background:${casa ? '#f0fdf4' : '#fff7ed'};border:1px solid ${casa ? '#bbf7d0' : '#fed7aa'};margin-bottom:5px;gap:6px">
        <em class="v32-dt" style="font-weight:800;color:#475569;min-width:34px !important">${esc(dataC(j.data))}</em>${badge}
        ${F.bandeira(adv, 18)}<b style="font-size:.78rem;color:#0f172a;flex:1;min-width:0;line-height:1.15" title="${esc(adv)}">${esc(adv)}</b>
        <small style="${corComp(j.comp)};font-size:.62rem;font-weight:800;padding:2px 7px;border-radius:999px;max-width:120px;line-height:1.1;text-align:center">${esc(j.comp)}</small></div>`;
    }).join('');
    return `<div class="v32-box"><h4>Agenda</h4>${it || vazio('Sem jogos marcados')}<button type="button" class="v32-link" data-sv="aba" data-v="calendario">Ver calendário ›</button></div>`;
  }
  function boxDMSel(c){
    const l = c.plantel.filter(p => (p.lesao || 0) > 0).sort((a, b) => b.lesao - a.lesao)
      .map(p => `<div class="v32-row"><span>🩹</span><b>${esc(p.name)}</b><small style="color:var(--bad-tx);font-weight:700">${p.lesao} ${p.lesao > 1 ? 'jogos' : 'jogo'}</small></div>`);
    return `<div class="v32-box"><h4>Lesões e suspensões</h4>${l.join('') || vazio('Elenco todo disponível')}</div>`;
  }
  function boxNoticiasSel(c, inteira){
    const { pais, todos } = c;
    const lista = todos.filter(j => j.ga != null).slice(-(inteira ? 12 : 4)).reverse();
    const cards = lista.map(j => {
      const r = resDe(j, pais);
      const [ic, cor, bg, tag] = r === 'D' ? ['🚨', '#dc2626', '#fef2f2', 'ALERTA'] : r === 'V' ? ['⚽', '#16a34a', '#f0fdf4', 'CLUBE'] : ['🤝', '#64748b', '#f8fafc', 'EMPATE'];
      return `<div class="v32-row" style="background:${bg};border:1px solid ${cor}26;border-left:3.5px solid ${cor};border-radius:10px;padding:8px 10px;margin:0 0 6px;align-items:flex-start;gap:8px">
        <span style="font-size:1rem;line-height:1.2;flex-shrink:0">${ic}</span>
        <div style="flex:1;min-width:0"><div style="display:flex;justify-content:space-between;gap:6px;margin-bottom:2px">
          <span style="font-size:.6rem;font-weight:900;color:${cor};letter-spacing:.06em">${tag}</span><em style="font-size:.66rem;color:#64748b;font-weight:700">${esc(j.comp)}</em></div>
          <b style="font-size:.78rem;line-height:1.35;color:#0f172a">${esc(j.a)} ${j.ga} x ${j.gb} ${esc(j.b)}</b></div></div>`;
    }).join('');
    return inteira ? `<div class="v32-box"><h4>Rumores & bastidores</h4>${cards || vazio('Nenhum jogo disputado ainda')}</div>`
      : `<div class="v32-box"><h4>Notícias e rumores</h4>${cards || vazio('Nenhum jogo disputado ainda')}</div>`;
  }
  function boxArtSel(c){
    const gols = (c.copa && c.copa.art) || {};
    const ps = c.plantel.map(p => ({ p, g: gols[p.id] || 0 })).filter(x => x.g > 0).sort((a, b) => b.g - a.g).slice(0, 5);
    const med = ['🥇', '🥈', '🥉'];
    return `<div class="v32-box"><h4>Artilharia do time</h4>${ps.map((x, i) => `<div class="v32-row" style="padding:7px 8px;border-radius:10px;background:${i === 0 ? '#fffbeb' : '#f8fafc'};border:1px solid ${i === 0 ? '#fde68a' : '#e2e8f0'};margin:0 0 5px;gap:8px">
      ${i < 3 ? `<span style="font-size:1rem;width:22px;text-align:center">${med[i]}</span>` : `<span style="width:20px;height:20px;border-radius:50%;background:#f1f5f9;color:#475569;font-size:.7rem;font-weight:800;display:grid;place-items:center">${i + 1}</span>`}
      <div style="flex:1;min-width:0"><b style="display:block;font-size:.82rem;color:#0f172a;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(x.p.name)}</b><small style="font-size:.68rem;color:#64748b;font-weight:700">${esc(x.p.pos || '')} · OVR ${x.p.ovr}</small></div>
      <span style="background:#dcfce7;color:#15803d;font-size:.72rem;font-weight:900;padding:2px 7px;border-radius:999px">${x.g} ⚽</span></div>`).join('') || vazio('Sem gols ainda')}</div>`;
  }
  function boxGrupoSel(c){
    const cls = DD().classificacao && c.copa ? DD().classificacao(c.copa, c.pais) : null;
    const tab = cls ? cls.lista.slice(0, 4).map((l, i) => `<div class="v32-row ${l.t === c.pais ? 'eu' : ''}"><em>${i + 1}</em><b>${esc(l.t)}</b><em>${l.pts}</em></div>`).join('') : vazio('Aparece quando a Copa começar');
    return `<div class="v32-box"><h4>${cls ? 'Grupo ' + esc(cls.nome) : 'Classificação'}</h4>${tab}</div>`;
  }
  function boxPlantelSel(c){
    const rows = c.plantel.slice().sort((a, b) => (b.ovr || 0) - (a.ovr || 0)).map(p => `<div class="v32-row"><span class="v32-av">${p.ovr}</span><b>${esc(p.name)}</b><em>${esc(p.pos || '')}</em></div>`).join('');
    return `<div class="v32-box"><h4>Elenco da seleção · ${c.plantel.length} jogadores</h4>${rows || vazio('Sem jogadores')}</div>`;
  }

  /* ---------------- TÁTICAS (mesma prancheta do clube: .campo + LINHAS_CAMPO) ---------------- */
  function taticaHtml(c){
    const { pais, xiP, banco, pl } = c;
    const elencoRow = p => `<button type="button" class="v32-row v32-row-btn sel-er" data-sj="xi" data-v="${esc(p.id)}" title="Tocar para trocar titular / reserva"><span class="v32-av">${p.ovr}</span><b>${esc(p.name)}</b><em>${esc(p.pos || '')}</em></button>`;
    const esq = `<div class="v32-box"><h4>Titulares · ${xiP.length}/11</h4>${xiP.map(elencoRow).join('') || vazio('Convoque jogadores')}</div>
      <div class="v32-box"><h4>Banco de reservas</h4>${banco.map(elencoRow).join('') || vazio('Ninguém no banco')}</div>`;

    const grupos = { GOL: [], DEF: [], MEI: [], ATA: [] };
    xiP.forEach(p => { if (grupos[GP(p.pos)]) grupos[GP(p.pos)].push(p); });
    const cam = timeSel(pais);
    const marcas = [];
    Object.keys(grupos).forEach(g => grupos[g].forEach((p, i, arr) => {
      const x = (i + 1) * 100 / (arr.length + 1);
      marcas.push(`<button type="button" class="ponto-sel" data-sj="xi" data-v="${esc(p.id)}" title="${esc(p.name)} · ${esc(p.pos || '')} · OVR ${p.ovr} (toque para tirar do time)" style="position:absolute;left:${x}%;top:${ROW_Y[g]}%;transform:translate(-50%,-50%);background:none;border:0;cursor:pointer;text-align:center;padding:0">${camisa(cam, p.num || '', 40)}<div style="background:rgba(15,23,42,.85);color:#fff;font-size:11px;font-weight:800;border-radius:5px;padding:2px 6px;margin-top:2px;white-space:nowrap">${esc(String(p.name).split(' ').slice(-1)[0])} <span style="color:#fde047">${p.ovr}</span></div></button>`);
    }));
    const campo = `<div class="campo">${LINHAS_CAMPO}${marcas.join('')}</div>`;

    const formacao = `<div class="v32-box"><h4>Formação</h4><div class="v32-tabs">${FORM_OPC.map(f =>
      `<button type="button" class="${pl.form === f ? 'on' : ''}" data-sj="form" data-v="${f}">${f}</button>`).join('')}</div>
      ${campo}</div>`;

    const dir = `<div class="v32-box"><h4>Estilo de jogo</h4>${POST_OPC.map(([k, n]) =>
        `<button type="button" class="v32-row v32-row-btn ${pl.post === k ? 'on' : ''}" data-sj="post" data-v="${k}"><span class="v32-dot" style="background:${pl.post === k ? 'var(--ok-tx)' : 'var(--tx4)'}"></span><b>${n}</b></button>`).join('')}</div>
      <div class="v32-box"><h4>Escalação</h4><button type="button" class="v32-row v32-row-btn" data-sj="auto"><b>↺ Escalação automática</b></button></div>`;

    const subAbas = [['formacao', 'Formação'], ['instrucoes', 'Instruções'], ['bola', 'Bola parada'], ['duplas', 'Duplas'], ['analise', 'Análise do adversário']];
    const sub = `<div class="v32-subnav"><div class="fm-subnav-tabs">${subAbas.map(([k, n]) => `<button type="button" class="fm-tab ${(UI.tsub || 'formacao') === k ? 'active' : ''}" data-sv="tsub" data-v="${k}">${n}</button>`).join('')}</div></div>`;
    const tsub = UI.tsub || 'formacao';
    const corpo = tsub === 'formacao' ? taticaCompleta(c)
      : abaSomente(c, tsub, subAbas.find(x => x[0] === tsub)[1]);
    const cab = `<div style="margin:4px 0 12px"><div style="font-family:var(--fonte);font-size:38px;font-weight:900;line-height:1;text-transform:uppercase;margin:0;color:#0f172a">Táticas</div><p class="v32-muted" style="margin:4px 0 0;font-size:.8rem">Seleção de ${esc(c.pais)}${compAtual(c) ? ' · ' + esc(compAtual(c)) : ''}</p></div>`;
    return `${cab}${sub}${corpo}`;
  }

  /* ---------- Estilo, Instruções e Bola parada: mesmos controles do clube (gravam no time da seleção, que o motor usa) ---------- */
  const ESTILOS_SEL = [
    { k: 'equilibrado', nome: 'Equilibrado', ico: '⚖️' },
    { k: 'posse', nome: 'Posse de bola', ico: '🔄' },
    { k: 'contra', nome: 'Contra-ataque', ico: '⚡' },
    { k: 'pressao', nome: 'Pressão alta', ico: '🔥' },
    { k: 'longa', nome: 'Bola longa', ico: '🎯' },
    { k: 'pontas', nome: 'Pelas pontas', ico: '↔️' },
    { k: 'retranca', nome: 'Retranca', ico: '🛡️' }
  ];
  const SEG_SEL = [
    ['Linha defensiva', 'linha', [['baixa', 'Baixa'], ['media', 'Média'], ['alta', 'Alta']]],
    ['Mentalidade', 'ment', [['defensiva', 'Defensiva'], ['equilibrada', 'Equilibrada'], ['ofensiva', 'Ofensiva']]],
    ['Defesa sem a bola', 'bloco', [['bloco', 'Subir em bloco'], ['impedimento', 'Armadilha de impedimento']]],
    ['Ritmo', 'ritmo', [['cadenciado', 'Cadenciado'], ['normal', 'Normal'], ['acelerado', 'Acelerado']]]
  ];
  function estiloSel(c){
    const m = window.selProxyTeam(c.pais);
    return `<div class="v32-box"><h4>Estilo de jogo</h4><div class="tatica-v2-estilo-grid">${ESTILOS_SEL.map(s => `<button class="tatica-v2-estilo-btn ${m.tac.estilo === s.k ? 'active' : ''}" data-acao="tac" data-k="estilo" data-v="${s.k}"><span style="font-size:1.05rem">${s.ico}</span><span>${s.nome}</span></button>`).join('')}</div></div>`;
  }
  function instrSel(c){
    const m = window.selProxyTeam(c.pais);
    const seg = ([rot, campo, ops]) => {
      const padrao = ops[1][0];   // mesmo padrão do clube: a opção do meio fica marcada quando ainda não foi escolhida
      return `<div style="display:grid;grid-template-columns:110px 1fr;align-items:center;gap:8px"><span style="font-size:0.8rem;font-weight:700;color:var(--tx2)">${rot}</span><div class="tatica-v2-seg-group">${ops.map(([v, l]) => `<button class="tatica-v2-seg-btn ${((m.tac[campo] === v) || (!m.tac[campo] && v === padrao)) ? 'active' : ''}" data-acao="tac" data-k="${campo}" data-v="${v}">${l}</button>`).join('')}</div></div>`;
    };
    return `<div class="v32-box"><h4>Instruções do time</h4><div style="display:flex;flex-direction:column;gap:10px">${SEG_SEL.map(seg).join('')}</div></div>`;
  }
  function bolaSel(c){
    const m = window.selProxyTeam(c.pais), B = m.bp || {};
    const nome = id => { const p = id && (m.players || []).find(x => String(x.id) === String(id)); return p ? esc(p.name) : 'Automático'; };
    const linhas = [['⚪ Pênalti', nome(m.tac && m.tac.batedor)], ['🎯 Falta direta', nome(B.falta)], ['⛳ Escanteio direito', nome(B.escD)], ['⛳ Escanteio esquerdo', nome(B.escE)]];
    return `<div class="v32-box"><div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px"><h4 style="margin:0">Bola parada</h4><button type="button" class="fm-tab" data-sv="tsub" data-v="bola">Editar ›</button></div>${linhas.map(([n, v]) => `<div class="v32-lr"><span>${n}</span><b>${v}</b></div>`).join('')}</div>`;
  }

  /* ---------- TÁTICA COMPLETA (layout do clube): elenco à esquerda, campo no centro, estilo e instruções à direita ---------- */
  function taticaCompleta(c){
    const { pais, xiP, banco, pl, plantel } = c;
    const aba = UI.tatTab || 'todos';
    const lista = aba === 'titulares' ? xiP : aba === 'banco' ? banco : aba === 'nao' ? [] : plantel.slice().sort((a, b) => (b.ovr || 0) - (a.ovr || 0));
    const POS_COR = { GOL: '#d97706', ZAG: '#2563eb', LAT: '#2563eb', ALA: '#2563eb', VOL: '#059669', MEI: '#059669', ATA: '#dc2626', PONTA: '#dc2626' };
    const cam = timeSel(pais);
    const linha = p => {
      const en = Math.round(p.energy != null ? p.energy : 90), mor = p.morale != null ? p.morale : 70;
      return `<button type="button" class="v32-row v32-row-btn sel-er" data-sj="xi" data-v="${esc(p.id)}" title="Tocar para trocar titular / reserva" style="display:grid;grid-template-columns:minmax(0,1fr) 46px 64px 36px 40px;gap:8px;align-items:center;padding:6px 8px;border-radius:10px;margin-bottom:4px;width:100%;text-align:left">
        <span style="display:flex;gap:8px;align-items:center;min-width:0">${camisa(cam, p.num || '', 22)}<b style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(p.name)}</b></span>
        <span style="background:${POS_COR[p.pos] || '#64748b'};color:#fff;font-size:.66rem;font-weight:900;border-radius:6px;padding:2px 0;text-align:center">${esc(p.pos || '')}</span>
        <span class="v32-bar v32-bar-s"><i style="width:${en}%;background:${en >= 75 ? 'var(--ok-tx)' : en >= 50 ? 'var(--warn-tx)' : 'var(--bad-tx)'}"></i></span>
        <span style="text-align:center">${mor >= 70 ? '🙂' : mor >= 50 ? '😐' : '😠'}</span>
        <span style="background:#ecfdf5;color:#15803d;font-weight:900;border-radius:8px;padding:3px 0;text-align:center">${p.ovr}</span></button>`;
    };
    const tabs = [['todos', `Todos (${plantel.length})`], ['titulares', `Titulares (${xiP.length})`], ['banco', `Banco (${banco.length})`], ['nao', 'Não relacionados (0)']];
    const elenco = `<div class="v32-box"><h4>Elenco</h4>
      <div class="v32-subnav" style="padding:0 0 10px !important"><div class="fm-subnav-tabs" style="gap:6px">${tabs.map(([k, n]) => `<button type="button" class="fm-tab ${aba === k ? 'active' : ''}" data-sv="ttab" data-v="${k}" style="padding:6px 10px;font-size:.72rem">${n}</button>`).join('')}</div></div>
      <div class="sel-eh"><span>JOGADOR</span><span>POS</span><span>ENERGIA</span><span>MORAL</span><span>OVR</span></div>
      ${lista.map(linha).join('') || vazio('Ninguém nesta lista')}</div>`;
    const formas = FORM_OPC.map(f => `<button type="button" class="${pl.form === f ? 'active' : ''} fm-tab" data-sj="form" data-v="${f}">${f}</button>`).join('')
      + `<button type="button" class="fm-tab" data-sj="form" data-v="4-3-3" style="margin-left:auto;color:#dc2626;border:0;background:none">Restaurar padrão</button>`;
    const grupos = { GOL: [], DEF: [], MEI: [], ATA: [] };
    xiP.forEach(p => { if (grupos[GP(p.pos)]) grupos[GP(p.pos)].push(p); });
    const marcas = [];
    Object.keys(grupos).forEach(g => grupos[g].forEach((p, i, arr) => {
      const x = (i + 1) * 100 / (arr.length + 1);
      marcas.push(`<button type="button" class="ponto-sel" data-sj="xi" data-v="${esc(p.id)}" title="${esc(p.name)} · OVR ${p.ovr} (toque para tirar do time)" style="position:absolute;left:${x}%;top:${ROW_Y[g]}%;transform:translate(-50%,-50%);background:none;border:0;cursor:pointer;text-align:center;padding:0">${camisa(cam, p.num || '', 40)}<div style="background:rgba(15,23,42,.85);color:#fff;font-size:11px;font-weight:800;border-radius:5px;padding:2px 6px;margin-top:2px;white-space:nowrap">${esc(String(p.name).split(' ').slice(-1)[0])} <span style="color:#fde047">${p.ovr}</span></div></button>`);
    }));
    const media = arr => arr.length ? Math.round(arr.reduce((s, p) => s + (p.ovr || 0), 0) / arr.length) : 0;
    const forca = [['Defesa', media(grupos.GOL.concat(grupos.DEF)), '#2563eb'], ['Meio-campo', media(grupos.MEI), '#7c3aed'], ['Ataque', media(grupos.ATA), '#dc2626']];
    const centro = `<div class="v32-box"><h4>Formação</h4>
        <div class="v32-tabs" style="margin-bottom:10px">${formas}<span style="margin-left:auto;color:#dc2626;font-weight:700;font-size:.8rem">${pl.form ? '' : ''}</span></div>
        <div class="campo">${LINHAS_CAMPO}${marcas.join('')}</div></div>
      <div class="v32-box" style="margin-top:12px"><h4>Ligações do time</h4>
        <div class="v32-muted" style="margin:2px 0 8px">0/6 · escolha o tipo, clique no jogador e depois no colega</div>
        <div class="v32-tabs" style="margin:0 0 8px">${[['Cobertura', '#2563eb'], ['Tabela', '#eab308'], ['Ultrapassagem', '#7c3aed'], ['Lançamento', '#16a34a']].map(([n, cor]) => `<button type="button" disabled style="opacity:.85;border-color:${cor}"><span style="display:inline-block;width:10px;height:10px;border-radius:50%;background:${cor};margin-right:6px"></span>${n}</button>`).join('')}</div>
        <p class="v32-muted" style="margin:0;font-size:.74rem">Só visualização: as ligações ainda não mudam a partida.</p></div>
      <div class="v32-box" style="margin-top:12px"><h4>Força do time</h4>${forca.map(([n, v, cor]) => `<div class="v32-lr" style="align-items:center"><span style="min-width:90px">${n}</span><div class="v32-bar" style="flex:1"><i style="width:${v}%;background:${cor}"></i></div><b style="min-width:34px;text-align:right">${v}</b></div>`).join('')}</div>`;
    const estilos = [['defensiva', 'Defensiva', '🛡️'], ['equilibrada', 'Equilibrada', '⚖️'], ['ofensiva', 'Ofensiva', '⚡']];
    const outros = ['Posse de bola', 'Contra-ataque', 'Pressão alta', 'Bola longa', 'Pelas pontas', 'Retranca'];
    const estiloHtml = `<div class="v32-box"><h4>Estilo de jogo</h4><div style="display:grid;grid-template-columns:1fr 1fr;gap:6px">
        ${estilos.map(([k, n, ic]) => `<button type="button" class="fm-tab ${pl.post === k ? 'active' : ''}" data-sj="post" data-v="${k}" style="text-align:left">${ic} ${n}</button>`).join('')}
        ${outros.map(n => `<button type="button" disabled class="fm-tab" style="text-align:left;opacity:.85">${n}</button>`).join('')}</div>
        <p class="v32-muted" style="margin:8px 0 0;font-size:.74rem">Equilibrada, defensiva e ofensiva já mudam a partida. Os demais estilos ainda são só visualização.</p></div>`;
    const instr = [['Linha defensiva', ['Baixa', 'Média', 'Alta'], 'Média'], ['Mentalidade', ['Defensiva', 'Equilibrada', 'Ofensiva'], 'Equilibrada'], ['Defesa sem a bola', ['Subir em bloco', 'Armadilha de impedimento'], 'Subir em bloco'], ['Ritmo', ['Cadenciado', 'Normal', 'Acelerado'], 'Normal']]
      .map(([t, ops, sel]) => `<div class="v32-lr" style="flex-direction:column;align-items:stretch;gap:4px"><span>${t}</span><div class="seg" role="group" style="display:flex;flex-wrap:wrap">${ops.map(o => `<button type="button" disabled class="${o === sel ? 'on' : ''}" style="flex:1;opacity:${o === sel ? 1 : .85}">${o}</button>`).join('')}</div></div>`).join('');
    const instrHtml = `<div class="v32-box"><h4>Instruções do time</h4>${instr}<p class="v32-muted" style="margin:6px 0 0;font-size:.74rem">Só visualização por enquanto.</p></div>`;
    const bola = ['Pênalti', 'Falta', 'Escanteio', 'Lateral'].map(n => `<div class="v32-box" style="padding:10px"><h4>${n}</h4><div class="v32-big" style="font-size:.95rem">Automático</div></div>`).join('');
    const bolaHtml = `<div class="v32-box"><h4>Bola parada</h4><div class="v32-bento" style="grid-template-columns:1fr 1fr;gap:6px">${bola}</div></div>`;
    const planosB = `<div class="v32-box" style="margin-bottom:12px"><h4>Planos B</h4><p class="v32-muted" style="margin:0 0 8px">Só visualização: os planos B ainda não mudam a partida.</p>
        <div class="v32-tabs" style="margin:0">${['Se perdermos aos 60’ → tática ofensiva', 'Se empatarmos aos 75’ → recuar e segurar', 'Se ganharmos aos 80’ → recuar e segurar'].map(t => `<button type="button" disabled style="opacity:.85">${t}</button>`).join('')}</div></div>`;
    return `${planosB}<div class="sel-tat"><div class="sel-tat-l">${elenco}</div><div class="sel-tat-c">${centro}</div><div class="sel-tat-r">${estiloSel(c)}${instrSel(c)}${bolaSel(c)}${abaSomente(c, 'analise', 'Análise')}</div></div>`;
  }

  /* ---------- Instruções, Bola parada, Duplas e Análise: só mostram (ainda não mudam a partida) ---------- */
  /* Sub-abas Instruções / Bola parada / Duplas / Análise no layout do clube (só visualização: o motor ainda não usa estas opções) */
  function abaSomente(c, k, titulo){
    const aviso = `<div class="sel-aviso"><b>Só visualização.</b> <span>Estas opções ainda não mudam a partida da seleção.</span></div>`;
    const chips = (ops, sel) => `<div class="sel-chips">${ops.map(o => `<span class="sel-chip ${o === sel ? 'on' : ''}">${o}</span>`).join('')}</div>`;
    const bloco = (t, ops, sel) => `<div class="sel-bloco"><h5>${t}</h5>${chips(ops, sel)}</div>`;
    const cab = (t, s) => `<div class="sel-hdr"><b>${t}</b><small>${s}</small></div>`;
    let corpo = '';
    if (k === 'instrucoes') return `<div class="sel-solo">${estiloSel(c)}${instrSel(c)}</div>`;
    if (k === 'bola') return `<div class="sel-solo"><div id="sel-bp-host"></div></div>`;
    if (k === 'duplas') {
      let d;
      try { d = painelDuplasTatica(); } catch (e) { d = `<div class="sel-box">${vazio('Não foi possível montar as duplas')}</div>`; }
      return `<div class="sel-solo">${d}</div>`;
    }
    if (k === 'instrucoes') {
      const estilos = [
        ['Equilibrado', 'Mistura de jogadas, sem pontos fortes nem fracos claros.'],
        ['Posse de bola', 'Domina o meio e cansa menos. Sofre contra retranca e pressão alta.'],
        ['Contra-ataque', 'Pouca bola, chances perigosas. Pune linha alta e quem se lança ao ataque.'],
        ['Pressão alta', 'Rouba a bola perto do gol rival. Ótimo contra posse, frágil contra bola longa, cansa o elenco.'],
        ['Bola longa', 'Jogo direto. Castiga linha alta e pressão, rende pouco contra linha baixa.'],
        ['Jogo pelas pontas', 'Laterais e pontas decidem. Cruzamentos para furar retrancas.'],
        ['Retranca', 'Fecha os espaços e sai na velocidade. Difícil de vencer, cria pouco.'],
        ['Tiki-Taka (Passe Curto)', 'Posse extrema e triangulações curtas. Desgasta o rival e fura blocos se o meio for técnico.'],
        ['Gegenpressing', 'Pressão pós-perda em 5 segundos no campo rival. Sufocante com fôlego cheio, arriscado se cansar.'],
        ['Transição Vertical', '3 toques até o gol usando velocidade pura nas costas da zaga. Mortal contra linha alta.'],
        ['Funil Central', 'Sobrecarga pelo meio com tabelas curtas e meias infiltrando. Castiga times abertos demais.'],
        ['Catenaccio (Ultrabaixo)', 'Muralha tática compacta na área com contragolpe cirúrgico. Ideal contra gigantes ou com 1 a menos.']
      ];
      corpo = `${cab('INSTRUÇÕES COLETIVAS &amp; MODELO DE JOGO', 'Ajuste fino tático e escrita livre de ordens do treinador para a seleção.')}
        <div class="sel-box"><h5>Estilo de jogo</h5><div class="sel-estilos">${estilos.map(([n, d]) => `<div class="sel-est"><b>${n}</b><small>${d}</small></div>`).join('')}</div></div>
        <div class="sel-box"><h5>Instruções do time</h5><div class="sel-grid4">${bloco('Linha defensiva', ['Baixa', 'Média', 'Alta'], 'Média')}${bloco('Mentalidade', ['Defensiva', 'Equilibrada', 'Ofensiva'], 'Equilibrada')}${bloco('Defesa sem a bola', ['Subir em bloco', 'Armadilha de impedimento'], 'Subir em bloco')}${bloco('Ritmo de jogo', ['Cadenciado', 'Normal', 'Acelerado'], 'Normal')}</div></div>
        <div class="sel-box"><h5>Construção ofensiva &amp; combatividade</h5><div class="sel-grid4">${bloco('Tipo de passe', ['Curto &amp; Apoiado', 'Misto', 'Direto &amp; Longo'], 'Curto &amp; Apoiado')}${bloco('Cruzamentos', ['Primeiro pau', 'Segundo pau', 'Área aberta', 'Rasteiro'], 'Primeiro pau')}${bloco('Intensidade de desarmes', ['Na bola', 'Firme', 'Agressivo (mordida)'], 'Na bola')}${bloco('Foco de ataque', ['Pelo meio', 'Ponta direita', 'Ponta esquerda', 'Ambos os lados'], 'Pelo meio')}</div></div>
        <div class="sel-box"><h5>Caderno de instruções do treinador (escrita livre)</h5><textarea class="sel-txt" disabled placeholder="Digite aqui suas ordens específicas para a partida..."></textarea><div class="sel-rodape"><small>Nenhuma instrução escrita ainda</small><button type="button" class="sel-btn" disabled>Gravar instruções</button></div></div>`;
    } else if (k === 'bola') {
      const cobr = ['Cobrador de pênaltis', 'Falta frontal (perto)', 'Escanteio direita', 'Escanteio esquerda'];
      const sel = c => `<select disabled class="sel-sel"><option>${c}</option></select>`;
      const jogs = c.xiP.map(p => `<option>${esc(p.name)}</option>`).join('');
      corpo = `${cab('BOLAS PARADAS &amp; JOGADAS ENSAIADAS', 'Defina os cobradores oficiais e a rotina de escanteio.')}
        <div class="sel-box"><h5>Bola parada</h5><div class="sel-grid4">${['Pênalti', 'Falta direta', 'Escanteio direito', 'Escanteio esquerdo'].map(n => `<label class="sel-lbl"><small>${n}</small>${sel('Automático')}</label>`).join('')}</div></div>
        <div class="sel-box"><h5>Cobradores oficiais</h5>${cobr.map(n => `<div class="sel-cob"><span>${n}</span><select disabled class="sel-sel"><option>-- Em branco (escolha o cobrador) --</option>${jogs}</select></div>`).join('')}</div>`;
    } else if (k === 'duplas') {
      const pares = [['Zaga', ['ZAG', 'LAT']], ['Meio', ['VOL', 'MEI', 'MC']], ['Ataque', ['ATA', 'PE', 'PD']]];
      const linhas = pares.map(([nome, poss]) => {
        const ps = c.xiP.filter(p => poss.includes(p.pos)).slice(0, 2);
        return ps.length < 2 ? '' : `<div class="sel-dupla"><div><b>${esc(ps[0].name)} + ${esc(ps[1].name)}</b><small>${nome}</small></div><span class="sel-tag">Nenhum</span></div>`;
      }).join('') || '<p class="sel-vazio">Escale dois jogadores da mesma posição para formar uma dupla.</p>';
      corpo = `${cab('DUPLAS DO TIME', 'Dupla entrosada = mais bônus quando estiverem juntos (efeito ainda não aplicado nesta versão).')}
        <div class="sel-box">${linhas}</div>`;
    } else if (k === 'analise') {
      const prox = c.proxComp ? advDe(c.proxComp, c.pais) : null;
      if (!prox) { corpo = `<div class="sel-box">${vazio('Sem próximo jogo marcado')}</div>`; }
      else {
        const fa = F.forcaSelecao(prox), fp = F.forcaSelecao(c.pais);
        const amea = ((F.squad(prox) || {}).ids || []).map(id => { const r = F.resolver(id, prox); return r && r.p; }).filter(Boolean).sort((a, b) => (b.ovr || 0) - (a.ovr || 0)).slice(0, 4);
        corpo = `${cab('ANÁLISE DO ADVERSÁRIO · PRÓXIMO RIVAL', esc(prox))}
          <div class="sel-grid2">
            <div class="sel-box"><h5>Força</h5>
              <div class="sel-lr"><span>Força do adversário</span><b>${fa.toFixed(1)}</b></div>
              <div class="sel-lr"><span>Força de ${esc(c.pais)}</span><b>${fp.toFixed(1)}</b></div>
              <div class="v32-bar" style="margin-top:10px"><i style="width:${Math.round(100 * fp / Math.max(1, fp + fa))}%;background:var(--ok-tx)"></i></div></div>
            <div class="sel-box"><h5>Principais ameaças do rival</h5>${amea.map(p => `<div class="sel-lr"><span>${esc(p.name)} <small>(${esc(p.pos || '')})</small></span><b>OVR ${p.ovr}</b></div>`).join('') || '<p class="sel-vazio">Sem dados do elenco rival</p>'}</div>
          </div>`;
      }
    }
    return `<div class="sel-solo">${corpo}</div>`;
  }
  function abaSomenteAntiga(c, k, titulo){
    const aviso = `<div class="v32-box" style="border-left:3.5px solid var(--warn-tx);margin-bottom:12px"><b>Só visualização.</b> <span class="v32-muted">Estas opções ainda não mudam a partida da seleção.</span></div>`;
    const dis = (lbl, on) => `<button type="button" disabled class="${on ? 'on' : ''}" style="opacity:${on ? 1 : .85}">${lbl}</button>`;
    let corpo = '';
    if (k === 'instrucoes') {
      const grupo = (t, ops, sel) => `<div class="v32-box" style="margin-bottom:12px"><h4>${t}</h4><div class="seg" role="group">${ops.map(o => dis(o, o === sel)).join('')}</div></div>`;
      corpo = grupo('Linha defensiva', ['Baixa', 'Média', 'Alta'], 'Média')
        + grupo('Mentalidade', ['Defensiva', 'Equilibrada', 'Ofensiva'], 'Equilibrada')
        + grupo('Defesa sem a bola', ['Subir em bloco', 'Armadilha de impedimento'], 'Subir em bloco')
        + grupo('Ritmo', ['Cadenciado', 'Normal', 'Acelerado'], 'Normal');
    } else if (k === 'bola') {
      const cartas = [['Pênalti', 'Automático'], ['Falta', 'Automático'], ['Escanteio', 'Automático'], ['Lateral', 'Automático']];
      corpo = `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:12px">${cartas.map(([n, v]) => `<div class="v32-box"><h4>${n}</h4><div class="v32-big" style="font-size:1.1rem">${v}</div><div class="v32-muted">Quem cobra: a definir</div></div>`).join('')}</div>`;
    } else if (k === 'duplas') {
      const top = c.plantel.slice().sort((a, b) => (b.ovr || 0) - (a.ovr || 0)).slice(0, 6);
      corpo = `<div class="v32-box"><h4>Duplas de jogadores</h4>${top.map(p => `<div class="v32-row"><span class="v32-av">${p.ovr}</span><b>${esc(p.name)}</b><em>${esc(p.pos || '')}</em></div>`).join('') || vazio('Sem jogadores')}<div class="v32-muted" style="margin-top:8px">Nenhuma dupla definida ainda.</div></div>`;
    } else if (k === 'analise') {
      const prox = c.proxComp ? advDe(c.proxComp, c.pais) : null;
      const fa = prox ? F.forcaSelecao(prox) : 0, fp = F.forcaSelecao(c.pais);
      corpo = prox ? `<div class="v32-box"><h4>Adversário: ${esc(prox)}</h4>
        <div class="v32-lr"><span>Força do adversário</span><b>${fa.toFixed(1)}</b></div>
        <div class="v32-lr"><span>Força de Portugal</span><b>${fp.toFixed(1)}</b></div>
        <div class="v32-bar" style="margin-top:10px"><i style="width:${Math.round(100 * fp / Math.max(1, fp + fa))}%;background:var(--ok-tx)"></i></div></div>`
        : `<div class="v32-box"><h4>Análise do adversário</h4>${vazio('Sem próximo jogo marcado')}</div>`;
    }
    return `<div class="sel-solo">${corpo}</div>`;
  }

  /* ---------------- JOGOS: calendário e competição atual (lista do clube: .cal-lista) ---------------- */
  function linhaJogo(c){
    return j => {
      const feito = j.ga != null;
      const status = feito ? 'cal-pass' : (c.proxComp === j ? 'cal-prox' : 'cal-fut');
      const partes = String(dataC(j.data)).split('/');
      const casa = j.a === c.pais, adv = advDe(j, c.pais);
      const pill = casa
        ? '<span style="background:#16a34a;color:#fff;font-size:.62rem;font-weight:900;padding:2px 6px;border-radius:6px">EM CASA</span>'
        : '<span style="background:#ea580c;color:#fff;font-size:.62rem;font-weight:900;padding:2px 6px;border-radius:6px">FORA</span>';
      const r = feito ? resDe(j, c.pais) : '';
      const placar = feito ? `${esc(j.a)} ${j.ga} x ${j.gb} ${esc(j.b)}` : '';
      const res = feito
        ? `<button type="button" data-acao="sel-resumo" data-key="${esc([j.data, j.a, j.b].join('|'))}" class="cal-res-badge status-${r === 'V' ? 'v' : r === 'D' ? 'd' : 'e'}" style="cursor:pointer;border:0;background:none;padding:0;font:inherit;text-align:left"><span class="cal-res ${r}">${r}</span><b class="num">${placar}</b></button>`
        : (status === 'cal-prox' ? '<span class="pill">Próximo jogo ▶</span>' : '');
      return `<li class="${status}"><span class="cal-data"><b>${esc(partes[0] || '')}</b><small>${esc(partes[1] || '')}</small></span>
        <span class="cal-comp">${esc(j.comp)}<small>${feito ? 'Resultado' : (status === 'cal-prox' ? 'Próximo jogo' : 'Agendado')}</small></span>
        <span class="cal-adv" data-sel-pais="${esc(adv)}">${F.bandeira(adv, 22)}<span>${casa ? 'x' : '@'} ${esc(adv)}</span>${pill}</span>${res}</li>`;
    };
  }
  function calendarioHtml(c){
    const comps = [...new Set(c.todos.map(j => j.comp))];
    const feitos = c.todos.filter(j => j.ga != null);
    const v = feitos.filter(j => resDe(j, c.pais) === 'V').length, e = feitos.filter(j => resDe(j, c.pais) === 'E').length, d = feitos.filter(j => resDe(j, c.pais) === 'D').length;
    const cabeca = `<div class="v32-box" style="margin-bottom:12px"><h4>Calendário da seleção</h4>
      <p class="v32-muted" style="margin:6px 0 0">${feitos.length} jogos disputados: ${v} vitórias, ${e} empates e ${d} derrotas. Restam ${c.todos.length - feitos.length} jogos.</p></div>`;
    return `<div class="v32-content">${cabeca}${comps.map(cp => `<div class="v32-box" style="margin-bottom:12px"><h4>${esc(cp)}</h4>
      <ul class="cal-lista">${c.todos.filter(j => j.comp === cp).map(linhaJogo(c)).join('')}</ul></div>`).join('') || vazio('Nenhum jogo marcado')}</div>`;
  }
  // Competições: mostra a competição que está sendo disputada, com a mesma tela que a seleção já tinha (painel da NL / Copa)
  function competicoesHtml(c){
    return `<div class="v32-content">${compPage2(c)}</div>`;
  }
  // Competições com as mesmas peças da Nations League do clube (sel-hero, sel-box, sel-tl, sel-art, sel-jogo)
  function compPage2(c){
    const t = c.copa;
    if (!t) return vazio('Nenhuma competição em andamento');
    const pais = c.pais, jogos = t.jogos || [];
    const feitos = jogos.filter(j => j.ga != null), pend = jogos.filter(j => j.ga == null);
    const ehNL = /Nations/i.test(t.nome), ehCopa = /Copa do Mundo/i.test(t.nome);
    const cls = ehNL ? 'nl' : ehCopa ? 'copa' : 'ca', ic = ehNL ? '⭐' : '🏆';
    const fase = t.campeao ? 'Encerrada' : (c.proxComp && DD().NOME_FASE ? (DD().NOME_FASE[c.proxComp.fase] || 'Em andamento') : 'Em andamento');
    const flag = p => F.bandeira(p, 18);
    const hero = `<section class="sel-hero ${cls}" style="background:linear-gradient(120deg,#1e3a8a,#0f172a);padding:18px 24px"><div class="sel-hero-l"><div><span>${t.campeao ? 'Encerrada' : 'Em andamento'}</span><b>${esc(t.nome)}</b><em style="font-size:.8rem;color:rgba(255,255,255,.75)">${feitos.length} de ${jogos.length} jogos disputados</em></div></div></section>`;
    const linha = j => `<div class="sel-jogo"><span class="sel-dt">${esc(dataC(j.data))}</span><span class="sel-ta" data-sel-pais="${esc(j.a)}">${esc(j.a)} ${flag(j.a)}</span><b>${j.ga == null ? 'x' : `${j.ga} - ${j.gb}`}</b><span class="sel-tb" data-sel-pais="${esc(j.b)}">${flag(j.b)} ${esc(j.b)}</span></div>`;
    const proximos = `<section class="sel-box"><h4>Próximos jogos</h4>${pend.slice(0, 8).map(linha).join('') || '<p class="sel-vazio">Nenhum jogo pendente</p>'}</section>`;
    const resultados = `<section class="sel-box"><h4>Resultados</h4>${feitos.slice().reverse().slice(0, 12).map(linha).join('') || '<p class="sel-vazio">Nenhum jogo disputado ainda</p>'}</section>`;
    const top = (obj, f, n) => Object.entries(obj || {}).map(([id, v]) => ({ id, v: f(v) })).filter(x => x.v > 0).sort((a, b) => b.v - a.v).slice(0, n);
    const nome = id => F.nomeJogador(id, (t.artPais && t.artPais[id]) || pais);
    const pb = id => (t.artPais && t.artPais[id]) || pais;
    const lista = (rot, arr, rotulo) => `<section class="sel-box"><h4>${rot}</h4>${arr.map((x, i) => `<div class="sel-art" style="${i === 0 ? 'background:#fef9e7;border-radius:8px;' : ''}display:grid;grid-template-columns:18px 18px 1fr auto;gap:8px;align-items:center;padding:8px 10px"><span style="font-weight:700;color:#64748b;font-size:.8rem">${i + 1}</span>${flag(pb(x.id))}<b style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(nome(x.id))}</b><em style="font-style:normal;font-weight:700;color:#0f172a;white-space:nowrap">${rotulo(x)}</em></div>`).join('') || '<p class="sel-vazio">Nenhum registro ainda</p>'}</section>`;
    const art = lista('Artilharia', top(t.art, v => v, 6), x => `${x.v} gol${x.v > 1 ? 's' : ''}`);
    const ast = lista('Assistências', top(t.ast, v => v, 6), x => `${x.v} assist.`);
    const cartArr = top(t.cart, v => (v.a || 0) + (v.v || 0) * 2, 6);
    const cart = lista('Cartões', cartArr, x => `${t.cart[x.id].a || 0} 🟨${t.cart[x.id].v ? ' ' + t.cart[x.id].v + ' 🟥' : ''}`);
    const mata = jogos.filter(j => ['qf', 'qf1', 'qf2', 'sf', '3o', 'fin'].includes(j.fase));
    const mataHtml = mata.length ? `<section class="sel-box" style="margin-bottom:14px"><h4>Mata-mata</h4>${mata.map(linha).join('')}</section>` : '';
    const grupos = Object.keys(t.grupos || {}).map(g => `<section class="sel-box sel-grupo"><h4>Grupo ${esc(g)}</h4>
      <div class="sel-tl sel-tlx cab"><span></span><b>Seleção</b><em>J</em><em>V</em><em>E</em><em>D</em><em>GP</em><em>GC</em><em>SG</em><em>P</em></div>
      ${DD().tabelaGrupo(t, g).map((l, i) => `<div class="sel-tl sel-tlx ${i < 2 ? 'cls' : ''}" data-sel-pais="${esc(l.t)}">${flag(l.t)}<b>${esc(l.t)}</b><em>${l.j}</em><em>${l.v}</em><em>${l.e}</em><em>${l.d}</em><em>${l.gp}</em><em>${l.gc}</em><em>${l.sg > 0 ? '+' : ''}${l.sg}</em><em class="p">${l.pts}</em></div>`).join('')}</section>`).join('');
    return `${hero}<div class="sel-cols" style="margin-bottom:14px">${proximos}${resultados}</div>
      <div class="sel-col3" style="margin-bottom:14px">${art}${ast}${cart}</div>
      ${mataHtml}<div class="sel-grupos">${grupos}</div>`;
  }
  // Página da competição: cada bloco em seu cartão (banner, jogos, artilheiros/assistências/cartões, tabelas)
  function compPage(c){
    const t = c.copa;
    if (!t) return vazio('Nenhuma competição em andamento');
    const pais = c.pais, jogos = t.jogos || [];
    const feitos = jogos.filter(j => j.ga != null), pend = jogos.filter(j => j.ga == null);
    const tema = temaDe(t.nome);
    const grad = tema === TEMAS.nl ? 'linear-gradient(120deg,#16213A,#0C1220)' : tema === TEMAS.copa ? 'linear-gradient(120deg,#1f3d2a,#0b1a12)' : 'linear-gradient(120deg,#2A1F12,#120E08)';
    const flagP = p => F.bandeira(p, 18);
    const nomeDe = id => F.nomeJogador(id, (t.artPais && t.artPais[id]) || pais);
    const paisDe = id => (t.artPais && t.artPais[id]) || pais;
    const banner = `<section style="background:${grad};color:#fff;border-radius:16px;padding:18px 22px;margin-bottom:14px">
      <small style="font-size:.7rem;font-weight:800;letter-spacing:.14em;text-transform:uppercase;opacity:.85">${esc(t.campeao ? 'Encerrada' : 'Em andamento')}</small>
      <h2 style="font:700 2rem/1.05 var(--fonte);margin:6px 0 4px;color:#fff !important">${esc(t.nome)}</h2>
      <p style="margin:0;opacity:.9">${feitos.length} de ${jogos.length} jogos disputados</p></section>`;
    const linhaJ = j => {
      const eu = j.a === pais || j.b === pais, r = j.ga != null && eu ? resDe(j, pais) : '';
      const cor = r === 'V' ? '#16a34a' : r === 'D' ? '#dc2626' : '#94a3b8';
      return `<div class="v32-row" style="gap:10px;padding:9px 10px;border-radius:10px;background:#fff;border:1px solid #e2e8f0;margin:0 0 6px">
        <em style="min-width:46px;font-weight:800;color:#64748b">${esc(dataC(j.data))}</em>
        <span style="flex:1;min-width:0;text-align:right;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(j.a)} ${flagP(j.a)}</span>
        <b style="min-width:52px;text-align:center;background:#f1f5f9;border-radius:8px;padding:3px 8px">${j.ga == null ? 'x' : `${j.ga} - ${j.gb}`}</b>
        <span style="flex:1;min-width:0;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${flagP(j.b)} ${esc(j.b)}</span>
        ${r ? `<i style="font-style:normal;font-weight:900;color:${cor}">${r}</i>` : ''}</div>`;
    };
    const proximos = `<div class="v32-box"><h4>Próximos jogos</h4>${pend.slice(0, 8).map(linhaJ).join('') || vazio('Nenhum jogo pendente')}</div>`;
    const resultados = `<div class="v32-box"><h4>Resultados</h4>${feitos.slice().reverse().slice(0, 12).map(linhaJ).join('') || vazio('Nenhum jogo disputado ainda')}</div>`;
    const top = (obj, f, n) => Object.entries(obj || {}).map(([id, v]) => ({ id, v: f(v) })).filter(x => x.v > 0).sort((a, b) => b.v - a.v).slice(0, n);
    const rank = (lista, rotulo, sufixo) => `<div class="v32-box"><h4>${rotulo}</h4>${lista.map((x, i) => `<div class="v32-row" style="gap:8px;padding:7px 8px;border-radius:10px;background:${i === 0 ? '#fffbeb' : '#f8fafc'};border:1px solid ${i === 0 ? '#fde68a' : '#e2e8f0'};margin:0 0 5px">
        <span style="width:20px;font-weight:900;color:#475569">${i + 1}</span>${flagP(paisDe(x.id))}<b style="flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(nomeDe(x.id))}</b>
        <span style="font-weight:900;color:#0f172a">${x.v}${sufixo}</span></div>`).join('') || vazio('Nenhum registro ainda')}</div>`;
    const artilheiros = rank(top(t.art, v => v, 6), 'Artilheiros', ' gols');
    const assistencias = rank(top(t.ast, v => v, 6), 'Assistências', ' assist.');
    const cartoes = rank(top(t.cart, v => (v.a || 0) + (v.v || 0) * 2, 6).map(x => ({ id: x.id, v: `${(t.cart[x.id].a || 0)}🟨${t.cart[x.id].v ? ' ' + t.cart[x.id].v + '🟥' : ''}` })), 'Cartões', '');
    const mata = jogos.filter(j => ['qf', 'qf1', 'qf2', 'sf', '3o', 'fin'].includes(j.fase));
    const mataHtml = mata.length ? `<div class="v32-box" style="margin-bottom:14px"><h4>Mata-mata</h4>${mata.map(linhaJ).join('')}</div>` : '';
    const grupos = Object.keys(t.grupos || {}).map(g => `<div class="v32-box"><h4>Grupo ${esc(g)}</h4>
      <div class="v32-row" style="font-size:.7rem;color:#64748b;font-weight:800"><span style="flex:1">Seleção</span><span>J</span><span>V</span><span>E</span><span>D</span><span>GP</span><span>GC</span><span>SG</span><span>P</span></div>
      ${DD().tabelaGrupo(t, g).map(l => `<div class="v32-row ${l.t === pais ? 'eu' : ''}" style="font-size:.8rem"><span style="flex:1;display:flex;gap:6px;align-items:center">${flagP(l.t)}<b>${esc(l.t)}</b></span><span>${l.j}</span><span>${l.v}</span><span>${l.e}</span><span>${l.d}</span><span>${l.gp}</span><span>${l.gc}</span><span>${l.sg > 0 ? '+' : ''}${l.sg}</span><b>${l.pts}</b></div>`).join('')}</div>`).join('');
    return `${banner}
      <div class="sel-col2" style="margin-bottom:14px">${proximos}${resultados}</div>
      <div class="sel-col3">${artilheiros}${assistencias}${cartoes}</div>
      ${mataHtml}
      <div class="sel-col3">${grupos}</div>`;
  }

  /* ---------------- moldura: menu do clube, com a seleção ---------------- */
  function shellSel(conteudo, c){
    const jogosAtivo = UI.aba === 'calendario' || UI.aba === 'comp';
    const ch = `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>`;
    const pend = window.jogoSelecaoBloqueando && window.jogoSelecaoBloqueando();
    const dataTxtSel = typeof dataTxt === 'function' ? dataTxt(Math.min(S.dia, S.calendario.length - 1), true) : '';
    const cor = timeSel(c.pais);
    const tema = temaDe(compAtual(c));
    return `<div class="fm-app v32-app v32c" style="--club-c1:${cor.c1};--club-c2:${cor.c2};background:${tema.fundo};min-height:100%">
      <header class="v32-nav-top">
        <button type="button" class="v32-brand" data-acao="tela" data-v="hub" title="Voltar ao clube">${F.bandeira(c.pais, 30)}<span><b>Seleção · ${esc(c.pais)}</b><small>${esc(c.tec || 'Técnico')}</small></span></button>
        <nav class="v32-menu" aria-label="Menu da seleção">
          <button type="button" class="v32-mi ${UI.aba === 'inicio' ? 'on' : ''}" data-sv="aba" data-v="inicio">Início</button>
          <button type="button" class="v32-mi ${UI.aba === 'tatica' ? 'on' : ''}" data-sv="aba" data-v="tatica">Táticas</button>
          <div class="v32-mg ${jogosAtivo ? 'on' : ''}"><button type="button" class="v32-mi ${jogosAtivo ? 'on' : ''}" aria-haspopup="true">Jogos${ch}</button>
            <div class="v32-dd" role="menu">
              <button type="button" role="menuitem" class="v32-ddi ${UI.aba === 'calendario' ? 'on' : ''}" data-sv="aba" data-v="calendario"><b>Calendário</b><small>próximos jogos e resultados</small></button>
              <button type="button" role="menuitem" class="v32-ddi ${UI.aba === 'comp' ? 'on' : ''}" data-sv="aba" data-v="comp"><b>Competições</b><small>a competição que você disputa</small></button>
            </div></div>
        </nav>
        <div class="v32-nav-dir fm-topbar-right">
          <span class="v32-data">${esc(dataTxtSel)}</span>
          ${pend ? '<button type="button" class="fm-btn-continue v32-cta" data-sj="jogar-vivo">Jogar ▶</button>' : ''}
        </div>
      </header>
      <main class="fm-main v32-main"><div class="fm-content v32-content">${conteudo}</div></main>
    </div>`;
  }

  // Na Seleção não aparecem os botões Ajuda e Diretoria (são do clube)
  if (!document.getElementById('sel-sem-ajuda-diretoria')) {
    const st = document.createElement('style');
    st.id = 'sel-sem-ajuda-diretoria';
    st.textContent = '.v32c #fv-btn-ajuda, .v32c #fv-btn-reuniao { display: none !important; }';
    document.head.appendChild(st);
  }

  // Táticas = a tela do clube (telaTatica em app.js), com o time da seleção no lugar de meu().
  // Só vale enquanto a aba Táticas da Seleção está aberta; fora dela meu() volta a ser o clube.
  const meuClube = meu;
  window.selTaticaAtiva = () => typeof tela !== 'undefined' && tela === 'selecoes' && UI.aba === 'tatica' && !!(window.FOOTVR_SELECOES && window.FOOTVR_SELECOES.estado().tecnico);
  meu = function(){ return (window.selTaticaAtiva() || window.selPreAtivo() || window.selMotorAtivo()) ? window.selProxyTeam(window.FOOTVR_SELECOES.estado().tecnico) : meuClube(); };
  // Análise do adversário na Seleção: o adversário é o próximo jogo da seleção (não o do clube)
  window.selAdversarioProx = function(){
    const c = ctx(); if (!c || !c.proxComp) return null;
    const adv = advDe(c.proxComp, c.pais);
    const t = window.selProxyTeam(adv);
    return Object.assign({}, t, { form: t.formacao || '4-3-3', style: 'Equilibrado' });
  };

  // Pré-jogo e entrada da partida da seleção: as funções do clube passam a ler os times da seleção
  const advClube = adversarioDoDia;
  adversarioDoDia = function(){
    if (!window.selPreAtivo()) return advClube();
    const i = window.selJogoInfo(), casa = window.selProxyTeam(i.casaPais), fora = window.selProxyTeam(i.foraPais);
    return { j: { h: casa.id, a: fora.id, comp: i.comp, mando: i.euA ? 'casa' : 'fora' }, opp: i.euA ? fora : casa, casa: i.euA, d: { tipo: 'amistoso', r: 0 } };
  };
  const uniClube = uniformesDoJogo;
  uniformesDoJogo = function(h, a, e){
    if (!window.selPreAtivo()) return uniClube(h, a, e);
    const i = window.selJogoInfo(), ch = window.selProxyTeam(i.casaPais), fo = window.selProxyTeam(i.foraPais);
    return { [ch.id]: { c1: ch.c1, c2: ch.c2 }, [fo.id]: { c1: fo.c1, c2: fo.c2 } };
  };
  const iniciarDiaClube = iniciarDia;
  iniciarDia = function(){
    if (window.selMotorAtivo()) return;   // partida da seleção já rolando: o dia do clube não deve rodar por cima
    if (!window.selPreAtivo()) return iniciarDiaClube.apply(this, arguments);
    return window.selAposPreJogo();
  };
  function selTaticaClube(c){
    try { return telaTatica(); }
    catch (e) { console.error('[selTatica] tela do clube falhou, usando a versão anterior', e); return taticaHtml(c); }
  }

  window.FOOTVR_SEL_TELA = function(){
    // partida ao vivo tem tela própria, como no clube
    if (window.selLiveAtiva && window.selLiveAtiva()) return window.selLivePagina();
    const c = ctx(); if (!c) return null;
    // na Nations League (ou Copa América) o aviso da Copa do Mundo some da tela da seleção
    if (/Copa do Mundo/i.test(compAtual(c))) delete document.body.dataset.selTela; else document.body.dataset.selTela = '1';
    let conteudo;
    if (UI.aba === 'tatica') conteudo = selTaticaClube(c);
    else if (UI.aba === 'calendario') conteudo = calendarioHtml(c);
    else if (UI.aba === 'comp') conteudo = competicoesHtml(c);
    else if (UI.aba === 'conv') conteudo = (window.FOOTVR_TELA_SELECAO_INICIO && window.FOOTVR_TELA_SELECAO_INICIO()) || inicioHtml(c);
    else conteudo = inicioHtml(c);
    return shellSel(conteudo, c);
  };

  /* ---------------- página de cada seleção (clique no nome/bandeira no calendário, jogos e grupos) ---------------- */
  (function(){
    const css = document.createElement('style');
    css.textContent = `[data-sel-pais]{cursor:pointer}[data-sel-pais]:hover{text-decoration:underline}
    .sp-fundo{position:fixed;inset:0;background:rgba(15,23,42,.55);z-index:99990;display:flex;align-items:flex-start;justify-content:center;padding:4vh 12px;overflow:auto}
    .sp-box{background:#fff;color:#0f172a;border-radius:18px;width:min(860px,100%);box-shadow:0 20px 60px rgba(0,0,0,.35);overflow:hidden}
    .sp-top{display:flex;align-items:center;gap:14px;padding:18px 22px;background:linear-gradient(120deg,#1e3a8a,#0f172a);color:#fff}
    .sp-top b{font:800 1.5rem/1.1 var(--fonte,Inter,system-ui);display:block}.sp-top small{opacity:.8}
    .sp-top button.sp-x{margin-left:auto;background:rgba(255,255,255,.15);border:0;color:#fff;font-size:1.3rem;width:36px;height:36px;border-radius:50%;cursor:pointer;z-index:5}
    .sp-abas{display:flex;gap:6px;padding:12px 22px 0}.sp-abas button{padding:7px 14px;border-radius:999px;border:1px solid #cbd5e1;background:#fff;font-weight:800;font-size:.82rem;cursor:pointer}
    .sp-abas button.on{background:#0f172a;color:#fff;border-color:transparent}
    .sp-corpo{padding:14px 22px 22px;max-height:68vh;overflow:auto}
    .sp-lin{display:grid;grid-template-columns:44px minmax(0,1fr) 54px 44px;gap:8px;align-items:center;padding:6px 8px;border-radius:8px}
    .sp-lin:nth-child(odd){background:#f8fafc}.sp-pos{font-size:.66rem;font-weight:900;color:#fff;border-radius:6px;text-align:center;padding:2px 0}
    .sp-grupo{font-size:.72rem;font-weight:900;letter-spacing:.08em;text-transform:uppercase;color:#64748b;margin:12px 0 4px}
    .sp-kv{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;margin-bottom:12px}
    .sp-kv div{background:#f1f5f9;border-radius:12px;padding:10px 12px}.sp-kv small{display:block;color:#64748b;font-weight:700;font-size:.7rem}.sp-kv b{font-size:1.15rem}`;
    document.head.appendChild(css);
    const COR = { GOL: '#d97706', DEF: '#2563eb', MEI: '#059669', ATA: '#dc2626' };
    const FORMS = { '4-3-3': { DEF: 4, MEI: 3, ATA: 3 }, '4-4-2': { DEF: 4, MEI: 4, ATA: 2 }, '4-2-3-1': { DEF: 4, MEI: 5, ATA: 1 }, '3-5-2': { DEF: 3, MEI: 5, ATA: 2 }, '5-3-2': { DEF: 5, MEI: 3, ATA: 2 } };
    function elencoDe(pais){ try { return ((F.squad(pais) || {}).ids || []).map(id => F.resolver(id, pais)).filter(Boolean).map(x => x.p); } catch (e) { return []; } }
    function jogosDe(pais){
      const s = window.S && S.sel || {}, fontes = [...Object.values(s.copas || {}), ...Object.values(s.nl || {}), ...Object.values(s.ca || {})].filter(c => c && Array.isArray(c.jogos)), out = [];
      fontes.forEach(c => c.jogos.forEach(j => { if (j.a === pais || j.b === pais) out.push({ ...j, comp: c.nome || j.comp || '' }); }));
      return out;
    }
    function abaElenco(pais){
      const pl = elencoDe(pais); if (!pl.length) return '<p class="v32-muted">Elenco ainda não definido.</p>';
      const g = { GOL: [], DEF: [], MEI: [], ATA: [] }; pl.forEach(p => g[GP(p.pos)].push(p));
      const nomes = { GOL: 'Goleiros', DEF: 'Defensores', MEI: 'Meio-campo', ATA: 'Atacantes' };
      return Object.keys(g).map(k => g[k].length ? `<div class="sp-grupo">${nomes[k]} (${g[k].length})</div>${g[k].sort((a, b) => (b.ovr || 0) - (a.ovr || 0)).map(p => `<div class="sp-lin"><span class="sp-pos" style="background:${COR[k]}">${esc(p.pos || k)}</span><b style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(p.name || '')}</b><span style="color:#64748b;font-size:.8rem">${p.age || p.idade ? (p.age || p.idade) + ' anos' : ''}</span><b style="text-align:right">${Math.round(p.ovr || 0)}</b></div>`).join('')}` : '').join('');
    }
    function abaTatica(pais){
      const pl = elencoDe(pais), plano = (window.FOOTVR_SEL_PLANO ? window.FOOTVR_SEL_PLANO(pais) : {}) || {};
      const form = plano.form || '4-3-3', alvo = FORMS[form] || FORMS['4-3-3'];
      const g = { GOL: [], DEF: [], MEI: [], ATA: [] }; pl.slice().sort((a, b) => (b.ovr || 0) - (a.ovr || 0)).forEach(p => g[GP(p.pos)].push(p));
      const xi = [...g.GOL.slice(0, 1), ...g.DEF.slice(0, alvo.DEF), ...g.MEI.slice(0, alvo.MEI), ...g.ATA.slice(0, alvo.ATA)];
      const post = { defensiva: 'Defensiva', equilibrada: 'Equilibrada', ofensiva: 'Ofensiva' }[plano.post] || 'Equilibrada';
      return `<div class="sp-kv"><div><small>Formação</small><b>${esc(form)}</b></div><div><small>Mentalidade</small><b>${esc(post)}</b></div><div><small>Força do time</small><b>${F.forcaSelecao(pais).toFixed(1)}</b></div></div>
        <div class="sp-grupo">Provável time titular</div>${xi.map(p => `<div class="sp-lin"><span class="sp-pos" style="background:${COR[GP(p.pos)]}">${esc(p.pos || '')}</span><b>${esc(p.name || '')}</b><span></span><b style="text-align:right">${Math.round(p.ovr || 0)}</b></div>`).join('')}`;
    }
    function abaDados(pais){
      const js = jogosDe(pais), feitos = js.filter(j => j.ga != null);
      const res = j => { const gp = j.a === pais ? j.ga : j.gb, gc = j.a === pais ? j.gb : j.ga; return gp > gc ? 'V' : gp < gc ? 'D' : 'E'; };
      const v = feitos.filter(j => res(j) === 'V').length, e = feitos.filter(j => res(j) === 'E').length, d = feitos.filter(j => res(j) === 'D').length;
      const gp = feitos.reduce((a, j) => a + (j.a === pais ? j.ga : j.gb), 0), gc = feitos.reduce((a, j) => a + (j.a === pais ? j.gb : j.ga), 0);
      const tec = (window.S && S.sel && S.sel.tecnico === pais) ? (S.tecnico || 'Você') : 'Comissão técnica';
      const lin = j => `<div class="sp-lin" style="grid-template-columns:56px minmax(0,1fr) 70px"><span style="color:#64748b;font-size:.78rem">${esc(dataC(j.data))}</span><span>${esc(j.a)} x ${esc(j.b)} <small style="color:#64748b">· ${esc(j.comp || '')}</small></span><b style="text-align:right">${j.ga == null ? '—' : j.ga + ' - ' + j.gb}</b></div>`;
      return `<div class="sp-kv"><div><small>Técnico</small><b>${esc(tec)}</b></div><div><small>Força</small><b>${F.forcaSelecao(pais).toFixed(1)}</b></div><div><small>Campanha</small><b>${v}V ${e}E ${d}D</b></div><div><small>Gols</small><b>${gp} pró · ${gc} contra</b></div></div>
        <div class="sp-grupo">Resultados</div>${feitos.slice(-8).reverse().map(lin).join('') || '<p class="v32-muted">Nenhum jogo disputado ainda.</p>'}
        <div class="sp-grupo">Próximos jogos</div>${js.filter(j => j.ga == null).slice(0, 6).map(lin).join('') || '<p class="v32-muted">Nenhum jogo marcado.</p>'}`;
    }
    function abrir(pais, aba){
      aba = aba || 'elenco';
      let el = document.getElementById('sp-modal'); if (el) el.remove();
      el = document.createElement('div'); el.id = 'sp-modal'; el.className = 'sp-fundo'; el.dataset.pais = pais;
      const corpo = aba === 'tatica' ? abaTatica(pais) : aba === 'dados' ? abaDados(pais) : abaElenco(pais);
      el.innerHTML = `<div class="sp-box" role="dialog" aria-modal="true"><div class="sp-top">${F.bandeira(pais, 56)}<div><b>${esc(pais)}</b><small>Seleção · força ${F.forcaSelecao(pais).toFixed(1)}</small></div><button type="button" class="sp-x" data-sp-fechar="1" aria-label="Fechar">×</button></div>
        <div class="sp-abas">${[['elenco', 'Elenco'], ['tatica', 'Tática'], ['dados', 'Dados']].map(([k, n]) => `<button type="button" class="${k === aba ? 'on' : ''}" data-sp-aba="${k}">${n}</button>`).join('')}</div><div class="sp-corpo">${corpo}</div></div>`;
      document.body.appendChild(el);
    }
    window.selAbrirPais = abrir;
    document.addEventListener('click', e => {
      const t = e.target && e.target.closest ? e.target : null; if (!t) return;
      const fechar = t.closest('[data-sp-fechar]'), fundo = t.classList && t.classList.contains('sp-fundo');
      if (fechar || fundo) { const m = document.getElementById('sp-modal'); if (m) m.remove(); return; }
      const ab = t.closest('[data-sp-aba]'); if (ab) { const m = document.getElementById('sp-modal'); if (m) abrir(m.dataset.pais, ab.dataset.spAba); return; }
      if (t.closest('[data-acao="sel-resumo"]')) return;
      const p = t.closest('[data-sel-pais]'); if (p && p.dataset.selPais) { e.preventDefault(); abrir(p.dataset.selPais, 'elenco'); }
    });
    document.addEventListener('keydown', e => { if (e.key === 'Escape') { const m = document.getElementById('sp-modal'); if (m) m.remove(); } });
  })();

  // saindo da tela da seleção, volta o aviso normal
  document.addEventListener('click', e => { if (!(e.target && e.target.closest && e.target.closest('.v32c'))) delete document.body.dataset.selTela; }, true);
  document.addEventListener('click', e => {
    const b = e.target && e.target.closest ? e.target.closest('[data-sv]') : null; if (!b) return;
    if (!['aba', 'hub', 'tsub', 'ttab'].includes(b.dataset.sv)) return;
    e.preventDefault();
    if (b.dataset.sv === 'hub') UI.hub = b.dataset.v;
    else if (b.dataset.sv === 'tsub') UI.tsub = b.dataset.v;
    else if (b.dataset.sv === 'ttab') UI.tatTab = b.dataset.v;
    else UI.aba = b.dataset.v;
    if (typeof render === 'function') render();
  });
})();
