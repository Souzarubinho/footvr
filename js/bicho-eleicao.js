/* =====================================================================
   FootVR · v6.7 · BICHO EM JOGOS DECISIVOS + ELEIÇÃO PRESIDENCIAL
   ---------------------------------------------------------------------
   Onde fica: Clube › Diretoria (e badge/atalho no Pré-Jogo)
   Utilidade real no jogo:
   1. Bicho de Jogo: premiação extra por vitória que só sai do caixa se
      o time VENCER. Dá boost real de moral (+5/+10/+15) e energia nos
      titulares antes da partida.
   2. Eleição Presidencial: a cada 3 temporadas (ou simulável), Situação
      e Oposição disputam a presidência do clube — podendo trocar o
      Presidente/Vice, injetar verba no caixa e mudar a confiança.
   ===================================================================== */
(function () {
  'use strict';

  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const R = v => (typeof dinheiro === 'function' ? dinheiro(Math.round(v)) : 'R$ ' + Math.round(v));

  const NIVEIS_BICHO = [
    { id: 0, nome: 'Sem bicho', valor: 0, mor: 0, desc: 'Premiação padrão' },
    { id: 1, nome: 'Bicho Clássico', valor: 500, mor: 5, desc: '+5 moral nos titulares' },
    { id: 2, nome: 'Bicho Decisão', valor: 1500, mor: 10, desc: '+10 moral e +3 energia' },
    { id: 3, nome: 'Bicho de Final', valor: 3000, mor: 15, desc: '+15 moral e +5 energia' }
  ];

  function estadoPol() {
    if (!S.politicaClube || S.politicaClube.v !== 1) {
      S.politicaClube = { v: 1, bichoNivel: 0, bichoAplicadoDia: -1, ultimaEleicaoTemp: 0, historico: [] };
    }
    return S.politicaClube;
  }

  function definirBicho(nivelId) {
    const m = typeof meu === 'function' ? meu() : null;
    if (!m) return;
    const pol = estadoPol();
    const nb = NIVEIS_BICHO.find(x => x.id === +nivelId) || NIVEIS_BICHO[0];
    if (nb.valor > 0 && m.caixa < nb.valor) {
      if (typeof aviso === 'function') aviso(`Caixa insuficiente para prometer ${R(nb.valor)} de bicho.`);
      return;
    }
    pol.bichoNivel = nb.id;
    // Aplica boost imediato nos titulares se ainda não aplicou hoje
    if (nb.valor > 0 && pol.bichoAplicadoDia !== S.dia) {
      pol.bichoAplicadoDia = S.dia;
      const tits = (m.lineup || []).map(id => id && (m.players || []).find(p => p.id === id)).filter(Boolean);
      const lista = tits.length ? tits : (m.players || []).slice(0, 11);
      lista.forEach(p => {
        p.morale = Math.min(100, (p.morale || 70) + nb.mor);
        if (nb.id >= 2) p.energy = Math.min(100, (p.energy || 85) + (nb.id === 3 ? 5 : 3));
      });
      if (typeof aviso === 'function') aviso(`💵 ${nb.nome} prometido (${R(nb.valor)} em caso de vitória)! Elenco motivado (+${nb.mor} moral).`);
    } else if (nb.valor === 0) {
      if (typeof aviso === 'function') aviso('Bicho desativado para o próximo jogo.');
    }
    if (typeof salvar === 'function') salvar();
    if (typeof render === 'function') render();
  }

  // Paga o bicho somente se o time vencer a partida
  if (typeof posResultadoUsuario === 'function') {
    const _pru = posResultadoUsuario;
    window.posResultadoUsuario = posResultadoUsuario = function () {
      const out = _pru.apply(this, arguments);
      try {
        const pol = estadoPol();
        if (pol.bichoNivel > 0 && live && !live.amistoso && live.res) {
          const r = live.res.find(x => x.h === S.user || x.a === S.user);
          const m = typeof meu === 'function' ? meu() : null;
          if (r && m) {
            const casa = r.h === S.user, gp = casa ? r.gh : r.ga, gc = casa ? r.ga : r.gh;
            const venceu = r.pen ? (casa ? r.pen[0] > r.pen[1] : r.pen[1] > r.pen[0]) : gp > gc;
            const nb = NIVEIS_BICHO.find(x => x.id === pol.bichoNivel);
            if (venceu && nb && nb.valor > 0) {
              m.caixa -= nb.valor;
              if (!S.extrato) S.extrato = [];
              S.extrato.unshift({ temp: S.temporada, dia: S.dia, desc: `Pagamento de ${nb.nome} (vitória)`, v: -nb.valor });
              if (typeof inbox === 'function') inbox('dir', `💵 ${nb.nome} pago ao elenco!`, `Vitória garantida! O bicho de ${R(nb.valor)} foi creditado aos jogadores. O vestiário está em alta.`);
            }
            pol.bichoNivel = 0;
            pol.bichoAplicadoDia = -1;
            if (typeof salvar === 'function') salvar();
          }
        }
      } catch (e) {}
      return out;
    };
  }

  function gerarOposicao(m) {
    const nomes = ['Ricardo Teixeira Jr.', 'Eduardo Paesano', 'Marcos Brazão', 'Celso Barros Neto', 'Flávio Furtado', 'Rodrigo Capelo Jr.'];
    const vices = ['Paulo Angioni', 'Alexandre Faria', 'Rodrigo Caetano Jr.', 'Mauro Carmélio', 'Bruno Spindel Jr.', 'Lucas Piccinato'];
    const idx = ((m.id || 1) + (S.temporada || 1)) % nomes.length;
    return { pres: nomes[idx], vice: vices[(idx + 2) % vices.length], cargoVice: 'Vice de Futebol (Oposição)', aporte: 15000 };
  }

  function realizarEleicao(apoio) {
    const m = typeof meu === 'function' ? meu() : null;
    if (!m) return;
    const pol = estadoPol();
    const dirAtual = window.FOOTVR_DIRETORIA ? window.FOOTVR_DIRETORIA.dirigentesDoClube(m) : { pres: 'Presidente', vice: 'Vice', cargoVice: 'Vice' };
    const opo = gerarOposicao(m);
    // Chance depende da aprovação da torcida + apoio do técnico
    const baseSit = ((S.torcida || 60) + (S.diretoria || 60)) / 200;
    const bonusApoio = apoio === 'situacao' ? 0.14 : apoio === 'oposicao' ? -0.14 : 0;
    const venceuSit = Math.random() < Math.max(0.2, Math.min(0.85, baseSit + bonusApoio));
    const pctSit = venceuSit ? Math.round(52 + Math.random() * 18) : Math.round(32 + Math.random() * 16);
    const pctOpo = 100 - pctSit;

    pol.ultimaEleicaoTemp = S.temporada || 1;
    if (venceuSit) {
      pol.historico.unshift({ ano: typeof anoTemp === 'function' ? anoTemp() : 2026, vencedor: dirAtual.pres, chapa: 'Situação', pct: pctSit });
      if (typeof ajustaClima === 'function') ajustaClima(2, apoio === 'situacao' ? 8 : apoio === 'oposicao' ? -6 : 2);
      if (typeof inbox === 'function') inbox('dir', `🗳️ Eleição: ${dirAtual.pres} é reeleito (${pctSit}%)`, `A chapa da Situação venceu com ${pctSit}% dos votos. O projeto esportivo segue mantido no ${m.name}.`);
      if (typeof aviso === 'function') aviso(`🗳️ ${dirAtual.pres} venceu a eleição com ${pctSit}% dos votos!`);
    } else {
      S.dirEleito = { pres: opo.pres, vice: opo.vice, cargoVice: opo.cargoVice, real: false };
      m.caixa += opo.aporte;
      if (!S.extrato) S.extrato = [];
      S.extrato.unshift({ temp: S.temporada, dia: S.dia, desc: `Aporte da nova presidência (${opo.pres})`, v: opo.aporte });
      pol.historico.unshift({ ano: typeof anoTemp === 'function' ? anoTemp() : 2026, vencedor: opo.pres, chapa: 'Oposição', pct: pctOpo });
      if (typeof ajustaClima === 'function') ajustaClima(4, apoio === 'oposicao' ? 10 : apoio === 'situacao' ? -8 : 0);
      if (typeof inbox === 'function') inbox('dir', `🗳️ Virada política! ${opo.pres} vence eleição (${pctOpo}%)`, `A Oposição venceu com ${pctOpo}% dos votos! ${opo.pres} assume a presidência com ${opo.vice} e injetou ${R(opo.aporte)} de verba inicial no caixa do ${m.name}.`);
      if (typeof aviso === 'function') aviso(`🗳️ Oposição venceu (${pctOpo}%)! ${opo.pres} assume e injeta ${R(opo.aporte)} no caixa.`);
    }
    if (typeof salvar === 'function') salvar();
    if (typeof render === 'function') render();
  }

  function blocoBichoEleicaoHTML() {
    const m = typeof meu === 'function' ? meu() : null;
    if (!m) return '';
    const pol = estadoPol();
    const dirAtual = window.FOOTVR_DIRETORIA ? window.FOOTVR_DIRETORIA.dirigentesDoClube(m) : { pres: 'Presidente', vice: 'Vice' };
    const opo = gerarOposicao(m);
    const ano = typeof anoTemp === 'function' ? anoTemp() : 2026;
    const anoMandato = ((S.temporada || 1) - 1) % 3 + 1;
    const proxEleicao = ano + (3 - anoMandato);
    const jaVotou = pol.ultimaEleicaoTemp === (S.temporada || 1);

    return `<div class="fv-pol-grid">
      <!-- BICHO DE JOGO -->
      <section class="fv-adm-panel">
        <div class="fv-adm-ph"><h3>💵 Bicho para o Próximo Jogo</h3><span>${pol.bichoNivel ? 'ATIVO' : 'OPCIONAL'}</span></div>
        <p style="margin:0 0 10px;font-size:.78rem;color:#64748b;line-height:1.4"><b>Para que serve:</b> oferece premiação extra aos jogadores caso vençam a próxima partida. <b>Só sai do caixa se o time ganhar</b>, mas já eleva a moral e energia dos 11 titulares antes do apito.</p>
        <div class="fv-pol-bichos">
          ${NIVEIS_BICHO.map(b => `<button type="button" class="fv-pol-b ${pol.bichoNivel === b.id ? 'on' : ''}" onclick="window.FOOTVR_POL.bicho(${b.id})">
            <b>${b.nome}</b>
            <span>${b.valor ? R(b.valor) : 'R$ 0'}</span>
            <small>${b.desc}</small>
          </button>`).join('')}
        </div>
      </section>

      <!-- ELEIÇÃO PRESIDENCIAL -->
      <section class="fv-adm-panel">
        <div class="fv-adm-ph"><h3>🗳️ Eleição Presidencial</h3><span>Mandato ${anoMandato}/3</span></div>
        <p style="margin:0 0 10px;font-size:.78rem;color:#64748b;line-height:1.4"><b>Para que serve:</b> a cada 3 temporadas (próxima em <b>${proxEleicao}</b>) o clube vota entre Situação e Oposição. Se a Oposição vencer, troca o Presidente/Vice e injeta <b>${R(opo.aporte)}</b> no caixa.</p>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:10px">
          <div style="background:#eff6ff;border:1px solid #bfdbfe;border-radius:10px;padding:9px 10px;font-size:.76rem">
            <b style="color:#1d4ed8;display:block">Chapa Situação</b>
            <span>${esc(dirAtual.pres)}</span>
            <small style="display:block;color:#64748b">Continuidade e estabilidade</small>
          </div>
          <div style="background:#fef3c7;border:1px solid #fde68a;border-radius:10px;padding:9px 10px;font-size:.76rem">
            <b style="color:#b45309;display:block">Chapa Oposição</b>
            <span>${esc(opo.pres)}</span>
            <small style="display:block;color:#64748b">Promete +${R(opo.aporte)} no caixa</small>
          </div>
        </div>
        ${jaVotou
          ? `<div style="font-size:.78rem;font-weight:700;color:#15803d;background:#f0fdf4;border:1px solid #bbf7d0;border-radius:8px;padding:8px 10px">✓ Eleição da temporada ${ano} já realizada (${esc(pol.historico[0]?.vencedor || '')} · ${pol.historico[0]?.pct || 55}%).</div>`
          : `<div style="display:flex;gap:6px;flex-wrap:wrap">
              <button type="button" class="btn peq" onclick="window.FOOTVR_POL.eleicao('situacao')">Apoiar Situação</button>
              <button type="button" class="btn peq" onclick="window.FOOTVR_POL.eleicao('neutro')">Ficar Neutro</button>
              <button type="button" class="btn peq cta" onclick="window.FOOTVR_POL.eleicao('oposicao')">Apoiar Oposição</button>
            </div>`}
      </section>
    </div>`;
  }

  // Injeta Bicho + Eleição dentro da aba Diretoria
  function injetarNaDiretoria() {
    if (typeof tela === 'undefined' || tela !== 'diretoria') return;
    const wrap = document.querySelector('.fv-adm-wrap');
    if (!wrap || wrap.querySelector('.fv-pol-grid')) return;
    wrap.insertAdjacentHTML('beforeend', blocoBichoEleicaoHTML());
  }

  if (typeof render === 'function') {
    const _r = render;
    window.render = render = function () {
      const out = _r.apply(this, arguments);
      try { injetarNaDiretoria(); } catch (e) {}
      return out;
    };
  }

  const css = document.createElement('style');
  css.textContent = `
    .fv-pol-grid{display:grid !important;grid-template-columns:repeat(2,minmax(0,1fr)) !important;gap:14px !important}
    .fv-pol-bichos{display:grid !important;grid-template-columns:repeat(2,minmax(0,1fr)) !important;gap:8px !important}
    .fv-pol-b{background:#f8fafc;border:1.5px solid #e2e8f0;border-radius:10px;padding:9px 10px;text-align:left;cursor:pointer;display:flex !important;flex-direction:column !important;gap:2px}
    .fv-pol-b:hover{border-color:#16a34a;background:#fff}
    .fv-pol-b.on{background:#f0fdf4;border-color:#16a34a;box-shadow:0 0 0 2px rgba(22,163,74,.18)}
    .fv-pol-b b{font-size:.8rem;color:#0f172a}.fv-pol-b span{font-size:.86rem;font-weight:900;color:#16a34a}.fv-pol-b small{font-size:.7rem;color:#64748b}
    @media (max-width:860px){.fv-pol-grid{grid-template-columns:1fr !important}}
  `;
  document.head.appendChild(css);

  window.FOOTVR_POL = { bicho: definirBicho, eleicao: realizarEleicao };
})();
