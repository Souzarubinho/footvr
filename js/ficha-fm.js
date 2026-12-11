/* =====================================================================
   FootVR · v4.6 · FICHA DO JOGADOR ESTILO FOOTBALL MANAGER (aprovada no protótipo)
   - atributos no padrão FIFA de 1 a 99 (Ritmo, Finalização, Passes, Condução, Defesa, Físico), derivados dos 6 atributos
     que o motor usa (Ritmo, Finalização, Passe, Drible, Defesa, Físico) + uma variação fixa por jogador.
     O motor da partida não muda: a ficha só fica mais detalhada.
   - Os atributos-chave da posição ficam marcados; setas mostram o que mudou desde o mês anterior.
   - Faixa de números (overall, potencial, moral, valor), hexágono dos 6 atributos e mapa de posições.
   - Treino especial realista: um atributo sobe 1 ou 2 (na escala 1–20) por ciclo de 40 dias;
     o ganho depende de idade, distância do potencial, profissionalismo, moral e CT.
   - Relatório do preparador com pontos fortes e fracos.
   ===================================================================== */
(function(){
  'use strict';
  if (typeof fichaJogador !== 'function') return;
  const E = s => (typeof esc === 'function' ? esc(s) : String(s == null ? '' : s));
  const C = (v, a, b) => Math.max(a, Math.min(b, v));
  const hs = s => { let h = 0; String(s).split('').forEach(c => { h = (h * 31 + c.charCodeAt(0)) >>> 0; }); return h; };
  // 0–100 do jogo → 1–20 (70 ≈ 12; 77 ≈ 14; 57 ≈ 9; 90 ≈ 18)
  const v20 = (v, p, k) => C(Math.round((v - 30) / 68 * 19 + 1 + ((hs(p.id + k) % 5) - 2) * .5), 1, 20);
  const mix = (a, pesos) => Object.entries(pesos).reduce((s, [k, w]) => s + (a[k] || 50) * w, 0);

  // Atributos no padrão FIFA (1–99). Cada grupo tem o valor do motor (p.at) e subatributos que giram em torno dele:
  // a média do grupo sempre fecha com o número que o motor usa, então a partida não muda.
  const NUC = { Ritmo: 'rit', 'Finalização': 'fin', Passes: 'pas', 'Condução': 'dri', Defesa: 'def', 'Físico': 'fis' };
  const LINHA = {
    Ritmo: [['Aceleração', { rit: 1 }], ['Pique', { rit: 1 }]],
    'Finalização': [['Posicionamento', { fin: .8, pas: .2 }], ['Finalização', { fin: 1 }], ['Força do chute', { fin: .7, fis: .3 }], ['Chutes de longe', { fin: .7, pas: .3 }], ['Voleio', { fin: .8, dri: .2 }], ['Pênaltis', { fin: .8, pas: .2 }]],
    Passes: [['Visão de jogo', { pas: .8, dri: .2 }], ['Cruzamento', { pas: .7, rit: .3 }], ['Precisão nas faltas', { pas: .7, fin: .3 }], ['Passes curtos', { pas: 1 }], ['Lançamento', { pas: .9, fis: .1 }], ['Curva', { pas: .6, fin: .2, dri: .2 }]],
    'Condução': [['Agilidade', { dri: .6, rit: .4 }], ['Equilíbrio', { dri: .5, fis: .5 }], ['Reação', { dri: .6, pas: .4 }], ['Controle de bola', { dri: 1 }], ['Condução', { dri: .7, rit: .3 }], ['Compostura', { dri: .5, pas: .5 }]],
    Defesa: [['Intercept.', { def: 1 }], ['Precisão no cabeceio', { def: .6, fis: .4 }], ['Noção defensiva', { def: 1 }], ['Dividida em pé', { def: .8, fis: .2 }], ['Carrinho', { def: .9, rit: .1 }]],
    'Físico': [['Impulsão', { fis: .7, rit: .3 }], ['Fôlego', { fis: 1 }], ['Força', { fis: 1 }], ['Combatividade', { fis: .6, def: .4 }]],
  };
  const NUC_GOL = { Goleiro: null, 'Físico': 'fis' };
  const GOLEIRO = {
    Goleiro: [['Mergulho', { rit: 1 }], ['Manejo', { fin: 1 }], ['Tiro de meta', { pas: 1 }], ['Reflexos', { rit: .6, fin: .4 }], ['Velocidade', { rit: .8, fis: .2 }], ['Posicionamento', { def: 1 }]],
    'Físico': [['Impulsão', { fis: .6, def: .4 }], ['Fôlego', { fis: 1 }], ['Força', { fis: 1 }]],
  };
  const CHAVES = [
    [/^GOL/, ['Mergulho', 'Manejo', 'Reflexos', 'Posicionamento']],
    [/^ZAG/, ['Intercept.', 'Noção defensiva', 'Dividida em pé', 'Precisão no cabeceio', 'Força', 'Impulsão']],
    [/^(LD|LE|ALA|ALD|ALE)/, ['Cruzamento', 'Intercept.', 'Aceleração', 'Pique', 'Fôlego']],
    [/^VOL/, ['Intercept.', 'Noção defensiva', 'Passes curtos', 'Fôlego', 'Força']],
    [/^MC/, ['Passes curtos', 'Visão de jogo', 'Controle de bola', 'Fôlego']],
    [/^(MEI|ME|MD)/, ['Controle de bola', 'Visão de jogo', 'Passes curtos', 'Condução', 'Agilidade']],
    [/^(PE|PD|PONTA)/, ['Cruzamento', 'Condução', 'Finalização', 'Aceleração', 'Pique', 'Agilidade']],
    [/^(ATA|CA|SA)/, ['Finalização', 'Posicionamento', 'Compostura', 'Força do chute', 'Aceleração']],
  ];
  function posDe(p){ try { return typeof posDet === 'function' ? posDet(p) : p.pos; } catch (e) { return p.pos; } }
  function chavesDe(p){ const d = String(posDe(p) || p.pos || ''); const c = CHAVES.find(([re]) => re.test(d)) || CHAVES.find(([re]) => re.test(p.pos || '')); return new Set(c ? c[1] : []); }

  // subatributos reais do EA FC (p.fifa.s), na ordem da ficha
  const EA_LINHA = {
    Ritmo: [['Aceleração', 'acceleration'], ['Pique', 'sprintSpeed']],
    'Finalização': [['Posicionamento', 'positioning'], ['Finalização', 'finishing'], ['Força do chute', 'shotPower'], ['Chutes de longe', 'longShots'], ['Voleio', 'volleys'], ['Pênaltis', 'penalties']],
    Passes: [['Visão de jogo', 'vision'], ['Cruzamento', 'crossing'], ['Precisão nas faltas', 'freeKickAccuracy'], ['Passes curtos', 'shortPassing'], ['Lançamento', 'longPassing'], ['Curva', 'curve']],
    'Condução': [['Agilidade', 'agility'], ['Equilíbrio', 'balance'], ['Reação', 'reactions'], ['Controle de bola', 'ballControl'], ['Condução', 'dribbling'], ['Compostura', 'composure']],
    Defesa: [['Intercept.', 'interceptions'], ['Precisão no cabeceio', 'headingAccuracy'], ['Noção defensiva', 'defensiveAwareness'], ['Dividida em pé', 'standingTackle'], ['Carrinho', 'slidingTackle']],
    'Físico': [['Impulsão', 'jumping'], ['Fôlego', 'stamina'], ['Força', 'strength'], ['Combatividade', 'aggression']],
  };
  const EA_GOL = {
    Goleiro: [['Mergulho', 'gkDiving'], ['Manejo', 'gkHandling'], ['Tiro de meta', 'gkKicking'], ['Reflexos', 'gkReflexes'], ['Velocidade', 'sprintSpeed'], ['Posicionamento', 'gkPositioning']],
    'Físico': [['Impulsão', 'jumping'], ['Fôlego', 'stamina'], ['Força', 'strength']],
  };
  function atributosEA(p){
    const e = p.fifa && p.fifa.s; if (!e) return null;
    const G = p.pos === 'GOL' ? EA_GOL : EA_LINHA, out = {};
    for (const g in G) { out[g] = G[g].map(([n, k]) => [n, C(Math.round(e[k] == null ? 50 : e[k]), 1, 99)]); }
    return out;
  }
  function atributos(p, at){
    const ea = !at ? atributosEA(p) : null;
    if (ea) { const per0 = p.per || { amb: 3, gan: 3, leal: 3 }, h0 = hs(p.id); ea.Personalidade = [['Profissionalismo', C(8 + (h0 % 9) + (per0.gan <= 2 ? 2 : 0), 1, 20)], ['Ambição', C(per0.amb * 4 - 1 + (h0 >> 4) % 3, 1, 20)], ['Lealdade', C(per0.leal * 4 - 1 + (h0 >> 7) % 3, 1, 20)]]; return ea; }
    const a = Object.assign({}, at || p.at, { ovr: p.ovr });
    const gol = p.pos === 'GOL', G = gol ? GOLEIRO : LINHA, out = {};
    Object.entries(G).forEach(([g, lst]) => {
      const nuc = gol ? (g === 'Goleiro' ? null : NUC_GOL[g]) : NUC[g];
      const amp = lst.length <= 2 ? 2 : 5, raw = lst.map(([n, w]) => mix(a, w) + (hs(p.id + n) % (amp * 2 + 1)) - amp);
      const alvo = nuc ? (a[nuc] || 50) : raw.reduce((x, y) => x + y, 0) / raw.length;
      const mediaRaw = raw.reduce((x, y) => x + y, 0) / raw.length;
      out[g] = lst.map(([n], k) => [n, C(Math.round(raw[k] + (alvo - mediaRaw)), 1, 99)]);
    });
    const per = p.per || { amb: 3, gan: 3, leal: 3 }, h = hs(p.id);
    out.Personalidade = [['Profissionalismo', C(8 + (h % 9) + (per.gan <= 2 ? 2 : 0), 1, 20)], ['Ambição', C(per.amb * 4 - 1 + (h >> 4) % 3, 1, 20)], ['Lealdade', C(per.leal * 4 - 1 + (h >> 7) % 3, 1, 20)]];
    return out;
  }
  const nucleoDe = (p, g) => { const k = p.pos === 'GOL' ? NUC_GOL[g] : NUC[g]; return k ? Math.round(p.at[k] || 0) : null; };
  const prof = p => atributos(p).Personalidade[0][1];

  // evolução registrada mês a mês (setas ▲▼)
  function mesAtual(){ try { const d = typeof dataDia === 'function' ? dataDia(S.dia) : new Date(); return d.getFullYear() * 12 + d.getMonth(); } catch (e) { return 0; } }
  function antes(p){
    const m = mesAtual();
    if (!p.fmMes || p.fmMes.m !== m) { p.fmPrev = p.fmMes ? p.fmMes.at : (p.fmPrev || null); p.fmMes = { m, at: Object.assign({}, p.at), ovr: p.ovr }; }
    if (p.fifa) return null;   // com dados do EA não há comparação mensal estimada
    return p.fmPrev ? atributos(Object.assign({}, p, { ovr: p.fmMes.ovr }), p.fmPrev) : null;
  }

  const cor = v => v >= 85 ? 'n5' : v >= 70 ? 'n4' : v >= 55 ? 'n3' : v >= 40 ? 'n2' : 'n1';

  function hexagono(p){
    const rot = p.pos === 'GOL' ? ROT_AT_GOL : ROT_AT, K = Object.keys(ROT_AT), cx = 120, cy = 112, R = 80;
    const pt = (k, r) => { const a = -Math.PI / 2 + k * Math.PI / 3; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; };
    let s = `<svg viewBox="0 0 240 228" class="ffm-hex" role="img" aria-label="Resumo dos 6 atributos">`;
    [1, .75, .5, .25].forEach(f => { s += `<polygon points="${K.map((_, k) => pt(k, R * f).join(',')).join(' ')}" fill="${f === 1 ? '#F6F7F9' : 'none'}" stroke="#E2E8F0"/>`; });
    K.forEach((_, k) => { const [x, y] = pt(k, R); s += `<line x1="${cx}" y1="${cy}" x2="${x}" y2="${y}" stroke="#E2E8F0"/>`; });
    s += `<polygon points="${K.map((k, i) => pt(i, R * C(p.at[k], 0, 100) / 100).join(',')).join(' ')}" fill="rgba(15,23,42,.14)" stroke="#0F172A" stroke-width="2.4" stroke-linejoin="round"/>`;
    K.forEach((k, i) => { const [x, y] = pt(i, R * C(p.at[k], 0, 100) / 100); s += `<circle cx="${x}" cy="${y}" r="3.4" fill="#0F172A"/>`; const [lx, ly] = pt(i, R + 18); s += `<text x="${lx}" y="${ly - 2}" text-anchor="middle" font-family="Inter Tight,system-ui" font-size="10.5" font-weight="600" fill="#64748B">${E(rot[k])}</text><text x="${lx}" y="${ly + 11}" text-anchor="middle" font-family="Barlow Condensed,Saira Condensed,sans-serif" font-size="15" font-weight="900" fill="#0F172A">${p.at[k]}</text>`; });
    return s + '</svg>';
  }
  function campinho(p){
    const P = [['GOL', 7, 50], ['ZAG', 22, 50], ['LE', 27, 15], ['LD', 27, 85], ['VOL', 40, 50], ['MC', 54, 50], ['ME', 57, 17], ['MD', 57, 83], ['MEI', 69, 50], ['PE', 78, 20], ['PD', 78, 80], ['ATA', 88, 50]];
    let pos = []; try { pos = typeof posicoesDe === 'function' ? posicoesDe(p) : [p.pos]; } catch (e) { pos = [p.pos]; }
    const nat = posDe(p);
    const nivel = x => {
      if (x === nat || (pos[0] === x)) return 3;
      if (pos.includes(x)) return 2;
      try { if (typeof fitP === 'function' && fitP(x, p) >= .88) return 1; } catch (e) {}
      return 0;
    };
    return `<div class="ffm-campo">${P.map(([n, x, y]) => `<span class="ffm-pos nv${nivel(n)}" style="left:${x}%;top:${y}%">${n}</span>`).join('')}</div>
      <div class="ffm-pleg"><span><i class="nv3"></i>Natural</span><span><i class="nv2"></i>Bom</span><span><i class="nv1"></i>Improvisa</span></div>`;
  }

  function blocoAtributos(p){
    const A = atributos(p), B = antes(p), ch = chavesDe(p);
    const ant = {}; if (B) Object.values(B).forEach(l => l.forEach(([n, v]) => { ant[n] = v; }));
    const linha = ([n, v0], p20) => { const v = v0, d = ant[n] != null ? v0 - ant[n] : 0; return `<div class="ffm-a ${ch.has(n) ? 'chave' : ''}"><span class="ffm-n">${ch.has(n) ? '<i class="ffm-dot"></i>' : ''}${E(n)}</span><span class="ffm-v ${p20 ? cor(v * 5) : cor(v)}">${v}</span><span class="ffm-d">${d ? `<em class="${d > 0 ? 'up' : 'dn'}">${d > 0 ? '▲' : '▼'}</em>` : ''}</span></div>`; };
    const ico = { Ritmo: '⚡', 'Finalização': '🎯', Passes: '🎽', 'Condução': '⚽', Defesa: '🛡', 'Físico': '💪', Goleiro: '🧤', Personalidade: '🧭' };
    const grupos = Object.keys(A).filter(g => g !== 'Personalidade');
    const col = g => { const nu = nucleoDe(p, g); return `<h4><span>${ico[g] || ''}</span>${g}${nu != null ? `<b class="ffm-nuc ${cor(nu)}">${nu}</b>` : ''}</h4>${A[g].map(x => linha(x)).join('')}`; };
    const pers = `<h4 style="margin-top:12px"><span>${ico.Personalidade}</span>Personalidade <small style="font-weight:600;opacity:.6">(1–20)</small></h4>${A.Personalidade.map(x => linha(x, true)).join('')}`;
    const cols = grupos.length >= 6 ? [col(grupos[0]) + pers, col(grupos[1]), col(grupos[2]), col(grupos[3]), col(grupos[4]), col(grupos[5])] : [col(grupos[0]), col(grupos[1]), pers];
    return `<div class="ffm-grid">
      <div class="ffm-card">
        <div class="ffm-tit">Atributos<span class="r"><i class="ffm-dot"></i> chave para ${E((typeof POS_DET !== 'undefined' && POS_DET[posDe(p)] || p.pos || '').toLowerCase())} · escala 1 a 99</span></div>
        <div class="ffm-cols">${cols.map(c => `<div class="ffm-col">${c}</div>`).join('')}</div>
        <div class="ffm-leg"><span><i class="n1"></i>1–39 fraco</span><span><i class="n2"></i>40–54</span><span><i class="n3"></i>55–69</span><span><i class="n4"></i>70–84 bom</span><span><i class="n5"></i>85–99 craque</span><span><em class="up">▲</em><em class="dn">▼</em> mudou desde o mês passado</span></div>
      </div>
      <div class="ffm-lado">
        <div class="ffm-card"><div class="ffm-tit">Resumo</div>${hexagono(p)}<p class="ffm-mudo" style="text-align:center;margin:2px 0 0">Os 6 números que o motor da partida usa</p></div>
        <div class="ffm-card"><div class="ffm-tit">Posições</div>${campinho(p)}</div>
      </div>
    </div>`;
  }

  function faixaKpi(p){
    const pot = p.pot && p.pot > p.ovr ? `${Math.max(p.ovr, p.pot - 2)}–${p.pot + 3}` : String(p.ovr);
    const val = typeof valor === 'function' && typeof dinheiro === 'function' ? dinheiro(valor(p)) : '';
    return `<div class="ffm-kpi"><div class="ovr"><b>${p.ovr}</b><span>Overall</span></div><div><b class="g">${pot}</b><span>Potencial</span></div><div><b class="${p.morale >= 55 ? 'g' : p.morale >= 35 ? 'a' : 'r'}">${p.morale}</b><span>Moral</span></div><div><b>${val}</b><span>Valor</span></div></div>`;
  }

  /* ---------- treino realista ---------- */
  function fatores(p){
    const ct = S.infra ? S.infra.ct : 2, gap = (p.pot || p.ovr) - p.ovr, pf = prof(p), cj = p.cj || (p.st && p.st.j) || 0;
    const f = [
      ['🎂', `Idade ${p.age} anos`, p.age <= 21 ? 1.3 : p.age <= 25 ? 1.1 : p.age <= 29 ? .9 : .6],
      ['📈', gap >= 8 ? 'Longe do potencial' : gap >= 3 ? 'Perto do potencial' : 'No limite do potencial', gap <= 0 ? .35 : Math.min(1.15, .55 + gap * .06)],
      ['🧭', `Profissionalismo ${pf}`, .75 + pf * .02],
      ['😃', `Moral ${p.morale}`, p.morale < 40 ? .75 : p.morale >= 75 ? 1.05 : 1],
      ['🏟', `CT nível ${ct}`, .8 + ct * .1],
    ];
    return f;
  }
  const rotFator = m => m >= 1.15 ? ['ok', 'Ajuda muito'] : m >= 1.02 ? ['ok', 'Ajuda'] : m >= .9 ? ['am', 'Neutro'] : ['bad', 'Atrapalha'];
  if (typeof ganhoPrevisto === 'function') {
    const _gp = ganhoPrevisto;
    ganhoPrevisto = function(p, alvo, dias){
      if (!p || !alvo || String(alvo).startsWith('pos:')) return _gp.apply(this, arguments);
      const mult = fatores(p).reduce((a, x) => a * x[2], 1);
      // base: ciclo antigo de 40 dias ≈ +5; ciclo de 6 meses ≈ +10 na escala 0–100 (≈ +2 ou +3 na escala 1–20)
      const pts = Math.max(1, Math.round((typeof fatorDiasTreino === 'function' ? fatorDiasTreino(dias) : (dias || 40) / 40) * 5 * mult));
      const w = (PESOS_OVR[p.pos] || {})[alvo] || 0;
      return { pts, txt: `+${pts} em ${((p.pos === 'GOL' ? ROT_AT_GOL : ROT_AT)[alvo] || '').toLowerCase()}, overall cerca de +${Math.max(0, Math.round(pts * w))}` };
    };
  }
  function painelTreino(p){
    if (!p.at) return '';
    const alvo = ui.planoAlvo && ui.planoAlvo.pid === p.id ? ui.planoAlvo.v : Object.keys(ROT_AT)[1];
    if (String(alvo).startsWith('pos:')) return '';
    const g = ganhoPrevisto(p, alvo, typeof DIAS_ATR !== 'undefined' ? DIAS_ATR : 40), w = (PESOS_OVR[p.pos] || {})[alvo] || 0;
    const nome = (p.pos === 'GOL' ? ROT_AT_GOL : ROT_AT)[alvo];
    const a0 = Math.round(p.at[alvo]), a1 = Math.min(99, a0 + g.pts), d20 = Math.max(0, a1 - a0);
    const ov1 = p.ovr + Math.round(g.pts * w);
    return `<div class="ffm-card ffm-treino">
      <div class="ffm-tit">Previsão do treino especial · cerca de 6 meses</div>
      <div class="ffm-tr">
        <div><span>${E(nome)}</span><b>${a0} <i>→</i> ${a0 + d20}</b><small>+${d20} provável (escala 1–99)</small></div>
        <div><span>Overall</span><b>${p.ovr} <i>→</i> ${ov1}</b><small>${E(nome.toLowerCase())} pesa ${Math.round(w * 100)}% para ${E(String(p.pos).toLowerCase())}</small></div>
      </div>
      <div class="ffm-fat">${fatores(p).map(([i, n, m]) => { const [c, t] = rotFator(m); return `<div><span class="i">${i}</span><span class="n">${E(n)}</span><span class="ffm-pill ${c}">${t}</span></div>`; }).join('')}</div>
      <p class="ffm-mudo" style="margin:10px 0 0">Ninguém dispara de overall só treinando: o grupo escolhido sobe poucos pontos por ciclo. O overall sobe quando os atributos <b>chave da posição</b> sobem juntos.</p>
    </div>`;
  }

  /* ---------- relatório do preparador ---------- */
  const PREP = ['Marcelo Chamusca', 'Fábio Mahseredjian', 'Paulo Paixão', 'Antônio Mello', 'Marcos Seixas'];
  function relatorio(p, meu){
    const A = atributos(p), B = antes(p), lista = Object.entries(A).filter(([g]) => g !== 'Personalidade').flatMap(([, l]) => l);
    const ord = lista.slice().sort((a, b) => b[1] - a[1]), fortes = ord.slice(0, 3), fracos = ord.slice(-3).reverse();
    let caiu = null; if (B) { const ant = {}; Object.values(B).forEach(l => l.forEach(([n, v]) => { ant[n] = v; })); caiu = lista.find(([n, v]) => ant[n] != null && v < ant[n]); }
    const pf = prof(p), pot = p.pot && p.pot > p.ovr ? `${Math.max(p.ovr, p.pot - 2)}–${p.pot + 3}` : null;
    const nome = E(String(p.name).split(' ').slice(-1)[0]);
    const txt = `${nome} ${pf >= 15 ? 'é muito disciplinado' : pf >= 10 ? 'treina direito' : 'precisa ser cobrado nos treinos'} e se destaca em <b>${E(fortes[0][0].toLowerCase())}</b>. `
      + (caiu ? `Precisa recuperar a <b>${E(caiu[0].toLowerCase())}</b>, que caiu no último mês. ` : `O ponto a melhorar é a <b>${E(fracos[0][0].toLowerCase())}</b>. `)
      + (pot ? `Com ${p.age} anos${pf >= 14 ? ' e o profissionalismo dele' : ''}, pode chegar a <b>${pot}</b>.` : p.age >= 31 ? 'Na idade dele, o foco é manter o nível.' : 'Já está perto do teto.');
    return `<div class="ffm-card">
      <div class="ffm-tit">${meu ? 'Relatório do preparador' : 'Relatório do olheiro'}</div>
      <div class="ffm-rel"><div class="av">${meu ? 'PF' : 'OL'}</div><div><b>${meu ? PREP[hs(S.user || 0) % PREP.length] : 'Departamento de análise'}</b><small>${meu ? 'Preparador físico' : 'Observação do seu olheiro'}</small></div></div>
      <p class="ffm-rel-t">“${txt}”</p>
      <div class="ffm-pf"><div><span class="ffm-pill ok">Pontos fortes</span><ul>${fortes.map(([n, v]) => `<li>${E(n)} (${v})</li>`).join('')}</ul></div><div><span class="ffm-pill bad">Pontos fracos</span><ul>${fracos.map(([n, v]) => `<li>${E(n)} (${v})</li>`).join('')}</ul></div></div>
    </div>`;
  }

  /* ---------- encaixe na ficha ---------- */
  const _fj = fichaJogador;
  fichaJogador = function(){
    const h = _fj.apply(this, arguments);
    try {
      const j = ui.jogador; if (!j || typeof h !== 'string') return h;
      const p = typeof acharJogQualquer === 'function' ? acharJogQualquer(j.pid) : null; if (!p || !p.at) return h;
      const i = h.indexOf('<!-- Atributos -->'), k = h.indexOf('O overall é a média dos atributos', i);
      if (i < 0 || k < 0) return h;
      const fim = h.indexOf('</div>', k) + 6;
      let out = h.slice(0, i) + `<div class="ffm">${faixaKpi(p)}${blocoAtributos(p)}</div>` + h.slice(fim);
      const meuJog = (j.tid !== 'base') && S.teams[j.tid] && S.teams[j.tid].id === S.user;
      const c = out.indexOf('<!-- Informações e Contrato -->');
      if (c >= 0) {
        const extra = `<div class="ffm ffm-2">${meuJog && out.includes('plano-form') ? painelTreino(p) : ''}${relatorio(p, meuJog)}</div>`;
        out = out.slice(0, c) + extra + out.slice(c);
      }
      return out;
    } catch (e) { console.error('ficha-fm', e); return h; }
  };

  const css = document.createElement('style');
  css.id = 'ficha-fm-css';
  css.textContent = `
  .ffm{display:flex;flex-direction:column;gap:14px}
  .ffm-2{display:grid;grid-template-columns:1fr 1fr;gap:14px}
  @media (max-width:760px){.ffm-2{grid-template-columns:1fr}}
  .ffm-card{background:#fff;border:1px solid var(--bd,#E2E8F0);border-radius:14px;padding:14px 16px}
  .ffm-tit{display:flex;align-items:center;gap:8px;font:800 .9rem 'Barlow Condensed','Saira Condensed',sans-serif;letter-spacing:.08em;text-transform:uppercase;color:var(--ink,#0F172A);margin:0 0 10px}
  .ffm-tit::before{content:"";width:4px;height:14px;background:var(--ink,#0F172A);border-radius:2px}
  .ffm-tit .r{margin-left:auto;font:600 .74rem var(--fonte,system-ui);letter-spacing:0;text-transform:none;color:var(--tx3,#64748B);display:flex;align-items:center;gap:5px}
  .ffm-mudo{color:var(--tx3,#64748B);font-size:.78rem}
  .ffm-kpi{display:grid;grid-template-columns:repeat(4,1fr);border:1px solid var(--bd,#E2E8F0);border-radius:14px;overflow:hidden;background:#fff}
  .ffm-kpi > div{padding:10px 12px;text-align:center;border-left:1px solid #EEF0F4;display:flex;flex-direction:column;justify-content:center}
  .ffm-kpi > div:first-child{border-left:0}
  .ffm-kpi .ovr{background:#0F172A;color:#fff}
  .ffm-kpi b{font:900 1.9rem/1 'Barlow Condensed','Saira Condensed',sans-serif}
  .ffm-kpi b.g{color:#16a34a}.ffm-kpi b.a{color:#d97706}.ffm-kpi b.r{color:#dc2626}
  .ffm-kpi div:last-child b{font-size:1.4rem}
  .ffm-kpi span{font-size:.66rem;font-weight:700;text-transform:uppercase;letter-spacing:.08em;color:#94a3b8;margin-top:4px}
  .ffm-grid{display:grid;grid-template-columns:1fr 240px;gap:14px}
  @media (max-width:820px){.ffm-grid{grid-template-columns:1fr}}
  .ffm-lado{display:flex;flex-direction:column;gap:14px}
  .ffm-cols{display:grid;grid-template-columns:repeat(3,1fr);gap:16px 18px;align-items:start}
  @media (max-width:640px){.ffm-cols{grid-template-columns:1fr}}
  .ffm-col h4{display:flex;align-items:center;gap:6px;margin:0 0 4px;padding-bottom:5px;border-bottom:2px solid #0F172A;font:800 .8rem 'Barlow Condensed','Saira Condensed',sans-serif;letter-spacing:.1em;text-transform:uppercase;color:#0F172A}
  .ffm-col h4:not(:first-child){margin-top:14px}
  .ffm-a{display:grid;grid-template-columns:1fr 30px 12px;align-items:center;gap:5px;padding:4px 5px;border-radius:6px;font-size:.8rem;color:#334155}
  .ffm-a:nth-child(even){background:#F8FAFC}
  .ffm-a.chave{color:#0F172A;font-weight:700}
  .ffm-n{display:flex;align-items:center;gap:5px;min-width:0}
  .ffm-dot{display:inline-block;width:7px;height:7px;border-radius:50%;background:#7a1c2e;flex-shrink:0}
  .ffm-v{display:grid;place-items:center;height:22px;border-radius:6px;font:900 .9rem 'Barlow Condensed','Saira Condensed',sans-serif;color:#fff}
  .ffm-v.n1,.ffm-leg .n1{background:#dc2626}.ffm-v.n2,.ffm-leg .n2{background:#f97316}.ffm-v.n3,.ffm-leg .n3{background:#eab308}.ffm-v.n4,.ffm-leg .n4{background:#22c55e}.ffm-v.n5,.ffm-leg .n5{background:#15803d}
  .ffm-d em{font-style:normal;font-size:.66rem}.ffm .up{color:#16a34a}.ffm .dn{color:#dc2626}
  .ffm-nuc{margin-left:auto;margin-right:22px;display:grid;place-items:center;width:30px;min-width:30px;height:22px;border-radius:6px;color:#fff;font:900 .85rem 'Barlow Condensed','Saira Condensed',sans-serif;letter-spacing:0}.ffm-nuc.n1{background:#dc2626}.ffm-nuc.n2{background:#f97316}.ffm-nuc.n3{background:#eab308}.ffm-nuc.n4{background:#22c55e}.ffm-nuc.n5{background:#15803d}
  .ffm-leg{display:flex;gap:10px;flex-wrap:wrap;font-size:.7rem;color:#64748B;margin-top:10px;padding-top:8px;border-top:1px solid #EEF0F4}
  .ffm-leg i{display:inline-block;width:11px;height:11px;border-radius:3px;margin-right:4px;vertical-align:-2px}.ffm-leg em{font-style:normal;margin-right:2px}
  .ffm-hex{width:100%;display:block}
  .ffm-campo{position:relative;height:132px;border-radius:10px;background:repeating-linear-gradient(90deg,#2f7f35 0 16px,#368c3b 16px 32px);border:2px solid rgba(255,255,255,.6)}
  .ffm-campo::after{content:"";position:absolute;left:50%;top:0;bottom:0;border-left:2px solid rgba(255,255,255,.5)}
  .ffm-pos{position:absolute;transform:translate(-50%,-50%);font:800 .62rem var(--fonte,system-ui);padding:2px 5px;border-radius:5px;z-index:1}
  .ffm-pos.nv0{background:rgba(255,255,255,.16);color:rgba(255,255,255,.65)}.ffm-pos.nv1{background:#fde68a;color:#78350f}.ffm-pos.nv2{background:#86efac;color:#14532d}.ffm-pos.nv3{background:#16a34a;color:#fff;box-shadow:0 0 0 2px #fff}
  .ffm-pleg{display:flex;gap:8px;font-size:.7rem;color:#64748B;margin-top:6px}.ffm-pleg i{display:inline-block;width:10px;height:10px;border-radius:3px;margin-right:3px;vertical-align:-1px}
  .ffm-pleg .nv3{background:#16a34a}.ffm-pleg .nv2{background:#86efac}.ffm-pleg .nv1{background:#fde68a}
  .ffm-tr{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:10px}
  .ffm-tr > div{border:1px solid #E2E8F0;border-radius:12px;padding:10px 12px}
  .ffm-tr span{display:block;font-size:.68rem;font-weight:700;text-transform:uppercase;letter-spacing:.06em;color:#64748B}
  .ffm-tr b{display:block;font:900 1.8rem/1.1 'Barlow Condensed','Saira Condensed',sans-serif;color:#0F172A}.ffm-tr b i{font-style:normal;color:#94a3b8;margin:0 4px}
  .ffm-tr small{color:#64748B;font-size:.74rem}
  .ffm-fat{display:grid;grid-template-columns:1fr 1fr;gap:4px 12px}
  .ffm-fat > div{display:flex;align-items:center;gap:7px;padding:5px 0;border-bottom:1px dashed #EEF0F4;font-size:.8rem}
  .ffm-fat .i{width:24px;height:24px;border-radius:7px;background:#F6F7F9;display:grid;place-items:center;font-size:.8rem}.ffm-fat .n{flex:1}
  .ffm-pill{display:inline-block;padding:2px 8px;border-radius:999px;font-size:.7rem;font-weight:700;white-space:nowrap}
  .ffm-pill.ok{background:#dcfce7;color:#15803d}.ffm-pill.am{background:#fef3c7;color:#92400e}.ffm-pill.bad{background:#fee2e2;color:#b91c1c}
  .ffm-rel{display:flex;align-items:center;gap:10px;margin-bottom:8px}
  .ffm-rel .av{width:36px;height:36px;border-radius:50%;background:#0F172A;color:#fff;display:grid;place-items:center;font-weight:800;font-size:.8rem}
  .ffm-rel small{display:block;color:#64748B;font-size:.72rem}
  .ffm-rel-t{margin:0 0 10px;padding:10px 12px;background:#F6F7F9;border-left:4px solid #0F172A;border-radius:0 10px 10px 0;font-size:.86rem;color:#334155}
  .ffm-pf{display:grid;grid-template-columns:1fr 1fr;gap:10px}
  .ffm-pf ul{margin:6px 0 0;padding-left:18px;font-size:.82rem;color:#334155}.ffm-pf li{padding:1px 0}
  /* o bloco de treino original continua (para escolher e começar); só o texto de previsão some, porque está no painel acima */
  .ficha-box .plano-form > .mudo{display:none}
  .ficha-box{width:min(1000px,95vw) !important}
  `;
  document.head.appendChild(css);
})();
