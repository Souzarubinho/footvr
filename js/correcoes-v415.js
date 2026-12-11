/* =====================================================================
   FootVR · v4.15 · CORREÇÕES
   1. A janela (modal) não volta para o topo a cada clique: ao redesenhar, cada lista que
      tinha rolagem (ex.: "Em campo" / "No banco" nas substituições) volta para onde estava.
   ===================================================================== */
/* 2. NOTAS: gol, assistência e resultado valem de verdade (em cima do que o jogador fez em campo):
      1 gol na vitória ≈ 7,6+ · 2 gols ≈ 8,6+ · 3 gols ≈ 9,5+ · gol + assistência ≈ 8,2+ · assistência ≈ 7,0+.
      Vitória +0,25 e derrota −0,25 para todos; zaga e laterais perdem um pouco por gol sofrido e ganham sem sofrer gol.
   3. ENERGIA: o jogo inteiro gasta cerca de 22 (jovem) a 40 pontos (veterano), goleiro bem menos.
      A recuperação depende dos dias de descanso até o próximo jogo: semana cheia recupera quase tudo,
      jogo no meio da semana acumula cansaço. */
(function(){
  'use strict';
  /* ---------- notas ---------- */
  if (typeof notaLiveDe === 'function') {
    const _n = notaLiveDe;
    const lim = v => Math.round(Math.max(3, Math.min(10, v)) * 10) / 10;
    notaLiveDe = function(pt, k, id){
      let n = _n.apply(this, arguments);
      try {
        if (!pt || !pt.lados || !pt.lados[k] || typeof n !== 'number') return n;
        const o = k === 'h' ? 'a' : 'h', gols = pt.gols || [];
        const gp = gols.filter(g => g.t === k).length, gc = gols.filter(g => g.t === o).length;
        const g = gols.filter(x => x.t === k && x.pid === id).length, a = gols.filter(x => x.t === k && x.ast === id).length;
        const L = pt.lados[k], t = S.teams[L.tid], p = typeof jog === 'function' ? jog(t, id) : null, gk = String((L.campo || [])[0]) === String(id);
        const res = gp > gc ? .25 : gp < gc ? -.25 : 0;
        n += res + g * .35 + a * .2;
        if (g) n = Math.max(n, 7.2 + (g - 1) * 1.0 + a * .5 + (gp > gc ? .4 : gp === gc ? .15 : 0));
        else if (a) n = Math.max(n, 6.8 + (a - 1) * .6 + (gp > gc ? .3 : 0));
        if (p && !gk && /ZAG|LAT/.test(p.pos)) { n -= Math.max(0, gc - 1) * .2; if (gc === 0 && (pt.min || 0) >= 80) n += .3; }
      } catch (e) {}
      return lim(n);
    };
  }
  /* ---------- energia dentro do jogo ---------- */
  const alvoJogo = p => { const a = p.age || 25; return a <= 23 ? 22 : a <= 27 ? 24 : a <= 30 ? 27 : a <= 33 ? 31 : a <= 36 ? 35 : 40; };
  if (typeof minuto === 'function') {
    const _m = minuto;
    minuto = function(pt){
      const r = _m.apply(this, arguments);
      try {
        if (!pt || !pt.lados || pt._en15 === pt.min) return r; pt._en15 = pt.min;
        ['h', 'a'].forEach(k => {
          const L = pt.lados[k], t = S.teams[L.tid]; if (!L || !L.en || !t) return;
          (L.campo || []).forEach(id => {
            if (!id || L.en[id] == null) return; const p = jog(t, id); if (!p) return;
            const antigo = typeof window.FOOTVR_DESGASTE === 'function' ? window.FOOTVR_DESGASTE(p) : 8;
            const fp = p.pos === 'GOL' ? .35 : /LAT/.test(p.pos) ? 1.1 : /ZAG/.test(p.pos) ? .85 : 1;
            const fis = p.at && p.at.fis != null ? p.at.fis : 65;
            const extra = Math.max(0, alvoJogo(p) - antigo) * fp * (1.12 - fis / 540) / 90;
            L.en[id] = Math.max(10, L.en[id] - extra * (.85 + Math.random() * .3));
          });
        });
      } catch (e) {}
      return r;
    };
  }
  /* ---------- recuperação entre os jogos (por dias de descanso) ---------- */
  if (typeof logDia === 'function') {
    const _ld = logDia;
    logDia = function(rotulo){
      const r = _ld.apply(this, arguments);
      try {
        if (rotulo === 'amistoso') return r;
        let dias = 3; try { dias = Math.max(1, Math.round((dataDia(S.dia) - dataDia(S.dia - 1)) / 864e5)); } catch (e) {}
        const ct = (S.infra && S.infra.ct) ? (S.infra.ct - 1) * .6 : 0;
        S.teams.forEach(t => (t.players || []).forEach(p => {
          if (p.energy == null || p.energy >= 100 || p.lesao > 0) return;
          const taxa = (p.age <= 23 ? 5.5 : p.age <= 27 ? 5 : p.age <= 30 ? 4.4 : p.age <= 33 ? 3.8 : 3.2) + (t.id === S.user ? ct : .6);
          p.energy = Math.min(100, Math.round(p.energy + Math.max(0, dias - 1) * taxa));
        }));
      } catch (e) {}
      return r;
    };
  }
})();
(function(){
  'use strict';
  if (typeof renderModal !== 'function') return;
  const chave = (el, raiz) => {
    const partes = []; let e = el;
    while (e && e !== raiz) { const irm = e.parentElement ? [...e.parentElement.children] : []; partes.unshift((e.className && typeof e.className === 'string' ? e.className.split(' ')[0] : e.tagName) + ':' + irm.indexOf(e)); e = e.parentElement; }
    return partes.join('>');
  };
  const _rm = renderModal;
  renderModal = function(){
    const raiz = document.getElementById('modal-raiz');
    const salvo = [], wy = window.scrollY;
    try { if (raiz) raiz.querySelectorAll('*').forEach(el => { if (el.scrollTop > 0 || el.scrollLeft > 0) salvo.push([chave(el, raiz), el.scrollTop, el.scrollLeft]); }); } catch (e) {}
    const r = _rm.apply(this, arguments);
    try {
      if (raiz && salvo.length) {
        const mapa = new Map(); raiz.querySelectorAll('*').forEach(el => { if (el.scrollHeight > el.clientHeight || el.scrollWidth > el.clientWidth) mapa.set(chave(el, raiz), el); });
        salvo.forEach(([k, t, l]) => { const el = mapa.get(k); if (el) { el.scrollTop = t; el.scrollLeft = l; } });
      }
      if (Math.abs(window.scrollY - wy) > 2) window.scrollTo(0, wy);
    } catch (e) {}
    return r;
  };
})();
/* 4. PLANTEL (lista): cada posição com a sua cor, como nas etiquetas da partida */
(function(){
  'use strict';
  const COR = { GOL: '#d97706', ZAG: '#2563eb', LAT: '#0ea5e9', VOL: '#059669', MEI: '#16a34a', ATA: '#dc2626' };
  const css = document.createElement('style');
  css.textContent = Object.entries(COR).map(([k, c]) => `.v15-pos-${k}{background:${c} !important;color:#fff !important;border-color:${c} !important}`).join('');
  document.head.appendChild(css);
  if (typeof render !== 'function') return;
  const _r = render;
  window.render = render = function(){
    const r = _r.apply(this, arguments);
    try {
      if (tela === 'elenco') document.querySelectorAll('.v32-content td > span.pill').forEach(el => { const t = el.textContent.trim(); if (COR[t]) el.classList.add('v15-pos-' + t); });
    } catch (e) {}
    return r;
  };
})();
/* 5. CAIXA PESA NO EMPREGO: a diretoria cobra dinheiro em caixa.
      Todo mês: caixa no vermelho → diretoria −5 (3 meses seguidos no vermelho = demissão);
      caixa abaixo de 60% do que havia no começo da temporada → diretoria −2 (abaixo de 30% → −4).
      Os motivos aparecem no painel de Confiança (Carreira). */
