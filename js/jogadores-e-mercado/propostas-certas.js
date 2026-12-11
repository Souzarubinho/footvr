/* =====================================================================
   FootVR · v3.88 · PROPOSTAS E NEGÓCIOS COM OS NÚMEROS CERTOS
   - Venda: a mensagem da proposta guarda o valor FECHADO (msg.fechado). Antes, depois da venda,
     o auto-reparo da caixa de entrada relia o valor da carta inicial (ex.: fechou 62,6 e mostrava 53,5).
     Cartão do atleta não fica mais vazio depois que ele sai (retrato salvo em msg.atleta).
   - Contratação: a mensagem "X contratado" vira uma ficha completa (negócio, contrato, impacto no
     elenco, como foi a negociação e repercussão).
   - Proposta de emprego (técnico): salário na escala do jogo (antes ~R$ 100 mi/rodada) e botões
     "Ver termos e assinar" / "Recusar" na mensagem (antes não havia como responder).
   - Transferências concretizadas: chegadas em verde, saídas em vermelho (CSS; marcação no app.js).
   ===================================================================== */
(function(){
  'use strict';
  const escH = s => (typeof esc === 'function' ? esc(String(s == null ? '' : s)) : String(s == null ? '' : s));
  const din = v => (typeof dinheiro === 'function' ? dinheiro(v || 0) : String(v || 0));
  const norm = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
  const semPais = s => String(s || '').replace(/\s*\(.*\)\s*$/, '').trim();
  const escRe = s => String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const citaNome = (txt, nome) => !!nome && new RegExp('(^|[^\\p{L}])' + escRe(nome) + '(?=[^\\p{L}]|$)', 'iu').test(String(txt || ''));
  const todosTimes = () => (typeof S !== 'undefined' && S && S.teams) ? S.teams : [];
  const vm = p => { try { return typeof valor === 'function' ? valor(p) : 0; } catch (e) { return 0; } };

  /* ---------- salário de técnico (unidade do jogo: mil R$ por rodada) ---------- */
  window.salarioTecnicoOferta = function(t){
    const base = (t && t.base) || 70, grande = base >= 84, br = ['A', 'B', 'C', 'L'].includes(t && t.div);
    return Math.round(base * (grande && !br ? 52 : grande ? 26 : 13));
  };
  const metaClube = t => { const b = (t && t.base) || 70; return b >= 84 ? 'Brigar pelos títulos' : b >= 76 ? 'Classificar para competição continental' : 'Campanha sólida na primeira metade da tabela'; };
  const forcaElenco = t => { const l = ((t && t.players) || []).map(p => p.ovr || 0).sort((a, b) => b - a).slice(0, 11); return l.length ? Math.round(l.reduce((s, x) => s + x, 0) / l.length) : 0; };

  window.abrirTermosEmprego = function(p, t){
    const m = meu(), fN = forcaElenco(t), fA = forcaElenco(m);
    const extras = [
      `<b>Competição:</b> ${escH(typeof divNome === 'function' ? divNome(t) : '')}`,
      `<b>Força do elenco:</b> ${fN} <span style="color:${fN >= fA ? '#16a34a' : '#dc2626'}">(${fN >= fA ? '+' : ''}${fN - fA} em relação ao ${escH(m.name)})</span>`,
      `<b>Caixa do clube:</b> ${din(t.caixa)}`
    ];
    if (t.manager) extras.push(`<b>Técnico atual:</b> ${escH(t.manager)}`);
    ui.modalCandidatura = { aceito: true, oferta: true, clube: t, salario: p.salario, anos: p.anos, meta: metaClube(t), extras,
      motivoOferta: `Eles acompanharam seu trabalho no ${escH(m.name)}.` };
    if (typeof renderModal === 'function') renderModal();
  };

  /* ---------- atleta da mensagem de proposta ---------- */
  function nomeNaMsg(msg){
    if (msg.atleta && msg.atleta.name) return msg.atleta.name;
    const t = String(msg.titulo || ''), x = String(msg.texto || '');
    const a = t.match(/ quer (.+?) \(/) || x.match(/atleta\s+([^(\n]+?)\s*\(/i) || x.match(/ por ([^(\n.]+?) \(/);
    return a ? a[1].trim() : '';
  }
  window.acharAtletaMsg = function(msg){
    try {
      if (!msg) return null;
      const pid = msg.pid != null ? msg.pid : (msg.dadosProposta && msg.dadosProposta.pid);
      const destino = norm(semPais((msg.fechado && msg.fechado.para) || (msg.dadosProposta && msg.dadosProposta.clube)));
      const times = todosTimes().slice().sort((a, b) => (norm(b.name) === destino) - (norm(a.name) === destino));
      const embrulha = (p, t) => { const o = Object.create(p); o._dono = t; return o; };   // não grava nada no jogador
      if (pid != null) for (const t of times) { const p = (t.players || []).find(x => String(x.id) === String(pid)); if (p) return embrulha(p, t); }
      const nome = nomeNaMsg(msg);
      if (nome) for (const t of times) { const p = (t.players || []).find(x => norm(x.name) === norm(nome)); if (p) return embrulha(p, t); }
      if (msg.atleta) return Object.assign({ _snap: true }, msg.atleta);
    } catch (e) {}
    return null;
  };

  /* ---------- venda: grava o valor fechado na mensagem da proposta ---------- */
  const ehMsgProposta = x => x && x.tipo === 'mer' && !x.venda && !x.compra && x.processada !== 'recusada' && (x.propId != null || x.dadosProposta);
  const clubeDaMsg = x => (x.dadosProposta && x.dadosProposta.clube) || ((String(x.titulo || '').match(/^[^:]*:\s*(.+?) quer /) || [])[1]) || '';
  const mesmoClube = (a, b) => { a = norm(semPais(a)); b = norm(semPais(b)); return !!a && !!b && (a === b || a.startsWith(b + ' ') || b.startsWith(a + ' ')); };
  const mencionaJog = (x, nome, pid) => (pid != null && String(x.pid) === String(pid)) || citaNome(x.titulo, nome) || citaNome(x.texto, nome) || (x.atleta && norm(x.atleta.name) === norm(nome));
  function resumo(x){
    const a = x.atleta || {}, ini = x.dadosProposta && x.dadosProposta.valorTotal;
    x.resumoSub = `🎯 Atleta: ${a.name || nomeNaMsg(x)}${a.pos ? ' (' + a.pos + ')' : ''} · ✅ Fechado por ${din(x.fechado.valor)}${ini && Math.abs(ini - x.fechado.valor) >= 50 ? ' (oferta inicial ' + din(ini) + ')' : ''}`;
  }
  function gravarFechado(nome, para, valorF, pid){
    let n = 0;
    const me = meu();
    let snap = null;
    for (const t of todosTimes()) { const p = (t.players || []).find(x => (pid != null && String(x.id) === String(pid)) || norm(x.name) === norm(nome)); if (p && t.id !== me.id) { snap = { id: p.id, name: p.name, pos: p.pos, age: p.age, ovr: p.ovr, vm: vm(p) }; break; } }
    (S.inbox || []).forEach(x => {
      if (!ehMsgProposta(x) || x.fechado || !mesmoClube(clubeDaMsg(x), para) || !mencionaJog(x, nome, pid)) return;
      x.fechado = { valor: valorF, para: semPais(para), dia: S.dia };
      if (!x.atleta) x.atleta = snap || { name: nome };
      x.processada = 'aceita'; x.urgente = false; n++;
      resumo(x);
    });
    return n;
  }
  if (typeof registrarTransf === 'function') {
    const _rt = registrarTransf;
    registrarTransf = function(o){
      const r = _rt.apply(this, arguments);
      try {
        if (S && o && o.valor > 0 && o.pos !== 'JOG' && o.de === meu().name && !(meu().players || []).some(x => x.name === o.nome)) gravarFechado(o.nome, o.para, o.valor);
      } catch (e) {}
      return r;
    };
  }
  // saves antigos: acha o valor fechado no histórico de transferências
  function repararFechados(){
    try {
      const me = meu(); if (!me) return;
      (S.inbox || []).forEach(x => {
        if (x.fechado) { if (!/Fechado por/.test(x.resumoSub || '')) resumo(x); return; }
        if (!ehMsgProposta(x) || x.processada !== 'aceita') return;
        const clube = clubeDaMsg(x), nome = nomeNaMsg(x); if (!clube || !nome) return;
        const tr = (S.transf || []).find(t => t.de === me.name && t.valor > 0 && norm(t.nome) === norm(nome) && mesmoClube(t.para, clube) && (x.temp == null || t.temp === x.temp));
        if (tr) gravarFechado(tr.nome, tr.para, tr.valor);
      });
    } catch (e) {}
  }
  if (typeof sincronizarPropostasInbox === 'function') {
    const _sp = sincronizarPropostasInbox;
    sincronizarPropostasInbox = function(){ const r = _sp.apply(this, arguments); repararFechados(); return r; };
  }

  /* ---------- ficha da contratação ---------- */
  const SETOR = { GOL: 'GOL', ZAG: 'DEF', LAT: 'DEF', VOL: 'MEI', MEI: 'MEI', ATA: 'ATA' };
  function compraDeTexto(sel){
    const nome = String(sel.titulo || '').replace(/\s*contratado\s*$/i, '').trim(), tx = String(sel.texto || '');
    const num = re => { const mm = tx.match(re); if (!mm) return 0; return Math.round(parseFloat(mm[1].replace(/\./g, '').replace(',', '.')) * (mm[2].toLowerCase() === 'mi' ? 1000 : 1)); };
    const me = meu(), p = (me.players || []).find(x => norm(x.name) === norm(nome));
    const tr = (S.transf || []).find(t => t.para === me.name && norm(t.nome) === norm(nome));
    const de = tr ? todosTimes().find(t => t.name === tr.de) : null;
    return { pid: p ? p.id : null, nome, pos: p ? p.pos : (tr && tr.pos) || '', idade: p ? p.age : null, ovr: p ? p.ovr : null, pot: p ? p.pot : null,
      de: tr ? tr.de : '', deId: de ? de.id : null, valor: num(/Transferência de R\$\s*([\d.,]+)\s*(mi|mil)/i) || (tr ? tr.valor : 0), luvas: num(/Luvas de R\$\s*([\d.,]+)\s*(mi|mil)/i),
      sal: num(/R\$\s*([\d.,]+)\s*(mi|mil) por rodada/i), anos: +((tx.match(/Contrato de (\d+)/) || [])[1] || 0), papel: ((tx.match(/como ([^.]+)\./) || [])[1] || ''),
      mercado: p ? vm(p) : 0, caixa: null, conversa: [], antigo: true };
  }
  function analiseElenco(f){
    const me = meu(), p = f.pid != null ? (me.players || []).find(x => String(x.id) === String(f.pid)) : null;
    const ovr = p ? p.ovr : f.ovr; if (!ovr) return null;
    const mesmos = (me.players || []).filter(x => x.pos === f.pos).sort((a, b) => b.ovr - a.ovr);
    const rank = mesmos.findIndex(x => p ? x === p : x.ovr <= ovr) + 1 || mesmos.length + 1;
    const setor = (me.players || []).filter(x => SETOR[x.pos] === SETOR[f.pos] && (!p || x !== p));
    const media = setor.length ? Math.round(setor.reduce((s, x) => s + x.ovr, 0) / setor.length) : ovr;
    const top11 = forcaElenco(me);
    return { ovr, rank, total: mesmos.length, media, top11, ehTitular: !!(p && (me.lineup || []).includes(p.id)) };
  }
  function repercussao(f, an){
    if (f.torcida) return f.torcida;
    const dif = f.mercado ? Math.round((f.valor / f.mercado - 1) * 100) : 0;
    const l = [];
    if (an && an.rank === 1) l.push(`Chega como o melhor ${f.pos} do elenco e é apontado como reforço de peso.`);
    else if (an && an.ovr >= an.top11) l.push('A torcida vê um reforço que briga por vaga entre os titulares.');
    else l.push('Contratação para dar opção ao elenco; a torcida espera ver como ele se encaixa.');
    if (f.valor && f.mercado) l.push(dif >= 20 ? `Parte da imprensa achou caro: ${dif}% acima do valor de mercado.` : dif <= -15 ? `Negócio elogiado: saiu ${Math.abs(dif)}% abaixo do valor de mercado.` : 'Valor considerado justo pelo mercado.');
    if (!f.valor && f.luvas) l.push('Chegou sem custo de transferência, só com luvas.');
    if (f.pot && f.ovr && f.pot - f.ovr >= 6) l.push(`Olheiros destacam a margem de evolução (potencial ${f.pot}).`);
    f.torcida = l;
    return l;
  }
  function fichaCompraHtml(f){
    const me = meu(), an = analiseElenco(f), rep = repercussao(f, an);
    const dif = f.mercado && f.valor ? Math.round((f.valor / f.mercado - 1) * 100) : null;
    const lin = (r, v, cor) => `<div class="vd-l"><span>${r}</span><b${cor ? ` style="color:${cor}"` : ''}>${v}</b></div>`;
    const ano0 = (S.anoIni || 2026) + (S.temporada || 1) - 1;
    const custoTotal = (f.valor || 0) + (f.luvas || 0);
    const escudo = (nome, id, s) => { try { return crest(id != null && S.teams[id] ? S.teams[id] : { id: 0, name: nome || '?', short: '' }, s); } catch (e) { return ''; } };
    const quem = d => d === 'voce' ? 'Você' : d === 'clube' ? (f.de || 'Clube') : d === 'emp' ? 'Empresário' : d === 'jog' ? f.nome : '';
    const conversa = (f.conversa || []).filter(c => quem(c.de));
    return `<div class="vd-ficha pc-compra">
      <div class="vd-f-top" style="--c1:${me.c1 || '#16A34A'}">
        <div class="vd-f-rota">${f.de ? escudo(f.de, f.deId, 44) : '<span class="pc-livre">LIVRE</span>'}<span class="vd-f-seta">➜</span>${escudo(me.name, me.id, 44)}</div>
        <div><span class="vd-f-eb">Contratação concluída</span><b>${escH(f.nome)}</b><small>${[f.pos, f.idade ? f.idade + ' anos' : '', f.ovr ? 'overall ' + f.ovr : '', f.pot ? 'potencial ' + f.pot : ''].filter(Boolean).join(' · ')}${f.de ? ' · veio do ' + escH(f.de) : ' · sem clube'}</small></div>
        <div class="vd-f-valor">${din(custoTotal)}</div>
      </div>
      <div class="vd-f-grid">
        <div class="vd-f-box"><h5>O negócio</h5>
          ${f.valor ? lin('Valor da transferência', din(f.valor)) : ''}
          ${f.luvas ? lin('Luvas ao jogador', din(f.luvas)) : ''}
          ${f.mercado ? lin('Valor de mercado', din(f.mercado)) : ''}
          ${dif != null ? lin('Diferença', (dif >= 0 ? '+' : '') + dif + '%', dif > 10 ? '#DC2626' : '#16A34A') : ''}
          ${f.multa ? lin('Forma', 'Multa rescisória paga', '#B45309') : ''}
          ${f.tent ? lin('Propostas ao clube', f.tent + (f.tent === 1 ? ' tentativa' : ' tentativas')) : ''}
          ${f.caixa != null ? lin('Caixa depois da compra', din(f.caixa)) : ''}
        </div>
        <div class="vd-f-box"><h5>Contrato</h5>
          ${f.sal ? lin('Salário', din(f.sal) + ' / rodada') : ''}
          ${f.anos ? lin('Duração', f.anos + (f.anos === 1 ? ' ano' : ' anos') + ` (até ${ano0 + f.anos})`) : ''}
          ${f.papel ? lin('Papel prometido', escH(f.papel.charAt(0).toUpperCase() + f.papel.slice(1))) : ''}        </div>
      </div>
      ${an ? `<div class="vd-f-box"><h5>Impacto no elenco</h5>
        <div class="vd-f-stats pc-stats">
          <div><b>${an.ovr}</b><span>overall</span></div>
          <div><b>${an.rank}º</b><span>de ${Math.max(an.total, an.rank)} ${escH(f.pos)}</span></div>
          <div><b class="${an.ovr >= an.media ? 'pc-pos' : 'pc-neg'}">${an.ovr >= an.media ? '+' : ''}${an.ovr - an.media}</b><span>vs. média do setor (${an.media})</span></div>
        </div></div>` : ''}
      ${conversa.length ? `<div class="vd-f-box"><h5>Como foi a negociação</h5><div class="pc-conv">${conversa.map(c => `<div class="pc-msg ${c.de === 'voce' ? 'eu' : ''}"><span>${escH(quem(c.de))}</span><p>${escH(c.txt)}</p></div>`).join('')}</div></div>` : ''}
      <div class="vd-f-box vd-f-txt"><h5>Repercussão</h5>${rep.map(t => `<p>📣 ${escH(t)}</p>`).join('')}</div>
    </div>`;
  }

  /* ---------- proposta de emprego: salário certo + botões ---------- */
  function repararEmprego(sel){
    try {
      const t = todosTimes().find(x => x.id === +sel.tid) || S.teams[sel.tid]; if (!t || !sel.salario) return t;
      const novo = salarioTecnicoOferta(t);
      if (sel.salario > novo * 3) {
        sel.texto = String(sel.texto || '').split(din(sel.salario)).join(din(novo));
        if (S.propostaEmpregoAtiva && +S.propostaEmpregoAtiva.tid === +sel.tid) S.propostaEmpregoAtiva.salario = novo;
        sel.salario = novo;
      }
      return t;
    } catch (e) { return null; }
  }
  function emprego(sel, card){
    const t = repararEmprego(sel); if (!t) return;
    const ativa = S.propostaEmpregoAtiva && +S.propostaEmpregoAtiva.tid === +sel.tid && !/recusada por você/i.test(sel.texto || '') && S.user !== t.id;
    const me = meu(), fN = forcaElenco(t), fA = forcaElenco(me);
    const box = document.createElement('div'); box.className = 'pc-emp';
    box.innerHTML = `<div class="pc-emp-top">${typeof crest === 'function' ? crest(t, 46) : ''}<div><span>Proposta para ser técnico</span><b>${escH(t.name)}</b><small>${escH(typeof divNome === 'function' ? divNome(t) : '')}</small></div></div>
      <div class="pc-emp-grid">
        <div><span>Salário</span><b>${din(sel.salario)}</b><em>por rodada</em></div>
        <div><span>Contrato</span><b>${sel.anos || 2} anos</b><em>${escH(metaClube(t))}</em></div>
        <div><span>Força do elenco</span><b>${fN}</b><em class="${fN >= fA ? 'pc-pos' : 'pc-neg'}">${fN >= fA ? '+' : ''}${fN - fA} vs. ${escH(me.name)}</em></div>
        <div><span>Caixa do clube</span><b>${din(t.caixa)}</b><em>${t.manager ? 'técnico atual: ' + escH(t.manager) : '&nbsp;'}</em></div>
      </div>
      <div class="pc-emp-acoes">${ativa
        ? `<button type="button" class="pc-b sim" data-acao="ver-proposta-emprego">📄 Ver termos e assinar</button><button type="button" class="pc-b nao" data-acao="recusar-emprego" data-v="${escH(sel.id)}">✗ Recusar</button>`
        : `<span class="pc-enc">${/recusada por você/i.test(sel.texto || '') ? '✗ Você recusou esta proposta.' : S.user === t.id ? '✅ Você aceitou e é o técnico do clube.' : '⏳ Esta proposta não está mais de pé.'}</span>`}</div>`;
    card.after(box);
  }

  /* ---------- aplicar na tela da caixa de entrada ---------- */
  function enriquecer(){
    try {
      if (typeof tela === 'undefined' || tela !== 'inbox' || !S) return;
      const sel = (S.inbox || []).find(x => String(x.id) === String(ui.inboxSelId)); if (!sel) return;
      const card = document.querySelector('.inbox-v3-letter-card'); if (!card || card.dataset.pc) return;
      if (sel.compra || (/\scontratado\s*$/i.test(sel.titulo || '') && sel.tipo === 'mer')) {
        if (!sel.compra) sel.compra = compraDeTexto(sel);
        card.dataset.pc = '1'; card.innerHTML = fichaCompraHtml(sel.compra);
        card.style.padding = '0'; card.style.border = '0'; card.style.background = 'transparent'; card.style.boxShadow = 'none';
      } else if (sel.acao === 'ver-proposta-emprego') {
        card.dataset.pc = '1'; emprego(sel, card);
        const p = card.querySelector('p');   // salário corrigido no texto
        if (p) p.textContent = sel.texto; else if (!card.children.length) card.textContent = sel.texto;
      }
    } catch (e) { console.warn('propostas-certas', e); }
  }
  /* ---------- v3.89 · negociar os termos do contrato de técnico ---------- */
  const METAS = ['Brigar pelos títulos', 'Classificar para competição continental', 'Campanha sólida na primeira metade da tabela', 'Evitar o rebaixamento'];
  const clamp01 = (x, a, b) => Math.max(a, Math.min(b, x));
  const pickF = l => l[Math.floor(Math.random() * l.length)];
  let NT = null;   // estado da mesa de negociação (só na memória)

  function iniciarNT(c){
    const t = c.clube, rep = typeof repTecnico === 'function' ? repTecnico() : 60;
    const interesse = clamp01((rep - (t.base || 70) + 10) / 40, 0, 0.6);
    let mi = METAS.indexOf(c.meta); if (mi < 0) mi = 2;
    NT = { tid: t.id, interesse, pac: 3, contra: null, fim: false,
      base: { sal: c.salario, anos: c.anos, meta: mi },
      margem: 0.15 + interesse * 0.5 + Math.random() * 0.1,
      verbaMax: Math.max(0, Math.round((t.caixa || 0) * (0.12 + interesse * 0.25) / 100) * 100),
      form: { sal: c.salario, anos: c.anos, meta: mi, verba: 0 },
      log: [{ de: 'clube', txt: `Estamos abertos a conversar. Diga o que você precisa para assumir o ${t.name}.` }] };
  }
  function custoNT(f){
    const b = NT.base;
    const sal = Math.max(0, f.sal / b.sal - 1) / NT.margem;
    const verba = NT.verbaMax ? f.verba / NT.verbaMax : (f.verba ? 3 : 0);
    const meta = f.meta > b.meta ? 0.45 * (1 - NT.interesse * 0.5) : 0;
    const anos = f.anos > b.anos ? (f.anos - b.anos) * 0.3 : 0;
    return sal + verba * 0.8 + meta + anos;
  }
  function termometro(x){
    return x <= 0.85 ? ['ok', 'A diretoria deve aceitar'] : x <= 1.15 ? ['quase', 'No limite: eles vão pensar'] : x <= 1.6 ? ['alto', 'Acima do que planejaram'] : ['ruim', 'Vão achar um absurdo'];
  }
  function aplicarAcordo(f){
    const c = ui.modalCandidatura; if (!c) return;
    c.salario = f.sal; c.anos = f.anos; c.meta = METAS[f.meta]; c.verba = f.verba; c.negociado = true;
    if (S.propostaEmpregoAtiva && +S.propostaEmpregoAtiva.tid === +NT.tid) Object.assign(S.propostaEmpregoAtiva, { salario: f.sal, anos: f.anos, meta: METAS[f.meta], verba: f.verba });
    NT.fim = true;
    try { salvar(); } catch (e) {}
  }
  function encerrarNT(){
    const t = S.teams[NT.tid];
    NT.fim = true;
    if (ui.modalCandidatura && ui.modalCandidatura.oferta) {
      const msg = (S.inbox || []).find(x => x.acao === 'ver-proposta-emprego' && +x.tid === +NT.tid && !x.respondida);
      if (msg) { msg.texto += `\n\n[✕ A diretoria do ${t.name} encerrou a negociação e retirou a proposta.]`; msg.respondida = 'retirada'; msg.lida = true; }
      S.propostaEmpregoAtiva = null;
    }
    ui.modalCandidatura = null;
    try { salvar(); } catch (e) {}
    if (typeof aviso === 'function') aviso(`O ${t.name} retirou a proposta.`);
  }
  function enviarNT(){
    const f = Object.assign({}, NT.form), x = custoNT(f), t = S.teams[NT.tid];
    NT.log.push({ de: 'voce', txt: `Peço ${din(f.sal)} por rodada, ${f.anos} ${f.anos === 1 ? 'ano' : 'anos'}${f.verba ? ', ' + din(f.verba) + ' para reforços' : ''} e meta "${METAS[f.meta].toLowerCase()}".` });
    NT.contra = null;
    if (x <= 0.9 || (x <= 1 && Math.random() < 0.8)) {
      NT.log.push({ de: 'clube', txt: pickF([`Fechado. A diretoria do ${t.name} aceita seus termos.`, 'Temos um acordo. Pode assinar quando quiser.', 'Aceitamos. Bem-vindo, professor.']) });
      aplicarAcordo(f); desenharNT(); if (typeof renderModal === 'function') renderModal(); return;
    }
    if (x <= 1.6) {
      const b = NT.base, c = { sal: Math.min(f.sal, Math.round(b.sal * (1 + NT.margem * 0.85) / 10) * 10), anos: Math.min(f.anos, b.anos + 1), meta: f.meta, verba: Math.min(f.verba, Math.round(NT.verbaMax * 0.6 / 100) * 100) };
      if (custoNT(c) > 1) c.meta = b.meta;
      if (custoNT(c) > 1) c.verba = 0;
      NT.contra = c; NT.pac--;
      NT.log.push({ de: 'clube', txt: pickF(['Não chegamos lá, mas podemos oferecer isto:', 'Assim fica pesado para nós. Nossa contraproposta:', 'Gostamos do seu trabalho, mas o orçamento tem limite. Fica assim:']) + ` ${din(c.sal)} por rodada, ${c.anos} anos${c.verba ? ', ' + din(c.verba) + ' para reforços' : ''}, meta "${METAS[c.meta].toLowerCase()}".` });
    } else {
      NT.pac -= 2;
      NT.log.push({ de: 'clube', txt: pickF(['Isso está muito longe do que podemos fazer.', 'Com todo respeito, esses números não são realistas para o clube.', 'A diretoria ficou desconfortável com o pedido.']) });
    }
    if (NT.pac <= 0) { NT.log.push({ de: 'clube', txt: 'Preferimos encerrar a conversa por aqui.' }); encerrarNT(); desenharNT(); if (typeof renderModal === 'function') renderModal(); if (typeof render === 'function') render(); return; }
    desenharNT();
  }
  function desenharNT(){
    let el = document.getElementById('nt-ov');
    if (!el) { el = document.createElement('div'); el.id = 'nt-ov'; document.body.appendChild(el); }
    const t = S.teams[NT.tid], f = NT.form, b = NT.base, [cls, rot] = termometro(custoNT(f));
    const salMin = Math.round(b.sal * 0.7 / 10) * 10, salMax = Math.round(b.sal * 2 / 10) * 10, passo = Math.max(10, Math.round(b.sal / 100) * 5);
    const humor = NT.pac >= 3 ? ['Paciente', 100] : NT.pac === 2 ? ['Atenta', 66] : ['Impaciente', 33];
    el.innerHTML = `<div class="nt-fundo"><div class="nt-box" role="dialog" aria-modal="true">
      <div class="nt-top">${typeof crest === 'function' ? crest(t, 40) : ''}<div><span>Negociação de contrato</span><b>${escH(t.name)}</b></div>
        <div class="nt-humor"><span>Diretoria: ${humor[0]}</span><i><em style="width:${humor[1]}%"></em></i></div></div>
      <div class="nt-corpo">
        <div class="nt-form">
          <label class="nt-campo"><span>Salário por rodada <b id="nt-sal-v">${din(f.sal)}</b></span>
            <input type="range" id="nt-sal" min="${salMin}" max="${salMax}" step="${passo}" value="${f.sal}" ${NT.fim ? 'disabled' : ''}><small>Oferta do clube: ${din(b.sal)}</small></label>
          <div class="nt-campo"><span>Duração</span><div class="nt-pills">${[1, 2, 3, 4, 5].map(a => `<button type="button" data-nt-anos="${a}" class="${f.anos === a ? 'on' : ''}" ${NT.fim ? 'disabled' : ''}>${a} ${a === 1 ? 'ano' : 'anos'}</button>`).join('')}</div><small>Oferta do clube: ${b.anos} anos</small></div>
          <div class="nt-campo"><span>Meta da temporada</span><div class="nt-pills">${[b.meta, b.meta + 1].filter(i => i < METAS.length).map(i => `<button type="button" data-nt-meta="${i}" class="${f.meta === i ? 'on' : ''}" ${NT.fim ? 'disabled' : ''}>${METAS[i]}${i > b.meta ? ' (mais branda)' : ''}</button>`).join('')}</div></div>
          <label class="nt-campo"><span>Verba para reforços <b id="nt-verba-v">${din(f.verba)}</b></span>
            <input type="range" id="nt-verba" min="0" max="${Math.max(100, Math.round((t.caixa || 0) * 0.4 / 100) * 100)}" step="100" value="${f.verba}" ${NT.fim ? 'disabled' : ''}><small>Caixa do clube: ${din(t.caixa)}. Entra no caixa quando você assinar.</small></label>
          <div class="nt-termo ${cls}" id="nt-termo">${rot}</div>
        </div>
        <div class="nt-conv">${NT.log.map(m => `<div class="pc-msg ${m.de === 'voce' ? 'eu' : ''}"><span>${m.de === 'voce' ? 'Você' : 'Diretoria'}</span><p>${escH(m.txt)}</p></div>`).join('')}</div>
      </div>
      <div class="nt-acoes">
        <button type="button" class="pc-b nao" data-nt="fechar">${NT.fim ? 'Fechar' : 'Voltar'}</button>
        ${!NT.fim && NT.contra ? '<button type="button" class="pc-b azul" data-nt="contra">Aceitar contraproposta</button>' : ''}
        ${!NT.fim ? '<button type="button" class="pc-b sim" data-nt="enviar">Enviar proposta</button>' : ''}
      </div>
    </div></div>`;
    const conv = el.querySelector('.nt-conv'); if (conv) conv.scrollTop = conv.scrollHeight;
  }
  function atualizarAoVivo(){
    if (!NT) return;
    const [cls, rot] = termometro(custoNT(NT.form)), tm = document.getElementById('nt-termo');
    if (tm) { tm.className = 'nt-termo ' + cls; tm.textContent = rot; }
    const a = document.getElementById('nt-sal-v'), b = document.getElementById('nt-verba-v');
    if (a) a.textContent = din(NT.form.sal); if (b) b.textContent = din(NT.form.verba);
  }
  document.addEventListener('input', e => {
    if (!NT || !e.target) return;
    if (e.target.id === 'nt-sal') { NT.form.sal = +e.target.value; atualizarAoVivo(); }
    if (e.target.id === 'nt-verba') { NT.form.verba = +e.target.value; atualizarAoVivo(); }
  });
  document.addEventListener('click', e => {
    const ov = document.getElementById('nt-ov'); if (!ov || !NT || !ov.contains(e.target)) return;
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.ntAnos) { NT.form.anos = +b.dataset.ntAnos; desenharNT(); }
    else if (b.dataset.ntMeta) { NT.form.meta = +b.dataset.ntMeta; desenharNT(); }
    else if (b.dataset.nt === 'enviar') enviarNT();
    else if (b.dataset.nt === 'contra') { NT.form = Object.assign({}, NT.contra); NT.log.push({ de: 'voce', txt: 'Aceito a contraproposta.' }); NT.log.push({ de: 'clube', txt: 'Ótimo, temos um acordo.' }); aplicarAcordo(NT.form); desenharNT(); if (typeof renderModal === 'function') renderModal(); }
    else if (b.dataset.nt === 'fechar') { ov.remove(); if (NT.fim) NT = null; }
  }, true);
  window.abrirNegTecnico = function(){
    const c = ui.modalCandidatura; if (!c || !c.clube) return;
    if (!NT || NT.tid !== c.clube.id || NT.fim) iniciarNT(c);
    desenharNT();
  };
  window.recusarOfertaEmprego = function(){
    const pe = S.propostaEmpregoAtiva, msg = pe && (S.inbox || []).find(x => x.acao === 'ver-proposta-emprego' && +x.tid === +pe.tid && !x.respondida);
    if (msg) { msg.texto += '\n\n[✕ Proposta de emprego recusada por você. Você optou por permanecer no clube.]'; msg.respondida = 'recusada'; msg.lida = true; msg.urgente = false; }
    S.propostaEmpregoAtiva = null; ui.modalCandidatura = null; NT = null;
    if (typeof aviso === 'function') aviso('Você recusou a proposta de emprego e segue no comando do clube.');
    try { salvar(); } catch (e) {}
    if (typeof renderModal === 'function') renderModal(); if (typeof render === 'function') render();
  };
  if (typeof aceitarCargoClube === 'function') {
    const _ac = aceitarCargoClube;
    aceitarCargoClube = function(tid){
      const c = ui.modalCandidatura, pe = S.propostaEmpregoAtiva;
      const r = _ac.apply(this, arguments);
      try {
        const t = S.teams[tid];
        if (c && c.clube && +c.clube.id === +tid && S.user === +tid) {
          S.contratoTecnico = { tid: t.id, clube: t.name, salario: c.salario, anos: c.anos, meta: c.meta, verba: c.verba || 0, dia: S.dia, temp: S.temporada };
          if (c.verba) t.caixa = (t.caixa || 0) + c.verba;
          (S.inbox || []).forEach(x => { if (x.acao === 'ver-proposta-emprego' && +x.tid === +tid && !x.respondida) { x.respondida = 'aceita'; x.lida = true; } });
          if (pe && +pe.tid === +tid) S.propostaEmpregoAtiva = null;
          inbox('dir', `📝 Contrato assinado com o ${t.name}`, `Você assinou por ${c.anos} anos, salário de ${din(c.salario)} por rodada. Meta da diretoria: ${String(c.meta || '').toLowerCase()}.${c.verba ? ` A diretoria liberou ${din(c.verba)} para reforços (já no caixa).` : ''}`);
          NT = null; salvar(); render();
        }
      } catch (e) {}
      return r;
    };
  }

  /* ---------- v3.89 · suspenso escalado (titular ou banco) bloqueia o início da partida ---------- */
  function suspensosEscalados(){
    const m = meu(), ids = new Set([...(m.lineup || []).filter(Boolean), ...(m.bancoRelacionados || [])].map(String));
    // v3.90: qualquer indisponível (suspenso, convocado pela seleção, lesionado, emprestado)
    return (m.players || []).filter(p => ids.has(String(p.id)) && (typeof disponivel === 'function' ? !disponivel(p) : p.susp > 0))
      .map(p => ({ p, tit: (m.lineup || []).some(id => String(id) === String(p.id)), motivo: motivoFora(p) }));
  }
  function motivoFora(p){
    if (p.susp > 0) return `suspenso ${p.susp} ${p.susp === 1 ? 'jogo' : 'jogos'}`;
    if (p.lesao > 0) return 'lesionado';
    if (p.convocado && p.convocado.jogos > 0) return `convocado${p.convocado.sel ? ' (' + p.convocado.sel + ')' : ''}`;
    return 'indisponível';
  }
  function avisoSuspensos(lista){
    document.getElementById('sp-ov')?.remove();
    const el = document.createElement('div'); el.id = 'sp-ov';
    el.innerHTML = `<div class="nt-fundo" style="position:fixed;inset:0;z-index:100001;background:rgba(3,7,18,.6);display:grid;place-items:center;padding:16px"><div class="nt-box" role="alertdialog" aria-modal="true" style="max-width:480px">
      <div class="nt-top" style="background:linear-gradient(135deg,#7F1D1D,#991B1B)"><div><span style="color:#FECACA">Partida bloqueada</span><b>Há ${lista.length > 1 ? 'jogadores indisponíveis' : 'jogador indisponível'} na escalação</b></div></div>
      <div style="padding:16px 20px"><p style="margin:0 0 10px;color:#334155;font-size:.92rem">Tire ${lista.length > 1 ? 'estes jogadores' : 'este jogador'} do time e do banco antes de começar:</p>
        ${lista.map(({ p, tit, motivo }) => `<div class="vd-l"><span>${escH(p.name)} (${escH(p.pos)})</span><b style="color:#DC2626">${tit ? 'Titular' : 'Banco'} · ${escH(motivo)}</b></div>`).join('')}</div>
      <div class="nt-acoes"><button type="button" class="pc-b nao" data-sp="fechar">Ajustar eu mesmo</button><button type="button" class="pc-b sim" data-sp="tirar">Tirar indisponíveis da escalação</button></div>
    </div></div>`;
    document.body.appendChild(el);
  }
  document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('[data-sp]'); if (!b) return;
    document.getElementById('sp-ov')?.remove();
    if (b.dataset.sp !== 'tirar') return;
    const m = meu(), fora = new Set(suspensosEscalados().map(x => String(x.p.id)));
    m.lineup = (m.lineup || []).map(id => id != null && fora.has(String(id)) ? null : id);
    m.bancoRelacionados = (m.bancoRelacionados || []).filter(id => !fora.has(String(id)));
    try { salvar(); } catch (er) {}
    if (typeof aviso === 'function') aviso(`${fora.size} ${fora.size > 1 ? 'indisponíveis' : 'indisponível'} fora da escalação. Complete o time e role a bola.`);
    if (typeof render === 'function') render();
  });
  if (typeof iniciarPartidaOficial === 'function') {
    const _ipo = iniciarPartidaOficial;
    window.iniciarPartidaOficial = iniciarPartidaOficial = function(){
      try {
        if (typeof adversarioDoDia === 'function' && adversarioDoDia() && !(window.selPreAtivo && window.selPreAtivo())) {
          const l = suspensosEscalados();
          if (l.length) { avisoSuspensos(l); return; }
        }
      } catch (e) {}
      return _ipo.apply(this, arguments);
    };
  }

  /* ---------- v3.89 · pênaltis: escolher entre bater ao vivo ou só o resultado ---------- */
  // Jogos eliminatórios de estadual (pt.etapa) também levam aos pênaltis ao vivo (antes iam direto para o sorteio).
  if (typeof finalizarDia === 'function' && typeof correrAteFim === 'function' && typeof iniciarPenaltis === 'function') {
    const _fd2 = finalizarDia;
    finalizarDia = function(){
      try {
        if (live && live.meu && !live.amistoso && !live.fim && !live.pensFeitos && !ui.pen) {
          const pt = live.meu;
          if (pt.etapa && !pt.copa && !pt.mataMata && !/1$/.test(String(pt.etapa))) {
            correrAteFim(pt);
            const gh = pt.gols.filter(g => g.t === 'h').length, ga = pt.gols.length - gh;
            if (gh + (pt.aggH || 0) === ga + (pt.aggA || 0) && !pt.pen) { clearTimeout(live.timer); live.pausa = true; ui.comando = false; atualizarLive(); iniciarPenaltis(pt); return; }
          }
        }
      } catch (e) { console.warn('pênaltis estadual', e); }
      return _fd2.apply(this, arguments);
    };
  }
  function penaltisRapidos(pt){
    const cob = { h: cobradores(pt, 'h'), a: cobradores(pt, 'a') }, gol = { h: 0, a: 0 }, idx = { h: 0, a: 0 }, bat = { h: 0, a: 0 };
    const time = k => S.teams[pt.lados && pt.lados[k] ? pt.lados[k].tid : pt[k]];
    const chance = (k, pid) => { const t = time(k), p = t && jog(t, pid), o = k === 'h' ? 'a' : 'h', go = time(o) && jog(time(o), cob[o].gk); const fin = p ? (p.at && p.at.fin) || p.ovr : 70, gk = go ? go.ovr : 70; return clamp01(0.76 + (fin - gk) / 250, 0.55, 0.9); };
    const kick = k => { const ordem = cob[k].ordem, pid = ordem[idx[k] % ordem.length]; idx[k]++; bat[k]++; const t = time(k), p = t && jog(t, pid), ok = Math.random() < chance(k, pid); if (ok) gol[k]++; lance(pt, ok ? 'info' : 'chance', `Pênalti ${t ? t.short : ''}: ${p ? p.name : 'cobrador'} ${ok ? 'converte' : 'perde'}.`); };
    const decidido = () => { const rh = Math.max(0, 5 - bat.h), ra = Math.max(0, 5 - bat.a); return gol.h > gol.a + ra || gol.a > gol.h + rh; };
    for (let i = 0; i < 5 && !decidido(); i++) { kick('h'); if (decidido()) break; kick('a'); }
    while (gol.h === gol.a) { kick('h'); kick('a'); }
    pt.pen = [gol.h, gol.a];
    lance(pt, 'apito', `Pênaltis: ${S.teams[pt.h].short} ${pt.pen[0]} x ${pt.pen[1]} ${S.teams[pt.a].short}.`);
    const venc = gol.h > gol.a ? S.teams[pt.h] : S.teams[pt.a];
    if (typeof aviso === 'function') aviso(`${venc.name} vence nos pênaltis por ${Math.max(gol.h, gol.a)} a ${Math.min(gol.h, gol.a)}.`);
    live.pensFeitos = true; live.pausa = false; ui.pen = null;
    if (typeof renderModal === 'function') renderModal();
    finalizarDia();
  }
  if (typeof iniciarPenaltis === 'function') {
    const _ipen = iniciarPenaltis;
    iniciarPenaltis = function(pt){
      const self = this, args = arguments;
      document.getElementById('pn-ov')?.remove();
      const el = document.createElement('div'); el.id = 'pn-ov';
      const gh = pt.gols.filter(g => g.t === 'h').length, ga = pt.gols.length - gh;
      el.innerHTML = `<div class="nt-fundo" style="position:fixed;inset:0;z-index:100001;background:rgba(3,7,18,.7);display:grid;place-items:center;padding:16px"><div class="nt-box" role="alertdialog" aria-modal="true" style="max-width:520px">
        <div class="nt-top"><div><span>Fim de jogo · ${escH(S.teams[pt.h].short)} ${gh} x ${ga} ${escH(S.teams[pt.a].short)}${pt.aggH != null || pt.aggA != null ? ' (agregado empatado)' : ''}</span><b>Decisão por pênaltis</b></div></div>
        <div style="padding:18px 20px;display:grid;grid-template-columns:1fr 1fr;gap:12px">
          <button type="button" class="pn-op" data-pn="vivo"><b>⚽ Ao vivo</b><span>Você escolhe onde bater e para onde o goleiro pula.</span></button>
          <button type="button" class="pn-op" data-pn="rapido"><b>⏩ Só o resultado</b><span>A disputa é simulada e o placar final aparece na hora.</span></button>
        </div>
      </div></div>`;
      document.body.appendChild(el);
      el.addEventListener('click', e => {
        const b = e.target.closest('[data-pn]'); if (!b) return;
        el.remove();
        if (b.dataset.pn === 'vivo') _ipen.apply(self, args);
        else penaltisRapidos(pt);
      });
    };
  }

  /* ---------- v3.90 · mudanças feitas DURANTE a partida não mudam a tática do pré-jogo ---------- */
  // A partida ao vivo grava trocas, formação e tática direto no time. Guardamos a tática ao começar o jogo
  // e devolvemos quando o dia avança (partida encerrada).
  const CAMPOS_TATICA = ['formacao', 'posic', 'lineup', 'instr', 'tac', 'bancoRelacionados'];
  if (typeof iniciarDia === 'function') {
    const _idia = iniciarDia;
    iniciarDia = function(){
      try {
        if (S && typeof adversarioDoDia === 'function' && adversarioDoDia()) {
          const m = meu(), d = {};
          CAMPOS_TATICA.forEach(k => { if (m[k] !== undefined) d[k] = JSON.parse(JSON.stringify(m[k])); });
          S._taticaPre = { dia: S.dia, temp: S.temporada, tid: S.user, d };
        }
      } catch (e) {}
      return _idia.apply(this, arguments);
    };
  }
  function restaurarTatica(){
    try {
      const sn = S && S._taticaPre; if (!sn || (live && !live.fim)) return;   // só depois que a partida acabou
      if (S.dia === sn.dia && S.temporada === sn.temp) return;   // a partida ainda não terminou
      delete S._taticaPre;
      if (S.user !== sn.tid) return;                             // trocou de clube: não mexe
      const m = meu(), ids = new Set((m.players || []).map(p => String(p.id)));
      CAMPOS_TATICA.forEach(k => { if (k in sn.d) m[k] = sn.d[k]; });
      // quem saiu do elenco nesse meio-tempo não volta para a escalação
      if (Array.isArray(m.lineup)) m.lineup = m.lineup.map(id => id != null && ids.has(String(id)) ? id : null);
      if (Array.isArray(m.bancoRelacionados)) m.bancoRelacionados = m.bancoRelacionados.filter(id => ids.has(String(id)));
      try { salvar(); } catch (e) {}
    } catch (e) {}
  }

  /* ---------- v3.90 · filtros e abas voltam ao início quando você sai da tela ---------- */
  const ESTADO_TELA = {
    inbox: ['inboxFiltro', 'inboxSelId', 'inboxSelIds', 'inboxPropFocoId'],
    tatica: ['taticaFiltro', 'taticaAba', 'bpAba', 'filtroPos'],
    mercado: ['mercado', 'mercPag', 'mercOrd', 'mercBusca', 'mercLiga', 'mnPag', 'mnInv', 'mnSo', 'mnPor', 'mnSel', 'mnPreco', 'mnIdade', 'superFiltro', 'filtroRumores', 'relatorioPos', 'trSelP', 'trFiltro', 'trAno', 'mPos'],
    comp: ['compSub', 'compFiltro', 'campPais', 'divTabela', 'comp', 'ttFiltro', 'mlsTab', 'guiaEspnFiltro', 'guiaEspnLiga', 'guiaEspnBusca'],
    hub: ['hubAba', 'hubTabComp', 'abaClubeInicio'],
    financas: ['abaFinancas'],
    treinos: ['treinoAba'],
    elenco: ['filtroPos', 'subBaseFiltro'],
    clubes: ['clubesBusca'],
    prejogo: ['prejogoAba'],
  };
  const UI_INICIAL = {};
  try { Object.values(ESTADO_TELA).flat().forEach(k => { if (k in ui) UI_INICIAL[k] = JSON.parse(JSON.stringify(ui[k])); }); } catch (e) {}
  let ultimaTela = (typeof tela !== 'undefined') ? tela : null;
  function zerarAoSair(){
    try {
      if (typeof tela === 'undefined' || tela === ultimaTela) return;
      const sai = ESTADO_TELA[ultimaTela] || [], fica = new Set(ESTADO_TELA[tela] || []);
      sai.forEach(k => { if (fica.has(k)) return; if (k in UI_INICIAL) ui[k] = JSON.parse(JSON.stringify(UI_INICIAL[k])); else delete ui[k]; });
      ultimaTela = tela;
    } catch (e) {}
  }

  /* ---------- v3.90 · faixa de notícias do Início: destacada e mais lenta ---------- */
  function ajustarTicker(){
    try {
      document.querySelectorAll('.fm-ticker-track').forEach(tr => {
        const meio = tr.querySelector('.fm-ticker-half'); if (!meio) return;
        const seg = Math.max(30, Math.round(meio.scrollWidth / 45));   // ~45 px por segundo, qualquer que seja o tamanho do texto
        tr.style.setProperty('animation-duration', seg + 's', 'important');
      });
    } catch (e) {}
  }

  /* ---------- v3.89 · estilo/mentalidade vazios (bug do menu do pré-jogo) ---------- */
  function repararTatica(){
    try {
      const m = S && S.teams && meu(); if (!m || !m.tac) return;
      if (typeof ESTILOS !== 'undefined' && !ESTILOS.some(x => x[0] === m.tac.estilo)) m.tac.estilo = 'equilibrado';
      if (typeof MENTS !== 'undefined' && !MENTS.some(x => x[0] === m.tac.ment)) m.tac.ment = 'equilibrada';
    } catch (e) {}
  }

  if (typeof render === 'function') { const _r = render; render = function(){ restaurarTatica(); zerarAoSair(); repararTatica(); const r = _r.apply(this, arguments); setTimeout(enriquecer, 0); setTimeout(ajustarTicker, 0); return r; }; }
  document.addEventListener('click', () => setTimeout(enriquecer, 40));

  const css = document.createElement('style');
  css.textContent = `
  .pc-livre{display:grid;place-items:center;width:44px;height:44px;border-radius:50%;background:rgba(255,255,255,.12);color:#E2E8F0;font:900 .62rem Inter,sans-serif;letter-spacing:.06em}
  .pc-stats .pc-pos,.pc-emp .pc-pos{color:#16A34A}.pc-stats .pc-neg,.pc-emp .pc-neg{color:#DC2626}
  .pc-stats span{display:block}
  .pc-conv{display:flex;flex-direction:column;gap:8px;max-height:320px;overflow:auto}
  .pc-msg{max-width:82%;background:#F1F5F9;border-radius:14px 14px 14px 4px;padding:8px 12px}
  .pc-msg.eu{align-self:flex-end;background:#DCFCE7;border-radius:14px 14px 4px 14px}
  .pc-msg span{display:block;font-size:.7rem;font-weight:900;letter-spacing:.06em;text-transform:uppercase;color:#64748B}
  .pc-msg p{margin:2px 0 0;font-size:.9rem;color:#1E293B;line-height:1.45}
  .pc-emp{margin:14px 0 0;border:1px solid var(--bd,#E5E7EB);border-radius:16px;background:var(--sf,#fff);overflow:hidden}
  .pc-emp-top{display:flex;align-items:center;gap:14px;padding:14px 16px;background:linear-gradient(135deg,#0F172A,#1E293B);color:#fff}
  .pc-emp-top span{display:block;font-size:.68rem;letter-spacing:.12em;text-transform:uppercase;color:#93C5FD;font-weight:800}
  .pc-emp-top b{display:block;font-size:1.2rem}.pc-emp-top small{color:#CBD5E1}
  .pc-emp-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;padding:14px 16px}
  .pc-emp-grid div{background:#F8FAFC;border-radius:12px;padding:10px 12px}
  .pc-emp-grid span{display:block;font-size:.7rem;font-weight:800;letter-spacing:.06em;text-transform:uppercase;color:#64748B}
  .pc-emp-grid b{display:block;font-size:1.15rem;font-weight:900;color:#0F172A}
  .pc-emp-grid em{display:block;font-style:normal;font-size:.76rem;color:#64748B;font-weight:600}
  .pc-emp-acoes{display:flex;gap:10px;flex-wrap:wrap;padding:0 16px 16px}
  .pc-b{border:0;border-radius:999px;font-weight:900;font-size:.92rem;padding:10px 20px;cursor:pointer}
  .pc-b.sim{background:#16A34A;color:#fff}.pc-b.nao{background:#fff;color:#DC2626;border:1.5px solid #FECACA}
  .pc-enc{font-size:.88rem;font-weight:700;color:#475569}
  @media (max-width:760px){.pc-emp-grid{grid-template-columns:1fr 1fr}}
  /* Negociação de contrato de técnico */
  #nt-ov .nt-fundo{position:fixed;inset:0;z-index:100001;background:rgba(3,7,18,.6);backdrop-filter:blur(4px);display:grid;place-items:center;padding:16px}
  .nt-box{width:min(860px,100%);max-height:calc(100vh - 32px);overflow:auto;background:var(--sf,#fff);border-radius:24px;box-shadow:0 30px 70px rgba(0,0,0,.4);font-family:var(--fonte,Inter,system-ui,sans-serif)}
  .nt-top{display:flex;align-items:center;gap:12px;padding:16px 20px;background:linear-gradient(135deg,#0F172A,#1E293B);color:#fff}
  .nt-top span{display:block;font-size:.68rem;letter-spacing:.12em;text-transform:uppercase;color:#93C5FD;font-weight:800}.nt-top b{font-size:1.2rem}
  .nt-humor{margin-left:auto;min-width:150px}.nt-humor span{font-size:.75rem;color:#CBD5E1;font-weight:700;display:block;margin-bottom:4px}
  .nt-humor i{display:block;height:6px;border-radius:9px;background:rgba(255,255,255,.15);overflow:hidden}.nt-humor em{display:block;height:100%;background:#4ADE80}
  .nt-corpo{display:grid;grid-template-columns:1.1fr 1fr;gap:16px;padding:18px 20px}
  .nt-form{display:flex;flex-direction:column;gap:14px}
  .nt-campo{display:flex;flex-direction:column;gap:6px}.nt-campo>span{display:flex;justify-content:space-between;font-size:.8rem;font-weight:800;color:#334155}
  .nt-campo>span b{color:#0F172A}.nt-campo small{font-size:.74rem;color:#64748B}
  .nt-campo input[type=range]{width:100%;accent-color:#16A34A}
  .nt-pills{display:flex;flex-wrap:wrap;gap:6px}
  .nt-pills button{border:1.5px solid #E2E8F0;background:#fff;border-radius:999px;padding:6px 12px;font-size:.8rem;font-weight:700;color:#334155;cursor:pointer}
  .nt-pills button.on{background:#0F172A;color:#fff;border-color:#0F172A}
  .nt-termo{border-radius:12px;padding:10px 12px;font-weight:800;font-size:.88rem}
  .nt-termo.ok{background:#DCFCE7;color:#166534}.nt-termo.quase{background:#FEF9C3;color:#854D0E}.nt-termo.alto{background:#FFEDD5;color:#9A3412}.nt-termo.ruim{background:#FEE2E2;color:#991B1B}
  .nt-conv{display:flex;flex-direction:column;gap:8px;background:#F8FAFC;border-radius:16px;padding:12px;max-height:360px;overflow:auto}
  .nt-acoes{display:flex;justify-content:flex-end;gap:10px;flex-wrap:wrap;padding:0 20px 18px}
  .pc-b.azul{background:#2563EB;color:#fff}
  .pn-op{display:flex;flex-direction:column;gap:6px;text-align:left;border:1.5px solid #E2E8F0;background:#fff;border-radius:16px;padding:16px;cursor:pointer;font:inherit}
  .pn-op:hover{border-color:#16A34A;box-shadow:0 6px 18px rgba(22,163,74,.18)}
  .pn-op b{font-size:1.05rem;color:#0F172A}.pn-op span{font-size:.84rem;color:#475569;line-height:1.4}
  @media (max-width:520px){.pn-op{grid-column:1/-1}}
  @media (max-width:720px){.nt-corpo{grid-template-columns:1fr}}
  /* Táticas › Instruções: rótulo em cima, opções embaixo (antes os botões invadiam o vizinho) */
  .instr-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:10px}
  .instr-item{display:flex;flex-direction:column;gap:8px;background:var(--sf,#fff);border:1px solid var(--bd,#E5E7EB);border-radius:10px;padding:10px 12px;min-width:0}
  .instr-tit{font-size:.74rem;font-weight:800;letter-spacing:.04em;text-transform:uppercase;color:var(--tx2,#475569)}
  .instr-ops{display:flex;flex-wrap:wrap;gap:4px}
  .instr-ops button{white-space:nowrap}
  /* Faixa de notícias do Início: fundo escuro de destaque e texto claro */
  .fm-ticker-container{background:linear-gradient(90deg,#0F172A,#1E293B) !important;border-radius:999px !important;padding:6px 14px !important;box-shadow:inset 0 0 0 1px rgba(250,204,21,.35)}
  .fm-ticker-container .fm-ticker-item,.fm-ticker-container .fm-ticker-item *{color:#F8FAFC !important;font-weight:700 !important}
  .fm-ticker-container .fm-ticker-item b,.fm-ticker-container .fm-ticker-item strong{color:#FACC15 !important}
  .fm-ticker-container .fm-ticker-half>span:not(.fm-ticker-item){color:#FACC15 !important}
  /* Transferências concretizadas: chegadas x saídas */
  .tr-legenda{display:flex;gap:8px;flex-wrap:wrap;margin:6px 0 10px}
  .tr-chip{font-size:.8rem;font-weight:700;padding:5px 12px;border-radius:999px;border:1px solid}
  .tr-chip.in{background:#DCFCE7;color:#166534;border-color:#86EFAC}.tr-chip.out{background:#FEE2E2;color:#991B1B;border-color:#FCA5A5}
  .tr-chip.saldo{background:#F8FAFC;color:#0F172A;border-color:#E2E8F0}.tr-chip.saldo.in b{color:#16A34A}.tr-chip.saldo.out b{color:#DC2626}
  .tr-tab tr.tr-in td{background:#F0FDF4 !important}.tr-tab tr.tr-in td:first-child{box-shadow:inset 4px 0 0 #16A34A}
  .tr-tab tr.tr-out td{background:#FEF2F2 !important}.tr-tab tr.tr-out td:first-child{box-shadow:inset 4px 0 0 #DC2626}
  .tr-tab tr.tr-in td.r{color:#15803D;font-weight:800}.tr-tab tr.tr-out td.r{color:#B91C1C;font-weight:800}
  .tr-seta{display:inline-block;margin-right:8px;font-size:.66rem;font-weight:900;letter-spacing:.04em;text-transform:uppercase;padding:2px 7px;border-radius:999px;vertical-align:1px}
  .tr-seta.in{background:#16A34A;color:#fff}.tr-seta.out{background:#DC2626;color:#fff}
  `;
  document.head.appendChild(css);
})();
