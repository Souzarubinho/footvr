/* =====================================================================
   FootVR v4.45 · ESCADA DA CARREIRA
   Pequeno → Médio → Grande → Elite → Gigante.
   - Só dá para se candidatar (e só chegam convites) até um degrau acima do maior clube que você
     já treinou por uma temporada inteira (ou do clube atual).
   - Gigantes (20): Real Madrid, Barcelona, Atlético; Juventus, Milan, Inter, Napoli, Roma;
     City, United, Liverpool, Arsenal, Chelsea; Bayern, Dortmund; PSG, Marseille; Benfica, Porto, Sporting.
     Exigem reputação 85+, uma temporada inteira num Grande ou Elite, título de expressão e,
     para técnico que só trabalhou no Brasil, experiência fora do país.
   - Convites chegam como carta: campanha no clube atual (J/V/E/D), formação e estilo, jovens, títulos.
   ===================================================================== */
(function(){
  'use strict';
  if (typeof render !== 'function') return;
  const E = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const nk = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/ş/g, 's').replace(/ı/g, 'i').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  const din = v => (typeof dinheiro === 'function' ? dinheiro(v) : v);
  const set = l => new Set(l.map(nk));
  const GIG = set(['Real Madrid', 'Barcelona', 'Atlético Madrid', 'Atlético de Madrid', 'Juventus', 'AC Milan', 'Milan', 'Internazionale', 'Inter', 'Inter de Milão', 'Napoli', 'SSC Napoli', 'AS Roma', 'Roma',
    'Manchester City', 'Manchester United', 'Liverpool', 'Arsenal', 'Chelsea', 'Bayern de Munique', 'Bayern Munich', 'Bayern', 'Borussia Dortmund',
    'Paris Saint-Germain', 'PSG', 'Marseille', 'Olympique de Marseille', 'Benfica', 'FC Porto', 'Porto', 'Sporting CP', 'Sporting']);
  const ELITE = set(['Ajax', 'PSV', 'Feyenoord', 'Galatasaray', 'Fenerbahçe', 'Beşiktaş', 'Besiktas', 'Aston Villa', 'Tottenham', 'Tottenham Hotspur', 'Newcastle', 'Newcastle United',
    'Atalanta', 'Lazio', 'Bayer Leverkusen', 'RB Leipzig', 'AS Monaco', 'Monaco']);
  const GRANDE = set(['Sevilla', 'Villarreal', 'Real Sociedad', 'Athletic Club', 'Real Betis', 'Valencia', 'Lyon', 'Olympique Lyonnais', 'Lille', 'Nice', 'Lens', 'Fiorentina', 'Bologna',
    'Eintracht Frankfurt', 'VfB Stuttgart', 'Borussia Mönchengladbach', 'Braga', 'Celtic', 'Rangers', 'Olympiacos', 'PAOK', 'Panathinaikos', 'AEK Atenas', 'Club Brugge', 'Anderlecht', 'Trabzonspor',
    'AZ Alkmaar', 'Brighton', 'West Ham', 'Everton', 'Flamengo', 'Palmeiras', 'Corinthians', 'São Paulo', 'Santos', 'Fluminense', 'Botafogo', 'Grêmio', 'Internacional', 'Atlético-MG', 'Cruzeiro', 'Vasco',
    'América', 'Chivas', 'Cruz Azul', 'Monterrey', 'Tigres', 'Inter Miami', 'LA Galaxy', 'Los Angeles FC', 'Al-Hilal', 'Al Hilal', 'Al-Nassr', 'Al Nassr', 'Al-Ittihad', 'Al Ittihad', 'Al-Ahli', 'Al Ahli',
    'Boca Juniors', 'River Plate']);
  const PRIMEIRAS = new Set(['A', 'PL', 'LL', 'SA', 'BL', 'L1', 'LP', 'TR', 'NED', 'BEL', 'SCO', 'GRE', 'AUT', 'DEN', 'UKR', 'SPL', 'MEX', 'MLS']);
  const NIVEL = ['', 'Pequeno', 'Médio', 'Grande', 'Elite', 'Gigante'];
  const BR = new Set(['A', 'B', 'C', 'L']);
  function nivel(t){
    if (!t) return 1; const k = nk(t.name), en = nk(t.nomeEN);
    if (GIG.has(k) || GIG.has(en)) return 5; if (ELITE.has(k) || ELITE.has(en)) return 4; if (GRANDE.has(k) || GRANDE.has(en)) return 3;
    if (PRIMEIRAS.has(t.div)) return 2;
    if (t.div === 'E') return (t.base || 0) >= 80 ? 3 : 2;
    return 1;
  }
  const ehBR = t => t && BR.has(t.div);

  /* ---------- trajetória ---------- */
  function C(){
    if (!S.car18) S.car18 = { temps: [], atual: { tid: S.user, temp: S.temporada, dia: 0 } };
    const c = S.car18;
    if (!c.atual || c.atual.tid !== S.user) c.atual = { tid: S.user, temp: S.temporada, dia: S.dia || 0 };
    return c;
  }
  if (typeof encerrarTemporada === 'function') {
    const _et = encerrarTemporada;
    window.encerrarTemporada = encerrarTemporada = function(){
      try {
        const c = C(), t = meu();
        // temporada inteira: estava no clube desde o começo do ano (ou de antes)
        if (c.atual.temp < S.temporada || c.atual.dia <= 10) c.temps.push({ ano: (S.anoIni || 2026) + S.temporada - 1, temp: S.temporada, tid: t.id, nome: t.name, nivel: nivel(t), br: ehBR(t) });
      } catch (e) {}
      return _et.apply(this, arguments);
    };
  }
  const rep = () => Math.round(typeof repTecnico === 'function' ? repTecnico() : (S.reputacaoTec || 60));
  const TIT_FORTE = /^(Série A|Brasileir|Libertadores|Sul-Americana|Champions|Liga dos Campe|Liga Europa|Premier League|LaLiga|Serie A|Bundesliga|Ligue 1|Liga Portugal|Eredivisie|Süper Lig)/i;
  function situacao(){
    const c = C(), atual = nivel(meu());
    const feito = c.temps.reduce((m, x) => Math.max(m, x.nivel || 1), 0);
    // Na 1ª oportunidade (sem temporada completa ainda), começa no degrau 1 (Pequeno) e sobe degrau a degrau
    const base = feito > 0 ? Math.min(5, Math.max(1, feito)) : 1;
    return { atual, feito, base, limite: Math.min(5, base + 1), c };
  }
  function requisitos(t){
    const n = nivel(t), s = situacao();
    if (n < 5 && n <= s.limite) return { ok: true, n, s, req: [] };
    const req = [];
    if (n < 5) req.push({ txt: `Ter treinado um clube ${NIVEL[n - 1]} (ou maior) por uma temporada inteira`, ok: false, v: s.base ? `hoje: ${NIVEL[s.base]}` : '—' });
    else {
      const r = rep(), tits = (S.titulos || []).filter(x => TIT_FORTE.test(String(x.det || x.nome || '')));
      const temGrande = s.c.temps.some(x => x.nivel >= 3);
      const soBR = !s.c.temps.some(x => !x.br) && ehBR(meu());
      req.push({ txt: 'Reputação 85 ou mais', ok: r >= 85, v: `você: ${r}` });
      req.push({ txt: 'Temporada inteira num clube Grande ou de Elite', ok: temGrande, v: temGrande ? 'sim' : 'não' });
      req.push({ txt: 'Título de expressão (liga nacional ou continental)', ok: tits.length > 0, v: String(tits.length) });
      req.push({ txt: 'Experiência fora do país (técnico que só trabalhou no Brasil)', ok: !soBR, v: soBR ? 'não' : 'sim' });
      req.push({ txt: 'Já estar num clube de Elite (um degrau abaixo)', ok: s.base >= 4, v: `hoje: ${NIVEL[s.base]}` });
    }
    return { ok: req.every(x => x.ok), n, s, req };
  }
  function exemplos(nv){
    return S.teams.filter(t => t.id !== S.user && nivel(t) === nv && t.players && t.players.length).sort((a, b) => (b.base || 0) - (a.base || 0)).slice(0, 4).map(t => t.name);
  }

  /* ---------- candidatura ---------- */
  function modalBloqueio(t, R){
    const prox = Math.min(5, R.s.base + 1);
    const d = document.createElement('div'); d.className = 'cr-modal';
    d.innerHTML = `<div class="cr-box" role="dialog" aria-modal="true"><div class="cr-top">${typeof crest === 'function' ? crest(t, 44) : ''}<div><span>Candidatura · clube ${E(NIVEL[R.n])}</span><b>${E(t.name)}</b></div><button type="button" class="cr-x" aria-label="Fechar">✕</button></div>
      <p>O ${E(t.name)} não analisa candidaturas de técnicos sem trajetória nesse nível. <b>Ainda não dá para se candidatar.</b></p>
      ${R.req.map(x => `<div class="cr-req"><i class="${x.ok ? 's' : 'n'}">${x.ok ? '✓' : '✕'}</i><span>${E(x.txt)}</span><b>${E(x.v)}</b></div>`).join('')}
      <p class="cr-mudo">Caminho: hoje você está no degrau <b>${NIVEL[R.s.base]}</b>. O próximo é <b>${NIVEL[prox]}</b>${exemplos(prox).length ? ` (ex.: ${E(exemplos(prox).join(', '))})` : ''}. Veja a escada em Clube › Carreira.</p>
      <div class="cr-acoes"><button type="button" class="cr-b">Entendi</button></div></div>`;
    d.addEventListener('click', e => { if (e.target === d || e.target.closest('.cr-x,.cr-b')) d.remove(); });
    document.body.appendChild(d);
  }
  if (typeof candidatarAoClube === 'function') {
    const _cc = candidatarAoClube;
    window.candidatarAoClube = candidatarAoClube = function(tid){
      const t = S.teams.find(x => x.id === +tid) || S.teams[+tid];
      if (t && t.id !== S.user) { const R = requisitos(t); if (!R.ok) { if (!document.querySelector('.cr-modal')) modalBloqueio(t, R); return; } }
      return _cc.apply(this, arguments);
    };
  }
  if (typeof telaClubes === 'function') {
    const _tc = telaClubes;
    window.telaClubes = telaClubes = function(){
      const h = _tc.apply(this, arguments);
      try {
        const t = S.teams.find(x => x.id === ui.clubeVer); if (!t || t.id === S.user || typeof h !== 'string') return h;
        const R = requisitos(t);
        const COR = { 1: ['rgb(241,245,249)', 'rgb(51,65,85)'], 2: ['rgb(226,232,240)', 'rgb(30,41,59)'], 3: ['rgb(191,219,254)', 'rgb(30,58,138)'], 4: ['rgb(221,214,254)', 'rgb(76,29,149)'], 5: ['rgb(253,230,138)', 'rgb(120,53,15)'] }[R.n] || ['rgb(241,245,249)', 'rgb(51,65,85)'];   // rgb(): o tema troca cores em hex por variáveis translúcidas
        // cores no próprio selo: o cabeçalho escuro do clube força texto branco com !important
        const selo = `<span class="cr-selo n${R.n}" style="background:${COR[0]} !important;color:${COR[1]} !important;-webkit-text-fill-color:${COR[1]} !important;border:1px solid rgba(0,0,0,.08) !important;text-shadow:none !important;opacity:1 !important">Clube ${NIVEL[R.n]}</span>`;
        let out = h.replace(/(<h2[^>]*>[^<]*<\/h2>)/, `$1${selo}`);
        if (!R.ok) out = out.replace(/Candidatar-se a Técnico[^<]*<\/button>/, '🔒 Candidatura bloqueada</button>');
        return out;
      } catch (e) { return h; }
    };
  }

  /* ---------- convites: respeitam a escada e chegam como carta ---------- */
  const humano = v => String(v || '').replace(/_/g, ' ').replace(/-/g, ' ');
  function carta(t, sal, anos){
    const m = meu(), c = C();
    let jg = [];
    try { jg = (window.FV_H16 ? FV_H16.jogosDe(S.user) : []).filter(j => (j.temp || 0) >= c.atual.temp); } catch (e) {}
    const res = j => { const eu = j.h === S.user, gp = eu ? j.gh : j.ga, gc = eu ? j.ga : j.gh; return gp > gc ? 'V' : gp < gc ? 'D' : 'E'; };
    const v = jg.filter(j => res(j) === 'V').length, d = jg.filter(j => res(j) === 'D').length, e = jg.length - v - d;
    const apr = jg.length ? Math.round((v * 3 + e) / (jg.length * 3) * 100) : null;
    const tac = m.tac || {}, partes = [];
    if (m.formacao) partes.push(`um ${m.formacao}`);
    if (tac.estilo && tac.estilo !== 'equilibrado') partes.push(`jogo de ${humano(tac.estilo)}`);
    if (tac.linha && tac.linha !== 'media') partes.push(`linha ${humano(tac.linha)}`);
    if (tac.ment && tac.ment !== 'equilibrada') partes.push(`mentalidade ${humano(tac.ment)}`);
    let defesa = '';
    try { const cl = classDiv(m.div).slice().sort((a, b) => a.st.gc - b.st.gc), i = cl.findIndex(x => x.id === S.user); if (i >= 0 && i < 3 && m.st.j >= 8) defesa = ` e ${i === 0 ? 'a defesa menos vazada' : 'uma das defesas menos vazadas'} da liga (${m.st.gc} gols sofridos)`; } catch (er) {}
    const jovem = (m.players || []).filter(p => p.age <= 21 && (p.cj || 0) >= 3).sort((a, b) => (b.goals || 0) - (a.goals || 0) || (b.cj || 0) - (a.cj || 0))[0];
    const tits = (S.titulos || []).slice(-3).map(x => `${x.det || x.nome} ${(S.anoIni || 2026) + (x.temporada || 1) - 1}`);
    const meta = (() => { const n = nivel(t); return n >= 5 ? 'brigar por todos os títulos' : n >= 4 ? 'classificar para a Champions League e brigar pelo título' : n >= 3 ? 'classificar para uma competição continental' : 'fazer uma campanha sólida'; })();
    return `Prezado ${S.tecnico || 'treinador'},\n\nAcompanhamos o seu trabalho no ${m.name} e gostaríamos de conversar sobre o comando técnico do ${t.name}.`
      + (jg.length ? `\n\nNesta passagem: ${jg.length} ${jg.length === 1 ? 'jogo' : 'jogos'}, ${v} ${v === 1 ? 'vitória' : 'vitórias'}, ${e} ${e === 1 ? 'empate' : 'empates'} e ${d} ${d === 1 ? 'derrota' : 'derrotas'} (${apr}% de aproveitamento).` : '')
      + (partes.length || defesa ? `\n\nChamou a nossa atenção a sua filosofia de jogo: ${partes.join(', ') || 'um time equilibrado'}${defesa}.` : '')
      + (jovem ? ` Também gostamos da coragem de lançar jovens, como ${jovem.name} (${jovem.age} anos${jovem.goals ? `, ${jovem.goals} gols` : ''}).` : '')
      + (tits.length ? `\n\nPesaram também as conquistas: ${tits.join(', ')}.` : '')
      + `\n\nOferecemos contrato de ${anos} anos, salário de ${din(sal)} por rodada e a meta de ${meta}. Os termos podem ser negociados.\n\nAtenciosamente,\nDiretoria do ${t.name}`;
  }
  function filtrarConvites(){
    if (!S || !S.teams) return;
    (S.ofertasTec || []).slice().forEach(o => { const t = S.teams[o.tid]; if (t && !o.fixa && !requisitos(t).ok) S.ofertasTec = S.ofertasTec.filter(x => x !== o); });
    const pa = S.propostaEmpregoAtiva;
    if (pa && S.teams[pa.tid] && !requisitos(S.teams[pa.tid]).ok) {
      S.inbox = (S.inbox || []).filter(x => !(x && x.acao === 'ver-proposta-emprego' && x.tid === pa.tid && !x.respondida));
      S.propostaEmpregoAtiva = null;
    }
    // convite de clube acima do degrau não chega
    S.inbox = (S.inbox || []).filter(x => !(x && x.acao === 'ver-proposta-emprego' && !x.respondida && !x._v18 && S.teams[x.tid] && !requisitos(S.teams[x.tid]).ok));
    if (S.propostaEmpregoAtiva && !(S.inbox || []).some(x => x && x.acao === 'ver-proposta-emprego' && x.tid === S.propostaEmpregoAtiva.tid)) {
      const t0 = S.teams[S.propostaEmpregoAtiva.tid]; if (t0 && !requisitos(t0).ok) S.propostaEmpregoAtiva = null;
    }
    (S.inbox || []).forEach(x => {
      if (!x || x.acao !== 'ver-proposta-emprego' || x._v18 || x.respondida) return;
      x._v18 = 1;
      const t = S.teams[x.tid]; if (!t) return;
      const anos = x.anos || (pa && pa.anos) || 2, sal = x.salario || (pa && pa.salario) || 0;
      x.texto = carta(t, sal, anos); x.de = `Diretoria do ${t.name}`;
    });
  }
  if (typeof fimDoDia === 'function') {
    const _fd = fimDoDia;
    window.fimDoDia = fimDoDia = function(){ const r = _fd.apply(this, arguments); try { filtrarConvites(); } catch (e) {} return r; };
  }

  /* ---------- Clube › Carreira: a escada ---------- */
  function cartaoEscada(){
    const s = situacao(), prox = Math.min(5, s.base + 1);
    const deg = [1, 2, 3, 4, 5].map(n => {
      const cls = n < s.base ? 'feito' : n === s.base ? 'atual' : n === prox && n > s.base ? 'prox' : n > prox ? 'longe' : '';
      const ex = n === 5 ? 'os 20 gigantes' : exemplos(n).slice(0, 3).join(', ');
      return `<div class="cr-deg ${cls}"><b>${NIVEL[n]}</b><small>${E(ex)}</small>${n === s.base ? '<span class="cr-pill ok">você está aqui</span>' : n === prox && n > s.base ? '<span class="cr-pill az">próximo degrau</span>' : ''}</div>`;
    }).join('');
    const hist = s.c.temps.map(x => `${x.ano}: ${E(x.nome)} (${NIVEL[x.nivel]})`).join(' · ');
    return `<section class="card cr-card"><div class="cr-tit">Escada da carreira<span>só dá para se candidatar até um degrau acima do maior clube que você já treinou por uma temporada inteira</span></div>
      <div class="cr-escada">${deg}</div>
      <p class="cr-mudo">${hist ? 'Temporadas completas: ' + hist : 'Nenhuma temporada completa ainda: conta a partir do fim desta.'}</p>
      <details class="cr-det"><summary>Os gigantes e o que pedem</summary><p class="cr-mudo"><b>Espanha:</b> Real Madrid, Barcelona, Atlético · <b>Itália:</b> Juventus, Milan, Inter, Napoli, Roma · <b>Inglaterra:</b> City, United, Liverpool, Arsenal, Chelsea · <b>Alemanha:</b> Bayern, Dortmund · <b>França:</b> PSG, Marseille · <b>Portugal:</b> Benfica, Porto, Sporting.<br>Pedem reputação 85+, temporada inteira num clube Grande ou de Elite, título de expressão (liga nacional ou continental), experiência fora do país e já estar num clube de Elite.</p></details></section>`;
  }

  const _r = render;
  window.render = render = function(){
    const r = _r.apply(this, arguments);
    try {
      if (S && S.teams && typeof meu === 'function') {
        C(); filtrarConvites();
        if (false && typeof tela !== 'undefined' && tela === 'trofeus' && !document.querySelector('.cr-card')) {   // v4.48: a escada foi para Carreira › Mercado de técnicos
          const area = document.querySelector('.fm-content') || document.querySelector('main');
          const alvo = area && (area.querySelector('section.card') || area.firstElementChild);
          if (alvo) alvo.insertAdjacentHTML('beforebegin', cartaoEscada());
        }
      }
    } catch (e) { console.warn('escada', e); }
    return r;
  };

  const css = document.createElement('style');
  css.textContent = `
  .cr-modal{position:fixed;inset:0;background:rgba(15,23,42,.45);z-index:9600;display:grid;place-items:center;padding:16px}
  .cr-box{background:#fff;border-radius:16px;width:min(560px,100%);padding:18px 20px;color:#0F172A;max-height:calc(100vh - 32px);overflow:auto}
  .cr-top{display:flex;align-items:center;gap:12px;margin-bottom:10px}.cr-top span{display:block;font-size:.72rem;font-weight:800;color:#64748B;text-transform:uppercase;letter-spacing:.05em}.cr-top b{font:900 1.4rem 'Barlow Condensed',sans-serif;text-transform:uppercase}
  .cr-x{margin-left:auto;border:1px solid #E2E8F0;background:#fff;border-radius:999px;width:32px;height:32px;cursor:pointer}
  .cr-req{display:flex;align-items:center;gap:10px;padding:8px 0;border-bottom:1px solid #EEF0F4;font-size:.86rem}
  .cr-req i{font-style:normal;width:22px;height:22px;border-radius:50%;display:grid;place-items:center;color:#fff;font-weight:900;font-size:.75rem;flex-shrink:0}.cr-req i.s{background:#16a34a}.cr-req i.n{background:#dc2626}
  .cr-req b{margin-left:auto;white-space:nowrap}
  .cr-mudo{color:#64748B;font-size:.82rem}
  .cr-acoes{display:flex;justify-content:flex-end}.cr-b{border:0;background:#0F172A;color:#fff;border-radius:10px;padding:9px 16px;font-weight:800;cursor:pointer}
  .cr-selo{display:inline-block;margin:6px 0 0;padding:3px 10px;border-radius:999px;font-size:.72rem !important;font-weight:800;background:#F1F5F9 !important;color:#475569 !important;-webkit-text-fill-color:currentColor;text-shadow:none !important;white-space:nowrap;line-height:1.3}
  .cr-selo.n3{background:#dbeafe !important;color:#1d4ed8 !important}.cr-selo.n4{background:#ede9fe !important;color:#6d28d9 !important}.cr-selo.n5{background:#fef3c7 !important;color:#92400e !important}
  .cr-card{background:#fff;border:1px solid #E2E8F0;border-radius:14px;padding:16px 18px;margin-bottom:16px}
  .cr-tit{display:flex;align-items:baseline;gap:10px;flex-wrap:wrap;font:800 1rem 'Barlow Condensed',sans-serif;letter-spacing:.06em;text-transform:uppercase;color:#0F172A;margin-bottom:12px}
  .cr-tit span{font:600 .78rem 'Inter Tight',sans-serif;letter-spacing:0;text-transform:none;color:#64748B}
  .cr-escada{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:8px}
  .cr-deg{border:1px solid #E2E8F0;border-radius:12px;padding:10px;text-align:center}
  .cr-deg b{display:block;font:900 1.05rem 'Barlow Condensed',sans-serif;text-transform:uppercase}.cr-deg small{display:block;color:#64748B;font-size:.72rem;min-height:2.4em}
  .cr-deg.feito{background:#f0fdf4;border-color:#86efac}.cr-deg.atual{border:2px solid #16a34a}.cr-deg.prox{border:2px dashed #2563eb}.cr-deg.longe{opacity:.55}
  .cr-pill{display:inline-block;margin-top:6px;padding:2px 9px;border-radius:999px;font-size:.68rem;font-weight:800}.cr-pill.ok{background:#dcfce7;color:#15803d}.cr-pill.az{background:#dbeafe;color:#1d4ed8}
  .cr-det summary{cursor:pointer;font-weight:800;font-size:.84rem;color:#0F172A;margin-top:6px}
  @media (max-width:760px){.cr-escada{grid-template-columns:1fr 1fr}}
  `;
  document.head.appendChild(css);
  window.FV_ESCADA = { nivel, requisitos, situacao, carta, filtrarConvites, cartao: cartaoEscada };
})();