(function(){
  'use strict';
  if (typeof logDia !== 'function') return;
  const _ld = logDia;
  logDia = function(rotulo){
    const r = _ld.apply(this, arguments);
    try {
      if (rotulo === 'amistoso' || !S || S.demitido) return r;
      const m = meu(); let mes = 0; try { mes = dataDia(S.dia).getMonth(); } catch (e) {}
      if (!S.cx15 || S.cx15.temp !== S.temporada) S.cx15 = { temp: S.temporada, ini: Math.max(1, m.caixa), mes, neg: 0, aviso: 0 };
      const c = S.cx15; if (c.mes === mes) return r; c.mes = mes;
      if (m.caixa < 0) {
        c.neg++; ajustaClima(0, -5);
        if (c.neg >= 3) { S.demitido = { motivo: 'financas', temp: S.temporada, emprego: true }; noticia(`${m.name} demite ${S.tecnico}: "o clube não pode ficar três meses no vermelho".`); inbox('dir', 'Demitido por causa das finanças', `O caixa ficou no vermelho por três meses seguidos. A diretoria decidiu trocar o comando técnico.`, { urgente: true }); }
        else inbox('dir', `Caixa no vermelho (${c.neg}º mês)`, `A diretoria está preocupada: o clube está devendo ${typeof dinheiro === 'function' ? dinheiro(-m.caixa) : -m.caixa}. Confiança da diretoria −5. Se ficar 3 meses seguidos no vermelho, você é demitido. Venda jogadores, corte salários ou feche patrocínios.`, { urgente: true });
      } else {
        c.neg = 0;
        const q = m.caixa / c.ini;
        if (q < .6) { ajustaClima(0, q < .3 ? -4 : -2); if (c.aviso !== S.temporada + ':' + (q < .3 ? 2 : 1)) { c.aviso = S.temporada + ':' + (q < .3 ? 2 : 1); inbox('dir', 'Diretoria cobra o caixa', `O caixa caiu ${Math.round((1 - q) * 100)}% desde o começo da temporada. Enquanto não recuperar, a confiança da diretoria cai todo mês. Se entrar no vermelho por 3 meses, é demissão.`); } }
      }
    } catch (e) {}
    return r;
  };
})();
/* 6. POSIÇÃO REAL DOS JOGADORES: a posição detalhada da tabela de elencos (ex.: Julio Fidelis = LD) passa a valer.
      Antes o jogo sorteava o lado dos laterais (35% iam para a esquerda) e trocava a posição de origem.
      Conserta também os jogadores do save que já estavam com a posição errada. */
