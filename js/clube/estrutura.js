/* =====================================================================
   FootVR · v3.13 · ESTRUTURA DO CLUBE (CT, departamento médico, marketing, base e estádio)
   - Painel geral: nota da estrutura, caixa e a melhoria recomendada.
   - Um cartão por setor com o que ele faz HOJE e o que muda no PRÓXIMO nível (números reais do motor),
     custo e botão (mostra quanto falta quando o caixa não dá).
   - Estádio com a arena, capacidade, modernização, ampliação e último público.
   - Sub-23 e uniformes continuam na mesma tela. As ações são as mesmas de antes (com confirmação).
   ===================================================================== */
(function(){
  'use strict';
  if (typeof telaEstrutura !== 'function') return;
  const R = v => (typeof dinheiro === 'function' ? dinheiro(Math.round(v)) : 'R$ ' + v);
  const NOMES_NIVEL = ['', 'Básico', 'Regular', 'Bom', 'Ótimo', 'Elite'];
  const pct = v => (v > 0 ? '+' : '') + Math.round(v) + '%';

  // efeitos por nível (mesmas fórmulas do motor)
  const SETORES = {
    ct: { nome: 'Centro de treinamento', cor: '#16a34a', custo: n => 9000 * n, nivel: () => S.infra.ct, acao: 'infra-ct',
      serve: 'Acelera a evolução dos jogadores nos treinos e aumenta o prestígio do clube para atrair reforços.',
      ganha: 'Atletas sobem de overall mais rápido e aceitam propostas com mais facilidade.',
      perde: 'Sem evoluir o CT, o elenco estagna e reforços de peso preferem rivais.',
      efeitos: n => [['Evolução dos jogadores', Math.round((.8 + n * .1) * 100) + '%'], ['Atração de reforços', n >= 4 ? 'impressiona quem visita' : n >= 3 ? 'boa' : 'razoável']] },
    med: { nome: 'Departamento médico', cor: '#0ea5e9', custo: n => 7000 * n, nivel: () => S.infra.med, acao: 'infra-med',
      serve: 'Previne lesões em treinos fortes e acelera a recuperação física e clínica dos jogadores.',
      ganha: 'Menos desfalques em sequências pesadas e volta mais rápida do DM.',
      perde: 'DM fraco gera mais lesões musculares e deixa titulares parados por mais rodadas.',
      efeitos: n => [['Risco de lesão no treino forte', Math.round((.22 - (n - 1) * .03) * 100) + '%'], ['Recuperação extra por dia', Math.round((n - 1) * 12) + '%']] },
    mkt: { nome: 'Marketing e loja', cor: '#f59e0b', custo: n => 8000 * n, nivel: () => S.infra.mkt, acao: 'infra-mkt',
      serve: 'Aumenta a receita recorrente do clube em patrocínios, cota de TV e bilheteria.',
      ganha: 'Mais dinheiro entrando toda rodada para pagar a folha e evitar ficar no vermelho.',
      perde: 'Marketing baixo limita o orçamento e aumenta o risco de crise financeira.',
      efeitos: n => [['Patrocínios', pct((n - 1) * 7)], ['Bilheteria', pct((n - 1) * 5)]] },
    base: { nome: 'Categorias de base', cor: '#8b5cf6', custo: n => 5000 * n, nivel: () => S.nivelBase || 1, acao: 'base-nivel',
      serve: 'Revela jovens talentos no Sub-17, Sub-20 e Sub-23 com maior potencial de evolução.',
      ganha: 'Promessas melhores para subir ao profissional ou vender por valores altos.',
      perde: 'Base fraca revela poucos jogadores úteis e obriga a gastar mais no mercado.',
      efeitos: n => [['Chance de revelar promessa', Math.round((.28 + n * .08) * 100) + '%'], ['Bônus de potencial dos jovens', '+' + (n * 2) + ' pontos']] },
  };
  const ARTE = {
    ct: c => `<svg viewBox="0 0 160 90" aria-hidden="true"><rect width="160" height="90" fill="${c}"/><rect x="18" y="20" width="124" height="56" rx="4" fill="#fff" fill-opacity=".18" stroke="#fff" stroke-opacity=".7" stroke-width="2"/><line x1="80" y1="20" x2="80" y2="76" stroke="#fff" stroke-opacity=".7" stroke-width="2"/><circle cx="80" cy="48" r="10" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="2"/>${[34, 48, 62].map((x, i) => `<path d="M${x} ${62 - i * 4} l5 -10 5 10z" fill="#FDBA74"/>`).join('')}<circle cx="112" cy="40" r="5" fill="#fff"/><path d="M106 60 l6 -14 6 14" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/></svg>`,
    med: c => `<svg viewBox="0 0 160 90" aria-hidden="true"><rect width="160" height="90" fill="${c}"/><rect x="54" y="18" width="52" height="52" rx="12" fill="#fff"/><path d="M74 30h12v12h12v12H86v12H74V54H62V42h12z" fill="${c}"/><path d="M18 74 q14 -18 28 0 t28 0 t28 0 t28 0 t28 0" stroke="#fff" stroke-opacity=".6" stroke-width="2" fill="none"/></svg>`,
    mkt: c => `<svg viewBox="0 0 160 90" aria-hidden="true"><rect width="160" height="90" fill="${c}"/><path d="M50 34h60l-6 40H56z" fill="#fff"/><path d="M66 34v-6a14 14 0 0 1 28 0v6" stroke="#fff" stroke-width="4" fill="none"/><text x="80" y="62" text-anchor="middle" font-family="Arial Black,sans-serif" font-size="14" fill="${c}">R$</text><path d="M118 64l10-14 8 6 10-16" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    base: c => `<svg viewBox="0 0 160 90" aria-hidden="true"><rect width="160" height="90" fill="${c}"/><circle cx="64" cy="30" r="9" fill="#fff"/><path d="M50 74 l6 -26 h16 l6 26" fill="#fff"/><circle cx="102" cy="38" r="7" fill="#fff" fill-opacity=".8"/><path d="M92 74 l4 -20 h12 l4 20" fill="#fff" fill-opacity=".8"/><circle cx="122" cy="70" r="5" fill="#fff"/><path d="M28 24 l4 8 9 1 -7 6 2 9 -8 -5 -8 5 2 -9 -7 -6 9 -1z" fill="#FDE68A"/></svg>`,
  };

  const nivBar = (n, cor) => `<div class="es-niv" style="--c:${cor}">${[1, 2, 3, 4, 5].map(i => `<i class="${i <= n ? 'on' : ''}"></i>`).join('')}</div>`;

  const ICONE = { ct: '⚽', med: '✚', mkt: 'R$', base: '★' };
  function cartao(k){
    const s = SETORES[k], n = s.nivel(), m = meu(), max = n >= 5;
    const custo = max ? 0 : s.custo(n), falta = Math.max(0, custo - m.caixa);
    const agora = s.efeitos(n), prox = max ? null : s.efeitos(n + 1);
    const botao = max ? `<span class="es-max">Nível máximo</span>`
      : falta > 0 ? `<button class="btn es-btn" disabled title="Caixa insuficiente">Faltam ${R(falta)}</button>`
      : `<button class="btn cta es-btn" data-acao="${s.acao}">Melhorar · ${R(custo)}</button>`;
    return `<article class="es-card" style="--c:${s.cor}">
      <header class="es-cab">
        <span class="es-ico">${ICONE[k]}</span>
        <div class="es-nome"><span>Setor</span><h3>${s.nome}</h3></div>
        <div class="es-lv"><b>${n}</b><span>/5<br>${NOMES_NIVEL[n]}</span></div>
      </header>
      ${nivBar(n, s.cor)}
      <div class="es-comp">
        <div class="es-comp-h"><span></span><span>Agora</span>${prox ? `<span>Nível ${n + 1}</span>` : ''}</div>
        ${agora.map(([rot, v], i) => `<div class="es-li"><span>${rot}</span><b>${v}</b>${prox ? `<b class="up">${prox[i][1]}</b>` : ''}</div>`).join('')}
      </div>
      <div style="margin:6px 14px 10px;padding:10px 12px;border-radius:10px;background:var(--sf2,#f8fafc);border:1px solid var(--bd,#e2e8f0);font-size:.77rem;line-height:1.45;color:var(--tx2,#475569)">
        <div style="margin-bottom:4px"><b style="color:var(--ink,#0f172a)">ℹ️ Para que serve:</b> ${s.serve}</div>
        <div style="margin-bottom:3px;color:#15803d"><b>✓ O que ganha:</b> ${s.ganha}</div>
        <div style="color:#b91c1c"><b>⚠ O que perde se ignorar:</b> ${s.perde}</div>
      </div>
      <div class="es-rod">${k === 'med' ? `<button class="btn peq es-sec" data-acao="tela" data-v="dm">Boletim médico</button>` : k === 'base' ? `<button class="btn peq es-sec" data-acao="base-observar">Observar talentos · ${R(800)}</button>` : '<span></span>'}${botao}</div>
    </article>`;
  }

  function estadio(m){
    const e = m.est, max = e.nivel >= 5, custoMod = 15000 * e.nivel;
    const pub = S.balanco && S.balanco.publico ? S.balanco.publico : null;
    const ocup = pub ? Math.min(100, Math.round(pub / e.cap * 100)) : null;
    return `<section class="card es-estadio">
      <div class="card-tit"><h2 style="margin:0">${esc(e.nome)}</h2><span class="es-pill" style="--c:#0f172a">Nível ${e.nivel} · ${NOMES_NIVEL[e.nivel] || ''}</span></div>
      <div class="es-est-grid">
        <div class="es-est-arte">${typeof estadioSVG === 'function' ? estadioSVG(m) : ''}</div>
        <div class="es-est-info">
          <div class="es-kpis">
            <div><span>Capacidade</span><b>${e.cap.toLocaleString('pt-BR')}</b></div>
            <div><span>Último público</span><b>${pub ? pub.toLocaleString('pt-BR') : '—'}</b></div>
            <div><span>Ocupação</span><b>${ocup != null ? ocup + '%' : '—'}</b></div>
            <div><span>Última renda</span><b>${pub ? R(S.balanco.renda) : '—'}</b></div>
          </div>
          <div class="es-acao">
            <div><b>Modernização</b>${nivBar(e.nivel, '#0f172a')}<small>Estrutura melhor permite cobrar ingressos mais caros sem esvaziar o estádio.</small></div>
            ${max ? '<span class="es-max">Nível máximo</span>' : m.caixa < custoMod ? `<button class="btn es-btn" disabled>Faltam ${R(custoMod - m.caixa)}</button>` : `<button class="btn cta es-btn" data-acao="est-modernizar">Nível ${e.nivel + 1} · ${R(custoMod)}</button>`}
          </div>
          <div class="es-acao">
            <div><b>Ampliação</b><small>Mais 5 mil lugares (${(e.cap + 5000).toLocaleString('pt-BR')} no total). A obra fica pronta na hora e aumenta o público nos jogos grandes.</small></div>
            ${m.caixa < 25000 ? `<button class="btn es-btn" disabled>Faltam ${R(25000 - m.caixa)}</button>` : `<button class="btn es-btn" data-acao="est-ampliar">+5 mil lugares · ${R(25000)}</button>`}
          </div>
        </div>
      </div>
    </section>`;
  }

  function recomendacao(m){
    const ops = Object.entries(SETORES).filter(([, s]) => s.nivel() < 5).map(([k, s]) => ({ k, s, n: s.nivel(), c: s.custo(s.nivel()) }));
    if (m.est && m.est.nivel < 5) ops.push({ k: 'est', s: { nome: 'Estádio (modernização)', acao: 'est-modernizar' }, n: m.est.nivel, c: 15000 * m.est.nivel });
    const cabe = ops.filter(o => o.c <= m.caixa).sort((a, b) => a.n - b.n || a.c - b.c);
    if (cabe.length) return `Recomendado agora: <b>${cabe[0].s.nome}</b> para o nível ${cabe[0].n + 1} (${R(cabe[0].c)}).`;
    const barato = ops.sort((a, b) => a.c - b.c)[0];
    return barato ? `Próxima melhoria possível: <b>${barato.s.nome}</b> (${R(barato.c)}). Faltam ${R(barato.c - m.caixa)} em caixa.` : 'Toda a estrutura está no nível máximo.';
  }

  const _te = telaEstrutura;
  telaEstrutura = function(){
    const orig = _te.apply(this, arguments);
    try {
      if (typeof garantirExtras2 === 'function') garantirExtras2();
      const m = meu(); if (!m.est) m.est = estadioPadrao(m);
      const niveis = [S.infra.ct, S.infra.med, S.infra.mkt, S.nivelBase || 1, m.est.nivel || 1];
      const nota = niveis.reduce((a, b) => a + b, 0) / niveis.length;
      // Sub-23 e uniformes reaproveitados da tela original
      const iS = orig.indexOf('<h3>Sub-23</h3>'), fS = iS >= 0 ? orig.indexOf('</section>', iS) : -1;
      const sub23 = iS >= 0 && fS > iS ? orig.slice(iS, fS) : '';
      const uni = typeof cardUniformes === 'function' ? cardUniformes() : '';
      const ang = Math.round(nota / 5 * 360);
      return `<div class="es-wrap">
        <section class="es-hero" style="--c:${m.c1 || '#1e293b'}">
          <div class="es-hero-l">${typeof crest === 'function' ? crest(m, 60) : ''}<div><span>Estrutura do clube</span><b>${esc(m.name)}</b><em>${recomendacao(m)}</em></div></div>
          <div class="es-mapa">${[['CT', S.infra.ct, SETORES.ct.cor], ['Médico', S.infra.med, SETORES.med.cor], ['Marketing', S.infra.mkt, SETORES.mkt.cor], ['Base', S.nivelBase || 1, SETORES.base.cor], ['Estádio', m.est.nivel || 1, '#e2e8f0']].map(([n, v, c]) => `<div class="es-col" title="${n}: nível ${v} de 5"><div class="es-col-b">${[5, 4, 3, 2, 1].map(i => `<i style="${i <= v ? `background:${c}` : ''}"></i>`).join('')}</div><b>${v}</b><span>${n}</span></div>`).join('')}</div>
          <div class="es-hero-r">
            <div class="es-nota"><b>${nota.toFixed(1).replace('.', ',')}</b><span>Nota da<br>estrutura · de 5</span></div>
            <div class="es-caixa"><span>Caixa disponível</span><b>${R(m.caixa)}</b></div>
          </div>
        </section>
        <div class="es-grid">${['ct', 'med', 'mkt', 'base'].map(cartao).join('')}</div>
        ${estadio(m)}
        <section class="card"><div class="card-tit"><h2 style="margin:0">Sub-23</h2><span class="mudo">Os garotos evoluem a cada temporada e saem do Sub-23 depois dos 21 anos.</span></div>${sub23.replace('<h3>Sub-23</h3>', '')}</section>
        ${uni}
      </div>`;
    } catch (e) { console.error(e); return orig; }
  };

  /* ---------- janela de confirmação com detalhes (o que ganha, quanto custa, quando se paga) ---------- */
  const ACAO_SETOR = { 'infra-ct': 'ct', 'infra-med': 'med', 'infra-mkt': 'mkt', 'base-nivel': 'base' };
  const GANHOS = {
    ct: 'Os jogadores evoluem mais rápido nos treinos e o CT impressiona quem visita (ajuda a convencer reforços).',
    med: 'Menos lesões no treino forte e os lesionados voltam antes.',
    mkt: 'Todos os patrocínios (camisa e cota de TV) e a bilheteria rendem mais, para sempre.',
    base: 'A peneira e os observadores revelam jovens melhores, com mais chance de surgir uma promessa.',
  };
  function detalhes(c){
    const m = meu(), k = ACAO_SETOR[c.acao];
    let linhas = [], ganho = '', retorno = '';
    if (k) {
      const s = SETORES[k], n = s.nivel(), a = s.efeitos(n), b = n < 5 ? s.efeitos(n + 1) : a;
      linhas = a.map(([rot, v], i) => [rot, v, b[i][1]]);
      ganho = GANHOS[k];
      if (k === 'mkt' && typeof patroCamisa === 'function') {
        const porRod = Math.round(patroCamisa() * .07), bil = S.balanco && S.balanco.renda ? Math.round(S.balanco.renda * .05) : 0;
        const tot = porRod + bil / 2;
        linhas.push(['Ganho estimado por rodada', '—', `+${R(porRod)}${bil ? ` (+${R(bil)} por jogo em casa)` : ''}`]);
        if (tot > 0) retorno = `Se paga em cerca de ${Math.ceil(c.custo / tot)} rodadas.`;
      }
    } else if (c.acao === 'est-modernizar') {
      const n = m.est.nivel;
      linhas = [['Nível do estádio', `${n} · ${NOMES_NIVEL[n]}`, `${n + 1} · ${NOMES_NIVEL[n + 1]}`], ['Ingresso mais caro sem esvaziar', 'até o nível atual', 'margem maior']];
      ganho = 'Você pode cobrar ingressos mais caros sem perder público, e a torcida fica mais satisfeita.';
    } else if (c.acao === 'est-ampliar') {
      const ing = (S.bilheteria && S.bilheteria.ingresso) || 80, extra = Math.round(5000 * ing / 1000);
      linhas = [['Capacidade', m.est.cap.toLocaleString('pt-BR'), (m.est.cap + 5000).toLocaleString('pt-BR')], ['Renda extra com casa cheia', '—', `até +${R(extra)} por jogo`]];
      ganho = 'Mais lugares para os jogos grandes (clássicos, decisões). Em jogos pequenos o público não muda.';
      if (extra > 0) retorno = `Com casa cheia, se paga em cerca de ${Math.ceil(c.custo / extra)} jogos em casa.`;
    } else return '';
    const depois = m.caixa - (c.custo || 0);
    return `<div class="es-det">
      <table><thead><tr><th></th><th>Agora</th><th>Depois</th></tr></thead><tbody>
        ${linhas.map(([r, a, b]) => `<tr><td>${r}</td><td>${a}</td><td class="up">${b}</td></tr>`).join('')}
      </tbody></table>
      <p><b>O que você ganha:</b> ${ganho}</p>
      <p><b>O que você perde:</b> ${R(c.custo || 0)} saem do caixa agora; a obra fica pronta na hora e não tem custo por rodada.</p>
      <div class="es-cx"><span>Caixa</span><b>${R(m.caixa)}</b><em>→</em><b class="${depois < 0 ? 'neg' : ''}">${R(depois)}</b></div>
      ${retorno ? `<p class="es-ret">${retorno}</p>` : ''}
    </div>`;
  }
  if (typeof popupConfirma === 'function') {
    const _pc = popupConfirma;
    popupConfirma = function(){
      let h = _pc.apply(this, arguments);
      const c = ui.confirma; if (!c || typeof h !== 'string') return h;
      const d = detalhes(c); if (!d) return h;
      h = h.replace('max-width:480px', 'max-width:560px');
      const i = h.indexOf('</p>'); if (i < 0) return h;
      return h.slice(0, i + 4) + d + h.slice(i + 4);
    };
  }

  const css = document.createElement('style');
  css.textContent = `
  .es-wrap{display:flex;flex-direction:column;gap:16px}
  .es-hero{display:flex;align-items:center;justify-content:space-between;gap:18px;flex-wrap:wrap;padding:22px 24px;border-radius:20px;color:#fff;
    background:radial-gradient(600px 240px at 0% 30%,color-mix(in srgb,var(--c) 55%,transparent),transparent 70%),linear-gradient(120deg,#1C1E24,#0F1115)}
  .es-hero-l{display:flex;align-items:center;gap:16px;min-width:0}
  .es-hero-l span{display:block;font-size:.72rem;font-weight:800;letter-spacing:.1em;text-transform:uppercase;opacity:.7}
  .es-hero-l b{display:block;font:900 1.6rem var(--fonte-titulo,var(--fonte,system-ui));line-height:1.1}
  .es-hero-l em{display:block;font-style:normal;font-size:.86rem;opacity:.85;margin-top:4px}
  .es-hero-l em b{display:inline;font:inherit;font-weight:800;color:#86efac}
  .es-hero-r{display:flex;align-items:center;gap:18px}
  .es-anel{width:84px;height:84px;border-radius:50%;background:conic-gradient(#22c55e var(--a),rgba(255,255,255,.14) 0);display:grid;place-items:center}
  .es-anel > div{width:66px;height:66px;border-radius:50%;background:#15171c;display:flex;flex-direction:column;align-items:center;justify-content:center}
  .es-anel b{font:900 1.35rem var(--fonte-num,system-ui);line-height:1}.es-anel small{font-size:.66rem;opacity:.7}
  .es-caixa span{display:block;font-size:.7rem;font-weight:800;letter-spacing:.08em;text-transform:uppercase;opacity:.7}
  .es-caixa b{font:900 1.3rem var(--fonte-num,system-ui)}
  .es-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:16px}
  .es-card{background:var(--sf,#fff);border:1px solid var(--bd,#e2e8f0);border-radius:18px;overflow:hidden;display:flex;flex-direction:column;box-shadow:0 1px 2px rgba(15,23,42,.04)}
  .es-arte svg{display:block;width:100%;height:96px}
  .es-arte svg rect:first-child{rx:0}
  .es-corpo{padding:14px 16px 16px;display:flex;flex-direction:column;gap:10px;flex:1}
  .es-tit{display:flex;align-items:center;justify-content:space-between;gap:8px}
  .es-tit h3{margin:0;font-size:1rem;font-weight:900;color:var(--ink,#0f172a)}
  .es-pill{font-size:.72rem;font-weight:800;padding:3px 9px;border-radius:999px;color:var(--c);background:color-mix(in srgb,var(--c) 12%,transparent);white-space:nowrap}
  .es-niv{display:flex;gap:4px}.es-niv i{flex:1;height:6px;border-radius:3px;background:var(--sf3,#e2e8f0)}.es-niv i.on{background:var(--c)}
  .es-ef{width:100%;border-collapse:collapse;font-size:.8rem}
  .es-ef th{font-size:.66rem;text-transform:uppercase;letter-spacing:.06em;color:var(--tx3,#94a3b8);font-weight:800;text-align:right;padding:2px 0 6px}
  .es-ef td{padding:6px 0;border-top:1px dashed var(--bd,#e2e8f0);color:var(--tx2,#475569)}
  .es-ef td + td{text-align:right;padding-left:10px;color:var(--ink,#0f172a);white-space:nowrap}
  .es-ef td.up b{color:#16a34a}
  .es-rod{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:auto;padding-top:4px;flex-wrap:wrap}
  .es-btn[disabled]{opacity:.6;cursor:not-allowed}
  .es-sec{background:var(--sf2,#f1f5f9) !important;color:var(--ink,#0f172a) !important;border:1px solid var(--bd,#e2e8f0) !important}
  .es-max{font-size:.78rem;font-weight:800;color:#16a34a;background:rgba(22,163,74,.1);padding:6px 12px;border-radius:999px}
  .es-est-grid{display:grid;grid-template-columns:minmax(0,1.2fr) minmax(260px,1fr);gap:18px;align-items:start}
  @media (max-width:860px){.es-est-grid{grid-template-columns:1fr}}
  .es-kpis{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:12px}
  .es-kpis div{background:var(--sf2,#f8fafc);border:1px solid var(--bd,#e2e8f0);border-radius:12px;padding:10px 12px}
  .es-kpis span{display:block;font-size:.68rem;font-weight:800;text-transform:uppercase;letter-spacing:.06em;color:var(--tx3,#94a3b8)}
  .es-kpis b{font:900 1.1rem var(--fonte-num,system-ui);color:var(--ink,#0f172a)}
  .es-acao{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:12px 0;border-top:1px solid var(--bd,#e2e8f0)}
  .es-acao > div{display:flex;flex-direction:column;gap:6px;min-width:0;flex:1}
  .es-acao b{font-size:.9rem;color:var(--ink,#0f172a)}
  .es-acao small{font-size:.76rem;color:var(--tx3,#94a3b8)}
  .es-acao .es-niv{max-width:160px}
  .es-det{display:flex;flex-direction:column;gap:10px;font-size:.86rem;color:var(--tx2,#475569)}
  .es-det table{width:100%;border-collapse:collapse;background:var(--sf2,#f8fafc);border:1px solid var(--bd,#e5e7eb);border-radius:12px;overflow:hidden}
  .es-det th{font-size:.66rem;text-transform:uppercase;letter-spacing:.06em;color:var(--tx3,#94a3b8);text-align:right;padding:8px 12px 4px}
  .es-det td{padding:7px 12px;border-top:1px dashed var(--bd,#e5e7eb)}.es-det td + td{text-align:right;font-weight:800;color:var(--ink,#0f172a);white-space:nowrap}
  .es-det td.up{color:#16a34a}
  .es-det p{margin:0;line-height:1.5}.es-det p b{color:var(--ink,#0f172a)}
  .es-cx{display:flex;align-items:center;gap:10px;background:#1C1E24;color:#fff;border-radius:12px;padding:10px 14px}
  .es-cx span{font-size:.7rem;font-weight:800;letter-spacing:.08em;text-transform:uppercase;opacity:.7;margin-right:auto}
  .es-cx b{font:900 1rem var(--fonte-num,system-ui)}.es-cx b.neg{color:#fca5a5}.es-cx em{font-style:normal;opacity:.6}
  .es-ret{font-weight:700;color:#15803d !important}
  /* v4.0 · estilo transmissão */
  .es-hero{border-radius:4px;padding:20px 26px;background:linear-gradient(100deg,color-mix(in srgb,var(--c) 85%,#000) 0%,#12151c 46%,#0b0d12 100%);box-shadow:0 14px 30px -16px rgba(15,23,42,.5)}
  .es-hero-l span{font-family:'Barlow Condensed','Saira Condensed',sans-serif;letter-spacing:.14em}
  .es-hero-l b{font:900 2rem/1 'Barlow Condensed','Saira Condensed',sans-serif;text-transform:uppercase}
  .es-mapa{display:flex;gap:16px;align-items:flex-end;padding:0 10px}
  .es-col{display:flex;flex-direction:column;align-items:center;gap:4px;min-width:52px}
  .es-col-b{display:flex;flex-direction:column;gap:3px}
  .es-col-b i{display:block;width:30px;height:7px;background:rgba(255,255,255,.12);}
  .es-col b{font:900 1.15rem/1 'Barlow Condensed','Saira Condensed',sans-serif}
  .es-col span{font:700 .68rem 'Barlow Condensed','Saira Condensed',sans-serif;letter-spacing:.1em;text-transform:uppercase;opacity:.75}
  .es-nota{display:flex;align-items:center;gap:10px;border-left:4px solid #22c55e;padding-left:14px}
  .es-nota b{font:900 3rem/1 'Barlow Condensed','Saira Condensed',sans-serif}
  .es-nota span{font:700 .72rem/1.2 'Barlow Condensed','Saira Condensed',sans-serif;letter-spacing:.1em;text-transform:uppercase;opacity:.75}
  .es-caixa{border-left:1px solid rgba(255,255,255,.15);padding-left:18px}
  .es-caixa span{font-family:'Barlow Condensed','Saira Condensed',sans-serif}
  .es-caixa b{font:900 1.6rem 'Barlow Condensed','Saira Condensed',sans-serif}
  .es-grid{grid-template-columns:repeat(auto-fill,minmax(270px,1fr))}
  .es-card{border-radius:4px;box-shadow:0 1px 2px rgba(15,23,42,.05),0 10px 24px -16px rgba(15,23,42,.25)}
  .es-cab{display:flex;align-items:center;gap:12px;padding:14px 16px;background:linear-gradient(100deg,var(--c),color-mix(in srgb,var(--c) 70%,#000));color:#fff}
  .es-ico{width:38px;height:38px;flex-shrink:0;display:grid;place-items:center;background:rgba(255,255,255,.18);font:900 1.05rem 'Barlow Condensed',sans-serif;}
  .es-nome{flex:1;min-width:0}
  .es-nome span{display:block;font:700 .68rem 'Barlow Condensed','Saira Condensed',sans-serif;letter-spacing:.14em;text-transform:uppercase;opacity:.8}
  .es-nome h3{margin:0;font:800 1.2rem/1.05 'Barlow Condensed','Saira Condensed',sans-serif !important;text-transform:uppercase;color:#fff !important}
  .es-lv{display:flex;align-items:center;gap:5px;background:rgba(0,0,0,.25);padding:4px 10px;}
  .es-lv b{font:900 2rem/1 'Barlow Condensed','Saira Condensed',sans-serif}
  .es-lv span{font:700 .66rem/1.15 'Barlow Condensed','Saira Condensed',sans-serif;letter-spacing:.06em;text-transform:uppercase;opacity:.85}
  .es-card > .es-niv{padding:12px 16px 0}
  .es-niv{gap:5px}.es-niv i{height:7px;border-radius:0;}
  .es-comp{padding:4px 16px 0;display:flex;flex-direction:column}
  .es-comp-h,.es-li{display:grid;grid-template-columns:1fr minmax(58px,auto) minmax(58px,auto);align-items:center;gap:10px}
  .es-comp-h span{font:800 .68rem 'Barlow Condensed','Saira Condensed',sans-serif;letter-spacing:.1em;text-transform:uppercase;color:var(--tx3,#94a3b8);text-align:right;padding:6px 0 4px}
  .es-li{padding:8px 0;border-top:1px solid var(--bd,#e2e8f0);font-size:.82rem;color:var(--tx2,#475569)}
  .es-li b{text-align:right;font:800 1.05rem 'Barlow Condensed','Saira Condensed',sans-serif;color:var(--ink,#0f172a);white-space:nowrap}
  .es-li b.up{color:#16a34a}
  .es-rod{padding:12px 16px 16px}
  .es-max{border-radius:0;font-family:'Barlow Condensed','Saira Condensed',sans-serif;text-transform:uppercase;letter-spacing:.06em}
  .es-kpis div{border-radius:4px;border-left:3px solid var(--ink,#0f172a)}
  .es-kpis span{font-family:'Barlow Condensed','Saira Condensed',sans-serif;letter-spacing:.1em}
  .es-kpis b{font:900 1.5rem 'Barlow Condensed','Saira Condensed',sans-serif}
  .es-acao b{font-family:'Barlow Condensed','Saira Condensed',sans-serif;font-size:1.05rem;text-transform:uppercase;letter-spacing:.03em}
  @media (max-width:900px){.es-mapa{order:3;width:100%;justify-content:space-between;padding:0}}
  `;
  document.head.appendChild(css);
})();
