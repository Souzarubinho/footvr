/* =====================================================================
   FootVR · v3.35 · VENDA COM CARA DE ANÚNCIO
   - Quando o seu clube vende um jogador: tela animada "Transferência concluída"
     (escudo do seu clube → escudo do comprador, valor subindo, carimbo VENDIDO).
   - A mensagem da caixa de entrada vira uma ficha completa: o que ele fez pelo clube,
     valor da venda x valor de mercado, salário que sai da folha, caixa depois, reação da torcida e despedida.
   ===================================================================== */
(function(){
  'use strict';
  if (typeof registrarTransf !== 'function') return;
  const escH = s => (typeof esc === 'function' ? esc(s) : String(s == null ? '' : s));
  const din = v => (typeof dinheiro === 'function' ? dinheiro(v || 0) : String(v || 0));
  const pick = l => l[Math.floor(Math.random() * l.length)];
  let pendente = null;
  // retrato do elenco antes de cada ação (o jogador vendido já saiu do elenco quando a venda é registrada)
  const retrato = new Map();
  function fotografar(){
    try { if (!S || !S.teams) return; meu().players.forEach(p => { let est = { j: 0, g: 0, a: 0 }; try { est = estTot(p, 'geral'); } catch (e) {} retrato.set(String(p.name).toLowerCase(), { p: { name: p.name, pos: p.pos, age: p.age, ovr: p.ovr, num: p.num, sal: p.sal }, est, vm: typeof valor === 'function' ? valor(p) : 0 }); }); } catch (e) {}
  }
  document.addEventListener('pointerdown', fotografar, true);

  function acharJogador(nome, para){
    const alvo = String(nome || '').toLowerCase();
    const times = (S.teams || []).slice();
    const destino = times.find(t => t && t.name && String(para || '').toLowerCase().startsWith(t.name.toLowerCase()));
    const ordem = destino ? [destino, ...times] : times;
    for (const t of ordem) { const p = (t.players || []).find(x => String(x.name).toLowerCase() === alvo); if (p) return { p, t }; }
    return { p: null, t: destino || null };
  }
  function montarFicha(o){
    const m = meu(), achado = acharJogador(o.nome, o.para), foto = retrato.get(String(o.nome || '').toLowerCase());
    const t = achado.t, p = achado.p || (foto && foto.p);
    let est = (foto && foto.est) || { j: 0, g: 0, a: 0 };
    try { if (achado.p && typeof estTot === 'function') est = estTot(achado.p, 'geral'); } catch (e) {}
    const vm = (foto && foto.vm) || (achado.p && typeof valor === 'function' ? valor(achado.p) : 0);
    const clubeNome = String(o.para || '').replace(/\s*\(.*\)\s*$/, '');
    const pais = (String(o.para || '').match(/\((.+)\)/) || [])[1] || '';
    const dif = vm ? Math.round((o.valor / vm - 1) * 100) : 0;
    const torcida = dif >= 15 ? pick(['A torcida aprovou: venda acima do valor de mercado.', 'Negócio comemorado nas redes: o clube vendeu bem.'])
      : dif <= -15 ? pick(['Parte da torcida reclamou do valor: muitos acham que ele saiu barato.', 'Torcedores criticam a diretoria pelo preço da venda.'])
      : pick(['A torcida dividiu opiniões, mas entende o negócio.', 'Venda dentro do valor de mercado; torcida aceita bem.']);
    const desp = est.j > 0 ? pick([`"Obrigado, ${m.name}. Foram ${est.j} jogos que vou levar para sempre."`, `"Sou grato a cada torcedor. Saio de cabeça erguida."`, `"Foi uma honra vestir essa camisa. Desejo sorte ao grupo."`])
      : pick([`"Agradeço a oportunidade. Desejo sucesso ao ${m.name}."`, `"Saio com respeito pelo clube e pela torcida."`]);
    return {
      nome: o.nome, pos: (p && p.pos) || o.pos || '', idade: p ? p.age : null, ovr: p ? p.ovr : null, num: p ? p.num : '',
      de: m.name, deId: m.id, para: clubeNome, pais, paraId: t ? t.id : null, valor: o.valor || 0, mercado: vm, dif,
      sal: p ? p.sal || 0 : 0, caixa: m.caixa, jogos: est.j || 0, gols: est.g || 0, ast: est.a || 0,
      c1: m.c1 || '#16A34A', c2: m.c2 || '#fff', torcida, desp, quando: Date.now()
    };
  }

  const _rt = registrarTransf;
  registrarTransf = function(o){
    const r = _rt.apply(this, arguments);
    try {
      // só vendas de verdade: sem registros de histórico (pos JOG), empréstimos e trocas
      if (S && S.teams && o && o.valor && o.de === meu().name && o.pos !== 'JOG' && !(meu().players || []).some(x => x.name === o.nome)) {
        pendente = montarFicha(o);
        const ficha = pendente, ib0 = (S.inbox || [])[0];
        setTimeout(() => {
          const novas = []; for (const x of (S.inbox || [])) { if (x === ib0) break; novas.push(x); }
          if (novas.some(x => /emprestad|troca|foi para/i.test(x.titulo || ''))) { if (pendente === ficha) pendente = null; return; }
          // se o jogo não criou mensagem de venda, cria uma
          if (pendente === ficha) { pendente = null; try { inbox('mer', `${ficha.nome} vendido ao ${ficha.para}`, `Negócio de ${din(ficha.valor)}.`, { venda: ficha }); } catch (e) {} }
          anunciar(ficha);
        }, 30);
      }
    } catch (e) {}
    return r;
  };
  if (typeof inbox === 'function') {
    const _ib = inbox;
    inbox = function(tipo, titulo, texto, extra){
      if (pendente && tipo === 'mer' && /vendido/i.test(String(titulo || ''))) {
        extra = Object.assign({}, extra || {}, { venda: Object.assign({}, (extra && extra.venda) || {}, pendente) });
        pendente = null;
      }
      return _ib.call(this, tipo, titulo, texto, extra);
    };
  }

  /* ---------- tela animada ---------- */
  const escudo = (nome, id, s) => { try { return crest(id != null && S.teams[id] ? S.teams[id] : { id: 0, name: nome, short: '' }, s); } catch (e) { return ''; } };
  function anunciar(f){
    if (!f || document.getElementById('vd-ov')) return;
    const el = document.createElement('div'); el.id = 'vd-ov';
    el.innerHTML = `<div class="vd-fundo"><div class="vd-box" style="--c1:${f.c1}">
      <div class="vd-luzes"></div>
      <span class="vd-eb">Transferência concluída</span>
      <div class="vd-rota"><div class="vd-esc de">${escudo(f.de, f.deId, 70)}<small>${escH(f.de)}</small></div>
        <div class="vd-seta"><i></i><i></i><i></i><span class="vd-camisa" style="--c1:${f.c1};--c2:${f.c2}"><b>${escH(f.num || '')}</b></span></div>
        <div class="vd-esc para">${escudo(f.para, f.paraId, 70)}<small>${escH(f.para)}${f.pais ? ' · ' + escH(f.pais) : ''}</small></div></div>
      <h2>${escH(f.nome)}</h2>
      <p class="vd-sub">${[f.pos, f.idade ? f.idade + ' anos' : '', f.ovr ? 'overall ' + f.ovr : ''].filter(Boolean).join(' · ')}</p>
      <div class="vd-valor"><span>Valor da venda</span><b id="vd-num">R$ 0</b>${f.mercado ? `<em class="${f.dif >= 0 ? 'pos' : 'neg'}">${f.dif >= 0 ? '+' : ''}${f.dif}% sobre o valor de mercado (${din(f.mercado)})</em>` : ''}</div>
      <div class="vd-carimbo">VENDIDO</div>
      <button type="button" class="vd-ok" data-vd="ok">Continuar</button>
    </div></div>`;
    document.body.appendChild(el);
    const num = el.querySelector('#vd-num'), alvo = f.valor, t0 = performance.now();
    const passo = now => { const k = Math.min(1, (now - t0) / 1300), e = 1 - Math.pow(1 - k, 3); if (num) num.textContent = din(Math.round(alvo * e)); if (k < 1 && document.body.contains(el)) requestAnimationFrame(passo); else if (num) num.textContent = din(alvo); };
    requestAnimationFrame(passo);
    setTimeout(() => { if (num) num.textContent = din(alvo); }, 1600);
  }
  document.addEventListener('click', ev => { const b = ev.target.closest && ev.target.closest('[data-vd="ok"], .vd-fundo'); if (!b) return; if (b.classList.contains('vd-fundo') && ev.target !== b) return; const o = document.getElementById('vd-ov'); if (o) o.remove(); });
  document.addEventListener('keydown', ev => { if (ev.key === 'Escape') { const o = document.getElementById('vd-ov'); if (o) { o.remove(); ev.stopPropagation(); } } }, true);

  /* ---------- ficha da venda na caixa de entrada ---------- */
  function fichaHtml(f){
    const lin = (r, v, cor) => `<div class="vd-l"><span>${r}</span><b${cor ? ` style="color:${cor}"` : ''}>${v}</b></div>`;
    return `<div class="vd-ficha">
      <div class="vd-f-top" style="--c1:${f.c1 || '#16A34A'}">
        <div class="vd-f-rota">${escudo(f.de, f.deId, 44)}<span class="vd-f-seta">➜</span>${escudo(f.para, f.paraId, 44)}</div>
        <div><span class="vd-f-eb">Venda concluída</span><b>${escH(f.nome)}</b><small>${[f.pos, f.idade ? f.idade + ' anos' : '', f.ovr ? 'overall ' + f.ovr : ''].filter(Boolean).join(' · ')} → ${escH(f.para)}${f.pais ? ' (' + escH(f.pais) + ')' : ''}</small></div>
        <div class="vd-f-valor">${din(f.valor)}</div>
      </div>
      <div class="vd-f-grid">
        <div class="vd-f-box"><h5>O negócio</h5>
          ${lin('Valor da venda', din(f.valor))}
          ${f.mercado ? lin('Valor de mercado', din(f.mercado)) : ''}
          ${f.mercado ? lin('Diferença', (f.dif >= 0 ? '+' : '') + f.dif + '%', f.dif >= 0 ? '#16A34A' : '#DC2626') : ''}
          ${f.sal ? lin('Salário que sai da folha', din(f.sal) + ' / mês', '#16A34A') : ''}
          ${f.caixa != null ? lin('Caixa depois da venda', din(f.caixa)) : ''}
        </div>
        <div class="vd-f-box"><h5>Pelo clube nesta temporada</h5>
          <div class="vd-f-stats"><div><b>${f.jogos || 0}</b><span>jogos</span></div><div><b>${f.gols || 0}</b><span>gols</span></div><div><b>${f.ast || 0}</b><span>assist.</span></div></div>
        </div>
      </div>
      ${typeof window.clausulasBloco === 'function' ? window.clausulasBloco(f.clausulaIds) : ''}
      <div class="vd-f-box vd-f-txt"><h5>Repercussão</h5><p>📣 ${escH(f.torcida || '')}</p><p class="vd-f-desp">💬 ${escH(f.desp || '')}<span>— ${escH(f.nome)}</span></p></div>
    </div>`;
  }
  function enriquecer(){
    try {
      if (typeof tela === 'undefined' || tela !== 'inbox' || !S) return;
      const card = document.querySelector('.inbox-v3-letter-card'); if (!card || card.dataset.vd) return;
      const sel = (S.inbox || []).find(x => String(x.id) === String(ui.inboxSelId)); if (!sel) return;
      let f = sel.venda;
      if (!f && /vendido/i.test(sel.titulo || '')) {   // mensagens antigas: monta o básico a partir do texto
        const nome = (sel.titulo || '').replace(/\s*vendido.*$/i, '').trim(), para = ((sel.titulo || '').match(/vendido ao (.+)$/i) || (sel.texto || '').match(/Negociado com o (.+?) por/i) || [])[1] || '';
        const mv = (sel.texto || '').match(/R\$\s*([\d.,]+)\s*(mi|mil)/i); const val = mv ? Math.round(parseFloat(mv[1].replace(/\./g, '').replace(',', '.')) * (mv[2].toLowerCase() === 'mi' ? 1000 : 1)) : 0;
        if (nome) { f = montarFicha({ nome, para, valor: val }); f.caixa = null; sel.venda = f; }
      }
      if (!f) return;
      card.dataset.vd = '1'; card.innerHTML = fichaHtml(f); card.style.padding = '0'; card.style.border = '0'; card.style.background = 'transparent';
    } catch (e) {}
  }
  if (typeof render === 'function') { const _r = render; render = function(){ const r = _r.apply(this, arguments); setTimeout(enriquecer, 0); return r; }; }
  document.addEventListener('click', () => setTimeout(enriquecer, 30));

  const css = document.createElement('style');
  css.textContent = `
  .vd-fundo{position:fixed;inset:0;z-index:100000;background:rgba(3,7,18,.82);backdrop-filter:blur(8px);display:grid;place-items:center;padding:16px;animation:vd-in .3s ease-out}
  @keyframes vd-in{from{opacity:0}}
  .vd-box{position:relative;overflow:hidden;width:min(560px,100%);border-radius:28px;padding:28px 28px 24px;text-align:center;color:#fff;font-family:var(--fonte,Inter,system-ui,sans-serif);
    background:radial-gradient(circle at 50% -10%,color-mix(in srgb,var(--c1) 70%,transparent),transparent 60%),linear-gradient(160deg,#0F172A,#111827);box-shadow:0 40px 80px rgba(0,0,0,.6);animation:vd-pop .45s cubic-bezier(.2,.9,.3,1.2)}
  @keyframes vd-pop{from{transform:scale(.85);opacity:0}}
  .vd-luzes{position:absolute;inset:-40%;background:conic-gradient(from 0deg,transparent 0 20deg,rgba(255,255,255,.07) 20deg 30deg,transparent 30deg 80deg,rgba(255,255,255,.06) 80deg 90deg,transparent 90deg 140deg,rgba(255,255,255,.07) 140deg 150deg,transparent 150deg);animation:vd-gira 14s linear infinite;pointer-events:none}
  @keyframes vd-gira{to{transform:rotate(360deg)}}
  .vd-eb{position:relative;display:inline-block;background:#22C55E;color:#052E16;font-weight:900;font-size:.72rem;letter-spacing:.14em;text-transform:uppercase;padding:6px 14px;border-radius:999px}
  .vd-rota{position:relative;display:flex;align-items:center;justify-content:center;gap:14px;margin:22px 0 8px}
  .vd-esc{display:flex;flex-direction:column;align-items:center;gap:6px;width:140px}
  .vd-esc small{font-size:.78rem;color:#CBD5E1;font-weight:700}
  .vd-esc.de{animation:vd-de .6s .2s both}.vd-esc.para{animation:vd-para .6s .5s both}
  @keyframes vd-de{from{transform:translateX(-30px);opacity:0}}@keyframes vd-para{from{transform:translateX(30px);opacity:0}}
  .vd-seta{position:relative;width:110px;height:50px;display:flex;align-items:center;justify-content:center;gap:6px}
  .vd-seta i{width:10px;height:10px;border-top:3px solid #22C55E;border-right:3px solid #22C55E;transform:rotate(45deg);opacity:.25;animation:vd-chev 1.2s infinite}
  .vd-seta i:nth-child(2){animation-delay:.15s}.vd-seta i:nth-child(3){animation-delay:.3s}
  @keyframes vd-chev{50%{opacity:1}}
  .vd-camisa{position:absolute;left:0;top:4px;width:38px;height:34px;background:var(--c1);clip-path:polygon(0 22%,26% 0,74% 0,100% 22%,90% 50%,78% 42%,78% 100%,22% 100%,22% 42%,10% 50%);display:grid;place-items:center;animation:vd-voa 1.4s .4s ease-in-out both}
  .vd-camisa b{font:900 .75rem Inter,sans-serif;color:var(--c2);margin-top:4px}
  @keyframes vd-voa{0%{left:0;transform:translateY(0) rotate(0)}50%{transform:translateY(-16px) rotate(8deg)}100%{left:72px;transform:translateY(0) rotate(0)}}
  .vd-box h2{position:relative;margin:10px 0 2px !important;font-size:2rem !important;font-weight:900 !important;letter-spacing:-.02em;color:#fff !important;-webkit-text-fill-color:#fff}
  .vd-sub{position:relative;margin:0 !important;color:#CBD5E1 !important;font-weight:600}
  .vd-valor{position:relative;margin:18px auto 0;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.12);border-radius:18px;padding:14px;max-width:380px}
  .vd-valor span{display:block;font-size:.72rem;letter-spacing:.12em;text-transform:uppercase;color:#94A3B8;font-weight:800}
  .vd-valor b{display:block;font-size:2.3rem;font-weight:900;color:#4ADE80;letter-spacing:-.02em}
  .vd-valor em{display:block;font-style:normal;font-size:.82rem;font-weight:700}.vd-valor em.pos{color:#86EFAC}.vd-valor em.neg{color:#FCA5A5}
  .vd-carimbo{position:absolute;right:20px;top:86px;border:4px solid #EF4444;color:#EF4444;font:900 1.3rem Inter,sans-serif;letter-spacing:.12em;padding:4px 12px;border-radius:8px;transform:rotate(14deg) scale(2.4);opacity:0;animation:vd-carimbo .35s 1.5s ease-out forwards}
  @keyframes vd-carimbo{to{transform:rotate(14deg) scale(1);opacity:.92}}
  .vd-ok{position:relative;margin-top:20px;border:0;border-radius:999px;background:#22C55E;color:#052E16;font-weight:900;font-size:1rem;padding:12px 34px;cursor:pointer}
  .vd-ficha{display:flex;flex-direction:column;gap:12px}
  .vd-f-top{display:flex;align-items:center;gap:16px;flex-wrap:wrap;border-radius:18px;padding:16px 18px;color:#fff;background:radial-gradient(circle at 100% 0%,color-mix(in srgb,var(--c1) 55%,transparent),transparent 60%),linear-gradient(135deg,#0F172A,#1E293B)}
  .vd-f-rota{display:flex;align-items:center;gap:8px}.vd-f-seta{color:#4ADE80;font-weight:900}
  .vd-f-eb{display:block;font-size:.68rem;letter-spacing:.12em;text-transform:uppercase;color:#86EFAC;font-weight:800}
  .vd-f-top b{display:block;font-size:1.25rem;color:#fff}.vd-f-top small{display:block;color:#CBD5E1;font-size:.82rem}
  .vd-f-valor{margin-left:auto;font-size:1.5rem;font-weight:900;color:#4ADE80}
  .vd-f-grid{display:grid;grid-template-columns:1.2fr 1fr;gap:12px}
  .vd-f-box{background:var(--sf,#fff);border:1px solid var(--bd,#E5E7EB);border-radius:16px;padding:14px 16px}
  .vd-f-box h5{margin:0 0 8px;font-size:.72rem;letter-spacing:.1em;text-transform:uppercase;color:#64748B}
  .vd-l{display:flex;justify-content:space-between;gap:10px;padding:7px 0;border-bottom:1px dashed var(--bd,#E5E7EB);font-size:.92rem}.vd-l:last-child{border:0}
  .vd-l span{color:#475569}.vd-l b{color:#0F172A}
  .vd-f-stats{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;text-align:center}
  .vd-f-stats div{background:#F1F5F9;border-radius:12px;padding:12px 6px}.vd-f-stats b{display:block;font-size:1.6rem;font-weight:900;color:#0F172A}.vd-f-stats span{font-size:.78rem;color:#64748B;font-weight:700}
  .vd-f-txt p{margin:0 0 8px;font-size:.94rem;color:#1E293B;line-height:1.5}
  .vd-f-desp{font-style:italic}.vd-f-desp span{display:block;font-style:normal;color:#64748B;font-size:.82rem;margin-top:2px}
  @media (max-width:640px){ .vd-f-grid{grid-template-columns:1fr} }
  `;
  document.head.appendChild(css);
})();
