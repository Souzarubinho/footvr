/* =====================================================================
   FootVR · v6.5 · SAÚDE FINANCEIRA, RISCO DE DEMISSÃO E EMPRÉSTIMO BANCÁRIO
   ---------------------------------------------------------------------
   - Caixa em dia (>= 0): gestão aprovada e estabilidade no cargo.
   - Caixa negativo (< 0): pressão da diretoria cresce a cada rodada;
     após avisos e ultimato (5 rodadas seguidas no vermelho), o técnico
     pode ser demitido por crise financeira.
   - Empréstimo bancário: permite captar recursos imediatos para quitar
     o saldo negativo e evitar a demissão, pagando em parcelas por rodada
     (com opção de quitação antecipada).
   ===================================================================== */
(function () {
  'use strict';

  const R = v => (typeof dinheiro === 'function' ? dinheiro(Math.round(v)) : 'R$ ' + Math.round(v));
  const OFERTAS_EMP = [
    { id: 'curto', nome: 'Crédito Emergencial', valor: 15000, juros: 0.12, parcelas: 15, desc: 'Alívio rápido para cobrir caixa negativo imediato.' },
    { id: 'medio', nome: 'Empréstimo Estrutural', valor: 35000, juros: 0.15, parcelas: 25, desc: 'Equilibra o fluxo de caixa e segura a folha salarial.' },
    { id: 'alto',  nome: 'Linha Bancária Master', valor: 70000, juros: 0.18, parcelas: 35, desc: 'Grande aporte para sair de crises pesadas ou investir.' }
  ];

  function garantirFin() {
    if (!S) return;
    if (!Array.isArray(S.emprestimosBancarios)) S.emprestimosBancarios = [];
    if (typeof S.rodadasNegativo !== 'number') S.rodadasNegativo = 0;
  }

  function contratarEmprestimo(id) {
    garantirFin();
    const m = typeof meu === 'function' ? meu() : null;
    if (!m) return;
    const of = OFERTAS_EMP.find(o => o.id === id);
    if (!of) return;
    if (S.emprestimosBancarios.length >= 2) {
      if (typeof aviso === 'function') aviso('Limite atingido: você já possui 2 empréstimos ativos. Quite um antes de contratar outro.');
      return;
    }
    const totalPagar = Math.round(of.valor * (1 + of.juros));
    const parcela = Math.ceil(totalPagar / of.parcelas);
    S.emprestimosBancarios.push({
      uid: 'emp_' + Date.now() + '_' + Math.floor(Math.random() * 999),
      nome: of.nome,
      valorOriginal: of.valor,
      totalPagar,
      restante: totalPagar,
      parcela,
      parcelasRestantes: of.parcelas,
      jurosPct: Math.round(of.juros * 100)
    });
    m.caixa += of.valor;
    if (!S.extrato) S.extrato = [];
    S.extrato.unshift({ temp: S.temporada, dia: S.dia, desc: `Empréstimo bancário (${of.nome})`, v: of.valor });
    if (m.caixa >= 0) S.rodadasNegativo = 0;
    if (typeof inbox === 'function') {
      inbox('dir', `🏦 Empréstimo aprovado: ${R(of.valor)}`, `O banco liberou ${R(of.valor)} (${of.nome}) no caixa do ${m.name}. Serão descontadas ${of.parcelas} parcelas de ${R(parcela)} por rodada (juros de ${Math.round(of.juros * 100)}%).`);
    }
    if (typeof aviso === 'function') aviso(`🏦 ${R(of.valor)} creditados no caixa! Parcela: ${R(parcela)}/rodada.`);
    if (typeof salvar === 'function') salvar();
    if (typeof render === 'function') render();
  }

  function quitarEmprestimo(uid) {
    garantirFin();
    const m = typeof meu === 'function' ? meu() : null;
    if (!m) return;
    const idx = S.emprestimosBancarios.findIndex(e => e.uid === uid);
    if (idx < 0) return;
    const emp = S.emprestimosBancarios[idx];
    if (m.caixa < emp.restante) {
      if (typeof aviso === 'function') aviso(`Caixa insuficiente para quitar ${R(emp.restante)}.`);
      return;
    }
    m.caixa -= emp.restante;
    S.emprestimosBancarios.splice(idx, 1);
    if (!S.extrato) S.extrato = [];
    S.extrato.unshift({ temp: S.temporada, dia: S.dia, desc: `Quitação de empréstimo (${emp.nome})`, v: -emp.restante });
    if (typeof aviso === 'function') aviso(`✅ Empréstimo "${emp.nome}" quitado com sucesso!`);
    if (typeof salvar === 'function') salvar();
    if (typeof render === 'function') render();
  }

  function processarRodadaFinanceira() {
    if (!S || S.demitido) return;
    garantirFin();
    const m = typeof meu === 'function' ? meu() : null;
    if (!m) return;

    // 1. Cobrança das parcelas dos empréstimos ativos
    if (S.emprestimosBancarios.length) {
      S.emprestimosBancarios = S.emprestimosBancarios.filter(emp => {
        const pg = Math.min(emp.parcela, emp.restante);
        m.caixa -= pg;
        emp.restante -= pg;
        emp.parcelasRestantes = Math.max(0, emp.parcelasRestantes - 1);
        if (!S.extrato) S.extrato = [];
        S.extrato.unshift({ temp: S.temporada, dia: S.dia, desc: `Parcela empréstimo (${emp.nome})`, v: -pg });
        if (emp.restante <= 0 || emp.parcelasRestantes <= 0) {
          if (typeof inbox === 'function') inbox('dir', `✅ Empréstimo quitado: ${emp.nome}`, `Todas as parcelas do empréstimo "${emp.nome}" foram pagas.`);
          return false;
        }
        return true;
      });
    }

    // 2. Fiscalização do caixa pela diretoria (risco real de demissão se ficar no vermelho)
    if (m.caixa < 0) {
      S.rodadasNegativo++;
      const queda = m.caixa < -25000 ? -8 : m.caixa < -10000 ? -5 : -3;
      if (typeof ajustaClima === 'function') ajustaClima(0, queda);

      if (S.rodadasNegativo === 1 && typeof inbox === 'function') {
        inbox('dir', '⚠️ Alerta financeiro: caixa no vermelho', `O ${m.name} está com saldo negativo de ${R(m.caixa)}. A diretoria exige regularização rápida — venda atletas ou contrate um empréstimo bancário em Finanças para evitar risco de demissão.`);
      } else if (S.rodadasNegativo === 3 && typeof inbox === 'function') {
        inbox('dir', '🚨 Ultimato financeiro da diretoria', `Já são 3 rodadas seguidas com o caixa negativo (${R(m.caixa)}). Se a dívida não for quitada nas próximas 2 rodadas (via vendas ou empréstimo bancário), o conselho vai optar pela sua demissão.`);
      } else if (S.rodadasNegativo >= 5 || (m.caixa < -40000 && S.diretoria <= 15)) {
        S.demitido = { motivo: 'financas', temp: S.temporada };
        if (typeof noticia === 'function') noticia(`${m.name} demite o técnico ${S.tecnico || ''} após crise financeira e caixa negativo.`);
        if (typeof inbox === 'function') inbox('dir', '❌ Demissão por crise financeira', `Após ${S.rodadasNegativo} rodadas com o caixa no vermelho (${R(m.caixa)}), a diretoria decidiu encerrar seu contrato.`);
      }
    } else {
      if (S.rodadasNegativo > 0) S.rodadasNegativo = 0;
    }
  }

  function cardEmprestimoHTML() {
    garantirFin();
    const m = typeof meu === 'function' ? meu() : null;
    if (!m) return '';
    const neg = m.caixa < 0;
    const baixo = !neg && m.caixa < 10000;
    const riscoCor = neg ? '#dc2626' : baixo ? '#d97706' : '#16a34a';
    const riscoBg = neg ? '#fef2f2' : baixo ? '#fffbeb' : '#f0fdf4';
    const riscoBd = neg ? '#fecaca' : baixo ? '#fde68a' : '#bbf7d0';
    const riscoTitulo = neg
      ? `🚨 Caixa negativo (${R(m.caixa)}) · Risco alto de demissão (${S.rodadasNegativo}/5 rodadas no vermelho)`
      : baixo
        ? `⚠️ Atenção: caixa baixo (${R(m.caixa)}) — evite entrar no vermelho`
        : `✅ Caixa em dia (${R(m.caixa)}) — gestão financeira aprovada pela diretoria`;
    const riscoDesc = neg
      ? 'Se o clube permanecer 5 rodadas seguidas no vermelho, a diretoria pode demitir você. Contrate um empréstimo abaixo ou venda atletas para quitar o saldo negativo imediatamente.'
      : 'Manter o caixa positivo garante tranquilidade no cargo. Se o saldo ficar negativo, você pode recorrer a um empréstimo bancário para quitar as contas.';

    const ativos = S.emprestimosBancarios || [];
    const totalDivida = ativos.reduce((s, e) => s + e.restante, 0);
    const parcelaTotal = ativos.reduce((s, e) => s + e.parcela, 0);

    return `<section class="card" style="margin-top:16px">
      <div class="card-tit" style="flex-wrap:wrap;gap:8px">
        <h2 style="margin:0">🏦 Saúde Financeira & Empréstimo Bancário</h2>
        ${ativos.length ? `<span class="pill neg">Dívida ativa: ${R(totalDivida)} (${R(parcelaTotal)}/rodada)</span>` : '<span class="pill" style="background:#dcfce7;color:#15803d">Sem dívidas bancárias</span>'}
      </div>
      <div style="background:${riscoBg};border:1.5px solid ${riscoBd};border-radius:12px;padding:12px 16px;margin-bottom:14px;color:${riscoCor}">
        <strong style="display:block;font-size:.92rem;margin-bottom:3px">${riscoTitulo}</strong>
        <span style="font-size:.81rem;color:#334155">${riscoDesc}</span>
      </div>
      ${ativos.length ? `<div style="margin-bottom:14px">
        <b style="display:block;font-size:.82rem;text-transform:uppercase;color:var(--tx3);margin-bottom:8px">Empréstimos ativos (${ativos.length}/2)</b>
        <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:10px">
          ${ativos.map(e => `<div style="background:var(--sf2);border:1px solid var(--bd);border-radius:10px;padding:12px;display:flex;justify-content:space-between;align-items:center;gap:10px">
            <div>
              <b style="display:block;font-size:.88rem">${e.nome}</b>
              <span style="font-size:.76rem;color:var(--tx3)">Restam ${R(e.restante)} · ${e.parcelasRestantes}x de ${R(e.parcela)}</span>
            </div>
            <button type="button" class="btn peq" data-emp-quitar="${e.uid}" ${m.caixa < e.restante ? 'disabled title="Caixa insuficiente"' : ''}>Quitar</button>
          </div>`).join('')}
        </div>
      </div>` : ''}
      <div class="fv-emp-grid">
        ${OFERTAS_EMP.map(o => {
          const tot = Math.round(o.valor * (1 + o.juros));
          const parc = Math.ceil(tot / o.parcelas);
          const bloqueado = ativos.length >= 2;
          return `<div class="fv-emp-card">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:4px">
              <b style="font-size:.82rem">${o.nome}</b>
              <span style="font-size:.68rem;font-weight:800;color:#b45309;background:#fef3c7;padding:1px 6px;border-radius:999px;white-space:nowrap">+${Math.round(o.juros * 100)}%</span>
            </div>
            <div style="font-size:1.08rem;font-weight:900;color:#16a34a">${R(o.valor)}</div>
            <div style="font-size:.72rem;color:var(--tx2)"><b>${o.parcelas}x ${R(parc)}</b> · total ${R(tot)}</div>
            <button type="button" class="btn ${neg ? 'cta' : ''} peq" data-emp-pegar="${o.id}" ${bloqueado ? 'disabled' : ''} style="margin-top:4px;padding:5px 8px;font-size:.75rem;width:100%">
              ${bloqueado ? 'Limite (2/2)' : 'Contratar'}
            </button>
          </div>`;
        }).join('')}
      </div>
      <style>
        .fv-emp-grid{display:grid !important;grid-template-columns:repeat(3,minmax(0,1fr)) !important;gap:10px !important;width:100% !important}
        .fv-emp-card{background:var(--sf2,#f8fafc);border:1px solid var(--bd,#e2e8f0);border-radius:10px;padding:10px 12px;display:flex !important;flex-direction:column !important;gap:4px;min-width:0}
        @media (max-width:720px){.fv-emp-grid{grid-template-columns:1fr !important}}
      </style>
    </section>`;
  }

  // Hook em telaFinancas para inserir o painel de Saúde Financeira & Empréstimo Bancário (substituindo o bloco antigo se existir)
  if (typeof telaFinancas === 'function') {
    const _tf = telaFinancas;
    window.telaFinancas = telaFinancas = function () {
      let h = _tf.apply(this, arguments);
      try {
        if (typeof ui !== 'undefined' && (!ui.abaFinancas || ui.abaFinancas === 'financas') && typeof h === 'string') {
          // Remove eventual card antigo duplicado de Empréstimo Bancário do app.js
          const idxAntigo = h.indexOf('<span>🏦</span> Empréstimo Bancário');
          if (idxAntigo > 0) {
            const iniSec = h.lastIndexOf('<section', idxAntigo);
            const fimSec = h.indexOf('</section>', idxAntigo);
            if (iniSec >= 0 && fimSec > iniSec) h = h.slice(0, iniSec) + h.slice(fimSec + 10);
          }
          const alvo = '<section class="card" style="margin-top:16px">';
          const i = h.indexOf(alvo);
          if (i >= 0) return h.slice(0, i) + cardEmprestimoHTML() + h.slice(i);
          return h + cardEmprestimoHTML();
        }
      } catch (e) {}
      return h;
    };
  }

  // Hook em telaDemitido para mensagem específica de demissão por finanças
  if (typeof telaDemitido === 'function') {
    const _td = telaDemitido;
    window.telaDemitido = telaDemitido = function () {
      let h = _td.apply(this, arguments);
      try {
        if (S && S.demitido && S.demitido.motivo === 'financas' && typeof h === 'string') {
          h = h.replace('Você foi demitido', 'Demitido por Crise Financeira');
        }
      } catch (e) {}
      return h;
    };
  }

  // Hook em fimDoDia para cobrar parcelas e fiscalizar caixa negativo
  if (typeof fimDoDia === 'function') {
    const _fd = fimDoDia;
    window.fimDoDia = fimDoDia = function () {
      const r = _fd.apply(this, arguments);
      try { processarRodadaFinanceira(); } catch (e) {}
      return r;
    };
  }

  document.addEventListener('click', e => {
    const b1 = e.target.closest && e.target.closest('[data-emp-pegar]');
    if (b1) { e.preventDefault(); e.stopPropagation(); contratarEmprestimo(b1.dataset.empPegar); return; }
    const b2 = e.target.closest && e.target.closest('[data-emp-quitar]');
    if (b2) { e.preventDefault(); e.stopPropagation(); quitarEmprestimo(b2.dataset.empQuitar); return; }
  }, true);

  window.FOOTVR_FINANCAS_EMP = { contratarEmprestimo, quitarEmprestimo, processarRodadaFinanceira };
})();