(function(){
  'use strict';
  if (typeof BR2026 !== 'string' || typeof posDet !== 'function') return;
  const N = s => (typeof normTxt === 'function' ? normTxt(s) : String(s).toLowerCase());
  const porClube = {}, porNome = {}, dup = new Set();
  BR2026.split('\n').forEach(l => { const c = l.split(';'); if (c.length < 7 || c[0] === 'clube' || !c[5]) return; const pd = c[6].trim(); if (!pd) return;
    porClube[N(c[0]) + ':' + N(c[5])] = pd; const k = N(c[5]); if (porNome[k] && porNome[k] !== pd) dup.add(k); porNome[k] = pd; });
  const real = (p, t) => { const k = N(p.name); try { if (typeof MAPA_POLIVALENCIA_REAL !== 'undefined' && MAPA_POLIVALENCIA_REAL[k]) return null; } catch (e) {} const r = (t && porClube[N(t.name) + ':' + k]) || (!dup.has(k) && String(p.name).trim().split(/\s+/).length >= 2 ? porNome[k] : null) || null; return r && typeof POS_BASE !== 'undefined' && POS_BASE[r] ? r : null; };   // só códigos detalhados (LD, MC, CA…), não os genéricos (ATA, LAT)
  function acertar(p, t){
    if (!p || p.pdsManual) return false; const r = real(p, t); if (!r) return false;
    const base = (typeof POS_BASE !== 'undefined' && POS_BASE[r]) || r; if (base !== p.pos) return false;
    if (p.pd === r) return false;
    const velho = p.pd; p.pd = r; p.pdv = 2;
    p.pds = [r, ...(Array.isArray(p.pds) ? p.pds : []).filter(x => x !== r && x !== velho)];
    return true;
  }
  const _pd = posDet;
  posDet = function(p){ try { if (p && !p.pdsManual) { const r = real(p, null); const base = r && ((typeof POS_BASE !== 'undefined' && POS_BASE[r]) || r); if (r && base === p.pos) { if (p.pd !== r) acertar(p, null); return p.pd; } } } catch (e) {} return _pd.apply(this, arguments); };
  function reparar(){ let n = 0; (S.teams || []).forEach(t => (t.players || []).forEach(p => { if (acertar(p, t)) n++; })); return n; }
  window.FV_POS_REAL = { reparar, real };
  if (typeof render === 'function') {
    const _r = render;
    window.render = render = function(){
      try { if (S && S.teams && S._posReal415 !== 1) { reparar(); S._posReal415 = 1; } } catch (e) {}
      return _r.apply(this, arguments);
    };
  }
})();
/* 7. FAIXA DE NOTÍCIAS: além das transferências, notícias do momento
      (líder, artilheiro, goleada da rodada, próximo jogo, desfalques de peso, clube que mais ganhou seguidores). */
(function(){
  'use strict';
  const E = s => (typeof esc === 'function' ? esc(s) : String(s == null ? '' : s));
  const NOMEDIV = { A: 'Brasileirão', B: 'Série B', C: 'Série C' };
  window.FV_NOTICIAS_MOMENTO = function(){
    const out = []; if (!S || !S.teams) return out;
    const m = meu(), div = m.div, nomeComp = NOMEDIV[div] || 'campeonato';
    const times = S.teams.filter(t => t.div === div);
    try {
      const cl = classDiv(div), lid = cl[0], st = lid && lid.st;
      if (st && st.j) { const pts = st.pts != null ? st.pts : st.v * 3 + st.e; out.push(`🏆 <b>${E(lid.name)}</b> lidera o ${nomeComp} com ${pts} pontos`); const pos = cl.findIndex(t => t.id === S.user) + 1; if (pos > 1) out.push(`📊 O <b>${E(m.name)}</b> está em ${pos}º no ${nomeComp}`); }
    } catch (e) {}
    try {
      let best = null; times.forEach(t => (t.players || []).forEach(p => { if ((p.goals || 0) > 0 && (!best || p.goals > best.p.goals)) best = { p, t }; }));
      if (best) out.push(`⚽ <b>${E(best.p.name)}</b> (${E(best.t.short || best.t.name)}) é o artilheiro com ${best.p.goals} gol${best.p.goals > 1 ? 's' : ''}`);
    } catch (e) {}
    try {
      const ult = (S.resultados || []).slice(-1)[0];
      if (ult && ult.jogos) { const g = ult.jogos.filter(j => j && j.gh != null).sort((a, b) => Math.abs(b.gh - b.ga) - Math.abs(a.gh - a.ga))[0];
        if (g && Math.abs(g.gh - g.ga) >= 3) out.push(`💥 Goleada da rodada: <b>${E(S.teams[g.h].name)} ${g.gh} x ${g.ga} ${E(S.teams[g.a].name)}</b>`); }
    } catch (e) {}
    try {
      const cal = S.calendario || [];
      for (let i = S.dia; i < Math.min(cal.length, S.dia + 6); i++) { const j = jogosDoDia(cal[i]).find(x => x.h === S.user || x.a === S.user); if (j) { const o = S.teams[j.h === S.user ? j.a : j.h]; out.push(`📅 Próximo jogo: <b>${E(S.teams[j.h].name)} x ${E(S.teams[j.a].name)}</b>${typeof dataTxt === 'function' ? ' · ' + E(dataTxt(i)) : ''}`); break; } }
    } catch (e) {}
    try {
      let les = null; times.forEach(t => { if (t.id === S.user) return; (t.players || []).forEach(p => { if (p.lesao > 0 && p.ovr >= 72 && (!les || p.ovr > les.p.ovr)) les = { p, t }; }); });
      if (les) out.push(`🚑 <b>${E(les.p.name)}</b> desfalca o ${E(les.t.short || les.t.name)} por ${les.p.lesao} rodada${les.p.lesao > 1 ? 's' : ''}`);
    } catch (e) {}
    try {
      if (S.seg10 && S.seg10.c) { let top = null; Object.entries(S.seg10.c).forEach(([id, c]) => { const t = S.teams[id]; if (!t || !['A', 'B', 'C'].includes(t.div) || c.h.length < 2) return; const d = c.v - c.h[c.h.length - 2]; if (!top || d > top.d) top = { t, d }; });
        if (top && top.d > 0) out.push(`📈 <b>${E(top.t.name)}</b> foi o clube que mais ganhou seguidores no mês`); }
    } catch (e) {}
    return out;
  };
})();
/* 8. CONFIANÇAS COM EXIGÊNCIA: diretoria e torcida não ficam presas em 100.
      Todo dia elas caminham para um "alvo" calculado pelo que o clube exige:
      posição na liga x meta, últimos 5 jogos, caixa e o tamanho do clube (clube grande cobra mais).
      Teto 95 para a diretoria e 96 para a torcida; vitórias e derrotas continuam mexendo na hora,
      mas o valor volta para o que o desempenho justifica. O moral do elenco acima de 80 também
      desce aos poucos (ninguém fica feliz para sempre só por estar no time). */
