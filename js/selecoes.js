/* =====================================================================
   FootVR · v3.7 · SELEÇÕES & COPA DO MUNDO
   - Cada país convoca os melhores jogadores da sua nacionalidade (23 em torneios, 25 em amistosos).
     Se faltar gente no banco de dados, completa com jogadores gerados no nível da seleção.
   - Tela "Seleções & Copa": convocar / desconvocar (vale para qualquer país) e acompanhar a Copa.
   - Copa do Mundo 2026: 48 seleções nos grupos reais do sorteio, jogos nas datas reais
     (11/06 a 19/07), simulados conforme o calendário do jogo avança. Copas seguintes (2030…)
     são montadas automaticamente pela força das seleções.
   - Nas datas FIFA, os jogadores do SEU clube convocados ficam fora (continua valendo a regra de
     sempre ter pelo menos 14 disponíveis).
   ===================================================================== */
(function(){
  'use strict';
  const P = window.PAISES_FOOTVR;
  if (!P || typeof render !== 'function') return;

  /* ---------------- utilidades ---------------- */
  const esc2 = s => (typeof esc === 'function' ? esc(String(s)) : String(s).replace(/[&<>"]/g, c => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;' }[c])));
  const rnd2 = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const bandeira = (pais, w = 24) => { const u = P.bandeira(pais, 40); return u ? `<img class="sel-flag" src="${u}" width="${w}" height="${Math.round(w * .67)}" alt="">` : '<span class="sel-flag sel-flag-x"></span>'; };
  // país do jogador: o jogo trata como "Brasil" todo mundo sem país definido (inclusive estrangeiros na Europa).
  // Para a seleção: país definido > lista de convocados frequentes > brasileiro só se joga no futebol brasileiro.
  const DIVS_BR = new Set(['A', 'B', 'C', 'D', 'L']);
  const paisDe = (p, t) => {
    if (p.nac) return P.canon(p.nac);
    try { const f = DADOS_DATAS_FIFA_ESPN.convocadosFrequentes[p.name]; if (f) return P.canon(f); } catch (e) {}
    return t && DIVS_BR.has(t.div) ? 'Brasil' : null;
  };
  const GRUPO_POS = pos => ({ GOL:'GOL', ZAG:'DEF', LAT:'DEF', ALA:'DEF', VOL:'MEI', MEI:'MEI', ATA:'ATA', PONTA:'ATA' }[pos] || 'MEI');
  const COTAS = { 23: { GOL:3, DEF:8, MEI:7, ATA:5 }, 24: { GOL:3, DEF:8, MEI:8, ATA:5 }, 25: { GOL:3, DEF:9, MEI:8, ATA:5 }, 26: { GOL:3, DEF:9, MEI:9, ATA:5 } };
  const NOME_GRUPO = { GOL:'Goleiros', DEF:'Defensores', MEI:'Meio-campistas', ATA:'Atacantes' };

  function estado(){
    if (!S.sel || S.sel.v !== 1) S.sel = { v: 1, squads: {}, virt: {}, copas: {} };
    return S.sel;
  }

  /* ---------------- jogadores por país ---------------- */
  let cache = null, cacheDia = -1, cacheT = 0, cacheN = 0;
  function indice(){
    // v3.18: o índice também expira em 4 s e quando o nº de jogadores muda (antes ficava preso ao dia
    // e podia ser montado antes da nacionalidade ser aplicada, deixando craques fora das seleções)
    const n = (S.teams || []).reduce((a, t) => a + ((t.players || []).length), 0);
    if (cache && cacheDia === S.dia && cacheN === n && Date.now() - cacheT < 4000) return cache;
    cacheT = Date.now(); cacheN = n;
    const porPais = {}, porId = {}, porNome = {}, porChave = {};
    (S.teams || []).forEach(t => (t.players || []).forEach(p => {
      if (!p || p.lesao > 30) return;
      porId[p.id] = { p, t };
      // v3.41: o mesmo jogador às vezes aparece em dois clubes (bases diferentes): fica só o de maior força
      // (mesmo nome e mesma idade = mesmo jogador; homônimos de idades diferentes continuam separados)
      const nn = normNome(p.name), ch = nn + '|' + (p.age || 0), ja = porChave[ch];
      if (!ja || p.ovr > ja.p.ovr) porChave[ch] = { p, t };
    }));
    Object.values(porChave).forEach(x => { (porNome[normNome(x.p.name)] = porNome[normNome(x.p.name)] || []).push(x); });
    Object.values(porChave).forEach(x => { const pais = paisDe(x.p, x.t); if (pais) (porPais[pais] = porPais[pais] || []).push(x); });
    Object.values(porPais).forEach(l => l.sort((a, b) => b.p.ovr - a.p.ovr));
    cache = { porPais, porId, porNome }; cacheDia = S.dia;
    return cache;
  }
  /* v3.41: convocações oficiais da Copa 2026 (dados/copa2026-convocados.js) */
  const normNome = n => String(n || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();
  const REAIS = () => window.COPA2026_CONVOCADOS || {};
  const POS_REAL = { GOL: 'GOL', DEF: 'ZAG', MEI: 'MEI', ATA: 'ATA' };
  // clube parecido ("Atlético Madrid" x "Atlético de Madrid", "Zenit Saint Petersburg" x "Zenit")
  const GENERICOS = new Set(['club', 'clube', 'futebol', 'football', 'calcio', 'sport', 'sporting', 'united', 'city', 'real', 'atletico', 'athletic', 'deportivo', 'saint', 'fc', 'cf', 'sc', 'ac', 'de', 'do', 'da', 'al']);
  const tokClube = n => normNome(n).split(' ').filter(w => w.length >= 3 && !GENERICOS.has(w));
  const mesmoClube = (a, b) => { const A = tokClube(a), B = new Set(tokClube(b)); if (!A.length || !B.size) return normNome(a) === normNome(b); return A.some(w => B.has(w)); };
  // todos os jogadores do banco por palavra do nome (para apelidos: "Danilo", "Ederson", "Flaco López")
  let tokCache = null, tokDe = null;
  function porPalavra(){
    const ix = indice(); if (tokDe === ix) return tokCache;
    tokCache = {}; tokDe = ix;
    Object.values(ix.porNome).flat().forEach(x => normNome(x.p.name).split(' ').forEach(w => { if (w.length >= 3) (tokCache[w] = tokCache[w] || []).push(x); }));
    return tokCache;
  }
  const SOB_COMUM = new Set(['costa', 'silva', 'santos', 'souza', 'sousa', 'pereira', 'oliveira', 'rodrigues', 'rodriguez', 'fernandes', 'fernandez', 'alves', 'lima', 'gomes', 'gomez', 'martins', 'martinez', 'garcia', 'gonzalez', 'hernandez', 'perez', 'sanchez', 'diaz', 'ramirez', 'torres', 'kim', 'lee', 'park', 'choi', 'jung', 'diallo', 'traore', 'toure', 'coulibaly', 'mendes', 'nunes', 'ribeiro', 'carvalho', 'ali', 'hassan', 'mohamed']);
  const APELIDOS = { 'jose manuel lopez': 1 };   // "Flaco" López
  // nome idêntico; havendo homônimos, vale o do mesmo clube (senão o mais forte)
  function exato(r, usados){
    const l = (indice().porNome[normNome(r[0])] || []).filter(x => !usados.has(x.p.id));
    if (l.length < 2) return l[0] || null;
    return l.find(x => mesmoClube(r[2], x.t.name)) || l.slice().sort((a, b) => b.p.ovr - a.p.ovr)[0];
  }
  // acha o jogador da lista oficial no banco do jogo
  function acharReal(r, pais, usados){
    const ix = indice(), nn = normNome(r[0]), toks = nn.split(' ');
    const livre = x => x && !usados.has(x.p.id);
    const ex = exato(r, usados); if (ex) return ex;
    const cands = new Set();
    toks.forEach(w => (porPalavra()[w] || []).forEach(x => { if (livre(x)) cands.add(x); }));
    const ok = [...cands].filter(x => {
      const a = normNome(x.p.name).split(' ');
      const sub = a.every(w => toks.includes(w));                     // "Danilo" ⊂ "Danilo Luiz"
      const sob = a[a.length - 1] === toks[toks.length - 1];          // mesmo sobrenome ("Flaco López")
      if (!sub && !sob) return false;
      // só o sobrenome igual não basta quando ele é comum (Costa, Silva, López...) e os primeiros nomes não batem
      if (!sub && a.length >= 2 && toks.length >= 2 && a[0].slice(0, 3) !== toks[0].slice(0, 3) && SOB_COMUM.has(toks[toks.length - 1]) && !APELIDOS[nn]) return false;
      const pais2 = paisDe(x.p, x.t);
      if (pais2 && pais2 !== pais) return false;
      if (sob && a.length >= 2 && toks.length >= 2 && a[0].slice(0, 3) === toks[0].slice(0, 3) && pais2 === pais) return true;   // "Álex" x "Alejandro" Grimaldo
      return mesmoClube(r[2], x.t.name) || (sub && a.length >= 2 && pais2 === pais && GRUPO_POS(x.p.pos) === r[1]);
    });
    return ok.length === 1 ? ok[0] : null;
  }
  // quem está na lista oficial mas não existe no banco do jogo vira jogador da seleção com o nome real
  function virtuaisReais(pais){
    const E = estado(), lista = REAIS()[pais]; if (!lista) return null;
    E.virtR = E.virtR || {};
    if (!E.virtR[pais]) {
      const info = P.info(pais) || { forca: 70 }, iso = P.info(pais) ? P.info(pais).iso : 'x';
      E.virtR[pais] = lista.map((r, i) => ({ id: `v_${iso}_r${i}`, name: r[0], pos: POS_REAL[r[1]] || 'MEI', clubeReal: r[2],
        ovr: Math.max(50, Math.min(86, Math.round(info.forca - 12 + Math.min(8, r[4] / 8) - Math.max(0, r[3] - 31) * .8 + rnd2(-2, 2)))),
        age: r[3] || rnd2(21, 31), virtual: true }));
    }
    return E.virtR[pais];
  }
  // lista oficial resolvida em ids: do banco quando o jogador existe, senão o da seleção
  function listaOficial(pais){
    const lista = REAIS()[pais]; if (!lista) return null;
    const ix = indice(); if (ix.oficial && ix.oficial[pais]) return ix.oficial[pais].slice();
    const vr = virtuaisReais(pais), usados = new Set(), ids = lista.map(() => null);
    // 1º passo: nomes idênticos; 2º: apelidos / sobrenome com o clube confirmando
    lista.forEach((r, i) => { const x = exato(r, usados); if (x && !usados.has(x.p.id)) { usados.add(x.p.id); ids[i] = x.p.id; } });
    lista.forEach((r, i) => { if (ids[i]) return; const x = acharReal(r, pais, usados); if (x) { usados.add(x.p.id); ids[i] = x.p.id; } });
    const res = ids.map((id, i) => id || vr[i].id);
    (ix.oficial = ix.oficial || {})[pais] = res;
    return res.slice();
  }
  window.FOOTVR_LISTA_OFICIAL = listaOficial;
  function virtuais(pais){
    const E = estado();
    const vr = virtuaisReais(pais);
    if (vr) {
      const of = new Set(listaOficial(pais));
      return vr.filter(v => of.has(v.id)).sort((a, b) => b.ovr - a.ovr);
    }
    if (!E.virt[pais]) {
      const info = P.info(pais) || { forca: 70 };
      const lista = [];
      const comp = [['GOL', 3], ['ZAG', 5], ['LAT', 4], ['VOL', 4], ['MEI', 4], ['ATA', 3], ['PONTA', 3]];
      let i = 0;
      comp.forEach(([pos, n]) => { for (let k = 0; k < n; k++) {
        const nome = typeof nomeEstrangeiro === 'function' ? nomeEstrangeiro(pais) : `${pais} ${i + 1}`;
        lista.push({ id: `v_${P.info(pais) ? P.info(pais).iso : 'x'}_${i++}`, name: nome, pos, ovr: Math.max(48, Math.min(84, info.forca - 13 + rnd2(-5, 5))), age: rnd2(20, 33), virtual: true });
      } });
      E.virt[pais] = lista.sort((a, b) => b.ovr - a.ovr);
    }
    return E.virt[pais];
  }
  function resolver(id, pais){
    if (String(id).startsWith('v_')) { const v = (virtuaisReais(pais) || []).find(x => x.id === id) || virtuais(pais).find(x => x.id === id) || ((estado().virt || {})[pais] || []).find(x => x.id === id); return v ? { p: v, t: null } : null; }
    return indice().porId[id] || null;
  }

  /* ---------------- convocação automática ---------------- */
  function autoConvocar(pais, n = 26){
    // v3.41: na temporada da Copa 2026 a seleção usa a convocação oficial (26 jogadores)
    // a Copa tem 23 convocados: se a lista oficial trouxer mais, ficam os 23 de maior OVR (os demais vão para "Fora da lista")
    if (S.temporada <= 1) { const of = listaOficial(pais); if (of) return of.map(id => ({ id, ovr: ((resolver(id, pais) || {}).p || {}).ovr || 0 })).sort((a, b) => b.ovr - a.ovr).slice(0, n).map(x => x.id); }
    const cotas = COTAS[n] || COTAS[23];
    const reais = (indice().porPais[pais] || []);
    const virt = virtuais(pais).map(p => ({ p, t: null }));
    const escolhidos = [];
    const usados = new Set();
    for (const g of ['GOL', 'DEF', 'MEI', 'ATA']) {
      const fila = reais.filter(x => GRUPO_POS(x.p.pos) === g).concat(virt.filter(x => GRUPO_POS(x.p.pos) === g)).sort((a, b) => b.p.ovr - a.p.ovr);
      let k = 0;
      for (const x of fila) { if (k >= cotas[g]) break; if (usados.has(x.p.id)) continue; escolhidos.push(x.p.id); usados.add(x.p.id); k++; }
    }
    // completa com os melhores restantes (de linha) se ainda faltar alguém
    const resto = reais.concat(virt).filter(x => !usados.has(x.p.id) && GRUPO_POS(x.p.pos) !== 'GOL').sort((a, b) => b.p.ovr - a.p.ovr);
    for (const x of resto) { if (escolhidos.length >= n) break; escolhidos.push(x.p.id); usados.add(x.p.id); }
    return escolhidos.slice(0, n);
  }
  function squad(pais, n){
    const E = estado();
    let s = E.squads[pais];
    let alvo = n || (s && s.n) || 26;
    // durante uma Copa em andamento a lista fica congelada (não troca jogador no meio do torneio)
    const emCopa = Object.values(E.copas || {}).some(c => c && !c.campeao && c.jogos.some(x => x.ga != null) && (c.grupos ? Object.values(c.grupos).flat().includes(pais) : false));
    // v3.18: listas automáticas antigas (montadas antes dos dados de nacionalidade) são refeitas (sv 2)
    if (!s || (!s.manual && !emCopa && (s.sv !== 3 || Date.now() - (s.t || 0) > 8000 || s.n !== alvo || s.temp !== S.temporada || s.dia == null || S.dia - s.dia > 6))) {
      s = E.squads[pais] = { ids: autoConvocar(pais, alvo), manual: false, n: alvo, temp: S.temporada, dia: S.dia, sv: 3, t: Date.now() };
    }
    // remove quem não existe mais (aposentou, foi apagado)
    s.ids = s.ids.filter(id => resolver(id, pais));
    // lista de torneio (23) com mais jogadores que o alvo: fica com os 23 de maior OVR (amistosos aceitam 23 a 26)
    if (s.ids.length > s.n) {
      s.ids = s.ids.map(id => ({ id, ovr: (resolver(id, pais).p || {}).ovr || 0 })).sort((a, b) => b.ovr - a.ovr).slice(0, s.n).map(x => x.id);
    }
    return s;
  }
  // Convocar / dispensar jogador (a lista não passa do tamanho escolhido)
  function convocarJog(pais, id){
    const s = squad(pais);
    if (s.ids.includes(id)) return 'ja';
    if (s.ids.length >= s.n) return 'cheia';
    s.manual = true; s.ids = s.ids.concat([id]);
    return 'ok';
  }
  function dispensarJog(pais, id){
    const s = squad(pais);
    s.manual = true; s.ids = s.ids.filter(x => x !== id);
    return 'ok';
  }
  // Troca o tamanho da lista (23 torneio, 26 amistosos) sem perder o que já foi escolhido
  function definirTamanho(pais, n){
    const s = squad(pais);
    if (!s.manual) { S.sel.squads[pais] = null; squad(pais, n); } else { s.n = n; }
  }
  /* ---------------- confirmação da convocação para o próximo jogo ---------------- */
  // A confirmação guarda o jogo e a lista; mudar a lista depois desfaz a confirmação.
  const chaveJogo = j => `${j.a}|${j.b}|${(j.data || []).join('-')}`;
  const sigLista = pais => (squad(pais).ids || []).slice().sort().join(',');
  function convocConfirmada(pais, j){
    const c = S.sel && S.sel.convoc && S.sel.convoc[pais];
    return !!(c && c.key === chaveJogo(j) && c.sig === sigLista(pais));
  }
  function blocoConfirmacao(pais){
    const pr = typeof window.jogoConvocacao === 'function' ? window.jogoConvocacao() : null;
    if (!pr || (pr.j.a !== pais && pr.j.b !== pais)) return '';
    const ok = convocConfirmada(pais, pr.j), n = squad(pais).ids.length;
    return `<div class="conv-aviso ${ok ? '' : 'ativa'}"><b>${ok ? 'Convocação confirmada' : 'Confirme a convocação'} · ${esc2(pr.j.a)} x ${esc2(pr.j.b)}</b><span>${esc2(pr.comp || '')} · ${n} convocados${ok ? '' : ' · o jogo só começa depois da confirmação'}</span>${ok ? '' : `<button type="button" class="sel-btn por" data-sel="confirmar-convoc" data-pais="${esc2(pais)}" data-key="${esc2(chaveJogo(pr.j))}">Confirmar convocação</button>`}</div>`;
  }
  /* ---------------- convocação final (semana antes da Copa) ---------------- */
  // Os amistosos servem para testar o elenco; a lista final (23 no torneio) fecha uma semana antes da Copa.
  const TAM_TORNEIO = 26;
  const DIA_MS = 86400000;
  function janelaFinal(hoje){
    hoje = hoje || (S && S.calendario && typeof dataDia === 'function' ? dataDia(Math.min(S.dia, S.calendario.length - 1)) : new Date());
    let ano = hoje.getFullYear();
    while (ano % 4 !== 2 || new Date(ano, 5, 11) <= hoje) ano++;   // próxima Copa (2026, 2030…) ainda não começada
    // a convocação da Copa abre um mês antes do primeiro jogo
    const copaDia = new Date(ano, 5, 11), ini = new Date(ano, 4, 11);
    return {
      ano, ini, copaDia,
      ativa: hoje >= ini && hoje < copaDia,
      dias: Math.max(0, Math.ceil((copaDia - hoje) / DIA_MS)),
      diasAbre: Math.max(0, Math.ceil((ini - hoje) / DIA_MS))
    };
  }
  // Ao abrir a janela: a lista do técnico vira manual (não muda sozinha) e fica com no máximo 23.
  function prepararConvocacaoFinal(hoje){
    const E = estado(); const tec = E.tecnico; if (!tec) return;
    const j = janelaFinal(hoje); if (!j.ativa) return;
    E.convFinal = E.convFinal || {};
    if (E.convFinal[j.ano]) return;
    E.convFinal[j.ano] = { dia: S.dia };
    const s = squad(tec);
    s.n = TAM_TORNEIO; s.manual = true;
    if (s.ids.length > TAM_TORNEIO) {
      const ord = s.ids.map(id => ({ id, x: resolver(id, tec) })).filter(o => o.x).sort((a, b) => (b.x.p.ovr || 0) - (a.x.p.ovr || 0));
      s.ids = ord.slice(0, TAM_TORNEIO).map(o => o.id);
    }
    try { inbox('dir', `Convocação final: faltam ${j.dias} dias para a Copa`, `A janela de convocação final abriu. A lista da seleção de ${tec} tem até ${TAM_TORNEIO} jogadores e não muda sozinha até o início da Copa. Ajuste a lista na aba Convocação.`); } catch (e) {}
  }
  // Jogadores da nacionalidade que ainda não estão na lista (para convocar)
  function candidatosDe(pais){
    const set = new Set(squad(pais).ids);
    const reais = (indice().porPais[pais] || []).filter(x => !set.has(x.p.id)).map(x => x.p);
    const virt = virtuais(pais).filter(v => !set.has(v.id));
    return reais.concat(virt).sort((a, b) => (b.ovr || 0) - (a.ovr || 0));
  }
  function forcaSelecao(pais){
    const s = squad(pais);
    const ovrs = s.ids.map(id => resolver(id, pais)).filter(Boolean).map(x => x.p.ovr).sort((a, b) => b - a).slice(0, 14);
    if (!ovrs.length) return (P.info(pais) || { forca: 70 }).forca - 10;
    return ovrs.reduce((a, b) => a + b, 0) / ovrs.length;
  }

  /* ---------------- simulação de partida entre seleções ---------------- */
  function poisson(l){ const L = Math.exp(-l); let k = 0, p = 1; do { k++; p *= Math.random(); } while (p > L); return k - 1; }
  const SEDES = { 2026: ['Estados Unidos', 'México', 'Canadá'], 2030: ['Espanha', 'Portugal', 'Marrocos'], 2034: ['Arábia Saudita'] };
  function simular(a, b, mata, ano, mando){
    const sede = SEDES[ano] || [];
    // v3.22: o técnico da seleção (você) influencia: escalação, formação e postura
    const aj = typeof window.ajusteSelecao === 'function' ? (window.ajusteSelecao(a, b) || {}) : {};
    const ra = (aj.fa != null ? aj.fa : forcaSelecao(a)) + (sede.includes(a) || mando === 'a' ? 2.5 : 0), rb = (aj.fb != null ? aj.fb : forcaSelecao(b)) + (sede.includes(b) || mando === 'b' ? 2.5 : 0);
    const d = ra - rb;
    const la = Math.max(.15, Math.min(4, 1.25 * Math.exp(d / 13) * (aj.ma || 1))), lb = Math.max(.15, Math.min(4, 1.25 * Math.exp(-d / 13) * (aj.mb || 1)));
    let ga = poisson(la), gb = poisson(lb), pen = null, prorr = false;
    if (mata && ga === gb) {
      prorr = true; ga += poisson(la * .33); gb += poisson(lb * .33);
      if (ga === gb) { let pa = 0, pb = 0; for (let i = 0; i < 5; i++) { if (Math.random() < .76 + d / 400) pa++; if (Math.random() < .76 - d / 400) pb++; } while (pa === pb) { if (Math.random() < .75) pa++; if (Math.random() < .75) pb++; } pen = [pa, pb]; }
    }
    return { ga, gb, pen, prorr };
  }
  function marcadores(pais, gols){
    const s = squad(pais), out = [];
    const cands = s.ids.map(id => resolver(id, pais)).filter(Boolean).filter(x => x.p.pos !== 'GOL');
    if (!cands.length) return out;
    const peso = x => ({ ATA: 6, MEI: 3, DEF: 1 }[GRUPO_POS(x.p.pos)] || 1) * Math.pow(Math.max(40, x.p.ovr) / 70, 3);
    const tot = cands.reduce((a, x) => a + peso(x), 0);
    for (let g = 0; g < gols; g++) { let r = Math.random() * tot; for (const x of cands) { r -= peso(x); if (r <= 0) { out.push(x.p.id); const na = estado(); na.nomesArt = na.nomesArt || {}; na.nomesArt[x.p.id] = x.p.name; break; } } }
    return out;
  }

  /* ---------------- Copa do Mundo ---------------- */
  const GRUPOS_2026 = {
    A: ['México', 'África do Sul', 'Coreia do Sul', 'República Tcheca'],
    B: ['Suíça', 'Canadá', 'Bósnia e Herzegovina', 'Catar'],
    C: ['Brasil', 'Marrocos', 'Escócia', 'Haiti'],
    D: ['Estados Unidos', 'Austrália', 'Paraguai', 'Turquia'],
    E: ['Alemanha', 'Costa do Marfim', 'Equador', 'Curaçao'],
    F: ['Holanda', 'Japão', 'Suécia', 'Tunísia'],
    G: ['Bélgica', 'Egito', 'Irã', 'Nova Zelândia'],
    H: ['Espanha', 'Cabo Verde', 'Uruguai', 'Arábia Saudita'],
    I: ['França', 'Noruega', 'Senegal', 'Iraque'],
    J: ['Argentina', 'Áustria', 'Argélia', 'Jordânia'],
    K: ['Colômbia', 'Portugal', 'RD Congo', 'Uzbequistão'],
    L: ['Inglaterra', 'Croácia', 'Gana', 'Panamá'],
  };
  const FASES = [
    ['g1', 'Fase de grupos · 1ª rodada', [5, 11], [5, 17]],
    ['g2', 'Fase de grupos · 2ª rodada', [5, 18], [5, 23]],
    ['g3', 'Fase de grupos · 3ª rodada', [5, 24], [5, 27]],
    ['r32', '16 avos de final', [5, 28], [6, 3]],
    ['r16', 'Oitavas de final', [6, 4], [6, 7]],
    ['qf', 'Quartas de final', [6, 9], [6, 11]],
    ['sf', 'Semifinais', [6, 14], [6, 15]],
    ['3o', 'Disputa do 3º lugar', [6, 18], [6, 18]],
    ['fin', 'Final', [6, 19], [6, 19]],
  ];
  const NOME_FASE = Object.fromEntries(FASES.map(f => [f[0], f[1]]));
  const PARES_GRUPO = [[[0, 1], [2, 3]], [[0, 2], [1, 3]], [[0, 3], [1, 2]]];

  function gruposGenericos(ano){
    // copas futuras: sedes + vagas por confederação, escolhidas pela força; sorteio por potes
    const vagas = { UEFA: 16, CAF: 9, AFC: 8, CONMEBOL: 6, CONCACAF: 6, OFC: 1 };
    const sedes = (SEDES[ano] || []).filter(p => P.info(p));
    const escolha = new Set(sedes);
    const forca = p => forcaSelecao(p.nome) + Math.random() * 3;
    for (const conf of Object.keys(vagas)) {
      const ja = [...escolha].filter(n => P.info(n).conf === conf).length;
      P.lista.filter(p => p.conf === conf && !escolha.has(p.nome)).sort((a, b) => forca(b) - forca(a)).slice(0, Math.max(0, vagas[conf] - ja)).forEach(p => escolha.add(p.nome));
    }
    P.lista.filter(p => !escolha.has(p.nome)).sort((a, b) => forca(b) - forca(a)).forEach(p => { if (escolha.size < 48) escolha.add(p.nome); });
    const todos = [...escolha].sort((a, b) => forcaSelecao(b) - forcaSelecao(a));
    const potes = [0, 1, 2, 3].map(i => todos.slice(i * 12, i * 12 + 12).sort(() => Math.random() - .5));
    const G = {}; 'ABCDEFGHIJKL'.split('').forEach((g, i) => { G[g] = potes.map(pt => pt[i]).filter(Boolean); });
    return G;
  }
  function criarCopa(ano){
    const grupos = ano === 2026 ? GRUPOS_2026 : gruposGenericos(ano);
    const jogos = [];
    Object.entries(grupos).forEach(([g, t]) => PARES_GRUPO.forEach((r, ri) => r.forEach(([i, j], k) => {
      const f = FASES[ri], dia = f[2][1] + Math.min(f[3][1] - f[2][1], (g.charCodeAt(0) - 65) % (f[3][1] - f[2][1] + 1));
      jogos.push({ fase: f[0], grupo: g, a: t[i], b: t[j], data: [ano, f[2][0], dia] });
    })));
    return { ano, nome: 'Copa do Mundo FIFA ' + ano, grupos, jogos, art: {}, campeao: null, avisos: {} };
  }
  function tabela(copa, g){
    const linhas = copa.grupos[g].map(t => ({ t, j: 0, v: 0, e: 0, d: 0, gp: 0, gc: 0, pts: 0 }));
    const L = Object.fromEntries(linhas.map(l => [l.t, l]));
    copa.jogos.filter(x => x.grupo === g && x.ga != null).forEach(x => {
      const A = L[x.a], B = L[x.b]; A.j++; B.j++; A.gp += x.ga; A.gc += x.gb; B.gp += x.gb; B.gc += x.ga;
      if (x.ga > x.gb) { A.v++; A.pts += 3; B.d++; } else if (x.ga < x.gb) { B.v++; B.pts += 3; A.d++; } else { A.e++; B.e++; A.pts++; B.pts++; }
    });
    return linhas.sort((a, b) => b.pts - a.pts || (b.gp - b.gc) - (a.gp - a.gc) || b.gp - a.gp || forcaSelecao(b.t) - forcaSelecao(a.t));
  }
  function montarMataMata(copa){
    const tab = Object.keys(copa.grupos).map(g => ({ g, l: tabela(copa, g) }));
    const prim = tab.map(x => ({ t: x.l[0].t, g: x.g, ...x.l[0] }));
    const seg = tab.map(x => ({ t: x.l[1].t, g: x.g, ...x.l[1] }));
    const terc = tab.map(x => ({ t: x.l[2].t, g: x.g, ...x.l[2] })).sort((a, b) => b.pts - a.pts || (b.gp - b.gc) - (a.gp - a.gc) || b.gp - a.gp).slice(0, 8);
    const ord = arr => arr.sort((a, b) => b.pts - a.pts || (b.gp - b.gc) - (a.gp - a.gc) || b.gp - a.gp);
    ord(prim); ord(seg);
    // líderes enfrentam terceiros e os segundos mais fracos; os outros segundos se cruzam (evitando o mesmo grupo)
    const adv = terc.concat(seg.slice(-4)).reverse();
    const pares = [];
    prim.forEach(l => { let k = adv.findIndex(x => x.g !== l.g); if (k < 0) k = 0; pares.push([l.t, adv.splice(k, 1)[0].t]); });
    const restoSeg = seg.slice(0, 8);
    while (restoSeg.length) { const a = restoSeg.shift(); let k = restoSeg.length - 1; while (k > 0 && restoSeg[k].g === a.g) k--; pares.push([a.t, restoSeg.splice(k, 1)[0].t]); }
    const f = FASES[3];
    pares.forEach(([a, b], i) => copa.jogos.push({ fase: 'r32', a, b, data: [copa.ano, i < 10 ? f[2][0] : f[3][0], i < 10 ? f[2][1] + Math.floor(i / 4) : 1 + Math.floor((i - 10) / 2)], chave: i }));
  }
  function proximaFase(copa, fase, prox){
    const venc = copa.jogos.filter(x => x.fase === fase).sort((a, b) => a.chave - b.chave).map(x => vencedor(x));
    const f = FASES.find(x => x[0] === prox);
    if (prox === '3o') {
      const perd = copa.jogos.filter(x => x.fase === 'sf').sort((a, b) => a.chave - b.chave).map(x => perdedor(x));
      copa.jogos.push({ fase: '3o', a: perd[0], b: perd[1], data: [copa.ano, f[2][0], f[2][1]], chave: 0 });
      return;
    }
    for (let i = 0; i < venc.length; i += 2) {
      const n = venc.length / 2, d0 = f[2][1], d1 = f[3][0] === f[2][0] ? f[3][1] : d0 + 3;
      copa.jogos.push({ fase: prox, a: venc[i], b: venc[i + 1], data: [copa.ano, f[2][0], Math.min(d1, d0 + Math.floor((i / 2) * (d1 - d0 + 1) / Math.max(1, n)))], chave: i / 2 });
    }
  }
  const vencedor = x => x.pen ? (x.pen[0] > x.pen[1] ? x.a : x.b) : (x.ga > x.gb ? x.a : x.b);
  const perdedor = x => vencedor(x) === x.a ? x.b : x.a;
  const dataJogo = x => new Date(x.data[0], x.data[1], x.data[2]);

  function avisar(copa, chave, titulo, texto){
    if (copa.avisos[chave]) return; copa.avisos[chave] = 1;
    try { if (typeof inbox === 'function') inbox('not', titulo, texto); } catch (e) {}
  }
  // v3.18: assistências e cartões (artPais guarda a seleção de cada jogador)
  function registrarExtras(t, pais, golsIds){
    t.ast = t.ast || {}; t.cart = t.cart || {}; t.artPais = t.artPais || {};
    const ev = { ast: [], amar: [], verm: [] };
    const sq = squad(pais).ids.map(id => resolver(id, pais)).filter(Boolean).filter(x => x.p.pos !== 'GOL');
    if (!sq.length) return ev;
    const peso = x => ({ ATA: 4, MEI: 5, DEF: 1.5 }[GRUPO_POS(x.p.pos)] || 1) * Math.pow(Math.max(40, x.p.ovr) / 70, 3);
    const sorteia = excl => { const c = sq.filter(x => x.p.id !== excl); const tot = c.reduce((a, x) => a + peso(x), 0); let r = Math.random() * tot; for (const x of c) { r -= peso(x); if (r <= 0) return x; } return c[0]; };
    golsIds.forEach(id => { t.artPais[id] = pais; if (Math.random() < .72) { const x = sorteia(id); if (x) { t.ast[x.p.id] = (t.ast[x.p.id] || 0) + 1; t.artPais[x.p.id] = pais; ev.ast.push(x.p.id); } } });
    const am = poisson(1.7); for (let i = 0; i < am; i++) { const x = sq[Math.floor(Math.random() * sq.length)]; const c = t.cart[x.p.id] || (t.cart[x.p.id] = { a: 0, v: 0 }); c.a++; t.artPais[x.p.id] = pais; ev.amar.push(x.p.id); }
    if (Math.random() < .06) { const x = sq[Math.floor(Math.random() * sq.length)]; const c = t.cart[x.p.id] || (t.cart[x.p.id] = { a: 0, v: 0 }); c.v++; t.artPais[x.p.id] = pais; ev.verm.push(x.p.id); }
    return ev;
  }
  function jogar(copa, x){
    const r = simular(x.a, x.b, x.fase.length > 2 || ['r32','r16','qf','sf','3o','fin'].includes(x.fase), copa.ano);
    Object.assign(x, r);
    x.marc = { a: marcadores(x.a, r.ga), b: marcadores(x.b, r.gb) };
    x.marc.a.concat(x.marc.b).forEach(id => { copa.art[id] = (copa.art[id] || 0) + 1; });
    let ea = null, eb = null; try { ea = registrarExtras(copa, x.a, x.marc.a); eb = registrarExtras(copa, x.b, x.marc.b); } catch (e) {}
    x.ev = { ma: x.marc.a, mb: x.marc.b, ea: ea || { ast: [], amar: [], verm: [] }, eb: eb || { ast: [], amar: [], verm: [] } };
    try { escalarJogo(copa, x.a); escalarJogo(copa, x.b); } catch (e) {}
  }
  // Presenças em campo (só para estatística; não mexe no resultado): 11 titulares + parte do banco
  function escalarJogo(copa, pais){
    const sq = squad(pais).ids.map(id => resolver(id, pais)).filter(Boolean).map(x => x.p);
    const gol = sq.filter(p => GRUPO_POS(p.pos) === 'GOL').sort((a, b) => b.ovr - a.ovr)[0];
    const linha = sq.filter(p => p !== gol).sort((a, b) => b.ovr - a.ovr);
    const ids = gol ? [gol.id] : [];
    linha.slice(0, 10).forEach(p => ids.push(p.id));
    linha.slice(10).forEach(p => { if (Math.random() < .3) ids.push(p.id); });
    copa.jog = copa.jog || {};
    ids.forEach(id => { copa.jog[id] = (copa.jog[id] || 0) + 1; });
  }

  function processar(){
    if (!S || !S.teams || !S.calendario || typeof dataDia !== 'function') return;
    const E = estado();
    const hoje = dataDia(Math.min(S.dia, S.calendario.length - 1));
    try { prepararConvocacaoFinal(hoje); } catch (e) {}
    PROC_EXTRA.forEach(f => { try { f(hoje); } catch (e) {} });
    const ano = hoje.getFullYear();
    const anoCopa = ano - ((ano - 2026) % 4 + 4) % 4;
    if (ano !== anoCopa) return;
    let copa = E.copas[anoCopa];
    if (!copa) {
      if (anoCopa > 2026 && hoje < new Date(anoCopa, 4, 1)) return;   // 2026 já existe desde o início; as próximas são montadas em maio
      copa = E.copas[anoCopa] = criarCopa(anoCopa);
      FASES.slice(0, 3).forEach(() => {});
      avisar(copa, 'inicio', `🏆 ${copa.nome} vem aí`, `As 48 seleções estão definidas. Acompanhe grupos, jogos e convocações em Jogos › Seleções & Copa.`);
    }
    let mudou = true, guarda = 0;
    while (mudou && guarda++ < 12) {
      mudou = false;
      copa.jogos.filter(x => x.ga == null && dataJogo(x) <= hoje && !(E.tecnico && (x.a === E.tecnico || x.b === E.tecnico))).forEach(x => { jogar(copa, x); x.auto = 1; mudou = true; });
      const fase = f => copa.jogos.filter(x => x.fase === f);
      const completa = f => fase(f).length && fase(f).every(x => x.ga != null);
      if (completa('g3') && !fase('r32').length) {
        montarMataMata(copa); mudou = true;
        const br = Object.keys(copa.grupos).map(g => tabela(copa, g)).find(l => l.some(x => x.t === 'Brasil'));
        avisar(copa, 'grupos', '🌎 Copa do Mundo: fim da fase de grupos', br ? `O Brasil terminou em ${br.findIndex(x => x.t === 'Brasil') + 1}º no grupo. 32 seleções seguem para os 16 avos de final.` : '32 seleções seguem para os 16 avos de final.');
      }
      [['r32', 'r16'], ['r16', 'qf'], ['qf', 'sf']].forEach(([f, p]) => { if (completa(f) && !fase(p).length) { proximaFase(copa, f, p); mudou = true; } });
      if (completa('sf') && !fase('fin').length) { proximaFase(copa, 'sf', 'fin'); proximaFase(copa, 'sf', '3o'); mudou = true; }
      if (completa('fin') && !copa.campeao) {
        const fx = fase('fin')[0]; copa.campeao = vencedor(fx); copa.vice = perdedor(fx);
        const placar = `${fx.a} ${fx.ga} x ${fx.gb} ${fx.b}${fx.pen ? ` (pênaltis ${fx.pen[0]} x ${fx.pen[1]})` : fx.prorr ? ' (prorrogação)' : ''}`;
        avisar(copa, 'final', `🏆 ${copa.campeao} é campeão da ${copa.nome}!`, `Final: ${placar}.`);
      }
    }
  }

  /* ---------------- convocações dos clubes (datas FIFA) ---------------- */
  if (typeof atualizarConvocacoesDia === 'function') {
    const _conv = atualizarConvocacoesDia;
    atualizarConvocacoesDia = function(){
      const antes = S && S.convocacoes ? S.convocacoes.ultMesConv : null;
      const r = _conv.apply(this, arguments);
      try {
        if (!S.convocacoes || S.convocacoes.ultMesConv === antes) return r;      // só no início de uma janela
        const hoje = dataDia(Math.min(S.dia, S.calendario.length - 1));
        const ano = hoje.getFullYear(), copaAno = ano % 4 === 2 && hoje.getMonth() === 5;
        const n = 26;
        cache = null;
        // quem o sorteio antigo marcou hoje sai; entram os convocados de verdade de cada seleção
        S.teams.forEach(t => t.players.forEach(p => { if (p.convocado && p.convocado.diaIni === S.dia) p.convocado = null; }));
        const marcados = [];
        P.lista.forEach(info => {
          const s = squad(info.nome, n);
          s.ids.forEach(id => { const x = resolver(id, info.nome); if (x && x.t) { x.p.convocado = { sel: info.nome, jogos: copaAno ? rnd2(3, 6) : rnd2(2, 3), valBonus: 4, diaIni: S.dia }; if (x.t.id === S.user) marcados.push(x.p); } });
        });
        // seu clube continua com pelo menos 14 disponíveis (libera os de menor nível)
        const m = meu(), disp = () => m.players.filter(p => typeof disponivel === 'function' ? disponivel(p) : !p.convocado).length;
        const meus = m.players.filter(p => p.convocado && p.convocado.diaIni === S.dia).sort((a, b) => a.ovr - b.ovr);
        while (disp() < 14 && meus.length) meus.shift().convocado = null;
        S.convocacoes.atuais = m.players.filter(p => p.convocado && p.convocado.diaIni === S.dia).map(p => ({ pid: p.id, name: p.name, pos: p.pos, num: p.num, sel: p.convocado.sel, jogos: p.convocado.jogos, valBonus: 4 }));
      } catch (e) {}
      return r;
    };
  }

  /* ---------------- tela ---------------- */
  const ui2 = { aba: null, pais: null, filtro: 'todos' };
  function paisPadrao(){
    if (ui2.pais) return ui2.pais;
    const tec = estado().tecnico;
    if (tec) return ui2.pais = tec;
    const m = meu(); const cont = {};
    (m.players || []).forEach(p => { const c = paisDe(p, m); if (c) cont[c] = (cont[c] || 0) + p.ovr; });
    return ui2.pais = Object.keys(cont).sort((a, b) => cont[b] - cont[a])[0] || 'Brasil';
  }
  /* ---------- v3.18: técnico de seleção ---------- */
  const tecnicoAtual = () => (estado().tecnico || null);
  const souTecnico = pais => tecnicoAtual() === pais;
  function chanceCargo(pais){
    const rep = typeof calcularCurriculoTreinador === 'function' ? calcularCurriculoTreinador() : (S.reputacaoTec || 60);
    const tit = (S.trofeus || []).length;
    const m = meu(), jogos = (m.st && m.st.j) || 0, apr = jogos ? (m.st.v * 3 + m.st.e) / (jogos * 3) : .5;
    const forca = forcaSelecao(pais), exig = Math.max(0, forca - 66) * 2.4;     // seleção forte exige mais
    const brasileiro = pais === 'Brasil' ? 8 : 0;                                // técnico brasileiro tem preferência no Brasil
    const fatores = [
      ['Sua reputação', Math.round((rep - 60) * 1.1)],
      ['Títulos na carreira', Math.min(18, tit * 4)],
      ['Momento do seu time', Math.round((apr - .5) * 30)],
      ['Exigência da seleção (força ' + forca.toFixed(0) + ')', -Math.round(exig)],
    ];
    if (brasileiro) fatores.push(['Técnico brasileiro', brasileiro]);
    const total = Math.max(3, Math.min(92, 45 + fatores.reduce((a, f) => a + f[1], 0)));
    return { total, fatores };
  }
  function faixaCargo(pais){
    const tec = tecnicoAtual();
    if (souTecnico(pais)) return `<div class="sel-cargo eu"><b>Você é o técnico da seleção de ${esc2(pais)}.</b><span>Convoque e desconvoque à vontade. Nas datas FIFA, os seus convocados se apresentam.</span><button type="button" class="sel-btn tirar" data-sel="sair-cargo">Deixar o cargo</button></div>`;
    const ch = chanceCargo(pais), tent = (estado().tentativas || {})[pais];
    const espera = tent != null && S.temporada === tent.temp && S.dia - tent.dia < 20 ? 20 - (S.dia - tent.dia) : 0;
    return `<div class="sel-cargo"><div><b>A convocação é do técnico da seleção de ${esc2(pais)}${typeof tecnicoDaSelecao === 'function' && tecnicoDaSelecao(pais) ? ', ' + esc2(tecnicoDaSelecao(pais)) : ''}.</b><span>${tec ? `Você já treina a seleção de ${esc2(tec)}; deixe o cargo para assumir outra.` : 'Para convocar, assuma o comando da seleção.'}</span>
      <div class="sel-fat">${ch.fatores.map(([n, v]) => `<span class="${v >= 0 ? 'pos' : 'neg'}">${esc2(n)} ${v >= 0 ? '+' : ''}${v}</span>`).join('')}</div></div>
      <div class="sel-ch"><em>Chance de ser aceito</em><b>${ch.total}%</b>${tec ? '' : espera ? `<small>Nova tentativa em ${espera} dias</small>` : `<button type="button" class="sel-btn por" data-sel="candidatar" data-pais="${esc2(pais)}">Candidatar-se ao cargo</button>`}</div></div>`;
  }
  function confirmar(titulo, texto, ok){
    const d = document.createElement('div');
    d.className = 'sel-modal';
    d.innerHTML = `<div class="sel-modal-box" role="dialog" aria-modal="true"><h3>${titulo}</h3><p>${texto}</p><div><button type="button" class="sel-mb nao">Cancelar</button><button type="button" class="sel-mb sim">Confirmar</button></div></div>`;
    d.addEventListener('click', e => { if (e.target === d || e.target.classList.contains('nao')) d.remove(); else if (e.target.classList.contains('sim')) { d.remove(); ok(); } });
    document.body.appendChild(d);
  }
  // v3.60: a mesma janela de confirmação para o resto do jogo (compra por opção, excluir mensagem…)
  if (typeof window.confirmar !== 'function') window.confirmar = confirmar;

  function linhaJog(x, pais, convocado){
    const p = x.p, clube = x.t ? x.t.name : (p.virtual ? 'Futebol local' : '—');
    const meuClube = x.t && x.t.id === S.user;
    return `<div class="sel-j ${meuClube ? 'meu' : ''}">
      <span class="sel-pos sel-pos-${GRUPO_POS(p.pos)}">${esc2(p.pos)}</span>
      <div class="sel-jn"><b>${esc2(p.name)}</b><small>${esc2(clube)}${p.age ? ' · ' + p.age + ' anos' : ''}${meuClube ? ' · seu clube' : ''}</small></div>
      <span class="sel-ovr">${p.ovr}</span>
      ${souTecnico(pais) ? `<button type="button" class="sel-btn ${convocado ? 'tirar' : 'por'}" data-sel="${convocado ? 'desconvocar' : 'convocar'}" data-id="${esc2(p.id)}" data-pais="${esc2(pais)}">${convocado ? 'Desconvocar' : 'Convocar'}</button>` : ''}
    </div>`;
  }
  function abaConvocacoes(){
    const pais = paisPadrao(), s = squad(pais), info = P.info(pais) || {};
    const conv = s.ids.map(id => resolver(id, pais)).filter(Boolean);
    const set = new Set(s.ids);
    const cand = (indice().porPais[pais] || []).filter(x => !set.has(x.p.id)).concat(virtuais(pais).filter(v => !set.has(v.id)).map(p => ({ p, t: null })));
    const porG = g => conv.filter(x => GRUPO_POS(x.p.pos) === g).sort((a, b) => b.p.ovr - a.p.ovr);
    const cotas = COTAS[s.n] || COTAS[23];
    const copaGrupos = Object.values(GRUPOS_2026).flat();
    const chips = copaGrupos.slice().sort((a, b) => a.localeCompare(b)).map(n => `<button type="button" class="sel-chip ${n === pais ? 'on' : ''}" data-sel="pais" data-pais="${esc2(n)}">${bandeira(n, 18)}${esc2(n)}</button>`).join('');
    const opcoes = P.lista.slice().sort((a, b) => a.nome.localeCompare(b.nome)).map(p => `<option ${p.nome === pais ? 'selected' : ''}>${esc2(p.nome)}</option>`).join('');
    return `
      <section class="sel-hero">
        <div class="sel-hero-l">${bandeira(pais, 64)}<div><span>Seleção · ${esc2(info.conf || '')}</span><b>${esc2(pais)}</b><em>${typeof tecnicoDaSelecao === 'function' && tecnicoDaSelecao(pais) ? 'Técnico: ' + esc2(tecnicoDaSelecao(pais)) + ' · ' : ''}Força ${forcaSelecao(pais).toFixed(1)} · ${conv.length}/${Math.max(s.n, conv.length)} convocados · ${souTecnico(pais) ? (s.manual ? 'convocação sua' : 'convocação automática (você pode mudar)') : 'convocação do técnico da seleção'}</em></div></div>
        <div class="sel-hero-r">
          <label class="sel-sel">Outra seleção <select data-sel="pais-sel">${opcoes}</select></label>
          ${souTecnico(pais) ? `<div class="sel-tam">${[23, 24, 25, 26].map(n => `<button type="button" class="${s.n === n ? 'on' : ''}" data-sel="tam" data-n="${n}" data-pais="${esc2(pais)}">${n} · ${n === 23 ? 'torneio' : 'amistosos'}</button>`).join('')}</div>
          ${s.manual ? `<button type="button" class="sel-auto" data-sel="auto" data-pais="${esc2(pais)}">↺ Convocação automática</button>` : ''}` : ''}
        </div>
      </section>
      ${faixaCargo(pais)}
      ${souTecnico(pais) ? blocoConfirmacao(pais) : ''}
      <div class="sel-chips"><span>Seleções da Copa 2026:</span>${chips}</div>
      <div class="sel-cols">
        <section class="sel-box"><h4>Convocados <small>${conv.length}/${Math.max(s.n, conv.length)}${conv.length > s.n ? " · lista oficial da Copa 2026" : ""}</small></h4>
          ${['GOL', 'DEF', 'MEI', 'ATA'].map(g => `<div class="sel-g"><div class="sel-gt">${NOME_GRUPO[g]} <small>${porG(g).length}${conv.length > s.n ? "" : " · sugerido " + cotas[g]}</small></div>${porG(g).map(x => linhaJog(x, pais, true)).join('') || '<p class="sel-vazio">Nenhum convocado</p>'}</div>`).join('')}
        </section>
        <section class="sel-box"><h4>Disponíveis para convocar <small>${cand.length}</small></h4>
          <div class="sel-filtro">${['todos', 'GOL', 'DEF', 'MEI', 'ATA'].map(f => `<button type="button" class="${ui2.filtro === f ? 'on' : ''}" data-sel="filtro" data-f="${f}">${f === 'todos' ? 'Todos' : NOME_GRUPO[f]}</button>`).join('')}</div>
          ${cand.filter(x => ui2.filtro === 'todos' || GRUPO_POS(x.p.pos) === ui2.filtro).slice(0, 40).map(x => linhaJog(x, pais, false)).join('') || '<p class="sel-vazio">Ninguém disponível</p>'}
        </section>
      </div>`;
  }
  function nomeJog(id, pais){ const x = resolver(id, pais); return x ? x.p.name : '—'; }
  function mmJogo(x){
    const pend = x.ga == null;
    const dt = `${String(x.data[2]).padStart(2, '0')}/${String(x.data[1] + 1).padStart(2, '0')}`;
    const linha = (nome, gol, venc) => `<div class="sel-mjr${venc ? ' v' : ''}"><span class="sel-mjn">${bandeira(nome, 18)}<span>${esc2(nome)}</span></span><b>${gol}</b></div>`;
    const extra = x.pen ? `pên. ${x.pen[0]}-${x.pen[1]}` : x.prorr ? 'prorrogação' : '';
    return `<div class="sel-mj${pend ? ' pend' : ''}"><div class="sel-mjh"><span>${dt}</span>${extra ? `<small>${extra}</small>` : ''}</div>${linha(x.a, pend ? '–' : x.ga, !pend && x.ga > x.gb)}${linha(x.b, pend ? '–' : x.gb, !pend && x.gb > x.ga)}</div>`;
  }
  function abaCopa(){
    const E = estado();
    const hoje = dataDia(Math.min(S.dia, S.calendario.length - 1));
    const ano = hoje.getFullYear(), anoCopa = ano - ((ano - 2026) % 4 + 4) % 4 + (ano % 4 === 2 ? 0 : 4);
    const copa = E.copas[anoCopa] || E.copas[anoCopa - 4];
    if (!copa) {
      const prev = anoCopa === 2026 ? GRUPOS_2026 : null;
      return `<section class="sel-hero copa"><div class="sel-hero-l"><span class="sel-trofeu">🏆</span><div><span>Próxima Copa do Mundo</span><b>Copa do Mundo FIFA ${anoCopa}</b><em>${anoCopa === 2026 ? '11 de junho a 19 de julho · Estados Unidos, México e Canadá' : 'Seleções definidas pela força de cada país'}</em></div></div></section>
        ${prev ? `<div class="sel-grupos">${Object.entries(prev).map(([g, t]) => `<section class="sel-box sel-grupo"><h4>Grupo ${g}</h4>${t.map(n => `<div class="sel-tl">${bandeira(n)}<b>${esc2(n)}</b><em>${forcaSelecao(n).toFixed(0)}</em></div>`).join('')}</section>`).join('')}</div>` : ''}`;
    }
    const jogados = copa.jogos.filter(x => x.ga != null);
    const prox = copa.jogos.filter(x => x.ga == null).sort((a, b) => dataJogo(a) - dataJogo(b));
    const faseAtual = copa.campeao ? 'Encerrada' : (prox[0] ? NOME_FASE[prox[0].fase] : NOME_FASE[(jogados[jogados.length - 1] || {}).fase] || '');
    const placar = x => `<div class="sel-jogo ${x.ga == null ? 'pend' : ''}"><span class="sel-dt">${String(x.data[2]).padStart(2, '0')}/${String(x.data[1] + 1).padStart(2, '0')}</span><span class="sel-ta">${esc2(x.a)} ${bandeira(x.a, 18)}</span><b>${x.ga == null ? 'x' : `${x.ga} - ${x.gb}`}</b><span class="sel-tb">${bandeira(x.b, 18)} ${esc2(x.b)}</span>${x.pen ? `<small>pên. ${x.pen[0]}-${x.pen[1]}</small>` : x.prorr ? '<small>prorr.</small>' : ''}</div>`;
    const art = Object.entries(copa.art).sort((a, b) => b[1] - a[1]).slice(0, 8).map(([id, g]) => {
      let pais = ''; for (const n of Object.keys(E.squads)) if (E.squads[n].ids.includes(id)) { pais = n; break; }
      return `<div class="sel-art">${bandeira(pais, 18)}<b>${esc2(nomeJog(id, pais))}</b><em>${g} gol${g > 1 ? 's' : ''}</em></div>`;
    }).join('');
    const mm = ['r32', 'r16', 'qf', 'sf', 'fin'].map(f => ({ f, j: copa.jogos.filter(x => x.fase === f).sort((a, b) => a.chave - b.chave) })).filter(x => x.j.length);
    return `
      <section class="sel-hero copa"><div class="sel-hero-l"><span class="sel-trofeu">🏆</span><div><span>${esc2(faseAtual)}</span><b>${esc2(copa.nome)}</b><em>${copa.campeao ? `Campeão: ${esc2(copa.campeao)} · vice: ${esc2(copa.vice)}` : `${jogados.length} de 104 jogos disputados`}</em></div></div>
        ${copa.campeao ? `<div class="sel-campeao">${bandeira(copa.campeao, 64)}<b>${esc2(copa.campeao)}</b></div>` : ''}</section>
      ${mm.length ? `<section class="sel-box"><h4>Mata-mata</h4><div class="sel-mm">${mm.map(c => `<div class="sel-mmc"><div class="sel-gt">${NOME_FASE[c.f]} <small>${c.j.length} jogo${c.j.length > 1 ? 's' : ''}</small></div>${c.j.map(mmJogo).join('')}</div>`).join('')}</div></section>` : ''}
      <div class="sel-cols">
        <section class="sel-box"><h4>${prox.length ? 'Próximos jogos' : 'Últimos jogos'}</h4>${(prox.length ? prox.slice(0, 10) : jogados.slice(-10).reverse()).map(placar).join('')}</section>
        <section class="sel-box"><h4>Artilharia</h4>${art || '<p class="sel-vazio">Sem gols ainda</p>'}</section>
      </div>
      <div class="sel-grupos">${Object.keys(copa.grupos).map(g => `<section class="sel-box sel-grupo"><h4>Grupo ${g}</h4>
        <div class="sel-tl sel-tlx cab"><span></span><b>Seleção</b><em>J</em><em>V</em><em>E</em><em>D</em><em>GP</em><em>GC</em><em>SG</em><em>P</em></div>
        ${tabela(copa, g).map((l, i) => `<div class="sel-tl sel-tlx ${i < 2 ? 'cls' : i === 2 ? 'ter' : ''}">${bandeira(l.t)}<b>${esc2(l.t)}</b><em>${l.j}</em><em>${l.v}</em><em>${l.e}</em><em>${l.d}</em><em>${l.gp}</em><em>${l.gc}</em><em>${l.gp - l.gc > 0 ? '+' : ''}${l.gp - l.gc}</em><em class="p">${l.pts}</em></div>`).join('')}
      </section>`).join('')}</div>`;
  }
  const ABAS_EXTRA = [], PROC_EXTRA = [];
  function telaSelecoes(menu){
    processar();
    const hoje = dataDia(Math.min(S.dia, S.calendario.length - 1));
    if (menu) {
      // v3.22 / v65: no menu, "Seleção" mostra Escalação & Jogos + Convocações; quando você comanda uma seleção, abre direto na sua seleção!
      const tec = estado().tecnico;
      if (!['conv', 'jogos'].includes(ui2.aba)) ui2.aba = tec ? 'jogos' : 'conv';
      const btnJogos = `<button type="button" class="${ui2.aba === 'jogos' ? 'on' : ''}" data-sel="aba" data-v="jogos">⚽ ${tec ? 'Escalação & Jogos · ' + esc2(tec) : 'Jogos da seleção'}</button>`;
      const btnConv = `<button type="button" class="${ui2.aba === 'conv' ? 'on' : ''}" data-sel="aba" data-v="conv">📋 Convocações${tec ? ' · ' + esc2(tec) : ''}</button>`;
      return `<div class="sel-wrap">
      <div class="sel-abas">${tec ? btnJogos + btnConv : btnConv + btnJogos}
        <button type="button" class="sel-link" data-acao="tela" data-v="comp" onclick="ui.comp='wc';ui.campPais='int';ui.compSub='base';">🏆 Tabelas da Copa, Nations e Copa América →</button></div>
      ${ui2.aba === 'jogos' ? (typeof window.abaJogosSelecao === 'function' ? window.abaJogosSelecao() : '') : abaConvocacoes()}
    </div>`;
    }
    if (!ui2.aba) ui2.aba = (hoje.getFullYear() % 4 === 2 && hoje.getMonth() >= 4 && hoje.getMonth() <= 6) ? 'copa' : 'conv';
    return `<div class="sel-wrap">
      <div class="sel-abas"><button type="button" class="${ui2.aba === 'copa' ? 'on' : ''}" data-sel="aba" data-v="copa">🏆 Copa do Mundo</button>${ABAS_EXTRA.map(x => `<button type="button" class="${ui2.aba === x.id ? 'on' : ''}" data-sel="aba" data-v="${x.id}">${x.rotulo}</button>`).join('')}<button type="button" class="${ui2.aba === 'conv' ? 'on' : ''}" data-sel="aba" data-v="conv">📋 Convocações</button></div>
      ${ui2.aba === 'copa' ? ((typeof window.painelAoVivoSel === 'function' ? window.painelAoVivoSel() : '') + abaCopa()) : ui2.aba === 'conv' ? abaConvocacoes() : (ABAS_EXTRA.find(x => x.id === ui2.aba) || { render: abaCopa }).render()}
    </div>`;
  }
  window.telaSelecoes = telaSelecoes;

  /* ações da tela */
  document.addEventListener('click', e => {
    const el = e.target.closest && e.target.closest('[data-sel]'); if (!el || !S) return;
    const a = el.dataset.sel, pais = el.dataset.pais;
    if (a === 'aba') ui2.aba = el.dataset.v;
    else if (a === 'pais') { ui2.pais = pais; ui2.aba = 'conv'; }
    else if (a === 'filtro') ui2.filtro = el.dataset.f;
    else if (['tam', 'auto', 'convocar', 'desconvocar', 'confirmar-convoc'].includes(a) && !souTecnico(pais)) { if (typeof aviso === 'function') aviso('Só o técnico da seleção pode mudar a convocação.'); return; }
    else if (a === 'candidatar') {
      const E = estado(); if (E.tecnico) return;
      const ch = chanceCargo(pais);
      confirmar(`Candidatar-se à seleção de ${esc2(pais)}?`, `A federação avalia o seu currículo. Chance de ser aceito: <b>${ch.total}%</b>. Se recusarem, você só pode tentar de novo em 20 dias.`, () => {
        E.tentativas = E.tentativas || {}; E.tentativas[pais] = { dia: S.dia, temp: S.temporada };
        if (Math.random() * 100 < ch.total) { E.tecnico = pais; if (window.FOOTVR_SELECOES && window.FOOTVR_SELECOES.marcarPassadosVistos) window.FOOTVR_SELECOES.marcarPassadosVistos(pais); try { inbox('dir', `Você é o novo técnico da seleção de ${pais}`, `A federação aceitou a sua candidatura. Você acumula o cargo com o clube e passa a comandar convocações, escalação e jogos da seleção.`); } catch (e) {} if (typeof aviso === 'function') aviso(`Aceito! Você agora treina a seleção de ${pais}.`); }
        else { try { inbox('dir', `Seleção de ${pais}: candidatura recusada`, `A federação preferiu outro nome por enquanto. Melhore a reputação e tente de novo daqui a 20 dias.`); } catch (e) {} if (typeof aviso === 'function') aviso('A federação recusou desta vez.'); }
        if (typeof salvar === 'function') salvar(); render();
      });
      return;
    }
    else if (a === 'sair-cargo') {
      const E = estado(), atual = E.tecnico; if (!atual) return;
      confirmar('Deixar a seleção?', `Você deixa o comando da seleção de ${esc2(atual)} e a convocação volta a ser automática.`, () => { E.tecnico = null; S.sel.squads[atual] = null; if (typeof salvar === 'function') salvar(); render(); });
      return;
    }
    else if (a === 'tam') { const s = squad(pais); const n = +el.dataset.n; if (!s.manual) { S.sel.squads[pais] = null; squad(pais, n); } else s.n = n; }
    else if (a === 'auto') { S.sel.squads[pais] = null; squad(pais); }
    else if ((a === 'convocar' || a === 'desconvocar') && !el.dataset.ok) {
      const x = resolver(el.dataset.id, pais); const nome = x ? x.p.name : 'o jogador';
      confirmar(a === 'convocar' ? 'Convocar jogador?' : 'Desconvocar jogador?', a === 'convocar' ? `<b>${esc2(nome)}</b> entra na lista da seleção de ${esc2(pais)}.` : `<b>${esc2(nome)}</b> sai da lista da seleção de ${esc2(pais)}.`, () => { el.dataset.ok = '1'; el.click(); });
      return;
    }
    else if (a === 'convocar' || a === 'desconvocar') {
      const s = squad(pais), id = el.dataset.id;
      if (a === 'convocar') { if (s.ids.length >= s.n) { if (typeof aviso === 'function') aviso(`A lista já tem ${s.n} jogadores. Desconvoque alguém antes.`); return; } s.ids.push(id); }
      else { s.ids = s.ids.filter(x => x !== id); const x = resolver(id, pais); if (x && x.p.convocado && x.p.convocado.sel === pais) x.p.convocado = null; }
      s.manual = true;
    } else if (a === 'confirmar-convoc') {
      S.sel.convoc = S.sel.convoc || {};
      S.sel.convoc[pais] = { key: el.dataset.key, sig: sigLista(pais) };
      if (typeof aviso === 'function') aviso('Convocação confirmada para o jogo.');
      if (typeof salvar === 'function') salvar();
    } else if (a === 'pais-sel') return;
    else return;
    if (typeof render === 'function') render();
  });
  document.addEventListener('change', e => { const el = e.target; if (el && el.dataset && el.dataset.sel === 'pais-sel') { ui2.pais = el.value; render(); } });

  /* Relação da partida da seleção: menu da seleção e "← Menu" voltam para a seleção (não para o clube) */
  document.addEventListener('click', e => {
    if (!(window.selPreAtivo && window.selPreAtivo())) return;
    const t = e.target && e.target.closest ? e.target.closest('[data-sel-pre], [data-pj-voltar], .pj-menu') : null;
    if (!t) return;
    e.preventDefault(); e.stopImmediatePropagation();
    if (window.selCancelarPre) window.selCancelarPre(t.dataset.selPre || 'inicio');
  }, true);

  /* rota da tela + processamento diário */
  const _render = render;
  render = function(){
    try { if (S && S.teams && S._initConcluido) processar(); } catch (e) {}
    const motorSel = !!(typeof tela !== 'undefined' && tela === 'jogo' && window.selMotorAtivo && window.selMotorAtivo());
    // Pré-jogo da Seleção: sai com o mesmo layout do pré-jogo do clube (barra lateral, área de conteúdo, abas)
    if (S && S.teams && typeof tela !== 'undefined' && tela === 'selecoes' && window.selPreAtivo && window.selPreAtivo() && !(window.selEntrando && window.selEntrando())) {
      const telaAnt = tela;
      tela = 'prejogo';
      try {
        const out = _render.apply(this, arguments);
        // Menu da seleção (Início, Táticas, Jogos) no lugar do menu do clube (Elenco, Mercado, Clube, Carreira)
        try {
          const hd = document.querySelector('header.v32-nav-top');
          const pais = window.FOOTVR_SELECOES && window.FOOTVR_SELECOES.estado().tecnico;
          if (hd && pais) {
            const ch = '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>';
            const br = hd.querySelector('.v32-brand');
            if (br) { br.removeAttribute('data-acao'); br.removeAttribute('data-v'); br.dataset.selPre = 'inicio'; br.title = 'Início da seleção'; br.innerHTML = window.FOOTVR_SELECOES.bandeira(pais, 30) + '<span><b>Seleção · ' + pais + '</b><small>' + (S.tecnico || 'Técnico') + '</small></span>'; }
            const mn = hd.querySelector('.v32-menu');
            if (mn) mn.innerHTML = '<button type="button" class="v32-mi" data-sel-pre="inicio">Início</button><button type="button" class="v32-mi" data-sel-pre="tatica">Táticas</button><div class="v32-mg"><button type="button" class="v32-mi" aria-haspopup="true">Jogos' + ch + '</button><div class="v32-dd" role="menu"><button type="button" role="menuitem" class="v32-ddi" data-sel-pre="calendario"><b>Calendário</b><small>próximos jogos e resultados</small></button><button type="button" role="menuitem" class="v32-ddi" data-sel-pre="comp"><b>Competições</b><small>a competição que você disputa</small></button></div></div>';
            const ib = hd.querySelector('.v32-nav-dir .v32-ib'); if (ib) ib.remove();
          }
        } catch (e) {}
        // nome da competição da seleção no lugar de "Série Seleção" (só nos textos, sem reescrever o HTML)
        const comp = (window.selJogoInfo && window.selJogoInfo() || {}).comp;
        const app = document.getElementById('app');
        if (comp && app) {
          const walker = document.createTreeWalker(app, NodeFilter.SHOW_TEXT);
          let no; while ((no = walker.nextNode())) {
            if (/Série Seleção/.test(no.nodeValue)) no.nodeValue = no.nodeValue.split('Série Seleção, amistoso').join(comp).split('Série Seleção').join(comp);
          }
        }
        return out;
      } finally { tela = telaAnt; }
    }
    if (S && S.teams && typeof tela !== 'undefined' && (tela === 'selecoes' || motorSel)) {
      const app = document.getElementById('app');
      document.body.classList.add('has-fm-app');
      // Quando você comanda uma seleção, a tela "Seleção" (botão da bandeira) abre o Início da seleção (inicio-selecao.js)
      // Tela da seleção no visual do clube (selecao-tela.js): Início, Táticas e Jogos
      const telaNova = typeof window.FOOTVR_SEL_TELA === 'function' ? window.FOOTVR_SEL_TELA() : null;
      if (telaNova) {
        app.innerHTML = telaNova;
        if (typeof renderModal === 'function') renderModal();
        // partida no motor do clube: liga a câmera 3D e sincroniza placar/minuto/lances como no clube
        if (motorSel) { try { if (typeof ui !== 'undefined' && ui.visual === 'tv' && typeof iniciar3 === 'function') iniciar3(); if (typeof atualizarLive === 'function') atualizarLive(); } catch (e) { console.error('[selMotor]', e); } }
        return;
      }
      const inicioSel = typeof window.FOOTVR_TELA_SELECAO_INICIO === 'function' ? window.FOOTVR_TELA_SELECAO_INICIO() : null;
      // Tela própria da seleção: ocupa a área toda; o botão do seu clube (topo, à esquerda) volta para o clube
      if (inicioSel) {
        // Cabeçalho próprio da seleção: escudo/bandeira da seleção à esquerda (fica aqui), escudo do clube à direita (volta ao clube)
        const m = typeof meu === 'function' ? meu() : null;
        const pais = estado().tecnico || '';
        const bandeiraHtml = window.FOOTVR_SELECOES && window.FOOTVR_SELECOES.bandeira ? window.FOOTVR_SELECOES.bandeira(pais, 44) : '';
        const clubeHtml = m ? `<button type="button" class="sel-topo-b dir" data-acao="tela" data-v="hub" title="Voltar ao menu do clube">${crest(m, 40)}<span><small>Meu clube</small><b>${esc2(m.name)}</b></span></button>` : '';
        app.innerHTML = `<div class="sel-full-app">
          <header class="sel-topo">
            <div class="sel-topo-b"><span class="sel-topo-bandeira">${bandeiraHtml}</span><span><small>Seleção</small><b>${esc2(pais)}</b></span></div>
            ${clubeHtml}
          </header>
          ${inicioSel}</div>`;
      } else {
        app.innerHTML = shell(telaSelecoes(true), 'Seleção');
      }
      if (typeof renderModal === 'function') renderModal();
      return;
    }
    return _render.apply(this, arguments);
  };

  /* estilo (vale nos dois visuais) */
  const css = document.createElement('style');
  css.textContent = `
  .sel-wrap{display:flex;flex-direction:column;gap:16px}
  .sel-abas .sel-link{margin-left:auto;border-style:dashed !important;color:var(--tx2) !important}
  .sel-cargo{display:flex;justify-content:space-between;align-items:center;gap:16px;flex-wrap:wrap;background:var(--sf,#fff);border:1px solid var(--bd,#e5e7eb);border-left:4px solid #f59e0b;border-radius:14px;padding:14px 16px}
  .sel-cargo.eu{border-left-color:#16a34a}
  .sel-cargo b{display:block;color:var(--ink,#0f172a);font-size:.92rem}.sel-cargo span{font-size:.8rem;color:var(--tx2,#475569)}
  .sel-fat{display:flex;gap:6px;flex-wrap:wrap;margin-top:8px}.sel-fat span{font-size:.72rem;font-weight:800;padding:3px 8px;border-radius:999px}
  .sel-fat .pos{background:rgba(22,163,74,.1);color:#15803d}.sel-fat .neg{background:rgba(220,38,38,.08);color:#b91c1c}
  .sel-ch{display:flex;flex-direction:column;align-items:flex-end;gap:4px}.sel-ch em{font-style:normal;font-size:.7rem;font-weight:800;text-transform:uppercase;letter-spacing:.06em;color:var(--tx3,#94a3b8)}
  .sel-ch b{font:900 1.6rem var(--fonte-num,system-ui);color:var(--ink,#0f172a)}.sel-ch small{font-size:.74rem;color:var(--tx3,#94a3b8)}
  .sel-modal{position:fixed;inset:0;background:rgba(15,23,42,.6);backdrop-filter:blur(4px);z-index:999999;display:grid;place-items:center;padding:16px}
  .sel-modal-box{background:var(--sf,#fff);border-radius:18px;padding:22px;max-width:420px;width:100%;box-shadow:0 25px 60px rgba(0,0,0,.35)}
  .sel-modal-box h3{margin:0 0 8px;font-size:1.15rem;font-weight:900;color:var(--ink,#0f172a)}.sel-modal-box p{margin:0 0 16px;color:var(--tx2,#475569);font-size:.9rem;line-height:1.5}
  .sel-modal-box > div{display:flex;justify-content:flex-end;gap:8px}
  .sel-mb{border:1px solid var(--bd2,#cbd5e1);background:var(--sf3,#eef1f5);color:var(--tx2,#475569);border-radius:10px;padding:8px 16px;font:800 .84rem var(--fonte,system-ui);cursor:pointer}
  .sel-mb.sim{background:#16a34a;border-color:#16a34a;color:#fff}
  .sel-abas{display:flex;gap:6px}
  .sel-abas button,.sel-tam button,.sel-filtro button{border:1px solid var(--bd2);background:var(--sf);color:var(--tx2);border-radius:999px;padding:8px 16px;font:700 .86rem var(--fonte,system-ui);cursor:pointer}
  .sel-abas button.on,.sel-tam button.on,.sel-filtro button.on{background:var(--ink,#0f172a);color:#fff;border-color:var(--ink,#0f172a)}
  .sel-flag{display:inline-block;border-radius:3px;object-fit:cover;box-shadow:0 0 0 1px rgba(0,0,0,.12);vertical-align:middle;flex-shrink:0}
  .sel-flag-x{width:24px;height:16px;background:var(--sf4)}
  .sel-hero{position:relative;overflow:hidden;border-radius:24px;padding:22px 26px;display:flex;align-items:center;justify-content:space-between;gap:18px;flex-wrap:wrap;
    background:radial-gradient(500px 220px at 0% 50%,rgba(255,255,255,.08),transparent 70%),linear-gradient(120deg,#2A2D35,#16181D);color:#fff;box-shadow:0 18px 40px -22px rgba(15,23,42,.6)}
  .sel-hero.copa{background:radial-gradient(600px 260px at 0% 40%,rgba(234,179,8,.22),transparent 70%),linear-gradient(120deg,#1E3A2B,#0F1A14)}
  .sel-hero-l{display:flex;align-items:center;gap:18px}
  .sel-hero-l span{font:800 .7rem var(--fonte,system-ui);letter-spacing:.14em;text-transform:uppercase;color:rgba(255,255,255,.65)}
  .sel-hero-l b{display:block;font:900 2rem/1.05 var(--fonte-num,system-ui);text-transform:uppercase;color:#fff}
  .sel-hero-l em{font-style:normal;font-size:.84rem;color:rgba(255,255,255,.8)}
  .sel-hero-l .sel-flag{box-shadow:0 8px 20px rgba(0,0,0,.4)}
  .sel-trofeu{font-size:2.8rem !important;letter-spacing:0 !important;color:#fff !important}
  .sel-hero-r{display:flex;align-items:center;gap:10px;flex-wrap:wrap}
  .sel-sel{display:flex;align-items:center;gap:8px;font-size:.78rem;color:rgba(255,255,255,.75)}
  .sel-sel select{border-radius:10px;padding:6px 10px}
  .sel-tam{display:flex;gap:4px}
  .sel-hero .sel-tam button{background:rgba(255,255,255,.1);color:#fff;border-color:transparent}
  .sel-hero .sel-tam button.on{background:#fff;color:#0f172a}
  .sel-auto{border:0;border-radius:999px;padding:8px 14px;background:#30D158;color:#03140A;font-weight:800;cursor:pointer}
  .sel-campeao{display:flex;flex-direction:column;align-items:center;gap:6px}.sel-campeao b{font:900 1.2rem var(--fonte-num,system-ui);text-transform:uppercase}
  .sel-chips{display:flex;flex-wrap:wrap;gap:6px;align-items:center}
  .sel-chips span{font-size:.76rem;color:var(--tx3);font-weight:700;margin-right:4px}
  .sel-chip{display:inline-flex;align-items:center;gap:6px;border:1px solid var(--bd2);background:var(--sf);color:var(--tx2);border-radius:999px;padding:4px 10px 4px 6px;font:600 .76rem var(--fonte,system-ui);cursor:pointer}
  .sel-chip.on{background:var(--ink,#0f172a);color:#fff;border-color:var(--ink,#0f172a)}
  .sel-cols{display:grid;grid-template-columns:repeat(auto-fit,minmax(380px,1fr));gap:16px}
  .sel-box{background:var(--sf);border:1px solid var(--bd);border-radius:20px;padding:16px;box-shadow:0 1px 2px rgba(15,23,42,.04)}
  .sel-box h4{margin:0 0 10px;display:flex;justify-content:space-between;align-items:center;font:800 .8rem var(--fonte,system-ui);text-transform:uppercase;letter-spacing:.1em;color:var(--tx2)}
  .sel-box h4 small{font-weight:700;color:var(--tx3);letter-spacing:0}
  .sel-g{margin-bottom:10px}.sel-gt{font:800 .72rem var(--fonte,system-ui);text-transform:uppercase;letter-spacing:.08em;color:var(--tx3);margin:8px 0 4px;display:flex;justify-content:space-between}
  .sel-j{display:flex;align-items:center;gap:10px;padding:6px 8px;border-radius:12px}
  .sel-j:hover{background:var(--sf2)}
  .sel-j.meu{background:color-mix(in srgb,var(--club-c1,#C8102E) 10%,transparent)}
  .sel-pos{min-width:42px;text-align:center;padding:3px 6px;border-radius:7px;font:800 .66rem var(--fonte,system-ui);color:#fff;background:#64748b}
  .sel-pos-GOL{background:#d97706}.sel-pos-DEF{background:#2563eb}.sel-pos-MEI{background:#16a34a}.sel-pos-ATA{background:#dc2626}
  .sel-jn{flex:1;min-width:0}.sel-jn b{display:block;font:700 .9rem var(--fonte,system-ui);color:var(--ink,#0f172a);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .sel-jn small{font-size:.72rem;color:var(--tx3)}
  .sel-ovr{min-width:34px;height:26px;border-radius:8px;display:grid;place-items:center;background:var(--sf3);font:900 .9rem var(--fonte-num,system-ui);color:var(--ink,#0f172a)}
  .sel-btn{border-radius:999px;padding:6px 12px;font:700 .74rem var(--fonte,system-ui);cursor:pointer;border:1px solid var(--bd2);background:var(--sf);color:var(--ink,#0f172a);white-space:nowrap}
  .sel-btn.por{background:#0f172a;color:#fff;border-color:#0f172a}
  .sel-btn.tirar:hover{border-color:#dc2626;color:#dc2626}
  .sel-filtro{display:flex;gap:4px;flex-wrap:wrap;margin-bottom:8px}.sel-filtro button{padding:5px 11px;font-size:.74rem}
  .sel-vazio{color:var(--tx3);font-size:.8rem;margin:4px 8px}
  .sel-grupos{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:12px}
  .sel-tl{display:grid;grid-template-columns:26px 1fr 26px 34px 30px;align-items:center;gap:6px;padding:5px 6px;border-radius:9px;font-size:.84rem}
  .sel-grupo .sel-tl{grid-template-columns:26px 1fr 26px 34px 30px}
  .sel-tl b{font-weight:700;color:var(--ink,#0f172a);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .sel-tl em{font-style:normal;text-align:center;color:var(--tx3);font-weight:600}.sel-tl em.p{color:var(--ink,#0f172a);font-weight:900}
  .sel-tl.cab{font-size:.68rem;text-transform:uppercase;letter-spacing:.06em}.sel-tl.cab b{color:var(--tx3);font-weight:800}
  .sel-grupo .sel-tl.sel-tlx,.sel-tl.sel-tlx{grid-template-columns:22px minmax(118px,1fr) repeat(7,26px) 30px;gap:3px;font-size:.78rem}
  .sel-grupos:has(.sel-tlx){grid-template-columns:repeat(auto-fill,minmax(380px,1fr)) !important}
  .sel-tl.cls{background:rgba(34,197,94,.10)}.sel-tl.ter{background:rgba(234,179,8,.10)}
  .sel-jogo{display:grid;grid-template-columns:44px 1fr 54px 1fr auto;align-items:center;gap:8px;padding:6px 6px;border-radius:10px;font-size:.84rem}
  .sel-jogo:hover{background:var(--sf2)}
  .sel-jogo .sel-dt{color:var(--tx3);font-size:.72rem;font-weight:700}
  .sel-jogo .sel-ta{text-align:right;font-weight:700;color:var(--ink,#0f172a);display:flex;justify-content:flex-end;align-items:center;gap:6px}
  .sel-jogo .sel-tb{font-weight:700;color:var(--ink,#0f172a);display:flex;align-items:center;gap:6px}
  .sel-jogo b{text-align:center;font:900 1rem var(--fonte-num,system-ui);color:var(--ink,#0f172a);background:var(--sf3);border-radius:8px;padding:2px 0}
  .sel-jogo.pend b{color:var(--tx3);background:transparent}
  .sel-jogo small{font-size:.68rem;color:var(--tx3)}
  .sel-mm{display:grid;grid-auto-flow:column;grid-auto-columns:minmax(232px,1fr);gap:14px;overflow-x:auto;padding:2px 2px 10px}
  .sel-mmc{display:flex;flex-direction:column;gap:8px;min-width:0}
  .sel-mmc .sel-gt{margin:0 0 2px;padding-bottom:6px;border-bottom:1px solid var(--bd)}
  .sel-mj{background:var(--sf2);border:1px solid var(--bd);border-radius:12px;padding:8px 10px;display:flex;flex-direction:column;gap:4px}
  .sel-mj.pend{opacity:.7}
  .sel-mjh{display:flex;justify-content:space-between;align-items:center;font-size:.7rem;font-weight:700;color:var(--tx3)}
  .sel-mjh small{color:var(--tx2);font-weight:700}
  .sel-mjr{display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:.84rem;color:var(--tx2)}
  .sel-mjr.v{color:var(--ink,#0f172a);font-weight:800}
  .sel-mjn{display:flex;align-items:center;gap:6px;min-width:0;overflow:hidden}
  .sel-mjn span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .sel-mjr b{flex:0 0 auto;min-width:26px;text-align:center;font:900 .95rem var(--fonte-num,system-ui);background:var(--sf3);border-radius:7px;padding:1px 0;color:inherit}
  .sel-tl.sel-tlx b{margin-left:8px}
  .sel-art{display:flex;align-items:center;gap:10px;padding:6px 8px;border-radius:10px}.sel-art b{flex:1;color:var(--ink,#0f172a)}.sel-art em{font-style:normal;font-weight:800;color:var(--tx2)}
  `;
  document.head.appendChild(css);

  // usado pelo menu Campeonatos: mostra uma aba sem a barra de abas
  function abaHtml(id){ ui2.aba = id; const h = telaSelecoes(); return h.replace(/<div class="sel-abas">[\s\S]*?<\/div>/, ''); }
  window.FOOTVR_SELECOES_ABA = abaHtml;
  function reabrirParaTecnico(pais){
    const E = estado(), hoje = (S && S.calendario && typeof dataDia === 'function') ? dataDia(Math.min(S.dia, S.calendario.length - 1)) : new Date(2026, 0, 1);
    const limite = hoje.getTime() - 4 * 86400000; let n = 0;
    const tirar = lista => Object.values(lista || {}).forEach(t => (t.jogos || []).forEach(j => {
      if (j.auto && (j.a === pais || j.b === pais) && j.ga != null && new Date(j.data[0], j.data[1], j.data[2]).getTime() >= limite) {
        j.ga = null; j.gb = null; j.pen = null; j.prorr = false; j.marc = null; delete j.auto; delete j.avisadoTec; n++;
      }
    }));
    tirar(E.copas); tirar(E.nl); tirar(E.ca);
    return n;
  }
  function marcarPassadosVistos(pais){
    const E = estado();
    try {
      const hoje = (S && S.calendario && typeof dataDia === 'function') ? dataDia(Math.min(S.dia, S.calendario.length - 1)) : new Date(2026, 0, 1);
      E.tecnicoDesde = hoje.getTime();
    } catch (e) {}
    const marcar = lista => Object.values(lista || {}).forEach(t => (t.jogos || []).forEach(j => {
      if (j.ga != null && (!pais || j.a === pais || j.b === pais)) j.avisadoTec = 1;
    }));
    marcar(E.copas); marcar(E.nl); marcar(E.ca);
  }
  // clube atual do candidato (só leitura; não altera o objeto do jogador salvo)
  function clubeDeCand(id){ const x = indice().porId && indice().porId[id]; return x && x.t ? x.t.name : ''; }
  window.FOOTVR_SEL_ABA_COPA = () => abaCopa();
  window.FOOTVR_SELECOES = { clubeDeCand, definirTamanho, convocarJog, dispensarJog, janelaFinal, convocConfirmada, blocoConfirmacao, candidatosDe, TAM_TORNEIO, registrarExtras, processar, squad, forcaSelecao, autoConvocar, estado, simular, marcadores, bandeira, resolver, avisar, ABAS_EXTRA, PROC_EXTRA, esc: esc2,
    marcarPassadosVistos, reabrirParaTecnico,
    nomeJogador: (id, pais) => { const x = resolver(id, pais); if (x) return x.p.name; const na = estado(); return (na.nomesArt && na.nomesArt[id]) || '—'; },
    abrirMinhaSelecao: (aba) => {
      const tec = estado().tecnico;
      if (tec) ui2.pais = tec;
      ui2.aba = aba || (tec ? 'jogos' : 'conv');
      if (window.FV_SEL_UI) window.FV_SEL_UI.aba = (aba === 'conv') ? 'conv' : 'inicio';
      if (typeof ui !== 'undefined' && ui) ui.m48 = null;
      tela = 'selecoes';
      if (typeof render === 'function') render();
      try { window.scrollTo(0, 0); } catch (e) {}
    } };
})();
