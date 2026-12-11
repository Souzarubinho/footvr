/* =====================================================================
   FootVR · v3.92 · PARTIDA E PÊNALTIS NO VISUAL NOVO (protótipos aprovados)
   Um só palco em canvas para as 4 visões da partida ao vivo:
     Tático (2D) · Estádio · 3D TV (câmeras TV, Panorâmica, Atrás do Gol, Drone) · Transmissão.
   O motor da partida continua o mesmo: este módulo só desenha. Ele lê a cada quadro
     - a formação de cada lado (pt.lados[k].slots / campo),
     - a bola do motor (pt.bola) e a posse (pt.momento),
     - os gols (pt.gols) e os lances (pt.lances: chance, escanteio, cartão),
   e anima por cima disso: jogadores que se afastam uns dos outros, passes, finalizações e comemoração.
   Pênaltis (disputa e pênalti no jogo): cena 3D atrás do batedor. Mira com o mouse, medidor de força
   (forte demais pode ir por cima, fraco demais fica fácil para o goleiro) e, defendendo, clique onde pular.
   A decisão continua sendo a do jogo (executarCobranca / resolverChute).
   ===================================================================== */
(function(){
  'use strict';
  if (typeof atualizarLive !== 'function') return;
  const W = 105, H = 68;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, k) => a + (b - a) * k;
  const rnd = (a, b) => a + Math.random() * (b - a);
  const H$ = s => (typeof esc === 'function' ? esc(String(s == null ? '' : s)) : String(s == null ? '' : s));

  /* ------------------------------------------------------------------
     uniformes: listras dos clubes conhecidos (só com a camisa 1)
     ------------------------------------------------------------------ */
  const nrm = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  const LISTRAS = {
    'fluminense': ['v', ['#7a1c2e', '#0f6b3c', '#ffffff']], 'flamengo': ['h', ['#c8102e', '#111111']],
    'botafogo': ['v', ['#111111', '#ffffff']], 'atletico-mg': ['v', ['#111111', '#ffffff']], 'atletico mineiro': ['v', ['#111111', '#ffffff']],
    'gremio': ['v', ['#0d80bf', '#111111', '#ffffff']], 'juventus': ['v', ['#111111', '#ffffff']], 'internazionale': ['v', ['#0068a8', '#111111']],
    'ac milan': ['v', ['#c8102e', '#111111']], 'barcelona': ['v', ['#a50044', '#004d98']], 'atletico madrid': ['v', ['#cb3524', '#ffffff']],
    'newcastle': ['v', ['#111111', '#ffffff']], 'athletic club': ['v', ['#ee2523', '#ffffff']], 'sporting': ['h', ['#008057', '#ffffff']]
  };
  function kit(t, k){
    const u = typeof corUni === 'function' ? corUni(t) : { c1: t.c1, c2: t.c2 };
    const l = LISTRAS[nrm(t.name)], titular = String(u.c1).toLowerCase() === String(t.c1).toLowerCase();
    const c2 = u.c2 && String(u.c2).toLowerCase() !== String(u.c1).toLowerCase() ? u.c2 : '#ffffff';
    return { c1: u.c1 || '#16a34a', c2, estilo: titular && l ? l[0] : 'liso', cores: titular && l ? l[1] : [u.c1], calcao: titular && l && nrm(t.name) === 'flamengo' ? '#ffffff' : c2, gk: k === 'h' ? '#f59e0b' : '#22d3ee', sig: t.short || t.name.slice(0, 3).toUpperCase(), nome: t.name };
  }

  /* ------------------------------------------------------------------
     câmera 3D e desenho básico (mundo: X = comprimento, Y = altura, Z = largura)
     ------------------------------------------------------------------ */
  let ctx = null, cw = 0, ch = 0, dpr = 1;
  const cam = { pos: [0, 0, 0], f: 1, fw: [0, 0, 1], r: [1, 0, 0], u: [0, 1, 0], cur: null };
  function setCam(pos, tgt, focal, suave){
    if (suave && cam.cur) { for (let i = 0; i < 3; i++) { cam.cur.pos[i] = lerp(cam.cur.pos[i], pos[i], suave); cam.cur.tgt[i] = lerp(cam.cur.tgt[i], tgt[i], suave); } cam.cur.f = lerp(cam.cur.f, focal, suave); }
    else cam.cur = { pos: pos.slice(), tgt: tgt.slice(), f: focal };
    const c = cam.cur; cam.pos = c.pos; cam.f = c.f;
    let fx = c.tgt[0] - c.pos[0], fy = c.tgt[1] - c.pos[1], fz = c.tgt[2] - c.pos[2], n = Math.hypot(fx, fy, fz);
    cam.fw = [fx / n, fy / n, fz / n];
    let rx = cam.fw[2], rz = -cam.fw[0]; n = Math.hypot(rx, rz) || 1; cam.r = [rx / n, 0, rz / n];
    const f = cam.fw, r = cam.r; cam.u = [f[1] * r[2] - f[2] * r[1], f[2] * r[0] - f[0] * r[2], f[0] * r[1] - f[1] * r[0]];
  }
  function pj(x, y, z){
    const dx = x - cam.pos[0], dy = y - cam.pos[1], dz = z - cam.pos[2];
    const zc = dx * cam.fw[0] + dy * cam.fw[1] + dz * cam.fw[2]; if (zc < .4) return null;
    const xc = dx * cam.r[0] + dy * cam.r[1] + dz * cam.r[2], yc = dx * cam.u[0] + dy * cam.u[1] + dz * cam.u[2];
    return { x: cw / 2 + xc / zc * cam.f, y: ch / 2 - yc / zc * cam.f, s: cam.f / zc, z: zc };
  }
  function poly(pts, fill){
    const q = pts.map(p => pj(p[0], p[1], p[2])); if (q.some(v => !v)) return false;
    ctx.beginPath(); q.forEach((v, i) => i ? ctx.lineTo(v.x, v.y) : ctx.moveTo(v.x, v.y)); ctx.closePath(); ctx.fillStyle = fill; ctx.fill(); return true;
  }
  function linha3(pts){
    ctx.beginPath(); let on = false;
    pts.forEach(p => { const v = pj(p[0], p[1], p[2]); if (!v) { on = false; return; } on ? ctx.lineTo(v.x, v.y) : ctx.moveTo(v.x, v.y); on = true; });
    ctx.stroke();
  }
  const arco = (cx, cz, r, a0, a1, n = 36) => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + (a1 - a0) * i / n; return [cx + Math.cos(a) * r, 0, cz + Math.sin(a) * r]; });
  function pill(txt, x, y, destaque, px){
    ctx.font = `800 ${px}px system-ui,sans-serif`; const w = ctx.measureText(txt).width + px * .9, h = px * 1.55;
    ctx.fillStyle = destaque ? '#facc15' : 'rgba(15,23,42,.82)';
    ctx.beginPath(); ctx.roundRect(x - w / 2, y - h, w, h, h / 2); ctx.fill();
    ctx.fillStyle = destaque ? '#111' : '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(txt, x, y - h / 2);
    return { x: x - w / 2, y: y - h, w, h };
  }
  function medirPill(txt, x, y, px){ ctx.font = `800 ${px}px system-ui,sans-serif`; const w = ctx.measureText(txt).width + px * .9, h = px * 1.55; return { x: x - w / 2, y: y - h, w, h }; }
  const sobrepoe = (a, l) => l.some(b => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h);
  const sobrenome = n => String(n || '').split(' ').slice(-1)[0];
  function ceu(dia){
    const g = ctx.createLinearGradient(0, 0, 0, ch);
    if (dia) { g.addColorStop(0, '#7dd3fc'); g.addColorStop(1, '#bae6fd'); } else { g.addColorStop(0, '#020617'); g.addColorStop(1, '#0f172a'); }
    ctx.fillStyle = g; ctx.fillRect(0, 0, cw, ch);
  }
  function refletores(){
    [[.12, .06], [.38, .03], [.62, .03], [.88, .06]].forEach(([x, y]) => {
      const g = ctx.createRadialGradient(cw * x, ch * y, 0, cw * x, ch * y, ch * .35);
      g.addColorStop(0, 'rgba(255,255,240,.5)'); g.addColorStop(1, 'rgba(255,255,240,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, cw, ch);
      ctx.fillStyle = '#fffbe6'; for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) ctx.fillRect(cw * x - 18 * dpr + i * 9 * dpr, ch * y + j * 7 * dpr, 7 * dpr, 5 * dpr);
    });
  }

  /* ------------------------------------------------------------------
     DIRETOR DA PARTIDA: transforma o estado do motor em movimento contínuo
     ------------------------------------------------------------------ */
  const V = { pt: null, sig: '', jog: [], bola: { x: 52.5, y: 34, h: 0, owner: null, fl: null }, trail: [], evt: null, gols: 0, lances: 0, kickoff: 0, celebra: 0, golDe: null, kits: null, torcida: null };
  const possMotor = pt => (pt.momento && pt.momento.length ? pt.momento.slice(-3).reduce((a, b) => a + b, 0) / Math.min(3, pt.momento.length) : 0) >= 0 ? 'h' : 'a';
  const possDe = pt => (V.narr && V.narr.t > 0 ? V.narr.k : possMotor(pt));
  const ancora = (k, s) => { const X = k === 'h' ? (100 - s.y) * .5 + 2 : 100 - ((100 - s.y) * .5 + 2), Y = k === 'h' ? s.x : 100 - s.x; return [X * 1.05, Y * .68]; };
  function evento(txt, cor, t){ V.evt = { txt, t: t || 2.6, cor: cor || '#fff' }; }

  function montarJogadores(pt){
    const sig = ['h', 'a'].map(k => pt.lados[k].campo.join(',') + '|' + pt.lados[k].slots.map(s => s.x + ':' + s.y).join(',')).join('#');
    if (V.pt === pt && V.sig === sig) return;
    const antigos = new Map(V.pt === pt ? V.jog.map(o => [o.k + o.pid, o]) : []);
    if (V.pt !== pt) { V.gols = pt.gols.length; V.lances = pt.lances.length; V.bola = { x: 52.5, y: 34, h: 0, owner: null, fl: null }; V.trail = []; V.evt = null; V.kickoff = 0; V.celebra = 0; cam.cur = null; }
    V.pt = pt; V.sig = sig;
    V.kits = { h: kit(S.teams[pt.h], 'h'), a: kit(S.teams[pt.a], 'a') };
    const lista = [];
    ['h', 'a'].forEach(k => {
      const L = pt.lados[k], t = S.teams[L.tid];
      L.slots.forEach((s, i) => {
        const pid = L.campo[i]; if (!pid) return;
        const p = typeof jog === 'function' ? jog(t, pid) : null; if (!p) return;
        const [ax, ay] = ancora(k, s), velho = antigos.get(k + pid);
        let hs = 0; String(pid).split('').forEach(c => { hs = (hs * 31 + c.charCodeAt(0)) >>> 0; });
        const visual = { pele: PELE[hs % PELE.length], cabelo: CABELO[(hs >> 3) % CABELO.length], chuteira: CHUTEIRA[(hs >> 6) % CHUTEIRA.length] };
        lista.push(velho ? Object.assign(velho, { i, ax, ay, pos: s.pos }) : Object.assign({ k, i, pid, p, name: p.name, num: (p.num || (() => { try { const t = S.teams.find(x => x && x.players && x.players.includes(p)); if (t) numerar(t); } catch (e) {} return p.num || ''; })()), pos: s.pos, ax, ay, x: ax, y: ay, vx: 0, vy: 0, ph: Math.random() * 6, dec: 1, cool: 0, dir: k === 'h' ? 1 : -1 }, visual));
      });
    });
    V.jog = lista;
    if (V.bola.owner && !lista.includes(V.bola.owner)) V.bola.owner = null;
  }
  function darBola(o){ V.bola.owner = o; V.bola.fl = null; if (o) { o.dec = rnd(.7, 1.6); o.cool = .5; } }
  function maisPerto(lst, x, y){ let b = null, d = 1e9; lst.forEach(o => { const e = Math.hypot(o.x - x, o.y - y); if (e < d) { d = e; b = o; } }); return b; }
  function passar(o, alvo){
    const b = V.bola, d = Math.hypot(alvo.x - o.x, alvo.y - o.y), dur = d / 19 + .25;
    b.owner = null;
    b.fl = { tipo: 'passe', sx: b.x, sy: b.y, tx: clamp(alvo.x + alvo.vx * dur, 1, W - 1), ty: clamp(alvo.y + alvo.vy * dur, 1, H - 1), t: 0, d: dur, arc: d > 24 ? d * .07 : .15, rec: alvo, de: o, k: o.k };
  }
  function chutar(k, gol, quem){
    const b = V.bola, gx = k === 'h' ? W + .3 : -.3;
    const ty = gol ? 34 + rnd(-3, 3) : 34 + (Math.random() < .5 ? -1 : 1) * rnd(1.5, 6);
    const de = quem || b.owner || maisPerto(V.jog.filter(o => o.k === k), b.x, b.y);
    if (de && Math.abs(b.x - gx) > 34) { b.x = k === 'h' ? rnd(80, 88) : rnd(17, 25); b.y = rnd(22, 46); }   // chute vem de perto da área
    b.owner = null;
    b.fl = { tipo: 'chute', sx: b.x, sy: b.y, tx: gx, ty, t: 0, d: .55, arc: rnd(.2, 1.1), th: rnd(.1, 1.6), gol, de, k };
  }
  /* ---------- v4.4: a tela segue a narração ----------
     Cada lance cita jogadores ("Hércules desarma Luizinho", "Kennedy finaliza", "troca passes: A → B → C").
     Antes a bola andava sozinha (passes sorteados) e a tarja mostrava outro jogador.
     Agora quem é citado recebe a bola (passe de quem está com ela, ou roubada se é do outro time),
     a sequência de passes é feita na ordem, e a finalização sai do pé de quem o lance diz. */
  function citados(txt){
    const t = ' ' + String(txt || '').normalize('NFC') + ' ', achados = [];
    V.jog.forEach(o => {
      const nome = String(o.name || ''); if (!nome) return;
      let i = t.indexOf(nome);
      if (i < 0) { const sb = sobrenome(nome); if (sb.length >= 4) { const re = new RegExp('[^\\p{L}]' + sb.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '[^\\p{L}]', 'u'); const m = re.exec(t); if (m) i = m.index + 1; } }
      if (i >= 0) achados.push({ o, i });
    });
    return achados.sort((a, b) => a.i - b.i).map(x => x.o);
  }
  function levarBola(alvo, segurar){
    const b = V.bola; if (!alvo) return;
    V.narr = { k: alvo.k, t: segurar || 3.5 };
    if (b.owner === alvo) { alvo.cool = segurar || 3.5; alvo.dec = Math.max(alvo.dec, 1.2); return; }
    const de = b.owner || (b.fl && b.fl.de) || alvo;
    if (b.fl && b.fl.tipo === 'chute') b.fl = null;
    if (Math.hypot(alvo.x - b.x, alvo.y - b.y) < 4) { darBola(alvo); alvo.cool = segurar || 3.5; return; }
    const d = Math.hypot(alvo.x - b.x, alvo.y - b.y), dur = Math.min(.9, d / 32 + .2);
    b.owner = null;
    b.fl = { tipo: 'passe', sx: b.x, sy: b.y, tx: clamp(alvo.x + alvo.vx * dur, 1, W - 1), ty: clamp(alvo.y + alvo.vy * dur, 1, H - 1), t: 0, d: dur, arc: d > 24 ? d * .06 : .15, rec: alvo, de, k: de.k, segurar: segurar || 3.5 };
  }
  // quem fica com a bola depois do lance (o primeiro citado, com exceções de falta e erro)
  function dono(txt, quem){
    if (/^\s*(?:[A-Z]{2,4}:\s*)?Falha de /.test(txt)) {   // "Falha de X na saída": a bola fica com o adversário mais perto dele
      const x = quem[0]; return maisPerto(V.jog.filter(o => o.k !== x.k && o.pos !== 'GOL'), x.x, x.y) || x;
    }
    if (quem.length > 1 && /\b(segura|derruba|puxa|empurra|acerta|atropela|chega atrasado em|comete falta em|faz falta em)\b/i.test(txt) && !/sofre falta/i.test(txt)) return quem[1];   // "X derruba Y": falta para Y
    return quem[0];
  }
  function narrar(l){
    const txt = String(l.txt || '');
    if (txt.startsWith('🎙') || txt.startsWith('🧢')) return;   // comentário sobre o jogador, não é lance
    const quem = citados(txt);
    const escanteio = l.tipo === 'esc' && /escanteio (?:\([^)]*\) )?pela (direita|esquerda)/i.test(txt);
    if (!quem.length && !escanteio) return;
    if (l.tipo === 'chance') {
      // quem finaliza: o primeiro citado do time que ataca (o lance começa com a sigla do time, ex.: "FLU: ...")
      const pref = txt.split(':')[0], k = [['h', V.kits.h], ['a', V.kits.a]].find(([, kt]) => kt && kt.sig && pref.trim() === kt.sig);
      const atirador = /^\s*(?:[A-Z]{2,4}:\s*)?Falha de /.test(txt) ? dono(txt, quem) : ((k ? quem.find(o => o.k === k[0]) : null) || quem[0]);
      V.fila = []; V.chutePend = { quem: atirador, t: V.bola.owner === atirador ? .45 : undefined };   // já está com ele: chuta logo
      levarBola(atirador, 2.5);
      return;
    }
    if (l.tipo === 'info' && txt.includes('→')) {
      // "troca passes: A → B → C": faz os passes nessa ordem
      const seq = quem.filter(o => o.k === quem[0].k);
      V.chutePend = null; levarBola(seq[0], 4); V.fila = seq.slice(1); return;
    }
    if (escanteio) {
      // escanteio: o cobrador (citado, ou um meia/atacante do time da sigla) vai até a bandeirinha do lado citado
      const pref = txt.split(':')[0].trim(), kSig = ['h', 'a'].find(k => V.kits[k] && V.kits[k].sig === pref);
      const doTime = V.jog.filter(o => o.k === (kSig || (quem[0] && quem[0].k) || 'h') && o.pos !== 'GOL');
      const cob = quem.length && /\bcobra\b|\bbate\b/.test(txt) ? dono(txt, quem) : (doTime.filter(o => /MEI|MC|ME|MD|PE|PD|ATA|SA|CA/.test(o.pos)).sort(() => Math.random() - .5)[0] || doTime[0]);
      if (!cob) return;
      const gk = V.jog.find(o => o.k === cob.k && o.pos === 'GOL'), dir = gk ? (gk.x < 52.5 ? 1 : -1) : (cob.k === 'h' ? 1 : -1);
      const cx = dir > 0 ? W - .6 : .6, dire = /direita/i.test(txt), cy = (dire === (dir > 0)) ? H - .6 : .6;
      V.fila = []; V.chutePend = null; V.bola.fl = null; V.bola.x = cx; V.bola.y = cy; V.bola.h = 0;
      cob.x = cx - dir * .9; cob.y = cy + (cy > 34 ? .9 : -.9); cob.vx = cob.vy = 0;
      darBola(cob); cob.cool = 2.2; cob.dec = 2; cob.parado = 1.8; V.narr = { k: cob.k, t: 3 };
      return;
    }
    if (l.tipo === 'info' || l.tipo === 'esc') { V.fila = []; V.chutePend = null; levarBola(dono(txt, quem), 3); return; }
  }
  function chegou(){
    const b = V.bola, f = b.fl;
    if (f.tipo === 'passe') {
      darBola(f.rec);
      if (f.segurar) { f.rec.cool = f.segurar; V.narr = { k: f.rec.k, t: f.segurar }; }
      if (V.chutePend && V.chutePend.quem === f.rec) { V.chutePend.t = .45; }
      return;
    }
    b.fl = null;
    if (f.gol) { b.x = f.tx + (f.k === 'h' ? 1.4 : -1.4); b.h = .4; V.celebra = 3.2; V.kickoff = 3.2; V.golDe = f.k; return; }
    const gk = V.jog.find(o => o.k !== f.k && o.pos === 'GOL'); darBola(gk || null); if (gk) gk.dec = 1.4;
  }
  function lerEventos(pt){
    // gols novos: finalização que entra
    while (V.gols < pt.gols.length) {
      const g = pt.gols[V.gols++], quem = V.jog.find(o => String(o.pid) === String(g.pid));
      chutar(g.t, true, quem);
      const nome = quem ? quem.name : ((jog(S.teams[pt.lados[g.t].tid], g.pid) || {}).name || '');
      evento(`GOOOL! ${nome}`, '#facc15', 3);
    }
    while (V.lances < pt.lances.length) {
      const l = pt.lances[V.lances++];
      if (V.kickoff <= 0 && (l.tipo === 'chance' || l.tipo === 'info' || l.tipo === 'esc')) narrar(l);
      if (l.tipo === 'chance') evento(String(l.txt).slice(0, 90), '#93c5fd', 3);
      else if (l.tipo === 'info' && citados(l.txt).length) evento(String(l.txt).slice(0, 90), '#fff', 2.8);
      else if (l.tipo === 'cartao') evento(`🟨 ${String(l.txt).slice(0, 70)}`, '#facc15');
      else if (l.tipo === 'vermelho') evento(`🟥 ${String(l.txt).slice(0, 70)}`, '#fca5a5');
      else if (l.tipo === 'esc') evento(String(l.txt).slice(0, 90), '#fff', 2.4);
      else if (l.tipo === 'sub') evento(String(l.txt).slice(0, 70), '#86efac');
    }
  }
  function passo(pt, dt, parado){
    const b = V.bola, P = V.jog;
    if (V.evt && (V.evt.t -= dt) <= 0) V.evt = null;
    if (V.narr && V.narr.t > 0) V.narr.t -= dt;
    if (V.chutePend && V.chutePend.t != null && b.owner === V.chutePend.quem) { V.chutePend.t -= dt; if (V.chutePend.t <= 0) { const q = V.chutePend.quem; V.chutePend = null; chutar(q.k, false, q); } }
    if (V.fila && V.fila.length && b.owner && !b.fl && b.owner.cool < 3.1) { const prox = V.fila.shift(); if (prox && prox !== b.owner) levarBola(prox, V.fila.length ? 4 : 3); }
    if (V.celebra > 0) V.celebra -= dt;
    if (!parado) lerEventos(pt);
    if (V.kickoff > 0) { V.kickoff -= dt; if (V.kickoff <= 0) { b.x = 52.5; b.y = 34; b.h = 0; const outro = V.golDe === 'h' ? 'a' : 'h'; darBola(P.filter(o => o.k === outro && o.pos !== 'GOL').sort((a, c) => Math.abs(a.x - 52.5) - Math.abs(c.x - 52.5))[0]); } }
    const RB = pt.bola ? { x: pt.bola.x * 1.05, y: pt.bola.y * .68 } : { x: 52.5, y: 34 };
    const poss = possDe(pt);
    // bola
    if (b.fl) {
      const f = b.fl; f.t += dt / f.d; const k = Math.min(1, f.t);
      b.x = lerp(f.sx, f.tx, k); b.y = lerp(f.sy, f.ty, k); b.h = f.arc * 4 * k * (1 - k) + (f.th ? f.th * k : 0);
      if (f.t >= 1) chegou();
    } else if (b.owner) {
      const o = b.owner, sp = Math.hypot(o.vx, o.vy);
      b.x = o.x + (sp > .3 ? o.vx / sp : o.dir) * .8; b.y = o.y + (sp > .3 ? o.vy / sp : 0) * .8; b.h = 0;
    } else if (V.kickoff <= 0 && !parado) darBola(maisPerto(P.filter(o => o.k === poss && o.pos !== 'GOL'), b.x, b.y));
    V.trail.push([b.x, b.y]); if (V.trail.length > 14) V.trail.shift();
    if (parado) { P.forEach(o => { o.vx *= .85; o.vy *= .85; }); return; }
    // quem marca a bola
    const defs = P.filter(o => o.k !== poss && o.pos !== 'GOL').sort((a, c) => Math.hypot(a.x - b.x, a.y - b.y) - Math.hypot(c.x - b.x, c.y - b.y));
    const chaser = V.kickoff > 0 ? null : defs[0], cobre = defs[1];
    P.forEach(o => {
      const att = o.k === poss; let tx, ty, vmax = 4.4;
      if (V.kickoff > 0) {
        tx = o.ax; ty = o.ay; vmax = 3.2;
        if (V.celebra > 0 && o.k === V.golDe && o.pos !== 'GOL') { tx = o.k === 'h' ? 96 : 9; ty = 34 + (o.i - 5) * 1.3; vmax = 6; }
      } else if (o.pos === 'GOL') { tx = o.k === 'h' ? clamp(3 + (b.x - 52) * .07, 1.5, 11) : clamp(102 + (b.x - 53) * .07, 94, 103.5); ty = 34 + (b.y - 34) * .22; vmax = 3.5; }
      else { tx = clamp(o.ax + (b.x - 52.5) * .36 + (att ? 6 : -3) * o.dir, 5, 100); ty = o.ay + (b.y - o.ay) * .2; }
      if (b.owner === o) { tx = RB.x + o.dir * 2; ty = RB.y; vmax = 5.2; }
      if (o.parado > 0) { o.parado -= dt; tx = o.x; ty = o.y; vmax = .01; }   // cobrador parado na bandeirinha
      if (o === chaser) { tx = b.x; ty = b.y; vmax = 6.2; }
      if (o === cobre) { const gx = o.k === 'h' ? 0 : W; tx = lerp(b.x, gx, .35); ty = lerp(b.y, 34, .35); vmax = 5; }
      const dx = tx - o.x, dy = ty - o.y, d = Math.hypot(dx, dy) || 1, v = vmax * Math.min(1, d / 3);
      let ax = dx / d * v, ay = dy / d * v;
      P.forEach(q => { if (q === o) return; const sx = o.x - q.x, sy = o.y - q.y, sd = Math.hypot(sx, sy); if (sd < 2.4 && sd > 0) { ax += sx / sd * (2.4 - sd) * 3; ay += sy / sd * (2.4 - sd) * 3; } });
      const kk = Math.min(1, dt * 3.2);
      o.vx += (ax - o.vx) * kk; o.vy += (ay - o.vy) * kk;
      o.x = clamp(o.x + o.vx * dt, .5, W - .5); o.y = clamp(o.y + o.vy * dt, .5, H - .5);
      o.ph += Math.hypot(o.vx, o.vy) * dt * 1.9; if (o.cool > 0) o.cool -= dt;
    });
    // posse do motor manda: se mudou, quem está perto toma a bola
    const o = b.owner;
    if (o && V.kickoff <= 0) {
      if (o.k !== poss && o.cool <= 0 && !(V.narr && V.narr.t > 0)) { const q = maisPerto(P.filter(x => x.k === poss && x.pos !== 'GOL'), b.x, b.y); if (q) { if (Math.hypot(q.x - b.x, q.y - b.y) < 6) darBola(q); else passar(o, q); } return; }
      o.dec -= dt;
      if (o.dec <= 0 && !(V.fila && V.fila.length) && !V.chutePend && o.cool <= 0) {
        // passa para quem está mais perto de onde o motor diz que a bola vai
        const mate = P.filter(x => x.k === o.k && x !== o && x.pos !== 'GOL');
        const alvo = maisPerto(mate, RB.x, RB.y);
        if (alvo && Math.hypot(o.x - RB.x, o.y - RB.y) > 7 && Math.hypot(alvo.x - RB.x, alvo.y - RB.y) < Math.hypot(o.x - RB.x, o.y - RB.y)) passar(o, alvo);
        else if (Math.random() < .35) { const viz = mate.filter(x => { const d = Math.hypot(x.x - o.x, x.y - o.y); return d > 6 && d < 22; }); if (viz.length) passar(o, viz[(Math.random() * viz.length) | 0]); }
        if (b.owner === o) o.dec = rnd(.6, 1.4);
      }
    }
  }

  /* ------------------------------------------------------------------
     desenho dos jogadores 3D e do estádio
     ------------------------------------------------------------------ */
  const PELE = ['#f1c27d', '#e0ac69', '#c68642', '#8d5524', '#ffdbac', '#a0673b', '#d29a6a'];
  const CABELO = ['#2b1a10', '#111111', '#5a3a1a', '#e0c068', '#3b2412', '#1f1309'];
  const CHUTEIRA = ['#111111', '#f97316', '#22d3ee', '#ffffff', '#a3e635', '#ef4444'];
  const tom = (hex, k) => { const h = String(hex).replace('#', ''); const n = h.length === 3 ? h.split('').map(c => c + c).join('') : h.padEnd(6, '0'); return `rgb(${[0, 2, 4].map(i => Math.max(0, Math.min(255, Math.round(parseInt(n.slice(i, i + 2), 16) * k)))).join(',')})`; };
  // jogador com corpo de verdade: coxa, canela com meião, chuteira, braços, tronco com as listras do clube, cabeça e cabelo
  function corpo(o, v, kt){
    const s = v.s, gk = o.pos === 'GOL', x = v.x, y = v.y;
    if (s < 3) { ctx.fillStyle = gk ? kt.gk : kt.c1; ctx.fillRect(x - 1.5, y - 5, 3, 5); return { x, y: y - 6 }; }
    const vel = Math.hypot(o.vx || 0, o.vy || 0), k = Math.min(1, vel / 5);
    const fr = pj(o.x + (o.vx || 0) * .2, 0, o.y + (o.vy || 0) * .2), dir = fr && Math.abs(fr.x - x) > .3 ? Math.sign(fr.x - x) : (o.k === 'h' ? 1 : -1);
    const ph = (o.ph || 0) * 1.15, hip = [x, y - .95 * s], lean = k * .14 * dir, sh = [x + Math.sin(lean) * .55 * s, y - 1.48 * s];
    const camisa = gk ? kt.gk : kt.c1, meia = gk ? '#111827' : (kt.estilo === 'h' ? kt.cores[0] : kt.c2), calcao = gk ? '#111827' : kt.calcao;
    const pele = o.pele || '#e0ac69';
    ctx.fillStyle = 'rgba(0,0,0,.28)'; ctx.beginPath(); ctx.ellipse(x + .25 * s, y, .6 * s, .14 * s, 0, 0, 7); ctx.fill();
    ctx.lineCap = 'round';
    const perna = (f, frente) => {
      const a = Math.sin(f) * .65 * k, dob = Math.max(0, -Math.cos(f)) * 1.1 * k + .08;
      const joe = [hip[0] + Math.sin(a) * .46 * s * dir, hip[1] + Math.cos(a) * .46 * s], pe = [joe[0] + Math.sin(a - dob) * .48 * s * dir, joe[1] + Math.cos(a - dob) * .48 * s];
      ctx.strokeStyle = frente ? pele : tom(pele, .8); ctx.lineWidth = .16 * s; ctx.beginPath(); ctx.moveTo(...hip); ctx.lineTo(...joe); ctx.stroke();
      ctx.strokeStyle = frente ? meia : tom(meia, .75); ctx.lineWidth = .13 * s; ctx.beginPath(); ctx.moveTo(...joe); ctx.lineTo(...pe); ctx.stroke();
      ctx.fillStyle = o.chuteira || '#111'; ctx.beginPath(); ctx.ellipse(pe[0] + dir * .08 * s, pe[1], .13 * s, .055 * s, 0, 0, 7); ctx.fill();
    };
    const braco = (f, frente) => {
      const a = -Math.sin(f) * .7 * k - .1, cot = [sh[0] + Math.sin(a) * .3 * s * dir, sh[1] + Math.cos(a) * .3 * s], mao = [cot[0] + Math.sin(a + .9 * k + .3) * .27 * s * dir, cot[1] + Math.cos(a + .9 * k + .3) * .27 * s];
      ctx.strokeStyle = frente ? camisa : tom(camisa, .75); ctx.lineWidth = .12 * s; ctx.beginPath(); ctx.moveTo(...sh); ctx.lineTo(...cot); ctx.stroke();
      ctx.strokeStyle = gk ? (frente ? '#f8fafc' : '#cbd5e1') : (frente ? pele : tom(pele, .8)); ctx.lineWidth = .09 * s; ctx.beginPath(); ctx.moveTo(...cot); ctx.lineTo(...mao); ctx.stroke();
    };
    perna(ph + Math.PI, false); braco(ph, false);
    ctx.save(); ctx.beginPath();
    ctx.moveTo(hip[0] - .17 * s, hip[1] - .05 * s); ctx.lineTo(sh[0] - .23 * s, sh[1] + .02 * s); ctx.quadraticCurveTo(sh[0], sh[1] - .08 * s, sh[0] + .23 * s, sh[1] + .02 * s); ctx.lineTo(hip[0] + .17 * s, hip[1] - .05 * s); ctx.closePath();
    ctx.fillStyle = camisa; ctx.fill(); ctx.clip();
    if (!gk && kt.estilo === 'v') kt.cores.slice(1).concat(kt.cores.slice(1)).forEach((c, i) => { ctx.fillStyle = c; ctx.fillRect(sh[0] - .23 * s + (i * 2 + 1) * .08 * s, sh[1] - .1 * s, .065 * s, .7 * s); });
    if (!gk && kt.estilo === 'h') for (let i = 0; i < 4; i++) { ctx.fillStyle = kt.cores[1] || kt.c2; ctx.fillRect(sh[0] - .3 * s, sh[1] + i * .14 * s, .6 * s, .06 * s); }
    if (!gk && kt.estilo === 'liso') { ctx.fillStyle = kt.c2; ctx.fillRect(sh[0] - .3 * s, sh[1] - .1 * s, .6 * s, .07 * s); }
    const lg = ctx.createLinearGradient(hip[0] - .2 * s, 0, hip[0] + .2 * s, 0); lg.addColorStop(0, 'rgba(0,0,0,.25)'); lg.addColorStop(.5, 'rgba(255,255,255,.08)'); lg.addColorStop(1, 'rgba(0,0,0,.25)'); ctx.fillStyle = lg; ctx.fillRect(hip[0] - .4 * s, sh[1] - .2 * s, .8 * s, 1 * s);
    if (s > 22 && o.num) { ctx.fillStyle = 'rgba(255,255,255,.9)'; ctx.font = `900 ${.2 * s}px system-ui`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(o.num, (sh[0] + hip[0]) / 2, (sh[1] + hip[1]) / 2); }
    ctx.restore();
    ctx.fillStyle = calcao; ctx.beginPath(); ctx.roundRect(hip[0] - .18 * s, hip[1] - .1 * s, .36 * s, .22 * s, .05 * s); ctx.fill();
    perna(ph, true); braco(ph + Math.PI, true);
    ctx.fillStyle = pele; ctx.fillRect(sh[0] - .04 * s, sh[1] - .1 * s, .08 * s, .1 * s);
    const hd = [sh[0] + dir * .02 * s, sh[1] - .2 * s];
    ctx.beginPath(); ctx.ellipse(hd[0], hd[1], .1 * s, .12 * s, 0, 0, 7); ctx.fill();
    ctx.fillStyle = o.cabelo || '#2b1a10'; ctx.beginPath(); ctx.ellipse(hd[0] - dir * .02 * s, hd[1] - .05 * s, .105 * s, .08 * s, 0, Math.PI, 0); ctx.fill();
    return { x: hd[0], y: hd[1] - .18 * s };
  }
  function torcidaDe(pt){
    if (V.torcida && V.torcida.pt === pt) return V.torcida.l;
    const kh = V.kits.h, ka = V.kits.a, ph = [kh.c1, kh.c2, '#ffffff', kh.cores[1] || kh.c1], pa = [ka.c1, ka.c2, '#ffffff', ka.c1];
    const l = Array.from({ length: 2600 }, () => { const x = rnd(-14, 119), u = Math.random(), casa = x < 80 ? Math.random() < .9 : Math.random() < .15; return { x, u, c: Math.random() < .1 ? '#e9c9a8' : (casa ? ph : pa)[(Math.random() * 4) | 0], ph: Math.random() * 6 }; });
    V.torcida = { pt, l }; return l;
  }
  function arquibancada(t, noite, pt){
    for (let x = -14; x < 119; x += 7) poly([[x, 0, 73], [x + 7, 0, 73], [x + 7, 20, 94], [x, 20, 94]], noite ? '#1b1f2e' : '#5b1424');
    const festa = V.celebra > 0;
    torcidaDe(pt).forEach(d => {
      const pula = festa ? Math.max(0, Math.sin(t * 14 + d.ph)) * .6 : 0, ola = Math.max(0, Math.sin(t * 1.6 - d.x * .09)) ** 8 * .9;
      const v = pj(d.x, d.u * 20 + .45 + pula + ola, 73 + d.u * 21); if (!v) return;
      const s = Math.max(1.2, v.s * .42); ctx.fillStyle = d.c; ctx.fillRect(v.x - s / 2, v.y - s, s, s * 1.4);
    });
    const th = S.teams[pt.h], ads = ['FootVR', String(th.name).toUpperCase(), th.est && th.est.nome ? String(th.est.nome).toUpperCase() : 'FootVR', 'FootVR'];
    for (let i = 0, x = -4; x < 109; x += 9, i++) {
      poly([[x, 0, 71], [x + 9, 0, 71], [x + 9, 1, 71], [x, 1, 71]], i % 2 ? '#0f172a' : V.kits.h.c1);
      const v = pj(x + 4.5, .5, 71); if (v && v.s > 3) { ctx.fillStyle = '#fff'; ctx.font = `900 ${Math.max(6, v.s * .5)}px system-ui`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(ads[i % ads.length].slice(0, 14), v.x, v.y); }
    }
  }
  let gramaPadrao = null, gramaCtx = null;
  function gramaTex(){
    if (gramaPadrao && gramaCtx === ctx) return gramaPadrao;
    const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d');
    x.fillStyle = '#2f8a42'; x.fillRect(0, 0, 64, 64);
    for (let i = 0; i < 500; i++) { x.fillStyle = `rgba(${Math.random() < .5 ? '255,255,255' : '0,0,0'},${Math.random() * .06})`; x.fillRect(Math.random() * 64, Math.random() * 64, 1, 2); }
    gramaCtx = ctx; return (gramaPadrao = ctx.createPattern(c, 'repeat'));
  }
  function gramado3d(){
    // em ladrilhos: o pedaço que fica atrás da câmera não apaga o resto
    const gp = gramaTex();
    for (let x = -7.5; x < 112.5; x += 7.5) for (let z = -6; z < 74; z += 8) {
      poly([[x, 0, z], [x + 7.5, 0, z], [x + 7.5, 0, z + 8], [x, 0, z + 8]], gp);
      if (x >= 0 && x < W && Math.floor(x / 7.5) % 2 === 0 && z >= 0 && z < H) poly([[x, 0, z], [x + 7.5, 0, z], [x + 7.5, 0, Math.min(H, z + 8)], [x, 0, Math.min(H, z + 8)]], 'rgba(255,255,255,.06)');
    }
    ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.lineWidth = Math.max(1, 1.6 * dpr); ctx.lineJoin = 'round';
    linha3([[0, 0, 0], [W, 0, 0], [W, 0, H], [0, 0, H], [0, 0, 0]]); linha3([[52.5, 0, 0], [52.5, 0, H]]); linha3(arco(52.5, 34, 9.15, 0, Math.PI * 2, 48));
    [[0, 1], [W, -1]].forEach(([gx, s]) => {
      linha3([[gx, 0, 13.84], [gx + s * 16.5, 0, 13.84], [gx + s * 16.5, 0, 54.16], [gx, 0, 54.16]]);
      linha3([[gx, 0, 24.84], [gx + s * 5.5, 0, 24.84], [gx + s * 5.5, 0, 43.16], [gx, 0, 43.16]]);
      linha3(s > 0 ? arco(11, 34, 9.15, -.93, .93, 16) : arco(94, 34, 9.15, Math.PI - .93, Math.PI + .93, 16));
    });
  }
  function trave3d(gx, s){
    const b = gx - s * 2;
    ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 1;
    for (let z = 30.34; z <= 37.7; z += .6) linha3([[gx, 2.44, z], [b, 2.2, z], [b, 0, z]]);
    for (let y = 0; y <= 2.3; y += .5) linha3([[b, y, 30.34], [b, y, 37.66]]);
    ctx.strokeStyle = '#fff'; ctx.lineWidth = Math.max(2, 3 * dpr); linha3([[gx, 0, 30.34], [gx, 2.44, 30.34], [gx, 2.44, 37.66], [gx, 0, 37.66]]);
  }
  function bola3d(){
    const b = V.bola, sh = pj(b.x, 0, b.y), v = pj(b.x, b.h + .11, b.y); if (!v || !sh) return;
    ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.beginPath(); ctx.ellipse(sh.x, sh.y, Math.max(2, .25 * sh.s), Math.max(1, .09 * sh.s), 0, 0, 7); ctx.fill();
    const r = Math.max(2.5 * dpr, .2 * v.s); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(v.x, v.y - r * .3, r, 0, 7); ctx.fill(); ctx.strokeStyle = '#111'; ctx.lineWidth = 1; ctx.stroke();
  }
  function cena3d(t, todosNomes){
    gramado3d(); trave3d(0, 1); trave3d(W, -1);
    const b = V.bola, lista = V.jog.map(o => ({ o, v: pj(o.x, 0, o.y) })).filter(x => x.v).sort((a, c) => c.v.z - a.v.z);
    const tops = lista.map(x => ({ o: x.o, ...corpo(x.o, x.v, V.kits[x.o.k]) }));
    bola3d();
    const px = Math.max(9, ch * .021), usados = [], dono = b.owner || (b.fl && b.fl.de);
    tops.sort((a, c) => (c.o === dono) - (a.o === dono)).forEach(x => {
      const dest = x.o === dono; if (!dest && !todosNomes) return;
      const nm = sobrenome(x.o.name), r = medirPill(nm, x.x, x.y, px);
      if (!dest && sobrepoe(r, usados)) return;
      usados.push(pill(nm, x.x, x.y, dest, px));
    });
  }

  /* ------------------------------------------------------------------
     placar, faixas e eventos
     ------------------------------------------------------------------ */
  function placarTV(pt, x, y){
    const px = Math.max(12, ch * .03), h = px * 1.9, gh = pt.gols.filter(g => g.t === 'h').length, ga = pt.gols.length - gh;
    const minuto = (typeof minTxt === 'function' ? minTxt(pt) : pt.min) + "'";
    ctx.font = `900 ${px}px system-ui`;
    const partes = [[V.kits.h.sig, V.kits.h.c1], [`${gh} - ${ga}`, '#fff'], [V.kits.a.sig, V.kits.a.c1], [minuto, null]];
    const larg = partes.reduce((a, [s]) => a + ctx.measureText(s).width + px * 1.1, 0);
    if (x < 0) x = cw + x - larg - px * .4;
    ctx.fillStyle = 'rgba(15,23,42,.9)'; ctx.beginPath(); ctx.roundRect(x, y, larg + px * .4, h, 8); ctx.fill();
    let cx = x;
    partes.forEach(([s, c], i) => {
      const w = ctx.measureText(s).width + px * 1.1;
      if (i === 1) { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.roundRect(cx + px * .2, y + h * .14, w, h * .72, 6); ctx.fill(); ctx.fillStyle = '#0f172a'; }
      else if (c) { ctx.fillStyle = c; ctx.fillRect(cx + px * .25, y + h * .2, 4, h * .6); ctx.fillStyle = '#fff'; }
      else ctx.fillStyle = '#facc15';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(s, cx + w / 2 + px * .2, y + h / 2); cx += w;
    });
  }
  function bannerEvento(){
    const e = V.evt; if (!e) return;
    const gol = /^GOO/.test(e.txt), px = Math.max(13, ch * (gol ? .06 : .03));
    ctx.font = `900 ${px}px system-ui`; const w = Math.min(cw * .92, ctx.measureText(e.txt).width + px * 1.6), h = px * 1.8;
    const y = gol ? ch * .42 : ch * .86;
    ctx.globalAlpha = Math.min(1, e.t * 2); ctx.fillStyle = gol ? '#facc15' : 'rgba(15,23,42,.85)';
    ctx.beginPath(); ctx.roundRect(cw / 2 - w / 2, y - h / 2, w, h, h / 2); ctx.fill();
    ctx.fillStyle = gol ? '#111' : e.cor; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(e.txt, cw / 2, y, w - px); ctx.globalAlpha = 1;
  }
  function tarja(){
    const b = V.bola, o = b.owner || (b.fl && b.fl.de); if (!o) return;
    const kt = V.kits[o.k], px = Math.max(11, ch * .03), x = ch * .03, w = px * 16, h = px * 3.4, y = ch - h - px * .8;
    ctx.fillStyle = 'rgba(15,23,42,.9)'; ctx.beginPath(); ctx.roundRect(x, y, w, h, 10); ctx.fill();
    ctx.fillStyle = '#facc15'; ctx.fillRect(x, y, 5, h);
    ctx.fillStyle = kt.c1; ctx.beginPath(); ctx.arc(x + px * 1.9, y + h / 2, px * 1.1, 0, 7); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = `900 ${px}px system-ui`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(o.num, x + px * 1.9, y + h / 2);
    ctx.textAlign = 'left'; ctx.fillText(o.name, x + px * 3.6, y + h * .36, w - px * 4);
    ctx.fillStyle = '#facc15'; ctx.font = `800 ${px * .75}px system-ui`; ctx.fillText(`${o.pos} · ${kt.nome} · ${b.owner ? 'em posse da bola' : 'acabou de tocar'}`, x + px * 3.6, y + h * .7, w - px * 4);
  }

  /* ------------------------------------------------------------------
     as 4 visões
     ------------------------------------------------------------------ */
  function desenha2d(pt, t){
    const m = ch * .05, sx = (cw - 2 * m) / W, sy = (ch - 2 * m) / H, M = (x, y) => [m + x * sx, m + y * sy];
    const g = ctx.createLinearGradient(0, 0, 0, ch); g.addColorStop(0, '#14532d'); g.addColorStop(1, '#166534'); ctx.fillStyle = g; ctx.fillRect(0, 0, cw, ch);
    for (let i = 0; i < 14; i += 2) { ctx.fillStyle = 'rgba(255,255,255,.035)'; ctx.fillRect(m + i * 7.5 * sx, m, 7.5 * sx, H * sy); }
    ctx.strokeStyle = 'rgba(255,255,255,.75)'; ctx.lineWidth = Math.max(1, 1.5 * dpr);
    const R = (x, y, w, h) => { const [a, b] = M(x, y); ctx.strokeRect(a, b, w * sx, h * sy); };
    R(0, 0, W, H); R(0, 13.84, 16.5, 40.32); R(W - 16.5, 13.84, 16.5, 40.32); R(0, 24.84, 5.5, 18.32); R(W - 5.5, 24.84, 5.5, 18.32);
    ctx.beginPath(); ctx.moveTo(...M(52.5, 0)); ctx.lineTo(...M(52.5, H)); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(...M(52.5, 34), 9.15 * sx, 9.15 * sy, 0, 0, 7); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,.18)'; ctx.fillRect(...M(-1.5, 30.34), 1.5 * sx, 7.32 * sy); ctx.fillRect(...M(W, 30.34), 1.5 * sx, 7.32 * sy);
    const b = V.bola, poss = possDe(pt);
    ctx.fillStyle = 'rgba(255,255,255,.75)'; ctx.font = `800 ${Math.max(10, ch * .022)}px system-ui`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(`${V.kits[poss].sig} ataca ${poss === 'h' ? '→' : '←'}`, cw / 2, m * .5);
    if (b.fl && b.fl.tipo === 'passe') { ctx.setLineDash([6 * dpr, 6 * dpr]); ctx.strokeStyle = 'rgba(250,204,21,.8)'; ctx.lineWidth = 2 * dpr; ctx.beginPath(); ctx.moveTo(...M(b.fl.sx, b.fl.sy)); ctx.lineTo(...M(b.fl.tx, b.fl.ty)); ctx.stroke(); ctx.setLineDash([]); }
    V.trail.forEach(([x, y], i) => { ctx.fillStyle = `rgba(255,255,255,${i / V.trail.length * .45})`; ctx.beginPath(); ctx.arc(...M(x, y), (1 + i / 5) * dpr, 0, 7); ctx.fill(); });
    const r = Math.max(8, ch * .026), dono = b.owner || (b.fl && b.fl.de);
    V.jog.slice().sort((a, c) => (a === dono) - (c === dono)).forEach(o => {
      const kt = V.kits[o.k], [x, y] = M(o.x, o.y), sp = Math.hypot(o.vx, o.vy);
      if (sp > .8) { const a = Math.atan2(o.vy * sy, o.vx * sx); ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * r * 1.65, y + Math.sin(a) * r * 1.65); ctx.lineTo(x + Math.cos(a + .45) * r * 1.15, y + Math.sin(a + .45) * r * 1.15); ctx.lineTo(x + Math.cos(a - .45) * r * 1.15, y + Math.sin(a - .45) * r * 1.15); ctx.fill(); }
      if (o === dono) { ctx.fillStyle = 'rgba(250,204,21,.35)'; ctx.beginPath(); ctx.arc(x, y, r * 1.7 + Math.sin(t * 6) * 2, 0, 7); ctx.fill(); }
      ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.beginPath(); ctx.arc(x + 1.5, y + 2, r, 0, 7); ctx.fill();
      ctx.fillStyle = o.pos === 'GOL' ? kt.gk : kt.c1; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
      ctx.lineWidth = r * .22; ctx.strokeStyle = o === dono ? '#facc15' : (o.pos === 'GOL' ? '#fff' : kt.c2); ctx.stroke();
      const txc = typeof txtSobre === 'function' ? txtSobre(o.pos === 'GOL' ? kt.gk : kt.c1) : '#fff';
      ctx.fillStyle = txc; ctx.font = `900 ${r * .95}px system-ui`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(o.num, x, y + 1);
    });
    const px = Math.max(9, ch * .02), usados = [];
    V.jog.map(o => ({ o, d: o === dono ? -1 : Math.hypot(o.x - b.x, o.y - b.y) })).sort((a, c) => a.d - c.d).forEach(({ o }) => {
      const [x, y] = M(o.x, o.y), nm = sobrenome(o.name), rr = medirPill(nm, x, y + r * 2.6, px);
      if (o !== dono && (sobrepoe(rr, usados) || rr.x < 0 || rr.x + rr.w > cw)) return;
      usados.push(pill(nm, x, y + r * 2.6, o === dono, px));
    });
    const [bx, by] = M(b.x, b.y), br = Math.max(4, r * .5) * (1 + b.h * .12);
    ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.beginPath(); ctx.arc(bx + b.h * 2, by + b.h * 3, br * .8, 0, 7); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(bx, by - b.h * 3, br, 0, 7); ctx.fill(); ctx.strokeStyle = '#111'; ctx.lineWidth = 1.2; ctx.stroke();
    bannerEvento();
  }
  function desenhaReal(pt, t){
    const b = V.bola, bx = clamp(b.x, 12, 93), c = ui.camTV || 'tv';
    if (c === 'tv') setCam([bx - 4, 5.2, b.y - 17], [bx, .6, b.y], ch * 1.55, .05);
    else if (c === 'pano') setCam([52.5, 28, -36], [52.5, 0, 33], ch * 1.32, .05);
    else if (c === 'gol') { const lado = b.x > 52.5 ? 1 : -1; setCam([lado > 0 ? W + 13 : -13, 6, 34], [lado > 0 ? W - 40 : 40, 0, 34], ch * 1.25, .05); }
    else setCam([b.x - 8, 30, b.y - 16], [b.x, 0, b.y], ch * 1.35, .05);
    ceu(false); refletores(); arquibancada(t, true, pt); cena3d(t, c !== 'tv');
    const vg = ctx.createLinearGradient(0, 0, 0, ch); vg.addColorStop(0, 'rgba(2,6,23,.25)'); vg.addColorStop(.35, 'rgba(2,6,23,0)'); vg.addColorStop(1, 'rgba(2,6,23,.15)'); ctx.fillStyle = vg; ctx.fillRect(0, 0, cw, ch);
    placarTV(pt, ch * .035, ch * .035); tarja(); bannerEvento();
  }
  const momentoHist = [];
  function desenhaRadar(pt, t){
    const m = ch * .07, sx = (cw - 2 * m) / W, sy = (ch - 2 * m) / H, M = (x, y) => [m + x * sx, m + y * sy];
    ctx.fillStyle = '#050b18'; ctx.fillRect(0, 0, cw, ch);
    ctx.strokeStyle = 'rgba(56,189,248,.06)'; ctx.lineWidth = 1;
    for (let x = 0; x <= W; x += 5) { ctx.beginPath(); ctx.moveTo(...M(x, 0)); ctx.lineTo(...M(x, H)); ctx.stroke(); }
    for (let y = 0; y <= H; y += 5) { ctx.beginPath(); ctx.moveTo(...M(0, y)); ctx.lineTo(...M(W, y)); ctx.stroke(); }
    ctx.strokeStyle = 'rgba(56,189,248,.45)'; ctx.lineWidth = 1.2 * dpr;
    const R = (x, y, w, h) => { const [a, bb] = M(x, y); ctx.strokeRect(a, bb, w * sx, h * sy); };
    R(0, 0, W, H); R(0, 13.84, 16.5, 40.32); R(W - 16.5, 13.84, 16.5, 40.32); R(0, 24.84, 5.5, 18.32); R(W - 5.5, 24.84, 5.5, 18.32);
    ctx.beginPath(); ctx.moveTo(...M(52.5, 0)); ctx.lineTo(...M(52.5, H)); ctx.stroke(); ctx.beginPath(); ctx.ellipse(...M(52.5, 34), 9.15 * sx, 9.15 * sy, 0, 0, 7); ctx.stroke();
    const b = V.bola, poss = possDe(pt), cor = k => k === 'h' ? '#fb7185' : '#facc15';
    const [bx, by] = M(b.x, b.y), rg = ctx.createRadialGradient(bx, by, 0, bx, by, 14 * sx);
    rg.addColorStop(0, poss === 'h' ? 'rgba(244,63,94,.25)' : 'rgba(250,204,21,.22)'); rg.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = rg; ctx.fillRect(0, 0, cw, ch);
    if (b.fl) { ctx.strokeStyle = 'rgba(255,255,255,.5)'; ctx.setLineDash([4 * dpr, 5 * dpr]); ctx.lineWidth = 1.5 * dpr; ctx.beginPath(); ctx.moveTo(...M(b.fl.sx, b.fl.sy)); ctx.lineTo(...M(b.fl.tx, b.fl.ty)); ctx.stroke(); ctx.setLineDash([]); }
    V.jog.forEach(o => { const [x, y] = M(o.x, o.y); ctx.shadowColor = cor(o.k); ctx.shadowBlur = 10; ctx.fillStyle = cor(o.k); ctx.beginPath(); ctx.arc(x, y, Math.max(3, ch * .009), 0, 7); ctx.fill(); ctx.shadowBlur = 0; });
    V.trail.forEach(([x, y], i) => { const [px, py] = M(x, y); ctx.fillStyle = `rgba(255,255,255,${(i / V.trail.length) ** 2})`; ctx.beginPath(); ctx.arc(px, py, (1 + i / 4) * dpr, 0, 7); ctx.fill(); });
    ctx.shadowColor = '#fff'; ctx.shadowBlur = 16; ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(bx, by, Math.max(4, ch * .012), 0, 7); ctx.fill(); ctx.shadowBlur = 0;
    const dono = b.owner || (b.fl && b.fl.de); if (dono) { const [x, y] = M(dono.x, dono.y); ctx.fillStyle = '#e2e8f0'; ctx.font = `700 ${Math.max(10, ch * .02)}px system-ui`; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic'; ctx.fillText(dono.name, x, y - ch * .025); }
    if (!(live && (live.pausa || live.fim))) { momentoHist.push(poss === 'h' ? 1 : -1); if (momentoHist.length > 240) momentoHist.shift(); }
    const hy = ch - m * .45, hw = cw - 2 * m;
    ctx.fillStyle = 'rgba(255,255,255,.06)'; ctx.fillRect(m, hy - m * .3, hw, m * .6);
    momentoHist.forEach((v, i) => { ctx.fillStyle = v > 0 ? 'rgba(251,113,133,.8)' : 'rgba(250,204,21,.8)'; ctx.fillRect(m + i / 240 * hw, v > 0 ? hy - m * .28 : hy, hw / 240 + .5, m * .28); });
    ctx.fillStyle = '#94a3b8'; ctx.font = `700 ${Math.max(9, ch * .018)}px system-ui`; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic'; ctx.fillText(`MOMENTO · ${V.kits.h.sig} em cima, ${V.kits.a.sig} embaixo`, m, hy - m * .4);
    const gh = pt.gols.filter(g => g.t === 'h').length;
    ctx.textAlign = 'right'; ctx.fillStyle = '#e2e8f0'; ctx.font = `900 ${Math.max(12, ch * .03)}px system-ui`; ctx.fillText(`${V.kits.h.sig} ${gh} – ${pt.gols.length - gh} ${V.kits.a.sig} · ${typeof minTxt === 'function' ? minTxt(pt) : pt.min}'`, cw - m, m * .7);
    bannerEvento();
  }
  let ultimoFl = null, peteleco = null;
  function desenhaBotao(pt, t){
    const f = V.bola.fl; if (f && f !== ultimoFl) { ultimoFl = f; peteleco = { o: f.de, t: .35, ang: Math.atan2(f.ty - f.sy, f.tx - f.sx) }; }
    if (peteleco && (peteleco.t -= 1 / 60) <= 0) peteleco = null;
    const m = ch * .08, sx = (cw - 2 * m) / W, sy = (ch - 2 * m) / H, M = (x, y) => [m + x * sx, m + y * sy];
    ctx.fillStyle = '#3f2a1a'; ctx.fillRect(0, 0, cw, ch);
    const [fx, fy] = M(-3, -3); ctx.fillStyle = '#16794a'; ctx.beginPath(); ctx.roundRect(fx, fy, (W + 6) * sx, (H + 6) * sy, 10); ctx.fill();
    ctx.strokeStyle = '#c9a36b'; ctx.lineWidth = 6 * dpr; ctx.stroke();
    for (let i = 0; i < 10; i++) { ctx.fillStyle = i % 2 ? 'rgba(255,255,255,.03)' : 'rgba(0,0,0,.03)'; ctx.fillRect(...M(i * 10.5, 0), 10.5 * sx, H * sy); }
    ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = Math.max(1.5, 2 * dpr);
    const R = (x, y, w, h) => { const [a, bb] = M(x, y); ctx.strokeRect(a, bb, w * sx, h * sy); };
    R(0, 0, W, H); R(0, 13.84, 16.5, 40.32); R(W - 16.5, 13.84, 16.5, 40.32); R(0, 24.84, 5.5, 18.32); R(W - 5.5, 24.84, 5.5, 18.32);
    ctx.beginPath(); ctx.moveTo(...M(52.5, 0)); ctx.lineTo(...M(52.5, H)); ctx.stroke(); ctx.beginPath(); ctx.ellipse(...M(52.5, 34), 9.15 * sx, 9.15 * sy, 0, 0, 7); ctx.stroke();
    [-2.5, W].forEach(gx => { const [x, y] = M(gx, 30.34); ctx.fillStyle = 'rgba(255,255,255,.25)'; ctx.fillRect(x, y, 2.5 * sx, 7.32 * sy); ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.strokeRect(x, y, 2.5 * sx, 7.32 * sy); });
    const r = Math.max(12, Math.min(sx, sy) * 2.3);
    V.jog.forEach(o => {
      const kt = V.kits[o.k], [x, y] = M(o.x, o.y);
      if (o.pos === 'GOL') { ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fillRect(x - r * .35 + 3, y - r * .9 + 4, r * .7, r * 1.8); ctx.fillStyle = kt.gk; ctx.beginPath(); ctx.roundRect(x - r * .35, y - r * .9, r * .7, r * 1.8, 4); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.fillRect(x - r * .3, y - r * .85, r * .15, r * 1.7); return; }
      ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.beginPath(); ctx.ellipse(x + 3, y + 5, r, r * .95, 0, 0, 7); ctx.fill();
      ctx.fillStyle = tom(kt.c1, .55); ctx.beginPath(); ctx.arc(x, y + r * .12, r, 0, 7); ctx.fill();
      ctx.fillStyle = kt.c1; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
      ctx.fillStyle = kt.estilo === 'liso' ? kt.c2 : (kt.cores[1] || kt.c2); ctx.beginPath(); ctx.arc(x, y, r * .72, 0, 7); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x, y, r * .5, 0, 7); ctx.fill();
      ctx.fillStyle = '#111'; ctx.font = `900 ${r * .55}px system-ui`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(o.num, x, y + 1);
      const gl = ctx.createRadialGradient(x - r * .4, y - r * .5, 1, x, y, r); gl.addColorStop(0, 'rgba(255,255,255,.55)'); gl.addColorStop(.4, 'rgba(255,255,255,0)'); ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
    });
    if (peteleco && peteleco.o) { const [x, y] = M(peteleco.o.x, peteleco.o.y), a = peteleco.ang, d = r * (1.4 + peteleco.t * 2); ctx.save(); ctx.translate(x - Math.cos(a) * d, y - Math.sin(a) * d); ctx.rotate(a + Math.PI / 2); ctx.fillStyle = '#e5e7eb'; ctx.strokeStyle = '#6b7280'; ctx.lineWidth = 1; ctx.beginPath(); ctx.roundRect(-r * .9, -r * .18, r * 1.8, r * .36, 4); ctx.fill(); ctx.stroke(); ctx.restore(); }
    const b = V.bola, [bx, by] = M(b.x, b.y), br = r * .45;
    ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.beginPath(); ctx.arc(bx + 2, by + 3, br, 0, 7); ctx.fill();
    ctx.fillStyle = '#fef3c7'; ctx.beginPath(); ctx.arc(bx, by - b.h * 3, br, 0, 7); ctx.fill(); ctx.strokeStyle = '#92400e'; ctx.lineWidth = 1.5; ctx.stroke();
    placarTV(pt, m * .4, ch - m * .9); bannerEvento();
  }
  // v4.21: visão 2D de manager (vista de cima, gramado cortado, gols com rede, jogadores com a cor do clube)
  function pill2(txt, x, y, cor, forte, px){
    ctx.font = `${forte ? 900 : 700} ${px}px system-ui,sans-serif`;
    const w = ctx.measureText(txt).width + px * 2, h = px * 1.6;
    ctx.fillStyle = forte ? '#ffffff' : 'rgba(255,255,255,.88)';
    ctx.shadowColor = 'rgba(0,0,0,.25)'; ctx.shadowBlur = 4 * dpr; ctx.shadowOffsetY = 1 * dpr;
    ctx.beginPath(); ctx.roundRect(x - w / 2, y - h, w, h, h / 2); ctx.fill(); ctx.shadowColor = 'transparent';
    ctx.fillStyle = cor; ctx.beginPath(); ctx.arc(x - w / 2 + px * .75, y - h / 2, px * .3, 0, 7); ctx.fill(); ctx.strokeStyle = 'rgba(15,23,42,.35)'; ctx.lineWidth = 1; ctx.stroke();
    ctx.fillStyle = '#0f172a'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(txt, x + px * .35, y - h / 2 + .5);
    return { x: x - w / 2, y: y - h, w, h };
  }
  // cores parecidas (ex.: dois times verdes): o visitante joga com a segunda cor ou de branco
  function rgbDe(c){ const m = String(c || '').match(/^#?([0-9a-f]{6})$/i); if (!m) return [128, 128, 128]; const n = parseInt(m[1], 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  const distCor = (a, b) => { const x = rgbDe(a), y = rgbDe(b); return Math.hypot(x[0] - y[0], x[1] - y[1], x[2] - y[2]); };
  function cores2d(){
    const h = V.kits.h, a = V.kits.a, out = { h: [h.c1, h.c2], a: [a.c1, a.c2] };
    if (distCor(h.c1, a.c1) < 110) {
      if (distCor(a.c2, h.c1) >= 110) out.a = [a.c2, a.c1];
      else out.a = distCor('#ffffff', h.c1) >= 110 ? ['#ffffff', a.c1] : ['#111827', '#ffffff'];
    }
    return out;
  }
  function desenha2dPro(pt, t){
    const COR = cores2d();
    // fundo (pista em volta do campo)
    ctx.fillStyle = '#2f7a39'; ctx.fillRect(0, 0, cw, ch);
    const topo = ch * .09, base = ch * .03, lat = cw * .035;
    const s = Math.min((cw - 2 * lat) / (W + 6), (ch - topo - base) / (H + 4));
    const ox = (cw - W * s) / 2, oy = topo + (ch - topo - base - H * s) / 2;
    const M = (x, y) => [ox + x * s, oy + y * s];
    // gramado cortado em faixas
    const nf = 18, fw = W / nf;
    for (let i = 0; i < nf; i++) { ctx.fillStyle = i % 2 ? '#3f9a46' : '#46a74d'; ctx.fillRect(ox + i * fw * s - (i ? 0 : 3 * s), oy - 2 * s, fw * s + (i === 0 || i === nf - 1 ? 3 * s : 0) + 1, (H + 4) * s); }
    for (let j = 0; j < 8; j++) { ctx.fillStyle = j % 2 ? 'rgba(0,0,0,.025)' : 'rgba(255,255,255,.025)'; ctx.fillRect(ox - 3 * s, oy + j * H / 8 * s, (W + 6) * s, H / 8 * s); }
    const vg = ctx.createRadialGradient(cw / 2, ch / 2, ch * .2, cw / 2, ch / 2, cw * .7);
    vg.addColorStop(0, 'rgba(255,255,255,.06)'); vg.addColorStop(1, 'rgba(0,0,0,.18)'); ctx.fillStyle = vg; ctx.fillRect(0, 0, cw, ch);
    // linhas
    ctx.strokeStyle = 'rgba(255,255,255,.92)'; ctx.lineWidth = Math.max(1.5, s * .14); ctx.lineJoin = 'round';
    const R = (x, y, w, h) => { const [a, b] = M(x, y); ctx.strokeRect(a, b, w * s, h * s); };
    R(0, 0, W, H); R(0, 13.84, 16.5, 40.32); R(W - 16.5, 13.84, 16.5, 40.32); R(0, 24.84, 5.5, 18.32); R(W - 5.5, 24.84, 5.5, 18.32);
    ctx.beginPath(); ctx.moveTo(...M(52.5, 0)); ctx.lineTo(...M(52.5, H)); ctx.stroke();
    ctx.beginPath(); ctx.arc(...M(52.5, 34), 9.15 * s, 0, 7); ctx.stroke();
    const ang = Math.acos(5.5 / 9.15);
    ctx.beginPath(); ctx.arc(...M(11, 34), 9.15 * s, -ang, ang); ctx.stroke();
    ctx.beginPath(); ctx.arc(...M(W - 11, 34), 9.15 * s, Math.PI - ang, Math.PI + ang); ctx.stroke();
    [[0, 0, 0, Math.PI / 2], [W, 0, Math.PI / 2, Math.PI], [W, H, Math.PI, Math.PI * 1.5], [0, H, Math.PI * 1.5, Math.PI * 2]].forEach(([x, y, a0, a1]) => { ctx.beginPath(); ctx.arc(...M(x, y), 1 * s, a0, a1); ctx.stroke(); });
    ctx.fillStyle = '#fff'; [[52.5, 34], [11, 34], [W - 11, 34]].forEach(([x, y]) => { ctx.beginPath(); ctx.arc(...M(x, y), Math.max(1.5, s * .3), 0, 7); ctx.fill(); });
    // gols com rede
    [[-2, 1], [W, -1]].forEach(([gx]) => {
      const [x, y] = M(gx, 30.34), w = 2 * s, h = 7.32 * s;
      ctx.fillStyle = 'rgba(255,255,255,.22)'; ctx.fillRect(x, y, w, h);
      ctx.strokeStyle = 'rgba(255,255,255,.45)'; ctx.lineWidth = 1;
      for (let k = 1; k < 4; k++) { ctx.beginPath(); ctx.moveTo(x + w * k / 4, y); ctx.lineTo(x + w * k / 4, y + h); ctx.stroke(); }
      for (let k = 1; k < 12; k++) { ctx.beginPath(); ctx.moveTo(x, y + h * k / 12); ctx.lineTo(x + w, y + h * k / 12); ctx.stroke(); }
      ctx.strokeStyle = '#fff'; ctx.lineWidth = Math.max(2, s * .3); ctx.strokeRect(x, y, w, h);
    });
    const b = V.bola, poss = possDe(pt), dono = b.owner || (b.fl && b.fl.de);
    // linha da defesa de cada time (o último homem de linha)
    ['h', 'a'].forEach(k => {
      const lin = V.jog.filter(o => o.k === k && o.pos !== 'GOL'); if (!lin.length) return;
      const xs = lin.map(o => o.x), xd = k === 'h' ? Math.min(...xs) : Math.max(...xs);
      ctx.strokeStyle = k === poss ? 'rgba(255,255,255,.0)' : 'rgba(255,255,255,.35)'; ctx.setLineDash([3 * dpr, 5 * dpr]); ctx.lineWidth = 1.2 * dpr;
      ctx.beginPath(); ctx.moveTo(...M(xd, 0)); ctx.lineTo(...M(xd, H)); ctx.stroke(); ctx.setLineDash([]);
    });
    // passe em andamento
    if (b.fl) {
      ctx.strokeStyle = b.fl.tipo === 'chute' ? 'rgba(255,255,255,.95)' : 'rgba(255,255,255,.75)';
      ctx.setLineDash(b.fl.tipo === 'chute' ? [] : [5 * dpr, 5 * dpr]); ctx.lineWidth = (b.fl.tipo === 'chute' ? 2.5 : 1.8) * dpr;
      const [ax, ay] = M(b.fl.sx, b.fl.sy), [tx, ty] = M(b.fl.tx, b.fl.ty);
      ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(tx, ty); ctx.stroke(); ctx.setLineDash([]);
      const a = Math.atan2(ty - ay, tx - ax), q = 7 * dpr; ctx.fillStyle = ctx.strokeStyle;
      ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(tx - Math.cos(a - .4) * q, ty - Math.sin(a - .4) * q); ctx.lineTo(tx - Math.cos(a + .4) * q, ty - Math.sin(a + .4) * q); ctx.fill();
    }
    V.trail.forEach(([x, y], i) => { ctx.fillStyle = `rgba(255,255,255,${(i / V.trail.length) * .5})`; ctx.beginPath(); ctx.arc(...M(x, y), (.6 + i / V.trail.length) * s * .25, 0, 7); ctx.fill(); });
    // jogadores
    const r = Math.max(9 * dpr, s * 1.75);
    V.jog.slice().sort((a, c) => (a === dono) - (c === dono)).forEach(o => {
      const kt = V.kits[o.k], [x, y] = M(o.x, o.y), gk = o.pos === 'GOL', c1 = gk ? kt.gk : COR[o.k][0], c2 = gk ? '#ffffff' : COR[o.k][1];
      if (o === dono) { ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.lineWidth = 2 * dpr; ctx.beginPath(); ctx.arc(x, y, r * (1.55 + .12 * Math.sin(t * 6)), 0, 7); ctx.stroke(); }
      ctx.fillStyle = 'rgba(0,0,0,.28)'; ctx.beginPath(); ctx.ellipse(x + r * .18, y + r * .28, r, r * .9, 0, 0, 7); ctx.fill();
      // direção para onde corre
      const sp = Math.hypot(o.vx, o.vy);
      if (sp > .6) { const a = Math.atan2(o.vy, o.vx); ctx.fillStyle = c2; ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * r * 1.5, y + Math.sin(a) * r * 1.5); ctx.lineTo(x + Math.cos(a + .55) * r * .95, y + Math.sin(a + .55) * r * .95); ctx.lineTo(x + Math.cos(a - .55) * r * .95, y + Math.sin(a - .55) * r * .95); ctx.fill(); }
      ctx.fillStyle = c2; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
      ctx.fillStyle = c1; ctx.beginPath(); ctx.arc(x, y, r * .8, 0, 7); ctx.fill();
      const lz = ctx.createRadialGradient(x - r * .35, y - r * .4, 1, x, y, r); lz.addColorStop(0, 'rgba(255,255,255,.35)'); lz.addColorStop(.6, 'rgba(255,255,255,0)'); ctx.fillStyle = lz; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
      const txc = typeof txtSobre === 'function' ? txtSobre(c1) : '#fff';
      ctx.fillStyle = txc; ctx.font = `900 ${r * .85}px system-ui`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(o.num, x, y + 1);
    });
    // nomes: sempre quem está com a bola, depois os mais perto dela sem encavalar
    const px = Math.max(10 * dpr, s * 1.15), usados = [];
    V.jog.map(o => ({ o, d: o === dono ? -1 : Math.hypot(o.x - b.x, o.y - b.y) })).sort((a, c) => a.d - c.d).slice(0, 7).forEach(({ o }) => {
      const [x, y] = M(o.x, o.y), nm = sobrenome(o.name), yy = y - r * 1.45;
      ctx.font = `700 ${px}px system-ui`; const w = ctx.measureText(nm).width + px * 2, h = px * 1.6, rr = { x: x - w / 2, y: yy - h, w, h };
      if (o !== dono && (sobrepoe(rr, usados) || rr.x < 0 || rr.x + rr.w > cw || rr.y < topo)) return;
      usados.push(pill2(nm, x, yy, COR[o.k][0], o === dono, px));
    });
    // bola com sombra que cresce quando sobe
    const [bx, by] = M(b.x, b.y), hb = b.h || 0, br = Math.max(3.5 * dpr, s * .55) * (1 + hb * .1);
    ctx.fillStyle = `rgba(0,0,0,${Math.max(.12, .35 - hb * .04)})`; ctx.beginPath(); ctx.ellipse(bx + hb * s * .25, by + hb * s * .35, br * (1 + hb * .08), br * .8 * (1 + hb * .08), 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(bx, by - hb * s * .3, br, 0, 7); ctx.fill(); ctx.strokeStyle = '#1f2937'; ctx.lineWidth = Math.max(1, dpr); ctx.stroke();
    ctx.fillStyle = '#1f2937'; ctx.beginPath(); ctx.arc(bx, by - hb * s * .3, br * .35, 0, 7); ctx.fill();
    // faixa de cima: placar, minuto e quem ataca
    const gh = pt.gols.filter(g => g.t === 'h').length, ga = pt.gols.length - gh, fp = Math.max(11 * dpr, topo * .32);
    const kh = V.kits.h, ka = V.kits.a, mt = `${typeof minTxt === 'function' ? minTxt(pt) : pt.min}'`;
    ctx.font = `900 ${fp}px system-ui`;
    const cx = cw / 2, cy = topo * .5, wl = Math.max(ctx.measureText(kh.sig).width, ctx.measureText(ka.sig).width) + fp * 1.6, wp = fp * 3.4;
    ctx.fillStyle = '#ffffff'; ctx.shadowColor = 'rgba(0,0,0,.25)'; ctx.shadowBlur = 6 * dpr;
    ctx.beginPath(); ctx.roundRect(cx - wp / 2 - wl, cy - fp * .85, wl * 2 + wp, fp * 1.7, fp * .85); ctx.fill(); ctx.shadowColor = 'transparent';
    ctx.fillStyle = COR.h[0]; ctx.beginPath(); ctx.arc(cx - wp / 2 - wl + fp * .85, cy, fp * .38, 0, 7); ctx.fill();
    ctx.fillStyle = COR.a[0]; ctx.beginPath(); ctx.arc(cx + wp / 2 + wl - fp * .85, cy, fp * .38, 0, 7); ctx.fill();
    ctx.fillStyle = '#0f172a'; ctx.textBaseline = 'middle'; ctx.textAlign = 'right'; ctx.fillText(kh.sig, cx - wp / 2 - fp * .3, cy + 1);
    ctx.textAlign = 'left'; ctx.fillText(ka.sig, cx + wp / 2 + fp * .3, cy + 1);
    ctx.fillStyle = '#0f172a'; ctx.beginPath(); ctx.roundRect(cx - wp / 2, cy - fp * .65, wp, fp * 1.3, fp * .4); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.fillText(`${gh} – ${ga}`, cx, cy + 1);
    ctx.font = `800 ${fp * .7}px system-ui`; ctx.fillStyle = '#ffffff'; ctx.textAlign = 'left'; ctx.fillText(mt, lat, cy + 1);
    ctx.textAlign = 'right'; ctx.fillText(`${V.kits[poss].sig} ataca ${poss === 'h' ? '→' : '←'}`, cw - lat, cy + 1);
    bannerEvento();
  }
  const DESENHO = { esquema: desenha2d, tv: desenhaReal, radar: desenhaRadar, botao: desenhaBotao, '2d': desenha2dPro };
  // saves antigos: Estádio e Transmissão viram câmeras do Realista
  // v3.98: as abas são as câmeras do 3D (tv, alta, gol, perto). Saves antigos são convertidos.
  const CAMS3D = ['tv', 'alta', '2d'];   // v4.26: só 3 câmeras (Atrás do gol e Perto do lance saíram; quem usava volta para a TV)
  function camAtual(){ let v = ui.visual || 'tv'; if (v === 'esquema') v = 'alta'; else if (!CAMS3D.includes(v)) v = 'tv'; ui.visual = v; return v; }
  function visaoAtual(){ const v = camAtual(); if (v === '2d') return '2d'; if (v === 'alta') return 'esquema'; ui.camTV = v === 'gol' ? 'gol' : 'tv'; return 'tv'; }
  let ultimo = 0, T = 0, visAnt = null;
  function quadro(agora){
    requestAnimationFrame(quadro);
    desenharQuadro(agora);
  }
  // um quadro sem agendar o próximo (usado também para tirar fotos com a aba em segundo plano)
  function desenharQuadro(agora){
    const dt = Math.min(.05, (agora - ultimo) / 1000 || 0); ultimo = agora; T += dt;
    try { penQuadro(dt); } catch (e) { console.warn('pênaltis 3D', e); }
    if (typeof tela === 'undefined' || tela !== 'jogo' || !live || !live.meu) return;
    const cv = document.getElementById('mv-cv'); if (!cv) return;
    const pt = live.meu; montarJogadores(pt);
    const parado = !!(live.pausa || live.fim);
    passo(pt, dt * (live.vel || 1), parado);
    const eh2d = camAtual() === '2d', palco = document.getElementById('mv-palco');
    if (palco) palco.querySelectorAll(':scope > .p3-gl, :scope > .p3-hud').forEach(el => { el.style.display = eh2d ? 'none' : ''; });
    if (!eh2d) try { if (window.FOOTVR_3D && FOOTVR_3D.jogo(pt, dt, T, camAtual())) { cv.style.display = 'none'; return; } } catch (e) { console.warn('3D da partida', e); }
    cv.style.display = '';
    const r = cv.getBoundingClientRect(); if (!r.width) return;
    dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = Math.round(r.width * dpr), h = Math.round(r.height * dpr);
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    cw = w; ch = h; ctx = cv.getContext('2d');
    const vis = visaoAtual(); if (vis !== visAnt) { cam.cur = null; visAnt = vis; }
    ctx.clearRect(0, 0, cw, ch);
    (DESENHO[vis] || desenha2d)(pt, T);
  }
  requestAnimationFrame(quadro);

  // troca as visões antigas pelo palco novo (a arena 2D antiga continua no DOM, escondida, para o resto do jogo)
  function palcoHtml(){
    const vis = ui.visual || 'esquema', camTV = ui.camTV || 'tv';
    return `<div class="mv-palco ${vis}" id="mv-palco"><canvas id="mv-cv" aria-label="Partida ao vivo"></canvas></div>`;
  }
  function trocarPalco(){
    if (typeof tela === 'undefined' || tela !== 'jogo') return;
    const arena = document.querySelector('.arena'); if (!arena) return;
    ['tv3d', 'tr-palco'].forEach(id => { const el = document.getElementById(id); if (el) el.remove(); });
    try { if (typeof TV !== 'undefined' && TV && TV.raf) { cancelAnimationFrame(TV.raf); TV.raf = null; } } catch (e) {}
    camAtual(); document.querySelectorAll('[data-acao="visual"]').forEach(x => x.setAttribute('aria-pressed', String(ui.visual === x.dataset.v)));
    let p = document.getElementById('mv-palco');
    if (!p) { arena.insertAdjacentHTML('beforebegin', palcoHtml()); p = document.getElementById('mv-palco'); }
    arena.style.display = 'none';
  }
  const _r = render;
  window.render = render = function(){
    const vis = ui.visual;
    // as visões antigas pesadas (3D com three.js, transmissão) não sobem mais: o palco novo desenha tudo
    if (typeof tela !== 'undefined' && tela === 'jogo' && vis && vis !== 'esquema') ui.visual = 'esquema';
    const out = _r.apply(this, arguments);
    ui.visual = vis;
    try { trocarPalco(); } catch (e) { console.warn('palco novo', e); }
    return out;
  };
  document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('[data-mv-cam]');
    if (b) { ui.camTV = b.dataset.mvCam; cam.cur = null; document.querySelectorAll('[data-mv-cam]').forEach(x => x.setAttribute('aria-pressed', x === b)); return; }
    const v = e.target.closest && e.target.closest('[data-acao="visual"]');
    if (v && typeof tela !== 'undefined' && tela === 'jogo') {   // troca de visão sem redesenhar a tela inteira
      e.preventDefault(); e.stopImmediatePropagation();
      ui.visual = v.dataset.v; cam.cur = null;
      document.querySelectorAll('[data-acao="visual"]').forEach(x => x.setAttribute('aria-pressed', x === v));
      // o palco continua o mesmo (o 3D só troca de câmera)
      try { if (typeof salvar === 'function') salvar(); } catch (e2) {}
    }
  }, true);

  /* ------------------------------------------------------------------
     PÊNALTIS 3D
     ------------------------------------------------------------------ */
  const PV = { cv: null, fase: null, tAnim: 0, aim: null, mouse: null, meter: null, crowd: null, rede: 0, chave: '' };
  // cena antiga (SVG) não é mais desenhada
  if (typeof cenaPen === 'function') cenaPen = function(){ return ''; };
  function camPen(){ setCam([80.5, 2.1, 34], [105, 1.15, 34], ch * 1.55); }
  function golTela(){ return { a: pj(105, 0, 37.66), b: pj(105, 0, 30.34), c: pj(105, 2.44, 37.66) }; }
  function telaParaGol(mx, my){
    if (PV.cv) { cw = PV.cv.width; ch = PV.cv.height; }
    geoPen(); const s0 = PG.k / PG.D;
    return { z: clamp(34 - (mx - cw / 2) / s0, 28.6, 39.4), y: clamp(PG.Hc - (my - PG.hz) / s0, .08, 3.3) };
  }
  // ponto do gol → zona do jogo (c: 0 esq., 1 meio, 2 dir. · r: 0 alto, 1 meia altura, 2 rasteiro)
  const zonaDe = g => ({ c: g.z > 35.3 ? 0 : g.z < 32.7 ? 2 : 1, r: g.y > 1.6 ? 0 : g.y > .8 ? 1 : 2 });
  const zParaC = c => 34 + (1 - c) * 2.55, yParaR = r => [1.95, 1.2, .35][r];
  function mouseGol(e){ const r = PV.cv.getBoundingClientRect(); return telaParaGol((e.clientX - r.left) * dpr, (e.clientY - r.top) * dpr); }

  function garantirCanvasPen(){
    const palco = document.querySelector('.pen-palco'); if (!palco) return null;
    if (!PV.cv) {
      PV.cv = document.createElement('canvas'); PV.cv.className = 'pn3d-cv';
      PV.cv.addEventListener('mousemove', e => { if (ui.pen) PV.mouse = mouseGol(e); });
      PV.cv.addEventListener('mouseleave', () => { PV.mouse = null; });
      PV.cv.addEventListener('click', cliquePen);
    }
    if (PV.cv.parentNode !== palco) palco.prepend(PV.cv);
    palco.classList.add('pn3d');
    return PV.cv;
  }
  function cliquePen(e){ acaoPen(mouseGol(e)); }
  function acaoPen(g){
    const P = ui.pen; if (!P || P.fase !== 'escolha' || !g) return;
    const z = zonaDe(g), userChuta = P.vez === P.k;
    if (userChuta) {
      if (!PV.meter) {   // 1º clique: trava a mira e liga o medidor de força
        P.alvo = { c: z.c, r: z.r }; P._mira = g; PV.meter = { t: 0, pow: 0 };
        try { narrarPen(`${batedorAtual().name}: "Vou bater ${NOME_ZONA(z.c, z.r)}."`); } catch (e2) {}
        renderModal(); return;
      }
      chutarComForca(); return;
    }
    // defendendo: o goleiro pula onde você clicou
    P._pulo = g; P.gkRow = z.r;
    const ia = escolhaIA_chute(batedorAtual());
    executarCobranca(ia.c, ia.r, ia.cav, z.c);
  }
  function chutarComForca(){
    const P = ui.pen; if (!P || !P.alvo || P.fase !== 'escolha') return;
    P._forca = PV.meter ? PV.meter.pow : .62; PV.meter = null;
    P._fora = !!(P._mira && (Math.abs(P._mira.z - 34) > 3.6 || P._mira.y > 2.4));   // mirou fora do gol
    const gkCol = sorteio([[0, .42], [1, .16], [2, .42]]); P.gkRow = sorteio([[0, .42], [2, .58]]);
    const al = { ...P.alvo }; P.alvo = null; executarCobranca(al.c, al.r, P.cav, gkCol);
    setTimeout(() => { if (ui.pen) ui.pen._mira = ui.pen.fase === 'escolha' ? null : ui.pen._mira; }, 2000);
  }
  // o botão "Chutar" do painel também usa a força do medidor
  window.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('[data-acao="pen-chutar"]'); if (!b || !ui.pen) return;
    e.preventDefault(); e.stopImmediatePropagation(); chutarComForca();
  }, true);
  // força: forte demais pode ir por cima; fraca demais facilita a defesa
  if (typeof resolverChute === 'function') {
    const _rc = resolverChute;
    resolverChute = function(b, g, c, r, cav, gkCol){
      const P = ui.pen, f = P && P._forca, fora = P && P._fora; if (P) { P._forca = null; P._fora = false; }
      if (fora && !cav) return { gol: false, tipo: 'fora' };
      if (f != null && !cav) {
        if (f > .86 && Math.random() < (f - .86) * 3.2 + (r === 0 ? .15 : 0)) return { gol: false, tipo: 'fora' };
        if (f < .33 && gkCol === c && Math.random() < .55) return { gol: false, tipo: 'defesa' };
      }
      return _rc.apply(this, arguments);
    };
  }

  function alvoBola(P){
    const R = P.res; if (!R) return { z: 34, y: .3, fim: 'gol', rebDir: 1 };
    if (P._alvoBolaRes === R && P._alvoBolaCache) return P._alvoBolaCache;
    let z = P._mira && P.vez === P.k ? P._mira.z : zParaC(R.c) + rnd(-.6, .6), y = P._mira && P.vez === P.k ? P._mira.y : yParaR(R.r) + rnd(-.2, .2);
    z = clamp(z, 30.8, 37.2); y = clamp(y, .15, 2.25);
    if (R.cav) { z = 34 + rnd(-.4, .4); y = 1.6; }
    let out;
    if (R.tipo === 'fora') { if (R.r === 0 || R.c === 1) y = 2.9 + rnd(0, .6); else z = R.c === 0 ? 38.4 : 29.6; out = { z, y, fim: 'fora', rebDir: z >= 34 ? 1 : -1 }; }
    else if (R.tipo === 'trave') { if (R.r === 0 && Math.random() < .5) y = 2.44; else z = R.c === 0 ? 37.66 : R.c === 2 ? 30.34 : (Math.random() < .5 ? 37.66 : 30.34); out = { z, y, fim: 'trave', rebDir: z >= 34 ? 1 : -1 }; }
    else if (R.tipo === 'defesa' || R.tipo === 'cavPega') out = { z, y, fim: 'defesa', rebDir: z >= 34 ? 1 : -1 };
    else out = { z, y, fim: 'gol', rebDir: z >= 34 ? 1 : -1 };
    P._alvoBolaRes = R;
    P._alvoBolaCache = out;
    return out;
  }
  function goleiroAlvo(P){
    const R = P.res; if (!R) return { z: 34, y: 1 };
    if (P._pulo && P.vez !== P.k) return { z: clamp(P._pulo.z, 30.6, 37.4), y: clamp(P._pulo.y, .5, 1.9) };
    const z = zParaC(R.gkCol), y = [1.75, 1.15, .55][P.gkRow == null ? 1 : P.gkRow];
    if (R.tipo === 'defesa' || R.tipo === 'cavPega') { const a = alvoBola(P); return { z: a.z, y: Math.max(.5, a.y) }; }
    return { z, y };
  }
  function penQuadro(dt){
    const P = ui.pen;
    if (!P) { PV.fase = null; PV.meter = null; PV.crowd = null; return; }
    const cv = garantirCanvasPen(); if (!cv) return;
    if (P.fase !== PV.fase) { if (P.fase === 'anim') PV.tAnim = 0; if (P.fase === 'escolha') { PV.rede = 0; if (PV.fase !== 'escolha') PV.meter = null; } PV.fase = P.fase; }
    PV.tAnim += dt;
    if (PV.meter) { PV.meter.t += dt; PV.meter.pow = (Math.sin(PV.meter.t * 3.1 - Math.PI / 2) + 1) / 2; }
    if (PV.rede > 0) PV.rede = Math.max(0, PV.rede - dt * 1.1);
    // v4.21: o pênalti agora é 2D (o 3D fica só na partida)
    const pp = cv.parentNode; if (pp) pp.querySelectorAll(':scope > .p3-gl, :scope > .p3-hud').forEach(el => { el.style.display = 'none'; });
    cv.style.display = '';
    const r = cv.getBoundingClientRect(); if (!r.width) return;
    dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = Math.round(r.width * dpr), h = Math.round(r.height * dpr);
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    cw = w; ch = h; ctx = cv.getContext('2d');
    desenhaPen(P, T);
  }
  function timesPen(P){ const kT = timePen(P.vez), gT = timePen(P.vez === 'h' ? 'a' : 'h'); return { kT, gT, kk: kit(kT, P.vez), gk: kit(gT, P.vez === 'h' ? 'a' : 'h') }; }
  /* v4.21: pênalti 2D simples. Câmera atrás do batedor, gol de frente, goleiro e batedor desenhados chapados.
     Coordenadas do jogo: x = comprimento (linha do gol em 105, marca em 94), y = altura, z = largura (34 = meio do gol). */
  const PG = { k: 1, D: 25, hz: 0, Hc: 1 };
  function geoPen(){
    const gw = Math.min(cw * .44, ch * 1.05), gyB = ch * .4, ySpot = ch * .7;
    PG.k = gw * PG.D / 7.32;
    const A = (ySpot - gyB) / (1 / (PG.D - 11) - 1 / PG.D);
    PG.Hc = A / PG.k; PG.hz = gyB - A / PG.D;
  }
  function P2(x, y, z){ const d = 105 - x, s = PG.k / Math.max(.5, PG.D - d); return { x: cw / 2 + (34 - z) * s, y: PG.hz + (PG.Hc - y) * s, s }; }
  function L2(pts){ ctx.beginPath(); pts.forEach((p, i) => { const v = P2(p[0], p[1], p[2]); i ? ctx.lineTo(v.x, v.y) : ctx.moveTo(v.x, v.y); }); ctx.stroke(); }
  function desenhaPen(P, t){
    geoPen();
    const { kk, gk } = timesPen(P), casa = kit(timePen('h'), 'h'), fora = kit(timePen('a'), 'a');
    const anim = P.fase === 'anim' ? PV.tAnim : P.fase === 'res' || P.fase === 'fim' ? 9 : -1;
    const fimB = P.res ? alvoBola(P) : null, festa = P.fase === 'res' && P.res && P.res.gol;
    // arquibancada clara com a torcida
    const bTop = P2(108, .8, 34).y, bBase = P2(108, 0, 34).y;
    const g = ctx.createLinearGradient(0, 0, 0, bTop); g.addColorStop(0, '#c9d3df'); g.addColorStop(1, '#e6ebf1'); ctx.fillStyle = g; ctx.fillRect(0, 0, cw, bTop);
    ctx.strokeStyle = 'rgba(100,116,139,.18)'; ctx.lineWidth = 1; for (let i = 1; i < 9; i++) { const y = bTop * i / 9; ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(cw, y); ctx.stroke(); }
    if (!PV.crowd || !PV.crowd.pen2d) { PV.crowd = Array.from({ length: 1100 }, () => ({ u: Math.random(), v: Math.random(), c: Math.random() < .12 ? '#e9c9a8' : (Math.random() < .7 ? [casa.c1, casa.c2, '#ffffff', casa.c1] : [fora.c1, fora.c2, '#ffffff', fora.c1])[(Math.random() * 4) | 0], ph: Math.random() * 6 })); PV.crowd.pen2d = true; }
    PV.crowd.forEach(d => { const y = (d.v * .9 + .05) * bTop, r = Math.max(1.5, ch * .0065 * (.6 + d.v * .7)), pulo = festa ? Math.max(0, Math.sin(t * 12 + d.ph)) * r * 2 : Math.sin(t * 2 + d.ph) * r * .1; ctx.fillStyle = d.c; ctx.beginPath(); ctx.arc(d.u * cw, y - pulo, r, 0, 7); ctx.fill(); });
    // placas atrás do gol
    const np = 7, pw = cw / np;
    for (let i = 0; i < np; i++) {
      ctx.fillStyle = i % 2 ? '#ffffff' : casa.c1; ctx.fillRect(i * pw, bTop, pw + 1, bBase - bTop);
      ctx.fillStyle = i % 2 ? '#0f172a' : (typeof txtSobre === 'function' ? txtSobre(casa.c1) : '#fff');
      ctx.font = `900 ${(bBase - bTop) * .5}px system-ui`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(i % 2 ? 'FootVR' : String(timePen('h').name || '').toUpperCase(), i * pw + pw / 2, (bTop + bBase) / 2, pw * .9);
    }
    // gramado em faixas
    ctx.fillStyle = '#3f9a46'; ctx.fillRect(0, bBase, cw, ch - bBase);
    for (let x = 108, i = 0; x > 70; x -= 2.75, i++) { const a = P2(x, 0, 34).y, b = P2(x - 2.75, 0, 34).y; if (a > ch) break; const y0 = Math.max(bBase, a); ctx.fillStyle = i % 2 ? '#3f9a46' : '#47a74e'; ctx.fillRect(0, y0, cw, b - y0 + 1); }
    // linhas
    const s0 = P2(105, 0, 34).s;
    ctx.strokeStyle = 'rgba(255,255,255,.92)'; ctx.lineWidth = Math.max(1.5, s0 * .09); ctx.lineJoin = 'round';
    L2([[105, 0, -20], [105, 0, 88]]);
    L2([[105, 0, 13.84], [88.5, 0, 13.84], [88.5, 0, 54.16], [105, 0, 54.16]]);
    L2([[105, 0, 24.84], [99.5, 0, 24.84], [99.5, 0, 43.16], [105, 0, 43.16]]);
    L2(Array.from({ length: 21 }, (_, i) => { const a = -.927 + 1.854 * i / 20; return [94 - Math.cos(a) * 9.15, 0, 34 + Math.sin(a) * 9.15]; }));
    const sp = P2(94, 0, 34); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(sp.x, sp.y, .16 * sp.s, .07 * sp.s, 0, 0, 7); ctx.fill();
    // trajetória da bola (corrida 0–.45s · voo .45–.92s)
    const kRun = anim < 0 ? 0 : clamp(anim / .45, 0, 1), kVoo = anim < 0 ? 0 : clamp((anim - .45) / .47, 0, 1);
    let bola = [94, .11, 34];
    if (fimB && kVoo > 0) {
      const a = fimB;
      if (a.fim === 'defesa') { if (kVoo < .82) { const k = kVoo / .82; bola = [lerp(94, 104.5, k), lerp(.11, a.y, k) + Math.sin(k * Math.PI) * .25, lerp(34, a.z, k)]; } else { const k = (kVoo - .82) / .18; bola = [lerp(104.5, 101, k), lerp(a.y, .2, k), lerp(a.z, a.z + (a.rebDir || 1) * 2, k)]; } }
      else if (a.fim === 'gol') { bola = [lerp(94, 106.4, kVoo), lerp(.11, a.y * .95, kVoo) + Math.sin(kVoo * Math.PI) * (P.res.cav ? .9 : .2), lerp(34, a.z, kVoo)]; if (kVoo >= 1 && PV.rede === 0 && P.fase === 'anim') PV.rede = 1; }
      else if (a.fim === 'trave') { if (kVoo < .8) { const k = kVoo / .8; bola = [lerp(94, 105, k), lerp(.11, a.y, k), lerp(34, a.z, k)]; } else { const k = (kVoo - .8) / .2; bola = [lerp(105, 100, k), lerp(a.y, .3, k), lerp(a.z, 34 + (a.z - 34) * 1.4, k)]; } }
      else bola = [lerp(94, 113, kVoo), lerp(.11, a.y + kVoo * 1.2, kVoo), lerp(34, a.z + (a.z - 34) * .5 * kVoo, kVoo)];
    }
    // rede: fundo, teto e laterais (estufa no gol)
    const bz = bola[2], by = bola[1], bulge = (z, y) => PV.rede * .9 * Math.exp(-((z - bz) ** 2 + (y - by) ** 2) / 1.2);
    ctx.fillStyle = 'rgba(241,245,249,.72)'; ctx.beginPath(); [[107, 0, 30.34], [107, 2.1, 30.34], [107, 2.1, 37.66], [107, 0, 37.66]].forEach((p, i) => { const v = P2(p[0], p[1], p[2]); i ? ctx.lineTo(v.x, v.y) : ctx.moveTo(v.x, v.y); }); ctx.fill();
    ctx.strokeStyle = 'rgba(100,116,139,.45)'; ctx.lineWidth = 1;
    for (let z = 30.34; z <= 37.7; z += .33) L2(Array.from({ length: 8 }, (_, i) => { const y = i * 2.1 / 7; return [107 + bulge(z, y), y, z]; }));
    for (let y = 0; y <= 2.11; y += .26) L2(Array.from({ length: 24 }, (_, i) => { const z = 30.34 + i * 7.32 / 23; return [107 + bulge(z, y), y, z]; }));
    for (let z = 30.34; z <= 37.7; z += .5) L2([[105, 2.44, z], [107, 2.1, z]]);
    for (let x = 105.4; x < 107; x += .4) { const yt = 2.44 - (x - 105) * .17; L2([[x, 0, 30.34], [x, yt, 30.34]]); L2([[x, 0, 37.66], [x, yt, 37.66]]); L2([[x, yt, 30.34], [x, yt, 37.66]]); }
    ctx.strokeStyle = 'rgba(255,255,255,.75)'; ctx.lineWidth = Math.max(1, s0 * .04);
    L2([[105, 2.44, 30.34], [107, 2.1, 30.34], [107, 0, 30.34]]); L2([[105, 2.44, 37.66], [107, 2.1, 37.66], [107, 0, 37.66]]);
    // goleiro
    const ga = goleiroAlvo(P), kg = anim < 0 ? 0 : clamp((anim - .5) / .32, 0, 1), e = 1 - (1 - kg) ** 3;
    const gz = lerp(34, clamp(ga.z, 31, 37), e), gy = lerp(1, Math.max(.5, ga.y), e), ang = (ga.z - 34) / 2.6 * 1.25 * e;
    const atras = bola[0] > 104.6;
    if (atras) bola2(bola, anim);
    goleiro2(gz, gy, ang, gk, t);
    // traves na frente
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = Math.max(3, s0 * .12); ctx.lineCap = 'round';
    L2([[105, 0, 30.34], [105, 2.44, 30.34], [105, 2.44, 37.66], [105, 0, 37.66]]); ctx.lineCap = 'butt';
    // batedor (vem da esquerda) e bola
    const kx = lerp(91.6, 93.5, kRun), kz = lerp(36.2, 34.5, kRun);
    const kicker = P.fase === 'res' && P.ultimo ? (jog(timePen(P.vez), P.ultimo) || batedorAtual()) : batedorAtual();
    const bolaNaFrente = bola[0] < 93.7;
    if (!atras && !bolaNaFrente) bola2(bola, anim);
    batedor2(kx, kz, kicker, kk, P.fase === 'anim' && kRun < 1 ? anim * 16 : 0, P.fase === 'anim' && kRun >= 1);
    if (!atras && bolaNaFrente) bola2(bola, anim);
    const vg = ctx.createRadialGradient(cw / 2, ch / 2, ch * .35, cw / 2, ch / 2, ch * 1.05); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.18)'); ctx.fillStyle = vg; ctx.fillRect(0, 0, cw, ch);
    hudPen(P);
  }
  // membro com ponta arredondada (metros, y para cima, origem no ponto atual do ctx)
  function membro(s, x1, y1, x2, y2, w, cor){ ctx.strokeStyle = cor; ctx.lineWidth = w * s; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x1 * s, -y1 * s); ctx.lineTo(x2 * s, -y2 * s); ctx.stroke(); }
  function goleiro2(z, y, ang, kt, t){
    const base = P2(104.6, 0, z), c = P2(104.6, y, z), s = c.s, mergulho = Math.abs(ang) > .05;
    ctx.fillStyle = 'rgba(0,0,0,.2)'; ctx.beginPath(); ctx.ellipse(base.x, base.y, .5 * s, .1 * s, 0, 0, 7); ctx.fill();
    const bob = mergulho ? 0 : Math.sin(t * 5) * .015 * s, cor = kt.gk || '#f97316';
    ctx.save(); ctx.translate(c.x, c.y + bob); ctx.rotate(-ang);
    // pernas (quadril na origem)
    [-1, 1].forEach(l => { membro(s, l * .1, -.05, l * .17, -.55, .15, '#e0ac69'); membro(s, l * .17, -.5, l * .19, -.9, .14, cor); ctx.fillStyle = '#111827'; ctx.beginPath(); ctx.ellipse(l * .2 * s, .95 * s, .09 * s, .05 * s, 0, 0, 7); ctx.fill(); });
    ctx.fillStyle = '#111827'; ctx.beginPath(); ctx.roundRect(-.22 * s, -.05 * s, .44 * s, .24 * s, .06 * s); ctx.fill();
    // braços
    const br = mergulho ? [.2, .55, .3, 1.25] : [.22, .52, .55, .2];
    [-1, 1].forEach(l => { membro(s, l * br[0], br[1], l * br[2], br[3], .13, cor); ctx.fillStyle = '#f8fafc'; ctx.beginPath(); ctx.arc(l * br[2] * s, -br[3] * s, .085 * s, 0, 7); ctx.fill(); ctx.strokeStyle = 'rgba(15,23,42,.35)'; ctx.lineWidth = 1; ctx.stroke(); });
    // tronco
    ctx.fillStyle = cor; ctx.beginPath(); ctx.roundRect(-.25 * s, -.64 * s, .5 * s, .66 * s, .12 * s); ctx.fill();
    ctx.fillStyle = typeof txtSobre === 'function' ? txtSobre(cor) : '#fff'; ctx.font = `900 ${.28 * s}px system-ui`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('1', 0, -.32 * s);
    // cabeça
    ctx.fillStyle = '#e0ac69'; ctx.beginPath(); ctx.arc(0, -.8 * s, .13 * s, 0, 7); ctx.fill();
    ctx.fillStyle = '#2b1a10'; ctx.beginPath(); ctx.arc(0, -.84 * s, .135 * s, Math.PI * 1.05, Math.PI * 1.95); ctx.fill();
    ctx.restore();
  }
  function batedor2(x, z, p, kt, ph, chutou){
    if (!p) return;
    const b = P2(x, 0, z), s = b.s;
    ctx.fillStyle = 'rgba(0,0,0,.22)'; ctx.beginPath(); ctx.ellipse(b.x, b.y, .42 * s, .1 * s, 0, 0, 7); ctx.fill();
    ctx.save(); ctx.translate(b.x, b.y);
    const sw = Math.sin(ph), meia = kt.estilo === 'h' && kt.cores ? kt.cores[0] : kt.c2;
    // pernas (de costas): a direita sobe no chute
    [[-1, Math.max(0, sw) * .14, 0], [1, Math.max(0, -sw) * .14 + (chutou ? .22 : 0), chutou ? .1 : 0]].forEach(([l, sobe, abre]) => {
      const pe = l * (.11 + abre);
      membro(s, l * .1, .85, pe, .48 + sobe, .15, '#e0ac69');
      membro(s, pe, .5 + sobe, pe, .08 + sobe, .14, meia);
      ctx.fillStyle = '#111827'; ctx.beginPath(); ctx.ellipse(pe * s, -(.04 + sobe) * s, .08 * s, .05 * s, 0, 0, 7); ctx.fill();
    });
    ctx.fillStyle = kt.calcao || '#111827'; ctx.beginPath(); ctx.roundRect(-.23 * s, -1.08 * s, .46 * s, .27 * s, .05 * s); ctx.fill();
    // braços balançando
    [-1, 1].forEach(l => { const bal = l * sw * .12; membro(s, l * .25, 1.52, l * .36, 1.3 + bal, .13, kt.c1); membro(s, l * .36, 1.3 + bal, l * .4, 1.08 + bal, .1, '#e0ac69'); });
    // camisa (de costas, com nome e número)
    const top = -1.62 * s, alt = .62 * s, w = .52 * s;
    ctx.save(); ctx.beginPath(); ctx.roundRect(-w / 2, top, w, alt, .1 * s); ctx.clip();
    if (kt.estilo === 'v' && kt.cores) for (let i = 0; i < 5; i++) { ctx.fillStyle = kt.cores[i % kt.cores.length]; ctx.fillRect(-w / 2 + w * i / 5, top, w / 5 + 1, alt); }
    else if (kt.estilo === 'h' && kt.cores) for (let i = 0; i < 5; i++) { ctx.fillStyle = kt.cores[i % kt.cores.length]; ctx.fillRect(-w / 2, top + alt * i / 5, w, alt / 5 + 1); }
    else { ctx.fillStyle = kt.c1; ctx.fillRect(-w / 2, top, w, alt); }
    ctx.restore();
    ctx.fillStyle = '#fff'; ctx.strokeStyle = 'rgba(15,23,42,.65)'; ctx.lineWidth = Math.max(2, .025 * s); ctx.lineJoin = 'round'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const nm = sobrenome(p.name).toUpperCase(); ctx.font = `900 ${.1 * s}px system-ui`; ctx.strokeText(nm, 0, top + alt * .17, w * .92); ctx.fillText(nm, 0, top + alt * .17, w * .92);
    ctx.font = `900 ${.27 * s}px system-ui`; ctx.strokeText(String(p.num || ''), 0, top + alt * .55); ctx.fillText(String(p.num || ''), 0, top + alt * .55);
    // pescoço e cabeça (de costas: cabelo)
    ctx.fillStyle = '#e0ac69'; ctx.fillRect(-.05 * s, -1.7 * s, .1 * s, .1 * s);
    ctx.fillStyle = '#2b1a10'; ctx.beginPath(); ctx.arc(0, -1.8 * s, .125 * s, 0, 7); ctx.fill();
    ctx.restore();
  }
  function bola2(pos, anim){
    const v = P2(pos[0], pos[1], pos[2]), sh = P2(pos[0], 0, pos[2]), r = Math.max(2.5, .12 * v.s);
    ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.beginPath(); ctx.ellipse(sh.x, sh.y, r * 1.1, r * .4, 0, 0, 7); ctx.fill();
    const g = ctx.createRadialGradient(v.x - r * .35, v.y - r * .35, r * .1, v.x, v.y, r); g.addColorStop(0, '#fff'); g.addColorStop(1, '#cbd5e1');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(v.x, v.y, r, 0, 7); ctx.fill(); ctx.strokeStyle = 'rgba(15,23,42,.5)'; ctx.lineWidth = 1; ctx.stroke();
    ctx.fillStyle = '#1f2937'; for (let i = 0; i < 5; i++) { const a = i * 1.257 + (anim > .45 && anim < 1 ? anim * 30 : 0); ctx.beginPath(); ctx.arc(v.x + Math.cos(a) * r * .55, v.y + Math.sin(a) * r * .55, r * .17, 0, 7); ctx.fill(); }
  }
  function hudPen(P){
    if (P.fase !== 'escolha') return;
    const px = Math.max(11, ch * .03), userChuta = P.vez === P.k;
    const inst = userChuta ? (PV.meter ? 'Clique de novo (ou em Chutar) para bater: verde é a força certa' : 'Mire no gol com o mouse e clique para escolher o canto') : 'Você é o goleiro: clique no gol onde vai pular';
    ctx.font = `800 ${px * .85}px system-ui`; const iw = Math.min(cw * .94, ctx.measureText(inst).width + px * 2);
    ctx.fillStyle = '#ffffff'; ctx.shadowColor = 'rgba(0,0,0,.25)'; ctx.shadowBlur = 6; ctx.beginPath(); ctx.roundRect(cw / 2 - iw / 2, ch - px * 3.4, iw, px * 1.9, px); ctx.fill(); ctx.shadowColor = 'transparent';
    ctx.fillStyle = '#0f172a'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(inst, cw / 2, ch - px * 2.45, iw - px);
    if (PV.meter) {
      const bw = px * 1.1, bh = ch * .42, bx = cw - px * 2.6, by = ch * .22;
      ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.roundRect(bx - 5, by - 5, bw + 10, bh + 10, 8); ctx.fill();
      const g = ctx.createLinearGradient(0, by + bh, 0, by); g.addColorStop(0, '#60a5fa'); g.addColorStop(.33, '#60a5fa'); g.addColorStop(.38, '#22c55e'); g.addColorStop(.82, '#22c55e'); g.addColorStop(.87, '#f59e0b'); g.addColorStop(1, '#ef4444');
      ctx.fillStyle = g; ctx.fillRect(bx, by, bw, bh);
      const yy = by + bh * (1 - PV.meter.pow); ctx.fillStyle = '#0f172a'; ctx.fillRect(bx - 6, yy - 2, bw + 12, 4);
      ctx.font = `800 ${px * .65}px system-ui`; ctx.fillStyle = '#0f172a'; ctx.fillText('FORÇA', bx + bw / 2, by + bh + px * .9);
    }
    const alvo = userChuta ? (P._mira && PV.meter ? P._mira : PV.mouse) : PV.mouse;
    if (alvo) {
      const v = P2(105, alvo.y, alvo.z), r = v.s * .35;
      const mira = () => { ctx.beginPath(); ctx.arc(v.x, v.y, r, 0, 7); [[-1, 0], [1, 0], [0, -1], [0, 1]].forEach(([a, b]) => { ctx.moveTo(v.x + a * r * .5, v.y + b * r * .5); ctx.lineTo(v.x + a * r * 1.4, v.y + b * r * 1.4); }); ctx.stroke(); };
      ctx.lineCap = 'round'; ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 6 * dpr; mira();
      ctx.strokeStyle = userChuta ? '#ffffff' : '#22d3ee'; ctx.lineWidth = 3 * dpr; mira(); ctx.lineCap = 'butt';
      if (PV.meter) { ctx.fillStyle = 'rgba(255,255,255,.3)'; ctx.beginPath(); ctx.arc(v.x, v.y, r, 0, 7); ctx.fill(); }
    }
  }

  window.FOOTVR_PV_API = { V, PV, kit, possDe, alvoBola, goleiroAlvo, timesPen, zonaDe, acaoPen, chutarComForca, sobrenome, camAtual, quadro: desenharQuadro };

  const css = document.createElement('style');
  css.textContent = `
  .mv-palco{position:relative;border-radius:16px;overflow:hidden;background:#0b1220;aspect-ratio:16/9;max-height:520px;width:100%;margin-bottom:10px}
  .mv-palco canvas{display:block;width:100%;height:100%}
  .mv-cams{position:absolute;right:10px;bottom:10px;display:flex;gap:6px;flex-wrap:wrap;justify-content:flex-end}
  .mv-cams button{border:1px solid rgba(255,255,255,.25);background:rgba(15,23,42,.75);color:#fff;border-radius:999px;padding:5px 12px;font:800 .75rem system-ui;cursor:pointer}
  .mv-cams button[aria-pressed=true]{background:#10b981;border-color:#10b981}
  .pen-palco.pn3d{position:relative;aspect-ratio:16/9;height:auto !important;min-height:0 !important;background:#e6ebf1;overflow:hidden}
  .pen-palco.pn3d > svg,.pen-palco.pn3d .zona-c,.pen-palco.pn3d .pen-zonas{display:none !important}
  .pn3d-cv{position:absolute;inset:0;width:100%;height:100%;display:block;cursor:crosshair}
  .pen-palco.pn3d .pc-banner,.pen-palco.pn3d .pc-fala{z-index:2;pointer-events:none}
  /* v4.45: a narração do pênalti ficava em cima do canto superior direito do gol: vai para baixo, à direita */
  .pc-fala{top:auto !important;bottom:64px !important;right:14px !important;left:auto !important;max-width:34% !important;pointer-events:none}
  @media (max-width:760px){.mv-cams{bottom:8px;right:8px}.mv-cams button{padding:4px 9px;font-size:.7rem}}
  `;
  document.head.appendChild(css);

  /* v4.38: no acréscimo o motor quase não gerava lances (1 a cada 5 minutos), então a animação, que segue a narração,
     ficava parada até o apito final. Agora cada minuto de acréscimo tem jogada narrada, como o resto do jogo. */
  if (typeof passoAcr === 'function' && typeof eventoLivre === 'function') {
    const _pa = passoAcr;
    window.passoAcr = passoAcr = function(pt){
      const nl = pt.lances.length, ng = pt.gols.length;
      const r = _pa.apply(this, arguments);
      try {
        const vivo = typeof live !== 'undefined' && live && pt === live.meu;
        const novos = pt.lances.slice(nl).filter(l => l.tipo !== 'apito');
        if (vivo && !novos.length && !pt.penPend) {
          const n2 = pt.lances.length, g2 = pt.gols.length;
          for (let k = 0; k < 3 && pt.lances.length === n2; k++) eventoLivre(pt);
          for (let j = n2; j < pt.lances.length; j++) pt.lances[j].min = pt.acrMin;
          for (let j = g2; j < pt.gols.length; j++) pt.gols[j].min = pt.acrMin;
        }
      } catch (e) {}
      return r;
    };
  }
})();