(function(){
  'use strict';
  if (typeof logDia !== 'function') return;
  const C = (v, a, b) => Math.max(a, Math.min(b, v));
  function contexto(){
    const m = meu(), res = ((S.emprego && S.emprego.res && S.emprego.res.length ? S.emprego.res : m.ult) || []).slice(-5).map(x => typeof x === 'string' ? x : x.r);
    const v = res.filter(x => x === 'V').length, d = res.filter(x => x === 'D').length;
    let pos = 0, n = 20, jogos = (m.st && m.st.j) || 0; try { const cl = classDiv(m.div); pos = cl.findIndex(t => t.id === S.user) + 1; n = cl.length; } catch (e) {}
    const meta = S.meta && S.meta.pos ? S.meta.pos : Math.max(1, Math.round(n / 2));
    const exig = Math.max(0, ((m.base || 65) - 68) * .9);
    let caixa = 2; try { const c0 = S.cx15 && S.cx15.temp === S.temporada ? S.cx15.ini : null; if (m.caixa < 0) caixa = -14; else if (c0 && m.caixa < c0 * .6) caixa = -6; } catch (e) {}
    return { m, v, d, pos, n, jogos, meta, exig, caixa, nres: res.length };
  }
  function alvos(){
    const c = contexto();
    const forma = c.nres ? (c.v - c.d) * 2.5 : 0;
    let tab = 0;
    if (c.jogos >= 3 && c.pos) { const g = c.meta - c.pos; tab = g >= 0 ? Math.min(14, g * 2.5) : Math.max(-32, g * 4.5); }
    const dir = C(64 + tab + forma + c.caixa - c.exig, 4, 95);
    const posT = c.jogos >= 3 && c.pos ? (c.pos <= 4 ? 7 : c.pos <= Math.ceil(c.n / 2) ? 0 : c.pos > c.n - 4 ? -12 : -5) : 0;
    const tor = C(62 + forma * 1.3 + posT - c.exig * .6, 5, 96);
    return { dir, tor, c };
  }
  window.FV_CONFIANCA_ALVO = alvos;
  const _ld = logDia;
  logDia = function(rotulo){
    const r = _ld.apply(this, arguments);
    try {
      if (rotulo === 'amistoso' || !S || S.demitido) return r;
      const a = alvos();
      if (typeof S.diretoria === 'number') S.diretoria = C(Math.round(S.diretoria + (a.dir - S.diretoria) * .15), 0, 95);
      if (typeof S.torcida === 'number') S.torcida = C(Math.round(S.torcida + (a.tor - S.torcida) * .12), 3, 96);
      (meu().players || []).forEach(p => { if ((p.morale ?? 60) > 80) p.morale = Math.round(p.morale - (p.morale - 78) * .06); });
    } catch (e) {}
    return r;
  };
})();
/* 9. A TELA NÃO VOLTA AO TOPO: quando a mesma tela é redesenhada (ex.: clicar numa mensagem da caixa de entrada),
      a página e as listas com rolagem ficam onde estavam. Trocar de tela continua indo para o topo. */
(function(){
  'use strict';
  if (typeof render !== 'function') return;
  const chave = (el, raiz) => { const partes = []; let e = el; while (e && e !== raiz) { const irm = e.parentElement ? [...e.parentElement.children] : []; partes.unshift((typeof e.className === 'string' && e.className ? e.className.split(' ')[0] : e.tagName) + ':' + irm.indexOf(e)); e = e.parentElement; } return partes.join('>'); };
  let ultimaTela = null;
  const _r = render;
  window.render = render = function(){
    const mesma = typeof tela !== 'undefined' && tela === ultimaTela && tela !== 'jogo';
    const raiz = document.getElementById('app'), salvo = [], wy = window.scrollY;
    if (mesma && raiz) { try { raiz.querySelectorAll('*').forEach(el => { if (el.scrollTop > 0) salvo.push([chave(el, raiz), el.scrollTop]); }); } catch (e) {} }
    const r = _r.apply(this, arguments);
    try {
      if (mesma && raiz) {
        if (salvo.length) { const mapa = new Map(); raiz.querySelectorAll('*').forEach(el => { if (el.scrollHeight > el.clientHeight) mapa.set(chave(el, raiz), el); }); salvo.forEach(([k, t]) => { const el = mapa.get(k); if (el) el.scrollTop = t; }); }
        if (Math.abs(window.scrollY - wy) > 2) window.scrollTo(0, wy);
      }
      ultimaTela = typeof tela !== 'undefined' ? tela : null;
    } catch (e) {}
    return r;
  };
})();
/* 10. "CARREGANDO…": ao abrir o jogo e ao trocar de tela (ou apertar Jogar), aparece um aviso de carregamento.
       Em telas rápidas ele nem chega a aparecer (só surge se a tela demorar mais de ~0,15 s). */
(function(){
  'use strict';
  const el = () => document.getElementById('fv-carregando');
  const css = document.createElement('style');
  css.textContent = `#fv-carregando.fv-nav{animation:fvaparece .18s .15s both}@keyframes fvaparece{from{opacity:0}to{opacity:1}}`;
  document.head.appendChild(css);
  function mostrar(txt){ const e = el(); if (!e) return; const t = document.getElementById('fv-carregando-txt'); if (t) t.textContent = txt || 'Carregando…'; e.classList.remove('fv-nav'); void e.offsetWidth; e.classList.add('fv-nav'); e.style.display = 'flex'; }
  function esconder(){ const e = el(); if (e) { e.style.display = 'none'; e.classList.remove('fv-nav'); } }
  window.FV_CARREGANDO = { mostrar, esconder };
  // abertura do jogo: some depois do primeiro desenho da tela
  const pronto = () => setTimeout(esconder, 60);
  if (document.readyState === 'complete') pronto(); else window.addEventListener('load', pronto);
  // trocar de tela / jogar: mostra o aviso, deixa o navegador desenhar e só então executa o clique
  window.addEventListener('click', ev => {
    let b = ev.target.closest && ev.target.closest('[data-acao="tela"],[data-acao="jogar"]');
    // v4.21: no Mercado qualquer clique pode demorar (abas, filtros, cartas, Negociar): mostra o aviso também
    if (!b && ev.target.closest && typeof tela !== 'undefined' && tela === 'mercado' && !ev.target.closest('input,select,textarea,label,#fv-carregando')) {
      const c = ev.target.closest('button,a,[data-acao],[data-mn-sel],[data-pid]');
      if (c && !c.disabled) b = c;
    }
    if (!b || b.dataset.fvOk || ev.button) return;
    if (b.dataset.acao === 'tela' && typeof tela !== 'undefined' && b.dataset.v === tela) return;
    ev.preventDefault(); ev.stopImmediatePropagation();
    mostrar(b.dataset.acao === 'jogar' ? 'Preparando a rodada…' : 'Carregando…');
    let feito = false;
    const exec = () => { if (feito) return; feito = true; b.dataset.fvOk = '1'; try { b.click(); } finally { delete b.dataset.fvOk; setTimeout(esconder, 0); } };
    requestAnimationFrame(() => setTimeout(exec, 0)); setTimeout(exec, 120);   // garante o clique mesmo com a aba em segundo plano
  }, true);
})();
/* 11. JANELA DE TRANSFERÊNCIAS: quando abre, vira mensagem e notícia, e o Início mostra um destaque
       ("Janela aberta até…", com quantos dias faltam e botão para o Mercado). Fechando em 7 dias, o destaque avisa. */
