/* =====================================================================
   FootVR · v7.7 · VENDA DE MANDO, CLÁUSULA DE RECOMPRA & JOGO DE DESPEDIDA
   ---------------------------------------------------------------------
   1. 🏟️ Venda de Mando de Campo:
      - Onde fica: Início (Hub), abaixo da Concentração Pré-Jogo, antes de
        jogos em casa do Brasileirão ou Estadual.
      - Efeito real: entra R$ 800 mil–R$ 2,2 mi no caixa na hora, neutraliza
        o fator casa na partida (estádio neutro, sem mosaico) e gera
        cobrança da torcida se perder ou elogio da diretoria se vencer.
   2. 🔁 Cláusula de Recompra (Buy-Back):
      - Onde fica: Mesa de Negociação (ao vender atleta <= 24 anos) +
        card "Cláusulas de Recompra Ativas" em Finanças.
      - Efeito real: trava preço de recompra por 2 temporadas; se o atleta
        explodir no outro clube, você recomprá-lo em 1 clique pelo valor
        combinado!
   3. 🎉 Jogo de Despedida de Ídolo:
      - Onde fica: Ficha de qualquer veterano (34+ anos) no seu elenco +
        card de homenagem no Início (Hub) quando houver veterano 35+.
      - Efeito real: realiza amistoso festivo com placar comemorativo,
        gera renda extra de bilheteria no caixa, +5 torcida, +6 moral no
        elenco e manchete histórica.
   ===================================================================== */