/* =====================================================================
   v4.45 · Trocas do seu time: a partida pausa para VOCÊ substituir
   (lesão e volta de lesão). Só troca sozinho se você deixar o auxiliar fazer.
   ===================================================================== */
(function(){
  'use strict';
  if (typeof substituir !== 'function') return;
  const AUTO = new Set(['lesão', 'volta de lesão']);
  const _sb = substituir;
  window.substituir = substituir = function(pt, k, slot, entraId, motivo){
    try {
      if (typeof live !== 'undefined' && live && pt === live.meu && pt.lados[k] && pt.lados[k].tid === S.user && AUTO.has(motivo) && !S.auxSubs && !live.fim) {
        const L = pt.lados[k], t = S.teams[S.user];
        const lv = L.lesaoVaga && L.lesaoVaga[slot];
        const id = L.campo[slot] || (lv && lv.id);
        const p = id ? (jog(t, id) || lv) : lv;
        pt._pedido17 = pt._pedido17 || {};
        if (id && !pt._pedido17[id]) {
          pt._pedido17[id] = 1;
          const txt = motivo === 'lesão'
            ? `🚑 ${p ? p.name : 'Um jogador'} se machucou e deixou o campo! Jogo parado: escolha quem entra na vaga.`
            : `🩺 O médico pede: ${p ? p.name : 'o jogador'} (volta de lesão) já jogou o combinado (${p && p.volta11 ? p.volta11.lim + "'" : 'limite'}). Faça a substituição.`;
          live.aviso17 = txt;
          live.pausa = true;
          live.subsAberto = true;
          live.subSel = slot;
          ui.comando = true;
          ui.cmdAba = 'subs';
          live.pausouCmd = true;
          try { if (typeof lance === 'function') lance(pt, 'info', txt); } catch (e) {}
          try { if (typeof aviso === 'function') aviso(txt); } catch (e) {}
          try { atualizarLive(); renderModal(); } catch (e) {}
        }
        return false;
      }
    } catch (e) {}
    return _sb.apply(this, arguments);
  };
  if (typeof painelSubs === 'function') {
    const _ps = painelSubs;
    window.painelSubs = painelSubs = function(){
      const h = _ps.apply(this, arguments);
      try {
        const topo = `${live && live.aviso17 ? `<div class="aux17-aviso">${live.aviso17}</div>` : ''}<label class="aux17"><input type="checkbox" data-aux17 ${S.auxSubs ? 'checked' : ''}> Deixar o auxiliar fazer as substituições por lesão (sem parar o jogo)</label>`;
        return typeof h === 'string' ? topo + h : h;
      } catch (e) { return h; }
    };
  }
  // aviso e opção do auxiliar também no painel Comando Técnico (aba Substituições)
  if (typeof renderModal === 'function') {
    const _rm = renderModal;
    window.renderModal = renderModal = function(){
      const r = _rm.apply(this, arguments);
      try {
        const barra = document.querySelector('.cmd-abas-bar');
        if (barra && typeof live !== 'undefined' && live && !document.querySelector('.aux17-cmd') && !document.querySelector('#modal-raiz .aux17')) {
          barra.insertAdjacentHTML('afterend', `<div class="aux17-cmd">${live.aviso17 ? `<div class="aux17-aviso">${live.aviso17}</div>` : ''}<label class="aux17"><input type="checkbox" data-aux17 ${S.auxSubs ? 'checked' : ''}> Deixar o auxiliar fazer as substituições por lesão (sem parar o jogo)</label></div>`);
        }
      } catch (e) {}
      return r;
    };
  }
  document.addEventListener('change', e => { const c = e.target.closest && e.target.closest('[data-aux17]'); if (!c || !S) return; S.auxSubs = !!c.checked; try { salvar(); } catch (er) {} }, true);
  // ao voltar o jogo, o aviso some
  document.addEventListener('click', e => { if (e.target.closest && e.target.closest('[data-acao="retomar"],[data-acao="continuar-jogo"],[data-acao="fechar-cmd"],[data-acao="voltar-jogo"]') && typeof live !== 'undefined' && live) live.aviso17 = null; }, true);
  const css = document.createElement('style');
  css.textContent = `.aux17-cmd{padding:10px 24px 0}.aux17-cmd .aux17{margin:0 0 4px}
  .aux17{display:flex;gap:8px;align-items:center;font-size:.82rem;color:#475569;font-weight:600;margin:0 0 10px;cursor:pointer}
  .aux17-aviso{background:#fff7ed;border:1px solid #fdba74;color:#9a3412;border-radius:10px;padding:9px 12px;font-weight:700;font-size:.86rem;margin-bottom:10px}`;
  document.head.appendChild(css);
})();

