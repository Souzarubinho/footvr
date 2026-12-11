/* =====================================================================
   FootVR · v4.1 · FUNÇÕES NOVAS DE ESTRUTURA, FINANÇAS E CARREIRA
   Estrutura
   - Naming rights do estádio: marcas oferecem dinheiro por rodada para pôr o nome no estádio.
     Paga a cada rodada; a torcida mais tradicional não gosta (−3 de torcida ao assinar).
   - Camarotes VIP: 3 níveis de obra; cada nível rende por jogo em casa.
   Finanças
   - Saúde da folha: quanto da receita fixa vai para salários (verde até 70%, amarelo até 100%, vermelho acima).
   - Caixa ao longo da temporada: gravado a cada rodada, com a projeção das próximas 10 rodadas.
   - De onde veio e para onde foi o dinheiro: totais da temporada por categoria (todos os lançamentos,
     não só os 80 últimos do extrato).
   Carreira
   - Reputação ao longo do tempo (gravada a cada rodada).
   - Mercado de técnicos real: técnicos atuais da Série A, posição, últimos jogos e se estão pressionados;
     vagas abertas com o botão de candidatura.
   - Licenças que funcionam: curso A (~3 meses) e PRO (~4 meses); ao concluir, a reputação sobe (+3 / +6).
   Tudo fica em S.cx (salvo junto com o jogo).
   ===================================================================== */
