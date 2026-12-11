/* =====================================================================
   FootVR · v3.29 · TELA DE ENTRADA NOVA (visual novo)
   - Lado esquerdo claro: título, cartão "Continuar carreira" e as opções.
   - Lado direito: campo em 3D com bonequinhos que correm, trocam passes, finalizam e trocam de
     formação sozinhos (4-3-3 → 4-4-2 → 3-5-2), com setas de passe e um cartão da tática atual.
   ===================================================================== */
(function(){
  'use strict';
  if (typeof capaHtml !== 'function') return;   // v3.34: vale nos dois visuais (é a porta de entrada do jogo)

  const escH = s => (typeof esc === 'function' ? esc(s) : String(s == null ? '' : s));
  const lumi = c => { const x = String(c || '').replace('#', ''); if (x.length < 6) return .5; const n = parseInt(x.slice(0, 6), 16); return (.2126 * (n >> 16 & 255) + .7152 * (n >> 8 & 255) + .0722 * (n & 255)) / 255; };

  // formações (x de 0 a 100 na largura, y de 0 a 100: 0 = gol adversário, 100 = nosso gol)
  const FORM = {
    '4-3-3': { nome: '4-3-3 · pressão alta', p: [[50, 93], [16, 72], [38, 77], [62, 77], [84, 72], [30, 56], [50, 60], [70, 56], [20, 33], [50, 27], [80, 33]] },
    '4-4-2': { nome: '4-4-2 · linhas compactas', p: [[50, 93], [16, 73], [38, 78], [62, 78], [84, 73], [16, 54], [40, 57], [60, 57], [84, 54], [40, 33], [60, 31]] },
    '3-5-2': { nome: '3-5-2 · alas ofensivos', p: [[50, 93], [28, 77], [50, 79], [72, 77], [10, 52], [34, 58], [50, 50], [66, 58], [90, 52], [40, 31], [60, 29]] },
  };
  const ORDEM = ['4-3-3', '4-4-2', '3-5-2'];
  // jogadas: índices de quem recebe a bola, terminando em finalização
  const JOGADAS = [[0, 2, 6, 10, 9], [1, 5, 8, 9], [3, 7, 10, 6, 9], [2, 6, 5, 8, 10, 9], [4, 7, 9]];

  let anim = null;

  function figura(cls, cor, cor2, num){
    return `<div class="en-j ${cls}"><span class="en-sombra"></span><div class="en-bon" style="--c1:${cor};--c2:${cor2}"><i class="en-perna e"><s></s></i><i class="en-perna d"><s></s></i><i class="en-cal"></i><i class="en-cam"><b>${num || ''}</b></i><i class="en-cab"></i><i class="en-cabelo"></i></div></div>`;
  }
  function campoSVG(){
    return `<svg class="en-linhas" viewBox="0 0 100 100" preserveAspectRatio="none"><g fill="none" stroke="rgba(255,255,255,.75)" stroke-width=".45">
      <rect x="2" y="2" width="96" height="96" rx="1"/><line x1="2" y1="50" x2="98" y2="50"/><circle cx="50" cy="50" r="9"/>
      <rect x="26" y="2" width="48" height="15"/><rect x="38" y="2" width="24" height="6"/><rect x="26" y="83" width="48" height="15"/><rect x="38" y="92" width="24" height="6"/>
      <path d="M41 17 A10 10 0 0 0 59 17"/><path d="M41 83 A10 10 0 0 1 59 83"/></g>
      <circle cx="50" cy="50" r=".7" fill="#fff"/></svg>
      <svg class="en-setas" viewBox="0 0 100 100" preserveAspectRatio="none"><defs><marker id="en-pt" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L10 5L0 10z" fill="#FDE047"/></marker></defs>
      <line id="en-seta" x1="0" y1="0" x2="0" y2="0" stroke="#FDE047" stroke-width=".7" stroke-dasharray="2 1.4" marker-end="url(#en-pt)" opacity="0"/>
      <line id="en-corrida" x1="0" y1="0" x2="0" y2="0" stroke="#fff" stroke-width=".5" stroke-dasharray="1 1.2" opacity="0"/></svg>`;
  }

  function capaNova(){
    const t = (S && !S.temporarioEditor && S.teams && S.teams[S.user]) ? S.teams[S.user] : null;
    const temSave = !!t || (() => { try { const o = JSON.parse(localStorage.getItem('footvr_saves') || '{}'); return Object.keys(o).length > 0; } catch (e) { return false; } })();
    const nSaves = (() => { try { return Object.keys(JSON.parse(localStorage.getItem('footvr_saves') || '{}')).length; } catch (e) { return 0; } })();
    let pos = '', prox = null;
    if (t) {
      try { const cl = classDiv(t.div); const i = cl.findIndex(x => x.id === t.id); if (i >= 0) pos = (i + 1) + 'º'; } catch (e) {}
      try { prox = proximoConfrontoReal(t); } catch (e) {}
    }
    const c1 = t && t.c1 && lumi(t.c1) < .8 ? t.c1 : '#16A34A', c2 = t && t.c2 ? t.c2 : '#ffffff';
    const liga = t ? (t.div === 'A' ? 'Brasileirão' : t.div === 'B' ? 'Série B' : (typeof divNome === 'function' ? String(divNome(t)).split('·')[0].trim() : '')) : '';
    const cont = t ? `<button type="button" class="en-cont" data-acao="continuar-car">
        <span class="en-esc">${crest(t, 58)}</span>
        <span class="en-ct"><small>Continuar carreira</small><b>${escH(t.name)}</b><em>${escH(S.tecnico || 'Técnico')} · Temporada ${(S.anoIni || 2026) + (S.temporada || 1) - 1}${pos ? ' · ' + pos + ' no ' + escH(liga) : ''}</em></span>
        <span class="en-go">Jogar ▸</span></button>` : '';
    const card = (acao, v, ic, tit, sub, prim) => `<button type="button" class="en-op ${prim ? 'prim' : ''}" data-acao="${acao}"${v ? ` data-v="${v}"` : ''}><i>${ic}</i><b>${tit}</b><small>${sub}</small></button>`;
    const home = [], rival = [];
    for (let i = 0; i < 11; i++) home.push(figura('h', c1, c2, i === 0 ? '' : (i + 1)));
    for (let i = 0; i < 11; i++) rival.push(figura('r', i === 0 ? '#F59E0B' : '#F8FAFC', '#0F172A', ''));
    const nomeTime = t ? t.short || t.name : 'FVR';
    return `<div class="en-capa" style="--en-c1:${c1};--en-c2:${c2}">
      <section class="en-esq">
        <div class="en-logo"><i>⚽</i>FootVR</div>
        <span class="en-tag"><i></i>Temporada 2026 · Manager de futebol</span>
        <h1 class="en-tit">Monte <em id="en-secret-o" class="en-secret-o">o</em> time.<span>Ganhe no detalhe.</span></h1>
        <p class="en-sub">Assuma o comando técnico e a gestão do seu clube: tática ao vivo, mercado, base, seleção e as maiores copas do mundo.</p>
        ${cont}
        <div class="en-ops">
          ${card('etapa', 'nome', '＋', 'Novo jogo', 'Escolha um clube', !t)}
          ${card('abrir-saves', '', '💾', 'Jogos salvos', temSave ? (nSaves > 1 ? nSaves + ' carreiras guardadas' : '1 carreira guardada') : 'Nenhum save ainda')}
          ${t ? card('exportar-save', '', '⬇', 'Exportar save', 'Baixa a carreira em arquivo .json') : ''}
          ${card('exportar-edicoes', '', '🗂', 'Exportar edições', 'Backup das estrelas, forças e posições que você editou')}
          ${card('importar-edicoes', '', '📥', 'Importar edições', 'Restaura o backup de edições (.json)')}
        </div>
        ${S && typeof DADOS_VER !== 'undefined' && S.dadosVer !== DADOS_VER ? '<p class="erro">Este save usa elencos antigos. Comece um novo jogo para os elencos atualizados.</p>' : ''}${ui.erroSave ? `<p class="erro">${escH(ui.erroSave)}</p>` : ''}
      </section>
      <section class="en-dir" aria-hidden="true">
        <div class="en-arq"><i></i></div><div class="en-refl e"></div><div class="en-refl d"></div><div class="en-luz"></div>
        <div class="en-cena"><div class="en-campo" id="en-campo">${campoSVG()}${rival.join('')}${home.join('')}<div class="en-bola"><span class="en-bsom"></span><i></i></div></div></div>
        <div class="en-card en-c3" id="en-gol"><b>⚽ GOL!</b><em id="en-gol-txt">jogada ensaiada</em></div>
      </section>
      <div class="en-faixa"><span>BRASILEIRÃO · LIBERTADORES · CHAMPIONS LEAGUE · COPA DO MUNDO 2026 · PREMIER LEAGUE · LA LIGA · SERIE A · BUNDESLIGA · SELEÇÃO · COPINHA · MERCADO · </span><span>BRASILEIRÃO · LIBERTADORES · CHAMPIONS LEAGUE · COPA DO MUNDO 2026 · PREMIER LEAGUE · LA LIGA · SERIE A · BUNDESLIGA · SELEÇÃO · COPINHA · MERCADO · </span></div>
    </div>`;
  }
  capaHtml = capaNova;

  /* ---------- animação (v3.30: posse alternada, linhas que sobem e marcação que avança) ---------- */
  // cada time pensa no próprio referencial: y = 0 é o gol adversário, y = 100 é o próprio gol
  const LAT = { '4-3-3': [1, 4], '4-4-2': [1, 4], '3-5-2': [4, 8] };   // laterais/alas que apoiam
  function iniciar(){
    const campo = document.getElementById('en-campo');
    if (!campo) { parar(); return; }
    if (anim && anim.campo === campo) return;
    parar();
    const els = { h: [...campo.querySelectorAll('.en-j.h')], r: [...campo.querySelectorAll('.en-j.r')] };
    const bola = campo.querySelector('.en-bola'), seta = document.getElementById('en-seta'), corr = document.getElementById('en-corrida');
    const golEl = document.getElementById('en-gol');
    const reduz = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    const now0 = performance.now();
    const A = { campo, t0: now0, formH: 0, formT: now0, posse: 'h', jog: 0, passo: 0, passeT: now0, dono: 0, chute: false, fimT: 0,
      p: { h: FORM['4-3-3'].p.map(q => q.slice()), r: FORM['4-4-2'].p.map(q => q.slice()) }, bola: [50, 93], de: [50, 93], para: [50, 93] };
    anim = A;
    const DUR = 950;
    const formDe = k => k === 'h' ? ORDEM[A.formH] : '4-4-2';
    const tela = (k, [x, y]) => k === 'h' ? [x, y] : [100 - x, 100 - y];          // referencial do time → tela
    const doTime = (k, [x, y]) => k === 'h' ? [x, y] : [100 - x, 100 - y];        // tela → referencial do time
    const outro = k => k === 'h' ? 'r' : 'h';
    const jogAtual = () => JOGADAS[A.jog % JOGADAS.length];
    function novaJogada(k){ A.posse = k; A.jog++; A.passo = 0; A.dono = jogAtual()[0]; A.chute = false; A.bola = tela(k, A.p[k][A.dono]); A.de = A.bola.slice(); A.passeT = performance.now(); }

    function quadro(now){
      if (anim !== A || !document.body.contains(campo)) { parar(); return; }
      const t = (now - A.t0) / 1000;
      if (now - A.formT > 12000) { A.formH = (A.formH + 1) % ORDEM.length; A.formT = now; }
      const atk = A.posse, def = outro(atk), jog = jogAtual();
      // fim de jogada (chute) → a posse vai para o outro time
      if (A.chute) { if (now - A.passeT > 1400) novaJogada(def); }
      else if (now - A.passeT > DUR + 280) {
        A.passeT = now;
        if (A.passo >= jog.length - 1) {   // finaliza
          A.chute = true; A.de = A.bola.slice(); A.para = tela(atk, [44 + Math.random() * 12, 1.2]);
          if (Math.random() < .55 && golEl) { golEl.classList.remove('on'); void golEl.offsetWidth; golEl.classList.add('on'); }
        } else if (A.passo >= 1 && Math.random() < .18) {   // roubada de bola: quem defende recupera e sai jogando
          let melhor = 1, dMin = 1e9; A.p[def].forEach((q, i) => { if (!i) return; const s = tela(def, q), d = Math.hypot(s[0] - A.bola[0], s[1] - A.bola[1]); if (d < dMin) { dMin = d; melhor = i; } });
          A.posse = def; A.jog++; A.passo = 0; A.dono = melhor; A.de = A.bola.slice();
        } else { A.passo++; A.dono = jog[A.passo]; A.de = A.bola.slice(); }
      }
      const bS = A.bola;
      ['h', 'r'].forEach(k => {
        const F = FORM[formDe(k)].p, ataca = k === A.posse, [bx, by] = doTime(k, bS), lat = LAT[formDe(k)];
        // mais perto da bola (para a pressão de quem defende)
        const dist = A.p[k].map((q, i) => [i, i ? Math.hypot(q[0] - bx, q[1] - by) : 1e9]).sort((a, b) => a[1] - b[1]);
        const pressao = ataca ? [] : [dist[0][0], dist[1][0]];
        const recebe = ataca && !A.chute ? jogAtual()[A.passo + 1] : -1;
        for (let i = 0; i < 11; i++) {
          let [x, y] = F[i], tx, ty;
          if (i === 0) { tx = 50 + (bx - 50) * .12; ty = ataca ? 90 : Math.min(97, 93 + (by - 70) * .05); }
          else if (ataca) {
            // linha inteira sobe com a bola; zagueiros vão até perto do meio, laterais apoiam por fora
            const sobe = Math.min(4, (by - 62) * .8);
            ty = y + sobe; tx = x + (bx - 50) * .15;
            if (lat.includes(i)) { ty -= 10; tx = x < 50 ? Math.min(x, 10) : Math.max(x, 90); }
            ty = Math.max(ty, y < 40 ? 5 : y < 65 ? 18 : 42);   // atacantes até a área, meio até a intermediária, zaga até o meio
            if (i === recebe) ty -= 5;
          } else {
            // bloco compacto: aproxima as linhas, desliza para o lado da bola e sobe a marcação quando a bola está longe
            const linha = (by - 50) * .55;
            ty = 52 + (y - 52) * .68 + linha; tx = 50 + (x - 50) * .82 + (bx - 50) * .32;
            ty = Math.min(ty, y > 65 ? 92 : 96);
            if (pressao.includes(i)) { tx = bx + (i === pressao[0] ? 0 : (bx > 50 ? -6 : 6)); ty = by + (i === pressao[0] ? -2 : 4); }
          }
          tx += Math.sin(t * 1.3 + i * 1.7) * 1.1; ty += Math.cos(t * 1.05 + i * 2.3) * .9;
          tx = Math.max(4, Math.min(96, tx)); ty = Math.max(4, Math.min(i ? 94 : 97, ty));
          const vel = pressao.includes(i) ? .06 : .04;
          A.p[k][i][0] += (tx - A.p[k][i][0]) * vel; A.p[k][i][1] += (ty - A.p[k][i][1]) * vel;
        }
      });
      // bola
      let alt = 0;
      const alvo = A.chute ? A.para : tela(A.posse, A.p[A.posse][A.dono]);
      const kk = Math.min(1, (now - A.passeT) / (A.chute ? 650 : DUR));
      const e = kk < .5 ? 2 * kk * kk : 1 - Math.pow(-2 * kk + 2, 2) / 2;
      A.bola = [A.de[0] + (alvo[0] - A.de[0]) * e, A.de[1] + (alvo[1] - A.de[1]) * e];
      const dd = Math.hypot(alvo[0] - A.de[0], alvo[1] - A.de[1]);
      alt = Math.sin(Math.PI * kk) * Math.min(24, dd * .45);
      // desenha
      const pinta = (el, [x, y], movendo) => { el.style.left = x + '%'; el.style.top = y + '%'; el.style.zIndex = Math.round(y * 10); el.classList.toggle('corre', movendo); };
      ['h', 'r'].forEach(k => els[k].forEach((el, i) => pinta(el, tela(k, A.p[k][i]), i !== 0 && !reduz)));
      bola.style.left = A.bola[0] + '%'; bola.style.top = A.bola[1] + '%'; bola.style.zIndex = Math.round(A.bola[1] * 10) + 5;
      bola.querySelector('i').style.transform = `translate(-50%,-${100 + alt * 3}%)`;
      // seta do próximo passe (só quando o seu time tem a bola)
      const prox = !A.chute ? jogAtual()[A.passo + 1] : null;
      if (seta) {
        if (prox != null && A.posse === 'h' && now - A.passeT > DUR) { const p = tela('h', A.p.h[A.dono]), q = tela('h', A.p.h[prox]); seta.setAttribute('x1', p[0]); seta.setAttribute('y1', p[1]); seta.setAttribute('x2', q[0]); seta.setAttribute('y2', q[1]); seta.setAttribute('opacity', '1'); }
        else seta.setAttribute('opacity', '0');
      }
      if (corr) corr.setAttribute('opacity', '0');
      A.raf = requestAnimationFrame(quadro);
    }
    A.raf = requestAnimationFrame(quadro);
  }
  function parar(){ if (anim && anim.raf) cancelAnimationFrame(anim.raf); anim = null; }
  window.FOOTVR_ENTRADA_ANIM = () => anim;

  // Acesso secreto ao Editor de Jogo clicando no "o" de "Monte o time." com senha "run"
  function abrirModalSenhaEditor(){
    const ant = document.getElementById('en-pass-modal');
    if (ant) ant.remove();
    const ov = document.createElement('div');
    ov.id = 'en-pass-modal';
    ov.className = 'en-pass-ov';
    ov.innerHTML = `<div class="en-pass-box" role="dialog" aria-modal="true">
      <h3>⚙️ Editar jogo</h3>
      <p>Digite a senha para acessar o editor de elencos.</p>
      <form id="en-pass-form">
        <input id="en-pass-inp" type="password" placeholder="Senha..." autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false" />
        <div id="en-pass-err" class="en-pass-err"></div>
        <div class="en-pass-acts">
          <button type="button" id="en-pass-cancel">Cancelar</button>
          <button type="submit" class="ok">Entrar</button>
        </div>
      </form>
    </div>`;
    document.body.appendChild(ov);
    const inp = document.getElementById('en-pass-inp');
    const err = document.getElementById('en-pass-err');
    const fechar = () => ov.remove();
    ov.addEventListener('click', ev => { if (ev.target === ov) fechar(); });
    document.getElementById('en-pass-cancel').addEventListener('click', fechar);
    document.getElementById('en-pass-form').addEventListener('submit', ev => {
      ev.preventDefault();
      const val = String(inp.value || '').trim().toLowerCase();
      if (val === 'run') {
        fechar();
        const raiz = document.getElementById('app') || document.body;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.dataset.acao = 'abrir-editor-jogo';
        btn.style.display = 'none';
        raiz.appendChild(btn);
        btn.click();
        btn.remove();
      } else {
        err.textContent = 'Senha incorreta.';
        inp.select();
        inp.focus();
      }
    });
    setTimeout(() => { try { inp.focus(); } catch (e) {} }, 30);
  }
  document.addEventListener('click', ev => {
    if (ev.target && ev.target.id === 'en-secret-o') {
      ev.preventDefault();
      ev.stopPropagation();
      abrirModalSenhaEditor();
    }
  }, true);
  document.addEventListener('keydown', ev => {
    if (ev.key === 'Escape') {
      const m = document.getElementById('en-pass-modal');
      if (m) m.remove();
    }
  });

  const _render = render;
  render = function(){ const r = _render.apply(this, arguments); try { setTimeout(iniciar, 30); } catch (e) {} return r; };
  // a primeira tela é desenhada antes deste arquivo carregar: redesenha se a capa antiga estiver na tela
  const trocarCapaAntiga = () => { try { if (document.querySelector('.capa2') && typeof render === 'function') render(); else iniciar(); } catch (e) {} };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => setTimeout(trocarCapaAntiga, 0)); else setTimeout(trocarCapaAntiga, 0);
  setTimeout(trocarCapaAntiga, 400);

  const css = document.createElement('style');
  css.textContent = `
  .en-capa{position:relative;min-height:100vh;display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.05fr);background:#F3F4F7;color:#0F172A;font-family:var(--fonte,Inter,system-ui,sans-serif);overflow:hidden}
  .en-esq{padding:56px clamp(28px,6vw,96px) 90px;display:flex;flex-direction:column;justify-content:center;position:relative;z-index:2}
  .en-logo{position:absolute;top:34px;left:clamp(28px,6vw,96px);display:flex;align-items:center;gap:10px;font-weight:900;font-size:1.35rem;color:#0F172A}
  .en-logo i{width:38px;height:38px;border-radius:12px;background:#16A34A;display:grid;place-items:center;font-style:normal;box-shadow:0 8px 18px rgba(22,163,74,.35)}
  .en-tag{display:inline-flex;align-self:flex-start;align-items:center;gap:8px;background:#DCFCE7;color:#166534 !important;font-weight:800;font-size:.72rem;letter-spacing:.1em;text-transform:uppercase;padding:7px 14px;border-radius:999px}
  .en-tag i{width:7px;height:7px;border-radius:50%;background:#16A34A;animation:en-pulsa 1.6s infinite}
  @keyframes en-pulsa{50%{box-shadow:0 0 0 6px rgba(22,163,74,.18)}}
  .en-tit{margin:18px 0 0 !important;font-family:Inter,'Segoe UI',system-ui,sans-serif !important;font-size:clamp(2.6rem,4.6vw,4.4rem) !important;line-height:1 !important;letter-spacing:-.045em;font-weight:900 !important;color:#0F172A !important;-webkit-text-fill-color:#0F172A}
  .en-tit span{display:block;color:#16A34A !important;-webkit-text-fill-color:#16A34A}
  .en-sub{margin:18px 0 0 !important;font-size:1.05rem !important;color:#475569 !important;max-width:540px;line-height:1.55}
  .en-cont{margin-top:32px;display:flex;align-items:center;gap:18px;background:#0F172A !important;color:#fff !important;border:0;border-radius:22px;padding:18px 22px;max-width:580px;width:100%;text-align:left;cursor:pointer;box-shadow:0 22px 40px rgba(15,23,42,.25);transition:transform .2s,box-shadow .2s;font-family:inherit}
  .en-cont:hover{transform:translateY(-3px);box-shadow:0 28px 50px rgba(15,23,42,.32)}
  .en-esc{width:62px;height:62px;border-radius:16px;background:rgba(255,255,255,.08);display:grid;place-items:center;flex-shrink:0}
  .en-ct{flex:1;min-width:0}.en-ct small{display:block;color:#86EFAC !important;font-weight:800;font-size:.68rem;letter-spacing:.12em;text-transform:uppercase}
  .en-ct b{display:block;font-size:1.5rem;color:#fff !important;margin-top:2px}.en-ct em{display:block;font-style:normal;color:#94A3B8 !important;font-size:.82rem;margin-top:2px}
  .en-go{background:#22C55E;color:#fff;border-radius:999px;padding:12px 22px;font-weight:900;white-space:nowrap}
  .en-ops{margin-top:14px;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;max-width:580px;width:100%}
  .en-secret-o{font-style:inherit;font-weight:inherit;color:inherit;-webkit-text-fill-color:inherit;cursor:inherit;user-select:none}
  .en-pass-ov{position:fixed;inset:0;z-index:2147483000;background:rgba(15,23,42,.58);display:flex;align-items:center;justify-content:center;padding:16px}
  .en-pass-box{background:#fff;color:#0F172A;border:1px solid #E2E8F0;border-radius:18px;padding:22px 24px;width:100%;max-width:340px;box-shadow:0 24px 60px rgba(15,23,42,.35);font-family:var(--fonte,Inter,system-ui,sans-serif)}
  .en-pass-box h3{margin:0 0 6px;font-size:1.1rem;font-weight:900;color:#0F172A}
  .en-pass-box p{margin:0 0 14px;font-size:.82rem;color:#64748B}
  .en-pass-box input{width:100%;box-sizing:border-box;height:42px;border:1.5px solid #CBD5E1;border-radius:10px;padding:0 12px;font-size:16px;color:#0F172A;outline:none}
  .en-pass-box input:focus{border-color:#16A34A}
  .en-pass-err{min-height:18px;margin-top:6px;font-size:.78rem;font-weight:700;color:#DC2626}
  .en-pass-acts{display:flex;gap:8px;justify-content:flex-end;margin-top:12px}
  .en-pass-acts button{height:38px;padding:0 16px;border-radius:10px;font-weight:800;font-size:.84rem;cursor:pointer;border:1px solid #E2E8F0;background:#F8FAFC;color:#334155}
  .en-pass-acts button.ok{background:#16A34A;border-color:#16A34A;color:#fff}
  .en-op{background:#fff !important;border:1px solid #E5E7EB !important;border-radius:18px;padding:16px;text-align:left;cursor:pointer;color:#0F172A !important;font-family:inherit;transition:transform .2s,box-shadow .2s,border-color .2s}
  .en-op:hover{transform:translateY(-3px);box-shadow:0 14px 28px rgba(15,23,42,.1);border-color:#86EFAC !important}
  .en-op i{font-style:normal;font-size:1.35rem;display:block}.en-op b{display:block;margin-top:8px;font-size:.95rem;color:#0F172A !important}.en-op small{color:#64748B !important;font-size:.76rem}
  .en-op.prim{background:#16A34A !important;border-color:#16A34A !important}.en-op.prim b,.en-op.prim small,.en-op.prim i{color:#fff !important}
  .en-esq .erro{margin-top:12px}
  .en-dir{position:relative;overflow:hidden;background:linear-gradient(180deg,#070B14 0%,#0C1424 26%,#0E2A1B 52%,#0B2416 100%)}
  .en-arq{position:absolute;left:-4%;right:-4%;top:9%;height:31%;border-top:6px solid #1E293B;
    background:radial-gradient(circle,var(--en-c1,#16A34A) 1.5px,transparent 2.2px) 0 0/9px 8px,radial-gradient(circle,#E2E8F0 1.3px,transparent 2px) 4px 3px/11px 9px,radial-gradient(circle,var(--en-c2,#fff) 1.2px,transparent 2px) 2px 5px/13px 10px,linear-gradient(180deg,#1E293B,#0F172A);
    -webkit-mask:linear-gradient(180deg,#000 55%,transparent);mask:linear-gradient(180deg,#000 55%,transparent);opacity:.85;animation:en-torcida 2.4s steps(2) infinite}
  .en-arq i{position:absolute;left:0;right:0;top:-6px;height:22px;background:linear-gradient(180deg,#334155,transparent)}
  @keyframes en-torcida{50%{background-position:1px -1px,5px 2px,3px 4px,0 0}}
  .en-refl{position:absolute;top:2%;width:170px;height:60px;border-radius:10px;background:repeating-linear-gradient(90deg,#FFFDF0 0 18px,#CBD5E1 18px 22px);box-shadow:0 0 50px 20px rgba(255,253,230,.45),0 0 140px 60px rgba(255,253,230,.18);opacity:.95}
  .en-refl.e{left:6%;transform:rotate(-8deg)}.en-refl.d{right:6%;transform:rotate(8deg)}
  .en-luz{position:absolute;inset:0;pointer-events:none;background:radial-gradient(ellipse 45% 50% at 12% 4%,rgba(255,253,230,.22),transparent 70%),radial-gradient(ellipse 45% 50% at 88% 4%,rgba(255,253,230,.22),transparent 70%),radial-gradient(ellipse 70% 40% at 50% 100%,rgba(0,0,0,.35),transparent)}
  .en-cena{position:absolute;inset:0;perspective:900px;perspective-origin:50% 0%}
  .en-campo{position:absolute;left:50%;bottom:-6%;width:88%;aspect-ratio:68/100;transform-origin:50% 100%;transform:translateX(-50%) rotateX(63deg);transform-style:preserve-3d;border-radius:6px;
    background:radial-gradient(ellipse at 50% 60%,rgba(255,255,255,.10),transparent 60%),repeating-linear-gradient(0deg,#3DAA61 0 6.25%,#33994F 6.25% 12.5%);box-shadow:0 0 0 14px #2C8A48,0 40px 80px rgba(0,0,0,.5);animation:en-cam 14s ease-in-out infinite}
  @keyframes en-cam{0%,100%{transform:translateX(-50%) rotateX(63deg)}50%{transform:translateX(-50%) rotateX(60.5deg)}}
  .en-linhas,.en-setas{position:absolute;inset:0;width:100%;height:100%}
  .en-linhas g{stroke:rgba(255,255,255,.85);stroke-width:.35}
  .en-j{position:absolute;width:0;height:0;transform-style:preserve-3d}
  .en-sombra{position:absolute;width:30px;height:12px;left:-15px;top:-6px;border-radius:50%;background:rgba(0,0,0,.38);filter:blur(1.5px)}
  .en-bon{position:absolute;left:-13px;bottom:0;width:26px;height:58px;transform-origin:50% 100%;transform:rotateX(-63deg)}
  .en-cab{position:absolute;left:7.5px;top:0;width:11px;height:12px;border-radius:50% 50% 45% 45%;background:#E8B98F;box-shadow:inset -2px -2px 0 rgba(0,0,0,.12)}
  .en-cabelo{position:absolute;left:7px;top:-1px;width:12px;height:5px;border-radius:6px 6px 2px 2px;background:#2B1A10}
  .en-j.r .en-cab{background:#B47A4E}.en-j.r .en-cabelo{background:#111}
  .en-cam{position:absolute;left:0;top:11px;width:26px;height:20px;background:var(--c1);clip-path:polygon(0 22%,26% 0,74% 0,100% 22%,90% 50%,78% 42%,78% 100%,22% 100%,22% 42%,10% 50%);display:grid;place-items:center}
  .en-cam:after{content:"";position:absolute;inset:0;background:linear-gradient(90deg,rgba(255,255,255,.18),transparent 40%,rgba(0,0,0,.18))}
  .en-cam b{font:900 8px/1 Inter,sans-serif;color:var(--c2);position:relative;z-index:1;margin-top:3px}
  .en-cal{position:absolute;left:6px;top:30px;width:14px;height:8px;border-radius:1px 1px 3px 3px;background:var(--c2)}
  .en-j.r .en-cal{background:#0F172A}
  .en-perna{position:absolute;top:36px;width:5px;height:21px;border-radius:2px;background:#E8B98F;transform-origin:50% 0;overflow:hidden}
  .en-j.r .en-perna{background:#B47A4E}
  .en-perna s{position:absolute;left:0;right:0;bottom:0;height:62%;background:var(--c1);border-bottom:3px solid #0F172A}
  .en-j.r .en-perna s{background:#F8FAFC}
  .en-perna.e{left:7px}.en-perna.d{left:14px}
  .en-j.corre .en-perna.e{animation:en-passo .38s infinite alternate ease-in-out}
  .en-j.corre .en-perna.d{animation:en-passo .38s infinite alternate-reverse ease-in-out}
  .en-j.corre .en-bon{animation:en-pula .19s infinite alternate}
  @keyframes en-passo{from{transform:rotate(24deg)}to{transform:rotate(-24deg)}}
  @keyframes en-pula{from{margin-bottom:0}to{margin-bottom:2px}}
  .en-bola{position:absolute;width:0;height:0;transform-style:preserve-3d}
  .en-bsom{position:absolute;width:12px;height:6px;left:-6px;top:-3px;border-radius:50%;background:rgba(0,0,0,.45)}
  .en-bola i{position:absolute;left:0;top:0;width:12px;height:12px;border-radius:50%;background:radial-gradient(circle at 35% 35%,#fff 0 40%,#E2E8F0 41% 70%,#94A3B8 100%);box-shadow:0 0 0 1px rgba(0,0,0,.3),0 0 10px rgba(255,255,255,.5);transform:translate(-50%,-100%)}
  .en-card{position:absolute;z-index:3;background:rgba(15,23,42,.72);backdrop-filter:blur(10px);border:1px solid rgba(255,255,255,.14);border-radius:16px;padding:12px 16px;box-shadow:0 20px 40px rgba(0,0,0,.35);color:#fff;animation:en-flut 5s ease-in-out infinite}
  .en-card small{display:block;color:#86EFAC;font-size:.68rem;font-weight:800;letter-spacing:.1em;text-transform:uppercase}.en-card b{display:block;font-size:.98rem;color:#fff;margin-top:2px}.en-card em{display:block;font-style:normal;color:#CBD5E1;font-size:.76rem}
  .en-c1{left:4%;top:15%}.en-c2{right:4%;top:15%;animation-delay:-2.5s}
  .en-c3{left:50%;top:15%;transform:translateX(-50%) scale(.6);opacity:0;background:#FDE047;color:#0F172A;border:0;animation:none;text-align:center}
  .en-c3 b,.en-c3 em{color:#0F172A !important}
  .en-c3.on{animation:en-gol 1.6s ease-out}
  .en-c3 b{font-size:1.3rem}
  @keyframes en-gol{0%{opacity:0;transform:translateX(-50%) scale(.6)}15%{opacity:1;transform:translateX(-50%) scale(1.08)}70%{opacity:1;transform:translateX(-50%) scale(1)}100%{opacity:0;transform:translateX(-50%) scale(.9)}}
  @keyframes en-flut{50%{transform:translateY(-8px)}}
  .en-faixa{position:absolute;left:0;right:0;bottom:0;z-index:4;display:flex;white-space:nowrap;overflow:hidden;background:#0F172A;color:#94A3B8;font-weight:800;font-size:.72rem;letter-spacing:.14em;padding:12px 0}
  .en-faixa span{animation:en-rola 40s linear infinite;padding-right:20px}
  @keyframes en-rola{to{transform:translateX(-100%)}}
  @media (max-width:980px){ .en-capa{grid-template-columns:1fr} .en-dir{min-height:420px} .en-esq{padding-top:100px} }
  @media (max-width:560px){ .en-ops{grid-template-columns:1fr} .en-card{display:none} }
  @media (prefers-reduced-motion: reduce){ .en-campo,.en-card,.en-faixa span{animation:none !important} }
  `;
  document.head.appendChild(css);
})();
