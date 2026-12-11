/* =====================================================================
   FootVR · v3.22 · COLETIVA DE IMPRENSA
   - Antes de jogos grandes (clássico, decisão ou adversário mais forte) aparece uma coletiva no Início:
     uma pergunta do jornalista e três respostas. (A coletiva depois do jogo é a que o jogo já tinha.)
   - Cada resposta mexe com o moral do elenco, a torcida e a diretoria (mostrado antes de responder).
   - A resposta vira manchete nas notícias. Dá para fugir da imprensa (a diretoria não gosta).
   ===================================================================== */
(function(){
  'use strict';
  const pickL = l => l[Math.floor(Math.random() * l.length)];
  const VEIC = ['Globo Esporte', 'ESPN', 'UOL Esporte', 'Lance!', 'TNT Sports', 'CNN Esportes', 'ge.globo', 'Placar'];
  // [texto, moral, torcida, diretoria, manchete]
  const BANCO = {
    v: [
      { p: 'O que explica a vitória sobre o {adv}?', r: [
        ['Mérito do grupo. Todo mundo correu e se doou.', 3, 1, 0, '{tec} divide os méritos: "vitória do grupo"'],
        ['O plano de jogo funcionou exatamente como treinamos.', 1, 0, 2, '{tec} exalta a estratégia contra o {adv}'],
        ['Ainda não jogamos nada. Dá para melhorar muito.', -1, 1, 2, 'Mesmo vencendo, {tec} cobra mais do elenco'] ] },
      { p: 'Dá para sonhar com algo maior nesta temporada?', r: [
        ['Pé no chão: jogo a jogo.', 1, 0, 1, '{tec} evita euforia: "jogo a jogo"'],
        ['Esse time pode brigar por tudo, sim.', 3, 3, -1, '{tec} promete briga por títulos'],
        ['Quem sonha demais acorda tarde.', -1, -1, 1, '{tec} esfria o clima no vestiário'] ] },
    ],
    e: [
      { p: 'Empate com o {adv}: resultado justo?', r: [
        ['Faltou capricho no último passe.', 0, 1, 1, '{tec} lamenta falta de capricho'],
        ['Contra um time desses, um ponto é bom.', 1, -2, 0, '{tec} valoriza o ponto; torcida não gostou'],
        ['A arbitragem tirou a vitória da gente.', 2, 2, -2, '{tec} reclama da arbitragem após empate'] ] },
    ],
    d: [
      { p: 'A torcida cobrou depois da derrota para o {adv}. O que muda?', r: [
        ['A responsabilidade é minha. Vou corrigir.', 2, 2, -1, '{tec} assume a culpa pela derrota'],
        ['Faltou atitude de alguns jogadores.', -4, 1, 1, '{tec} critica jogadores publicamente'],
        ['A arbitragem decidiu o jogo.', 1, 3, -2, '{tec} detona a arbitragem: "decidiu o jogo"'] ] },
      { p: 'Seu cargo está ameaçado?', r: [
        ['Tenho total confiança da diretoria.', 0, 0, -1, '{tec} garante: "tenho a confiança da diretoria"'],
        ['Só penso no próximo jogo.', 1, 0, 1, '{tec} desconversa sobre pressão'],
        ['Quem decide é o presidente, não a imprensa.', 1, -1, -3, 'Clima tenso: {tec} rebate jornalistas'] ] },
    ],
    pre: [
      { p: 'Qual a expectativa para o jogo contra o {adv}?', r: [
        ['Respeito, mas vamos impor o nosso jogo.', 2, 1, 0, '{tec}: "vamos impor o nosso jogo"'],
        ['O favoritismo é todo deles.', -1, -1, 1, '{tec} joga o favoritismo para o {adv}'],
        ['Vamos ganhar. Pode escrever.', 3, 3, -1, '{tec} promete vitória sobre o {adv}'] ] },
    ],
  };

  function aplicar(ef){
    const [ , moral, torc, dir] = ef;
    try { meu().players.forEach(p => { p.morale = Math.max(10, Math.min(100, (p.morale || 60) + moral)); }); } catch (e) {}
    try { if (typeof ajustaClima === 'function') ajustaClima(torc, dir); } catch (e) {}
  }
  function criar(tipo, adv, extra){
    const q = pickL(BANCO[tipo]);
    S.coletiva = { tipo, adv, extra: extra || '', p: q.p, r: q.r, dia: S.dia, temp: S.temporada, veic: pickL(VEIC) };
  }
  const fill = (s, c) => String(s).replace(/\{adv\}/g, c.adv || 'adversário').replace(/\{tec\}/g, (S.tecnico || 'O técnico'));

  // (a coletiva depois do jogo já existe no jogo; aqui fica só a de antes dos jogos grandes)
  // antes de jogo grande (no Início)
  function talvezPre(){
    try {
      if (S.coletiva && S.coletiva.dia === S.dia && S.coletiva.temp === S.temporada) return;
      if (S.coletivaPreDia === S.dia + ':' + S.temporada) return;
      S.coletivaPreDia = S.dia + ':' + S.temporada;
      const a = typeof adversarioDoDia === 'function' ? adversarioDoDia() : null; if (!a || !a.opp) return;
      const m = meu(), grande = (a.opp.base || 0) >= (m.base || 0) + 2 || (typeof ehClassico === 'function' && ehClassico(m, a.opp)) || /final|semi/i.test(String(a.rot || a.comp || ''));
      if (grande && Math.random() < .5) criar('pre', a.opp.name);
    } catch (e) {}
  }
  function card(){
    const c = S.coletiva; if (!c || c.resp != null || c.temp !== S.temporada || S.dia - c.dia > 2) return '';
    return `<section class="col-card">
      <div class="col-top"><span class="col-mic">🎙️</span><div><em>Coletiva de imprensa · ${c.tipo === 'pre' ? 'antes do jogo' : 'depois do jogo'}${c.extra ? ' · ' + esc(c.extra) : ''}</em><b>${esc(c.veic)}: “${esc(fill(c.p, c))}”</b></div><button type="button" class="col-fugir" data-col="fugir" title="Não falar com a imprensa">Não falar</button></div>
      <div class="col-ops">${c.r.map((o, i) => `<button type="button" class="col-op" data-col="${i}"><span>“${esc(o[0])}”</span><small>${[['Elenco', o[1]], ['Torcida', o[2]], ['Diretoria', o[3]]].filter(x => x[1]).map(([n, v]) => `<i class="${v > 0 ? 'pos' : 'neg'}">${n} ${v > 0 ? '+' : ''}${v}</i>`).join('') || '<i>neutro</i>'}</small></button>`).join('')}</div>
    </section>`;
  }
  if (typeof telaHub === 'function') {
    const _th = telaHub;
    telaHub = function(){
      const h = _th.apply(this, arguments);
      try { talvezPre(); const c = card(); if (c && typeof h === 'string') return c + h; } catch (e) {}
      return h;
    };
  }
  document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('[data-col]'); if (!b || !S || !S.coletiva) return;
    const c = S.coletiva, v = b.dataset.col;
    if (v === 'fugir') { c.resp = -1; try { ajustaClima(0, -2); noticia(`${S.tecnico || 'O técnico'} cancela a coletiva e irrita a imprensa`); } catch (e2) {} }
    else { const o = c.r[+v]; c.resp = +v; aplicar(o); try { noticia(fill(o[4], c)); } catch (e2) {} if (typeof aviso === 'function') aviso('Resposta dada: ' + fill(o[4], c)); }
    try { salvar(); } catch (e3) {}
    render();
  });

  const css = document.createElement('style');
  css.textContent = `
  .col-card{background:#fff;color:#0F172A;border:1px solid #E2E8F0;border-radius:18px;padding:16px 18px;margin-bottom:16px;display:flex;flex-direction:column;gap:12px;box-shadow:0 1px 2px rgba(15,23,42,.04),0 10px 26px -18px rgba(15,23,42,.25)}
  .col-top{display:flex;align-items:flex-start;gap:12px}.col-mic{font-size:1.6rem;line-height:1}
  .col-top em{display:block;font-style:normal;font-size:.7rem;font-weight:800;letter-spacing:.08em;text-transform:uppercase;color:#64748B}
  .col-top b{display:block;font-size:1.02rem;font-weight:800;line-height:1.35;margin-top:2px}
  .col-fugir{margin-left:auto;border:1px solid #E2E8F0;background:#fff;color:#475569;border-radius:999px;padding:5px 12px;font:700 .74rem var(--fonte,system-ui);cursor:pointer;white-space:nowrap}
  .col-ops{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:8px}
  .col-op{text-align:left;border:1px solid #E2E8F0;background:#fff;color:#0F172A;border-radius:12px;padding:10px 12px;cursor:pointer;display:flex;flex-direction:column;gap:6px;font:600 .86rem var(--fonte,system-ui)}
  .col-op:hover{border-color:#0F172A}
  .col-op small{display:flex;gap:6px;flex-wrap:wrap}.col-op i{font-style:normal;font-size:.68rem;font-weight:800;padding:2px 7px;border-radius:999px;background:#F1F5F9;color:#475569}
  .col-op i.pos{background:#dcfce7;color:#15803d}.col-op i.neg{background:#fee2e2;color:#b91c1c}
  `;
  document.head.appendChild(css);
})();