(function(){
  'use strict';
  const E = s => (typeof esc === 'function' ? esc(s) : String(s == null ? '' : s));
  const aberta = () => { try { return janelaAberta(); } catch (e) { return false; } };
  function diasAteFechar(){ try { const h = dataDia(S.dia), y = h.getFullYear(), fim = h.getMonth() <= 3 ? new Date(y, 3, 7) : new Date(y, 8, 2); return Math.max(0, Math.ceil((fim - h) / 864e5)); } catch (e) { return null; } }   // 7/4 ou 2/9, como janelaAberta()
  if (typeof logDia === 'function') {
    const _ld = logDia;
    logDia = function(rotulo){
      const r = _ld.apply(this, arguments);
      try {
        const ab = aberta(), ant = S.janela15;
        if (ant != null && ab !== ant) {
          if (ab) { inbox('mer', '🔓 A janela de transferências abriu!', `A janela está aberta até ${typeof fimJanela === 'function' ? fimJanela() : 'o fim do prazo'}. Agora dá para comprar, vender, emprestar e fechar os pré-acordos. Veja o Mercado.`, { urgente: true }); noticia('Janela de transferências aberta: clubes já podem negociar.'); }
          else { inbox('mer', '🔒 A janela de transferências fechou', `As negociações com clubes param até ${typeof proximaJanela === 'function' ? proximaJanela() : 'a próxima janela'}. Jogadores sem contrato ainda podem ser contratados.`); noticia('Fecha a janela de transferências.'); }
        }
        S.janela15 = ab;
      } catch (e) {}
      return r;
    };
  }
  function cartaoJanela(){
    if (!aberta()) return '';
    const d = diasAteFechar(), fim = typeof fimJanela === 'function' ? fimJanela() : '';
    const urg = d != null && d <= 7;
    return `<section class="v15-jan ${urg ? 'urg' : ''}"><div class="ic">${urg ? '⏳' : '🔓'}</div><div style="flex:1"><b>${urg ? (d === 0 ? 'A janela de transferências fecha hoje' : `A janela de transferências fecha em ${d} dia${d === 1 ? '' : 's'}`) : 'Janela de transferências aberta'}</b><span>${fim ? `Vai até ${E(fim)}. ` : ''}Comprar, vender, emprestar e fechar os pré-acordos só agora.</span></div><button class="v15-jan-b" data-acao="tela" data-v="mercado">Ir ao Mercado ›</button></section>`;
  }
  const css = document.createElement('style');
  css.textContent = `.v15-jan{display:flex;align-items:center;gap:14px;padding:14px 18px;border-radius:14px;margin:12px 0 4px;background:linear-gradient(100deg,#ecfdf5,#fff);border:1px solid #bbf7d0}
  .v15-jan.urg{background:linear-gradient(100deg,#fef2f2,#fff);border-color:#fecaca}
  .v15-jan .ic{font-size:1.6rem}.v15-jan b{display:block;font:900 1.15rem 'Barlow Condensed',sans-serif;text-transform:uppercase;letter-spacing:.03em;color:#0F172A}.v15-jan span{font-size:.86rem;color:#475569}
  .v15-jan-b{border:0;border-radius:999px;padding:9px 16px;background:#16a34a;color:#fff;font:700 .84rem var(--fonte,system-ui);cursor:pointer;white-space:nowrap}.v15-jan.urg .v15-jan-b{background:#dc2626}`;
  document.head.appendChild(css);
  if (typeof render === 'function') {
    const _r = render;
    window.render = render = function(){
      const r = _r.apply(this, arguments);
      try {
        if (S && tela === 'hub' && !document.querySelector('.v15-jan')) { const h = cartaoJanela(); if (h) { const c = document.querySelector('.v32-content'); const alvo = c && (c.querySelector('.v32-bento') || c.querySelector('.fm-campaign-banner')); if (alvo) alvo.insertAdjacentHTML('beforebegin', h); else if (c) { const t = c.querySelector('h1, .v32-hello, .fm-hello'); (t || c).insertAdjacentHTML(t ? 'afterend' : 'afterbegin', h); } } }
      } catch (e) {}
      return r;
    };
  }
})();
/* 12. PROPOSTAS MAIS REALISTAS (vale para todos os geradores de proposta do jogo):
       - nunca duas propostas do mesmo clube pelo mesmo jogador (e limpa as duplicadas que já estão no save);
       - o mesmo clube não fica mandando proposta toda hora (pausa de ~25 dias por clube, ~60 dias pelo mesmo jogador);
       - jogador em boa fase recebe bem acima do valor (até ~2x, conforme a média das últimas notas);
       - a proposta traz o salário oferecido ao jogador e o contrato; clubes muito ricos podem dar "carta branca". */