/* =====================================================================
   v4.45 · Táticas: "Escalação do auxiliar" e "Escalação por energia"
   (antes "Sugestão do Auxiliar" e "Auto" faziam a mesma coisa)
   ===================================================================== */
(function(){
  'use strict';
  const ok = p => (typeof disponivel === 'function' ? disponivel(p) : !(p.lesao > 0 || p.susp > 0));
  const ef = p => (typeof efBase === 'function' ? efBase(p) : p.ovr || 60);
  const en = p => (p.energy == null ? 100 : p.energy);
  const fit = (pos, p) => (typeof fitP === 'function' ? fitP(pos, p) : (p.pos === pos ? 1 : .6));
  const GRUPOS = [['GOL', ['GOL'], 1], ['zag', ['ZAG'], 2], ['lat', ['LAT', 'LD', 'LE', 'ALD', 'ALE'], 2], ['meio', ['VOL', 'MC', 'MEI'], 3], ['pontas', ['PE', 'PD', 'SA'], 2], ['ataque', ['ATA', 'CA'], 2]];
  function banco(m, nota){
    const tit = new Set((m.lineup || []).filter(Boolean)), sobra = (m.players || []).filter(p => !tit.has(p.id) && ok(p));
    const escolhidos = [], usados = new Set();
    GRUPOS.forEach(([, pos, n]) => sobra.filter(p => pos.includes(p.pos) && !usados.has(p.id)).sort((a, b) => nota(b) - nota(a)).slice(0, n).forEach(p => { escolhidos.push(p.id); usados.add(p.id); }));
    sobra.filter(p => !usados.has(p.id)).sort((a, b) => nota(b) - nota(a)).slice(0, Math.max(0, 12 - escolhidos.length)).forEach(p => escolhidos.push(p.id));
    m.bancoRelacionados = escolhidos.slice(0, 12);
  }
  window.escalacaoPorEnergia45 = function(){
    const m = typeof meu === 'function' ? meu() : null; if (!m) return;
    const nota = p => en(p) * 2 + ef(p) * .25;   // energia intacta manda; a força desempata
    const slots = typeof slotsDe === 'function' ? slotsDe(m) : [];
    const aptos = (m.players || []).filter(ok), usados = new Set(), L = Array(11).fill(null);
    slots.forEach((s, i) => { const c = aptos.filter(p => !usados.has(p.id) && p.pos === s.pos).sort((a, b) => nota(b) - nota(a))[0]; if (c) { L[i] = c.id; usados.add(c.id); } });
    slots.forEach((s, i) => { if (L[i]) return; const c = aptos.filter(p => !usados.has(p.id)).sort((a, b) => nota(b) * fit(s.pos, b) - nota(a) * fit(s.pos, a))[0]; if (c) { L[i] = c.id; usados.add(c.id); } });
    m.lineup = L;
    banco(m, nota);
    try { ui.sel = null; } catch (e) {}
    try { salvar(); } catch (e) {}
    try { render(); } catch (e) {}
    const media = Math.round(L.filter(Boolean).reduce((s, id) => s + en(m.players.find(p => p.id === id) || {}), 0) / Math.max(1, L.filter(Boolean).length));
    try { aviso(`🔋 Escalação por energia: titulares com ${media}% de energia em média e banco montado com os mais descansados.`); } catch (e) {}
  };
  window.escalacaoAuxiliar45 = function(){
    const m = typeof meu === 'function' ? meu() : null; if (!m) return;
    if (typeof window.auxiliarEscalacaoInteligente === 'function') window.auxiliarEscalacaoInteligente();
    else if (typeof autoEscalar === 'function') autoEscalar(m);
    // Garante que o banco de reservas também fique montado e equilibrado pelo auxiliar
    banco(m, p => ef(p) * (en(p) >= 60 ? 1 : .85));
    try { ui.sel = null; } catch (e) {}
    try { salvar(); render(); } catch (e) {}
  };
})();
