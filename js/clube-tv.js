/* =====================================================================
   FootVR · v4.0–4.1 · FINANÇAS, CARREIRA E ESTRUTURA NO ESTILO TRANSMISSÃO
   - As abas (Finanças · Elenco e contratos · Carreira) sobem para o topo da tela.
     Antes ficavam no meio, depois dos cartões de ingresso e caixa, que apareciam até na aba Carreira.
   - Finanças: faixa de abertura com o caixa, o saldo por rodada e um gráfico "entra × sai" por rodada.
     Ingressos, caixa acumulado e empréstimos continuam, só que depois do resumo.
   - Carreira: faixa do técnico com o nome certo (S.tecnico) e a reputação real (S.reputacaoTec),
     números da carreira (jogos, V/E/D, aproveitamento, títulos) e a linha do tempo das temporadas.
     Antes o cartão mostrava "Rubens Souza" e 78% fixos, e "Clube atual"/"Temporada" saíam brancos no fundo branco.
   ===================================================================== */
(function(){
  'use strict';
  if (typeof telaFinancas !== 'function') return;
  const R = v => (typeof dinheiro === 'function' ? dinheiro(Math.round(v)) : 'R$ ' + Math.round(v));
  const E = s => (typeof esc === 'function' ? esc(s) : String(s == null ? '' : s));
  const sinal = v => (v >= 0 ? '+' : '−') + R(Math.abs(v));

  const ABAS = [['financas', 'Finanças'], ['contratos', 'Elenco e contratos'], ['carreira', 'Carreira']];
  const abas = () => `<div class="ct-abas">${ABAS.map(([k, n]) => `<button type="button" class="${(ui.abaFinancas || 'financas') === k ? 'on' : ''}" onclick="setAbaFinancas('${k}')">${n}</button>`).join('')}</div>`;

  /* ---------- Finanças: números por rodada (mesmas contas da tela original) ---------- */
  function numeros(){
    const m = meu();
    const rec = typeof patroCamisa === 'function' ? patroCamisa() * (1 + ((S.infra ? S.infra.mkt : 1) - 1) * .07) : 0;
    const bil = (S.extrato || []).filter(x => x.desc && x.desc.startsWith('Bilheteria') && x.temp === S.temporada);
    const bilM = bil.length ? Math.round(bil.reduce((a, x) => a + x.v, 0) / bil.length / 2) : 0;
    const fol = typeof folha === 'function' ? folha(m) : 0;
    const div = (S.dividas || []).reduce((a, d) => a + (d.parcela || 0), 0);
    const nm = S.cx && S.cx.naming ? S.cx.naming.porRodada : 0;
    // a folha é cobrada por mês: as receitas por rodada viram o total do mês (rodadas por mês da temporada)
    const cal = S.calendario || [], ligas = cal.filter(c => c.tipo === 'liga').length || 1;
    const meses = new Set(cal.map((c, i) => { try { const d = dataDia(i); return d.getFullYear() * 12 + d.getMonth(); } catch (e) { return 0; } })).size || 1;
    const rpm = ligas / meses;
    const recM = Math.round((rec + bilM + nm) * rpm);
    return { m, rec: Math.round(rec * rpm), bilM: Math.round(bilM * rpm), fol, div, nm: Math.round(nm * rpm), saldo: Math.round(recM - fol - div) };
  }
  function grafico(n){
    const ent = [['Patrocínios e TV', n.rec, '#16a34a'], ['Naming rights', n.nm, '#86efac'], ['Bilheteria (média)', n.bilM, '#4ade80']].filter(x => x[1] > 0);
    const sai = [['Folha salarial', n.fol, '#dc2626'], ['Parcelas de empréstimo', n.div, '#f87171']].filter(x => x[1] > 0);
    const tE = ent.reduce((a, x) => a + x[1], 0), tS = sai.reduce((a, x) => a + x[1], 0), mx = Math.max(tE, tS, 1);
    const barra = (lst, tot) => `<div class="ct-bar">${lst.map(([nm, v, c]) => `<i style="width:${v / mx * 100}%;background:${c}" title="${nm}: ${R(v)}"></i>`).join('')}<b>${R(tot)}</b></div>`;
    const leg = lst => lst.map(([nm, v, c]) => `<span><i style="background:${c}"></i>${nm} <b>${R(v)}</b></span>`).join('');
    return `<div class="ct-graf">
      <div class="ct-lin"><span class="ct-rot">Entra</span>${barra(ent, tE)}</div>
      <div class="ct-leg">${leg(ent) || '<span>Nenhuma receita fixa ainda</span>'}</div>
      <div class="ct-lin"><span class="ct-rot">Sai</span>${barra(sai, tS)}</div>
      <div class="ct-leg">${leg(sai)}</div>
    </div>`;
  }
  function heroFinancas(){
    const n = numeros(), m = n.m, ganha = n.saldo >= 0;
    const em10 = m.caixa + n.saldo * 10;
    return `<section class="ct-hero" style="--c:${m.c1 || '#1e293b'}">
      <div class="ct-hero-l">
        <span class="ct-k">Finanças · por mês</span>
        <h2>${ganha ? `O clube ganha ${R(n.saldo)} por mês` : `O clube perde ${R(-n.saldo)} por mês`}</h2>
        <p>${ganha ? 'As receitas fixas cobrem a folha. Sobra dinheiro para reforços e estrutura.' : 'A folha é maior que as receitas fixas. Venda jogadores, feche patrocínios ou encha o estádio para equilibrar.'}</p>
        ${grafico(n)}
      </div>
      <div class="ct-hero-r">
        <div class="ct-num"><span>Caixa agora</span><b class="${m.caixa < 0 ? 'neg' : ''}">${R(m.caixa)}</b></div>
        <div class="ct-num"><span>Saldo por mês</span><b class="${ganha ? 'pos' : 'neg'}">${sinal(n.saldo)}</b></div>
        <div class="ct-num"><span>Caixa em 10 rodadas</span><b class="${em10 < 0 ? 'neg' : ''}">${R(em10)}</b><small>se nada mudar</small></div>
      </div>
    </section>`;
  }

  /* ---------- Carreira: faixa do técnico, números e linha do tempo ---------- */
  function heroCarreira(){
    const m = meu(), c = S.carreira || { j: 0, v: 0, e: 0, d: 0, clubes: [m.name] };
    const rep = Math.round(typeof repTecnico === 'function' ? repTecnico() : (S.reputacaoTec != null ? S.reputacaoTec : 50));
    const lic = typeof FVC_licenca === 'function' ? FVC_licenca().nivel : 'B';
    const LICN = { B: 'Licença B CBF', A: 'Licença A CBF', PRO: 'Licença PRO CBF' };
    const apr = c.j ? Math.round((c.v * 3 + c.e) / (c.j * 3) * 100) : 0;
    const tit = S.titulos || [], hist = S.histTemp || [];
    const nome = S.tecnico && S.tecnico !== 'Técnico' ? S.tecnico : 'Técnico';
    const anoIni = S.anoIni || 2026;
    const linha = hist.length ? hist.slice().reverse().map(h => `<div class="ct-temp">
        <b>${h.ano || anoIni + h.temporada - 1}</b>
        <div><span class="ct-tn">${E(h.clube)}</span><span class="ct-ts">Série ${E(h.div)} · ${h.pos}º lugar${h.copa ? ' · Copa: ' + E(h.copa) : ''}</span></div>
        <span class="ct-selo ${h.metaOk ? 'ok' : 'bad'}">${h.metaOk ? '✓ Meta cumprida' : '✗ Meta não cumprida'}</span>
      </div>`).join('') : `<p class="ct-vazio">Primeira temporada no comando. Cada temporada encerrada entra aqui, com a posição final e se a meta da diretoria foi cumprida.</p>`;
    const tits = tit.length ? tit.map(t => `<div class="ct-tit">🏆 <b>${E(t.det || t.nome)}</b><span>${E(t.clube)} · ${anoIni + (t.temporada || 1) - 1}</span></div>`).join('') : `<p class="ct-vazio">Nenhum título ainda. O primeiro sempre é o mais difícil.</p>`;
    return `<section class="ct-hero ct-hero-tec" style="--c:${m.c1 || '#1e293b'}">
        <div class="ct-hero-l ct-tec">
          ${typeof crest === 'function' ? crest(m, 64) : ''}
          <div><span class="ct-k">Carreira do técnico</span><h2>${E(nome)}</h2><p>Comandando o ${E(m.name)} · temporada ${S.temporada || 1} · ${LICN[lic] || 'Licença B CBF'}</p></div>
        </div>
        <div class="ct-hero-r">
          <div class="ct-num"><span>Reputação</span><b>${rep}<small>/100</small></b><div class="ct-rep"><i style="width:${rep}%"></i></div></div>
          <button type="button" class="btn peq ct-dem" data-acao="pedir-demissao">Pedir demissão</button>
        </div>
      </section>
      <div class="ct-stats">
        <div><b>${c.j}</b><span>Jogos</span></div>
        <div><b><em class="v">${c.v}</em>-<em>${c.e}</em>-<em class="d">${c.d}</em></b><span>V - E - D</span></div>
        <div><b>${apr}%</b><span>Aproveitamento</span></div>
        <div><b>${tit.length}</b><span>Títulos</span></div>
        <div><b>${(c.clubes || [m.name]).length}</b><span>Clubes treinados</span></div>
      </div>
      <div class="ct-duo">
        <section class="card"><div class="card-tit"><h2 style="margin:0">Temporadas</h2></div>${linha}</section>
        <section class="card"><div class="card-tit"><h2 style="margin:0">Títulos</h2></div>${tits}</section>
      </div>`;
  }

  /* ---------- Elenco e contratos: tema claro e salário comparado com o mercado ---------- */
  // Referência: mediana do salário de quem tem a mesma nota (±1) nas Séries A e B.
  function referencias(){
    const pool = {};
    S.teams.forEach(t => { if (t.div !== 'A' && t.div !== 'B') return; (t.players || []).forEach(p => { if (p.sal > 0) (pool[p.ovr] = pool[p.ovr] || []).push(p.sal); }); });
    const med = a => { const b = a.slice().sort((x, y) => x - y); return b.length ? b[b.length >> 1] : 0; };
    return ovr => { let a = []; for (let d = 0; d <= 3 && a.length < 6; d++) { a = []; for (let o = ovr - d; o <= ovr + d; o++) a = a.concat(pool[o] || []); } return med(a); };
  }
  function colunaSalarios(){
    const m = meu(), ref = referencias(), ord = ui.ordemSalarios || 'salario';
    const anoAtual = (S.anoIni || 2026) + (S.temporada || 1) - 1;
    const lista = m.players.map(p => { const r = ref(p.ovr), caro0 = r > 0 && p.sal > r * 1.7 && p.sal - r >= 120, j = caro0 && window.FV_SAL48 ? FV_SAL48.justificado(p) : null; return { p, r, acima: r ? p.sal - r : 0, caro: caro0 && !j, just: j }; });
    if (ord === 'salario') lista.sort((a, b) => b.p.sal - a.p.sal); else if (ord === 'ovr') lista.sort((a, b) => b.p.ovr - a.p.ovr); else lista.sort((a, b) => (a.p.anos || 1) - (b.p.anos || 1));
    const mx = Math.max(1, ...lista.map(x => Math.max(x.p.sal, x.r)));
    const caros = lista.filter(x => x.caro), excesso = caros.reduce((a, x) => a + x.acima, 0);
    const fol = lista.reduce((a, x) => a + x.p.sal, 0);
    const linhas = lista.map(({ p, r, acima, caro, just }) => `<div class="ce-lin ${caro ? 'caro' : ''} ${just ? 'just48' : ''}">
        <span class="ce-pos">${E(p.pos)}</span>
        <div class="ce-nome"><button class="ce-n" data-acao="ver-jog" data-v="${p.id}" data-t="${S.user}">${E(p.name)}</button><span>Nota ${p.ovr} · ${p.age} anos · até ${anoAtual + (p.anos || 1)}</span></div>
        <div class="ce-bar" title="Barra = salário · traço = média do mercado para nota ${p.ovr} (${R(r)})"><i style="width:${p.sal / mx * 100}%"></i>${r ? `<em style="left:${r / mx * 100}%"></em>` : ''}</div>
        <div class="ce-val"><b>${R(p.sal)}</b><span>${caro ? `<i class="neg">+${R(acima)} acima do mercado</i>` : just ? '<i class="pos48">peça-chave</i>' : 'por mês'}</span></div>
        <div class="ce-acao">${caro ? `<button class="btn peq" onclick="FV_SAL48.justificar('${p.id}')" title="Só vale para quem rende: titular, gols, assistências ou nota alta">🛡️ Justificar</button><button class="btn peq" onclick="FV_SAL48.renegociar('${p.id}')" title="Propõe baixar o salário em troca de mais anos de contrato">✍️ Renegociar</button>` + (p.aVenda ? '<span class="cx-selo neu">À venda</span>' : `<button class="btn peq" data-acao="venda-abrir" data-v="${p.id}">Vender</button>`) : ''}</div>
      </div>${just ? `<div class="ce-just48">✅ <b>Justificado:</b> ${E(just)} A diretoria aceita o salário enquanto ele render; se cair de rendimento, o alerta volta.</div>` : ''}`).join('');
    return `<section class="card ce-sal">
      <div class="card-tit"><h2 style="margin:0">Salários do elenco</h2>
        <div class="ce-ord"><span>Ordem:</span>${[['salario', 'Salário'], ['ovr', 'Nota'], ['contrato', 'Contrato']].map(([k, n]) => `<button type="button" class="${ord === k ? 'on' : ''}" onclick="setOrdemSalarios('${k}')">${n}</button>`).join('')}</div></div>
      <div class="ce-res">
        <div><b>${R(fol)}</b><span>Folha por mês · ${lista.length} jogadores</span></div>
        <div><b class="${caros.length ? 'neg' : 'pos'}">${caros.length}</b><span>Ganham bem acima do mercado</span></div>
        <div><b class="${excesso ? 'neg' : ''}">${excesso ? '+' + R(excesso) : '—'}</b><span>Pagos a mais por mês</span></div>
      </div>
      <p class="ce-exp"><b>Como ler:</b> a barra é o salário; o traço preto é quanto ganha, em média, um jogador da <b>mesma nota</b> nas Séries A e B. Quem passa muito do traço pesa na folha sem render mais em campo: vale vender, emprestar ou não renovar.</p>
      <div class="ce-lista">${linhas}</div>
    </section>`;
  }
  const CLARO = [
    ['flex:1;background:#0d121c', 'flex:1;background:#E3E6EC'], ['#0d121c', '#ffffff'], ['#141b29', '#F6F7F9'], ['#1c2538', '#E2E8F0'], ['#232f45', '#E2E8F0'],
    ['#1e293b', '#E2E8F0'], ['color:#f8fafc', 'color:var(--ink,#0f172a)'], ['#cbd5e1', '#475569'], ['color:#fca5a5', 'color:#b91c1c'], ['color:#fcd34d', 'color:#92400e'], ['color:#6ee7b7', 'color:#15803d'],
  ];

  const MARCA_ABAS = '<div style="display:flex;align-items:center;gap:12px;margin-bottom:18px;border-bottom:1px solid #1c2538;padding-bottom:12px">';
  const MARCA_CREDITO = '<section class="card" style="margin-top:16px;background:var(--sf);border:1px solid var(--bd);border-radius:14px;box-shadow:0 1px 4px rgba(0,0,0,0.04)">';

  const _tf = telaFinancas;
  telaFinancas = function(){
    const html = _tf.apply(this, arguments);
    if (typeof html !== 'string') return html;
    try {
      const a = html.indexOf(MARCA_ABAS); if (a < 0) return html;
      const b = html.indexOf('</div>', a) + 6;
      const antes = html.slice(0, a);          // ingressos e caixa acumulado (cartões que outros módulos põem na frente)
      let depois = html.slice(b);
      const aba = ui.abaFinancas || 'financas';
      const extraFin = typeof FVC_financas === 'function' ? FVC_financas(numeros()) : '';
      if (aba === 'financas') return `<div class="ct-wrap">${abas()}${heroFinancas()}${extraFin}${depois}${antes}</div>`;
      const k = depois.lastIndexOf(MARCA_CREDITO); if (k >= 0) depois = depois.slice(0, k);   // empréstimos só na aba Finanças
      if (aba === 'contratos') {
        const d = depois.indexOf('<!-- Coluna Direita: Salários do Elenco -->');
        if (d >= 0) depois = depois.slice(0, d) + colunaSalarios() + '</div>';
        CLARO.forEach(([a, b]) => { depois = depois.split(a).join(b); });
        depois = depois.replace('grid-template-columns:360px 1fr;gap:20px', 'grid-template-columns:340px 1fr;gap:16px');
        return `<div class="ct-wrap ct-contratos">${abas()}${depois}</div>`;
      }
      if (aba === 'carreira') {
        const i = depois.indexOf('<!-- BANNER DE PERFIL E DEMISSÃO -->');
        const p = depois.indexOf('<!-- PAINEL DE TÉCNICOS');
        const r = p >= 0 ? depois.lastIndexOf('<div style="background:var(--sf)', p) : -1;
        // a tela antiga (lista fixa de técnicos e licenças que não faziam nada) dá lugar às funções novas
        if (i >= 0) return `<div class="ct-wrap">${abas()}${heroCarreira()}${window.FV_EMPREGO ? FV_EMPREGO.painel() : ''}${window.FV6_sondagens ? FV6_sondagens() : ''}${typeof FVC_carreira === 'function' ? FVC_carreira() : ''}</div>`;
        if (r > i) depois = depois.slice(r);
      }
      return `<div class="ct-wrap">${abas()}${depois}</div>`;
    } catch (e) { console.error(e); return html; }
  };

  if (typeof telaEstrutura === 'function') {
    const _te = telaEstrutura;
    telaEstrutura = function(){
      const h = _te.apply(this, arguments);
      try {
        if (typeof h !== 'string' || typeof FVC_estadio !== 'function') return h;
        const k = h.indexOf('<section class="card"><div class="card-tit"><h2 style="margin:0">Sub-23</h2>');
        const extra = FVC_estadio();
        return k >= 0 ? h.slice(0, k) + extra + h.slice(k) : h + extra;
      } catch (e) { console.error(e); return h; }
    };
  }

  const css = document.createElement('style');
  css.id = 'clube-tv-css';
  css.textContent = `
  .ct-wrap{display:flex;flex-direction:column;gap:16px}
  .ct-wrap .fin-kpis{display:none !important}
  .ct-abas{display:flex;gap:6px;flex-wrap:wrap}
  .ct-abas button{border-radius:10px;border:1px solid var(--bd2,#cbd5e1);background:#fff;color:var(--tx2,#475569);font:800 .95rem 'Barlow Condensed','Saira Condensed',sans-serif;letter-spacing:.06em;text-transform:uppercase;padding:9px 20px;cursor:pointer}
  .ct-abas button.on{background:#0F172A;color:#fff;border-color:#0F172A}
  .ct-hero{display:flex;gap:26px;align-items:stretch;flex-wrap:wrap;padding:22px 26px;border-radius:4px;color:#fff;
    background:linear-gradient(100deg,color-mix(in srgb,var(--c) 85%,#000) 0%,#12151c 48%,#0b0d12 100%);box-shadow:0 14px 30px -16px rgba(15,23,42,.5)}
  .ct-hero-l{flex:1 1 420px;min-width:0}
  .ct-k{display:inline-block;font:800 .74rem 'Barlow Condensed','Saira Condensed',sans-serif;letter-spacing:.14em;text-transform:uppercase;opacity:.75}
  .ct-hero h2{margin:4px 0 6px !important;font:900 2.1rem/1.02 'Barlow Condensed','Saira Condensed',sans-serif !important;text-transform:uppercase;color:#fff !important;padding:0 !important}
  .ct-hero h2::before{display:none !important}
  .ct-hero p{margin:0;color:rgba(255,255,255,.78);font-size:.9rem}
  .ct-hero-r{display:flex;flex-direction:column;justify-content:center;gap:14px;min-width:220px;border-left:1px solid rgba(255,255,255,.14);padding-left:24px}
  .ct-num span{display:block;font:800 .72rem 'Barlow Condensed','Saira Condensed',sans-serif;letter-spacing:.12em;text-transform:uppercase;opacity:.7}
  .ct-num b{font:900 1.9rem/1.05 'Barlow Condensed','Saira Condensed',sans-serif}
  .ct-num b small{font-size:1rem;opacity:.6;margin-left:2px}
  .ct-num > small{display:block;font-size:.72rem;opacity:.6}
  .ct-num b small{display:inline}
  .ct-num .pos{color:#4ade80}.ct-num .neg{color:#f87171}
  .ct-graf{margin-top:16px;display:flex;flex-direction:column;gap:4px;max-width:640px}
  .ct-lin{display:grid;grid-template-columns:52px 1fr;align-items:center;gap:10px}
  .ct-rot{font:800 .8rem 'Barlow Condensed','Saira Condensed',sans-serif;letter-spacing:.12em;text-transform:uppercase;opacity:.8}
  .ct-bar{display:flex;align-items:center;gap:0;height:22px}
  .ct-bar i{display:block;height:100%;min-width:3px}
  .ct-bar i + i{box-shadow:inset 2px 0 0 #0b0d12}
  .ct-bar b{margin-left:10px;font:800 1.05rem 'Barlow Condensed','Saira Condensed',sans-serif;white-space:nowrap}
  .ct-leg{display:flex;gap:16px;flex-wrap:wrap;padding-left:62px;margin-bottom:6px;font-size:.78rem;color:rgba(255,255,255,.75)}
  .ct-leg i{display:inline-block;width:10px;height:10px;margin-right:6px;vertical-align:-1px}
  .ct-leg b{color:#fff;margin-left:2px}
  .ct-tec{display:flex;align-items:center;gap:18px}
  .ct-rep{height:6px;background:rgba(255,255,255,.15);margin-top:6px;width:180px}
  .ct-rep i{display:block;height:100%;background:#facc15}
  .ct-dem{align-self:flex-start;background:transparent !important;border:1px solid rgba(255,255,255,.35) !important;color:#fff !important;font-family:'Barlow Condensed',sans-serif !important;font-weight:800 !important;text-transform:uppercase;letter-spacing:.06em;border-radius:0 !important}
  .ct-stats{display:grid;grid-template-columns:repeat(5,1fr);background:#fff;border:1px solid var(--bd,#e2e8f0);border-radius:4px}
  .ct-stats > div{padding:14px 18px;border-left:1px solid var(--bd,#e2e8f0)}
  .ct-stats > div:first-child{border-left:4px solid #0F172A}
  .ct-stats b{display:block;font:900 2rem/1 'Barlow Condensed','Saira Condensed',sans-serif;color:var(--ink,#0f172a)}
  .ct-stats b em{font-style:normal}.ct-stats b em.v{color:#16a34a}.ct-stats b em.d{color:#dc2626}
  .ct-stats span{font:800 .74rem 'Barlow Condensed','Saira Condensed',sans-serif;letter-spacing:.1em;text-transform:uppercase;color:var(--tx3,#64748b)}
  @media (max-width:760px){.ct-stats{grid-template-columns:repeat(2,1fr)}.ct-hero-r{border-left:0;padding-left:0}}
  .ct-duo{display:grid;grid-template-columns:1.4fr 1fr;gap:16px}
  @media (max-width:900px){.ct-duo{grid-template-columns:1fr}}
  .ct-duo .card{margin:0 !important}
  .ct-temp{display:grid;grid-template-columns:60px 1fr auto;align-items:center;gap:12px;padding:10px 0;border-top:1px solid var(--bd,#e2e8f0)}
  .ct-temp > b{font:900 1.4rem 'Barlow Condensed','Saira Condensed',sans-serif;color:var(--ink,#0f172a)}
  .ct-tn{display:block;font:800 1.05rem 'Barlow Condensed','Saira Condensed',sans-serif;text-transform:uppercase;color:var(--ink,#0f172a)}
  .ct-ts{display:block;font-size:.8rem;color:var(--tx3,#64748b)}
  .ct-selo{font:800 .76rem 'Barlow Condensed','Saira Condensed',sans-serif;letter-spacing:.06em;text-transform:uppercase;padding:2px 9px;white-space:nowrap}
  .ct-selo.ok{background:rgba(34,197,94,.13);color:#15803d;border-left:3px solid #22c55e}
  .ct-selo.bad{background:rgba(239,68,68,.12);color:#dc2626;border-left:3px solid #ef4444}
  .ct-tit{display:flex;align-items:baseline;gap:8px;padding:9px 0;border-top:1px solid var(--bd,#e2e8f0);flex-wrap:wrap}
  .ct-tit b{font:800 1.05rem 'Barlow Condensed','Saira Condensed',sans-serif;text-transform:uppercase;color:var(--ink,#0f172a)}
  .ct-tit span{font-size:.8rem;color:var(--tx3,#64748b)}
  .ct-vazio{margin:6px 0 0;color:var(--tx3,#64748b);font-size:.86rem}
  .ct-resto{display:block}
  .ct-contratos h3{font-family:'Barlow Condensed','Saira Condensed',sans-serif !important;font-weight:800 !important;font-size:1rem !important}
  .ce-sal{margin:0 !important}
  .ce-ord{display:flex;align-items:center;gap:6px}.ce-ord span{font-size:.78rem;color:var(--tx3,#64748b);font-weight:600}
  .ce-ord button{border:1px solid var(--bd2,#cbd5e1);background:#fff;color:var(--tx2,#475569);border-radius:8px;padding:5px 12px;font:700 .8rem var(--fonte,system-ui);cursor:pointer}
  .ce-ord button.on{background:#0F172A;border-color:#0F172A;color:#fff}
  .ce-res{display:grid;grid-template-columns:repeat(3,1fr);border:1px solid var(--bd,#e2e8f0);margin:4px 0 12px}
  .ce-res > div{padding:10px 14px;border-left:1px solid var(--bd,#e2e8f0)}.ce-res > div:first-child{border-left:4px solid #0F172A}
  .ce-res b{display:block;font:900 1.5rem/1.1 'Barlow Condensed','Saira Condensed',sans-serif;color:var(--ink,#0f172a)}
  .ce-res span{font:700 .72rem 'Barlow Condensed',sans-serif;letter-spacing:.08em;text-transform:uppercase;color:var(--tx3,#64748b)}
  .ce-exp{margin:0 0 12px;font-size:.84rem;color:var(--tx2,#475569);line-height:1.5}
  .ce-lista{display:flex;flex-direction:column}
  .ce-lin{display:grid;grid-template-columns:40px minmax(170px,1.1fr) 1.4fr 150px 74px;align-items:center;gap:12px;padding:9px 6px;border-top:1px solid var(--bd,#e2e8f0)}
  .ce-lin.caro{background:rgba(239,68,68,.05)}
  .ce-pos{font:800 .78rem 'Barlow Condensed',sans-serif;background:#F1F5F9;color:var(--tx2,#475569);text-align:center;padding:3px 0;border-radius:6px}
  .ce-n{background:none;border:0;padding:0;font:700 .9rem var(--fonte,system-ui);color:var(--ink,#0f172a);cursor:pointer;text-align:left}
  .ce-n:hover{text-decoration:underline}
  .ce-nome span{display:block;font-size:.76rem;color:var(--tx3,#64748b)}
  .ce-bar{position:relative;height:8px;background:#E3E6EC;border-radius:4px}
  .ce-bar i{position:absolute;left:0;top:0;bottom:0;background:#16a34a;border-radius:4px}
  .ce-lin.caro .ce-bar i{background:#dc2626}
  .ce-bar em{position:absolute;top:-4px;width:3px;height:16px;background:#0F172A;transform:translateX(-1px);border-radius:2px}
  .ce-val{text-align:right}.ce-val b{font:900 1.1rem 'Barlow Condensed','Saira Condensed',sans-serif;color:var(--ink,#0f172a)}
  .ce-val span{display:block;font-size:.72rem;color:var(--tx3,#64748b)}.ce-val i{font-style:normal;font-weight:700}
  .ce-acao{text-align:right}.ce-acao .btn{width:auto !important}
  @media (max-width:1000px){.ce-lin{grid-template-columns:40px 1fr 110px}.ce-bar,.ce-acao{display:none}}
  .ct-resto > div{border-radius:4px !important}
  `;
  document.head.appendChild(css);
})();
