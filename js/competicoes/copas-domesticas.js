/* =====================================================================
   FootVR · v6.0 · MOTOR DAS COPAS DOMÉSTICAS
   ---------------------------------------------------------------------
   Uma edição por ano e por copa, com os clubes e elencos atuais do save.
   Cada fase tem datas próprias. Nas fases de ida e volta AS DUAS PARTIDAS
   são sempre simuladas (a segunda depois da primeira), soma dos placares
   e pênaltis se empatar. A edição avança sozinha com o passar dos dias.
   ===================================================================== */
(function(){
  'use strict';
  const DADOS = window.COPAS_DOMESTICAS, POR_ID = window.COPAS_DOMESTICAS_POR_ID;
  if (!DADOS || !POR_ID) return;

  const DIA = 864e5;
  const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[c]));
  const REGIAO = {
    NE: ['BA','CE','PE','AL','PB','RN','SE','MA','PI'],
    NC: ['AC','AP','AM','PA','RO','RR','TO','GO','MT','MS','DF'],
    SS: ['PR','SC','RS','SP','RJ','ES','MG']
  };
  const FASE_NOME = { 2:'Final', 4:'Semifinal', 8:'Quartas de final', 16:'Oitavas de final', 32:'16-avos de final', 64:'32-avos de final', 128:'64-avos de final' };
  const FASE_KEY  = { 2:'final', 4:'sf', 8:'qf', 16:'r16', 32:'r32', 64:'r64', 128:'r128' };

  function estado(){
    if (!S.copasDom || S.copasDom.v !== 1) S.copasDom = { v:1, ed:{}, art:{} };
    if (!S.copasDom.art) S.copasDom.art = {};
    return S.copasDom;
  }
  function anoSave(){
    try { if (typeof anoTemp === 'function') return anoTemp(); } catch (e) {}
    return 2026;
  }
  function hoje(){
    try {
      if (S && S.calendario && typeof dataDia === 'function') {
        const d = dataDia(Math.min(Math.max(S.dia || 0, 0), S.calendario.length - 1));
        if (d instanceof Date && !isNaN(d.getTime())) return d;
      }
    } catch (e) {}
    return new Date();
  }
  function data(anoN, md){
    const ultimoDia = new Date(anoN, md[0], 0).getDate();
    return new Date(anoN, md[0] - 1, Math.min(md[1], ultimoDia)).getTime();
  }
  function janela(cup, anoN){
    const a = data(anoN, cup.ini);
    let b = data(anoN, cup.fim);
    if (b <= a) b = data(anoN + 1, cup.fim);
    if (b - a < DIA) b = a + 30 * DIA;
    return [a, b];
  }

  /* ---------------------- clubes e elencos do save ---------------------- */
  let garantidoPara = null;
  function garantirClubes(){
    if (garantidoPara === S) return;
    garantidoPara = S;
    const G = {
      PL:'garantirPremierLeague', CH:'garantirChampionship',
      LL:'garantirLaLiga', LL2:'garantirLaLiga2',
      BL:'garantirBundesliga', BL2:'garantirBundesliga2',
      SA:'garantirSerieAIta', SB:'garantirSerieBIta',
      L1:'garantirLigue1', L2:'garantirLigue2',
      LP:'garantirLigaPortugal', LP2:'garantirLigaPortugal2',
      TR:'garantirSuperLig', SPL:'garantirSaudiProLeague', MLS:'garantirMLS', S:'garantirSulAmericanos'
    };
    Object.keys(G).forEach(k => { try { if (typeof window[G[k]] === 'function') window[G[k]](); } catch (e) {} });
    try { if (typeof window.garantirLigasExtras === 'function') window.garantirLigasExtras(); } catch (e) {}
  }

  const CLUBES_REAIS_2026 = {
    copanordeste: [
      'ASA', 'Fluminense-PI', 'Itabaiana', 'Sousa', 'Vitória',
      'Botafogo-PB', 'CRB', 'Confiança', 'Juazeirense', 'Piauí',
      'América-RN', 'Ceará', 'Ferroviário', 'Imperatriz', 'Sport',
      'ABC', 'Fortaleza', 'Jacuipense', 'Maranhão', 'Retrô'
    ],
    copaverde: [
      // Copa Norte (12)
      'Paysandu', 'Remo', 'Águia de Marabá', 'Amazonas', 'Nacional-AM', 'Independência',
      'Galvez', 'Porto Velho', 'Guaporé', 'GAS', 'Monte Roraima', 'Trem',
      // Copa Centro-Oeste (12)
      'Atlético-GO', 'Vila Nova', 'Anápolis', 'Cuiabá', 'Primavera-MT', 'Operário-MS',
      'Gama', 'Capital-DF', 'Tocantinópolis', 'Araguaína', 'Rio Branco-ES', 'Porto Vitória'
    ],
    apertura: [
      'Boca Juniors', 'River Plate', 'Racing Club', 'Independiente', 'San Lorenzo', 'Estudiantes',
      'Vélez Sarsfield', 'Rosario Central', 'Newell\'s Old Boys', 'Talleres', 'Belgrano', 'Lanús',
      'Argentinos Juniors', 'Huracán', 'Defensa y Justicia', 'Gimnasia La Plata', 'Banfield', 'Tigre',
      'Platense', 'Godoy Cruz', 'Unión', 'Barracas Central', 'Central Córdoba', 'Sarmiento',
      'Instituto', 'Atlético Tucumán', 'Deportivo Riestra', 'Independiente Rivadavia',
      'Gimnasia de Mendoza', 'Estudiantes de Río Cuarto'
    ]
  };
  CLUBES_REAIS_2026.clausura = CLUBES_REAIS_2026.apertura;

  function normNome(s){ return String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]/g, ''); }

  function timesDaCopa(cup){
    garantirClubes();
    if (!S || !S.teams) return [];
    const uf = t => { try { return typeof ufDe === 'function' ? ufDe(t) : (t.uf || ''); } catch (e) { return t.uf || ''; } };
    const regiaoOk = t => !cup.regiao || (REGIAO[cup.regiao] || []).includes(uf(t));
    const paisOk = t => !cup.paisFiltro || (t.pais || '') === cup.paisFiltro;
    const divsOk = cup.divs.includes('C') ? cup.divs.concat(['L']) : cup.divs;
    const vistos = new Set(), out = [];

    // Se há lista oficial 2026 (Copa do Nordeste 20, Copa Verde 24, Argentina 30), monta com os times reais + virtuais se faltarem em S.teams
    const lista2026 = CLUBES_REAIS_2026[cup.id];
    if (lista2026) {
      const cores = ['#16a34a', '#2563eb', '#dc2626', '#ca8a04', '#7c3aed', '#0f766e', '#ea580c', '#1e293b'];
      const candPais = S.teams.filter(t => paisOk(t) && (cup.pais === 'Brasil' ? ['A', 'B', 'C', 'L'].includes(t.div) : true));
      lista2026.forEach((nome, idx) => {
        const nk = normNome(nome);
        const real = candPais.find(t => normNome(t.name) === nk)
          || candPais.find(t => nk.length >= 6 && (normNome(t.name).includes(nk) || nk.includes(normNome(t.name))));
        if (real && !vistos.has(normNome(real.name))) {
          vistos.add(normNome(real.name));
          out.push(real);
        } else if (!vistos.has(nk)) {
          vistos.add(nk);
          out.push({ id: 'v_' + cup.id + '_' + idx, name: nome, short: nome.slice(0, 3).toUpperCase(), c1: cores[idx % cores.length], c2: '#ffffff', base: 60 + (idx % 9), virtual: true });
        }
      });
      return out;
    }

    S.teams.filter(t => divsOk.includes(t.div) && paisOk(t) && regiaoOk(t))
      .sort((a, b) => (b.base || 0) - (a.base || 0))
      .forEach(t => {
        const k = normNome(t.name);
        if (!k || vistos.has(k)) return;
        vistos.add(k); out.push(t);
      });
    return out;
  }

  /* ------------------------------ simulação ------------------------------ */
  function forca(id, ed){
    if (typeof id === 'string' && ed && ed.clubes) {
      const vc = ed.clubes.find(c => c.id === id);
      if (vc) return vc.base || 62;
    }
    const t = S && S.teams && S.teams[id];
    if (!t) return 60;
    try { if (typeof mediaOvr === 'function') { const v = mediaOvr(t); if (v > 20) return v; } } catch (e) {}
    return t.base || 60;
  }
  function gols(casa, fora, ed){
    let l = .95 + (forca(casa, ed) - forca(fora, ed)) / 26 + .22;
    l = Math.max(.18, Math.min(3.8, l));
    const E = Math.exp(-l); let k = 0, p = 1;
    do { k++; p *= Math.random(); } while (p > E);
    return k - 1;
  }
  function pen(){
    try { if (typeof penaltis === 'function') return penaltis(); } catch (e) {}
    return [rnd(2, 5), rnd(2, 5)];
  }
  function artilheiro(ed, id, n){
    if (!n || !ed) return;
    if (!ed.art) ed.art = {};
    const t = S && S.teams && S.teams[id];
    if (t && t.players && t.players.length) {
      const p = t.players[rnd(0, t.players.length - 1)], k = id + '|' + p.name;
      if (!ed.art[k]) ed.art[k] = { nome:p.name, clube:t.name, g:0, a:0 };
      ed.art[k].g += n;
    } else if (ed.clubes) {
      const vc = ed.clubes.find(c => c.id === id);
      if (vc) {
        const nm = ['Gabriel', 'Lucas', 'Matheus', 'Pedro', 'Rafael', 'Diego'][rnd(0, 5)] + ' ' + ['Silva', 'Souza', 'Costa', 'Lima', 'Pereira'][rnd(0, 4)];
        const k = id + '|' + nm;
        if (!ed.art[k]) ed.art[k] = { nome:nm, clube:vc.nome, g:0, a:0 };
        ed.art[k].g += n;
      }
    }
  }

  // confrontos: 1º jogo em casa de h; 2º jogo em casa de a
  function jogarPerna(ed, tie, perna){
    if (perna === 1) {
      tie.j1 = { gh: gols(tie.h, tie.a, ed), ga: gols(tie.a, tie.h, ed) };
      artilheiro(ed, tie.h, tie.j1.gh); artilheiro(ed, tie.a, tie.j1.ga);
      return;
    }
    tie.j2 = { gh: gols(tie.a, tie.h, ed), ga: gols(tie.h, tie.a, ed) };
    artilheiro(ed, tie.a, tie.j2.gh); artilheiro(ed, tie.h, tie.j2.ga);
    const th = tie.j1.gh + tie.j2.ga, ta = tie.j1.ga + tie.j2.gh;
    tie.gh = th; tie.ga = ta;
    if (th === ta) {
      let p; try { p = pen(); } catch (e) { p = [3, 2]; }
      tie.pen = p.slice(); tie.j2.pen = [p[1], p[0]];
    }
    tie.venc = th > ta ? tie.h : (th < ta ? tie.a : (tie.pen[0] > tie.pen[1] ? tie.h : tie.a));
  }
  function jogarUnico(ed, tie){
    tie.gh = gols(tie.h, tie.a, ed); tie.ga = gols(tie.a, tie.h, ed);
    artilheiro(ed, tie.h, tie.gh); artilheiro(ed, tie.a, tie.ga);
    if (tie.gh === tie.ga) {
      let p; try { p = pen(); } catch (e) { p = [3, 2]; }
      tie.pen = p.slice();
    }
    tie.venc = tie.gh > tie.ga ? tie.h : (tie.ga > tie.gh ? tie.a : (tie.pen && tie.pen[0] > tie.pen[1] ? tie.h : tie.a));
  }
  const pronto = t => !!(t && t.venc != null);

  /* --------------------------- criação da edição -------------------------- */
  function classificar(g){
    const base = id => { const t = S && S.teams && S.teams[id]; return t ? (t.base || 0) : 0; };
    return (g.tab || []).slice().sort((x, y) => (y.pts - x.pts) || (y.sg - x.sg) || (y.gf - x.gf) || (base(y.id) - base(x.id)));
  }
  function criar(cup, anoN){
    const lista = timesDaCopa(cup);
    if (lista.length < 2) return null;
    let n = Math.min(cup.max, lista.length);
    if (!cup.grupos) n = Math.pow(2, Math.floor(Math.log2(Math.max(2, n))));
    if (n < 2) return null;
    let selecionados = lista.slice(0, n);
    // Em 2026, usa os confrontos reais oficiais de Supercopas (ex: Flamengo x Corinthians; Estudiantes x Ind. Rivadavia / Rosario Central)
    if (anoN === 2026 && Array.isArray(cup.paresFixos2026) && cup.paresFixos2026.length === 2 && cup.max === 2) {
      const normN = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
      const achar = alvo => {
        const na = normN(alvo);
        return lista.find(t => normN(t.name) === na) || lista.find(t => normN(t.name).includes(na) || na.includes(normN(t.name)));
      };
      const t1 = achar(cup.paresFixos2026[0]);
      const t2 = achar(cup.paresFixos2026[1]);
      if (t1 && t2 && t1.id !== t2.id) selecionados = [t1, t2];
      else if (t1) selecionados = [t1, lista.find(t => t.id !== t1.id) || lista[1]];
    }
    const escolhidos = selecionados.map(t => ({ id:t.id, nome:t.name, c1:t.c1, c2:t.c2, base:t.base }));
    const [a, b] = janela(cup, anoN);
    const conf = [], fases = [];
    let atual = escolhidos.map(c => c.id);
    let rodada = 0;

    // torneios com fase de grupos (Apertura, Clausura, Copa do Nordeste, Copa Verde etc.)
    if (cup.grupos && atual.length >= cup.grupos * 2) {
      const qtdGrupos = Math.min(cup.grupos, Math.floor(atual.length / 2));
      const q = Math.max(2, Math.min(15, Math.floor(atual.length / qtdGrupos)));
      const ord = anoN === 2026 ? atual.slice() : atual.slice().sort(() => Math.random() - .5);
      const grupos = [];
      const nomesGrupos = cup.id === 'copaverde'
        ? ['Copa Norte · Grupo A', 'Copa Norte · Grupo B', 'Copa Centro-Oeste · Grupo A', 'Copa Centro-Oeste · Grupo B']
        : (cup.id === 'apertura' || cup.id === 'clausura')
          ? ['Zona A', 'Zona B']
          : null;
      for (let gi = 0; gi < qtdGrupos; gi++) {
        const ids = [];
        for (let k = gi; k < qtdGrupos * q && k < ord.length; k += qtdGrupos) ids.push(ord[k]);
        const tab = ids.map(id => ({ id, pts:0, j:0, v:0, e:0, d:0, gf:0, gc:0, sg:0 }));
        const jogos = [];
        for (let i = 0; i < ids.length; i++) for (let j = i + 1; j < ids.length; j++) jogos.push({ h:ids[i], a:ids[j], gh:null, ga:null });
        grupos.push({ nome: (nomesGrupos && nomesGrupos[gi]) || ('Grupo ' + String.fromCharCode(65 + gi)), ids, jogos, tab, venc:null });
      }
      conf.push({ nome:'Fase de grupos', grupos:true, duas:false, d1:a, d2:null });
      fases.push(grupos);
      const classif = (cup.id === 'apertura' || cup.id === 'clausura') ? Math.min(8, Math.max(2, Math.floor(q / 2))) : Math.min(2, Math.max(1, Math.floor(q / 2)));
      const qtdKO = Math.pow(2, Math.floor(Math.log2(Math.max(2, qtdGrupos * classif))));
      atual = new Array(qtdKO).fill(null); // Mata-mata fica "A definir" até a fase de grupos terminar!
      rodada = 1;
    }

    const total = rodada + Math.ceil(Math.log2(Math.max(2, atual.length)));
    for (; rodada < total && atual.length > 1; rodada++) {
      const qtd = atual.length;
      const chave = FASE_KEY[qtd] || 'qf';
      const duas = cup.duplas.includes(chave) || (cup.final4 && chave === 'sf' && cup.duplas.includes('sf'));
      const inicio = a + (b - a) * rodada / total;
      const fimFase = a + (b - a) * (rodada + 1) / total;
      conf.push({ nome: FASE_NOME[qtd] || `${qtd} clubes`, duas, d1: inicio, d2: duas ? inicio + (fimFase - inicio) * .55 : null });
      const temDefinidos = atual.every(x => x != null);
      const ord = temDefinidos ? atual.slice().sort(() => Math.random() - .5) : atual;
      const pares = [];
      for (let i = 0; i < ord.length; i += 2) pares.push({ h: ord[i], a: ord[i + 1] != null ? ord[i + 1] : null, gh:null, ga:null, pen:null, venc:null });
      fases.push(pares);
      atual = new Array(pares.length).fill(null);
    }
    return { v:2, ano:anoN, id:cup.id, nome:cup.nome, oficial:cup.oficial, pais:cup.pais, iso:cup.iso,
      nota:cup.nota, tipo:cup.tipo, clubes:escolhidos, conf, fases, art:{}, campeao:null, vice:null, criado:Date.now() };
  }

  /* --------------------------- avanço por data --------------------------- */
  function processar(){
    if (!S || !S.teams) return;
    const ed = estado(), agora = hoje().getTime();
    let mudou = false;
    DADOS.forEach(cup => {
      const chave = anoSave() + ':' + cup.id;
      let t = ed.ed[chave];
      if (!t && agora >= data(anoSave(), cup.ini) - 3 * DIA) {
        t = criar(cup, anoSave());
        if (t) { ed.ed[chave] = t; mudou = true; }
      }
      if (!t) return;
      t.fases.forEach((fase, i) => {
        const c = t.conf[i]; if (!c) return;

        // fase de grupos: todos os jogos do grupo e a classificação
        if (c.grupos) {
          fase.forEach(g => {
            if (!g || !g.jogos) return;
            g.jogos.forEach(j => {
              if (j.gh != null || agora < c.d1) return;
              j.gh = gols(j.h, j.a, t); j.ga = gols(j.a, j.h, t);
              artilheiro(t, j.h, j.gh); artilheiro(t, j.a, j.ga);
              mudou = true;
            });
            if (!g.jogos.every(j => j.gh != null)) return;
            g.tab.forEach(x => { x.j = 0; x.v = 0; x.e = 0; x.d = 0; x.gf = 0; x.gc = 0; x.sg = 0; x.pts = 0; });
            g.jogos.forEach(j => {
              const th = g.tab.find(x => x.id === j.h), ta = g.tab.find(x => x.id === j.a);
              if (!th || !ta) return;
              th.j++; ta.j++; th.gf += j.gh; th.gc += j.ga; ta.gf += j.ga; ta.gc += j.gh;
              if (j.gh > j.ga) { th.v++; ta.d++; th.pts += 3; }
              else if (j.gh < j.ga) { ta.v++; th.d++; ta.pts += 3; }
              else { th.e++; ta.e++; th.pts++; ta.pts++; }
            });
            g.tab.forEach(x => { x.sg = x.gf - x.gc; });
            g.venc = 1;
          });
          if (i + 1 < t.fases.length && !(t.fases[i + 1] || []).some(p => p && p.h != null) && fase.length && fase.every(pronto)) {
            const classif = (t.id === 'apertura' || t.id === 'clausura') ? Math.min(8, Math.max(2, Math.floor((fase[0].ids || []).length / 2))) : Math.min(2, Math.max(1, Math.floor((fase[0].ids || []).length / 2)));
            const vencedores = [];
            fase.forEach(g => classificar(g).slice(0, classif).forEach(x => vencedores.push(x.id)));
            const pow2 = Math.pow(2, Math.floor(Math.log2(Math.max(2, vencedores.length))));
            const v2 = vencedores.slice(0, pow2);
            const pares = [];
            for (let k = 0; k < v2.length; k += 2) pares.push({ h:v2[k], a:v2[k + 1] != null ? v2[k + 1] : v2[k], gh:null, ga:null, pen:null, venc:null });
            t.fases[i + 1] = pares; mudou = true;
          }
          return;
        }

        fase.forEach(tie => {
          if (tie.h == null || tie.a == null || tie.h === tie.a) return;
          if (c.duas) {
            if (!tie.j1 && agora >= c.d1) { jogarPerna(t, tie, 1); mudou = true; }
            if (tie.j1 && !tie.j2 && agora >= (c.d2 || c.d1)) { jogarPerna(t, tie, 2); mudou = true; }
          } else {
            if (tie.gh == null && agora >= c.d1) { jogarUnico(t, tie); mudou = true; }
          }
        });
        if (i + 1 < t.fases.length && !(t.fases[i + 1] || []).some(p => p && p.h != null) && fase.length && fase.every(pronto)) {
          const vencedores = fase.map(p => p.venc), pares = [];
          for (let k = 0; k < vencedores.length; k += 2) pares.push({ h:vencedores[k], a:vencedores[k + 1] != null ? vencedores[k + 1] : vencedores[k], gh:null, ga:null, pen:null, venc:null });
          t.fases[i + 1] = pares; mudou = true;
        }
      });
      const ultima = t.fases[t.fases.length - 1] || [];
      if (!t.campeao && ultima.length && ultima.every(pronto)) {
        const cam = ultima[0].venc;
        t.campeao = cam; t.vice = cam === ultima[0].h ? ultima[0].a : ultima[0].h;
        mudou = true;
        try {
          const time = S.teams[cam];
          if (time && time.id === S.user) {
            if (typeof tituloEsp === 'function') tituloEsp(cam, t.nome, `${t.nome} ${t.ano}`);
            if (typeof noticia === 'function') noticia(`${time.name} é campeão da ${t.nome}!`);
          }
        } catch (e) {}
      }
    });
    if (mudou) { try { salvar(); } catch (e) {} }
  }

  /* ------------------------------- interface ------------------------------ */
  const flag = iso => `<img class="cd-flag" src="https://flagcdn.com/w40/${iso}.png" width="20" height="14" alt="">`;
  const nomeTime = (id, ed) => {
    if (id == null) return 'A definir';
    const t = S && S.teams && S.teams[id];
    if (t) return esc(t.name.length > 16 && t.short ? t.short : t.name);
    if (ed && ed.clubes) { const vc = ed.clubes.find(c => c.id === id); if (vc) return esc(vc.nome); }
    return 'A definir';
  };
  const escudo = (id, ed) => {
    if (id == null) return '';
    const t = S && S.teams && S.teams[id];
    if (t && typeof crest === 'function') return crest(t, 14);
    if (ed && ed.clubes) {
      const vc = ed.clubes.find(c => c.id === id);
      if (vc) return `<span style="display:inline-flex;align-items:center;justify-content:center;width:16px;height:16px;border-radius:50%;background:${vc.c1 || '#334155'};color:#fff;font-size:8px;font-weight:900;margin-right:3px">${esc((vc.nome || '?').slice(0, 2).toUpperCase())}</span>`;
    }
    return '';
  };

  function tabelaGrupo(g, ed){
    const linhas = classificar(g).map((x, i) => {
      return `<tr class="${x.id === S.user ? 'meu' : ''}"><td>${i + 1}</td><td style="text-align:left">${escudo(x.id, ed)} ${nomeTime(x.id, ed)}</td><td>${x.j}</td><td>${x.v}</td><td>${x.e}</td><td>${x.d}</td><td>${x.sg > 0 ? '+' : ''}${x.sg}</td><td><b>${x.pts}</b></td></tr>`;
    }).join('');
    return `<div class="cd-grupo"><b>${esc(g.nome)}</b><table class="cd-tab"><thead><tr><td>#</td><td style="text-align:left">Clube</td><td>J</td><td>V</td><td>E</td><td>D</td><td>SG</td><td>Pts</td></tr></thead><tbody>${linhas}</tbody></table></div>`;
  }

  function linha(tie, duas, meu, ed){
    const fim = pronto(tie);
    let h = `<div class="cd-tie ${meu ? 'meu' : ''}">`;
    h += `<div class="cd-j"><small>1º jogo</small><b>${escudo(tie.h, ed)}${nomeTime(tie.h, ed)}</b><span>${tie.j1 && tie.j1.gh != null ? tie.j1.gh + ' × ' + tie.j1.ga : tie.gh != null && !duas ? tie.gh + ' × ' + tie.ga : '–'}</span><b>${nomeTime(tie.a, ed)}${escudo(tie.a, ed)}</b></div>`;
    if (duas) h += `<div class="cd-j"><small>2º jogo</small><b>${escudo(tie.a, ed)}${nomeTime(tie.a, ed)}</b><span>${tie.j2 && tie.j2.gh != null ? tie.j2.gh + ' × ' + tie.j2.ga : '–'}</span><b>${nomeTime(tie.h, ed)}${escudo(tie.h, ed)}</b></div>`;
    if (fim) h += `<div class="cd-res">Soma ${nomeTime(tie.h, ed)} ${tie.gh} × ${tie.ga} ${nomeTime(tie.a, ed)}${tie.pen ? ` · pênaltis ${tie.pen[0]} × ${tie.pen[1]}` : ''} · <strong>${nomeTime(tie.venc, ed)} passa</strong></div>`;
    return h + '</div>';
  }

  function htmlCupa(id){
    const cup = POR_ID[id];
    if (!cup) return '';
    processar();
    const anoN = anoSave(), chave = anoN + ':' + id, agora = hoje().getTime();
    let ed = estado().ed[chave];
    // Atualiza edições antigas (v1) que tinham poucos times ou artilharia misturada
    if (ed && ed.v !== 2) { delete estado().ed[chave]; ed = null; }
    const dataSorteio = data(anoN, cup.ini);
    const antesDoSorteio = agora < dataSorteio - 3 * DIA && cup.tipo !== 'supercopa';
    if (!ed && antesDoSorteio) {
      const lista = timesDaCopa(cup).slice(0, cup.max);
      const dtStr = `${String(cup.ini[1]).padStart(2, '0')}/${String(cup.ini[0]).padStart(2, '0')}/${anoN}`;
      const meuNaLista = lista.some(t => t.id === S.user);
      return `<section class="card" style="margin-top:18px">
        <div class="card-tit"><h2 style="margin:0">${flag(cup.iso)} ${esc(cup.nome)} ${anoN}</h2><span class="mudo">${esc(cup.oficial)}</span></div>
        <div style="background:#eff6ff;border:1px solid #bfdbfe;border-radius:10px;padding:12px 16px;margin:10px 0 14px;color:#1e40af;font-size:.86rem">
          <b>🔮 Sorteio oficial agendado para ${dtStr}</b> — os grupos e confrontos ainda não foram sorteados. ${meuNaLista ? 'Seu clube está classificado para esta edição.' : 'Seu clube não disputa esta edição.'}
        </div>
        <p class="mudo" style="margin:0 0 12px;font-size:.8rem">${esc(cup.nota)}</p>
        <h4 style="margin:0 0 8px;font-size:.82rem;text-transform:uppercase;color:var(--tx3)">Clubes confirmados (${lista.length})</h4>
        <div style="display:flex;flex-wrap:wrap;gap:8px">
          ${lista.map(t => `<span style="display:inline-flex;align-items:center;gap:6px;padding:5px 10px;border-radius:8px;background:var(--sf2);border:1px solid ${t.id === S.user ? '#16a34a' : 'var(--bd)'};font-size:.8rem;font-weight:700">${t.virtual ? `<span style="width:14px;height:14px;border-radius:50%;background:${t.c1};display:inline-block"></span>` : (typeof crest === 'function' ? crest(t, 16) : '')} ${esc(t.name)}</span>`).join('')}
        </div>
      </section>`;
    }
    if (!ed) {
      ed = criar(cup, anoN);
      if (ed) { estado().ed[chave] = ed; try { salvar(); } catch (e) {} }
    }
    if (!ed) return `<section class="card" style="margin-top:18px"><div class="card-tit"><h2>${flag(cup.iso)} ${esc(cup.nome)}</h2><span class="mudo">${esc(cup.oficial)}</span></div><p>A edição de ${anoN} ainda vai começar. ${esc(cup.nota)}</p></section>`;
    const participa = ed.clubes.some(c => c.id === S.user);
    const vivo = ed.fases.some((f, i) => ed.conf[i] && ed.conf[i].grupos
      ? f.some(g => (g.ids || []).includes(S.user) && !pronto(g))
      : f.some(t => (t.h === S.user || t.a === S.user) && !pronto(t)));
    const status = ed.campeao != null ? `Campeã: <b>${nomeTime(ed.campeao, ed)}</b>. Vice: ${nomeTime(ed.vice, ed)}.`
      : !participa ? 'Seu clube não está nesta edição.' : vivo ? 'Seu clube ainda está vivo na disputa.' : 'Seu clube foi eliminado.';
    const colunas = ed.conf.map((c, i) => {
      const fase = ed.fases[i] || [];
      let corpo;
      if (c.grupos) {
        corpo = fase.length ? fase.map(g => tabelaGrupo(g, ed)).join('') : '<div class="cd-vazio">a definir</div>';
      } else {
        const meus = fase.filter(t => t.h === S.user || t.a === S.user);
        const outros = fase.filter(t => t.h !== S.user && t.a !== S.user);
        const lista = meus.concat(outros);
        corpo = lista.length ? lista.map(t => linha(t, c.duas, t.h === S.user || t.a === S.user, ed)).join('')
          : '<div class="cd-vazio">a definir</div>';
      }
      const temTimes = c.grupos ? fase.length > 0 : fase.some(t => t && t.h != null);
      const fim = fase.length && fase.every(pronto);
      return `<div class="cd-col"><div class="cd-fase"><b>${esc(c.nome)}</b><span class="${fim ? 'ok' : temTimes ? 'live' : 'soon'}">${fim ? 'concluída' : temTimes ? 'em andamento' : 'a definir'}${c.duas ? ' · ida e volta' : c.grupos ? ' · grupos' : ''}</span></div>${corpo}</div>`;
    }).join('');
    const artilheiros = Object.values(ed.art || {}).sort((x, y) => y.g - x.g).slice(0, 5);
    return `<section class="card" style="margin-top:18px"><div class="card-tit"><h2 style="margin:0">${flag(cup.iso)} ${esc(cup.nome)} ${anoN}</h2><span class="mudo">${esc(cup.oficial)}</span></div>
      <p style="margin:0 0 6px"><b>${status}</b></p><p class="mudo" style="margin:0 0 12px;font-size:.76rem">${esc(cup.nota)}</p>
      <div class="cd-grid">${colunas}</div>
      ${artilheiros.length ? `<div class="cd-art"><b>Artilheiros:</b> ${artilheiros.map(a => `${esc(a.nome)} (${esc(a.clube)}, ${a.g} gols)`).join(' · ')}</div>` : ''}</section>`;
  }

  // lista de copas dentro da tela do país (América do Sul)
  const SULA_ABA = { arg:'Argentina', col:'Colômbia', chi:'Chile', ecu:'Equador', per:'Peru', uru:'Uruguai', par:'Paraguai', bol:'Bolívia', ven:'Venezuela' };
  function htmlCopasPais(pais){
    const lista = DADOS.filter(c => c.pais === pais);
    if (!lista.length) return '';
    try { processar(); } catch (e) {}
    const cards = lista.map(c => {
      const ed = estado().ed[anoSave() + ':' + c.id];
      const txt = !ed ? 'A edição ainda não começou'
        : ed.campeao != null ? 'Campeã: ' + nomeTime(ed.campeao)
        : 'Em andamento';
      const formato = c.grupos ? 'grupos + mata-mata' : c.duplas.length ? 'ida e volta' : 'jogo único';
      return `<button type="button" class="cd-cp" data-acao="comp" data-v="cd_${c.id}"><b>${flag(c.iso)} ${esc(c.nome)}</b><small>${esc(formato)} · ${esc(txt)}</small></button>`;
    }).join('');
    return `<section class="card cd-cps-card" style="margin-top:16px"><div class="card-tit"><h2>🏆 Copas de ${esc(pais)} · ${anoSave()}</h2><span class="mudo">clique para ver a chave</span></div><div class="cd-cps">${cards}</div></section>`;
  }

  const css = document.createElement('style');
  css.textContent = `
  .cd-flag{vertical-align:-2px;margin-right:5px;border-radius:2px}
  .cd-grid{display:flex;gap:12px;overflow-x:auto;padding-bottom:8px}
  .cd-col{min-width:218px;max-width:255px;flex:1 0 218px;border:1px solid var(--bd,#e5e7eb);border-radius:12px;background:var(--sf2,#f8fafc);padding:9px}
  .cd-fase{display:flex;justify-content:space-between;align-items:center;gap:6px;margin-bottom:8px;padding:7px 9px;border-radius:9px;border:1px solid var(--bd,#e5e7eb);background:linear-gradient(135deg,rgba(37,99,235,.07),rgba(22,163,74,.06))}
  .cd-fase b{font:800 .68rem var(--fonte,system-ui);text-transform:uppercase;letter-spacing:.05em;color:#1e3a8a;line-height:1.2}
  .cd-fase span{font-size:.6rem;color:var(--tx2,#475569);font-weight:800;text-align:right;white-space:nowrap}
  .cd-fase span.live{color:#15803d}
  .cd-fase span.ok{color:#64748b}
  .cd-fase span.soon{color:#1d4ed8}
  .cd-tie{border:1px solid var(--bd,#e5e7eb);border-radius:9px;background:var(--sf,#fff);padding:7px 8px;margin-bottom:7px}
  .cd-tie.meu{border-color:#16a34a;box-shadow:0 0 0 2px rgba(22,163,74,.14)}
  .cd-j{display:flex;align-items:center;gap:5px;flex-wrap:wrap;font-size:.73rem;color:var(--tx2,#475569);margin-bottom:3px}
  .cd-j small{width:100%;font-size:.58rem;font-weight:800;text-transform:uppercase;letter-spacing:.05em;color:#94a3b8}
  .cd-j b{display:inline-flex;align-items:center;gap:3px;color:var(--ink,#0f172a)}
  .cd-j.meu b{color:#15803d}
  .cd-res{border-top:1px solid #eef0f4;padding-top:5px;font-size:.68rem;color:#64748b}
  .cd-res strong{color:#15803d}
  .cd-vazio{border:1px dashed var(--bd2,#cbd5e1);border-radius:9px;padding:12px;text-align:center;font-size:.72rem;color:var(--tx3,#94a3b8)}
  .cd-art{margin-top:10px;font-size:.74rem;color:var(--tx2,#475569)}
  .cd-grupo b{display:block;font:800 .66rem var(--fonte,system-ui);text-transform:uppercase;color:var(--ink,#0f172a);margin-bottom:4px}
  .cd-tab{width:100%;border-collapse:collapse;font-size:.67rem;color:var(--tx2,#475569)}
  .cd-tab td{padding:3px 2px;border-bottom:1px solid var(--bd,#e5e7eb);text-align:center;white-space:nowrap}
  .cd-tab thead td{font-weight:800;color:var(--tx3,#94a3b8);font-size:.6rem}
  .cd-tab tr.meu td{background:rgba(22,163,74,.1);color:#15803d;font-weight:800}
  .cd-cps{display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:8px}
  .cd-cp{display:flex;flex-direction:column;gap:3px;text-align:left;border:1px solid var(--bd,#e5e7eb);border-radius:10px;background:var(--sf,#fff);padding:9px 11px;cursor:pointer;color:var(--ink,#0f172a)}
  .cd-cp:hover{border-color:#16a34a;background:rgba(22,163,74,.06)}
  .cd-cp b{font-size:.8rem}.cd-cp small{font-size:.67rem;color:var(--tx3,#94a3b8)}`;
  document.head.appendChild(css);

  /* --------------------------- integração -------------------------------- */
  if (typeof telaComp === 'function') {
    const _tc = telaComp;
    window.telaComp = telaComp = function(){
      const aba = typeof ui !== 'undefined' && ui.comp ? String(ui.comp) : '';
      if (aba.indexOf('cd_') === 0) {
        const id = aba.slice(3);
        if (POR_ID[id]) {
          try { processar(); } catch (e) {}
          let h = '';
          try { if (typeof window.renderHeaderCompeticoesModerno === 'function') h = window.renderHeaderCompeticoesModerno(aba, 'base', null); } catch (e) {}
          try { return h + htmlCupa(id); } catch (e) { console.error('copas-domesticas', e); return h; }
        }
      }
      const out = _tc.apply(this, arguments);
      if (SULA_ABA[aba]) {
        try { return out + htmlCopasPais(SULA_ABA[aba]); } catch (e) {}
      }
      return out;
    };
  }

  let ultimoProcess = -1;
  function processarLeve(){
    const d = hoje().getTime();
    if (d !== ultimoProcess) { ultimoProcess = d; processar(); }
  }
  if (typeof render === 'function') {
    const _r = render;
    window.render = render = function(){ try { processarLeve(); } catch (e) {} return _r.apply(this, arguments); };
  }
  if (typeof fimDoDia === 'function') {
    const _fd = fimDoDia;
    window.fimDoDia = fimDoDia = function(){ const r = _fd.apply(this, arguments); try { processar(); } catch (e) {} return r; };
  }
  try {
    if (window.FOOTVR_SELECOES && Array.isArray(window.FOOTVR_SELECOES.PROC_EXTRA)) window.FOOTVR_SELECOES.PROC_EXTRA.push(processar);
  } catch (e) {}

  window.FOOTVR_COPAS_DOMESTICAS = { processar, html:htmlCupa, htmlPais:htmlCopasPais, estado, timesDaCopa, dados:DADOS, porId:POR_ID };
})();
