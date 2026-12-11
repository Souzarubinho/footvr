/* =====================================================================
   FootVR · v6.9 · AUXILIAR TÉCNICO INTELIGENTE (1★ A 5★)
   ---------------------------------------------------------------------
   Onde fica: topo da tela Tática & Escalação
   Utilidade real no jogo:
   - Analisa o próximo adversário (estilo, linha, força e formação) e
     sugere o contra-esquema ideal (ex: Bloco Baixo + Contra-ataque
     contra Pressão Alta; Posse/Pontas contra Retranca).
   - Nível de 1★ a 5★: quanto mais estrelas o auxiliar tiver, mais
     precisa é a leitura tática e maior o bônus real de execução em
     campo (+1% a +7,5% dentro de matchup() quando você segue o plano).
   ===================================================================== */
(function () {
  'use strict';

  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const R = v => (typeof dinheiro === 'function' ? dinheiro(Math.round(v)) : 'R$ ' + Math.round(v));

  const MAPA_AUX_STAFF = {
    lucas_fontes: { est: 2, nome: 'Lucas Fontes', desc: 'Apoio tático em treinos coletivos e leitura básica do rival', bonus: 1.028 },
    emiliano_diaz: { est: 3, nome: 'Emiliano Díaz', desc: 'Boa leitura de blocos, vibração no vestiário e contra-ataques', bonus: 1.045 },
    cuquinha: { est: 4, nome: 'Cuquinha', desc: 'Análise avançada de espaço, marcação e bolas paradas', bonus: 1.06 },
    joao_martins: { est: 4, nome: 'João Martins', desc: 'Leitura cirúrgica de transições, marcação e ajustes no intervalo', bonus: 1.065 },
    pep_lijnders: { est: 5, nome: 'Pep Lijnders', desc: 'Elite mundial em pressão, leitura tática e ajustes decisivos', bonus: 1.08 }
  };

  function auxAtual() {
    if (!S) return MAPA_AUX_STAFF.lucas_fontes;
    if (typeof garantirComissao === 'function') garantirComissao();
    if (!S.auxTatico) S.auxTatico = { planoAtivo: null };
    const idAux = (S.comissao && S.comissao.aux) || 'lucas_fontes';
    if (MAPA_AUX_STAFF[idAux]) return MAPA_AUX_STAFF[idAux];
    const prof = (typeof PROFISSIONAIS_COMISSAO !== 'undefined' && Array.isArray(PROFISSIONAIS_COMISSAO.aux))
      ? PROFISSIONAIS_COMISSAO.aux.find(x => x.id === idAux) : null;
    if (prof) return { est: 3, nome: prof.nome, desc: prof.desc || 'Auxiliar Técnico da Comissão', bonus: 1.04 };
    return MAPA_AUX_STAFF.lucas_fontes;
  }

  const ESTILO_ROT = {
    posse: 'Toque de bola',
    contra: 'Contra-ataque',
    longa: 'Bola longa',
    pontas: 'Jogo pelas pontas',
    pressao: 'Pressão alta',
    retranca: 'Retranca',
    equilibrado: 'Equilibrado',
    tiki_taka: 'Tiki-Taka',
    gegenpress: 'Gegenpressing',
    vertical: 'Transição Vertical',
    funil: 'Funil Central',
    catenaccio: 'Catenaccio'
  };
  const LINHA_ROT = { baixa: 'Linha baixa', media: 'Linha média', alta: 'Linha alta' };
  const MENT_ROT = { defensiva: 'Defensiva', equilibrada: 'Equilibrada', ofensiva: 'Ofensiva' };

  function proximoAdversario() {
    try {
      if (!S || !S.calendario || !S.teams) return null;
      const d = S.calendario[S.dia];
      if (!d || typeof jogosDoDia !== 'function') return null;
      const j = jogosDoDia(d).find(x => x && (x.h === S.user || x.a === S.user));
      if (!j) return null;
      const oppId = j.h === S.user ? j.a : j.h;
      return { opp: S.teams[oppId], casa: j.h === S.user };
    } catch (e) {
      return null;
    }
  }

  function recomendarPlano(m, opp, casa, aux) {
    const oTac = (opp && opp.tac) || { estilo: 'equilibrado', linha: 'media', ment: 'equilibrada' };
    const diff = (m.base || 70) - ((opp && opp.base) || 70);
    let formacao = '4-3-3', estilo = 'equilibrado', linha = 'media', ment = 'equilibrada', motivo = '';

    if (diff <= -6) {
      formacao = '5-3-2'; estilo = 'contra'; linha = 'baixa'; ment = 'defensiva';
      motivo = `O ${opp.name} é mais forte no papel (força ${opp.base}). Fechar o bloco baixo com concentração e sair no contra-ataque rápido é a melhor forma de surpreender.`;
    } else if (oTac.estilo === 'pressao' || oTac.linha === 'alta') {
      formacao = '4-3-3'; estilo = 'contra'; linha = 'baixa'; ment = 'equilibrada';
      motivo = `O ${opp.name} joga em ${ESTILO_ROT[oTac.estilo] || oTac.estilo} com ${LINHA_ROT[oTac.linha] || 'linha adiantada'}. Bloco baixo + contra-ataque vai punir os espaços nas costas da defesa deles.`;
    } else if (oTac.estilo === 'retranca' || oTac.linha === 'baixa') {
      formacao = '4-2-3-1'; estilo = diff >= 3 ? 'pontas' : 'posse'; linha = 'alta'; ment = 'ofensiva';
      motivo = `O ${opp.name} tende a fechar a casinha em bloco baixo. ${ESTILO_ROT[estilo]} com linha alta vai abrir espaços e desgastar a marcação deles.`;
    } else if (oTac.estilo === 'posse') {
      formacao = '4-4-2'; estilo = 'pressao'; linha = 'media'; ment = 'equilibrada';
      motivo = `O ${opp.name} gosta de ter a bola. Pressionar a saída de bola quebra o ritmo deles e gera roubadas perto do gol.`;
    } else if (oTac.estilo === 'contra' || oTac.estilo === 'longa') {
      formacao = '4-1-4-1'; estilo = 'posse'; linha = 'baixa'; ment = 'equilibrada';
      motivo = `O ${opp.name} busca transições rápidas. Manter a linha protegida e controlar a bola tira a principal arma deles.`;
    } else {
      formacao = casa ? '4-3-3' : '4-2-3-1';
      estilo = casa ? 'pontas' : 'contra';
      linha = casa ? 'alta' : 'media';
      ment = casa ? 'ofensiva' : 'equilibrada';
      motivo = casa
        ? `Jogando em casa contra o ${opp.name}, vale impor ritmo com amplitude e linha alta desde o início.`
        : `Fora de casa contra o ${opp.name}, um bloco compacto pronto para acelerar no contra-ataque equilibra o duelo.`;
    }

    // Auxiliar de 1★ às vezes simplifica demais a leitura (dando incentivo real para evoluir para 3★-5★)
    if (aux.est === 1 && Math.abs(diff) < 6) {
      motivo += ' (Dica: um auxiliar 3★–5★ faz leitura mais profunda e gera bônus tático muito maior em campo.)';
    }
    return { formacao, estilo, linha, ment, motivo, oppId: opp.id, oppNome: opp.name, oppEstilo: oTac.estilo, oppLinha: oTac.linha };
  }

  // Bônus tático real consultado dentro de matchup() em app.js
  window.FV_AUX_BONUS = function (LA, LD) {
    try {
      if (!S || !S.auxTatico || !S.auxTatico.planoAtivo) return 1;
      const pl = S.auxTatico.planoAtivo;
      if (!LA || !LA.tac) return 1;
      if (LA.tac.estilo === pl.estilo && LA.tac.linha === pl.linha) {
        return auxAtual().bonus || 1.02;
      }
    } catch (e) {}
    return 1;
  };

  function aplicarPlano() {
    const m = typeof meu === 'function' ? meu() : null;
    const prox = proximoAdversario();
    if (!m || !prox || !prox.opp) return;
    const aux = auxAtual();
    const pl = recomendarPlano(m, prox.opp, prox.casa, aux);
    if (typeof FORMACOES !== 'undefined' && FORMACOES[pl.formacao]) {
      m.formacao = pl.formacao;
      m.posic = null;
    }
    m.tac = Object.assign({}, m.tac || {}, { estilo: pl.estilo, linha: pl.linha, ment: pl.ment });
    S.auxTatico.planoAtivo = { estilo: pl.estilo, linha: pl.linha, formacao: pl.formacao, dia: S.dia };
    if (typeof aviso === 'function') {
      aviso(`🧢 Plano de ${aux.nome} aplicado (${pl.formacao} · ${ESTILO_ROT[pl.estilo]} · ${LINHA_ROT[pl.linha]}) — bônus +${Math.round((aux.bonus - 1) * 1000) / 10}% em campo!`);
    }
    if (typeof salvar === 'function') salvar();
    if (typeof render === 'function') render();
  }

  function abrirComissao() {
    if (typeof ui !== 'undefined') { ui.estruturaAba = 'comissao'; }
    if (typeof irPara === 'function') { irPara('estrutura'); return; }
    if (typeof tela !== 'undefined') { tela = 'estrutura'; if (typeof render === 'function') render(); }
  }

  function auxFechado() {
    try { return sessionStorage.getItem('fv_aux_fechado') === '1'; } catch (e) { return false; }
  }
  function toggleAux(fechar) {
    try {
      if (fechar) sessionStorage.setItem('fv_aux_fechado', '1');
      else sessionStorage.removeItem('fv_aux_fechado');
    } catch (e) {}
    const el = document.getElementById('fv-aux-card');
    if (el) el.remove();
    injetarNaTatica();
  }

  function cardAuxiliarHtml() {
    const m = typeof meu === 'function' ? meu() : null;
    if (!m) return '';
    const aux = auxAtual();
    if (auxFechado()) {
      return `<div class="fv-aux-min" id="fv-aux-card">
        <button type="button" class="fv-aux-up" onclick="window.FOOTVR_AUX.toggle(false)">🧢 Mostrar Auxiliar Técnico (${esc(aux.nome)} · ${aux.est}/5)</button>
      </div>`;
    }
    const prox = proximoAdversario();
    const estrelas = `<span style="color:#f59e0b;letter-spacing:1px">${'★'.repeat(aux.est)}</span><span style="color:#cbd5e1;letter-spacing:1px">${'★'.repeat(5 - aux.est)}</span> <span style="font-size:.7rem;font-weight:800;background:#fef3c7;color:#92400e;padding:1px 6px;border-radius:999px">${aux.est}/5</span>`;
    const bonusPct = (Math.round((aux.bonus - 1) * 1000) / 10).toFixed(1).replace('.', ',');
    const corClube = (m && m.c1) || '#16a34a';

    let corpo = `<div class="fv-aux-msg">Sem partida agendada para hoje. Assim que houver confronto no calendário, seu auxiliar montará o relatório do adversário.</div>`;
    let btnAplicar = '';
    if (prox && prox.opp) {
      const pl = recomendarPlano(m, prox.opp, prox.casa, aux);
      const jaAplicado = m.tac && m.tac.estilo === pl.estilo && m.tac.linha === pl.linha && m.formacao === pl.formacao;
      corpo = `
        <div class="fv-aux-msg">
          <b>Próximo rival: ${esc(prox.opp.name)}</b> (${prox.casa ? 'em casa' : 'fora'} · força ${prox.opp.base || 70}) — ${esc(pl.motivo)}
        </div>
        <div class="fv-aux-pills">
          <span>📋 Esquema: <b>${pl.formacao}</b></span>
          <span>⚡ Estilo: <b>${ESTILO_ROT[pl.estilo]}</b></span>
          <span>📏 Bloco: <b>${LINHA_ROT[pl.linha]}</b></span>
          <span>🎯 Postura: <b>${MENT_ROT[pl.ment]}</b></span>
          <span class="ok">🔥 Bônus em campo: <b>+${bonusPct}%</b></span>
        </div>`;
      btnAplicar = jaAplicado
        ? `<span class="fv-aux-done">✓ Plano do Auxiliar ativo (+${bonusPct}% em campo)</span>`
        : `<button type="button" class="fv-aux-btn" onclick="window.FOOTVR_AUX.aplicar()">⚡ Aplicar plano do Auxiliar</button>`;
    }

    return `<section class="fv-aux-card" id="fv-aux-card" style="--c-aux:${esc(corClube)}">
      <div class="fv-aux-top">
        <div class="fv-aux-id">
          <span class="fv-aux-ic">🧢</span>
          <div>
            <b>Auxiliar Técnico: ${esc(aux.nome)} <span class="fv-aux-st">${estrelas}</span></b>
            <small>${esc(aux.desc)} · Bônus tático real: <b>+${bonusPct}%</b></small>
          </div>
        </div>
        <div class="fv-aux-acts">
          ${btnAplicar}
          <button type="button" class="fv-aux-up" onclick="window.FOOTVR_AUX.comissao()" title="Contratar ou trocar membros da Comissão Técnica">👥 Comissão Técnica</button>
          <button type="button" class="fv-aux-x" onclick="window.FOOTVR_AUX.toggle(true)" title="Fechar painel do Auxiliar">✕</button>
        </div>
      </div>
      ${corpo}
    </section>`;
  }

  function injetarNaTatica() {
    try {
      const existente = document.getElementById('fv-aux-card');
      const abaAtiva = (typeof ui !== 'undefined' && ui && ui.taticaAba) ? ui.taticaAba : 'taticas';
      if (typeof tela === 'undefined' || tela !== 'tatica' || abaAtiva !== 'taticas' || !S || !S.teams) {
        if (existente) existente.remove();
        return;
      }
      const cont = document.querySelector('#conteudo, .conteudo, main');
      if (!cont || existente) return;
      cont.insertAdjacentHTML('afterbegin', cardAuxiliarHtml());
    } catch (e) {}
  }

  // Conselho interativo do Auxiliar no Intervalo (45') e Comando Técnico com botões de 1 clique!
  function conselhosIntervalo(pt, k) {
    const o = k === 'h' ? 'a' : 'h';
    const L = pt.lados[k], LO = pt.lados[o];
    const tO = S.teams[LO.tid];
    const aux = auxAtual();
    const gp = (pt.gols || []).filter(g => g.t === k).length;
    const gc = (pt.gols || []).length - gp;
    const totPos = (pt.st.h.posse || 0) + (pt.st.a.posse || 0) || 1;
    const minhaPos = Math.round(((pt.st[k].posse || 0) / totPos) * 100);
    const finMeu = pt.st[k].fin || 0, finRiv = pt.st[o].fin || 0;
    const enMeu = Math.round(L.campo.filter(Boolean).reduce((s, id) => s + (L.en[id] || 80), 0) / Math.max(1, L.campo.filter(Boolean).length));
    const enRiv = Math.round(LO.campo.filter(Boolean).reduce((s, id) => s + (LO.en[id] || 80), 0) / Math.max(1, LO.campo.filter(Boolean).length));
    const dicas = [];

    if (finRiv >= finMeu + 3 && L.tac.linha === 'alta') {
      dicas.push({ txt: `Estamos sofrendo nas costas (${finRiv} chutes deles). Recuar a linha para Média/Baixa?`, acao: { linha: 'baixa', saida: 'direta' }, btn: 'Recuar linha' });
    }
    if (gp < gc && L.tac.ritmo !== 'frenetico') {
      dicas.push({ txt: `Estamos atrás no placar (${gp}×${gc}). Acelerar o ritmo para Frenético e ir pra cima?`, acao: { ritmo: 'frenetico', ment: 'ofensiva' }, btn: 'Ir pro abafa 🔥' });
    }
    if (gp > gc && pt.min >= 45 && L.tac.ritmo !== 'lento') {
      dicas.push({ txt: `Vantagem no placar (${gp}×${gc})! Cadenciar o ritmo para esfriar o jogo e poupar energia?`, acao: { ritmo: 'lento', cera: pt.min >= 70 ? '1' : '0' }, btn: 'Esfriar jogo 🐢' });
    }
    if ((LO.tac.estilo === 'pressao' || LO.tac.estilo === 'gegenpress') && L.tac.saida !== 'direta') {
      dicas.push({ txt: `O ${tO ? tO.short : 'rival'} está pressionando nossa saída. Ativar Ligação Direta + Transição Vertical?`, acao: { saida: 'direta', estilo: 'vertical' }, btn: 'Usar ligação direta' });
    }
    if (enMeu < 62 && (L.tac.estilo === 'pressao' || L.tac.estilo === 'gegenpress')) {
      dicas.push({ txt: `Nosso time caiu para ${enMeu}% de energia — manter pressão alta vai abrir buracos!`, acao: { estilo: 'equilibrado', ritmo: 'normal' }, btn: 'Dosar fôlego' });
    }
    if (enRiv < 65 && enMeu >= enRiv + 6 && L.tac.ritmo !== 'frenetico') {
      dicas.push({ txt: `O ${tO ? tO.short : 'rival'} está cansando (${enRiv}% vs ${enMeu}% nossos). Aumentar o ritmo para matar o jogo!`, acao: { ritmo: 'frenetico' }, btn: 'Acelerar ritmo' });
    }
    if (!dicas.length) {
      dicas.push({ txt: `Boa leitura (${minhaPos}% posse, ${finMeu}×${finRiv} chutes). Recomendo manter o plano atual e observar os cansados.`, acao: null, btn: 'Manter plano ✓' });
    }
    return { aux, dicas: dicas.slice(0, aux.est >= 3 ? 3 : 2) };
  }

  function aplicarDicaIntervalo(idx) {
    if (typeof live === 'undefined' || !live || !live.meu) return;
    const { dicas, aux } = conselhosIntervalo(live.meu, live.k);
    const d = dicas[idx];
    if (!d || !d.acao) {
      if (typeof aviso === 'function') aviso(`🧢 ${aux.nome}: "Combinado, seguimos firmes com o plano!"`);
      return;
    }
    const L = live.meu.lados[live.k], m = meu();
    Object.entries(d.acao).forEach(([k, v]) => {
      L.tac[k] = v;
      if (m && m.tac) m.tac[k] = v;
    });
    if (typeof lance === 'function') lance(live.meu, 'tatica', `🧢 Ajuste do auxiliar ${aux.nome} aplicado: ${d.btn}!`);
    if (typeof aviso === 'function') aviso(`⚡ Ajuste aplicado: ${d.btn}!`);
    if (typeof atualizarLive === 'function') atualizarLive();
    if (typeof renderModal === 'function') renderModal();
  }

  if (typeof analiseHtml === 'function') {
    const _ahAux = analiseHtml;
    window.analiseHtml = analiseHtml = function () {
      let html = _ahAux.apply(this, arguments);
      try {
        if (typeof live !== 'undefined' && live && live.meu) {
          const { aux, dicas } = conselhosIntervalo(live.meu, live.k);
          const est = `<span style="color:#f59e0b">${'★'.repeat(aux.est)}</span><span style="color:#cbd5e1">${'★'.repeat(5 - aux.est)}</span> (${aux.est}/5)`;
          const box = `<div class="fv-aux-int">
            <div class="fv-aux-int-hd"><span>🧢 Papo do Auxiliar (${esc(aux.nome)} <b style="color:#d97706">${est}</b>)</span></div>
            <div class="fv-aux-int-list">${dicas.map((d, i) => `<div class="fv-aux-int-row"><span>${esc(d.txt)}</span><button type="button" onclick="window.FOOTVR_AUX.aplicarDica(${i})">${esc(d.btn)}</button></div>`).join('')}</div>
          </div>`;
          html = box + html;
        }
      } catch (e) {}
      return html;
    };
  }

  if (typeof render === 'function') {
    const _r = render;
    window.render = render = function () {
      const res = _r.apply(this, arguments);
      injetarNaTatica();
      return res;
    };
  }

  const css = document.createElement('style');
  css.textContent = `
    .fv-aux-card{background:#ffffff;color:#0f172a;border-radius:16px;padding:16px 18px;margin:16px 24px 12px;border:1px solid #e2e8f0;border-left:5px solid var(--c-aux,#16a34a);box-shadow:0 4px 14px rgba(15,23,42,.05);font-family:var(--fonte,Inter,sans-serif)}
    .fv-aux-min{margin:14px 24px 4px;display:flex;justify-content:flex-end}
    .fv-aux-x{width:34px;height:34px;border-radius:10px;border:1px solid #cbd5e1;background:#fff;color:#64748b;font:800 .86rem var(--fonte,Inter,sans-serif);cursor:pointer;display:grid;place-items:center}
    .fv-aux-x:hover{background:#fee2e2;border-color:#fca5a5;color:#b91c1c}
    @media (max-width:768px){.fv-aux-card{margin:10px 10px 10px}.fv-aux-min{margin:10px 10px 4px}}
    .fv-aux-top{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;margin-bottom:10px}
    .fv-aux-id{display:flex;align-items:center;gap:10px}
    .fv-aux-ic{width:40px;height:40px;border-radius:12px;background:#f1f5f9;border:1px solid #e2e8f0;display:grid;place-items:center;font-size:1.3rem;flex:none}
    .fv-aux-id b{display:block;font-size:.95rem;font-weight:900;color:#0f172a}
    .fv-aux-id small{display:block;font-size:.75rem;color:#475569;margin-top:2px}
    .fv-aux-id small b{display:inline;color:#15803d;font-size:.75rem}
    .fv-aux-st{color:#f59e0b;letter-spacing:1px;margin-left:4px}
    .fv-aux-acts{display:flex;gap:8px;flex-wrap:wrap;align-items:center}
    .fv-aux-btn{border:0;background:#16a34a;color:#fff;border-radius:10px;padding:8px 14px;font:800 .8rem var(--fonte,Inter,sans-serif);cursor:pointer;box-shadow:0 2px 6px rgba(22,163,74,.25)}
    .fv-aux-btn:hover{background:#15803d}
    .fv-aux-up{border:1px solid #cbd5e1;background:#f8fafc;color:#334155;border-radius:10px;padding:8px 12px;font:800 .78rem var(--fonte,Inter,sans-serif);cursor:pointer}
    .fv-aux-up:hover{background:#e2e8f0;color:#0f172a}
    .fv-aux-done{font:800 .78rem var(--fonte,Inter,sans-serif);color:#15803d;background:#dcfce7;border:1px solid #86efac;padding:7px 12px;border-radius:10px}
    .fv-aux-msg{font-size:.83rem;color:#334155;line-height:1.45;background:#f8fafc;border:1px solid #f1f5f9;border-radius:10px;padding:10px 12px}
    .fv-aux-msg b{color:#0f172a}
    .fv-aux-pills{display:flex;flex-wrap:wrap;gap:6px;margin-top:9px}
    .fv-aux-pills span{font-size:.74rem;color:#475569;background:#f1f5f9;border:1px solid #e2e8f0;border-radius:999px;padding:4px 10px}
    .fv-aux-pills span b{color:#0f172a}
    .fv-aux-pills span.ok{background:#dcfce7;color:#166534;border-color:#86efac}
    .fv-aux-pills span.ok b{color:#14532d}
    .fv-aux-int{background:linear-gradient(135deg,#fffbeb,#fef3c7);border:1.5px solid #fcd34d;border-radius:12px;padding:10px 12px;margin-bottom:10px;font-family:var(--fonte,Inter,sans-serif)}
    .fv-aux-int-hd{font-size:.76rem;font-weight:900;color:#78350f;text-transform:uppercase;letter-spacing:.03em;margin-bottom:7px}
    .fv-aux-int-list{display:flex;flex-direction:column;gap:6px}
    .fv-aux-int-row{display:flex;justify-content:space-between;align-items:center;gap:8px;background:#fff;border:1px solid #fde68a;border-radius:9px;padding:7px 10px;font-size:.78rem;color:#1e293b;font-weight:600}
    .fv-aux-int-row button{border:0;background:#16a34a;color:#fff;border-radius:8px;padding:5px 10px;font:800 .73rem var(--fonte,Inter,sans-serif);cursor:pointer;white-space:nowrap;flex:none}
    .fv-aux-int-row button:hover{background:#15803d}
  `;
  document.head.appendChild(css);

  window.FOOTVR_AUX = { aplicar: aplicarPlano, comissao: abrirComissao, atual: auxAtual, aplicarDica: aplicarDicaIntervalo, toggle: toggleAux };
})();
