/* =====================================================================
   FootVR · v4.13 · IDEIAS v8 (protótipo ideias-v8 aprovado: "Todas")
   1. Pré-acordo: com a janela fechada, sondar jogador de outro clube pela ficha e acertar com ele;
      se o clube descobrir, o preço sobe; quando a janela abre, fecha com o clube no Mercado.
   2. Fim de contrato: no último semestre do contrato o jogador pode assinar pré-contrato com outro clube,
      rende menos e sai de graça no fim do ano (renovar, vender antes ou deixar sair).
   3. Scout por dados: busca com filtros e números (cruzamentos, sprints, km, desarmes, gols) no Mercado.
   4. Bola parada: 3 jogadas de escanteio ensaiadas na tela de Táticas; a ensaiada vira gol de verdade no jogo.
   5. Base sub-20: campeonato sub-20 com tabela, destaques e acompanhamento dos garotos emprestados.
   6. Clima e gramado: altitude, chuva, gramado sintético e calor mexem no jogo; opção de aclimatar.
   7. Recordes: marcos de jogos e gols pelo clube, sequência invicta, maior goleada e maior público.
   8. Eleição: a cada 3 temporadas, eleição para presidente; a oposição pode trocar o técnico.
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
  const aberta = i => { try { return janelaAberta(i); } catch (e) { return true; } };
  const mov = (desc, v) => { v = Math.round(v); if (!v) return; const m = meu(); m.caixa += v; try { lancar(desc, v); } catch (e) {} if (S.caixaRef != null) S.caixaRef += v; };
  const timeDe = pid => (S.teams || []).find(t => (t.players || []).some(p => p.id === pid));
  const num = v => String(v).replace('.', ',');
  const mes = i => { try { return dataDia(i ?? S.dia).getMonth(); } catch (e) { return 5; } };

  /* ===================== 1. PRÉ-ACORDO ===================== */
  function preAc(){ if (!Array.isArray(S.preAc)) S.preAc = []; return S.preAc; }
  function sondar(pid){
    const t = timeDe(pid), p = t && t.players.find(x => x.id === pid), m = meu(); if (!p || !t || t.id === S.user) return;
    if (preAc().some(x => x.pid === pid)) { aviso('Você já está conversando com esse jogador.'); return; }
    const salAc = Math.round((p.sal || 100) * rnd(1.2, 1.45) / 5) * 5;
    preAc().push({ pid, tid: t.id, nome: p.name, sal: salAc, luvas: Math.round(salAc * 5), anos: p.age >= 30 ? 2 : 4, st: 'contato', dia: S.dia, desc: false });
    inbox('mer', `Sondagem: você procurou o empresário de ${p.name}`, `${p.name} (${t.name}) aceitou conversar. Para vir, ele pede salário de ${R(salAc)} por mês, luvas de ${R(salAc * 5)} e contrato de ${p.age >= 30 ? 2 : 4} anos. Veja em Mercado › Pré-acordos.`);
    sal(); render();
  }
  function decidirPre(pid, r){
    const a = preAc().find(x => x.pid === pid); if (!a) return; const m = meu();
    const t = S.teams[a.tid], p = t && t.players.find(x => x.id === pid);
    if (!p) { S.preAc = preAc().filter(x => x !== a); sal(); render(); return; }
    if (r === 'desistir') { S.preAc = preAc().filter(x => x !== a); }
    else if (r === 'fechar') {
      const repU = (m.base || 60), repT = (t.base || 60), amb = (p.per && p.per.amb) || 3;
      const ch = C(.45 + (repU - repT) * .025 + (amb - 3) * .08 + ((p.morale ?? 60) < 55 ? .15 : 0), .1, .92);
      if (Math.random() < ch) { a.st = 'acertado'; a.diaAc = S.dia; noticia(`Bastidores: ${p.name}, do ${t.name}, teria acertado tudo com o ${m.name} para a próxima janela.`); aviso(`Pré-acordo fechado com ${p.name}!`); }
      else { a.st = 'recusou'; aviso(`${p.name} preferiu esperar e não fechou o pré-acordo.`); }
    } else if (r === 'comprar') {
      if (!aberta()) { aviso('A janela ainda está fechada.'); return; }
      if (S.fpp && S.fpp.ban === S.temporada) { aviso('Transfer ban: o fair play financeiro proíbe contratar nesta temporada.'); return; }
      const preco = precoPre(a, p);
      if (m.caixa < preco + a.luvas) { aviso(`Caixa insuficiente: precisa de ${R(preco + a.luvas)} (compra + luvas).`); return; }
      mov(`Compra: ${p.name} (${t.short || t.name})`, -preco); mov(`Luvas: ${p.name}`, -a.luvas); t.caixa = (t.caixa || 0) + preco;
      transferirJogador(p, t, m); p.sal = a.sal; p.anos = a.anos; p.morale = C((p.morale ?? 60) + 10, 5, 100);
      try { registrarTransf({ de: t.name, para: m.name, nome: p.name, pos: p.pos, valor: preco }); } catch (e) {}
      noticia(`${m.name} fecha a contratação de ${p.name}, do ${t.name}, por ${R(preco)}.`);
      S.preAc = preAc().filter(x => x !== a);
    }
    sal(); render();
  }
  const precoPre = (a, p) => Math.round(valor(p) * (a.desc ? 1.25 : 1.05) / 10) * 10;
  function diaPre(){
    const m = meu();
    preAc().forEach(a => {
      const t = S.teams[a.tid], p = t && t.players.find(x => x.id === a.pid);
      if (!p) { a.st = 'saiu'; return; }
      if (a.st === 'acertado' && !a.desc && Math.random() < .03) { a.desc = true; noticia(`${t.name} descobre o acerto de ${p.name} com o ${m.name} e endurece: o preço sobe.`); inbox('mer', `${t.name} descobriu o pré-acordo com ${p.name}`, `O ${t.name} soube do acerto e agora pede ${R(precoPre(a, p))} pelo jogador (25% acima do valor).`); }
      if (a.st === 'acertado' && aberta() && !a.avisou) { a.avisou = 1; inbox('mer', `Janela aberta: hora de fechar com o ${t.name}`, `Como combinado, ${p.name} espera a proposta. O ${t.name} pede ${R(precoPre(a, p))}. Feche em Mercado › Pré-acordos.`, { urgente: true }); }
    });
    S.preAc = preAc().filter(a => a.st !== 'saiu' && !(a.st === 'recusou' && S.dia - a.dia > 20));
  }
  function cartaoPre(){
    const l = preAc(); const fech = !aberta();
    if (!l.length && !fech) return '';
    const linhas = l.map(a => {
      const t = S.teams[a.tid], p = t && t.players.find(x => x.id === a.pid); if (!p) return '';
      const st = a.st === 'acertado' ? (a.desc ? ['Preço +25%', 'bad'] : ['Acertado', 'ok']) : a.st === 'recusou' ? ['Recusou', 'bad'] : ['Em conversa', 'am'];
      let bt = '';
      if (a.st === 'contato') bt = `<button class="at-op" data-v8="pre" data-pid="${a.pid}" data-r="fechar"><span class="t">Fechar pré-acordo com o jogador</span>${fx([['ele recusa outros clubes', 'p'], ['o clube pode descobrir', 'n']])}</button><button class="at-op" data-v8="pre" data-pid="${a.pid}" data-r="desistir"><span class="t">Desistir</span>${fx([['sem custo', '']])}</button>`;
      if (a.st === 'acertado' && aberta()) bt = `<button class="at-op" data-v8="pre" data-pid="${a.pid}" data-r="comprar"><span class="t">Fechar com o ${E(t.name)} por ${R(precoPre(a, p))}</span>${fx([[`luvas ${R(a.luvas)}`, 'n'], [`salário ${R(a.sal)}/mês`, '']])}</button>`;
      return `<div class="v8-pre"><div class="v8-row"><span class="at-av" style="background:${t.c1 || '#334155'}">${ini(p.name)}</span><div style="flex:1"><b>${E(p.name)}</b><small>${E(p.pos)} · ${p.age} anos · força ${p.ovr} · ${E(t.name)}</small></div><span class="at-pill ${st[1]}">${st[0]}</span></div>
        <div class="v8-pz"><div><span>Salário combinado</span><b>${R(a.sal)}</b></div><div><span>Luvas</span><b>${R(a.luvas)}</b></div><div><span>Contrato</span><b>${a.anos} anos</b></div><div><span>Preço do clube</span><b>${R(precoPre(a, p))}</b></div></div>${bt}</div>`;
    }).join('');
    return `<section class="at-card v8-precard"><div class="at-tit">Pré-acordos<span class="r">${fech ? `<span class="at-pill">Janela fechada · abre em ${E(typeof proximaJanela === 'function' ? proximaJanela() : '')}</span>` : '<span class="at-pill ok">Janela aberta</span>'}</span></div>
      ${linhas || `<p class="at-mudo" style="margin-top:0">Com a janela fechada não dá para fazer proposta ao clube, mas dá para sondar o jogador: abra a ficha de um jogador de outro clube e toque em "Sondar para pré-acordo".</p>`}
      ${linhas ? '<p class="at-mudo">Se o clube descobrir o acerto, o preço sobe 25%. Quando a janela abrir, a compra aparece aqui.</p>' : ''}</section>`;
  }

  /* ===================== 2. FIM DE CONTRATO ===================== */
  function diasFim(){ try { const cal = S.calendario, a = dataDia(S.dia), b = dataDia(cal.length - 1); return Math.max(0, Math.round((b - a) / 864e5)); } catch (e) { return 180; } }
  const ultimoSemestre = () => mes() >= 6;
  function diaContratos(){
    if (!ultimoSemestre()) return; const m = meu();
    (m.players || []).filter(p => p.anos === 1 && !p.preContrato && !p.renovou8 && p.emp === undefined).forEach(p => {   // emprestado (p.emp) não é nosso
      const ch = .012 + (p.ovr >= 72 ? .01 : 0) + ((p.morale ?? 60) < 55 ? .015 : 0) + (((p.per && p.per.amb) || 3) >= 4 ? .008 : 0);
      if (Math.random() < ch) {
        const cands = S.teams.filter(t => t.id !== S.user && (t.base || 60) >= (m.base || 60) - 12); const t = pick(cands.length ? cands : S.teams.filter(x => x.id !== S.user));
        p.preContrato = { tid: t.id, clube: t.name, temp: S.temporada };
        inbox('mer', `${p.name} assinou pré-contrato com o ${t.name}`, `Faltando ${diasFim()} dias para o fim do contrato, ${p.name} assinou pré-contrato com o ${t.name} e sai de graça no fim do ano. Até lá, com a cabeça fora, ele rende menos. Você pode tentar renovar, vender agora ou deixar sair (veja em Plantel).`, { urgente: true, pid: p.id });
      }
    });
  }
  function cartaoContratos(){
    const m = meu(); const l = (m.players || []).filter(p => p.anos === 1 && ultimoSemestre() && p.emp === undefined).sort((a, b) => (b.preContrato ? 1 : 0) - (a.preContrato ? 1 : 0) || b.ovr - a.ovr);
    if (!l.length) return ''; const d = diasFim(), resto = l.length - 4; l.splice(4);
    const linhas = l.map(p => {
      const pc = p.preContrato, cor = pc ? 'bad' : p.ovr >= 70 ? 'am' : 'ok';
      const st = pc ? ['Pré-contrato assinado', 'bad'] : p.renovou8 ? ['Renovado', 'ok'] : (p.morale ?? 60) < 55 ? ['Risco alto', 'bad'] : ['Negociando', 'am'];
      const venda = Math.round(valor(p) * (pc ? .35 : .7) / 10) * 10, novo = Math.round((p.sal || 100) * 1.18 / 5) * 5;
      return `<div class="v8-cont ${cor}"><div class="d">${d}<small>dias</small></div><div style="flex:1"><b>${E(p.name)} · ${E(p.pos)} · ${p.age} anos</b><div class="at-mudo" style="margin:2px 0 0">${pc ? `Assinou com o ${E(pc.clube)}. Sai de graça no fim do ano e, até lá, rende menos.` : 'Último ano de contrato. Pode assinar com outro clube a qualquer momento.'}</div>
        ${p.renovou8 ? '' : `<div class="v8-bt"><button class="btn peq" data-v8="cont" data-pid="${p.id}" data-r="renovar">Renovar 2 anos (${R(novo)}/mês)</button><button class="btn peq" data-v8="cont" data-pid="${p.id}" data-r="vender">Vender agora (${R(venda)})</button>${pc ? `<button class="btn peq" data-v8="cont" data-pid="${p.id}" data-r="deixar">Deixar sair</button>` : ''}</div>`}</div><span class="at-pill ${st[1]}">${st[0]}</span></div>`;
    }).join('');
    return `<section class="at-card v8-contcard"><div class="at-tit">Contratos terminando<span class="r">no último semestre, o jogador pode assinar com outro clube</span></div>${linhas}${resto > 0 ? `<p class="at-mudo" style="margin:0 0 4px">+ ${resto} jogador${resto > 1 ? 'es' : ''} no último ano de contrato.</p>` : ''}
      <p class="at-mudo">Quem assina pré-contrato fica com a cabeça fora: nota cerca de 0,3 menor nos jogos e treino rendendo menos.</p></section>`;
  }
  function decidirCont(pid, r){
    const m = meu(), p = (m.players || []).find(x => x.id === pid); if (!p) return;
    if (p.emp !== undefined) { aviso(`${p.name} está emprestado: não dá para vender nem renovar. Ele volta para o clube dono no fim do empréstimo.`); return; }
    if (r === 'renovar') {
      const novo = Math.round((p.sal || 100) * 1.18 / 5) * 5;
      if (p.preContrato && Math.random() < .55) { aviso(`${p.name} recusou: já tem palavra dada ao ${p.preContrato.clube}.`); p.renovou8 = 'nao'; }
      else { p.anos += 2; p.sal = novo; p.renovou8 = true; p.morale = C((p.morale ?? 60) + 6, 5, 100); if (p.preContrato) noticia(`${p.name} desiste do ${p.preContrato.clube} e renova com o ${m.name}.`); delete p.preContrato; aviso(`${p.name} renovou por 2 anos.`); }
    } else if (r === 'vender') {
      if (!aberta()) { aviso('Com a janela fechada não dá para vender. Ele pode sair só no fim do contrato.'); return; }
      const t = p.preContrato ? S.teams[p.preContrato.tid] : pick(S.teams.filter(x => x.id !== S.user && (x.caixa || 0) > valor(p)));
      if (!t) return; const v = Math.round(valor(p) * (p.preContrato ? .35 : .7) / 10) * 10;
      transferirJogador(p, m, t); t.caixa = (t.caixa || 0) - v; mov(`Venda: ${p.name} (${t.short || t.name})`, v);
      try { registrarTransf({ de: m.name, para: t.name, nome: p.name, pos: p.pos, valor: v }); } catch (e) {}
      delete p.preContrato; noticia(`${p.name} é vendido ao ${t.name} por ${R(v)} antes do fim do contrato.`);
    } else if (r === 'deixar') { p.renovou8 = 'sai'; aviso(`${p.name} cumpre o contrato e sai no fim do ano.`); }
    sal(); render();
  }
  if (typeof notaLiveDe === 'function') {
    const _n = notaLiveDe;
    notaLiveDe = function(pt, k, id){ let v = _n.apply(this, arguments); try { if (typeof v === 'number' && pt && pt.lados && pt.lados[k].tid === S.user) { const p = jog(meu(), id); if (p && p.preContrato) v = Math.max(3, v - .3); } } catch (e) {} return v; };
  }
  if (typeof ganhoPrevisto === 'function') {
    const _g = ganhoPrevisto;
    ganhoPrevisto = function(p){ const v = _g.apply(this, arguments); try { if (p && p.preContrato && typeof v === 'number') return Math.max(1, Math.round(v * .85)); } catch (e) {} return v; };
  }
  if (typeof encerrarTemporada === 'function') {
    const _et = encerrarTemporada;
    encerrarTemporada = function(){
      const m = meu(), vao = (m.players || []).filter(p => p.preContrato && p.anos <= 1).map(p => ({ id: p.id, tid: p.preContrato.tid, nome: p.name }));
      // marcos da temporada que acaba e base sub-20
      const r = _et.apply(this, arguments);
      try {
        vao.forEach(v => { const i = (S.mercado || []).findIndex(p => p.id === v.id), t = S.teams[v.tid]; if (i < 0 || !t) return; const p = S.mercado.splice(i, 1)[0]; delete p.preContrato; p.anos = 3; p.sal = Math.round((p.sal || 100) * 1.25); t.players.push(p); try { numerar(t); } catch (e) {} noticia(`${p.name} se despede e assina com o ${t.name}, como estava combinado.`); });
        S.sub20 = null;
      } catch (e) { console.warn('v8 fim temp', e); }
      return r;
    };
  }

  /* ===================== 3. SCOUT POR DADOS ===================== */
  const POSF = { LAT: /LAT|LD|LE/, ZAG: /ZAG/, VOL: /VOL/, MEI: /MEI|MC/, ATA: /ATA|PE|PD|CA/, GOL: /GOL/ };
  function dados(p){
    const a = p.at || {}, h = hs(p.id), j = (x, k) => x + ((h >> k) % 10 - 4.5) / 10;
    const lat = /LAT|LD|LE|PE|PD/.test(p.pos + (p.pd || ''));
    return {
      cruz: Math.max(0, Math.round(j(((a.pas || 55) - 45) / 12 * (lat ? 1.3 : .6), 1) * 10) / 10),
      spr: Math.round(((a.rit || 55) / 3.2) * (p.pos === 'GOL' ? .2 : 1) + ((h >> 3) % 7) - 3),
      km: Math.round((p.pos === 'GOL' ? 5.3 : 8.8 + (a.fis || 60) / 100 * 2.6 * (/VOL|MEI/.test(p.pos) ? 1.06 : 1)) * 10) / 10,
      des: Math.max(0, Math.round(j(((a.def || 50) - 40) / 13 * (/ZAG|VOL|LAT/.test(p.pos) ? 1.2 : .5), 4) * 10) / 10),
      gol: Math.max(0, Math.round(j(((a.fin || 50) - 45) / 70 * (/ATA/.test(p.pos) ? 1.2 : /MEI/.test(p.pos) ? .5 : .12), 5) * 100) / 100),
      nota: Math.round((5.9 + (p.ovr - 60) * .045 + ((h >> 6) % 7 - 3) * .05) * 10) / 10,
    };
  }
  const nivelAnal = () => C((S.infra && S.infra.ct) || 1, 1, 4);
  function buscar(){
    const f = ui.v8sc || (ui.v8sc = { pos: 'LAT', idade: 23, val: 0, ord: 'cruz' });
    const out = [];
    S.teams.forEach(t => { if (t.id === S.user) return; (t.players || []).forEach(p => { if (!POSF[f.pos].test(p.pos)) return; if (p.age > f.idade) return; const v = valor(p); if (f.val && v > f.val) return; out.push({ p, t, d: dados(p), v }); }); });
    out.sort((a, b) => b.d[f.ord] - a.d[f.ord]);
    return out.slice(0, 8);
  }
  function heatmapScout(p){
    const pos = String(p.pos), h = hs(p.id), cx = pos === 'GOL' ? 50 : /ZAG/.test(pos) ? 150 : /LAT/.test(pos) ? 260 : /VOL/.test(pos) ? 250 : /MEI/.test(pos) ? 330 : 430;
    const cy = /LAT/.test(pos) ? (h % 2 ? 250 : 50) : 150;
    let s = `<svg viewBox="0 0 560 300" class="at-svg"><defs><radialGradient id="v8h"><stop offset="0" stop-color="#ef4444" stop-opacity=".85"/><stop offset=".55" stop-color="#f59e0b" stop-opacity=".5"/><stop offset="1" stop-color="#facc15" stop-opacity="0"/></radialGradient></defs><rect width="560" height="300" rx="10" fill="#1f6b2c"/><g fill="none" stroke="rgba(255,255,255,.55)" stroke-width="2"><rect x="14" y="14" width="532" height="272"/><line x1="280" y1="14" x2="280" y2="286"/><circle cx="280" cy="150" r="36"/><rect x="14" y="75" width="70" height="150"/><rect x="476" y="75" width="70" height="150"/></g>`;
    [[0, 0, 140, 50], [110, -10, 80, 40], [-110, 5, 90, 40]].forEach(([dx, dy, rx, ry]) => { s += `<ellipse cx="${C(cx + dx, 40, 520)}" cy="${C(cy + dy, 40, 260)}" rx="${rx}" ry="${ry}" fill="url(#v8h)"/>`; });
    return s + `<text x="540" y="30" text-anchor="end" font-family="Barlow Condensed,sans-serif" font-weight="800" font-size="13" fill="rgba(255,255,255,.85)">ATAQUE ▶</text></svg>`;
  }
  function cartaoScout(){
    const f = ui.v8sc || (ui.v8sc = { pos: 'LAT', idade: 23, val: 0, ord: 'cruz' }), l = buscar();
    const sel = l.find(x => x.p.id === ui.v8scSel) || l[0];
    const ch = (k, v, txt) => `<button class="v8-ch ${f[k] === v ? 'on' : ''}" data-v8="sc" data-k="${k}" data-v="${v}">${txt}</button>`;
    const ORD = [['cruz', 'Cruz./jogo'], ['spr', 'Sprints'], ['km', 'Km/jogo'], ['des', 'Desarmes'], ['gol', 'Gols/jogo'], ['nota', 'Nota']];
    const tab = l.map(x => `<tr class="${sel && sel.p.id === x.p.id ? 'sel' : ''}" data-v8="scsel" data-pid="${x.p.id}"><td><b>${E(x.p.name)}</b> <small>${E(x.p.pos)}</small></td><td>${E(x.t.short || x.t.name)}</td><td>${x.p.age}</td>${ORD.map(([k]) => `<td class="n ${f.ord === k ? 'o' : ''}">${num(k === 'spr' ? x.d[k] : x.d[k].toFixed(k === 'gol' ? 2 : 1))}</td>`).join('')}<td>${R(x.v)}</td></tr>`).join('');
    let det = '';
    if (sel) {
      const d = sel.d, na = nivelAnal(), err = [0, 12, 8, 5, 3][na];
      const pct = (v, mx) => C(Math.round(v / mx * 100 + rnd(-err, err)), 5, 100);
      const barras = [['Cruzamentos certos', pct(d.cruz, 3.5)], ['Recuperação defensiva', pct(d.des, 4)], ['Intensidade (sprints)', pct(d.spr, 34)], ['Finalização', pct(d.gol, .6)]];
      const forte = barras.slice().sort((a, b) => b[1] - a[1])[0][0].toLowerCase(), fraco = barras.slice().sort((a, b) => a[1] - b[1])[0][0].toLowerCase();
      det = `<div class="at-g2" style="margin-top:14px"><div><div class="at-sub">${E(sel.p.name)} · mapa de calor (média dos últimos jogos)</div>${heatmapScout(sel.p)}</div><div><div class="at-sub">Parecer do analista (nível ${na})</div>
        ${barras.map(([n, v]) => `<div class="v8-ef"><span>${n}</span><div class="at-bar"><i style="width:${v}%;background:${v >= 70 ? '#22c55e' : v >= 45 ? '#f59e0b' : '#ef4444'}"></i></div><b>${v >= 85 ? 'top 5%' : v >= 70 ? 'bom' : v >= 45 ? 'médio' : 'fraco'}</b></div>`).join('')}
        <p class="at-mudo">"Ponto mais forte: ${forte}. Precisa melhorar: ${fraco}." Com analista melhor (CT de nível maior), a estimativa erra menos.</p>
        <button class="btn" data-v8="scficha" data-pid="${sel.p.id}" data-tid="${sel.t.id}" style="width:auto">Ver ficha</button></div></div>`;
    }
    return `<section class="at-card v8-scout"><div class="at-tit">Busca por dados<span class="r">analista de desempenho · nível ${nivelAnal()}</span></div>
      <div class="v8-flt">${['LAT', 'ZAG', 'VOL', 'MEI', 'ATA', 'GOL'].map(x => ch('pos', x, { LAT: 'Lateral', ZAG: 'Zagueiro', VOL: 'Volante', MEI: 'Meia', ATA: 'Atacante', GOL: 'Goleiro' }[x])).join('')}<span class="v8-sep"></span>${[21, 23, 26, 40].map(x => ch('idade', x, x === 40 ? 'Qualquer idade' : `Até ${x} anos`)).join('')}<span class="v8-sep"></span>${[[5000, 'Até R$ 5 mi'], [15000, 'Até R$ 15 mi'], [0, 'Qualquer valor']].map(([v, t]) => ch('val', v, t)).join('')}</div>
      <div class="v8-flt"><span class="at-mudo" style="margin:0 6px 0 0">Ordenar por:</span>${ORD.map(([k, t]) => ch('ord', k, t)).join('')}</div>
      <div style="overflow:auto"><table class="v8-t"><tr><th>Jogador</th><th>Clube</th><th>Idade</th>${ORD.map(([, t]) => `<th>${t}</th>`).join('')}<th>Valor</th></tr>${tab || '<tr><td colspan="10" class="at-mudo">Ninguém com esses filtros.</td></tr>'}</table></div>${det}</section>`;
  }

  /* ---------- aba Transferências: o que foi negociado em cada janela ---------- */
  function janelaDe(x){ try { const ms = dataDia(x.dia ?? 0).getMonth(); return ms <= 3 ? 1 : ms >= 6 && ms <= 8 ? 2 : 0; } catch (e) { return 0; } }
  function acharClubeTransf(nomeRaw){
    if (!nomeRaw || typeof S === 'undefined' || !Array.isArray(S.teams)) return null;
    const limpo = String(nomeRaw).replace(/\s*\([^)]*\)\s*$/, '').trim();
    const norm = s => String(s || '').trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    const k = norm(limpo);
    if (!k) return null;
    return S.teams.find(t => t && (norm(t.name) === k || norm(t.short) === k))
      || S.teams.find(t => t && (norm(t.name).includes(k) || k.includes(norm(t.name))));
  }
  function celulaClubeTransf(nomeRaw, ehMeu){
    const txt = String(nomeRaw || '—').trim();
    if (!txt || txt === '—' || /^sem clube|^livre$/i.test(txt)) {
      return `<span class="v8-tf-cl v8-tf-livre"><span class="v8-tf-ext">🆓</span><span>${E(txt || 'Sem clube')}</span></span>`;
    }
    const tm = acharClubeTransf(txt);
    let escHtml = '';
    if (tm && typeof crest === 'function') {
      escHtml = `<span class="v8-tf-esc">${crest(tm, 22)}</span>`;
    } else {
      const limpo = txt.replace(/\s*\([^)]*\)\s*$/, '').trim();
      const sig = limpo.split(/\s+/).map(w => w[0]).join('').slice(0, 3).toUpperCase() || 'CL';
      const cor = ['#334155','#1e3a8a','#065f46','#7c2d12','#581c87','#0f766e'][hs(limpo) % 6];
      escHtml = `<span class="v8-tf-ext" style="background:${cor}">${E(sig)}</span>`;
    }
    return `<span class="v8-tf-cl ${ehMeu ? 'meu' : ''}">${escHtml}<span class="v8-tf-cnome" title="${E(txt)}">${E(txt)}</span></span>`;
  }
  function cartaoTransf(){
    const f = ui.v8tf || (ui.v8tf = { temp: String(S.temporada), jan: 'todas', quem: 'todos' }), m = meu();
    const BR = new Set(S.teams.filter(t => ['A', 'B', 'C', 'D'].includes(t.div)).map(t => t.name));
    const temps = [...new Set((S.transf || []).map(x => x.temp).filter(Boolean))].sort((a, b) => b - a);
    let l = (S.transf || []).filter(x => x && x.nome && String(x.temp) === String(f.temp));
    if (f.jan !== 'todas') l = l.filter(x => String(janelaDe(x)) === f.jan);
    if (f.quem === 'meu') l = l.filter(x => x.de === m.name || x.para === m.name);
    else if (f.quem === 'br') l = l.filter(x => BR.has(x.de) || BR.has(x.para));
    l = l.slice().sort((a, b) => (b.valor || 0) - (a.valor || 0));
    const tot = l.reduce((a, x) => a + (x.valor || 0), 0);
    const meuC = (S.transf || []).filter(x => String(x.temp) === String(f.temp) && x.para === m.name).reduce((a, x) => a + (x.valor || 0), 0);
    const meuV = (S.transf || []).filter(x => String(x.temp) === String(f.temp) && x.de === m.name).reduce((a, x) => a + (x.valor || 0), 0);
    const ch = (k, v, t) => `<button class="v8-ch ${String(f[k]) === String(v) ? 'on' : ''}" data-v8="tf" data-k="${k}" data-v="${v}">${t}</button>`;
    const ano = t => 2025 + Number(t);
    const linhas = l.slice(0, 60).map((x, i) => {
      const entrou = x.para === m.name, saiu = x.de === m.name, eu = entrou || saiu;
      const rkCls = i === 0 ? 'rk1' : i === 1 ? 'rk2' : i === 2 ? 'rk3' : '';
      const posBadge = x.pos && x.pos !== 'JOG'
        ? (typeof tagpos === 'function' ? tagpos(x.pos) : `<span class="v8-tf-pos">${E(x.pos)}</span>`)
        : '';
      const tagEu = entrou ? `<span class="v8-tf-io in">ENTRADA</span>` : saiu ? `<span class="v8-tf-io out">SAÍDA</span>` : '';
      const valCls = (x.valor || 0) >= 15000 ? 'hi' : (x.valor || 0) >= 5000 ? 'md' : '';
      const valHtml = x.valor
        ? `<span class="v8-tf-val ${valCls}">${R(x.valor)}</span>`
        : `<span class="v8-tf-val zero">Sem custo</span>`;
      const janTxt = janelaDe(x) === 1 ? '1ª janela' : janelaDe(x) === 2 ? '2ª janela' : 'Fora da janela';
      const dtTxt = typeof dataTxt === 'function' && x.dia != null ? dataTxt(x.dia) : '';
      return `<tr class="${eu ? (entrou ? 'tf-in' : 'tf-out') : ''}">
        <td class="v8-tf-rk"><span class="v8-rk-b ${rkCls}">${i + 1}</span></td>
        <td><div class="v8-tf-jog"><b>${E(x.nome)}</b>${posBadge}${tagEu}</div></td>
        <td>${celulaClubeTransf(x.de, saiu)}</td>
        <td class="v8-tf-arr"><span>➔</span></td>
        <td>${celulaClubeTransf(x.para, entrou)}</td>
        <td class="n">${valHtml}</td>
        <td><span class="v8-tf-dt">${janTxt}${dtTxt ? ' · <b>' + E(dtTxt) + '</b>' : ''}</span></td>
      </tr>`;
    }).join('');
    return `<section class="at-card v8-transf">
      <div class="v8-tf-hd">
        <div>
          <div class="v8-tf-kicker">MERCADO DA BOLA</div>
          <h3 class="v8-tf-title">Transferências da temporada ${ano(f.temp)}</h3>
        </div>
        <span class="v8-tf-sum">${l.length} negócio${l.length === 1 ? '' : 's'} · <b>${R(tot)}</b> movimentados</span>
      </div>
      <div class="v8-flt v8-tf-flt">${(temps.length ? temps : [S.temporada]).map(t => ch('temp', t, String(ano(t)))).join('')}<span class="v8-sep"></span>${ch('jan', 'todas', 'Ano todo')}${ch('jan', '1', '1ª janela (jan–abr)')}${ch('jan', '2', '2ª janela (jul–set)')}<span class="v8-sep"></span>${ch('quem', 'todos', 'Todos')}${ch('quem', 'br', 'Clubes brasileiros')}${ch('quem', 'meu', E(m.name))}</div>
      <div class="v8-tf-kpis">
        <div class="v8-tf-kpi k-neg"><span>📋 Negócios</span><b>${l.length}</b></div>
        <div class="v8-tf-kpi k-tot"><span>🌍 Total movimentado</span><b>${R(tot)}</b></div>
        <div class="v8-tf-kpi k-in"><span>📥 Você comprou</span><b>${R(meuC)}</b></div>
        <div class="v8-tf-kpi k-out"><span>📤 Você vendeu</span><b>${R(meuV)}</b></div>
      </div>
      <div class="v8-tf-wrap"><table class="v8-t v8-tf-tab"><thead><tr><th style="width:42px;text-align:center">#</th><th>Jogador</th><th>Clube de origem</th><th style="width:28px"></th><th>Clube de destino</th><th style="text-align:right">Valor</th><th style="text-align:right">Quando</th></tr></thead><tbody>${linhas || '<tr><td colspan="7" class="at-mudo" style="text-align:center;padding:24px">Nenhuma transferência registrada com esses filtros.</td></tr>'}</tbody></table></div>
      ${l.length > 60 ? `<p class="at-mudo" style="margin-top:8px">Mostrando as 60 maiores de ${l.length} negociações.</p>` : ''}</section>`;
  }

  /* ===================== 4. BOLA PARADA ===================== */
  const JOGADAS = {
    p1: { n: 'Primeiro pau', d: 'Desvio de cabeça do zagueiro. Bom contra marcação por zona.', narr: (c, a) => `${c} cobra fechado no primeiro pau, ${a} desvia de cabeça`, svg: '<path d="M196 4 Q140 10 88 26" stroke="#facc15" stroke-width="2" fill="none" stroke-dasharray="5 3"/><circle cx="88" cy="26" r="6" fill="#7a1c2e" stroke="#fff"/><circle cx="110" cy="40" r="6" fill="#7a1c2e" stroke="#fff"/><circle cx="130" cy="30" r="6" fill="#7a1c2e" stroke="#fff"/>' },
    p2: { n: 'Segundo pau', d: 'Bola longa para o mais alto. Bom contra goleiro baixo.', narr: (c, a) => `${c} levanta na segunda trave e ${a} sobe sozinho`, svg: '<path d="M196 4 Q120 -5 70 30" stroke="#facc15" stroke-width="2" fill="none" stroke-dasharray="5 3"/><circle cx="70" cy="30" r="6" fill="#7a1c2e" stroke="#fff"/><circle cx="100" cy="36" r="6" fill="#7a1c2e" stroke="#fff"/>' },
    curto: { n: 'Curto e cruzamento', d: 'Toca curto, tira a marcação e cruza de outro ângulo.', narr: (c, a) => `${c} toca curto, recebe de volta e cruza, e ${a} completa`, svg: '<path d="M196 4 L172 24" stroke="#facc15" stroke-width="2" fill="none" stroke-dasharray="5 3"/><path d="M172 24 Q140 60 112 64" stroke="#facc15" stroke-width="2" fill="none" stroke-dasharray="5 3"/><circle cx="172" cy="24" r="6" fill="#7a1c2e" stroke="#fff"/><circle cx="112" cy="64" r="6" fill="#7a1c2e" stroke="#fff"/>' },
  };
  function bp(){ if (!S.bp || !S.bp.ens || S.bp.ens.p1 == null) S.bp = { sel: (meu().bp && meu().bp.jogD) || 'p1', ens: { p1: .3, p2: .2, curto: .1 }, gols: {}, temp: S.temporada }; if (!JOGADAS[S.bp.sel]) S.bp.sel = 'p1'; if (S.bp.temp !== S.temporada) { S.bp.temp = S.temporada; S.bp.gols = {}; } return S.bp; }
  function cobradores(){
    const m = meu(), tit = (m.lineup || []).map(id => id && jog(m, id)).filter(Boolean);
    const cob = tit.filter(p => p.pos !== 'GOL').sort((a, b) => ((b.at && b.at.pas) || b.ovr) - ((a.at && a.at.pas) || a.ovr))[0];
    const alvo = tit.filter(p => /ZAG|ATA/.test(p.pos) && p !== cob).sort((a, b) => ((b.at && b.at.fis) || b.ovr) - ((a.at && a.at.fis) || a.ovr))[0];
    return { cob, alvo };
  }
  function cartaoBP(){
    const b = bp(), { cob, alvo } = cobradores(), tb = (S.teams[S.user] && S.teams[S.user].bp) || {};
    const cards = Object.entries(JOGADAS).map(([k, j]) => { const e = Math.round((b.ens[k] || 0) * 100), g = b.gols[k] || 0;
      return `<button class="v8-jg ${b.sel === k ? 'on' : ''}" data-v8="bp" data-k="${k}"><svg viewBox="0 0 200 120"><rect width="200" height="120" fill="#2a7d36"/><g stroke="#fff" stroke-width="1.5" fill="none" opacity=".7"><rect x="40" y="0" width="120" height="50"/><rect x="75" y="0" width="50" height="18"/></g><circle cx="196" cy="4" r="4" fill="#fff"/>${j.svg}</svg><b>${j.n}</b><span class="at-mudo" style="display:block;margin:2px 0 6px">${j.d}</span><span class="at-pill ${e >= 70 ? 'ok' : e >= 40 ? 'am' : ''}">${e >= 40 ? 'Ensaiada' : 'Pouco ensaiada'} · ${e}%</span>${g ? ` <span class="at-pill">${g} gol${g > 1 ? 's' : ''} no ano</span>` : ''}${b.sel === k ? ' <span class="at-pill ok">Em treino</span>' : ''}${[tb.jogD || 'p1', tb.jogE || 'p2'].includes(k) ? ` <span class="at-pill">Em uso: ${[(tb.jogD || 'p1') === k ? 'direito' : '', (tb.jogE || 'p2') === k ? 'esquerdo' : ''].filter(Boolean).join(' e ')}</span>` : ''}</button>`; }).join('');
    return `<section class="at-card v8-bp"><div class="at-tit">Treino de jogadas ensaiadas · escanteio<span class="r">escolha a jogada: ela passa a ser usada nos dois escanteios e é treinada todo dia</span></div><div class="v8-jgs">${cards}</div>
      <div class="at-g2" style="margin-top:12px"><div><div class="at-sub">Cobradores (titulares)</div>
        ${cob ? `<div class="v8-row"><span class="at-av">${ini(cob.name)}</span><div style="flex:1"><b>${E(cob.name)}</b><small>Cobrança · passe ${(cob.at && cob.at.pas) || cob.ovr}</small></div><span class="at-pill ok">Cobrador</span></div>` : ''}
        ${alvo ? `<div class="v8-row"><span class="at-av">${ini(alvo.name)}</span><div style="flex:1"><b>${E(alvo.name)}</b><small>Alvo na área · físico ${(alvo.at && alvo.at.fis) || alvo.ovr}</small></div><span class="at-pill">Alvo</span></div>` : ''}</div>
        <div><div class="at-sub">Como funciona</div><p class="at-mudo" style="margin-top:0">Quanto mais ensaiada, mais gols de escanteio com essa jogada. Os rivais estudam: cada gol com a mesma jogada no ano tira um pouco do efeito dela. As outras jogadas perdem treino aos poucos. Os cobradores e a jogada de cada lado também podem ser ajustados no quadro de Bola parada acima.</p></div></div></section>`;
  }
  function diaBP(){ const b = bp(); Object.keys(JOGADAS).forEach(k => { b.ens[k] = C((b.ens[k] || 0) + (b.sel === k ? .05 : -.012), 0, 1); }); }
  if (typeof cobrancaEscanteio === 'function') {
    const _ce = cobrancaEscanteio;
    cobrancaEscanteio = function(pt, k, Rr){
      try {
        const L = pt.lados[k];
        const tb = (S.teams[S.user] && S.teams[S.user].bp) || {};
        if (L && L.tid === S.user && S.bp && live && !live.amistoso && [tb.jogD || 'p1', tb.jogE || 'p2'].includes(bp().sel)) {
          const b = bp(), e = b.ens[b.sel] || 0, efic = 1 / (1 + (b.gols[b.sel] || 0) * .3), ch = .03 * e * efic;
          if (Math.random() < ch) {
            const t = S.teams[L.tid], st = pt.st[k];
            const cob = escolherNoCampo(pt, k, { MEI: 5, LAT: 3, ATA: 1.5, VOL: 1, ZAG: .1, GOL: .01 }), alvo = escolherNoCampo(pt, k, b.sel === 'curto' ? { ZAG: 3, ATA: 4, VOL: 2, MEI: 1, LAT: .6, GOL: .01 } : { ZAG: 5, ATA: 4, VOL: 2, MEI: .6, LAT: .6, GOL: .01 });
            if (cob && alvo && cob.p.id !== alvo.p.id) {
              st.esc = (st.esc || 0) + 1; st.fin++; st.alvo++; st.xg += .3;
              pt.gols.push({ min: pt.min, t: k, pid: alvo.p.id, ast: cob.p.id, forma: 'escanteio' }); pt.bola = { x: k === 'h' ? 98 : 2, y: 50, gol: true };
              b.gols[b.sel] = (b.gols[b.sel] || 0) + 1;
              lance(pt, 'gol', `Gol do ${t.name}! Jogada ensaiada (${JOGADAS[b.sel].n.toLowerCase()}): ${JOGADAS[b.sel].narr(cob.p.name, alvo.p.name)}. GOL!`);
              lance(pt, 'info', `🧢 O auxiliar comemora no banco: "Treinamos isso a semana toda!"`);
              return;
            }
          }
        }
      } catch (e) {}
      return _ce.apply(this, arguments);
    };
  }

  /* ===================== 5. BASE SUB-20 ===================== */
  function sub20(){
    const m = meu();
    if (S.sub20 && S.sub20.temp === S.temporada) return S.sub20;
    const rivais = S.teams.filter(t => t.id !== S.user && t.div === m.div).sort(() => Math.random() - .5).slice(0, 5);
    if (rivais.length < 5) rivais.push(...S.teams.filter(t => t.id !== S.user && !rivais.includes(t)).slice(0, 5 - rivais.length));
    S.sub20 = { temp: S.temporada, rod: 0, times: [S.user, ...rivais.map(t => t.id)].map(id => ({ id, p: 0, j: 0, gp: 0, gc: 0 })), ult: null, prox: rivais[0].id };
    return S.sub20;
  }
  const RODS20 = 20;   // 6 times, 4 turnos
  const garotos = () => ((S.base && S.base.garotos) || []);
  function forcaBase(){ const g = garotos().filter(x => !x.emprestado).sort((a, b) => b.ovr - a.ovr).slice(0, 11); return g.length ? g.reduce((s, x) => s + x.ovr, 0) / g.length : 55; }
  function rodadaSub20(){
    const s = sub20(); if (s.rod >= RODS20) return; s.rod++; s.st = s.st || {};
    const ids = s.times.map(x => x.id), ordem = ids.slice(1); const opp = s.prox || ordem[(s.rod - 1) % 5];
    const forcaT = id => id === S.user ? forcaBase() : 54 + ((S.teams[id].base || 60) - 60) * .4 + rnd(-3, 3);
    const jogo = (a, b) => { const fa = forcaT(a), fb = forcaT(b); const ga = Math.max(0, Math.round(rnd(0, 2.6) + (fa - fb) / 8)), gb = Math.max(0, Math.round(rnd(0, 2.6) + (fb - fa) / 8)); const A = s.times.find(x => x.id === a), B = s.times.find(x => x.id === b); A.j++; B.j++; A.gp += ga; A.gc += gb; B.gp += gb; B.gc += ga; A.p += ga > gb ? 3 : ga === gb ? 1 : 0; B.p += gb > ga ? 3 : ga === gb ? 1 : 0; return [ga, gb]; };
    const [gu, go] = jogo(S.user, opp); const resto = ordem.filter(x => x !== opp); jogo(resto[0], resto[1]); jogo(resto[2], resto[3]);
    // estatísticas dos garotos
    const gs = garotos().filter(x => !x.emprestado).sort((a, b) => b.ovr - a.ovr).slice(0, 11); const autores = [];
    // v4.15: as estatísticas ficam no campeonato (pelo nome), não no objeto do garoto, que pode ser recriado
    gs.forEach(g => { g.s20 = s.st[g.name] = s.st[g.name] || { temp: S.temporada, j: 0, g: 0, a: 0, n: [] }; g.s20.j++; g.s20.n.push(Math.round((6 + (g.ovr - 60) * .06 + rnd(-.8, .9) + (gu > go ? .3 : gu < go ? -.3 : 0)) * 10) / 10); });
    for (let i = 0; i < gu; i++) { const w = gs.filter(g => g.pos !== 'GOL'); const g = pick(w.filter(x => /ATA|MEI/.test(x.pos)).concat(w)); if (g) { g.s20.g++; autores.push(g.name.split(' ')[0]); const a = pick(w.filter(x => x !== g)); if (a) a.s20.a++; } }
    s.ult = { opp, gu, go, autores }; s.prox = ordem[s.rod % 5];
    if (s.rod >= RODS20 && !s.campeao) { const t1 = s.times.slice().sort((a, b) => b.p - a.p || (b.gp - b.gc) - (a.gp - a.gc))[0]; s.campeao = t1.id; const nm_ = S.teams[t1.id].name;
      if (t1.id === S.user) { inbox('base', `${meu().name} é campeão do Brasileirão sub-20!`, `A base fechou o campeonato em 1º lugar, com ${t1.p} pontos. Os destaques ganham moral e chamam a atenção do mercado.`); ajustaClima(2, 2); } else inbox('base', `${nm_} é campeão do sub-20`, `O ${meu().name} terminou em ${s.times.slice().sort((a, b) => b.p - a.p).findIndex(x => x.id === S.user) + 1}º lugar no campeonato sub-20.`); }
    // emprestados jogam no clube deles
    garotos().filter(g => g.emprestado).forEach(g => { g.emp8 = g.emp8 || { clube: clubeEmp(g), j: 0, tit: 0, n: [], ini: g.ovr, mes: [] }; if (Math.random() < .85) { g.emp8.j++; if (Math.random() < .8) g.emp8.tit++; g.emp8.n.push(Math.round((6.4 + (g.ovr - 60) * .05 + rnd(-.7, .8)) * 10) / 10); } const ms = mes(); if (g.emp8.mes.length === 0 || g.emp8.mes[g.emp8.mes.length - 1][0] !== ms) g.emp8.mes.push([ms, Math.round(g.emp8.ini + Math.min(5, g.emp8.mes.length * .8))]); g.emp8.mes = g.emp8.mes.slice(-6); });
  }
  function clubeEmp(g){ const l = S.teams.filter(t => ['B', 'C'].includes(t.div)); return l.length ? l[hs(g.id) % l.length].name : 'Clube parceiro'; }
  function cartaoSub20(){
    const s = sub20(), tab = s.times.slice().sort((a, b) => b.p - a.p || (b.gp - b.gc) - (a.gp - a.gc));
    const nome = id => (S.teams[id] && (S.teams[id].name)) || '';
    const st = s.st || {}; garotos().forEach(g => { if (st[g.name]) g.s20 = st[g.name]; });
    const dest = garotos().filter(g => !g.emprestado && g.s20 && g.s20.temp === S.temporada && g.s20.n.length).map(g => ({ g, nm: g.s20.n.reduce((a, b) => a + b, 0) / Math.max(1, g.s20.n.length) })).sort((a, b) => b.nm - a.nm || b.g.s20.g - a.g.s20.g).slice(0, 3);
    const emp = garotos().filter(g => g.emprestado);
    const ult = s.ult ? `<div><em>ÚLTIMO</em>${E(meu().name)} ${s.ult.gu} x ${s.ult.go} ${E(nome(s.ult.opp))}${s.ult.autores.length ? ` · gols de ${E(s.ult.autores.join(', '))}` : ''}</div>` : '';
    const empHtml = emp.map(g => { const e = g.emp8 || { clube: clubeEmp(g), j: 0, tit: 0, n: [], mes: [] }, nm = e.n.length ? (e.n.reduce((a, b) => a + b, 0) / e.n.length).toFixed(1).replace('.', ',') : '—'; const mx = Math.max(1, ...e.mes.map(x => x[1])), mn = Math.min(...e.mes.map(x => x[1]), mx) - 4;
      return `<div class="at-card" style="margin:12px 0 0"><div class="at-tit">${E(g.name)} no empréstimo · ${E(e.clube)}</div><div class="at-g2"><div><div class="v8-pz"><div><span>Jogos</span><b>${e.j}</b></div><div><span>Titular em</span><b>${e.tit}</b></div><div><span>Nota média</span><b>${nm}</b></div><div><span>Km por jogo</span><b>${num((9.4 + (hs(g.id) % 12) / 10).toFixed(1))}</b></div></div><p class="at-mudo">Jogando toda semana, ele evolui mais do que no banco. Volta em dezembro.</p></div>
        <div><div class="at-sub">Força mês a mês</div><div class="v8-evo">${e.mes.length ? e.mes.map(([, v]) => `<div style="height:${Math.round((v - mn) / Math.max(1, mx - mn) * 100)}%"><span>${v}</span></div>`).join('') : '<p class="at-mudo">O gráfico começa na próxima rodada.</p>'}</div></div></div></div>`; }).join('');
    return `<section class="at-card v8-sub20"><div class="at-g2"><div><div class="at-tit">Campeonato sub-20<span class="r">${s.rod ? `${s.rod}ª de ${RODS20} rodadas` : 'começa no próximo jogo do time'}</span></div>
      <table class="v8-tab">${tab.map((x, i) => `<tr class="${x.id === S.user ? 'me' : ''}"><td>${i + 1}</td><td>${E(nome(x.id))}</td><td>${x.j}</td><td>${x.gp - x.gc >= 0 ? '+' : ''}${x.gp - x.gc}</td><td class="n">${x.p}</td></tr>`).join('')}</table>
      <div class="v8-feed">${ult}${s.rod < RODS20 && s.prox != null ? `<div><em>PRÓXIMO</em>${E(meu().name)} x ${E(nome(s.prox))} · a cada 2 jogos do time principal</div>` : `<div><em>FIM</em>Campeonato encerrado. Campeão: ${E(nome(s.campeao))}.</div>`}</div></div>
      <div><div class="at-tit">Destaques da base</div>${dest.map(({ g, nm }) => `<div class="v8-row"><span class="at-av">${ini(g.name)}</span><div style="flex:1"><b>${E(g.name)} · ${E(g.pos)} · ${g.age} anos</b><small>${g.s20.j} jogos · ${g.s20.g} gol${g.s20.g === 1 ? '' : 's'} · ${g.s20.a} assist. · nota ${nm.toFixed(1).replace('.', ',')}</small></div><span class="at-pill ${g.ovr >= 65 || nm >= 7.2 ? 'ok' : 'am'}">${g.ovr >= 65 || nm >= 7.2 ? 'Pronto para subir' : 'Mais 1 ano'}</span></div>`).join('') || '<p class="at-mudo">Os destaques aparecem depois da 1ª rodada.</p>'}</div></div>${empHtml}</section>`;
  }

  /* ===================== 6. CLIMA E GRAMADO ===================== */
  const ALT = [[/Bol[ií]var|The Strongest|Always Ready/i, 3640, 'La Paz'], [/LDU|Liga de Quito|Independiente del Valle|Aucas|El Nacional/i, 2850, 'Quito'], [/Millonarios|Santa Fe/i, 2640, 'Bogotá'], [/Cienciano|Cusco/i, 3400, 'Cusco'], [/Nacional Potos[ií]/i, 3900, 'Potosí']];
  const SINT = /Palmeiras|Athletico|Botafogo/i;
  function proxJogo(){ try { const d = S.calendario[S.dia]; const j = jogosDoDia(d).find(x => x.h === S.user || x.a === S.user); if (!j) return null; return { j, casa: j.h === S.user, mand: S.teams[j.h], opp: S.teams[j.h === S.user ? j.a : j.h], comp: d.tipo }; } catch (e) { return null; } }
  function condicoes(){
    const pj = proxJogo(); if (!pj) return null;
    const alt = ALT.find(a => a[0].test(pj.mand.name)), ms = mes(), h = hs(S.temporada + ':' + S.dia);
    const chuva = (h % 100) < ([10, 11, 0, 1, 2].includes(ms) ? 40 : 15), sint = SINT.test(pj.mand.name);
    const temp = alt ? 8 + h % 7 : [11, 0, 1, 2].includes(ms) ? 28 + h % 8 : [5, 6, 7].includes(ms) ? 16 + h % 9 : 21 + h % 8;
    if (S.clima8 && S.clima8.dia === S.dia) return { pj, alt, chuva: S.clima8.chuva, sint, temp: S.clima8.temp };
    return { pj, alt, chuva, sint, temp };
  }
  function efeitos(c){
    const est = (meu().tac && meu().tac.estilo) || 'equilibrado', out = [];
    const acl = S.aclim === S.dia;
    if (c.alt && !c.pj.casa) { out.push(['Fôlego no 2º tempo', acl ? -6 : -12]); out.push(['Pressão alta', est === 'pressao' ? -15 : -6]); out.push(['Chutes de longe (bola leve)', 6]); }
    if (c.alt && c.pj.casa) out.push(['Rival sem fôlego na altitude', 8]);
    if (c.chuva) { out.push(['Precisão dos passes', est === 'posse' ? -4 : -2]); if (!(c.alt && !c.pj.casa)) out.push(['Chutes de longe (bola molhada)', 4]); }
    if (c.sint) out.push([c.pj.casa ? 'Costume com o sintético' : 'Gramado sintético (falta de costume)', c.pj.casa ? 3 : -3]);
    if (c.temp >= 30) out.push(['Desgaste pelo calor', -5]);
    if (!out.length) out.push(['Condições normais', 0]);
    return out;
  }
  function cartaoClima(dom){
    const c = condicoes(); if (!c) return '';
    // usa o tempo que o pré-jogo já mostra (para não ter dois números diferentes na tela)
    try { const txt = dom ? dom.textContent : ''; const mt = /([A-Za-zÀ-ú ]{3,30}),\s*(-?\d+)°C/.exec(txt); if (mt) { c.temp = Number(mt[2]); c.chuva = /chuva|garoa|tempestade|temporal/i.test(mt[1]); } S.clima8 = { dia: S.dia, temp: c.temp, chuva: c.chuva }; } catch (e) {}
    const ef = efeitos(c), est = (meu().tac && meu().tac.estilo) || 'equilibrado', NE = { pressao: 'Pressão alta', posse: 'Toque de bola', contra: 'Contra-ataque', longa: 'Bola longa', pontas: 'Jogo pelas pontas', retranca: 'Retranca', equilibrado: 'Equilibrado' };
    const cel = (ic, t, s, on) => `<div class="v8-cl ${on ? 'on' : ''}"><div class="ic">${ic}</div><b>${t}</b><span class="at-mudo" style="display:block;margin:2px 0 0">${s}</span></div>`;
    const dica = c.alt && !c.pj.casa ? '"Na altitude, não dá para pressionar 90 minutos. Sugiro bloco médio, trocas até os 60 minutos e chutar de fora: a bola corre mais."' : c.chuva ? '"Com chuva a bola corre no chão. Passe curto arrisca mais; chute de fora e jogo pelas pontas rendem."' : c.temp >= 30 ? '"Calor forte: vai ter pausa para hidratação. Use as 5 trocas e não estique a linha."' : c.sint ? (c.pj.casa ? '"No nosso sintético a bola corre rápido. Toque de bola rende."' : '"No sintético a bola quica diferente. Cuidado com o passe longo."') : '"Condições normais. Sem ajustes."';
    const acl = c.alt && !c.pj.casa ? (S.aclim === S.dia ? '<p class="at-mudo"><b>Time aclimatado:</b> chegou 3 dias antes. Fôlego −6% em vez de −12%.</p>' : `<button class="at-op" data-v8="aclimatar"><span class="t">Viajar 3 dias antes para aclimatar</span>${fx([['fôlego −6% em vez de −12%', 'p'], ['custo R$ 400 mil', 'n']])}</button>`) : '';
    return `<section class="at-card v8-clima"><div class="at-tit">Condições do jogo<span class="r">${E(c.pj.mand.name)} x ${E(c.pj.casa ? c.pj.opp.name : meu().name)}${c.alt ? ' · ' + c.alt[2] : ''}</span></div>
      <div class="v8-cls">${cel('⛰', c.alt ? `Altitude ${c.alt[1].toLocaleString('pt-BR')} m` : 'Nível do mar', c.alt ? (c.pj.casa ? 'vantagem para você' : 'energia cai mais rápido') : 'sem efeito', !!c.alt)}${cel(c.chuva ? '🌧' : '☀', c.chuva ? 'Chuva' : 'Tempo firme', c.chuva ? 'bola mais rápida no chão' : 'sem efeito', c.chuva)}${cel('🌱', c.sint ? 'Gramado sintético' : 'Gramado natural', c.sint ? 'bola quica diferente' : 'estado bom', c.sint)}${cel('🌡', c.temp + ' °C', c.temp >= 30 ? 'pausa para hidratação' : 'sem pausa', c.temp >= 30)}</div>
      <div class="at-g2" style="margin-top:12px"><div><div class="at-sub">Efeito no seu estilo (${NE[est] || est})</div>${ef.map(([n, v]) => `<div class="v8-ef"><span>${n}</span><div class="at-bar"><i style="width:${C(50 + v * 3, 8, 100)}%;background:${v > 0 ? '#22c55e' : v < 0 ? '#ef4444' : '#94a3b8'}"></i></div><b>${v > 0 ? '+' : ''}${v}%</b></div>`).join('')}</div>
      <div><div class="at-sub">O que o auxiliar sugere</div><div class="v8-dica">🧢 <span>${dica}</span></div>${acl}</div></div></section>`;
  }
  // efeito real na partida
  if (typeof minuto === 'function') {
    const _mn = minuto;
    minuto = function(pt){
      const r = _mn.apply(this, arguments);
      try {
        if (!pt || !pt.lados || (pt.h !== S.user && pt.a !== S.user)) return r;
        if (pt._v8c === undefined) {
          const c = condicoes(); pt._v8c = c ? { alt: c.alt ? c.alt[1] : 0, casaAlt: pt.h, chuva: c.chuva, sint: c.sint, sintCasa: pt.h, acl: S.aclim === S.dia } : null;
          if (pt._v8c) { const c2 = pt._v8c, kU = pt.h === S.user ? 'h' : 'a';
            ['h', 'a'].forEach(k => { const L = pt.lados[k]; L.forma = L.forma || {}; const est = L.tac && L.tac.estilo; (L.campo || []).filter(Boolean).forEach(id => {
              let d = 0; if (c2.chuva && est === 'posse') d -= .8; if (c2.chuva && (est === 'longa' || est === 'pontas')) d += .4;
              if (c2.sint) d += k === 'h' ? .4 : -.4; if (c2.alt) d += k === 'h' ? .6 : -.3;
              if (d) L.forma[id] = (L.forma[id] || 0) + d; }); });
            const avisos = []; if (c2.alt) avisos.push(`altitude de ${c2.alt.toLocaleString('pt-BR')} m`); if (c2.chuva) avisos.push('chuva'); if (c2.sint) avisos.push('gramado sintético');
            if (avisos.length) lance(pt, 'info', `🌦 Condições do jogo: ${avisos.join(', ')}.`); }
        }
        const c = pt._v8c;
        if (c && c.alt && pt.min > 5) { const ko = 'a', L = pt.lados[ko]; const perda = (c.acl && pt.a === S.user ? .07 : .14); (L.campo || []).filter(Boolean).forEach(id => { if (L.en && L.en[id] != null) L.en[id] = Math.max(5, L.en[id] - perda); }); }
      } catch (e) {}
      return r;
    };
  }

  /* ===================== 7. RECORDES ===================== */
  function rec(){
    const m = meu(), h = hs(m.name);
    if (!S.rec8 || S.rec8.clube !== m.id) S.rec8 = { clube: m.id, invHist: 13 + h % 9, invAno: 1975 + h % 40, gol: [6 + h % 3, 0, 'rival', 1990 + h % 30], publico: 0, artTemp: 26 + h % 10, tecMax: 150 + h % 120, seq: 0, seqMax: 0, jogosTec: 0, publicoHist: 0 };
    return S.rec8;
  }
  function semearJogos(p){ if (p.jc != null) return; const h = hs(p.id); p.jc = Math.floor((h % 100) / 100 * Math.max(0, p.age - 19) * 16); p.gcl = Math.floor(p.jc * (/ATA/.test(p.pos) ? .38 : /MEI|PE|PD/.test(p.pos) ? .16 : /GOL/.test(p.pos) ? 0 : .04)); }
  function depoisJogoRec(res, gp, gc, opp, jogaram){
    const r = rec(), m = meu();
    r.jogosTec++;
    jogaram.forEach(id => { const p = jog(m, id); if (!p) return; semearJogos(p); const j0 = p.jc; p.jc++;
      if ([50, 100, 150, 200, 250, 300, 400].includes(p.jc) && p.jc > j0) { p.morale = C((p.morale ?? 60) + 8, 5, 100); noticia(`Marco: ${p.name} chega a ${p.jc} jogos pelo ${m.name}.`); (r.marcos = r.marcos || []).unshift({ n: p.jc, t: `${p.name} chega a ${p.jc} jogos pelo clube`, s: 'Homenagem antes do jogo. Moral +8.', dia: S.dia, temp: S.temporada, c: 'ok' }); } });
    // gols pelo clube
    try { (live.meu.gols || []).filter(g => g.t === live.k).forEach(g => { const p = jog(m, g.pid); if (!p) return; semearJogos(p); p.gcl++; if ([50, 100, 150, 200].includes(p.gcl)) { noticia(`Marco: ${p.name} faz o gol número ${p.gcl} pelo ${m.name}!`); (r.marcos = r.marcos || []).unshift({ n: p.gcl, t: `${p.name} chega a ${p.gcl} gols pelo clube`, s: 'A torcida canta o nome dele.', dia: S.dia, temp: S.temporada, c: 'ok' }); ajustaClima(2, 0); } }); } catch (e) {}
    r.seq = res === 'D' ? 0 : r.seq + 1; r.seqMax = Math.max(r.seqMax, r.seq);
    if (r.seq === r.invHist + 1) { ajustaClima(4, 2); noticia(`${m.name} chega a ${r.seq} jogos sem perder: maior sequência invicta da história do clube!`); (r.marcos = r.marcos || []).unshift({ n: r.seq, t: 'Maior sequência invicta da história do clube', s: `Recorde anterior: ${r.invHist} jogos, em ${r.invAno}. Torcida +4.`, dia: S.dia, temp: S.temporada, c: 'az' }); r.invHist = r.seq; r.invAno = 2025 + S.temporada; }
    else if (r.seq > r.invHist) { r.invHist = r.seq; }
    const dif = gp - gc;
    if (dif > 0 && dif > r.gol[0] - r.gol[1]) { r.gol = [gp, gc, opp.name, 2025 + S.temporada, true]; noticia(`${gp} x ${gc} no ${opp.name}: a maior goleada da história do ${m.name}!`); (r.marcos = r.marcos || []).unshift({ n: `${gp}x${gc}`, t: 'Maior goleada da história do clube', s: `Contra o ${opp.name}.`, dia: S.dia, temp: S.temporada, c: 'az' }); }
    const pub = S.balanco && S.balanco.publico; if (pub && pub > (r.publico || 0)) { const novo = r.publico && pub > r.publico; r.publico = pub; r.pubJogo = opp.name; r.pubAno = 2025 + S.temporada; }
    r.marcos = (r.marcos || []).slice(0, 12);
  }
  function cartaoRecordes(){
    const r = rec(), m = meu(); (m.players || []).forEach(semearJogos);
    const perto = (m.players || []).map(p => { const prox = [50, 100, 150, 200, 250, 300].find(x => x > p.jc); return { p, prox, f: prox ? prox - p.jc : 999 }; }).filter(x => x.f <= 8).sort((a, b) => a.f - b.f).slice(0, 2);
    const artTemp = (m.players || []).slice().sort((a, b) => (b.goals || 0) - (a.goals || 0))[0];
    const marcos = (r.marcos || []).filter(x => x.temp === S.temporada).slice(0, 3).map(x => `<div class="v8-marco ${x.c}"><div class="big">${E(x.n)}</div><div style="flex:1"><b>${E(x.t)}</b><div class="at-mudo" style="margin:2px 0 0">${E(x.s)}</div></div></div>`).join('')
      + perto.map(x => `<div class="v8-marco am"><div class="big">${x.f}</div><div style="flex:1"><b>Faltam ${x.f} jogo${x.f > 1 ? 's' : ''} para ${E(x.p.name)} chegar a ${x.prox}</b><div class="at-mudo" style="margin:2px 0 0">Hoje com ${x.p.jc} jogos pelo clube.</div></div></div>`).join('');
    return `<section class="at-card v8-rec"><div class="at-g2"><div><div class="at-tit">Marcos desta temporada</div>${marcos || '<p class="at-mudo">Os marcos aparecem ao longo da temporada (100 jogos pelo clube, recorde de invencibilidade, goleadas...).</p>'}</div>
      <div><div class="at-tit">Livro de recordes do clube</div><div class="v8-tl">
        <div><b>Maior sequência invicta</b> ${r.invHist} jogos<small>${r.invAno}${r.seq ? ` · a atual está em ${r.seq}` : ''}</small></div>
        <div><b>Maior goleada</b> ${r.gol[0]} x ${r.gol[1]}${r.gol[4] ? ' ' + E(r.gol[2]) : ''}<small>${r.gol[4] ? r.gol[3] + ' · com você' : r.gol[3]}</small></div>
        <div><b>Mais jogos de um técnico</b> ${r.tecMax} jogos<small>você está com ${r.jogosTec}</small></div>
        <div><b>Artilheiro de uma temporada</b> ${r.artTemp} gols<small>${artTemp ? `${E(artTemp.name)} tem ${artTemp.goals || 0} neste ano` : ''}</small></div>
        ${r.publico ? `<div><b>Maior público da temporada</b> ${r.publico.toLocaleString('pt-BR')} pagantes<small>contra o ${E(r.pubJogo || '')}</small></div>` : ''}
      </div></div></div></section>`;
  }

  /* ===================== 8. ELEIÇÃO ===================== */
  const anoEleicao = () => S.temporada >= 2 && (S.temporada - 2) % 3 === 0;
  function eleicao(){ return S.eleicao && S.eleicao.temp === S.temporada ? S.eleicao : null; }
  function pesquisa(e){
    const res = ((S.emprego && S.emprego.res) || []).slice(-8), pts = res.length ? res.reduce((s, x) => s + (x === 'V' || x.r === 'V' ? 3 : x === 'E' || x.r === 'E' ? 1 : 0), 0) / (res.length * 3) : .5;
    let sit = 50 + ((S.diretoria ?? 50) - 50) * .15 + ((S.torcida ?? 50) - 50) * .25 + (pts - .5) * 20 + (e.base || 0);
    if (e.pos === 'apoiar') sit += 2; if (e.pos === 'oposicao') sit -= 3;
    return C(Math.round(sit), 22, 78);
  }
  function diaEleicao(){
    if (!anoEleicao()) return; const cal = S.calendario || [], m = meu();
    if (!eleicao() && S.dia >= Math.floor(cal.length * .55)) {
      S.eleicao = { temp: S.temporada, ini: S.dia, voto: Math.min(cal.length - 2, S.dia + 7), base: Math.round(rnd(-6, 6)), pos: null, cand: pick(['empresário do setor de energia', 'ex-vice de futebol', 'dono de uma rede de farmácias', 'conselheiro e ex-atleta do clube']) };
      inbox('dir', 'Eleição para presidente do clube', `Os sócios vão às urnas daqui a alguns dias. A chapa de oposição ("Novo ${m.short || m.name}"), liderada por um ${S.eleicao.cand}, promete trocar o técnico se vencer. Escolha sua posição no Início.`, { urgente: true });
      noticia(`Começa a campanha para presidente do ${m.name}. Oposição promete novo técnico.`);
    }
    const e = eleicao();
    if (e && !e.feita && S.dia >= e.voto) {
      e.feita = true; const sit = pesquisa(e) + Math.round(rnd(-4, 4)); e.res = sit; const venceu = sit >= 50 ? 'sit' : 'op'; e.venc = venceu;
      if (venceu === 'sit') { if (e.pos === 'apoiar') ajustaClima(0, 6); if (e.pos === 'oposicao') ajustaClima(0, -6); inbox('dir', `Situação vence a eleição (${sit}%)`, `O presidente foi reeleito com ${sit}% dos votos. ${e.pos === 'apoiar' ? 'Seu apoio foi lembrado: diretoria +6.' : e.pos === 'oposicao' ? 'A conversa com a oposição pegou mal: diretoria −6.' : 'Nada muda para você.'}`); noticia(`Situação vence a eleição no ${m.name} com ${sit}% dos votos.`); }
      else {
        let sai = e.pos === 'apoiar' ? Math.random() < .85 : e.pos === 'oposicao' ? Math.random() < .2 : (typeof FV_EMPREGO !== 'undefined' && FV_EMPREGO.nota ? FV_EMPREGO.nota() < 60 : Math.random() < .5);
        noticia(`Oposição vence a eleição no ${m.name} com ${100 - sit}% dos votos.`);
        if (sai) { S.demitido = { motivo: 'eleicao', temp: S.temporada, emprego: true }; inbox('dir', 'Novo presidente troca o técnico', `A oposição venceu com ${100 - sit}% dos votos e cumpriu a promessa: ${S.tecnico} está demitido.`, { urgente: true }); }
        else { S.diretoria = e.pos === 'oposicao' ? 58 : 48; mov('Aporte do novo presidente', Math.round(Math.max(2000, (m.caixa || 0) * .1))); inbox('dir', 'Novo presidente mantém o técnico', `A oposição venceu com ${100 - sit}% dos votos, mas decidiu manter ${S.tecnico}. O novo presidente fez um aporte no caixa e quer título já.`); }
      }
    }
  }
  function cartaoEleicao(){
    const e = eleicao(); if (!e) return ''; const m = meu(), sit = e.feita ? e.res : pesquisa(e);
    const faltam = Math.max(0, e.voto - S.dia);
    const bt = (k, t, l) => `<button class="at-op ${e.pos === k ? 'on' : ''}" data-v8="ele" data-r="${k}" ${e.feita ? 'disabled' : ''}><span class="t">${t}${e.pos === k ? ' ✓' : ''}</span>${fx(l)}</button>`;
    return `<section class="at-card v8-ele"><div class="at-tit">Eleição para presidente<span class="r">${e.feita ? (e.venc === 'sit' ? 'situação venceu' : 'oposição venceu') : `votação em ${faltam} rodada${faltam === 1 ? '' : 's'} do calendário`}</span></div>
      <div class="v8-voto"><div style="width:${sit}%;background:#0F172A">Situação ${sit}%</div><div style="width:${100 - sit}%;background:#b91c1c">Oposição ${100 - sit}%</div></div>
      <p class="at-mudo">${e.feita ? 'Resultado final.' : 'Pesquisa entre os sócios. Vitórias, torcida e diretoria mudam os votos.'}</p>
      <div class="at-g2" style="margin-top:10px"><div class="v8-chapa"><span class="at-pill">Situação</span><h3>Chapa "Continuidade"</h3><span class="at-mudo">Presidente atual, apoia você</span><ul><li>Mantém o técnico e o orçamento</li><li>Mesmas metas da temporada</li></ul></div>
      <div class="v8-chapa op"><span class="at-pill bad">Oposição</span><h3>Chapa "Novo ${E(m.short || m.name)}"</h3><span class="at-mudo">Liderada por um ${E(e.cand)}</span><ul><li>Promete trocar o técnico se ganhar</li><li>Aporte de dinheiro no caixa</li><li>Quer título já no 1º ano</li></ul></div></div>
      ${e.feita ? '' : `<div class="at-sub" style="margin-top:12px">Sua posição</div>
      ${bt('apoiar', 'Apoiar a situação publicamente', [['diretoria +6 se ela vencer', 'p'], ['se a oposição vencer: demissão quase certa', 'n']])}
      ${bt('neutro', 'Ficar neutro', [['sem efeito agora', ''], ['se a oposição vencer, decide pelos resultados', '']])}
      ${bt('oposicao', 'Conversar com a oposição', [['chance de ficar se ela vencer', 'p'], ['diretoria atual −6', 'n']])}`}</section>`;
  }

  /* ===================== ganchos do dia e do jogo ===================== */
  if (typeof logDia === 'function') {
    const _ld = logDia;
    logDia = function(rotulo){
      const rodada = !!(S.balanco && S.balanco.patrocinio);
      const r = _ld.apply(this, arguments);
      try { if (rotulo !== 'amistoso') { diaPre(); diaContratos(); diaBP(); diaEleicao(); } } catch (e) { console.warn('v8 dia', e); }
      return r;
    };
  }
  if (typeof posResultadoUsuario === 'function') {
    const _pr = posResultadoUsuario;
    posResultadoUsuario = function(){
      const r0 = _pr.apply(this, arguments);
      try {
        if (!live || live.amistoso || !live.meu) return r0;
        const chv = S.temporada + ':' + JSON.stringify(live.d ?? S.dia); if (window.FV_V8_POS === chv) return r0; window.FV_V8_POS = chv;
        const rr = (live.res || []).find(x => x.h === S.user || x.a === S.user); if (!rr) return r0;
        const casa = rr.h === S.user, gp = casa ? rr.gh : rr.ga, gc = casa ? rr.ga : rr.gh, opp = S.teams[casa ? rr.a : rr.h];
        let res = gp > gc ? 'V' : gp === gc ? 'E' : 'D'; if (rr.pen) res = (casa ? rr.pen[0] > rr.pen[1] : rr.pen[1] > rr.pen[0]) ? 'V' : 'D';
        depoisJogoRec(res, gp, gc, opp, [...(live.meu.lados[live.k].jogaram || [])].filter(Boolean));
        // sub-20: uma rodada a cada 2 jogos oficiais do time principal
        const s20 = sub20(); s20.cont = (s20.cont || 0) + 1; if (s20.cont % 2 === 1) rodadaSub20();
      } catch (e) { console.warn('v8 pos', e); }
      return r0;
    };
  }

  /* ===================== cliques ===================== */
  // v4.23: voltar para a mesma aba de antes (ex.: Transferências → Clubes) também redesenha
  // (no window, para rodar antes do clique do Mercado no app.js, que para a propagação)
  window.addEventListener('click', e => { const m_ = e.target.closest && e.target.closest('[data-acao="merc"]'); if (m_ && typeof ui !== 'undefined' && ui.v8mTab) { ui.v8mTab = null; setTimeout(() => { if (!ui.v8mTab && document.querySelector('.v8-mbody')) render(); }, 0); } }, true);
  document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('[data-v8]'); if (!b || !S) return;
    const a = b.dataset.v8; e.preventDefault(); e.stopPropagation();
    if (a === 'sondar') sondar(b.dataset.pid);
    else if (a === 'pre') decidirPre(b.dataset.pid, b.dataset.r);
    else if (a === 'cont') decidirCont(b.dataset.pid, b.dataset.r);
    else if (a === 'mtab') { ui.v8mTab = b.dataset.v; render(); }
    else if (a === 'tf') { ui.v8tf = Object.assign(ui.v8tf || {}, { [b.dataset.k]: b.dataset.v }); render(); }
    else if (a === 'sc') { const f = ui.v8sc; f[b.dataset.k] = b.dataset.k === 'pos' || b.dataset.k === 'ord' ? b.dataset.v : Number(b.dataset.v); ui.v8scSel = null; render(); }
    else if (a === 'scsel') { ui.v8scSel = b.dataset.pid; render(); }
    else if (a === 'scficha') { ui.jogador = { pid: b.dataset.pid, tid: Number(b.dataset.tid) }; renderModal(); }
    else if (a === 'bp') { bp().sel = b.dataset.k; const t = S.teams[S.user]; t.bp = t.bp || { escD: null, escE: null, falta: null, jogD: 'p1', jogE: 'p2', jogF: 'chute' }; t.bp.jogD = t.bp.jogE = b.dataset.k; sal(); render(); }
    else if (a === 'aclimatar') { if (meu().caixa < 400) { aviso('Caixa insuficiente.'); return; } mov('Viagem antecipada para aclimatação', -400); S.aclim = S.dia; sal(); render(); }
    else if (a === 'ele') { const el = eleicao(); if (el && !el.feita) { if (el.pos === 'oposicao' && b.dataset.r !== 'oposicao') ajustaClima(0, 6); if (b.dataset.r === 'oposicao' && el.pos !== 'oposicao') ajustaClima(0, -6); el.pos = b.dataset.r; sal(); render(); } }
  }, true);

  /* ===================== encaixe nas telas ===================== */
  if (typeof render === 'function') {
    const _r = render;
    window.render = render = function(){
      const r = _r.apply(this, arguments);
      try {
        if (!S) return r; const c = document.querySelector('.v32-content'); if (!c) return r;
        // v4.15: Busca por dados e Pré-acordos viram abas do Mercado (antes ficavam no topo, na frente das transferências)
        if (tela === 'mercado' && !c.querySelector('.v8-mtab')) {
          const tabs = c.querySelector('.mn-tabs'), aba = ui.v8mTab || null, nPre = preAc().filter(a => a.st !== 'recusou').length;
          if (tabs) {
            tabs.insertAdjacentHTML('beforeend', `<button type="button" class="v8-mtab ${aba === 'dados' ? 'on' : ''}" data-v8="mtab" data-v="dados">📊 Busca por dados</button><button type="button" class="v8-mtab ${aba === 'pre' ? 'on' : ''}" data-v8="mtab" data-v="pre">🤝 Pré-acordos${nPre ? ` <i>${nPre}</i>` : ''}</button><button type="button" class="v8-mtab ${aba === 'transf' ? 'on' : ''}" data-v8="mtab" data-v="transf">📋 Transferências</button>`);
            if (aba) { tabs.querySelectorAll('[data-acao="merc"]').forEach(b => b.classList.remove('on')); const lay = c.querySelector('.mn-lay'); const h = aba === 'transf' ? cartaoTransf() : aba === 'dados' ? cartaoScout() : (cartaoPre() || '<section class="at-card"><p class="at-mudo" style="margin:0">Nenhum pré-acordo no momento. Com a janela fechada, abra a ficha de um jogador de outro clube e toque em "Sondar para pré-acordo".</p></section>'); // v4.22: esconde o que vem depois das abas (qualquer aba do Mercado: Rumores, Scout, Clubes…), não só a lista
              if (lay || tabs.parentElement) { let s = tabs.nextElementSibling; while (s) { s.style.display = 'none'; s = s.nextElementSibling; } tabs.insertAdjacentHTML('afterend', `<div class="v8-mbody">${h}</div>`); } }
          }
        }
        if (tela === 'elenco' && ui.visElenco !== 'base' && !c.querySelector('.v8-contcard')) { const h = cartaoContratos(); if (h) c.insertAdjacentHTML('afterbegin', h); }
        if (tela === 'elenco' && ui.visElenco === 'base' && !c.querySelector('.v8-sub20')) c.insertAdjacentHTML('beforeend', cartaoSub20());
        if (tela === 'tatica' && /bola|parada|bp/i.test(String(ui.taticaAba || '')) && !c.querySelector('.v8-bp')) c.insertAdjacentHTML('beforeend', cartaoBP());   // v4.45: só na aba Bola parada
        if (tela === 'prejogo' && !c.querySelector('.v8-clima')) { const h = cartaoClima(c); if (h) { const alvo = c.querySelector('.at-cal') || c.querySelector('.v6-col') || c.querySelector('.card, section'); if (alvo) alvo.insertAdjacentHTML('beforebegin', h); else c.insertAdjacentHTML('afterbegin', h); } }
        if (tela === 'trofeus' && !c.querySelector('.v8-rec')) c.insertAdjacentHTML('afterbegin', cartaoRecordes());
        if (tela === 'hub' && eleicao() && !c.querySelector('.v8-ele')) { const h = cartaoEleicao(); const alvo = c.querySelector('.at-hub'); if (alvo) alvo.insertAdjacentHTML('beforebegin', h); else c.insertAdjacentHTML('afterbegin', h); }
      } catch (e) { console.warn('v8 tela', e); }
      return r;
    };
  }
  if (typeof fichaJogador === 'function') {
    const _fj = fichaJogador;
    fichaJogador = function(){
      const h = _fj.apply(this, arguments);
      try {
        const j = ui.jogador; if (!j || typeof h !== 'string' || aberta()) return h;
        const t = timeDe(j.pid); if (!t || t.id === S.user) return h;
        const p = t.players.find(x => x.id === j.pid), ja = preAc().find(x => x.pid === j.pid);
        const bloco = `<div class="v8-sond"><div style="flex:1"><b>Janela fechada</b><div class="at-mudo" style="margin:2px 0 0">Não dá para fazer proposta ao ${E(t.name)}, mas dá para sondar ${E(p.name)} e tentar um pré-acordo para a próxima janela.</div></div>${ja ? '<span class="at-pill am">Já em conversa · veja no Mercado</span>' : `<button class="btn" data-v8="sondar" data-pid="${p.id}" style="width:auto">🤝 Sondar para pré-acordo</button>`}</div>`;
        const k = h.indexOf('<!-- Informações e Contrato -->');
        return k >= 0 ? h.slice(0, k) + bloco + h.slice(k) : h + bloco;
      } catch (e) { return h; }
    };
  }

  window.FV_V8 = { rodadaSub20, diaEleicao, diaContratos, diaPre, condicoes, sondar };
  const css = document.createElement('style');
  css.textContent = `
  .v8-mbody{margin-top:12px}.v8-mbody .at-card{margin-bottom:12px}
  .v8-row{display:flex;align-items:center;gap:10px;padding:8px 0;border-bottom:1px solid #EEF0F4}.v8-row:last-child{border:0}.v8-row b{font-size:.88rem}.v8-row small{display:block;color:#64748B;font-size:.76rem}
  .v8-pre{border:1px solid #E2E8F0;border-radius:12px;padding:10px 12px;margin-bottom:10px}
  .v8-pz{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin:8px 0}.v8-pz div{border:1px solid #E2E8F0;border-radius:10px;padding:7px 10px}
  .v8-pz span{display:block;font-size:.68rem;font-weight:700;text-transform:uppercase;letter-spacing:.05em;color:#64748B}.v8-pz b{font:900 1.15rem 'Barlow Condensed',sans-serif}
  .v8-cont{display:flex;gap:12px;align-items:center;padding:10px 12px;border-radius:12px;border:1px solid #bbf7d0;background:#f0fdf4;margin-bottom:8px}
  .v8-cont.am{border-color:#E2E8F0;background:#F8FAFC}.v8-cont.bad{border-color:#fecaca;background:#fff5f5}
  .v8-cont .d{font:900 1.9rem/1 'Barlow Condensed',sans-serif;min-width:62px;text-align:center;color:#15803d}.v8-cont.am .d{color:#0F172A}.v8-cont.bad .d{color:#b91c1c}
  .v8-cont .d small{display:block;font:700 .64rem var(--fonte,system-ui);text-transform:uppercase}
  .v8-cont b{font-size:.9rem}.v8-bt{display:flex;gap:6px;flex-wrap:wrap;margin-top:7px}.v8-bt .btn{width:auto !important}
  .v8-flt{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin-bottom:8px}.v8-sep{width:1px;height:22px;background:#E2E8F0;margin:0 4px}
  .v8-ch{border:1px solid #E2E8F0;border-radius:999px;padding:5px 12px;font:600 .78rem var(--fonte,system-ui);background:#fff;cursor:pointer;color:#0F172A}.v8-ch.on{background:#0F172A;color:#fff;border-color:#0F172A}
  .v8-t{width:100%;border-collapse:collapse;font-size:.84rem}.v8-t th{text-align:left;font-size:.66rem;text-transform:uppercase;letter-spacing:.06em;color:#64748B;padding:6px 8px;border-bottom:1px solid #E2E8F0;white-space:nowrap}
  .v8-t td{padding:7px 8px;border-bottom:1px solid #EEF0F4;white-space:nowrap}.v8-t tr[data-v8]{cursor:pointer}.v8-t tr[data-v8]:hover td{background:#F8FAFC}.v8-t tr.sel td{background:#F1F5F9}
  .v8-t td.n{font:800 1rem 'Barlow Condensed',sans-serif}.v8-t td.o{color:#15803d}.v8-t small{color:#64748B}
  .v8-ef{display:grid;grid-template-columns:170px 1fr 64px;gap:10px;align-items:center;padding:5px 0;font-size:.84rem}.v8-ef b{text-align:right}
  .v8-jgs{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}
  .v8-jg{border:1px solid #E2E8F0;border-radius:12px;padding:10px;cursor:pointer;background:#fff;text-align:left;font:inherit;color:#0F172A}
  .v8-jg.on{border-color:#0F172A;box-shadow:0 0 0 2px #0F172A inset}.v8-jg svg{width:100%;height:auto;display:block;margin-bottom:6px;border-radius:8px}
  .v8-jg b{font:800 1rem 'Barlow Condensed',sans-serif;text-transform:uppercase}
  .v8-tab{width:100%;border-collapse:collapse;font-size:.84rem}.v8-tab td{padding:6px 8px;border-bottom:1px solid #EEF0F4}.v8-tab tr.me td{background:#F1F5F9;font-weight:700}.v8-tab td.n{font:800 1rem 'Barlow Condensed',sans-serif;text-align:right}
  .v8-feed{background:#F6F7F9;border-radius:10px;padding:8px 12px;margin-top:8px;font-size:.84rem}.v8-feed div{padding:3px 0}.v8-feed em{font-style:normal;font-weight:800;color:#64748B;margin-right:6px}
  .v8-evo{display:flex;align-items:flex-end;gap:6px;height:90px;padding-top:16px}.v8-evo div{flex:1;background:#0F172A;border-radius:4px 4px 0 0;position:relative}.v8-evo div span{position:absolute;top:-16px;left:0;right:0;text-align:center;font-size:.68rem;font-weight:700;color:#64748B}
  .v8-cls{display:grid;grid-template-columns:repeat(4,1fr);gap:10px}.v8-cl{border:1px solid #E2E8F0;border-radius:12px;padding:12px;text-align:center}.v8-cl.on{border-color:#0F172A;box-shadow:0 0 0 2px #0F172A inset}
  .v8-cl .ic{font-size:1.6rem}.v8-cl b{display:block;font:800 1rem 'Barlow Condensed',sans-serif;text-transform:uppercase;margin-top:4px}
  .v8-dica{display:flex;gap:10px;padding:10px 12px;border-radius:12px;background:#F6F7F9;font-size:.86rem}
  .v8-marco{display:flex;gap:14px;align-items:center;padding:12px;border-radius:14px;border:1px solid #E2E8F0;background:linear-gradient(100deg,#f0fdf4,#fff);margin-bottom:8px}
  .v8-marco.az{background:linear-gradient(100deg,#eff6ff,#fff)}.v8-marco.am{background:#F8FAFC}
  .v8-marco .big{font:900 2.1rem/1 'Barlow Condensed',sans-serif;color:#15803d;min-width:64px;text-align:center}.v8-marco.az .big{color:#1d4ed8}.v8-marco.am .big{color:#0F172A}
  .v8-marco b{font:800 1.02rem 'Barlow Condensed',sans-serif;text-transform:uppercase}
  .v8-tl{position:relative;padding-left:18px}.v8-tl::before{content:"";position:absolute;left:5px;top:4px;bottom:4px;width:2px;background:#E2E8F0}
  .v8-tl div{position:relative;padding:5px 0 9px;font-size:.86rem}.v8-tl div::before{content:"";position:absolute;left:-17px;top:10px;width:10px;height:10px;border-radius:50%;background:#0F172A}.v8-tl small{display:block;color:#64748B}
  .v8-voto{display:flex;height:28px;border-radius:8px;overflow:hidden;margin:4px 0;font:800 .8rem var(--fonte,system-ui);color:#fff}.v8-voto div{display:grid;place-items:center;white-space:nowrap}
  .v8-chapa{border:1px solid #E2E8F0;border-radius:12px;padding:12px}.v8-chapa.op{border-color:#fecaca}.v8-chapa h3{margin:4px 0 0;font:900 1.2rem 'Barlow Condensed',sans-serif;text-transform:uppercase}.v8-chapa ul{margin:8px 0 0;padding-left:18px;font-size:.84rem}
  .at-op.on{border-color:#0F172A;box-shadow:0 0 0 2px #0F172A inset}.at-op[disabled]{opacity:.6;cursor:default}
  .v8-sond{display:flex;gap:12px;align-items:center;padding:12px 14px;border-radius:12px;border:1px solid #E2E8F0;background:#F8FAFC;margin:12px 0}
  .v8-tf-hd{display:flex;justify-content:space-between;align-items:flex-end;gap:12px;flex-wrap:wrap;margin-bottom:12px;padding-bottom:10px;border-bottom:1px solid #E2E8F0}
  .v8-tf-kicker{font:800 .66rem var(--fonte,Inter,sans-serif);letter-spacing:.1em;color:#16a34a;text-transform:uppercase}
  .v8-tf-title{margin:2px 0 0;font:900 1.25rem 'Barlow Condensed',sans-serif;text-transform:uppercase;letter-spacing:.02em;color:#0F172A}
  .v8-tf-sum{font-size:.8rem;color:#64748B;background:#F8FAFC;border:1px solid #E2E8F0;border-radius:999px;padding:5px 12px}.v8-tf-sum b{color:#0F172A}
  .v8-tf-flt{margin-bottom:12px}
  .v8-tf-kpis{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin-bottom:14px}
  .v8-tf-kpi{background:#F8FAFC;border:1px solid #E2E8F0;border-top:3px solid #0F172A;border-radius:12px;padding:10px 13px;transition:transform .12s}
  .v8-tf-kpi.k-tot{border-top-color:#2563eb;background:linear-gradient(180deg,#EFF6FF 0%,#fff 45%)}
  .v8-tf-kpi.k-in{border-top-color:#16a34a;background:linear-gradient(180deg,#F0FDF4 0%,#fff 45%)}
  .v8-tf-kpi.k-out{border-top-color:#d97706;background:linear-gradient(180deg,#FFFBEB 0%,#fff 45%)}
  .v8-tf-kpi span{display:block;font-size:.68rem;font-weight:800;text-transform:uppercase;letter-spacing:.05em;color:#475569;margin-bottom:3px}
  .v8-tf-kpi b{font:900 1.35rem 'Barlow Condensed',sans-serif;color:#0F172A;font-variant-numeric:tabular-nums}
  .v8-tf-kpi.k-in b{color:#15803d}.v8-tf-kpi.k-out b{color:#b45309}.v8-tf-kpi.k-tot b{color:#1d4ed8}
  .v8-tf-wrap{overflow:auto;border:1px solid #E2E8F0;border-radius:14px;background:#fff}
  .v8-tf-tab thead th{background:#F8FAFC;padding:10px 10px;font-size:.66rem;font-weight:800;color:#475569;border-bottom:1px solid #E2E8F0}
  .v8-tf-tab tbody td{padding:9px 10px;border-bottom:1px solid #F1F5F9;vertical-align:middle}
  .v8-tf-tab tbody tr:last-child td{border-bottom:0}
  .v8-tf-tab tbody tr:hover td{background:#F8FAFC}
  .v8-tf-tab tbody tr.tf-in td{background:#F0FDF4}.v8-tf-tab tbody tr.tf-in td:first-child{box-shadow:inset 3px 0 0 #16a34a}
  .v8-tf-tab tbody tr.tf-out td{background:#FFFBEB}.v8-tf-tab tbody tr.tf-out td:first-child{box-shadow:inset 3px 0 0 #d97706}
  .v8-tf-rk{text-align:center}
  .v8-rk-b{display:inline-grid;place-items:center;min-width:24px;height:24px;border-radius:7px;font:900 .78rem 'Barlow Condensed',sans-serif;color:#64748B;background:#F1F5F9}
  .v8-rk-b.rk1{background:linear-gradient(135deg,#FDE047,#F59E0B);color:#78350F;box-shadow:0 1px 4px rgba(245,158,11,.35)}
  .v8-rk-b.rk2{background:linear-gradient(135deg,#E2E8F0,#CBD5E1);color:#334155}
  .v8-rk-b.rk3{background:linear-gradient(135deg,#FED7AA,#FB923C);color:#7C2D12}
  .v8-tf-jog{display:flex;align-items:center;gap:7px}.v8-tf-jog b{font-size:.86rem;color:#0F172A}
  .v8-tf-pos{font:800 .64rem var(--fonte,Inter,sans-serif);padding:2px 6px;border-radius:6px;background:#E2E8F0;color:#334155}
  .v8-tf-io{font:800 .6rem var(--fonte,Inter,sans-serif);letter-spacing:.04em;padding:2px 6px;border-radius:999px;text-transform:uppercase}
  .v8-tf-io.in{background:#DCFCE7;color:#166534}.v8-tf-io.out{background:#FEF3C7;color:#92400E}
  .v8-tf-cl{display:inline-flex;align-items:center;gap:8px;max-width:220px}
  .v8-tf-cl.meu .v8-tf-cnome{font-weight:800;color:#0F172A}
  .v8-tf-cnome{font-size:.83rem;color:#334155;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .v8-tf-esc{width:26px;height:26px;border-radius:50%;background:#fff;border:1px solid #E2E8F0;display:inline-flex;align-items:center;justify-content:center;flex:0 0 26px;overflow:hidden}
  .v8-tf-esc img,.v8-tf-esc svg{width:20px;height:20px;object-fit:contain;display:block}
  .v8-tf-ext{width:26px;height:26px;border-radius:50%;color:#fff;font:800 .58rem var(--fonte,Inter,sans-serif);display:inline-flex;align-items:center;justify-content:center;flex:0 0 26px;letter-spacing:-.02em}
  .v8-tf-livre .v8-tf-ext{background:#F1F5F9;font-size:.74rem}
  .v8-tf-arr{text-align:center;padding-left:0 !important;padding-right:0 !important}
  .v8-tf-arr span{display:inline-grid;place-items:center;width:22px;height:22px;border-radius:50%;background:#F1F5F9;color:#475569;font-size:.75rem;font-weight:900}
  .v8-tf-tab tbody td.n{text-align:right}
  .v8-tf-val{display:inline-block;font:900 .95rem 'Barlow Condensed',sans-serif;padding:3px 9px;border-radius:8px;background:#F8FAFC;color:#0F172A;border:1px solid #E2E8F0;font-variant-numeric:tabular-nums}
  .v8-tf-val.hi{background:#DCFCE7;color:#14532D;border-color:#86EFAC}
  .v8-tf-val.md{background:#EFF6FF;color:#1E3A8A;border-color:#BFDBFE}
  .v8-tf-val.zero{background:#F8FAFC;color:#64748B;font:700 .74rem var(--fonte,Inter,sans-serif);border-style:dashed}
  .v8-tf-dt{display:inline-block;text-align:right;font-size:.74rem;color:#64748B;white-space:nowrap}.v8-tf-dt b{color:#334155;font-weight:700}
  .v8-tf-tab tbody td:last-child{text-align:right}
  @media (max-width:820px){.v8-jgs,.v8-cls,.v8-pz,.v8-tf-kpis{grid-template-columns:1fr 1fr}}
  `;
  document.head.appendChild(css);
})();
