/* =====================================================================
   FootVR · v3.60 · EMPRÉSTIMOS (Opção A aprovada) — só no visual novo
   - Aba Empréstimos: vitrine de cartas em "jovens para rodagem" e "experientes",
     com custo total estimado, papel que teria no seu time e chance de aceitarem.
   - Pedido de empréstimo: mesa frente a frente, taxa numa barra, divisão do salário
     e cláusulas com efeito real:
       · Opção de compra: o clube exige ~20% a mais de taxa; você pode comprar depois por um preço fixo
       · Garantia de jogos: o clube aceita ~15% menos de taxa; o jogador chega mais motivado
   ===================================================================== */
(function(){
  'use strict';
  if (window.FOOTVR_CLASSICO || typeof painelEmprestimos !== 'function' || typeof popupDeal !== 'function') return;
  const H = s => (typeof esc === 'function' ? esc(String(s == null ? '' : s)) : String(s == null ? '' : s));
  const din = v => (typeof dinheiro === 'function' ? dinheiro(v) : 'R$ ' + v);
  const NR = () => (typeof N_RODADAS === 'number' ? N_RODADAS : 38);
  function hexRgb(h){ h = String(h || '').replace('#', ''); if (h.length === 3) h = h.split('').map(c => c + c).join(''); const n = parseInt(h, 16); return isNaN(n) || h.length !== 6 ? null : [n >> 16 & 255, n >> 8 & 255, n & 255]; }
  const lum = h => { const c = hexRgb(h); return c ? (c[0] * .299 + c[1] * .587 + c[2] * .114) : 0; };
  const tom = (h, f) => { const c = hexRgb(h) || [30, 41, 59]; return `rgb(${c.map(v => Math.min(255, Math.round(v * f))).join(',')})`; };
  function fundo(t){ let b = lum(t.c1) < 170 ? t.c1 : (lum(t.c2) < 170 ? t.c2 : '#1E293B'); if (lum(b) < 28) b = '#1F2937'; return `linear-gradient(135deg,${tom(b, 1.05)},${tom(b, .55)})`; }

  /* ---------- estimativas (mesma regra do pedido do jogo) ---------- */
  const EUR_DIVS = new Set(['E', 'PL', 'CH', 'LL', 'LL2', 'SA', 'SB', 'BL', 'BL2', 'L1', 'L2', 'LP', 'LP2', 'NED', 'BEL', 'SCO', 'GRE', 'AUT', 'DEN', 'UKR', 'TR', 'SUI', 'CRO']);
  const BR_DIVS = new Set(['A', 'B', 'C', 'D', 'L']);
  function calcChanceConvencerEur(p, de, campos, lim) {
    const m = typeof meu === 'function' ? meu() : null;
    if (!p || !de || !m) return 30;
    const isJovem = p.age <= 22;
    let rank = 99; try { rank = typeof rankNoTime === 'function' ? rankNoTime(de, p) : 99; } catch (e) {}
    const isReserva = p.morale < 45 || rank > 11 || p.papel === 'Reserva';
    const nacNorm = String(p.nac || '').trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    const ehBrasileiro = nacNorm === 'brasil' || nacNorm === 'brazil';
    // Base baixa: difícil sair da Europa para o Brasil
    let ch = p.ovr >= 82 ? 12 : p.ovr >= 79 ? 18 : p.ovr >= 77 ? 24 : 30;
    if (isJovem) ch += 10;
    else if (isReserva) ch += 12;
    if (ehBrasileiro) ch += 18;
    if (m.div === 'A' && (m.base || 70) >= 76) ch += 10;
    else if (m.div !== 'A') ch -= 14;
    if (campos) {
      if (campos.garantia) ch += 24;
      const pc = Math.round(+campos.salPct || 0);
      if (pc >= 100) ch += 14;
      else if (pc >= 85) ch += 7;
      else if (pc < 75) ch -= 10;
      if (lim && lim.taxaMin && (+campos.taxa || 0) >= lim.taxaMin * 1.25) ch += 10;
      if (campos.opcaoCompra) ch += 5;
    }
    return Math.max(8, Math.min(82, Math.round(ch)));
  }
  window.calcChanceConvencerEur = calcChanceConvencerEur;

  function regra(p, de){
    const jovem = p.age <= 22;
    let rank = 99; try { rank = typeof rankNoTime === 'function' ? rankNoTime(de, p) : 99; } catch (e) {}
    const reserva = p.morale < 45 || rank > 11 || p.papel === 'Reserva';
    let sit = ''; try { sit = situacaoNoTime(de, p); } catch (e) {}
    const tit = !jovem && !reserva && sit === 'Titular';
    const v = typeof valor === 'function' ? valor(p) : 0, cl = (x, a, b) => Math.max(a, Math.min(b, x));
    const m = typeof meu === 'function' ? meu() : null;
    const eurBrDificil = EUR_DIVS.has(de.div) && p.ovr >= 75 && m && BR_DIVS.has(m.div);
    let salEf = p.sal || 0;
    if (EUR_DIVS.has(de.div) && p.ovr >= 75 && typeof salMercado === 'function') {
      const piso = Math.round(salMercado(p) * (p.ovr >= 80 ? 1.55 : 1.3));
      if (salEf < piso) salEf = piso;
    }
    let tMin, pMin;
    if (eurBrDificil) {
      const multEur = p.ovr >= 80 ? 2.4 : 1.8;
      const baseT = jovem ? cl(v * .032, 180, 1200) : reserva ? cl(v * .045, 250, 1800) : cl(v * .07, 400, 3200);
      tMin = Math.round(baseT * (multEur / 1.8));
      pMin = jovem ? 75 : (p.ovr >= 79 ? 100 : 85);
    } else {
      tMin = jovem ? Math.round(cl(v * .015, 30, 250)) : reserva ? Math.round(cl(v * .025, 50, 450)) : Math.round(cl(v * .045, 100, 1200));
      pMin = jovem ? 50 : reserva ? 70 : 80;
    }
    const nega = tit && p.ovr >= 79 && de.div === 'A';
    return { jovem, reserva, tit, tMin, pMin, nega, eurBrDificil, custo: tMin + Math.round(salEf * NR() * pMin / 100) };
  }
  function papelNoMeu(p){
    const m = meu(), mesmos = (m.players || []).filter(q => (typeof filtraPos === 'function' ? filtraPos(q, p.pos) : q.pos === p.pos) && q.emp === undefined).sort((a, b) => b.ovr - a.ovr);
    const pos = mesmos.filter(q => q.ovr > p.ovr).length;
    return pos === 0 ? ['Titular', 'ok'] : pos <= 1 ? ['Rotação', 'q'] : ['Reserva', 'nt'];
  }

  /* ---------- vitrine ---------- */
  function vitrine(){
    const disp = [];
    // v3.61: clubes do mundo todo (antes só Séries A e B), com filtro de região
    const BR = new Set(['A', 'B', 'C', 'D', 'L']), EUR = new Set(['E', 'PL', 'CH', 'LL', 'LL2', 'SA', 'SB', 'BL', 'BL2', 'L1', 'L2', 'LP', 'LP2', 'NED', 'BEL', 'SCO', 'GRE', 'AUT', 'DEN', 'UKR', 'TR', 'SUI', 'CRO']);
    const reg = t => BR.has(t.div) ? 'BR' : EUR.has(t.div) ? 'EUR' : 'MUN';
    const rf = ui.epReg || '';
    try { (S.teams || []).forEach(t => { if (!t || t.id === S.user || !(t.players || []).length || (rf && reg(t) !== rf)) return; t.players.forEach(p => {
      if (p.emp !== undefined || !emprestavel(t, p)) return;
      if (!BR.has(t.div) && p.ovr >= 82 && p.age >= 23) return;          // craques dos grandes de fora não vêm emprestados
      if (typeof filtraPos === 'function' && !filtraPos(p, ui.filtroPos)) return;
      disp.push({ p, t }); }); }); } catch (e) {}
    const teto = ui.epCusto ? +ui.epCusto : 0;
    const vistos = new Set();   // o mesmo jogador às vezes está em dois clubes da base: mostra uma vez
    const lista = disp.map(x => ({ ...x, r: regra(x.p, x.t) })).filter(x => !x.r.nega && (!teto || x.r.custo <= teto)).sort((a, b) => b.p.ovr - a.p.ovr)
      .filter(x => { const k = x.p.name + '|' + x.p.age; if (vistos.has(k)) return false; vistos.add(k); return true; });
    const jov = lista.filter(x => x.r.jovem), exp = lista.filter(x => !x.r.jovem);
    const mais = ui.epPor === 0 ? Infinity : (ui.epPor || 50);
    const porSel = `<label class="ep-por">Mostrar <select data-ep-por>${[[50, "50"], [100, "100"], [200, "200"], [300, "300"], [0, "Todos"]].map(([v, t]) => `<option value="${v}" ${(ui.epPor === undefined ? 50 : ui.epPor) === v ? "selected" : ""}>${t}</option>`).join("")}</select> por grupo · ${jov.length} jovens e ${exp.length} experientes</label>`;
    const carta = ({ p, t, r }) => { const pp = papelNoMeu(p), ch = r.eurBrDificil ? ['d', '🌍 Difícil (Europa)'] : r.tit ? ['q', 'Talvez'] : ['ok', 'Aceitam fácil'];
      return `<div class="ep-c" data-acao="neg-emp" data-v="${H(p.id)}" data-t="${t.id}" title="Pedir ${H(p.name)} emprestado">
        <div class="ep-t" style="background:${fundo(t)}"><span class="o">${p.ovr}</span><div><b>${H(p.name)}</b><small>${H(p.pos)} · ${p.age} anos${p.pot && p.pot > p.ovr ? ' · POT ' + p.pot : ''} · ${H(t.short || t.name)}</small></div><span class="ep-esc">${typeof crest === 'function' ? crest(t, 26) : ''}</span></div>
        <div class="ep-b"><div><small>Custo total</small><b>${din(r.custo)}</b></div><div><small>No seu time</small><b class="${pp[1]}">${pp[0]}</b></div></div>
        <div class="ep-f"><span class="ep-p ${ch[0]}">${ch[1]}</span><span class="ep-p nt">paga ${r.pMin}% do salário</span><span class="ep-go">Pedir ▶</span></div></div>`; };
    const chip = (attr, v, atual, txt) => `<button type="button" class="ep-chip ${String(atual) === String(v) ? 'on' : ''}" ${attr}="${v}">${txt}</button>`;
    return `<div class="ep-sec">
      <div class="ep-hd"><h3>Pedir emprestado <small>${lista.length} jogadores disponíveis</small></h3>
        <div class="ep-filt"><span>Posição</span>${[['', 'Todas'], ['GOL', 'GOL'], ['ZAG', 'ZAG'], ['LAT', 'LAT'], ['VOL', 'VOL'], ['MEI', 'MEI'], ['ATA', 'ATA']].map(([v, n]) => chip('data-ep-pos', v, ui.filtroPos || '', n)).join('')}
          <span style="margin-left:8px">Região</span>${[['', 'Mundo todo'], ['BR', 'Brasil'], ['EUR', 'Europa'], ['MUN', 'Resto do mundo']].map(([v, n]) => chip('data-ep-reg', v, ui.epReg || '', n)).join('')}
          <span style="margin-left:8px">Custo até</span>${[['1000', 'R$ 1 mi'], ['3000', 'R$ 3 mi'], ['', 'Qualquer']].map(([v, n]) => chip('data-ep-custo', v, ui.epCusto || '', n)).join('')}</div></div>
      <div class="ep-grp">🌱 Jovens para rodagem <small>o clube quer que eles joguem</small></div>
      <div class="ep-grid">${jov.slice(0, mais).map(carta).join('') || '<p class="ep-vazio">Nenhum jovem com esses filtros.</p>'}</div>
      <div class="ep-grp">🧓 Experientes <small>reservas que o clube libera</small></div>
      <div class="ep-grid">${exp.slice(0, mais).map(carta).join('') || '<p class="ep-vazio">Nenhum jogador experiente com esses filtros.</p>'}</div>
      <div class="ep-more">${porSel}</div>
    </div>`;
  }
  const _pe = painelEmprestimos;
  painelEmprestimos = function(){
    let html = _pe.apply(this, arguments);
    try {
      const i = html.indexOf('Disponíveis no Mercado para Empréstimo');
      if (i > 0) { const ini = html.lastIndexOf('<div style="margin-top:22px">', i); if (ini >= 0) html = html.slice(0, ini) + vitrine(); }
      html = avisoEmp() + html;
    } catch (e) {}
    return html;
  };
  /* v3.79: aviso no topo da página de Empréstimos quando um empréstimo é fechado */
  function avisoEmp() {
    const a = ui.epAviso; if (!a) return '';
    const de = (S.teams || []).find(tm => String(tm.id) === String(a.tid));
    const escudo = typeof crest === 'function' && de ? crest(de, 40) : '';
    const extras = [a.taxa ? `taxa de ${din(a.taxa)}` : 'sem taxa', `você paga ${a.salPct}% do salário`,
      a.opc ? `🛒 opção de compra por ${din(a.opc)}` : '', a.gar ? '⏱️ garantia de jogos' : ''].filter(Boolean).join(' · ');
    return `<div class="ep-aviso">${escudo}<div><b>✅ Empréstimo fechado! ${H(a.nome)} chega do ${H(a.clube)}</b>
      <small>${H(a.pos)} · ${a.age} anos · força ${a.ovr} · até o fim da temporada · ${extras}</small></div>
      <button type="button" class="ep-aviso-x" data-ep-aviso-x="1" title="Fechar">✕</button></div>`;
  }
  document.addEventListener('click', ev => {
    if (!(ev.target.closest && ev.target.closest('[data-ep-aviso-x]'))) return;
    ev.stopPropagation(); ui.epAviso = null; const y = window.scrollY; render(); window.scrollTo(0, y);
  }, true);
  document.addEventListener('click', ev => {
    const b = ev.target.closest && ev.target.closest('[data-ep-pos],[data-ep-custo],[data-ep-reg],[data-ep-mais],[data-ep-comprar]'); if (!b) return;
    ev.stopPropagation();
    if (b.dataset.epComprar) { comprar(b.dataset.epComprar); return; }
    if (b.dataset.epPos !== undefined) ui.filtroPos = b.dataset.epPos;
    else if (b.dataset.epCusto !== undefined) ui.epCusto = b.dataset.epCusto;
    else if (b.dataset.epReg !== undefined) { ui.epReg = b.dataset.epReg; }
    else ui.epMais = (ui.epMais || 10) + 10;
    const y = window.scrollY; render(); window.scrollTo(0, y);
  }, true);

  document.addEventListener('change', ev => {
    const s = ev.target.closest && ev.target.closest('[data-ep-por]'); if (!s) return;
    ui.epPor = +s.value; const y = window.scrollY; render(); window.scrollTo(0, y);
  }, true);

  /* ---------- compra em definitivo dos emprestados ao seu clube ----------
     v4.25: o dono sempre conversa. Se conta com o jogador, explica o motivo e cobra mais caro;
     dá para fazer contraproposta (até 3 conversas por janela). */
  function notaMedia(p){ const n = (p.notas || []).map(Number).filter(x => !isNaN(x) && x > 0); return n.length ? n.reduce((a, b) => a + b, 0) / n.length : 0; }
  function ofertaDono(p){
    const dono = S.teams[p.emp]; if (!dono) return { ok: false, motivo: 'Clube dono não encontrado.' };
    if (p.opcaoCompra) return { ok: true, preco: p.opcaoCompra.valor, opcao: true, motivo: 'Opção de compra prevista no contrato de empréstimo.' };
    const nivel = typeof mediaOvr === 'function' ? mediaOvr(dono) : 65;
    const ctx = p.emp11 = p.emp11 || {};
    if (ctx.temp !== S.temporada || ctx.v !== 25) {   // decisão fixa por temporada (não muda a cada clique)
      let h = 0; String(p.id + S.temporada).split('').forEach(c => { h = (h * 31 + c.charCodeAt(0)) >>> 0; });
      const sorte = (h % 100) / 100;
      const pecaChave = p.ovr >= nivel + 4 && p.age <= 26;
      ctx.v = 25; ctx.temp = S.temporada; ctx.tent = 0; ctx.fim = null; ctx.pedido = null;
      ctx.tipo = pecaChave ? 'chave' : sorte < (p.age >= 27 ? .9 : .7) ? 'vende' : 'espera';
      ctx.fator = ctx.tipo === 'chave' ? 1.6 + sorte * .5 : ctx.tipo === 'espera' ? 1.35 + sorte * .3 : 1.05 + sorte * .3;
    }
    const md = notaMedia(p), joga = md >= 7 ? 1.15 : md >= 6.8 ? 1.07 : 1;   // indo bem no seu time, o dono cobra mais
    const base = valor(p) * ctx.fator * joga;
    const preco = ctx.pedido || (typeof arred === 'function' ? arred(base) : Math.round(base));
    let motivo;
    if (ctx.tipo === 'chave') motivo = `O ${dono.name} conta com ele na volta: overall ${p.ovr}, acima da média do elenco deles (${Math.round(nivel)}). Para liberar, cobra bem acima do valor.`;
    else if (ctx.tipo === 'espera') motivo = `O ${dono.name} preferia esperar o fim do empréstimo para decidir. Vende, mas pedindo mais.`;
    else motivo = `O ${dono.name} aceita vender pelo preço de mercado.`;
    if (joga > 1) motivo += ` Como ele está indo bem com você (nota ${md.toFixed(1).replace('.', ',')}), o preço subiu.`;
    const encerrado = ctx.fim != null && S.dia < ctx.fim;
    return { ok: true, preco, caro: ctx.tipo !== 'vende', motivo, encerrado, ctx, dono, md };
  }
  function efetivar(p, preco, dono){
    const m = meu();
    m.caixa -= preco; if (dono) dono.caixa = (dono.caixa || 0) + preco;
    delete p.emp; delete p.empCredito; delete p.empSalMeu; delete p.emp11; delete p.opcaoCompra; delete p.empGarantia; p.anos = 3;
    try { if (typeof registrarTransf === 'function') registrarTransf({ de: dono ? dono.name : 'Clube', para: m.name, nome: p.name, pos: p.pos, valor: preco }); } catch (e) {}
    try { inbox('mer', `${p.name} comprado em definitivo`, `Você comprou ${p.name} do ${dono ? dono.name : 'clube dono'} por ${din(preco)}. Contrato de 3 anos.`); } catch (e) {}
    try { if (typeof noticia === 'function') noticia(`${m.name} compra ${p.name} em definitivo do ${dono ? dono.name : 'clube dono'} por ${din(preco)}.`); } catch (e) {}
    aviso(`${p.name} agora é seu em definitivo.`); fecharMesa(); salvar(); render();
  }
  // mesa de compra
  let mesaPid = null, mesaMsg = null;
  function fecharMesa(){ mesaPid = null; mesaMsg = null; const o = document.getElementById('ep-cmp'); if (o) o.remove(); }
  function abrirMesa(pid){ mesaPid = pid; mesaMsg = null; desenharMesa(); }
  function desenharMesa(){
    const p = mesaPid && jog(meu(), mesaPid); if (!p || p.emp === undefined) { fecharMesa(); return; }
    const of = ofertaDono(p), m = meu(), jan = of.opcao || typeof janelaAberta !== 'function' || janelaAberta();
    const tent = of.ctx ? of.ctx.tent : 0, sugerida = Math.round(of.preco * .9 / 100) / 10;
    let o = document.getElementById('ep-cmp'); if (!o) { o = document.createElement('div'); o.id = 'ep-cmp'; document.body.appendChild(o); }
    const bloq = !jan ? 'A compra em definitivo só pode ser feita com a janela de transferências aberta.' : of.encerrado ? `O ${of.dono.name} encerrou a conversa. Tente de novo daqui a ${of.ctx.fim - S.dia} dia(s).` : m.caixa < of.preco * .7 ? `Seu caixa (${din(m.caixa)}) está bem abaixo do que eles pedem.` : '';
    o.innerHTML = `<div class="ep-cmp-box" role="dialog" aria-label="Comprar ${H(p.name)}">
      <div class="ep-cmp-top"><div><small>COMPRA EM DEFINITIVO</small><b>${H(p.name)}</b><span>${H(p.pos)} · ${p.age} anos · overall ${p.ovr}</span></div>
        <div class="ep-cmp-dono">${of.dono && typeof crest === 'function' ? crest(of.dono, 30) : ''}<span>${of.dono ? H(of.dono.name) : ''}</span></div>
        <button type="button" class="ep-cmp-x" data-epc="fechar" aria-label="Fechar">×</button></div>
      <div class="ep-cmp-corpo">
        <div class="ep-cmp-mot ${of.caro ? 'caro' : ''}">${of.caro ? '⚠️ ' : '✅ '}${H(of.motivo)}</div>
        <div class="ep-cmp-nums"><div><small>Valor de mercado</small><b>${din(valor(p))}</b></div><div><small>Eles pedem</small><b>${din(of.preco)}</b></div><div><small>Seu caixa</small><b>${din(m.caixa)}</b></div></div>
        ${mesaMsg ? `<div class="ep-cmp-resp ${mesaMsg.tom}">${H(mesaMsg.txt)}</div>` : ''}
        ${bloq ? `<p class="ep-cmp-bloq">${H(bloq)}</p>` : `
        <label class="ep-cmp-of">Sua oferta (R$ mi)<input type="number" id="ep-cmp-val" min="0" step="0.1" value="${sugerida}"></label>
        <div class="ep-cmp-acts"><button type="button" class="ep-b sec" data-epc="ofertar" ${of.opcao || tent >= 3 ? 'disabled' : ''}>Enviar oferta</button><button type="button" class="ep-b ok" data-epc="pagar" ${m.caixa < of.preco ? 'disabled' : ''}>Pagar ${din(of.preco)}</button></div>
        <p class="ep-cmp-dica">${of.opcao ? 'Opção do contrato: o preço é fixo.' : `Conversas nesta janela: ${tent} de 3. Oferta perto do pedido costuma virar contraproposta.`}</p>`}
      </div></div>`;
  }
  function ofertar(){
    const p = jog(meu(), mesaPid); if (!p) return; const of = ofertaDono(p), ctx = of.ctx; if (!ctx || of.encerrado) return;
    const v = Math.round(parseFloat(String((document.getElementById('ep-cmp-val') || {}).value || '0').replace(',', '.')) * 1000);
    if (!(v > 0)) { mesaMsg = { tom: 'neg', txt: 'Digite um valor.' }; desenharMesa(); return; }
    if (v > meu().caixa) { mesaMsg = { tom: 'neg', txt: `Você não tem ${din(v)} em caixa.` }; desenharMesa(); return; }
    ctx.tent++;
    if (v >= of.preco) { efetivar(p, v, of.dono); return; }
    const r = v / of.preco;
    if (r >= .88) { const contra = typeof arred === 'function' ? arred((v + of.preco) / 2) : Math.round((v + of.preco) / 2); ctx.pedido = contra; mesaMsg = { tom: 'meio', txt: `"Chegamos perto. Fechamos por ${din(contra)}."` }; }
    else if (r >= .7) mesaMsg = { tom: 'neg', txt: `"Está longe do que queremos. Abaixo de ${din(Math.round(of.preco * .88))} nem conversamos."` };
    else mesaMsg = { tom: 'neg', txt: '"Com todo respeito, isso nem chega a ser uma proposta."' };
    if (ctx.tent >= 3 && !(v >= of.preco)) { ctx.fim = S.dia + 21; mesaMsg.txt += ` O ${of.dono.name} encerrou a conversa por enquanto.`; }
    try { salvar(); } catch (e) {}
    desenharMesa();
  }
  document.addEventListener('click', ev => {
    const b = ev.target.closest && ev.target.closest('[data-epc]'); if (!b) { if (ev.target.id === 'ep-cmp') fecharMesa(); return; }
    ev.stopPropagation(); const a = b.dataset.epc;
    if (a === 'fechar') fecharMesa();
    else if (a === 'ofertar') ofertar();
    else if (a === 'pagar') { const p = jog(meu(), mesaPid); if (!p) return; const of = ofertaDono(p); if (meu().caixa >= of.preco) efetivar(p, of.preco, of.dono); }
  }, true);
  document.addEventListener('keydown', ev => { if (ev.key === 'Escape' && mesaPid) fecharMesa(); });
  function comprar(pid){ abrirMesa(pid); }
  // célula "Compra" da tabela de emprestados (usada pela tabela nova no app.js)
  function celulaCompra(p){
    const of = ofertaDono(p); if (!of.ok) return '<span class="ep-nao">Indisponível</span>';
    return `<button type="button" class="ep-comprar ${of.caro ? 'caro' : ''}" data-ep-comprar="${H(p.id)}" title="${H(of.motivo)}">${of.caro ? 'Negociar' : 'Comprar'}<small>${of.caro ? 'pedem ' : ''}${din(of.preco)}</small></button>${of.caro ? `<span class="ep-motivo">${of.opcao ? '' : of.encerrado ? 'conversa encerrada' : 'dono cobra mais caro'}</span>` : ''}`;
  }
  window.FV_EMP_COMPRA = { celulaCompra, ofertaDono, notaMedia, abrirMesa };
  function botoesCompra(){
    try {
      if (typeof tela === 'undefined' || tela !== 'mercado' || ui.mercado !== 'emprestimos') return;
      if (mesaPid) desenharMesa();
      meu().players.filter(p => p.emp !== undefined && p.emp !== S.user).forEach(p => {
        const dev = document.querySelector(`[data-acao="devolver"][data-v="${CSS.escape(String(p.id))}"]`);
        if (!dev || dev.closest('tr').querySelector('[data-ep-comprar],.ep-nao,.ep-cel')) return;
        dev.insertAdjacentHTML('beforebegin', celulaCompra(p));
      });
    } catch (e) {}
  }
  /* ---------- compra direta pelo clube dono (quebra de empréstimo) ---------- */
  function resolverRecall(acao){
    const rc = S && S.recallEmp; if (!rc) return;
    const m = meu(), p = jog(m, rc.pid);
    const dono = S.teams[rc.donoId], comp = S.teams[rc.compId];
    if (!p || p.emp === undefined) { S.recallEmp = null; salvar(); render(); return; }
    if (acao === 'cobrir') {
      if (m.caixa < rc.precoIgualar) { aviso(`Caixa insuficiente (${din(m.caixa)}). Você precisa de ${din(rc.precoIgualar)} para ${rc.temOpcao ? 'exercer o direito de compra' : 'cobrir a oferta'}.`); return; }
      S.recallEmp = null;
      efetivar(p, rc.precoIgualar, dono);
      return;
    }
    // Aceitar quebra do empréstimo: jogador sai do seu elenco e vai em definitivo para o comprador
    m.players = m.players.filter(x => String(x.id) !== String(p.id));
    if (Array.isArray(m.lineup)) m.lineup = m.lineup.filter(id => String(id) !== String(p.id));
    delete p.emp; delete p.empCredito; delete p.empSalMeu; delete p.emp11; delete p.opcaoCompra; delete p.empGarantia;
    p.anos = 3;
    if (comp && Array.isArray(comp.players)) {
      comp.players.push(p);
      comp.caixa = Math.max(0, (comp.caixa || 0) - rc.valorComp);
    }
    if (dono) dono.caixa = (dono.caixa || 0) + rc.valorComp;
    m.caixa = (m.caixa || 0) + rc.indenizacao;
    S.recallEmp = null;
    try { if (typeof registrarTransf === 'function') registrarTransf({ de: dono ? dono.name : 'Clube', para: comp ? comp.name : rc.compNome, nome: p.name, pos: p.pos, valor: rc.valorComp }); } catch (e) {}
    try { inbox('mer', `Empréstimo encerrado: ${p.name} vendido ao ${rc.compNome}`, `O ${rc.donoNome} aceitou a proposta de ${din(rc.valorComp)} do ${rc.compNome} e encerrou o empréstimo de ${p.name}. Seu clube recebeu ${din(rc.indenizacao)} de indenização pela quebra antecipada.`); } catch (e) {}
    try { if (typeof noticia === 'function') noticia(`${rc.compNome} compra ${p.name} direto do ${rc.donoNome} por ${din(rc.valorComp)}, encerrando empréstimo no ${m.name}.`); } catch (e) {}
    aviso(`Empréstimo de ${p.name} encerrado. Indenização de ${din(rc.indenizacao)} creditada no caixa.`);
    try { salvar(); } catch (e) {}
    render();
  }

  let _ultDiaRecallCheck = -1;
  function verificarRecallEmprestimo(){
    try {
      if (!S || !S.teams || !S._initConcluido) return;
      const m = meu(); if (!m || !Array.isArray(m.players)) return;
      if (S.recallEmp) {
        const pAt = jog(m, S.recallEmp.pid);
        if (!pAt || pAt.emp === undefined) { S.recallEmp = null; return; }
        if (S.dia > S.recallEmp.expira) { resolverRecall('devolver'); return; }
        return;
      }
      if (_ultDiaRecallCheck === S.dia) return;
      _ultDiaRecallCheck = S.dia;
      if (typeof janelaAberta === 'function' && !janelaAberta()) return;
      if (S._ultRecallDia != null && S.dia - S._ultRecallDia < 14) return;
      const emps = m.players.filter(p => p.emp !== undefined && p.emp !== S.user && S.teams[p.emp] && p.ovr >= 72);
      if (!emps.length) return;
      if (Math.random() > 0.045) return;
      const p = emps.slice().sort((a, b) => b.ovr - a.ovr)[0];
      const dono = S.teams[p.emp]; if (!dono) return;
      const comps = S.teams.filter(t => t.id !== S.user && t.id !== dono.id && (t.caixa || 0) >= valor(p) * 0.9 && (t.players || []).length < 30);
      if (!comps.length) return;
      const comp = comps[Math.floor(Math.random() * Math.min(8, comps.length))];
      const valorComp = typeof arred === 'function' ? arred(valor(p) * (1.05 + Math.random() * 0.25)) : Math.round(valor(p) * 1.15);
      const temOpcao = !!(p.opcaoCompra && p.opcaoCompra.valor > 0);
      const precoIgualar = temOpcao ? p.opcaoCompra.valor : valorComp;
      const indenizacao = Math.max(150, Math.round(valorComp * 0.1));
      S._ultRecallDia = S.dia;
      S.recallEmp = { id: 'rc_' + Date.now(), pid: p.id, nome: p.name, pos: p.pos, ovr: p.ovr, donoId: dono.id, donoNome: dono.name, compId: comp.id, compNome: comp.name, valorComp, precoIgualar, temOpcao, indenizacao, expira: S.dia + 3, dia: S.dia };
      try {
        inbox('mer', `⚠️ ${comp.name} tenta comprar ${p.name} direto do ${dono.name}!`, `O ${comp.name} formalizou proposta de ${din(valorComp)} direto ao ${dono.name} (clube dono de ${p.name}). Como ele está emprestado ao seu time, o ${dono.name} quer encerrar o empréstimo agora. Você tem até 3 dias para ${temOpcao ? 'exercer seu direito de compra (' + din(precoIgualar) + ')' : 'cobrir a oferta (' + din(precoIgualar) + ')'} ou aceitar a devolução com indenização de ${din(indenizacao)}.`, { pid: p.id, urgente: true });
      } catch (e) {}
      try { salvar(); } catch (e) {}
    } catch (e) {}
  }

  function desenharBannerRecall(){
    const old = document.getElementById('ep-recall-bar');
    if (old) old.remove();
    const rc = S && S.recallEmp;
    if (!rc || typeof tela === 'undefined' || !['hub', 'inbox', 'elenco', 'mercado'].includes(tela)) return;
    const host = document.querySelector('.fm-content, .v32-content, main');
    if (!host) return;
    const m = meu(), podePagar = m && m.caixa >= rc.precoIgualar;
    const div = document.createElement('div');
    div.id = 'ep-recall-bar';
    div.style.cssText = 'margin:0 0 14px;padding:14px 16px;border-radius:14px;background:linear-gradient(135deg,#fffbeb,#fef3c7);border:2px solid #f59e0b;color:#0f172a;display:flex;align-items:center;justify-content:space-between;gap:14px;flex-wrap:wrap;box-shadow:0 8px 22px -12px rgba(217,119,6,.45)';
    div.innerHTML = `<div style="flex:1;min-width:260px">
      <div style="font-size:.72rem;font-weight:900;letter-spacing:.06em;text-transform:uppercase;color:#b45309">⚠️ AMEAÇA DE QUEBRA DE EMPRÉSTIMO · EXPIRA EM ${Math.max(0, rc.expira - S.dia)} DIA(S)</div>
      <div style="font-size:.94rem;font-weight:900;margin-top:2px">${H(rc.compNome)} quer comprar ${H(rc.nome)} (${H(rc.pos)} · ${rc.ovr}) direto do ${H(rc.donoNome)} por ${din(rc.valorComp)}!</div>
      <div style="font-size:.8rem;color:#475569;margin-top:3px">Como ele está apenas emprestado, você não pode vendê-lo — mas pode ${rc.temOpcao ? 'exercer seu direito de compra fixado em contrato' : 'cobrir a oferta direto com o clube dono'} ou aceitar a quebra recebendo <b>${din(rc.indenizacao)}</b> de indenização.</div>
    </div>
    <div style="display:flex;gap:8px;flex-wrap:wrap">
      <button type="button" data-rc="cobrir" style="padding:9px 14px;border-radius:10px;border:0;background:${podePagar ? '#16a34a' : '#94a3b8'};color:#fff;font-weight:800;font-size:.82rem;cursor:pointer">✍️ ${rc.temOpcao ? 'Exercer direito de compra' : 'Cobrir e comprar'} (${din(rc.precoIgualar)})</button>
      <button type="button" data-rc="devolver" style="padding:9px 14px;border-radius:10px;border:1px solid #cbd5e1;background:#fff;color:#0f172a;font-weight:800;font-size:.82rem;cursor:pointer">🤝 Aceitar quebra (+${din(rc.indenizacao)})</button>
    </div>`;
    host.prepend(div);
  }
  document.addEventListener('click', ev => {
    const b = ev.target.closest && ev.target.closest('[data-rc]'); if (!b) return;
    ev.preventDefault(); ev.stopPropagation();
    resolverRecall(b.dataset.rc);
  }, true);

  const _r = render; render = function(){ verificarRecallEmprestimo(); const r = _r.apply(this, arguments); botoesCompra(); desenharBannerRecall(); return r; };

  /* ---------- mesa do pedido de empréstimo ---------- */
  const _pd = popupDeal;
  popupDeal = function(){
    const d = ui.deal;
    if (!d || d.tipo !== 'empin') return _pd.apply(this, arguments);
    try { return mesa(d); } catch (e) { try { console.warn('emprestimo-novo', e); } catch (x) {} return _pd.apply(this, arguments); }
  };
  function mesa(d){
    const m = meu(), de = (S.teams || []).find(t => String(t.id) === String(d.tid)) || S.teams[d.tid];
    const p = (de ? jog(de, d.pid) : null) || (d.concluido ? jog(m, d.pid) : null);
    if (!p) { ui.deal = null; return ''; }
    const c = d.campos = d.campos || {}, L = d.lim || {};
    const taxa = Math.round(+(d.concluido && d.atual ? d.atual.taxa : c.taxa) || 0);
    const pc = Math.max(0, Math.min(100, Math.round(+(d.concluido && d.atual ? d.atual.salPct : c.salPct) || 0)));
    const sal = p.sal || 0, minha = Math.round(sal * pc / 100), deles = Math.max(0, sal - minha), totSal = minha * NR(), total = taxa + totSal;
    const tmin = L.taxaMin || 100, mn = Math.max(10, Math.round(tmin * .4 / 10) * 10), mx = Math.max(Math.round(tmin * 3 / 10) * 10, taxa + 100);
    const a = d.atual, aberto = !d.fechado, podeEnviar = aberto && !d.semContraproposta && (d.tent || 0) < 4;
    const opc = !!c.opcaoCompra, gar = !!c.garantia;
    const e1 = typeof crest === 'function' ? crest(m, 44) : '', e2 = typeof crest === 'function' ? crest(de, 44) : '';
    const conv = (d.msgs || []).map(x => x.de === 'sis' ? `<div class="em-sis">${H(x.txt)}</div>` : `<div class="em-bb ${x.de === 'voce' ? 'eu' : ''}"><small>${x.de === 'voce' ? 'Você · Diretoria' : x.de === 'emp' ? 'Estafe de ' + H(p.name) : 'Diretoria do ' + H(de.short || de.name)}</small>${H(x.txt)}</div>`).join('');
    const precoCompra = Math.round(valor(p) * 1.1 / 100) * 100;
    const chEur = d.eurBrDificil ? calcChanceConvencerEur(p, de, c, L) : null;
    const chCor = chEur == null ? '' : chEur >= 55 ? '#15803D' : chEur >= 35 ? '#B45309' : '#B91C1C';
    const chBg = chEur == null ? '' : chEur >= 55 ? '#DCFCE7' : chEur >= 35 ? '#FEF3C7' : '#FEE2E2';
    const resumoFechado = d.concluido ? `
      <div class="em-ok-card">
        <div class="em-ok-hd">
          <span>✅ EMPRÉSTIMO OFICIALIZADO</span>
          <b>${H(p.name)} é o novo reforço do ${H(m.name)}!</b>
          <small>Chega do ${H(de.name)} por empréstimo até o fim da temporada${p.num ? ' · camisa #' + p.num : ''} · moral ${p.morale || 80}%</small>
        </div>
        <div class="em-ok-grid">
          <div><small>Taxa paga</small><b>${taxa > 0 ? din(taxa) : 'Sem taxa'}</b></div>
          <div><small>Sua parte do salário</small><b>${pc}% · ${din(minha)}/rod.</b></div>
          <div><small>${H(de.short || de.name)} paga</small><b>${100 - pc}% · ${din(deles)}/rod.</b></div>
          <div><small>Custo total (${NR()} rod.)</small><b>${din(total)}</b></div>
        </div>
        <div class="em-ok-tags">
          ${opc ? `<span class="em-ok-tag">🛒 Opção de compra fixada em <b>${din(precoCompra)}</b></span>` : ''}
          ${gar ? `<span class="em-ok-tag">⏱️ Garantia de jogos ativa (<b>+6 moral</b>)</span>` : ''}
          <span class="em-ok-tag">💰 Caixa atual: <b>${din(m.caixa)}</b></span>
        </div>
      </div>` : '';
    return `<div class="modal" data-acao="fundo-deal"><div class="modal-box em-box" role="dialog" aria-modal="true" aria-label="Pedido de empréstimo">
      <div class="em-top" style="--c1:${m.c1 || '#7A1F2B'};--c2:${de.c1 || '#334155'}">
        <div class="em-cl"><span class="em-esc">${e1}</span><div class="em-cl-txt"><small>VOCÊ PEDE</small><b>${H(m.name)}</b></div></div>
        <div class="em-jog"><div class="o">${p.ovr}</div><b>${H(p.name)}</b><small>${H(p.pos)} · ${p.age} anos${p.pot && p.pot > p.ovr ? ' · POT ' + p.pot : ''} · até o fim da temporada</small></div>
        <div class="em-cl dir"><div class="em-cl-txt"><small>EMPRESTA</small><b>${H(de.name)}</b></div><span class="em-esc">${e2}</span></div>
        <button class="em-x" data-acao="deal-fechar" aria-label="Fechar">×</button>
      </div>
      ${resumoFechado}
      <div class="em-chat">${conv}</div>
      ${d.eurBrDificil && aberto ? `<div class="em-eur-bar" style="background:${chBg};color:${chCor}">
        <div><b>🌍 Convencer a vir da Europa para o Brasil: <span id="em-eur-pct">${chEur}%</span></b>
        <small>Salário europeu alto · Garantia de jogos, 100% do salário e boa taxa aumentam suas chances.</small></div>
      </div>` : ''}
      ${aberto ? `
      ${a ? `<div class="em-mesa">Na mesa: taxa <b>${din(a.taxa)}</b> · você paga <b>${a.salPct}%</b> do salário${d.semContraproposta ? ' · palavra final' : ` · tentativa ${Math.min(d.tent || 0, 4)} de 4`}</div>` : ''}
      ${podeEnviar ? `<div class="em-sec"><div class="em-row"><div><span class="em-lbl">Taxa que você oferece</span><div class="em-val" id="em-taxa">${din(taxa)}</div></div><span class="em-mm">arraste · ${din(mn)} a ${din(mx)}</span></div>
        <input type="range" class="em-range" min="${mn}" max="${mx}" step="10" value="${Math.min(mx, Math.max(mn, taxa))}" data-em="taxa"></div>
      <div class="em-sec"><span class="em-lbl">Quem paga o salário (${din(sal)} por rodada)</span>
        <div class="em-split"><span style="flex:${Math.max(pc, 1)};background:${m.c1 || '#7A1F2B'}" id="em-sp1">Você ${pc}% · ${din(minha)}</span><span style="flex:${Math.max(100 - pc, 1)};background:#64748B" id="em-sp2">${H(de.short || de.name)} ${100 - pc}%</span></div>
        <div class="em-chips">${[0, 25, 50, 75, 100].map(v => `<button type="button" class="em-chip ${pc === v ? 'on' : ''}" data-em-pc="${v}">${v}%</button>`).join('')}</div></div>
      <div class="em-sec"><span class="em-lbl">Cláusulas</span>
        <div class="em-cl2">
          <button type="button" class="em-cla ${opc ? 'on' : ''}" data-em-cla="opcaoCompra"><b>🛒 Opção de compra</b><span>Você pode comprar por ${din(precoCompra)} até o fim do empréstimo. O ${H(de.short || de.name)} pede ~20% a mais de taxa.</span></button>
          <button type="button" class="em-cla ${gar ? 'on' : ''}" data-em-cla="garantia"><b>⏱️ Garantia de jogos</b><span>Você promete que ele joga. O clube aceita ~15% menos de taxa e ele chega mais motivado.</span></button>
        </div></div>` : ''}
      <div class="em-sec em-tot"><div><small>Taxa</small><b id="em-t1">${din(taxa)}</b></div><div><small>Salário (${NR()} rodadas)</small><b id="em-t2">${din(totSal)}</b></div><div class="big"><small>Você paga no total</small><b id="em-t3">${din(total)}</b></div></div>
      <div class="em-acts">
        ${a ? `<button class="em-btn g" data-acao="deal-aceitar">✓ Aceitar ${din(a.taxa)} · ${a.salPct}%</button>` : ''}
        ${podeEnviar ? `<button class="em-btn d" data-acao="deal-enviar">↺ Enviar proposta</button>` : ''}
        <button class="em-btn r" data-acao="deal-fechar">Encerrar</button>
      </div>` : `<div class="em-acts um"><button class="em-btn ${d.concluido ? 'g' : 'd'}" data-acao="deal-fechar">${d.concluido ? 'Concluir' : 'Fechar'}</button></div>`}
    </div></div>`;
  }
  // barra da taxa e da divisão do salário sem redesenhar tudo
  function atualizarTotais(){
    const d = ui.deal; if (!d || d.tipo !== 'empin') return;
    const de = S.teams[d.tid], p = de ? jog(de, d.pid) : null; if (!p) return;
    const taxa = Math.round(+d.campos.taxa || 0), pc = Math.round(+d.campos.salPct || 0), minha = Math.round((p.sal || 0) * pc / 100);
    const set = (id, t) => { const el = document.getElementById(id); if (el) el.textContent = t; };
    set('em-taxa', din(taxa)); set('em-t1', din(taxa)); set('em-t2', din(minha * NR())); set('em-t3', din(taxa + minha * NR()));
    if (d.eurBrDificil) {
      const ch = calcChanceConvencerEur(p, de, d.campos, d.lim);
      set('em-eur-pct', ch + '%');
    }
  }
  document.addEventListener('input', ev => { const r = ev.target; if (!r || !r.dataset || r.dataset.em !== 'taxa' || !ui.deal) return; ui.deal.campos.taxa = +r.value; atualizarTotais(); });
  document.addEventListener('click', ev => {
    const b = ev.target.closest && ev.target.closest('[data-em-pc],[data-em-cla]'); if (!b || !ui.deal) return;
    ev.stopPropagation();
    if (b.dataset.emPc !== undefined) ui.deal.campos.salPct = +b.dataset.emPc;
    else { const k = b.dataset.emCla; ui.deal.campos[k] = !ui.deal.campos[k]; }
    renderModal();
  }, true);

  // cláusulas mudam o que o clube aceita
  if (typeof responderDeal === 'function') {
    const _rd = responderDeal;
    responderDeal = function(){
      const d = ui.deal;
      if (!d || d.tipo !== 'empin' || !d.lim) return _rd.apply(this, arguments);
      const orig = d.lim.taxaMin, f = (d.campos.opcaoCompra ? 1.2 : 1) * (d.campos.garantia ? .85 : 1);
      d.lim.taxaMin = Math.round(orig * f);
      try { return _rd.apply(this, arguments); } finally { if (ui.deal === d && d.lim) d.lim.taxaMin = orig; }
    };
  }
  if (typeof concluirDeal === 'function') {
    const _cd = concluirDeal;
    concluirDeal = function(){
      const d = ui.deal, info = d && d.tipo === 'empin' ? { pid: d.pid, tid: d.tid, taxa: d.atual ? d.atual.taxa : 0, salPct: d.atual ? d.atual.salPct : 0,opc: !!(d.campos && d.campos.opcaoCompra), gar: !!(d.campos && d.campos.garantia) } : null;
      const r = _cd.apply(this, arguments);
      try {
        if (info) { const p = jog(meu(), info.pid); if (p && p.emp !== undefined) {
          if (info.opc) p.opcaoCompra = { valor: Math.round(valor(p) * 1.1 / 100) * 100, tid: info.tid };
          if (info.gar) { p.empGarantia = true; p.morale = Math.min(100, (p.morale || 60) + 6); }
          const de = (S.teams || []).find(tm => String(tm.id) === String(info.tid));
          ui.epAviso = { nome: p.name, pos: p.pos, ovr: p.ovr, age: p.age, clube: de ? de.name : '', tid: info.tid, taxa: info.taxa, salPct: info.salPct,
            opc: info.opc && p.opcaoCompra ? p.opcaoCompra.valor : 0, gar: info.gar };
        } }
      } catch (e) {}
      return r;
    };
  }

  const css = document.createElement('style');
  css.textContent = `
  .ep-sec{margin-top:22px}
  .ep-aviso{display:flex;align-items:center;gap:14px;background:#F0FDF4;border:1.5px solid #86EFAC;border-radius:16px;padding:12px 16px;margin:0 0 14px}
  .ep-aviso>div{flex:1}.ep-aviso b{display:block;font:900 15px var(--fonte,Inter,sans-serif);color:#14532D}
  .ep-aviso small{display:block;font:700 12.5px var(--fonte,Inter,sans-serif);color:#166534;margin-top:2px}
  .ep-aviso-x{border:0;background:#DCFCE7;color:#166534;width:30px;height:30px;border-radius:50%;font-weight:900;cursor:pointer;flex:none}
  .ep-hd{display:flex;justify-content:space-between;align-items:flex-end;gap:10px;flex-wrap:wrap;margin-bottom:6px}
  .ep-hd h3{margin:0;font:900 1.1rem var(--fonte,Inter,sans-serif);color:#0F172A}.ep-hd h3 small{color:#475569;font-weight:700;font-size:.8rem;margin-left:6px}
  .ep-filt{display:flex;align-items:center;gap:5px;flex-wrap:wrap}.ep-filt > span{color:#334155;font-weight:800;font-size:.78rem}
  .ep-chip{border:1px solid #E2E8F0;background:#fff;border-radius:999px;padding:6px 11px;font:700 .8rem var(--fonte,Inter,sans-serif);color:#334155;cursor:pointer}
  .ep-chip.on{background:#0F172A !important;color:#fff !important;border-color:#0F172A}
  .ep-grp{font:900 .78rem var(--fonte,Inter,sans-serif);letter-spacing:.06em;color:#334155;text-transform:uppercase;margin:14px 0 8px}.ep-grp small{text-transform:none;letter-spacing:0;font-weight:700;color:#64748B;margin-left:6px}
  .ep-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:10px}
  .ep-c{background:#fff;border:1px solid #E5E7EB;border-radius:16px;overflow:hidden;cursor:pointer;transition:transform .12s,box-shadow .12s}
  .ep-c:hover{transform:translateY(-2px);box-shadow:0 10px 22px rgba(15,23,42,.1)}
  .ep-t{padding:10px 12px;color:#fff;display:flex;gap:10px;align-items:center}
  .ep-t .o{font:900 1.5rem "Arial Black",sans-serif;color:#fff}.ep-t b{display:block;font-size:.92rem;color:#fff}.ep-t small{font-size:.74rem;color:#E2E8F0;font-weight:700}
  .ep-esc{margin-left:auto;width:36px;height:36px;border-radius:50%;background:#fff;display:grid;place-items:center;flex:none}.ep-esc img{max-width:26px;max-height:26px}
  .ep-b{padding:9px 12px;display:grid;grid-template-columns:1fr 1fr;gap:6px}
  .ep-b div{background:#F8FAFC;border-radius:9px;padding:5px 8px}.ep-b small{display:block;color:#475569;font-size:.68rem;font-weight:800}.ep-b b{font-size:.86rem;color:#0F172A}
  .ep-b b.ok{color:#15803D}.ep-b b.q{color:#B45309}
  .ep-f{display:flex;align-items:center;gap:5px;padding:0 12px 10px;flex-wrap:wrap}
  .ep-p{font:800 .7rem var(--fonte,Inter,sans-serif);border-radius:999px;padding:3px 8px}.ep-p.ok{background:#DCFCE7;color:#166534}.ep-p.q{background:#FEF3C7;color:#92400E}.ep-p.d{background:#FEE2E2;color:#B91C1C}.ep-p.nt{background:#F1F5F9;color:#334155}
  .ep-go{margin-left:auto;background:#16A34A;color:#fff;border-radius:9px;padding:5px 10px;font:800 .76rem var(--fonte,Inter,sans-serif)}
  #ep-cmp{position:fixed;inset:0;z-index:200000 !important;background:rgba(15,23,42,.55);display:flex;align-items:center;justify-content:center;padding:16px}
  .ep-cmp-box{background:#fff;border-radius:18px;width:min(520px,100%);max-height:calc(100vh - 32px);overflow:auto;box-shadow:0 20px 60px rgba(15,23,42,.35);font-family:var(--fonte,Inter,sans-serif);color:#0F172A}
  .ep-cmp-top{display:flex;align-items:center;gap:12px;padding:16px 18px;border-bottom:1px solid #E2E8F0}
  .ep-cmp-top>div:first-child{flex:1;display:flex;flex-direction:column;gap:2px}.ep-cmp-top small{font-size:.68rem;font-weight:800;letter-spacing:.06em;color:#64748B}.ep-cmp-top b{font-size:1.15rem;font-weight:900}.ep-cmp-top span{font-size:.82rem;color:#475569}
  .ep-cmp-dono{display:flex;flex-direction:column;align-items:center;gap:3px;font-size:.74rem;font-weight:700;color:#334155;max-width:110px;text-align:center}
  .ep-cmp-x{border:0;background:#F1F5F9;border-radius:50%;width:30px;height:30px;font-size:1.1rem;cursor:pointer;color:#334155}
  .ep-cmp-corpo{padding:16px 18px 18px;display:flex;flex-direction:column;gap:12px}
  .ep-cmp-mot{background:#F0FDF4;border:1px solid #BBF7D0;border-radius:12px;padding:10px 12px;font-size:.86rem;line-height:1.4}.ep-cmp-mot.caro{background:#FFF7ED;border-color:#FED7AA}
  .ep-cmp-nums{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}.ep-cmp-nums div{background:#F8FAFC;border:1px solid #E2E8F0;border-radius:10px;padding:8px 10px}.ep-cmp-nums small{display:block;font-size:.7rem;color:#64748B;font-weight:700}.ep-cmp-nums b{font-size:.98rem;font-weight:900}
  .ep-cmp-resp{border-radius:12px;padding:10px 12px;font-size:.86rem;font-weight:600}.ep-cmp-resp.meio{background:#EFF6FF;border:1px solid #BFDBFE}.ep-cmp-resp.neg{background:#FEF2F2;border:1px solid #FECACA}
  .ep-cmp-of{display:flex;flex-direction:column;gap:4px;font-size:.78rem;font-weight:700;color:#475569}.ep-cmp-of input{border:1px solid #CBD5E1;border-radius:10px;padding:9px 11px;font:700 1rem var(--fonte,Inter,sans-serif);max-width:200px}
  .ep-cmp-acts{display:flex;gap:8px;flex-wrap:wrap}.ep-b{border-radius:10px;padding:9px 14px;font:800 .84rem var(--fonte,Inter,sans-serif);cursor:pointer;border:1px solid #CBD5E1;background:#fff;color:#0F172A}.ep-b.ok{background:#16A34A;border-color:#16A34A;color:#fff}.ep-b:disabled{opacity:.45;cursor:not-allowed}
  .ep-cmp-dica,.ep-cmp-bloq{margin:0;font-size:.76rem;color:#64748B}.ep-cmp-bloq{color:#B91C1C;font-weight:700;font-size:.82rem}
  .ep-comprar.caro{background:#fff !important;color:#C2410C !important;border:1px solid #FDBA74 !important}.ep-motivo{display:block;font-size:.66rem;color:#9A3412;font-weight:700;margin-top:3px;text-align:center}
  .ep-cel{display:flex;flex-direction:column;align-items:flex-start}
  tr.emp-in td{vertical-align:middle}.emp-sub{font-size:.76rem;color:#64748B;margin-top:3px}.emp-sub b{color:#0F172A}
  .emp-dono{display:flex;align-items:center;gap:8px}.emp-dono b{display:block;font-size:.86rem}.emp-dono span{display:block;font-size:.72rem;color:#64748B}
  .emp-nums{display:flex;gap:10px;font-size:.8rem;color:#475569}.emp-nums b{font-size:.95rem;color:#0F172A}
  .emp-sal{display:flex;flex-direction:column;gap:1px;font-size:.8rem;color:#475569}.emp-sal b{color:#0F172A}
  .ep-nao{white-space:nowrap;border-radius:10px;padding:6px 9px;background:#F1F5F9;color:#64748B;border:1px solid #E2E8F0;font:800 .76rem var(--fonte,Inter,sans-serif);flex:none;cursor:help}
  .ep-comprar small{display:block;font-size:.68rem;font-weight:700;opacity:.9;margin-top:1px}.ep-comprar[data-ep-comprar]{padding:5px 10px !important;line-height:1.15;font-size:.76rem !important}
  .ep-comprar{white-space:nowrap;border-radius:10px;padding:8px 12px;background:#16A34A;color:#fff;border:0;font:800 .8rem var(--fonte,Inter,sans-serif);cursor:pointer;flex:none}
  .ep-vazio{color:#475569;font-weight:700}.ep-more{text-align:center;margin-top:12px}
  .ep-por{display:inline-flex;align-items:center;gap:8px;font:700 13px sans-serif;color:#334155}.ep-por select{font:800 13px sans-serif;color:#0F172A;border:1.5px solid #CBD5E1;border-radius:10px;padding:6px 10px;background:#fff;cursor:pointer}
  .em-box{width:min(760px,96vw) !important;max-width:none !important;padding:0 !important;border-radius:22px !important;overflow:hidden auto !important;max-height:calc(100vh - 32px) !important;background:#fff !important}
  .em-top{position:relative;padding:18px 50px 18px 20px;color:#fff;display:grid;grid-template-columns:minmax(0,1fr) minmax(200px,auto) minmax(0,1fr);align-items:center;gap:14px;
    background:radial-gradient(420px 170px at 0% 50%,color-mix(in srgb,var(--c1) 70%,transparent),transparent 70%),radial-gradient(420px 170px at 100% 50%,color-mix(in srgb,var(--c2) 60%,transparent),transparent 70%),#0B1220}
  .em-cl{display:flex;align-items:center;gap:10px;min-width:0;overflow:hidden}.em-cl.dir{justify-content:flex-end;text-align:right;padding-right:0}
  .em-cl-txt{min-width:0;overflow:hidden}
  .em-cl b{display:block;font-size:.92rem;color:#fff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.em-cl small{display:block;color:#CBD5E1;font-weight:800;font-size:.64rem;letter-spacing:.06em}
  .em-box .em-top .em-esc{width:48px !important;height:48px !important;min-width:48px !important;max-width:48px !important;border-radius:50% !important;background:#fff !important;display:flex !important;align-items:center !important;justify-content:center !important;grid-template-columns:none !important;flex:0 0 48px !important;padding:0 !important;box-shadow:0 2px 8px rgba(0,0,0,.22)}
  .em-box .em-top .em-esc img,.em-box .em-top .em-esc svg{max-width:34px !important;max-height:34px !important;width:34px !important;height:34px !important;object-fit:contain}
  .em-jog{background:rgba(255,255,255,.1);border:1px solid rgba(255,255,255,.2);border-radius:14px;padding:8px 16px;text-align:center;min-width:0}
  .em-jog .o{font:900 1.6rem "Arial Black",sans-serif;color:#FDE047;line-height:1}.em-jog b{display:block;color:#fff;font-size:.94rem;margin-top:2px}.em-jog small{display:block;color:#CBD5E1;font-weight:700;font-size:.71rem;margin-top:2px}
  .em-eur-bar{margin:10px 18px 0;padding:10px 14px;border-radius:12px;font-family:var(--fonte,Inter,sans-serif);border:1px solid currentColor;border-color:color-mix(in srgb,currentColor 25%,transparent)}
  .em-eur-bar b{display:block;font-size:.84rem;font-weight:900}
  .em-eur-bar small{display:block;font-size:.74rem;font-weight:600;opacity:.9;margin-top:2px}
  .em-ok-card{margin:14px 18px 0;background:linear-gradient(135deg,#F0FDF4,#ECFDF5);border:1.5px solid #86EFAC;border-radius:16px;padding:14px 16px;font-family:var(--fonte,Inter,sans-serif)}
  .em-ok-hd span{display:inline-block;font-size:.66rem;font-weight:900;letter-spacing:.08em;color:#15803D;background:#DCFCE7;padding:3px 9px;border-radius:999px;margin-bottom:5px}
  .em-ok-hd b{display:block;font-size:1.1rem;font-weight:900;color:#14532D}
  .em-ok-hd small{display:block;font-size:.78rem;font-weight:700;color:#166534;margin-top:2px}
  .em-ok-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-top:12px}
  .em-ok-grid > div{background:#fff;border:1px solid #BBF7D0;border-radius:10px;padding:8px 10px}
  .em-ok-grid small{display:block;font-size:.64rem;font-weight:800;text-transform:uppercase;color:#475569}
  .em-ok-grid b{display:block;font-size:.86rem;font-weight:900;color:#0F172A;margin-top:2px}
  .em-ok-tags{display:flex;flex-wrap:wrap;gap:6px;margin-top:10px}
  .em-ok-tag{font-size:.74rem;font-weight:700;color:#166534;background:#fff;border:1px solid #BBF7D0;border-radius:999px;padding:4px 10px}
  @media (max-width:640px){.em-ok-grid{grid-template-columns:1fr 1fr}}
  .em-x{position:absolute;right:12px;top:12px;width:32px;height:32px;border-radius:50%;border:0;background:rgba(255,255,255,.15);color:#fff;font-size:1.2rem;cursor:pointer}
  .em-chat{padding:12px 18px;background:#F8FAFC;display:flex;flex-direction:column;gap:7px;max-height:190px;overflow:auto;border-bottom:1px solid #EEF1F5}
  .em-bb{background:#fff;border:1px solid #E5E7EB;border-radius:4px 14px 14px 14px;padding:8px 11px;font-size:.84rem;line-height:1.45;color:#0F172A;max-width:88%}
  .em-bb small{display:block;color:#64748B;font-weight:800;font-size:.68rem;margin-bottom:2px}
  .em-bb.eu{align-self:flex-end;background:#0F172A;color:#fff;border-color:#0F172A;border-radius:14px 4px 14px 14px}.em-bb.eu small{color:#94A3B8}
  .em-sis{align-self:center;background:#E2E8F0;color:#1E293B;font-size:.76rem;font-weight:700;border-radius:12px;padding:6px 12px;text-align:center;max-width:94%}
  .em-mesa{margin:12px 18px 0;background:#ECFDF5;border:1px solid #A7F3D0;color:#166534;border-radius:12px;padding:9px 12px;font-weight:700;font-size:.86rem}
  .em-sec{padding:12px 18px;border-bottom:1px solid #EEF1F5}
  .em-lbl{color:#334155;font-size:.72rem;font-weight:900;text-transform:uppercase;letter-spacing:.05em}
  .em-row{display:flex;justify-content:space-between;align-items:flex-end}.em-val{font:900 1.5rem var(--fonte,Inter,sans-serif);color:#0F172A}.em-mm{color:#475569;font-size:.78rem;font-weight:700}
  .em-range{width:100%;accent-color:#16A34A;margin-top:8px;height:22px;cursor:pointer}
  .em-split{display:flex;height:30px;border-radius:9px;overflow:hidden;margin:8px 0;font:800 .76rem var(--fonte,Inter,sans-serif);color:#fff}.em-split span{display:flex;align-items:center;justify-content:center;white-space:nowrap;overflow:hidden;padding:0 6px}
  .em-chips{display:flex;gap:6px}.em-chip{border:1px solid #E2E8F0;background:#fff;border-radius:999px;padding:6px 12px;font:700 .8rem var(--fonte,Inter,sans-serif);color:#334155;cursor:pointer}.em-chip.on{background:#0F172A !important;color:#fff !important;border-color:#0F172A}
  .em-cl2{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:8px}
  .em-cla{border:2px solid #E5E7EB;border-radius:12px;padding:9px 11px;background:#fff;text-align:left;cursor:pointer;font-family:inherit;color:#0F172A}
  .em-cla b{display:block;font-size:.86rem;margin-bottom:2px}.em-cla span{font-size:.76rem;color:#475569;line-height:1.35}
  .em-cla.on{border-color:#16A34A;background:#F0FDF4}
  .em-tot{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}.em-tot div{background:#F8FAFC;border-radius:10px;padding:8px 10px}.em-tot small{display:block;color:#475569;font-size:.68rem;font-weight:800;text-transform:uppercase}.em-tot b{font-size:1rem;color:#0F172A}
  .em-tot .big{background:#0F172A}.em-tot .big small{color:#94A3B8}.em-tot .big b{color:#fff}
  .em-acts{display:grid;grid-template-columns:1.2fr 1.2fr .7fr;gap:8px;padding:14px 18px 18px}.em-acts.um{grid-template-columns:1fr}
  .em-btn{border:1px solid #CBD5E1;background:#fff;border-radius:12px;padding:11px 12px;font:800 .88rem var(--fonte,Inter,sans-serif);color:#0F172A;cursor:pointer}
  .em-btn.g{background:#16A34A !important;border-color:#16A34A !important;color:#fff !important}.em-btn.d{background:#0F172A !important;border-color:#0F172A !important;color:#fff !important}.em-btn.r{color:#B91C1C;border-color:#FCA5A5}
  @media (max-width:720px){ .em-top{grid-template-columns:1fr;text-align:center} .em-cl,.em-cl.dir{justify-content:center;padding-right:0} .em-cl2,.em-tot{grid-template-columns:1fr} .em-acts{grid-template-columns:1fr} }
  `;
  document.head.appendChild(css);
})();
