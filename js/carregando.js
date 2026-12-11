/* FootVR v3.83 — tela de carregamento antes da partida ("Túnel", Opção A aprovada)
   Ao clicar em Rolar a bola: os dois escudos, barra que enche e as etapas
   (escalações → aquecimento → times no túnel → árbitro apita), por ~2,6 s. Só no visual novo. */
(function () {
  'use strict';
  if (typeof iniciarPartidaOficial !== 'function') return;
  const H = s => (typeof esc === 'function' ? esc(String(s == null ? '' : s)) : String(s == null ? '' : s));
  const DUR = 1200;
  const ESTILO = { posse: 'Posse de bola', contra: 'Contra-ataque', longa: 'Bola longa', pontas: 'Pelas pontas', pressao: 'Pressão alta', retranca: 'Retranca', equilibrado: 'Equilibrado' };
  const dica = clima => {
    const c = String(clima || '').toLowerCase();
    if (/chuva forte/.test(c)) return 'gramado pesado: bola longa e jogo físico rendem mais.';
    if (/garoa/.test(c)) return 'gramado rápido favorece o toque de bola.';
    if (/calor/.test(c)) return 'calor forte: o time cansa mais rápido, pense nas substituições.';
    if (/fria/.test(c)) return 'noite fria: ritmo intenso desde o início.';
    return 'boas condições para o seu estilo de jogo.';
  };
  function info() {
    const a = adversarioDoDia(); if (!a || !a.opp) return null;
    const m = meu(), opp = a.opp, d = S.calendario[S.dia];
    const pre = typeof dadosPreJogo === 'function' ? dadosPreJogo(a) : (ui.pre || {});
    const casa = a.casa ? m : opp, fora = a.casa ? opp : m;
    const est = (casa.est && (casa.est.nome || casa.est.name)) || ('Estádio do ' + casa.name);
    const comp = typeof rotuloDia === 'function' && d ? String(rotuloDia(d)) : '';
    const desc = t => { const tac = t.tac || {}; return [t.formacao || '', ESTILO[tac.estilo] || ''].filter(Boolean).join(' · '); };
    return { casa, fora, est, comp, clima: pre.clima || '', hora: pre.hora || '', desc };
  }
  function mostrar(I) {
    const el = document.createElement('div');
    el.id = 'cr-tunel';
    const esc2 = t => (typeof crest === 'function' ? crest(t, 96).replace(/loading="lazy"/g, 'loading="eager"') : `<b>${H(t.short || t.name)}</b>`);
    el.style.setProperty('--ca', I.casa.c1 || '#334155'); el.style.setProperty('--cb', I.fora.c1 || '#334155');
    el.innerHTML = `<div class="cr-in">
      <div class="cr-tit">${H([I.comp, I.est].filter(Boolean).join(' · ').toUpperCase())}</div>
      <div class="cr-ts">
        <div class="cr-t"><div class="cr-esc">${esc2(I.casa)}</div><b>${H(I.casa.name)}</b><small>${H(I.desc(I.casa))}</small></div>
        <div class="cr-vs">VS</div>
        <div class="cr-t"><div class="cr-esc">${esc2(I.fora)}</div><b>${H(I.fora.name)}</b><small>${H(I.desc(I.fora))}</small></div>
      </div>
      <div class="cr-bar"><i></i></div>
      <div class="cr-passos"><span data-p="0">Escalações confirmadas</span><span data-p="1">Aquecimento</span><span data-p="2">Times no túnel</span><span data-p="3">Árbitro apita</span></div>
      ${I.clima ? `<div class="cr-dica">💡 ${H(I.clima)}${I.hora ? ' · ' + H(I.hora) : ''} — ${H(dica(I.clima))}</div>` : ''}
    </div>`;
    document.body.appendChild(el);
    const passos = [...el.querySelectorAll('[data-p]')];
    const marca = n => passos.forEach((p, i) => { p.className = i < n ? 'ok' : i === n ? 'ag' : ''; });
    marca(0);
    setTimeout(() => { const b = el.querySelector('.cr-bar i'); if (b) b.style.width = '100%'; }, 30);
    [1, 2, 3].forEach(n => setTimeout(() => marca(n), DUR * n / 4));
    return el;
  }
  let rodando = false;
  const _ip = iniciarPartidaOficial;
  window.iniciarPartidaOficial = iniciarPartidaOficial = function () {
    if (rodando) return;   // clique repetido durante o carregamento
    if (window.FOOTVR_CLASSICO || window.FOOTVR_SEM_CARREGANDO) return _ip.apply(this, arguments);
    let I = null; try { I = info(); } catch (e) {}
    if (!I) return _ip.apply(this, arguments);
    rodando = true;
    const el = mostrar(I), self = this, args = arguments;
    setTimeout(() => {
      rodando = false;
      try { _ip.apply(self, args); } finally {
        el.classList.add('sai'); setTimeout(() => el.remove(), 350);
      }
    }, DUR);
  };

  const css = document.createElement('style');
  css.textContent = `
  #cr-tunel{position:fixed;inset:0;z-index:100001;display:grid;place-items:center;font-family:var(--fonte,Inter,"Segoe UI",sans-serif);
    background:radial-gradient(600px 400px at 50% 55%,rgba(255,255,255,.08),transparent 70%),linear-gradient(90deg,color-mix(in srgb,var(--ca) 55%,transparent),transparent 35%,transparent 65%,color-mix(in srgb,var(--cb) 50%,transparent)),#0B1220;transition:opacity .35s}
  #cr-tunel.sai{opacity:0}
  .cr-in{text-align:center;color:#fff;padding:20px}
  .cr-tit{font:900 14px sans-serif;letter-spacing:.2em;color:#FDE68A;margin-bottom:26px}
  .cr-ts{display:flex;align-items:center;gap:60px;justify-content:center;flex-wrap:wrap}
  .cr-t{display:flex;flex-direction:column;align-items:center;gap:10px;min-width:180px}
  .cr-esc{width:124px;height:124px;border-radius:50%;background:#fff;display:grid;place-items:center;box-shadow:0 0 0 6px rgba(255,255,255,.12);overflow:hidden}
  .cr-esc img,.cr-esc svg{max-width:88px;max-height:88px}
  .cr-t b{font:900 22px sans-serif;color:#fff}.cr-t small{color:#CBD5E1;font-weight:700;font-size:13px}
  .cr-vs{font:900 40px "Arial Black",sans-serif;color:#FDE047}
  .cr-bar{width:min(520px,80vw);height:10px;border-radius:9px;background:rgba(255,255,255,.12);margin:36px auto 14px;overflow:hidden}
  .cr-bar i{display:block;height:100%;width:4%;background:linear-gradient(90deg,#22C55E,#FDE047);border-radius:9px;transition:width ${DUR - 200}ms linear}
  .cr-passos{display:flex;gap:18px;justify-content:center;flex-wrap:wrap;font-weight:700;font-size:14px}
  .cr-passos span{color:#94A3B8}.cr-passos .ok{color:#86EFAC}.cr-passos .ok::before{content:"✓ "}.cr-passos .ag{color:#fff}.cr-passos .ag::before{content:"⏳ "}
  .cr-dica{margin-top:26px;color:#CBD5E1;font-size:14px;font-weight:600}
  #fv-nav-load{position:fixed;top:14px;left:50%;transform:translateX(-50%);z-index:100009;background:#0f172a;color:#fff;padding:8px 18px;border-radius:999px;font:800 13px var(--fonte,Inter,sans-serif);display:flex;align-items:center;gap:8px;box-shadow:0 8px 24px rgba(15,23,42,.35);border:1px solid rgba(255,255,255,.15);pointer-events:none;opacity:0;transition:opacity .15s}
  #fv-nav-load.on{opacity:1}
  #fv-nav-load i{width:14px;height:14px;border:2.5px solid rgba(255,255,255,.25);border-top-color:#22c55e;border-radius:50%;animation:fvspin .6s linear infinite;display:inline-block}
  @keyframes fvspin{to{transform:rotate(360deg)}}
  `;
  document.head.appendChild(css);

  // Indicador instantâneo de carregamento nas trocas de telas pesadas (Clubes, Estrutura, Finanças, Elenco, Competições, Jogos)
  const navLoad = document.createElement('div');
  navLoad.id = 'fv-nav-load';
  navLoad.innerHTML = '<i></i><span>Carregando...</span>';
  document.body.appendChild(navLoad);
  // Só some por tempo (não depende de quadro pintado): em aba oculta ou janela em segundo plano o navegador
  // não desenha quadros, e o aviso ficava "Carregando..." para sempre.
  let tNav = null;
  const esconderNav = () => { clearTimeout(tNav); tNav = setTimeout(() => navLoad.classList.remove('on'), 60); };
  document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('[data-acao="tela"],[data-acao="clube-ver"],[data-acao="comp"],[data-acao="camp-pais"],[data-acao="merc"],[data-acao="est-uf"]');
    if (!b) return;
    navLoad.classList.add('on');
    esconderNav();
  }, true);

  // Qualquer botão do jogo: o "Carregando" aparece antes de a tela pesada ser montada.
  // O clique é repetido no próprio botão quando o navegador desenha o aviso, ou por tempo se ele não desenhar.
  const ALVO = 'button, [role="tab"], [data-acao], [data-sel], [data-sj], [data-nav], [data-aj-cat], .item, .fm-nav-btn, .v32-mi';
  const FORA = 'input, select, textarea, label, a[href], [contenteditable], [data-sem-carregando]';
  document.addEventListener('click', e => {
    if (!e.isTrusted) return;
    const b = e.target && e.target.closest && e.target.closest(ALVO);
    if (!b || b.disabled || b.matches(FORA) || b.closest('#fv-nav-load') || b.closest('.fv-aj-ov')) return;
    e.preventDefault(); e.stopImmediatePropagation(); e.stopPropagation();
    navLoad.classList.add('on');
    let feito = false;
    const exec = () => {
      if (feito) return; feito = true;
      try { if (b.isConnected) b.click(); }
      finally { esconderNav(); }
    };
    requestAnimationFrame(() => requestAnimationFrame(exec));
    setTimeout(exec, 150);   // garante o clique mesmo sem quadros (aba em segundo plano)
  }, true);
})();
