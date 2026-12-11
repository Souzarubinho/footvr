/* =====================================================================
   FootVR · v4.12 · FUTEBOL DE HOJE (protótipo atualidade-v7 aprovado)
   1. Redes sociais: seguidores, engajamento e humor online do clube; posts de jogadores e da torcida
      (post polêmico de quem está no banco: conversar, multar ou ignorar); assuntos em alta; renda da loja.
   2. VAR e impedimento semiautomático: quadro com as linhas do impedimento na tela da partida
      nos lances de impedimento e na checagem de gols (gol confirmado por X cm).
   3. Regras novas: 8 segundos do goleiro (escanteio para o rival), só o capitão fala com o árbitro
      (quem reclama leva amarelo), pausa de hidratação em jogos de calor (+3 de energia).
   4. Fair play financeiro: gasto com elenco ÷ receita; multa acima de 85%, transfer ban acima de 100%.
   5. Cotas de TV: ajuste de audiência a cada rodada (posição, torcida, redes, jogos na TV aberta).
   6. Dados e GPS: distância, sprints, velocidade máxima e carga de cada jogo; carga alta aumenta a chance
      de lesão muscular. Na ficha do jogador e no Departamento médico.
   7. Calendário apertado: alerta de semana pesada no Início e no pré-jogo; poupar muitos titulares vira notícia.
   8. Empresários: cada jogador tem um empresário (agressivo, negociador ou parceiro); com a janela aberta,
      o agressivo pode forçar a saída por uma proposta do exterior.
   ===================================================================== */
