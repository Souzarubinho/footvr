/* =====================================================================
   FootVR · v6.8 · PROBABILIDADES MATEMÁTICAS NA TABELA (UFMG / ESTATÍSTICA)
   ---------------------------------------------------------------------
   Onde fica: Jogos › Competições (Série A e Série B)
   Utilidade real no jogo:
   - Calcula em tempo real, combinando pontos atuais, jogos restantes e
     força média de cada elenco, a probabilidade (%) de:
     * Título
     * G-4 (Libertadores na Série A / Acesso na Série B)
     * Z-4 (Rebaixamento)
   - Ajuda o técnico a decidir quando poupar titulares ou priorizar a liga.
   ===================================================================== */
(function () {
  'use strict';

  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  function calcularProbabilidades(div) {
    if (!S || !S.teams) return [];
    const times = S.teams.filter(t => t && t.div === div);
    if (times.length < 4) return [];
    const totalRod = typeof N_RODADAS === 'number' ? N_RODADAS : 38;
    const sims = 400;
    const tit = {}, g4 = {}, z4 = {};
    times.forEach(t => { tit[t.id] = 0; g4[t.id] = 0; z4[t.id] = 0; });

    // Média de força da divisão
    const medBase = times.reduce((s, t) => s + (t.base || 70), 0) / times.length;
    const dados = times.map(t => {
      const st = t.st || { j: 0, v: 0, e: 0, d: 0, gp: 0, gc: 0 };
      const ptsAtual = (st.v || 0) * 3 + (st.e || 0);
      const rest = Math.max(0, totalRod - (st.j || 0));
      // Pontos esperados por jogo restante (~1.38 na média, ajustado pela força relativa)
      const ppg = Math.max(0.55, Math.min(2.35, 1.38 + ((t.base || 70) - medBase) * 0.055));
      return { t, ptsAtual, rest, ppg, sg: (st.gp || 0) - (st.gc || 0) };
    });

    // Monte Carlo leve e determinístico por rodada
    let seed = 1337 + (S.dia || 0) * 97 + (div === 'B' ? 500 : 0);
    const rnd = () => { seed = (Math.imul(1664525, seed) + 1013904223) >>> 0; return seed / 4294967296; };

    for (let s = 0; s < sims; s++) {
      const proj = dados.map(d => {
        // Desvio padrão proporcional a sqrt(jogos restantes)
        const u1 = Math.max(1e-6, rnd()), u2 = rnd();
        const z = Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
        const dp = Math.sqrt(Math.max(1, d.rest)) * 1.15;
        const ptsFinal = d.ptsAtual + d.rest * d.ppg + z * dp;
        return { id: d.t.id, pts: ptsFinal, sg: d.sg + z * 2 };
      });
      proj.sort((a, b) => b.pts - a.pts || b.sg - a.sg);
      tit[proj[0].id]++;
      for (let i = 0; i < 4 && i < proj.length; i++) g4[proj[i].id]++;
      for (let i = Math.max(0, proj.length - 4); i < proj.length; i++) z4[proj[i].id]++;
    }

    return dados
      .map(d => ({
        t: d.t,
        pts: d.ptsAtual,
        j: (d.t.st && d.t.st.j) || 0,
        pTit: Math.round((tit[d.t.id] / sims) * 1000) / 10,
        pG4: Math.round((g4[d.t.id] / sims) * 1000) / 10,
        pZ4: Math.round((z4[d.t.id] / sims) * 1000) / 10
      }))
      .sort((a, b) => b.pTit - a.pTit || b.pG4 - a.pG4 || a.pZ4 - b.pZ4);
  }

  function cardProbabilidadesHTML(div) {
    const lista = calcularProbabilidades(div);
    if (!lista.length) return '';
    const meuRow = lista.find(x => x.t.id === S.user);
    const lblG4 = div === 'A' ? 'G-4 (Libertadores)' : 'G-4 (Acesso à Série A)';
    const fmt = v => v >= 99.9 ? '99,9%' : v <= 0 ? '0%' : v.toFixed(1).replace('.', ',') + '%';

    return `<section class="card fv-prob-card" style="margin-top:16px">
      <div class="card-tit" style="flex-wrap:wrap;gap:8px;margin-bottom:8px">
        <div>
          <h3 style="margin:0;font-size:1rem">📊 Probabilidades Matemáticas · Brasileirão Série ${div}</h3>
          <span class="mudo" style="font-size:.76rem">Simulação estatística (400 cenários) com base nos pontos atuais, força dos elencos e jogos restantes.</span>
        </div>
        ${meuRow ? `<div style="display:flex;gap:8px;flex-wrap:wrap;font-size:.76rem;font-weight:800">
          <span style="background:#fef9c3;color:#854d0e;padding:4px 9px;border-radius:999px">🏆 Título: ${fmt(meuRow.pTit)}</span>
          <span style="background:#dcfce7;color:#15803d;padding:4px 9px;border-radius:999px">⬆ ${div === 'A' ? 'G-4' : 'Acesso'}: ${fmt(meuRow.pG4)}</span>
          <span style="background:#fee2e2;color:#b91c1c;padding:4px 9px;border-radius:999px">⬇ Z-4: ${fmt(meuRow.pZ4)}</span>
        </div>` : ''}
      </div>

      <div class="rolagem">
        <table class="tab">
          <thead><tr><th>#</th><th>Clube</th><th class="c">Pts</th><th class="c">🏆 Título</th><th class="c">⬆ ${lblG4}</th><th class="c">⬇ Risco Z-4</th></tr></thead>
          <tbody>
            ${lista.map((x, i) => `<tr class="${x.t.id === S.user ? 'eu' : ''}">
              <td>${i + 1}</td>
              <td><span style="display:inline-flex;align-items:center;gap:6px">${typeof crest === 'function' ? crest(x.t, 16) : ''} <b>${esc(x.t.name)}</b></span></td>
              <td class="c">${x.pts}</td>
              <td class="c"><b style="color:${x.pTit >= 15 ? '#b45309' : '#475569'}">${fmt(x.pTit)}</b></td>
              <td class="c"><b style="color:${x.pG4 >= 40 ? '#15803d' : '#475569'}">${fmt(x.pG4)}</b></td>
              <td class="c"><b style="color:${x.pZ4 >= 30 ? '#dc2626' : '#475569'}">${fmt(x.pZ4)}</b></td>
            </tr>`).join('')}
          </tbody>
        </table>
      </div>
    </section>`;
  }

  function injetarProbabilidades() {
    if (typeof S === 'undefined' || !S || typeof tela === 'undefined' || tela !== 'comp') return;
    if (typeof ui === 'undefined' || (ui.comp && ui.comp !== 'liga')) return;
    if (ui.compSub && ui.compSub !== 'base') return;
    const area = document.querySelector('.fm-content') || document.querySelector('main') || document.getElementById('app');
    if (!area || area.querySelector('.fv-prob-card')) return;
    const div = ui.divTabela === 'B' ? 'B' : 'A';
    const html = cardProbabilidadesHTML(div);
    if (html) area.insertAdjacentHTML('beforeend', html);
  }

  if (typeof render === 'function') {
    const _r = render;
    window.render = render = function () {
      const out = _r.apply(this, arguments);
      try { injetarProbabilidades(); } catch (e) {}
      return out;
    };
  }

  window.FOOTVR_PROB = { calcular: calcularProbabilidades };
})();
