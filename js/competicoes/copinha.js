/* =====================================================================
   FootVR · v3.14 · COPINHA SIMULADA (Copa São Paulo de Futebol Júnior)
   - Todo ano, 2 a 25 de janeiro: 128 clubes Sub-20 em 32 grupos de 4 (dois primeiros avançam),
     32-avos, 16-avos, oitavas, quartas, semifinal e final (25/01). Mata-mata sem prorrogação: pênaltis.
   - Força de cada clube vem do tamanho do clube; a do seu clube soma o nível da sua base.
   - Seus garotos (base que ainda não subiu) marcam gols; outros clubes têm artilheiros gerados.
   - Jogador que já está no elenco profissional sai da lista da base (ex.: Riquelme Felipe).
   ===================================================================== */
(function(){
  'use strict';
  const D = (y, m, d) => [y, m - 1, d];
  const dataJogo = x => new Date(x.data[0], x.data[1], x.data[2]);
  const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const pickL = l => l[Math.floor(Math.random() * l.length)];
  const norm = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
  const R = v => (typeof dinheiro === 'function' ? dinheiro(v) : v);
  const SEDES = ['Taubaté', 'Jundiaí', 'Barueri', 'Santos', 'Ribeirão Preto', 'Campinas', 'Sorocaba', 'Bragança Paulista', 'São José dos Campos', 'Araraquara', 'Mogi Mirim', 'Itu', 'Franca', 'Presidente Prudente', 'Bauru', 'Piracicaba'];
  const EXTRAS = ['Ibrachina', 'Desportivo Brasil', 'Audax-SP', 'Primavera-SP', 'Atlético Guaratinguetá', 'União São João', 'EC São Bernardo', 'Taubaté', 'Rio Branco-SP', 'Nacional-SP', 'Juventus-SP', 'Oeste', 'Linense', 'XV de Piracicaba', 'Comercial-SP', 'Velo Clube', 'Batatais', 'Grêmio Prudente', 'Real Brasília', 'Gama', 'Rio Branco-AC', 'Galvez', 'Porto Velho', 'Cuiabá Sub-20', 'Capital-DF', 'Tocantinópolis', 'Imperatriz', 'Sergipe', 'Fluminense-PI', 'Atlético-AC'];
  const CORES = ['#1D4ED8', '#B91C1C', '#0F766E', '#7C3AED', '#C2410C', '#0369A1', '#15803D', '#111827'];
  const FASES = [['g', 'Fase de grupos'], ['r32', '32-avos'], ['r16', '16-avos'], ['r8', 'Oitavas'], ['qf', 'Quartas'], ['sf', 'Semifinal'], ['fin', 'Final']];
  const DATAS = { g: [D(0, 1, 3), D(0, 1, 6), D(0, 1, 9)], r32: D(0, 1, 12), r16: D(0, 1, 15), r8: D(0, 1, 18), qf: D(0, 1, 20), sf: D(0, 1, 22), fin: D(0, 1, 25) };
  const dt = (ano, d, extra = 0) => [ano, d[1], d[2] + extra];

  function estado(){ if (!S.copinha || S.copinha.v !== 1) S.copinha = { v: 1, ed: {} }; return S.copinha; }
  const meuK = () => { const m = meu(); return m ? 'r' + m.id : ''; };

  // garotos da base que ainda não estão no profissional
  function limparBase(){
    try {
      const m = meu(); if (!m || !S.base || !Array.isArray(S.base.garotos)) return;
      const pro = new Set(m.players.map(p => norm(p.name)));
      S.base.garotos = S.base.garotos.filter(g => !pro.has(norm(g.name)));
    } catch (e) {}
  }
  function meusGarotos(){
    try { if (!S.base && typeof garantirEstado8Impl === 'function') garantirEstado8Impl(); if (S.base && (!S.base.garotos || !S.base.garotos.length) && typeof inicializarBaseRealClube === 'function') inicializarBaseRealClube(); } catch (e) {}
    limparBase();
    const l = [];
    ((S.base && S.base.garotos) || []).forEach(g => l.push({ id: String(g.id), name: g.name, pos: g.pos, age: g.age, ovr: g.ovr, pot: g.pot, src: 'garotos' }));
    (S.base23 || []).forEach(g => { if (!l.some(x => norm(x.name) === norm(g.name))) l.push({ id: String(g.id), name: g.name, pos: g.pos, age: g.age, ovr: g.ovr, pot: g.pot, src: 'base23' }); });
    return l;
  }

  function criar(ano){
    const m = meu();
    const br = S.teams.filter(t => ['A', 'B', 'C', 'L'].includes(t.div) || t.id === S.user);
    const vistos = new Set(), lista = [];
    br.sort((a, b) => (b.id === S.user) - (a.id === S.user) || b.base - a.base).forEach(t => { const k = norm(t.name); if (vistos.has(k) || lista.length >= 128) return; vistos.add(k); lista.push({ k: 'r' + t.id, nome: t.name, c1: t.c1, base: t.base, real: t.id }); });
    EXTRAS.forEach(n => { if (lista.length < 128 && !vistos.has(norm(n))) { vistos.add(norm(n)); lista.push({ k: 'v' + norm(n).replace(/\W/g, ''), nome: n, c1: pickL(CORES), base: rnd(48, 56) }); } });
    let i = 0; while (lista.length < 128) lista.push({ k: 'vx' + (i++), nome: 'Seleção Sub-20 ' + i, c1: '#64748b', base: 48 });
    const clubes = {};
    lista.forEach(c => {
      let forca = 52 + (c.base - 60) * .55 + rnd(-3, 3);
      if (c.real === S.user) forca = 52 + (m.base - 60) * .55 + ((S.nivelBase || 1) - 2) * 2.5 + 2;
      clubes[c.k] = { nome: c.nome, c1: c.c1 || '#334155', real: c.real != null ? c.real : null, forca: Math.round(forca * 10) / 10, art: [] };
    });
    // potes por força → 32 grupos de 4
    const ord = lista.slice().sort((a, b) => clubes[b.k].forca - clubes[a.k].forca).map(c => c.k);
    const potes = [0, 1, 2, 3].map(p => ord.slice(p * 32, p * 32 + 32).sort(() => Math.random() - .5));
    const grupos = {};
    for (let g = 0; g < 32; g++) grupos[g + 1] = potes.map(p => p[g]);
    const t = { ano, clubes, grupos, sedes: {}, jogos: [], art: {}, avisos: {}, campeao: null };
    Object.keys(grupos).forEach(g => { t.sedes[g] = SEDES[(g - 1) % SEDES.length]; });
    const PARES = [[[0, 1], [2, 3]], [[0, 2], [1, 3]], [[0, 3], [1, 2]]];
    Object.entries(grupos).forEach(([g, ks]) => PARES.forEach((r, ri) => r.forEach(([a, b]) => t.jogos.push({ fase: 'g', grupo: +g, a: ks[a], b: ks[b], data: dt(ano, DATAS.g[ri], (+g) % 2) }))));
    return t;
  }

  function poisson(l){ const L = Math.exp(-l); let k = 0, p = 1; do { k++; p *= Math.random(); } while (p > L); return k - 1; }
  function artilheiros(t, k){
    const c = t.clubes[k];
    if (c.real === S.user) {
      const g = meusGarotos().filter(x => !/GOL/.test(x.pos || ''));
      if (g.length) return g.map(x => ({ id: 'meu_' + x.id, nome: x.name, peso: /ATA|PONTA|CA|PE|PD|SA/.test(x.pos) ? 5 : /MEI|MC|VOL/.test(x.pos) ? 2.5 : 1 }));
    }
    if (!c.art.length) {
      const N = typeof NOMES !== 'undefined' ? NOMES : ['Gabriel', 'Lucas', 'Pedro'], SN = typeof SOBRENOMES !== 'undefined' ? SOBRENOMES : ['Silva', 'Souza'];
      for (let i = 0; i < 6; i++) c.art.push({ id: k + '_' + i, nome: pickL(N) + ' ' + pickL(SN), peso: [5, 4, 3, 2, 1.5, 1][i] });
    }
    return c.art;
  }
  function marcar(t, k, gols){
    const l = artilheiros(t, k), tot = l.reduce((s, x) => s + x.peso, 0);
    for (let i = 0; i < gols; i++) { let r = Math.random() * tot; for (const x of l) { r -= x.peso; if (r <= 0) { const a = t.art[x.id] || (t.art[x.id] = { nome: x.nome, k, g: 0 }); a.g++; break; } } }
  }
  function jogar(t, x){
    const d = t.clubes[x.a].forca - t.clubes[x.b].forca;
    const la = Math.max(.35, Math.min(3, 1.3 * Math.exp(d / 15))), lb = Math.max(.35, Math.min(3, 1.3 * Math.exp(-d / 15)));
    x.ga = poisson(la); x.gb = poisson(lb);
    if (x.fase !== 'g' && x.ga === x.gb) { let pa = 0, pb = 0; for (let i = 0; i < 5; i++) { if (Math.random() < .75 + d / 300) pa++; if (Math.random() < .75 - d / 300) pb++; } while (pa === pb) { if (Math.random() < .72) pa++; if (Math.random() < .72) pb++; } x.pen = [pa, pb]; }
    marcar(t, x.a, x.ga); marcar(t, x.b, x.gb);
    const k = meuK();
    if (x.a === k || x.b === k) {
      const casa = x.a === k, gp = casa ? x.ga : x.gb, gc = casa ? x.gb : x.ga, adv = t.clubes[casa ? x.b : x.a].nome;
      const fase = (FASES.find(f => f[0] === x.fase) || [])[1];
      const ganhou = x.pen ? (casa ? x.pen[0] > x.pen[1] : x.pen[1] > x.pen[0]) : gp > gc;
      if (x.fase !== 'g' && !ganhou) avisar(t, 'elim', `🏆 Copinha: o Sub-20 caiu nas ${fase.toLowerCase()}`, `${meu().name} ${gp} x ${gc} ${adv}${x.pen ? ` (pênaltis ${casa ? x.pen[0] : x.pen[1]} x ${casa ? x.pen[1] : x.pen[0]})` : ''}. Os garotos voltam para a base.`);
    }
  }
  const venc = x => x.pen ? (x.pen[0] > x.pen[1] ? x.a : x.b) : (x.ga > x.gb ? x.a : x.b);
  function tabela(t, g){
    const L = {}; t.grupos[g].forEach(k => L[k] = { k, j: 0, v: 0, e: 0, d: 0, gp: 0, gc: 0, pts: 0 });
    t.jogos.filter(x => x.fase === 'g' && x.grupo === +g && x.ga != null).forEach(x => {
      const A = L[x.a], B = L[x.b]; A.j++; B.j++; A.gp += x.ga; A.gc += x.gb; B.gp += x.gb; B.gc += x.ga;
      if (x.ga > x.gb) { A.v++; A.pts += 3; B.d++; } else if (x.ga < x.gb) { B.v++; B.pts += 3; A.d++; } else { A.e++; B.e++; A.pts++; B.pts++; }
    });
    return Object.values(L).sort((a, b) => b.pts - a.pts || (b.gp - b.gc) - (a.gp - a.gc) || b.gp - a.gp || t.clubes[b.k].forca - t.clubes[a.k].forca);
  }
  function avisar(t, ch, titulo, texto){ if (t.avisos[ch]) return; t.avisos[ch] = 1; try { if (typeof inbox === 'function') inbox('not', titulo, texto); } catch (e) {} }
  function avancar(t){
    const fase = f => t.jogos.filter(x => x.fase === f), ok = f => fase(f).length && fase(f).every(x => x.ga != null);
    if (ok('g') && !fase('r32').length) {
      const tb = {}; Object.keys(t.grupos).forEach(g => tb[g] = tabela(t, g));
      for (let i = 0; i < 32; i++) { const g = i + 1, par = (i % 2 ? i - 1 : i + 1) + 1; t.jogos.push({ fase: 'r32', chave: i, a: tb[g][0].k, b: tb[par][1].k, data: dt(t.ano, DATAS.r32, i % 2) }); }
      const k = meuK(), g = Object.keys(t.grupos).find(gg => t.grupos[gg].includes(k));
      if (g) { const pos = tb[g].findIndex(l => l.k === k) + 1; avisar(t, 'grupos', `🏆 Copinha: ${pos <= 2 ? 'Sub-20 classificado' : 'Sub-20 eliminado'} no Grupo ${g}`, `${meu().name} terminou em ${pos}º no grupo (sede ${t.sedes[g]}).`); }
      return true;
    }
    const seq = ['r32', 'r16', 'r8', 'qf', 'sf', 'fin'];
    for (let i = 0; i < seq.length - 1; i++) {
      const f = seq[i], prox = seq[i + 1];
      if (ok(f) && !fase(prox).length) {
        const w = fase(f).sort((a, b) => a.chave - b.chave).map(venc);
        for (let j = 0; j < w.length / 2; j++) t.jogos.push({ fase: prox, chave: j, a: w[2 * j], b: w[2 * j + 1], data: dt(t.ano, DATAS[prox], prox === 'fin' ? 0 : j % 2) });
        return true;
      }
    }
    if (ok('fin') && !t.campeao) {
      const f = fase('fin')[0]; t.campeao = venc(f); t.vice = t.campeao === f.a ? f.b : f.a;
      const art = Object.values(t.art).sort((a, b) => b.g - a.g)[0];
      const meu1 = t.campeao === meuK();
      avisar(t, 'fim', meu1 ? `🏆 O Sub-20 do ${meu().name} é campeão da Copinha!` : `🏆 ${t.clubes[t.campeao].nome} é campeão da Copinha ${t.ano}`, `Final no Pacaembu: ${t.clubes[f.a].nome} ${f.ga} x ${f.gb} ${t.clubes[f.b].nome}${f.pen ? ` (pênaltis ${f.pen[0]} x ${f.pen[1]})` : ''}.${art ? ` Artilheiro: ${art.nome} (${t.clubes[art.k].nome}), ${art.g} gols.` : ''}`);
      if (meu1) { try { S.torcida = Math.min(100, (S.torcida || 60) + 3); } catch (e) {} }
    }
    return false;
  }
  function processar(){
    if (!S || !S.teams || !S.calendario || typeof dataDia !== 'function') return;
    const hoje = dataDia(Math.min(S.dia, S.calendario.length - 1)), ano = hoje.getFullYear();
    const E = estado();
    if (!E.ed[ano]) E.ed[ano] = criar(ano);
    const t = E.ed[ano]; if (t.campeao) return;
    let g = 0, mudou = true;
    while (mudou && g++ < 12) {
      mudou = false;
      t.jogos.filter(x => x.ga == null && dataJogo(x) <= hoje).sort((a, b) => dataJogo(a) - dataJogo(b)).forEach(x => { jogar(t, x); mudou = true; });
      if (avancar(t)) mudou = true;
    }
  }

  /* ---------------- tela ---------------- */
  const sig = c => (c.nome || '?').replace(/[^A-Za-zÀ-ú ]/g, '').slice(0, 3).toUpperCase();
  // v3.82: o escudo carrega o clube, para abrir o elenco ao clicar
  function esc2(t, k, s = 26){ const h = esc2b(t, k, s); return h ? `<span class="cq-k" data-cq-elenco="${k}" title="Ver elenco">${h}</span>` : ''; }
  function esc2b(t, k, s = 26){
    const c = t.clubes[k]; if (!c) return '';
    if (c.real != null && typeof crest === 'function') { const tm = S.teams.find(x => x.id === c.real); if (tm) try { return crest(tm, s); } catch (e) {} }
    return `<span class="cq-esc" style="background:${c.c1};width:${s}px;height:${s}px">${sig(c)}</span>`;
  }
  const nomeC = (t, k) => `<span class="${k === meuK() ? 'cq-meu' : ''}">${esc(t.clubes[k] ? t.clubes[k].nome : k)}</span>`;
  const dd = x => `${String(x.data[2]).padStart(2, '0')}/${String(x.data[1] + 1).padStart(2, '0')}`;
  const NOMEF = Object.fromEntries(FASES);
  function linhaJogo(t, x){
    return `<div class="cq-jogo"><span class="cq-f">${x.fase === 'g' ? 'Grupo' : NOMEF[x.fase]}</span><span class="cq-a">${nomeC(t, x.a)} ${esc2(t, x.a, 22)}</span><span class="cq-pl ${x.ga == null ? 'pend' : ''}">${x.ga == null ? dd(x) : `${x.ga}-${x.gb}`}</span><span class="cq-b">${esc2(t, x.b, 22)} ${nomeC(t, x.b)}</span>${x.pen ? `<small>pên. ${x.pen[0]}-${x.pen[1]}</small>` : ''}</div>`;
  }
  function caminho(t, x, k){
    const casa = x.a === k, adv = casa ? x.b : x.a;
    let res = '', cls = 'pend';
    if (x.ga != null) { const gp = casa ? x.ga : x.gb, gc = casa ? x.gb : x.ga; const w = venc(x); cls = x.fase === 'g' && gp === gc ? 'e' : w === k ? 'v' : 'd'; res = `${gp}-${gc}${x.pen ? ` <small>(pên. ${casa ? x.pen[0] : x.pen[1]}-${casa ? x.pen[1] : x.pen[0]})</small>` : ''}`; }
    else res = dd(x);
    return `<div class="cq-cam"><span class="cq-f">${x.fase === 'g' ? 'Grupo' : NOMEF[x.fase]}</span>${esc2(t, adv, 22)}<span class="cq-adv">${casa ? '' : '@ '}${esc(t.clubes[adv].nome)}</span><b class="cq-res ${cls}">${res}</b></div>`;
  }
  function confronto(t, x){
    const w = x.ga != null ? venc(x) : null, k = meuK();
    const l = kk => `<div class="${w === kk ? 'v' : w ? 'x' : ''}">${esc2(t, kk, 18)}<span>${esc(t.clubes[kk].nome)}</span><em>${x.ga != null ? (kk === x.a ? x.ga : x.gb) : ''}</em></div>`;
    return `<div class="cq-cf ${x.a === k || x.b === k ? 'meuc' : ''}">${l(x.a)}${l(x.b)}${x.pen ? `<small>pên. ${x.pen[0]}-${x.pen[1]}</small>` : x.ga == null ? `<small>${dd(x)}</small>` : ''}</div>`;
  }
  const ui4 = { fase: null };
  function telaCopinhaNova(){
    processar();
    const E = estado(), hoje = dataDia(Math.min(S.dia, S.calendario.length - 1));
    const t = E.ed[hoje.getFullYear()]; if (!t) return '<p class="vazio">A Copinha começa em janeiro.</p>';
    const m = meu(), k = meuK();
    const prox = t.jogos.filter(x => x.ga == null).sort((a, b) => dataJogo(a) - dataJogo(b));
    const faseAtual = t.campeao ? 'Encerrada' : prox[0] ? (prox[0].fase === 'g' ? 'Fase de grupos' : NOMEF[prox[0].fase]) + ' · ' + dd(prox[0]) : '';
    const meus = t.jogos.filter(x => x.a === k || x.b === k).sort((a, b) => dataJogo(a) - dataJogo(b));
    const proxMeu = meus.find(x => x.ga == null);
    const g = Object.keys(t.grupos).find(gg => t.grupos[gg].includes(k));
    const tb = g ? tabela(t, g) : [];
    const vivo = proxMeu || (t.campeao === k);
    const vitorias = meus.filter(x => x.ga != null && venc(x) === k && !(x.fase === 'g' && x.ga === x.gb)).length;
    const ultimo = meus.filter(x => x.ga != null).pop();
    const eliminado = !proxMeu && t.campeao !== k && (!ultimo || (ultimo.fase !== 'g' ? venc(ultimo) !== k : !t.jogos.some(x => x.fase === 'r32' && (x.a === k || x.b === k)) && t.jogos.some(x => x.fase === 'r32')));
    const aguardando = !proxMeu && !eliminado && t.campeao !== k;
    const seq = ['g', 'r32', 'r16', 'r8', 'qf', 'sf', 'fin'];
    const proxFase = ultimo ? NOMEF[seq[Math.min(seq.length - 1, seq.indexOf(ultimo.fase) + 1)]] : '';
    const statusMeu = t.campeao === k ? '🏆 Campeão da Copinha!' : proxMeu ? `${NOMEF[proxMeu.fase] || 'Grupo'} · ${dd(proxMeu)}` : aguardando ? `Classificado · aguarda o adversário das ${proxFase.toLowerCase()}` : 'Eliminado';
    // mata-mata: fase escolhida ou a mais avançada já montada
    const montadas = ['r32', 'r16', 'r8', 'qf', 'sf', 'fin'].filter(f => t.jogos.some(x => x.fase === f));
    const fSel = ui4.fase && montadas.includes(ui4.fase) ? ui4.fase : (montadas.includes('r8') ? montadas[Math.max(montadas.indexOf('r8'), montadas.length - 3)] : montadas[montadas.length - 1]);
    const iSel = montadas.indexOf(fSel), colunas = montadas.slice(Math.max(0, iSel), iSel + 3);
    const art = Object.entries(t.art).sort((a, b) => b[1].g - a[1].g).slice(0, 8);
    const garotos = meusGarotos();
    const golsDe = id => (t.art['meu_' + id] || { g: 0 }).g;
    const jogosMeu = meus.filter(x => x.ga != null).length;
    const outro = proxMeu ? (proxMeu.a === k ? proxMeu.b : proxMeu.a) : null;
    return `<div class="cq">
      <section class="cq-hero">
        <div class="cq-hl"><span class="cq-trof">🏆</span><div><span>${esc(faseAtual)}</span><b>COPINHA ${t.ano}</b><em>Copa São Paulo de Futebol Júnior · 128 clubes Sub-20 · final em 25/01, aniversário de São Paulo</em></div></div>
        <div class="cq-meubox"><small>${esc(m.name)} Sub-20</small>
          ${outro ? `<div class="cq-vs">${esc2(t, k, 26)} ${esc(m.name)} <span>x</span> ${esc2(t, outro, 26)} ${esc(t.clubes[outro].nome)}</div>` : `<div class="cq-vs">${esc2(t, k, 26)} ${t.campeao === k ? 'Campeão!' : aguardando ? 'Vivo na Copinha' : eliminado ? 'Fora da Copinha' : 'Campanha encerrada'}</div>`}
          <div class="cq-st">${statusMeu}${g ? ` · Grupo ${g}` : ''} · ${jogosMeu} jogo${jogosMeu === 1 ? '' : 's'}, ${vitorias} vitória${vitorias === 1 ? '' : 's'}</div>
          ${t.campeao ? `<div class="cq-st">Campeão: <b>${esc(t.clubes[t.campeao].nome)}</b> · vice: ${esc(t.clubes[t.vice].nome)}</div>` : ''}</div>
      </section>
      <div class="cq-grid">
        <section class="card cq-card">${g ? `<h4>Grupo ${g} · sede ${esc(t.sedes[g])}</h4>
          <div class="cq-tl cab"><em>#</em><span></span><b>Clube</b><em>J</em><em>SG</em><em>P</em></div>
          ${tb.map((l, i) => `<div class="cq-tl ${i < 2 ? 'cls' : ''} ${l.k === k ? 'eu' : ''}"><em>${i + 1}</em>${esc2(t, l.k, 24)}<b>${esc(t.clubes[l.k].nome)}</b><em>${l.j}</em><em>${l.gp - l.gc > 0 ? '+' : ''}${l.gp - l.gc}</em><em class="p">${l.pts}</em></div>`).join('')}` : '<h4>Seu clube</h4><p class="vazio">Fora desta edição.</p>'}
          <h4 style="margin-top:16px">Caminho do ${esc(m.name)}</h4>${meus.map(x => caminho(t, x, k)).join('') || '<p class="vazio">Sem jogos.</p>'}
        </section>
        <section class="card cq-card"><div class="cq-mmtop"><h4>Mata-mata</h4>${montadas.length ? `<div class="cq-fases">${montadas.map(f => `<button type="button" class="${f === fSel ? 'on' : colunas.includes(f) ? 'vis' : ''}" data-cq-fase="${f}">${NOMEF[f]}</button>`).join('')}</div>` : ''}</div>
          ${montadas.length ? `<div class="cq-chave" style="grid-template-columns:repeat(${colunas.length},1fr)">${colunas.map(f => `<div class="cq-col"><div class="cq-ct">${NOMEF[f]}${f === 'fin' ? ' · Pacaembu' : ''}</div>${t.jogos.filter(x => x.fase === f).sort((a, b) => a.chave - b.chave).map(x => confronto(t, x)).join('')}</div>`).join('')}</div>`
            : `<p class="vazio">O mata-mata começa depois da fase de grupos (32 grupos, ${t.jogos.filter(x => x.fase === 'g' && x.ga != null).length} de 192 jogos disputados).</p>`}
        </section>
        <section class="card cq-card"><h4>Artilharia</h4>
          ${art.map(([id, a]) => `<div class="cq-art">${esc2(t, a.k, 24)}<div><b class="${a.k === k ? 'cq-meu' : ''}">${esc(a.nome)}</b> <small>${esc(t.clubes[a.k].nome)}</small></div><em>${a.g} gol${a.g > 1 ? 's' : ''}</em></div>`).join('') || '<p class="vazio">Sem gols ainda.</p>'}
          <h4 style="margin-top:16px">Seus garotos na Copinha</h4>
          ${garotos.slice().sort((a, b) => (ordPosCopinha(a.pos) - ordPosCopinha(b.pos)) || ((b.ovr || 0) - (a.ovr || 0)) || ((b.pot || 0) - (a.pot || 0))).slice(0, 12).map(x => `<div class="cq-gar"><div class="cq-n"><b>${esc(x.name)}</b><small>${esc(x.pos || '')} · ${x.age} anos · ${golsDe(x.id)} gol${golsDe(x.id) === 1 ? '' : 's'}</small></div><span class="cq-pot">POT ${x.pot || '?'}</span>${x.src === 'garotos' ? `<button type="button" class="btn peq cta" data-cq-promover="${esc(x.id)}">Promover</button>` : ''}</div>`).join('') || '<p class="vazio">Nenhum garoto na base. Mande observar talentos em Clube › Estrutura.</p>'}
          <p class="cq-nota">Só aparecem garotos que ainda estão na base.</p>
        </section>
      </div>
      <section class="card cq-card" style="margin-top:16px">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:12px">
          <h4 style="margin:0">📋 Todos os 32 Grupos da Copinha ${t.ano} (128 clubes)</h4>
          <span style="font-size:.76rem;color:var(--tx3)">Clique no escudo de qualquer time para ver o elenco Sub-20</span>
        </div>
        <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(235px,1fr));gap:12px">
          ${Object.keys(t.grupos).sort((a, b) => +a - +b).map(gn => {
            const tbg = tabela(t, gn);
            return `<div style="background:var(--sf2,#f8fafc);border:1px solid ${gn === g ? '#16a34a' : 'var(--bd,#e2e8f0)'};border-radius:10px;padding:10px">
              <div style="display:flex;justify-content:space-between;font-size:.75rem;font-weight:800;margin-bottom:6px;color:var(--ink,#0f172a)"><span>Grupo ${gn}</span><span style="color:var(--tx3,#64748b)">${esc(t.sedes[gn] || '')}</span></div>
              ${tbg.map((l, idx) => `<div style="display:flex;align-items:center;gap:6px;font-size:.76rem;padding:3px 0;${idx < 2 ? 'font-weight:700' : ''}${l.k === k ? ';color:#15803d' : ''}">
                <span style="width:14px;color:var(--tx3)">${idx + 1}</span>
                ${esc2(t, l.k, 18)}
                <span style="flex:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(t.clubes[l.k].nome)}</span>
                <span style="color:var(--tx3)">${l.j}j</span>
                <b style="min-width:18px;text-align:right">${l.pts}</b>
              </div>`).join('')}
            </div>`;
          }).join('')}
        </div>
      </section>
    </div>`;
  }
  window.telaCopinha = telaCopinhaNova;
  try { telaCopinha = telaCopinhaNova; } catch (e) {}
  window.FOOTVR_COPINHA = { processar, estado };

  /* ---------- v3.82: elencos Sub-20 da Copinha ---------- */
  const POS23 = ['GOL', 'GOL', 'GOL', 'LD', 'LD', 'LE', 'LE', 'ZAG', 'ZAG', 'ZAG', 'ZAG', 'VOL', 'VOL', 'MC', 'MC', 'MEI', 'MEI', 'PE', 'PE', 'PD', 'PD', 'CA', 'CA'];
  const POS_ART = ['CA', 'CA', 'PE', 'PD', 'MEI', 'MEI'];
  function semente(str){ let h = 2166136261; for (const ch of str) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); } return () => { h = Math.imul(h ^ (h >>> 15), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); h ^= h >>> 16; return (h >>> 0) / 4294967296; }; }
  const ORDEM_POS = { GOL: 0, ZAG: 1, LD: 2, LE: 3, LAT: 4, VOL: 5, MC: 6, MEI: 7, MD: 8, ME: 9, PE: 10, PD: 11, SA: 12, CA: 13, ATA: 14 };
  const COR_POS = {
    GOL: '#d97706', ZAG: '#2563eb', LD: '#0284c7', LE: '#0891b2', LAT: '#0ea5e9',
    VOL: '#059669', MC: '#16a34a', MEI: '#7c3aed', MD: '#6366f1', ME: '#9333ea',
    PE: '#e11d48', PD: '#ec4899', SA: '#ea580c', CA: '#dc2626', ATA: '#b91c1c'
  };
  function ordPosCopinha(pos) {
    const k = String(pos || '').trim().toUpperCase();
    return ORDEM_POS[k] !== undefined ? ORDEM_POS[k] : 99;
  }
  function elencoDe(t, k){
    const c = t.clubes[k]; if (!c) return [];
    if (c.real === S.user) {
      return meusGarotos()
        .map(x => ({ id: 'meu_' + x.id, nome: x.name, pos: x.pd || x.pos || '', idade: x.age, ovr: x.ovr, pot: x.pot }))
        .sort((a, b) => (ordPosCopinha(a.pos) - ordPosCopinha(b.pos)) || ((b.ovr || 0) - (a.ovr || 0)) || ((b.pot || 0) - (a.pot || 0)));
    }
    if (Array.isArray(c.elenco) && c.elenco.length) {
      return c.elenco.slice().sort((a, b) => (ordPosCopinha(a.pos) - ordPosCopinha(b.pos)) || ((b.ovr || 0) - (a.ovr || 0)) || ((b.pot || 0) - (a.pot || 0)));
    }
    artilheiros(t, k);
    const r = semente(k + ':' + t.ano), ri = (a, b) => a + Math.floor(r() * (b - a + 1)), pk = l => l[Math.floor(r() * l.length)];
    const N = typeof NOMES !== 'undefined' ? NOMES : ['Gabriel', 'Lucas', 'Pedro'], SN = typeof SOBRENOMES !== 'undefined' ? SOBRENOMES : ['Silva', 'Souza'];
    const base = c.forca || 52, usados = new Set(), lista = [];
    const restante = POS23.slice();
    (c.art || []).slice(0, 6).forEach((a, i) => { const pos = POS_ART[i]; restante.splice(restante.indexOf(pos), 1); usados.add(a.nome); lista.push({ id: a.id, nome: a.nome, pos, art: 6 - i }); });
    restante.forEach((pos, i) => { let n; do { n = pk(N) + ' ' + pk(SN); } while (usados.has(n)); usados.add(n); lista.push({ id: k + '_e' + i, nome: n, pos }); });
    lista.forEach(p => { p.idade = pk([16, 17, 17, 18, 18, 18, 19, 19, 19, 20]); const o = Math.round(base + (p.art ? ri(2, 5) + p.art : ri(-6, 5)) + (p.idade - 18) * 1.5); delete p.art; p.ovr = Math.max(40, Math.min(78, o)); p.pot = Math.min(92, p.ovr + ri(5, 20)); });
    lista.sort((a, b) => (ordPosCopinha(a.pos) - ordPosCopinha(b.pos)) || b.ovr - a.ovr);
    c.elenco = lista;
    return lista;
  }
  function abrirElenco(k){
    const E = estado(), hoje = dataDia(Math.min(S.dia, S.calendario.length - 1)), t = E.ed[hoje.getFullYear()]; if (!t || !t.clubes[k]) return;
    const c = t.clubes[k], l = elencoDe(t, k), meusJ = t.jogos.filter(x => x.ga != null && (x.a === k || x.b === k));
    const v = meusJ.filter(x => venc(x) === k && !(x.fase === 'g' && x.ga === x.gb)).length, e = meusJ.filter(x => x.fase === 'g' && x.ga === x.gb).length;
    const gols = id => (t.art[id] || { g: 0 }).g;
    const media = l.length ? Math.round(l.reduce((s, p) => s + (p.ovr || 0), 0) / l.length) : 0;
    const cor = p => COR_POS[String(p.pos || '').trim().toUpperCase()] || '#475569';
    let box = document.getElementById('cq-elenco'); if (box) box.remove();
    box = document.createElement('div'); box.id = 'cq-elenco'; box.className = 'cq-el-fundo';
    box.innerHTML = `<div class="cq-el" role="dialog" aria-label="Elenco Sub-20">
      <div class="cq-el-top" style="--c:${c.c1}">${esc2b(t, k, 46)}<div><small>COPINHA ${t.ano} · ELENCO SUB-20</small><b>${esc(c.nome)}</b><span>${meusJ.length} jogos · ${v}V ${e}E ${meusJ.length - v - e}D · força média ${media}</span></div><button type="button" class="cq-el-x" data-cq-el-x="1">✕</button></div>
      <div class="cq-el-cab"><span>Pos</span><span>Jogador</span><span>Idade</span><span>Força</span><span>Pot.</span><span>Gols</span></div>
      <div class="cq-el-lista">${l.map(p => `<div class="cq-el-l"><span class="cq-el-pos" style="background:${cor(p)}">${esc(p.pos || '')}</span><b>${esc(p.nome)}</b><span>${p.idade || '?'}</span><span class="cq-el-o">${p.ovr || '?'}</span><span class="cq-el-p">${p.pot || '?'}</span><span>${gols(p.id) ? '⚽ ' + gols(p.id) : '—'}</span></div>`).join('') || '<p class="vazio" style="padding:14px">Sem jogadores cadastrados.</p>'}</div>
      ${c.real === S.user ? '<p class="cq-el-nota">Seus garotos da base que ainda não subiram ao profissional.</p>' : ''}
    </div>`;
    document.body.appendChild(box);
  }
  document.addEventListener('click', e => {
    if (!e.target.closest) return;
    if (e.target.closest('[data-cq-el-x]') || e.target.id === 'cq-elenco') { const b = document.getElementById('cq-elenco'); if (b) b.remove(); return; }
    if (e.target.closest('#cq-elenco')) return;
    if (!e.target.closest('.cq')) return;
    let el = e.target.closest('[data-cq-elenco]');
    if (!el) { const row = e.target.closest('.cq-tl:not(.cab), .cq-art, .cq-cf > div, .cq-cam'); if (row) el = row.querySelector('[data-cq-elenco]'); }
    if (el) { e.stopPropagation(); abrirElenco(el.dataset.cqElenco); }
  }, true);
  document.addEventListener('keydown', e => { if (e.key === 'Escape') { const b = document.getElementById('cq-elenco'); if (b) { b.remove(); e.stopPropagation(); } } }, true);

  document.addEventListener('click', e => {
    const f = e.target.closest && e.target.closest('[data-cq-fase]');
    if (f) { ui4.fase = f.dataset.cqFase; render(); return; }
    const p = e.target.closest && e.target.closest('[data-cq-promover]');
    if (p && typeof window.subirGarotoParaProfissional === 'function') { window.subirGarotoParaProfissional(p.dataset.cqPromover); render(); }
  });
  // processa a Copinha ao avançar os dias
  if (typeof render === 'function') { const _r = render; render = function(){ try { if (S && S.teams && S.calendario) { limparBase(); processar(); } } catch (e) {} return _r.apply(this, arguments); }; }

  const css = document.createElement('style');
  css.textContent = `
  .cq{display:flex;flex-direction:column;gap:16px}
  .cq-k{display:inline-flex;cursor:pointer}.cq-tl:not(.cab),.cq-art,.cq-cf>div,.cq-cam{cursor:pointer}.cq-tl:not(.cab):hover b,.cq-art:hover b,.cq-cf>div:hover span,.cq-cam:hover .cq-adv{text-decoration:underline}
  .cq-el-fundo{position:fixed;inset:0;z-index:100000;background:rgba(15,23,42,.6);display:grid;place-items:center;padding:20px}
  .cq-el{width:min(640px,96vw);max-height:88vh;display:flex;flex-direction:column;background:#fff;border-radius:18px;overflow:hidden;color:#0F172A;box-shadow:0 30px 70px rgba(0,0,0,.4)}
  .cq-el-top{display:flex;align-items:center;gap:14px;padding:16px 18px;color:#fff;background:radial-gradient(400px 160px at 0% 50%,var(--c),transparent 75%),#0B1220}
  .cq-el-top>div{flex:1;min-width:0}.cq-el-top small{display:block;font:800 11px sans-serif;letter-spacing:.08em;color:#FDE68A}.cq-el-top b{display:block;font:900 22px sans-serif}.cq-el-top span{font:700 12.5px sans-serif;color:#CBD5E1}
  .cq-el-x{border:0;background:rgba(255,255,255,.15);color:#fff;width:34px;height:34px;border-radius:50%;font-weight:900;cursor:pointer}
  .cq-el-cab,.cq-el-l{display:grid;grid-template-columns:52px 1fr 52px 52px 52px 60px;align-items:center;gap:6px;padding:7px 18px}
  .cq-el-cab{font:800 11px sans-serif;text-transform:uppercase;color:#475569;background:#F8FAFC;border-bottom:1px solid #E5E7EB}
  .cq-el-lista{overflow-y:auto}.cq-el-l{border-bottom:1px solid #F1F5F9;font-size:13.5px}.cq-el-l b{font-weight:800;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .cq-el-pos{color:#fff;font:900 11px sans-serif;border-radius:6px;padding:3px 0;text-align:center}
  .cq-el-o{font-weight:900}.cq-el-p{color:#7C3AED;font-weight:800}.cq-el-nota{font-size:12.5px;color:#475569;font-weight:600;padding:8px 18px;margin:0}
  .cq-hero{border-radius:20px;color:#fff;padding:22px 24px;display:flex;justify-content:space-between;gap:18px;flex-wrap:wrap;align-items:center;
    background:radial-gradient(620px 260px at 0% 40%,rgba(234,179,8,.35),transparent 70%),linear-gradient(120deg,#1E1A0B,#0B0A06)}
  .cq-hl{display:flex;gap:16px;align-items:center;min-width:0}.cq-trof{font-size:2.6rem}
  .cq-hl span{font:800 .7rem var(--fonte,system-ui);letter-spacing:.12em;text-transform:uppercase;color:#FDE68A}
  .cq-hl b{display:block;font:900 1.7rem var(--fonte-titulo,var(--fonte,system-ui));letter-spacing:.01em;line-height:1.1}
  .cq-hl em{font-style:normal;font-size:.85rem;opacity:.85}
  .cq-meubox{background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.14);border-radius:14px;padding:12px 16px;min-width:270px}
  .cq-meubox small{display:block;font-size:.68rem;font-weight:800;letter-spacing:.08em;text-transform:uppercase;opacity:.7}
  .cq-vs{display:flex;align-items:center;gap:8px;margin-top:6px;font-weight:800;flex-wrap:wrap}.cq-vs span{opacity:.6}
  .cq-st{font-size:.78rem;opacity:.82;margin-top:6px}
  .cq-esc{border-radius:50%;display:inline-grid;place-items:center;font:900 .55rem var(--fonte,system-ui);color:#fff;flex-shrink:0;box-shadow:inset 0 0 0 2px rgba(255,255,255,.35)}
  .cq-grid{display:grid;grid-template-columns:1fr 1.45fr 1.1fr;gap:16px;align-items:start}
  @media(max-width:1100px){.cq-grid{grid-template-columns:1fr 1fr}.cq-grid > :nth-child(2){grid-column:1/-1;order:-1}}
  @media(max-width:700px){.cq-grid{grid-template-columns:1fr}}
  .cq-card h4{margin:0 0 10px;font:800 .72rem var(--fonte,system-ui);letter-spacing:.1em;text-transform:uppercase;color:var(--tx2,#475569)}
  .cq-tl{display:grid;grid-template-columns:20px 26px minmax(0,1fr) 26px 34px 28px;align-items:center;gap:6px;padding:7px 6px;border-radius:8px;font-size:.84rem}
  .cq-tl b{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .cq-tl.cab{font-size:.66rem;color:var(--tx3,#94a3b8);font-weight:800;text-transform:uppercase}
  .cq-tl em{font-style:normal;text-align:center;color:var(--tx2,#475569)}.cq-tl em.p{font-weight:900;color:var(--ink,#0f172a)}
  .cq-tl.cls{box-shadow:inset 3px 0 0 #16a34a}.cq-tl.eu{background:rgba(22,163,74,.08)}
  .cq-jogo{display:grid;grid-template-columns:58px minmax(0,1fr) 48px minmax(0,1fr);align-items:center;gap:6px;padding:7px 4px;border-bottom:1px dashed var(--bd,#e5e7eb);font-size:.82rem;position:relative}
  .cq-jogo:last-child{border-bottom:0}.cq-f{font-size:.64rem;color:var(--tx3,#94a3b8);font-weight:800;text-transform:uppercase}
  .cq-a{display:flex;justify-content:flex-end;align-items:center;gap:6px;font-weight:700;text-align:right;min-width:0}.cq-b{display:flex;align-items:center;gap:6px;font-weight:700;min-width:0}
  .cq-a span,.cq-b span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  .cq-pl{text-align:center;font:900 .92rem var(--fonte-num,system-ui);background:var(--sf3,#eef1f5);border-radius:8px;padding:2px 0}.cq-pl.pend{background:transparent;color:var(--tx3,#94a3b8);font:800 .74rem var(--fonte,system-ui)}
  .cq-jogo small{grid-column:3;text-align:center;font-size:.64rem;color:var(--tx3,#94a3b8);margin-top:-4px}
  .cq-meu{color:#16a34a !important;font-weight:900}
  .cq-cam{display:grid;grid-template-columns:58px 22px minmax(0,1fr) auto;align-items:center;gap:8px;padding:7px 4px;border-bottom:1px dashed var(--bd,#e5e7eb);font-size:.84rem}
  .cq-cam:last-child{border-bottom:0}.cq-adv{font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .cq-res{font:900 .84rem var(--fonte-num,system-ui);padding:2px 8px;border-radius:7px;white-space:nowrap}
  .cq-res.v{background:rgba(22,163,74,.12);color:#15803d}.cq-res.d{background:rgba(220,38,38,.1);color:#b91c1c}.cq-res.e{background:var(--sf3,#eef1f5);color:var(--tx2,#475569)}.cq-res.pend{color:var(--tx3,#94a3b8);font:800 .74rem var(--fonte,system-ui)}
  .cq-res small{font-size:.66rem;font-weight:700}
  .cq-mmtop{display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:8px}.cq-mmtop h4{margin:0}
  .cq-fases{display:flex;gap:4px;flex-wrap:wrap}
  .cq-fases button{border:1px solid var(--bd,#e5e7eb);background:var(--sf,#fff);border-radius:999px;padding:4px 10px;font:700 .72rem var(--fonte,system-ui);color:var(--tx2,#475569);cursor:pointer}
  .cq-fases button.on{background:var(--ink,#0f172a);color:#fff;border-color:var(--ink,#0f172a)}
  .cq-fases button.vis{background:#EEF2FF;color:#1E293B;border-color:#C7D2FE}
  .cq-chave{display:grid;gap:10px;align-items:stretch}
  .cq-col{display:flex;flex-direction:column;gap:8px;justify-content:space-around}
  .cq-ct{font:800 .64rem var(--fonte,system-ui);text-transform:uppercase;letter-spacing:.08em;color:var(--tx3,#94a3b8)}
  .cq-cf{border:1px solid var(--bd,#e5e7eb);border-radius:10px;background:var(--sf2,#f8fafc);padding:5px 8px;font-size:.76rem}
  .cq-cf div{display:flex;align-items:center;gap:6px;padding:2px 0;min-width:0}.cq-cf div span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  .cq-cf div em{margin-left:auto;font-style:normal;font-weight:900}.cq-cf .v{font-weight:800}.cq-cf .x{opacity:.45}
  .cq-cf small{display:block;font-size:.64rem;color:var(--tx3,#94a3b8)}
  .cq-cf.meuc{border-color:#16a34a;background:rgba(22,163,74,.06)}
  .cq-art{display:flex;align-items:center;gap:8px;padding:7px 0;border-bottom:1px dashed var(--bd,#e5e7eb);font-size:.84rem}
  .cq-art small{color:var(--tx3,#94a3b8);font-size:.72rem}.cq-art em{margin-left:auto;font-style:normal;font-weight:900;white-space:nowrap}
  .cq-gar{display:flex;align-items:center;gap:8px;padding:8px 0;border-bottom:1px dashed var(--bd,#e5e7eb);font-size:.84rem}
  .cq-n{flex:1;min-width:0}.cq-n small{display:block;color:var(--tx3,#94a3b8);font-size:.72rem}
  .cq-pot{font:900 .74rem var(--fonte,system-ui);background:#EDE9FE;color:#6D28D9;padding:3px 8px;border-radius:8px;white-space:nowrap}
  .cq-nota{font-size:.72rem;color:var(--tx3,#94a3b8);margin:10px 0 0}
  `;
  document.head.appendChild(css);
})();
