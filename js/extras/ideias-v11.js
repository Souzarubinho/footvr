/* =====================================================================
   FootVR · v4.17 · IDEIAS v11 (protótipo ideias-v11 aprovado: "Todas")
   1. Contrato com cláusulas: renovar abre uma negociação com o empresário (salário, luvas, multa rescisória,
      anos, bônus por meta e % de revenda). Ele aceita, recusa ou faz contraproposta.
      A multa vale de verdade (clube de fora que paga a multa leva o jogador), a % de revenda é descontada
      na venda e o bônus é pago no fim da temporada se a meta for batida.
   2. Técnicos rivais: cada clube tem um técnico com temperamento e estilo; retrospecto contra você;
      provocação na coletiva (responder ou ignorar); dança das cadeiras ao longo do ano.
   3. Torcida viva: casa cheia pressiona (até ~+3%), mosaico no clássico, vaias quando perde em casa
      (jogador vaiado rende menos) e estádio que explode no gol de empate/virada.
   4. Volta de lesão: quem volta de lesão começa sem ritmo (70%), com minutos controlados (30/45/60/90).
      O auxiliar tira o jogador no minuto combinado; passar do plano aumenta o risco de recaída.
   ===================================================================== */
(function(){
  'use strict';
  const E = s => (typeof esc === 'function' ? esc(s) : String(s == null ? '' : s));
  const C = (v, a, b) => Math.max(a, Math.min(b, v));
  const R = v => (typeof dinheiro === 'function' ? dinheiro(Math.round(v)) : Math.round(v));
  const rnd = (a, b) => a + Math.random() * (b - a);
  const pick = a => a[(Math.random() * a.length) | 0];
  const hs = s => { let h = 0; String(s).split('').forEach(c => { h = (h * 31 + c.charCodeAt(0)) >>> 0; }); return h; };
  const ini = s => String(s || '').split(' ').map(x => x[0]).join('').slice(0, 2).toUpperCase();
  const fx = l => `<span class="at-fx">${l.map(([t, c]) => `<i class="${c || ''}">${E(t)}</i>`).join('')}</span>`;
  const sal = () => { try { if (typeof salvar === 'function') salvar(); } catch (e) {} };
  const mov = (desc, v) => { v = Math.round(v); if (!v) return; const m = meu(); m.caixa += v; try { lancar(desc, v); } catch (e) {} if (S.caixaRef != null) S.caixaRef += v; };
  const r5 = v => Math.max(5, Math.round(v / 5) * 5), r100 = v => Math.max(100, Math.round(v / 100) * 100);
  const media = p => { const n = (p.notas || []).slice(-5).map(Number).filter(x => !isNaN(x)); return n.length ? n.reduce((a, b) => a + b, 0) / n.length : 6.5; };

  /* ===================== 1. CONTRATO COM CLÁUSULAS ===================== */
  function pedido(p){
    if (ui.v11ren && ui.v11ren.pid === p.id && ui.v11ren.pd) return ui.v11ren.pd;   // o pedido fica fixo durante a negociação
    const md = media(p), v = typeof valor === 'function' ? valor(p) : 5000;
    const fSal = 1.08 + (md >= 7.2 ? .25 : md >= 6.9 ? .12 : 0) + (p.ovr >= 78 ? .1 : 0) + (((p.per && p.per.amb) || 3) - 3) * .04;
    return { sal: r5((p.sal || 100) * fSal), anos: p.age >= 31 ? 2 : p.age >= 27 ? 3 : 4, multa: r100(v * 2), luvas: r100((p.sal || 100) * 4), v };
  }
  function abrirRen(pid){
    const p = (meu().players || []).find(x => String(x.id) === String(pid)); if (!p) return;
    if (p.emp !== undefined) { aviso(`${p.name} está emprestado: a renovação é com o clube dono dele.`); return; }
    if (typeof ui !== 'undefined' && ui) { ui.jogador = null; ui.conversa = null; if (typeof renderModal === 'function') renderModal(); }
    ui.v11ren = null; const pd = pedido(p);
    ui.v11ren = { pid: p.id, pd, o: { sal: r5(pd.sal * .9), luvas: pd.luvas, multa: pd.multa, anos: pd.anos, bonus: r100((p.sal || 100) * 2), rev: 0 }, chat: [['ag', `"${p.name.split(' ')[0]} quer ${R(pd.sal)} por mês e ${pd.anos} anos de contrato. ${media(p) >= 7 ? 'Ele vive grande fase, tem mercado.' : 'Ele gosta do clube, mas quer ser valorizado.'}"`]], contra: null, fim: null };
    desenharRen();
  }
  function chance(p, o){
    const pd = pedido(p);
    let s = 50 + (o.sal / pd.sal - 1) * 160 + (o.luvas / Math.max(1, pd.luvas) - 1) * 12 + o.rev * 1.3 + (o.bonus / Math.max(1, (p.sal || 100) * 2) - 1) * 6
      - (o.multa / pd.multa - 1) * 45 - Math.abs(o.anos - pd.anos) * 7 + ((p.morale ?? 60) - 60) * .3 + (((p.per && p.per.leal) || 3) - 3) * 4;
    if (p.preContrato) s -= 25;
    return Math.round(C(s, 2, 96));
  }
  function custoMes(o, p){ return o.sal - (p.sal || 0); }
  function desenharRen(){
    let el = document.getElementById('v11-ren');
    const st = ui.v11ren; if (!st) { if (el) el.remove(); return; }
    const p = (meu().players || []).find(x => x.id === st.pid); if (!p) { ui.v11ren = null; if (el) el.remove(); return; }
    if (!el) { el = document.createElement('div'); el.id = 'v11-ren'; document.body.appendChild(el); }
    else if (el.parentNode === document.body) { document.body.appendChild(el); }
    const o = st.o, pd = pedido(p), ch = chance(p, o);
    const cel = (k, nome, sub, val, passo) => `<div class="v11-cls"><b>${nome}</b><small>${sub}</small><div class="vv"><span>${val}</span><div class="stp"><button data-v11="ren-adj" data-k="${k}" data-d="-${passo}">−</button><button data-v11="ren-adj" data-k="${k}" data-d="${passo}">+</button></div></div></div>`;
    const fim = st.fim;
    el.innerHTML = `<div class="v11-ov" data-v11="ren-fechar"></div><div class="v11-box">
      <div class="v11-h"><div><small>RENOVAÇÃO DE CONTRATO</small><b>${E(p.name)}</b><span>${E(p.pos)} · ${p.age} anos · força ${p.ovr} · salário atual ${R(p.sal || 0)}/mês · ${p.anos || 0} ano${p.anos === 1 ? '' : 's'} de contrato</span></div><button class="v11-x" data-v11="ren-fechar">×</button></div>
      <div class="v11-g">
        <div><div class="v11-sub">Sua proposta</div><div class="v11-cl">
          ${cel('sal', 'Salário', `ele pede ${R(pd.sal)}`, R(o.sal) + '/mês', Math.max(5, r5(pd.sal * .04)))}
          ${cel('luvas', 'Luvas', 'pagas na assinatura', R(o.luvas), Math.max(100, r100(pd.luvas * .2)))}
          ${cel('multa', 'Multa rescisória', 'para o exterior', R(o.multa), Math.max(500, r100(pd.v * .25)))}
          ${cel('anos', 'Contrato', `ele quer ${pd.anos} anos`, o.anos + ' ano' + (o.anos > 1 ? 's' : ''), 1)}
          ${cel('bonus', 'Bônus por meta', 'se bater a meta da temporada', R(o.bonus), Math.max(100, r100((p.sal || 100) * .5)))}
          ${cel('rev', '% de revenda', 'para ele, se for vendido', o.rev + '%', 5)}
        </div>
        ${fim ? `<div class="v11-fim ${fim.ok ? 'ok' : 'bad'}">${E(fim.txt)}</div>` : `<button class="v11-op v11-cta" data-v11="ren-enviar"><span class="t">✍️ Enviar proposta</span>${fx([[`chance: ${ch}%`, ch >= 60 ? 'p' : ch >= 35 ? '' : 'n'], [`folha ${custoMes(o, p) >= 0 ? '+' : '−'}${R(Math.abs(custoMes(o, p)))}/mês`, custoMes(o, p) > 0 ? 'n' : 'p'], [`luvas ${R(o.luvas)}`, 'n']])}</button>`}
        <p class="v11-mudo">Multa baixa deixa um clube de fora levar o jogador pagando só ela. Multa alta e contrato longo custam mais salário. A % de revenda sai do valor da venda.</p></div>
        <div><div class="v11-sub">Conversa com o empresário</div><div class="v11-chat">${st.chat.map(([q, t]) => `<div class="bal ${q}">${E(t)}</div>`).join('')}</div>
          ${st.contra && !fim ? `<button class="v11-op" data-v11="ren-contra"><span class="t">Aceitar a contraproposta</span>${fx([['fecha agora', 'p'], [st.contra.desc, 'n']])}</button>
            <button class="v11-op" data-v11="ren-encerrar"><span class="t">Encerrar a negociação</span>${fx([['moral −6', 'n'], ['ele pode sair no fim do contrato', 'n']])}</button>` : ''}
          ${fim ? `<button class="v11-op" data-v11="ren-fechar"><span class="t">Fechar</span></button>` : ''}</div>
      </div></div>`;
  }
  function ajustar(k, d){
    const st = ui.v11ren; if (!st || st.fim) return; const o = st.o; d = Number(d);
    if (k === 'anos') o.anos = C(o.anos + d, 1, 5);
    else if (k === 'rev') o.rev = C(o.rev + d, 0, 30);
    else o[k] = Math.max(0, o[k] + d);
    desenharRen();
  }
  function aplicar(p, o){
    p.sal = o.sal; p.anos = o.anos; p.multa11 = o.multa; p.bonus11 = o.bonus; p.revenda11 = o.rev; p.renovouNestaTemp = S.temporada; p.renovou8 = true;
    p.morale = C((p.morale ?? 60) + 6, 5, 100); delete p.preContrato;
    if (o.luvas) mov(`Luvas: ${p.name}`, -o.luvas);
    noticia(`${p.name} renova com o ${meu().name} até ${2025 + S.temporada + o.anos - 1}.`);
  }
  function enviar(){
    const st = ui.v11ren; if (!st || st.fim) return; const p = (meu().players || []).find(x => x.id === st.pid); if (!p) return;
    const o = st.o, ch = chance(p, o);
    st.chat.push(['eu', `Oferecemos ${R(o.sal)}/mês, ${o.anos} anos, luvas de ${R(o.luvas)} e multa de ${R(o.multa)}${o.rev ? `, com ${o.rev}% de revenda` : ''}.`]);
    st.tent = (st.tent || 0) + 1;
    if (Math.random() * 100 < ch) { aplicar(p, o); st.chat.push(['ag', '"Fechado. Ele está feliz em continuar."']); st.fim = { ok: true, txt: `✓ ${p.name} renovou por ${o.anos} ano${o.anos > 1 ? 's' : ''}.` }; }
    else if (ch >= 20 && st.tent <= 3) {
      const pd = pedido(p); let c;
      if (o.multa > pd.multa * 1.1) c = { k: 'multa', v: r100(Math.max(pd.multa * .8, o.multa * .75)), desc: 'multa menor' };
      else if (o.sal < pd.sal) c = { k: 'sal', v: r5((o.sal + pd.sal) / 2 + pd.sal * .03), desc: 'salário maior' };
      else if (o.anos !== pd.anos) c = { k: 'anos', v: pd.anos, desc: `${pd.anos} anos` };
      else c = { k: 'luvas', v: r100(o.luvas * 1.4 + 200), desc: 'luvas maiores' };
      st.contra = c;
      const txt = { multa: `"Ele aceita, mas a multa tem que cair para ${R(c.v)}."`, sal: `"Por ${R(c.v)} por mês a gente fecha."`, anos: `"Ele só assina por ${c.v} anos."`, luvas: `"Com luvas de ${R(c.v)} ele assina hoje."` }[c.k];
      st.chat.push(['ag', txt]);
    } else { st.chat.push(['ag', '"Assim não dá. Ele vai ouvir outros clubes."']); p.morale = C((p.morale ?? 60) - 4, 5, 100); st.fim = { ok: false, txt: `✗ ${p.name} recusou. Dá para tentar de novo mais tarde, com uma proposta melhor.` }; }
    sal(); desenharRen();
  }
  function aceitarContra(){
    const st = ui.v11ren; if (!st || !st.contra) return; const p = (meu().players || []).find(x => x.id === st.pid); if (!p) return;
    st.o[st.contra.k] = st.contra.v; aplicar(p, st.o); st.chat.push(['eu', 'Fechado nos seus termos.']); st.fim = { ok: true, txt: `✓ ${p.name} renovou por ${st.o.anos} ano${st.o.anos > 1 ? 's' : ''}.` }; st.contra = null; sal(); desenharRen();
  }
  function encerrar(){ const st = ui.v11ren; if (!st) return; const p = (meu().players || []).find(x => x.id === st.pid); if (p) { p.morale = C((p.morale ?? 60) - 6, 5, 100); p.renovou8 = 'nao'; } st.fim = { ok: false, txt: 'Negociação encerrada.' }; st.contra = null; sal(); desenharRen(); }
  // efeitos das cláusulas: % de revenda e multa paga por clube de fora
  if (typeof registrarTransf === 'function') {
    const _rt = registrarTransf;
    registrarTransf = function(o){
      const r = _rt.apply(this, arguments);
      try { const m = meu(); if (o && o.de === m.name && o.valor) { const p = S.teams.flatMap(t => t.players || []).find(x => x.name === o.nome); if (p && p.revenda11) { mov(`${p.revenda11}% de revenda para ${p.name}`, -o.valor * p.revenda11 / 100); delete p.revenda11; } } } catch (e) {}
      return r;
    };
  }
  function checarMultas(){
    const m = meu(); if (!Array.isArray(S.propostas)) return;
    S.propostas.filter(Boolean).forEach(pr => {
      if (!pr.ext || pr._multa11 || !pr.valor) return;
      const p = (m.players || []).find(x => x.id === pr.pid); if (!p || !p.multa11 || pr.valor < p.multa11) return;
      // Exige aprovação explícita do técnico/diretoria na Caixa de Entrada (não vende automaticamente!)
      pr._multa11 = 1;
      pr.multaAtivada = true;
      const v = Math.max(pr.valor, p.multa11), clube = pr.ext.clube;
      pr.valor = v;
      pr.expira = Math.max(pr.expira || 0, (S.dia || 0) + 5);
      const jaTemMsg = (S.inbox || []).some(x => x && String(x.propId) === String(pr.id) && x._multaAviso);
      if (!jaTemMsg) {
        inbox('mer', `🚨 Multa ativada: ${clube} oferece ${R(v)} por ${p.name}`, `O ${clube} se dispôs a pagar o valor integral da multa rescisória (${R(v)}) por ${p.name}. A diretoria aguarda a sua aprovação oficial para liberar ou segurar o atleta.`, { propId: pr.id, pid: p.id, urgente: true, _multaAviso: true });
      }
      noticia(`🚨 ${clube} sinaliza pagar a multa rescisória de ${R(v)} por ${p.name}; decisão está nas mãos da diretoria do ${m.short}.`);
    });
  }
  if (typeof encerrarTemporada === 'function') {
    const _et = encerrarTemporada;
    encerrarTemporada = function(){
      try { const m = meu(); let pos = 0; try { pos = classDiv(m.div).findIndex(t => t.id === S.user) + 1; } catch (e) {}
        const ok = S.meta && S.meta.pos && pos && pos <= S.meta.pos; const ps = (m.players || []).filter(p => p.bonus11);
        if (ok && ps.length) { const tot = ps.reduce((a, p) => a + p.bonus11, 0); mov('Bônus por meta (contratos)', -tot); inbox('dir', 'Bônus de contrato pagos', `A meta da temporada foi batida: ${ps.length} jogador${ps.length > 1 ? 'es receberam' : ' recebeu'} o bônus previsto no contrato (${R(tot)} no total).`); ps.forEach(p => { p.morale = C((p.morale ?? 60) + 4, 5, 100); }); } } catch (e) {}
      return _et.apply(this, arguments);
    };
  }

  /* ===================== 2. TÉCNICOS RIVAIS ===================== */
  const NOMES = ['Abel', 'Renato', 'Fernando', 'Marcelo', 'Paulo', 'Rogério', 'Tiago', 'Rafael', 'Diego', 'Gustavo', 'Cláudio', 'Leandro', 'Vítor', 'Eduardo', 'Sérgio', 'Hugo', 'Rui', 'Martín', 'Ramón', 'Jorge'];
  const SOBRE = ['Rocha', 'Matos', 'Lemes', 'Prado', 'Viana', 'Barros', 'Teles', 'Moura', 'Campos', 'Dantas', 'Freire', 'Lacerda', 'Paiva', 'Sales', 'Quintana', 'Ferraz', 'Bastos', 'Correia', 'Nogueira', 'Arantes'];
  const TEMP = [['Provocador', 'bad'], ['Calmo', ''], ['Explosivo', 'bad'], ['Discreto', '']];
  const EXTRA = ['Muda no intervalo', 'Bom com jovens', 'Retranqueiro fora de casa', 'Aposta na base', 'Mexe cedo', 'Ofensivo em casa'];
  function tecnico(t){
    S.tec11 = S.tec11 || {};
    if (!S.tec11[t.id]) { const h = hs(t.name + ':' + (S.tec11n || 0) + ':' + t.id);
      S.tec11[t.id] = { id: 'tc' + h, nome: NOMES[h % NOMES.length] + ' ' + SOBRE[(h >>> 5) % SOBRE.length], idade: 38 + (h >>> 9) % 25, temp: TEMP[(h >>> 3) % TEMP.length], extra: [EXTRA[(h >>> 7) % EXTRA.length], EXTRA[(h >>> 11) % EXTRA.length]].filter((x, i, a) => a.indexOf(x) === i), desde: S.temporada - ((h >>> 13) % 3), h2h: { v: 0, e: 0, d: 0 } }; }
    return S.tec11[t.id];
  }
  function trocarTecnico(t, motivo){
    const velho = tecnico(t); S.tec11n = (S.tec11n || 0) + 1; delete S.tec11[t.id]; let novo = tecnico(t); if (novo.nome === velho.nome) { S.tec11n++; delete S.tec11[t.id]; novo = tecnico(t); } novo.desde = S.temporada;
    try { t.tac = t.tac || {}; t.tac.estilo = pick(['pressao', 'posse', 'contra', 'longa', 'pontas', 'retranca', 'equilibrado']); } catch (e) {}
    (S.danca11 = S.danca11 || []).unshift({ t: `${t.name} demite ${velho.nome}`, s: `${motivo}. ${novo.nome} assume.`, dia: S.dia, temp: S.temporada }); S.danca11 = S.danca11.slice(0, 8);
    noticia(`${t.name} demite o técnico ${velho.nome}. ${novo.nome} é o novo comandante.`);
  }
  function mensalTecnicos(){
    const m = meu();
    S.teams.filter(t => t.id !== S.user && ['A', 'B'].includes(t.div)).forEach(t => {
      let pos = 0, n = 20; try { const cl = classDiv(t.div); pos = cl.findIndex(x => x.id === t.id) + 1; n = cl.length; } catch (e) {}
      const st = t.st || {}; if ((st.j || 0) < 4) return;
      const ruim = pos > n - 4 || (st.d || 0) > (st.v || 0) * 2;
      if (ruim && Math.random() < .3) trocarTecnico(t, `Campanha ruim (${pos}º lugar)`);
      else if (pos <= 3 && Math.random() < .05) { const tc = tecnico(t); (S.danca11 = S.danca11 || []).unshift({ t: `${t.name} renova com ${tc.nome}`, s: 'Prêmio pela boa campanha.', dia: S.dia, temp: S.temporada }); S.danca11 = S.danca11.slice(0, 8); }
    });
  }
  function proxJogo(){ try { const d = S.calendario[S.dia]; const j = jogosDoDia(d).find(x => x.h === S.user || x.a === S.user); if (!j) return null; return { j, casa: j.h === S.user, opp: S.teams[j.h === S.user ? j.a : j.h] }; } catch (e) { return null; } }
  const ehClassico = opp => { try { return typeof buscarDadosClassico === 'function' && !!buscarDadosClassico(meu(), opp); } catch (e) { return false; } };
  function cartaoTecnico(){
    const pj = proxJogo(); if (!pj) return '';
    const tc = tecnico(pj.opp), h = tc.h2h, prov = S.prov11 && S.prov11.dia === S.dia ? S.prov11 : null;
    const provoca = tc.temp[0] === 'Provocador' || (tc.temp[0] === 'Explosivo' && ehClassico(pj.opp));
    const frases = [`"O ${meu().name} joga bonito, mas quando aperta eles somem. Vamos mostrar isso."`, `"Respeito, mas viemos para ganhar. Eles estão nervosos."`, `"Não vejo esse time tudo isso que falam."`];
    const frase = frases[hs(S.dia + tc.id) % frases.length];
    const danca = (S.danca11 || []).filter(x => x.temp === S.temporada).slice(0, 4);
    const NE = typeof NOME_ESTILO !== 'undefined' ? NOME_ESTILO : {};
    const est = pj.opp.tac && pj.opp.tac.estilo ? (NE[pj.opp.tac.estilo] || pj.opp.tac.estilo) : null;
    return `<section class="at-card v11-tec"><div class="at-g2"><div><div class="at-tit">Técnico adversário</div>
      <div class="v11-tc"><div class="ft">${ini(tc.nome)}</div><div style="flex:1"><b class="nm">${E(tc.nome)} · ${E(pj.opp.short || pj.opp.name)}</b><div class="at-mudo" style="margin:2px 0 0">${tc.idade} anos · no clube desde ${2025 + tc.desde}</div>
        <div class="v11-tr"><span class="at-pill ${tc.temp[1]}">${tc.temp[0]}</span>${est ? `<span class="at-pill">${E(est)}</span>` : ''}${tc.extra.map(x => `<span class="at-pill">${E(x)}</span>`).join('')}</div></div></div>
      <div class="v11-h2h"><div><b>${h.v}</b>suas vitórias</div><div><b>${h.e}</b>empates</div><div><b>${h.d}</b>vitórias dele</div></div>
      ${provoca ? `<div class="v11-quote">${E(frase)} — ${E(tc.nome)}, na coletiva</div>
        ${prov ? `<div class="v11-fim ok">${prov.resp === 'responder' ? 'Você respondeu: o elenco entra motivado (+3%). Se perder, a torcida cobra.' : 'Você ignorou a provocação.'}</div>`
          : `<button class="v11-op" data-v11="prov" data-r="responder"><span class="t">Responder à provocação</span>${fx([['elenco motivado +3%', 'p'], ['se perder: torcida −6', 'n']])}</button><button class="v11-op" data-v11="prov" data-r="ignorar"><span class="t">Ignorar</span>${fx([['sem efeito', '']])}</button>`}` : ''}</div>
      <div><div class="at-tit">Dança das cadeiras</div>${danca.length ? danca.map(x => `<div class="v11-dc"><span><b>${E(x.t)}</b><small>${E(x.s)}</small></span><span class="at-mudo" style="margin:0">${x.dia === S.dia ? 'hoje' : (S.dia - x.dia) + ' rod. atrás'}</span></div>`).join('') : '<p class="at-mudo" style="margin-top:0">Nenhuma troca de técnico nesta temporada ainda.</p>'}
        <p class="at-mudo">Técnico novo muda o estilo do time rival. O auxiliar avisa no pré-jogo.</p></div></div></section>`;
  }

  /* ===================== 3. TORCIDA VIVA ===================== */
  function ocupacao(pj){
    const m = meu(); let o = .45 + ((S.torcida ?? 60) - 50) / 140; if (ehClassico(pj.opp)) o += .2; try { const pos = classDiv(m.div).findIndex(t => t.id === S.user) + 1; if (pos && pos <= 4) o += .08; } catch (e) {}
    if (S.bilheteria && S.bilheteria.ingresso > 100) o -= .08; return C(o, .25, .98);
  }
  const capacidade = () => (S.bilheteria && S.bilheteria.cap) || (meu().est && meu().est.cap) || 40000;
  function cartaoTorcida(){
    const pj = proxJogo(); if (!pj || !pj.casa) return '';
    const o = ocupacao(pj), pac = S.torcida ?? 60, cl = ehClassico(pj.opp), bonus = Math.round((o - .5) * 6 * 10) / 10;
    const cores = [meu().c1 || '#7a1c2e', meu().c2 || '#16a34a', '#fff'];
    const faixa = n => Array.from({ length: n }, (_, i) => `<i style="background:${cores[i % 3]}"></i>`).join('');
    return `<section class="at-card v11-torc"><div class="at-tit">Torcida no estádio<span class="r">${Math.round(capacidade() * o).toLocaleString('pt-BR')} esperados · ${Math.round(o * 100)}%</span></div>
      <div class="v11-est"><div class="arq" style="top:10px">${faixa(12)}</div><div class="arq" style="top:46px">${faixa(10)}</div><div class="gram"></div>${cl ? '<span class="lbl">🎆 Mosaico no clássico</span>' : ''}</div>
      <div class="v11-press"><span>Pressão da torcida</span><div class="at-bar"><i style="width:${Math.round(o * 100)}%;background:${o >= .6 ? '#16a34a' : '#f59e0b'}"></i></div><b>${bonus >= 0 ? '+' : ''}${String(bonus).replace('.', ',')}% em casa</b></div>
      <div class="v11-press"><span>Paciência</span><div class="at-bar"><i style="width:${pac}%;background:${pac >= 65 ? '#16a34a' : pac >= 45 ? '#f59e0b' : '#ef4444'}"></i></div><b>${pac >= 65 ? 'alta' : pac >= 45 ? 'média' : 'baixa'}</b></div>
      <p class="at-mudo">Estádio cheio pressiona o visitante. Perdendo em casa com a torcida impaciente, vêm as vaias, e jogador vaiado rende menos.</p></section>`;
  }

  /* ===================== 4. VOLTA DE LESÃO ===================== */
  const PLANO = [30, 45, 60, 90];
  function diaLesoes(){
    (meu().players || []).forEach(p => {
      const ant = p._les11 || 0;
      if (ant > 0 && !(p.lesao > 0) && (p._lesMax11 || 0) >= 2) { p.volta11 = { cond: 70, i: 0, lim: PLANO[0] }; inbox('med', `${p.name} liberado, mas sem ritmo`, `${p.name} voltou da lesão com 70% de condição de jogo. O médico sugere minutos controlados: 30, 45, 60 e depois 90. Ajuste no Departamento médico.`); }
      if (p.lesao > 0) p._lesMax11 = Math.max(p._lesMax11 || 0, p.lesao); else p._lesMax11 = 0;
      p._les11 = p.lesao || 0;
    });
  }
  function riscoDe(min, v){ const plano = PLANO[Math.min(v.i, 3)]; return min <= plano ? .03 : min <= 60 ? .11 : .24; }
  function cartaoVolta(){
    const l = (meu().players || []).filter(p => p.volta11); if (!l.length) return '';
    return `<section class="at-card v11-volta"><div class="at-tit">Volta de lesão<span class="r">minutos controlados</span></div>
      ${l.map(p => { const v = p.volta11, plano = PLANO[Math.min(v.i, 3)], isPoup = !!(p.poupado > 0 || v.lim === 0);
        return `<div class="v11-vl"><div class="v11-ring" style="background:conic-gradient(${v.cond >= 90 ? '#16a34a' : '#f59e0b'} 0 ${v.cond}%,#E2E8F0 ${v.cond}%)"><div>${v.cond}%</div></div>
          <div style="flex:1"><b>${E(p.name)}</b> ${isPoup ? `<span style="font-size:.7rem;font-weight:800;padding:2px 8px;border-radius:999px;background:#fef3c7;color:#92400e;border:1px solid #f59e0b;margin-left:4px">🛑 POUPADO (fora da relação)</span>` : `<span class="at-mudo" style="margin:0">· jogo ${v.i + 1} do plano (${plano}')</span>`}
            <div class="v11-mins"><button class="${isPoup ? 'on' : ''}" data-v11="vlim" data-pid="${p.id}" data-m="0"><b>🛑 Poupar</b>fora do jogo</button>${PLANO.map(mn => `<button class="${!isPoup && v.lim === mn ? 'on' : ''}" data-v11="vlim" data-pid="${p.id}" data-m="${mn}"><b>${mn}'</b>risco ${Math.round(riscoDe(mn, v) * 100)}%</button>`).join('')}</div>
            <div class="v11-plano">${PLANO.map((mn, i) => `<span class="${i < v.i ? 'ok' : i === v.i ? 'at' : ''}">Jogo ${i + 1} · ${mn}'</span>`).join('')}</div></div></div>`; }).join('')}
      <p class="at-mudo">Escolha <b>Poupar</b> para deixar o atleta fora da relação do próximo jogo, ou selecione o limite de minutos. Cada jogo dentro do plano sobe a condição.</p></section>`;
  }

  /* ===================== dentro da partida ===================== */
  if (typeof minuto === 'function') {
    const _mn = minuto;
    minuto = function(pt){
      const r = _mn.apply(this, arguments);
      try {
        if (!pt || !pt.lados || (pt.h !== S.user && pt.a !== S.user) || !live || live.amistoso) return r;
        const k = pt.h === S.user ? 'h' : 'a', o = k === 'h' ? 'a' : 'h', L = pt.lados[k], t = S.teams[L.tid]; L.forma = L.forma || {};
        const gp = pt.gols.filter(g => g.t === k).length, gc = pt.gols.filter(g => g.t === o).length;
        if (!pt._v11ini) {
          pt._v11ini = 1;
          // provocação respondida
          if (S.prov11 && S.prov11.dia === S.dia && S.prov11.resp === 'responder') { (L.campo || []).filter(Boolean).forEach(id => { L.forma[id] = (L.forma[id] || 0) + 2.5; }); lance(pt, 'info', '🔥 O elenco entra mordido depois da provocação do técnico rival.'); }
          // torcida em casa
          if (k === 'h') { const pj = { opp: S.teams[pt.lados[o].tid] }, oc = ocupacao(pj), d = (oc - .5) * 5;
            (L.campo || []).filter(Boolean).forEach(id => { L.forma[id] = (L.forma[id] || 0) + d; }); pt._oc11 = oc;
            if (ehClassico(pj.opp)) lance(pt, 'info', `🎆 A torcida levanta um mosaico gigante: ${Math.round(oc * 100)}% do estádio tomado.`);
            else if (oc >= .75) lance(pt, 'info', `📣 Casa cheia: a torcida empurra o time desde o primeiro minuto.`); }
          // volta de lesão: sem ritmo + registra minuto de entrada dos titulares (0')
          pt._entrou11 = pt._entrou11 || {};
          (L.campo || []).filter(Boolean).forEach(id => { pt._entrou11[id] = 0; const p = jog(t, id); if (p && p.volta11) L.forma[id] = (L.forma[id] || 0) - (100 - p.volta11.cond) / 10; });
        }
        // Registra o minuto exato em que cada substituto entrou em campo
        pt._entrou11 = pt._entrou11 || {};
        (L.campo || []).filter(Boolean).forEach(id => {
          if (pt._entrou11[id] == null) pt._entrou11[id] = pt.min;
        });
        // vaias (em casa, perdendo, torcida impaciente)
        if (k === 'h' && !pt._vaia11 && pt.min >= 55 && gp < gc && (S.torcida ?? 60) < 65) {
          pt._vaia11 = 1; const ids = (L.campo || []).filter(Boolean); let pior = null; ids.forEach(id => { const n = notaLiveDe(pt, k, id); if (!pior || n < pior.n) pior = { id, n }; });
          ids.forEach(id => { L.forma[id] = (L.forma[id] || 0) - .8; });
          const pp = pior && jog(t, pior.id); if (pp) { try { mudarNotaLive(pt, k, pp.id, -.3); } catch (e) {} lance(pt, 'info', `😤 Perdendo em casa, a torcida começa a vaiar. ${pp.name} é o mais cobrado a cada erro.`); }
        }
        // estádio explode no empate/virada em casa
        if (k === 'h' && pt.min >= 60 && pt._gp11 != null && gp > pt._gp11 && gp >= gc && pt._gc11 >= pt._gp11 && !pt._expl11) { pt._expl11 = 1; (L.campo || []).filter(Boolean).forEach(id => { L.forma[id] = (L.forma[id] || 0) + 1.2; }); lance(pt, 'info', gp > gc ? '🏟️ VIRADA! O estádio explode e o time cresce.' : '🏟️ EMPATE! O estádio explode e o time vai para cima.'); }
        pt._gp11 = gp; pt._gc11 = gc;
        // minutos controlados (volta de lesão) — conta apenas os minutos EFETIVAMENTE jogados desde que entrou!
        if (L.subs > 0) (L.campo || []).forEach((id, slot) => {
          if (!id) return; const p = jog(t, id); if (!p || !p.volta11 || p.volta11.lim >= 90) return;
          const entrouEm = pt._entrou11 && pt._entrou11[id] != null ? pt._entrou11[id] : 0;
          const jogados = Math.max(0, pt.min - entrouEm);
          (pt._min11 = pt._min11 || {})[id] = jogados;
          if (jogados >= p.volta11.lim) {
            const banco = (t.players || []).filter(x => !L.jogaram.has(x.id) && (typeof disponivel !== 'function' || disponivel(x)));
            const sl = L.slots && L.slots[slot]; const melhor = banco.map(x => ({ x, v: x.ovr * (typeof fitP === 'function' ? fitP(sl || x.pos, x) : 1) })).sort((a, b) => b.v - a.v)[0];
            if (melhor && substituir(pt, k, slot, melhor.x.id, 'volta de lesão')) { (pt._min11 = pt._min11 || {})[id] = jogados; lance(pt, 'info', `🩺 Como combinado com o médico, ${p.name} sai após ${jogados} min em campo (volta de lesão). Entra ${melhor.x.name}.`); }
          }
        });
      } catch (e) {}
      return r;
    };
  }
  if (typeof posResultadoUsuario === 'function') {
    const _pr = posResultadoUsuario;
    posResultadoUsuario = function(){
      const r0 = _pr.apply(this, arguments);
      try {
        if (!live || live.amistoso || !live.meu) return r0;
        const chv = S.temporada + ':' + JSON.stringify(live.d ?? S.dia); if (window.FV_V11_POS === chv) return r0; window.FV_V11_POS = chv;
        const pt = live.meu, k = live.k, o = k === 'h' ? 'a' : 'h', L = pt.lados[k], m = meu(), opp = S.teams[pt.lados[o].tid];
        const gp = pt.gols.filter(g => g.t === k).length, gc = pt.gols.filter(g => g.t === o).length, res = gp > gc ? 'v' : gp === gc ? 'e' : 'd';
        // retrospecto contra o técnico rival
        if (opp) { const tc = tecnico(opp); tc.h2h[res]++; }
        if (S.prov11 && S.prov11.dia === S.dia && S.prov11.resp === 'responder' && res === 'd') { ajustaClima(-6, 0); noticia(`${m.name} perde depois de responder à provocação do técnico rival. Torcida cobra.`); }
        // volta de lesão
        (m.players || []).filter(p => p.volta11 && L.jogaram.has(p.id)).forEach(p => {
          const v = p.volta11, mins = (pt._min11 && pt._min11[p.id]) || ((L.campo || []).includes(p.id) ? 90 : 60);
          if (Math.random() < riscoDe(mins, v)) { p.lesao = 2 + Math.floor(Math.random() * 3); delete p.volta11; p._lesMax11 = p.lesao; inbox('med', `${p.name} sentiu de novo`, `${p.name} jogou ${mins} minutos e voltou a sentir a lesão. Fora por ${p.lesao} rodadas.`, { urgente: true }); return; }
          v.cond = Math.min(100, Math.round(v.cond + mins / 90 * 12 + 4)); v.i++;
          if (v.cond >= 100 || v.i >= 4) { delete p.volta11; inbox('med', `${p.name} está 100%`, `${p.name} completou o plano de volta e já pode jogar os 90 minutos.`); }
          else v.lim = PLANO[Math.min(v.i, 3)];
        });
      } catch (e) { console.warn('v11 pos', e); }
      return r0;
    };
  }
  if (typeof logDia === 'function') {
    const _ld = logDia;
    logDia = function(rotulo){
      const r = _ld.apply(this, arguments);
      try { if (rotulo === 'amistoso') return r; diaLesoes(); checarMultas(); let ms = 0; try { ms = dataDia(S.dia).getMonth(); } catch (e) {} if (S.tecMes11 !== ms) { S.tecMes11 = ms; mensalTecnicos(); } } catch (e) { console.warn('v11 dia', e); }
      return r;
    };
  }

  /* ===================== cliques e telas ===================== */
  window.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('[data-acao="renovar"]'); if (!b || !S) return;
    const p = (meu().players || []).find(x => String(x.id) === String(b.dataset.v)); if (!p) return;
    e.preventDefault(); e.stopImmediatePropagation(); abrirRen(p.id);
  }, true);
  document.addEventListener('click', e => {
    const b8 = e.target.closest && e.target.closest('[data-v8="cont"][data-r="renovar"]'); if (b8) { e.preventDefault(); e.stopImmediatePropagation(); abrirRen(b8.dataset.pid); return; }
    const b = e.target.closest && e.target.closest('[data-v11]'); if (!b || !S) return;
    const a = b.dataset.v11; e.preventDefault(); e.stopPropagation();
    if (a === 'ren-adj') ajustar(b.dataset.k, b.dataset.d);
    else if (a === 'ren-enviar') enviar();
    else if (a === 'ren-contra') aceitarContra();
    else if (a === 'ren-encerrar') encerrar();
    else if (a === 'ren-fechar') { ui.v11ren = null; desenharRen(); render(); }
    else if (a === 'prov') { S.prov11 = { dia: S.dia, resp: b.dataset.r }; sal(); render(); }
    else if (a === 'vlim') {
      const p = (meu().players || []).find(x => String(x.id) === String(b.dataset.pid));
      if (p && p.volta11) {
        const mins = Number(b.dataset.m);
        p.volta11.lim = mins;
        if (mins === 0) {
          if (typeof pouparJogador === 'function') pouparJogador(p, 1); else p.poupado = 1;
          if (typeof aviso === 'function') aviso(`🛑 ${p.name} poupado e retirado da relação do próximo jogo.`);
        } else {
          if (typeof liberarPoupado === 'function') liberarPoupado(p); else delete p.poupado;
          p.volta11.lim = mins;
        }
        sal(); render();
      }
    }
  }, true);
  if (typeof render === 'function') {
    const _r = render;
    window.render = render = function(){
      const r = _r.apply(this, arguments);
      try {
        if (!S) return r; const c = document.querySelector('.v32-content'); if (!c) return r;
        if (tela === 'prejogo' && !c.querySelector('.v11-tec')) { const h = cartaoTecnico() + cartaoTorcida(); if (h) { const alvo = c.querySelector('.v8-clima') || c.querySelector('.at-cal') || c.querySelector('.v6-col') || c.querySelector('.card, section'); if (alvo) alvo.insertAdjacentHTML('beforebegin', h); else c.insertAdjacentHTML('afterbegin', h); } }
        if (tela === 'dm' && !c.querySelector('.v11-volta')) { const h = cartaoVolta(); if (h) c.insertAdjacentHTML('afterbegin', h); }
      } catch (e) { console.warn('v11 tela', e); }
      return r;
    };
  }
  window.FV_V11 = { abrirRen, tecnico, trocarTecnico, mensalTecnicos, diaLesoes, checarMultas, ocupacao };

  const css = document.createElement('style');
  css.textContent = `
  #v11-ren{position:fixed;inset:0;z-index:200000 !important;display:flex;align-items:center;justify-content:center}
  .v11-op.v11-cta{background:linear-gradient(135deg,#16a34a,#15803d) !important;border:2px solid #15803d !important;padding:13px 16px !important;margin-top:12px !important;box-shadow:0 6px 18px rgba(22,163,74,.32) !important;transition:transform .12s ease,box-shadow .12s ease}
  .v11-op.v11-cta:hover{transform:translateY(-1px);box-shadow:0 8px 22px rgba(22,163,74,.42) !important;border-color:#166534 !important}
  .v11-op.v11-cta .t{color:#ffffff !important;font-weight:900 !important;font-size:.96rem !important;letter-spacing:.01em}
  .v11-op.v11-cta .at-fx i{background:rgba(255,255,255,.94) !important;font-weight:800 !important}
  .v11-ov{position:absolute;inset:0;background:rgba(15,23,42,.45)}
  .v11-box{position:relative;width:min(1000px,94vw);max-height:90vh;overflow:auto;background:#fff;border-radius:18px;box-shadow:0 30px 60px rgba(0,0,0,.3);padding:18px 20px}
  .v11-h{display:flex;justify-content:space-between;align-items:flex-start;gap:12px;margin-bottom:12px}.v11-h small{font:800 .72rem 'Barlow Condensed',sans-serif;letter-spacing:.1em;color:#64748B}.v11-h b{display:block;font:900 1.6rem 'Barlow Condensed',sans-serif;text-transform:uppercase;color:#0F172A}.v11-h span{font-size:.84rem;color:#475569}
  .v11-x{border:1px solid #E2E8F0;background:#fff;border-radius:50%;width:34px;height:34px;font-size:1.2rem;cursor:pointer}
  .v11-g{display:grid;grid-template-columns:1.25fr 1fr;gap:18px}@media (max-width:860px){.v11-g{grid-template-columns:1fr}}
  .v11-sub{font:800 .78rem 'Barlow Condensed',sans-serif;letter-spacing:.1em;text-transform:uppercase;color:#64748B;margin-bottom:8px}
  .v11-cl{display:grid;grid-template-columns:1fr 1fr;gap:8px}
  .v11-cls{border:1px solid #E2E8F0;border-radius:12px;padding:9px 11px}.v11-cls b{display:block;font-size:.84rem}.v11-cls small{color:#64748B;font-size:.74rem}
  .v11-cls .vv{display:flex;justify-content:space-between;align-items:center;margin-top:5px}.v11-cls .vv span{font:900 1.1rem 'Barlow Condensed',sans-serif}
  .v11-cls .stp{display:flex;gap:5px}.v11-cls .stp button{width:28px;height:28px;border-radius:50%;border:1px solid #E2E8F0;background:#fff;font-weight:800;cursor:pointer}
  .v11-op{display:flex;width:100%;justify-content:space-between;align-items:center;gap:12px;padding:10px 13px;border:1px solid #E2E8F0;border-radius:12px;margin-top:8px;background:#fff;cursor:pointer;font:inherit;text-align:left}.v11-op:hover{border-color:#0F172A}.v11-op .t{font-weight:600;font-size:.88rem;color:#0F172A}
  .v11-mudo{color:#64748B;font-size:.8rem;margin:8px 0 0}
  .v11-chat{display:flex;flex-direction:column;gap:8px}.v11-chat .bal{max-width:88%;padding:9px 12px;border-radius:12px;font-size:.86rem}.v11-chat .bal.ag{background:#F1F5F9;align-self:flex-start}.v11-chat .bal.eu{background:#0F172A;color:#fff;align-self:flex-end}
  .v11-fim{margin-top:10px;padding:10px 12px;border-radius:12px;font-weight:700;font-size:.88rem}.v11-fim.ok{background:#dcfce7;color:#15803d}.v11-fim.bad{background:#fee2e2;color:#b91c1c}
  .v11-tc{display:flex;gap:12px;align-items:center;padding:10px;border:1px solid #E2E8F0;border-radius:12px}.v11-tc .ft{width:54px;height:54px;border-radius:50%;background:#E2E8F0;display:grid;place-items:center;font:900 1.1rem 'Barlow Condensed',sans-serif;color:#334155;flex-shrink:0}
  .v11-tc .nm{font:900 1.15rem 'Barlow Condensed',sans-serif;text-transform:uppercase}.v11-tr{display:flex;flex-wrap:wrap;gap:5px;margin-top:5px}
  .v11-h2h{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:8px}.v11-h2h div{border:1px solid #E2E8F0;border-radius:10px;padding:7px;text-align:center;font-size:.76rem}.v11-h2h b{display:block;font:900 1.3rem 'Barlow Condensed',sans-serif}
  .v11-quote{border-left:4px solid #dc2626;background:#fff5f5;padding:9px 12px;border-radius:8px;font-size:.88rem;margin:8px 0 0}
  .v11-dc{display:flex;justify-content:space-between;gap:10px;padding:7px 0;border-bottom:1px solid #EEF0F4;font-size:.84rem}.v11-dc small{display:block;color:#64748B;font-size:.76rem}
  .v11-est{position:relative;height:150px;border-radius:12px;overflow:hidden;background:linear-gradient(180deg,#1e293b,#334155)}
  .v11-est .arq{position:absolute;left:0;right:0;height:28px;display:flex;gap:2px;padding:0 6px}.v11-est .arq i{flex:1;border-radius:2px}
  .v11-est .gram{position:absolute;left:50px;right:50px;bottom:14px;top:86px;background:#2a7d36;border-radius:6px}
  .v11-est .lbl{position:absolute;right:10px;bottom:22px;background:rgba(15,23,42,.85);color:#fff;font:800 .74rem var(--fonte,system-ui);padding:4px 10px;border-radius:999px}
  .v11-press{display:grid;grid-template-columns:140px 1fr 110px;gap:10px;align-items:center;margin-top:8px;font-size:.84rem}.v11-press b{text-align:right}
  .v11-vl{display:flex;gap:14px;align-items:center;padding:10px 0;border-bottom:1px solid #EEF0F4}
  .v11-ring{width:72px;height:72px;border-radius:50%;display:grid;place-items:center;flex-shrink:0}.v11-ring div{width:56px;height:56px;border-radius:50%;background:#fff;display:grid;place-items:center;font:900 1.2rem 'Barlow Condensed',sans-serif}
  .v11-mins{display:flex;gap:6px;margin-top:6px}.v11-mins button{flex:1;border:1px solid #E2E8F0;border-radius:10px;padding:6px;background:#fff;cursor:pointer;font:600 .72rem var(--fonte,system-ui);color:#475569}.v11-mins button b{display:block;font:900 1.05rem 'Barlow Condensed',sans-serif;color:#0F172A}
  .v11-mins button.on{border-color:#0F172A;box-shadow:0 0 0 2px #0F172A inset}
  .v11-plano{display:flex;gap:6px;margin-top:6px}.v11-plano span{flex:1;text-align:center;font-size:.72rem;padding:4px;border-radius:8px;background:#F1F5F9;color:#475569}.v11-plano span.ok{background:#dcfce7;color:#15803d}.v11-plano span.at{background:#0F172A;color:#fff}
  .v11-torc,.v11-tec{margin-bottom:16px}
  `;
  document.head.appendChild(css);
})();
