/* =====================================================================
   FootVR · v3.68 · DEPARTAMENTO DE SCOUT (Opção A aprovada) — visual novo
   - Contrate até 3 olheiros (1 a 5 estrelas, região: Brasil, América do Sul, Europa ou mundo).
   - Mande cada um numa missão: 🌱 Promessas · 💪 Prontos para somar · 🧩 Compor elenco · ⭐ Craques de camisa,
     com filtro de posição e preço. Olheiro melhor volta mais rápido, traz mais nomes e erra menos o potencial.
   - O relatório chega na caixa de entrada e fica na aba Scout, com Negociar, 🎯 Alvo e Ver ficha.
   - O salário dos olheiros sai do caixa a cada jogo seu.
   ===================================================================== */
(function(){
  'use strict';
  if (window.FOOTVR_CLASSICO) return;
  const H = s => (typeof esc === 'function' ? esc(String(s == null ? '' : s)) : String(s == null ? '' : s));
  const din = v => (typeof dinheiro === 'function' ? dinheiro(v) : 'R$ ' + v);
  const rn = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const REG = { BR: 'Brasil', SUL: 'América do Sul', EUR: 'Europa', MUN: 'Mundo todo' };
  const BRD = new Set(['A', 'B', 'C', 'D', 'L']), EURD = new Set(['E', 'PL', 'CH', 'LL', 'LL2', 'SA', 'SB', 'BL', 'BL2', 'L1', 'L2', 'LP', 'LP2', 'NED', 'BEL', 'SCO', 'GRE', 'AUT', 'DEN', 'TR']);
  const regiaoDe = t => BRD.has(t.div) ? 'BR' : t.div === 'S' ? 'SUL' : EURD.has(t.div) ? 'EUR' : 'MUN';
  const MIS = {
    prom: { nome: 'Promessas', ico: '🌱', txt: 'Jovens de até 21 anos com potencial alto. Baratos hoje, valem muito amanhã.' },
    pron: { nome: 'Prontos para somar', ico: '💪', txt: 'Entre 23 e 29 anos, mais fortes que o seu titular. Chegam e jogam.' },
    comp: { nome: 'Compor elenco', ico: '🧩', txt: 'Bons e baratos para o banco. Salário baixo, sem dor de cabeça.' },
    crak: { nome: 'Craques de camisa', ico: '⭐', txt: 'Estrelas que vendem camisa e ingresso. Caros, mas a receita sobe.' },
  };
  const NOMES = ['Marcelo Bastos', 'Anna Keller', 'Rui Teixeira', 'Diego Paz', 'Sérgio Lima', 'Paula Andrade', 'Tomás Ferreyra', 'Luca Moretti', 'Héctor Ruiz', 'Jonas Becker', 'Carla Nunes', 'Ivan Petrov', 'Roberto Saldanha', 'Kenji Watanabe', 'Pierre Dubois', 'Nuno Matos', 'Gustavo Prado', 'Ahmed Saleh'];
  const AV = ['🕵️', '🕵️‍♀️', '🧔', '👨‍🦱', '👩‍🦰', '🧑‍💼', '👨‍🦳', '👩'];

  function est(){
    if (!S) return null;
    if (!S.scout || S.scout.v !== 1) S.scout = { v: 1, olheiros: [], cands: null, candTemp: null, sel: null };
    const E = S.scout;
    if (!E.cands || E.candTemp !== S.temporada) { E.cands = gerarCands(); E.candTemp = S.temporada; }
    return E;
  }
  function gerarCands(){
    const usados = new Set(((S.scout && S.scout.olheiros) || []).map(o => o.nome)), l = [];
    const regs = ['BR', 'SUL', 'EUR', 'MUN'];
    for (let i = 0; i < 3; i++) {
      let nome; do { nome = NOMES[rn(0, NOMES.length - 1)]; } while (usados.has(nome)); usados.add(nome);
      const e = i === 0 ? rn(4, 5) : i === 1 ? rn(3, 4) : rn(1, 3), reg = regs[rn(0, 3)];
      l.push({ id: 'olh' + Date.now().toString(36) + i, nome, av: AV[rn(0, AV.length - 1)], estrelas: e, regiao: reg, sal: Math.round((e * e * 4 + 6) * (reg === 'MUN' ? 1.5 : reg === 'EUR' ? 1.2 : 1)) });
    }
    return l;
  }
  const estrelas = n => { const v = Math.max(0, Math.min(5, Math.round(+n || 0))); return `<span style="display:inline-flex;align-items:center;gap:4px;vertical-align:middle"><span style="color:#f59e0b;letter-spacing:1px">${'★'.repeat(v)}</span><span style="color:#cbd5e1;letter-spacing:1px">${'★'.repeat(5 - v)}</span><span style="font-size:.68rem;font-weight:800;background:#fef3c7;color:#92400e;padding:1px 6px;border-radius:999px;line-height:1.3">${v}/5</span></span>`; };
  const diasMissao = o => Math.max(4, 10 - o.estrelas);
  const qtdRel = o => 2 + Math.ceil(o.estrelas / 2);
  const DIA_MS = 86400000;
  function dataDeDiaIdxMs(diaIdx){
    try {
      const idx = Math.max(0, Math.min(diaIdx || 0, ((S.calendario && S.calendario.length) || 1) - 1));
      const d = typeof dataDia === 'function' ? dataDia(idx) : null;
      if (d instanceof Date && !isNaN(d)) return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
    } catch (e) {}
    return (diaIdx || 0) * DIA_MS;
  }
  function dataHojeMs(){ return dataDeDiaIdxMs(S.dia || 0); }
  function fmtDataMs(ms){
    const d = new Date(ms);
    return String(d.getDate()).padStart(2, '0') + '/' + String(d.getMonth() + 1).padStart(2, '0');
  }
  function garantirDatasReais(o){
    if (!o || !o.missao || o.missao.fimMs) return;
    const tot = diasMissao(o);
    const iniMs = dataDeDiaIdxMs(o.missao.ini != null ? o.missao.ini : S.dia);
    o.missao.diasTot = tot;
    o.missao.iniMs = iniMs;
    o.missao.fimMs = iniMs + tot * DIA_MS;
  }
  function diasRestantes(o){
    if (!o || !o.missao) return 0;
    garantirDatasReais(o);
    return Math.max(0, Math.ceil((o.missao.fimMs - dataHojeMs()) / DIA_MS));
  }

  /* ---------- relatório ---------- */
  function titularDaPos(pos){
    const m = meu(); return (m.players || []).filter(q => typeof filtraPos === 'function' ? filtraPos(q, pos) : q.pos === pos).sort((a, b) => b.ovr - a.ovr)[0];
  }
  function gerarRelatorio(o){
    const mi = o.missao, m = meu(), media = (m.players || []).reduce((a, p) => a + p.ovr, 0) / Math.max(1, (m.players || []).length);
    const cand = [];
    (S.teams || []).forEach((t, idx) => {
      if (!t || idx === S.user || !(t.players || []).length) return;
      if (o.regiao !== 'MUN' && regiaoDe(t) !== o.regiao) return;
      t.players.forEach(p => {
        if (p.emp !== undefined) return;
        if (mi.pos && !(typeof filtraPos === 'function' ? filtraPos(p, mi.pos) : p.pos === mi.pos)) return;
        const v = valor(p); if (mi.teto && v > mi.teto) return;
        let sc = null, est = false; try { est = !!(p.craque || p.fenomeno || (typeof tipoEstrela === 'function' && tipoEstrela(p, t))); } catch (e) {}
        if (mi.tipo === 'prom') { const pot = p.pot || p.ovr; if (p.age > 21 || p.ovr >= 82 || est || pot < media + 2 || pot - p.ovr < 4) return; sc = (pot - p.ovr) * 3 + pot - p.age * 1.5; }
        else if (mi.tipo === 'pron') { if (p.age < 23 || p.age > 29) return; const tit = titularDaPos(p.pos); if (tit && p.ovr <= tit.ovr) return; sc = p.ovr - (tit ? tit.ovr : media); }
        else if (mi.tipo === 'comp') { if (p.ovr < media - 6 || p.ovr > media + 1 || p.sal > 250) return; sc = p.ovr * 3 - v / 1000 - p.sal / 20; }
        else { if (!est && p.ovr < 84) return; sc = p.ovr + (est ? 6 : 0); }
        cand.push({ p, t, idx, sc });
      });
    });
    cand.sort((a, b) => b.sc - a.sc);
    // olheiro bom pega os melhores; fraco erra mais e pega gente do meio da lista
    const topo = cand.slice(0, Math.max(6, 18 - o.estrelas * 2));
    const esc = []; while (esc.length < qtdRel(o) && topo.length) esc.push(topo.splice(o.estrelas >= 4 ? 0 : rn(0, topo.length - 1), 1)[0]);
    const larg = (6 - o.estrelas) * 2;
    return esc.map(({ p, t, idx }) => {
      const potReal = p.pot || p.ovr, desvio = rn(-(5 - o.estrelas), 5 - o.estrelas), meio = potReal + desvio;
      const lo = Math.max(p.ovr, meio - Math.ceil(larg / 2)), hi = Math.min(99, meio + Math.floor(larg / 2));
      return { pid: p.id, tid: idx, nome: p.name, pos: p.pos, idade: p.age, ovr: p.ovr, clube: t.name, potLo: lo, potHi: Math.max(lo, hi), valor: valor(p),
        certeza: o.estrelas >= 4 ? 'alta' : o.estrelas === 3 ? 'média' : 'baixa', coment: comentario(mi.tipo, p) };
    });
  }
  // o ponto forte respeita a posição: goleiro não é elogiado pelo drible, zagueiro não pela finalização
  const ATR_POS = { ZAG: ['def', 'fis', 'rit', 'pas'], LAT: ['rit', 'def', 'pas', 'dri'], VOL: ['def', 'pas', 'fis'], MEI: ['pas', 'dri', 'fin', 'rit'], ATA: ['fin', 'dri', 'rit', 'fis'] };
  const GK = ['reflexo', 'colocação', 'saída do gol', 'reposição com os pés', 'segurança nas bolas altas'];
  function pontoForte(p){
    const pos = ({ LD: 'LAT', LE: 'LAT', ALA: 'LAT', MC: 'MEI', SA: 'MEI', PE: 'ATA', PD: 'ATA', CA: 'ATA', PONTA: 'ATA' })[p.pos] || p.pos;
    if (pos === 'GOL') { let h = 0; String(p.id || p.name).split('').forEach(c => { h = (h * 31 + c.charCodeAt(0)) >>> 0; }); return GK[h % GK.length]; }
    const NOME = { rit: 'velocidade', fin: 'finalização', pas: 'passe', dri: 'drible', def: 'marcação', fis: 'força física' };
    const ok = ATR_POS[pos] || Object.keys(NOME), at = p.at || {};
    const top = ok.map(k => [k, at[k] || 0]).sort((a, b) => b[1] - a[1])[0];
    return top && top[1] ? NOME[top[0]] : NOME[ok[0]] || 'técnica';
  }
  // relatórios antigos: refaz o comentário que elogiava a coisa errada (ex.: goleiro com "drible")
  function repararComentarios(){
    const E = S && S.scout; if (!E || E._comentPos) return;
    const ruim = { GOL: /velocidade|finaliza|passe|drible|marca|força/i, ZAG: /finaliza|drible/i };
    (E.olheiros || []).forEach(o => (o.relatorio && o.relatorio.itens || []).forEach(x => {
      const re = ruim[x.pos]; if (!re || !re.test(x.coment || '')) return;
      const t = S.teams[x.tid], p = (t && (t.players || []).find(q => String(q.id) === String(x.pid))) || { id: x.pid, name: x.nome, pos: x.pos };
      x.coment = comentario(o.relatorio.tipo, p);
    }));
    E._comentPos = 1;
  }
  function comentario(tipo, p){
    const forte = pontoForte(p);
    const L = {
      prom: [`"${forte[0].toUpperCase() + forte.slice(1)} acima da média para a idade. Em 2 anos pode ser titular de time grande."`, `"Ainda cru, mas a ${forte} chama atenção. Aposta que pode render muito."`],
      pron: [`"Chega e joga. Melhor que o nosso titular, principalmente na ${forte}."`, `"Experiente e regular. A ${forte} resolve jogo."`],
      comp: [`"Não vai ser titular, mas não compromete. Salário baixo e bom vestiário."`, `"Opção barata e confiável para o banco."`],
      crak: [`"Nome que vende camisa. A ${forte} é de nível mundial."`, `"Estrela: torcida vai lotar o estádio para ver."`],
    }[tipo] || ['"Vale acompanhar."'];
    return L[rn(0, L.length - 1)];
  }
  function processar(){
    const E = est(); if (!E) return;
    const hoje = dataHojeMs();
    E.olheiros.forEach(o => {
      if (o.missao && !o.missao.pronto) {
        garantirDatasReais(o);
        if (hoje >= o.missao.fimMs) {
          o.relatorio = { tipo: o.missao.tipo, regiao: o.regiao, dia: S.dia, itens: gerarRelatorio(o) };
          o.missao.pronto = true;
          try { inbox('mer', `🕵️ Relatório de ${o.nome}: ${MIS[o.missao.tipo].nome}`, `${o.nome} voltou da missão (${REG[o.regiao]}) e indicou ${o.relatorio.itens.length} jogador${o.relatorio.itens.length === 1 ? '' : 'es'}: ${o.relatorio.itens.map(x => `${x.nome} (${x.pos}, ${x.idade} anos, ${x.clube})`).join('; ')}. Veja em Mercado › Scout.`); } catch (e) {}
        }
      }
    });
  }
  const _r = render; window.render = render = function(){ try { if (S && S.teams) { repararComentarios(); processar(); } } catch (e) {} return _r.apply(this, arguments); };
  // salário dos olheiros a cada jogo seu
  if (typeof aplicarResultado === 'function') {
    const _ar = aplicarResultado;
    window.aplicarResultado = aplicarResultado = function(pt){
      const r = _ar.apply(this, arguments);
      try { const E = S && S.scout; if (E && E.olheiros.length && pt && pt.lados && (pt.lados.h.tid === S.user || pt.lados.a.tid === S.user)) { const tot = E.olheiros.reduce((a, o) => a + o.sal, 0); meu().caixa -= tot; } } catch (e) {}
      return r;
    };
  }

  /* ---------- tela ---------- */
  function tela_(){
    const E = est(); if (!E) return '';
    const sel = E.olheiros.find(o => o.id === E.sel) || E.olheiros[0] || null; if (sel) E.sel = sel.id;
    const prog = o => {
      if (!o.missao) return 0;
      if (o.missao.pronto) return 100;
      garantirDatasReais(o);
      const tot = Math.max(DIA_MS, o.missao.fimMs - o.missao.iniMs);
      return Math.max(5, Math.min(100, Math.round((dataHojeMs() - o.missao.iniMs) / tot * 100)));
    };
    const stOlh = o => {
      if (!o.missao) return '<small>Sem missão · escolha uma ao lado</small>';
      if (o.missao.pronto) return `<small class="ok">✓ Relatório pronto (${o.relatorio ? o.relatorio.itens.length : 0} jogadores)</small>`;
      const r = diasRestantes(o);
      return `<small>Missão: ${MIS[o.missao.tipo].nome} · volta em ${r} dia${r === 1 ? '' : 's'} (${fmtDataMs(o.missao.fimMs)})</small>`;
    };
    const folha = E.olheiros.reduce((a, o) => a + o.sal, 0);
    const meus = E.olheiros.map(o => `<div class="sc-o ${sel && sel.id === o.id ? 'on' : ''}" data-sc-sel="${o.id}"><span class="sc-av">${o.av}</span><div class="sc-tx"><b>${H(o.nome)} <span class="sc-st">${estrelas(o.estrelas)}</span></b><small>${REG[o.regiao]} · ${din(o.sal)}/rodada</small><div class="sc-pg"><i style="width:${prog(o)}%"></i></div>${stOlh(o)}</div><button type="button" class="sc-x" data-sc-dem="${o.id}" title="Dispensar">×</button></div>`).join('') || '<p class="sc-vazio">Você ainda não tem olheiros. Contrate um abaixo.</p>';
    const cands = E.olheiros.length >= 3 ? '<p class="sc-vazio">Você já tem 3 olheiros (o máximo). Dispense um para contratar outro.</p>' : E.cands.map(c => `<div class="sc-o"><span class="sc-av">${c.av}</span><div class="sc-tx"><b>${H(c.nome)} <span class="sc-st">${estrelas(c.estrelas)}</span></b><small>${REG[c.regiao]} · ${din(c.sal)}/rodada · ${c.estrelas >= 4 ? 'acerta quase sempre' : c.estrelas === 3 ? 'relatórios confiáveis' : 'relatórios com dúvida'}</small></div><button type="button" class="sc-btn ${c.estrelas >= 4 ? 'neg' : ''}" data-sc-con="${c.id}">Contratar</button></div>`).join('') || '<p class="sc-vazio">Sem candidatos nesta temporada.</p>';
    let dir = '';
    if (!sel) dir = `<div class="mn-card sc-vazio grande">🕵️ Contrate um olheiro para mandar em missões e receber indicações de jogadores.</div>`;
    else {
      const f = E.form = E.form || { tipo: 'prom', pos: '', teto: '' };
      const chip = (attr, v, atual, txt) => `<button type="button" class="mn-chip ${String(atual) === String(v) ? 'on' : ''}" ${attr}="${v}">${txt}</button>`;
      const missao = sel.missao && !sel.missao.pronto
        ? `<div class="mn-card"><h4>Missão de ${H(sel.nome)}</h4><p class="sc-txt">${MIS[sel.missao.tipo].ico} <b>${MIS[sel.missao.tipo].nome}</b> · ${REG[sel.regiao]}${sel.missao.pos ? ' · ' + sel.missao.pos : ''}${sel.missao.teto ? ' · até ' + din(sel.missao.teto) : ''}. Volta em <b>${diasRestantes(sel)} dia(s)</b> (${fmtDataMs(sel.missao.fimMs)}), com cerca de ${qtdRel(sel)} jogadores.</p></div>`
        : `<div class="mn-card"><h4>Nova missão para ${H(sel.nome)} <small>${REG[sel.regiao]} · ${diasMissao(sel)} dias</small></h4>
          <div class="sc-mis">${Object.entries(MIS).map(([k, M]) => `<button type="button" class="sc-mi ${f.tipo === k ? 'on' : ''}" data-sc-tipo="${k}"><span>${M.ico}</span><b>${M.nome}</b><small>${M.txt}</small></button>`).join('')}</div>
          <div class="sc-f"><span>Posição</span>${[['', 'Qualquer'], ['GOL', 'GOL'], ['ZAG', 'ZAG'], ['LAT', 'LAT'], ['VOL', 'VOL'], ['MEI', 'MEI'], ['ATA', 'ATA']].map(([v, n]) => chip('data-sc-pos', v, f.pos, n)).join('')}
            <span style="margin-left:8px">Até</span>${[['5000', 'R$ 5 mi'], ['20000', 'R$ 20 mi'], ['60000', 'R$ 60 mi'], ['', 'Sem limite']].map(([v, n]) => chip('data-sc-teto', v, f.teto, n)).join('')}
            <button type="button" class="sc-btn ok" data-sc-enviar="${sel.id}">Enviar (${diasMissao(sel)} dias)</button></div></div>`;
      const rel = sel.relatorio;
      const relHtml = rel ? `<div class="mn-card" style="margin-top:12px"><h4 style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">Relatório de ${H(sel.nome)} · ${REG[rel.regiao]} · ${MIS[rel.tipo].nome}<button type="button" class="sc-btn" data-sc-limpar="${sel.id}" style="margin-left:auto" title="Apaga esta lista para mandar o olheiro atrás de outra">🗑️ Remover lista atual</button></h4>
        <div class="sc-rel">${rel.itens.map(x => { const t = S.teams[x.tid], vivo = t && (t.players || []).some(q => String(q.id) === String(x.pid)); const fav = typeof ehFavoritoMercado === 'function' && ehFavoritoMercado(x.pid, x.tid);
          return `<div class="sc-rc"><div class="sc-rt" style="background:${t ? fundo(t) : '#334155'}"><span class="o">${x.ovr}</span><div><b>${(() => { const pp = t && (t.players || []).find(q => String(q.id) === String(x.pid)); return pp && typeof bandeiraHtml === 'function' ? bandeiraHtml(pp, 16) : ''; })()}${H(x.nome)}</b><small>${H(x.pos)} · ${x.idade} anos · ${H(x.clube)}</small></div>${t && typeof crest === 'function' ? `<span class="sc-esc">${crest(t, 26)}</span>` : ''}</div>
            <div class="sc-rb"><div class="sc-nota"><span>Potencial estimado</span><b>${x.potLo === x.potHi ? x.potLo : x.potLo + '–' + x.potHi}</b></div><p>${H(x.coment)}</p>
              <div class="sc-tg"><span class="sc-p ${x.certeza === 'alta' ? 'ok' : x.certeza === 'média' ? 'q' : 'no'}">certeza ${x.certeza}</span><span class="sc-p nt">${din(x.valor)}</span></div>
              ${vivo ? `<div class="sc-acts"><button type="button" class="sc-btn neg" data-acao="neg" data-v="${H(x.pid)}" data-t="${x.tid}">Negociar</button><button type="button" class="sc-btn ${fav ? 'on' : ''}" data-sc-fav="${H(x.pid)}" data-t="${x.tid}">🎯 ${fav ? 'Alvo ✓' : 'Alvo'}</button><button type="button" class="sc-btn" data-acao="ver-jog" data-v="${H(x.pid)}" data-t="${x.tid}">Ver ficha</button></div>` : ondeAgora(x)}
            </div></div>`; }).join('') || '<p class="sc-vazio">O olheiro não achou ninguém com esses filtros. Tente outra região, posição ou preço.</p>'}</div>
        <p class="sc-txt" style="margin-top:8px">Olheiro melhor: faixa de potencial mais estreita e mais jogadores por relatório.</p></div>` : '';
      dir = missao + relHtml;
    }
    return `<div class="sc-lay"><div>
        <div class="mn-card"><h4>Seus olheiros <small>${E.olheiros.length} de 3 · folha ${din(folha)}/rodada</small></h4>${meus}</div>
        <div class="mn-card" style="margin-top:12px"><h4>Contratar olheiro <small>novos candidatos a cada temporada</small></h4>${cands}</div>
      </div><div>${dir}</div></div>`;
  }
  // v4.21: jogador do relatório que trocou de clube: mostra onde ele está agora
  function ondeAgora(x){
    let achou = null;
    try { for (const [tid, t] of Object.entries(S.teams || {})) { if (t && (t.players || []).some(q => String(q.id) === String(x.pid))) { achou = { tid: Number(tid), t }; break; } } } catch (e) {}
    if (!achou) {
      const livre = (S.mercado || []).some(q => String(q.id) === String(x.pid));
      return `<p class="sc-txt sc-mudou">${livre ? '📋 Está <b>sem clube</b>: procure em Sem contrato.' : 'Não está mais em nenhum clube acompanhado.'}</p>`;
    }
    const meuT = typeof meu === 'function' ? meu() : null, ehMeu = meuT && achou.t === meuT;
    const cr = typeof crest === 'function' ? crest(achou.t, 20) : '';
    return `<div class="sc-mudou"><span class="sc-mudou-tx">➜ Agora ${ehMeu ? 'joga no <b>seu clube</b>' : `no <b>${H(achou.t.name)}</b>`}</span>${cr}</div>
      ${ehMeu ? '' : `<div class="sc-acts"><button type="button" class="sc-btn neg" data-acao="neg" data-v="${H(x.pid)}" data-t="${achou.tid}">Negociar</button><button type="button" class="sc-btn" data-acao="ver-jog" data-v="${H(x.pid)}" data-t="${achou.tid}">Ver ficha</button></div>`}`;
  }
  function hexRgb(h){ h = String(h || '').replace('#', ''); if (h.length === 3) h = h.split('').map(c => c + c).join(''); const n = parseInt(h, 16); return isNaN(n) || h.length !== 6 ? null : [n >> 16 & 255, n >> 8 & 255, n & 255]; }
  const lum = h => { const c = hexRgb(h); return c ? (c[0] * .299 + c[1] * .587 + c[2] * .114) : 0; };
  const tom = (h, f) => { const c = hexRgb(h) || [30, 41, 59]; return `rgb(${c.map(v => Math.min(255, Math.round(v * f))).join(',')})`; };
  function fundo(t){ let b = lum(t.c1) < 170 ? t.c1 : (lum(t.c2) < 170 ? t.c2 : '#1E293B'); if (lum(b) < 28) b = '#1F2937'; return `linear-gradient(135deg,${tom(b, 1.05)},${tom(b, .55)})`; }
  window.FOOTVR_SCOUT_HTML = tela_;
  window.FOOTVR_SCOUT_PRONTOS = () => { const E = S && S.scout; return E ? E.olheiros.filter(o => o.missao && o.missao.pronto && o.relatorio && !o.visto).length : 0; };

  /* ---------- cliques ---------- */
  document.addEventListener('click', ev => {
    const b = ev.target.closest && ev.target.closest('[data-sc-sel],[data-sc-dem],[data-sc-con],[data-sc-tipo],[data-sc-pos],[data-sc-teto],[data-sc-enviar],[data-sc-fav]'); if (!b) return;
    if (b.dataset.scDem === undefined && ev.target.closest('[data-sc-dem]')) return;
    ev.stopPropagation();
    const E = est(), d = b.dataset;
    const re = () => { try { salvar(); } catch (e) {} const y = window.scrollY; render(); window.scrollTo(0, y); };
    if (d.scDem) { const o = E.olheiros.find(x => x.id === d.scDem); if (!o) return;
      const ok = () => { E.olheiros = E.olheiros.filter(x => x !== o); if (E.sel === o.id) E.sel = null; aviso(`${o.nome} foi dispensado.`); re(); };
      if (typeof confirmar === 'function') confirmar('Dispensar olheiro?', `${H(o.nome)} sai do clube${o.missao && !o.missao.pronto ? ' e a missão é cancelada' : ''}.`, ok); else ok(); return; }
    if (d.scCon) { if (E.olheiros.length >= 3) return; const c = E.cands.find(x => x.id === d.scCon); if (!c) return;
      E.olheiros.push({ ...c, missao: null, relatorio: null }); E.cands = E.cands.filter(x => x !== c); E.sel = c.id; aviso(`${c.nome} contratado. Mande-o numa missão.`); re(); return; }
    if (d.scSel) { E.sel = d.scSel; const o = E.olheiros.find(x => x.id === d.scSel); if (o) o.visto = true; re(); return; }
    E.form = E.form || { tipo: 'prom', pos: '', teto: '' };
    if (d.scTipo) E.form.tipo = d.scTipo;
    else if (d.scPos !== undefined) E.form.pos = d.scPos;
    else if (d.scTeto !== undefined) E.form.teto = d.scTeto;
    else if (d.scEnviar) { const o = E.olheiros.find(x => x.id === d.scEnviar); if (!o) return;
      const hoje = dataHojeMs(), dur = diasMissao(o);
      o.missao = { tipo: E.form.tipo, pos: E.form.pos, teto: +E.form.teto || 0, ini: S.dia, fim: S.dia + dur, iniMs: hoje, fimMs: hoje + dur * DIA_MS, diasTot: dur, pronto: false }; o.relatorio = null; o.visto = false;
      aviso(`${o.nome} partiu: ${MIS[o.missao.tipo].nome} (${REG[o.regiao]}). Volta em ${dur} dias (${fmtDataMs(o.missao.fimMs)}).`); }
    else if (d.scFav) { if (typeof toggleFavoritoMercado === 'function') { const t = S.teams[+d.t], p = t && t.players.find(q => String(q.id) === String(d.scFav)); toggleFavoritoMercado(p ? p.id : d.scFav, +d.t); } }
    re();
  }, true);

  const css = document.createElement('style');
  css.textContent = `
  .sc-lay{display:grid;grid-template-columns:400px minmax(0,1fr);gap:16px;align-items:start}
  .sc-o{display:flex;gap:10px;align-items:center;padding:10px;border:1px solid #E5E7EB;border-radius:14px;margin-bottom:8px;background:#fff;cursor:pointer}
  .sc-o.on{border-color:#16A34A;background:#F0FDF4}
  .sc-av{width:44px;height:44px;border-radius:50%;background:#E0E7FF;display:grid;place-items:center;font-size:1.3rem;flex:none}
  .sc-tx{flex:1;min-width:0}.sc-tx b{display:block;font-size:.9rem;color:#0F172A}.sc-tx small{display:block;color:#475569;font-weight:700;font-size:.76rem}.sc-tx small.ok{color:#166534}
  .sc-st{color:#F59E0B;letter-spacing:1px;font-size:.85rem}
  .sc-pg{height:7px;background:#E2E8F0;border-radius:9px;overflow:hidden;margin:5px 0 3px}.sc-pg i{display:block;height:100%;background:#16A34A}
  .sc-x{border:0;background:#F1F5F9;color:#334155;border-radius:8px;width:28px;height:28px;font-size:1rem;cursor:pointer;flex:none}
  .sc-btn{border:1px solid #CBD5E1;background:#fff;border-radius:10px;padding:8px 12px;font:800 .8rem var(--fonte,Inter,sans-serif);color:#0F172A;cursor:pointer;white-space:nowrap}
  .sc-btn.neg{background:#16A34A !important;border-color:#16A34A !important;color:#fff !important}.sc-btn.neg:hover{background:#15803D !important}
  .sc-mudou{display:flex;align-items:center;gap:8px;background:#F1F5F9;border:1px solid #E2E8F0;border-radius:10px;padding:7px 10px;margin:4px 0 8px;font-size:.82rem;color:#0F172A}.sc-mudou b{font-weight:800}.sc-btn.ok{background:#16A34A;border-color:#16A34A;color:#fff;margin-left:auto}.sc-btn.on{background:#16A34A;border-color:#16A34A;color:#fff}
  .sc-vazio{color:#475569;font-weight:700;font-size:.86rem}.sc-vazio.grande{text-align:center;padding:40px 20px;font-size:1rem}
  .sc-mis{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}
  .sc-mi{border:2px solid #E5E7EB;border-radius:14px;padding:10px;background:#fff;text-align:left;cursor:pointer;font-family:inherit}
  .sc-mi.on{border-color:#16A34A;background:#F0FDF4}.sc-mi span{font-size:1.2rem}.sc-mi b{display:block;font-size:.9rem;color:#0F172A;margin:3px 0}.sc-mi small{font-size:.74rem;color:#475569;line-height:1.35}
  .sc-f{display:flex;align-items:center;gap:5px;flex-wrap:wrap;margin-top:10px}.sc-f > span{color:#334155;font-weight:800;font-size:.78rem}.sc-f .mn-chip{margin:0}
  .sc-txt{color:#334155;font-size:.86rem;line-height:1.45;margin:0}
  .sc-rel{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:10px}
  .sc-rc{background:#fff;border:1px solid #E5E7EB;border-radius:16px;overflow:hidden}
  .sc-rt{padding:10px 12px;color:#fff;display:flex;gap:10px;align-items:center}
  .sc-rt .o{font:900 1.1rem "Arial Black",sans-serif;background:rgba(0,0,0,.25);border-radius:10px;padding:4px 8px;color:#fff}
  .sc-rt b{display:block;font-size:.9rem;color:#fff}.sc-rt small{font-size:.74rem;color:#E2E8F0;font-weight:700}
  .sc-esc{margin-left:auto;width:34px;height:34px;border-radius:50%;background:#fff;display:grid;place-items:center;flex:none}.sc-esc img{max-width:24px;max-height:24px}
  .sc-rb{padding:10px 12px}.sc-rb p{font-size:.8rem;color:#334155;line-height:1.4;margin:6px 0}
  .sc-nota{display:flex;justify-content:space-between;background:#F8FAFC;border-radius:10px;padding:6px 9px;font-weight:800;font-size:.8rem;color:#0F172A}
  .sc-tg{display:flex;gap:5px;flex-wrap:wrap}.sc-p{font:800 .7rem var(--fonte,Inter,sans-serif);border-radius:999px;padding:3px 8px}
  .sc-p.ok{background:#DCFCE7;color:#166534}.sc-p.q{background:#FEF3C7;color:#92400E}.sc-p.no{background:#FEE2E2;color:#991B1B}.sc-p.nt{background:#F1F5F9;color:#334155}
  .sc-acts{display:flex;gap:5px;margin-top:8px;flex-wrap:wrap}
  @media (max-width:1100px){ .sc-lay{grid-template-columns:1fr} .sc-mis{grid-template-columns:1fr 1fr} }
  `;
  document.head.appendChild(css);
})();

/* v3.74: atalho Mercado ▾ › Scout no menu do topo — vira a aba Scout das Transferências */
(function () {
  window.addEventListener('click', function (e) {
    const b = e.target.closest && e.target.closest('[data-acao="tela"][data-v="scout"]');
    if (b) b.dataset.acao = 'merc';
  }, true);
})();
