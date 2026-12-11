/* =====================================================================
   FootVR · v3.33 · MODO "TRANSMISSÃO" NA PARTIDA
   Quarto visual do campo (ao lado de Tático 2D, Estádio e 3D TV): o mesmo estilo da tela de entrada,
   com estádio à noite, refletores, torcida e bonecos em pé correndo. As posições vêm da própria partida
   (pt._posLive e pt.bola, calculadas a cada lance), suavizadas para o movimento ficar contínuo.
   ===================================================================== */
(function(){
  'use strict';
  const escH = s => (typeof esc === 'function' ? esc(s) : String(s == null ? '' : s));
  let cena = null;

  function figura(k, i, c1, c2, num, gk){
    const cam = gk ? (k === 'h' ? '#F59E0B' : '#22D3EE') : c1;
    return `<div class="tr-j ${k}" id="tr-${k}-${i}"><span class="tr-sombra"></span><span class="tr-anel"></span><div class="tr-bon" style="--c1:${cam};--c2:${c2}"><i class="tr-perna e"><s></s></i><i class="tr-perna d"><s></s></i><i class="tr-cal"></i><i class="tr-cam"><b>${num || ''}</b></i><i class="tr-cab"></i></div></div>`;
  }
  function montar(box, pt){
    const th = S.teams[pt.h], ta = S.teams[pt.a];
    const [ch, ca] = window.FOOTVR_CORES_BARRAS ? FOOTVR_CORES_BARRAS(th, ta) : [th.c1 || '#16A34A', ta.c1 || '#F8FAFC'];
    const sec = (t, c) => [t.c1, t.c2, '#ffffff', '#0F172A'].find(x => x && x.toLowerCase() !== String(c).toLowerCase()) || '#ffffff';
    let jog = '';
    ['h', 'a'].forEach(k => {
      const L = pt.lados[k], t = S.teams[L.tid], c1 = k === 'h' ? ch : ca, c2 = sec(t, c1);
      for (let i = 0; i < 11; i++) { const pid = L.campo[i], p = pid && typeof window.jog === 'function' ? window.jog(t, pid) : null; jog += figura(k, i, c1, c2, p ? p.num : '', i === 0); }
    });
    box.innerHTML = `<div class="tr-ceu"></div><div class="tr-arq" style="--a1:${ch};--a2:${ca}"></div><div class="tr-refl e"></div><div class="tr-refl d"></div>
      <div class="tr-cena"><div class="tr-campo">
        <svg class="tr-linhas" viewBox="0 0 105 68" preserveAspectRatio="none"><g fill="none" stroke="rgba(255,255,255,.85)" stroke-width=".35">
          <rect x="1" y="1" width="103" height="66"/><line x1="52.5" y1="1" x2="52.5" y2="67"/><circle cx="52.5" cy="34" r="9.15"/>
          <rect x="1" y="13.85" width="16.5" height="40.3"/><rect x="1" y="24.85" width="5.5" height="18.3"/><rect x="87.5" y="13.85" width="16.5" height="40.3"/><rect x="98.5" y="24.85" width="5.5" height="18.3"/>
          <path d="M17.5 26.7 A9.15 9.15 0 0 1 17.5 41.3"/><path d="M87.5 26.7 A9.15 9.15 0 0 0 87.5 41.3"/></g>
          <circle cx="52.5" cy="34" r=".5" fill="#fff"/><rect x="-1.2" y="30.3" width="2.2" height="7.4" fill="rgba(255,255,255,.35)" stroke="#fff" stroke-width=".3"/><rect x="104" y="30.3" width="2.2" height="7.4" fill="rgba(255,255,255,.35)" stroke="#fff" stroke-width=".3"/></svg>
        ${jog}<div class="tr-bola" id="tr-bola"><span class="tr-bsom"></span><i></i></div>
      </div></div>
      <div class="tr-bug"><span class="t" style="--c:${ch}">${escH(th.short || th.name.slice(0, 3))}</span><b id="tr-placar">0 - 0</b><span class="t" style="--c:${ca}">${escH(ta.short || ta.name.slice(0, 3))}</span><em id="tr-min">0'</em></div>
      <div class="tr-port" id="tr-port"></div>`;
    cena = { box, pt, pos: { h: [], a: [] }, bola: { x: 50, y: 50 }, raf: 0 };
    loop();
  }
  function loop(){
    if (!cena) return;
    const c = cena;
    if (!document.body.contains(c.box) || !live || live.meu !== c.pt || ui.visual !== 'transm') { cancelAnimationFrame(c.raf); cena = null; return; }
    const pt = c.pt, P = pt._posLive || { h: [], a: [] };
    ['h', 'a'].forEach(k => {
      const L = pt.lados[k];
      for (let i = 0; i < 11; i++) {
        const el = document.getElementById(`tr-${k}-${i}`); if (!el) continue;
        if (!L.campo[i]) { el.style.display = 'none'; continue; }
        const alvo = P[k] && P[k][i]; if (!alvo) continue;
        const cur = c.pos[k][i] || (c.pos[k][i] = { x: alvo.x, y: alvo.y });
        const dx = alvo.x - cur.x, dy = alvo.y - cur.y;
        cur.x += dx * .08; cur.y += dy * .08;
        el.style.display = ''; el.style.left = cur.x + '%'; el.style.top = cur.y + '%'; el.style.zIndex = Math.round(cur.y * 10);
        el.classList.toggle('corre', Math.hypot(dx, dy) > .35);
        el.classList.toggle('port', !!alvo.portador);
      }
    });
    if (pt.bola) {
      const b = c.bola; b.x += (pt.bola.x - b.x) * .12; b.y += (pt.bola.y - b.y) * .12;
      const be = document.getElementById('tr-bola'); if (be) { be.style.left = b.x + '%'; be.style.top = b.y + '%'; be.style.zIndex = Math.round(b.y * 10) + 5; }
    }
    const gh = pt.gols.filter(g => g.t === 'h').length, ga = pt.gols.length - gh;
    const pe = document.getElementById('tr-placar'); if (pe) pe.textContent = `${gh} - ${ga}`;
    const me = document.getElementById('tr-min'); if (me) me.textContent = (typeof minTxt === 'function' ? minTxt(pt) : pt.min) + "'";
    const po = document.getElementById('tr-port'); if (po) { const pl = pt._portadorLive; po.textContent = pl && pl.p ? '● ' + pl.p.name : ''; po.style.opacity = pl && pl.p ? 1 : 0; }
    c.raf = requestAnimationFrame(loop);
  }
  function garantir(){
    try {
      if (typeof tela === 'undefined' || tela !== 'jogo' || ui.visual !== 'transm' || !live || !live.meu) return;
      const box = document.getElementById('tr-palco'); if (!box) return;
      if (!cena || cena.box !== box || !box.querySelector('.tr-campo')) montar(box, live.meu);
    } catch (e) {}
  }
  if (typeof atualizarLive === 'function') { const _al = atualizarLive; atualizarLive = function(){ const r = _al.apply(this, arguments); garantir(); return r; }; }
  if (typeof render === 'function') { const _r = render; render = function(){ const r = _r.apply(this, arguments); setTimeout(garantir, 0); return r; }; }

  const css = document.createElement('style');
  css.textContent = `
  .tr-palco{position:relative;height:440px;border-radius:18px;overflow:hidden;background:linear-gradient(180deg,#050A14 0%,#0C1424 30%,#0E2A1B 60%,#0B2416 100%);margin-bottom:10px}
  .tr-arq{position:absolute;left:-3%;right:-3%;top:4%;height:34%;border-top:5px solid #1E293B;
    background:radial-gradient(circle,var(--a1) 1.5px,transparent 2.2px) 0 0/9px 8px,radial-gradient(circle,#E2E8F0 1.3px,transparent 2px) 4px 3px/11px 9px,radial-gradient(circle,var(--a2) 1.3px,transparent 2.2px) 2px 5px/13px 10px,linear-gradient(180deg,#1E293B,#0F172A);
    -webkit-mask:linear-gradient(180deg,#000 50%,transparent);mask:linear-gradient(180deg,#000 50%,transparent);opacity:.85;animation:tr-torcida 2.2s steps(2) infinite}
  @keyframes tr-torcida{50%{background-position:1px -1px,5px 2px,3px 4px,0 0}}
  .tr-refl{position:absolute;top:2%;width:150px;height:40px;border-radius:8px;background:repeating-linear-gradient(90deg,#FFFDF0 0 16px,#CBD5E1 16px 20px);box-shadow:0 0 40px 16px rgba(255,253,230,.4),0 0 120px 50px rgba(255,253,230,.15)}
  .tr-refl.e{left:8%}.tr-refl.d{right:8%}
  .tr-cena{position:absolute;inset:0;perspective:1000px;perspective-origin:50% 0%}
  .tr-campo{position:absolute;left:50%;bottom:4%;width:92%;aspect-ratio:105/68;transform-origin:50% 100%;transform:translateX(-50%) rotateX(56deg);transform-style:preserve-3d;
    background:radial-gradient(ellipse at 50% 55%,rgba(255,255,255,.1),transparent 65%),repeating-linear-gradient(90deg,#3DAA61 0 5%,#33994F 5% 10%);box-shadow:0 0 0 12px #2C8A48,0 30px 60px rgba(0,0,0,.5);border-radius:4px}
  .tr-linhas{position:absolute;inset:0;width:100%;height:100%;overflow:visible}
  .tr-j{position:absolute;width:0;height:0;transform-style:preserve-3d;transition:none}
  .tr-sombra{position:absolute;width:20px;height:8px;left:-10px;top:-4px;border-radius:50%;background:rgba(0,0,0,.4)}
  .tr-anel{position:absolute;width:26px;height:12px;left:-13px;top:-6px;border-radius:50%;border:2px solid #FDE047;opacity:0}
  .tr-j.port .tr-anel{opacity:1;box-shadow:0 0 10px #FDE047}
  .tr-bon{position:absolute;left:-9px;bottom:0;width:18px;height:40px;transform-origin:50% 100%;transform:rotateX(-56deg)}
  .tr-cab{position:absolute;left:5px;top:0;width:8px;height:8px;border-radius:50%;background:#D9A47A}
  .tr-j.a .tr-cab{background:#9C6B47}
  .tr-cam{position:absolute;left:0;top:7px;width:18px;height:14px;background:var(--c1);clip-path:polygon(0 22%,26% 0,74% 0,100% 22%,90% 50%,78% 42%,78% 100%,22% 100%,22% 42%,10% 50%);display:grid;place-items:center}
  .tr-cam b{font:900 6px/1 Inter,sans-serif;color:var(--c2);margin-top:2px}
  .tr-cal{position:absolute;left:4px;top:20px;width:10px;height:6px;border-radius:1px 1px 2px 2px;background:var(--c2)}
  .tr-perna{position:absolute;top:25px;width:4px;height:15px;border-radius:2px;background:#D9A47A;transform-origin:50% 0;overflow:hidden}
  .tr-perna s{position:absolute;left:0;right:0;bottom:0;height:60%;background:var(--c1);border-bottom:2px solid #0F172A}
  .tr-perna.e{left:5px}.tr-perna.d{left:10px}
  .tr-j.corre .tr-perna.e{animation:tr-passo .36s infinite alternate ease-in-out}
  .tr-j.corre .tr-perna.d{animation:tr-passo .36s infinite alternate-reverse ease-in-out}
  @keyframes tr-passo{from{transform:rotate(24deg)}to{transform:rotate(-24deg)}}
  .tr-bola{position:absolute;width:0;height:0;transform-style:preserve-3d}
  .tr-bsom{position:absolute;width:8px;height:4px;left:-4px;top:-2px;border-radius:50%;background:rgba(0,0,0,.45)}
  .tr-bola i{position:absolute;left:-4px;top:-9px;width:8px;height:8px;border-radius:50%;background:radial-gradient(circle at 35% 35%,#fff 0 45%,#CBD5E1 46% 100%);box-shadow:0 0 6px rgba(255,255,255,.6);transform:rotateX(-56deg);transform-origin:50% 100%}
  .tr-bug{position:absolute;left:14px;top:14px;z-index:5;display:flex;align-items:center;gap:8px;background:rgba(15,23,42,.85);backdrop-filter:blur(6px);border:1px solid rgba(255,255,255,.15);border-radius:10px;padding:6px 10px;color:#fff;font:800 .82rem Inter,sans-serif}
  .tr-bug .t{padding-left:8px;border-left:4px solid var(--c)}
  .tr-bug b{background:#fff;color:#0F172A;border-radius:6px;padding:2px 8px;font-weight:900}
  .tr-bug em{font-style:normal;color:#FDE047;margin-left:4px}
  .tr-port{position:absolute;right:14px;top:14px;z-index:5;background:rgba(15,23,42,.85);color:#FDE047;border-radius:10px;padding:6px 12px;font:800 .8rem Inter,sans-serif;transition:opacity .3s}
  @media (max-width:760px){ .tr-palco{height:300px} }
  `;
  document.head.appendChild(css);
})();
