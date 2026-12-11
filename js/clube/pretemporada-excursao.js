/* =====================================================================
   FootVR · v6.8 · EXCURSÃO DE PRÉ-TEMPORADA (01/01 A 14/01)
   ---------------------------------------------------------------------
   Onde fica: Jogos › Calendário (e topo do Início durante janeiro)
   Utilidade real no jogo:
   - Aproveita o início do ano em 01/01 para escolher o planejamento da
     pré-temporada (1x por temporada):
     1) Treino Fechado no CT: +10 energia, +6 moral e +1 OVR em 2 jovens.
     2) Excursão EUA (Florida Series): 2 amistosos internacionais,
        +R$ 8,0 mi no caixa e +180 mil seguidores (−8 energia).
     3) Torneio de Verão Internacional: 2 jogos de peso, +R$ 12,0 mi
        no caixa e +300 mil seguidores (−12 energia).
   ===================================================================== */
(function () {
  'use strict';

  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const R = v => (typeof dinheiro === 'function' ? dinheiro(Math.round(v)) : 'R$ ' + Math.round(v));

  function estadoPre() {
    if (!S.preTempExc) S.preTempExc = {};
    return S.preTempExc;
  }

  function escolherPlano(plano) {
    const m = typeof meu === 'function' ? meu() : null;
    if (!m) return;
    const st = estadoPre(), temp = S.temporada || 1;
    if (st[temp]) {
      if (typeof aviso === 'function') aviso('Você já executou o plano de pré-temporada deste ano.');
      return;
    }

    if (plano === 'ct') {
      (m.players || []).forEach(p => {
        p.energy = Math.min(100, (p.energy || 85) + 10);
        p.morale = Math.min(100, (p.morale || 70) + 6);
      });
      const jovens = (m.players || []).filter(p => p.age <= 22).sort((a, b) => (b.pot || b.ovr) - (a.pot || a.ovr)).slice(0, 2);
      jovens.forEach(j => { j.ovr = Math.min(j.pot || 88, j.ovr + 1); });
      const resumo = `🏋️ Treino Fechado no CT concluído: elenco com +10 energia, +6 moral${jovens.length ? ` e +1 OVR para ${jovens.map(j => j.name).join(' e ')}` : ''}.`;
      st[temp] = { plano, resumo, jogos: [] };
      if (typeof inbox === 'function') inbox('tre', '🏋️ Pré-temporada no CT concluída', resumo);
      if (typeof aviso === 'function') aviso(resumo);
    } else {
      const ehEuro = plano === 'euro';
      const receita = ehEuro ? 12000 : 8000;
      const segs = ehEuro ? 300000 : 180000;
      const cans = ehEuro ? 12 : 8;
      const rivais = ehEuro
        ? ['Benfica', 'Sevilla', 'Porto', 'Boca Juniors', 'Sporting']
        : ['Inter Miami', 'LA Galaxy', 'Orlando City', 'Chivas', 'Monterrey'];
      const j1 = rivais[Math.floor(Math.random() * 2)];
      const j2 = rivais[2 + Math.floor(Math.random() * 3)];
      const g1a = 1 + Math.floor(Math.random() * 3), g1b = Math.floor(Math.random() * 3);
      const g2a = 1 + Math.floor(Math.random() * 3), g2b = Math.floor(Math.random() * 3);

      m.caixa += receita;
      if (!S.extrato) S.extrato = [];
      S.extrato.unshift({ temp, dia: S.dia, desc: ehEuro ? 'Torneio de Verão Internacional (cota)' : 'Excursão EUA · Florida Series (cota)', v: receita });
      (m.players || []).forEach(p => {
        p.energy = Math.max(55, (p.energy || 90) - cans);
        p.morale = Math.min(100, (p.morale || 70) + 4);
      });
      if (S.seguidores && typeof S.seguidores[m.id] === 'number') S.seguidores[m.id] += segs;

      const jogos = [`${m.short} ${g1a} × ${g1b} ${j1}`, `${m.short} ${g2a} × ${g2b} ${j2}`];
      const resumo = `✈️ ${ehEuro ? 'Torneio de Verão' : 'Excursão EUA'} concluída! Jogos: ${jogos.join(' · ')} | +${R(receita)} no caixa e +${(segs / 1000).toFixed(0)} mil seguidores.`;
      st[temp] = { plano, resumo, jogos };
      if (typeof inbox === 'function') inbox('res', `✈️ ${ehEuro ? 'Torneio de Verão' : 'Excursão EUA'} encerrada`, resumo);
      if (typeof aviso === 'function') aviso(resumo);
    }

    if (typeof salvar === 'function') salvar();
    if (typeof render === 'function') render();
  }

  function cardPreTemporadaHTML() {
    const m = typeof meu === 'function' ? meu() : null;
    if (!m || !S.calendario) return '';
    const d = S.calendario[S.dia];
    const ehPre = d && d.tipo === 'pre';
    const st = estadoPre(), feito = st[S.temporada || 1];
    // Em Calendário sempre mostra se for janeiro ou se ainda não escolheu; no Início mostra só durante a pré-temporada
    if (tela === 'hub' && (!ehPre || feito)) return '';
    if (tela === 'calendario' && !ehPre && !feito && S.dia > 6) return '';

    return `<section class="card fv-pre-card" style="margin:0 0 14px;border:1.5px solid #cbd5e1;border-radius:14px;padding:16px">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:8px">
        <h3 style="margin:0;font-size:1rem">✈️ Planejamento da Pré-Temporada ${typeof anoTemp === 'function' ? anoTemp() : 2026} (01/01 a 14/01)</h3>
        <span style="font-size:.72rem;font-weight:800;padding:3px 9px;border-radius:999px;background:${feito ? '#dcfce7;color:#15803d' : '#dbeafe;color:#1d4ed8'}">${feito ? '✓ Concluído' : 'Escolha 1 plano'}</span>
      </div>
      <p style="margin:0 0 12px;font-size:.79rem;color:#64748b"><b>Para que serve:</b> decida como usar os dias de janeiro antes do Estadual — focar em treino físico/evolução de jovens ou fazer excursão internacional para faturar alto no caixa e ganhar seguidores.</p>
      ${feito ? `<div style="background:#f0fdf4;border:1px solid #bbf7d0;border-radius:10px;padding:10px 14px;font-size:.82rem;color:#166534;font-weight:700">${esc(feito.resumo)}</div>` : `
        <div class="fv-pre-grid">
          <div class="fv-pre-op">
            <b>🏋️ Treino Fechado no CT</b>
            <small>Zero viagem · Foco físico e base</small>
            <ul><li>+10 energia e +6 moral no elenco</li><li>+1 OVR imediato em 2 jovens (≤22a)</li><li>Receita extra: R$ 0</li></ul>
            <button type="button" class="btn peq" onclick="window.FOOTVR_PRE.escolher('ct')">Escolher CT</button>
          </div>
          <div class="fv-pre-op">
            <b>🇺🇸 Excursão EUA (Florida)</b>
            <small>2 amistosos internacionais</small>
            <ul><li><b>+R$ 8,0 mi</b> no caixa imediato</li><li>+180 mil seguidores globais</li><li>Desgaste leve (−8 energia)</li></ul>
            <button type="button" class="btn peq cta" onclick="window.FOOTVR_PRE.escolher('eua')">Viajar pros EUA</button>
          </div>
          <div class="fv-pre-op">
            <b>🌍 Torneio de Verão Elite</b>
            <small>2 jogos contra gigantes de fora</small>
            <ul><li><b>+R$ 12,0 mi</b> no caixa imediato</li><li>+300 mil seguidores globais</li><li>Desgaste médio (−12 energia)</li></ul>
            <button type="button" class="btn peq cta" onclick="window.FOOTVR_PRE.escolher('euro')">Disputar Torneio</button>
          </div>
        </div>`}
    </section>`;
  }

  function injetarPre() {
    if (typeof S === 'undefined' || !S || typeof tela === 'undefined') return;
    if (tela !== 'calendario' && tela !== 'hub') return;
    const area = document.querySelector('.fm-content') || document.querySelector('main') || document.getElementById('app');
    if (!area || area.querySelector('.fv-pre-card')) return;
    const html = cardPreTemporadaHTML();
    if (!html) return;
    const alvo = area.querySelector('.fv8-card') || area.querySelector('.card');
    if (alvo) alvo.insertAdjacentHTML('beforebegin', html);
  }

  if (typeof render === 'function') {
    const _r = render;
    window.render = render = function () {
      const out = _r.apply(this, arguments);
      try { injetarPre(); } catch (e) {}
      return out;
    };
  }

  const css = document.createElement('style');
  css.textContent = `
    .fv-pre-grid{display:grid !important;grid-template-columns:repeat(3,minmax(0,1fr)) !important;gap:10px !important}
    .fv-pre-op{background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:12px;display:flex !important;flex-direction:column !important;gap:4px}
    .fv-pre-op b{font-size:.88rem;color:#0f172a}.fv-pre-op small{font-size:.74rem;color:#64748b}
    .fv-pre-op ul{margin:6px 0 8px;padding-left:16px;font-size:.76rem;color:#334155;line-height:1.45}
    .fv-pre-op button{margin-top:auto}
    @media(max-width:820px){.fv-pre-grid{grid-template-columns:1fr !important}}
  `;
  document.head.appendChild(css);

  window.FOOTVR_PRE = { escolher: escolherPlano };
})();
