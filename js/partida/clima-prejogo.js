/* =====================================================================
   FootVR · v7.1 · CLIMA PRÉ-JOGO: GUERRA PSICOLÓGICA, MOSAICO & TABUS
   ---------------------------------------------------------------------
   Onde fica: Início (Hub) — card pré-jogo antes de entrar em campo
   Utilidade real no jogo:
   1. Guerra Psicológica com o Técnico Rival: provocar, elogiar ou
      manter silêncio mexe na forma, cartões e pressão nos 2 times.
   2. Mosaico & Corredor de Fogo (jogos em casa): cria "Efeito Caldeirão"
      real nos primeiros 25 min (+forma para você, −forma pro visitante)
      e sobe o apoio da torcida + bilheteria.
   3. Tabus & Freguesias: acompanha seu retrospecto real contra cada
      adversário. Quebrar tabu dá explosão de moral, torcida e manchete!
   ===================================================================== */
(function () {
  'use strict';

  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const R = v => (typeof dinheiro === 'function' ? dinheiro(Math.round(v)) : 'R$ ' + Math.round(v));

  function estadoClima() {
    if (!S) return null;
    if (!S.climaPre || S.climaPre.v !== 1) {
      S.climaPre = { v: 1, hist: {}, diaAcao: -1, guerra: null, mosaico: null };
    }
    return S.climaPre;
  }

  function proximoJogoInfo() {
    try {
      if (!S || !S.calendario || !S.teams) return null;
      const d = S.calendario[S.dia];
      if (!d || typeof jogosDoDia !== 'function') return null;
      const j = jogosDoDia(d).find(x => x && (x.h === S.user || x.a === S.user));
      if (!j) return null;
      const casa = j.h === S.user;
      const opp = S.teams[casa ? j.a : j.h];
      if (!opp) return null;
      const ehDecisao = d.tipo === 'copa' || d.tipo === 'lib' || d.tipo === 'sula' || /final|semi|quartas/i.test(String(d.fase || ''));
      return { j, d, casa, opp, ehDecisao };
    } catch (e) {
      return null;
    }
  }

  function chaveDia() {
    return `${S.temporada || 1}-${S.dia || 0}`;
  }

  function escolherGuerra(tipo) {
    const st = estadoClima(), prox = proximoJogoInfo(), m = typeof meu === 'function' ? meu() : null;
    if (!st || !prox || !m) return;
    const ch = chaveDia();
    st.guerra = { ch, tipo, oppId: prox.opp.id, oppNome: prox.opp.name, tecRiv: prox.opp.manager || 'Técnico adversário' };
    if (tipo === 'provocar') {
      if (typeof noticia === 'function') noticia(`🔥 CLIMA QUENTE: ${S.tecnico || 'Técnico'} provoca o ${prox.opp.name}: "Eles sentem jogar contra o ${m.short}. Vamos pra cima!"`);
      if (typeof aviso === 'function') aviso(`🔥 Provocação feita! O ${m.short} entra pilhado — mas o jogo vai ficar quente!`);
    } else if (tipo === 'elogiar') {
      if (typeof noticia === 'function') noticia(`🤝 RESPEITO: ${S.tecnico || 'Técnico'} elogia o trabalho do ${prox.opp.name} antes do duelo: "Jogo grande, confiamos no nosso plano."`);
      if (typeof aviso === 'function') aviso('🤝 Elogio feito: tirou o peso das costas do seu elenco!');
    } else {
      if (typeof aviso === 'function') aviso('🤐 Silêncio e foco fechado antes da partida.');
    }
    if (typeof salvar === 'function') salvar();
    if (typeof render === 'function') render();
  }

  function escolherMosaico(tipo) {
    const st = estadoClima(), prox = proximoJogoInfo(), m = typeof meu === 'function' ? meu() : null;
    if (!st || !prox || !prox.casa || !m) return;
    const ch = chaveDia();
    if (tipo === 'fogo') {
      const custo = 150;
      if (m.caixa < custo) {
        if (typeof aviso === 'function') aviso(`Caixa insuficiente (${R(custo)}).`);
        return;
      }
      m.caixa -= custo;
      if (typeof lancar === 'function') lancar(`Mosaico 3D & Corredor de Fogo (${prox.opp.short})`, -custo);
      if (typeof ajustaClima === 'function') ajustaClima(3, 0);
      if (typeof noticia === 'function') noticia(`🏟️ FESTA NA ARQUIBANCADA: Torcida do ${m.name} prepara mosaico 3D e corredor de fogo contra o ${prox.opp.name}!`);
      if (typeof aviso === 'function') aviso('🔥 Mosaico 3D + Corredor de Fogo confirmados! Caldeirão garantido nos 25 min iniciais!');
    } else {
      if (typeof ajustaClima === 'function') ajustaClima(1, 0);
      if (typeof aviso === 'function') aviso('🎉 Festa com bandeirões confirmada na arquibancada!');
    }
    st.mosaico = { ch, tipo, oppId: prox.opp.id };
    if (typeof salvar === 'function') salvar();
    if (typeof render === 'function') render();
  }

  // Aplica efeitos reais da Guerra Psicológica, Mosaico e Freguesia dentro da partida!
  if (typeof minuto === 'function') {
    const _mnClima = minuto;
    window.minuto = minuto = function (pt) {
      try {
        if (pt && pt.lados && (pt.h === S.user || pt.a === S.user)) {
          const st = estadoClima();
          const k = pt.h === S.user ? 'h' : 'a', o = k === 'h' ? 'a' : 'h';
          const L = pt.lados[k], LO = pt.lados[o];
          const ch = chaveDia();

          if (!pt._climaPreAplicado && st) {
            pt._climaPreAplicado = 1;
            L.forma = L.forma || {}; LO.forma = LO.forma || {};

            // 1. Guerra Psicológica
            if (st.guerra && st.guerra.ch === ch) {
              if (st.guerra.tipo === 'provocar') {
                L.campo.filter(Boolean).forEach(id => { L.forma[id] = (L.forma[id] || 0) + 2.0; });
                // Rival ou sente a pressão (-1.2) ou entra mordido (+1.0)
                const dRiv = Math.random() < 0.62 ? -1.4 : 1.0;
                LO.campo.filter(Boolean).forEach(id => { LO.forma[id] = (LO.forma[id] || 0) + dRiv; });
                pt.rigor = (pt.rigor || 1) * 1.32;
                if (typeof lance === 'function') lance(pt, 'info', dRiv < 0
                  ? `🔥 Guerra psicológica funcionou! Clima quente em campo e o ${S.teams[LO.tid].short} parece nervoso.`
                  : `🔥 Provocação esquentou o jogo! Os dois times entram dividindo forte (jogo pegado).`);
              } else if (st.guerra.tipo === 'elogiar') {
                L.campo.filter(Boolean).forEach(id => { L.forma[id] = (L.forma[id] || 0) + 1.4; });
                if (typeof lance === 'function') lance(pt, 'info', `🤝 Time entrou leve e concentrado após o discurso equilibrado na imprensa.`);
              }
            }

            // 2. Mosaico & Corredor de Fogo (Efeito Caldeirão nos primeiros 25 minutos!)
            if (st.mosaico && st.mosaico.ch === ch && pt.h === S.user) {
              const boost = st.mosaico.tipo === 'fogo' ? 2.4 : 1.0;
              const debuff = st.mosaico.tipo === 'fogo' ? -1.8 : -0.6;
              L.campo.filter(Boolean).forEach(id => { L.forma[id] = (L.forma[id] || 0) + boost; });
              LO.campo.filter(Boolean).forEach(id => { LO.forma[id] = (LO.forma[id] || 0) + debuff; });
              pt._caldeiraoAte = st.mosaico.tipo === 'fogo' ? 25 : 15;
              pt._caldeiraoVal = { boost, debuff };
              if (typeof lance === 'function') lance(pt, 'info', st.mosaico.tipo === 'fogo'
                ? `🏟️ CALDEIRÃO! Mosaico 3D e corredor de fogo da torcida fazem o estádio tremer nos primeiros 25 minutos!`
                : `🎉 Arquibancada em festa com bandeirões empurra o time no início!`);
            }

            // 3. Freguesia ativa (3+ jogos invicto contra o rival)
            const hR = st.hist[LO.tid];
            if (hR && hR.invicto >= 3) {
              L.campo.filter(Boolean).forEach(id => { L.forma[id] = (L.forma[id] || 0) + 1.2; });
              if (typeof lance === 'function') lance(pt, 'info', `📊 Confiança em alta: você está invicto há ${hR.invicto} jogos contra o ${S.teams[LO.tid].name}!`);
            }
          }

          // Retira o efeito caldeirão após os 25 min iniciais para ser realista
          if (pt._caldeiraoAte && pt.min === pt._caldeiraoAte && pt._caldeiraoVal) {
            const { boost, debuff } = pt._caldeiraoVal;
            L.campo.filter(Boolean).forEach(id => { L.forma[id] = (L.forma[id] || 0) - boost * 0.7; });
            LO.campo.filter(Boolean).forEach(id => { LO.forma[id] = (LO.forma[id] || 0) - debuff * 0.7; });
            pt._caldeiraoAte = 0;
          }
        }
      } catch (e) {}
      return _mnClima.apply(this, arguments);
    };
  }

  // Registra retrospecto real (Tabus & Freguesias) após cada partida oficial do usuário
  if (typeof posResultadoUsuario === 'function') {
    const _prClima = posResultadoUsuario;
    window.posResultadoUsuario = posResultadoUsuario = function () {
      const r0 = _prClima.apply(this, arguments);
      try {
        if (!live || live.amistoso || !live.meu) return r0;
        const ch = chaveDia();
        if (window._FV_CLIMA_POS === ch) return r0;
        window._FV_CLIMA_POS = ch;
        const pt = live.meu, k = pt.h === S.user ? 'h' : 'a', o = k === 'h' ? 'a' : 'h';
        const oppId = pt.lados[o].tid, opp = S.teams[oppId], m = meu();
        if (!opp || !m) return r0;
        const gp = (pt.gols || []).filter(g => g.t === k).length;
        const gc = (pt.gols || []).length - gp;
        const res = gp > gc ? 'V' : gp < gc ? 'D' : 'E';
        const st = estadoClima();
        const h = st.hist[oppId] = st.hist[oppId] || { j: 0, v: 0, e: 0, d: 0, invicto: 0, jejum: 0 };
        const jejumAntes = h.jejum || 0;
        h.j++;
        if (res === 'V') { h.v++; h.invicto++; h.jejum = 0; }
        else if (res === 'E') { h.e++; h.invicto++; h.jejum++; }
        else { h.d++; h.invicto = 0; h.jejum++; }

        // Quebra de Tabu!
        if (res === 'V' && jejumAntes >= 3) {
          (m.players || []).forEach(p => { p.morale = Math.min(100, (p.morale || 70) + 6); });
          if (typeof ajustaClima === 'function') ajustaClima(5, 3);
          if (typeof noticia === 'function') noticia(`🔥 FIM DO TABU! ${m.name} vence o ${opp.name} (${gp}×${gc}) e encerra jejum de ${jejumAntes} jogos!`);
          if (typeof inbox === 'function') inbox('imp', `🏆 Tabu quebrado contra o ${opp.name}!`, `Vitória histórica por ${gp}×${gc} que encerra o jejum de ${jejumAntes} jogos sem vencer o ${opp.name}. Moral do elenco +6 e torcida em festa (+5)!`);
        }
        // Cobrança extra se provocou na imprensa e perdeu!
        if (res === 'D' && st.guerra && st.guerra.ch === ch && st.guerra.tipo === 'provocar') {
          if (typeof ajustaClima === 'function') ajustaClima(-3, -2);
          if (typeof noticia === 'function') noticia(`📰 REPERCUSSÃO: Provocação de ${S.tecnico || 'Técnico'} sai pela culatra após derrota para o ${opp.name}.`);
        }
      } catch (e) {}
      return r0;
    };
  }

  function cardPreJogoHtml() {
    const prox = proximoJogoInfo(), st = estadoClima(), m = typeof meu === 'function' ? meu() : null;
    if (!prox || !st || !m) return '';
    const ch = chaveDia(), opp = prox.opp;
    const h = st.hist[opp.id] || { j: 0, v: 0, e: 0, d: 0, invicto: 0, jejum: 0 };
    const guerraAt = st.guerra && st.guerra.ch === ch ? st.guerra.tipo : null;
    const mosAt = st.mosaico && st.mosaico.ch === ch ? st.mosaico.tipo : null;

    let badgeTabu = `<span class="fv-cl-pill nt">🆕 1º confronto na sua era</span>`;
    if (h.j > 0) {
      if (h.invicto >= 3) badgeTabu = `<span class="fv-cl-pill ok">🔥 Freguesia · ${h.invicto} jogos invicto (${h.v}V ${h.e}E ${h.d}D)</span>`;
      else if (h.jejum >= 3) badgeTabu = `<span class="fv-cl-pill bad">⚠️ Tabu: ${h.jejum} jogos sem vencer (${h.v}V ${h.e}E ${h.d}D)</span>`;
      else badgeTabu = `<span class="fv-cl-pill nt">📊 Histórico: ${h.v}V · ${h.e}E · ${h.d}D contra ${esc(opp.short || opp.name)}</span>`;
    }

    return `<section class="at-card fv-cl-card" id="fv-clima-pre">
      <div class="fv-cl-hd">
        <div>
          <span class="fv-cl-eye">⚔️ Bastidores Pré-Jogo · ${esc(m.short)} × ${esc(opp.short)} (${prox.casa ? 'em casa' : 'fora'})</span>
          <h3>Guerra Psicológica, Arquibancada & Tabus</h3>
        </div>
        ${badgeTabu}
      </div>
      <div class="fv-cl-grid">
        <div class="fv-cl-box">
          <b>🎙️ Recado na imprensa para ${esc(opp.manager || 'o técnico rival')}</b>
          <small>Mexe na motivação, nervosismo e pegada dos dois times em campo.</small>
          ${guerraAt
            ? `<div class="fv-cl-done">✓ Postura definida: <b>${guerraAt === 'provocar' ? '🔥 Provocação (clima quente!)' : guerraAt === 'elogiar' ? '🤝 Elogio equilibrado' : '🤐 Silêncio e foco'}</b></div>`
            : `<div class="fv-cl-btns">
                <button type="button" class="hot" onclick="window.FOOTVR_CLIMA.guerra('provocar')">🔥 Provocar</button>
                <button type="button" class="ok" onclick="window.FOOTVR_CLIMA.guerra('elogiar')">🤝 Elogiar</button>
                <button type="button" onclick="window.FOOTVR_CLIMA.guerra('silencio')">🤐 Silêncio</button>
              </div>`}
        </div>
        ${prox.casa ? `
          <div class="fv-cl-box">
            <b>🏟️ Festa da Torcida no Estádio (Jogo em Casa)</b>
            <small>Mosaico 3D + corredor de fogo cria Efeito Caldeirão nos primeiros 25 min!</small>
            ${mosAt
              ? `<div class="fv-cl-done">✓ Arquibancada pronta: <b>${mosAt === 'fogo' ? '🔥 Mosaico 3D + Corredor de Fogo (+caldeirão 25 min!)' : '🎉 Bandeirões na arquibancada'}</b></div>`
              : `<div class="fv-cl-btns">
                  <button type="button" class="hot" onclick="window.FOOTVR_CLIMA.mosaico('fogo')">🔥 Mosaico 3D · ${R(150)}</button>
                  <button type="button" class="ok" onclick="window.FOOTVR_CLIMA.mosaico('simples')">🎉 Bandeirões (Grátis)</button>
                </div>`}
          </div>
        ` : `
          <div class="fv-cl-box">
            <b>✈️ Jogo fora de casa</b>
            <small>O mando é do ${esc(opp.name)}. A festa de mosaico fica disponível no próximo jogo em casa.</small>
            <div class="fv-cl-done" style="background:#f8fafc;color:#475569;border-color:#e2e8f0">🎯 Dica: se quebrar um tabu fora de casa, a moral do elenco explode (+6)!</div>
          </div>
        `}
      </div>
    </section>`;
  }

  function injetarNoHub() {
    try {
      if (typeof tela === 'undefined' || tela !== 'hub' || !S || !S.teams) return;
      const hubAba = (typeof ui !== 'undefined' && ui && ui.hubAba) ? ui.hubAba : 'visao';
      // Organizado: só aparece na aba "Próxima partida" ou dentro da sub-aba "Jogos" da Visão geral
      if (hubAba !== 'proxima' && hubAba !== 'visao') return;
      if (document.getElementById('fv-clima-pre')) return;
      const html = cardPreJogoHtml();
      if (!html) return;
      const hub = document.querySelector('.v32-hub');
      const cont = hub || document.querySelector('.v32-content, #conteudo, .conteudo, main');
      if (!cont) return;
      cont.insertAdjacentHTML('beforeend', html);
      const el = document.getElementById('fv-clima-pre');
      if (el && hubAba === 'visao') el.dataset.inicioAba = 'jogos';
    } catch (e) {}
  }

  if (typeof render === 'function') {
    const _rClima = render;
    window.render = render = function () {
      const res = _rClima.apply(this, arguments);
      injetarNoHub();
      return res;
    };
  }

  const css = document.createElement('style');
  css.textContent = `
    .fv-cl-card{background:#fff;border:1px solid #e2e8f0;border-radius:16px;padding:15px 18px;margin:12px 0;font-family:var(--fonte,Inter,sans-serif)}
    .fv-cl-hd{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:10px}
    .fv-cl-eye{display:block;font-size:.66rem;font-weight:800;letter-spacing:.08em;text-transform:uppercase;color:#ea580c}
    .fv-cl-hd h3{margin:2px 0 0;font:900 1.12rem 'Barlow Condensed',sans-serif;text-transform:uppercase;color:#0f172a}
    .fv-cl-pill{font-size:.73rem;font-weight:800;padding:4px 10px;border-radius:999px}
    .fv-cl-pill.ok{background:#dcfce7;color:#166534;border:1px solid #86efac}
    .fv-cl-pill.bad{background:#fee2e2;color:#991b1b;border:1px solid #fca5a5}
    .fv-cl-pill.nt{background:#f1f5f9;color:#334155;border:1px solid #cbd5e1}
    .fv-cl-grid{display:grid;grid-template-columns:1fr 1fr;gap:10px}
    .fv-cl-box{background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:11px 13px;display:flex;flex-direction:column;gap:5px}
    .fv-cl-box b{font-size:.84rem;color:#0f172a}
    .fv-cl-box small{font-size:.74rem;color:#64748b;line-height:1.35}
    .fv-cl-btns{display:flex;flex-wrap:wrap;gap:6px;margin-top:4px}
    .fv-cl-btns button{border:1px solid #cbd5e1;background:#fff;color:#0f172a;border-radius:9px;padding:6px 11px;font:800 .76rem var(--fonte,Inter,sans-serif);cursor:pointer}
    .fv-cl-btns button.hot{background:#dc2626;border-color:#dc2626;color:#fff}
    .fv-cl-btns button.hot:hover{background:#b91c1c}
    .fv-cl-btns button.ok{background:#16a34a;border-color:#16a34a;color:#fff}
    .fv-cl-btns button.ok:hover{background:#15803d}
    .fv-cl-done{margin-top:4px;font-size:.76rem;font-weight:700;color:#166534;background:#f0fdf4;border:1px solid #bbf7d0;border-radius:9px;padding:7px 10px}
    @media (max-width:760px){.fv-cl-grid{grid-template-columns:1fr}}
    .fv-cl-card{position:relative;overflow:hidden;background:linear-gradient(180deg,#fff 0%,#f8fbff 100%);box-shadow:0 1px 2px rgba(15,23,42,.06),0 14px 30px -18px rgba(15,23,42,.35);padding:20px 20px 16px}
    .fv-cl-card::before{content:"";position:absolute;left:0;top:0;right:0;height:4px;background:linear-gradient(90deg,#ea580c,#dc2626 55%,#f59e0b)}
    .fv-cl-box{border-radius:14px;background:#fff;box-shadow:0 1px 2px rgba(15,23,42,.05);transition:transform .15s ease,box-shadow .15s ease}
    .fv-cl-box:hover{transform:translateY(-1px);box-shadow:0 8px 18px -12px rgba(15,23,42,.4)}
    .fv-cl-box b{font-size:.92rem;display:flex;align-items:center;gap:6px}
    .fv-cl-box small{font-size:.8rem}
    .fv-cl-btns button{border-radius:999px;padding:7px 14px;box-shadow:0 2px 0 rgba(15,23,42,.08);transition:transform .12s ease,filter .12s ease}
    .fv-cl-btns button:hover{transform:translateY(-1px);filter:brightness(1.05)}
    .fv-cl-btns button.hot{background:linear-gradient(180deg,#ef4444,#dc2626);box-shadow:0 3px 0 #991b1b}
    .fv-cl-btns button.ok{background:linear-gradient(180deg,#22c55e,#16a34a);box-shadow:0 3px 0 #166534}
    .fv-cl-done{border-radius:999px;text-align:center}
  `;
  document.head.appendChild(css);

  window.FOOTVR_CLIMA = { guerra: escolherGuerra, mosaico: escolherMosaico };
})();
