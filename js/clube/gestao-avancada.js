/* =====================================================================
   FootVR · v7.2 · GESTÃO AVANÇADA DE ELENCO, DM & MERCADO
   ---------------------------------------------------------------------
   1. 💉 Jogar no Sacrifício (Infiltração Médica no DM):
      - Onde fica: Departamento Médico (DM) — botão em cada lesionado.
      - Efeito real: libera atleta lesionado para o próximo jogo com
        −4,5 de forma em campo, +4 moral e risco real (30%–45%) de
        agravar a lesão após a partida.
   2. 🩺 Exame Médico na Contratação:
      - Onde fica: automático na hora de assinar com qualquer reforço.
      - Efeito real: 3 exames clínicos; se detectar alerta médico, você
        pode renegociar com −20% de desconto, assinar assumindo o risco
        ou vetar no DM sem pagar nada.
   3. 🏨 Regime de Concentração Pré-Jogo:
      - Onde fica: Início (Hub), no painel pré-jogo.
      - Efeito real: Folga em Casa (+moral/+energia, risco de noitada),
        Hotel Padrão (+forma/+energia seguro) ou Regime Fechado
        (+2,4 forma coletiva; sem perda de moral em decisões/clássicos).
   4. 💰 % de Revenda Futura (Mais-Valia) — Pagamento Real:
      - Onde fica: grava automaticamente toda venda com % de venda futura
        da Mesa de Negociação e exibe carteira ativa em Finanças.
      - Efeito real: quando o ex-jogador é revendido, a % cai no caixa!
   ===================================================================== */