(function () {
  'use strict';

  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const R = v => (typeof dinheiro === 'function' ? dinheiro(Math.round(v)) : 'R$ ' + Math.round(v));
  const cl = (v, a, b) => Math.max(a, Math.min(b, v));
  const chaveDia = () => `${(S && S.temporada) || 1}-${(S && S.dia) || 0}`;

  function proximoJogoCasa() {
    try {
      if (!S || !S.calendario || !S.teams || typeof jogosDoDia !== 'function') return null;
      const d = S.calendario[S.dia];
      if (!d) return null;
      // Só Brasileirão / Estadual (não permite vender mando em Libertadores, Sula ou mata-mata decisivo)
      if (d.tipo === 'lib' || d.tipo === 'sula' || d.tipo === 'copa' || /final|semi/i.test(String(d.fase || ''))) return null;
      const j = jogosDoDia(d).find(x => x && x.h === S.user);
      if (!j) return null;
      const opp = S.teams[j.a];
      if (!opp) return null;
      return { j, d, opp };
    } catch (e) { return null; }
  }

  /* =====================================================================
     1. 🏟️ VENDA DE MANDO DE CAMPO
     ===================================================================== */
  const PRACAS = [
    { cidade: 'Brasília (DF)', estadio: 'Estádio Mané Garrincha', mult: 1.15 },
    { cidade: 'Manaus (AM)', estadio: 'Arena da Amazônia', mult: 1.05 },
    { cidade: 'Cariacica (ES)', estadio: 'Estádio Kleber Andrade', mult: 0.95 },
    { cidade: 'Belém (PA)', estadio: 'Novo Mangueirão', mult: 1.08 }
  ];

  function ofertaMandoHoje(prox) {
    if (!prox || !S) return null;
    const ch = chaveDia();
    if (!S.mandoVendido) S.mandoVendido = { ch: '', oferta: null, vendido: false };
    if (S.mandoVendido.ch !== ch) {
      const m = typeof meu === 'function' ? meu() : null;
      const idx = ((S.dia || 0) + (prox.opp.id || 0)) % PRACAS.length;
      const pr = PRACAS[idx];
      const peso = ((m && m.base) || 72) + (prox.opp.base || 70);
      const val = Math.round((800 + Math.max(0, peso - 130) * 32) * pr.mult / 50) * 50;
      S.mandoVendido = {
        ch,
        vendido: false,
        oferta: { cidade: pr.cidade, estadio: pr.estadio, valor: cl(val, 800, 2200), oppId: prox.opp.id, oppNome: prox.opp.name }
      };
    }
    return S.mandoVendido;
  }

  function venderMandoHoje() {
    const prox = proximoJogoCasa();
    const m = typeof meu === 'function' ? meu() : null;
    if (!prox || !m) return;
    const st = ofertaMandoHoje(prox);
    if (!st || st.vendido || !st.oferta) return;
    st.vendido = true;
    m.caixa += st.oferta.valor;
    if (typeof lancar === 'function') lancar(`Venda de mando (${st.oferta.cidade} · ${prox.opp.short})`, st.oferta.valor);
    // Desativa mosaico em casa se não tiver sido pago
    if (S.climaPre && S.climaPre.mosaico && S.climaPre.mosaico.ch === chaveDia()) {
      S.climaPre.mosaico = null;
    }
    if (typeof noticia === 'function') noticia(`🏟️ MANDO VENDIDO: ${m.name} aceita oferta de ${R(st.oferta.valor)} e leva o duelo contra o ${prox.opp.name} para o ${st.oferta.estadio}, em ${st.oferta.cidade}!`);
    if (typeof aviso === 'function') aviso(`💰 Mando vendido! +${R(st.oferta.valor)} no caixa. Jogo será em estádio neutro (${st.oferta.cidade}).`);
    if (typeof salvar === 'function') salvar();
    if (typeof render === 'function') render();
  }

  function injetarMandoHub() {
    if (typeof tela === 'undefined' || tela !== 'hub' || !S) return;
    const hubAba = (typeof ui !== 'undefined' && ui && ui.hubAba) ? ui.hubAba : 'visao';
    if (hubAba !== 'proxima' && hubAba !== 'visao') return;
    if (document.getElementById('fv-mando-card')) return;
    const prox = proximoJogoCasa();
    if (!prox) return;
    const st = ofertaMandoHoje(prox);
    if (!st || !st.oferta) return;
    const of = st.oferta;
    const html = `<section class="fv-v77-card" id="fv-mando-card">
      <div class="fv-v77-hd">
        <div>
          <span class="fv-v77-eye">🏟️ Operação Comercial · Jogo em Casa × ${esc(prox.opp.short || prox.opp.name)}</span>
          <h4>Proposta de Venda de Mando de Campo</h4>
        </div>
        <span class="fv-v77-pill ${st.vendido ? 'ok' : ''}">${st.vendido ? '✅ Mando vendido' : `💰 Oferta: ${R(of.valor)}`}</span>
      </div>
      ${st.vendido ? `
        <div class="fv-v77-done">
          ✓ Partida transferida para o <b>${esc(of.estadio)} (${esc(of.cidade)})</b> · <b>+${R(of.valor)}</b> já creditados no caixa. O jogo será em estádio neutro (sem fator casa).
        </div>
      ` : `
        <div class="fv-v77-row">
          <div style="flex:1;min-width:220px">
            <p style="margin:0 0 4px;font-size:.82rem;color:#334155">Empresários oferecem <b>${R(of.valor)} à vista</b> para levar <b>${esc(meu().short)} × ${esc(prox.opp.short)}</b> ao <b>${esc(of.estadio)}</b>, em <b>${esc(of.cidade)}</b>.</p>
            <small style="color:#64748b;font-size:.73rem">⚠️ Você perde a vantagem de jogar em casa (estádio neutro). Se perder, a torcida protesta (−4); se vencer, a diretoria elogia (+2).</small>
          </div>
          <button type="button" class="fv-v77-btn" onclick="window.FOOTVR_V77.venderMando()">💰 Vender Mando (+${R(of.valor)})</button>
        </div>
      `}
    </section>`;

    const conc = document.getElementById('fv-conc-card') || document.getElementById('fv-clima-pre');
    if (conc) conc.insertAdjacentHTML('afterend', html);
    else {
      const cont = document.querySelector('.v32-hub, .v32-content, #conteudo, .conteudo, main');
      if (cont) cont.insertAdjacentHTML('beforeend', html);
    }
    const el = document.getElementById('fv-mando-card');
    if (el && hubAba === 'visao') el.dataset.inicioAba = 'jogos';
  }

  /* =====================================================================
     2. 🔁 CLÁUSULA DE RECOMPRA (BUY-BACK) NA VENDA DE JOIAS
     ===================================================================== */
  function garantirRecompras() {
    if (!S) return [];
    if (!Array.isArray(S.clausulasRecompra)) S.clausulasRecompra = [];
    return S.clausulasRecompra;
  }

  // Intercepta concluirDeal para gravar cláusula de recompra quando o jogador escolheu na Mesa
  if (typeof concluirDeal === 'function') {
    const _cdRec = concluirDeal;
    window.concluirDeal = concluirDeal = function () {
      const d = typeof ui !== 'undefined' ? ui.deal : null;
      const mult = d && d.campos ? Number(d.campos.recompraMult || 0) : 0;
      const m = typeof meu === 'function' ? meu() : null;
      const p = d && m && typeof jog === 'function' ? jog(m, d.pid) : null;
      const compNome = d ? (d.ext ? d.ext.clube : (S.teams[d.tid] ? S.teams[d.tid].name : 'Clube')) : '';
      const compId = d && !d.ext ? d.tid : null;
      const valVenda = d && d.atual ? (d.atual.vistaPuro || d.atual.valor || 0) : 0;
      const ret = _cdRec.apply(this, arguments);
      try {
        if (d && d.concluido && mult > 0 && p && p.age <= 24 && (d.tipo === 'venda' || d.tipo === 'compraProp')) {
          const preco = Math.round(valVenda * mult / 100) * 100;
          const lista = garantirRecompras();
          if (!lista.some(x => String(x.pid) === String(p.id) && !x.exercida)) {
            lista.push({
              id: 'bb_' + Date.now() + '_' + Math.floor(Math.random() * 999),
              pid: p.id,
              nome: p.name,
              pos: p.pos,
              ovrVenda: p.ovr,
              clube: compNome,
              clubeId: compId,
              precoRecompra: preco,
              expiraTemp: (S.temporada || 1) + 2,
              exercida: false
            });
            if (typeof aviso === 'function') aviso(`🔁 Cláusula de Recompra gravada: ${p.name} por ${R(preco)} até a temporada ${(S.temporada || 1) + 2}!`);
            if (typeof salvar === 'function') salvar();
          }
        }
      } catch (e) {}
      return ret;
    };
  }

  function localizarJogadorNoMundo(pid) {
    if (!S || !S.teams) return null;
    for (let i = 0; i < S.teams.length; i++) {
      const t = S.teams[i];
      if (!t || !t.players) continue;
      const p = t.players.find(x => String(x.id) === String(pid));
      if (p) return { t, p, tid: i };
    }
    return null;
  }

  function exercerRecompra(cid) {
    const m = typeof meu === 'function' ? meu() : null;
    if (!m) return;
    const lista = garantirRecompras();
    const c = lista.find(x => x.id === cid && !x.exercida);
    if (!c) return;
    if ((S.temporada || 1) > c.expiraTemp) {
      if (typeof aviso === 'function') aviso('Esta cláusula de recompra já expirou.');
      return;
    }
    if (m.players.length >= 34) {
      if (typeof aviso === 'function') aviso('Seu elenco já tem 34 jogadores. Libere uma vaga antes.');
      return;
    }
    if (m.caixa < c.precoRecompra) {
      if (typeof aviso === 'function') aviso(`Caixa insuficiente para exercer a recompra (${R(c.precoRecompra)}).`);
      return;
    }
    const ach = localizarJogadorNoMundo(c.pid);
    if (!ach || ach.tid === S.user) {
      if (typeof aviso === 'function') aviso(`${c.nome} não está disponível em outro clube neste momento.`);
      return;
    }
    m.caixa -= c.precoRecompra;
    ach.t.caixa = (ach.t.caixa || 0) + c.precoRecompra;
    if (typeof lancar === 'function') lancar(`Cláusula de Recompra (${c.nome})`, -c.precoRecompra);
    if (typeof transferirJogador === 'function') transferirJogador(ach.p, ach.t, m);
    ach.p.morale = cl((ach.p.morale || 70) + 12, 5, 100);
    ach.p.anos = 4;
    c.exercida = true;
    if (typeof noticia === 'function') noticia(`🔁 DE VOLTA PRA CASA! ${m.name} aciona cláusula de recompra de ${R(c.precoRecompra)} e traz ${ach.p.name} (OVR ${ach.p.ovr}) de volta!`);
    if (typeof inbox === 'function') inbox('mer', `🔁 ${ach.p.name} recomprado via Buy-Back!`, `Você exerceu a cláusula de recompra por ${R(c.precoRecompra)}. ${ach.p.name} (OVR ${ach.p.ovr}) já está integrado ao elenco!`, { pid: ach.p.id });
    if (typeof aviso === 'function') aviso(`🔁 ${ach.p.name} voltou para o ${m.short} pela cláusula de recompra!`);
    if (typeof salvar === 'function') salvar();
    if (typeof render === 'function') render();
  }

  function injetarRecompraFinancas() {
    if (typeof tela === 'undefined' || tela !== 'financas' || !S) return;
    if (document.getElementById('fv-bb-card')) return;
    const lista = garantirRecompras();
    if (!lista.length) return;
    const cont = document.querySelector('.v32-content, #conteudo, .conteudo, main');
    if (!cont) return;
    const html = `<section class="fv-v77-card" id="fv-bb-card" style="margin-top:14px">
      <div class="fv-v77-hd">
        <div>
          <span class="fv-v77-eye">🔁 Opções Contratuais de Retorno</span>
          <h4>Cláusulas de Recompra Ativas (Buy-Back)</h4>
        </div>
        <span class="fv-v77-pill">${lista.filter(x => !x.exercida && (S.temporada || 1) <= x.expiraTemp).length} ativa(s)</span>
      </div>
      <div class="fv-v77-list">
        ${lista.slice().reverse().map(c => {
          const ach = localizarJogadorNoMundo(c.pid);
          const valAtual = ach && typeof valor === 'function' ? valor(ach.p) : null;
          const expirou = (S.temporada || 1) > c.expiraTemp;
          const lucro = valAtual ? valAtual - c.precoRecompra : 0;
          return `<div class="fv-v77-item ${c.exercida ? 'ok' : ''}">
            <div>
              <b>${esc(c.nome)}</b> <small>(${esc(c.pos)}${ach ? ` · OVR atual ${ach.p.ovr} · no ${esc(ach.t.name)}` : ` · vendido ao ${esc(c.clube)}`})</small>
              <div style="font-size:.73rem;color:#64748b;margin-top:2px">
                Preço travado: <b style="color:#0f172a">${R(c.precoRecompra)}</b> · Válido até Temp. ${c.expiraTemp}${valAtual ? ` · Valor atual: <b>${R(valAtual)}</b>${lucro > 0 ? ` <span style="color:#16a34a;font-weight:800">(desconto de ${R(lucro)}!)</span>` : ''}` : ''}
              </div>
            </div>
            <div>
              ${c.exercida
                ? '<span class="fv-v77-pill ok">✅ Recomprado</span>'
                : expirou
                  ? '<span class="fv-v77-pill">Expirada</span>'
                  : ach && ach.tid !== S.user
                    ? `<button type="button" class="fv-v77-btn" onclick="window.FOOTVR_V77.recomprar('${esc(c.id)}')">🔁 Recomprar · ${R(c.precoRecompra)}</button>`
                    : '<span class="fv-v77-pill">Atleta no exterior</span>'}
            </div>
          </div>`;
        }).join('')}
      </div>
    </section>`;
    cont.insertAdjacentHTML('beforeend', html);
  }

  /* =====================================================================
     3. 🎉 JOGO DE DESPEDIDA DE ÍDOLO (VETERANOS 34+)
     ===================================================================== */
  function garantirDespedidas() {
    if (!S) return [];
    if (!Array.isArray(S.despedidas)) S.despedidas = [];
    return S.despedidas;
  }

  function realizarDespedida(pid) {
    const m = typeof meu === 'function' ? meu() : null;
    if (!m) return;
    const p = (m.players || []).find(x => String(x.id) === String(pid));
    if (!p) return;
    const lista = garantirDespedidas();
    if (lista.some(x => String(x.pid) === String(p.id))) {
      if (typeof aviso === 'function') aviso(`${p.name} já teve seu jogo de despedida realizado.`);
      return;
    }

    const golsMeu = 3 + Math.floor(Math.random() * 3);
    const golsAmg = 2 + Math.floor(Math.random() * 3);
    const renda = cl(Math.round(((m.base || 72) * 14 + (p.ovr || 74) * 10) / 50) * 50, 600, 1800);
    const publico = Math.round(32000 + Math.random() * 24000);
    m.caixa += renda;
    if (typeof lancar === 'function') lancar(`Bilheteria · Jogo de Despedida de ${p.name}`, renda);
    if (typeof ajustaClima === 'function') ajustaClima(5, 2);
    (m.players || []).forEach(x => { x.morale = cl((x.morale || 70) + 6, 5, 100); });
    lista.push({ pid: p.id, nome: p.name, pos: p.pos, age: p.age, ovr: p.ovr, renda, publico, placar: `${golsMeu}×${golsAmg}`, temp: S.temporada || 1 });
    if (typeof noticia === 'function') noticia(`🎉 NOITE INESQUECÍVEL! ${publico.toLocaleString('pt-BR')} torcedores lotam o estádio no Jogo de Despedida de ${p.name} (${m.short} ${golsMeu}×${golsAmg} Amigos de ${p.name.split(' ')[0]})!`);
    if (typeof inbox === 'function') inbox('tor', `🎉 Jogo de Despedida de ${p.name} foi um sucesso!`, `Casa cheia com ${publico.toLocaleString('pt-BR')} torcedores! ${p.name} foi ovacionado de pé, o clube faturou ${R(renda)} de bilheteria, a torcida subiu +5 e o elenco ganhou +6 de moral.`);
    if (typeof salvar === 'function') salvar();

    // Modal comemorativo
    const old = document.getElementById('fv-desp-modal');
    if (old) old.remove();
    const ov = document.createElement('div');
    ov.id = 'fv-desp-modal';
    ov.className = 'fv-v77-ov';
    ov.innerHTML = `<div class="fv-v77-modal" role="dialog" aria-modal="true">
      <div class="fv-v77-mhd">
        <span>🎉 JOGO DE DESPEDIDA OFICIAL</span>
        <h3>${esc(p.name)} — Obrigado por tudo!</h3>
        <small>${esc(m.name)} ${golsMeu} × ${golsAmg} Amigos de ${esc(p.name.split(' ')[0])} · ${publico.toLocaleString('pt-BR')} torcedores</small>
      </div>
      <div class="fv-v77-mbody">
        <p>Em uma noite emocionante de estádio lotado, <b>${esc(p.name)}</b> (${esc(p.pos)}, ${p.age} anos) entrou em campo ovacionado pela torcida, recebeu placa comemorativa da diretoria e deu a volta olímpica aplaudido de pé pelo elenco.</p>
        <div class="fv-v77-mkpis">
          <div><small>Renda de bilheteria</small><b>+${R(renda)}</b></div>
          <div><small>Torcida</small><b>+5 Apoio</b></div>
          <div><small>Vestiário</small><b>+6 Moral geral</b></div>
        </div>
        <button type="button" class="fv-v77-btn" style="width:100%;justify-content:center;padding:12px" onclick="document.getElementById('fv-desp-modal').remove();if(typeof render==='function')render();">🏆 Encerrar Homenagem</button>
      </div>
    </div>`;
    document.body.appendChild(ov);
    if (typeof render === 'function') render();
  }

  function injetarDespedidaHub() {
    if (typeof tela === 'undefined' || tela !== 'hub' || !S) return;
    const hubAba = (typeof ui !== 'undefined' && ui && ui.hubAba) ? ui.hubAba : 'visao';
    if (hubAba !== 'visao' && hubAba !== 'estat') return;
    if (document.getElementById('fv-desp-hub')) return;
    const m = typeof meu === 'function' ? meu() : null;
    if (!m || !m.players) return;
    const feitas = new Set(garantirDespedidas().map(x => String(x.pid)));
    const vets = m.players.filter(p => p.age >= 35 && !feitas.has(String(p.id))).sort((a, b) => b.ovr - a.ovr);
    if (!vets.length) return;
    const p = vets[0];
    const html = `<section class="fv-v77-card" id="fv-desp-hub">
      <div class="fv-v77-hd">
        <div>
          <span class="fv-v77-eye">🎉 Homenagem a Veterano do Elenco</span>
          <h4>Jogo de Despedida para ${esc(p.name)} (${p.age} anos · OVR ${p.ovr})</h4>
        </div>
        <span class="fv-v77-pill ok">+Bilheteria · +5 Torcida · +6 Moral</span>
      </div>
      <div class="fv-v77-row">
        <p style="margin:0;flex:1;min-width:220px;font-size:.82rem;color:#334155">Organize um amistoso festivo de casa cheia em homenagem à carreira de <b>${esc(p.name)}</b> (você também pode fazer isso na ficha de qualquer atleta 34+).</p>
        <button type="button" class="fv-v77-btn" onclick="window.FOOTVR_V77.despedida('${esc(p.id)}')">🎉 Realizar Jogo de Despedida</button>
      </div>
    </section>`;
    const cont = document.querySelector('.v32-hub, .v32-content, #conteudo, .conteudo, main');
    if (cont) cont.insertAdjacentHTML('beforeend', html);
    const el = document.getElementById('fv-desp-hub');
    if (el && hubAba === 'visao') el.dataset.inicioAba = 'elenco';
  }

  // Também injeta botão na Ficha do Jogador para qualquer veterano 34+ do elenco
  if (typeof fichaJogador === 'function') {
    const _fjDesp = fichaJogador;
    fichaJogador = function () {
      const h = _fjDesp.apply(this, arguments);
      try {
        const j = typeof ui !== 'undefined' ? ui.jogador : null;
        const m = typeof meu === 'function' ? meu() : null;
        if (!j || !m || typeof h !== 'string') return h;
        const p = (m.players || []).find(x => String(x.id) === String(j.pid));
        if (!p || p.age < 34) return h;
        const feita = garantirDespedidas().some(x => String(x.pid) === String(p.id));
        const bloco = `<div style="margin:10px 0;padding:11px 14px;border-radius:12px;background:#fffbeb;border:1.5px solid #fde68a;display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap">
          <div style="font-size:.82rem;color:#92400e"><b>🎉 Homenagem de Veterano (${p.age} anos):</b> ${feita ? 'Jogo de despedida já realizado!' : 'Organize o jogo festivo de despedida (+bilheteria, +5 torcida e +6 moral).'}</div>
          ${feita ? '' : `<button type="button" class="fv-v77-btn" onclick="window.FOOTVR_V77.despedida('${esc(p.id)}')">🎉 Jogo de Despedida</button>`}
        </div>`;
        const k = h.indexOf('<!-- Informações e Contrato -->');
        return k >= 0 ? h.slice(0, k) + bloco + h.slice(k) : h + bloco;
      } catch (e) { return h; }
    };
  }

  /* =====================================================================
     HOOKS NA PARTIDA PARA VENDA DE MANDO
     ===================================================================== */
  if (typeof minuto === 'function') {
    const _mn77 = minuto;
    window.minuto = minuto = function (pt) {
      try {
        if (pt && pt.lados && pt.h === S.user && !pt._mandoAplicado && S.mandoVendido && S.mandoVendido.vendido && S.mandoVendido.ch === chaveDia()) {
          pt._mandoAplicado = 1;
          const L = pt.lados.h;
          L.forma = L.forma || {};
          // Neutraliza a vantagem natural de jogar no próprio estádio
          (L.campo || []).filter(Boolean).forEach(id => { L.forma[id] = (L.forma[id] || 0) - 1.4; });
          if (typeof lance === 'function') lance(pt, 'info', `🏟️ ESTÁDIO NEUTRO: Mando vendido para o ${S.mandoVendido.oferta.estadio} (${S.mandoVendido.oferta.cidade}).`);
        }
      } catch (e) {}
      return _mn77.apply(this, arguments);
    };
  }

  if (typeof posResultadoUsuario === 'function') {
    const _pr77 = posResultadoUsuario;
    window.posResultadoUsuario = posResultadoUsuario = function () {
      const ret = _pr77.apply(this, arguments);
      try {
        const ch = chaveDia();
        if (window._FV_77_POS === ch || !live || live.amistoso || !live.meu) return ret;
        window._FV_77_POS = ch;
        if (S.mandoVendido && S.mandoVendido.vendido && S.mandoVendido.ch === ch) {
          const pt = live.meu, gp = (pt.gols || []).filter(g => g.t === 'h').length, gc = (pt.gols || []).length - gp;
          if (gp < gc) {
            if (typeof ajustaClima === 'function') ajustaClima(-4, 0);
            if (typeof noticia === 'function') noticia(`😠 PROTESTO DA TORCIDA: Após vender o mando para ${S.mandoVendido.oferta.cidade} e perder (${gp}×${gc}), torcedores cobram a diretoria!`);
          } else if (gp > gc) {
            if (typeof ajustaClima === 'function') ajustaClima(0, 2);
            if (typeof noticia === 'function') noticia(`💼 JOGADA DE MESTRE: Time vence em ${S.mandoVendido.oferta.cidade} (${gp}×${gc}) com o dinheiro do mando vendido no caixa!`);
          }
        }
      } catch (e) {}
      return ret;
    };
  }

  if (typeof render === 'function') {
    const _r77 = render;
    window.render = render = function () {
      const res = _r77.apply(this, arguments);
      try {
        injetarMandoHub();
        injetarRecompraFinancas();
      } catch (e) {}
      return res;
    };
  }

  const css = document.createElement('style');
  css.textContent = `
    .fv-v77-card{background:#fff;border:1px solid #e2e8f0;border-radius:16px;padding:14px 18px;margin:12px 0;font-family:var(--fonte,Inter,sans-serif)}
    .fv-v77-hd{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:10px}
    .fv-v77-eye{display:block;font-size:.66rem;font-weight:800;letter-spacing:.08em;text-transform:uppercase;color:#0f766e}
    .fv-v77-hd h4{margin:2px 0 0;font:900 1.08rem 'Barlow Condensed',sans-serif;text-transform:uppercase;color:#0f172a}
    .fv-v77-pill{font-size:.73rem;font-weight:800;padding:4px 10px;border-radius:999px;background:#f1f5f9;color:#334155;border:1px solid #cbd5e1}
    .fv-v77-pill.ok{background:#dcfce7;color:#166534;border-color:#86efac}
    .fv-v77-row{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap}
    .fv-v77-btn{display:inline-flex;align-items:center;gap:6px;border:0;background:#0f172a;color:#fff;border-radius:10px;padding:9px 14px;font:800 .78rem var(--fonte,Inter,sans-serif);cursor:pointer;white-space:nowrap}
    .fv-v77-btn:hover{background:#1e293b}
    .fv-v77-done{font-size:.8rem;color:#166534;background:#f0fdf4;border:1px solid #bbf7d0;border-radius:10px;padding:9px 12px}
    .fv-v77-list{display:grid;gap:8px}
    .fv-v77-item{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;padding:10px 12px;background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;font-size:.82rem;color:#0f172a}
    .fv-v77-item.ok{background:#f0fdf4;border-color:#bbf7d0}
    .fv-v77-ov{position:fixed;inset:0;z-index:100001;background:rgba(15,23,42,.78);display:flex;align-items:center;justify-content:center;padding:14px}
    .fv-v77-modal{width:min(520px,96vw);background:#fff;border-radius:20px;overflow:hidden;box-shadow:0 24px 60px rgba(0,0,0,.45);color:#0f172a;font-family:var(--fonte,Inter,sans-serif)}
    .fv-v77-mhd{padding:20px 22px;background:linear-gradient(135deg,#92400e,#d97706);color:#fff}
    .fv-v77-mhd span{font-size:.7rem;font-weight:900;letter-spacing:.08em;background:rgba(255,255,255,.18);padding:3px 10px;border-radius:999px}
    .fv-v77-mhd h3{margin:8px 0 3px;font:900 1.35rem 'Barlow Condensed',sans-serif;text-transform:uppercase}
    .fv-v77-mbody{padding:18px 22px;font-size:.86rem;line-height:1.55;color:#334155}
    .fv-v77-mkpis{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:14px 0}
    .fv-v77-mkpis div{background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:10px;text-align:center}
    .fv-v77-mkpis small{display:block;font-size:.68rem;color:#64748b;font-weight:800;text-transform:uppercase}
    .fv-v77-mkpis b{font-size:.94rem;color:#166534}
  `;
  document.head.appendChild(css);

  window.FOOTVR_V77 = {
    venderMando: venderMandoHoje,
    recomprar: exercerRecompra,
    despedida: realizarDespedida
  };
})();