(function(){
  'use strict';
  const R = v => (typeof dinheiro === 'function' ? dinheiro(Math.round(v)) : 'R$ ' + Math.round(v));
  const E = s => (typeof esc === 'function' ? esc(s) : String(s == null ? '' : s));
  const rand = (a, b) => a + Math.random() * (b - a);

  function cx(){
    if (!S) return null;
    if (!S.cx) S.cx = {};
    const c = S.cx;
    if (!('naming' in c)) c.naming = null;
    if (!c.namingOf) c.namingOf = [];
    if (c.camarotes == null) c.camarotes = 0;
    if (!c.caixaHist) c.caixaHist = [];
    if (!c.repHist) c.repHist = [];
    if (!c.tot) c.tot = {};
    if (!c.lic) c.lic = { nivel: 'B', curso: null };
    return c;
  }
  window.FVC_estado = cx;

  /* ---------------- categorias do dinheiro ---------------- */
  const CATS = [
    [/^Bilheteria/, 'Bilheteria'], [/^Patroc|cota de TV|^Cota de desempenho/, 'Patrocínios e TV'], [/^Naming/, 'Naming rights'],
    [/^Camarotes/, 'Camarotes VIP'], [/^Premia/, 'Premiações'], [/Folha|Salário/, 'Salários'], [/^Venda/, 'Venda de jogadores'],
    [/Empréstimo bancário|Parcelas de empréstimo|Quitação/, 'Empréstimos'], [/^Despesas do clube|^Contratação|^Peneira|^Curso/, 'Despesas do clube'],
    [/^Obra|^Estrutura/, 'Obras'],
  ];
  const categoria = d => { for (const [re, n] of CATS) if (re.test(d)) return n; return 'Outras movimentações'; };

  if (typeof lancar === 'function') {
    const _l = lancar;
    lancar = function(desc, v){
      const r = _l.apply(this, arguments);
      try { if (v) { const c = cx(), t = S.temporada; const o = c.tot[t] || (c.tot[t] = {}); const k = categoria(String(desc)); o[k] = (o[k] || 0) + Math.round(v); } } catch (e) {}
      return r;
    };
  }

  /* ---------------- naming rights e camarotes ---------------- */
  const MARCAS = ['Nubank', 'Mercado Livre', 'Itaú', 'Neo Química', 'Allianz', 'Brahma', 'Magazine Luiza', 'Vivo', 'Petrobras', 'Unimed', 'Banco do Brasil', 'Claro'];
  const CUSTO_CAM = n => 10000 * (n + 1);
  const rendaCam = n => { const m = meu(); return Math.round(650 * n * (1 + ((m.est && m.est.nivel) || 1) * .08)); };
  function gerarOfertasNaming(){
    const c = cx(), m = meu(); if (c.naming || c.namingOf.length) return;
    if (c.namingTemp === S.temporada && c.namingRecusou) return;
    const cap = (m.est && m.est.cap) || 30000, mkt = (S.infra && S.infra.mkt) || 1;
    const usadas = new Set(Object.values(S.camisa || {}).map(x => x && x.nome));
    const lista = MARCAS.filter(x => !usadas.has(x)).sort(() => Math.random() - .5).slice(0, 3);
    const base = cap / 1000 * 8 * (.8 + mkt * .1) * rand(.9, 1.15);   // o quanto o estádio vale para as marcas hoje
    c.namingOf = lista.map((marca, i) => {
      const temps = [1, 2, 3][i];
      const porRodada = Math.round(base * rand(.98, 1.02) * (1 - (temps - 1) * .06) / 10) * 10;   // contrato longo paga um pouco menos por rodada
      return { marca, porRodada, temps, luvas: Math.round(porRodada * 38 * temps * .08 / 100) * 100 };
    });
    c.namingTemp = S.temporada;
  }
  function assinarNaming(i){
    const c = cx(), m = meu(), o = c.namingOf[i]; if (!o) return;
    c.naming = { marca: o.marca, porRodada: o.porRodada, restam: o.temps * 38, total: o.temps * 38 };
    c.namingOf = [];
    m.caixa += o.luvas;
    try { if (typeof lancar === 'function') lancar(`Naming rights: luvas da ${o.marca}`, o.luvas); } catch (e) {}
    if (typeof S.torcida === 'number') S.torcida = Math.max(0, S.torcida - 3);
    const nome = (m.est && m.est.nome) || 'estádio';
    try { if (typeof noticia === 'function') noticia(`${m.name} vende o nome do ${nome}: agora é ${o.marca} ${nome}.`); } catch (e) {}
    try { if (typeof inbox === 'function') inbox('dir', `Naming rights assinado com a ${o.marca}`, `O ${nome} passa a se chamar ${o.marca} ${nome}. Entram ${R(o.porRodada)} por rodada durante ${o.temps} temporada(s), mais ${R(o.luvas)} de luvas hoje. Parte da torcida tradicional reclamou (−3 de torcida).`); } catch (e) {}
  }
  function construirCamarote(){
    const c = cx(), m = meu(); if (c.camarotes >= 3) return;
    const custo = CUSTO_CAM(c.camarotes); if (m.caixa < custo) return;
    m.caixa -= custo; c.camarotes++;
    try { if (typeof lancar === 'function') lancar(`Obra: camarotes VIP nível ${c.camarotes}`, -custo); } catch (e) {}
    try { if (typeof noticia === 'function') noticia(`${m.name} inaugura novos camarotes VIP no ${(m.est && m.est.nome) || 'estádio'}.`); } catch (e) {}
  }

  /* ---------------- licenças ---------------- */
  const LIC = {
    A: { nome: 'Licença A CBF', custo: 450, dias: 18, meses: 3, bonus: 3, txt: 'Elite nacional: pesa na escolha dos clubes grandes da Série A e da Copa do Brasil.' },
    PRO: { nome: 'Licença PRO CBF / CONMEBOL', custo: 900, dias: 25, meses: 4, bonus: 6, txt: 'Nível máximo: Libertadores, Mundial e propostas da Europa.' },
  };
  const bonusLic = () => { const n = (cx() || {}).lic; return !n ? 0 : n.nivel === 'PRO' ? 9 : n.nivel === 'A' ? 3 : 0; };
  if (typeof repTecnico === 'function') {
    const _rt = repTecnico;
    repTecnico = function(){ const r = _rt.apply(this, arguments); try { return typeof r === 'number' ? Math.min(100, Math.round(r + bonusLic())) : r; } catch (e) { return r; } };
  }
  function iniciarCurso(alvo){
    const c = cx(), m = meu(), L = LIC[alvo]; if (!L || c.lic.curso) return;
    if (alvo === 'A' && c.lic.nivel !== 'B') return;
    if (alvo === 'PRO' && c.lic.nivel !== 'A') return;
    if (m.caixa < L.custo) return;
    m.caixa -= L.custo;
    try { if (typeof lancar === 'function') lancar(`Curso: ${L.nome}`, -L.custo); } catch (e) {}
    c.lic.curso = { alvo, ini: S.dia, fim: S.dia + L.dias };
  }
  function checarCurso(){
    const c = cx(); if (!c || !c.lic.curso || S.dia < c.lic.curso.fim) return;
    const alvo = c.lic.curso.alvo, L = LIC[alvo];
    c.lic.nivel = alvo; c.lic.curso = null;
    try { if (typeof inbox === 'function') inbox('dir', `Você concluiu a ${L.nome}`, `Parabéns! A ${L.nome} está no seu currículo. ${L.txt} Sua reputação subiu ${L.bonus} pontos.`); } catch (e) {}
    try { if (typeof noticia === 'function') noticia(`${S.tecnico || 'O técnico'} conclui a ${L.nome}.`); } catch (e) {}
  }
  window.FVC_licenca = () => { const c = cx(); return c ? c.lic : { nivel: 'B' }; };

  /* ---------------- rodada: paga naming/camarotes e grava o histórico ---------------- */
  if (typeof logDia === 'function') {
    const _ld = logDia;
    logDia = function(rotulo){
      const b = S.balanco || {}, temRodada = !!b.patrocinio, emCasa = !!b.renda;
      const r = _ld.apply(this, arguments);
      try {
        const c = cx(), m = meu();
        if (rotulo !== 'amistoso') {
          if (c.naming && temRodada && c.naming.restam > 0) {
            m.caixa += c.naming.porRodada; lancar(`Naming rights (${c.naming.marca})`, c.naming.porRodada);
            c.naming.restam--;
            if (c.naming.restam <= 0) { const mk = c.naming.marca; c.naming = null; c.namingRecusou = false; c.namingTemp = null; try { inbox('dir', `Acabou o naming rights com a ${mk}`, 'O estádio volta ao nome original. Novas marcas já procuraram o clube: veja em Estrutura.'); } catch (e) {} }
          }
          if (c.camarotes > 0 && emCasa) { const v = rendaCam(c.camarotes); m.caixa += v; lancar(`Camarotes VIP (${c.camarotes} nível${c.camarotes > 1 ? 'is' : ''})`, v); }
        }
        c.caixaHist.push({ d: S.dia, t: S.temporada, c: Math.round(m.caixa) }); c.caixaHist = c.caixaHist.slice(-160);
        if (typeof repTecnico === 'function') { c.repHist.push({ d: S.dia, t: S.temporada, r: repTecnico() }); c.repHist = c.repHist.slice(-160); }
        checarCurso();
      } catch (e) { console.warn('clube-funcoes', e); }
      return r;
    };
  }

  /* ---------------- cliques (confirmação em 2 toques para gastar) ---------------- */
  window.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('[data-cx]'); if (!b || !S) return;
    e.preventDefault(); e.stopImmediatePropagation();
    const a = b.dataset.cx, v = b.dataset.v, chave = a + ':' + (v || '');
    const gasta = a === 'camarote' || a === 'curso';
    if (gasta && ui._cxConf !== chave) { ui._cxConf = chave; render(); return; }
    ui._cxConf = null;
    if (a === 'naming') assinarNaming(+v);
    else if (a === 'naming-recusar') { const c = cx(); c.namingOf = []; c.namingRecusou = true; c.namingTemp = S.temporada; }
    else if (a === 'camarote') construirCamarote();
    else if (a === 'curso') iniciarCurso(v);
    try { if (typeof salvar === 'function') salvar(); } catch (e2) {}
    render();
  }, true);
  const conf = (a, v) => ui && ui._cxConf === a + ':' + (v || '');

  /* ---------------- gráfico de linha (fundo claro) ---------------- */
  function linha(pts, { cor = '#0F172A', fmt = v => v, proj = null, w = 640, h = 220, rotulo = '' } = {}){
    const all = pts.concat(proj ? proj : []);
    const vs = all.map(p => p.v), mn0 = Math.min(...vs), mx0 = Math.max(...vs), pad = Math.max(1, (mx0 - mn0) * .15);
    const mn = mn0 - pad, mx = mx0 + pad, n = all.length;
    const m = { l: 64, r: 120, t: 16, b: 22 };
    const X = i => m.l + i * (w - m.l - m.r) / Math.max(1, n - 1), Y = v => h - m.b - (v - mn) / (mx - mn || 1) * (h - m.t - m.b);
    let s = `<svg class="cx-graf" viewBox="0 0 ${w} ${h}" role="img">`;
    [mn0, (mn0 + mx0) / 2, mx0].forEach(v => { s += `<line x1="${m.l}" x2="${w - m.r}" y1="${Y(v)}" y2="${Y(v)}" stroke="#E3E6EC"/><text x="${m.l - 8}" y="${Y(v) + 4}" text-anchor="end" font-family="Barlow Condensed" font-size="12" fill="#94a3b8">${fmt(v)}</text>`; });
    if (mn < 0 && mx > 0) s += `<line x1="${m.l}" x2="${w - m.r}" y1="${Y(0)}" y2="${Y(0)}" stroke="#dc2626" stroke-dasharray="3 3"/>`;
    const p1 = pts.map((p, i) => `${X(i)},${Y(p.v)}`).join(' ');
    s += `<polygon points="${X(0)},${h - m.b} ${p1} ${X(pts.length - 1)},${h - m.b}" fill="${cor}" fill-opacity=".08"/><polyline points="${p1}" fill="none" stroke="${cor}" stroke-width="3" stroke-linejoin="round"/>`;
    pts.forEach((p, i) => { s += `<circle cx="${X(i)}" cy="${Y(p.v)}" r="3" fill="${cor}"><title>${E(p.l || '')}: ${fmt(p.v)}</title></circle>`; });
    const ul = pts[pts.length - 1], xu = X(pts.length - 1);
    if (proj && proj.length) {
      const pp = [`${xu},${Y(ul.v)}`].concat(proj.map((p, i) => `${X(pts.length + i)},${Y(p.v)}`)).join(' ');
      s += `<polyline points="${pp}" fill="none" stroke="${cor}" stroke-width="2.5" stroke-dasharray="6 5" opacity=".55"/>`;
      const pf = proj[proj.length - 1];
      s += `<text x="${X(n - 1)}" y="${Y(pf.v) - 10}" text-anchor="end" font-family="Barlow Condensed" font-size="13" font-weight="800" fill="#64748b">EM 10 RODADAS: ${fmt(pf.v)}</text>`;
    }
    s += `<text x="${xu + 8}" y="${Y(ul.v) - 8}" font-family="Barlow Condensed" font-size="17" font-weight="900" fill="${cor}">${fmt(ul.v)}</text>`;
    if (rotulo) s += `<text x="${xu + 8}" y="${Y(ul.v) + 10}" font-family="Barlow Condensed" font-size="12" font-weight="700" fill="#64748b">${E(rotulo)}</text>`;
    return s + '</svg>';
  }

  /* ================= SEÇÕES ================= */
  // ----- Estrutura: receitas do estádio -----
  window.FVC_estadio = function(){
    const c = cx(), m = meu(); if (!c) return '';
    gerarOfertasNaming();
    const nome = (m.est && m.est.nome) || 'Estádio';
    let nm;
    if (c.naming) {
      const n = c.naming, pct = Math.round((1 - n.restam / n.total) * 100);
      nm = `<div class="cx-nm-ativo"><span class="cx-k">Nome comercial</span><b>${E(n.marca)} ${E(nome)}</b>
        <div class="cx-linhas"><div><span>Por rodada</span><b class="pos">+${R(n.porRodada)}</b></div><div><span>Rodadas restantes</span><b>${n.restam}</b></div><div><span>Ainda a receber</span><b>${R(n.porRodada * n.restam)}</b></div></div>
        <div class="cx-prog"><i style="width:${pct}%"></i></div></div>`;
    } else if (c.namingOf.length) {
      nm = `<p class="cx-p">Três marcas querem pôr o nome no ${E(nome)}. O dinheiro entra a cada rodada; contrato mais longo paga um pouco menos por rodada. <b>A torcida tradicional não gosta: −3 de torcida ao assinar.</b></p>
        <div class="cx-ofs">${c.namingOf.map((o, i) => `<div class="cx-of">
          <span class="cx-k">${o.temps} temporada${o.temps > 1 ? 's' : ''}</span><b class="cx-of-n">${E(o.marca)} ${E(nome)}</b>
          <div class="cx-linhas"><div><span>Por rodada</span><b class="pos">+${R(o.porRodada)}</b></div><div><span>Luvas hoje</span><b>${R(o.luvas)}</b></div><div><span>Total</span><b>${R(o.porRodada * 38 * o.temps + o.luvas)}</b></div></div>
          <button class="btn cta" data-cx="naming" data-v="${i}">Assinar</button></div>`).join('')}</div>
        <button class="btn peq cx-rec" data-cx="naming-recusar">Manter o nome ${E(nome)} nesta temporada</button>`;
    } else nm = `<p class="cx-p">Você decidiu manter o nome ${E(nome)} nesta temporada. Novas propostas chegam na próxima.</p>`;
    const n = c.camarotes, custo = CUSTO_CAM(n), prox = n < 3 ? rendaCam(n + 1) - rendaCam(n) : 0;
    const cam = `<div class="cx-cam">
      <div class="cx-cam-top"><div><span class="cx-k">Camarotes VIP</span><b>${n ? `Nível ${n} de 3` : 'Nenhum construído'}</b></div>${typeof n === 'number' ? `<div class="es-niv" style="--c:#0F172A;max-width:140px">${[1, 2, 3].map(i => `<i class="${i <= n ? 'on' : ''}"></i>`).join('')}</div>` : ''}</div>
      <div class="cx-linhas"><div><span>Renda por jogo em casa</span><b class="${n ? 'pos' : ''}">${n ? '+' + R(rendaCam(n)) : '—'}</b></div>${n < 3 ? `<div><span>Próximo nível rende</span><b class="pos">+${R(prox)}</b></div><div><span>Se paga em</span><b>${Math.ceil(custo / prox)} jogos em casa</b></div>` : ''}</div>
      ${n >= 3 ? '<span class="es-max">Nível máximo</span>' : m.caixa < custo ? `<button class="btn" disabled>Faltam ${R(custo - m.caixa)}</button>` : `<button class="btn cta ${conf('camarote') ? 'cx-conf' : ''}" data-cx="camarote">${conf('camarote') ? `Confirmar · ${R(custo)} sai do caixa` : `Construir nível ${n + 1} · ${R(custo)}`}</button>`}
    </div>`;
    return `<section class="card cx-sec"><div class="card-tit"><h2 style="margin:0">Receitas do estádio</h2><span class="mudo">Dinheiro novo sem depender do resultado em campo</span></div>
      <div class="cx-duo"><div><h4 class="cx-h4">Naming rights</h4>${nm}</div><div><h4 class="cx-h4">Camarotes</h4>${cam}</div></div></section>`;
  };

  // ----- Finanças -----
  window.FVC_financas = function(n){
    const c = cx(); if (!c) return '';
    const m = meu(), fixas = n.rec + n.bilM + (c.naming ? c.naming.porRodada : 0);
    const pct = fixas ? Math.round(n.fol / fixas * 100) : 999;
    const zona = pct <= 70 ? ['ok', 'Saudável', 'A folha cabe com folga nas receitas fixas. Dá para contratar.'] : pct <= 100 ? ['am', 'Atenção', 'Quase toda a receita fixa vai para salários. Cuidado com contratações caras.'] : ['bad', 'Crítica', 'A folha passa da receita fixa: o caixa encolhe toda rodada. Venda, empreste jogadores ou feche patrocínios.'];
    const saude = `<section class="card cx-sec"><div class="card-tit"><h2 style="margin:0">Saúde da folha</h2><span class="cx-selo ${zona[0]}">${zona[1]}</span></div>
      <p class="cx-big"><b>${pct > 900 ? '—' : pct + '%'}</b> da receita fixa vai para salários</p>
      <div class="cx-zona"><i class="z1"></i><i class="z2"></i><i class="z3"></i><em style="left:${Math.min(100, pct / 1.5)}%"></em></div>
      <div class="cx-zleg"><span>0%</span><span style="left:46.7%">70%</span><span style="left:66.7%">100%</span><span style="left:100%">150%+</span></div>
      <p class="cx-p" style="margin-top:12px">${zona[2]}</p></section>`;
    const hist = c.caixaHist.filter(x => x.t === S.temporada);
    let graf;
    if (hist.length >= 2) {
      const pts = hist.map(x => ({ v: x.c, l: typeof dataTxt === 'function' ? dataTxt(x.d) : '' }));
      const proj = Array.from({ length: 10 }, (_, i) => ({ v: m.caixa + n.saldo * (i + 1) }));
      graf = linha(pts, { cor: '#0F172A', fmt: v => R(v), proj, rotulo: 'caixa hoje' });
    } else graf = `<p class="cx-vazio">O gráfico começa a aparecer depois das primeiras rodadas da temporada. A linha tracejada mostra para onde o caixa vai se nada mudar.</p>`;
    const caixaSec = `<section class="card cx-sec"><div class="card-tit"><h2 style="margin:0">Caixa na temporada</h2><span class="mudo">Rodada a rodada · tracejado = próximas 10 rodadas</span></div>${graf}</section>`;
    const tot = c.tot[S.temporada] || {};
    const ent = Object.entries(tot).filter(([, v]) => v > 0).sort((a, b) => b[1] - a[1]);
    const sai = Object.entries(tot).filter(([, v]) => v < 0).sort((a, b) => a[1] - b[1]);
    const mx = Math.max(1, ...Object.values(tot).map(Math.abs));
    const barras = (lst, cor) => lst.map(([k, v], i) => `<div class="cx-b"><span>${E(k)}</span><div><i style="width:${Math.abs(v) / mx * 100}%;background:${i ? '#CDD2DB' : cor}"></i></div><b class="${v >= 0 ? 'pos' : 'neg'}">${v >= 0 ? '+' : '−'}${R(Math.abs(v))}</b></div>`).join('');
    const sT = ent.reduce((a, x) => a + x[1], 0) + sai.reduce((a, x) => a + x[1], 0);
    const onde = `<section class="card cx-sec"><div class="card-tit"><h2 style="margin:0">De onde veio e para onde foi</h2><span class="mudo">Temporada ${(S.anoIni || 2026) + (S.temporada || 1) - 1} · resultado ${sT >= 0 ? '+' : '−'}${R(Math.abs(sT))}</span></div>
      ${ent.length || sai.length ? `<div class="cx-duo"><div><h4 class="cx-h4 pos">Entrou</h4>${barras(ent, '#16a34a') || '<p class="cx-vazio">Nada ainda.</p>'}</div><div><h4 class="cx-h4 neg">Saiu</h4>${barras(sai, '#dc2626') || '<p class="cx-vazio">Nada ainda.</p>'}</div></div>` : '<p class="cx-vazio">Os totais aparecem conforme o dinheiro entra e sai (bilheteria, patrocínios, salários, vendas, obras…).</p>'}</section>`;
    return `<div class="cx-duo cx-top">${saude}${caixaSec}</div>${onde}`;
  };

  // ----- Carreira -----
  const STATUS = t => {
    const cl = typeof classDiv === 'function' ? classDiv(t.div) : [], pos = cl.findIndex(x => x.id === t.id) + 1;
    const esp = S.teams.filter(x => x.div === t.div).sort((a, b) => b.base - a.base).findIndex(x => x.id === t.id) + 1;
    const ult = (t.ult || []).slice(-5), d = ult.filter(r => r === 'D').length;
    let st = ['ok', 'Estável'];
    let mot = 'Campanha dentro do esperado';
    if (t.st && t.st.j >= 3) {
      const gap = pos - esp;
      if (gap >= 6 || d >= 4) { st = ['bad', 'Corda bamba']; mot = d >= 4 ? `${d} derrotas nos últimos 5` : `${gap} posições abaixo do esperado`; }
      else if (gap >= 3 || d >= 3) { st = ['am', 'Pressionado']; mot = d >= 3 ? `${d} derrotas nos últimos 5` : `${gap} posições abaixo do esperado`; }
      else if (gap <= -3 && d <= 1) { st = ['az', 'Em alta']; mot = `${-gap} posições acima do esperado`; }
    } else mot = 'Começo de temporada';
    const pts = t.st ? t.st.v * 3 + t.st.e : 0;
    return { pos, ult, st, mot, pts };
  };
  window.FVC_carreira = function(){
    const c = cx(); if (!c) return '';
    const rep = typeof repTecnico === 'function' ? repTecnico() : 50;
    const rh = c.repHist;
    const repGraf = rh.length >= 2 ? linha(rh.map(x => ({ v: x.r, l: (S.anoIni || 2026) + x.t - 1 + '' })), { cor: '#a16207', fmt: v => Math.round(v), rotulo: 'reputação hoje', h: 200 })
      : `<p class="cx-vazio">A curva começa depois das primeiras rodadas. Vitórias, títulos e metas cumpridas sobem a reputação; derrotas e metas perdidas derrubam.</p>`;
    const repSec = `<section class="card cx-sec"><div class="card-tit"><h2 style="margin:0">Reputação ao longo do tempo</h2><span class="mudo">Hoje: <b>${rep}</b>/100${bonusLic() ? ` · inclui +${bonusLic()} da licença` : ''}</span></div>${repGraf}</section>`;
    // licenças
    const L = c.lic, cur = L.curso;
    const lin = (k, nome, txt) => {
      const tem = k === 'B' || (k === 'A' && (L.nivel === 'A' || L.nivel === 'PRO')) || (k === 'PRO' && L.nivel === 'PRO');
      const emCurso = cur && cur.alvo === k;
      const pode = !tem && !cur && ((k === 'A' && L.nivel === 'B') || (k === 'PRO' && L.nivel === 'A'));
      const info = LIC[k];
      let dir;
      if (tem) dir = '<span class="cx-selo ok">✓ Concluída</span>';
      else if (emCurso) { const p = Math.round((S.dia - cur.ini) / (cur.fim - cur.ini) * 100); dir = `<div class="cx-curso"><span>Em curso · termina em ${typeof dataTxt === 'function' ? dataTxt(cur.fim, true) : cur.fim}</span><div class="cx-prog"><i style="width:${p}%"></i></div></div>`; }
      else if (pode) dir = meu().caixa < info.custo ? `<button class="btn" disabled>Faltam ${R(info.custo - meu().caixa)}</button>` : `<button class="btn cta ${conf('curso', k) ? 'cx-conf' : ''}" data-cx="curso" data-v="${k}">${conf('curso', k) ? `Confirmar · ${R(info.custo)}` : `Cursar · ${R(info.custo)} · ${info.meses} meses`}</button>`;
      else dir = `<span class="cx-selo neu">Requer ${k === 'PRO' ? 'Licença A' : 'Licença B'}</span>`;
      return `<div class="cx-lic ${tem ? 'tem' : ''}"><div><b>${nome}</b><span>${txt}${info ? ` · reputação +${info.bonus}` : ''}</span></div>${dir}</div>`;
    };
    const licSec = `<section class="card cx-sec"><div class="card-tit"><h2 style="margin:0">Diploma de técnico (CBF)</h2></div>
      <p class="cx-p">No futebol de verdade, todo técnico precisa de um diploma da CBF, a <b>licença</b>. São três níveis: <b>B</b> (básica, você já tem), <b>A</b> (avançada) e <b>PRO</b> (a mais alta). Cada nível que você conclui aumenta a sua reputação, e clubes maiores olham isso na hora de escolher técnico. A diretoria paga o curso.</p>
      ${lin('B', 'Licença B · básica', 'Você já tem')}${lin('A', 'Licença A · avançada', 'Pesa na escolha dos clubes grandes do Brasil')}${lin('PRO', 'Licença PRO · máxima', 'Libertadores, Mundial e clubes da Europa')}</section>`;
    // mercado de técnicos (Série A real)
    const m = meu(), div = m.div === 'A' || m.div === 'B' ? m.div : 'A';
    const clubes = S.teams.filter(t => t.div === div).map(t => ({ t, ...STATUS(t) })).sort((a, b) => (a.pos || 99) - (b.pos || 99));
    const vagas = (S.vagas || []).filter(v => S.teams[v.tid] && !v.dispensada).slice(0, 6);   // v4.28: vaga dispensada some da lista
    const tab = clubes.map(({ t, pos, ult, st, mot, pts }) => {
      const eu = t.id === S.user;
      const nomeTec = eu ? (S.tecnico || 'Você') : (t.manager || '—');
      const vaga = (S.vagas || []).some(v => v.tid === t.id);
      return `<tr class="${eu ? 'eu' : ''}"><td class="c">${pos || '—'}</td><td><button class="cx-clube" data-acao="clube-ver" data-v="${t.id}">${typeof crest === 'function' ? crest(t, 18) : ''}${E(t.name)}</button></td><td>${vaga ? '<i class="cx-vaga">Sem técnico</i>' : E(nomeTec)}${eu ? ' <i class="cx-voce">você</i>' : ''}</td><td class="c">${pts}</td><td><span class="cx-forma">${ult.map(r => `<i class="${r}">${r}</i>`).join('') || '—'}</span></td><td>${eu ? '<span class="cx-mot">É você</span>' : `<span class="cx-selo ${vaga ? 'neu' : st[0]}">${vaga ? 'Vaga aberta' : st[1]}</span><span class="cx-mot">${vaga ? 'procura técnico' : E(mot)}</span>`}</td></tr>`;
    }).join('');
    const NOME_LIGA = d => ({ A: 'Brasileirão Série A', B: 'Série B', C: 'Série C', PL: 'Premier League', LL: 'La Liga', BL: 'Bundesliga', SA: 'Serie A (Itália)', L1: 'Ligue 1', LP: 'Liga Portugal', TR: 'Süper Lig', NED: 'Eredivisie', S: 'Argentina', MLS: 'MLS', SPL: 'Arábia Saudita' }[d] || d);
    const vagasH = vagas.length ? `<div class="cx-vagas"><h4 class="cx-h4">Vagas abertas no mundo</h4>${vagas.map(v => { const t = S.teams[v.tid]; return `<div class="cx-vg">${typeof crest === 'function' ? crest(t, 24) : ''}<div><b>${E(t.name)}</b><span>${E(NOME_LIGA(t.div))} · ${E(v.motivo || 'procura técnico')}</span></div><button class="btn cta" data-acao="candidatar-clube" data-v="${t.id}" onclick="candidatarAoClube(${t.id})">Candidatar-se</button><button class="btn cx-dispensar" title="Tirar esta vaga da lista" onclick="FV_dispensarVaga(${t.id})">Não tenho interesse</button></div>`; }).join('')}</div>` : '';
    const merc = `<section class="card cx-sec"><div class="card-tit"><h2 style="margin:0">Técnicos da Série ${div}</h2><span class="mudo">Quem está pressionado pode cair, e a vaga abre para você</span></div>
      ${vagasH}<div class="cx-tab-w"><table class="cx-tab"><thead><tr><th>#</th><th>Clube</th><th>Técnico</th><th>Pts</th><th>Últimos 5</th><th>Situação</th></tr></thead><tbody>${tab}</tbody></table></div></section>`;
    return `<div class="cx-duo cx-top">${repSec}${licSec}</div>${merc}`;
  };

  const css = document.createElement('style');
  css.id = 'clube-funcoes-css';
  css.textContent = `
  .cx-sec{margin:0 !important}
  .cx-duo{display:grid;grid-template-columns:1fr 1fr;gap:16px}
  @media (max-width:900px){.cx-duo{grid-template-columns:1fr}}
  .cx-k{display:block;font:800 .72rem 'Barlow Condensed','Saira Condensed',sans-serif;letter-spacing:.12em;text-transform:uppercase;color:var(--tx3,#64748b)}
  .cx-h4{margin:0 0 10px;font:800 .95rem 'Barlow Condensed','Saira Condensed',sans-serif;letter-spacing:.08em;text-transform:uppercase;color:var(--ink,#0f172a)}
  .cx-h4.pos{color:#15803d}.cx-h4.neg{color:#dc2626}
  .cx-p{margin:0 0 12px;font-size:.86rem;color:var(--tx2,#475569);line-height:1.5}
  .cx-vazio{margin:6px 0 0;font-size:.86rem;color:var(--tx3,#64748b)}
  .cx-linhas{display:flex;gap:16px;flex-wrap:wrap;margin:8px 0 12px}
  .cx-linhas span{display:block;font:700 .7rem 'Barlow Condensed',sans-serif;letter-spacing:.08em;text-transform:uppercase;color:var(--tx3,#64748b)}
  .cx-linhas b{font:900 1.2rem 'Barlow Condensed','Saira Condensed',sans-serif;color:var(--ink,#0f172a)}
  .pos{color:#15803d !important}.neg{color:#dc2626 !important}
  .cx-ofs{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}
  @media (max-width:1100px){.cx-ofs{grid-template-columns:1fr}}
  .cx-of{border:1px solid var(--bd,#e2e8f0);border-left:4px solid #0F172A;padding:12px;display:flex;flex-direction:column;gap:2px;background:#F6F7F9}
  .cx-of .cx-linhas{flex-direction:column;gap:6px}
  .cx-of-n{font:900 1.1rem/1.1 'Barlow Condensed','Saira Condensed',sans-serif;text-transform:uppercase;color:var(--ink,#0f172a)}
  .cx-of .btn{margin-top:10px !important;width:100% !important}
  .cx-rec{margin-top:10px !important;width:auto !important}
  .cx-nm-ativo{background:#0F172A;color:#fff;padding:16px 18px}
  .cx-nm-ativo .cx-k,.cx-nm-ativo .cx-linhas span{color:rgba(255,255,255,.65)}
  .cx-nm-ativo > b{font:900 1.6rem/1.05 'Barlow Condensed','Saira Condensed',sans-serif;text-transform:uppercase}
  .cx-nm-ativo .cx-linhas b{color:#fff}.cx-nm-ativo .pos{color:#4ade80 !important}
  .cx-prog{height:6px;background:#E3E6EC;overflow:hidden}.cx-nm-ativo .cx-prog{background:rgba(255,255,255,.15)}
  .cx-prog i{display:block;height:100%;background:#facc15}
  .cx-cam{border:1px solid var(--bd,#e2e8f0);padding:14px 16px;background:#F6F7F9}
  .cx-cam-top{display:flex;justify-content:space-between;align-items:center;gap:10px}
  .cx-cam-top b{font:900 1.3rem 'Barlow Condensed','Saira Condensed',sans-serif;text-transform:uppercase;color:var(--ink,#0f172a)}
  .cx-conf{background:#dc2626 !important;border-color:#dc2626 !important;color:#fff !important}
  .cx-selo{display:inline-block;font:800 .76rem 'Barlow Condensed','Saira Condensed',sans-serif;letter-spacing:.06em;text-transform:uppercase;padding:2px 9px;white-space:nowrap}
  .cx-selo.ok{background:rgba(34,197,94,.13);color:#15803d;border-left:3px solid #22c55e}
  .cx-selo.am{background:rgba(250,204,21,.2);color:#a16207;border-left:3px solid #eab308}
  .cx-selo.bad{background:rgba(239,68,68,.12);color:#dc2626;border-left:3px solid #ef4444}
  .cx-selo.az{background:rgba(59,130,246,.12);color:#1d4ed8;border-left:3px solid #3b82f6}
  .cx-selo.neu{background:rgba(100,116,139,.12);color:#475569;border-left:3px solid #94a3b8}
  .cx-big{margin:0 0 10px;font-size:.92rem;color:var(--tx2,#475569)}
  .cx-big b{font:900 2.6rem/1 'Barlow Condensed','Saira Condensed',sans-serif;color:var(--ink,#0f172a);margin-right:6px}
  .cx-zona{position:relative;display:flex;height:12px}
  .cx-zona i{display:block;height:100%}.cx-zona .z1{width:46.7%;background:#22c55e}.cx-zona .z2{width:20%;background:#eab308}.cx-zona .z3{flex:1;background:#ef4444}
  .cx-zona em{position:absolute;top:-6px;width:4px;height:24px;background:#0F172A;transform:translateX(-2px)}
  .cx-zleg{position:relative;height:16px;margin-top:4px;font:700 .72rem 'Barlow Condensed',sans-serif;color:var(--tx3,#64748b)}
  .cx-zleg span{position:absolute;transform:translateX(-50%)}.cx-zleg span:first-child{transform:none}.cx-zleg span:last-child{transform:translateX(-100%)}
  .cx-graf{width:100%;height:auto;display:block;overflow:visible}
  .cx-b{display:grid;grid-template-columns:150px 1fr 96px;align-items:center;gap:10px;padding:5px 0}
  .cx-b span{font-size:.84rem;color:var(--tx2,#475569)}
  .cx-b > div{height:12px;background:#F3F4F7}.cx-b > div i{display:block;height:100%}
  .cx-b b{text-align:right;font:900 1.05rem 'Barlow Condensed','Saira Condensed',sans-serif}
  .cx-lic{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:12px 0;border-top:1px solid var(--bd,#e2e8f0)}
  .cx-lic b{display:block;font:800 1.05rem 'Barlow Condensed','Saira Condensed',sans-serif;text-transform:uppercase;color:var(--ink,#0f172a)}
  .cx-lic span{font-size:.8rem;color:var(--tx3,#64748b)}
  .cx-lic.tem b{color:#15803d}
  .cx-lic .btn{width:auto !important;white-space:nowrap}
  .cx-curso{min-width:200px;text-align:right}.cx-curso span{display:block;margin-bottom:6px}
  .cx-tab-w{border:1px solid var(--bd,#e2e8f0)}
  .cx-tab{width:100%;border-collapse:collapse;font-size:.85rem}
  .cx-tab th{background:#F6F7F9;text-align:left;padding:8px 10px;font:800 .74rem 'Barlow Condensed',sans-serif;letter-spacing:.08em;text-transform:uppercase;color:var(--tx3,#64748b)}
  .cx-tab td{padding:7px 10px;border-top:1px solid var(--bd,#e2e8f0);color:var(--ink,#0f172a)}
  .cx-tab td.c{font:900 1rem 'Barlow Condensed',sans-serif;width:40px}
  .cx-tab td{vertical-align:middle}
  .cx-mot{display:block;font-size:.74rem;color:var(--tx3,#64748b);margin-top:2px}
  .cx-tab tr:hover td{background:#F8FAFC}
  .cx-tab tr.eu td{background:rgba(250,204,21,.12)}
  .cx-clube{background:none;border:0;padding:0;display:inline-flex;align-items:center;gap:8px;cursor:pointer;font:700 .86rem inherit;color:inherit}
  .cx-voce{font-style:normal;font:800 .7rem 'Barlow Condensed',sans-serif;text-transform:uppercase;background:#0F172A;color:#fff;padding:1px 6px;margin-left:4px}
  .cx-vaga{font-style:normal;color:#dc2626;font-weight:800}
  .cx-forma{display:inline-flex;gap:2px}.cx-forma i{width:18px;height:18px;display:grid;place-items:center;font:800 .7rem 'Barlow Condensed',sans-serif;font-style:normal;color:#fff;}
  .cx-forma i.V{background:#22c55e}.cx-forma i.E{background:#94a3b8}.cx-forma i.D{background:#ef4444}
  .cx-vagas{margin-bottom:14px}
  .cx-vg{display:flex;align-items:center;gap:12px;padding:10px 12px;background:#F6F7F9;border-left:4px solid #dc2626;margin-bottom:6px}
  .cx-vg > div{flex:1}.cx-vg b{display:block;font:800 1.05rem 'Barlow Condensed',sans-serif;text-transform:uppercase}.cx-vg span{font-size:.8rem;color:var(--tx3,#64748b)}
  .cx-vg .btn{width:auto !important}
  `;
  document.head.appendChild(css);
})();
/* v4.28: dispensar uma vaga aberta (não tenho interesse) */
window.FV_dispensarVaga = function(tid){
  try { const v = (S.vagas || []).find(x => x.tid === tid); if (!v) return; v.dispensada = true;
    if (typeof aviso === 'function') aviso(`Vaga do ${S.teams[tid] ? S.teams[tid].name : 'clube'} dispensada.`);
    if (typeof salvar === 'function') salvar(); const y = window.scrollY; render(); window.scrollTo(0, y); } catch (e) {}
};
(function(){ const c = document.createElement('style'); c.textContent = '.cx-vg .cx-dispensar{background:#fff;border:1px solid #CBD5E1;color:#475569;font-weight:800;margin-left:8px;white-space:nowrap}.cx-vg .cx-dispensar:hover{border-color:#94A3B8;color:#0F172A}'; document.head.appendChild(c); })();
