/* =====================================================================
   FootVR · v3.21 · CANDIDATURA DINÂMICA A CLUBES
   Sem exigências fixas ("reputação 88, 45 vitórias…"): cada clube mostra a CHANCE de te aceitar, com os motivos.
   - Fatores: sua reputação × tamanho do clube, títulos, momento do seu time, situação do clube (sem técnico,
     técnico pressionado, técnico bem), mercado estrangeiro, vir de clube maior.
   - Recusa: espera de 15 dias para tentar de novo no mesmo clube; às vezes vaza na imprensa.
   - Aceite: abre a proposta (salário, anos, meta) no modal que o jogo já usa.
   - Vagas: além das demissões que o jogo já faz no Brasil, clubes de qualquer liga podem demitir o técnico
     depois de má sequência e aparecem como "sem técnico" (chance bem maior).
   ===================================================================== */
(function(){
  'use strict';
  if (typeof candidatarAoClube !== 'function') return;
  const EURO = ['PL', 'LL', 'BL', 'SA', 'L1', 'LP', 'TR', 'NED', 'BEL', 'SCO', 'GRE', 'AUT', 'DEN', 'UKR', 'E', 'CH', 'LL2', 'BL2', 'SB', 'L2', 'LP2'];
  const clampN = (v, a, b) => Math.max(a, Math.min(b, v));
  const R = v => (typeof dinheiro === 'function' ? dinheiro(v) : v);

  function chance(t){
    const m = meu();
    const rep = typeof repTecnico === 'function' ? repTecnico() : 60;
    const req = typeof reqClube === 'function' ? reqClube(t) : 60;
    const tit = (S.titulos || S.trofeus || []).length;
    const jogos = (m.st && m.st.j) || 0, apr = jogos ? (m.st.v * 3 + m.st.e) / (jogos * 3) : .5;
    const f = [];
    f.push(['Sua reputação (' + rep + ') × tamanho do clube (' + req + ')', clampN(Math.round((rep - req) * 1.2), -32, 30)]);
    if (tit) f.push(['Títulos na carreira', Math.min(16, tit * 4)]);
    if (jogos >= 3) f.push(['Momento do seu time', Math.round((apr - .5) * 30)]);
    const vaga = (S.vagas || []).some(v => v.tid === t.id);
    if (vaga) f.push(['O clube está sem técnico', 25]);
    else {
      try {
        const cl = classDiv(t.div), pos = cl.findIndex(x => x.id === t.id) + 1, n = cl.length;
        if (t.st && t.st.j >= 4 && pos > n * .66) f.push(['Técnico atual pressionado (' + pos + 'º)', 8]);
        else if (t.st && t.st.j >= 4 && pos <= n * .33) f.push(['O técnico atual vai bem (' + pos + 'º)', -15]);
        else f.push(['O clube já tem técnico', -6]);
      } catch (e) { f.push(['O clube já tem técnico', -6]); }
    }
    const meuBR = ['A', 'B', 'C', 'L'].includes(m.div);
    if (meuBR && EURO.includes(t.div) && rep < 88) f.push(['Clube estrangeiro prefere técnico com rodagem lá fora', -12]);
    if ((m.base || 0) > (t.base || 0) + 5) f.push(['Você vem de um clube maior', 16]);
    const total = clampN(42 + f.reduce((a, x) => a + x[1], 0), 2, 92);
    return { total, f, vaga };
  }
  window.chanceCandidatura = chance;

  function espera(tid){
    const x = (S.candDin || {})[tid];
    return x && x.temp === S.temporada && S.dia - x.dia < 15 ? 15 - (S.dia - x.dia) : 0;
  }

  function modal(t){
    if (document.querySelector('.cd-modal')) return;   // o botão dispara por onclick e por data-acao
    const ch = chance(t), esp = espera(t.id);
    const d = document.createElement('div'); d.className = 'cd-modal';
    d.innerHTML = `<div class="cd-box" role="dialog" aria-modal="true">
      <div class="cd-top">${typeof crest === 'function' ? crest(t, 46) : ''}<div><span>Candidatura</span><b>${esc(t.name)}</b><em>${esc(typeof divNome === 'function' ? divNome(t) : '')}${t.manager ? ' · técnico atual: ' + esc(t.manager) : ''}</em></div></div>
      <div class="cd-ch"><div><em>Chance de ser aceito</em><b>${ch.total}%</b></div><div class="cd-bar"><i style="width:${ch.total}%"></i></div></div>
      <div class="cd-f">${ch.f.map(([n, v]) => `<div><span>${esc(n)}</span><b class="${v >= 0 ? 'pos' : 'neg'}">${v >= 0 ? '+' : ''}${v}</b></div>`).join('')}</div>
      <p class="cd-nota">${esp ? `Você já se candidatou aqui. Pode tentar de novo em <b>${esp} dias</b>.` : 'Se recusarem, você só pode tentar de novo neste clube em 15 dias, e a notícia pode vazar para a imprensa.'}</p>
      <div class="cd-acoes"><button type="button" class="cd-b nao">Cancelar</button>${esp ? '' : '<button type="button" class="cd-b sim">Enviar candidatura</button>'}</div>
    </div>`;
    d.addEventListener('click', e => {
      if (e.target === d || e.target.classList.contains('nao')) return d.remove();
      if (!e.target.classList.contains('sim')) return;
      d.remove();
      S.candDin = S.candDin || {}; S.candDin[t.id] = { dia: S.dia, temp: S.temporada };
      const ok = Math.random() * 100 < ch.total;
      if (ok) {
        const grande = (t.base || 70) >= 84, br = ['A', 'B', 'C', 'L'].includes(t.div);
        ui.modalCandidatura = { aceito: true, clube: t, salario: typeof salarioTecnicoOferta === 'function' ? salarioTecnicoOferta(t) : Math.round((t.base || 75) * (grande && !br ? 52 : grande ? 26 : 13)), anos: 2 + Math.floor(Math.random() * 3),
          meta: grande ? 'Brigar pelos títulos' : (t.base || 70) >= 76 ? 'Classificar para competição continental' : 'Campanha sólida na primeira metade da tabela', repTecnico: typeof repTecnico === 'function' ? repTecnico() : 60 };
      } else {
        const piores = ch.f.filter(x => x[1] < 0).sort((a, b) => a[1] - b[1]).slice(0, 2).map(x => x[0].toLowerCase());
        ui.modalCandidatura = { aceito: false, clube: t, motivo: `A diretoria do <b>${esc(t.name)}</b> agradeceu o interesse, mas preferiu outro caminho${piores.length ? ` (pesou: ${esc(piores.join('; '))})` : ''}. Você pode tentar de novo em 15 dias.` };
        if (Math.random() < .3) { try { if (typeof ajustaClima === 'function') ajustaClima(-3, -4); if (typeof noticia === 'function') noticia(`Vazou na imprensa: ${S.tecnico} se candidatou ao ${t.name} e foi recusado.`); } catch (e2) {} }
      }
      try { if (typeof salvar === 'function') salvar(); } catch (e3) {}
      if (typeof renderModal === 'function') renderModal();
    });
    document.body.appendChild(d);
  }

  candidatarAoClube = function(tid){
    tid = +tid; const t = S.teams.find(x => x.id === tid) || S.teams[tid];
    if (!t) return;
    if (t.id === S.user) { if (typeof aviso === 'function') aviso('Você já é o técnico do ' + t.name + '.'); return; }
    modal(t);
  };
  window.candidatarAoClube = candidatarAoClube;

  // botão da página do clube mostra a chance
  if (typeof telaClubes === 'function') {
    const _tc = telaClubes;
    telaClubes = function(){
      const h = _tc.apply(this, arguments);
      try {
        const t = S.teams.find(x => x.id === ui.clubeVer); if (!t || t.id === S.user || typeof h !== 'string') return h;
        const c = chance(t).total;
        return h.replace(/Candidatar-se a Técnico(\s*)<\/button>/, `Candidatar-se a Técnico · ${c}%$1</button>`);
      } catch (e) { return h; }
    };
  }

  // vagas em qualquer liga: má sequência derruba o técnico (o jogo já faz isso no Brasil)
  function vagasExterior(){
    if (!S || !S.teams || typeof abrirVaga !== 'function') return;
    EURO.concat(['MLS', 'SPL', 'S']).forEach(div => {
      const l = S.teams.filter(t => t.div === div); if (l.length < 8) return;
      l.forEach(t => {
        if (t.id === S.user || !t.st || t.st.j < 6) return;
        const ult = (t.ult || []).slice(-4);
        if (ult.length === 4 && ult.every(r => r === 'D') && Math.random() < .12) abrirVaga(t, 'demite o técnico após quatro derrotas seguidas');
      });
    });
  }
  if (typeof fimDoDia === 'function') { const _fd = fimDoDia; fimDoDia = function(p, d){ const r = _fd.apply(this, arguments); try { if (d && d.tipo === 'liga') vagasExterior(); } catch (e) {} return r; }; }

  const css = document.createElement('style');
  css.textContent = `
  .cd-modal{position:fixed;inset:0;background:rgba(15,23,42,.62);backdrop-filter:blur(5px);z-index:999999;display:grid;place-items:center;padding:16px}
  .cd-box{background:var(--sf,#fff);border-radius:20px;padding:22px;max-width:480px;width:100%;box-shadow:0 25px 60px rgba(0,0,0,.35);display:flex;flex-direction:column;gap:14px}
  .cd-top{display:flex;align-items:center;gap:14px}.cd-top span{display:block;font-size:.7rem;font-weight:800;letter-spacing:.1em;text-transform:uppercase;color:#16a34a}
  .cd-top b{display:block;font-size:1.3rem;font-weight:900;color:var(--ink,#0f172a)}.cd-top em{font-style:normal;font-size:.8rem;color:var(--tx3,#94a3b8)}
  .cd-ch{background:#1C1E24;color:#fff;border-radius:14px;padding:14px 16px;display:flex;flex-direction:column;gap:10px}
  .cd-ch > div:first-child{display:flex;justify-content:space-between;align-items:baseline}.cd-ch em{font-style:normal;font-size:.72rem;font-weight:800;letter-spacing:.08em;text-transform:uppercase;opacity:.75}
  .cd-ch b{font:900 1.8rem var(--fonte-num,system-ui)}
  .cd-bar{height:8px;border-radius:999px;background:rgba(255,255,255,.15);overflow:hidden}.cd-bar i{display:block;height:100%;background:linear-gradient(90deg,#f59e0b,#22c55e)}
  .cd-f{display:flex;flex-direction:column;border:1px solid var(--bd,#e5e7eb);border-radius:12px;overflow:hidden}
  .cd-f div{display:flex;justify-content:space-between;gap:12px;padding:8px 12px;font-size:.84rem;color:var(--tx2,#475569)}.cd-f div + div{border-top:1px dashed var(--bd,#e5e7eb)}
  .cd-f b{font-weight:900;white-space:nowrap}.cd-f b.pos{color:#15803d}.cd-f b.neg{color:#b91c1c}
  .cd-nota{margin:0;font-size:.8rem;color:var(--tx3,#94a3b8)}
  .cd-acoes{display:flex;justify-content:flex-end;gap:8px}
  .cd-b{border:1px solid var(--bd2,#cbd5e1);background:var(--sf3,#eef1f5);color:var(--tx2,#475569);border-radius:10px;padding:9px 18px;font:800 .86rem var(--fonte,system-ui);cursor:pointer}
  .cd-b.sim{background:#16a34a;border-color:#16a34a;color:#fff}
  `;
  document.head.appendChild(css);
})();
