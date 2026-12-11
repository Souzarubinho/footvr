/* =====================================================================
   FootVR · v3.69 · BOLA PARADA ENSAIADA (sugestão aprovada)
   - Cobradores escolhidos por você: pênalti, falta direta, escanteio direito, escanteio esquerdo.
   - Jogadas ensaiadas para cada escanteio (1º pau · 2º pau · curto · seguro) e para falta (chute · cruzamento).
     Cada uma rende mais contra um tipo de adversário; o "seguro" dá menos gol mas protege o contra-ataque.
   - Lance a lance: "Jogada ensaiada! …". Números da temporada na tela de Táticas.
   Vale para o seu time; os outros clubes continuam no automático.
   ===================================================================== */
(function(){
  'use strict';
  if (typeof cobrancaEscanteio !== 'function') return;
  const JOG = {
    p1: { nome: 'Primeiro pau', ico: '🎯', txt: 'Cruza fechado; o melhor cabeceador ataca o 1º pau e outro entra atrás. Rende mais contra goleiro fraco.' },
    p2: { nome: 'Segundo pau', ico: '⤴', txt: 'Bola longa para o mais forte fisicamente. Rende mais contra zaga baixa/fraca no alto.' },
    curto: { nome: 'Curto e cruzamento', ico: '↔', txt: 'Toca curto, tira a marcação e cruza de outro ângulo. Bom com cobrador de passe alto.' },
    seguro: { nome: 'Seguro', ico: '🛡', txt: 'Só um sobe; o resto protege. Menos gol, mas quase não toma contra-ataque.' },
  };
  const FALTA = { chute: { nome: 'Chute direto', ico: '🎯', txt: 'O cobrador bate direto no gol.' }, cruza: { nome: 'Cruzamento na área', ico: '⤴', txt: 'Levanta na área para os altos.' } };
  // Na tela de Táticas da Seleção, o "meu time" é o time da seleção (espelho que o motor usa)
  const selOn = () => !!(window.selTaticaAtiva && window.selTaticaAtiva());
  const selTec = () => (window.FOOTVR_SELECOES && window.FOOTVR_SELECOES.estado().tecnico) || null;
  const meuT = () => (selOn() ? window.selProxyTeam(selTec()) : (S && S.teams ? S.teams[S.user] : null));
  function bp(t){ t = t || meuT(); if (!t) return {}; t.bp = t.bp || { escD: null, escE: null, falta: null, jogD: 'p1', jogE: 'p2', jogF: 'chute' }; return t.bp; }
  // partida do time do usuário: o clube (S.user) ou a seleção dele, quando a partida é da seleção
  const ehMeu = (pt, k) => !!(pt && pt.lados && pt.lados[k] && (pt.lados[k].tid === S.user
    || (window.selMotorAtivo && window.selMotorAtivo() && live && live.meu === pt && selTec() && pt.lados[k].tid === 'sel-' + selTec())));
  function noCampo(pt, k, pid){
    if (!pid) return null; const L = pt.lados[k], t = S.teams[L.tid];
    if (!L.campo.includes(pid)) return null; const p = jog(t, pid); return p ? { p } : null;
  }
  const atr = (p, k) => (p.at && p.at[k] != null ? p.at[k] : p.ovr);

  /* ---------- escanteio ---------- */
  const _ce = cobrancaEscanteio;
  window.cobrancaEscanteio = function(pt, k, R){
    if (!ehMeu(pt, k)) return _ce.apply(this, arguments);
    try {
      const o = k === 'h' ? 'a' : 'h', L = pt.lados[k], t = S.teams[L.tid], st = pt.st[k], B = bp(t);
      st.esc = (st.esc || 0) + 1;
      const lado = Math.random() < .5 ? 'direita' : 'esquerda', jog_ = lado === 'direita' ? (B.jogD || 'p1') : (B.jogE || 'p2');
      const cob = noCampo(pt, k, lado === 'direita' ? B.escD : B.escE) || escolherNoCampo(pt, k, { MEI: 5, LAT: 3, ATA: 1.5, VOL: 1, ZAG: .1, GOL: .01 });
      // alvo depende da jogada: 1º pau = melhor cabeceio (físico+finalização); 2º pau = mais forte; curto = qualquer um de área
      const ids = L.campo.filter(Boolean).map(id => jog(t, id)).filter(p => p && p.pos !== 'GOL' && (!cob || p.id !== cob.p.id));
      let alvoP = null;
      if (jog_ === 'p1') alvoP = ids.slice().sort((a, b) => (atr(b, 'fis') + atr(b, 'fin')) - (atr(a, 'fis') + atr(a, 'fin')))[0];
      else if (jog_ === 'p2') alvoP = ids.slice().sort((a, b) => atr(b, 'fis') - atr(a, 'fis'))[0];
      const alvo = alvoP ? { p: alvoP } : escolherNoCampo(pt, k, { ZAG: 5, ATA: 4, VOL: 2, MEI: .6, LAT: .6, GOL: .01 });
      if (!cob || !alvo) return;
      const fis = atr(alvo.p, 'fis'), pas = atr(cob.p, 'pas');
      let xg = .045 * Math.pow(fis / 70, 1.5) * (pas / 70) * Math.pow(70 / Math.max(R[o].d, 30), .8);
      // adversário: goleiro e zaga
      const to = S.teams[pt.lados[o].tid], camO = pt.lados[o].campo.filter(Boolean).map(id => jog(to, id)).filter(Boolean);
      const gk = camO.find(p => p.pos === 'GOL'), zags = camO.filter(p => p.pos === 'ZAG');
      const fisZag = zags.length ? zags.reduce((a, p) => a + atr(p, 'fis'), 0) / zags.length : 70;
      if (jog_ === 'p1') xg *= (gk && gk.ovr < 74 ? 1.15 : .9);
      else if (jog_ === 'p2') xg *= (fisZag < 72 ? 1.15 : .9);
      else if (jog_ === 'curto') xg *= (pas >= 78 ? 1.1 : .92);
      else { xg *= .55; pt._bpSeguro = pt._bpSeguro || {}; pt._bpSeguro[k] = pt.min + 3; }
      xg = Math.max(.01, Math.min(.17, xg)); st.xg += xg;
      const mostra = live && pt === live.meu, J = JOG[jog_];
      const como = { p1: 'cruza fechado no primeiro pau', p2: 'levanta na segunda trave', curto: 'toca curto, recebe de volta e cruza', seguro: 'cruza com só um homem na área' }[jog_];
      if (alvo.p.id !== cob.p.id && Math.random() < xg) {
        st.fin++; st.alvo++; pt.gols.push({ min: pt.min, t: k, pid: alvo.p.id, ast: cob.p.id, forma: 'escanteio', ensaiada: jog_ });
        pt.bola = { x: k === 'h' ? 98 : 2, y: 50, gol: true };
        lance(pt, 'gol', `Gol do ${t.name}! Jogada ensaiada (${J.nome.toLowerCase()}): ${cob.p.name} ${como} e ${alvo.p.name} ${['sobe sozinho e testa para o fundo da rede', 'desvia de cabeça', 'cabeceia firme no contrapé do goleiro', 'completa de cabeça'][Math.floor(Math.random() * 4)]}. Treino que vira gol!`);
      } else if (mostra) {
        lance(pt, 'esc', `${t.short}: escanteio pela ${lado}, jogada ensaiada (${J.nome.toLowerCase()}). ${cob.p.name} ${como} e ${['a zaga afasta de cabeça', `${alvo.p.name} cabeceia por cima`, `${alvo.p.name} cabeceia e o goleiro segura`, 'o goleiro sai e soca para longe'][Math.floor(Math.random() * 4)]}.`);
      }
    } catch (e) { return _ce.apply(this, arguments); }
  };
  // jogada "segura": o adversário quase não sai em contra-ataque logo depois
  if (typeof finalizar === 'function') {
    const _f = finalizar;
    window.finalizar = function(pt, k, R, tipo){
      try { const o = k === 'h' ? 'a' : 'h'; if (tipo === 'contra' && pt._bpSeguro && pt._bpSeguro[o] >= pt.min && Math.random() < .6) return; } catch (e) {}
      return _f.apply(this, arguments);
    };
  }
  // pênalti: o batedor oficial já existe no jogo (tac.batedor)

  /* ---------- falta (lance livre da sua partida ao vivo) ---------- */
  if (typeof eventoLivre === 'function') {
    const _el = eventoLivre;
    window.eventoLivre = function(pt){
      const n0 = pt.lances.length, g0 = pt.gols.length;
      _el.apply(this, arguments);
      try {
        // se saiu uma falta perigosa do seu time, refaz a cobrança com o seu cobrador e a sua jogada
        const ult = pt.lances[pt.lances.length - 1]; if (pt.lances.length === n0 || !ult) return;
        const k = ehMeu(pt, 'h') ? 'h' : ehMeu(pt, 'a') ? 'a' : null; if (!k) return;
        const t = S.teams[pt.lados[k].tid], B = bp(t);
        const ehFalta = (ult.tipo === 'chance' && /falta perigosa/.test(ult.txt) && ult.txt.includes(t.short)) || (ult.tipo === 'gol' && /Gol de falta/.test(ult.txt) && ult.txt.includes(t.name));
        if (!ehFalta) return;
        const c = noCampo(pt, k, B.falta); if (!c && (B.jogF || 'chute') === 'chute') return;
        // desfaz o resultado automático
        if (pt.gols.length > g0) { pt.gols.pop(); pt.st[k].fin--; pt.st[k].alvo--; }
        pt.lances.pop();
        const o = k === 'h' ? 'a' : 'h', cob = c || escolherNoCampo(pt, k, { MEI: 4, ATA: 3, LAT: 1, VOL: 1 });
        if ((B.jogF || 'chute') === 'chute') {
          const fin = atr(cob.p, 'fin'), p = .04 * Math.pow(fin / 70, 2.2);
          if (Math.random() < p) { pt.gols.push({ min: pt.min, t: k, pid: cob.p.id, ast: null, forma: 'falta', ensaiada: 'chute' }); pt.st[k].fin++; pt.st[k].alvo++; pt.bola = { x: k === 'h' ? 98 : 2, y: 50, gol: true };
            lance(pt, 'gol', `Gol do ${t.name}! Falta ensaiada: ${cob.p.name} bate ${typeof peDe === 'function' && peDe(cob.p) === 'ESQ' ? 'de canhota' : 'de direita'} por cima da barreira, no ângulo. Gol de falta!`); }
          else lance(pt, 'chance', `${t.short}: falta perigosa. ${cob.p.name}, o cobrador oficial, bate ${['na barreira', 'por cima do gol', 'e o goleiro espalma para escanteio', 'rasteiro, e o goleiro encaixa'][Math.floor(Math.random() * 4)]}.`);
        } else {
          const ids = pt.lados[k].campo.filter(Boolean).map(id => jog(t, id)).filter(p => p && p.pos !== 'GOL' && p.id !== cob.p.id);
          const alto = ids.sort((a, b) => atr(b, 'fis') - atr(a, 'fis'))[0]; if (!alto) return;
          const p = .045 * Math.pow(atr(alto, 'fis') / 70, 1.4) * (atr(cob.p, 'pas') / 70);
          if (Math.random() < p) { pt.gols.push({ min: pt.min, t: k, pid: alto.id, ast: cob.p.id, forma: 'falta', ensaiada: 'cruza' }); pt.st[k].fin++; pt.st[k].alvo++; pt.bola = { x: k === 'h' ? 98 : 2, y: 50, gol: true };
            lance(pt, 'gol', `Gol do ${t.name}! Falta ensaiada: ${cob.p.name} levanta na área e ${alto.name} cabeceia para o gol!`); }
          else lance(pt, 'chance', `${t.short}: falta levantada na área por ${cob.p.name}; ${alto.name} cabeceia ${['por cima', 'e o goleiro segura', 'na zaga'][Math.floor(Math.random() * 3)]}.`);
        }
      } catch (e) {}
    };
  }

  /* ---------- números da temporada ---------- */
  if (typeof aplicarResultado === 'function') {
    const _ar = aplicarResultado;
    window.aplicarResultado = aplicarResultado = function(pt){
      const r = _ar.apply(this, arguments);
      try {
        if (pt && pt.lados && (pt.lados.h.tid === S.user || pt.lados.a.tid === S.user)) {
          const k = pt.lados.h.tid === S.user ? 'h' : 'a';
          S.bpStats = S.bpStats && S.bpStats.temp === S.temporada ? S.bpStats : { temp: S.temporada, gols: 0, esc: 0, falta: 0, pen: 0, sofridos: 0, total: 0 };
          (pt.gols || []).forEach(g => {
            const bpG = g.forma === 'escanteio' || g.forma === 'falta' || g.forma === 'penalti';
            if (g.t === k) { S.bpStats.total++; if (bpG) { S.bpStats.gols++; if (g.forma === 'escanteio') S.bpStats.esc++; else if (g.forma === 'falta') S.bpStats.falta++; else S.bpStats.pen++; } }
            else if (bpG) S.bpStats.sofridos++;
          });
        }
      } catch (e) {}
      return r;
    };
  }

  /* ---------- tela (na aba Táticas, abaixo das ligações) ---------- */
  const DIAG = {
    p1: '<path d="M96 6 Q70 18 56 30" stroke="#FDE047" stroke-width="2.4" fill="none" marker-end="url(#bp-a)"/><path d="M40 70 Q48 48 55 34" stroke="#38BDF8" stroke-width="1.8" stroke-dasharray="3 2" fill="none" marker-end="url(#bp-b)"/><circle cx="56" cy="30" r="6" fill="rgba(253,224,71,.2)" stroke="#FDE047" stroke-dasharray="2 2"/>',
    p2: '<path d="M96 6 Q60 4 36 32" stroke="#FDE047" stroke-width="2.4" fill="none" marker-end="url(#bp-a)"/><path d="M28 72 Q30 52 35 36" stroke="#38BDF8" stroke-width="1.8" stroke-dasharray="3 2" fill="none" marker-end="url(#bp-b)"/><circle cx="36" cy="32" r="6" fill="rgba(253,224,71,.2)" stroke="#FDE047" stroke-dasharray="2 2"/>',
    curto: '<path d="M96 6 L86 16" stroke="#FDE047" stroke-width="2.4" fill="none" marker-end="url(#bp-a)"/><path d="M86 16 Q68 26 50 34" stroke="#FDE047" stroke-width="2.4" fill="none" marker-end="url(#bp-a)"/><path d="M45 72 Q47 50 49 38" stroke="#38BDF8" stroke-width="1.8" stroke-dasharray="3 2" fill="none" marker-end="url(#bp-b)"/>',
    seguro: '<path d="M96 6 Q72 16 54 30" stroke="#FDE047" stroke-width="2.4" fill="none" marker-end="url(#bp-a)"/><path d="M30 80 L30 92 M50 80 L50 92 M70 80 L70 92" stroke="#94A3B8" stroke-width="1.8"/><text x="50" y="98" fill="#E2E8F0" font-size="5" text-anchor="middle">o resto protege</text>',
  };
  function opcoes(t, sel, criterio){
    const tit = new Set((t.lineup || []).filter(Boolean));
    const l = [...(t.players || [])].filter(p => p.pos !== 'GOL').sort((a, b) => (tit.has(b.id) - tit.has(a.id)) || (atr(b, criterio) - atr(a, criterio)));
    return `<option value="">Automático</option>` + l.map(p => `<option value="${p.id}" ${String(sel) === String(p.id) ? 'selected' : ''}>${esc(p.name)} · ${criterio === 'fin' ? 'chute' : 'passe'} ${Math.round(atr(p, criterio))}${tit.has(p.id) ? '' : ' (reserva)'}</option>`).join('');
  }
  function painel(){
    try {
      // Seleção: a tela de Táticas usa o layout do clube (com o time da seleção); a versão antiga (fallback) tem o #sel-bp-host
      const hostSel = document.getElementById('sel-bp-host');
      const naSelecao = !!hostSel && selOn();
      if (!naSelecao && (typeof tela === 'undefined' || !(tela === 'tatica' || selOn()))) return;
      const t = meuT(), B = bp(t), aba = ui.bpAba || 'escD';
      // v3.80: o painel completo mora na aba "Bola parada"; na Formação o cartão da direita vira um resumo
      if (!naSelecao && (ui.taticaAba || 'taticas') !== 'bola_parada') { resumoFormacao(t, B); return; }
      let box = document.getElementById('bp-painel');
      if (naSelecao) {
        if (!box) { box = document.createElement('div'); box.id = 'bp-painel'; }
        if (box.parentNode !== hostSel) hostSel.appendChild(box);
      } else {
        const head = document.querySelector('.tatica-v2-wrap .fv8-card > .fv8-head'); if (!head) return;
        if (!box) { box = document.createElement('div'); box.id = 'bp-painel'; head.after(box); }
      }
      const stt = S.bpStats && S.bpStats.temp === S.temporada ? S.bpStats : { gols: 0, esc: 0, falta: 0, pen: 0, sofridos: 0, total: 0 };
      const jogAtual = aba === 'escD' ? B.jogD || 'p1' : aba === 'escE' ? B.jogE || 'p2' : null;
      const sel = (k, crit) => `<select class="bp-sel" data-bp-cob="${k}">${opcoes(t, k === 'pen' ? (t.tac && t.tac.batedor) : B[k], crit)}</select>`;
      box.className = 'bp-painel';
      box.innerHTML = `<div class="bp-hd"><b>⚽ Bola parada</b><small>cobradores e jogadas ensaiadas do seu time</small></div>
        <div class="bp-cobs"><label>⚪ Pênalti${sel('pen', 'fin')}</label><label>🎯 Falta direta${sel('falta', 'fin')}</label><label>⛳ Escanteio direito${sel('escD', 'pas')}</label><label>⛳ Escanteio esquerdo${sel('escE', 'pas')}</label></div>
        <div class="bp-abas">${[['escD', '⛳ Escanteio direito'], ['escE', '⛳ Escanteio esquerdo'], ['falta', '🎯 Falta']].map(([k, n]) => `<button type="button" class="bp-aba ${aba === k ? 'on' : ''}" data-bp-aba="${k}">${n}</button>`).join('')}</div>
        <div class="bp-corpo">
          ${jogAtual ? `<svg class="bp-diag" viewBox="0 0 100 100" preserveAspectRatio="none"><defs><marker id="bp-a" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L10 5L0 10z" fill="#FDE047"/></marker><marker id="bp-b" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L10 5L0 10z" fill="#38BDF8"/></marker></defs>
            <rect x="0" y="0" width="100" height="100" fill="#2E8B47"/><g fill="none" stroke="rgba(255,255,255,.7)" stroke-width=".8"><rect x="18" y="0" width="64" height="40"/><rect x="36" y="0" width="28" height="14"/><path d="M38 40 Q50 50 62 40"/></g>
            <g transform="${aba === 'escE' ? 'translate(100,0) scale(-1,1)' : ''}">${DIAG[jogAtual]}</g></svg>` : '<div class="bp-diag bp-fal">🎯</div>'}
          <div class="bp-ops">${jogAtual ? Object.entries(JOG).map(([k, J]) => `<button type="button" class="bp-op ${jogAtual === k ? 'on' : ''}" data-bp-jog="${k}"><b>${J.ico} ${J.nome}</b><small>${J.txt}</small></button>`).join('')
            : Object.entries(FALTA).map(([k, J]) => `<button type="button" class="bp-op ${(B.jogF || 'chute') === k ? 'on' : ''}" data-bp-falta="${k}"><b>${J.ico} ${J.nome}</b><small>${J.txt}</small></button>`).join('')}</div>
        </div>
        <div class="bp-st"><div><small>Gols de bola parada</small><b>${stt.gols} de ${stt.total}</b></div><div><small>Escanteio · falta · pênalti</small><b>${stt.esc} · ${stt.falta} · ${stt.pen}</b></div><div><small>Sofridos</small><b>${stt.sofridos}</b></div></div>`;
    } catch (e) {}
  }
  function resumoFormacao(t, B){
    const card = [...document.querySelectorAll('.tatica-v2-card')].find(c => c.querySelector('[data-acao="tac-batedor"],[data-acao="tac-jog-esc"]'));
    if (!card || card.dataset.bpResumo) return;
    const nome = id => { const p = id && (t.players || []).find(x => String(x.id) === String(id)); return p ? esc(p.name) : 'Automático'; };
    const jn = k => (JOG[k] && JOG[k].nome) || '—';
    card.dataset.bpResumo = '1';
    card.innerHTML = `<div class="bp-res-hd"><b>BOLA PARADA</b><button type="button" class="bp-res-bt" data-acao="tatica-aba" data-v="bola_parada">Editar ›</button></div>
      <div class="bp-res">
        <div><small>⚪ Pênalti</small><b>${nome(t.tac && t.tac.batedor)}</b></div><div><small>🎯 Falta</small><b>${nome(B.falta)}</b></div>
        <div><small>⛳ Esc. direito</small><b>${nome(B.escD)}</b><em>${jn(B.jogD || 'p1')}</em></div><div><small>⛳ Esc. esquerdo</small><b>${nome(B.escE)}</b><em>${jn(B.jogE || 'p2')}</em></div>
      </div>`;
  }
  const _r = render; window.render = render = function(){ const r = _r.apply(this, arguments); painel(); return r; };
  window.addEventListener('click', ev => {
    if (!ev.target.closest || !(selOn() || (typeof tela !== 'undefined' && tela === 'tatica'))) return;
    const b = ev.target.closest('[data-bp-aba],[data-bp-jog],[data-bp-falta]'); if (!b) return;
    ev.stopPropagation(); const B = bp();
    if (b.dataset.bpAba) ui.bpAba = b.dataset.bpAba;
    else if (b.dataset.bpJog) { if ((ui.bpAba || 'escD') === 'escE') B.jogE = b.dataset.bpJog; else B.jogD = b.dataset.bpJog; }
    else B.jogF = b.dataset.bpFalta;
    try { salvar(); } catch (e) {} painel();
  }, true);
  document.addEventListener('change', ev => {
    const s = ev.target; if (!s || !s.dataset || !s.dataset.bpCob) return;
    const t = meuT(), B = bp(t), k = s.dataset.bpCob, v = s.value || null;
    if (k === 'pen') { t.tac = t.tac || {}; t.tac.batedor = v; } else B[k] = v;
    try { salvar(); } catch (e) {} if (typeof aviso === 'function') aviso('Cobrador definido.');
  });

  const css = document.createElement('style');
  css.textContent = `
  .bp-painel{margin:12px 0 16px;background:#fff;border:1px solid #E5E7EB;border-radius:16px;padding:16px}
  .bp-cobs{grid-template-columns:repeat(4,minmax(0,1fr)) !important}.bp-cobs label{min-width:0}.bp-sel{width:100%;min-width:0}
  @media (max-width:1100px){ .bp-cobs{grid-template-columns:1fr 1fr !important} }
  .bp-corpo{grid-template-columns:260px minmax(0,1fr) !important}.bp-diag{width:260px !important;height:260px !important}
  .bp-ops{grid-template-columns:1fr 1fr}
  .bp-res-hd{display:flex;justify-content:space-between;align-items:center;margin-bottom:10px}.bp-res-hd b{font:900 12px sans-serif;letter-spacing:.08em;color:#334155}
  .bp-res-bt{border:1px solid #CBD5E1;background:#fff;border-radius:999px;padding:5px 12px;font:800 12px sans-serif;color:#0F172A;cursor:pointer}.bp-res-bt:hover{background:#0F172A;color:#fff}
  .bp-res{display:grid;grid-template-columns:1fr 1fr;gap:8px}.bp-res div{background:#F8FAFC;border-radius:10px;padding:8px 10px;min-width:0}
  .bp-res small{display:block;font:800 11px sans-serif;color:#475569}.bp-res b{display:block;font:800 13px sans-serif;color:#0F172A;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.bp-res em{display:block;font:700 11.5px sans-serif;color:#15803D;font-style:normal}
  .bp-hd{display:flex;justify-content:space-between;align-items:baseline;gap:10px;flex-wrap:wrap}.bp-hd b{font:900 .95rem var(--fonte,Inter,sans-serif);color:#0F172A}.bp-hd small{color:#475569;font-weight:700;font-size:.78rem}
  .bp-cobs{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:10px}
  .bp-cobs label{display:flex;flex-direction:column;gap:4px;font:800 .74rem var(--fonte,Inter,sans-serif);color:#334155;text-transform:uppercase;letter-spacing:.03em}
  .bp-sel{border:1px solid #CBD5E1;border-radius:10px;padding:7px 9px;font:700 .82rem var(--fonte,Inter,sans-serif);color:#0F172A;background:#fff;text-transform:none;letter-spacing:0}
  .bp-abas{display:flex;gap:6px;flex-wrap:wrap;margin-top:12px}
  .bp-aba{border:1px solid #E2E8F0;background:#fff;border-radius:999px;padding:7px 12px;font:800 .8rem var(--fonte,Inter,sans-serif);color:#334155;cursor:pointer}.bp-aba.on{background:#0F172A;color:#fff;border-color:#0F172A}
  .bp-corpo{display:grid;grid-template-columns:200px minmax(0,1fr);gap:12px;margin-top:10px;align-items:start}
  .bp-diag{width:200px;height:200px;border-radius:12px;border:2px solid #1F6B35;display:block}
  .bp-fal{display:grid;place-items:center;background:#2E8B47;font-size:3rem}
  .bp-ops{display:grid;gap:6px}
  .bp-op{border:2px solid #E5E7EB;border-radius:12px;padding:8px 10px;background:#fff;text-align:left;cursor:pointer;font-family:inherit;color:#0F172A}
  .bp-op b{display:block;font-size:.86rem}.bp-op small{font-size:.76rem;color:#475569;line-height:1.35}.bp-op.on{border-color:#16A34A;background:#F0FDF4}
  .bp-st{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:12px}
  .bp-st div{background:#F8FAFC;border-radius:10px;padding:8px 10px}.bp-st small{display:block;color:#475569;font-weight:800;font-size:.68rem;text-transform:uppercase}.bp-st b{font-size:1rem;color:#0F172A}
  @media (max-width:760px){ .bp-corpo{grid-template-columns:1fr} .bp-cobs{grid-template-columns:1fr} }
  `;
  document.head.appendChild(css);
})();