(function(){
  'use strict';
  const N = s => (typeof normTxt === 'function' ? normTxt(s) : String(s || '').toLowerCase());
  const rnd = (a, b) => a + Math.random() * (b - a);
  const clubeK = pr => pr.ext ? 'x:' + N(pr.ext.clube) : 't:' + pr.tid;
  const chave = pr => pr.pid + '|' + clubeK(pr);
  const RICOS = ['PL', 'SPL', 'LL', 'BL', 'SA', 'L1'];
  function media(p){ const n = (p.notas || []).slice(-5).map(Number).filter(x => !isNaN(x)); return n.length >= 3 ? n.reduce((a, b) => a + b, 0) / n.length : 0; }
  function rico(pr){ if (pr.ext) return /Arábia|Saudi|Inglaterra|Espanha|Alemanha|Itália|França|Europa/i.test(pr.ext.pais || '') || true; const t = S.teams[pr.tid]; return !!(t && (RICOS.includes(t.div) || (t.caixa || 0) > 400000)); }
  function saudita(pr){ if (pr.ext) return /Arábia|Saudi/i.test(pr.ext.pais || ''); const t = S.teams[pr.tid]; return !!(t && t.div === 'SPL'); }
  function enriquecer(pr){
    if (!pr || pr.tipo === 'troca' || pr.tipo === 'emp' || pr._v15) return; pr._v15 = 1;
    const p = typeof jog === 'function' ? jog(meu(), pr.pid) : null; if (!p) return;
    const md = media(p), vp = typeof valor === 'function' ? valor(p) : pr.valor;
    const mult = md >= 7.4 ? rnd(1.7, 2.0) : md >= 7.1 ? rnd(1.4, 1.7) : md >= 6.8 ? rnd(1.15, 1.35) : 1;
    if (mult > 1 && pr.valor) { const novo = Math.round(vp * mult / 10) * 10; if (novo > pr.valor) { pr.valor = novo; pr.max = Math.max(pr.max || 0, Math.round(novo * 1.2)); } }
    pr.dados = pr.dados || {};
    const ric = rico(pr), carta = saudita(pr) || (ric && md >= 7.1 && Math.random() < .3);
    const anos = p.age >= 31 ? 2 : p.age >= 28 ? 3 : Math.random() < .5 ? 4 : 5;
    pr.dados.anos = pr.dados.anos || anos;
    if (carta) { pr.dados.cartaBranca = true; pr.dados.salProposto = null; }
    else if (!pr.dados.salProposto) pr.dados.salProposto = Math.round((p.sal || 100) * (ric ? rnd(2.2, 3.4) : rnd(1.25, 1.7)) * (md >= 7.1 ? 1.15 : 1) / 5) * 5;
    // a mensagem da proposta passa a dizer o salário
    try { const msg = (S.inbox || []).find(x => String(x.propId) === String(pr.id) || (x.pid === pr.pid && x.tipo === 'mer' && !x.processada && x.dia === S.dia));
      if (msg) { msg.dadosProposta = Object.assign(msg.dadosProposta || {}, { salProposto: pr.dados.salProposto, cartaBranca: pr.dados.cartaBranca, anos: pr.dados.anos });
        const add = pr.dados.cartaBranca ? `\n\nPara o jogador: carta branca — ele escolhe o salário, contrato de ${pr.dados.anos} temporadas.` : `\n\nPara o jogador: salário de ${typeof dinheiro === 'function' ? dinheiro(pr.dados.salProposto) : pr.dados.salProposto} por mês (${((pr.dados.salProposto || 0) / Math.max(1, p.sal || 1)).toFixed(1).replace('.', ',')}x o atual), contrato de ${pr.dados.anos} temporadas.`;
        if (typeof msg.texto === 'string' && !/Para o jogador:/.test(msg.texto)) msg.texto += add; } } catch (e) {}
  }
  function limparDuplicadas(){
    if (!Array.isArray(S.propostas)) return;
    S.propostas = S.propostas.filter(Boolean);   // itens vazios quebravam outras telas
    const vistos = new Set(), fora = new Set();
    S.propostas = S.propostas.filter(pr => { if (pr.minha || pr.tipo === 'troca') return true; const k = chave(pr); if (vistos.has(k)) { fora.add(String(pr.id)); return false; } vistos.add(k); return true; });
    if (Array.isArray(S.inbox)) {
      const tit = new Set();
      S.inbox = S.inbox.filter(x => { if (!x || x.processada) return true;
        if (x.propId != null && fora.has(String(x.propId))) return false;
        if (x.tipo === 'mer' && /^Proposta/.test(x.titulo || '')) { const k = (x.titulo || '').replace(/·.*$/, '').trim() + '|' + x.pid; if (tit.has(k)) return false; tit.add(k); }
        return true; });
    }
  }
  function filtrar(novas, inboxAntes){
    const hist = S.propHist15 = (S.propHist15 || []).filter(h => S.dia - h.dia < 90 && h.temp === S.temporada || S.dia - h.dia < 90);
    const fora = new Set();
    novas.forEach(pr => {
      if (pr.minha) return;
      try { const pj = jog(meu(), pr.pid); if (pj && pj.emp !== undefined) { fora.add(pr.id); return; } } catch (e) {}   // emprestado não pode ser vendido
      const k = chave(pr), ck = clubeK(pr);
      const outra = S.propostas.find(x => x !== pr && !fora.has(x.id) && chave(x) === k);
      const mesmoJog = hist.some(h => h.k === k && S.dia - h.dia < 60), mesmoClube = hist.some(h => h.c === ck && S.dia - h.dia < 25);
      if (outra || (mesmoJog && Math.random() < .85) || (mesmoClube && Math.random() < .65)) { fora.add(pr.id); return; }
      hist.push({ k, c: ck, dia: S.dia, temp: S.temporada }); enriquecer(pr);
    });
    if (fora.size) {
      S.propostas = S.propostas.filter(pr => !fora.has(pr.id));
      // v4.27: a mensagem da proposta descartada sai sempre (antes ficava quando nascia sem id e virava "Proposta expirada")
      const antiga = x => x.id != null && inboxAntes.has(x.id);
      if (Array.isArray(S.inbox)) S.inbox = S.inbox.filter(x => !(x.propId != null && fora.has(x.propId)) && (antiga(x) || !(x.tipo === 'mer' && !x.propId && /^Proposta/.test(x.titulo || '') && novas.some(pr => fora.has(pr.id) && pr.pid === x.pid))));
    }
  }
  function embrulhar(nome){
    const f = window[nome]; if (typeof f !== 'function') return;
    window[nome] = function(){
      if (!S) return f.apply(this, arguments);
      const antes = new Set((S.propostas || []).filter(Boolean).map(pr => pr.id)), inboxAntes = new Set((S.inbox || []).map(x => x.id));
      const r = f.apply(this, arguments);
      try { if (Array.isArray(S.propostas)) S.propostas = S.propostas.filter(Boolean); const novas = (S.propostas || []).filter(pr => !antes.has(pr.id)); if (novas.length) filtrar(novas, inboxAntes); } catch (e) { console.warn('propostas v15', e); }
      return r;
    };
  }
  ['gerarPropostas', 'ofertasExterior', 'gerarPropostasParaListados', 'propostasIA', 'gerarRumoresRodada', 'gerarEspeculacoesMercado'].forEach(embrulhar);
  // v4.23: conserta proposta sem comprador ("Clube") ou com valor absurdo (o salário "R$ 180 mil" virava R$ 180 mi)
  // v4.27: mensagem de proposta recente que ficou sem a proposta (aparecia "expirada" no mesmo dia) volta a valer
  function recuperarOrfas(m){
    (S.inbox || []).forEach(msg => {
      if (!msg || (msg.processada && msg.processada !== 'expirada') || msg.arquivada || msg.propId == null || msg.tipo !== 'mer' || !/^Proposta/i.test(msg.titulo || '')) return;
      if (S.propostas.some(x => x && String(x.id) === String(msg.propId))) return;
      if (msg.dia == null || S.dia - msg.dia > 1 || msg._orfa27) return;
      const dp = msg.dadosProposta || {}, p = jog(m, msg.pid || dp.pid); if (!p || p.emp !== undefined) return;
      msg._orfa27 = 1; if (msg.processada === 'expirada') delete msg.processada;
      const doTit = /:\s*(.+?)\s+quer\s/.exec(msg.titulo || ''), nomeC = dp.clube || (doTit && doTit[1]) || '';
      if (!nomeC) return;
      const t = S.teams.find(x => x.id !== S.user && x.name.toLowerCase() === nomeC.toLowerCase());
      const k = t ? 't:' + t.id : 'x:' + N(nomeC);
      if (t && typeof t.caixa === 'number' && t.caixa < valor(p) * .9) { msg._sumir27 = 1; return; }   // clube sem caixa: a mensagem sai
      const outra = S.propostas.find(x => x && x.pid === p.id && !x.tipo && clubeK(x) === k);
      if (outra) { msg.propId = outra.id; return; }   // já existe a mesma proposta: a mensagem aponta para ela
      const v = dp.valorTotal || (typeof extrairValorPropostaTexto === 'function' ? extrairValorPropostaTexto(msg.texto || '', p) : valor(p));
      S.propostas.push(Object.assign({ id: msg.propId, pid: p.id, valor: v, max: Math.round(v * 1.2), expira: S.dia + 3, pediu: false, dados: dp, _v15: 1 }, t ? { tid: t.id } : { ext: { clube: nomeC, pais: dp.pais || 'Exterior' } }));
    });
  }
  function sanear(){
    if (!Array.isArray(S.propostas)) return;
    const m = meu();
    try { recuperarOrfas(m); if (Array.isArray(S.inbox)) S.inbox = S.inbox.filter(x => !(x && x._sumir27)); } catch (e) {}
    S.propostas.forEach(pr => {
      if (!pr || pr.minha || pr.tipo === 'troca' || pr.tipo === 'emp') return;
      const p = jog(m, pr.pid); if (!p) return;
      const generico = n => !n || /^\s*(clube|clube interessado|um clube|time)\s*$/i.test(String(n)) || (typeof ehNomeDeJogador === 'function' && ehNomeDeJogador(String(n)));
      const semComprador = pr.ext ? generico(pr.ext.clube) : !S.teams[pr.tid];
      if (pr._san23 && !semComprador) return;
      pr._san23 = 1;
      const msg = (S.inbox || []).find(x => x && String(x.propId) === String(pr.id));
      const dp = msg && msg.dadosProposta || {}, dd = pr.dados || {};
      if (semComprador) {
        if (pr.ext && generico(pr.ext.clube)) delete pr.ext;
        const doTit = msg && /:\s*(.+?)\s+quer\s/.exec(msg.titulo || '');
        const nomeC = [dd.clube, dp.clube, doTit && doTit[1]].find(n => !generico(n)) || '';
        const t = nomeC && S.teams.find(x => x.id !== S.user && x.name.toLowerCase() === String(nomeC).toLowerCase());
        if (t) pr.tid = t.id;
        else if (!generico(nomeC)) pr.ext = { clube: nomeC, pais: dd.pais || dp.pais || 'Exterior' };
        else { const cands = S.teams.filter(x => x.id !== S.user && x.div === 'A' && (x.caixa || 0) > (pr.valor || 0)); const t2 = cands.length ? pick(cands) : pick(S.teams.filter(x => x.id !== S.user && x.div === 'A')); pr.tid = t2.id; if (msg) { msg.dadosProposta = Object.assign(dp, { clube: t2.name, pais: 'Brasil' }); msg.titulo = `Proposta: ${t2.name} quer ${p.name} (${p.pos})`; } }
      }
      { const nomeOk = pr.ext ? pr.ext.clube : (S.teams[pr.tid] || {}).name;
        if (nomeOk) { pr.dados = Object.assign(pr.dados || {}, { clube: nomeOk }); if (msg) { msg.dadosProposta = Object.assign(msg.dadosProposta || {}, { clube: nomeOk }); if (typeof msg.titulo === 'string' && /Proposta/i.test(msg.titulo) && !msg.titulo.includes(nomeOk)) msg.titulo = `Proposta: ${nomeOk} quer ${p.name} (${p.pos})`; } } }
      const vp = valor(p), lim = Math.max(vp * 3, (p.aVenda && p.precoVenda) ? p.precoVenda * 1.5 : 0);
      if (pr.valor > lim) {
        pr.valor = Math.round(vp * rnd(1.1, 1.6) / 10) * 10; pr.max = Math.round(pr.valor * 1.2);
        if (msg) { msg.dadosProposta = Object.assign(msg.dadosProposta || {}, { valorTotal: pr.valor });
          if (typeof msg.titulo === 'string') msg.titulo = msg.titulo.replace(/·\s*R\$\s*[\d.,]+\s*(mil|mi)\b.*$/i, `· ${dinheiro(pr.valor)}`); }
      }
    });
  }
  if (typeof window.sincronizarPropostasInbox === 'function') {
    const _s = window.sincronizarPropostasInbox;
    window.sincronizarPropostasInbox = function(){ try { limparDuplicadas(); recuperarOrfas(meu()); } catch (e) {} const r = _s.apply(this, arguments); try { limparDuplicadas(); (S.propostas || []).forEach(enriquecer); sanear(); } catch (e) { console.warn('propostas v23', e); } return r; };
  }
  window.FV_PROPOSTAS15 = { limparDuplicadas, enriquecer, media, sanear };
})();
/* 13. OVERALL SÓ SOBE QUANDO OS ATRIBUTOS SOMAM UM PONTO INTEIRO:
       antes, qualquer ganho de meio ponto já arredondava para +1 (todo treino subia o overall).
       Agora a parte decimal acumula: o overall sobe só quando a soma ponderada dos atributos completa +1.
       A projeção do treino mostra se vai subir ou quanto falta. */
