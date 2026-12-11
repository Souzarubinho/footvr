/* =====================================================================
   FootVR · v3.11 · EMPRÉSTIMO CLARO
   Na negociação de empréstimo (pedir emprestado, emprestar ou responder proposta), as duas caixas
   soltas viram um painel que mostra em reais, ao vivo:
   - a taxa (quem paga, quem recebe);
   - a divisão do salário por rodada (barra: sua parte x parte do outro clube);
   - o total até o fim do empréstimo (taxa + salários das rodadas que faltam);
   - como fica o seu caixa.
   ===================================================================== */
(function(){
  'use strict';
  if (typeof popupDeal !== 'function') return;
  const TIPOS = ['empin', 'empout', 'empProp'];
  const fmt = v => (typeof dinheiro === 'function' ? dinheiro(Math.round(v)) : 'R$ ' + Math.round(v));
  const rodadasRestantes = () => { try { return Math.max(1, S.calendario.slice(S.dia).filter(d => d.tipo === 'liga').length); } catch (e) { return 1; } };

  function dados(d){
    const m = meu(), entra = d.tipo === 'empin';
    const outro = d.ext ? null : S.teams[d.tid];
    const p = entra ? (outro ? jog(outro, d.pid) : null) : jog(m, d.pid);
    if (!p) return null;
    const taxa = Math.max(0, Math.round(+d.campos.taxa || 0));
    const pc = Math.max(0, Math.min(100, Math.round(+d.campos.salPct || 0)));
    const sal = p.sal || 0, n = rodadasRestantes();
    // empin: pc = % do salário com VOCÊ · empout/empProp: pc = % do salário com ELES
    const meuPct = entra ? pc : 100 - pc;
    const minhaParte = Math.round(sal * meuPct / 100), parteDeles = sal - minhaParte;
    const nomeOutro = d.ext ? d.ext.clube : (outro ? outro.name : 'o outro clube');
    return { m, p, entra, taxa, pc, meuPct, sal, n, minhaParte, parteDeles, nomeOutro, outro };
  }
  function resumo(d){
    const x = dados(d); if (!x) return '';
    const { m, p, entra, taxa, meuPct, sal, n, minhaParte, parteDeles, nomeOutro } = x;
    const totalSal = minhaParte * n;
    const caixaDepois = m.caixa + (entra ? -taxa : taxa);
    if (entra) {
      const total = taxa + totalSal;
      return `
        <div class="emp-linhas">
          <div class="emp-l"><span>Taxa de empréstimo <small>paga uma vez, ao ${esc(nomeOutro)}</small></span><b class="neg">− ${fmt(taxa)}</b></div>
          <div class="emp-l"><span>Salário dele <small>por rodada</small></span><b>${fmt(sal)}</b></div>
          <div class="emp-l"><span>Sua parte do salário <small>${meuPct}% · ${fmt(minhaParte)} por rodada × ${n} rodada${n > 1 ? 's' : ''} até o fim da temporada</small></span><b class="neg">− ${fmt(totalSal)}</b></div>
        </div>
        <div class="emp-total"><span>Você paga no total</span><b>${fmt(total)}</b></div>
        <div class="emp-rodape">
          <span>O ${esc(nomeOutro)} continua pagando <b>${fmt(parteDeles)}</b> por rodada (${100 - meuPct}%).</span>
          <span>Seu caixa: <b>${fmt(m.caixa)}</b> → <b class="${caixaDepois < 0 ? 'neg' : ''}">${fmt(caixaDepois)}</b> na assinatura${caixaDepois < 0 ? ' · <b class="neg">caixa insuficiente</b>' : ''}</span>
          <span>Comprar em definitivo custaria cerca de <b>${fmt(valor(p))}</b>.</span>
        </div>`;
    }
    const economia = parteDeles * n;
    const ganho = taxa + economia;
    return `
      <div class="emp-linhas">
        <div class="emp-l"><span>Taxa de empréstimo <small>o ${esc(nomeOutro)} paga uma vez</small></span><b class="pos">+ ${fmt(taxa)}</b></div>
        <div class="emp-l"><span>Salário dele <small>por rodada</small></span><b>${fmt(sal)}</b></div>
        <div class="emp-l"><span>Salário que você deixa de pagar <small>${100 - meuPct}% · ${fmt(parteDeles)} por rodada × ${n} rodada${n > 1 ? 's' : ''}</small></span><b class="pos">+ ${fmt(economia)}</b></div>
        ${minhaParte ? `<div class="emp-l"><span>Você ainda paga <small>${meuPct}% · ${fmt(minhaParte)} por rodada × ${n}</small></span><b class="neg">− ${fmt(minhaParte * n)}</b></div>` : ''}
      </div>
      <div class="emp-total pos"><span>Você ganha / economiza no total</span><b>${fmt(ganho)}</b></div>
      <div class="emp-rodape">
        <span>Seu caixa: <b>${fmt(m.caixa)}</b> → <b>${fmt(caixaDepois)}</b> na assinatura · ${esc(p.name)} volta no fim da temporada.</span>
      </div>`;
  }
  function barra(d){
    const x = dados(d); if (!x) return '';
    const meu = x.m.short || 'Você';
    return `<div class="emp-barra" title="Divisão do salário por rodada">
      <i style="width:${x.meuPct}%;--c:${x.m.c1 || '#16a34a'}"></i><i style="width:${100 - x.meuPct}%;--c:${(x.outro && x.outro.c1) || '#64748b'}"></i></div>
      <div class="emp-barra-leg"><span><b>${esc(x.m.name)}</b> ${x.meuPct}% · ${fmt(x.minhaParte)}</span><span><b>${esc(x.nomeOutro)}</b> ${100 - x.meuPct}% · ${fmt(x.parteDeles)}</span></div>`;
  }
  function painel(d){
    const x = dados(d); if (!x) return null;
    const entra = x.entra, k = 'salPct';
    // empin: slider = % com você · empout: slider = % com eles (mantém o campo original)
    return `<div class="emp-painel">
      <div class="emp-campos">
        <label class="emp-campo"><span>${entra ? 'Taxa que você oferece' : 'Taxa que você pede'}</span>
          <div class="emp-inp"><em>R$</em><input type="number" min="0" step="10" value="${+d.campos.taxa || 0}" data-campo-deal="taxa"><em>mil</em></div>
          <small data-emp="taxa-txt">${fmt(+d.campos.taxa || 0)}</small></label>
        <label class="emp-campo emp-campo-sal"><span>${entra ? 'Quanto do salário fica com você' : `Quanto do salário fica com o ${esc(x.nomeOutro)}`}</span>
          <div class="emp-slider"><input type="range" min="0" max="100" step="5" value="${x.pc}" data-campo-deal="${k}"><b data-emp="pct">${x.pc}%</b></div>
          <div class="emp-chips">${[0, 25, 50, 75, 100].map(v => `<button type="button" data-emp-pct="${v}" class="${x.pc === v ? 'on' : ''}">${v}%</button>`).join('')}</div>
        </label>
      </div>
      <div class="emp-div" data-emp="barra">${barra(d)}</div>
      <div class="emp-resumo" data-emp="resumo">${resumo(d)}</div>
    </div>`;
  }
  function atualizar(){
    const d = ui.deal; if (!d || !TIPOS.includes(d.tipo)) return;
    const r = document.querySelector('[data-emp="resumo"]'); if (!r) return;
    r.innerHTML = resumo(d);
    const b = document.querySelector('[data-emp="barra"]'); if (b) b.innerHTML = barra(d);
    const pc = Math.round(+d.campos.salPct || 0);
    const t = document.querySelector('[data-emp="pct"]'); if (t) t.textContent = pc + '%';
    const tx = document.querySelector('[data-emp="taxa-txt"]'); if (tx) tx.textContent = fmt(+d.campos.taxa || 0);
    document.querySelectorAll('[data-emp-pct]').forEach(c => c.classList.toggle('on', +c.dataset.empPct === pc));
  }

  const _pd = popupDeal;
  popupDeal = function(){
    const html = _pd.apply(this, arguments);
    const d = ui.deal;
    if (!d || !TIPOS.includes(d.tipo) || typeof html !== 'string') return html;
    const i = html.indexOf('<div class="neg-campos">'); if (i < 0) return html;
    const j = html.indexOf('<div class="acoes"', i); if (j < 0) return html;
    const p = painel(d); if (!p) return html;
    let out = html.slice(0, i) + p + html.slice(j);
    // "Na mesa" também em reais por rodada
    if (d.atual && d.atual.taxa != null) {
      const x = dados(Object.assign({}, d, { campos: d.atual }));
      if (x) out = out.replace(/Na mesa: taxa <b>[^<]*<\/b>, <b>[^<]*<\/b> do salário (com você|com eles)/, `Na mesa: taxa <b>${fmt(x.taxa)}</b> · você paga <b>${fmt(x.minhaParte)}</b> por rodada (${x.meuPct}% do salário)`);
    }
    return out;
  };

  document.addEventListener('input', e => { if (e.target && e.target.dataset && e.target.dataset.campoDeal) setTimeout(atualizar, 0); });
  document.addEventListener('click', e => {
    const c = e.target.closest && e.target.closest('[data-emp-pct]'); if (!c || !ui.deal) return;
    e.preventDefault(); ui.deal.campos.salPct = +c.dataset.empPct;
    const r = document.querySelector('.emp-slider input'); if (r) r.value = c.dataset.empPct;
    atualizar();
  });

  const css = document.createElement('style');
  css.textContent = `
  .emp-painel{display:flex;flex-direction:column;gap:14px}
  .emp-campos{display:grid;grid-template-columns:minmax(180px,.8fr) minmax(240px,1.2fr);gap:14px}
  @media (max-width:640px){.emp-campos{grid-template-columns:1fr}}
  .emp-campo{display:flex;flex-direction:column;gap:6px;font-size:.76rem;font-weight:800;color:var(--tx2,#475569);text-transform:uppercase;letter-spacing:.04em}
  .emp-campo small{font-size:.8rem;font-weight:800;color:var(--ink,#0f172a);text-transform:none;letter-spacing:0}
  .emp-inp{display:flex;align-items:center;border:1.5px solid var(--bd2,#cbd5e1);border-radius:12px;background:var(--sf,#fff);padding:0 10px}
  .emp-inp em{font-style:normal;font-weight:800;color:var(--tx3,#94a3b8);font-size:.82rem}
  .modal .emp-inp input,.emp-inp input[type=number]{flex:1;min-width:0;border:0 !important;background:none !important;box-shadow:none !important;padding:10px 8px !important;font:900 1.1rem var(--fonte-num,system-ui) !important;color:var(--ink,#0f172a) !important;outline:none}
  /* v3.57: campo do valor sem borda rosa nem setinhas por cima do número; a borda aparece no quadro inteiro */
  .modal .emp-inp input:focus,.emp-inp input:focus{outline:none !important;box-shadow:none !important;border:0 !important}
  .emp-inp input::-webkit-outer-spin-button,.emp-inp input::-webkit-inner-spin-button{-webkit-appearance:none;margin:0}
  .emp-inp input[type=number]{-moz-appearance:textfield;appearance:textfield}
  .emp-inp:focus-within{border-color:var(--ok,#16a34a) !important;box-shadow:0 0 0 3px rgba(22,163,74,.15)}
  /* v3.57: a janela do empréstimo rola quando passa da altura da tela (antes os botões ficavam escondidos) */
  .modal-box:has(.emp-painel){max-height:calc(100vh - 32px) !important;overflow-y:auto !important;display:block !important}
  .emp-slider{display:flex;align-items:center;gap:10px}
  .emp-slider input{flex:1;accent-color:var(--ok,#16a34a)}
  .emp-slider b{min-width:48px;text-align:right;font:900 1.1rem var(--fonte-num,system-ui);color:var(--ink,#0f172a);text-transform:none}
  .emp-chips{display:flex;gap:6px;flex-wrap:wrap}
  .emp-chips button{border:1px solid var(--bd2,#cbd5e1);background:var(--sf,#fff);color:var(--tx2,#475569);border-radius:999px;padding:4px 11px;font:800 .74rem var(--fonte,system-ui);cursor:pointer}
  .emp-chips button.on{background:var(--ink,#0f172a);color:#fff;border-color:var(--ink,#0f172a)}
  .emp-barra{display:flex;height:12px;border-radius:999px;overflow:hidden;background:var(--sf3,#e2e8f0)}
  .emp-barra i{display:block;background:var(--c);transition:width .2s}
  .emp-barra i + i{opacity:.55}
  .emp-barra-leg{display:flex;justify-content:space-between;gap:10px;margin-top:6px;font-size:.78rem;color:var(--tx2,#475569)}
  .emp-resumo{border:1px solid var(--bd,#e2e8f0);border-radius:14px;background:var(--sf2,#f8fafc);overflow:hidden}
  .emp-linhas{padding:6px 14px}
  .emp-l{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:8px 0;border-bottom:1px dashed var(--bd,#e2e8f0);font-size:.86rem;font-weight:700;color:var(--ink,#0f172a)}
  .emp-l:last-child{border-bottom:0}
  .emp-l span{display:flex;flex-direction:column;gap:1px}
  .emp-l small{font-size:.72rem;font-weight:600;color:var(--tx3,#94a3b8)}
  .emp-l b{font:900 .95rem var(--fonte-num,system-ui);white-space:nowrap}
  .emp-resumo .neg{color:#dc2626}.emp-resumo .pos{color:#16a34a}
  .emp-total{display:flex;align-items:center;justify-content:space-between;padding:12px 14px;background:#1C1E24;color:#fff}
  .emp-total span{font-size:.78rem;font-weight:800;text-transform:uppercase;letter-spacing:.06em;opacity:.8}
  .emp-total b{font:900 1.35rem var(--fonte-num,system-ui);color:#fca5a5}
  .emp-total.pos b{color:#86efac}
  .emp-resumo .emp-total span{color:#fff}
  .emp-rodape{display:flex;flex-direction:column;gap:4px;padding:10px 14px;font-size:.78rem;color:var(--tx2,#475569)}
  .emp-rodape b{color:var(--ink,#0f172a)}
  `;
  document.head.appendChild(css);
})();
