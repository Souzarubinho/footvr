/* =====================================================================
   FootVR · v3.8 · NATIONS LEAGUE e COPA AMÉRICA (abas em Seleções & Copa)
   - Nations League 2026-27 (Liga A): grupos reais do sorteio de 12/02/2026, ida e volta de
     24/09 a 17/11/2026; quartas em março/2027 (dois jogos); finais em junho/2027.
     Edições seguintes (2028-29, 2030-31…) com as 16 seleções mais fortes da UEFA.
   - Copa América 2028 (e a cada 4 anos): 10 da CONMEBOL + 6 convidadas da CONCACAF,
     4 grupos de 4, quartas, semis, 3º lugar e final em junho/julho. A CONMEBOL ainda não
     definiu sede nem datas da edição 2028: datas estimadas, sem mando para ninguém.
   ===================================================================== */
(function(){
  'use strict';
  const F = window.FOOTVR_SELECOES, P = window.PAISES_FOOTVR;
  if (!F || !P) return;
  const esc = F.esc, flag = F.bandeira;
  const D = (y, m, d) => [y, m - 1, d];
  const dataJogo = x => new Date(x.data[0], x.data[1], x.data[2]);
  const vencedor = x => x.pen ? (x.pen[0] > x.pen[1] ? x.a : x.b) : (x.ga > x.gb ? x.a : x.b);
  const perdedor = x => vencedor(x) === x.a ? x.b : x.a;

  function jogar(t, x, mata){
    const r = F.simular(x.a, x.b, mata, t.anoSede || 0, x.mando);
    Object.assign(x, r);
    const ma = F.marcadores(x.a, r.ga), mb = F.marcadores(x.b, r.gb);
    ma.forEach(id => { t.art[id] = (t.art[id] || 0) + 1; t.artPais[id] = x.a; });
    mb.forEach(id => { t.art[id] = (t.art[id] || 0) + 1; t.artPais[id] = x.b; });
    let ea = { ast: [], amar: [], verm: [] }, eb = { ast: [], amar: [], verm: [] };
    try { ea = F.registrarExtras(t, x.a, ma) || ea; eb = F.registrarExtras(t, x.b, mb) || eb; } catch (e) {}
    x.ev = { ma, mb, ea, eb };
  }
  function tabela(t, g){
    const L = {}; t.grupos[g].forEach(n => L[n] = { t: n, j: 0, v: 0, e: 0, d: 0, gp: 0, gc: 0, pts: 0 });
    t.jogos.filter(x => x.grupo === g && x.ga != null).forEach(x => {
      const A = L[x.a], B = L[x.b]; A.j++; B.j++; A.gp += x.ga; A.gc += x.gb; B.gp += x.gb; B.gc += x.ga;
      if (x.ga > x.gb) { A.v++; A.pts += 3; B.d++; } else if (x.ga < x.gb) { B.v++; B.pts += 3; A.d++; } else { A.e++; B.e++; A.pts++; B.pts++; }
    });
    return Object.values(L).sort((a, b) => b.pts - a.pts || (b.gp - b.gc) - (a.gp - a.gc) || b.gp - a.gp || F.forcaSelecao(b.t) - F.forcaSelecao(a.t));
  }
  const PARES = [[[0, 1], [2, 3]], [[0, 2], [1, 3]], [[0, 3], [1, 2]]];
  function potes(lista, n){ const ord = lista.slice().sort((a, b) => F.forcaSelecao(b) - F.forcaSelecao(a)); return [0, 1, 2, 3].map(i => ord.slice(i * n, i * n + n).sort(() => Math.random() - .5)); }

  /* ---------------- NATIONS LEAGUE ---------------- */
  const NL_2026 = { A1: ['França', 'Itália', 'Bélgica', 'Turquia'], A2: ['Alemanha', 'Holanda', 'Sérvia', 'Grécia'], A3: ['Espanha', 'Croácia', 'Inglaterra', 'República Tcheca'], A4: ['Portugal', 'Dinamarca', 'Noruega', 'País de Gales'] };
  function criarNL(ano){
    let grupos = NL_2026;
    if (ano !== 2026) {
      const uefa = P.lista.filter(p => p.conf === 'UEFA').map(p => p.nome).sort((a, b) => F.forcaSelecao(b) - F.forcaSelecao(a)).slice(0, 16);
      const pt = potes(uefa, 4); grupos = {}; ['A1', 'A2', 'A3', 'A4'].forEach((g, i) => grupos[g] = pt.map(x => x[i]));
    }
    const datas = [D(ano, 9, 25), D(ano, 9, 28), D(ano, 10, 9), D(ano, 10, 12), D(ano, 11, 13), D(ano, 11, 16)];
    const jogos = [];
    Object.entries(grupos).forEach(([g, t]) => {
      PARES.forEach((r, i) => r.forEach(([a, b]) => { jogos.push({ fase: 'liga', grupo: g, a: t[a], b: t[b], mando: 'a', data: datas[i] }); jogos.push({ fase: 'liga', grupo: g, a: t[b], b: t[a], mando: 'a', data: datas[i + 3] }); }));
    });
    return { id: 'nl' + ano, nome: `Nations League ${ano}-${String(ano + 1).slice(2)}`, ano, grupos, jogos, art: {}, artPais: {}, avisos: {}, campeao: null };
  }
  function processarNL(hoje){
    const E = F.estado(); E.nl = E.nl || {};
    const y = hoje.getFullYear(), anoNL = y % 2 === 0 ? y : y - 1;   // edição começa em ano par
    let t = E.nl[anoNL];
    if (!t) { if (anoNL !== 2026 && (y !== anoNL || hoje < new Date(anoNL, 7, 15))) return; t = E.nl[anoNL] = criarNL(anoNL); F.avisar(t, 'ini', `⭐ ${t.nome} começa em setembro`, 'Liga A com as 16 principais seleções da Europa. Acompanhe em Seleções & Copa › Nations League.'); }
    let mudou = true, g = 0;
    while (mudou && g++ < 8) {
      mudou = false;
      t.jogos.filter(x => x.ga == null && dataJogo(x) <= hoje && !(E.tecnico && (x.a === E.tecnico || x.b === E.tecnico))).forEach(x => { jogar(t, x, x.fase === 'sf' || x.fase === 'fin' || x.fase === '3o'); x.auto = 1; mudou = true; });
      const fase = f => t.jogos.filter(x => x.fase === f), ok = f => fase(f).length && fase(f).every(x => x.ga != null);
      if (ok('liga') && !fase('qf1').length) {
        const tb = Object.fromEntries(Object.keys(t.grupos).map(gg => [gg, tabela(t, gg)]));
        const cruz = [['A1', 'A2'], ['A2', 'A1'], ['A3', 'A4'], ['A4', 'A3']];
        cruz.forEach(([g1, g2], i) => { const a = tb[g1][0].t, b = tb[g2][1].t;
          t.jogos.push({ fase: 'qf1', a: b, b: a, mando: 'a', data: D(t.ano + 1, 3, 25), chave: i });
          t.jogos.push({ fase: 'qf2', a, b, mando: 'a', data: D(t.ano + 1, 3, 28), chave: i }); });
        F.avisar(t, 'liga', `⭐ ${t.nome}: fim da fase de liga`, `Classificados às quartas: ${Object.values(tb).flatMap(l => [l[0].t, l[1].t]).join(', ')}.`);
        mudou = true;
      }
      if (ok('qf2') && !fase('sf').length) {
        const venc = [0, 1, 2, 3].map(i => {
          const j1 = fase('qf1').find(x => x.chave === i), j2 = fase('qf2').find(x => x.chave === i);
          const ga = j2.ga + j1.gb, gb = j2.gb + j1.ga;   // j2: mandante = 1º colocado
          if (ga !== gb) return ga > gb ? j2.a : j2.b;
          if (!j2.pen) { const p1 = 3 + Math.floor(Math.random() * 3), p2 = 3 + Math.floor(Math.random() * 3); j2.pen = p1 === p2 ? [p1 + 1, p2] : [p1, p2]; }
          return j2.pen[0] > j2.pen[1] ? j2.a : j2.b;
        });
        t.jogos.push({ fase: 'sf', a: venc[0], b: venc[2], data: D(t.ano + 1, 6, 9), chave: 0 });
        t.jogos.push({ fase: 'sf', a: venc[1], b: venc[3], data: D(t.ano + 1, 6, 10), chave: 1 });
        mudou = true;
      }
      if (ok('sf') && !fase('fin').length) {
        const sf = fase('sf').sort((a, b) => a.chave - b.chave);
        t.jogos.push({ fase: '3o', a: perdedor(sf[0]), b: perdedor(sf[1]), data: D(t.ano + 1, 6, 13), chave: 0 });
        t.jogos.push({ fase: 'fin', a: vencedor(sf[0]), b: vencedor(sf[1]), data: D(t.ano + 1, 6, 13), chave: 0 });
        mudou = true;
      }
      if (ok('fin') && !t.campeao) { const f = fase('fin')[0]; t.campeao = vencedor(f); t.vice = perdedor(f); F.avisar(t, 'fim', `🏆 ${t.campeao} é campeão da ${t.nome}!`, `Final: ${f.a} ${f.ga} x ${f.gb} ${f.b}${f.pen ? ` (pênaltis ${f.pen[0]} x ${f.pen[1]})` : ''}.`); }
    }
  }

  /* ---------------- COPA AMÉRICA ---------------- */
  const CONVIDADOS = ['Estados Unidos', 'México', 'Canadá', 'Panamá', 'Costa Rica', 'Jamaica'];
  function criarCA(ano){
    const sul = P.lista.filter(p => p.conf === 'CONMEBOL').map(p => p.nome);
    const conv = P.lista.filter(p => p.conf === 'CONCACAF').map(p => p.nome).sort((a, b) => F.forcaSelecao(b) - F.forcaSelecao(a)).slice(0, 6);
    const pt = potes(sul.concat(conv.length === 6 ? conv : CONVIDADOS), 4);
    const grupos = {}; ['A', 'B', 'C', 'D'].forEach((g, i) => grupos[g] = pt.map(x => x[i]));
    const datas = [D(ano, 6, 12), D(ano, 6, 16), D(ano, 6, 20)], jogos = [];
    Object.entries(grupos).forEach(([g, t], gi) => PARES.forEach((r, i) => r.forEach(([a, b]) => jogos.push({ fase: 'g', grupo: g, a: t[a], b: t[b], data: [datas[i][0], datas[i][1], datas[i][2] + (gi % 2)] }))));
    return { id: 'ca' + ano, nome: 'Copa América ' + ano, ano, grupos, jogos, art: {}, artPais: {}, avisos: {}, campeao: null, estimado: ano === 2028 };
  }
  function processarCA(hoje){
    const E = F.estado(); E.ca = E.ca || {};
    const y0 = hoje.getFullYear(), y = y0 <= 2028 ? 2028 : 2028 + Math.ceil((y0 - 2028) / 4) * 4;
    let t = E.ca[y];
    if (!t) { t = E.ca[y] = criarCA(y); if (y === y0) F.avisar(t, 'ini', `🏆 ${t.nome} vem aí`, '16 seleções: as 10 da CONMEBOL e 6 convidadas da CONCACAF. Acompanhe em Seleções & Copa › Copa América.'); }
    let mudou = true, g = 0;
    while (mudou && g++ < 8) {
      mudou = false;
      t.jogos.filter(x => x.ga == null && dataJogo(x) <= hoje && !(E.tecnico && (x.a === E.tecnico || x.b === E.tecnico))).forEach(x => { jogar(t, x, x.fase !== 'g'); x.auto = 1; mudou = true; });
      const fase = f => t.jogos.filter(x => x.fase === f), ok = f => fase(f).length && fase(f).every(x => x.ga != null);
      if (ok('g') && !fase('qf').length) {
        const tb = Object.fromEntries(['A', 'B', 'C', 'D'].map(gg => [gg, tabela(t, gg)]));
        [['A', 'B'], ['B', 'A'], ['C', 'D'], ['D', 'C']].forEach(([g1, g2], i) => t.jogos.push({ fase: 'qf', a: tb[g1][0].t, b: tb[g2][1].t, data: D(y, 6, 25 + (i >> 1)), chave: i }));
        mudou = true;
      }
      if (ok('qf') && !fase('sf').length) { const v = fase('qf').sort((a, b) => a.chave - b.chave).map(vencedor); t.jogos.push({ fase: 'sf', a: v[0], b: v[2], data: D(y, 7, 1), chave: 0 }, { fase: 'sf', a: v[1], b: v[3], data: D(y, 7, 2), chave: 1 }); mudou = true; }
      if (ok('sf') && !fase('fin').length) { const s = fase('sf').sort((a, b) => a.chave - b.chave); t.jogos.push({ fase: '3o', a: perdedor(s[0]), b: perdedor(s[1]), data: D(y, 7, 5), chave: 0 }, { fase: 'fin', a: vencedor(s[0]), b: vencedor(s[1]), data: D(y, 7, 6), chave: 0 }); mudou = true; }
      if (ok('fin') && !t.campeao) { const f = fase('fin')[0]; t.campeao = vencedor(f); t.vice = perdedor(f); F.avisar(t, 'fim', `🏆 ${t.campeao} é campeão da ${t.nome}!`, `Final: ${f.a} ${f.ga} x ${f.gb} ${f.b}${f.pen ? ` (pênaltis ${f.pen[0]} x ${f.pen[1]})` : ''}.`); }
    }
  }

  /* ---------------- telas ---------------- */
  const NOMES = { liga: 'Fase de liga', qf1: 'Quartas · ida', qf2: 'Quartas · volta', g: 'Fase de grupos', qf: 'Quartas de final', sf: 'Semifinais', '3o': '3º lugar', fin: 'Final' };
  const evHtml = x => { const ev = x.ev; const nm = (ids, p) => ids.map(id => esc(F.nomeJogador(id, p))).join(', ');
    const bloco = (p, g, e) => `<div class="sel-ev-b"><b>${flag(p, 16)} ${esc(p)}</b><div>Gols: ${g.length ? nm(g, p) : 'nenhum'}</div><div>Assistências: ${e.ast.length ? nm(e.ast, p) : 'nenhuma'}</div><div>Amarelos: ${e.amar.length ? nm(e.amar, p) : 'nenhum'}</div><div>Vermelhos: ${e.verm.length ? nm(e.verm, p) : 'nenhum'}</div></div>`;
    return `<div class="sel-ev">${bloco(x.a, ev.ma, ev.ea)}${bloco(x.b, ev.mb, ev.eb)}</div>`; };
  const placarLinha = x => `<span class="sel-dt">${String(x.data[2]).padStart(2, '0')}/${String(x.data[1] + 1).padStart(2, '0')}</span><span class="sel-ta">${esc(x.a)} ${flag(x.a, 18)}</span><b>${x.ga == null ? 'x' : `${x.ga} - ${x.gb}`}</b><span class="sel-tb">${flag(x.b, 18)} ${esc(x.b)}</span>${x.pen ? `<small>pên. ${x.pen[0]}-${x.pen[1]}</small>` : x.prorr ? '<small>prorr.</small>' : ''}`;
  const placar = x => x.ga != null && x.ev ? `<details class="sel-jogo-d"><summary class="sel-jogo">${placarLinha(x)}</summary>${evHtml(x)}</details>` : `<div class="sel-jogo ${x.ga == null ? 'pend' : ''}">${placarLinha(x)}</div>`;
  function blocoTorneio(t, cfg){
    const jogados = t.jogos.filter(x => x.ga != null), prox = t.jogos.filter(x => x.ga == null).sort((a, b) => dataJogo(a) - dataJogo(b));
    const fase = t.campeao ? 'Encerrada' : prox[0] ? NOMES[prox[0].fase] : '';
    const mm = cfg.mata.map(f => ({ f, j: t.jogos.filter(x => x.fase === f).sort((a, b) => (a.chave || 0) - (b.chave || 0)) })).filter(x => x.j.length);
    const art = Object.entries(t.art).sort((a, b) => b[1] - a[1]).slice(0, 8).map(([id, n]) => `<div class="sel-art">${flag(t.artPais[id], 18)}<b>${esc(F.nomeJogador(id, t.artPais[id]))}</b><em>${n} gol${n > 1 ? 's' : ''}</em></div>`).join('');
    return `
      <section class="sel-hero ${cfg.classe}"><div class="sel-hero-l"><span class="sel-trofeu">${cfg.icone}</span><div><span>${esc(fase)}</span><b>${esc(t.nome)}</b><em>${t.campeao ? `Campeão: ${esc(t.campeao)} · vice: ${esc(t.vice)}` : `${jogados.length} jogos disputados`}${t.estimado ? ' · sede e datas ainda não definidas pela CONMEBOL (datas estimadas)' : ''}</em></div></div>
        ${t.campeao ? `<div class="sel-campeao">${flag(t.campeao, 64)}<b>${esc(t.campeao)}</b></div>` : ''}</section>
      ${mm.length ? `<section class="sel-box"><h4>Mata-mata</h4><div class="sel-mm">${mm.map(c => `<div class="sel-mmc"><div class="sel-gt">${NOMES[c.f]}</div>${c.j.map(placar).join('')}</div>`).join('')}</div></section>` : ''}
      <div class="sel-cols">
        <section class="sel-box"><h4>${prox.length ? 'Próximos jogos' : 'Últimos jogos'}</h4>${(prox.length ? prox.slice(0, 8) : jogados.slice(-8).reverse()).map(placar).join('')}</section>
        <section class="sel-box"><h4>Artilharia</h4>${art || '<p class="sel-vazio">Sem gols ainda</p>'}</section>
      </div>
      <div class="sel-grupos">${Object.keys(t.grupos).map(g => `<section class="sel-box sel-grupo"><h4>${cfg.rotGrupo} ${g}</h4>
        <div class="sel-tl sel-tlx cab"><span></span><b>Seleção</b><em>J</em><em>V</em><em>E</em><em>D</em><em>GP</em><em>GC</em><em>SG</em><em>P</em></div>
        ${tabela(t, g).map((l, i) => `<div class="sel-tl sel-tlx ${i < 2 ? 'cls' : ''}">${flag(l.t)}<b>${esc(l.t)}</b><em>${l.j}</em><em>${l.v}</em><em>${l.e}</em><em>${l.d}</em><em>${l.gp}</em><em>${l.gc}</em><em>${l.gp - l.gc > 0 ? '+' : ''}${l.gp - l.gc}</em><em class="p">${l.pts}</em></div>`).join('')}</section>`).join('')}</div>`;
  }
  function previa(titulo, sub, grupos, rot, classe, icone){
    return `<section class="sel-hero ${classe}"><div class="sel-hero-l"><span class="sel-trofeu">${icone}</span><div><span>Próxima edição</span><b>${esc(titulo)}</b><em>${esc(sub)}</em></div></div></section>
      ${grupos ? `<div class="sel-grupos">${Object.entries(grupos).map(([g, l]) => `<section class="sel-box sel-grupo"><h4>${rot} ${g}</h4>${l.map(n => `<div class="sel-tl">${flag(n)}<b>${esc(n)}</b><em>${F.forcaSelecao(n).toFixed(0)}</em></div>`).join('')}</section>`).join('')}</div>` : ''}`;
  }
  function abaNL(){
    const E = F.estado(), y = dataDia(Math.min(S.dia, S.calendario.length - 1)).getFullYear();
    const lista = Object.values(E.nl || {}).sort((a, b) => b.ano - a.ano);
    const t = lista.find(x => !x.campeao) || lista[0];
    if (!t || (t.campeao && y >= t.ano + 2)) {
      const prox = y % 2 === 0 ? y : y + 1;
      return previa(`Nations League ${prox}-${String(prox + 1).slice(2)}`, prox === 2026 ? 'Liga A · fase de liga de 24/09 a 17/11/2026 · quartas em março e finais em junho de 2027' : 'Liga A com as 16 seleções mais fortes da UEFA', prox === 2026 ? NL_2026 : null, 'Grupo', 'nl', '⭐');
    }
    return blocoTorneio(t, { mata: ['qf1', 'qf2', 'sf', '3o', 'fin'], rotGrupo: 'Grupo', classe: 'nl', icone: '⭐' });
  }
  function participantesCA(){
    const sul = P.lista.filter(p => p.conf === 'CONMEBOL').map(p => p.nome).sort((a, b) => F.forcaSelecao(b) - F.forcaSelecao(a));
    const conv = P.lista.filter(p => p.conf === 'CONCACAF').map(p => p.nome).sort((a, b) => F.forcaSelecao(b) - F.forcaSelecao(a)).slice(0, 6);
    return { 'da CONMEBOL (10)': sul, 'convidadas da CONCACAF (6)': conv };
  }
  function abaCA(){
    const E = F.estado(), y = dataDia(Math.min(S.dia, S.calendario.length - 1)).getFullYear();
    const lista = Object.values(E.ca || {}).sort((a, b) => b.ano - a.ano);
    const t = lista[0];
    if (!t || (t.campeao && y > t.ano)) {
      const prox = y <= 2028 ? 2028 : 2028 + Math.ceil((y - 2028) / 4) * 4;
      return previa(`Copa América ${prox}`, `16 seleções (10 da CONMEBOL + 6 da CONCACAF) · junho e julho de ${prox}${prox === 2028 ? ' · sede e datas ainda não definidas pela CONMEBOL' : ''}`, participantesCA(), 'Seleções', 'ca', '🏆');
    }
    return blocoTorneio(t, { mata: ['qf', 'sf', '3o', 'fin'], rotGrupo: 'Grupo', classe: 'ca', icone: '🏆' });
  }

  F.ABAS_EXTRA.push({ id: 'nl', rotulo: '⭐ Nations League', render: abaNL }, { id: 'ca', rotulo: '🌎 Copa América', render: abaCA });
  F.PROC_EXTRA.push(processarNL, processarCA);

  const css = document.createElement('style');
  css.textContent = `.sel-hero.nl{background:radial-gradient(600px 260px at 0% 40%,rgba(59,130,246,.28),transparent 70%),linear-gradient(120deg,#16213A,#0C1220)}
  .sel-hero.ca{background:radial-gradient(600px 260px at 0% 40%,rgba(234,179,8,.24),transparent 70%),linear-gradient(120deg,#2A1F12,#120E08)}`;
  document.head.appendChild(css);
})();