(function(){
  'use strict';
  if (typeof recalcOvr !== 'function' || typeof pondAt !== 'function') return;
  const C = (v, a, b) => Math.max(a, Math.min(b, v));
  const exato = p => { try { return pondAt(p) + ajusteOvr(p); } catch (e) { return p.ovr; } };
  recalcOvr = function(p){ p.ovr = C(Math.floor(exato(p) + 1e-6), 30, 99); return p.ovr; };
  window.FV_OVR_EXATO = exato;
  if (typeof ganhoPrevisto === 'function') {
    const _g = ganhoPrevisto;
    ganhoPrevisto = function(p, alvo){
      const r = _g.apply(this, arguments);
      try {
        if (!r || !p || !alvo || String(alvo).startsWith('pos:') || !p.at) return r;
        const w = (PESOS_OVR[p.pos] || {})[alvo] || 0, ganho = Math.min(r.pts, 99 - (p.at[alvo] || 0)) * w;
        const atual = exato(p), novo = atual + ganho, ovrNovo = Math.floor(novo + 1e-6), sobe = ovrNovo - p.ovr;
        const nome = ((p.pos === 'GOL' ? ROT_AT_GOL : ROT_AT)[alvo] || '').toLowerCase();
        const falta = Math.max(0, (p.ovr + 1) - novo);
        r.txt = `+${r.pts} em ${nome}, ` + (sobe > 0 ? `overall sobe para ${ovrNovo} (+${sobe})` : `overall continua ${p.ovr} (faltam ${falta.toFixed(1).replace('.', ',')} para subir: some com outros treinos)`);
        r.ovrSobe = sobe;
      } catch (e) {}
      return r;
    };
  }
})();
/* 14. Plantel: "Cartas" era igual a "Por posições"; quem estava em "Cartas" vai para "Por posições". */
(function(){
  'use strict';
  if (typeof render !== 'function') return;
  const _r = render;
  window.render = render = function(){ try { if (typeof ui !== 'undefined' && ui.visElenco === 'cartas') ui.visElenco = 'setores'; } catch (e) {} return _r.apply(this, arguments); };
})();
/* v4.30: se uma tela der erro ao abrir, o clique não fica "morto": aparece um aviso com o motivo
   (para descobrir o problema) e a tela anterior continua funcionando. */
