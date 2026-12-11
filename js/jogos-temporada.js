/* =====================================================================
   FootVR v4.45 · JOGOS DA TEMPORADA (todos os clubes, todas as competições)
   - Guarda cada partida: data, competição, rodada, placar, gols (autor, assistência, minuto) e cartões.
     Detalhes dos últimos 60 dias; placar dos últimos 13 meses (o save não incha).
   - Competições › qualquer liga › aba "Jogos": rodada a rodada (◀ ▶), placar ou data do jogo,
     e clicando no jogo: gols, assistências, amarelos e vermelhos.
   - Resultados da rodada: seletor "Ver resultados de" com as ligas que jogaram na semana.
   - Página do clube (outros clubes): abas Elenco · Partidas · Estatísticas · Histórico.
   ===================================================================== */
(function(){
  'use strict';
  if (typeof render !== 'function') return;
  const DIA = 864e5;
  const E = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const crestDe = (t, n) => { try { return t && typeof crest === 'function' ? crest(t, n) : ''; } catch (e) { return ''; } };
  const hojeTs = () => { try { return dataDia(Math.min(S.dia || 0, (S.calendario || []).length - 1)).getTime(); } catch (e) { return Date.now(); } };
  const diaN = ts => Math.round(ts / DIA);
  const MES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
  const SEM = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'];
  const dataTxtN = n => { const d = new Date(n * DIA); return `${SEM[d.getDay()]} ${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}`; };
  const nomeTime = id => (S.teams[id] || {}).name || '?';
  const NOMES = () => (window.FV_CAL14 && FV_CAL14.NOME) || {};

  /* ---------- registro ---------- */
  function L(){ if (!S.jt17) S.jt17 = { j: [] }; return S.jt17; }
  function codigo(pt){
    if (pt.amistoso) return 'amist';
    if (pt.compK === 'est') return 'est:' + (pt.uf || '');
    if (pt.compK === 'lib' || pt.compK === 'sul' || pt.compK === 'rec' || pt.compK === 'tor') return pt.compK;
    if (pt.copa) return 'CB';
    return pt.div || 'x';
  }
  function nomeComp(c){
    if (c === 'A') return 'Brasileirão'; if (c === 'B') return 'Série B'; if (c === 'C') return 'Série C'; if (c === 'CB') return 'Copa do Brasil';
    if (c === 'lib') return 'Libertadores'; if (c === 'sul') return 'Sul-Americana'; if (c === 'rec') return 'Recopa'; if (c === 'tor') return 'Torneio Rio-SP'; if (c === 'amist') return 'Amistoso';
    if (String(c).startsWith('est:')) { const e = S.est && S.est[c.slice(4)]; return e ? e.nome : 'Estadual'; }
    return NOMES()[c] || (c === 'x' ? 'Jogo' : c);
  }
  const jog2 = (t, id) => { try { return id && t ? jog(t, id) : null; } catch (e) { return null; } };
  function registrar(pt, r){
    const th = S.teams[pt.h], ta = S.teams[pt.a]; if (!th || !ta) return;
    const gh = r && r.gh != null ? r.gh : pt.gols.filter(g => g.t === 'h').length, ga = r && r.ga != null ? r.ga : pt.gols.length - gh;
    let rod = pt.rod17 || null;
    if (!rod && (pt.div === 'A' || pt.div === 'B') && !pt.copa && !pt.compK) { const d = S.calendario && S.calendario[S.dia]; if (d && d.tipo === 'liga') rod = d.r + 1; }
    const g = pt.gols.map(x => { const t = x.t === 'h' ? th : ta, p = jog2(t, x.pid), as = jog2(t, x.ast); return [String(x.min), x.t, p ? p.name : (x.nome || '?'), as ? as.name : (x.astNome || '')]; });
    const k = [];
    (pt.lances || []).forEach(l => {
      if (l.tipo !== 'cartao' && l.tipo !== 'vermelho') return;
      const m = /para ([^()]+?) \(([^)]+)\)/.exec(l.txt || '') || /([A-ZÀ-Ý][^,.]+?) (?:é|foi) expulso/.exec(l.txt || '');
      if (!m) return;
      const sig = (m[2] || '').trim().toUpperCase(), lado = sig && String(th.short || '').toUpperCase() === sig ? 'h' : sig && String(ta.short || '').toUpperCase() === sig ? 'a' : '';
      k.push([String(l.min), l.tipo === 'vermelho' ? 'v' : 'a', m[1].trim(), lado]);
    });
    L().j.push({ d: diaN(pt.dt17 || hojeTs()), c: codigo(pt), h: pt.h, a: pt.a, gh, ga, pen: (r && r.pen) || pt.pen || null, r: rod, g, k });
  }
  if (typeof aplicarResultado === 'function') {
    const _ar = aplicarResultado;
    window.aplicarResultado = aplicarResultado = function(pt){
      const r = _ar.apply(this, arguments);
      try { if (S && pt && !pt.amistoso) registrar(pt, r); } catch (e) {}
      return r;
    };
  }
  /* v4.47: importa o que o jogo já tinha guardado antes deste registro existir:
     resultados das últimas rodadas do Brasil (com gols), placares das ligas de fora (v4.42+) e os jogos do seu clube */
  function importar(){
    const l = L(); if (l.imp47) return; l.imp47 = 1;
    const chave = x => x.d + '|' + x.h + '|' + x.a, tem = new Set(l.j.map(chave));
    const add = x => { const k = chave(x); if (tem.has(k) || !S.teams[x.h] || !S.teams[x.a]) return; tem.add(k); l.j.push(x); };
    const cal = S.calendario || [];
    (S.resultados || []).forEach(R => {
      if (!R || !R.d || !Array.isArray(R.jogos)) return;
      const js = JSON.stringify(R.d), idx = cal.findIndex(c => JSON.stringify(c) === js); if (idx < 0) return;
      let dia; try { dia = diaN(dataDia(idx).getTime()); } catch (e) { return; }
      R.jogos.forEach(r => {
        if (!r || r.h == null || r.a == null) return;
        const c = r.copa ? 'CB' : (r.div === 'A' || r.div === 'B') && R.d.tipo === 'liga' ? r.div : (r.div && window.FV_CAL14 && FV_CAL14.CFG && FV_CAL14.CFG[r.div] ? r.div : 'x');
        const g = (r.gols || []).map(x => [String(x.min), x.t, x.nome || '?', x.astNome || '']);
        add({ d: dia, c, h: r.h, a: r.a, gh: r.gh, ga: r.ga, pen: r.pen || null, r: R.d.tipo === 'liga' && (c === 'A' || c === 'B') ? R.d.r + 1 : null, g, k: [] });
      });
    });
    ((S.cal14 && S.cal14.res) || []).forEach(lt => (lt.j || []).forEach(([h, a, gh, ga]) => add({ d: diaN(lt.dt), c: lt.d, h, a, gh, ga, pen: null, r: lt.r || null })));
    const MAPA = { 'Brasileirão': 'A', 'Série B': 'B', 'Copa do Brasil': 'CB', 'Libertadores': 'lib', 'Sul-Americana': 'sul', 'Recopa': 'rec', 'Amistoso': 'amist' };
    ((S.h16 && S.h16.jogos) || []).forEach(j => { if (!j.dt || j.comp === 'Amistoso') return; add({ d: diaN(j.dt), c: MAPA[j.comp] || j.comp || 'x', h: j.h, a: j.a, gh: j.gh, ga: j.ga, pen: j.pen || null, r: j.rod || null }); });
    l.j.sort((a, b) => a.d - b.d);
  }
  // times clicáveis nas tabelas de Competições (abre a página do clube)
  function timesClicaveis(){
    if (typeof tela === 'undefined' || tela !== 'comp') return;
    let preferidos = []; try { const ctx = contextoComp(ui.comp || 'liga'); preferidos = (ctx && ctx.times) || []; } catch (e) {}
    const mapa = new Map(); S.teams.forEach(t => { if (t && t.name && !mapa.has(t.name)) mapa.set(t.name, t.id); }); preferidos.forEach(t => mapa.set(t.name, t.id));
    document.querySelectorAll('.fm-content table tr, main table tr').forEach(tr => {
      if (tr.dataset.cl47) return; tr.dataset.cl47 = '1';
      for (const td of tr.children) {
        if (td.closest('[data-acao]') || td.querySelector('button,a,[data-acao]')) continue;
        const id = mapa.get(td.textContent.trim()); if (id == null) continue;
        if (id === S.user) { td.dataset.h16 = 'abrir'; td.dataset.v = id; td.classList.add('j17-clicavel'); td.title = 'Ver o histórico do seu clube'; break; }
        td.dataset.acao = 'clube-ver'; td.dataset.v = id; td.classList.add('j17-clicavel'); td.title = 'Ver a página do clube'; break;
      }
    });
  }
  // limpeza: detalhes só dos últimos 60 dias; placares dos últimos 400
  let ultLimpa = 0;
  function limpar(){
    const h = diaN(hojeTs()); if (h === ultLimpa) return; ultLimpa = h;
    const l = L(); l.j = l.j.filter(x => h - x.d <= 400);
    l.j.forEach(x => { if (h - x.d > 60 && !x.rec && (x.g || x.k)) { delete x.g; delete x.k; } });
  }

  /* ---------- consultas ---------- */
  const jogosLiga = c => L().j.filter(x => x.c === c);
  const jogosClube = id => L().j.filter(x => x.h === id || x.a === id);
  function rodadasDe(div){
    const C = S.cal14 && S.cal14.ligas && S.cal14.ligas[div];
    if (C) return { fx: C.fx, datas: C.datas.map(diaN), jogadas: C.prox, temp: C.id };
    if ((div === 'A' || div === 'B') && S.fixtures && S.fixtures[div]) {
      const datas = [], cal = S.calendario || []; let jog = 0;
      cal.forEach((d, i) => { if (d && d.tipo === 'liga') { try { datas[d.r] = diaN(dataDia(i).getTime()); } catch (e) {} if (i < S.dia) jog = Math.max(jog, d.r + 1); } });
      return { fx: S.fixtures[div], datas, jogadas: jog, temp: String((S.anoIni || 2026) + S.temporada - 1) };
    }
    return null;
  }

  /* v4.50: rodadas que já tinham sido jogadas antes do registro (tabela real de 22/11/2026 ou versão anterior)
     ganham placar reconstruído: cada time termina com as mesmas vitórias, empates, derrotas, gols pró e contra
     da tabela, e os gols saem dos artilheiros reais do clube. Fica marcado como "reconstruído". */
  function rng50(seed){ let s = (seed >>> 0) || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
  const estKey = div => (div === 'A' || div === 'B') ? 'liga' : div;
  function reconstruir(div){
    const l = L(); l.rec50 = l.rec50 || {};
    const R = rodadasDe(div); if (!R || !R.fx || !R.jogadas) return 0;
    const marca = String(R.temp) + '|' + S.temporada; if (l.rec50[div] === marca) return 0;
    const C = S.cal14 && S.cal14.ligas && S.cal14.ligas[div];
    const hoje = diaN(hojeTs());
    const iniN = C && C.ini ? diaN(C.ini) : ((R.datas.find(Boolean) || hoje) - 4);
    const ts = new Map(); S.teams.forEach(t => { if (t && t.div === div && t.st) ts.set(t.id, t); });
    if (!ts.size) return 0;
    l.rec50[div] = marca;
    const feitos = jogosLiga(div).filter(x => x.d >= iniN - 1);
    const base = new Map(); ts.forEach((t, id) => base.set(id, { n: t.st.j || 0, v: t.st.v || 0, e: t.st.e || 0, d: t.st.d || 0, gp: t.st.gp || 0, gc: t.st.gc || 0 }));
    const tirar = (id, gp, gc) => { const b = base.get(id); if (!b) return; b.n--; b.gp -= gp; b.gc -= gc; if (gp > gc) b.v--; else if (gp < gc) b.d--; else b.e--; };
    const feito = new Set();
    feitos.forEach(x => { tirar(x.h, x.gh, x.ga); tirar(x.a, x.ga, x.gh); feito.add(x.h + '|' + x.a); });
    const pares = [];
    for (let i = 0; i < Math.min(R.jogadas, R.fx.length); i++) (R.fx[i] || []).forEach(([h, a]) => { if (ts.has(h) && ts.has(a) && !feito.has(h + '|' + a)) pares.push({ h, a, i }); });
    if (!pares.length) return 0;
    // 1) resultado de cada jogo (vitória, empate, derrota ou sem registro) até cada time bater V/E/D da tabela
    const r0 = rng50(div.length * 7919 + pares.length * 31 + 17);
    const idx = new Map(); let ni = 0; base.forEach((b, id) => idx.set(id, ni++));
    const alvo = [...base.values()];
    const cnt = alvo.map(() => [0, 0, 0]);   // v, e, d
    const m = pares.length, o = new Int8Array(m).fill(3), H = pares.map(p => idx.get(p.h)), Aw = pares.map(p => idx.get(p.a));
    const eT = t => { const c = cnt[t], b = alvo[t]; return Math.abs(c[0] - b.v) + Math.abs(c[1] - b.e) + Math.abs(c[2] - b.d); };
    const aplica = (j, val, s) => { const h = H[j], a = Aw[j]; if (val === 0) { cnt[h][0] += s; cnt[a][2] += s; } else if (val === 1) { cnt[h][1] += s; cnt[a][1] += s; } else if (val === 2) { cnt[h][2] += s; cnt[a][0] += s; } };
    let err = alvo.reduce((s, b, t) => s + eT(t), 0);
    const it1 = Math.max(20000, m * 400);
    for (let rs = 0; rs < 8 && err > 0; rs++) for (let it = 0; it < it1 && err > 0; it++) {
      const j = Math.floor(r0() * m), nv = Math.floor(r0() * 4); if (nv === o[j]) continue;
      const h = H[j], a = Aw[j], antes = eT(h) + eT(a);
      aplica(j, o[j], -1); aplica(j, nv, 1);
      const d = eT(h) + eT(a) - antes, T = 1.5 * (1 - it / it1) + .02;
      if (d <= 0 || r0() < Math.exp(-d / T)) { o[j] = nv; err += d; } else { aplica(j, nv, -1); aplica(j, o[j], 1); }
    }
    // 2) placar de cada jogo até cada time bater gols pró e contra
    const gh = new Int16Array(m), ga = new Int16Array(m), gp = alvo.map(() => 0), gc = alvo.map(() => 0);
    for (let j = 0; j < m; j++) { if (o[j] === 0) gh[j] = 1; else if (o[j] === 2) ga[j] = 1; gp[H[j]] += gh[j]; gc[H[j]] += ga[j]; gp[Aw[j]] += ga[j]; gc[Aw[j]] += gh[j]; }
    const eG = t => Math.abs(gp[t] - alvo[t].gp) + Math.abs(gc[t] - alvo[t].gc);
    const ok = (j, x, y) => x >= 0 && y >= 0 && x <= 9 && y <= 9 && (o[j] === 0 ? x > y : o[j] === 2 ? x < y : x === y);
    const alto = (x, y) => Math.max(0, x + y - 4) + Math.max(0, Math.abs(x - y) - 3);   // placar exagerado custa um pouco
    let errG = alvo.reduce((s, b, t) => s + eG(t), 0);
    const jogados = []; for (let j = 0; j < m; j++) if (o[j] !== 3) jogados.push(j);
    const it2 = Math.max(30000, jogados.length * 600);
    for (let rs = 0; rs < 4 && errG > 0; rs++) for (let it = 0; it < it2 && jogados.length; it++) {
      if (errG === 0 && it > it2 * .7) break;
      const j = jogados[Math.floor(r0() * jogados.length)], s = r0() < .5 ? 1 : -1, qual = Math.floor(r0() * 3);   // 0: casa, 1: fora, 2: os dois (empate)
      const nx = gh[j] + (qual !== 1 ? s : 0), ny = ga[j] + (qual !== 0 ? s : 0);
      if (!ok(j, nx, ny)) continue;
      const h = H[j], a = Aw[j], antes = eG(h) + eG(a), dx = nx - gh[j], dy = ny - ga[j];
      gp[h] += dx; gc[a] += dx; gc[h] += dy; gp[a] += dy;
      const exato = eG(h) + eG(a) - antes, d = exato + .35 * (alto(nx, ny) - alto(gh[j], ga[j])), T = 1.5 * (1 - it / it2) + .02;
      if ((errG > 0 || exato === 0) && (d <= 0 || r0() < Math.exp(-d / T))) { gh[j] = nx; ga[j] = ny; errG += exato; } else { gp[h] -= dx; gc[a] -= dx; gc[h] -= dy; gp[a] -= dy; }
    }
    const melhor = { err: err * 10 + errG, out: jogados.map(j => ({ ...pares[j], gh: gh[j], ga: ga[j] })) };
    // datas: liga que entrou com a tabela real tinha as rodadas passadas todas no mesmo dia; espalha do início até hoje
    const n = Math.min(R.jogadas, R.fx.length), datas = R.datas.slice(0, n);
    const amontoado = n > 2 && datas.every(d => d === datas[0]);
    const dataRod = i => amontoado ? Math.round(iniN + (hoje - 3 - iniN) * i / Math.max(1, n - 1)) : (datas[i] || iniN + i * 7);
    if (amontoado && C && C.datas) for (let i = 0; i < n; i++) C.datas[i] = dataRod(i) * DIA + 15 * 3600e3;
    // artilheiros: o que cada jogador tem na liga, menos os gols que já estão nos jogos registrados
    const r = rng50(div.length * 101 + 7), k = estKey(div), pool = new Map();
    ts.forEach((t, id) => pool.set(id, (t.players || []).filter(Boolean).map(p => { const e = p.est && p.est[k]; return { nome: p.name, g: e ? e.g || 0 : 0, a: e ? e.a || 0 : 0 }; })));
    feitos.forEach(x => (x.g || []).forEach(([, lado, nome, ast]) => { const pl = pool.get(lado === 'h' ? x.h : x.a) || []; const p = pl.find(y => y.nome === nome); if (p && p.g > 0) p.g--; const q = ast && pl.find(y => y.nome === ast); if (q && q.a > 0) q.a--; }));
    const sorteia = (lista, campo, fora) => { const c = lista.filter(p => p[campo] > 0 && p !== fora), tot = c.reduce((s, p) => s + p[campo], 0); if (!tot) return null; let s = r() * tot; for (const p of c) { s -= p[campo]; if (s < 0) return p; } return c[c.length - 1]; };
    const gRest = new Map(); melhor.out.forEach(x => { gRest.set(x.h, (gRest.get(x.h) || 0) + x.gh); gRest.set(x.a, (gRest.get(x.a) || 0) + x.ga); });
    const novos = melhor.out.map(x => {
      const gols = [];
      [['h', x.h, x.gh], ['a', x.a, x.ga]].forEach(([lado, id, qt]) => {
        const pl = pool.get(id) || [];
        for (let q = 0; q < qt; q++) {
          const rest = Math.max(1, gRest.get(id) || 1), tA = pl.reduce((s, p) => s + p.a, 0);
          const au = sorteia(pl, 'g'); if (au) au.g--;
          const as = r() < Math.min(.9, tA / rest) ? sorteia(pl, 'a', au) : null; if (as) as.a--;
          gRest.set(id, rest - 1);
          gols.push([0, lado, au ? au.nome : 'autor não identificado', as ? as.nome : '']);
        }
      });
      const mins = gols.map(() => 1 + Math.floor(r() * 90)).sort((a, b) => a - b);
      gols.forEach((g, i) => { g[0] = String(mins[i]); });
      return { d: dataRod(x.i), c: div, h: x.h, a: x.a, gh: x.gh, ga: x.ga, pen: null, r: x.i + 1, g: null, k: [], rec: 1 };
    });
    l.j.push(...novos); l.j.sort((a, b) => a.d - b.d);
    if (melhor.err) console.info(`FootVR: ${div} reconstruído com diferença ${melhor.err} em relação à tabela.`);
    return novos.length;
  }
  function reconstruirTudo(){
    const l = L(); if (l.rec50ok === S.temporada + '|' + (S.dia || 0)) return; l.rec50ok = S.temporada + '|' + (S.dia || 0);
    const divs = ['A', 'B'].concat(S.cal14 && S.cal14.ligas ? Object.keys(S.cal14.ligas) : []);
    let n = 0; divs.forEach(d => { try { n += reconstruir(d); } catch (e) { console.warn('reconstruir', d, e); } });
    if (n) console.info(`FootVR: ${n} jogos de rodadas antigas reconstruídos a partir das tabelas.`);
  }

  /* ---------- modal de detalhes ---------- */
  function detalhesHtml(x){
    const th = S.teams[x.h], ta = S.teams[x.a];
    const gols = (x.g || []).map(([min, t, nome, ast]) => `<div class="j17-ev ${t}"><span>⚽ ${E(min)}'</span><b>${E(nome)}</b>${ast ? `<small>assist.: ${E(ast)}</small>` : ''}</div>`).join('');
    const cart = (x.k || []).map(([min, tp, nome, t]) => `<div class="j17-ev ${t || ''}"><span>${tp === 'v' ? '🟥' : '🟨'} ${E(min)}'</span><b>${E(nome)}</b></div>`).join('');
    const sem = !x.g ? '<p class="j17-mudo">Jogo antigo: o jogo guarda os detalhes (gols, assistências, cartões) só dos últimos 60 dias.</p>' : '';
    return `<div class="j17-box" role="dialog" aria-label="Detalhes do jogo"><div class="j17-top"><span>${E(nomeComp(x.c))}${x.r ? ` · rodada ${x.r}` : ''} · ${dataTxtN(x.d)}</span><button type="button" data-j17="fechar" aria-label="Fechar">✕</button></div>
      <div class="j17-placar"><div>${crestDe(th, 40)}<b>${E(th.name)}</b></div><strong>${x.gh} × ${x.ga}</strong><div>${crestDe(ta, 40)}<b>${E(ta.name)}</b></div></div>
      ${x.pen ? `<p class="j17-mudo" style="text-align:center">Pênaltis: ${x.pen[0]} × ${x.pen[1]}</p>` : ''}
      ${x.rec ? '<p class="j17-rec">Placar reconstruído a partir da tabela: esta rodada foi jogada antes de o jogo guardar os placares. Os gols e cartões dela não foram registrados, então não são mostrados.</p>' : ''}
      ${sem}${x.rec ? '<p class="j17-mudo">Gols e cartões desta rodada não foram registrados.</p>' : x.g ? `<h4>Gols</h4>${gols || '<p class="j17-mudo">Sem gols.</p>'}${x.rec ? '' : `<h4>Cartões</h4>${cart || '<p class="j17-mudo">Nenhum cartão.</p>'}`}` : ''}</div>`;
  }
  let lista = [];
  function abrir(x){ fechar(); const el = document.createElement('div'); el.id = 'j17-modal'; el.innerHTML = detalhesHtml(x); document.body.appendChild(el); }
  function fechar(){ const el = document.getElementById('j17-modal'); if (el) el.remove(); }
  const linhaJogo = (x, destaque) => { const i = lista.push(x) - 1; const th = S.teams[x.h], ta = S.teams[x.a];
    return `<button type="button" class="j17-jogo ${destaque === x.h || destaque === x.a || x.h === S.user || x.a === S.user ? 'eu' : ''}" data-j17="det" data-v="${i}"><span class="t">${crestDe(th, 18)}<span>${E(th.name)}</span></span><b>${x.gh} × ${x.ga}</b><span class="t a"><span>${E(ta.name)}</span>${crestDe(ta, 18)}</span></button>`; };
  const linhaFutura = (h, a, d) => { const th = S.teams[h], ta = S.teams[a]; if (!th || !ta) return '';
    return `<div class="j17-jogo fut"><span class="t">${crestDe(th, 18)}<span>${E(th.name)}</span></span><b class="d">${d ? dataTxtN(d) : '—'}</b><span class="t a"><span>${E(ta.name)}</span>${crestDe(ta, 18)}</span></div>`; };

  /* ---------- Competições › Jogos ---------- */
  function jogosHtml(div){
    const R = rodadasDe(div);
    if (!R || !R.fx || !R.fx.length) return '<section class="card"><p class="j17-mudo">Esta competição ainda não tem rodadas montadas.</p></section>';
    ui.j17Rod = ui.j17Rod || {};
    const n = R.fx.length, atual = Math.min(n, Math.max(1, ui.j17Rod[div] || R.jogadas || 1));
    const feitos = jogosLiga(div).filter(x => x.r === atual);
    const par = (h, a) => feitos.find(x => x.h === h && x.a === a);
    const linhas = (R.fx[atual - 1] || []).map(([h, a]) => { const x = par(h, a); return x ? linhaJogo(x) : linhaFutura(h, a, R.datas[atual - 1]); }).join('');
    const passou = atual <= R.jogadas, semRegistro = passou && !feitos.length;
    const nGols = feitos.reduce((s, x) => s + x.gh + x.ga, 0);
    return `<section class="card j17-card"><div class="j17-nav"><button type="button" data-j17="rod" data-v="${div}" data-n="${atual - 1}" ${atual <= 1 ? 'disabled' : ''}>◀</button>
        <div><b>Rodada ${atual} de ${n}</b><small>${R.datas[atual - 1] ? dataTxtN(R.datas[atual - 1]) : ''}${passou ? (feitos.length ? ` · ${feitos.length} jogos · ${nGols} gols` : '') : ' · a jogar'}</small></div>
        <button type="button" data-j17="rod" data-v="${div}" data-n="${atual + 1}" ${atual >= n ? 'disabled' : ''}>▶</button>
        ${R.jogadas && atual !== R.jogadas ? `<button type="button" class="j17-hoje" data-j17="rod" data-v="${div}" data-n="${R.jogadas}">última jogada</button>` : ''}</div>
      ${semRegistro ? '<p class="j17-mudo">Rodada jogada antes de o jogo guardar os placares jogo a jogo (tabela real ou versão anterior). A partir das próximas, tudo fica registrado.</p>' : ''}
      <div class="j17-grade">${linhas}</div>
      ${feitos.some(x => x.rec) ? '<p class="j17-mudo">Rodada jogada antes de o jogo guardar os placares: resultados reconstruídos a partir da tabela e da artilharia de cada clube.</p>' : ''}
      ${feitos.length ? '<p class="j17-mudo">Toque num jogo para ver gols, assistências e cartões.</p>' : ''}</section>`;
  }
  const temRodadas = div => !!rodadasDe(div);
  // aba "Jogos" ao lado de Tabela/Artilheiros (o cabeçalho é de js/campeonatos.js)
  if (typeof renderHeaderCompeticoesModerno === 'function') {
    const _hd = renderHeaderCompeticoesModerno;
    window.renderHeaderCompeticoesModerno = renderHeaderCompeticoesModerno = function(aba, sub, ctx){
      let h = _hd.apply(this, arguments);
      try {
        if (ctx && ctx.comp && temRodadas(ctx.comp) && typeof h === 'string' && h.includes('data-v="cart"')) {
          h = h.replace(/(<button type="button" class="[^"]*" data-acao="comp-sub" data-v="cart">[^<]*<\/button>)/, `$1<button type="button" class="${ui.compSub === 'jogos' ? 'on' : ''}" data-acao="comp-sub" data-v="jogos">Jogos</button>`);
        }
      } catch (e) {}
      return h;
    };
  }
  if (typeof telaComp === 'function') {
    const _tc = telaComp;
    window.telaComp = telaComp = function(){
      try {
        if (ui.compSub === 'jogos') {
          const aba = ui.comp || 'liga', ctx = typeof contextoComp === 'function' ? contextoComp(aba) : null;
          if (ctx && ctx.comp && temRodadas(ctx.comp)) { lista = []; return renderHeaderCompeticoesModerno(aba, 'jogos', ctx) + jogosHtml(ctx.comp); }
          ui.compSub = 'base';
        }
      } catch (e) { console.warn('jogos', e); }
      return _tc.apply(this, arguments);
    };
  }

  /* ---------- Resultados da rodada: ver outras ligas ---------- */
  function ligasDaSemana(dRef){
    const fim = diaN(dRef) + 1, ini = fim - 7, m = new Map();
    L().j.forEach(x => { if (x.d > ini && x.d <= fim && !['A', 'B', 'C', 'CB', 'amist'].includes(x.c) && !String(x.c).startsWith('est:') && !['lib', 'sul', 'rec', 'tor'].includes(x.c)) { if (!m.has(x.c)) m.set(x.c, []); m.get(x.c).push(x); } });
    const ord = ['PL', 'LL', 'SA', 'BL', 'L1', 'LP', 'TR', 'NED', 'BEL', 'SCO', 'GRE', 'AUT', 'DEN', 'UKR', 'SPL', 'MEX', 'MLS', 'CH', 'LL2', 'SB', 'BL2', 'L2', 'LP2'];
    return [...m.entries()].sort((a, b) => (ord.indexOf(a[0]) + 1 || 99) - (ord.indexOf(b[0]) + 1 || 99));
  }
  function miniTabela(div){
    let cl = []; try { cl = FV_CAL14.ordem(div); } catch (e) { try { cl = classDiv(div); } catch (e2) {} }
    const pts = t => t.st.v * 3 + t.st.e;
    const ln = (t, i) => `<tr class="${t.id === S.user ? 'eu' : ''} j17-clicavel" data-acao="clube-ver" data-v="${t.id}" title="Ver a página do clube"><td>${i + 1}</td><td>${crestDe(t, 16)} ${E(t.name)}</td><td class="n">${t.st.j}</td><td class="n"><b>${pts(t)}</b></td></tr>`;
    return `<div class="j17-tabela-cheia"><table class="j17-tb"><tr><th>#</th><th>Clube</th><th class="n">J</th><th class="n">P</th></tr>${cl.map(ln).join('')}</table></div>`;
  }
  if (typeof telaResultados === 'function') {
    const _tr = telaResultados;
    window.telaResultados = telaResultados = function(){
      const h = _tr.apply(this, arguments);
      try {
        const ult = window._ultimosResultadosLive || (S.resultados && S.resultados[S.resultados.length - 1]);
        const d = (ult && ult.d) || S.calendario[Math.min(S.dia, S.calendario.length - 1)];
        let idx = S.calendario.indexOf(d); if (idx < 0) idx = Math.max(0, S.dia - 1);
        let ref = hojeTs(); try { ref = dataDia(idx).getTime(); } catch (e) {}
        try { if (window.FV_CAL14 && FV_CAL14.devidos && FV_CAL14.devidos() > 0) FV_CAL14.avancar(Infinity); } catch (e) {}
        const ligas = ligasDaSemana(ref);
        if (!ligas.length || typeof h !== 'string') return h;
        lista = [];
        const sel = ui.res17 && ligas.some(([c]) => c === ui.res17) ? ui.res17 : 'br';
        const chips = `<div class="j17-chips"><button type="button" class="${sel === 'br' ? 'on' : ''}" data-j17="res" data-v="br">Brasil</button>${ligas.map(([c, l]) => `<button type="button" class="${sel === c ? 'on' : ''}" data-j17="res" data-v="${c}">${E(NOMES()[c] || c)} <i>${l.length}</i></button>`).join('')}</div>`;
        const select = `<select class="j17-sel" data-j17sel="res"><option value="br" ${sel === 'br' ? 'selected' : ''}>Jogos do Brasil nesta rodada</option>${ligas.map(([c, l]) => `<option value="${c}" ${sel === c ? 'selected' : ''}>${E(NOMES()[c] || c)} · rodada ${l[0].r || ''}</option>`).join('')}</select>`;
        let corpo = '';
        if (sel !== 'br') {
          const l = ligas.find(([c]) => c === sel)[1], rods = [...new Set(l.map(x => x.r))].filter(Boolean);
          corpo = `<div class="j17-res"><section class="card j17-card"><div class="j17-tit">${E(NOMES()[sel] || sel)}<span>${rods.length ? 'rodada ' + rods.join(' e ') : ''} · ${l.length} jogos</span></div><div class="j17-grade">${l.map(x => linhaJogo(x)).join('')}</div><p class="j17-mudo">Toque num jogo para ver gols, assistências e cartões.</p></section>
            <section class="card j17-card"><div class="j17-tit">Tabela depois da rodada</div>${miniTabela(sel)}</section></div>`;
        }
        const bloco = `<section class="card j17-seletor"><div class="j17-tit">Ver resultados de${select}</div>${chips}</section>${corpo}`;
        let out = h;
        const marca = h.indexOf('<section class="card" style="margin-bottom:16px;background:var(--sf);border:1px solid var(--bd);border-radius:14px;padding:16px 20px">');
        out = marca >= 0 ? h.slice(0, marca) + bloco + h.slice(marca) : h.replace('<div style="margin-top:24px;text-align:right">', bloco + '<div style="margin-top:24px;text-align:right">');
        if (sel !== 'br') out = out.replace('class="fm-results-page"', 'class="fm-results-page j17-so-fora"');
        return out;
      } catch (e) { console.warn('resultados', e); return h; }
    };
  }

  /* ---------- Página do clube (outros clubes) ---------- */
  function estatJog(p){
    const e = p.est && p.est.temp === S.temporada ? p.est : null;
    let j = 0, g = 0, a = 0, am = 0, vm = 0;
    if (e) Object.keys(e).forEach(k => { const x = e[k]; if (x && typeof x === 'object' && x.j != null) { j += x.j || 0; g += x.g || 0; a += x.a || 0; am += x.am || 0; vm += x.vm || 0; } });
    if (!j) { j = p.cj || 0; g = p.goals || 0; a = p.ast || 0; }
    const nota = p.cj && p.notaTot ? p.notaTot / p.cj : null;
    return { j, g, a, am, vm, nota };
  }
  function abaEstat(t){
    const ord = ui.j17Ord || 'g';
    const l = (t.players || []).map(p => ({ p, s: estatJog(p) })).sort((x, y) => (ord === 'ovr' ? y.p.ovr - x.p.ovr : ord === 'nota' ? (y.s.nota || 0) - (x.s.nota || 0) : (y.s[ord] || 0) - (x.s[ord] || 0)) || y.s.j - x.s.j);
    const th = (k, n) => `<th class="n"><button type="button" class="j17-ord ${ord === k ? 'on' : ''}" data-j17="ord" data-v="${k}">${n}</button></th>`;
    return `<section class="card j17-card"><div class="j17-tit">Estatísticas da temporada<span>toque no título da coluna para ordenar</span></div><div style="overflow-x:auto"><table class="j17-tb">
      <tr><th>Jogador</th><th>Pos</th>${th('j', 'J')}${th('g', 'G')}${th('a', 'A')}${th('am', '🟨')}${th('vm', '🟥')}${th('nota', 'Nota')}${th('ovr', 'Força')}</tr>
      ${l.map(({ p, s }) => `<tr><td><button type="button" class="j17-nome" data-acao="ver-jog" data-v="${p.id}" data-t="${t.id}">${E(p.name)}</button></td><td>${E(p.pos)}</td><td class="n">${s.j}</td><td class="n"><b>${s.g}</b></td><td class="n">${s.a}</td><td class="n">${s.am}</td><td class="n">${s.vm}</td><td class="n">${s.nota ? s.nota.toFixed(1).replace('.', ',') : '—'}</td><td class="n">${p.ovr}</td></tr>`).join('')}</table></div></section>`;
  }
  // v4.47: a temporada inteira do clube, montada pela tabela de jogos da liga + o que foi registrado (copas etc.)
  function abaPartidas(t){
    const reg = jogosClube(t.id), usados = new Set(), linhas = [];
    const res = x => { const eu = x.h === t.id, gp = eu ? x.gh : x.ga, gc = eu ? x.ga : x.gh; return gp > gc ? 'V' : gp < gc ? 'D' : 'E'; };
    const R = rodadasDe(t.div), hoje = diaN(hojeTs());
    if (R && R.fx) R.fx.forEach((rod, i) => (rod || []).forEach(([h, a]) => {
      if (h !== t.id && a !== t.id) return;
      const x = reg.find(y => y.c === t.div && y.r === i + 1 && y.h === h && y.a === a) || reg.find(y => y.h === h && y.a === a && y.c === t.div && !y.r);
      if (x) usados.add(x);
      linhas.push({ d: x ? x.d : (R.datas[i] || 0), x, h, a, c: t.div, r: i + 1, jogado: x ? true : (i + 1 <= R.jogadas) });
    }));
    reg.forEach(x => { if (!usados.has(x)) linhas.push({ d: x.d, x, h: x.h, a: x.a, c: x.c, r: x.r, jogado: true }); });
    linhas.sort((a, b) => a.d - b.d);
    const feitos = linhas.filter(l => l.jogado), futuros = linhas.filter(l => !l.jogado);
    const comPlacar = feitos.filter(l => l.x), v = comPlacar.filter(l => res(l.x) === 'V').length, d = comPlacar.filter(l => res(l.x) === 'D').length;
    const semReg = feitos.length - comPlacar.length;
    const L1 = l => {
      if (l.x) { const r = res(l.x), i = lista.push(l.x) - 1; return `<button type="button" class="j17-linha" data-j17="det" data-v="${i}"><span class="j17-r ${r}">${r}</span><span class="nm">${E(nomeTime(l.h))} <b>${l.x.gh} × ${l.x.ga}</b> ${E(nomeTime(l.a))}<small>${E(nomeComp(l.c))}${l.r ? ` · rodada ${l.r}` : ''} · ${dataTxtN(l.x.d)}${l.x.rec ? ' · reconstruído' : ''}</small></span></button>`; }
      return `<div class="j17-linha sem"><span class="j17-r N">${l.jogado ? '?' : '·'}</span><span class="nm">${E(nomeTime(l.h))} <b>${l.jogado ? '—' : 'x'}</b> ${E(nomeTime(l.a))}<small>${E(nomeComp(l.c))}${l.r ? ` · rodada ${l.r}` : ''}${l.d ? ` · ${dataTxtN(l.d)}` : ''}${l.jogado ? ' · jogo adiado ou sem registro' : ''}</small></span></div>`;
    };
    const st = t.st || {};
    return `<section class="card j17-card"><div class="j17-tit">Partidas da temporada<span>${feitos.length} jogos${st.j != null ? ` · na liga: ${st.v || 0} V · ${st.e || 0} E · ${st.d || 0} D` : ''}</span></div>
      ${comPlacar.some(l => l.x.rec) ? '<p class="j17-mudo" style="margin:0 0 8px">Os jogos marcados como <b>reconstruído</b> foram jogados antes de o jogo guardar os placares: o resultado bate com a tabela e com a artilharia do clube. Daqui em diante tudo fica registrado normalmente, com gols e cartões.</p>' : ''}
      ${feitos.length ? feitos.slice().reverse().map(L1).join('') : '<p class="j17-mudo">Nenhum jogo nesta temporada ainda.</p>'}
      ${futuros.length ? `<div class="j17-tit" style="margin-top:14px">Próximos jogos<span>${futuros.length}</span></div>${futuros.slice(0, 10).map(L1).join('')}${futuros.length > 10 ? `<p class="j17-mudo">+ ${futuros.length - 10} jogos até o fim da temporada</p>` : ''}` : ''}</section>`;
  }
  function paginaClube(){
    if (typeof tela === 'undefined' || tela !== 'clubes' || ui.clubeVer == null) return;
    const t = S.teams[ui.clubeVer]; if (!t) return;
    const area = document.querySelector('.fm-content') || document.querySelector('main') || document.body;
    if (area.querySelector('.j17-abas')) return;
    // títulos do save em dourado, junto dos reais
    try {
      const tit = window.FV_H16 && FV_H16.titulosDe ? FV_H16.titulosDe(t.id) : [];
      const box = [...area.querySelectorAll('div,section')].find(el => /Histórico & Sala de Troféus/.test(el.textContent) && el.textContent.length < 900 && el.children.length >= 2);
      if (box && tit.length) box.insertAdjacentHTML('beforeend', `<div class="j17-tits">${tit.map(x => `<span>🏆 ${E(x.nome)} ${x.ano} · no seu save</span>`).join('')}</div>`);
    } catch (e) {}
    const tabela = area.querySelector('table [data-acao="ver-jog"]');
    // só a tabela do elenco (o cabeçalho do clube fica no mesmo bloco); sobe para o contêiner de rolagem se ele só tiver a tabela
    let card = tabela && tabela.closest('table');
    while (card && card.parentElement && card.parentElement.children.length === 1 && !card.parentElement.querySelector('h1,h2')) card = card.parentElement;
    if (!card) return;
    const aba = ui.j17Aba || 'elenco';
    const abas = [['elenco', 'Elenco'], ['base', 'Base (Sub-23/20/17)'], ['partidas', 'Partidas'], ['estat', 'Estatísticas'], ['hist', 'Histórico']];
    card.insertAdjacentHTML('beforebegin', `<div class="j17-abas">${abas.map(([k, n]) => `<button type="button" class="${k === aba ? 'on' : ''}" data-j17="aba" data-v="${k}">${n}</button>`).join('')}</div><div class="j17-conteudo"></div>`);
    if (aba !== 'elenco') {
      card.style.display = 'none'; lista = [];
      area.querySelector('.j17-conteudo').innerHTML = aba === 'base'
        ? (window.FOOTVR_BASE_CLUBES ? window.FOOTVR_BASE_CLUBES.renderAbaBaseClube(t) : '<p class="vazio">Base indisponível.</p>')
        : aba === 'partidas' ? abaPartidas(t) : aba === 'estat' ? abaEstat(t) : '';
    }
  }

  /* ---------- eventos ---------- */
  document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('[data-j17]'); if (!b || !S) { if (e.target && e.target.id === 'j17-modal') fechar(); return; }
    const a = b.dataset.j17, v = b.dataset.v;
    e.preventDefault(); e.stopPropagation();
    if (a === 'fechar') return fechar();
    if (a === 'det') { const x = lista[+v]; if (x) abrir(x); return; }
    const y = window.scrollY;
    if (a === 'rod') { ui.j17Rod = ui.j17Rod || {}; ui.j17Rod[v] = +b.dataset.n; }
    else if (a === 'res') ui.res17 = v;
    else if (a === 'aba') { if (v === 'hist') { const t = S.teams[ui.clubeVer]; if (t) { ui.h16Clube = t.id; ui.h16Volta = { tela, clube: ui.clubeVer }; tela = 'historico'; render(); window.scrollTo(0, 0); } return; } ui.j17Aba = v; }
    else if (a === 'ord') ui.j17Ord = v;
    render(); window.scrollTo(0, y);
  }, true);
  document.addEventListener('change', e => { const s = e.target.closest && e.target.closest('[data-j17sel="res"]'); if (!s) return; ui.res17 = s.value; const y = window.scrollY; render(); window.scrollTo(0, y); }, true);
  document.addEventListener('keydown', e => { if (e.key === 'Escape') fechar(); });
  // ao trocar de clube na ficha, volta para o elenco
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-acao="clube-ver"],[data-acao="ver-clube-x"]'); if (b) ui.j17Aba = 'elenco'; }, true);

  const _r = render;
  window.render = render = function(){
    const r = _r.apply(this, arguments);
    try { if (S && S.teams) { importar(); reconstruirTudo(); limpar(); paginaClube(); timesClicaveis(); } } catch (e) { console.warn('jogos', e); }
    return r;
  };

  const css = document.createElement('style');
  css.textContent = `
  .j17-clicavel{cursor:pointer}.j17-clicavel:hover{text-decoration:underline}
  .j17-card{background:#fff;border:1px solid #E2E8F0;border-radius:14px;padding:14px 16px;margin-bottom:14px}
  .j17-tit{display:flex;align-items:center;gap:10px;flex-wrap:wrap;font:800 .98rem 'Barlow Condensed',sans-serif;letter-spacing:.05em;text-transform:uppercase;color:#0F172A;margin-bottom:10px}
  .j17-tit span{margin-left:auto;font:600 .78rem 'Inter Tight',sans-serif;letter-spacing:0;text-transform:none;color:#64748B}
  .j17-nav{display:flex;align-items:center;gap:10px;margin-bottom:12px;flex-wrap:wrap}
  .j17-nav button{border:1px solid #E2E8F0;background:#fff;border-radius:10px;padding:6px 12px;font-weight:800;cursor:pointer;color:#0F172A}.j17-nav button:disabled{opacity:.35;cursor:default}
  .j17-nav div b{display:block;font:900 1.15rem 'Barlow Condensed',sans-serif;text-transform:uppercase;color:#0F172A}.j17-nav div small{color:#64748B;font-size:.78rem}
  .j17-nav .j17-hoje{margin-left:auto;font-size:.78rem}
  .j17-grade{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
  .j17-jogo{display:grid;grid-template-columns:minmax(0,1fr) auto minmax(0,1fr);align-items:center;gap:8px;border:1px solid #EEF0F4;background:#fff;border-radius:10px;padding:7px 10px;font-weight:700;font-size:.84rem;color:#0F172A;cursor:pointer;text-align:left;width:100%}
  .j17-jogo:hover{border-color:#94a3b8}.j17-jogo.fut{cursor:default;color:#475569}.j17-jogo.eu{border-color:#f97316}
  .j17-jogo b{background:#F1F5F9;border:1px solid #E2E8F0;border-radius:7px;padding:2px 9px;white-space:nowrap}.j17-jogo b.d{font-size:.74rem;font-weight:700;color:#64748B}
  .j17-jogo .t{display:flex;align-items:center;gap:6px;min-width:0}.j17-jogo .t span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.j17-jogo .t.a{justify-content:flex-end;text-align:right}
  .j17-mudo{color:#64748B;font-size:.8rem;margin:8px 0 0}
  .j17-rec{background:#F8FAFC;border:1px solid #E2E8F0;border-radius:10px;padding:8px 10px;color:#475569;font-size:.78rem;margin:8px 0}
  #j17-modal{position:fixed;inset:0;background:rgba(15,23,42,.45);z-index:9500;display:grid;place-items:center;padding:16px}
  .j17-box{background:#fff;border-radius:16px;width:min(520px,100%);max-height:calc(100vh - 32px);overflow:auto;padding:16px 18px;color:#0F172A}
  .j17-top{display:flex;align-items:center;gap:8px;color:#64748B;font-size:.8rem;font-weight:700}.j17-top button{margin-left:auto;border:1px solid #E2E8F0;background:#fff;border-radius:999px;width:32px;height:32px;cursor:pointer}
  .j17-placar{display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:12px;text-align:center;margin:12px 0}
  .j17-placar div{display:flex;flex-direction:column;align-items:center;gap:4px}.j17-placar b{font-size:.9rem}.j17-placar strong{font:900 2.2rem 'Barlow Condensed',sans-serif}
  .j17-box h4{margin:12px 0 6px;font:800 .9rem 'Barlow Condensed',sans-serif;text-transform:uppercase;letter-spacing:.06em}
  .j17-ev{display:flex;align-items:baseline;gap:8px;padding:5px 8px;border-radius:8px;font-size:.86rem}.j17-ev.h{background:#F8FAFC}.j17-ev.a{background:#F8FAFC;flex-direction:row-reverse;text-align:right}
  .j17-ev span{color:#64748B;font-weight:700;white-space:nowrap}.j17-ev small{color:#64748B}
  .j17-seletor .j17-sel{border:1px solid #E2E8F0;border-radius:10px;padding:6px 10px;font:700 .84rem 'Inter Tight',sans-serif;background:#fff;color:#0F172A;text-transform:none;letter-spacing:0}
  .j17-chips{display:flex;gap:6px;flex-wrap:wrap}
  .j17-chips button{border:1px solid #E2E8F0;background:#fff;border-radius:999px;padding:6px 12px;font-weight:800;font-size:.76rem;cursor:pointer;color:#0F172A}.j17-chips button.on{background:#0F172A;color:#fff;border-color:#0F172A}
  .j17-chips i{font-style:normal;color:#64748B;margin-left:3px}.j17-chips button.on i{color:#cbd5e1}
  .j17-res{display:grid;grid-template-columns:minmax(0,1.6fr) minmax(0,1fr);gap:14px;align-items:start}
  .fm-results-page.j17-so-fora > section.card:not(.j17-seletor):not(.j17-card){display:none}
  .fm-results-page.j17-so-fora > section.card:first-of-type{display:block}
  .j17-tb{width:100%;border-collapse:collapse;font-size:.84rem}.j17-tb th{font-size:.66rem;text-transform:uppercase;color:#64748B;text-align:left;padding:5px;border-bottom:1px solid #E2E8F0}
  .j17-tb td{padding:6px 5px;border-bottom:1px solid #EEF0F4}.j17-tb .n{text-align:center}.j17-tb tr.eu{background:#fff7ed}
  .j17-abas{display:flex;gap:6px;margin:4px 0 12px;background:#fff;border:1px solid #E2E8F0;border-radius:999px;padding:5px;width:max-content;max-width:100%;flex-wrap:wrap}
  .j17-abas button{border:0;background:transparent;padding:7px 16px;border-radius:999px;font-weight:800;font-size:.82rem;color:#475569;cursor:pointer}.j17-abas button.on{background:#0F172A;color:#fff}
  .j17-linha{display:flex;align-items:center;gap:12px;width:100%;border:0;border-bottom:1px solid #EEF0F4;background:none;padding:8px 2px;text-align:left;cursor:pointer;color:#0F172A}
  .j17-linha .nm{font-size:.86rem;font-weight:600}.j17-linha small{display:block;color:#64748B;font-size:.74rem}
  .j17-r{width:24px;height:24px;border-radius:6px;display:grid;place-items:center;color:#fff;font-weight:900;font-size:.72rem;flex-shrink:0}.j17-r.N{background:#CBD5E1;color:#475569}.j17-linha.sem{cursor:default;color:#475569}.j17-r.V{background:#16a34a}.j17-r.E{background:#94a3b8}.j17-r.D{background:#dc2626}
  .j17-ord{border:0;background:none;font:inherit;color:inherit;cursor:pointer;text-transform:uppercase}.j17-ord.on{color:#0F172A;text-decoration:underline}
  .j17-nome{border:0;background:none;padding:0;font-weight:700;color:#0F172A;cursor:pointer;text-align:left}
  .j17-tits{display:flex;gap:6px;flex-wrap:wrap;margin-top:8px}.j17-tits span{border:1px solid #fcd34d;background:#fef3c7;color:#92400e;border-radius:999px;padding:4px 10px;font-weight:800;font-size:.74rem}
  @media (max-width:900px){.j17-grade,.j17-res{grid-template-columns:1fr}}
  `;
  document.head.appendChild(css);
  window.FV_J17 = { L, jogosLiga, jogosClube, rodadasDe, nomeComp, abrir, reconstruir };
})();

(function(){const s=document.createElement('style');s.textContent='.j17-tabela-cheia{max-height:520px;overflow:auto;border-radius:10px}.j17-tb tr.j17-clicavel{cursor:pointer}.j17-tb tr.j17-clicavel:hover{background:var(--sf2)}.j17-tb tr.j17-clicavel:hover td:nth-child(2){text-decoration:underline}';document.head.appendChild(s);})();