(function () {
  'use strict';

  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const R = v => (typeof dinheiro === 'function' ? dinheiro(Math.round(v)) : 'R$ ' + Math.round(v));
  const cl = (v, a, b) => Math.max(a, Math.min(b, v));
  const chaveDia = () => `${(S && S.temporada) || 1}-${(S && S.dia) || 0}`;

  function proximoJogo() {
    try {
      if (!S || !S.calendario || !S.teams || typeof jogosDoDia !== 'function') return null;
      const d = S.calendario[S.dia];
      if (!d) return null;
      const j = jogosDoDia(d).find(x => x && (x.h === S.user || x.a === S.user));
      if (!j) return null;
      const casa = j.h === S.user;
      const opp = S.teams[casa ? j.a : j.h];
      if (!opp) return null;
      const ehDecisao = d.tipo === 'copa' || d.tipo === 'lib' || d.tipo === 'sula' || /final|semi|quartas|clássico|classico/i.test(String(d.fase || d.nome || ''));
      const m = typeof meu === 'function' ? meu() : null;
      const ehClassico = !!(m && m.rivais && m.rivais.includes(opp.id));
      return { j, d, casa, opp, ehDecisao: ehDecisao || ehClassico };
    } catch (e) { return null; }
  }

  /* =====================================================================
     1. 💉 JOGAR NO SACRIFÍCIO (INFILTRAÇÃO MÉDICA NO DM)
     ===================================================================== */
  function ativarSacrificio(pid) {
    const m = typeof meu === 'function' ? meu() : null;
    if (!m) return;
    const p = (m.players || []).find(x => String(x.id) === String(pid));
    if (!p || !(p.lesao > 0)) {
      if (typeof aviso === 'function') aviso('Este jogador não está lesionado no momento.');
      return;
    }
    const nivelMed = (S.infra && S.infra.med) || 1;
    const custo = nivelMed >= 4 ? 0 : 80;
    if (custo > 0 && m.caixa < custo) {
      if (typeof aviso === 'function') aviso(`Caixa insuficiente para infiltração médica (${R(custo)}).`);
      return;
    }
    if (custo > 0) {
      m.caixa -= custo;
      if (typeof lancar === 'function') lancar(`Infiltração médica (${p.name})`, -custo);
    }
    p.infiltracao = { ch: chaveDia(), lesaoOrig: p.lesao, ativo: true, jogou: false };
    p.lesao = 0;
    p.energy = Math.max(p.energy || 60, 68);
    p.morale = cl((p.morale || 70) + 4, 5, 100);
    if (typeof aviso === 'function') aviso(`💉 ${p.name} liberado no sacrifício para o próximo jogo! Já pode escalá-lo em Táticas.`);
    if (typeof noticia === 'function') noticia(`💉 SACRIFÍCIO: ${m.name} aplica infiltração em ${p.name} para tê-lo à disposição na próxima partida!`);
    if (typeof salvar === 'function') salvar();
    if (typeof render === 'function') render();
  }

  function cancelarSacrificio(pid) {
    const m = typeof meu === 'function' ? meu() : null;
    if (!m) return;
    const p = (m.players || []).find(x => String(x.id) === String(pid));
    if (!p || !p.infiltracao) return;
    p.lesao = p.infiltracao.lesaoOrig || 1;
    delete p.infiltracao;
    m.lineup = (m.lineup || []).map(id => String(id) === String(p.id) ? null : id);
    if (typeof aviso === 'function') aviso(`🏥 Infiltração cancelada: ${p.name} voltou para a fisioterapia (${p.lesao}j).`);
    if (typeof salvar === 'function') salvar();
    if (typeof render === 'function') render();
  }

  function injetarSacrificioDM() {
    if (typeof tela === 'undefined' || tela !== 'dm' || !S) return;
    const m = typeof meu === 'function' ? meu() : null;
    if (!m) return;
    const dm = document.querySelector('.fm-dm-screen');
    if (!dm) return;

    // 1. Banner de atletas atualmente liberados no sacrifício
    const infiltrados = (m.players || []).filter(p => p.infiltracao && p.infiltracao.ativo);
    const oldBanner = document.getElementById('fv-sacr-banner');
    if (oldBanner) oldBanner.remove();
    if (infiltrados.length) {
      const html = `<div id="fv-sacr-banner" class="fv-ga-banner">
        <div>
          <b>💉 Atleta(s) liberado(s) no Sacrifício para o próximo jogo:</b>
          <div class="fv-ga-chips">
            ${infiltrados.map(p => `<span class="fv-ga-chip">
              <b>${esc(p.name)}</b> (${esc(p.pos)} · OVR ${p.ovr}) · Lesão original: ${p.infiltracao.lesaoOrig}j · Em campo: −4,5 forma
              <button type="button" onclick="window.FOOTVR_GA.cancelarSacrificio('${esc(p.id)}')">Cancelar</button>
            </span>`).join('')}
          </div>
        </div>
      </div>`;
      const grid = dm.querySelector('.fm-dm-main-grid');
      if (grid) grid.insertAdjacentHTML('beforebegin', html);
    }

    // 2. Botões de infiltração na tabela de lesionados do DM
    const nivelMed = (S.infra && S.infra.med) || 1;
    const custoTxt = nivelMed >= 4 ? 'Grátis (DM Nv.4+)' : R(80);
    const riscoPct = nivelMed >= 4 ? 30 : 45;
    const lesionados = (m.players || []).filter(p => p.lesao > 0).sort((a, b) => b.lesao - a.lesao);
    const tabela = dm.querySelector('.fm-dm-main-grid .fm-card:first-child table tbody');
    if (tabela && lesionados.length && !tabela.dataset.fvSacr) {
      tabela.dataset.fvSacr = '1';
      const rows = tabela.querySelectorAll('tr');
      rows.forEach((tr, idx) => {
        const p = lesionados[idx];
        if (!p) return;
        const td = tr.lastElementChild;
        if (!td) return;
        const avisoGrave = p.lesao > 5 ? ' <small style="color:#dc2626;display:block">⚠️ Lesão longa: risco alto</small>' : '';
        td.innerHTML = `<div style="display:flex;flex-direction:column;gap:4px">
          <span>Fisioterapia intensiva e gelo</span>
          <button type="button" class="fv-sacr-btn" onclick="window.FOOTVR_GA.ativarSacrificio('${esc(p.id)}')" title="Libera para o próximo jogo com −4,5 de forma e ${riscoPct}% de chance de agravar">
            💉 Jogar no Sacrifício · ${custoTxt}
          </button>
          <small style="font-size:.69rem;color:#64748b">−4,5 forma em campo · ${riscoPct}% risco de agravar</small>${avisoGrave}
        </div>`;
      });
    }
  }

  /* =====================================================================
     2. 🩺 EXAME MÉDICO NA CONTRATAÇÃO
     ===================================================================== */
  function gerarExameMedico(p) {
    const nivelMed = (S.infra && S.infra.med) || 1;
    let chanceAlerta = 0.18;
    if (p.age >= 32) chanceAlerta += 0.14;
    else if (p.age >= 29) chanceAlerta += 0.06;
    if (p.lesao > 0) chanceAlerta += 0.45;
    if ((p.energy || 100) < 68) chanceAlerta += 0.10;
    if (nivelMed >= 4) chanceAlerta -= 0.04;
    chanceAlerta = cl(chanceAlerta, 0.10, 0.78);

    const temAlerta = Math.random() < chanceAlerta;
    const alertas = [
      { area: 'Joelho & Articulações', diag: 'Desgaste leve no menisco lateral direito', risco: 'Pode exigir controle de carga nas primeiras rodadas.' },
      { area: 'Muscular & Púbis', diag: 'Fibrose cicatricial recorrente na posterior da coxa', risco: 'Risco aumentado de estiramento em sequência pesada.' },
      { area: 'Muscular & Púbis', diag: 'Sobrecarga inicial na região do púbis', risco: 'DM recomenda desconto no passe ou trabalho preventivo.' },
      { area: 'Joelho & Articulações', diag: 'Frouxidão ligamentar antiga no tornozelo', risco: 'Atleta pode atuar, mas exige proteção no contrato.' }
    ];
    const det = temAlerta ? alertas[Math.floor(Math.random() * alertas.length)] : null;
    return {
      aprovado: !temAlerta,
      det,
      checks: [
        { nome: '❤️ Cardiológico & ECG', ok: true, txt: 'Batimentos e VO₂ dentro do padrão de elite' },
        { nome: '🦵 Joelho & Articulações', ok: !(det && det.area.startsWith('Joelho')), txt: det && det.area.startsWith('Joelho') ? det.diag : 'Estabilidade ligamentar e cartilagem íntegras' },
        { nome: '💪 Muscular & Púbis', ok: !(det && det.area.startsWith('Muscular')), txt: det && det.area.startsWith('Muscular') ? det.diag : 'Isocinético equilibrado, sem fibrose ativa' }
      ]
    };
  }

  function fecharExameModal() {
    const el = document.getElementById('fv-exame-modal');
    if (el) el.remove();
  }

  function abrirExameModal(pendente) {
    fecharExameModal();
    const { neg, p, sal, anos, papel, res } = pendente;
    const m = typeof meu === 'function' ? meu() : null;
    const de = neg.tid >= 0 && S.teams ? S.teams[neg.tid] : null;
    const valorDesc = neg.fee > 0 ? Math.round(neg.fee * 0.8) : 0;
    const luvasDesc = neg.luvas > 0 ? Math.round(neg.luvas * 0.7) : 0;
    const salDesc = neg.tid === -1 ? Math.round(sal * 0.9) : sal;
    const descResumo = neg.fee > 0
      ? `Passe cai de ${R(neg.fee)} para ${R(valorDesc)} (−20%)`
      : `Luvas caem para ${R(luvasDesc)} e salário para ${R(salDesc)}/rod`;

    const wrap = document.createElement('div');
    wrap.id = 'fv-exame-modal';
    wrap.className = 'fv-ex-ov';
    wrap.innerHTML = `<div class="fv-ex-box" role="dialog" aria-modal="true">
      <div class="fv-ex-hd ${res.aprovado ? 'ok' : 'warn'}">
        <span class="fv-ex-tag">${res.aprovado ? '✅ EXAME MÉDICO APROVADO' : '⚠️ ALERTA CLÍNICO NO EXAME MÉDICO'}</span>
        <h3>🩺 Avaliação Clínica no CT · ${esc(p.name)}</h3>
        <small>${esc(p.pos)} · ${p.age} anos · OVR ${p.ovr} · ${de ? `Vindo do ${esc(de.name)}` : 'Livre no mercado'} · Salário ${R(sal)}/rod (${anos}a)</small>
      </div>
      <div class="fv-ex-body">
        <div class="fv-ex-checks">
          ${res.checks.map(c => `<div class="fv-ex-ch ${c.ok ? 'ok' : 'bad'}">
            <b>${c.nome}</b>
            <span>${c.ok ? '✓' : '⚠️'} ${esc(c.txt)}</span>
          </div>`).join('')}
        </div>
        ${res.aprovado ? `
          <div class="fv-ex-note ok">
            <b>Parecer do Departamento Médico:</b> ${esc(p.name)} passou em todos os testes físicos e cardiológicos no CT do ${esc(m ? m.name : 'clube')}. Tudo pronto para assinar!
          </div>
          <div class="fv-ex-acts um">
            <button type="button" class="fv-ex-btn ok" onclick="window.FOOTVR_GA.exameAcao('aprovar')">✍️ Concluir Assinatura Oficial</button>
          </div>
        ` : `
          <div class="fv-ex-note warn">
            <b>⚠️ Alerta do DM:</b> ${esc(res.det.diag)}. ${esc(res.det.risco)}<br>
            <span>Como você quer conduzir a contratação?</span>
          </div>
          <div class="fv-ex-acts">
            <button type="button" class="fv-ex-btn ok" onclick="window.FOOTVR_GA.exameAcao('desconto')">
              <b>💰 Renegociar com Desconto</b>
              <small>${descResumo}</small>
            </button>
            <button type="button" class="fv-ex-btn mid" onclick="window.FOOTVR_GA.exameAcao('arriscar')">
              <b>✍️ Assinar mesmo assim</b>
              <small>Mantém o acordo atual e assume o risco físico</small>
            </button>
            <button type="button" class="fv-ex-btn bad" onclick="window.FOOTVR_GA.exameAcao('vetar')">
              <b>❌ Vetar no DM e Cancelar</b>
              <small>Você não paga nada e encerra a contratação</small>
            </button>
          </div>
        `}
      </div>
    </div>`;
    document.body.appendChild(wrap);
  }

  let _assinarOrig = typeof assinar === 'function' ? assinar : null;
  if (_assinarOrig) {
    window.assinar = assinar = function (neg, p, sal, anos, papel) {
      if (!neg || neg.renov || neg._exameAprovado) {
        return _assinarOrig.apply(this, arguments);
      }
      const res = gerarExameMedico(p);
      window._FV_EXAME = { neg, p, sal, anos, papel, res };
      abrirExameModal(window._FV_EXAME);
    };
  }

  function exameAcao(tipo) {
    const ex = window._FV_EXAME;
    if (!ex) { fecharExameModal(); return; }
    const { neg, p, anos, papel, res } = ex;
    let sal = ex.sal;
    const m = typeof meu === 'function' ? meu() : null;
    window._FV_EXAME = null;
    fecharExameModal();

    if (tipo === 'vetar') {
      neg.fechado = true;
      neg.concluido = false;
      if (typeof msgNeg === 'function') msgNeg(neg, 'sis', `🩺 Contratação vetada pelo Departamento Médico (${res.det ? res.det.diag : 'alerta clínico'}). Nada foi pago.`);
      if (typeof noticia === 'function' && m) noticia(`🩺 REVÉS NO EXAME: ${m.name} veta contratação de ${p.name} após alerta no departamento médico!`);
      if (typeof aviso === 'function') aviso(`❌ Contratação de ${p.name} vetada no exame médico. Nenhum valor foi pago.`);
      if (typeof salvar === 'function') salvar();
      if (typeof renderModal === 'function') renderModal();
      return;
    }

    if (tipo === 'desconto') {
      if (neg.fee > 0) {
        const antes = neg.fee;
        neg.fee = Math.round(neg.fee * 0.8);
        if (typeof msgNeg === 'function') msgNeg(neg, 'sis', `🩺 Após alerta no exame médico, o clube aceitou abater 20%: passe caiu de ${R(antes)} para ${R(neg.fee)}.`);
      } else {
        neg.luvas = Math.round((neg.luvas || 0) * 0.7);
        sal = Math.round(sal * 0.9);
        if (typeof msgNeg === 'function') msgNeg(neg, 'sis', `🩺 Após alerta no exame médico, acordo reajustado: luvas ${R(neg.luvas)} e salário ${R(sal)}/rod.`);
      }
      p.energy = Math.min(p.energy || 85, 78);
      if (typeof noticia === 'function' && m) noticia(`🩺 ACORDO REAJUSTADO: Após alerta clínico, ${m.name} fecha com ${p.name} pagando com desconto!`);
    } else if (tipo === 'arriscar') {
      if (Math.random() < 0.45) {
        p.lesao = Math.max(p.lesao || 0, 1);
        if (typeof inbox === 'function') inbox('med', `⚠️ ${p.name} chega em transição física`, `Como previsto no exame médico (${res.det ? res.det.diag : 'alerta clínico'}), ${p.name} fará 1 rodada de recondicionamento no DM antes de estrear.`);
      } else {
        p.energy = Math.min(p.energy || 82, 74);
      }
    }

    neg._exameAprovado = true;
    if (_assinarOrig) _assinarOrig(neg, p, sal, anos, papel);
    if (typeof renderModal === 'function') renderModal();
    if (typeof render === 'function') render();
  }

  /* =====================================================================
     3. 🏨 REGIME DE CONCENTRAÇÃO PRÉ-JOGO
     ===================================================================== */
  function estadoConc() {
    if (!S) return null;
    if (!S.concentracaoPre) S.concentracaoPre = { ch: '', tipo: null };
    return S.concentracaoPre;
  }

  function escolherConcentracao(tipo) {
    const m = typeof meu === 'function' ? meu() : null;
    const prox = proximoJogo();
    const st = estadoConc();
    if (!m || !prox || !st) return;
    const ch = chaveDia();
    if (st.ch === ch && st.tipo) {
      if (typeof aviso === 'function') aviso('Regime de concentração já definido para o próximo jogo.');
      return;
    }

    if (tipo === 'hotel') {
      const custo = 40;
      if (m.caixa < custo) { if (typeof aviso === 'function') aviso(`Caixa insuficiente (${R(custo)}).`); return; }
      m.caixa -= custo;
      if (typeof lancar === 'function') lancar(`Concentração em Hotel (${prox.opp.short})`, -custo);
      (m.players || []).forEach(p => { if (!p.lesao) p.energy = cl((p.energy || 80) + 4, 10, 100); });
      if (typeof aviso === 'function') aviso('🏨 Concentração padrão no hotel definida (+4% energia e +1,0 forma no jogo).');
    } else if (tipo === 'fechado') {
      const custo = 95;
      if (m.caixa < custo) { if (typeof aviso === 'function') aviso(`Caixa insuficiente (${R(custo)}).`); return; }
      m.caixa -= custo;
      if (typeof lancar === 'function') lancar(`Regime Fechado / Retiro Tático (${prox.opp.short})`, -custo);
      if (!prox.ehDecisao) {
        (m.players || []).forEach(p => { p.morale = cl((p.morale || 70) - 3, 5, 100); });
      }
      if (typeof aviso === 'function') aviso(prox.ehDecisao
        ? '🔒 Regime fechado em decisão! Elenco comprou a ideia (+2,4 forma coletiva, sem perda de moral).'
        : '🔒 Regime fechado ativado! (+2,4 forma coletiva no jogo, −3 moral pelo confinamento).');
    } else {
      (m.players || []).forEach(p => {
        p.morale = cl((p.morale || 70) + 4, 5, 100);
        if (!p.lesao) p.energy = cl((p.energy || 80) + 5, 10, 100);
      });
      if (typeof aviso === 'function') aviso('🏠 Folga em casa liberada (+4 moral, +5% energia · pequeno risco de noitada).');
    }

    st.ch = ch;
    st.tipo = tipo;
    if (typeof salvar === 'function') salvar();
    if (typeof render === 'function') render();
  }

  function injetarConcentracaoHub() {
    if (typeof tela === 'undefined' || tela !== 'hub' || !S) return;
    const hubAba = (typeof ui !== 'undefined' && ui && ui.hubAba) ? ui.hubAba : 'visao';
    if (hubAba !== 'proxima' && hubAba !== 'visao') return;
    if (document.getElementById('fv-conc-card')) return;
    const prox = proximoJogo();
    if (!prox) return;
    const st = estadoConc();
    const ch = chaveDia();
    const ativo = st && st.ch === ch ? st.tipo : null;
    const nomes = {
      folga: '🏠 Folga em Casa (+4 moral · +5% energia · 15% risco noitada)',
      hotel: '🏨 Concentração no Hotel (+4% energia · +1,0 forma · risco zero)',
      fechado: `🔒 Regime Fechado / Retiro Tático (+2,4 forma coletiva${prox.ehDecisao ? ' · jogo decisivo, moral intacta!' : ''})`
    };

    const html = `<section class="fv-conc-card" id="fv-conc-card">
      <div class="fv-conc-hd">
        <div>
          <span class="fv-conc-eye">🏨 Preparação do Elenco · Próximo jogo × ${esc(prox.opp.short || prox.opp.name)}</span>
          <h4>Regime de Concentração Pré-Jogo</h4>
        </div>
        ${prox.ehDecisao ? '<span class="fv-conc-dec">🔥 JOGO DECISIVO · Regime fechado sem perda de moral</span>' : ''}
      </div>
      ${ativo ? `<div class="fv-conc-done">✓ Regime definido: <b>${nomes[ativo]}</b></div>` : `
        <div class="fv-conc-grid">
          <button type="button" class="fv-conc-opt" onclick="window.FOOTVR_GA.concentracao('folga')">
            <b>🏠 Folga em Casa · Grátis</b>
            <small>+4 Moral · +5% Energia</small>
            <span class="warn">⚠️ 15% chance de noitada/atraso</span>
          </button>
          <button type="button" class="fv-conc-opt ok" onclick="window.FOOTVR_GA.concentracao('hotel')">
            <b>🏨 Hotel Padrão · ${R(40)}</b>
            <small>+1,0 Forma · +4% Energia</small>
            <span class="ok">✓ Equilíbrio e disciplina garantida</span>
          </button>
          <button type="button" class="fv-conc-opt hot" onclick="window.FOOTVR_GA.concentracao('fechado')">
            <b>🔒 Regime Fechado · ${R(95)}</b>
            <small>+2,4 Forma coletiva em campo</small>
            <span class="${prox.ehDecisao ? 'ok' : 'warn'}">${prox.ehDecisao ? '✓ Sem perda de moral (decisão!)' : '⚠️ −3 Moral (elenco reclama fora de decisão)'}</span>
          </button>
        </div>
      `}
    </section>`;

    const clima = document.getElementById('fv-clima-pre');
    if (clima) clima.insertAdjacentHTML('afterend', html);
    else {
      const cont = document.querySelector('.v32-hub, .v32-content, #conteudo, .conteudo, main');
      if (cont) cont.insertAdjacentHTML('beforeend', html);
    }
    const el = document.getElementById('fv-conc-card');
    if (el && hubAba === 'visao') el.dataset.inicioAba = 'jogos';
  }

  /* =====================================================================
     4. 💰 % DE REVENDA FUTURA (MAIS-VALIA) — REGISTRO & PAGAMENTO REAL
     ===================================================================== */
  function garantirClausulas() {
    if (!S) return [];
    if (!Array.isArray(S.clausulasVendaFutura)) S.clausulasVendaFutura = [];
    return S.clausulasVendaFutura;
  }

  // Captura toda venda fechada com % de venda futura na Mesa de Negociação
  if (typeof concluirDeal === 'function') {
    const _cdOrig = concluirDeal;
    window.concluirDeal = concluirDeal = function () {
      const d = typeof ui !== 'undefined' ? ui.deal : null;
      const pct = d && d.atual ? Math.round(+d.atual.pctFutura || 0) : 0;
      const m = typeof meu === 'function' ? meu() : null;
      const p = d && m && typeof jog === 'function' ? jog(m, d.pid) : null;
      const compNome = d ? (d.ext ? d.ext.clube : (S.teams[d.tid] ? S.teams[d.tid].name : 'Clube')) : '';
      const compId = d && !d.ext ? d.tid : null;
      const valOrig = d && d.atual ? (d.atual.vistaPuro || d.atual.valor || 0) : 0;
      const ret = _cdOrig.apply(this, arguments);
      try {
        if (d && d.concluido && pct > 0 && p && (d.tipo === 'venda' || d.tipo === 'compraProp')) {
          const lista = garantirClausulas();
          if (!lista.some(x => String(x.pid) === String(p.id) && !x.paga)) {
            lista.push({
              id: 'mv_' + Date.now() + '_' + Math.floor(Math.random() * 999),
              pid: p.id,
              nome: p.name,
              pos: p.pos,
              ovr: p.ovr,
              clube: compNome,
              clubeId: compId,
              pct,
              valorOrig: valOrig,
              diaVenda: S.dia || 0,
              tempVenda: S.temporada || 1,
              paga: false
            });
            if (typeof aviso === 'function') aviso(`💰 Cláusula registrada: você mantém ${pct}% de futura revenda de ${p.name}!`);
            if (typeof salvar === 'function') salvar();
          }
        }
      } catch (e) {}
      return ret;
    };
  }

  function pagarMaisValia(clausula, novoValor, novoClube) {
    const m = typeof meu === 'function' ? meu() : null;
    if (!m || !clausula || clausula.paga) return;
    const ganho = Math.max(200, Math.round(novoValor * (clausula.pct / 100)));
    clausula.paga = true;
    clausula.valorRecebido = ganho;
    clausula.novoClube = novoClube;
    clausula.diaPago = S.dia || 0;
    m.caixa += ganho;
    if (typeof lancar === 'function') lancar(`Mais-valia (${clausula.pct}%) · ${clausula.nome}`, ganho);
    if (typeof inbox === 'function') {
      inbox('fin', `💰 MAIS-VALIA NO CAIXA: +${R(ganho)} por ${clausula.nome}!`,
        `O ${clausula.clube} revendeu ${clausula.nome} para o ${novoClube} por ${R(novoValor)}. Como você garantiu ${clausula.pct}% de venda futura na negociação, entraram ${R(ganho)} limpos no caixa do ${m.name}!`,
        { urgente: true });
    }
    if (typeof noticia === 'function') noticia(`💰 DINHEIRO NO CAIXA: ${m.name} fatura ${R(ganho)} com cláusula de ${clausula.pct}% na revenda de ${clausula.nome} ao ${novoClube}!`);
    if (typeof salvar === 'function') salvar();
  }

  // Paga automaticamente quando um ex-jogador seu é transferido entre outros clubes do jogo
  if (typeof transferirJogador === 'function') {
    const _tjOrig = transferirJogador;
    window.transferirJogador = transferirJogador = function (p, de, para) {
      const ret = _tjOrig.apply(this, arguments);
      try {
        if (S && p && de && para && de.id !== S.user && para.id !== S.user) {
          const lista = garantirClausulas();
          const c = lista.find(x => !x.paga && String(x.pid) === String(p.id));
          if (c) {
            const est = typeof valor === 'function' ? Math.round(valor(p) * 1.15) : Math.round((c.valorOrig || 4000) * 1.25);
            pagarMaisValia(c, est, para.name || 'outro clube');
          }
        }
      } catch (e) {}
      return ret;
    };
  }

  // Mostra carteira de Mais-Valia na tela de Finanças
  function injetarMaisValiaFinancas() {
    if (typeof tela === 'undefined' || tela !== 'financas' || !S) return;
    if (document.getElementById('fv-mv-card')) return;
    const lista = garantirClausulas();
    if (!lista.length) return;
    const cont = document.querySelector('.v32-content, #conteudo, .conteudo, main');
    if (!cont) return;
    const ativas = lista.filter(x => !x.paga);
    const pagas = lista.filter(x => x.paga);
    const html = `<section class="fv-conc-card" id="fv-mv-card" style="margin-top:14px">
      <div class="fv-conc-hd">
        <div>
          <span class="fv-conc-eye">💰 Direitos Econômicos Mantidos</span>
          <h4>Carteira de Mais-Valia (% de Revenda Futura)</h4>
        </div>
        <span class="fv-conc-dec" style="background:#dcfce7;color:#166534;border-color:#86efac">${ativas.length} ativa(s) · ${pagas.length} paga(s)</span>
      </div>
      <div class="fv-mv-list">
        ${lista.slice().reverse().map(c => `<div class="fv-mv-row ${c.paga ? 'paga' : ''}">
          <div>
            <b>${esc(c.nome)}</b> <small>(${esc(c.pos)} · vendido ao ${esc(c.clube)})</small>
          </div>
          <div>
            ${c.paga
              ? `<span class="fv-mv-badge ok">✅ Recebido ${R(c.valorRecebido)} (${c.pct}% · ida ao ${esc(c.novoClube)})</span>`
              : `<span class="fv-mv-badge">📈 Você detém <b>${c.pct}%</b> da próxima venda</span>`}
          </div>
        </div>`).join('')}
      </div>
    </section>`;
    cont.insertAdjacentHTML('beforeend', html);
  }

  /* =====================================================================
     HOOKS NA PARTIDA (minuto & posResultadoUsuario)
     ===================================================================== */
  if (typeof minuto === 'function') {
    const _mnGA = minuto;
    window.minuto = minuto = function (pt) {
      try {
        if (pt && pt.lados && (pt.h === S.user || pt.a === S.user) && !pt._gaAplicado) {
          pt._gaAplicado = 1;
          const k = pt.h === S.user ? 'h' : 'a';
          const L = pt.lados[k];
          const m = typeof meu === 'function' ? meu() : null;
          L.forma = L.forma || {};

          // 1. Efeito da Infiltração (Jogar no Sacrifício)
          if (m) {
            (L.campo || []).filter(Boolean).forEach(id => {
              const p = typeof jog === 'function' ? jog(m, id) : null;
              if (p && p.infiltracao && p.infiltracao.ativo) {
                p.infiltracao.jogou = true;
                L.forma[id] = (L.forma[id] || 0) - 4.5;
                if (typeof lance === 'function') lance(pt, 'info', `💉 NO SACRIFÍCIO! ${p.name} entra em campo com infiltração médica para ajudar o ${m.short}!`);
              }
            });
          }

          // 2. Efeito do Regime de Concentração Pré-Jogo
          const st = estadoConc();
          const ch = chaveDia();
          if (st && st.ch === ch && st.tipo) {
            if (st.tipo === 'hotel') {
              (L.campo || []).filter(Boolean).forEach(id => { L.forma[id] = (L.forma[id] || 0) + 1.0; });
              if (typeof lance === 'function') lance(pt, 'info', '🏨 Time entra concentrado e descansado após boa preparação no hotel.');
            } else if (st.tipo === 'fechado') {
              (L.campo || []).filter(Boolean).forEach(id => { L.forma[id] = (L.forma[id] || 0) + 2.4; });
              if (typeof lance === 'function') lance(pt, 'info', '🔒 FOCO MÁXIMO! Regime fechado de concentração deixa o time ligado desde o 1º minuto!');
            } else if (st.tipo === 'folga' && Math.random() < 0.15 && m) {
              const alvos = (L.campo || []).filter(Boolean);
              if (alvos.length) {
                const pid = alvos[Math.floor(Math.random() * alvos.length)];
                const p = typeof jog === 'function' ? jog(m, pid) : null;
                if (p) {
                  L.forma[pid] = (L.forma[pid] || 0) - 3.2;
                  if (typeof lance === 'function') lance(pt, 'info', `🌙 BASTIDORES: ${p.name} parece desligado em campo após a folga pré-jogo.`);
                  if (typeof inbox === 'function') inbox('vest', `⚠️ Indisciplina na folga: ${p.name}`, `${p.name} foi visto até tarde na noite anterior ao jogo após a folga em casa e entrou abaixo do ritmo normal.`);
                }
              }
            }
          }
        }
      } catch (e) {}
      return _mnGA.apply(this, arguments);
    };
  }

  if (typeof posResultadoUsuario === 'function') {
    const _prGA = posResultadoUsuario;
    window.posResultadoUsuario = posResultadoUsuario = function () {
      const ret = _prGA.apply(this, arguments);
      try {
        const ch = chaveDia();
        if (window._FV_GA_POS === ch) return ret;
        window._FV_GA_POS = ch;
        const m = typeof meu === 'function' ? meu() : null;

        // 1. Consequência pós-jogo da Infiltração (Sacrifício)
        if (m) {
          const nivelMed = (S.infra && S.infra.med) || 1;
          const risco = nivelMed >= 4 ? 0.30 : 0.45;
          (m.players || []).forEach(p => {
            if (!p.infiltracao || !p.infiltracao.ativo) return;
            const info = p.infiltracao;
            delete p.infiltracao;
            if (!info.jogou) {
              p.lesao = info.lesaoOrig || 1;
              return;
            }
            if (Math.random() < risco) {
              const extra = 2 + Math.floor(Math.random() * 4);
              p.lesao = (info.lesaoOrig || 1) + extra;
              p.diag = 'Agravamento após jogar no sacrifício';
              if (typeof inbox === 'function') inbox('med', `🏥 Infiltração agravou lesão de ${p.name}`, `${p.name} forçou para jogar no sacrifício e acabou agravando a lesão. Nova previsão no DM: ${p.lesao} partidas.`, { urgente: true });
              if (typeof noticia === 'function') noticia(`🏥 PREÇO DO SACRIFÍCIO: ${p.name} agrava lesão após jogar infiltrado e para por ${p.lesao} jogos.`);
            } else {
              p.lesao = Math.max(1, (info.lesaoOrig || 2) - 1);
              p.morale = cl((p.morale || 70) + 5, 5, 100);
              if (typeof noticia === 'function') noticia(`🔥 RAÇA PURA: ${p.name} jogou no sacrifício pelo ${m.name} e saiu aplaudido pela torcida!`);
            }
          });
        }

        // 2. Simulação de revenda futura para joias vendidas ao exterior (Mais-Valia)
        const lista = garantirClausulas();
        const clubesEuro = ['Premier League (Inglaterra)', 'La Liga (Espanha)', 'Serie A (Itália)', 'Bundesliga (Alemanha)', 'Ligue 1 (França)', 'Liga Portugal'];
        lista.forEach(c => {
          if (c.paga || c.clubeId != null) return; // clubes internos disparam no transferirJogador
          const diasPassados = (S.dia || 0) - (c.diaVenda || 0) + ((S.temporada || 1) - (c.tempVenda || 1)) * 45;
          if (diasPassados >= 18 && Math.random() < 0.065) {
            const mult = 1.25 + Math.random() * 0.85;
            const novoVal = Math.round((c.valorOrig || 5000) * mult / 100) * 100;
            const dest = clubesEuro[Math.floor(Math.random() * clubesEuro.length)];
            pagarMaisValia(c, novoVal, dest);
          }
        });
      } catch (e) {}
      return ret;
    };
  }

  /* =====================================================================
     INJEÇÃO DE INTERFACE NO RENDER
     ===================================================================== */
  if (typeof render === 'function') {
    const _rGA = render;
    window.render = render = function () {
      const res = _rGA.apply(this, arguments);
      try {
        injetarSacrificioDM();
        injetarConcentracaoHub();
        injetarMaisValiaFinancas();
      } catch (e) {}
      return res;
    };
  }

  const css = document.createElement('style');
  css.textContent = `
    .fv-ga-banner{background:#fff7ed;border:1.5px solid #fdba74;border-radius:12px;padding:12px 15px;margin:0 0 12px;color:#9a3412;font-size:.82rem}
    .fv-ga-chips{display:flex;flex-wrap:wrap;gap:8px;margin-top:6px}
    .fv-ga-chip{display:inline-flex;align-items:center;gap:8px;background:#fff;border:1px solid #fed7aa;border-radius:999px;padding:4px 10px;color:#0f172a;font-size:.76rem}
    .fv-ga-chip button{border:0;background:#fee2e2;color:#991b1b;border-radius:999px;padding:2px 8px;font-weight:800;font-size:.7rem;cursor:pointer}
    .fv-sacr-btn{align-self:flex-start;border:1px solid #ea580c;background:#fff7ed;color:#c2410c;border-radius:8px;padding:5px 10px;font:800 .74rem var(--fonte,Inter,sans-serif);cursor:pointer}
    .fv-sacr-btn:hover{background:#ea580c;color:#fff}

    .fv-ex-ov{position:fixed;inset:0;z-index:99999;background:rgba(15,23,42,.74);backdrop-filter:blur(4px);display:flex;align-items:center;justify-content:center;padding:16px}
    .fv-ex-box{width:min(580px,96vw);background:#fff;border-radius:20px;overflow:hidden;box-shadow:0 24px 60px rgba(0,0,0,.45);color:#0f172a;font-family:var(--fonte,Inter,sans-serif)}
    .fv-ex-hd{padding:18px 22px;color:#fff}
    .fv-ex-hd.ok{background:linear-gradient(135deg,#065f46,#16a34a)}
    .fv-ex-hd.warn{background:linear-gradient(135deg,#9a3412,#dc2626)}
    .fv-ex-tag{display:inline-block;background:rgba(255,255,255,.18);padding:3px 10px;border-radius:999px;font-size:.7rem;font-weight:900;letter-spacing:.05em}
    .fv-ex-hd h3{margin:6px 0 2px;font:900 1.25rem 'Barlow Condensed',sans-serif;text-transform:uppercase}
    .fv-ex-hd small{opacity:.9;font-size:.78rem}
    .fv-ex-body{padding:18px 22px}
    .fv-ex-checks{display:grid;gap:8px;margin-bottom:14px}
    .fv-ex-ch{border-radius:12px;padding:10px 13px;border:1px solid #e2e8f0;background:#f8fafc;display:flex;flex-direction:column;gap:2px}
    .fv-ex-ch.ok{border-color:#bbf7d0;background:#f0fdf4}
    .fv-ex-ch.bad{border-color:#fecaca;background:#fef2f2}
    .fv-ex-ch b{font-size:.82rem;color:#0f172a}
    .fv-ex-ch span{font-size:.76rem;color:#334155}
    .fv-ex-note{border-radius:12px;padding:11px 13px;font-size:.8rem;line-height:1.45;margin-bottom:14px}
    .fv-ex-note.ok{background:#ecfdf5;border:1px solid #a7f3d0;color:#065f46}
    .fv-ex-note.warn{background:#fffbeb;border:1px solid #fde68a;color:#92400e}
    .fv-ex-acts{display:grid;grid-template-columns:1fr;gap:8px}
    .fv-ex-btn{border:1px solid #cbd5e1;border-radius:12px;padding:11px 14px;text-align:left;cursor:pointer;display:flex;flex-direction:column;gap:2px;font-family:inherit}
    .fv-ex-btn b{font-size:.88rem}
    .fv-ex-btn small{font-size:.74rem;opacity:.88}
    .fv-ex-btn.ok{background:#16a34a;border-color:#16a34a;color:#fff;text-align:center;align-items:center}
    .fv-ex-btn.ok:hover{background:#15803d}
    .fv-ex-btn.mid{background:#fff;color:#0f172a}
    .fv-ex-btn.mid:hover{background:#f8fafc}
    .fv-ex-btn.bad{background:#fef2f2;border-color:#fca5a5;color:#991b1b}
    .fv-ex-btn.bad:hover{background:#fee2e2}

    .fv-conc-card{background:#fff;border:1px solid #e2e8f0;border-radius:16px;padding:14px 18px;margin:12px 0;font-family:var(--fonte,Inter,sans-serif)}
    .fv-conc-hd{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:10px}
    .fv-conc-eye{display:block;font-size:.66rem;font-weight:800;letter-spacing:.08em;text-transform:uppercase;color:#2563eb}
    .fv-conc-hd h4{margin:2px 0 0;font:900 1.08rem 'Barlow Condensed',sans-serif;text-transform:uppercase;color:#0f172a}
    .fv-conc-dec{font-size:.72rem;font-weight:800;padding:4px 10px;border-radius:999px;background:#fff7ed;color:#c2410c;border:1px solid #fdba74}
    .fv-conc-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}
    .fv-conc-card{position:relative;overflow:hidden;background:linear-gradient(180deg,#fff,#f8fbff);box-shadow:0 1px 2px rgba(15,23,42,.06),0 14px 30px -18px rgba(15,23,42,.35)}
    .fv-conc-card::before{content:"";position:absolute;left:0;top:0;right:0;height:4px;background:linear-gradient(90deg,#2563eb,#38bdf8 60%,#22c55e)}
    .fv-conc-opt{border-radius:14px;box-shadow:0 1px 2px rgba(15,23,42,.06);transition:transform .15s ease,box-shadow .15s ease}
    .fv-conc-opt:hover{transform:translateY(-2px);box-shadow:0 12px 22px -14px rgba(15,23,42,.45)}
    .fv-conc-opt{border:1.5px solid #e2e8f0;background:#f8fafc;border-radius:12px;padding:11px 13px;text-align:left;cursor:pointer;display:flex;flex-direction:column;gap:3px;font-family:inherit;color:#0f172a}
    .fv-conc-opt:hover{border-color:#94a3b8;background:#fff;transform:translateY(-1px)}
    .fv-conc-opt.ok{border-color:#86efac;background:#f0fdf4}
    .fv-conc-opt.hot{border-color:#fdba74;background:#fff7ed}
    .fv-conc-opt b{font-size:.84rem}
    .fv-conc-opt small{font-size:.74rem;color:#334155;font-weight:700}
    .fv-conc-opt span{font-size:.7rem;font-weight:800;margin-top:2px}
    .fv-conc-opt span.ok{color:#15803d}
    .fv-conc-opt span.warn{color:#b45309}
    .fv-conc-done{font-size:.78rem;font-weight:700;color:#166534;background:#f0fdf4;border:1px solid #bbf7d0;border-radius:10px;padding:8px 12px}
    .fv-mv-list{display:grid;gap:7px}
    .fv-mv-row{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;padding:9px 12px;background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;font-size:.82rem;color:#0f172a}
    .fv-mv-row.paga{background:#f0fdf4;border-color:#bbf7d0}
    .fv-mv-badge{font-size:.75rem;font-weight:800;color:#1d4ed8;background:#eff6ff;padding:3px 9px;border-radius:999px}
    .fv-mv-badge.ok{color:#166534;background:#dcfce7}
    @media (max-width:760px){.fv-conc-grid{grid-template-columns:1fr}}
  `;
  document.head.appendChild(css);

  window.FOOTVR_GA = {
    ativarSacrificio,
    cancelarSacrificio,
    exameAcao,
    concentracao: escolherConcentracao
  };
})();
