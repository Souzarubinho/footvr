/* =====================================================================
   FootVR · v6.8 · STJD / TRIBUNAL DESPORTIVO (EFEITO SUSPENSIVO & DEFESA)
   ---------------------------------------------------------------------
   Onde fica: Clube › Diretoria (bloco "⚖️ Departamento Jurídico & STJD")
   Utilidade real no jogo:
   1. Efeito Suspensivo: quando algum jogador do seu elenco estiver
      suspenso, você pode acionar o jurídico (R$ 400 mil) para tentar
      liberar o atleta na hora para a próxima partida (~65% de chance).
   2. Processos Disciplinares: julgamentos reais de sinalizadores, atraso
      ou reclamação de arbitragem — escolha pagar acordo ou recorrer no
      Pleno do STJD para tentar absolvição total.
   ===================================================================== */
(function () {
  'use strict';

  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const R = v => (typeof dinheiro === 'function' ? dinheiro(Math.round(v)) : 'R$ ' + Math.round(v));

  function estadoStjd() {
    if (!S.stjd || S.stjd.v !== 1) S.stjd = { v: 1, processos: [], recursosDia: {}, hist: [] };
    return S.stjd;
  }

  const CASOS_POOL = [
    { tit: 'Sinalizadores na arquibancada', desc: 'A súmula registrou sinalizadores acesos pela torcida. Risco de multa de R$ 600 mil.', multa: 600, acordo: 250 },
    { tit: 'Atraso no retorno do intervalo', desc: 'A equipe demorou 3 minutos a mais para voltar ao gramado. Multa prevista de R$ 400 mil.', multa: 400, acordo: 180 },
    { tit: 'Reclamação ríspida contra a arbitragem', desc: 'A procuradoria denunciou declarações da comissão técnica após a última rodada.', multa: 500, acordo: 200 }
  ];

  function pedirEfeitoSuspensivo(pid) {
    const m = typeof meu === 'function' ? meu() : null;
    if (!m) return;
    const p = (m.players || []).find(x => String(x.id) === String(pid));
    if (!p || !(p.susp > 0)) {
      if (typeof aviso === 'function') aviso('Este jogador não está suspenso no momento.');
      return;
    }
    const st = estadoStjd();
    const chave = `${S.temporada}:${S.dia}:${p.id}`;
    if (st.recursosDia[chave]) {
      if (typeof aviso === 'function') aviso(`O STJD já julgou o recurso de ${p.name} nesta rodada.`);
      return;
    }
    const custo = 400;
    if (m.caixa < custo) {
      if (typeof aviso === 'function') aviso(`Caixa insuficiente para honorários jurídicos (${R(custo)}).`);
      return;
    }
    m.caixa -= custo;
    st.recursosDia[chave] = 1;
    if (!S.extrato) S.extrato = [];
    S.extrato.unshift({ temp: S.temporada, dia: S.dia, desc: `STJD: Efeito suspensivo (${p.name})`, v: -custo });

    const deferido = Math.random() < 0.65;
    if (deferido) {
      p.susp = 0;
      p.morale = Math.min(100, (p.morale || 70) + 4);
      st.hist.unshift({ dia: S.dia, txt: `✅ Deferido: ${p.name} liberado via efeito suspensivo!` });
      if (typeof inbox === 'function') inbox('dir', `⚖️ STJD libera ${p.name} por efeito suspensivo!`, `O jurídico do ${m.name} conseguiu o efeito suspensivo no STJD. ${p.name} está liberado para atuar na próxima partida!`);
      if (typeof aviso === 'function') aviso(`✅ STJD deferiu o efeito suspensivo! ${p.name} está liberado para jogar!`);
    } else {
      st.hist.unshift({ dia: S.dia, txt: `❌ Indeferido: suspensão de ${p.name} mantida.` });
      if (typeof aviso === 'function') aviso(`❌ O STJD negou o efeito suspensivo. ${p.name} cumpre suspensão.`);
    }
    st.hist = st.hist.slice(0, 8);
    if (typeof salvar === 'function') salvar();
    if (typeof render === 'function') render();
  }

  function custoMultaExpulsao(p) {
    return Math.max(250, Math.round(((p && p.sal) || 150) * 1.8));
  }

  function pagarMultaExpulsao(pid) {
    const m = typeof meu === 'function' ? meu() : null;
    if (!m) return;
    const p = (m.players || []).find(x => String(x.id) === String(pid));
    if (!p || !(p.susp > 0)) {
      if (typeof aviso === 'function') aviso('Este jogador não está suspenso no momento.');
      return;
    }
    const custo = custoMultaExpulsao(p);
    if (m.caixa < custo) {
      if (typeof aviso === 'function') aviso(`Caixa insuficiente para pagar a multa (${R(custo)}).`);
      return;
    }
    m.caixa -= custo;
    p.susp = 0;
    p.morale = Math.min(100, (p.morale || 70) + 3);
    if (!S.extrato) S.extrato = [];
    S.extrato.unshift({ temp: S.temporada, dia: S.dia, desc: `STJD: Multa por expulsão (${p.name})`, v: -custo });
    const st = estadoStjd();
    st.hist.unshift({ dia: S.dia, txt: `💰 Multa paga (${R(custo)}): ${p.name} liberado imediatamente!` });
    st.hist = st.hist.slice(0, 8);
    if (typeof inbox === 'function') inbox('dir', `💰 Multa paga: ${p.name} liberado para jogar`, `O ${m.name} pagou a multa disciplinar de ${R(custo)} ao STJD para converter a suspensão de ${p.name}. O atleta já está liberado para a próxima partida.`);
    if (typeof aviso === 'function') aviso(`💰 Multa de ${R(custo)} paga! ${p.name} está liberado da suspensão.`);
    if (typeof salvar === 'function') salvar();
    if (typeof render === 'function') render();
  }

  function julgarProcesso(uid, modo) {
    const m = typeof meu === 'function' ? meu() : null;
    if (!m) return;
    const st = estadoStjd();
    const idx = st.processos.findIndex(x => x.uid === uid);
    if (idx < 0) return;
    const proc = st.processos[idx];
    st.processos.splice(idx, 1);

    if (modo === 'acordo') {
      m.caixa -= proc.acordo;
      if (!S.extrato) S.extrato = [];
      S.extrato.unshift({ temp: S.temporada, dia: S.dia, desc: `STJD: Transação disciplinar (${proc.tit})`, v: -proc.acordo });
      st.hist.unshift({ dia: S.dia, txt: `🤝 Acordo fechado em "${proc.tit}" (${R(proc.acordo)}).` });
      if (typeof aviso === 'function') aviso(`🤝 Acordo aceito no STJD: multa reduzida para ${R(proc.acordo)}.`);
    } else {
      const absolvido = Math.random() < 0.55;
      if (absolvido) {
        st.hist.unshift({ dia: S.dia, txt: `✅ Absolvido no Pleno do STJD em "${proc.tit}" (R$ 0)!` });
        if (typeof aviso === 'function') aviso(`✅ Vitória no Pleno! O ${m.name} foi absolvido sem multa.`);
      } else {
        m.caixa -= proc.multa;
        if (!S.extrato) S.extrato = [];
        S.extrato.unshift({ temp: S.temporada, dia: S.dia, desc: `STJD: Multa aplicada (${proc.tit})`, v: -proc.multa });
        st.hist.unshift({ dia: S.dia, txt: `❌ Recurso negado em "${proc.tit}": multa de ${R(proc.multa)}.` });
        if (typeof aviso === 'function') aviso(`❌ Recurso negado no STJD. Multa integral de ${R(proc.multa)} aplicada.`);
      }
    }
    st.hist = st.hist.slice(0, 8);
    if (typeof salvar === 'function') salvar();
    if (typeof render === 'function') render();
  }

  // Gera eventualmente um processo disciplinar realista após rodadas
  if (typeof fimDoDia === 'function') {
    const _fd = fimDoDia;
    window.fimDoDia = fimDoDia = function () {
      const out = _fd.apply(this, arguments);
      try {
        const st = estadoStjd();
        if (S && S.dia > 5 && st.processos.length === 0 && Math.random() < 0.14) {
          const base = CASOS_POOL[Math.floor(Math.random() * CASOS_POOL.length)];
          const p = Object.assign({ uid: 'stjd_' + Date.now() }, base);
          st.processos.push(p);
          if (typeof inbox === 'function') inbox('dir', `⚖️ Intimação do STJD: ${p.tit}`, `${p.desc} Acesse Clube › Diretoria (bloco STJD) para fechar acordo ou recorrer no Pleno.`);
        }
      } catch (e) {}
      return out;
    };
  }

  function blocoStjdHTML() {
    const m = typeof meu === 'function' ? meu() : null;
    if (!m) return '';
    const st = estadoStjd();
    const suspensos = (m.players || []).filter(p => p.susp > 0);

    return `<section class="fv-adm-panel fv-stjd-card">
      <div class="fv-adm-ph"><h3>⚖️ Departamento Jurídico & STJD</h3><span>${suspensos.length + st.processos.length} pendência${suspensos.length + st.processos.length === 1 ? '' : 's'}</span></div>
      <p style="margin:0 0 12px;font-size:.78rem;color:#64748b;line-height:1.4"><b>Para que serve:</b> peça <b>efeito suspensivo</b> para liberar jogadores suspensos antes de clássicos/finais (R$ 400 mil · 65% de chance real) e defenda o clube em denúncias disciplinares do STJD.</p>

      <div class="fv-stjd-grid">
        <div>
          <b style="display:block;font-size:.76rem;text-transform:uppercase;color:#334155;margin-bottom:6px">🟥 Jogadores Suspensos (${suspensos.length})</b>
          ${suspensos.length ? `<div style="display:flex;flex-direction:column;gap:6px">${suspensos.map(p => `
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;background:#fef2f2;border:1px solid #fecaca;border-radius:10px;padding:8px 10px;font-size:.8rem">
              <span><b>${esc(p.name)}</b> (${esc(p.pos)} · ${p.susp} jogo${p.susp > 1 ? 's' : ''})</span>
              <div style="display:flex;gap:6px;flex-wrap:wrap">
                <button type="button" class="btn peq" onclick="window.FOOTVR_STJD.suspensivo('${esc(p.id)}')">⚖️ Recurso (65%) · R$ 400 mil</button>
                <button type="button" class="btn peq cta" onclick="window.FOOTVR_STJD.pagarMulta('${esc(p.id)}')">💰 Pagar Multa · ${R(custoMultaExpulsao(p))}</button>
              </div>
            </div>`).join('')}</div>`
            : '<div style="background:#f8fafc;border:1px dashed #cbd5e1;border-radius:10px;padding:10px;font-size:.78rem;color:#64748b">Nenhum jogador suspenso no momento. Quando houver expulsão ou 3º amarelo, o recurso aparece aqui.</div>'}
        </div>

        <div>
          <b style="display:block;font-size:.76rem;text-transform:uppercase;color:#334155;margin-bottom:6px">📜 Denúncias & Processos (${st.processos.length})</b>
          ${st.processos.length ? `<div style="display:flex;flex-direction:column;gap:8px">${st.processos.map(pr => `
            <div style="background:#fffbeb;border:1px solid #fde68a;border-radius:10px;padding:10px">
              <b style="font-size:.82rem;color:#92400e;display:block">${esc(pr.tit)}</b>
              <span style="font-size:.75rem;color:#475569;display:block;margin:2px 0 8px">${esc(pr.desc)}</span>
              <div style="display:flex;gap:6px;flex-wrap:wrap">
                <button type="button" class="btn peq" onclick="window.FOOTVR_STJD.julgar('${pr.uid}','acordo')">🤝 Acordo (${R(pr.acordo)})</button>
                <button type="button" class="btn peq cta" onclick="window.FOOTVR_STJD.julgar('${pr.uid}','pleno')">⚖️ Recorrer no Pleno (55% absolvição)</button>
              </div>
            </div>`).join('')}</div>`
            : '<div style="background:#f8fafc;border:1px dashed #cbd5e1;border-radius:10px;padding:10px;font-size:.78rem;color:#64748b">Nenhuma denúncia ativa no STJD.</div>'}
        </div>
      </div>

      ${st.hist.length ? `<div style="margin-top:10px;padding-top:8px;border-top:1px dashed #e2e8f0;font-size:.74rem;color:#475569"><b>Últimas decisões:</b> ${st.hist.slice(0, 3).map(h => esc(h.txt)).join(' · ')}</div>` : ''}
    </section>`;
  }

  function injetarStjd() {
    if (typeof tela === 'undefined' || tela !== 'diretoria') return;
    const wrap = document.querySelector('.fv-adm-wrap');
    if (!wrap || wrap.querySelector('.fv-stjd-card')) return;
    wrap.insertAdjacentHTML('beforeend', blocoStjdHTML());
  }

  if (typeof render === 'function') {
    const _r = render;
    window.render = render = function () {
      const out = _r.apply(this, arguments);
      try { injetarStjd(); } catch (e) {}
      return out;
    };
  }

  const css = document.createElement('style');
  css.textContent = `.fv-stjd-grid{display:grid !important;grid-template-columns:repeat(2,minmax(0,1fr)) !important;gap:12px !important}@media(max-width:860px){.fv-stjd-grid{grid-template-columns:1fr !important}}`;
  document.head.appendChild(css);

  window.FOOTVR_STJD = { suspensivo: pedirEfeitoSuspensivo, pagarMulta: pagarMultaExpulsao, custoMulta: custoMultaExpulsao, julgar: julgarProcesso };
})();
