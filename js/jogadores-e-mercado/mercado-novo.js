/* =====================================================================
   FootVR · v3.44 · TRANSFERÊNCIAS NO VISUAL NOVO (Opção C aprovada)
   - Topo escuro com janela, verba, folha, alvos e rumores (em todas as abas do mercado)
   - "Jogadores de outros clubes": filtros à esquerda, cartas na cor do clube (ou lista),
     ficha completa do jogador clicado à direita, alvos e conversas travadas.
   - Só no visual novo; o clássico continua igual.
   ===================================================================== */
(function(){
  'use strict';
  if (window.FOOTVR_CLASSICO || typeof telaMercado !== 'function') return;
  const H = s => (typeof esc === 'function' ? esc(String(s == null ? '' : s)) : String(s == null ? '' : s));
  const din = v => (typeof dinheiro === 'function' ? dinheiro(v) : 'R$ ' + v);
  const val = p => (typeof valor === 'function' ? valor(p) : 0);
  const POR = 24;
  // v4.48: uma aba para cada tipo de jogador (incluindo "Todos os jogadores" para busca livre!)
  const ABAS = [['clubes', '🌍 Todos os jogadores'], ['avenda', '🏷️ Lista de transferência'], ['emprestimos', '🔁 Emprestáveis'], ['fim', '⏳ Fim de contrato'], ['livres', '🆓 Sem clube'], ['vendas', '💰 Vender os meus'], ['rumores', '📰 Rumores']];
  // v3.66: ligas montadas com o que existe no jogo (antes era uma lista fixa e faltavam América do Sul, Série C, estaduais…)
  const NOME_LIGA = { A: 'Brasileirão Série A', B: 'Série B', C: 'Série C', D: 'Série D', L: 'Estaduais', S: 'América do Sul', PL: 'Premier League', CH: 'Championship', LL: 'La Liga', LL2: 'LaLiga 2', SA: 'Serie A (ITA)', SB: 'Serie B (ITA)', BL: 'Bundesliga', BL2: '2. Bundesliga', L1: 'Ligue 1', L2: 'Ligue 2', LP: 'Liga Portugal', LP2: 'Liga Portugal 2', NED: 'Eredivisie', BEL: 'Pro League', SCO: 'Premiership', GRE: 'Super League', AUT: 'Bundesliga Áustria', DEN: 'Superliga', UKR: 'Premier League (UCR)', MEX: 'Liga MX', TR: 'Süper Lig', MLS: 'MLS', SPL: 'Saudi League', E: 'Outros da Europa' };
  const ORDEM_LIGA = ['A', 'B', 'C', 'D', 'L', 'PL', 'LL', 'SA', 'BL', 'L1', 'LP', 'NED', 'S', 'SPL', 'MLS', 'MEX', 'TR', 'BEL', 'SCO', 'GRE', 'AUT', 'DEN', 'UKR', 'CH', 'LL2', 'SB', 'BL2', 'L2', 'LP2', 'E'];
  function ligasDoJogo(){
    const tem = new Map(); (S.teams || []).forEach(t => { if (t && t.id !== S.user && (t.players || []).length) tem.set(t.div, (tem.get(t.div) || 0) + 1); });
    const lista = [...tem.keys()].sort((a, b) => (ORDEM_LIGA.indexOf(a) + 1 || 99) - (ORDEM_LIGA.indexOf(b) + 1 || 99));
    return [['todas', 'Todas'], ['BR', 'Todo o Brasil']].concat(lista.map(d => [d, NOME_LIGA[d] || d]));
  }
  const ATR = [['rit', 'Velocidade'], ['fin', 'Finalização'], ['pas', 'Passe'], ['dri', 'Drible'], ['def', 'Defesa'], ['fis', 'Físico']];

  /* ---------- utilidades ---------- */
  function hexRgb(h){ h = String(h || '').replace('#', ''); if (h.length === 3) h = h.split('').map(c => c + c).join(''); const n = parseInt(h, 16); return isNaN(n) || h.length !== 6 ? null : [n >> 16 & 255, n >> 8 & 255, n & 255]; }
  const lum = h => { const c = hexRgb(h); return c ? (c[0] * .299 + c[1] * .587 + c[2] * .114) : 0; };
  // v3.45: um tom só do clube (do normal para o escuro); a segunda cor vira uma faixa fina embaixo.
  // Antes as duas cores se misturavam no degradê (azul + vermelho do PSG viravam um roxo sujo).
  const tom = (h, f) => { const c = hexRgb(h) || [30, 41, 59]; return `rgb(${c.map(v => Math.min(255, Math.round(v * f))).join(',')})`; };
  function fundoClube(t){
    const c1 = t && t.c1 || '#334155', c2 = t && t.c2 || '#0F172A';
    let base = lum(c1) < 170 ? c1 : (lum(c2) < 170 ? c2 : '#1E293B');
    if (lum(base) < 28) base = '#1F2937';                                    // preto puro fica grafite
    const outra = base === c1 ? c2 : c1;
    const faixa = hexRgb(outra) && Math.abs(lum(outra) - lum(base)) > 25 ? outra : 'rgba(255,255,255,.35)';
    return `linear-gradient(135deg,${tom(base, 1.08)} 0%,${tom(base, .78)} 55%,${tom(base, .5)} 100%);box-shadow:inset 0 -4px 0 ${faixa}`;
  }
  const corAtr = v => v >= 80 ? '#16A34A' : v >= 65 ? '#65A30D' : v >= 50 ? '#F59E0B' : '#DC2626';
  const corNota = n => n >= 7 ? '#16A34A' : n >= 6 ? '#F59E0B' : '#DC2626';
  function forma(p){
    const n = (p.notas || []).slice(-5);
    if (!n.length) return '<span class="mn-sem">sem jogos</span>';
    return `<span class="mn-forma" title="Últimas notas: ${n.map(x => (+x).toFixed(1)).join(' · ')}">${n.map(x => `<i style="height:${Math.max(5, Math.min(20, (x - 4) * 4))}px;background:${corNota(x)}"></i>`).join('')}</span>`;
  }
  function estrela(p, t){ try { return typeof estrelaJogador === 'function' ? estrelaJogador(p, t) : ''; } catch (e) { return ''; } }
  function tagPos(p){ try { return typeof tagposP === 'function' ? tagposP(p) : H(p.pos); } catch (e) { return H(p.pos); } }
  function situ(t, p){ try { return typeof situacaoNoTime === 'function' ? situacaoNoTime(t, p) : (p.papel || ''); } catch (e) { return p.papel || ''; } }
  function chance(p, t){
    let v = null; try { if (typeof interesse === 'function') v = interesse(p, t, meu()); } catch (e) {}
    if (v == null) return null;
    if (v >= 70) return ['alta', 'Chance de vir: alta. Ele vê o seu clube com bons olhos.', 'ok'];
    if (v >= 45) return ['média', 'Chance de vir: média. Depende do salário e de garantir que vai jogar.', 'med'];
    if (v >= 20) return ['baixa', 'Chance de vir: baixa. Vai pedir muito para aceitar.', 'bx'];
    return ['muito baixa', 'Hoje ele não quer vir para o seu clube.', 'no'];
  }
  const favs = () => (S && Array.isArray(S.favoritosMercado)) ? S.favoritosMercado : [];
  const ehFav = (pid, tid) => favs().some(f => String(f.pid) === String(pid) && +f.tid === +tid);
  function achar(pid, tid){
    const t = S.teams[tid]; let p = t && (t.players || []).find(x => String(x.id) === String(pid));
    if (p) return { p, t };
    for (const tt of S.teams) { const q = (tt.players || []).find(x => String(x.id) === String(pid)); if (q) return { p: q, t: tt }; }
    return null;
  }
  function titularDe(p){
    const m = meu(), ps = typeof posicoesDe === 'function' ? posicoesDe(p) : [p.pos];
    const mesmos = (m.players || []).filter(q => q.pos === p.pos || (typeof posicoesDe === 'function' && posicoesDe(q).some(x => ps.includes(x))));
    return mesmos.sort((a, b) => b.ovr - a.ovr)[0] || null;
  }
  function carencias(){
    const m = meu(), media = (m.players || []).reduce((a, p) => a + p.ovr, 0) / Math.max(1, (m.players || []).length);
    const PRECISA = { GOL: 2, ZAG: 4, LAT: 3, VOL: 2, MEI: 3, ATA: 3 }, NOME = { GOL: 'Goleiro', ZAG: 'Zagueiro', LAT: 'Lateral', VOL: 'Volante', MEI: 'Meia', ATA: 'Atacante' };
    return Object.keys(PRECISA).map(k => {
      const l = (m.players || []).filter(p => typeof filtraPos === 'function' ? filtraPos(p, k) : p.pos === k).sort((a, b) => b.ovr - a.ovr);
      const best = l[0] ? l[0].ovr : 0, falta = PRECISA[k] - l.length;
      return { k, nome: NOME[k], best, n: l.length, nota: falta > 0 ? falta * 6 + (media - best) : (media - best), txt: falta > 0 ? `Só ${l.length} no elenco` : `Titular ${best}` };
    }).sort((a, b) => b.nota - a.nota).slice(0, 3);
  }

  /* ---------- topo e abas (todas as abas) ---------- */
  function topo(){
    const m = meu(), ab = typeof janelaAberta === 'function' ? janelaAberta() : true;
    const verba = typeof verbaLivre === 'function' ? verbaLivre() : Math.max(0, m.caixa || 0);
    const folha = (m.players || []).reduce((a, p) => a + (p.sal || 0), 0);
    const rec = Math.max(1, m.receita || m.receitaRodada || folha * 1.4);
    const novos = (S.rumores || []).filter(r => r.novo).length;
    const fase = typeof faseAtualTexto === 'function' ? faseAtualTexto() : '';
    return `<div class="mn-hero ${ab ? '' : 'fechada'}">
      <div class="mn-hl"><small>${ab ? 'MERCADO · JANELA ABERTA' : 'MERCADO · JANELA FECHADA'}</small><h1>Transferências</h1>
        <div>${ab ? `A janela fecha em <b>${H(typeof fimJanela === 'function' ? fimJanela() : '')}</b>` : `Reabre em <b>${H(typeof proximaJanela === 'function' ? proximaJanela() : '')}</b> · só jogadores sem contrato podem ser contratados`}${fase ? ' · ' + H(fase) : ''}</div></div>
      <div class="mn-kp"><span>Verba livre</span><b>${din(verba)}</b><i><em style="width:${Math.min(100, verba / Math.max(1, verba + folha * 10) * 100)}%"></em></i></div>
      <div class="mn-kp"><span>Folha salarial</span><b>${din(folha)}</b><small>${din(folha * (typeof N_RODADAS === 'number' ? N_RODADAS : 38))} por ano</small></div>
      <div class="mn-kp"><span>Seus alvos</span><b>${favs().length} jogador${favs().length === 1 ? '' : 'es'}</b><small>marque com 🎯 na ficha</small></div>
      <div class="mn-kp"><span>Rumores</span><b>${novos ? novos + ' novo' + (novos > 1 ? 's' : '') : (S.rumores || []).length + ' no total'}</b><small>${novos ? 'veja na aba Rumores' : 'nada novo'}</small></div>
    </div>
    <div class="mn-tabs">${ABAS.map(([k, n]) => `<button type="button" data-acao="merc" data-v="${k}" class="${((ui.mercado || 'clubes') === 'clubes' && ui.mn48 ? ui.mn48 : (ui.mercado || 'clubes')) === k ? 'on' : ''}">${n}${k === 'rumores' && novos ? ` <i>${novos}</i>` : ''}${k === 'scout' && window.FOOTVR_SCOUT_PRONTOS && window.FOOTVR_SCOUT_PRONTOS() ? ` <i>${window.FOOTVR_SCOUT_PRONTOS()}</i>` : ''}</button>`).join('')}</div>`;
  }

  // texto do botão de direção (padrão do jogo: força/preço do maior; idade/salário do menor; nome A→Z)
  function dirTxt(ord, inv){
    const P = { ovr: ['↓ Maior primeiro', '↑ Menor primeiro'], valor: ['↓ Mais caros primeiro', '↑ Mais baratos primeiro'], idade: ['↑ Mais novos primeiro', '↓ Mais velhos primeiro'], salario: ['↑ Menor salário primeiro', '↓ Maior salário primeiro'], nome: ['A → Z', 'Z → A'] }[ord] || ['↓', '↑'];
    return P[inv ? 1 : 0];
  }
  /* ---------- aba Jogadores de outros clubes (pré-filtro rápido antes de calcular valor/estrela!) ---------- */
  const normBusca = s => {
    try { if (typeof normTxt === 'function') return normTxt(s); } catch (e) {}
    return String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  };
  function lista(){
    const q = (ui.mercBusca || '').trim();
    const qNorm = q ? normBusca(q) : '';
    const liga = ui.mercLiga || 'todas';
    const todos = [];
    // evita o mesmo jogador (mesmo nome, idade, posição e overall) aparecer duas vezes no mercado
    const vistos = new Set();
    for (let i = 0; i < S.teams.length; i++) {
      const t = S.teams[i];
      if (!t || t.id === S.user || t.oculto || t.div === 'DUP') continue;
      if (liga !== 'todas' && (liga === 'BR' ? !['A', 'B', 'C', 'D', 'L'].includes(t.div) : t.div !== liga)) continue;
      const tNorm = qNorm ? normBusca((t.name || '') + ' ' + (t.short || '')) : '';
      const clubeBate = qNorm && tNorm.includes(qNorm);
      const ps = t.players || [];
      for (let j = 0; j < ps.length; j++) {
        const p = ps[j];
        if (p.emp !== undefined) continue;
        if (ui.filtroPos && typeof filtraPos === 'function' && !filtraPos(p, ui.filtroPos)) continue;
        if (qNorm && !clubeBate) {
          if (!normBusca(p.name).includes(qNorm)) continue;
        }
        const chaveDup = normBusca(p.name) + '|' + p.age + '|' + p.pos + '|' + p.ovr;
        if (vistos.has(chaveDup)) continue;
        vistos.add(chaveDup);
        todos.push({ p, t });
      }
    }
    let l = typeof filtrarMercado === 'function' ? filtrarMercado(todos) : todos;
    if (ui.mnInv) l = l.slice().reverse();
    const id = ui.mnIdade || 'todas', pr = ui.mnPreco || 'todos', so = ui.mnSo || {};
    const verba = typeof verbaLivre === 'function' ? verbaLivre() : Infinity;
    // Ao buscar um jogador/clube pelo nome, não esconde atletas fora da lista de transferência ou fim de contrato!
    const buscandoPorTexto = qNorm.length >= 2;
    l = l.filter(({ p, t }) => {
      if (id === 'jovem' && p.age > 23) return false;
      if (id === 'auge' && (p.age < 24 || p.age > 29)) return false;
      if (id === 'exp' && p.age < 30) return false;
      if (pr !== 'todos') {
        const v = val(p);
        if (pr === 'verba' && v > verba) return false;
        if (pr === '10' && v > 10000) return false;
        if (pr === '30' && v > 30000) return false;
      }
      if (so.est) { let e = null; try { e = typeof tipoEstrela === 'function' ? tipoEstrela(p, t) : null; } catch (x) {} if (!e) return false; }
      if (so.fim && !buscandoPorTexto && (p.anos || 9) > 1) return false;
      if (so.fav && !ehFav(p.id, t.id)) return false;
      if (so.venda && !buscandoPorTexto && !(window.FOOTVR_AVENDA && window.FOOTVR_AVENDA(p.id))) return false;
      return true;
    });
    return l;
  }
  const chip = (attr, v, atual, txt) => `<button type="button" class="mn-chip ${atual === v ? 'on' : ''}" ${attr}="${H(v)}">${txt}</button>`;
  function filtros(){
    const pos = ui.filtroPos || '', so = ui.mnSo || {};
    return `<aside class="mn-card mn-filt"><h4>Filtrar</h4>
      <div style="display:flex;gap:6px;align-items:center">
        <input class="mn-busca" placeholder="Buscar jogador ou clube..." value="${H(ui.mercBusca || '')}" aria-label="Buscar jogador ou clube" style="flex:1;min-width:0">
        ${ui.mercBusca ? '<button type="button" class="mn-chip" data-mn-limpar="1" title="Limpar busca" style="padding:8px 10px">✕</button>' : ''}
      </div>
      <div id="mn-busca-status" style="display:none;font-size:.74rem;font-weight:800;color:#2563eb;margin-top:5px">⏳ Carregando pesquisa...</div>
      <label>Posição</label><div>${[['', 'Todas'], ['GOL', 'GOL'], ['ZAG', 'ZAG'], ['LAT', 'LAT'], ['VOL', 'VOL'], ['MEI', 'MEI'], ['ATA', 'ATA']].map(([v, n]) => chip('data-mn-pos', v, pos, n)).join('')}</div>
      <label>Liga</label><div class="mn-ligas">${ligasDoJogo().map(([v, n]) => `<button type="button" class="mn-chip ${(ui.mercLiga || 'todas') === v ? 'on' : ''}" data-acao="merc-liga" data-v="${v}">${H(n)}</button>`).join('')}</div>
      <label>Idade</label><div>${[['todas', 'Todas'], ['jovem', 'Até 23'], ['auge', '24 a 29'], ['exp', '30+']].map(([v, n]) => chip('data-mn-idade', v, ui.mnIdade || 'todas', n)).join('')}</div>
      <label>Preço</label><div>${[['todos', 'Todos'], ['verba', 'Cabe na verba'], ['10', 'Até R$ 10 mi'], ['30', 'Até R$ 30 mi']].map(([v, n]) => chip('data-mn-preco', v, ui.mnPreco || 'todos', n)).join('')}</div>
      <label>Só mostrar</label><div>
        <button type="button" class="mn-chip ${so.est ? 'on' : ''}" data-mn-so="est">⭐ Estrelas</button>
        <button type="button" class="mn-chip ${so.fim ? 'on' : ''}" data-mn-so="fim">Fim de contrato</button>
        <button type="button" class="mn-chip ${so.fav ? 'on' : ''}" data-mn-so="fav">Meus alvos</button>
        <button type="button" class="mn-chip ${so.venda ? 'on' : ''}" data-mn-so="venda">🏷️ À venda</button></div>
      <label>Onde o time precisa</label>
      ${carencias().map(c => `<button type="button" class="mn-need" data-mn-pos="${c.k}"><b>${c.nome}</b><span class="${c.n < 2 || c.txt.startsWith('Só') ? 'r' : 'a'}">${c.txt}</span></button>`).join('')}
    </aside>`;
  }
  function carta(x, sel){
    const { p, t } = x;
    return `<div class="mn-pc ${sel ? 'sel' : ''}" data-mn-sel="${H(p.id)}" data-mn-t="${t.id}" tabindex="0">
      <div class="mn-top" style="background:${fundoClube(t)}"><div class="mn-ovr">${p.ovr}<small>FORÇA</small></div>
        <div class="mn-nm"><b>${estrela(p, t)}${H(p.name)}</b><span>${tagPos(p)} ${H(t.short || t.name)} · ${p.age} anos</span></div>
        <span class="mn-esc" title="${H(t.name)}">${typeof crest === 'function' ? crest(t, 34) : ''}${ehFav(p.id, t.id) ? '<i class="mn-fv" title="Na sua lista de alvos">🎯</i>' : ''}</span></div>
      ${(() => { const av = window.FOOTVR_AVENDA && window.FOOTVR_AVENDA(p.id); return av ? `<div class="mn-av">🏷️ À VENDA · pedem ~${din(Math.round(val(p) * (100 - av.desc) / 100 / 10) * 10)} <i>−${av.desc}%</i></div>` : ''; })()}
      <div class="mn-body"><div class="mn-row"><div><small>Valor</small><b>${din(val(p))}</b></div><div><small>Salário</small><b>${din(p.sal)}</b></div><div><small>Contrato</small><b>${p.anos || 0} ano${p.anos === 1 ? '' : 's'}</b></div></div>
        <div class="mn-ft"><span class="mn-sit">${H(situ(t, p))}</span>${forma(p)}<button type="button" class="mn-btn neg" data-acao="neg" data-v="${H(p.id)}" data-t="${t.id}">Negociar ▶</button></div></div>
    </div>`;
  }
  function linha(x, sel){
    const { p, t } = x;
    return `<tr class="${sel ? 'sel' : ''}" data-mn-sel="${H(p.id)}" data-mn-t="${t.id}"><td><div class="mn-ln">${typeof camisa === 'function' ? camisa(t, p.num, 30) : ''}<div><b>${estrela(p, t)}${H(p.name)}</b><small>${H(t.short || t.name)} · ${p.age} anos · ${H(situ(t, p))}</small></div></div></td>
      <td>${tagPos(p)}</td><td class="c"><span class="mn-ov">${p.ovr}</span></td><td>${forma(p)}</td><td class="r"><b>${din(val(p))}</b></td><td class="r">${din(p.sal)}</td>
      <td class="r"><button type="button" class="mn-btn neg" data-acao="neg" data-v="${H(p.id)}" data-t="${t.id}">Negociar</button></td></tr>`;
  }
  // selo grande com a estrela do jogador (a mesma da carta), no canto da ficha
  const ESTRELAS = { vermelha: ['#EF4444', 'Craque mundial'], amarela: ['#FACC15', 'Craque'], azul: ['#38BDF8', 'Em ascensão'] };
  function seloEstrela(p, t){
    let tp = null; try { tp = typeof tipoEstrela === 'function' ? tipoEstrela(p, t) : null; } catch (e) {}
    const e = ESTRELAS[tp]; if (!e) return '';
    return `<span class="mn-selo" title="${e[1]}">${estrela(p, t)}<small>${e[1]}</small></span>`;   // a mesma estrela da carta (mesma cor e brilho), só maior
  }
  function ficha(x){
    if (!x) return `<div class="mn-card mn-vazio">Clique num jogador para ver a ficha completa.</div>`;
    const { p, t } = x, tit = titularDe(p), ch = chance(p, t), fav = ehFav(p.id, t.id);
    const tags = typeof perfilTags === 'function' ? perfilTags(p) : [];
    const dif = tit ? p.ovr - tit.ovr : null;
    return `<div class="mn-det">
      <div class="mn-dtop" style="background:${fundoClube(t)}"><div class="mn-dovr">${p.ovr}</div>
        <div class="mn-dnm"><b>${H(p.name)}</b><span>${H(p.pd || p.pos)} · ${p.age} anos · ${H(t.name)}</span>
          <div>${tags.map(([n, d]) => `<em title="${H(d)}">${H(n)}</em>`).join('')}${p.pot ? `<em>Potencial ${p.pot}</em>` : ''}</div></div>
        <span class="mn-esc grande" title="${H(t.name)}">${typeof crest === 'function' ? crest(t, 46) : ''}</span>
        ${seloEstrela(p, t)}</div>
      <div class="mn-dbody">
        ${p.at ? ATR.map(([k, n]) => { const v = Math.round(p.at[k] || 0); return `<div class="mn-at"><span>${n}</span><span class="b"><i style="width:${v}%;background:${corAtr(v)}"></i></span><b>${v}</b></div>`; }).join('') : ''}
        ${tit ? `<div class="mn-cmp"><div><small>Seu melhor ${H(p.pd || p.pos)}</small><b>${H(tit.name)} · ${tit.ovr}</b></div><span class="${dif > 0 ? 'up' : dif < 0 ? 'dn' : ''}">${dif > 0 ? '+' : ''}${dif}</span><div><small>${H(p.name.split(' ').slice(-1)[0])}</small><b>${p.ovr}</b></div></div>` : `<div class="mn-cmp"><div><small>Você não tem ninguém nessa posição</small><b>Ele seria titular</b></div></div>`}
        <div class="mn-tri"><div><small>Valor</small><b>${din(val(p))}</b></div><div><small>Salário</small><b>${din(p.sal)}</b></div><div><small>Contrato</small><b>${p.anos || 0} ano${p.anos === 1 ? '' : 's'}</b></div></div>
        ${(() => { const av = window.FOOTVR_AVENDA && window.FOOTVR_AVENDA(p.id); return av ? `<div class="mn-ch av">🏷️ O ${H(t.name)} colocou ${H(p.name.split(' ')[0])} à venda: aceita negociar por ~${din(Math.round(val(p) * (100 - av.desc) / 100 / 10) * 10)} (${av.desc}% abaixo do valor).</div>` : ''; })()}
        ${ch ? `<div class="mn-ch ${ch[2]}">${H(ch[1])}</div>` : ''}
        <div class="mn-acts">
          <button type="button" class="mn-btn" data-acao="sondar" data-v="${H(p.id)}" data-t="${t.id}">Sondar</button>
          <button type="button" class="mn-btn" data-acao="neg-emp" data-v="${H(p.id)}" data-t="${t.id}">Empréstimo</button>
          <button type="button" class="mn-btn" data-acao="comparar-jog" data-pid="${H(p.id)}" data-tid="${t.id}">Comparar</button>
          <button type="button" class="mn-btn" data-acao="ver-jog" data-v="${H(p.id)}" data-t="${t.id}">Ver ficha</button>
          <button type="button" class="mn-btn mn-alvo ${fav ? 'on' : ''}" data-mn-fav="${H(p.id)}" data-mn-t="${t.id}" title="${fav ? 'Tirar da lista de alvos' : 'Pôr na lista de alvos'}">🎯 ${fav ? 'Alvo ✓' : 'Alvo'}</button>
          <button type="button" class="mn-btn neg big" data-acao="neg" data-v="${H(p.id)}" data-t="${t.id}">Negociar ▶</button>
        </div>
      </div></div>`;
  }
  function travadas(){
    const ids = Object.keys(S.negoc || {}).filter(k => S.negoc[k] && S.negoc[k].bloq);
    const itens = ids.map(id => achar(id)).filter(Boolean).slice(0, 5);
    return `<div class="mn-card"><h4>Negociações</h4>
      ${itens.length ? itens.map(({ p, t }) => `<div class="mn-it">${tagPos(p)}<div><b>${H(p.name)}</b><small>${H(t.name)}</small></div><span class="mn-st no">Conversa encerrada até a próxima rodada</span></div>`).join('')
        : '<p class="mn-dica">Nenhuma conversa travada. Clique em <b>Negociar</b> numa carta para começar: primeiro você acerta com o clube, depois convence o jogador.</p>'}
    </div>`;
  }
  function alvos(){
    const l = favs().map(f => achar(f.pid, f.tid)).filter(Boolean);
    return `<div class="mn-card mn-alvos"><h4>Sua lista de alvos 🎯 <small>${l.length}</small></h4>
      ${l.length ? `<div class="mn-mini">${l.slice(0, 8).map(({ p, t }) => `<button type="button" data-mn-sel="${H(p.id)}" data-mn-t="${t.id}"><b>${H(p.name)}</b><small>${H(t.short || t.name)} · ${p.ovr} · ${din(val(p))}</small></button>`).join('')}</div>`
        : '<p class="mn-dica">Abra a ficha de um jogador e toque em 🎯 Alvo para guardá-lo aqui.</p>'}</div>`;
  }
  function abaJogadores(){
    const l = lista(), POR = (ui.mnPor === 0 ? Math.max(1, l.length) : (ui.mnPor || 24)), n = Math.max(1, Math.ceil(l.length / POR));
    const pg = Math.min(ui.mnPag || 0, n - 1); ui.mnPag = pg;
    const vis = l.slice(pg * POR, pg * POR + POR);
    let sel = ui.mnSel ? achar(ui.mnSel.pid, ui.mnSel.tid) : null;
    if (sel && sel.t.id === S.user) sel = null;
    if (!sel && vis[0]) sel = vis[0];
    const ehSel = x => sel && String(x.p.id) === String(sel.p.id);
    const vista = ui.mnVista || 'cartas';
    const ord = ui.mercOrd || 'ovr';
    const porSel = `<label class="mn-por">Mostrar <select data-mn-por>${[[24, "24"], [50, "50"], [100, "100"], [200, "200"], [300, "300"], [0, "Todos"]].map(([v, t]) => `<option value="${v}" ${(ui.mnPor === undefined ? 24 : ui.mnPor) === v ? "selected" : ""}>${t}</option>`).join("")}</select> de ${l.length}</label>`;
    const pags = `<div class="mn-pags">${n > 1 ? `${pg > 0 ? `<button type="button" data-mn-pag="${pg - 1}">‹ Anterior</button>` : ''}<span>Página ${pg + 1} de ${n}</span>${pg < n - 1 ? `<button type="button" data-mn-pag="${pg + 1}">Próxima ›</button>` : ''}` : ""}${porSel}</div>`;
    return `<div class="mn-lay">
      ${filtros()}
      <section class="mn-meio">
        <div class="mn-bar"><b>${l.length} jogador${l.length === 1 ? '' : 'es'}</b>
          <span class="mn-ord"><span>Ordenar</span>${[['ovr', 'Força'], ['valor', 'Preço'], ['idade', 'Idade'], ['salario', 'Salário'], ['nome', 'Nome']].map(([v, t]) => chip('data-mn-ord', v, ord, t)).join('')}
          <button type="button" class="mn-chip mn-dir" data-mn-dir="1" title="Inverter a ordem">${dirTxt(ord, ui.mnInv)}</button>
          <span class="mn-vw"><button type="button" data-mn-vista="cartas" class="${vista === 'cartas' ? 'on' : ''}">▦ Cartas</button><button type="button" data-mn-vista="lista" class="${vista === 'lista' ? 'on' : ''}">☰ Lista</button></span></span></div>
        ${!vis.length ? '<div class="mn-card mn-vazio">Nenhum jogador com esses filtros.</div>'
          : vista === 'lista' ? `<div class="mn-tbw"><table class="mn-tb"><thead><tr><th>Jogador</th><th>Pos.</th><th class="c">Força</th><th>Forma</th><th class="r">Valor</th><th class="r">Salário</th><th></th></tr></thead><tbody>${vis.map(x => linha(x, ehSel(x))).join('')}</tbody></table></div>`
          : `<div class="mn-grid">${vis.map(x => carta(x, ehSel(x))).join('')}</div>`}
        ${pags}
        ${alvos()}
      </section>
      <aside class="mn-dir">${ficha(sel)}${travadas()}</aside>
    </div>`;
  }

  /* ---------- montagem ---------- */
  const _tm = telaMercado;
  telaMercado = function(){
    try { if ((ui.mercado || 'clubes') === 'scout' && window.FOOTVR_SCOUT_HTML && S && S.teams) return `<div class="mn">${topo()}${window.FOOTVR_SCOUT_HTML()}</div>`; } catch (e) { try { console.warn('scout', e); } catch (x) {} }
    let html = _tm.apply(this, arguments);
    try {
      if (typeof html !== 'string' || !S || !S.teams) return html;
      const aba = ui.mercado || 'clubes';
      if (aba === 'clubes') return `<div class="mn">${topo()}${abaJogadores()}</div>`;
      return `<div class="mn">${topo()}<div class="mn-orig">${html}</div></div>`;
    } catch (e) { try { console.warn('mercado-novo', e); } catch (x) {} return html; }
  };

  /* ---------- cliques ---------- */
  function rerender(){ const y = window.scrollY; render(); requestAnimationFrame(() => window.scrollTo(0, y)); setTimeout(() => window.scrollTo(0, y), 30); }
  document.addEventListener('click', ev => {
    if (typeof tela === 'undefined' || tela !== 'mercado' || !ev.target.closest) return;
    if (ev.target.closest('[data-acao]')) return;          // botões do jogo seguem o caminho normal
    // (caixinha "Mostrar" tratada no listener de change abaixo)
    const el = ev.target.closest('[data-mn-pos],[data-mn-idade],[data-mn-preco],[data-mn-so],[data-mn-ord],[data-mn-dir],[data-mn-vista],[data-mn-pag],[data-mn-fav],[data-mn-sel]');
    if (!el) return;
    const d = el.dataset;
    if (d.mnPos !== undefined) { ui.filtroPos = d.mnPos; ui.mnPag = 0; ui.mercPag = 0; }
    else if (d.mnIdade) { ui.mnIdade = d.mnIdade; ui.mnPag = 0; }
    else if (d.mnPreco) { ui.mnPreco = d.mnPreco; ui.mnPag = 0; }
    else if (d.mnSo) { ui.mnSo = Object.assign({}, ui.mnSo); ui.mnSo[d.mnSo] = !ui.mnSo[d.mnSo]; ui.mnPag = 0; }
    else if (d.mnOrd) { if (ui.mercOrd === d.mnOrd) ui.mnInv = !ui.mnInv; else { ui.mercOrd = d.mnOrd; ui.mnInv = false; } ui.mnPag = 0; }
    else if (d.mnDir) { ui.mnInv = !ui.mnInv; ui.mnPag = 0; }
    else if (d.mnVista) { ui.mnVista = d.mnVista; }
    else if (d.mnPag !== undefined) { ui.mnPag = +d.mnPag; render(); const a = document.querySelector('.mn-meio'); if (a) a.scrollIntoView({ block: 'start' }); window.scrollBy(0, -80); return; }
    else if (d.mnFav) { if (typeof toggleFavoritoMercado === 'function') { const ach = achar(d.mnFav, +d.mnT); toggleFavoritoMercado(ach ? ach.p.id : d.mnFav, +d.mnT); } }
    else if (d.mnSel) {
      ui.mnSel = { pid: d.mnSel, tid: +d.mnT };
      // Ao clicar na seta/linha ou no mesmo jogador, abre o pop-up completo com a ficha do jogador
      const ehSeta = !!(ev.target.closest && (ev.target.closest('.mn-seta') || ev.target.closest('td:last-child') || ev.target.textContent.trim() === '›' || ev.target.textContent.trim() === '→'));
      if (ehSeta || el.tagName === 'TR') {
        const ach = achar(d.mnSel, +d.mnT);
        if (ach && typeof renderModal === 'function') {
          ui.jogador = { pid: ach.p.id, tid: ach.t.id };
          renderModal();
          return;
        }
      }
    }
    rerender();
  });
  // a liga também volta para a primeira página
  document.addEventListener('click', ev => { const b = ev.target.closest && ev.target.closest('[data-acao="merc-liga"]'); if (b) ui.mnPag = 0; }, true);
  // busca rápida com indicador "⏳ Carregando..." e sem conflito com app.js
  let tBusca = null;
  function executarBuscaMerc(valTxt) {
    const st = document.getElementById('mn-busca-status');
    if (st) st.style.display = 'block';
    requestAnimationFrame(() => {
      ui.mercBusca = valTxt; ui.mnPag = 0; ui.mercPag = 0; rerender();
      const n = document.querySelector('.mn-busca');
      if (n) { n.focus(); try { n.setSelectionRange(n.value.length, n.value.length); } catch (e) {} }
    });
  }
  document.addEventListener('input', ev => {
    const i = ev.target; if (!i || !i.classList || !i.classList.contains('mn-busca')) return;
    ev.stopImmediatePropagation();
    const st = document.getElementById('mn-busca-status');
    if (st) st.style.display = 'block';
    clearTimeout(tBusca);
    tBusca = setTimeout(() => executarBuscaMerc(i.value), 220);
  }, true);
  document.addEventListener('keydown', ev => {
    const i = ev.target; if (!i || !i.classList || !i.classList.contains('mn-busca')) return;
    if (ev.key === 'Enter') { ev.preventDefault(); clearTimeout(tBusca); executarBuscaMerc(i.value); }
  }, true);
  document.addEventListener('click', ev => {
    const b = ev.target.closest && ev.target.closest('[data-mn-limpar]');
    if (!b) return;
    clearTimeout(tBusca);
    executarBuscaMerc('');
  }, true);

  /* ---------- estilo ---------- */
  const css = document.createElement('style');
  css.textContent = `
  .mn{display:flex;flex-direction:column;gap:14px}
  .v32-main:has(.mn) > .v32-pg{display:none !important}
  .mn-hero{border-radius:20px;color:#fff;padding:20px 24px;display:flex;align-items:center;gap:14px;flex-wrap:wrap;
    background:radial-gradient(700px 260px at 0% 30%,rgba(22,163,74,.35),transparent 70%),linear-gradient(120deg,#0B1220,#111827 60%,#0B0F19)}
  .mn-hero.fechada{background:radial-gradient(700px 260px at 0% 30%,rgba(220,38,38,.3),transparent 70%),linear-gradient(120deg,#0B1220,#111827 60%,#0B0F19)}
  .mn-hl{flex:1;min-width:260px}.mn-hl small{color:#A7F3D0;font-weight:800;letter-spacing:.1em;font-size:.72rem}.mn-hero.fechada .mn-hl small{color:#FECACA}
  .mn-hl h1{font:900 1.9rem var(--fonte,Inter,sans-serif);letter-spacing:-.02em;margin:2px 0;color:#fff}
  .mn-hl div{color:#CBD5E1;font-weight:600;font-size:.92rem}.mn-hl b{color:#fff}
  .mn-kp{background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.12);border-radius:14px;padding:10px 16px;min-width:165px}
  .mn-kp span{display:block;color:#CBD5E1;font-size:.7rem;font-weight:800;letter-spacing:.06em;text-transform:uppercase}
  .mn-kp b{display:block;font-size:1.2rem;color:#fff}.mn-kp small{display:block;color:#CBD5E1;font-size:.74rem;font-weight:600}
  .mn-kp i{display:block;height:6px;background:rgba(255,255,255,.15);border-radius:9px;margin-top:6px;overflow:hidden}.mn-kp i em{display:block;height:100%;background:#22C55E}
  .mn-tabs{display:flex;gap:6px;flex-wrap:wrap;background:#fff;border:1px solid #E5E7EB;border-radius:16px;padding:6px}
  .mn-tabs button{border:0;background:transparent;padding:10px 16px;border-radius:11px;font:800 .9rem var(--fonte,Inter,sans-serif);color:#475569;cursor:pointer;display:flex;gap:6px;align-items:center}
  .mn-tabs button:hover{background:#F1F5F9;color:#0F172A}.mn-tabs button.on{background:#0F172A !important;color:#fff !important}
  .mn-tabs i{font-style:normal;background:#BE123C;color:#fff;border-radius:999px;font-size:.7rem;padding:1px 7px}
  .mn .mn-orig .v32-mercado > .card > h2:first-child,.mn .mn-orig .v32-mercado > .card > .janela,.mn .mn-orig .v32-mercado .janela,.mn-orig > section.card > h2:first-child,.mn-orig .janela,.mn-orig .acoes:has(.seg [data-acao="merc"]),.mn-orig .acoes:has(> .seg > [data-acao="merc"]){display:none !important}
  .mn-orig > section.card{margin-top:0}
  .mn-lay{display:grid;grid-template-columns:250px minmax(0,1fr) 400px;gap:16px;align-items:start}
  .mn-card{background:#fff;border:1px solid #E5E7EB;border-radius:18px;padding:16px}
  .mn-card h4{margin:0 0 10px;font:900 .8rem var(--fonte,Inter,sans-serif);letter-spacing:.05em;text-transform:uppercase;color:#334155;display:flex;justify-content:space-between}
  .mn-card h4 small{color:#64748B}
  .mn-filt label{display:block;color:#1E293B;font-weight:800;font-size:.8rem;margin:14px 0 6px}
  .mn-busca{width:100%;border:1px solid #CBD5E1;border-radius:10px;padding:10px 12px;font-size:.92rem;color:#0F172A;background:#fff}
  .mn-chip{display:inline-flex;align-items:center;gap:5px;border:1px solid #E2E8F0;background:#fff;border-radius:999px;padding:6px 11px;font:700 .8rem var(--fonte,Inter,sans-serif);color:#334155;margin:0 5px 6px 0;cursor:pointer}
  .mn-chip:hover{border-color:#94A3B8}.mn-chip.on{background:#0F172A !important;color:#fff !important;border-color:#0F172A}
  .mn-ligas{max-height:230px;overflow:auto;padding-right:4px}
  .mn-need{display:flex;justify-content:space-between;align-items:center;width:100%;border:0;border-bottom:1px solid #F1F5F9;background:none;padding:8px 0;cursor:pointer;font:700 .84rem var(--fonte,Inter,sans-serif);color:#0F172A;text-align:left}
  .mn-need span{font-size:.72rem;font-weight:800;border-radius:999px;padding:3px 9px}.mn-need .r{background:#FEE2E2;color:#991B1B}.mn-need .a{background:#FEF3C7;color:#92400E}
  .mn-bar{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:10px}.mn-bar > b{font-size:1rem;color:#0F172A}
  .mn-ord{display:flex;align-items:center;gap:6px;flex-wrap:wrap}.mn-ord > span:first-child{color:#475569;font-weight:700;font-size:.82rem}.mn-ord .mn-chip{margin:0}.mn-dir{background:#EEF2FF !important;border-color:#C7D2FE !important;color:#1E3A8A !important;font-weight:800 !important}
  .mn-vw{display:inline-flex;background:#fff;border:1px solid #E2E8F0;border-radius:11px;padding:3px;margin-left:6px}
  .mn-vw button{border:0;background:none;padding:6px 12px;border-radius:8px;font:800 .8rem var(--fonte,Inter,sans-serif);color:#475569;cursor:pointer}.mn-vw button.on{background:#0F172A;color:#fff}
  .mn-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:12px}
  .mn-pc{border-radius:16px;overflow:hidden;background:#fff;border:1px solid #E5E7EB;box-shadow:0 6px 16px rgba(15,23,42,.05);cursor:pointer;transition:transform .12s, box-shadow .12s}
  .mn-pc:hover{transform:translateY(-2px);box-shadow:0 12px 24px rgba(15,23,42,.1)}
  .mn-pc.sel{outline:3px solid #E11D48;outline-offset:1px}
  .mn-top{padding:12px 14px;color:#fff;display:flex;gap:10px;align-items:center;position:relative;min-height:76px}
  .mn-ovr{font:900 1.9rem "Arial Black",sans-serif;line-height:1;color:#fff}.mn-ovr small{display:block;font:800 .6rem sans-serif;letter-spacing:.08em;opacity:.85}
  .mn-nm{min-width:0}.mn-nm b{display:block;font-size:1rem;color:#fff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .mn-nm span{font-size:.78rem;color:#E2E8F0;font-weight:600;display:flex;align-items:center;gap:5px;flex-wrap:wrap}
  .mn-esc{margin-left:auto;flex:none;width:46px;height:46px;border-radius:50%;background:rgba(255,255,255,.92);display:grid;place-items:center;position:relative;box-shadow:0 4px 12px rgba(0,0,0,.25)}
  .mn-esc img,.mn-esc svg{max-width:34px;max-height:34px}
  .mn-esc.grande{width:58px;height:58px;margin-left:0}.mn-esc.grande img,.mn-esc.grande svg{max-width:44px;max-height:44px}
  .mn-fv{position:absolute;right:-4px;bottom:-4px;font-size:.7rem;font-style:normal;background:#0F172A;border-radius:50%;width:20px;height:20px;display:grid;place-items:center}
  .mn-av{background:#FEF3C7;color:#92400E;font:800 .72rem var(--fonte,Inter,sans-serif);padding:5px 12px;border-bottom:1px solid #FDE68A}.mn-av i{font-style:normal;background:#B45309;color:#fff;border-radius:999px;padding:1px 6px;margin-left:4px}
  .mn-ch.av{background:#FFFBEB;border-color:#FDE68A;color:#92400E}
  .mn-body{padding:10px 12px}
  .mn-row{display:grid;grid-template-columns:1.2fr 1fr .8fr;gap:6px;margin-bottom:8px}
  .mn-row div{background:#F8FAFC;border-radius:9px;padding:6px 8px;min-width:0}.mn-row small{display:block;color:#475569;font-size:.68rem;font-weight:700}.mn-row b{font-size:.84rem;color:#0F172A;white-space:nowrap}
  .mn-ft{display:flex;align-items:center;gap:8px}.mn-sit{font-size:.72rem;font-weight:800;color:#166534;background:#DCFCE7;border-radius:999px;padding:3px 8px}
  .mn-forma{display:inline-flex;gap:3px;align-items:flex-end;height:20px}.mn-forma i{width:5px;border-radius:2px}.mn-sem{font-size:.72rem;color:#64748B;font-weight:600}
  .mn-btn{border:1px solid #CBD5E1;background:#fff;border-radius:10px;padding:8px 12px;font:800 .8rem var(--fonte,Inter,sans-serif);color:#0F172A;cursor:pointer}
  .mn-btn:hover{border-color:#64748B}.mn-btn.neg{background:#16A34A !important;border-color:#16A34A !important;color:#fff !important}.mn-btn.neg:hover{background:#15803D !important;border-color:#15803D !important}.mn-ft .mn-btn{margin-left:auto}
  .mn-tb{width:100%;border-collapse:separate;border-spacing:0 6px}
  .mn-tb th{text-align:left;color:#475569;font-size:.72rem;letter-spacing:.06em;padding:4px 10px;text-transform:uppercase}
  .mn-tb td{background:#fff;padding:9px 10px;border-top:1px solid #EEF1F5;border-bottom:1px solid #EEF1F5;font-weight:600;color:#0F172A;cursor:pointer}
  .mn-tb td:first-child{border-left:1px solid #EEF1F5;border-radius:12px 0 0 12px}.mn-tb td:last-child{border-right:1px solid #EEF1F5;border-radius:0 12px 12px 0}
  .mn-tb tr.sel td{background:#FFF1F2;border-color:#FDA4AF}.mn-tb .c{text-align:center}.mn-tb .r{text-align:right}
  .mn-tb td:not(:first-child){white-space:nowrap}.mn-tbw{overflow-x:auto}.mn-tb .pos2{display:none}.mn-tb .mn-sem{font-size:0}.mn-tb .mn-sem::after{content:"—";font-size:.85rem}.mn-tb td{padding:9px 8px}
  .mn-ln{display:flex;gap:10px;align-items:center}.mn-ln b{display:block}.mn-ln small{color:#64748B;font-size:.76rem}
  .mn-ov{background:#FDE68A;color:#713F12;font-weight:900;border-radius:8px;padding:3px 8px}
  .mn-pags{display:flex;justify-content:center;align-items:center;gap:12px;margin:14px 0}.mn-pags span{color:#334155;font-weight:700}
  .mn-pags button{border:1px solid #CBD5E1;background:#fff;border-radius:10px;padding:8px 14px;font-weight:800;cursor:pointer;color:#0F172A}
  .mn-alvos{margin-top:14px}.mn-mini{display:grid;grid-template-columns:repeat(auto-fill,minmax(170px,1fr));gap:8px}
  .mn-mini button{border:1px solid #E5E7EB;border-radius:12px;padding:8px 10px;background:#fff;text-align:left;cursor:pointer}.mn-mini b{display:block;font-size:.84rem;color:#0F172A}.mn-mini small{font-size:.74rem;color:#475569;font-weight:700}
  .mn-dica{color:#475569;font-weight:600;font-size:.86rem;line-height:1.45}
  .mn-dir{display:flex;flex-direction:column;gap:14px;position:sticky;top:76px}
  .mn-det{background:#fff;border:1px solid #E5E7EB;border-radius:20px;overflow:hidden}
  .mn-dtop{padding:16px 18px;color:#fff;display:flex;gap:14px;align-items:center}
  .mn-dovr{font:900 2.7rem "Arial Black",sans-serif;line-height:1;color:#fff}
  .mn-dnm{flex:1;min-width:0}.mn-dnm b{display:block;font-size:1.2rem;color:#fff}.mn-dnm span{color:#E2E8F0;font-weight:700;font-size:.84rem}
  .mn-dnm em{display:inline-block;font-style:normal;background:rgba(255,255,255,.16);color:#fff;border-radius:999px;font-size:.72rem;font-weight:700;padding:3px 9px;margin:6px 4px 0 0}
    .mn-selo{flex:none;width:64px;min-height:58px;border-radius:12px;background:rgba(15,23,42,.72);border:1px solid rgba(255,255,255,.25);display:flex;flex-direction:column;align-items:center;justify-content:center;padding:4px;text-align:center}.mn-selo .estrela-jog{font-size:2rem !important;margin:0 !important;width:auto !important;height:auto !important}.mn-selo small{color:#fff;font:800 .6rem var(--fonte,Inter,sans-serif);line-height:1.1;margin-top:2px}
  .mn-star{border:1px solid rgba(255,255,255,.25);background:rgba(255,255,255,.12);color:#fff;border-radius:12px;width:54px;height:54px;cursor:pointer;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;flex:none}.mn-star span{font-size:1.2rem;line-height:1}.mn-star small{font:800 .66rem var(--fonte,Inter,sans-serif)}.mn-star.on{background:#16A34A;border-color:#16A34A}
  .mn-dbody{padding:14px 16px}
  .mn-at{display:grid;grid-template-columns:86px 1fr 30px;gap:8px;align-items:center;margin:6px 0;font-weight:700;font-size:.82rem;color:#1E293B}
  .mn-at .b{height:8px;background:#E2E8F0;border-radius:9px;overflow:hidden}.mn-at .b i{display:block;height:100%}.mn-at b{text-align:right}
  .mn-cmp{display:flex;justify-content:space-around;gap:8px;align-items:center;background:#F8FAFC;border-radius:14px;padding:10px;margin:12px 0;text-align:center}
  .mn-cmp small{display:block;color:#475569;font-size:.72rem;font-weight:700}.mn-cmp b{font-size:1rem;color:#0F172A}
  .mn-cmp > span{font:900 1.1rem sans-serif;color:#475569}.mn-cmp > span.up{color:#16A34A}.mn-cmp > span.dn{color:#DC2626}
  .mn-tri{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-bottom:10px}
  .mn-tri div{background:#F8FAFC;border-radius:12px;padding:8px 10px}.mn-tri small{display:block;color:#475569;font-weight:800;font-size:.68rem;text-transform:uppercase}.mn-tri b{font-size:.92rem;color:#0F172A}
  .mn-ch{border-radius:12px;padding:9px 12px;font-weight:700;font-size:.84rem;margin-bottom:10px;border:1px solid}
  .mn-ch.ok{background:#F0FDF4;border-color:#BBF7D0;color:#166534}.mn-ch.med{background:#FFFBEB;border-color:#FDE68A;color:#92400E}.mn-ch.bx{background:#FFF7ED;border-color:#FED7AA;color:#9A3412}.mn-ch.no{background:#FEF2F2;border-color:#FECACA;color:#991B1B}
  .mn-acts{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}.mn-alvo.on{background:#16A34A !important;border-color:#16A34A !important;color:#fff !important}.mn-acts .big{grid-column:1/-1;padding:11px;font-size:.92rem}
  .mn-it{display:flex;gap:10px;align-items:center;padding:8px 0;border-bottom:1px solid #F1F5F9}.mn-it b{display:block;font-size:.86rem;color:#0F172A}.mn-it small{color:#475569;font-size:.76rem;font-weight:600}
  .mn-st{margin-left:auto;font-size:.7rem;font-weight:800;border-radius:999px;padding:3px 9px;text-align:right}.mn-st.no{background:#FEE2E2;color:#991B1B}
  .mn-vazio{color:#475569;font-weight:700;text-align:center;padding:30px 16px}
  @media (max-width:1400px){ .mn-lay{grid-template-columns:230px minmax(0,1fr)} .mn-dir{grid-column:1/-1;position:static;display:grid;grid-template-columns:1fr 1fr} }
  @media (max-width:860px){ .mn-lay{grid-template-columns:1fr} .mn-dir{grid-template-columns:1fr} .mn-kp{flex:1;min-width:140px} .mn-acts{grid-template-columns:1fr 1fr} }
  `;
  document.head.appendChild(css);
})();

/* v3.78: caixinha "Mostrar 24/50/100/200/300/Todos" nas Transferências */
(function () {
  document.addEventListener('change', ev => {
    const s = ev.target.closest && ev.target.closest('[data-mn-por]'); if (!s) return;
    ui.mnPor = +s.value; ui.mnPag = 0; render();
  }, true);
  const css = document.createElement('style');
  css.textContent = '.mn-pags{display:flex;align-items:center;justify-content:center;gap:12px;flex-wrap:wrap}.mn-por{display:inline-flex;align-items:center;gap:8px;font:700 13px sans-serif;color:#334155;margin-left:8px}.mn-por select{font:800 13px sans-serif;color:#0F172A;border:1.5px solid #CBD5E1;border-radius:10px;padding:6px 10px;background:#fff;cursor:pointer}';
  document.head.appendChild(css);
})();
