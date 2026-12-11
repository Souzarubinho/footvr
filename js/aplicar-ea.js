/* =====================================================================
   FootVR · DADOS REAIS DO EA SPORTS FC (dados/ea-fc.json)
   Para cada jogador encontrado (nome + clube), o jogo passa a usar os números do EA FC:
   - overall (se o EA diz 80, aqui é 80);
   - os 6 atributos do motor (Ritmo, Finalização, Passe, Drible, Defesa, Físico);
   - posição principal e posições alternativas;
   - todos os subatributos (Aceleração, Pique, Posicionamento, Intercept., Fôlego...) em p.fifa, que a ficha mostra.
   Cada jogador é atualizado UMA vez por versão dos dados (p.eaV): a evolução dele depois não é apagada.
   Jogadores editados à mão no editor (p.editadoManual) não são tocados.
   Quem não está no EA (Brasileirão, divisões menores) continua como estava.
   ===================================================================== */
(function(){
  'use strict';
  if (typeof render !== 'function') return;
  let D = null, carregando = false, ultimaVez = 0;

  const norm = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();
  const STOP = new Set(['fc', 'cf', 'ec', 'sc', 'ac', 'cd', 'club', 'clube', 'de', 'do', 'da', 'del', 'the', 'afc', 'sv', 'ss', 'as', 'us', 'cr', 'se', 'esporte', 'futebol', 'football', 'calcio', 'rc', 'rcd', 'ca', 'fk', 'sk', 'vfl', 'vfb', 'tsg', '1', 'sad', 'cp', 'b04', '04', '05', '96', '98']);
  const toks = s => norm(s).split(' ').filter(t => t && !STOP.has(t));
  function simClube(a, b){
    const na = norm(a), nb = norm(b); if (!na || !nb) return 0; if (na === nb) return 1;
    const A = toks(a), B = toks(b); if (!A.length || !B.length) return 0;
    let i = 0; A.forEach(t => { if (B.some(u => u === t || (t.length > 3 && (u.startsWith(t) || t.startsWith(u))))) i++; });
    return i / Math.max(A.length, B.length);
  }
  // posições do EA em português → códigos do jogo
  const POSMAP = { GOL: 'GOL', ZAG: 'ZAG', LD: 'LD', LE: 'LE', ALD: 'ALD', ALE: 'ALE', VOL: 'VOL', MC: 'MC', MD: 'MD', ME: 'ME', MEI: 'MEI', PD: 'PD', PE: 'PE', SA: 'SA', ATA: 'CA', CA: 'CA' };
  const baseDe = pd => { try { return (typeof POS_BASE !== 'undefined' && POS_BASE[pd]) || pd; } catch (e) { return pd; } };

  const _eaClube = new Map();
  function linhasDoClube(clube){
    const k = clube && clube.name; if (!k) return [];
    if (_eaClube.has(k)) return _eaClube.get(k);
    let melhor = null, nota = 0;
    Object.keys(D.c).forEach(n => { const s = simClube(n, k); if (s > nota) { nota = s; melhor = n; } });
    if ((!melhor || nota < 0.5) && clube.short) { const n2 = Object.keys(D.c).find(n => norm(n) === norm(clube.short)); if (n2) { melhor = n2; nota = 1; } }
    const l = melhor && nota >= 0.5 ? D.c[melhor].map(i => D.r[i]) : [];
    _eaClube.set(k, l); return l;
  }
  // apelidos: "Vinícius Júnior" ≈ "Vini Jr.", "Rodri" ≈ "Rodrigo Hernández": mesmo clube + sobrenome/partes do nome em comum
  function porParteDoNome(p, clube){
    const A = norm(p.name).split(' ').filter(Boolean); if (!A.length) return null;
    const cand = linhasDoClube(clube).filter(r => !r._usado).filter(r => {
      const B = norm(r[10] || '').split(' ').filter(Boolean), C = norm(r[11] || '').split(' ').filter(Boolean);
      return [B, C].some(X => X.length && (A.every(t => X.includes(t)) || X.every(t => A.includes(t)) || (A[A.length - 1] === X[X.length - 1] && A[A.length - 1].length > 3 && (A[0][0] === X[0][0] || A.length === 1 || X.length === 1)) || (A[0] === X[0] && A[0].length > 4)));
    });
    if (cand.length === 1) return cand[0];
    if (cand.length > 1 && typeof p.ovr === 'number') { const o = cand.slice().sort((x, y) => Math.abs(x[1] - p.ovr) - Math.abs(y[1] - p.ovr)); if (Math.abs(o[0][1] - p.ovr) <= 4 && Math.abs(o[1][1] - p.ovr) > Math.abs(o[0][1] - p.ovr) + 2) return o[0]; }
    return null;
  }
  function escolher(p, clube){
    const idx = D.j[norm(p.name)];
    if (!idx) return porParteDoNome(p, clube);
    const lista = idx.map(i => D.r[i]);
    let melhor = null, nota = 0;
    lista.forEach(r => { const s = simClube(r[0], clube && clube.name); if (s > nota) { nota = s; melhor = r; } });
    if (melhor && nota >= 0.5) return melhor;
    if (clube && clube.short) { const r2 = lista.find(r => norm(r[0]) === norm(clube.short)); if (r2) return r2; }
    // sem clube igual (transferência recente): só se o nome for único e a idade bater
    if (lista.length === 1) { const ano = lista[0][4], idade = typeof p.age === 'number' ? p.age : null; if (!ano || idade == null || Math.abs((2026 - ano) - idade) <= 2) return lista[0]; }
    return porParteDoNome(p, clube);
  }

  function aplicarUm(p, clube){
    if (!p || p.eaV === D.v) return 0;
    p.eaV = D.v;
    if (p.editadoManual) return 0;
    const r = escolher(p, clube); if (!r) return 0;
    r._usado = true;
    const [, ovr, pos, alt, , nac, pe, fintas, ruim, arr] = r;
    const e = {}; D.ordem.forEach((k, i) => { e[k] = arr[i]; });
    const gol = pos === 'GOL';
    if (typeof ovr === 'number' && ovr > 0) {
      p.ovr = ovr;
      if (typeof p.pot === 'number') p.pot = Math.max(p.pot, ovr);
    }
    p.at = gol
      ? { rit: e.gkReflexes, fin: e.gkDiving, pas: e.gkKicking, dri: e.gkPositioning, def: e.gkHandling, fis: e.phy != null ? e.phy : e.gkReflexes }
      : { rit: e.pac, fin: e.sho, pas: e.pas, dri: e.dri, def: e.def, fis: e.phy };
    Object.keys(p.at).forEach(k => { if (typeof p.at[k] !== 'number') delete p.at[k]; });
    // posições
    const pds = [pos].concat(alt || []).map(x => POSMAP[x]).filter(Boolean);
    if (pds.length) {
      const uniq = [...new Set(pds)];
      p.pds = uniq; p.pd = uniq[0]; p.pos = baseDe(p.pd); p.pdv = 2;
    }
    if (pe === 1 || pe === 2) p.pe = pe === 1 ? 'DIR' : 'ESQ';
    p.fifa = { s: e, fintas: fintas || null, ruim: ruim || null };
    p.ovrManual = true;
    return 1;
  }

  function aplicarTodos(){
    if (!D || typeof S === 'undefined' || !S || !S.teams) return 0;
    let n = 0;
    const BRASIL = ['A', 'B', 'C', 'D', 'L'];   // Brasileirão e estaduais: ficam como estão (o EA não tem esses times)
    S.teams.forEach(t => { if (t && t.players && !String(t.id || '').startsWith('sel-') && !BRASIL.includes(t.div)) t.players.forEach(p => { n += aplicarUm(p, t); }); });
    (S.mercado || []).forEach(p => { n += aplicarUm(p, null); });
    if (n) {
      S.teams.forEach(t => { if (t && t.players) t.players.sort((a, b) => b.ovr - a.ovr); });
      S.eaV = D.v;
      if (n > 20 && Date.now() - ultimaVez > 5000) { ultimaVez = Date.now(); console.info('[FootVR] ' + n + ' jogadores atualizados com os dados do EA FC (' + D.v + ').'); }
    }
    return n;
  }
  window.aplicarDadosEA = aplicarTodos;

  function carregar(){
    if (D || carregando || typeof fetch !== 'function' || location.protocol === 'file:') return;
    carregando = true;
    fetch('dados/ea-fc.json?v=' + (window.EA_FC_VER || '1')).then(r => r.ok ? r.json() : null).then(j => {
      if (j && j.j && j.r && j.c && j.ordem) { D = j; const n = aplicarTodos(); if (n && typeof render === 'function' && typeof S !== 'undefined' && S) render(); }
    }).catch(() => {}).then(() => { carregando = false; });
  }

  const _render = render;
  render = function(){ if (!D) carregar(); else aplicarTodos(); return _render.apply(this, arguments); };
  if (typeof iniciarDia === 'function') { const _id = iniciarDia; iniciarDia = function(){ if (D) aplicarTodos(); return _id.apply(this, arguments); }; }
  carregar();
})();
