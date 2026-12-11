/* =====================================================================
   FootVR · v4.7 · SEU EMPREGO: 3 CONFIANÇAS (diretoria, torcida e vestiário)
   Como no Football Manager, o cargo não depende só da diretoria:
   - Vestiário = moral média do elenco, com peso dobrado para os líderes (capitão, veteranos, titulares mais fortes).
   - Nota do emprego = diretoria 50% + vestiário 30% + torcida 20%.
     Faixas: Demissão iminente (<25) · Em risco (<40) · Em observação (<55) · Seguro (<75) · Intocável.
   - Nota abaixo de 25 em 3 jogos seguidos → o presidente chama para uma reunião (ultimato: 4 jogos para
     reagir, voltando a 35+). Se não reagir, você é demitido. (A demissão antiga, diretoria ≤ 6, continua.)
   - Vestiário abaixo de 20 → jogadores pedem sua saída (diretoria −5). Torcida abaixo de 20 → protesto (diretoria −3).
   - Cada confiança mostra os motivos de agora (meta, finanças, sequência, insatisfeitos, promessas…).
   ===================================================================== */
(function(){
  'use strict';
  const E = s => (typeof esc === 'function' ? esc(s) : String(s == null ? '' : s));
  const C = (v, a, b) => Math.max(a, Math.min(b, v));

  function lideres(m){
    const ps = (m.players || []).filter(p => p.emp === undefined || p.emp === S.user);
    return new Set(ps.slice().sort((a, b) => (b.ovr + Math.max(0, b.age - 28) * 1.5) - (a.ovr + Math.max(0, a.age - 28) * 1.5)).slice(0, 4).map(p => p.id));
  }
  function vestiario(){
    const m = meu(), L = lideres(m); let s = 0, w = 0;
    (m.players || []).forEach(p => { const k = L.has(p.id) ? 2 : 1; s += (p.morale ?? 60) * k; w += k; });
    return w ? Math.round(s / w) : 60;
  }
  const ult5 = m => ((S.emprego && S.emprego.res && S.emprego.res.length ? S.emprego.res : m.ult) || []).slice(-5);   // todos os jogos oficiais (estadual, copas e liga)
  function posicao(m){ try { const cl = classDiv(m.div); return cl.findIndex(t => t.id === S.user) + 1; } catch (e) { return 0; } }

  function motivos(){
    const m = meu(), u = ult5(m), v = u.filter(r => r === 'V').length, d = u.filter(r => r === 'D').length;
    const pos = posicao(m), meta = S.meta, jogos = (m.st && m.st.j) || 0;
    const dir = [], tor = [], ves = [];
    if (meta && jogos >= 3 && pos) { const g = meta.pos - pos; dir.push([`Meta: ${meta.txt || 'top ' + meta.pos} · hoje ${pos}º`, g >= 0 ? Math.min(10, 3 + g) : Math.max(-12, g * 2)]); }
    if (typeof m.caixa === 'number') dir.push([m.caixa < 0 ? 'Caixa no vermelho' : 'Finanças no azul', m.caixa < 0 ? -8 : 3]);
    try { const c0 = S.cx15 && S.cx15.temp === S.temporada ? S.cx15.ini : null; if (c0 > 0 && m.caixa >= 0 && m.caixa < c0 * .6) dir.push([`Caixa caiu ${Math.round((1 - m.caixa / c0) * 100)}% na temporada`, m.caixa < c0 * .3 ? -8 : -4]); if (S.cx15 && S.cx15.neg >= 1) dir.push([`${S.cx15.neg} ${S.cx15.neg > 1 ? 'meses' : 'mês'} seguido${S.cx15.neg > 1 ? 's' : ''} no vermelho (3 = demissão)`, -4 * S.cx15.neg]); } catch (e) {}
    if (u.length >= 3) dir.push([`Últimos ${u.length} jogos: ${v}V ${u.length - v - d}E ${d}D`, (v - d) * 2]);
    if (u.length >= 3) tor.push([`Sequência: ${u.join(' ')}`, (v - d) * 3]);
    if (pos && jogos >= 3) tor.push([`${pos}º na tabela`, pos <= 4 ? 5 : pos <= 10 ? 1 : pos >= 17 ? -8 : -3]);
    const ing = S.bilheteria && S.bilheteria.ingresso; if (ing) tor.push([`Ingresso a R$ ${ing}`, ing > 120 ? -4 : ing <= 50 ? 2 : 0]);
    try { const ch = (S.classicosHist && S.classicosHist.porRival) || {}; Object.entries(ch).forEach(([id, h]) => { if (h && h.semVencer >= 3 && S.teams[id]) tor.push([`${h.semVencer} clássicos sem vencer o ${S.teams[id].short || S.teams[id].name}`, -Math.min(10, h.semVencer * 2)]); else if (h && h.v > h.d + 1 && S.teams[id]) tor.push([`Freguesia sobre o ${S.teams[id].short || S.teams[id].name}`, 4]); }); } catch (e) {}
    const ps = m.players || [], L = lideres(m);
    const ins = ps.filter(p => (p.morale ?? 60) < 35).length; if (ins) ves.push([`${ins} jogador${ins > 1 ? 'es' : ''} insatisfeito${ins > 1 ? 's' : ''}`, -Math.min(12, ins * 3)]);
    const lid = ps.filter(p => L.has(p.id)), lidOk = lid.filter(p => (p.morale ?? 60) >= 60).length;
    if (lid.length) ves.push([lidOk >= 3 ? 'Líderes satisfeitos' : lidOk <= 1 ? 'Líderes descontentes' : 'Líderes divididos', lidOk >= 3 ? 5 : lidOk <= 1 ? -8 : -2]);
    const banco = ps.filter(p => (p.bancoCont || 0) >= 3).length; if (banco) ves.push([`${banco} reserva${banco > 1 ? 's' : ''} sem minutos`, -Math.min(9, banco * 2)]);
    const enganados = (S.inbox || []).filter(x => /se sente enganado/.test(x.titulo || x.tit || '') && x.temp === S.temporada).length; if (enganados) ves.push([`Promessa${enganados > 1 ? 's' : ''} quebrada${enganados > 1 ? 's' : ''}`, -Math.min(14, enganados * 7)]);
    const prom = (S.promessas || []).length; if (prom) ves.push([`${prom} promessa${prom > 1 ? 's' : ''} em andamento`, 0]);
    return { dir, tor, ves };
  }

  function nota(){ const d = S.diretoria ?? 60, t = S.torcida ?? 60, v = vestiario(); return { d, t, v, n: Math.round(d * .5 + v * .3 + t * .2) }; }
  const FAIXAS = [[25, 'Demissão iminente', 'bad'], [40, 'Em risco', 'bad'], [55, 'Em observação', 'am'], [75, 'Seguro', 'ok'], [101, 'Intocável', 'ok']];
  const faixa = n => FAIXAS.find(([lim]) => n < lim);
  const humorV = v => v >= 75 ? ['ok', 'Unido'] : v >= 55 ? ['ok', 'Tranquilo'] : v >= 40 ? ['am', 'Dividido'] : v >= 25 ? ['bad', 'Rachado'] : ['bad', 'Contra você'];
  const humorT = v => v >= 80 ? ['ok', 'Em festa'] : v >= 60 ? ['ok', 'Animada'] : v >= 40 ? ['am', 'Desconfiada'] : v >= 22 ? ['bad', 'Impaciente'] : ['bad', 'Em protesto'];
  const humorD = v => v >= 75 ? ['ok', 'Total confiança'] : v >= 50 ? ['ok', 'Confiante'] : v >= 30 ? ['am', 'Preocupada'] : ['bad', 'Cargo em risco'];
  const corV = v => v >= 55 ? '#16a34a' : v >= 35 ? '#d97706' : '#dc2626';

  /* ---------- regras depois de cada jogo ---------- */
  if (typeof posResultadoUsuario === 'function') {
    const _pr = posResultadoUsuario;
    posResultadoUsuario = function(){
      const r = _pr.apply(this, arguments);
      try {
        if (!S || S.demitido || !live || live.amistoso) return r;
        const e = S.emprego || (S.emprego = { baixas: 0, ultimato: null, avisoVes: false, avisoTor: false });
        try { const rr = (live.res || []).find(x => x.h === S.user || x.a === S.user); if (rr) { const casa = rr.h === S.user, gp = casa ? rr.gh : rr.ga, gc = casa ? rr.ga : rr.gh; let res = gp > gc ? 'V' : gp === gc ? 'E' : 'D'; if (rr.pen) { const a1 = casa ? rr.pen[0] : rr.pen[1], b1 = casa ? rr.pen[1] : rr.pen[0]; res = a1 > b1 ? 'V' : 'D'; } (e.res = e.res || []).push(res); e.res = e.res.slice(-8); } } catch (er) {}
        const N = nota(), m = meu(), jg = (S.carreira && S.carreira.j) || 0, pres = 'O presidente';
        if (e.ultimato) {
          if (jg >= e.ultimato.ate) {
            if (N.n >= 35) { e.ultimato = null; e.baixas = 0; inbox('dir', 'A diretoria reconhece a reação', `${pres} gostou do que viu nos últimos jogos. O cargo segue com você.`); ajustaClima(0, 4); }
            else { S.demitido = { motivo: 'resultados', temp: S.temporada, emprego: true }; noticia(`${m.name} demite o técnico ${S.tecnico} após ultimato.`); }
          }
        } else if (N.n < 25) {
          e.baixas++;
          if (e.baixas >= 3) {
            e.ultimato = { ini: jg, ate: jg + 4 };
            const pior = N.v <= N.d && N.v <= N.t ? 'o vestiário não te escuta mais' : N.t <= N.d ? 'a torcida está contra você' : 'os resultados não aparecem';
            inbox('dir', 'Ultimato da diretoria', `${pres} chamou você para uma reunião: "${pior[0].toUpperCase() + pior.slice(1)}. Você tem 4 jogos para mudar isso (nota do emprego acima de 35). Se não mudar, procuramos outro técnico."`, { urgente: true });
            noticia(`Bastidores: ${S.tecnico} recebe ultimato da diretoria do ${m.short || m.name}.`);
          }
        } else e.baixas = 0;
        if (N.v < 20 && !e.avisoVes) { e.avisoVes = true; ajustaClima(0, -5); inbox('dir', 'Jogadores pedem sua saída', 'Alguns líderes do elenco procuraram a diretoria para reclamar do seu trabalho. A diretoria perdeu confiança (−5). Converse com os insatisfeitos.'); noticia(`Racha no vestiário do ${m.short || m.name}: jogadores reclamam do técnico.`); }
        if (N.v >= 35) e.avisoVes = false;
        if (N.t < 20 && !e.avisoTor) { e.avisoTor = true; ajustaClima(0, -3); inbox('dir', 'Protesto da torcida', 'A organizada protestou no CT. A pressão sobre a diretoria aumentou (−3).'); }
        if (N.t >= 35) e.avisoTor = false;
      } catch (err) { console.warn('emprego', err); }
      return r;
    };
  }

  /* ---------- telas ---------- */
  function termometro(n){
    const f = faixa(n);
    return `<div class="em-term"><em style="left:${C(n, 2, 98)}%"></em></div><div class="em-esc"><span>Demissão</span><span>Em risco</span><span>Observação</span><span>Seguro</span><span>Intocável</span></div>`;
  }
  function cartao(nome, v, hum, lst, cor){
    return `<div class="em-cf"><div class="em-cf-top"><span class="em-k">${nome}</span><span class="em-pill ${hum[0]}">${hum[1]}</span></div>
      <b class="em-n" style="color:${cor}">${v}</b><div class="em-bar"><i style="width:${v}%;background:${cor}"></i></div>
      ${lst.length ? lst.map(([t, d]) => `<div class="em-mot"><span>${E(t)}</span><b class="${d > 0 ? 'up' : d < 0 ? 'dn' : ''}">${d > 0 ? '+' : ''}${d || '·'}</b></div>`).join('') : '<p class="em-vazio">Ainda sem jogos suficientes para avaliar.</p>'}</div>`;
  }
  function painel(){
    if (!S) return '';
    const N = nota(), f = faixa(N.n), M = motivos(), e = S.emprego || {};
    const txt = e.ultimato ? `Ultimato: ${Math.max(0, e.ultimato.ate - ((S.carreira && S.carreira.j) || 0))} jogo(s) para a nota passar de 35.`
      : f[1] === 'Intocável' ? 'Diretoria, torcida e elenco estão com você.' : f[1] === 'Seguro' ? 'O cargo está tranquilo. Mantenha os resultados e o grupo unido.'
      : `O ponto mais fraco é ${N.v <= N.d && N.v <= N.t ? 'o vestiário' : N.t <= N.d ? 'a torcida' : 'a diretoria'}. Abaixo de 25 por 3 jogos seguidos, vem o ultimato.`;
    return `<section class="em-sec">
      <div class="em-job ${f[2]}"><div class="em-ic">${f[2] === 'ok' ? '✓' : '⚠'}</div><div class="em-job-t"><span class="em-k">Seu emprego · nota ${N.n}</span><b>${f[1]}</b><p>${E(txt)}</p>${termometro(N.n)}</div></div>
      <div class="em-3">
        ${cartao('Diretoria · 50%', N.d, humorD(N.d), M.dir, corV(N.d))}
        ${cartao('Vestiário · 30%', N.v, humorV(N.v), M.ves, corV(N.v)).replace(/<\/div>$/, (window.FV_REUNIAO_BTN ? FV_REUNIAO_BTN() : '') + '</div>')}
        ${cartao('Torcida · 20%', N.t, humorT(N.t), M.tor, corV(N.t))}
      </div>
      <p class="em-regra"><b>Como funciona:</b> a nota do emprego mistura diretoria (50%), vestiário (30%) e torcida (20%). Abaixo de 25 por 3 jogos seguidos, o presidente dá um ultimato de 4 jogos. Vestiário abaixo de 20 faz jogadores pedirem sua saída; torcida abaixo de 20 protesta.</p>
    </section>`;
  }
  // linha compacta para o Início
  function mini(){
    if (!S) return '';
    const N = nota(), f = faixa(N.n);
    return `<h4 style="margin-top:14px">Vestiário</h4><div class="v32-linha"><div class="v32-bar"><i style="width:${N.v}%;background:${corV(N.v)}"></i></div><b>${N.v}%</b></div>
      <button type="button" class="em-mini ${f[2]}" onclick="tela='financas';ui.abaFinancas='carreira';render();window.scrollTo(0,0)"><span>Seu emprego</span><b>${f[1]}</b><i>›</i></button>`;
  }
  window.FV_EMPREGO = { painel, mini, nota, vestiario };

  const css = document.createElement('style');
  css.id = 'emprego-css';
  css.textContent = `
  .em-sec{display:flex;flex-direction:column;gap:14px}
  .em-k{display:block;font:800 .72rem 'Barlow Condensed','Saira Condensed',sans-serif;letter-spacing:.12em;text-transform:uppercase;color:var(--tx3,#64748b)}
  .em-job{display:flex;gap:16px;align-items:flex-start;padding:16px 18px;border-radius:14px;background:#fff;border:1px solid var(--bd,#e2e8f0)}
  .em-job.am{background:linear-gradient(100deg,#fff7ed,#fff);border-color:#fed7aa}.em-job.bad{background:linear-gradient(100deg,#fef2f2,#fff);border-color:#fecaca}.em-job.ok{background:linear-gradient(100deg,#f0fdf4,#fff);border-color:#bbf7d0}
  .em-ic{width:50px;height:50px;border-radius:14px;display:grid;place-items:center;font-size:1.5rem;color:#fff;flex-shrink:0;background:#16a34a}
  .em-job.am .em-ic{background:#f97316}.em-job.bad .em-ic{background:#dc2626}
  .em-job-t{flex:1;min-width:0}
  .em-job-t b{display:block;font:900 1.6rem/1.05 'Barlow Condensed','Saira Condensed',sans-serif;text-transform:uppercase;color:var(--ink,#0f172a)}
  .em-job-t p{margin:2px 0 0;font-size:.86rem;color:var(--tx2,#475569)}
  .em-term{position:relative;height:12px;border-radius:6px;background:linear-gradient(90deg,#dc2626,#f59e0b 40%,#22c55e 75%,#15803d);margin:10px 0 4px}
  .em-term em{position:absolute;top:-5px;width:6px;height:22px;background:#0f172a;border-radius:3px;transform:translateX(-3px)}
  .em-esc{display:grid;grid-template-columns:repeat(5,1fr);width:100%;font-size:.7rem;color:var(--tx3,#64748b)}.em-esc span{text-align:center}.em-esc span:first-child{text-align:left}.em-esc span:last-child{text-align:right}
  .em-3{display:grid;grid-template-columns:repeat(3,1fr);gap:14px}
  @media (max-width:900px){.em-3{grid-template-columns:1fr}}
  .em-cf{background:#fff;border:1px solid var(--bd,#e2e8f0);border-radius:14px;padding:14px 16px}
  .em-cf-top{display:flex;justify-content:space-between;align-items:center}
  .em-n{display:block;font:900 2.2rem/1 'Barlow Condensed','Saira Condensed',sans-serif;margin-top:4px}
  .em-bar{height:8px;background:#E3E6EC;border-radius:4px;overflow:hidden;margin:6px 0 10px}.em-bar i{display:block;height:100%;border-radius:4px}
  .em-mot{display:flex;justify-content:space-between;gap:10px;font-size:.8rem;padding:5px 0;border-top:1px dashed #EEF0F4;color:var(--tx2,#475569)}
  .em-mot b{white-space:nowrap}.em-mot b.up{color:#16a34a}.em-mot b.dn{color:#dc2626}
  .em-vazio{margin:4px 0 0;font-size:.8rem;color:var(--tx3,#64748b)}
  .em-pill{display:inline-block;padding:2px 9px;border-radius:999px;font-size:.72rem;font-weight:700}
  .em-pill.ok{background:#dcfce7;color:#15803d}.em-pill.am{background:#fef3c7;color:#92400e}.em-pill.bad{background:#fee2e2;color:#b91c1c}
  .em-regra{margin:0;font-size:.82rem;color:var(--tx3,#64748b)}
  .em-mini{display:flex;align-items:center;gap:8px;width:100%;margin-top:12px;padding:8px 12px;border-radius:10px;border:1px solid var(--bd,#e2e8f0);background:#f8fafc;cursor:pointer;font:inherit;text-align:left}
  .em-mini span{font-size:.74rem;color:var(--tx3,#64748b);font-weight:600}.em-mini b{margin-left:auto;font-size:.86rem}.em-mini i{font-style:normal;color:var(--tx3,#64748b)}
  .em-mini.ok b{color:#15803d}.em-mini.am b{color:#b45309}.em-mini.bad b{color:#b91c1c}
  `;
  document.head.appendChild(css);
})();
