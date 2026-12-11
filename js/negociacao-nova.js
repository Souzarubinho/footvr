/* =====================================================================
   FootVR · v3.51 · MESA DE NEGOCIAÇÃO (venda / proposta recebida) — Opção A aprovada
   Os dois clubes frente a frente, a oferta desenhada em barra (à vista, metas, revenda, base),
   conversa ao lado e controles simples. Cada cláusula aparece com a regra escrita embaixo da barra.
   Usa as mesmas ações do jogo (deal-enviar, deal-aceitar, deal-fechar). Só no visual novo.
   ===================================================================== */
(function(){
  'use strict';
  if (window.FOOTVR_CLASSICO || typeof popupDeal !== 'function') return;
  const H = s => (typeof esc === 'function' ? esc(String(s == null ? '' : s)) : String(s == null ? '' : s));
  const din = v => (typeof dinheiro === 'function' ? dinheiro(v) : 'R$ ' + v);
  const METAS = [[0, 'Sem bônus'], [1500, '+R$ 1,5 mi'], [3500, '+R$ 3,5 mi'], [6000, '+R$ 6,0 mi'], [10000, '+R$ 10 mi']];
  // padrão pela posição (0 = meta não conta): atacante marca, meio marca e assiste, defesa assiste, goleiro joga
  const metaPadrao = pos => {
    if (['ATA', 'CA', 'PE', 'PD', 'SA'].includes(pos)) return { jogos: 0, gols: 8, assist: 3 };
    if (['MEI', 'VOL', 'MC', 'ME', 'MD'].includes(pos)) return { jogos: 0, gols: 3, assist: 5 };
    if (pos === 'GOL') return { jogos: 20, gols: 0, assist: 0 };
    return { jogos: 0, gols: 0, assist: 3 };
  };
  const BASE = [['nenhuma', 'Só dinheiro'], ['dez_base', '10% de joia da base'], ['emp_jovem', 'Jogador emprestado sem custo'], ['amistoso', 'Renda de amistoso']];

  const _pd = popupDeal;
  popupDeal = function(){
    const d = ui.deal;
    if (!d || (d.tipo !== 'venda' && d.tipo !== 'compraProp')) return _pd.apply(this, arguments);
    try { return mesa(d); } catch (e) { try { console.warn('negociacao-nova', e); } catch (x) {} return _pd.apply(this, arguments); }
  };

  function mesa(d){
    const m = meu();
    const p = (typeof jog === 'function' ? (jog(m, d.pid) || (d.tid != null ? jog(S.teams[d.tid], d.pid) : null)) : null);
    if (!p) { ui.deal = null; return ''; }
    const outro = d.ext ? null : S.teams[d.tid];
    const nomeRiv = d.ext ? d.ext.clube : (outro ? outro.name : 'Clube');
    d.campos = d.campos || {};
    if (d.campos.pctFutura === undefined) d.campos.pctFutura = 10;
    if (d.campos.pctBase === undefined) d.campos.pctBase = 0;
    if (d.campos.bonusMetas === undefined) d.campos.bonusMetas = 0;
    if (d.campos.clausulaBase === undefined) d.campos.clausulaBase = 'nenhuma';
    if (d.campos.opcJovem === undefined) d.campos.opcJovem = 0;
    const mpad = metaPadrao(p.pos);
    if (d.campos.metaJogos === undefined) d.campos.metaJogos = mpad.jogos;
    if (d.campos.metaGols === undefined) d.campos.metaGols = mpad.gols;
    if (d.campos.metaAssist === undefined) d.campos.metaAssist = mpad.assist;
    const vp = typeof valor === 'function' ? valor(p) : 0;
    if (d.campos.valor === undefined || d.campos.valor === '') d.campos.valor = Math.round(vp * 1.3 / 100) * 100;
    const pedida = Math.round(+d.campos.valor || 0);
    const a = d.atual;
    const vista = a ? (a.vistaPuro != null ? a.vistaPuro : a.valor) : 0;
    const tent = Math.min(d.tent || 0, 4), resta = Math.max(0, 4 - (d.tent || 0));
    const podeEnviar = !d.semContraproposta && (d.tent || 0) < 4 && !d.fechado;

    // ---- topo: os dois clubes e o jogador
    const esc1 = typeof crest === 'function' ? crest(m, 52) : '';
    const tExt = !outro && d.ext && window.timePorNome ? window.timePorNome(d.ext.clube) : null;
    const esc2 = (outro || tExt) && typeof crest === 'function' ? crest(outro || tExt, 52) : '<span style="font-size:1.8rem">🌍</span>';
    const topo = `<div class="ng-top" style="--c1:${m.c1 || '#7A1F2B'};--c2:${(outro && outro.c1) || '#0E7490'}">
      <div class="ng-cl"><span class="ng-esc">${esc1}</span><div><small>VOCÊ VENDE</small><b>${H(m.name)}</b></div></div>
      <div class="ng-jog"><div class="o">${p.ovr}</div><b>${H(p.name)}</b><small>${H(p.pos)} · ${p.age} anos · avaliado em ${din(vp)}</small></div>
      <div class="ng-cl dir"><div><small>${d.tipo === 'compraProp' ? 'QUER COMPRAR' : 'NEGOCIANDO COM'}</small><b>${H(nomeRiv)}</b></div><span class="ng-esc">${esc2}</span></div>
      <button class="ng-x" data-acao="deal-fechar" aria-label="Fechar">×</button>
    </div>`;

    // ---- oferta desenhada em barra + regra de cada cláusula
    const metas = a ? (a.bonusMetas || 0) : 0, fut = a ? (a.pctFutura || 0) : 0, pb = a ? (a.pctBase || 0) : 0, extra = a ? (a.extraTxt || '') : '';
    const alvosTxt = [d.campos.metaJogos > 0 ? `${d.campos.metaJogos} jogos` : '', d.campos.metaGols > 0 ? `${d.campos.metaGols} gols` : '', d.campos.metaAssist > 0 ? `${d.campos.metaAssist} assistências` : ''].filter(Boolean).join(' e ');
    const meta = metas && alvosTxt ? { rot: alvosTxt } : null;
    const pesoFut = fut ? Math.max(8, fut * .9) : 0, pesoBase = pb ? Math.max(8, pb * .9) : 0, pesoExtra = extra ? 12 : 0;
    let oferta;
    if (a) {
      const tot = vista + metas || 1, base = 100 - pesoFut - pesoBase - pesoExtra;
      const wV = Math.max(18, base * vista / tot), wM = metas ? Math.max(9, base * metas / tot) : 0;
      const garant = vista, dif = garant - pedida, acima = vp ? Math.round((garant / vp - 1) * 100) : 0;
      const nota = acima >= 15 ? ['ok', `Boa oferta: ${acima}% acima do valor dele.`] : acima >= 0 ? ['med', `Oferta justa: ${acima}% acima do valor dele.`] : ['no', `Oferta baixa: ${Math.abs(acima)}% abaixo do valor dele.`];
      const linhas = [];
      if (fut) linhas.push(`🔁 <b>Revenda de ${fut}%</b>: você recebe ${fut}% quando o ${H(nomeRiv)} revender ${H(p.name)}.`);
      if (pb) linhas.push(`📈 <b>${pb}% da base do ${H(nomeRiv)}</b>: vale na primeira venda de jogador da base deles (até 21 anos).`);
      if (metas && meta) linhas.push(`🎯 <b>${din(metas)} de bônus</b>: pago pelo ${H(nomeRiv)} quando ${H(p.name)} chegar a ${meta.rot} no clube deles.`);
      if (d.campos.recompraMult > 0) linhas.push(`🔁 <b>Recompra</b> de ${H(p.name)} por ${d.campos.recompraMult}× o valor, a partir de 2 temporadas.`);
      oferta = `<div class="ng-hd"><span class="ng-lbl">Oferta na mesa</span><span class="ng-tent">${d.semContraproposta ? 'Palavra final' : `Tentativa ${tent} de 4`}<span class="ng-dots">${[0, 1, 2, 3].map(i => `<i class="${i < tent ? 'f' : ''}"></i>`).join('')}</span></span></div>
        <div class="ng-bar"><span style="flex:${wV};background:#16A34A">${din(vista)} à vista</span>${wM ? `<span style="flex:${wM};background:#0EA5E9">${din(metas)} metas</span>` : ''}${pesoFut ? `<span style="flex:${pesoFut};background:#8B5CF6">${fut}%</span>` : ''}${pesoBase ? `<span style="flex:${pesoBase};background:#0D9488">${pb}%</span>` : ''}${pesoExtra ? `<span style="flex:${pesoExtra};background:#F59E0B">+ extra</span>` : ''}</div>
        <div class="ng-leg"><span><i style="background:#16A34A"></i>À vista</span>${metas ? '<span><i style="background:#0EA5E9"></i>Bônus por metas</span>' : ''}${fut ? '<span><i style="background:#8B5CF6"></i>Revenda</span>' : ''}${pb ? '<span><i style="background:#0D9488"></i>Base deles</span>' : ''}${extra ? `<span><i style="background:#F59E0B"></i>${H(extra)}</span>` : ''}</div>
        ${linhas.length ? `<div class="ng-regras">${linhas.map(l => `<p>${l}</p>`).join('')}</div>` : ''}
        <div class="ng-cmp"><div><small>Sua pedida</small><b>${din(pedida)}</b></div><div><small>Garantido à vista</small><b>${din(garant)}</b></div><div class="${dif >= 0 ? 'ok' : 'q'}"><small>Diferença</small><b>${dif >= 0 ? '+ ' : '− '}${din(Math.abs(dif))}</b></div></div>
        <div class="ng-nota ${nota[0]}">${nota[1]} ${d.semContraproposta ? 'É a última palavra deles: aceite ou encerre.' : resta ? `O ${H(nomeRiv)} ainda aceita mais ${resta} tentativa${resta > 1 ? 's' : ''}.` : ''}</div>`;
    } else {
      oferta = `<div class="ng-hd"><span class="ng-lbl">Oferta na mesa</span><span class="ng-tent">Tentativa 0 de 4</span></div>
        <div class="ng-vazio">Ainda não há oferta. Defina sua pedida embaixo e envie para o ${H(nomeRiv)} responder.</div>
        <div class="ng-cmp"><div><small>Sua pedida</small><b>${din(pedida)}</b></div><div><small>Valor dele</small><b>${din(vp)}</b></div><div><small>Tentativas</small><b>4</b></div></div>`;
    }

    // ---- conversa
    const quem = x => x.de === 'voce' ? 'Você · Diretoria' : x.de === 'emp' ? 'Empresário' : `Diretoria do ${outro ? outro.short || outro.name : nomeRiv}`;
    const conversa = (d.msgs || []).map(x => x.de === 'sis' ? `<div class="ng-sis">${H(x.txt)}</div>` : `<div class="ng-bb ${x.de === 'voce' ? 'eu' : ''}"><small>${H(quem(x))}</small>${H(x.txt)}</div>`).join('') || '<div class="ng-sis">A conversa aparece aqui.</div>';

    // ---- controles
    const mn = Math.max(100, Math.round(vp * .5 / 100) * 100), mx = Math.max(Math.round(vp * 2.5 / 100) * 100, pedida + 5000, Math.round((a ? a.valor : 0) * 1.5 / 100) * 100);
    const chip = (grp, v, rot, on) => `<button type="button" class="ng-chip ${on ? 'on' : ''}" data-ng="${grp}" data-v="${v}">${rot}</button>`;
    let jovemSel = '', opcRow = '';
    if (d.campos.clausulaBase === 'emp_jovem') {
      const elenco = typeof window.elencoEmprestavel === 'function' ? window.elencoEmprestavel(d) : [];
      d.campos.empJovemId = d.campos.empJovemId || 'auto';
      jovemSel = `<select class="ng-sel" onchange="if(ui.deal){ui.deal.campos.empJovemId=this.value;}"><option value="auto">🎲 Deixar o clube escolher</option>${elenco.map(({ p: j, disp, motivo }) => `<option value="${j.id}" ${disp ? '' : 'disabled'} ${String(d.campos.empJovemId) === String(j.id) ? 'selected' : ''}>${H(j.name)} · ${j.pos} · ${j.age} anos · ${j.ovr}${disp ? '' : ` — não disponível (${motivo})`}</option>`).join('')}</select>`;
      opcRow = `<div class="ng-chips"><span class="ng-lbl">🛒 Opção de compra</span>${[[0, 'Sem opção'], [1, 'Pode comprar por valor fixo (+10%)']].map(([v, r]) => chip('opc', v, r, Number(d.campos.opcJovem) === v)).join('')}</div>`;
    }
    const ctl = d.fechado
      ? `<div class="ng-ctl"><div class="ng-fim ${d.concluido ? 'ok' : ''}">${d.concluido ? '✅ Negócio fechado.' : 'Conversa encerrada.'}</div><div class="ng-acts um"><button class="ng-btn ${d.concluido ? 'g' : 'd'}" data-acao="deal-fechar">${d.concluido ? 'Concluir negócio' : 'Fechar'}</button></div></div>`
      : `<div class="ng-ctl">
        ${podeEnviar ? `<div class="ng-vrow"><div><span class="ng-lbl">Sua contraproposta à vista</span><div class="ng-val" id="ng-val">${din(pedida)}</div></div><span class="ng-mm">arraste · mín. ${din(mn)} · máx. ${din(mx)}</span></div>
        <input type="range" class="ng-range" min="${mn}" max="${mx}" step="100" value="${Math.min(mx, Math.max(mn, pedida))}" data-ng-valor="1">
        <div class="ng-chips"><span class="ng-lbl">Revenda</span>${[0, 5, 10, 15, 20, 25].map(v => chip('fut', v, v ? v + '%' : 'Sem', +d.campos.pctFutura === v)).join('')}<label class="ng-mt">ou <input type="number" class="ng-num" min="0" max="100" value="${d.campos.pctFutura}" oninput="if(ui.deal){ui.deal.campos.pctFutura=Math.max(0,Math.min(100,Math.round(+this.value||0)));}">%</label></div>
        <div class="ng-chips"><span class="ng-lbl">Da base deles</span>${[0, 5, 10, 15, 20].map(v => chip('pb', v, v ? v + '%' : 'Sem', +d.campos.pctBase === v)).join('')}<label class="ng-mt">ou <input type="number" class="ng-num" min="0" max="100" value="${d.campos.pctBase}" oninput="if(ui.deal){ui.deal.campos.pctBase=Math.max(0,Math.min(100,Math.round(+this.value||0)));}">%</label></div>
        ${p.age <= 24 ? `<div class="ng-chips"><span class="ng-lbl">🔁 Recompra</span>${[[0, 'Sem'], [1.3, '1,3× (' + din(Math.round(pedida * 1.3 / 100) * 100) + ')'], [1.5, '1,5× (' + din(Math.round(pedida * 1.5 / 100) * 100) + ')']].map(([v, r]) => chip('rec', v, r, Number(d.campos.recompraMult || 0) === v)).join('')}</div>` : ''}
        <div class="ng-chips"><span class="ng-lbl">Bônus de metas</span>${METAS.map(([v, r]) => chip('metas', v, r, +d.campos.bonusMetas === v)).join('')}</div>
        ${d.campos.bonusMetas > 0 ? `<div class="ng-chips"><span class="ng-lbl">Metas do bônus</span>${[['metaJogos', 'jogos'], ['metaGols', 'gols'], ['metaAssist', 'assistências']].map(([k, r]) => `<label class="ng-mt">${r} <input type="number" class="ng-num" min="0" max="60" value="${d.campos[k]}" oninput="if(ui.deal){ui.deal.campos.${k}=Math.max(0,Math.round(+this.value||0));}"></label>`).join('')}<span class="ng-mm">0 = não conta · precisa bater todas as preenchidas</span></div>` : ''}
        <div class="ng-chips"><span class="ng-lbl">Contrapartida</span>${BASE.map(([v, r]) => chip('base', v, r, d.campos.clausulaBase === v)).join('')}</div>
        ${d.campos.clausulaBase === 'emp_jovem' ? `<div class="ng-chips"><span class="ng-lbl">Quem emprestam</span>${jovemSel}</div>${opcRow}` : ''}` : ''}
        <div class="ng-acts">
          ${a ? `<button class="ng-btn g" data-acao="deal-aceitar">✓ Aceitar oferta na mesa</button>` : ''}
          ${podeEnviar ? `<button class="ng-btn d" data-acao="deal-enviar" id="ng-env">${d.final ? '🔥 Contraproposta final' : '↺ Enviar contraproposta'} (${din(pedida)})</button>` : ''}
          <button class="ng-btn r" data-acao="deal-fechar">Encerrar</button>
        </div></div>`;

    return `<div class="modal" data-acao="fundo-deal"><div class="modal-box ng-box" role="dialog" aria-modal="true" aria-label="Mesa de negociação">
      ${topo}
      <div class="ng-mid"><div class="ng-of">${oferta}</div><div class="ng-chat" id="deal-conv"><span class="ng-lbl">Conversa</span>${conversa}</div></div>
      ${ctl}
    </div></div>`;
  }

  // barra do valor: atualiza o número sem redesenhar; botões das cláusulas redesenham
  document.addEventListener('input', ev => {
    const r = ev.target; if (!r || !r.dataset || !r.dataset.ngValor || !ui.deal) return;
    ui.deal.campos.valor = +r.value;
    const t = document.getElementById('ng-val'); if (t) t.textContent = din(+r.value);
    const b = document.getElementById('ng-env'); if (b) b.textContent = b.textContent.replace(/\(.*\)$/, '(' + din(+r.value) + ')');
  });
  document.addEventListener('click', ev => {
    const b = ev.target.closest && ev.target.closest('[data-ng]'); if (!b || !ui.deal) return;
    ev.stopPropagation();
    const c = ui.deal.campos, v = b.dataset.v;
    if (b.dataset.ng === 'fut') c.pctFutura = +v;
    else if (b.dataset.ng === 'pb') c.pctBase = +v;
    else if (b.dataset.ng === 'rec') c.recompraMult = +v;
    else if (b.dataset.ng === 'metas') c.bonusMetas = +v;
    else if (b.dataset.ng === 'opc') c.opcJovem = +v;
    else c.clausulaBase = v;
    renderModal();
  }, true);
  // conversa sempre mostrando a última mensagem
  // ao redesenhar (ex.: mexer num campo de meta), mantém a rolagem onde o usuário estava;
  // só desce a conversa até o fim quando chegou mensagem nova
  if (typeof renderModal === 'function') { const _rm = renderModal; renderModal = function(){
    const ROLAVEIS = ['.modal', '.ng-box', '.ng-mid'];
    const pos = ROLAVEIS.map(s => { const e = document.querySelector(s); return e ? e.scrollTop : null; });
    const chat0 = document.querySelector('.ng-chat');
    const nMsg0 = chat0 ? chat0.children.length : 0, topoChat0 = chat0 ? chat0.scrollTop : 0;
    const r = _rm.apply(this, arguments);
    try {
      ROLAVEIS.forEach((s, i) => { const e = document.querySelector(s); if (e && pos[i] != null) e.scrollTop = pos[i]; });
      const c = document.querySelector('.ng-chat');
      if (c) c.scrollTop = (!chat0 || c.children.length > nMsg0) ? c.scrollHeight : topoChat0;
    } catch (e) {}
    return r;
  }; }

  const css = document.createElement('style');
  css.textContent = `
  /* v4.22: negociação longa não cortava o formulário: a caixa vira coluna e o formulário rola */
  .modal-box:has(> .neg-form){display:flex !important;flex-direction:column !important;max-height:calc(100vh - 32px) !important}
  .modal-box:has(> .neg-form) > .neg-topo,.modal-box:has(> .neg-form) > .etapas{flex:none}
  .modal-box:has(> .neg-form) > .conversa{flex:0 3 auto;min-height:80px}
  .modal-box > .neg-form{flex:0 1 auto;min-height:0;overflow-y:auto !important;overscroll-behavior:contain}
  .modal-box > .neg-form > button,.modal-box > .neg-form .acoes > button{flex:none !important;height:auto !important;min-height:0 !important}
  .ng-box{width:min(920px,96vw) !important;max-width:none !important;border-radius:22px !important;overflow:hidden !important;padding:0 !important;background:#fff !important}
  .ng-top{position:relative;padding:20px 24px;color:#fff;display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:16px;
    background:radial-gradient(500px 200px at 0% 50%,color-mix(in srgb,var(--c1) 70%,transparent),transparent 70%),radial-gradient(500px 200px at 100% 50%,color-mix(in srgb,var(--c2) 60%,transparent),transparent 70%),#0B1220}
  .ng-cl{display:flex;align-items:center;gap:12px;min-width:0}.ng-cl.dir{justify-content:flex-end;text-align:right;padding-right:34px}
  .ng-cl b{display:block;font-size:1.05rem;color:#fff}.ng-cl small{color:#CBD5E1;font-weight:800;font-size:.7rem;letter-spacing:.06em}
  .ng-esc{width:58px;height:58px;border-radius:50%;background:#fff;display:grid;place-items:center;flex:none;box-shadow:0 4px 12px rgba(0,0,0,.3)}.ng-esc img{max-width:42px;max-height:42px}
  .ng-jog{background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.18);border-radius:16px;padding:10px 18px;text-align:center}
  .ng-jog .o{font:900 1.9rem "Arial Black",sans-serif;color:#FDE047;line-height:1}.ng-jog b{display:block;font-size:1rem;color:#fff;margin-top:2px}.ng-jog small{color:#CBD5E1;font-weight:700;font-size:.76rem}
  .ng-x{position:absolute;right:14px;top:14px;width:34px;height:34px;border-radius:50%;border:0;background:rgba(255,255,255,.15);color:#fff;font-size:1.3rem;cursor:pointer}
  .ng-mid{display:grid;grid-template-columns:minmax(0,1fr) 320px}
  .ng-of{padding:18px 22px;border-right:1px solid #EEF1F5}
  .ng-lbl{color:#334155;font-size:.74rem;font-weight:900;text-transform:uppercase;letter-spacing:.05em}
  .ng-hd{display:flex;justify-content:space-between;align-items:center}.ng-tent{font-weight:800;color:#334155;font-size:.84rem}
  .ng-dots{display:inline-flex;gap:5px;vertical-align:middle;margin-left:6px}.ng-dots i{width:10px;height:10px;border-radius:50%;background:#E2E8F0}.ng-dots i.f{background:#F59E0B}
  .ng-bar{display:flex;height:34px;border-radius:10px;overflow:hidden;margin:8px 0 6px;font:800 .76rem var(--fonte,Inter,sans-serif);color:#fff}
  .ng-bar span{display:flex;align-items:center;justify-content:center;white-space:nowrap;overflow:hidden;padding:0 4px}
  .ng-leg{display:flex;gap:12px;flex-wrap:wrap;font-size:.78rem;font-weight:700;color:#334155}.ng-leg i{display:inline-block;width:10px;height:10px;border-radius:3px;margin-right:5px}
  .ng-regras{margin-top:10px;display:flex;flex-direction:column;gap:6px}
  .ng-regras p{margin:0;padding:9px 12px;border-radius:10px;background:#F5F3FF;border:1.5px solid #DDD6FE;color:#3B0764;font-size:.84rem;line-height:1.4;font-weight:600}
  .ng-regras p b{color:#5B21B6}
  .ng-cmp{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin:14px 0}
  .ng-cmp div{background:#F8FAFC;border-radius:12px;padding:10px 12px}.ng-cmp small{display:block;color:#475569;font-weight:800;font-size:.68rem;text-transform:uppercase}.ng-cmp b{font-size:1.1rem;color:#0F172A}
  .ng-cmp .q{background:#FEF3C7}.ng-cmp .q b{color:#92400E}.ng-cmp .ok{background:#DCFCE7}.ng-cmp .ok b{color:#166534}
  .ng-nota{border-radius:12px;padding:10px 12px;font-weight:700;font-size:.86rem;border:1px solid}
  .ng-nota.ok{background:#ECFDF5;border-color:#A7F3D0;color:#166534}.ng-nota.med{background:#FFFBEB;border-color:#FDE68A;color:#92400E}.ng-nota.no{background:#FEF2F2;border-color:#FECACA;color:#991B1B}
  .ng-vazio{background:#F8FAFC;border:1px dashed #CBD5E1;border-radius:12px;padding:14px;color:#334155;font-weight:700;margin-top:8px}
  .ng-chat{padding:14px 16px;background:#F8FAFC;display:flex;flex-direction:column;gap:8px;max-height:330px;overflow:auto}
  .ng-bb{background:#fff;border:1px solid #E5E7EB;border-radius:4px 14px 14px 14px;padding:9px 12px;font-size:.82rem;line-height:1.45;color:#0F172A;max-width:96%}
  .ng-bb small{display:block;color:#64748B;font-weight:800;font-size:.68rem;margin-bottom:2px}
  .ng-bb.eu{background:#0F172A;color:#fff;border-color:#0F172A;border-radius:14px 4px 14px 14px;align-self:flex-end}.ng-bb.eu small{color:#94A3B8}
  .ng-sis{align-self:center;background:#E2E8F0;color:#1E293B;font-size:.74rem;font-weight:700;border-radius:999px;padding:4px 11px;text-align:center}
  .ng-ctl{padding:16px 22px 20px;border-top:1px solid #EEF1F5}
  .ng-vrow{display:flex;justify-content:space-between;align-items:flex-end;gap:10px}.ng-val{font:900 1.6rem var(--fonte,Inter,sans-serif);color:#0F172A;margin-top:2px}.ng-mm{color:#475569;font-weight:700;font-size:.8rem}
  .ng-range{width:100%;margin:10px 0 4px;accent-color:#16A34A;height:22px;cursor:pointer}
  .ng-chips{display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin-top:8px}.ng-chips .ng-lbl{min-width:124px}
  .ng-chip{border:1px solid #E2E8F0;background:#fff;border-radius:999px;padding:6px 11px;font:700 .8rem var(--fonte,Inter,sans-serif);color:#334155;cursor:pointer}
  .ng-chip:hover{border-color:#94A3B8}.ng-chip.on{background:#0F172A !important;color:#fff !important;border-color:#0F172A}
  .ng-mt{display:inline-flex;align-items:center;gap:6px;font-weight:700;font-size:.82rem;color:#334155}
  .ng-num{width:76px;border:1px solid #93C5FD;border-radius:10px;padding:6px 8px;font-weight:800;color:#0F172A}
  .ng-sel{border:1px solid #93C5FD;background:#EFF6FF;border-radius:10px;padding:6px 9px;font-weight:700;color:#0F172A;max-width:100%}
  .ng-acts{display:grid;grid-template-columns:1.2fr 1.3fr .7fr;gap:10px;margin-top:14px}.ng-acts.um{grid-template-columns:1fr}
  .ng-btn{border:1px solid #CBD5E1;background:#fff;border-radius:12px;padding:12px 14px;font:800 .9rem var(--fonte,Inter,sans-serif);color:#0F172A;cursor:pointer}
  .ng-btn.g{background:#16A34A !important;border-color:#16A34A !important;color:#fff !important}.ng-btn.d{background:#0F172A !important;border-color:#0F172A !important;color:#fff !important}.ng-btn.r{color:#B91C1C;border-color:#FCA5A5}
  .ng-fim{font-weight:800;color:#334155;padding:6px 0}.ng-fim.ok{color:#166534}
  @media (max-width:820px){ .ng-top{grid-template-columns:1fr;text-align:center} .ng-cl,.ng-cl.dir{justify-content:center;padding-right:0} .ng-mid{grid-template-columns:1fr} .ng-of{border-right:0} .ng-acts{grid-template-columns:1fr} }
  `;
  document.head.appendChild(css);
})();