(function(){
  'use strict';
  if (typeof render !== 'function') return;
  const _r = render;
  let ultimoErro = 0;
  function avisoErro(e){
    try {
      console.error('render', e);
      if (Date.now() - ultimoErro < 1500) return; ultimoErro = Date.now();
      let el = document.getElementById('fv-erro');
      if (!el) { el = document.createElement('div'); el.id = 'fv-erro'; document.body.appendChild(el); }
      const onde = String((e && e.stack) || '').split('\n').find(l => /\.js/.test(l)) || '';
      const arq = (onde.match(/js\/([\w.-]+\.js)[^:]*:(\d+)/) || []).slice(1).join(':');
      el.innerHTML = `<b>Essa tela deu um erro e não abriu.</b><span>${String(e && e.message || e).replace(/</g, '&lt;')}${arq ? ` · ${arq}` : ''}</span><button type="button" onclick="this.parentNode.remove()">Fechar</button>`;
      clearTimeout(el._t); el._t = setTimeout(() => { try { el.remove(); } catch (x) {} }, 12000);
    } catch (x) {}
  }
  window.render = render = function(){
    try { return _r.apply(this, arguments); }
    catch (e) { avisoErro(e); }
  };
  const css = document.createElement('style');
  css.textContent = '#fv-erro{position:fixed;left:50%;bottom:18px;transform:translateX(-50%);z-index:99999;background:#fff;border:1px solid #FECACA;border-left:5px solid #DC2626;border-radius:12px;box-shadow:0 10px 30px rgba(15,23,42,.2);padding:10px 14px;display:flex;align-items:center;gap:10px;max-width:min(680px,92vw);font:600 .82rem Inter,system-ui,sans-serif;color:#0F172A}#fv-erro b{color:#B91C1C;white-space:nowrap}#fv-erro span{flex:1;color:#475569}#fv-erro button{border:1px solid #CBD5E1;background:#fff;border-radius:8px;padding:4px 10px;font-weight:800;cursor:pointer}';
  document.head.appendChild(css);
})();
