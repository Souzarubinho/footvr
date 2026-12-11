/* =====================================================================
   FootVR · v4.15 · CLUBES MAIS SEGUIDOS (protótipo clubes-seguidos aprovado)
   Ranking de seguidores nas redes (números do jogo): Brasil, Mundo e América do Sul.
   - O seu clube usa os seguidores das Redes sociais (atualidade.js), que mudam a cada jogo.
   - Os outros clubes crescem todo mês conforme a campanha na liga (+ variação aleatória).
   - Título soma seguidores; contratação de estrela também.
   Menu: Clube › Mais seguidos.
   ===================================================================== */
(function(){
  'use strict';
  const E = s => (typeof esc === 'function' ? esc(s) : String(s == null ? '' : s));
  const C = (v, a, b) => Math.max(a, Math.min(b, v));
  const rnd = (a, b) => a + Math.random() * (b - a);
  const mi = v => v >= 100 ? Math.round(v) + ' mi' : v >= 1 ? v.toFixed(1).replace('.', ',') + ' mi' : Math.round(v * 1000) + ' mil';
  const dmi = v => (v >= 0 ? '▲ ' : '▼ ') + (Math.abs(v) >= 1 ? Math.abs(v).toFixed(1).replace('.', ',') + ' mi' : Math.round(Math.abs(v) * 1000) + ' mil');
  // tamanho da torcida nas redes no começo do jogo (em milhões; números do jogo)
  const BASE = [
    [/^Flamengo$/, 48], [/^Corinthians$/, 31], [/^Palmeiras$/, 25], [/^São Paulo$/, 19.4], [/^Vasco/, 13.8], [/^Grêmio$/, 11.6], [/^Atlético-MG$/, 10.9], [/^Internacional$/, 8.6], [/^Cruzeiro$/, 8.7], [/^Santos$/, 8.1], [/^Botafogo$/, 7.2], [/^Bahia$/, 5.1], [/^Athletico/, 3.8], [/^Fortaleza$/, 3.6], [/^Sport/, 3.1], [/^Ceará$/, 2.7], [/^Vitória$/, 2.5],
    [/^Real Madrid$/, 402], [/^Barcelona$/, 381], [/^Manchester United$/, 214], [/^Paris Saint-Germain$|^PSG$/, 198], [/^Juventus$/, 142], [/^Bayern/, 131], [/^Chelsea$/, 126], [/^Liverpool$/, 121], [/^Manchester City$/, 116], [/^Arsenal$/, 92], [/^AC Milan$|^Milan$/, 76], [/^Atlético Madrid$|^Atlético de Madrid$/, 52], [/^Internazionale$|^Inter de Milão$/, 51], [/^Borussia Dortmund$/, 45], [/^Tottenham$/, 40], [/^Al-Nassr$/, 41], [/^Al-Hilal$/, 22], [/^Inter Miami$/, 30], [/^Galatasaray$/, 36], [/^Fenerbahçe$/, 30], [/^Benfica$/, 25], [/^Porto$|^FC Porto$/, 18], [/^Ajax$/, 20], [/^Napoli$/, 24], [/^Roma$|^AS Roma$/, 22], [/^Sporting/, 12],
    [/^Boca Juniors$/, 26], [/^River Plate$/, 24], [/^Nacional$|^Atlético Nacional$/, 6], [/^Peñarol$/, 4.2], [/^Colo-Colo$/, 5.1], [/^Racing/, 4.5], [/^Independiente$/, 4.4], [/^San Lorenzo$/, 3.2], [/^Olimpia$/, 2.2], [/^LDU/, 2.1], [/^Millonarios$/, 2.6],
  ];
  const AMS = ['A', 'B', 'C', 'S'];   // divisões brasileiras e sul-americanas do jogo
  const BR = ['A', 'B', 'C'];
  function inicial(t){
    const b = BASE.find(([re]) => re.test(t.name)); if (b) return b[1];
    const f = t.base || 60;
    return BR.includes(t.div) ? Math.max(.15, (f - 55) * .25) : t.div === 'S' ? Math.max(.2, (f - 55) * .2) : Math.max(.3, (f - 60) * 1.4);
  }
  function estado(){
    if (!S.seg10) S.seg10 = { c: {}, mes: null, trof: (S.trofeus || []).length };
    const st = S.seg10;
    S.teams.forEach(t => { if (!st.c[t.id]) { const v = inicial(t); st.c[t.id] = { v, h: [v] }; } });
    // o seu clube: segue as Redes sociais (se elas existirem)
    try { if (S.redes && typeof S.redes.seg === 'number' && st.c[S.user]) st.c[S.user].v = S.redes.seg; } catch (e) {}
    return st;
  }
  function posLiga(t){ try { const cl = classDiv(t.div); const i = cl.findIndex(x => x.id === t.id); return i >= 0 ? { i, n: cl.length } : null; } catch (e) { return null; } }
  function mensal(){
    const st = estado();
    S.teams.forEach(t => {
      const c = st.c[t.id]; if (!c) return;
      if (t.id !== S.user) {
        const p = posLiga(t); let g = .004 + rnd(-.003, .003);
        if (p) g += p.i < p.n / 3 ? .006 : p.i >= p.n * .8 ? -.004 : .001;
        c.v = Math.max(.05, c.v * (1 + g));
      }
      c.h.push(+c.v.toFixed(3)); c.h = c.h.slice(-7);
    });
  }
  // título e contratação de estrela somam seguidores ao seu clube
  function bonus(v, motivo){
    try { if (!S.redes) return; S.redes.seg = Math.max(.1, S.redes.seg + v); if (motivo && typeof noticia === 'function') noticia(motivo); } catch (e) {}
  }
  if (typeof logDia === 'function') {
    const _ld = logDia;
    logDia = function(rotulo){
      const r = _ld.apply(this, arguments);
      try {
        if (rotulo === 'amistoso' || !S) return r;
        const st = estado(); let ms = 0; try { ms = dataDia(S.dia).getMonth(); } catch (e) {}
        if (st.mes !== ms) { st.mes = ms; mensal(); }
        const nt = (S.trofeus || []).length;
        if (nt > (st.trof || 0)) { const g = Math.max(.3, (S.redes ? S.redes.seg : 5) * .08); bonus(g, `Título faz o ${meu().name} ganhar ${mi(g)} de seguidores nas redes.`); }
        st.trof = nt;
      } catch (e) { console.warn('seguidores', e); }
      return r;
    };
  }
  if (typeof registrarTransf === 'function') {
    const _rt = registrarTransf;
    registrarTransf = function(o){
      const r = _rt.apply(this, arguments);
      try { const m = meu(); if (o && o.para === m.name) { const p = (m.players || []).find(x => x.name === o.nome); if (p && p.ovr >= 80) bonus(.2, `Chegada de ${p.name} rende 200 mil seguidores novos ao ${m.name}.`); } } catch (e) {}
      return r;
    };
  }

  /* ---------------- tela ---------------- */
  const REDES = [['Instagram', .46], ['X', .25], ['TikTok', .2], ['YouTube', .09]];
  function lista(aba, semPais){
    const st = estado();
    // v4.49: todos os clubes do jogo, por região e por país
    const EUR = ['PL', 'CH', 'LL', 'LL2', 'SA', 'SB', 'BL', 'BL2', 'L1', 'L2', 'LP', 'LP2', 'TR', 'NED', 'BEL', 'SCO', 'GRE', 'AUT', 'DEN', 'UKR'];
    const paisSel = ui.seg10Pais || '';
    const filtro = aba === 'mundo' ? () => true : aba === 'ams' ? t => AMS.includes(t.div) || t.div === 'L' : aba === 'eur' ? t => EUR.includes(t.div) : aba === 'resto' ? t => ['SPL', 'MLS', 'MEX'].includes(t.div) : t => BR.includes(t.div) || t.div === 'L';
    return S.teams.filter(t => t && t.name && t.div !== 'E' && (t.players || []).length && filtro(t) && st.c[t.id] && (semPais || !paisSel || paisDe(t) === paisSel)).map(t => { const c = st.c[t.id], ant = c.h.length > 1 ? c.h[c.h.length - 2] : c.h[0]; return { t, v: c.v, d: c.v - ant, h: c.h }; }).sort((a, b) => b.v - a.v);
  }
  const escudo = t => { try { if (typeof crest === 'function') return `<span class="sg-esc">${crest(t, 28)}</span>`; } catch (e) {} const c1 = t.c1 || '#334155', claro = /^#?(f{3}|f{6}|e5e7eb)$/i.test(String(c1).replace('#', '')); return `<span class="sg-cr" style="background:${E(c1)};${claro ? 'color:#0F172A' : ''}">${E((t.short || t.name).slice(0, 3).toUpperCase())}</span>`; };
  function mini(h, eu){ const mx = Math.max(...h), mn = Math.min(...h); return `<div class="sg-mini ${eu ? 'eu' : ''}">${h.slice(-6).map(v => `<i style="height:${Math.round(6 + (mx === mn ? 8 : (v - mn) / (mx - mn) * 16))}px"></i>`).join('')}</div>`; }
  function telaSeg(){
    const aba = ui.seg10Aba || 'br', l = lista(aba), meuT = meu();
    const lim = ui.seg10Lim || 30, topo = l.slice(0, lim), iEu = l.findIndex(x => x.t.id === S.user), eu = l[iEu];
    const paises = [...new Set(lista(aba === 'br' ? 'mundo' : aba, true).map(x => paisDe(x.t)))].sort((a, b) => a.localeCompare(b));
    const linha = (x, i) => `<tr class="${x.t.id === S.user ? 'me' : ''}"><td class="sg-pos">${i + 1}</td><td>${escudo(x.t)}${E(x.t.name)}</td>${aba !== 'br' ? `<td class="sg-mudo">${E(paisDe(x.t))}</td>` : ''}<td class="sg-n">${mi(x.v)}</td><td><span class="sg-v ${x.d >= 0 ? 'up' : 'dn'}">${dmi(x.d)}</span></td><td>${mini(x.h, x.t.id === S.user)}</td></tr>`;
    const tabela = topo.map(linha).join('') + (iEu >= topo.length ? `<tr class="sg-gap"><td colspan="6">…</td></tr>${linha(eu, iEu)}` : '');
    const mais = l.length > lim ? `<button type="button" class="sg-mais" data-sg="mais">Ver mais ${Math.min(30, l.length - lim)} clubes · ${l.length} no total</button>` : `<p class="sg-mudo" style="margin:8px 0 0">${l.length} clubes</p>`;
    const lb = lista('br', true), posBR = lb.findIndex(x => x.t.id === S.user), lm = lista('mundo', true), posM = lm.findIndex(x => x.t.id === S.user);
    const acima = posBR > 0 ? lb[posBR - 1] : null, meuV = lb[posBR] ? lb[posBR].v : 0;
    const subiu = (() => { try { const h = estado().c[S.user].h; if (h.length < 2) return 0; const ant = h[h.length - 2]; return lb.filter(x => x.t.id !== S.user && x.v > ant && x.v <= meuV).length; } catch (e) { return 0; } })();
    const abas = [['mundo', 'Mundo'], ['br', 'Brasil'], ['ams', 'América do Sul'], ['eur', 'Europa'], ['resto', 'Arábia, EUA e México']].map(([k, n]) => `<button class="sg-ab ${aba === k ? 'on' : ''}" data-sg="aba" data-v="${k}">${n}</button>`).join('')
      + (aba !== 'br' && paises.length > 1 ? `<select class="sg-pais" data-sg-pais><option value="">Todos os países</option>${paises.map(p => `<option ${p === (ui.seg10Pais || '') ? 'selected' : ''}>${E(p)}</option>`).join('')}</select>` : '');
    return `<div class="sg-wrap"><div class="sg-g">
      <section class="sg-card"><div class="sg-tit">Ranking de seguidores<span class="r">soma de todas as redes · atualiza todo mês</span></div>
        <div class="sg-abas">${abas}</div>
        <table class="sg-t"><tr><th>#</th><th>Clube</th>${aba !== 'br' ? '<th>País</th>' : ''}<th>Seguidores</th><th>No mês</th><th>Últimos meses</th></tr>${tabela}</table>${mais}</section>
      <div>
        <section class="sg-card"><div class="sg-tit">Seu clube</div>
          <div class="sg-hero"><div class="big">${posBR + 1}º</div><div style="flex:1"><b>${E(meuT.name)} · ${mi(meuV)} seguidores</b><div class="sg-mudo">${acima ? `Faltam ${mi(acima.v - meuV)} para passar o ${E(acima.t.name)}.` : 'O clube mais seguido do Brasil!'} No mundo: ${posM + 1}º.</div></div>${subiu ? `<span class="sg-pill ok">▲ ${subiu} posiç${subiu > 1 ? 'ões' : 'ão'}</span>` : ''}</div>
          <div class="sg-redes">${REDES.map(([n, f]) => `<div>${n}<b>${mi(meuV * f)}</b></div>`).join('')}</div></section>
        <section class="sg-card"><div class="sg-tit">O que faz subir no ranking</div>
          ${[['Título (liga, copa ou continental)', '+8% dos seguidores', 'ok'], ['Vitória em clássico', 'dobra o ganho do jogo', 'ok'], ['Goleada', '+50% no ganho do jogo', 'ok'], ['Contratação de estrela (força 80+)', '+200 mil', 'ok'], ['Post viral de jogador', 'mais engajamento', 'ok'], ['Derrotas', 'perde seguidores', 'bad']].map(([a, b, c]) => `<div class="sg-row"><span>${a}</span><span class="sg-pill ${c}">${b}</span></div>`).join('')}
          <p class="sg-mudo">Mais seguidores aumentam a renda da loja, a audiência da cota de TV e o interesse dos patrocinadores. Os números são do jogo.</p></section>
      </div></div></div>`;
  }
  function paisDe(t){ const M = { A: 'Brasil', B: 'Brasil', C: 'Brasil', PL: 'Inglaterra', CH: 'Inglaterra', LL: 'Espanha', LL2: 'Espanha', BL: 'Alemanha', BL2: 'Alemanha', SA: 'Itália', SB: 'Itália', L1: 'França', L2: 'França', LP: 'Portugal', LP2: 'Portugal', SPL: 'Arábia Saudita', MLS: 'Estados Unidos', L: 'Brasil', TR: 'Turquia', NED: 'Holanda', BEL: 'Bélgica', SCO: 'Escócia', GRE: 'Grécia', AUT: 'Áustria', DEN: 'Dinamarca', UKR: 'Ucrânia', MEX: 'México' }; return (['A', 'B', 'C', 'L'].includes(t.div) ? 'Brasil' : t.pais) || M[t.div] || (t.div === 'S' ? 'América do Sul' : 'Exterior'); }

  // rota da tela (mesmo jeito da tela Seleção)
  const _render = render;
  window.render = render = function(){
    try {
      if (S && S.teams && tela === 'seguidores') {
        const app = document.getElementById('app'); document.body.classList.add('has-fm-app');
        app.innerHTML = shell(telaSeg(), 'Clubes mais seguidos');
        if (typeof renderModal === 'function') renderModal();
        return;
      }
    } catch (e) { console.warn('seguidores tela', e); }
    return _render.apply(this, arguments);
  };
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-sg]'); if (!b) return; if (b.dataset.sg === 'aba') { ui.seg10Aba = b.dataset.v; ui.seg10Pais = ''; ui.seg10Lim = 30; render(); } else if (b.dataset.sg === 'mais') { ui.seg10Lim = (ui.seg10Lim || 30) + 30; const y = window.scrollY; render(); window.scrollTo(0, y); } }, true);
  document.addEventListener('change', e => { const s2 = e.target.closest && e.target.closest('[data-sg-pais]'); if (!s2) return; ui.seg10Pais = s2.value; ui.seg10Lim = 30; render(); }, true);
  window.FV_SEGUIDORES = { estado, mensal, lista };

  const css = document.createElement('style');
  css.textContent = `
  .sg-wrap{padding:4px 0 20px}
  .sg-g{display:grid;grid-template-columns:1.35fr 1fr;gap:16px;align-items:start}
  @media (max-width:980px){.sg-g{grid-template-columns:1fr}}
  .sg-card{background:#fff;border:1px solid #E2E8F0;border-radius:14px;padding:14px 16px;margin-bottom:16px}
  .sg-tit{display:flex;align-items:center;gap:8px;font:800 .92rem 'Barlow Condensed','Saira Condensed',sans-serif;letter-spacing:.08em;text-transform:uppercase;color:#0F172A;margin:0 0 10px}
  .sg-tit::before{content:"";width:4px;height:14px;background:#0F172A;border-radius:2px}
  .sg-tit .r{margin-left:auto;font:600 .78rem var(--fonte,system-ui);letter-spacing:0;text-transform:none;color:#64748B}
  .sg-abas{display:flex;gap:6px;margin-bottom:10px;flex-wrap:wrap;align-items:center}
  .sg-pais{border:1px solid #E2E8F0;border-radius:999px;padding:6px 12px;font:700 .82rem var(--fonte,system-ui);background:#fff;color:#0F172A;margin-left:4px}
  .sg-mais{margin-top:10px;width:100%;border:1px solid #E2E8F0;background:#F8FAFC;border-radius:10px;padding:9px;font-weight:800;font-size:.84rem;cursor:pointer;color:#0F172A}.sg-mais:hover{background:#F1F5F9}
  .sg-ab{border:1px solid #E2E8F0;border-radius:999px;padding:6px 14px;font:700 .82rem var(--fonte,system-ui);background:#fff;color:#0F172A;cursor:pointer}.sg-ab.on{background:#0F172A;color:#fff;border-color:#0F172A}
  .sg-t{width:100%;border-collapse:collapse;font-size:.88rem}
  .sg-t th{text-align:left;font-size:.66rem;text-transform:uppercase;letter-spacing:.06em;color:#64748B;padding:7px 8px;border-bottom:1px solid #E2E8F0}
  .sg-t td{padding:8px;border-bottom:1px solid #EEF0F4;vertical-align:middle}
  .sg-t tr.me td{background:#F1F5F9;font-weight:700}.sg-t tr.sg-gap td{text-align:center;color:#94a3b8;padding:2px}
  .sg-pos{font:900 1.1rem 'Barlow Condensed',sans-serif;width:30px}
  .sg-esc{display:inline-flex;vertical-align:middle;margin-right:10px}.sg-esc img,.sg-esc svg{width:28px;height:28px;object-fit:contain}
  .sg-cr{width:30px;height:30px;border-radius:50%;display:inline-grid;place-items:center;color:#fff;font:800 .6rem var(--fonte,system-ui);margin-right:10px;vertical-align:middle;border:2px solid rgba(15,23,42,.12)}
  .sg-n{font:800 1.05rem 'Barlow Condensed',sans-serif;white-space:nowrap}
  .sg-v{font-weight:700;font-size:.8rem;white-space:nowrap}.sg-v.up{color:#16a34a}.sg-v.dn{color:#dc2626}
  .sg-mini{display:flex;gap:2px;align-items:flex-end;height:22px}.sg-mini i{width:5px;border-radius:2px;background:#94a3b8}.sg-mini.eu i{background:#7a1c2e}
  .sg-mudo{color:#64748B;font-size:.8rem}
  .sg-hero{display:flex;gap:16px;align-items:center;padding:14px;border-radius:14px;border:1px solid #E2E8F0;background:linear-gradient(100deg,#fdf2f4,#fff);margin-bottom:10px}
  .sg-hero .big{font:900 2.5rem/1 'Barlow Condensed',sans-serif;color:#7a1c2e}
  .sg-redes{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}.sg-redes div{border:1px solid #E2E8F0;border-radius:10px;padding:8px 10px;font-size:.78rem}.sg-redes b{display:block;font:900 1.1rem 'Barlow Condensed',sans-serif}
  .sg-row{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:8px 0;border-bottom:1px solid #EEF0F4;font-size:.86rem;font-weight:600}
  .sg-pill{display:inline-block;padding:2px 9px;border-radius:999px;font-size:.7rem;font-weight:700;white-space:nowrap;background:#F1F5F9;color:#475569}.sg-pill.ok{background:#dcfce7;color:#15803d}.sg-pill.bad{background:#fee2e2;color:#b91c1c}
  `;
  document.head.appendChild(css);
})();