(function(){
  'use strict';
  const E = s => (typeof esc === 'function' ? esc(s) : String(s == null ? '' : s));
  const C = (v, a, b) => Math.max(a, Math.min(b, v));
  const R = v => (typeof dinheiro === 'function' ? dinheiro(Math.round(v)) : Math.round(v));
  const rnd = (a, b) => a + Math.random() * (b - a);
  const ini = s => String(s || '').split(' ').map(x => x[0]).join('').slice(0, 2).toUpperCase();
  const hs = s => { let h = 0; String(s).split('').forEach(c => { h = (h * 31 + c.charCodeAt(0)) >>> 0; }); return h; };
  const fx = l => `<span class="at-fx">${l.map(([t, c]) => `<i class="${c || ''}">${E(t)}</i>`).join('')}</span>`;
  const sal = () => { try { if (typeof salvar === 'function') salvar(); } catch (e) {} };
  const mi = v => (v >= 1 ? v.toFixed(1).replace('.', ',') + ' mi' : Math.round(v * 1000) + ' mil');

  /* ================= 1. REDES SOCIAIS ================= */
  function redes(){
    if (!S.redes) { const m = meu(); S.redes = { seg: Math.max(.3, ((m.base || 60) - 48) * .32), eng: 4.5, humor: 65, posts: [], tr: [], delta: 0 }; }
    return S.redes;
  }
  const segJog = p => Math.max(.02, ((p.ovr || 60) - 55) * .09 + (p.goals || 0) * .03 + (p.age <= 23 ? .1 : 0));
  function postar(o){ const r = redes(); r.posts.unshift(Object.assign({ id: 'pt' + Date.now() + ((Math.random() * 999) | 0), dia: S.dia }, o)); r.posts = r.posts.slice(0, 8); }
  function cartaoRedes(){
    const r = redes(), m = meu();
    const posts = r.posts.slice(0, 3).map(p => {
      const jog_ = p.pid ? (m.players || []).find(x => x.id === p.pid) : null;
      const acoes = p.polem && !p.feito ? `<div class="at-acoes"><button class="btn peq" data-at="post" data-id="${p.id}" data-r="conversar">Conversar em particular</button><button class="btn peq" data-at="post" data-id="${p.id}" data-r="multar">Multar</button><button class="btn peq" data-at="post" data-id="${p.id}" data-r="ignorar">Ignorar</button></div>` : p.feito ? `<div class="at-mudo">Você decidiu: ${E(p.feito)}</div>` : '';
      return `<div class="at-post"><div class="at-ph"><span class="at-av" style="${p.torc ? 'background:#334155' : ''}">${ini(p.autor)}</span><div><b>${E(p.autor)}</b> <small>${E(p.user)} · ${mi(p.seg)} seguidores</small></div>${p.tag ? `<span class="at-pill ${p.tag[1]}">${p.tag[0]}</span>` : ''}</div>
        <p>${E(p.txt)}${p.obs ? ` <span class="at-mudo">(${E(p.obs)})</span>` : ''}</p><div class="at-met"><span>❤ ${mi(p.lk)}</span><span>💬 ${mi(p.cm)}</span></div>${acoes}</div>`;
    }).join('') || '<p class="at-mudo">Os posts aparecem depois dos jogos.</p>';
    const tr = (r.tr || []).slice(0, 4).map(([t, n, c]) => `<div class="at-tr"><b>${E(t)}</b><small class="${c}">${E(String(n).replace(/^(\d+)(\d{3}) mil/, (x, a, b) => a + ',' + b[0] + ' mi'))}</small></div>`).join('');
    return `<section class="at-card at-redes"><div class="at-tit">Redes sociais<span class="r">${E(m.name)}</span></div>
      <div class="at-kpi"><div><span>Seguidores</span><b>${mi(r.seg)}</b><em class="${r.delta >= 0 ? 'up' : 'dn'}">${r.delta >= 0 ? '▲' : '▼'} ${mi(Math.abs(r.delta))} no último jogo</em></div><div><span>Engajamento</span><b>${r.eng.toFixed(1).replace('.', ',')}%</b></div><div><span>Humor da torcida online</span><b class="${r.humor >= 60 ? 'up' : r.humor >= 40 ? '' : 'dn'}">${Math.round(r.humor)}%</b><em>positivo</em></div><div><span>Loja por jogo em casa</span><b>${R(r.seg * 30)}</b></div></div>
      <div class="at-g2"><div>${posts}</div><div><div class="at-sub">Em alta</div>${tr || '<p class="at-mudo">—</p>'}<p class="at-mudo">Seguidores e engajamento aumentam a renda da loja; polêmica de jogador mexe com o vestiário; hashtag contra você pesa na torcida.</p></div></div></section>`;
  }
  function redesDepoisDoJogo(res, gp, gc, opp, classico, jogaram){
    const r = redes(), m = meu(), d0 = r.seg;
    const ganho = res === 'V' ? rnd(.02, .07) * (classico ? 2 : 1) * (gp - gc >= 3 ? 1.5 : 1) : res === 'E' ? rnd(.002, .01) : rnd(-.01, .004);
    r.seg = Math.max(.1, r.seg + ganho * Math.max(1, r.seg / 4)); r.delta = r.seg - d0;
    r.eng = C(r.eng + (res === 'V' ? .3 : res === 'D' ? -.2 : 0) + (classico ? .4 : 0), 1, 15);
    r.humor = C(r.humor + (res === 'V' ? 5 : res === 'D' ? -7 : -1) + (classico ? (res === 'V' ? 6 : res === 'D' ? -6 : 0) : 0), 5, 98);
    const ps = jogaram.map(id => (m.players || []).find(p => p.id === id)).filter(Boolean);
    const ord = ps.slice().sort((a, b) => ((b.notas || []).slice(-1)[0] || 6) - ((a.notas || []).slice(-1)[0] || 6));
    const destaque = ord.length ? ord[(Math.random() * Math.min(3, ord.length)) | 0] : null;
    const sh = String(m.short || m.name || 'Clube').replace(/\s/g, '');
    const adv = String(opp.short || opp.name).replace(/\s/g, '');
    const user = '@torcida' + String(m.short || '').toLowerCase();
    if (res === 'V' && destaque) postar({ pid: destaque.id, autor: destaque.name, user: '@' + String(destaque.name).toLowerCase().replace(/[^a-z]/g, '').slice(0, 10), seg: segJog(destaque), txt: pick_(['Que noite! Obrigado, torcida. Seguimos! ⚽', 'Três pontos e cabeça no próximo jogo. Gratidão! 🙏', 'Sabíamos que seria difícil. Time unido, o resultado aparece.', 'Gol, vitória e muita alegria no vestiário. Vamos com tudo!']), lk: segJog(destaque) * .2, cm: segJog(destaque) * .03 });
    const torcTxt = res === 'V' ? pick_([`Que time! ${gp} x ${gc} no ${opp.name}. #${sh}`, `Dormi feliz! ${gp} a ${gc} no ${opp.name}. Bora, ${m.short || m.name}!`, `Vitória que vale ouro. ${gp} x ${gc}! #${sh}`, `Ninguém segura esse time hoje: ${gp} x ${gc}. #${sh}`])
      : res === 'D' ? pick_([`Inaceitável perder assim para o ${opp.name}. Cadê a reação? #ForaTécnico`, `Derrota doída, ${gp} x ${gc}. Precisa acordar, elenco!`, `Perder em casa para o ${adv}? Não dá mais. #${sh}`])
      : pick_(['Empate com gosto de derrota. Precisa melhorar.', `Ponto somado, mas faltou coragem. ${gp} x ${gc}.`, `Um empate que não agrada ninguém. #${sh}`]);
    postar({ torc: true, autor: `Torcida ${m.short || m.name}`, user, seg: r.seg * .04, txt: torcTxt, lk: r.seg * .004, cm: r.seg * .0008, tag: res === 'D' ? ['Crítica', 'bad'] : null });
    if (Math.random() < .5) postar({ torc: true, autor: `Torcida ${m.short || m.name}`, user, seg: r.seg * .04, txt: pick_(['Dia de treino, e o time está focado. 💪', 'Quem vai pro estádio no próximo jogo? 🙌', 'Saudade do gol de ontem, rsrs.', 'Camisa nova saiu? Já quero a minha!', 'Esse elenco tem jogo para subir de nível.']), lk: r.seg * .003, cm: r.seg * .0006 });
    const banco = (m.players || []).filter(p => (p.bancoCont || 0) >= 3 && (p.morale ?? 60) < 45 && !jogaram.includes(p.id));
    if (banco.length && Math.random() < .35) { const p = banco[(Math.random() * banco.length) | 0]; postar({ pid: p.id, autor: p.name, user: '@' + String(p.name).toLowerCase().replace(/[^a-z]/g, '').slice(0, 10), seg: segJog(p), txt: pick_(['Quem trabalha, uma hora aparece. 🙏', 'Sigo trabalhando em silêncio...', 'Deus sabe de todas as coisas.', 'Treino é treino, jogo é jogo. Aguardo a minha chance.']), obs: 'postou depois de ficar no banco', lk: segJog(p) * .15, cm: segJog(p) * .03, tag: ['Polêmica', 'bad'], polem: true }); r.tr.unshift([`#DeixaO${String(p.name).split(' ')[0]}Jogar`, `${Math.round(rnd(20, 90))} mil posts`, 'dn']); }
    // Assuntos em alta: o rival, o clássico e um tema que muda a cada jogo
    const novos = [];
    novos.push([classico ? '#' + sh + 'x' + adv : '#' + adv, `${Math.round(rnd(30, 300) * (classico ? 4 : 1))} mil posts`, res === 'V' ? 'up' : 'neu']);
    if (res === 'D' && r.humor < 40) novos.push(['#ForaTécnico', `${Math.round(rnd(40, 160))} mil posts`, 'dn']);
    const temas = [[`#${sh}Forte`, 'up'], [`#Torcida${sh}`, 'up'], ['#Escalação', 'neu'], [`#${sh}Mercado`, 'neu'], ['#CraqueDoJogo', 'up'], ['#VaiTerTreino', 'neu'], ['#Lesão', 'dn'], ['#Arbitragem', 'neu'], ['#Contratação', 'up'], ['#Crise', 'dn']];
    const tema = pick_(temas);
    novos.push([tema[0], `${Math.round(rnd(20, 220))} mil posts`, tema[1]]);
    r.tr = novos.concat((r.tr || []).filter(t => !novos.some(n => n[0] === t[0]))).slice(0, 5);
  }
  const pick_ = a => a[(Math.random() * a.length) | 0];
  function decidirPost(id, r){
    const R_ = redes(), p = R_.posts.find(x => x.id === id); if (!p || p.feito) return;
    const j = (meu().players || []).find(x => x.id === p.pid);
    if (r === 'conversar') { p.feito = 'conversar em particular'; if (j && typeof abrirConversa === 'function') { sal(); abrirConversa(j.id, false); return; } }
    else if (r === 'multar') { p.feito = 'multar o jogador'; if (j) { j.morale = C((j.morale ?? 60) - 6, 5, 100); (meu().players || []).forEach(x => { if (x !== j && (x.per?.leal ?? 3) >= 4) x.morale = C((x.morale ?? 60) + 1, 5, 100); }); } }
    else { p.feito = 'ignorar'; ajustaClima(-2, 0); R_.humor = C(R_.humor - 3, 5, 98); }
    sal(); render();
  }

  /* ================= 2. VAR e 3. REGRAS NOVAS (dentro da partida) ================= */
  const SEM_VAR = true;   // v4.29: o VAR saiu do jogo (sem quadro de impedimento e sem revisões)
  function quadroVar(o){
    const W = 520, H = 250, top = 40, bot = H - 6, lt = 110, rt = W - 110;
    const X = (u, v) => { const y = top + (bot - top) * v, l = lt * (1 - v), r = rt + (W - rt) * v; return [l + (r - l) * u, y]; };
    const poly = pts => pts.map(([u, v]) => X(u, v).join(',')).join(' ');
    let g = `<svg viewBox="0 0 ${W} ${H}"><rect width="${W}" height="${H}" fill="#0b1220"/><polygon points="${poly([[0, 0], [1, 0], [1, 1], [0, 1]])}" fill="#2a7d36"/>`;
    for (let k = 1; k < 10; k += 2) g += `<polygon points="${poly([[k / 10, 0], [(k + 1) / 10, 0], [(k + 1) / 10, 1], [k / 10, 1]])}" fill="rgba(255,255,255,.05)"/>`;
    g += `<polygon points="${poly([[.75, 0], [1, 0], [1, 1], [.75, 1]])}" fill="none" stroke="rgba(255,255,255,.55)" stroke-width="2"/>`;
    const ln = (u, c) => { const [x1, y1] = X(u, 0), [x2, y2] = X(u, 1); return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="3"/>`; };
    const ua = o.imp ? .63 : .6, ud = o.imp ? .612 : .618;
    g += ln(ud, '#38bdf8') + ln(ua, '#ef4444');
    const jog = (u, v, cor, nome) => { const [x, y] = X(u, v), s = .7 + v * .5, h = 52 * s; return `<rect x="${x - 7 * s}" y="${y - h}" width="${14 * s}" height="${h}" rx="${5 * s}" fill="${cor}"/><circle cx="${x}" cy="${y - h - 6 * s}" r="${6 * s}" fill="#e0ac69"/><text x="${x}" y="${y + 14}" text-anchor="middle" font-family="Inter Tight,system-ui" font-size="11" font-weight="800" fill="#fff" stroke="rgba(0,0,0,.6)" stroke-width="3" paint-order="stroke">${E(nome)}</text>`; };
    g += jog(ud - .012, .62, o.corD || '#334155', o.def) + jog(ua + .004, .42, o.corA || '#7a1c2e', o.atk);
    g += `<rect x="10" y="8" width="150" height="24" rx="5" fill="#0b1220" stroke="rgba(255,255,255,.2)"/><text x="20" y="25" font-family="Barlow Condensed,sans-serif" font-size="14" font-weight="800" fill="#fff" letter-spacing="1.2">VAR · IMPEDIMENTO</text>`;
    g += `<rect x="${W - 190}" y="${H - 40}" width="180" height="30" rx="7" fill="${o.imp ? '#dc2626' : '#16a34a'}"/><text x="${W - 100}" y="${H - 19}" text-anchor="middle" font-family="Barlow Condensed,sans-serif" font-size="17" font-weight="900" fill="#fff">${o.imp ? `IMPEDIDO · ${o.cm} cm` : `POSIÇÃO LEGAL · ${o.cm} cm`}</text>`;
    return g + '</svg>';
  }
  setInterval(() => {
    try {
      const palco = document.getElementById('mv-palco');
      let el = document.getElementById('at-var');
      const v = window.FV_VAR && Date.now() - window.FV_VAR.t < 4200 ? window.FV_VAR : null;
      if (SEM_VAR || !v || !palco) { if (el) el.remove(); return; }
      if (!el || el.dataset.k !== String(v.t)) { if (el) el.remove(); el = document.createElement('div'); el.id = 'at-var'; el.dataset.k = String(v.t); el.innerHTML = quadroVar(v); palco.appendChild(el); }
    } catch (e) {}
  }, 250);
  function defensorDe(pt, k){ const L = pt.lados[k], t = S.teams[L.tid]; const ids = (L.campo || []).filter(Boolean).slice(1, 6); const id = ids[(Math.random() * ids.length) | 0]; const p = id && typeof jog === 'function' ? jog(t, id) : null; return p ? p.name : 'Defensor'; }
  if (typeof minuto === 'function') {
    const _mn = minuto;
    minuto = function(pt){
      const n0 = pt && pt.lances ? pt.lances.length : 0, g0 = pt && pt.gols ? pt.gols.length : 0;
      const r = _mn.apply(this, arguments);
      try {
        if (!pt || !pt.lados || (pt.h !== S.user && pt.a !== S.user)) return r;
        const kU = pt.h === S.user ? 'h' : 'a';
        // VAR: lance de impedimento
        for (let i = n0; i < pt.lances.length; i++) { const l = pt.lances[i]; const tx = String(l.txt || '').replace(/^[A-Z]{2,4}: /, ''); const mm = /^(.+?) parte em velocidade, mas o bandeirinha marca impedimento/.exec(tx) || /Linha bem armada do .+?, (.+?) em impedimento/.exec(tx) || /impedimento milimétrico de (.+?) no início/.exec(tx);
          if (mm && !SEM_VAR) { const kAtk = (S.teams[pt.lados.h.tid].players || []).some(p => p.name === mm[1]) ? 'h' : 'a'; window.FV_VAR = { t: Date.now(), imp: true, cm: Math.round(rnd(4, 60)), atk: mm[1].split(' ').slice(-1)[0], def: defensorDe(pt, kAtk === 'h' ? 'a' : 'h').split(' ').slice(-1)[0], corA: S.teams[pt.lados[kAtk].tid].c1, corD: S.teams[pt.lados[kAtk === 'h' ? 'a' : 'h'].tid].c1 }; } }
        // VAR: checagem de gol (só confirma; o placar não muda)
        if (!SEM_VAR && pt.gols.length > g0 && Math.random() < .18) { const g = pt.gols[pt.gols.length - 1], t = S.teams[pt.lados[g.t].tid], p = typeof jog === 'function' ? jog(t, g.pid) : null; const cm = Math.round(rnd(3, 25));
          lance(pt, 'info', `📺 VAR checa possível impedimento no gol${p ? ' de ' + p.name : ''}… posição legal por ${cm} cm. Gol confirmado!`);
          window.FV_VAR = { t: Date.now(), imp: false, cm, atk: p ? p.name.split(' ').slice(-1)[0] : 'Atacante', def: defensorDe(pt, g.t === 'h' ? 'a' : 'h').split(' ').slice(-1)[0], corA: t.c1, corD: S.teams[pt.lados[g.t === 'h' ? 'a' : 'h'].tid].c1 }; }
        // 3a. 8 segundos do goleiro (time que vence, fim de jogo)
        if (pt.min >= 76 && pt.min <= 90 && Math.random() < .02) { const gh = pt.gols.filter(x => x.t === 'h').length, ga = pt.gols.filter(x => x.t === 'a').length;
          if (gh !== ga) { const kv = gh > ga ? 'h' : 'a', ko = kv === 'h' ? 'a' : 'h', L = pt.lados[kv], t = S.teams[L.tid], gk = typeof jog === 'function' ? jog(t, L.campo[0]) : null;
            if (gk) { pt.st = pt.st || {}; pt.st[ko] = pt.st[ko] || {}; pt.st[ko].esc = (pt.st[ko].esc || 0) + 1; lance(pt, 'info', `⏱ ${gk.name} segura a bola por 9 segundos: escanteio para o ${S.teams[pt.lados[ko].tid].short}!`); } } }
        // 3b. só o capitão fala com o árbitro
        if (pt.min >= 10 && Math.random() < .012) { const k = Math.random() < .5 ? 'h' : 'a', L = pt.lados[k], t = S.teams[L.tid];
          const cap = k === kU && S.vestiario && S.vestiario.capitao, capP = cap && typeof jog === 'function' ? jog(t, cap) : null;
          if (!(k === kU && capP && capP.age >= 30 && Math.random() < .4)) { const ids = (L.campo || []).filter(id => id && id !== cap && !(L.amar || {})[id]).slice(1); const id = ids[(Math.random() * ids.length) | 0]; const p = id && typeof jog === 'function' ? jog(t, id) : null;
            if (p) { L.amar = L.amar || {}; L.amar[id] = 1; p.amarelos = (p.amarelos || 0) + 1; try { if (typeof mudarNotaLive === 'function') mudarNotaLive(pt, k, id, -.3); } catch (e) {} lance(pt, 'cartao', `Amarelo para ${p.name} (${t.short}) por reclamar com o árbitro: só o capitão pode falar.`); } } }
        // 3c. pausa de hidratação
        if (pt._calor == null) { let mes = 5; try { mes = dataDia(S.dia).getMonth(); } catch (e) {} pt._calor = [11, 0, 1, 2].includes(mes) && Math.random() < .45 ? Math.round(rnd(31, 36)) : 0; }
        if (pt._calor && (pt.min === 30 || pt.min === 75) && !pt['_hid' + pt.min]) { pt['_hid' + pt.min] = 1; ['h', 'a'].forEach(k => { const L = pt.lados[k]; (L.campo || []).filter(Boolean).forEach(id => { if (L.en && L.en[id] != null) L.en[id] = Math.min(100, L.en[id] + 3); }); }); lance(pt, 'info', `💧 Pausa para hidratação (${pt._calor}°C). Os dois times recuperam um pouco de fôlego.`); }
      } catch (e) {}
      return r;
    };
  }

  /* ================= 4. FAIR PLAY FINANCEIRO e 5. COTAS DE TV ================= */
  // dinheiro que entra/sai no meio do dia: lança no extrato e avisa o fechamento do dia (senão vira "Outras movimentações" em dobro)
  function mov(desc, v){ v = Math.round(v); if (!v) return; const m = meu(); m.caixa += v; try { lancar(desc, v); } catch (e) {} if (S.caixaRef != null) S.caixaRef += v; }
  // Fair play financeiro: gasto com elenco por rodada ÷ receita por rodada.
  // O limite é da temporada: no mínimo 120%, ou 15% acima do índice com que o clube começou o ano
  // (clube grande que já começa gastando muito não é punido por herdar o elenco; é punido se gastar mais).
  function financeiro(){
    const m = meu();
    const pat = typeof patroFixo === 'function' ? patroFixo() : (typeof cotaTV === 'function' ? cotaTV() : 0);
    const bil = (S.extrato || []).filter(x => x.desc && x.desc.startsWith('Bilheteria') && x.temp === S.temporada);
    const bilM = bil.length ? bil.reduce((a, x) => a + x.v, 0) / bil.length : (S.balanco && S.balanco.renda) || pat * .6;
    const nm = S.cx && S.cx.naming ? (S.cx.naming.porRodada || 0) : 0;
    const vendas = (S.transf || []).filter(x => x.de === m.name && x.temp === S.temporada).reduce((a, x) => a + (x.valor || 0), 0);
    const compras = (S.transf || []).filter(x => x.para === m.name && x.temp === S.temporada).reduce((a, x) => a + (x.valor || 0), 0);
    const recR = pat + bilM / 2 + nm + redes().seg * 15 + vendas * .5 / 38;
    const gasR = (typeof folha === 'function' ? folha(m) : 0) + compras * .5 / 38;
    const ind = recR ? gasR / recR : 0;
    S.fpp = S.fpp || {};
    if (!S.fpp.lim || S.fpp.limT !== S.temporada) { S.fpp.limT = S.temporada; S.fpp.lim = Math.max(1.2, Math.round(ind * 1.15 * 100) / 100); }
    return { receita: recR * 38, gasto: gasR * 38, compras, vendas, ind, lim: S.fpp.lim, ban: S.fpp.lim + .25 };
  }
  function cartaoFpp(){
    const f = financeiro(), pct = Math.round(f.ind * 100), L = Math.round(f.lim * 100), B = Math.round(f.ban * 100), ban = S.fpp && S.fpp.ban === S.temporada;
    const st = pct < L - 20 ? ['Seguro', 'ok'] : pct < L ? ['Atenção', 'am'] : pct < B ? ['Multa', 'bad'] : ['Transfer ban', 'bad'];
    const folga = Math.max(0, f.receita * f.lim - f.gasto), esc = B + 20, P = v => C(v / esc * 100, 0, 100);
    return `<section class="at-card"><div class="at-tit">Fair play financeiro<span class="r"><span class="at-pill ${st[1]}">${st[0]}</span></span></div>
      <p class="at-mudo" style="margin:0 0 6px">Gasto com elenco (salários + metade das compras) dividido pela receita prevista da temporada (patrocínios, TV, bilheteria, loja e metade das vendas).</p>
      <div class="at-gauge" style="background:linear-gradient(90deg,#22c55e 0 ${P(L - 20)}%,#f59e0b ${P(L - 20)}% ${P(L)}%,#ef4444 ${P(L)}%)"><em style="left:${C(P(pct), 1, 99)}%"></em></div><div class="at-gleg"><span>0%</span><span>multa ${L}%</span><span>ban ${B}%</span></div>
      <div class="at-kpi" style="margin-top:10px"><div><span>Receita prevista</span><b>${R(f.receita)}</b></div><div><span>Gasto com elenco</span><b>${R(f.gasto)}</b></div><div><span>Índice</span><b class="${pct >= L ? 'dn' : pct >= L - 20 ? 'am' : 'up'}">${pct}%</b></div><div><span>Folga até a multa</span><b>${R(folga)}</b></div></div>
      ${ban ? '<p class="at-alerta">⛔ Transfer ban: o clube está proibido de contratar nesta temporada.</p>' : ''}
      <p class="at-mudo">O limite da temporada (${L}%) foi definido pelo índice com que o clube começou o ano. A partir da 10ª rodada: acima de ${L}%, multa de 2% da receita; acima de ${B}%, transfer ban até a próxima temporada. Vender bem, revelar da base e fechar patrocínios abrem espaço.</p></section>`;
  }
  function audiencia(){
    const m = meu(); let pos = 10; try { pos = classDiv(m.div).findIndex(t => t.id === S.user) + 1 || 10; } catch (e) {}
    const r = redes(), tvA = (S.tvAberta && S.tvAberta[S.temporada]) || 0;
    const f = C(.85 + (21 - pos) * .012 + ((S.torcida ?? 60) - 50) * .002 + Math.min(.08, r.seg * .006) + Math.min(.1, tvA * .01), .82, 1.35);
    return { f, pos, tvA };
  }
  function cartaoCotas(){
    const tv = typeof cotaTV === 'function' ? cotaTV() : 0, a = audiencia(), ano = tv * 38;
    const partes = [['Divisão igual', ano * .4, '#94a3b8'], ['Desempenho (posição)', ano * .3 * (1 + (11 - a.pos) * .03), '#22c55e'], ['Audiência', ano * .25 * a.f, '#2563eb'], ['Jogos na TV aberta', ano * .05 * (1 + a.tvA * .08), '#f59e0b']];
    const tot = partes.reduce((s, x) => s + x[1], 0), mx = Math.max(...partes.map(x => x[1]));
    return `<section class="at-card"><div class="at-tit">Cotas de TV da temporada<span class="r">ajuste de audiência: ${a.f >= 1 ? '+' : ''}${Math.round((a.f - 1) * 100)}% por rodada</span></div>
      ${partes.map(([n, v, c]) => `<div class="at-cota"><span>${n}</span><div class="at-bar"><i style="width:${v / mx * 100}%;background:${c}"></i></div><b>${R(v)}</b></div>`).join('')}
      <div class="at-kpi" style="margin-top:10px"><div><span>Total previsto</span><b>${R(tot)}</b></div><div><span>Posição</span><b>${a.pos}º</b></div><div><span>Jogos na TV aberta</span><b>${a.tvA}</b></div><div><span>Seguidores</span><b>${mi(redes().seg)}</b></div></div>
      <p class="at-mudo">Vencer, clássicos, jogos entre os 6 primeiros e torcida grande nas redes aumentam a audiência e a cota. Time na zona e jogo morno saem da TV aberta.</p></section>`;
  }

  /* ================= 6. DADOS E GPS ================= */
  function registrarGps(pt, k, jogaram){
    const L = pt.lados[k], t = S.teams[L.tid];
    jogaram.forEach(id => {
      const p = typeof jog === 'function' ? jog(t, id) : null; if (!p || !p.at) return;
      const en = L.en && L.en[id] != null ? L.en[id] : 70, gk = p.pos === 'GOL';
      const fPos = gk ? .5 : /ZAG/.test(p.pos) ? .9 : /VOL|MC|MEI/.test(p.pos) ? 1.08 : /LAT|LD|LE|ALA/.test(p.pos) ? 1.05 : 1;
      const km = Math.round((gk ? 5.4 : (8.6 + (p.at.fis || 60) / 100 * 2.4) * fPos) * 10) / 10;
      const spr = gk ? Math.round(rnd(2, 5)) : Math.round(((p.at.rit || 60) / 4) * rnd(.7, 1.2));
      const vmax = Math.round((26 + (p.at.rit || 60) * .085 + rnd(-.8, .8)) * 10) / 10;
      const carga = C(Math.round(35 + (100 - en) * .7 + (p.seq || 0) * 5 + (km - 9) * 4), 10, 100);
      const h1 = Math.round(km * rnd(.5, .56) * 10) / 10;
      p.gps = { km, spr, vmax, ai: Math.round(km * rnd(.1, .16) * 10) / 10, h1, h2: Math.round((km - h1) * 10) / 10, carga, dia: S.dia };
      p.carga7 = (p.carga7 || []).concat(carga).slice(-7);
      if (carga >= 85 && !gk && !(p.lesao > 0) && Math.random() < .06) { p.lesao = Math.random() < .5 ? 1 : 2; inbox('med', `${p.name}: lesão muscular por sobrecarga`, `O GPS mostrou carga de ${carga}% (zona de risco). ${p.name} sentiu a coxa e fica ${p.lesao} rodada${p.lesao > 1 ? 's' : ''} fora.`); }
    });
  }
  function heatmap(p){
    const g = p.gps; if (!g) return '';
    const pos = String(p.pos || ''), cx = pos === 'GOL' ? 50 : /ZAG/.test(pos) ? 150 : /LAT|LD|LE/.test(pos) ? 220 : /VOL/.test(pos) ? 250 : /MC|MEI/.test(pos) ? 330 : /PE|PD|ME|MD/.test(pos) ? 400 : 470;
    const cy = /LE|PE|ME/.test(pos) ? 80 : /LD|PD|MD/.test(pos) ? 240 : 160, h = hs(p.id);
    let s = `<svg viewBox="0 0 560 320" class="at-svg"><defs><radialGradient id="hm${h % 999}"><stop offset="0" stop-color="#ef4444" stop-opacity=".85"/><stop offset=".55" stop-color="#f59e0b" stop-opacity=".5"/><stop offset="1" stop-color="#facc15" stop-opacity="0"/></radialGradient><marker id="ar${h % 999}" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 z" fill="#fff"/></marker></defs>`;
    s += `<rect width="560" height="320" rx="10" fill="#1f6b2c"/><g fill="none" stroke="rgba(255,255,255,.55)" stroke-width="2"><rect x="14" y="14" width="532" height="292"/><line x1="280" y1="14" x2="280" y2="306"/><circle cx="280" cy="160" r="38"/><rect x="14" y="80" width="74" height="160"/><rect x="472" y="80" width="74" height="160"/></g>`;
    [[0, 0, 110, 80], [50, -30, 80, 60], [-40, 30, 70, 50]].forEach(([dx, dy, rx, ry], i) => { s += `<ellipse cx="${C(cx + dx + (h >> i) % 30 - 15, 40, 520)}" cy="${C(cy + dy, 40, 280)}" rx="${rx}" ry="${ry}" fill="url(#hm${h % 999})"/>`; });
    for (let i = 0; i < Math.min(5, Math.round(g.spr / 7)); i++) { const x = C(cx - 60 + i * 30, 30, 480), y = C(cy - 50 + ((h >> (i + 2)) % 100), 30, 290); s += `<line x1="${x}" y1="${y}" x2="${x + 70}" y2="${y - 20 + ((h >> i) % 40)}" stroke="#fff" stroke-width="2" stroke-dasharray="5 4" marker-end="url(#ar${h % 999})" opacity=".85"/>`; }
    return s + `<text x="540" y="298" text-anchor="end" font-family="Barlow Condensed,sans-serif" font-size="12" font-weight="800" fill="rgba(255,255,255,.85)">ATAQUE ▶ · SETAS = SPRINTS</text></svg>`;
  }
  function graficoCarga(arr){
    if (!arr || arr.length < 2) return '<p class="at-mudo">A curva aparece depois de 2 jogos.</p>';
    const W = 320, H = 120, x = i => 16 + i * (W - 32) / (arr.length - 1), y = v => H - 18 - v / 100 * (H - 30);
    let s = `<svg viewBox="0 0 ${W} ${H}" class="at-svg"><rect x="16" y="${y(100)}" width="${W - 32}" height="${y(85) - y(100)}" fill="rgba(239,68,68,.12)"/><polyline points="${arr.map((v, i) => `${x(i)},${y(v)}`).join(' ')}" fill="none" stroke="#0F172A" stroke-width="2.5"/>`;
    arr.forEach((v, i) => { s += `<circle cx="${x(i)}" cy="${y(v)}" r="3.5" fill="${v >= 85 ? '#ef4444' : '#0F172A'}"/><text x="${x(i)}" y="${H - 4}" text-anchor="middle" font-size="9.5" fill="#64748B" font-family="Inter Tight,system-ui">j${i + 1}</text>`; });
    return s + '</svg>';
  }
  function blocoGpsFicha(p){
    const g = p.gps; if (!g) return '';
    return `<div class="ffm-card at-gps"><div class="ffm-tit">GPS do último jogo<span class="r">carga ${g.carga}% ${g.carga >= 85 ? '· zona de risco' : ''}</span></div>
      <div class="at-g2b"><div>${heatmap(p)}</div><div>
        <div class="at-kpi c2"><div><span>Distância</span><b>${String(g.km).replace('.', ',')} km</b></div><div><span>Sprints</span><b>${g.spr}</b></div><div><span>Vel. máxima</span><b>${String(g.vmax).replace('.', ',')} km/h</b></div><div><span>Alta intensidade</span><b>${String(g.ai).replace('.', ',')} km</b></div></div>
        <div class="at-cmp"><div><span>1º tempo</span><div class="at-bar"><i style="width:${g.h1 / Math.max(g.h1, g.h2) * 100}%;background:#16a34a"></i></div><b>${String(g.h1).replace('.', ',')} km</b></div><div><span>2º tempo</span><div class="at-bar"><i style="width:${g.h2 / Math.max(g.h1, g.h2) * 100}%;background:${g.h2 < g.h1 * .9 ? '#f59e0b' : '#16a34a'}"></i></div><b>${String(g.h2).replace('.', ',')} km</b></div></div>
        <div class="at-sub">Carga nos últimos jogos</div>${graficoCarga(p.carga7)}</div></div></div>`;
  }
  function cartaoCargaElenco(){
    const m = meu(), ps = (m.players || []).filter(p => p.gps).sort((a, b) => b.gps.carga - a.gps.carga).slice(0, 8);
    if (!ps.length) return '';
    return `<section class="at-card at-carga"><div class="at-tit">Carga do elenco (GPS)<span class="r">último jogo</span></div>
      ${ps.map(p => { const v = p.gps.carga, c = v >= 85 ? ['Risco alto', 'bad', '#ef4444'] : v >= 70 ? ['Atenção', 'am', '#f59e0b'] : ['OK', 'ok', '#22c55e'];
        return `<div class="at-cg"><b>${E(p.name)}</b><div class="at-bar"><i style="width:${v}%;background:${c[2]}"></i></div><span>${v}%</span><span class="at-pill ${c[1]}">${c[0]}</span></div>`; }).join('')}
      <p class="at-mudo">Carga acima de 85% aumenta muito a chance de lesão muscular no jogo seguinte. Poupe ou use treino regenerativo.</p></section>`;
  }

  /* ================= 7. CALENDÁRIO APERTADO ================= */
  function proximos(n){
    const out = [], cal = S.calendario || [];
    for (let i = S.dia; i < Math.min(cal.length, S.dia + n); i++) { let j = null; try { j = jogosDoDia(cal[i]).find(x => x.h === S.user || x.a === S.user); } catch (e) {} if (j) out.push({ i, j, casa: j.h === S.user, opp: S.teams[j.h === S.user ? j.a : j.h], comp: cal[i].tipo === 'cont' ? (j.compK || 'lib') : cal[i].tipo }); }
    return out;
  }
  function cartaoCalendario(){
    let px = proximos(8); try { const t0 = dataDia(px[0].i).getTime(); px = px.filter(x => (dataDia(x.i).getTime() - t0) / 864e5 <= 8); } catch (e) { px = px.slice(0, 2); } if (px.length < 2) return '';
    const m = meu(), tit = (m.lineup || []).map(id => (m.players || []).find(p => p.id === id)).filter(Boolean), cans = tit.filter(p => p.energy < 75);
    const nomeComp = c => c === 'liga' ? 'Brasileirão' : c === 'copa' ? 'Copa do Brasil' : c === 'lib' ? 'Libertadores' : c === 'sul' ? 'Sul-Americana' : c === 'est' ? 'Estadual' : c === 'rec' ? 'Recopa' : 'Jogo';
    return `<section class="at-card at-cal"><div class="at-tit">Semana pesada<span class="r">${px.length} jogos em 8 dias</span></div>
      <div class="at-dias">${px.map(x => `<div class="at-dia ${x.casa ? '' : 'fora'}"><b>${typeof dataTxt === 'function' ? E(dataTxt(x.i)) : ''}</b><div class="j">${E(nomeComp(x.comp))} · ${x.casa ? 'x' : '@'} ${E(x.opp.name)}</div>${x.casa ? '' : '<div class="v">✈ viagem</div>'}</div>`).join('')}</div>
      <p class="at-mudo" style="margin-top:8px">${cans.length ? `<b>Alerta do preparador:</b> ${cans.length} titular${cans.length > 1 ? 'es' : ''} abaixo de 75% de energia (${cans.slice(0, 4).map(p => E(p.name.split(' ').slice(-1)[0])).join(', ')}). Rodízio evita lesões, mas poupar muitos vira notícia.` : 'Titulares descansados. Mesmo assim, pense no rodízio entre os jogos.'}</p></section>`;
  }

  /* ================= 8. EMPRESÁRIOS ================= */
  const AGENTES = [['Marcos Prado', 'Agressivo', 'bad'], ['Renato Vilela', 'Negociador', 'am'], ['Clara Souto', 'Parceira', 'ok'], ['Diego Arruda', 'Agressivo', 'bad'], ['Paulo Mendes', 'Negociador', 'am'], ['Agência do clube', 'Parceira', 'ok']];
  const agente = p => AGENTES[hs(p.id) % AGENTES.length];
  function talvezCrise(){
    if (S.agCrise || typeof janelaAberta !== 'function' || !janelaAberta(S.dia) || Math.random() > .04) return;
    const m = meu(), cands = (m.players || []).filter(p => p.age <= 29 && p.emp === undefined && agente(p)[1] !== 'Parceira' && !(p.aVenda)).sort((a, b) => (valor(b) || 0) - (valor(a) || 0)).slice(0, 5);
    if (!cands.length) return;
    const p = cands[(Math.random() * cands.length) | 0];
    const ricos = S.teams.filter(t => t.id !== S.user && ['PL', 'LL', 'BL', 'SA', 'L1', 'LP', 'E'].includes(t.div)).sort((a, b) => (b.caixa || 0) - (a.caixa || 0)).slice(0, 8); if (!ricos.length) return;
    const t = ricos[(Math.random() * ricos.length) | 0], v = valor(p);
    S.agCrise = { pid: p.id, tid: t.id, oferta: Math.round(v * rnd(1.25, 1.5) / 100) * 100, multa: Math.round(v * rnd(1.7, 2) / 100) * 100, salx: Math.round(rnd(3, 7)), dia: S.dia };
    inbox('mer', `${p.name} quer sair: proposta do ${t.name}`, `O empresário ${agente(p)[0]} diz que ${p.name} recebeu uma proposta do ${t.name} com salário ${S.agCrise.salx}x maior e "não vai se reapresentar" se o clube recusar. Veja em Mercado.`, { urgente: true, pid: p.id });
  }
  function cartaoCrise(){
    const c = S.agCrise; if (!c) return '';
    const m = meu(), p = (m.players || []).find(x => x.id === c.pid), t = S.teams[c.tid]; if (!p || !t) { S.agCrise = null; return ''; }
    const ag = agente(p);
    return `<section class="at-card at-crise"><div class="at-tit">Empresário pressiona<span class="r">${E(ag[0])} · <span class="at-pill ${ag[2]}">${ag[1]}</span></span></div>
      <div class="at-ag"><span class="at-av big">${ini(p.name)}</span><div style="flex:1"><b class="at-agn">${E(p.name)} quer sair</b><div class="at-mudo">Proposta do ${E(t.name)}: salário ${c.salx}x maior. O empresário diz que o jogador "não vai se reapresentar" se o clube recusar.</div></div><span class="at-pill bad">Crise</span></div>
      <div class="at-kpi"><div><span>Proposta</span><b>${R(c.oferta)}</b></div><div><span>Multa para o exterior</span><b>${R(c.multa)}</b></div><div><span>Salário oferecido</span><b>${c.salx}x</b></div><div><span>Moral se ficar</span><b class="dn">${C((p.morale ?? 60) - 15, 5, 100)}</b></div></div>
      <button class="at-op" data-at="crise" data-r="aceitar"><span class="t">Aceitar ${R(c.oferta)}</span>${fx([[`caixa +${R(c.oferta)}`, 'p'], [p.ovr >= 74 ? 'torcida −6' : 'torcida −2', 'n']])}</button>
      <button class="at-op" data-at="crise" data-r="multa"><span class="t">Pedir a multa (${R(c.multa)})</span>${fx([['50% de chance de pagarem', ''], ['se não pagarem: moral −8', 'n']])}</button>
      <button class="at-op" data-at="crise" data-r="recusar"><span class="t">Recusar e segurar</span>${fx([['moral −15', 'n'], ['ele pode forçar a saída', 'n']])}</button></section>`;
  }
  function decidirCrise(r){
    const c = S.agCrise; if (!c) return; const m = meu(), p = (m.players || []).find(x => x.id === c.pid), t = S.teams[c.tid]; if (!p || !t) { S.agCrise = null; return; }
    const vender = val => { if (m.lineup) m.lineup = m.lineup.map(id => id === p.id ? null : id); t.caixa = (t.caixa || 0) - val; try { transferirJogador(p, m, t); } catch (e) {} try { registrarTransf({ de: m.name, para: t.name, nome: p.name, pos: p.pos, valor: val }); } catch (e) {} mov(`Venda: ${p.name} (${t.short || t.name})`, val); noticia(`${p.name} deixa o ${m.name} rumo ao ${t.name} por ${R(val)}.`); };
    if (r === 'aceitar') { vender(c.oferta); ajustaClima(p.ovr >= 74 ? -6 : -2, 2); }
    else if (r === 'multa') { if (Math.random() < .5) { vender(c.multa); ajustaClima(p.ovr >= 74 ? -4 : -1, 4); inbox('mer', `${t.name} pagou a multa`, `${p.name} sai por ${R(c.multa)}, o valor da multa para o exterior.`); } else { p.morale = C((p.morale ?? 60) - 8, 5, 100); inbox('mer', `${t.name} não pagou a multa`, `O ${t.name} desistiu. ${p.name} fica, mas chateado (moral ${p.morale}).`); } }
    else { p.morale = C((p.morale ?? 60) - 15, 5, 100); p.forcaSaida = S.temporada; noticia(`${S.tecnico} segura ${p.name}, mas o empresário promete brigar.`); }
    S.agCrise = null; sal(); render();
  }

  /* ================= depois de cada jogo ================= */
  if (typeof posResultadoUsuario === 'function') {
    const _pr = posResultadoUsuario;
    posResultadoUsuario = function(){
      const r0 = _pr.apply(this, arguments);
      try {
        if (!live || live.amistoso || !live.meu) return r0;
        const chv = S.temporada + ':' + JSON.stringify(live.d ?? S.dia); if (window.FV_AT_POS === chv) return r0; window.FV_AT_POS = chv;
        const pt = live.meu, k = live.k, L = pt.lados[k], m = meu(), jogaram = [...(L.jogaram || [])].filter(Boolean);
        const rr = (live.res || []).find(x => x.h === S.user || x.a === S.user); if (!rr) return r0;
        const casa = rr.h === S.user, gp = casa ? rr.gh : rr.ga, gc = casa ? rr.ga : rr.gh, opp = S.teams[casa ? rr.a : rr.h];
        let res = gp > gc ? 'V' : gp === gc ? 'E' : 'D'; if (rr.pen) { const a1 = casa ? rr.pen[0] : rr.pen[1], b1 = casa ? rr.pen[1] : rr.pen[0]; res = a1 > b1 ? 'V' : 'D'; }
        let classico = false; try { classico = typeof buscarDadosClassico === 'function' && !!buscarDadosClassico(m, opp); } catch (e) {}
        redesDepoisDoJogo(res, gp, gc, opp, classico, jogaram);
        registrarGps(pt, k, jogaram);
        // TV aberta: clássicos e jogos entre os 6 primeiros
        let top6 = false; try { const cl = classDiv(m.div); top6 = cl.findIndex(t => t.id === S.user) < 6 && cl.findIndex(t => t.id === opp.id) < 6; } catch (e) {}
        if (classico || top6) { S.tvAberta = S.tvAberta || {}; S.tvAberta[S.temporada] = (S.tvAberta[S.temporada] || 0) + 1; }
        // poupar muitos titulares vira notícia
        const base11 = (m.players || []).filter(p => !(p.lesao > 0) && !(p.susp > 0)).sort((a, b) => b.ovr - a.ovr).slice(0, 11);
        const poupados = base11.filter(p => !jogaram.includes(p.id)).length;
        if (poupados >= 4) { ajustaClima(-2, 0); noticia(`${m.name} poupa ${poupados} titulares contra o ${opp.name}. Imprensa questiona: "${m.short || m.name} desistiu?"`); }
        // fair play financeiro
        const f = financeiro(), rod = (S.extrato || []).filter(x => x.temp === S.temporada && /^Folha salarial/.test(x.desc || '')).length, rod_ = Math.max(rod, (m.st && m.st.j) || 0);
        if (rod_ >= 10) {
          if (f.ind >= f.lim && S.fpp.multa !== S.temporada) { S.fpp.multa = S.temporada; const v = Math.round(f.receita * .02); mov('Multa do fair play financeiro', -v); inbox('dir', 'Multa do fair play financeiro', `O gasto com elenco chegou a ${Math.round(f.ind * 100)}% da receita (limite da temporada: ${Math.round(f.lim * 100)}%). A CBF multou o clube em ${R(v)}. Acima de ${Math.round(f.ban * 100)}%, vem o transfer ban.`); }
          if (f.ind >= f.ban && S.fpp.ban !== S.temporada) { S.fpp.ban = S.temporada; inbox('dir', 'Transfer ban', `O gasto com elenco chegou a ${Math.round(f.ind * 100)}% da receita. O clube está proibido de contratar até o fim da temporada.`, { urgente: true }); noticia(`${m.name} sofre transfer ban por estourar o fair play financeiro.`); }
        }
        talvezCrise();
      } catch (e) { console.warn('atualidade', e); }
      return r0;
    };
  }
  // renda da loja (jogo em casa) e ajuste de audiência da cota de TV (rodada)
  if (typeof logDia === 'function') {
    const _ld = logDia;
    logDia = function(rotulo){
      const b = S.balanco || {}, emCasa = !!b.renda, rodada = !!b.patrocinio;
      const r = _ld.apply(this, arguments);
      try {
        if (rotulo === 'amistoso') return r; const m = meu();
        if (emCasa) { const v = Math.round(redes().seg * 30); if (v > 0) mov('Loja e redes sociais', v); }
        if (rodada && typeof cotaTV === 'function') { const a = audiencia(), v = Math.round(cotaTV() * .25 * (a.f - 1)); if (v) mov(v > 0 ? 'Cota de TV: bônus de audiência' : 'Cota de TV: audiência abaixo da média', v); }
      } catch (e) {}
      return r;
    };
  }
  // transfer ban bloqueia contratações
  document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('[data-acao="neg"],[data-acao="neg-emp"]'); if (!b || !S || !S.fpp || S.fpp.ban !== S.temporada) return;
    if (String(b.dataset.t) === String(S.user)) return;
    e.preventDefault(); e.stopImmediatePropagation(); if (typeof aviso === 'function') aviso('Transfer ban: o fair play financeiro proíbe contratar nesta temporada.');
  }, true);
  document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('[data-at]'); if (!b || !S) return;
    const a = b.dataset.at;
    if (a === 'post') decidirPost(b.dataset.id, b.dataset.r);
    else if (a === 'crise') decidirCrise(b.dataset.r);
  }, true);

  /* ================= encaixe nas telas ================= */
  if (typeof render === 'function') {
    const _r = render;
    window.render = render = function(){
      const r = _r.apply(this, arguments);
      try {
        if (!S) return r; const c = document.querySelector('.v32-content'); if (!c) return r;
        if (tela === 'hub' && (ui.hubAba || 'visao') === 'visao' && !c.querySelector('.at-hub')) { const h = `<div class="at-hub">${cartaoCalendario()}${cartaoRedes()}</div>`; const alvo = c.querySelector('.fm-campaign-banner') || c.querySelector('.v32-bento'); if (alvo) alvo.insertAdjacentHTML('afterend', h); else c.insertAdjacentHTML('beforeend', h); }
        if (tela === 'prejogo' && !c.querySelector('.at-cal')) { const h = cartaoCalendario(); if (h) { const alvo = c.querySelector('.v6-col') || c.querySelector('.card, section'); if (alvo) alvo.insertAdjacentHTML('beforebegin', h); } }
        if (tela === 'financas' && (ui.abaFinancas || 'financas') === 'financas' && !c.querySelector('.at-fin')) { const hero = c.querySelector('.ct-hero'); const h = `<div class="at-fin">${cartaoFpp()}${cartaoCotas()}</div>`; if (hero) hero.insertAdjacentHTML('afterend', h); }
        if (tela === 'dm' && !c.querySelector('.at-carga')) { const h = cartaoCargaElenco(); if (h) { const alvo = c.querySelector('.v6-dm') || c.querySelector('.card, section'); if (alvo) alvo.insertAdjacentHTML('afterend', h); } }
        if (tela === 'mercado' && S.agCrise && !c.querySelector('.at-crise')) c.insertAdjacentHTML('afterbegin', cartaoCrise());
      } catch (e) { console.warn('atualidade tela', e); }
      return r;
    };
  }
  if (typeof fichaJogador === 'function') {
    const _fj = fichaJogador;
    fichaJogador = function(){
      const h = _fj.apply(this, arguments);
      try {
        const j = ui.jogador; if (!j || typeof h !== 'string') return h;
        const p = typeof acharJogQualquer === 'function' ? acharJogQualquer(j.pid) : null; if (!p) return h;
        const ag = agente(p), chip = `<span class="pill" title="Estilo do empresário">Empresário: ${E(ag[0])} · ${ag[1]}</span>`;
        let out = h.replace(/(<div class="perfil">)/, `$1${chip}`);
        const gps = blocoGpsFicha(p), k = out.indexOf('<!-- Informações e Contrato -->');
        if (gps && k >= 0) out = out.slice(0, k) + gps + out.slice(k);
        return out;
      } catch (e) { return h; }
    };
  }

  const css = document.createElement('style');
  css.id = 'atualidade-css';
  css.textContent = `
  .at-hub{display:flex;flex-direction:column;gap:16px;margin:16px 0}
  .at-fin{display:grid;grid-template-columns:1fr 1fr;gap:16px}
  @media (max-width:900px){.at-fin{grid-template-columns:1fr}}
  .at-card{background:#fff;border:1px solid var(--bd,#E2E8F0);border-radius:14px;padding:14px 16px;margin-bottom:16px}
  .at-fin .at-card,.at-hub .at-card{margin-bottom:0}
  .at-tit{display:flex;align-items:center;gap:8px;font:800 .92rem 'Barlow Condensed','Saira Condensed',sans-serif;letter-spacing:.08em;text-transform:uppercase;color:#0F172A;margin:0 0 10px}
  .at-tit::before{content:"";width:4px;height:14px;background:#0F172A;border-radius:2px}
  .at-tit .r{margin-left:auto;font:600 .78rem var(--fonte,system-ui);letter-spacing:0;text-transform:none;color:#64748B;display:flex;align-items:center;gap:6px}
  .at-mudo{color:#64748B;font-size:.8rem;margin:8px 0 0}
  .at-sub{font:800 .74rem 'Barlow Condensed',sans-serif;letter-spacing:.1em;text-transform:uppercase;color:#64748B;margin:4px 0 4px}
  .at-pill{display:inline-block;padding:2px 9px;border-radius:999px;font-size:.7rem;font-weight:700;white-space:nowrap;background:#F1F5F9;color:#475569}
  .at-pill.ok{background:#dcfce7;color:#15803d}.at-pill.am{background:#ffedd5;color:#9a3412}.at-pill.bad{background:#fee2e2;color:#b91c1c}
  .at-kpi{display:grid;grid-template-columns:repeat(4,1fr);border:1px solid #E2E8F0;border-radius:12px;overflow:hidden;margin-bottom:10px}
  .at-kpi.c2{grid-template-columns:1fr 1fr}
  .at-kpi > div{padding:8px 12px;border-left:1px solid #EEF0F4}.at-kpi > div:first-child{border-left:0}
  .at-kpi.c2 > div:nth-child(3){border-left:0}.at-kpi.c2 > div:nth-child(n+3){border-top:1px solid #EEF0F4}
  .at-kpi span{display:block;font-size:.66rem;font-weight:700;text-transform:uppercase;letter-spacing:.06em;color:#64748B}
  .at-kpi b{font:900 1.3rem 'Barlow Condensed','Saira Condensed',sans-serif;color:#0F172A}.at-kpi em{display:block;font-style:normal;font-size:.72rem;font-weight:700}
  .at-card .up{color:#16a34a}.at-card .dn{color:#dc2626}.at-card b.am{color:#d97706}
  .at-g2{display:grid;grid-template-columns:1.4fr 1fr;gap:16px}
  .at-g2b{display:grid;grid-template-columns:1.2fr 1fr;gap:14px}
  @media (max-width:820px){.at-g2,.at-g2b{grid-template-columns:1fr}}
  .at-post{border:1px solid #E2E8F0;border-radius:12px;padding:10px 12px;margin-bottom:8px}
  .at-ph{display:flex;align-items:center;gap:10px;margin-bottom:4px}.at-ph b{font-size:.86rem}.at-ph small{color:#64748B;font-size:.74rem}.at-ph .at-pill{margin-left:auto}
  .at-post p{margin:0 0 6px;font-size:.88rem}.at-met{display:flex;gap:14px;font-size:.76rem;color:#64748B}
  .at-acoes{display:flex;gap:6px;flex-wrap:wrap;margin-top:8px}.at-acoes .btn{width:auto !important}
  .at-av{width:32px;height:32px;border-radius:50%;display:grid;place-items:center;color:#fff;font:800 .72rem var(--fonte,system-ui);background:#7a1c2e;flex-shrink:0}
  .at-av.big{width:50px;height:50px;font-size:.95rem}
  .at-tr{display:flex;justify-content:space-between;padding:7px 0;border-bottom:1px solid #EEF0F4;font-size:.86rem}.at-tr small{font-weight:700}.at-tr small.neu{color:#64748B}
  .at-gauge{position:relative;height:14px;border-radius:7px;background:linear-gradient(90deg,#22c55e 0 50%,#f59e0b 50% 70.8%,#ef4444 70.8%);margin:10px 0 4px}
  .at-gauge em{position:absolute;top:-6px;width:6px;height:26px;background:#0F172A;border-radius:3px;transform:translateX(-3px)}
  .at-gleg{display:flex;justify-content:space-between;font-size:.7rem;color:#64748B}
  .at-alerta{margin:8px 0 0;padding:8px 12px;border-radius:10px;background:#fee2e2;color:#991b1b;font-weight:700;font-size:.84rem}
  .at-cota{display:grid;grid-template-columns:150px 1fr 90px;gap:10px;align-items:center;padding:5px 0;font-size:.84rem}.at-cota b{text-align:right}
  .at-bar{height:8px;background:#E3E6EC;border-radius:4px;overflow:hidden}.at-bar i{display:block;height:100%;border-radius:4px}
  .at-svg{width:100%;height:auto;display:block;border-radius:10px}
  .at-cmp{display:grid;gap:6px;margin:4px 0 8px}.at-cmp > div{display:grid;grid-template-columns:64px 1fr 56px;gap:8px;align-items:center;font-size:.8rem}.at-cmp b{text-align:right}
  .at-cg{display:grid;grid-template-columns:140px 1fr 48px 80px;gap:10px;align-items:center;padding:6px 0;border-bottom:1px solid #EEF0F4;font-size:.84rem}.at-cg .at-pill{justify-self:end}
  .at-dias{display:grid;grid-template-columns:repeat(auto-fill,minmax(170px,1fr));gap:8px}
  .at-dia{border:1px solid #E2E8F0;border-radius:10px;padding:8px 10px;font-size:.8rem}.at-dia b{font:800 .78rem 'Barlow Condensed',sans-serif;letter-spacing:.06em;text-transform:uppercase;color:#64748B}
  .at-dia .j{margin-top:5px;padding:5px 8px;border-radius:7px;background:#0F172A;color:#fff;font-weight:700}
  .at-dia .v{margin-top:5px;padding:4px 8px;border-radius:7px;background:#dbeafe;color:#1e3a8a;font-weight:600}
  .at-ag{display:flex;gap:12px;align-items:center;padding:12px;border-radius:12px;background:linear-gradient(100deg,#fff7ed,#fff);border:1px solid #fed7aa;margin-bottom:10px}
  .at-agn{font:900 1.2rem 'Barlow Condensed',sans-serif;text-transform:uppercase;color:#0F172A}
  .at-op{display:flex;width:100%;justify-content:space-between;align-items:center;gap:12px;padding:10px 13px;border:1px solid #E2E8F0;border-radius:12px;margin-top:7px;background:#fff;cursor:pointer;font:inherit;text-align:left}
  .at-op:hover{border-color:#0F172A}.at-op .t{font-weight:600;font-size:.86rem;color:#0F172A}
  .at-fx{display:flex;flex-wrap:wrap;justify-content:flex-end;gap:4px}.at-fx i{font-style:normal;font-size:.7rem;font-weight:700;padding:2px 8px;border-radius:999px;background:#F1F5F9;color:#475569;white-space:nowrap}.at-fx i.p{background:#dcfce7;color:#15803d}.at-fx i.n{background:#fee2e2;color:#b91c1c}
  #at-var{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:min(520px,82%);z-index:6;border-radius:12px;overflow:hidden;box-shadow:0 18px 40px rgba(0,0,0,.55);border:2px solid rgba(255,255,255,.25);animation:atv .25s ease}
  #at-var svg{display:block;width:100%;height:auto}
  @keyframes atv{from{opacity:0;transform:translate(-50%,-46%)}to{opacity:1;transform:translate(-50%,-50%)}}
  `;
  document.head.appendChild(css);
})();
