/* =====================================================================
   FootVR · v3.1 · PARTIDA VIVA
   Carregado DEPOIS de js/app.js. Não reescreve nada: só estende
   atualizarLive() e troca o botão de narração (que estava desligado)
   por um botão de som da torcida.

   O que faz:
   1. Som de estádio gerado na hora (Web Audio, sem arquivos):
      - murmúrio da torcida que cresce quando a bola chega perto do gol
      - explosão no gol (maior quando é gol do mandante, que tem mais torcida)
      - "uhhh" nas chances claras (trave, defesaça)
      - apito do juiz (início, intervalo, fim, cartões)
   2. Comemoração visual: placar treme e cai confete nas cores do time.
   3. Aviso de pressão no campo quando um time empilha ataques.
   4. Onda no campo quando sai uma chance clara.
   Desligar: botão "Torcida" na tela da partida (fica salvo no save).
   ===================================================================== */
(function(){
  'use strict';
  if (typeof atualizarLive !== 'function') return;

  const reduzMov = () => window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const somLigado = () => !S || !S.opcoes || S.opcoes.torcida !== false;

  /* ---------------- 1. ÁUDIO ---------------- */
  const A = { ctx: null, master: null, bed: null, bedHi: null, ruido: null, alvo: 0 };

  function iniciarAudio(){
    if (A.ctx || !somLigado()) return A.ctx;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    try {
      const ctx = new AC();
      A.ctx = ctx;
      A.master = ctx.createGain(); A.master.gain.value = .75; A.master.connect(ctx.destination);
      // ruído rosa (aproximação de Paul Kellet) — base de toda a torcida
      const len = ctx.sampleRate * 4, buf = ctx.createBuffer(2, len, ctx.sampleRate);
      for (let c = 0; c < 2; c++){
        const d = buf.getChannelData(c); let b0=0,b1=0,b2=0,b3=0,b4=0,b5=0,b6=0;
        for (let i = 0; i < len; i++){
          const w = Math.random()*2-1;
          b0=.99886*b0+w*.0555179; b1=.99332*b1+w*.0750759; b2=.969*b2+w*.153852;
          b3=.8665*b3+w*.3104856; b4=.55*b4+w*.5329522; b5=-.7616*b5-w*.016898;
          d[i]=(b0+b1+b2+b3+b4+b5+b6+w*.5362)*.11; b6=w*.115926;
        }
      }
      A.ruido = buf;
      // murmúrio contínuo: duas camadas de vozes com "respiração" lenta
      const camada = (freq, q, lfoHz, lfoAmt) => {
        const src = ctx.createBufferSource(); src.buffer = buf; src.loop = true;
        src.playbackRate.value = .9 + Math.random()*.2;
        const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = q;
        const g = ctx.createGain(); g.gain.value = 0;
        const lfo = ctx.createOscillator(), lg = ctx.createGain();
        lfo.frequency.value = lfoHz; lg.gain.value = lfoAmt; lfo.connect(lg); lg.connect(f.frequency);
        src.connect(f); f.connect(g); g.connect(A.master); src.start(); lfo.start();
        return g;
      };
      A.bed = camada(650, .7, .13, 120);
      A.bedHi = camada(1700, 1.1, .21, 300);
    } catch (e) { A.ctx = null; }
    return A.ctx;
  }

  function ajustarBed(nivel, seg = .8){
    if (!A.ctx) return;
    const t = A.ctx.currentTime, n = somLigado() ? nivel : 0;
    [[A.bed, 1], [A.bedHi, .45]].forEach(([g, k]) => {
      g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(g.gain.value, t);
      g.gain.linearRampToValueAtTime(n * k, t + seg);
    });
  }

  function rajada({ nivel = .6, ataque = .2, dur = 3, freq = 900, freqFim = null, q = .5 }){
    if (!A.ctx || !somLigado()) return;
    const ctx = A.ctx, t = ctx.currentTime;
    const src = ctx.createBufferSource(); src.buffer = A.ruido; src.loop = true;
    const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = q; f.frequency.setValueAtTime(freq, t);
    if (freqFim) f.frequency.exponentialRampToValueAtTime(freqFim, t + ataque + dur * .6);
    const g = ctx.createGain(); g.gain.setValueAtTime(.0001, t);
    g.gain.exponentialRampToValueAtTime(nivel, t + ataque);
    g.gain.setValueAtTime(nivel, t + ataque + dur * .25);
    g.gain.exponentialRampToValueAtTime(.0001, t + ataque + dur);
    src.connect(f); f.connect(g); g.connect(A.master);
    src.start(t, Math.random() * 3); src.stop(t + ataque + dur + .1);
  }

  function apito(vezes = 1, longo = false){
    if (!A.ctx || !somLigado()) return;
    const ctx = A.ctx;
    for (let i = 0; i < vezes; i++){
      const t = ctx.currentTime + i * .42, d = (longo && i === vezes - 1) ? 1.0 : .26;
      const o = ctx.createOscillator(); o.type = 'sine'; o.frequency.value = 2900;
      const trilo = ctx.createOscillator(), tg = ctx.createGain(); trilo.frequency.value = 34; tg.gain.value = 120;
      trilo.connect(tg); tg.connect(o.frequency);
      const g = ctx.createGain(); g.gain.setValueAtTime(.0001, t);
      g.gain.exponentialRampToValueAtTime(.09, t + .02); g.gain.setValueAtTime(.09, t + d - .04);
      g.gain.exponentialRampToValueAtTime(.0001, t + d);
      o.connect(g); g.connect(A.master); o.start(t); trilo.start(t); o.stop(t + d + .05); trilo.stop(t + d + .05);
    }
  }

  const SONS = {
    golCasa: () => { rajada({ nivel: .95, ataque: .18, dur: 5.5, freq: 850, q: .4 }); rajada({ nivel: .5, ataque: .25, dur: 4.5, freq: 2100, q: .8 }); },
    golFora: () => { rajada({ nivel: .35, ataque: .25, dur: 3, freq: 1100, q: .6 }); setTimeout(() => rajada({ nivel: .25, ataque: .4, dur: 2, freq: 380, freqFim: 260, q: .9 }), 500); },
    uhh:     () => rajada({ nivel: .55, ataque: .12, dur: 1.4, freq: 900, freqFim: 380, q: 1.2 }),
    vaia:    () => rajada({ nivel: .3, ataque: .3, dur: 2.2, freq: 320, freqFim: 280, q: 2 }),
  };

  /* ---------------- 2. EFEITOS VISUAIS ---------------- */
  const css = document.createElement('style');
  css.textContent = `
    @keyframes vivoTremor{0%,100%{transform:translate(0,0)}20%{transform:translate(-3px,1px)}40%{transform:translate(3px,-1px)}60%{transform:translate(-2px,-1px)}80%{transform:translate(2px,1px)}}
    .vivo-tremor{animation:vivoTremor .45s ease 3}
    @keyframes vivoBrilho{0%{text-shadow:0 0 0 rgba(250,204,21,0)}30%{text-shadow:0 0 18px rgba(250,204,21,.95)}100%{text-shadow:0 0 0 rgba(250,204,21,0)}}
    .vivo-brilho{animation:vivoBrilho 1.8s ease}
    @keyframes vivoOnda{from{transform:translate(-50%,-50%) scale(.2);opacity:.9}to{transform:translate(-50%,-50%) scale(2.6);opacity:0}}
    .vivo-onda{position:absolute;width:44px;height:44px;border-radius:50%;border:3px solid #fde047;pointer-events:none;z-index:7;animation:vivoOnda .9s ease-out forwards}
    .vivo-pressao{position:absolute;left:50%;bottom:8px;transform:translateX(-50%);z-index:8;pointer-events:none;
      font:800 .72rem/1 'Saira',system-ui,sans-serif;letter-spacing:.04em;text-transform:uppercase;color:#fff;
      padding:6px 12px;border-radius:999px;box-shadow:0 4px 14px rgba(0,0,0,.35);opacity:0;transition:opacity .4s ease;white-space:nowrap}
    .vivo-pressao.on{opacity:1}
    .vivo-confete{position:fixed;inset:0;pointer-events:none;z-index:9999}
    @media (prefers-reduced-motion: reduce){.vivo-tremor,.vivo-brilho{animation:none}.vivo-onda{display:none}}
  `;
  document.head.appendChild(css);

  function confete(c1, c2){
    if (reduzMov()) return;
    const cv = document.createElement('canvas'); cv.className = 'vivo-confete';
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    cv.width = innerWidth * dpr; cv.height = innerHeight * dpr; document.body.appendChild(cv);
    const x = cv.getContext('2d'); x.scale(dpr, dpr);
    const cores = [c1 || '#facc15', c2 || '#ffffff', c1 || '#facc15', '#ffffff'];
    const P = Array.from({ length: 140 }, () => ({
      x: innerWidth * (.25 + Math.random() * .5), y: innerHeight * .25 + Math.random() * 40,
      vx: (Math.random() - .5) * 11, vy: -Math.random() * 11 - 3, r: Math.random() * Math.PI,
      vr: (Math.random() - .5) * .3, w: 6 + Math.random() * 6, h: 3 + Math.random() * 4, c: cores[(Math.random() * cores.length) | 0]
    }));
    const t0 = performance.now();
    (function quadro(t){
      const dt = t - t0; x.clearRect(0, 0, innerWidth, innerHeight);
      P.forEach(p => { p.vy += .32; p.vx *= .99; p.x += p.vx; p.y += p.vy; p.r += p.vr;
        x.save(); x.globalAlpha = Math.max(0, 1 - dt / 2600); x.translate(p.x, p.y); x.rotate(p.r);
        x.fillStyle = p.c; x.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); x.restore(); });
      if (dt < 2600) requestAnimationFrame(quadro); else cv.remove();
    })(t0);
  }

  function tremerPlacar(){
    const g = document.getElementById('gols'); if (!g) return;
    const card = g.closest('.placar-centro') ? g.closest('.placar-centro').parentElement : g;
    [card, g].forEach(el => { el.classList.remove('vivo-tremor', 'vivo-brilho'); void el.offsetWidth; });
    card.classList.add('vivo-tremor'); g.classList.add('vivo-brilho');
  }

  function onda(pt){
    const campo = document.getElementById('campo'); if (!campo || !pt.bola) return;
    const o = document.createElement('div'); o.className = 'vivo-onda';
    o.style.left = pt.bola.x + '%'; o.style.top = pt.bola.y + '%';
    campo.appendChild(o); setTimeout(() => o.remove(), 1000);
  }

  function pressao(pt){
    const campo = document.getElementById('campo'); if (!campo) return;
    let el = campo.querySelector('.vivo-pressao');
    if (!el){ el = document.createElement('div'); el.className = 'vivo-pressao'; campo.appendChild(el); }
    const m = pt.momento || [], soma = m.reduce((a, b) => a + b, 0);
    const k = soma >= 5 ? 'h' : soma <= -5 ? 'a' : null;
    if (!k || live.fim){ el.classList.remove('on'); return; }
    const t = S.teams[pt.lados[k].tid];
    el.style.background = t.c1 || '#111';
    el.style.color = (typeof txtSobre === 'function') ? txtSobre(t.c1 || '#111') : '#fff';
    el.textContent = `🔥 ${t.short} pressiona`;
    el.classList.add('on');
  }

  /* intensidade da torcida: bola perto do gol, pressão, jogo apertado no fim */
  function intensidade(pt){
    if (!pt || live.fim) return .02;
    if (live.pausa) return .05;
    const bx = pt.bola ? pt.bola.x : 50;
    const perigo = Math.max(0, (Math.abs(bx - 50) - 18) / 32);
    const m = pt.momento || [], mom = Math.abs(m.reduce((a, b) => a + b, 0)) / Math.max(m.length, 1);
    const gh = pt.gols.filter(g => g.t === 'h').length, ga = pt.gols.length - gh;
    const tenso = pt.min > 75 && Math.abs(gh - ga) <= 1 ? .08 : 0;
    // jogo grande enche mais o estádio
    const lotado = Math.min(1, ((typeof pt.publico === 'number' ? pt.publico : 35000) / 60000));
    return .06 + .05 * lotado + .16 * perigo + .06 * mom + tenso;
  }

  /* ---------------- 3. LIGAÇÃO COM O JOGO ---------------- */
  const V = { pt: null, lidos: 0 };

  function reagir(l, pt){
    const txt = String(l.txt || '');
    if (l.tipo === 'gol'){
      const g = pt.gols[pt.gols.length - 1], k = g ? g.t : 'h', t = S.teams[pt.lados[k].tid];
      (k === 'h' ? SONS.golCasa : SONS.golFora)();
      tremerPlacar(); confete(t.c1, t.c2);
      return;
    }
    if (/anulado/i.test(txt)){ SONS.vaia(); return; }   // v4.1: sem apito a toda hora (só início, intervalo e fim)
    if (l.tipo === 'chance' && /trave|travessão|DEFESAÇO|defesa|em cima da linha|raspando|por cima|pra fora/i.test(txt)){ SONS.uhh(); onda(pt); return; }
    if (l.tipo === 'vermelho'){ SONS.vaia(); return; }
    if (l.tipo === 'cartao') return;
    if (l.tipo === 'apito'){
      if (/Fim de jogo/i.test(txt)) apito(3, true);
      else if (/primeiro tempo/i.test(txt)) apito(2, true);
      else if (/acréscimo/i.test(txt)) { /* placa do quarto árbitro: sem apito */ }
      else if (/come[cç]a|in[ií]cio|segundo tempo/i.test(txt)) apito(1);
      return;
    }
    if (/PÊNALTI/.test(txt)){ SONS.uhh(); }
  }

  const _al = atualizarLive;
  atualizarLive = function(){
    _al.apply(this, arguments);
    try {
      if (tela !== 'jogo' || !live || !live.meu) return;
      const pt = live.meu;
      if (V.pt !== pt){
        V.pt = pt; V.lidos = pt.lances.length; V.ini = false;
      }
      if (!V.ini && pt.min >= 1 && !live.fim){ V.ini = true; iniciarAudio(); apito(1, true); }
      const novos = pt.lances.slice(V.lidos); V.lidos = pt.lances.length;
      // muitos lances de uma vez = simulação pulada; não faz barulho
      if (novos.length && novos.length <= 6) novos.forEach(l => reagir(l, pt));
      ajustarBed(intensidade(pt));
      pressao(pt);
    } catch (e) { /* efeitos nunca derrubam a partida */ }
  };

  // ao sair da tela de jogo, o estádio silencia
  setInterval(() => { if (A.ctx && (typeof tela === 'undefined' || tela !== 'jogo' || !live)) ajustarBed(0, 1.2); }, 700);

  // o navegador só libera áudio depois de um clique
  document.addEventListener('click', () => { if (A.ctx && A.ctx.state === 'suspended') A.ctx.resume(); }, true);

  /* ---------------- 4. BOTÃO "TORCIDA" ---------------- */
  // O botão de narração em voz estava desativado no código (não fazia nada).
  // Ele vira o liga/desliga do som da torcida.
  botaoNarracao = function(){
    const on = somLigado();
    return `<button class="btn peq narr-btn" data-acao="vivo-torcida" aria-pressed="${on}" title="Som do estádio: torcida, gols e apito">${on ? '🔊 Torcida' : '🔇 Torcida'}</button>`;
  };
  document.addEventListener('click', e => {
    const el = e.target.closest && e.target.closest('[data-acao="vivo-torcida"]');
    if (!el || !S) return;
    S.opcoes = S.opcoes || {};
    S.opcoes.torcida = !somLigado();
    if (S.opcoes.torcida){ iniciarAudio(); if (A.ctx) A.ctx.resume(); ajustarBed(intensidade(live && live.meu)); }
    else ajustarBed(0, .3);
    el.setAttribute('aria-pressed', String(S.opcoes.torcida));
    el.textContent = S.opcoes.torcida ? '🔊 Torcida' : '🔇 Torcida';
    try { salvar(); } catch (err) {}
  });

  window.FOOTVR_VIVO = { A, SONS, apito, confete };
})();
