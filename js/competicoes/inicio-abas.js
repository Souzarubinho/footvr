/* FootVR v4.36 — Início organizado em abas (Resumo · Jogos · Elenco · Clube & mídia).
   Os blocos continuam os mesmos; cada um vai para a aba do seu assunto e os repetidos somem
   ("Confiança" e "Próxima partida" já aparecem no topo). As colunas laterais não mudam. */
(function(){
  'use strict';
  if (typeof render !== 'function') return;
  const ABAS = [['resumo', 'Resumo'], ['jogos', 'Jogos'], ['elenco', 'Elenco'], ['clube', 'Clube & mídia']];
  const titulo = el => { const h = el.querySelector('h1,h2,h3,h4,.fm-card-title,.v12-tit,.v6-tit,.card-tit,[class*="-tit"]'); return ((h ? h.textContent : el.textContent) || '').trim().toLowerCase(); };
  function abaDe(el){
    const c = String(el.className || ''), t = titulo(el);
    if (/v32-hello|v32-tv|v15-jan|v32-bento|v31-pend|fm-campaign-banner/.test(c)) return 'resumo';
    if (/v9-hub|at-cal|fv-cl-card|fv-conc-card|fv-mando-card/.test(c) || /fv-clima-pre|fv-conc-card|fv-mando-card/.test(el.id || '') || /análise de vídeo|semana pesada|próximos jogos|calendário|guerra psicológica|concentração pré-jogo|venda de mando/.test(t)) return 'jogos';
    if (/fv-desp-hub/.test(el.id || '') || /estado do plantel|destaques do elenco|promessa|lesões|em forma|jogo de despedida/.test(t)) return 'elenco';
    if (/v12-rea|at-redes|v8-ele/.test(c) || /finanças|caixa de entrada|redes sociais|vida fora de campo|manchete|eleição|torcida/.test(t)) return 'clube';
    if (/^(próxima partida|confiança)$/.test(t.replace(/[^a-zà-ú ]/g, '').trim())) return 'oculto';   // repetidos do topo
    if (/campeonato|brasileirão|libertadores|copa do brasil|estadual|série a|série b/.test(t)) return 'resumo';
    return 'resumo';
  }
  function organizar(){
    if (typeof tela === 'undefined' || tela !== 'hub' || !S) return;
    if ((ui.hubAba || 'visao') !== 'visao') return;   // só na Visão geral; Próxima partida, Estatísticas e Rumores ficam como são
    const hub = document.querySelector('.v32-hub'); if (!hub || hub.dataset.abas) return;
    hub.dataset.abas = '1';
    const aba = (ui.inicioAba && ABAS.some(a => a[0] === ui.inicioAba)) ? ui.inicioAba : 'resumo';
    const blocos = [];
    [...hub.children].forEach(el => {
      if (el.classList.contains('at-hub') || el.classList.contains('fm-hub-grid') || el.classList.contains('v9-hub')) [...el.children].forEach(k => blocos.push(k));
      else blocos.push(el);
    });
    const conta = { resumo: 0, jogos: 0, elenco: 0, clube: 0 };
    blocos.forEach(el => { if (el.classList.contains('v32-hello')) return; const a = abaDe(el); el.dataset.inicioAba = a; if (conta[a] != null && el.getBoundingClientRect().height > 0) conta[a]++; });
    const hello = hub.querySelector('.v32-hello');
    const barra = `<div class="ini-abas" role="tablist">${ABAS.map(([k, n]) => `<button type="button" role="tab" class="ini-aba ${k === aba ? 'on' : ''}" data-ini-aba="${k}" aria-selected="${k === aba}">${n}${k !== 'resumo' && conta[k] ? ` <i>${conta[k]}</i>` : ''}</button>`).join('')}</div>`;
    if (hello) hello.insertAdjacentHTML('afterend', barra); else hub.insertAdjacentHTML('afterbegin', barra);
    hub.dataset.inicioAtual = aba;
    ajustarConteineres(hub);
  }
  // contêiner (grade de cartões, agenda/redes) sem nada da aba atual some; com algo, os cartões ocupam a largura
  function ajustarConteineres(hub){
    const aba = hub.dataset.inicioAtual;
    hub.querySelectorAll(':scope > .at-hub, :scope > .fm-hub-grid').forEach(g => {
      const n = [...g.children].filter(k => k.dataset.inicioAba === aba).length;
      g.classList.toggle('ini-vazio', !n);
    });
  }
  document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('[data-ini-aba]'); if (!b) return;
    e.preventDefault(); e.stopPropagation();
    ui.inicioAba = b.dataset.iniAba;
    const hub = document.querySelector('.v32-hub'); if (hub) { hub.dataset.inicioAtual = ui.inicioAba; ajustarConteineres(hub); }
    document.querySelectorAll('[data-ini-aba]').forEach(x => { const on = x.dataset.iniAba === ui.inicioAba; x.classList.toggle('on', on); x.setAttribute('aria-selected', on); });
  }, true);
  const _r = render;
  window.render = render = function(){ const r = _r.apply(this, arguments); try { organizar(); } catch (e) { console.warn('início em abas', e); } return r; };
  const css = document.createElement('style');
  css.textContent = `
  .ini-abas{display:flex;gap:6px;flex-wrap:wrap;margin:4px 0 14px;padding:6px;background:#fff;border:1px solid #E2E8F0;border-radius:999px;width:max-content;max-width:100%}
  .ini-aba{border:0;background:transparent;border-radius:999px;padding:8px 16px;font:800 .82rem var(--fonte,Inter,sans-serif);color:#475569;cursor:pointer;display:inline-flex;align-items:center;gap:6px}
  .ini-aba:hover{background:#F1F5F9;color:#0F172A}.ini-aba.on{background:#0F172A;color:#fff}
  .ini-aba i{font-style:normal;font-size:.68rem;background:#E2E8F0;color:#334155;border-radius:999px;padding:1px 7px}.ini-aba.on i{background:rgba(255,255,255,.2);color:#fff}
  .v32-hub [data-inicio-aba="oculto"]{display:none !important}
  .v32-hub[data-inicio-atual="resumo"] [data-inicio-aba]:not([data-inicio-aba="resumo"]){display:none !important}
  .v32-hub[data-inicio-atual="jogos"] [data-inicio-aba]:not([data-inicio-aba="jogos"]){display:none !important}
  .v32-hub[data-inicio-atual="elenco"] [data-inicio-aba]:not([data-inicio-aba="elenco"]){display:none !important}
  .v32-hub[data-inicio-atual="clube"] [data-inicio-aba]:not([data-inicio-aba="clube"]){display:none !important}
  .v32-hub .fm-hub-grid,.v32-hub .at-hub{grid-auto-flow:row dense}
  .v32-hub[data-inicio-atual] > .ini-vazio{display:none !important}
  .v32-hub[data-inicio-atual] > .fm-hub-grid,.v32-hub[data-inicio-atual] > .at-hub{display:grid !important;grid-template-columns:repeat(auto-fit,minmax(360px,1fr)) !important;gap:16px !important;background:transparent !important;padding:0 !important;margin:0 0 16px !important;border:0 !important;box-shadow:none !important}
  .v32-hub[data-inicio-atual] > .fm-hub-grid > *,.v32-hub[data-inicio-atual] > .at-hub > *{grid-column:auto !important;margin:0 !important}
  /* celular: as abas viram uma faixa de 2 colunas, sem a pílula quebrada */
  @media (max-width:600px){
    .ini-abas{display:grid;grid-template-columns:1fr 1fr;width:100%;border-radius:16px;padding:6px;gap:6px;box-sizing:border-box;margin:4px 0 12px}
    .ini-aba{justify-content:center;padding:10px 8px;font-size:.8rem;border-radius:12px;white-space:nowrap}
    .ini-aba i{margin-left:2px}
    .v32-hub[data-inicio-atual] > .fm-hub-grid,.v32-hub[data-inicio-atual] > .at-hub{grid-template-columns:1fr !important;gap:12px !important}
  }
  `;
  document.head.appendChild(css);
  window.FV_INICIO = { organizar, abaDe };
})();
