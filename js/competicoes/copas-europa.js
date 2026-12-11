/* =====================================================================
   FootVR · v3.9 · COPAS EUROPEIAS (Champions League, Liga Europa, Conference League)
   Formato atual da UEFA (desde 2024-25):
   - 36 clubes numa fase de liga única: 8 jogos na Champions e na Liga Europa, 6 na Conference.
   - 1º ao 8º vão direto às oitavas; 9º ao 24º jogam o playoff (ida e volta); 25º ao 36º caem.
   - Oitavas, quartas e semifinais em ida e volta (agregado, prorrogação e pênaltis); final em jogo único.
   Vagas: tirada das ligas do jogo (Premier League, La Liga, Bundesliga, Serie A, Ligue 1, Liga Portugal
   e, se existir, a Süper Lig) pela tabela atual (ou pela força do elenco, se a liga mal começou).
   As demais vagas vão para clubes de outros países (Holanda, Bélgica, Escócia…), que existem só nas copas.
   Calendário real aproximado: fase de liga set–jan, mata-mata fev–mai, finais no fim de maio.
   ===================================================================== */
(function(){
  'use strict';
  const F = window.FOOTVR_SELECOES, P = window.PAISES_FOOTVR;
  if (!F || !P) return;
  const esc = F.esc, flag = F.bandeira;
  const D = (y, m, d) => [y, m - 1, d];
  const dataJogo = x => new Date(x.data[0], x.data[1], x.data[2]);
  const norm = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]/g, '');
  const GRUPO_POS = pos => ({ GOL:'GOL', ZAG:'DEF', LAT:'DEF', ALA:'DEF', VOL:'MEI', MEI:'MEI', ATA:'ATA', PONTA:'ATA' }[pos] || 'MEI');

  /* ---------------- vagas ---------------- */
  const LIGAS = [
    { div: 'PL', pais: 'Inglaterra', ucl: 5, uel: 2, uecl: 1 },
    { div: 'LL', pais: 'Espanha',    ucl: 4, uel: 2, uecl: 1 },
    { div: 'SA', pais: 'Itália',     ucl: 4, uel: 2, uecl: 1 },
    { div: 'BL', pais: 'Alemanha',   ucl: 4, uel: 2, uecl: 1 },
    { div: 'L1', pais: 'França',     ucl: 3, uel: 2, uecl: 1 },
    { div: 'LP', pais: 'Portugal',   ucl: 2, uel: 2, uecl: 1 },
    { div: 'TR', pais: 'Turquia',    ucl: 2, uel: 2, uecl: 1 },
    { div: 'NED', pais: 'Holanda',   ucl: 2, uel: 1, uecl: 1 },
    { div: 'BEL', pais: 'Bélgica',   ucl: 1, uel: 2, uecl: 1 },
    { div: 'GRE', pais: 'Grécia',    ucl: 1, uel: 1, uecl: 1 },
    { div: 'AUT', pais: 'Áustria',   ucl: 1, uel: 1, uecl: 1 },
    { div: 'SCO', pais: 'Escócia',   ucl: 1, uel: 1, uecl: 1 },
    { div: 'DEN', pais: 'Dinamarca', ucl: 1, uel: 1, uecl: 1 },
  ];
  // clubes de outros países (só existem nas copas) · nome, país, força
  const OUTROS = [
    ['Galatasaray','Turquia',80],['Fenerbahçe','Turquia',79],['Beşiktaş','Turquia',76],['Trabzonspor','Turquia',74],['Başakşehir','Turquia',72],['Göztepe','Turquia',70],
    ['PSV','Holanda',79],['Feyenoord','Holanda',78],['Ajax','Holanda',78],['AZ Alkmaar','Holanda',75],['Twente','Holanda',73],['Utrecht','Holanda',72],
    ['Club Brugge','Bélgica',78],['Union Saint-Gilloise','Bélgica',76],['Anderlecht','Bélgica',75],['Genk','Bélgica',74],['Gent','Bélgica',73],['Antwerp','Bélgica',71],['Standard Liège','Bélgica',70],
    ['Celtic','Escócia',76],['Rangers','Escócia',74],['Hearts','Escócia',70],['Aberdeen','Escócia',69],
    ['Red Bull Salzburg','Áustria',76],['Sturm Graz','Áustria',73],['Rapid Viena','Áustria',71],['LASK','Áustria',70],
    ['Slavia Praga','República Tcheca',75],['Sparta Praga','República Tcheca',74],['Viktoria Plzeň','República Tcheca',72],
    ['Olympiacos','Grécia',76],['PAOK','Grécia',75],['Panathinaikos','Grécia',74],['AEK Atenas','Grécia',74],
    ['Young Boys','Suíça',73],['Basel','Suíça',73],['Lugano','Suíça',70],['Servette','Suíça',69],
    ['Copenhague','Dinamarca',74],['Midtjylland','Dinamarca',74],['Brøndby','Dinamarca',70],
    ['Bodø/Glimt','Noruega',75],['Molde','Noruega',70],['Viking','Noruega',68],
    ['Estrela Vermelha','Sérvia',74],['Partizan','Sérvia',70],
    ['Dinamo Zagreb','Croácia',74],['Hajduk Split','Croácia',70],['Rijeka','Croácia',69],
    ['Shakhtar Donetsk','Ucrânia',75],['Dínamo de Kiev','Ucrânia',72],
    ['Legia Varsóvia','Polônia',71],['Lech Poznań','Polônia',70],['Raków','Polônia',69],['Jagiellonia','Polônia',68],
    ['Malmö','Suécia',71],['Hammarby','Suécia',68],['Häcken','Suécia',67],
    ['Pafos','Chipre',70],['APOEL','Chipre',68],['Omonia','Chipre',68],
    ['Ferencváros','Hungria',72],['Qarabağ','Azerbaijão',72],['Maccabi Tel Aviv','Israel',70],['FCSB','Romênia',70],
    ['Ludogorets','Bulgária',71],['Celje','Eslovênia',68],['Slovan Bratislava','Eslováquia',69],['Kairat','Cazaquistão',67],
    ['Zrinjski','Bósnia e Herzegovina',66],['Shamrock Rovers','Irlanda',66],['Shkëndija','Macedônia do Norte',65],
  ];
  const ISO_EXTRA = { 'Chipre': 'cy', 'Azerbaijão': 'az', 'Bulgária': 'bg', 'Cazaquistão': 'kz', 'Armênia': 'am', 'Gibraltar': 'gi', 'Andorra': 'ad', 'Letônia': 'lv', 'Lituânia': 'lt' };
  const bandeira = (pais, w = 18) => {
    const iso = ISO_EXTRA[pais];
    if (!iso) return flag(pais, w); return iso ? `<img class="sel-flag" src="https://flagcdn.com/w40/${iso}.png" width="${w}" height="${Math.round(w * .7)}" alt="" loading="eager">` : '';
  };

  const COMP = {
    ucl:  { id: 'ucl',  nome: 'Champions League', curto: 'Champions', icone: '🏆', tab: '⭐', rodadas: 8, classe: 'ucl' },
    uel:  { id: 'uel',  nome: 'Liga Europa',      curto: 'Liga Europa', icone: '🏆', tab: '🟠', rodadas: 8, classe: 'uel' },
    uecl: { id: 'uecl', nome: 'Conference League', curto: 'Conference', icone: '🏆', tab: '🟢', rodadas: 6, classe: 'uecl' },
  };
  // calendário (ano = ano de início da temporada europeia; +1 = ano seguinte)
  const DATAS = {
    ucl:  { liga: [[0,9,16],[0,9,30],[0,10,21],[0,11,4],[0,11,25],[0,12,9],[1,1,20],[1,1,27]], po: [[1,2,17],[1,2,24]], r16: [[1,3,10],[1,3,17]], qf: [[1,4,7],[1,4,14]], sf: [[1,4,28],[1,5,5]], fin: [1,5,29] },
    uel:  { liga: [[0,9,17],[0,10,1],[0,10,22],[0,11,5],[0,11,26],[0,12,10],[1,1,21],[1,1,28]], po: [[1,2,18],[1,2,25]], r16: [[1,3,11],[1,3,18]], qf: [[1,4,8],[1,4,15]], sf: [[1,4,29],[1,5,6]], fin: [1,5,19] },
    uecl: { liga: [[0,10,1],[0,10,22],[0,11,5],[0,11,26],[0,12,10],[0,12,17]], po: [[1,2,18],[1,2,25]], r16: [[1,3,11],[1,3,18]], qf: [[1,4,8],[1,4,15]], sf: [[1,4,29],[1,5,6]], fin: [1,5,26] },
  };
  const NOMES = { liga: 'Fase de liga', po1: 'Playoff · ida', po2: 'Playoff · volta', r161: 'Oitavas · ida', r162: 'Oitavas · volta', qf1: 'Quartas · ida', qf2: 'Quartas · volta', sf1: 'Semifinal · ida', sf2: 'Semifinal · volta', fin: 'Final' };
  const MATA = [['po', 'Playoff'], ['r16', 'Oitavas'], ['qf', 'Quartas'], ['sf', 'Semifinais']];

  function estado(){
    const E = F.estado(); if (!E.eu || E.eu.v !== 1) E.eu = { v: 1, ed: {} };
    return E.eu;
  }
  const time = id => S.teams.find(t => t.id === id) || null;
  function forcaTime(t){
    const o = (t.players || []).map(p => p.ovr || 0).sort((a, b) => b - a).slice(0, 14);
    return o.length ? o.reduce((a, b) => a + b, 0) / o.length : (t.base || 70);
  }
  const ligaExiste = L => S.teams.some(t => t.div === L.div || (t.div === 'E' && t.pais === L.pais));

  /* ranking de um país: tabela atual se a liga já rodou 10+ jogos; senão, força do elenco */
  function rankingPais(L){
    const vistos = new Set(), lista = [];
    const temLiga = S.teams.some(t => t.div === L.div);
    S.teams.filter(t => temLiga ? t.div === L.div : (t.div === 'E' && t.pais === L.pais)).forEach(t => { const k = norm(t.name); if (vistos.has(k)) return; vistos.add(k); lista.push(t); });
    const jog = lista.length ? lista.reduce((a, t) => a + ((t.st && t.st.j) || 0), 0) / lista.length : 0;
    const pts = t => t.st ? t.st.v * 3 + t.st.e : 0, sg = t => t.st ? t.st.gp - t.st.gc : 0;
    return jog >= 10
      ? lista.sort((a, b) => pts(b) - pts(a) || sg(b) - sg(a) || forcaTime(b) - forcaTime(a))
      : lista.sort((a, b) => forcaTime(b) - forcaTime(a));
  }

  /* participantes das 3 copas */
  function vagas(){
    const out = { ucl: [], uel: [], uecl: [] };
    const ligas = LIGAS.filter(ligaExiste);
    ligas.forEach(L => {
      const r = rankingPais(L); let i = 0;
      ['ucl', 'uel', 'uecl'].forEach(c => { for (let k = 0; k < L[c] && i < r.length; k++, i++) out[c].push({ k: 'r' + r[i].id, nome: r[i].name, pais: L.pais, real: r[i].id }); });
    });
    const paisesReais = new Set(ligas.map(L => L.pais));
    const pool = OUTROS.filter(([, pais]) => !paisesReais.has(pais)).sort((a, b) => b[2] - a[2]).map(([nome, pais, forca]) => ({ k: 'v' + norm(nome), nome, pais, forca }));
    ['ucl', 'uel', 'uecl'].forEach(c => { while (out[c].length < 36 && pool.length) out[c].push(pool.shift()); });
    // poucos clubes no jogo: completa com os próximos de cada liga
    const usados = new Set([].concat(out.ucl, out.uel, out.uecl).map(c => c.k));
    const sobra = [].concat(...ligas.map(L => rankingPais(L).filter(t => !usados.has('r' + t.id)).map(t => ({ k: 'r' + t.id, nome: t.name, pais: L.pais, real: t.id }))));
    ['uel', 'uecl'].forEach(c => { while (out[c].length < 36 && sobra.length) out[c].push(sobra.shift()); });
    ['ucl', 'uel', 'uecl'].forEach(c => { if (out[c].length % 2) out[c].pop(); });
    return out;
  }

  /* ---------------- simulação ---------------- */
  function poisson(l){ const L = Math.exp(-l); let k = 0, p = 1; do { k++; p *= Math.random(); } while (p > L); return k - 1; }
  function forca(t, k){ const c = t.clubes[k]; if (c.real != null) { const tm = time(c.real); if (tm) return forcaTime(tm); } return c.forca || 70; }
  function marcadores(t, k, gols){
    const c = t.clubes[k], out = [];
    const tm = c.real != null ? time(c.real) : null; if (!tm || !gols) return out;
    const cands = (tm.players || []).filter(p => GRUPO_POS(p.pos) !== 'GOL' && !p.lesao && !(p.les > 0));
    if (!cands.length) return out;
    const peso = p => ({ ATA: 6, MEI: 3, DEF: 1 }[GRUPO_POS(p.pos)] || 1) * Math.pow(Math.max(40, p.ovr || 60) / 70, 4);
    const tot = cands.reduce((a, p) => a + peso(p), 0);
    for (let g = 0; g < gols; g++) { let r = Math.random() * tot; for (const p of cands) { r -= peso(p); if (r <= 0) { out.push(p); break; } } }
    return out;
  }
  function extras(t, k, ms){
    t.ast = t.ast || {}; t.cart = t.cart || {};
    const c = t.clubes[k], tm = c.real != null ? time(c.real) : null; if (!tm) return;
    const cands = (tm.players || []).filter(p => GRUPO_POS(p.pos) !== 'GOL'); if (!cands.length) return;
    const peso = p => ({ ATA: 4, MEI: 5, DEF: 1.5 }[GRUPO_POS(p.pos)] || 1) * Math.pow(Math.max(40, p.ovr || 60) / 70, 3);
    const sorteia = excl => { const l = cands.filter(p => p.id !== excl); const tot = l.reduce((a, p) => a + peso(p), 0); let r = Math.random() * tot; for (const p of l) { r -= peso(p); if (r <= 0) return p; } return l[0]; };
    const reg = p => { t.artNome[p.id] = p.name; t.artClube[p.id] = k; };
    ms.forEach(g => { if (Math.random() < .72) { const p = sorteia(g.id); if (p) { t.ast[p.id] = (t.ast[p.id] || 0) + 1; reg(p); } } });
    const am = poisson(1.8); for (let i = 0; i < am; i++) { const p = cands[Math.floor(Math.random() * cands.length)]; const cc = t.cart[p.id] || (t.cart[p.id] = { a: 0, v: 0 }); cc.a++; reg(p); }
    if (Math.random() < .05) { const p = cands[Math.floor(Math.random() * cands.length)]; const cc = t.cart[p.id] || (t.cart[p.id] = { a: 0, v: 0 }); cc.v++; reg(p); }
  }
  function chave(t, base, ch){ return t.jogos.filter(x => x.fase.startsWith(base) && x.chave === ch); }
  function jogar(t, x){
    const ra = forca(t, x.a) + (x.fase === 'fin' ? 0 : 2.5), rb = forca(t, x.b), d = ra - rb;
    const la = Math.max(.25, Math.min(3.2, 1.3 * Math.exp(d / 18))), lb = Math.max(.25, Math.min(3.2, 1.3 * Math.exp(-d / 18)));
    let ga = poisson(la), gb = poisson(lb), pen = null, prorr = false;
    // decide no jogo único (final) ou no agregado da volta
    let precisa = false, aggA = ga, aggB = gb;
    if (x.fase === 'fin') precisa = ga === gb;
    else if (x.fase.endsWith('2')) {
      const ida = t.jogos.find(y => y.fase === x.fase.slice(0, -1) + '1' && y.chave === x.chave);
      if (ida) { aggA = ga + ida.gb; aggB = gb + ida.ga; precisa = aggA === aggB; }
    }
    if (precisa) {
      prorr = true; const ea = poisson(la * .33), eb = poisson(lb * .33); ga += ea; gb += eb; aggA += ea; aggB += eb;
      if (aggA === aggB) { let pa = 0, pb = 0; for (let i = 0; i < 5; i++) { if (Math.random() < .76 + d / 400) pa++; if (Math.random() < .76 - d / 400) pb++; } while (pa === pb) { if (Math.random() < .75) pa++; if (Math.random() < .75) pb++; } pen = [pa, pb]; }
    }
    Object.assign(x, { ga, gb, pen, prorr });
    [[x.a, ga], [x.b, gb]].forEach(([k, g]) => {
      const ms = marcadores(t, k, g);
      ms.forEach(p => { t.art[p.id] = (t.art[p.id] || 0) + 1; t.artNome[p.id] = p.name; t.artClube[p.id] = k; });
      try { extras(t, k, ms); } catch (e) {}
    });
    avisoMeu(t, x);
  }
  // vencedor de um confronto (ida e volta ou jogo único)
  function vencedorChave(t, base, ch){
    if (base === 'fin') { const f = t.jogos.find(x => x.fase === 'fin'); return f.pen ? (f.pen[0] > f.pen[1] ? f.a : f.b) : (f.ga > f.gb ? f.a : f.b); }
    const v = t.jogos.find(x => x.fase === base + '2' && x.chave === ch), i = t.jogos.find(x => x.fase === base + '1' && x.chave === ch);
    if (v.pen) return v.pen[0] > v.pen[1] ? v.a : v.b;
    const a = v.ga + i.gb, b = v.gb + i.ga; return a > b ? v.a : v.b;
  }

  /* ---------------- montagem ---------------- */
  // fase de liga: método do círculo, cada clube enfrenta adversários diferentes; mando alterna
  function rodadasLiga(chaves, n){
    const arr = chaves.slice().sort(() => Math.random() - .5), N = arr.length, rods = [];
    for (let r = 0; r < n; r++) {
      const jogos = [];
      for (let i = 0; i < N / 2; i++) {
        const a = arr[i], b = arr[N - 1 - i];
        jogos.push((r + i) % 2 === 0 ? [a, b] : [b, a]);
      }
      rods.push(jogos);
      arr.splice(1, 0, arr.pop());
    }
    return rods;
  }
  const dt = (ano, [o, m, d]) => D(ano + o, m, d);
  function criar(comp, ano, lista){
    const C = COMP[comp], cal = DATAS[comp];
    const t = { id: comp + ano, comp, nome: `${C.nome} ${ano}-${String(ano + 1).slice(2)}`, ano, clubes: {}, jogos: [], art: {}, artNome: {}, artClube: {}, avisos: {}, campeao: null };
    lista.forEach(c => { t.clubes[c.k] = { nome: c.nome, pais: c.pais, real: c.real != null ? c.real : null, forca: c.forca || null }; });
    rodadasLiga(lista.map(c => c.k), C.rodadas).forEach((jogos, r) => jogos.forEach(([a, b]) => t.jogos.push({ fase: 'liga', rod: r + 1, a, b, data: dt(ano, cal.liga[r]) })));
    return t;
  }
  function classificacao(t){
    const L = {}; Object.keys(t.clubes).forEach(k => L[k] = { k, j: 0, v: 0, e: 0, d: 0, gp: 0, gc: 0, pts: 0 });
    t.jogos.filter(x => x.fase === 'liga' && x.ga != null).forEach(x => {
      const A = L[x.a], B = L[x.b]; A.j++; B.j++; A.gp += x.ga; A.gc += x.gb; B.gp += x.gb; B.gc += x.ga;
      if (x.ga > x.gb) { A.v++; A.pts += 3; B.d++; } else if (x.ga < x.gb) { B.v++; B.pts += 3; A.d++; } else { A.e++; B.e++; A.pts++; B.pts++; }
    });
    return Object.values(L).sort((a, b) => b.pts - a.pts || (b.gp - b.gc) - (a.gp - a.gc) || b.gp - a.gp || b.v - a.v || forca(t, b.k) - forca(t, a.k));
  }
  function ida_volta(t, base, ch, a, b, datas){ // a manda a ida
    t.jogos.push({ fase: base + '1', chave: ch, a, b, data: dt(t.ano, datas[0]) }, { fase: base + '2', chave: ch, a: b, b: a, data: dt(t.ano, datas[1]) });
  }
  function avancar(t){
    const cal = DATAS[t.comp];
    const fase = f => t.jogos.filter(x => x.fase === f), ok = f => fase(f).length && fase(f).every(x => x.ga != null);
    if (ok('liga') && !fase('po1').length) {
      const cl = classificacao(t).map(l => l.k); t.top8 = cl.slice(0, 8);
      for (let i = 0; i < 8; i++) ida_volta(t, 'po', i, cl[23 - i], cl[8 + i], cal.po);
      avisar(t, 'liga', `${COMP[t.comp].icone} ${t.nome}: fim da fase de liga`, `${nomeC(t, cl[0])} terminou em 1º. Do 9º ao 24º jogam o playoff; ${cl.slice(24).length} clubes foram eliminados.`);
      return true;
    }
    if (ok('po2') && !fase('r161').length) {
      for (let i = 0; i < 8; i++) ida_volta(t, 'r16', i, vencedorChave(t, 'po', 7 - i), t.top8[i], cal.r16);
      return true;
    }
    if (ok('r162') && !fase('qf1').length) {
      [[0, 7], [3, 4], [1, 6], [2, 5]].forEach(([x, y], i) => ida_volta(t, 'qf', i, vencedorChave(t, 'r16', y), vencedorChave(t, 'r16', x), cal.qf));
      return true;
    }
    if (ok('qf2') && !fase('sf1').length) {
      [[0, 1], [2, 3]].forEach(([x, y], i) => ida_volta(t, 'sf', i, vencedorChave(t, 'qf', y), vencedorChave(t, 'qf', x), cal.sf));
      return true;
    }
    if (ok('sf2') && !fase('fin').length) {
      t.jogos.push({ fase: 'fin', chave: 0, a: vencedorChave(t, 'sf', 0), b: vencedorChave(t, 'sf', 1), data: dt(t.ano, cal.fin) });
      return true;
    }
    if (ok('fin') && !t.campeao) {
      const f = fase('fin')[0]; t.campeao = vencedorChave(t, 'fin'); t.vice = t.campeao === f.a ? f.b : f.a;
      avisar(t, 'fim', `${COMP[t.comp].icone} ${nomeC(t, t.campeao)} é campeão da ${t.nome}!`, `Final: ${nomeC(t, f.a)} ${f.ga} x ${f.gb} ${nomeC(t, f.b)}${f.pen ? ` (pênaltis ${f.pen[0]} x ${f.pen[1]})` : f.prorr ? ' (prorrogação)' : ''}.`);
      try { const c = t.clubes[t.campeao], tm = c.real != null ? time(c.real) : null; if (tm) { tm.titulosEuro = tm.titulosEuro || []; tm.titulosEuro.push({ comp: t.comp, ano: t.ano }); } } catch (e) {}
    }
    return false;
  }
  const nomeC = (t, k) => (t.clubes[k] || {}).nome || k;
  function avisar(t, ch, titulo, texto){ if (t.avisos[ch]) return; t.avisos[ch] = 1; try { if (typeof inbox === 'function') inbox('not', titulo, texto); } catch (e) {} }
  function avisoMeu(t, x){
    try {
      const m = meu(); if (!m) return; const k = 'r' + m.id; if (x.a !== k && x.b !== k) return;
      const casa = x.a === k, gp = casa ? x.ga : x.gb, gc = casa ? x.gb : x.ga, adv = nomeC(t, casa ? x.b : x.a);
      if (typeof inbox === 'function') inbox('not', `${COMP[t.comp].icone} ${COMP[t.comp].curto}: ${m.name} ${gp} x ${gc} ${adv}`, `${NOMES[x.fase] || ''} da ${t.nome}. Jogo simulado automaticamente.`);
    } catch (e) {}
  }

  /* ---------- edição 2026-27 REAL (participantes e confrontos do sorteio de 28/08/2026) ---------- */
  const ALIAS_JOGO = { 'Bayern Munich': 'Bayern de Munique', 'Inter Milan': 'Internazionale', 'Milan': 'AC Milan', 'Roma': 'AS Roma', 'Porto': 'FC Porto', 'Monaco': 'AS Monaco', 'Brighton & Hove Albion': 'Brighton', 'Hoffenheim': 'TSG Hoffenheim', 'Rennes': 'Stade Rennais' };
  const NOME_PT = { 'PSV Eindhoven': 'PSV', 'Slavia Prague': 'Slavia Praga', 'Sparta Prague': 'Sparta Praga', 'AEK Athens': 'AEK Atenas', 'Red Star Belgrade': 'Estrela Vermelha', 'Copenhagen': 'Copenhague', 'Heart of Midlothian': 'Hearts', 'AZ': 'AZ Alkmaar', 'Union Saint-Gilloise': 'Union Saint-Gilloise', "Inter Club d'Escaldes": "Inter d'Escaldes", 'Universitatea Craiova': 'Universitatea Craiova', 'Kauno Žalgiris': 'Kauno Žalgiris', 'Mjällby AIF': 'Mjällby' };
  const FORCA_POTE = { ucl: [78, 76, 74, 71], uel: [76, 73, 71, 68], uecl: [73, 71, 69, 67, 65, 63] };
  function acharTimeJogo(nome){
    const alvo = norm(ALIAS_JOGO[nome] || nome);
    const ligas = ['PL', 'LL', 'BL', 'SA', 'L1', 'LP', 'TR'];
    return S.teams.find(t => ligas.includes(t.div) && norm(t.name) === alvo) || (typeof window.acharTimeLigasExtras === 'function' ? window.acharTimeLigasExtras(nome) : null);
  }
  function criarReal(comp, ano){
    const R = window.UEFA_2026 && UEFA_2026[comp]; if (!R) return null;
    const C = COMP[comp], cal = DATAS[comp];
    const t = { id: comp + ano, comp, nome: `${C.nome} ${ano}-${String(ano + 1).slice(2)}`, ano, clubes: {}, jogos: [], art: {}, artNome: {}, artClube: {}, avisos: {}, campeao: null, real: true };
    const chave = {};
    Object.entries(R.times).forEach(([nome, [pais, pote]]) => {
      const tm = acharTimeJogo(nome);
      if (tm) { chave[nome] = 'r' + tm.id; t.clubes['r' + tm.id] = { nome: tm.name, pais, real: tm.id, forca: null, pote }; }
      else {
        const pt = NOME_PT[nome] || nome, o = OUTROS.find(x => norm(x[0]) === norm(pt));
        const k = 'v' + norm(pt); chave[nome] = k;
        t.clubes[k] = { nome: pt, pais, real: null, forca: o ? o[2] : (FORCA_POTE[comp][pote - 1] || 66) + rndI(-1, 1), pote };
      }
    });
    R.rodadas.forEach((jogos, r) => jogos.forEach(([a, b], i) => t.jogos.push({ fase: 'liga', rod: r + 1, a: chave[a], b: chave[b], data: dt(ano, cal.liga[r]) })));
    return t;
  }
  const rndI = (a, b) => a + Math.floor(Math.random() * (b - a + 1));

  function processar(hoje){
    if (!S || !S.teams) return;
    const E = estado();
    const y = hoje.getMonth() >= 7 ? hoje.getFullYear() : hoje.getFullYear() - 1;
    // 2026-27: já existe desde o início da carreira, com o sorteio real
    if (!E.ed[2026] && hoje < new Date(2027, 6, 1) && window.UEFA_2026) {
      ['garantirPremierLeague', 'garantirLaLiga', 'garantirBundesliga', 'garantirSerieAIta', 'garantirLigue1', 'garantirLigaPortugal', 'garantirSuperLig', 'garantirLigasExtras'].forEach(f => { try { if (typeof window[f] === 'function') window[f](); } catch (e) {} });
      E.ed[2026] = { ano: 2026, ucl: criarReal('ucl', 2026), uel: criarReal('uel', 2026), uecl: criarReal('uecl', 2026) };
    }
    if (!E.ed[y] && hoje >= new Date(y, 7, 28) && y >= 2026) {
      const v = vagas(); E.ed[y] = { ano: y };
      ['ucl', 'uel', 'uecl'].forEach(c => { E.ed[y][c] = v[c].length >= 24 ? criar(c, y, v[c]) : null; });
      const m = meu(), k = m && 'r' + m.id, onde = k && ['ucl', 'uel', 'uecl'].find(c => E.ed[y][c] && E.ed[y][c].clubes[k]);
      if (E.ed[y].ucl) avisar(E.ed[y].ucl, 'sorteio', `🏆 Sorteio das copas europeias ${y}-${String(y + 1).slice(2)}`, `Champions League, Liga Europa e Conference League definidas.${onde ? ` O ${m.name} está na ${COMP[onde].nome}!` : ''} Acompanhe em Jogos › Copas Europeias.`);
    }
    Object.values(E.ed).forEach(ed => ['ucl', 'uel', 'uecl'].forEach(c => {
      const t = ed[c]; if (!t || t.campeao) return;
      let g = 0, mudou = true;
      while (mudou && g++ < 12) {
        mudou = false;
        t.jogos.filter(x => x.ga == null && dataJogo(x) <= hoje).sort((a, b) => dataJogo(a) - dataJogo(b)).forEach(x => { jogar(t, x); mudou = true; });
        if (avancar(t)) mudou = true;
      }
    }));
  }
  F.PROC_EXTRA.push(processar);

  /* ---------------- tela ---------------- */
  const ui3 = { aba: null };
  // escudos (ESPN) dos clubes que só existem nas copas
  const LOGO_ESPN = { 'bodo glimt': 2980, 'shakhtar donetsk': 493, 'slavia praga': 494, 'slovan bratislava': 521, 'viking': 510, 'sabah': 21922,
    'ferencvaros': 622, 'viktoria plzen': 11706, 'dinamo zagreb': 597, 'sparta praga': 433, 'lech poznan': 2990, 'celje': 3362, 'jagiellonia': 11505, 'omonia': 617, 'torreense': 21615, 'hapoel be er sheva': 13083, 'lillestrom': 987, 'levski sofia': 490, 'ararat armenia': 20024,
    'estrela vermelha': 2290, 'pafos': 22281, 'lugano': 7672, 'kups': 8169, 'lincoln red imps': 17856, 'borac banja luka': 20710, 'brann': 620, 'kairat': 2528, 'universitatea craiova': 8089, 'riga': 19246, 'hajduk split': 489, 'jablonec': 7922, 'inter d escaldes': 20703, 'thun': 3024, 'cska sofia': 10834, 'kauno zalgiris': 20028, 'mjallby': 20301, 'iberia 1999': 20025, 'egnatia': 21943,
    'galatasaray': 432, 'fenerbahce': 436, 'besiktas': 1895, 'trabzonspor': 997, 'psv': 148, 'feyenoord': 142, 'ajax': 139, 'az alkmaar': 140, 'twente': 152, 'club brugge': 570, 'union saint gilloise': 5807, 'anderlecht': 441, 'gent': 3611, 'celtic': 256, 'red bull salzburg': 2790, 'sturm graz': 3746, 'olympiacos': 435, 'paok': 455, 'panathinaikos': 443, 'aek atenas': 887, 'copenhague': 909, 'midtjylland': 572, 'nordsjaelland': 3101, 'agf': 7853, 'lask': 4411, 'rangers': 257, 'hearts': 262 };
  const chaveLogo = n => String(n || '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/ø/g, 'o').replace(/æ/g, 'ae').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  function escudo(t, k, s = 20){
    const c = t.clubes[k]; if (!c) return '';
    if (c.real != null && typeof crest === 'function') { const tm = time(c.real); if (tm) { try { return crest(tm, s); } catch (e) {} } }
    const id = LOGO_ESPN[chaveLogo(c.nome)];
    if (id) return `<img class="ce-logo" src="https://a.espncdn.com/i/teamlogos/soccer/500/${id}.png" width="${s}" height="${s}" alt="" loading="eager" onerror="this.replaceWith(document.createTextNode(''))">`;
    const b = bandeira(c.pais, s); if (b) return `<span class="ce-esc ce-escf" style="width:${s}px;height:${s}px">${b}</span>`;
    return `<span class="ce-esc" style="width:${s}px;height:${s}px">${esc((c.nome || '?').slice(0, 1))}</span>`;
  }
  function nomeClube(t, k){
    const c = t.clubes[k]; if (!c) return esc(k);
    const meuK = typeof meu === 'function' && meu() ? 'r' + meu().id : '';
    const txt = `<b class="${k === meuK ? 'ce-meu' : ''}">${esc(c.nome)}</b>`;
    return c.real != null ? `<button type="button" class="ce-lnk" data-acao="ver-clube-x" data-v="${c.real}">${txt}</button>` : txt;
  }
  const placar = (t, x) => `<div class="sel-jogo ce-jogo ${x.ga == null ? 'pend' : ''}"><span class="sel-dt">${String(x.data[2]).padStart(2, '0')}/${String(x.data[1] + 1).padStart(2, '0')}</span><span class="sel-ta">${nomeClube(t, x.a)} ${escudo(t, x.a, 18)}</span><b>${x.ga == null ? 'x' : `${x.ga} - ${x.gb}`}</b><span class="sel-tb">${escudo(t, x.b, 18)} ${nomeClube(t, x.b)}</span>${x.pen ? `<small>pên. ${x.pen[0]}-${x.pen[1]}</small>` : x.prorr ? '<small>prorr.</small>' : ''}</div>`;
  function confronto(t, base, ch){
    const i = t.jogos.find(x => x.fase === base + '1' && x.chave === ch), v = t.jogos.find(x => x.fase === base + '2' && x.chave === ch);
    if (!i) return '';
    const fim = v && v.ga != null, w = fim ? vencedorChave(t, base, ch) : null;
    const agA = (i.ga != null ? i.ga : 0) + (v && v.ga != null ? v.gb : 0), agB = (i.gb != null ? i.gb : 0) + (v && v.ga != null ? v.ga : 0);
    const lin = (k, ag) => `<div class="ce-cf-l ${w === k ? 'v' : w ? 'p' : ''}">${escudo(t, k, 18)}${nomeClube(t, k)}<em>${i.ga != null ? ag : ''}</em></div>`;
    return `<div class="ce-cf">${lin(i.a, agA)}${lin(i.b, agB)}<small>${i.ga != null ? `ida ${i.ga}-${i.gb}` : `${String(i.data[2]).padStart(2, '0')}/${String(i.data[1] + 1).padStart(2, '0')}`}${v && v.ga != null ? ` · volta ${v.gb}-${v.ga}${v.pen ? ` · pên. ${v.pen[1]}-${v.pen[0]}` : v.prorr ? ' · prorr.' : ''}` : v ? ` · volta ${String(v.data[2]).padStart(2, '0')}/${String(v.data[1] + 1).padStart(2, '0')}` : ''}</small></div>`;
  }
  function blocoComp(t){
    const C = COMP[t.comp];
    const jogados = t.jogos.filter(x => x.ga != null), prox = t.jogos.filter(x => x.ga == null).sort((a, b) => dataJogo(a) - dataJogo(b));
    const fase = t.campeao ? 'Encerrada' : prox[0] ? NOMES[prox[0].fase] : '';
    const fin = t.jogos.find(x => x.fase === 'fin');
    const mm = MATA.map(([b, n]) => ({ b, n, ch: [...new Set(t.jogos.filter(x => x.fase === b + '1').map(x => x.chave))].sort((a, b) => a - b) })).filter(x => x.ch.length);
    const art = Object.entries(t.art).sort((a, b) => b[1] - a[1]).slice(0, 10).map(([id, n]) => `<div class="sel-art">${escudo(t, t.artClube[id], 18)}<b>${esc(t.artNome[id] || '?')}</b><small class="ce-mudo">${esc(nomeC(t, t.artClube[id]))}</small><em>${n} gol${n > 1 ? 's' : ''}</em></div>`).join('');
    const cl = classificacao(t), meuK = typeof meu === 'function' && meu() ? 'r' + meu().id : '';
    const prox8 = (prox.length ? prox.slice(0, 9) : jogados.slice(-9).reverse());
    return `
      <section class="sel-hero ce-hero ${C.classe}"><div class="sel-hero-l"><span class="sel-trofeu">${C.icone}</span><div><span>${esc(fase)}</span><b>${esc(t.nome)}</b><em>${t.campeao ? `Campeão: ${esc(nomeC(t, t.campeao))} · vice: ${esc(nomeC(t, t.vice))}` : `${Object.keys(t.clubes).length} clubes · ${jogados.length} jogos disputados`}</em></div></div>
        ${t.campeao ? `<div class="sel-campeao ce-camp">${escudo(t, t.campeao, 56)}<b>${esc(nomeC(t, t.campeao))}</b></div>` : ''}</section>
      ${fin ? `<section class="sel-box ce-final"><h4>Final · ${String(fin.data[2]).padStart(2, '0')}/${String(fin.data[1] + 1).padStart(2, '0')}/${fin.data[0]}</h4>${placar(t, fin)}</section>` : ''}
      ${mm.length ? `<section class="sel-box"><h4>Mata-mata</h4><div class="ce-mm">${mm.map(c => `<div class="ce-mmc"><div class="sel-gt">${c.n}</div>${c.ch.map(ch => confronto(t, c.b, ch)).join('')}</div>`).join('')}</div></section>` : ''}
      <div class="sel-cols">
        <section class="sel-box"><h4>${prox.length ? 'Próximos jogos' : 'Últimos jogos'}</h4>${prox8.map(x => placar(t, x)).join('')}</section>
        <section class="sel-box"><h4>Artilharia</h4>${art || '<p class="sel-vazio">Sem gols ainda</p>'}</section>
      </div>
      <section class="sel-box"><h4>Fase de liga</h4>
        <div class="ce-leg"><span><i class="z1"></i>1º–8º: oitavas</span><span><i class="z2"></i>9º–24º: playoff</span><span><i class="z3"></i>25º–36º: eliminados</span></div>
        <div class="ce-tab"><div class="ce-tl cab"><em>#</em><span></span><b>Clube</b><em>J</em><em>V</em><em>E</em><em>D</em><em>GP</em><em>GC</em><em>SG</em><em>P</em></div>
        ${cl.map((l, i) => { const c = t.clubes[l.k]; return `<div class="ce-tl ${i < 8 ? 'z1' : i < 24 ? 'z2' : 'z3'} ${l.k === meuK ? 'meu' : ''}"><em>${i + 1}</em>${escudo(t, l.k, 20)}<b>${nomeClube(t, l.k)} <span class="ce-pais">${bandeira(c.pais, 16)}</span></b><em>${l.j}</em><em>${l.v}</em><em>${l.e}</em><em>${l.d}</em><em>${l.gp}</em><em>${l.gc}</em><em>${l.gp - l.gc > 0 ? '+' : ''}${l.gp - l.gc}</em><em class="p">${l.pts}</em></div>`; }).join('')}</div>
      </section>`;
  }
  function previa(comp, ano){
    const C = COMP[comp], v = vagas()[comp], porPais = {};
    v.forEach(c => (porPais[c.pais] = porPais[c.pais] || []).push(c));
    const cal = DATAS[comp];
    return `<section class="sel-hero ce-hero ${C.classe}"><div class="sel-hero-l"><span class="sel-trofeu">${C.icone}</span><div><span>Próxima edição</span><b>${C.nome} ${ano}-${String(ano + 1).slice(2)}</b><em>36 clubes · sorteio em 28/08/${ano} · fase de liga de ${String(cal.liga[0][2]).padStart(2, '0')}/${String(cal.liga[0][1]).padStart(2, '0')} · final em ${String(cal.fin[2]).padStart(2, '0')}/${String(cal.fin[1]).padStart(2, '0')}/${ano + 1}</em></div></div></section>
      <section class="sel-box"><h4>Classificados até agora (pela situação atual das ligas)</h4><div class="ce-prev">${Object.entries(porPais).map(([pais, l]) => `<div class="ce-prev-p"><div class="ce-prev-h">${bandeira(pais, 20)}<b>${esc(pais)}</b><em>${l.length}</em></div>${l.map(c => `<div class="ce-prev-c">${c.real != null && typeof crest === 'function' && time(c.real) ? crest(time(c.real), 18) : `<span class="ce-esc ce-escf" style="width:18px;height:18px">${bandeira(c.pais, 18)}</span>`}<span>${esc(c.nome)}</span></div>`).join('')}</div>`).join('')}</div></section>`;
  }
  function telaCopasEuropa(){
    F.processar();
    const E = estado(), hoje = dataDia(Math.min(S.dia, S.calendario.length - 1));
    const m = meu(), meuK = m ? 'r' + m.id : '';
    const anos = Object.keys(E.ed).map(Number).sort((a, b) => b - a);
    const fim = (e, c) => !e[c] || e[c].campeao, acabou = e => fim(e, 'ucl') && fim(e, 'uel') && fim(e, 'uecl');
    const ed = anos.map(a => E.ed[a]).find(e => !acabou(e)) || E.ed[anos[0]];
    if (!ui3.aba) ui3.aba = ed && ['ucl', 'uel', 'uecl'].find(c => ed[c] && ed[c].clubes[meuK]) || 'ucl';
    const prox = hoje.getMonth() >= 7 ? hoje.getFullYear() : hoje.getFullYear() - 1;
    const mostrarPrevia = !ed || !ed[ui3.aba] || (acabou(ed) && hoje >= new Date(ed.ano + 1, 6, 1));
    const anoPrev = Math.max(2026, ed ? ed.ano + 1 : prox);
    const corpo = mostrarPrevia ? previa(ui3.aba, anoPrev) : blocoComp(ed[ui3.aba]);
    return `<div class="sel-wrap ce-wrap">
      <div class="sel-abas">${Object.values(COMP).map(c => `<button type="button" class="${ui3.aba === c.id ? 'on' : ''}" data-ce="aba" data-v="${c.id}">${c.tab} ${c.nome}</button>`).join('')}</div>
      ${corpo}
      ${!mostrarPrevia && anos.length > 1 ? `<section class="sel-box"><h4>Campeões</h4><div class="ce-hist">${anos.filter(a => E.ed[a][ui3.aba] && E.ed[a][ui3.aba].campeao).map(a => { const t = E.ed[a][ui3.aba]; return `<span>${a}-${String(a + 1).slice(2)}: ${escudo(t, t.campeao, 16)} <b>${esc(nomeC(t, t.campeao))}</b></span>`; }).join('')}</div></section>` : ''}
    </div>`;
  }
  window.telaCopasEuropa = telaCopasEuropa;
  function compHtml(id){ ui3.aba = id; const h = telaCopasEuropa(); return h.replace(/<div class="sel-abas">[\s\S]*?<\/div>/, ''); }
  window.FOOTVR_COPAS_EUROPA = { edAtual: () => { const E = estado(); const a = Object.keys(E.ed).map(Number).sort((x, y) => y - x); return a.map(y => E.ed[y]).find(e => ['ucl', 'uel', 'uecl'].some(c => e[c] && !e[c].campeao)) || E.ed[a[0]]; }, estado, vagas, processar, classificacao, COMP, compHtml };

  document.addEventListener('click', e => {
    const el = e.target.closest && e.target.closest('[data-ce]'); if (!el || !S) return;
    if (el.dataset.ce === 'aba') { ui3.aba = el.dataset.v; render(); }
  });

  const _render = render;
  render = function(){
    if (S && S.teams && typeof tela !== 'undefined' && tela === 'copaseu') {
      const app = document.getElementById('app');
      document.body.classList.add('has-fm-app');
      app.innerHTML = shell(telaCopasEuropa(), 'Copas Europeias');
      if (typeof renderModal === 'function') renderModal();
      return;
    }
    return _render.apply(this, arguments);
  };

  const css = document.createElement('style');
  css.textContent = `
  .ce-hero.ucl{background:radial-gradient(620px 260px at 0% 40%,rgba(99,102,241,.35),transparent 70%),linear-gradient(120deg,#0B1240,#060A22)}
  .ce-hero.uel{background:radial-gradient(620px 260px at 0% 40%,rgba(249,115,22,.32),transparent 70%),linear-gradient(120deg,#2A1406,#120904)}
  .ce-hero.uecl{background:radial-gradient(620px 260px at 0% 40%,rgba(34,197,94,.3),transparent 70%),linear-gradient(120deg,#062114,#04110B)}
  .ce-esc{display:inline-grid;place-items:center;border-radius:50%;background:var(--sf3,#e5e7eb);color:var(--tx2,#475569);font:800 .62rem var(--fonte,system-ui);flex-shrink:0;vertical-align:middle}
  .ce-escf{background:none;overflow:hidden}.ce-escf img{width:100%;height:auto;max-height:100%;object-fit:cover;border-radius:3px}
.ce-logo{object-fit:contain;flex-shrink:0;vertical-align:middle}
  .ce-lnk{background:none;border:0;padding:0;color:inherit;cursor:pointer;font:inherit;text-align:inherit}
  .ce-lnk:hover b{text-decoration:underline}
  .ce-meu{color:#16a34a !important}
  .ce-mudo{color:var(--tx3,#94a3b8);font-size:.72rem;margin-left:6px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .ce-jogo .sel-ta,.ce-jogo .sel-tb{display:flex;align-items:center;gap:6px;min-width:0}
  .ce-jogo .sel-ta{justify-content:flex-end;text-align:right}
  .ce-jogo > b{white-space:nowrap}
  .ce-jogo .sel-ta b,.ce-jogo .sel-tb b,.ce-tl b b,.ce-cf-l b{font:700 .82rem var(--fonte,system-ui) !important;background:none !important;padding:0 !important;text-align:inherit !important;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:var(--ink,#0f172a)}
  .ce-jogo .sel-ta .ce-lnk,.ce-jogo .sel-tb .ce-lnk{min-width:0;overflow:hidden;display:flex}
  .ce-jogo .sel-ta > b,.ce-jogo .sel-tb > b{min-width:0}
  .ce-final .sel-jogo{font-size:1.02rem}
  .ce-mm{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:14px}
  .ce-mmc{display:flex;flex-direction:column;gap:8px}
  .ce-cf{border:1px solid var(--bd,#e5e7eb);border-radius:12px;padding:8px 10px;background:var(--sf2,#f8fafc)}
  .ce-cf-l{display:flex;align-items:center;gap:7px;font-size:.84rem;padding:2px 0;min-width:0}
  .ce-cf-l b{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-weight:700}
  .ce-cf-l .ce-escf{background:none;overflow:hidden}.ce-escf img{width:100%;height:auto;max-height:100%;object-fit:cover;border-radius:3px}
  .ce-lnk{min-width:0;overflow:hidden}
  .ce-cf-l em{margin-left:auto;font:900 .92rem var(--fonte-num,system-ui);font-style:normal}
  .ce-cf-l.v b{font-weight:900}.ce-cf-l.p{opacity:.5}
  .ce-cf small{display:block;color:var(--tx3,#94a3b8);font-size:.7rem;margin-top:3px}
  .ce-leg{display:flex;gap:14px;flex-wrap:wrap;font-size:.74rem;color:var(--tx2,#475569);margin-bottom:8px}
  .ce-leg i{display:inline-block;width:10px;height:10px;border-radius:3px;margin-right:5px;vertical-align:-1px}
  .ce-leg i.z1,.ce-tl.z1{--z:#16a34a}.ce-leg i.z2,.ce-tl.z2{--z:#f59e0b}.ce-leg i.z3,.ce-tl.z3{--z:#cbd5e1}
  .ce-leg i{background:var(--z)}
  .ce-tab{display:grid;grid-template-columns:1fr;gap:2px}
  .ce-tl{display:grid;grid-template-columns:28px 22px minmax(0,1fr) repeat(8,32px);align-items:center;gap:6px;padding:6px 8px;border-radius:8px;font-size:.84rem;box-shadow:inset 3px 0 0 var(--z,transparent)}
  .ce-tl:nth-child(even){background:var(--sf2,#f8fafc)}
  .ce-tl.cab{box-shadow:none;background:none !important;font-size:.68rem;text-transform:uppercase;letter-spacing:.06em;color:var(--tx3,#94a3b8);font-weight:800}
  .ce-tl em{font-style:normal;text-align:center;font-variant-numeric:tabular-nums;color:var(--tx2,#475569)}
  .ce-tl em.p{font-weight:900;color:var(--ink,#0f172a)}
  .ce-tl b{display:flex;align-items:center;gap:6px;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-weight:700}
  .ce-tl.meu{background:rgba(22,163,74,.1) !important}
  .ce-pais{display:inline-flex;opacity:.9}
  .ce-prev{display:grid;grid-template-columns:repeat(auto-fill,minmax(190px,1fr));gap:12px}
  .ce-prev-p{border:1px solid var(--bd,#e5e7eb);border-radius:12px;padding:10px;background:var(--sf2,#f8fafc)}
  .ce-prev-h{display:flex;align-items:center;gap:7px;margin-bottom:6px;font-size:.86rem}
  .ce-prev-h em{margin-left:auto;font-style:normal;font-weight:900;color:var(--tx3,#94a3b8)}
  .ce-prev-c{display:flex;align-items:center;gap:7px;font-size:.8rem;padding:2px 0}
  .ce-hist{display:flex;flex-wrap:wrap;gap:8px 18px;font-size:.84rem}
  .ce-hist span{display:inline-flex;align-items:center;gap:6px}
  .ce-camp img,.ce-camp svg{border-radius:8px}
  @media (max-width:640px){.ce-tl{grid-template-columns:22px 20px minmax(0,1fr) 28px 28px 32px;}.ce-tl > em:nth-of-type(3),.ce-tl > em:nth-of-type(4),.ce-tl > em:nth-of-type(5){display:none}}
  `;
  document.head.appendChild(css);
})();
