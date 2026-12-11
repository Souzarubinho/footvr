/* =====================================================================
   FootVR · v3.98 · PARTIDA E PÊNALTIS EM 3D (three.js, protótipo aprovado)
   - Estádio com luz de refletor e sombra, gramado com faixas e textura, rede que estufa,
     placas de LED, torcida (com as cores dos dois times) e torres de luz.
   - Jogadores modelados (tronco, braços e pernas articulados) com o uniforme do clube e número nas costas.
   - Abas da partida = câmeras: Câmera TV · Tática (do alto) · Atrás do gol · Perto do lance.
   - Pênalti: mesma cena, câmera atrás do batedor. Mira com o mouse, medidor de força e pulo do goleiro.
   O movimento e a lógica vêm de js/partida-visual.js (FOOTVR_PV_API), que segue o motor do jogo.
   Se o three.js não carregar (sem internet), o desenho em canvas continua funcionando.
   ===================================================================== */
(function(){
  'use strict';
  const API = () => window.FOOTVR_PV_API;
  const D3 = { pronto: false, falhou: false };
  window.FOOTVR_3D = { jogo: () => false, pen: () => false };

  function carregar(){
    if (window.THREE) return iniciar();
    const url = typeof URL_THREE !== 'undefined' ? URL_THREE : 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.min.js';
    const s = document.createElement('script'); s.src = url; s.crossOrigin = 'anonymous';
    s.onload = () => { try { iniciar(); } catch (e) { D3.falhou = true; console.warn('3D', e); } };
    s.onerror = () => { D3.falhou = true; };
    document.head.appendChild(s);
  }

  function iniciar(){
    const T3 = window.THREE; if (!T3 || D3.pronto) return;
    /* ---------------- renderizador e cena ---------------- */
    const renderer = new T3.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
    renderer.outputColorSpace = T3.SRGBColorSpace;
    renderer.toneMapping = T3.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
    renderer.shadowMap.enabled = true; renderer.shadowMap.type = T3.PCFSoftShadowMap;
    renderer.domElement.className = 'p3-gl';
    const scene = new T3.Scene();
    // v4.19: céu noturno com o brilho dos refletores no horizonte (antes era um fundo preto chapado)
    const ceu = (() => { const c = document.createElement('canvas'); c.width = 8; c.height = 256; const g = c.getContext('2d'); const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#050b1c'); gr.addColorStop(.55, '#0f2347'); gr.addColorStop(.8, '#2b4a7c'); gr.addColorStop(1, '#4f6f9e'); g.fillStyle = gr; g.fillRect(0, 0, 8, 256); const t = new T3.CanvasTexture(c); t.colorSpace = T3.SRGBColorSpace; return t; })();
    scene.background = ceu; scene.fog = new T3.Fog(0x1b2f55, 140, 300);
    const camera = new T3.PerspectiveCamera(32, 16 / 9, .1, 600);
    scene.add(new T3.HemisphereLight(0xd6e4ff, 0x2a4a22, .75));
    const sol = new T3.DirectionalLight(0xfff4e0, 2.2);
    sol.position.set(-30, 70, 40); sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048);
    Object.assign(sol.shadow.camera, { left: -70, right: 70, top: 50, bottom: -50, near: 10, far: 200 }); sol.shadow.bias = -.0004; sol.shadow.normalBias = .02;
    scene.add(sol);
    const contra = new T3.DirectionalLight(0x9db8ff, .5); contra.position.set(40, 40, -60); scene.add(contra);

    const tex = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new T3.CanvasTexture(c); t.colorSpace = T3.SRGBColorSpace; t.anisotropy = 8; return t; };

    /* ---------------- gramado ---------------- */
    const gramaTex = tex(2300, 1560, (g, w, h) => {
      const s = w / 115, ox = 5 * s, oy = 5 * s;
      g.fillStyle = '#2d7a33'; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 14; i++) { g.fillStyle = i % 2 ? '#37903e' : '#307f36'; g.fillRect(ox + i * 7.5 * s, 0, 7.5 * s, h); }
      // v4.19: corte quadriculado (faixas cruzadas mais suaves), como gramado de estádio
      for (let j = 0; j < 10; j++) { if (j % 2) { g.fillStyle = 'rgba(255,255,255,.03)'; g.fillRect(0, oy + j * 6.8 * s, w, 6.8 * s); } }
      for (let i = 0; i < 90000; i++) { g.fillStyle = `rgba(${Math.random() < .5 ? '255,255,230' : '0,20,0'},${Math.random() * .07})`; g.fillRect(Math.random() * w, Math.random() * h, 1.5, 3); }
      g.strokeStyle = 'rgba(255,255,255,.92)'; g.lineWidth = .12 * s;
      const R = (x, y, ww, hh) => g.strokeRect(ox + x * s, oy + y * s, ww * s, hh * s);
      R(0, 0, 105, 68); R(0, 13.84, 16.5, 40.32); R(88.5, 13.84, 16.5, 40.32); R(0, 24.84, 5.5, 18.32); R(99.5, 24.84, 5.5, 18.32);
      g.beginPath(); g.moveTo(ox + 52.5 * s, oy); g.lineTo(ox + 52.5 * s, oy + 68 * s); g.stroke();
      g.beginPath(); g.arc(ox + 52.5 * s, oy + 34 * s, 9.15 * s, 0, 7); g.stroke();
      g.beginPath(); g.arc(ox + 11 * s, oy + 34 * s, 9.15 * s, -.93, .93); g.stroke(); g.beginPath(); g.arc(ox + 94 * s, oy + 34 * s, 9.15 * s, Math.PI - .93, Math.PI + .93); g.stroke();
      g.fillStyle = '#fff'; [[52.5, 34], [11, 34], [94, 34]].forEach(([x, y]) => { g.beginPath(); g.arc(ox + x * s, oy + y * s, .25 * s, 0, 7); g.fill(); });
    });
    const gramado = new T3.Mesh(new T3.PlaneGeometry(115, 78), new T3.MeshStandardMaterial({ map: gramaTex, roughness: .95 }));
    gramado.rotation.x = -Math.PI / 2; gramado.receiveShadow = true; scene.add(gramado);
    const pista = new T3.Mesh(new T3.PlaneGeometry(150, 110), new T3.MeshStandardMaterial({ color: 0x1f5a27, roughness: 1 }));
    pista.rotation.x = -Math.PI / 2; pista.position.y = -.02; pista.receiveShadow = true; scene.add(pista);

    /* ---------------- gols com rede ---------------- */
    const redeTex = tex(256, 256, (g, w, h) => { g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 2; for (let i = 0; i <= w; i += 16) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, h); g.stroke(); g.beginPath(); g.moveTo(0, i); g.lineTo(w, i); g.stroke(); } });
    redeTex.wrapS = redeTex.wrapT = T3.RepeatWrapping;
    const redeMat = (rx, ry) => { const t = redeTex.clone(); t.needsUpdate = true; t.repeat.set(rx, ry); return new T3.MeshStandardMaterial({ map: t, transparent: true, side: T3.DoubleSide, roughness: 1, depthWrite: false }); };
    const traveMat = new T3.MeshStandardMaterial({ color: 0xffffff, roughness: .3, metalness: .1 });
    const gols = {};
    [1, -1].forEach(lado => {
      const x = lado * 52.5, prof = 2;
      [-3.66, 3.66].forEach(z => { const m = new T3.Mesh(new T3.CylinderGeometry(.06, .06, 2.44, 12), traveMat); m.position.set(x, 1.22, z); m.castShadow = true; scene.add(m); });
      const tr = new T3.Mesh(new T3.CylinderGeometry(.06, .06, 7.44, 12), traveMat); tr.rotation.x = Math.PI / 2; tr.position.set(x, 2.44, 0); tr.castShadow = true; scene.add(tr);
      const fundoGeo = new T3.PlaneGeometry(7.32, 2.3, 24, 8), fundo = new T3.Mesh(fundoGeo, redeMat(7, 2.2));
      fundo.rotation.y = Math.PI / 2; fundo.position.set(x + lado * prof, 1.15, 0); scene.add(fundo);
      [-3.66, 3.66].forEach(z => { const m = new T3.Mesh(new T3.PlaneGeometry(prof, 2.44), redeMat(2, 2.4)); m.position.set(x + lado * prof / 2, 1.22, z); scene.add(m); });
      const teto = new T3.Mesh(new T3.PlaneGeometry(prof, 7.32), redeMat(2, 7)); teto.rotation.x = -Math.PI / 2; teto.position.set(x + lado * prof / 2, 2.4, 0); scene.add(teto);
      gols[lado] = { lado, fundo, base: fundoGeo.attributes.position.array.slice(), estufa: 0, ponto: new T3.Vector2(), sujo: false };
    });
    function estufar(lado, z, y){ const G = gols[lado]; G.estufa = 1; G.ponto.set(-z * lado, y - 1.15); }
    function animarRedes(dt){
      Object.values(gols).forEach(G => {
        if (G.estufa <= 0 && !G.sujo) return;
        G.estufa = Math.max(0, G.estufa - dt * .9); G.sujo = G.estufa > 0;
        const pos = G.fundo.geometry.attributes.position;
        for (let i = 0; i < pos.count; i++) { const bx = G.base[i * 3], by = G.base[i * 3 + 1]; const d = Math.hypot(bx - G.ponto.x, by - G.ponto.y); pos.setZ(i, G.base[i * 3 + 2] + G.estufa * 1.1 * Math.exp(-d * d / 1.4) * G.lado); }
        pos.needsUpdate = true;
      });
    }

    /* ---------------- arquibancadas, torcida, placas, refletores ---------------- */
    // v4.19: arquibancada mais clara, em dois anéis, com cobertura e parede do fundo
    const arqMat = new T3.MeshStandardMaterial({ color: 0x3a4660, roughness: .85 }), arqMat2 = new T3.MeshStandardMaterial({ color: 0x2f3a52, roughness: .85 });
    const tetoMat = new T3.MeshStandardMaterial({ color: 0x9aa4b5, roughness: .5, metalness: .4 }), paredeMat = new T3.MeshStandardMaterial({ color: 0x1e2638, roughness: .9 });
    function arquib(x, z, w, rotY){
      const g = new T3.Group(); g.position.set(x, 0, z); g.rotation.y = rotY;
      for (let i = 0; i < 14; i++) { const deg = new T3.Mesh(new T3.BoxGeometry(w, .9, 1.4), i === 6 ? paredeMat : (i % 2 ? arqMat : arqMat2)); deg.position.set(0, .45 + i * .9 + (i > 6 ? .5 : 0), -i * 1.4); deg.receiveShadow = true; g.add(deg); }
      const parede = new T3.Mesh(new T3.BoxGeometry(w, 16, .6), paredeMat); parede.position.set(0, 8, -14 * 1.4 - .4); g.add(parede);
      const teto = new T3.Mesh(new T3.BoxGeometry(w + 2, .35, 12), tetoMat); teto.position.set(0, 16.2, -14 * 1.4 + 5); teto.rotation.x = -.12; g.add(teto);
      const borda = new T3.Mesh(new T3.BoxGeometry(w + 2, .9, .25), new T3.MeshStandardMaterial({ color: 0xf8fafc, emissive: 0xfff3d6, emissiveIntensity: .35 })); borda.position.set(0, 15.5, -14 * 1.4 + 10.9); borda.rotation.x = -.12; g.add(borda);
      scene.add(g); g.updateMatrixWorld(true); return { g, w };
    }
    const lados = [arquib(0, -44, 130, 0), arquib(0, 44, 130, Math.PI), arquib(-66, 0, 90, Math.PI / 2), arquib(66, 0, 90, -Math.PI / 2)];
    const N_TORC = 7000;
    const torcida = new T3.InstancedMesh(new T3.BoxGeometry(.42, .62, .3), new T3.MeshStandardMaterial({ roughness: .8 }), N_TORC);
    const tPos = [], corT = new T3.Color(), mtx = new T3.Matrix4();
    for (let i = 0; i < N_TORC; i++) {
      const L = lados[i % 4], fila = (Math.random() * 13) | 0;
      const v = new T3.Vector3((Math.random() - .5) * (L.w - 2), 1.2 + fila * .9 + (fila > 6 ? .5 : 0), -fila * 1.4 - .1).applyMatrix4(L.g.matrixWorld);
      tPos.push({ v, f: Math.random() * 6, casa: v.x < 20 ? Math.random() < .85 : Math.random() < .2, k: (Math.random() * 5) | 0 });
      mtx.makeTranslation(v.x, v.y, v.z); torcida.setMatrixAt(i, mtx); torcida.setColorAt(i, corT.set('#888'));
    }
    scene.add(torcida);
    // v4.20: cabeça para cada torcedor (antes eram só blocos)
    const torcCab = new T3.InstancedMesh(new T3.SphereGeometry(.15, 8, 6), new T3.MeshStandardMaterial({ roughness: .8 }), N_TORC);
    const PELES = ['#f1c27d', '#e0ac69', '#c68642', '#8d5524', '#ffdbac', '#a0673b'];
    tPos.forEach((p, i) => { mtx.makeTranslation(p.v.x, p.v.y + .46, p.v.z); torcCab.setMatrixAt(i, mtx); torcCab.setColorAt(i, corT.set(PELES[i % 6])); });
    scene.add(torcCab);
    // bandeirinhas de escanteio
    [[-52.5, -34], [-52.5, 34], [52.5, -34], [52.5, 34]].forEach(([x, z], i) => {
      const haste = new T3.Mesh(new T3.CylinderGeometry(.025, .025, 1.5, 8), new T3.MeshStandardMaterial({ color: 0xf8fafc })); haste.position.set(x, .75, z); haste.castShadow = true; scene.add(haste);
      const band = new T3.Mesh(new T3.PlaneGeometry(.45, .32), new T3.MeshStandardMaterial({ color: i % 2 ? 0xef4444 : 0xfacc15, side: T3.DoubleSide })); band.position.set(x + .22 * Math.sign(-x), 1.34, z); scene.add(band);
    });
    // bancos de reservas cobertos (lado da câmera de TV)
    [-9, 9].forEach(x => {
      const base = new T3.Mesh(new T3.BoxGeometry(7, .5, 1.4), new T3.MeshStandardMaterial({ color: 0x334155 })); base.position.set(x, .25, 39.6); scene.add(base);
      const cob = new T3.Mesh(new T3.BoxGeometry(7.4, 1.5, 1.6), new T3.MeshStandardMaterial({ color: 0xbfdbfe, transparent: true, opacity: .35, roughness: .1, metalness: .2 })); cob.position.set(x, 1.3, 39.8); scene.add(cob);
    });
    let coresDe = '';
    function pintarTorcida(kh, ka){
      const chave = kh.c1 + kh.c2 + ka.c1 + ka.c2; if (chave === coresDe) return; coresDe = chave;
      const PH = [kh.c1, kh.c2, '#ffffff', (kh.cores && kh.cores[1]) || kh.c1, '#e9c9a8'], PA = [ka.c1, ka.c2, '#ffffff', ka.c1, '#e9c9a8'];
      tPos.forEach((p, i) => torcida.setColorAt(i, corT.set((p.casa ? PH : PA)[p.k])));
      torcida.instanceColor.needsUpdate = true;
    }
    function animarTorcida(t, festa){
      for (let i = 0; i < N_TORC; i += festa ? 1 : 3) { const p = tPos[i]; const pula = festa ? Math.max(0, Math.sin(t * 13 + p.f)) * .45 : Math.sin(t * 2 + p.f) * .03; mtx.makeTranslation(p.v.x, p.v.y + pula, p.v.z); torcida.setMatrixAt(i, mtx); mtx.makeTranslation(p.v.x, p.v.y + pula + .46, p.v.z); torcCab.setMatrixAt(i, mtx); }
      torcida.instanceMatrix.needsUpdate = true; torcCab.instanceMatrix.needsUpdate = true;
    }
    let ledChave = '', ledMeshes = [];
    function placas(nomeCasa, nomeFora, cor){
      const chave = nomeCasa + nomeFora + cor; if (chave === ledChave) return; ledChave = chave;
      ledMeshes.forEach(m => scene.remove(m)); ledMeshes = [];
      const ads = ['FootVR', String(nomeCasa).toUpperCase().slice(0, 14), 'FootVR', String(nomeFora).toUpperCase().slice(0, 14), 'FootVR', 'FUTEBOL'];
      const ledTex = tex(1024, 64, (g, w, h) => { ads.forEach((a, i) => { g.fillStyle = i % 2 ? '#0f172a' : cor; g.fillRect(i * w / 6, 0, w / 6, h); g.fillStyle = '#fff'; g.font = '900 30px system-ui'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(a, i * w / 6 + w / 12, h / 2); }); });
      ledTex.wrapS = T3.RepeatWrapping;
      [[0, -37.5, 0, 112], [0, 37.5, Math.PI, 112], [-57.5, 0, Math.PI / 2, 70], [57.5, 0, -Math.PI / 2, 70]].forEach(([x, z, r, w]) => {
        const t = ledTex.clone(); t.needsUpdate = true; t.repeat.set(w / 40, 1);
        const m = new T3.Mesh(new T3.BoxGeometry(w, .9, .15), new T3.MeshStandardMaterial({ map: t, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: .55 }));
        m.position.set(x, .45, z); m.rotation.y = r; scene.add(m); ledMeshes.push(m);
      });
    }
    const brilhoTex = tex(128, 128, (g, w) => { const r = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); r.addColorStop(0, 'rgba(255,250,220,.9)'); r.addColorStop(1, 'rgba(255,250,220,0)'); g.fillStyle = r; g.fillRect(0, 0, w, w); });
    [[-58, -48], [58, -48], [-58, 48], [58, 48]].forEach(([x, z]) => {
      const torre = new T3.Mesh(new T3.CylinderGeometry(.4, .7, 42, 8), new T3.MeshStandardMaterial({ color: 0x5b6475, metalness: .6, roughness: .5 })); torre.position.set(x, 21, z); scene.add(torre);
      const painel = new T3.Mesh(new T3.BoxGeometry(8, 4, .6), new T3.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfff6d6, emissiveIntensity: 2.2 })); painel.position.set(x * .97, 43, z * .97); painel.lookAt(0, 0, 0); scene.add(painel);
      const brilho = new T3.Sprite(new T3.SpriteMaterial({ map: brilhoTex, depthWrite: false, blending: T3.AdditiveBlending })); brilho.scale.set(30, 30, 1); brilho.position.copy(painel.position); scene.add(brilho);
    });

    /* ---------------- jogadores modelados ---------------- */
    const camisaCache = new Map();
    function camisaTex(kt, num, gk){
      const chave = (gk ? 'gk' + kt.gk : kt.estilo + (kt.cores || []).join() + kt.c1 + kt.c2) + '#' + num;
      if (camisaCache.has(chave)) return camisaCache.get(chave);
      const t = tex(512, 256, (g, w, h) => {
        if (gk) { g.fillStyle = kt.gk; g.fillRect(0, 0, w, h); }
        else if (kt.estilo === 'v') { const cs = kt.cores && kt.cores.length > 1 ? kt.cores : [kt.c1, kt.c2]; const seq = cs.length === 3 ? [cs[0], cs[2], cs[1], cs[2]] : cs; for (let i = 0; i < 16; i++) { g.fillStyle = seq[i % seq.length]; g.fillRect(i * w / 16, 0, w / 16 + 1, h); } }
        else if (kt.estilo === 'h') { const cs = kt.cores && kt.cores.length > 1 ? kt.cores : [kt.c1, kt.c2]; for (let i = 0; i < 8; i++) { g.fillStyle = cs[i % cs.length]; g.fillRect(0, i * h / 8, w, h / 8 + 1); } }
        else { g.fillStyle = kt.c1; g.fillRect(0, 0, w, h); g.fillStyle = kt.c2; g.fillRect(0, 0, w, h * .07); }
        g.font = '900 120px system-ui'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 10; g.strokeStyle = 'rgba(0,0,0,.65)'; g.fillStyle = '#fff';
        g.strokeText(num, w * .5, h * .55); g.fillText(num, w * .5, h * .55);
        g.font = '900 56px system-ui'; [[40, h * .4], [w - 40, h * .4]].forEach(([x, y]) => { g.strokeText(num, x, y); g.fillText(num, x, y); });
      });
      camisaCache.set(chave, t); return t;
    }
    // v4.20: jogador mais realista: tronco com forma (peito, cintura, ombros), mangas, calção com pernas,
    // meião até o joelho, chuteira com sola, mãos, vários tipos de cabelo e sombra de contato no chão.
    const perfilTronco = [[.15, 0], [.17, .08], [.19, .2], [.215, .33], [.222, .42], [.2, .5], [.13, .56], [.07, .6]].map(([r, y]) => new T3.Vector2(r, y));
    const geo = {
      tronco: new T3.LatheGeometry(perfilTronco, 22), ombro: new T3.SphereGeometry(.078, 14, 10), calcao: new T3.CylinderGeometry(.185, .2, .2, 16), calcaoPerna: new T3.CylinderGeometry(.1, .108, .16, 12),
      coxa: new T3.CapsuleGeometry(.074, .28, 4, 12), joelho: new T3.SphereGeometry(.062, 10, 8), canela: new T3.CapsuleGeometry(.058, .3, 4, 12),
      manga: new T3.CylinderGeometry(.068, .062, .14, 12), braco: new T3.CapsuleGeometry(.05, .18, 4, 10), antebraco: new T3.CapsuleGeometry(.043, .21, 4, 10), mao: new T3.SphereGeometry(.048, 10, 8),
      cabeca: new T3.SphereGeometry(.108, 20, 16), orelha: new T3.SphereGeometry(.024, 8, 6), nariz: new T3.ConeGeometry(.018, .04, 8),
      capCabelo: new T3.SphereGeometry(.116, 20, 10, 0, Math.PI * 2, 0, Math.PI * .52), afro: new T3.SphereGeometry(.15, 16, 12), coque: new T3.SphereGeometry(.05, 10, 8),
      chuteira: new T3.BoxGeometry(.095, .06, .25), sola: new T3.BoxGeometry(.1, .02, .26), pescoco: new T3.CylinderGeometry(.048, .055, .1, 12)
    };
    const sombraTex = tex(64, 64, (g, w) => { const r = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); r.addColorStop(0, 'rgba(0,0,0,.5)'); r.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = r; g.fillRect(0, 0, w, w); });
    const sombraGeo = new T3.PlaneGeometry(.9, .9), sombraMat = new T3.MeshBasicMaterial({ map: sombraTex, transparent: true, depthWrite: false });
    const matCache = new Map();
    const M = (c, rough) => { const k = String(c) + (rough || ''); if (!matCache.has(k)) matCache.set(k, new T3.MeshStandardMaterial({ color: c, roughness: rough || .7 })); return matCache.get(k); };
    function montar(kt, num, gk, visual){
      const g = new T3.Group();
      const pele = M(visual.pele || '#e0ac69', .62), cab = M(visual.cabelo || '#2b1a10', .9);
      const camisa = new T3.MeshStandardMaterial({ map: camisaTex(kt, num, gk), roughness: .72 });
      const meia = gk ? '#111827' : (kt.estilo === 'h' && kt.cores ? kt.cores[0] : kt.c2), calcao = gk ? '#111827' : kt.calcao;
      const add = (pai, geom, mat, x, y, z) => { const m = new T3.Mesh(geom, mat); m.position.set(x, y, z); m.castShadow = true; pai.add(m); return m; };
      let hs = 0; String((visual.pid || '') + num + (visual.cabelo || '')).split('').forEach(c => { hs = (hs * 31 + c.charCodeAt(0)) >>> 0; });
      const sombra = new T3.Mesh(sombraGeo, sombraMat); sombra.rotation.x = -Math.PI / 2; sombra.position.y = .012; g.add(sombra);
      const quadril = new T3.Group(); quadril.position.y = .95; g.add(quadril);
      // tronco e ombros
      const tr = add(quadril, geo.tronco, camisa, 0, .1, 0); tr.scale.set(1, 1, .64);
      [-1, 1].forEach(s => add(quadril, geo.ombro, camisa, s * .2, .58, 0).scale.set(1, .85, .9));
      // calção (com as duas pernas do calção)
      add(quadril, geo.calcao, M(calcao, .8), 0, .02, 0).scale.z = .7;
      add(quadril, geo.pescoco, pele, 0, .7, 0);
      const cabeca = new T3.Group(); cabeca.position.y = .82; quadril.add(cabeca);
      add(cabeca, geo.cabeca, pele, 0, 0, 0).scale.set(.92, 1.08, .98);
      [-1, 1].forEach(s => add(cabeca, geo.orelha, pele, s * .1, -.005, -.005));
      const nz = add(cabeca, geo.nariz, pele, 0, -.01, .105); nz.rotation.x = Math.PI / 2;
      const estilo = hs % 5;   // 0 curto, 1 raspado, 2 black power, 3 coque, 4 careca
      if (estilo === 0) add(cabeca, geo.capCabelo, cab, 0, .025, -.012);
      else if (estilo === 1) add(cabeca, geo.capCabelo, cab, 0, .012, -.008).scale.set(.97, .7, .97);
      else if (estilo === 2) add(cabeca, geo.afro, cab, 0, .06, -.02).scale.set(1, .85, 1);
      else if (estilo === 3) { add(cabeca, geo.capCabelo, cab, 0, .025, -.012); add(cabeca, geo.coque, cab, 0, .1, -.08); }
      const pernas = [-1, 1].map(s => {
        const qu = new T3.Group(); qu.position.set(s * .1, -.05, 0); quadril.add(qu);
        add(qu, geo.calcaoPerna, M(calcao, .8), 0, -.04, 0);
        add(qu, geo.coxa, pele, 0, -.2, 0);
        add(qu, geo.joelho, pele, 0, -.4, .005);
        const joe = new T3.Group(); joe.position.y = -.42; qu.add(joe);
        add(joe, geo.canela, M(meia, .85), 0, -.2, 0);
        const ch = M(visual.chuteira || '#111111', .4); add(joe, geo.chuteira, ch, 0, -.43, .05); add(joe, geo.sola, M('#e5e7eb', .6), 0, -.465, .05);
        return { qu, joe };
      });
      const bracos = [-1, 1].map(s => {
        const om = new T3.Group(); om.position.set(s * .25, .56, 0); quadril.add(om);
        add(om, geo.manga, camisa, 0, -.06, 0);
        add(om, geo.braco, gk ? camisa : pele, 0, -.16, 0);
        const cot = new T3.Group(); cot.position.y = -.28; om.add(cot);
        add(cot, geo.antebraco, gk ? camisa : pele, 0, -.13, 0); add(cot, geo.mao, gk ? M('#f8fafc', .5) : pele, 0, -.28, 0);
        return { om, cot };
      });
      scene.add(g);
      return { g, quadril, pernas, bracos, cabeca, ph: Math.random() * 6, ang: 0, camisa, respira: Math.random() * 6 };
    }
    // ficha com número (só na câmera Tática, vista de cima)
    const fichaCache = new Map();
    function fichaTex(cor, borda, num){
      const k = cor + borda + num; if (fichaCache.has(k)) return fichaCache.get(k);
      const t = tex(128, 128, (g, w) => { g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.arc(w / 2 + 3, w / 2 + 4, 52, 0, 7); g.fill(); g.fillStyle = cor; g.beginPath(); g.arc(w / 2, w / 2, 52, 0, 7); g.fill(); g.lineWidth = 10; g.strokeStyle = borda; g.stroke(); const cc = new T3.Color(cor), claro = cc.r * .3 + cc.g * .59 + cc.b * .11 > .62; g.fillStyle = claro ? '#0f172a' : '#fff'; g.strokeStyle = claro ? 'rgba(255,255,255,.6)' : 'rgba(0,0,0,.55)'; g.lineWidth = 6; g.font = '900 56px system-ui'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.strokeText(num, w / 2, w / 2 + 3); g.fillText(num, w / 2, w / 2 + 3); });
      fichaCache.set(k, t); return t;
    }
    function ficha(J, kt, num, gk){
      if (J.ficha) return J.ficha;
      const sp = new T3.Sprite(new T3.SpriteMaterial({ map: fichaTex(gk ? kt.gk : kt.c1, gk ? '#ffffff' : kt.c2, num), depthTest: false }));
      sp.scale.set(3.4, 3.4, 1); sp.position.y = 3; sp.renderOrder = 5; J.g.add(sp); J.ficha = sp; return sp;
    }
    function remover(J){ if (!J) return; scene.remove(J.g); J.camisa.dispose(); }
    // v4.20: corrida mais natural (joelho sobe, braço balança ao contrário, tronco inclina na arrancada),
    // parado respirando e com o peso trocando de perna.
    function animar(J, vx, vz, dt){
      const v = Math.hypot(vx, vz), k = Math.min(1, v / 6), sprint = Math.min(1, Math.max(0, (v - 5) / 3));
      J.ph += dt * (4.2 + v * 1.7); J.respira = (J.respira || 0) + dt * 1.6;
      if (v > .3) { const alvo = Math.atan2(vx, vz); let d = alvo - J.ang; d = Math.atan2(Math.sin(d), Math.cos(d)); J.ang += d * Math.min(1, dt * 8); }
      J.g.rotation.set(0, J.ang, 0);
      const s = Math.sin(J.ph), c = Math.cos(J.ph);
      const amp = .65 + .35 * sprint;
      J.pernas[0].qu.rotation.x = s * amp * k - .05 * (1 - k); J.pernas[1].qu.rotation.x = -s * amp * k - .05 * (1 - k);
      J.pernas[0].joe.rotation.x = Math.max(0, -c) * (1.1 + .5 * sprint) * k + .08; J.pernas[1].joe.rotation.x = Math.max(0, c) * (1.1 + .5 * sprint) * k + .08;
      const br = .55 + .35 * sprint;
      J.bracos[0].om.rotation.set(-s * br * k + .05, 0, -.1 - .05 * (1 - k)); J.bracos[1].om.rotation.set(s * br * k + .05, 0, .1 + .05 * (1 - k));
      J.bracos[0].cot.rotation.x = -.35 - .9 * k; J.bracos[1].cot.rotation.x = -.35 - .9 * k;
      const resp = Math.sin(J.respira) * .008 * (1 - k);
      J.quadril.position.y = .95 + Math.abs(c) * .06 * k + resp; J.quadril.rotation.x = (.08 + .14 * sprint) * k;
      J.quadril.rotation.z = Math.sin(J.respira * .5) * .02 * (1 - k);
      if (J.cabeca) J.cabeca.rotation.x = -J.quadril.rotation.x * .7;
    }

    /* ---------------- bola ---------------- */
    const bolaTex = tex(256, 128, (g, w, h) => { g.fillStyle = '#f8fafc'; g.fillRect(0, 0, w, h); g.fillStyle = '#111'; [[30, 30], [100, 70], [170, 30], [230, 80], [60, 100], [140, 110], [200, 15]].forEach(([x, y]) => { g.beginPath(); for (let i = 0; i < 5; i++) { const a = i * 1.2566 - Math.PI / 2; g.lineTo(x + Math.cos(a) * 14, y + Math.sin(a) * 14); } g.fill(); }); });
    const bola = new T3.Mesh(new T3.SphereGeometry(.13, 24, 16), new T3.MeshStandardMaterial({ map: bolaTex, roughness: .4 }));
    bola.castShadow = true; scene.add(bola);
    const bolaMarcaTex = tex(128, 128, (g, w) => { g.fillStyle = 'rgba(250,204,21,.35)'; g.beginPath(); g.arc(w / 2, w / 2, 60, 0, 7); g.fill(); g.lineWidth = 8; g.strokeStyle = '#facc15'; g.stroke(); g.fillStyle = '#ffffff'; g.beginPath(); g.arc(w / 2, w / 2, 24, 0, 7); g.fill(); g.lineWidth = 5; g.strokeStyle = '#111'; g.stroke(); });
    const bolaMarca = new T3.Sprite(new T3.SpriteMaterial({ map: bolaMarcaTex, depthTest: false })); bolaMarca.scale.set(2.6, 2.6, 1); bolaMarca.renderOrder = 7; bolaMarca.visible = false; scene.add(bolaMarca);

    /* ---------------- encaixe na tela ---------------- */
    function encaixar(container){
      if (renderer.domElement.parentNode !== container) container.prepend(renderer.domElement);
      const r = container.getBoundingClientRect(); if (!r.width || !r.height) return false;
      const w = Math.round(r.width), h = Math.round(r.height);
      if (encaixar.w !== w || encaixar.h !== h) { renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); encaixar.w = w; encaixar.h = h; }
      return true;
    }
    function hud(container){
      let h = container.querySelector(':scope > .p3-hud');
      if (!h) { h = document.createElement('div'); h.className = 'p3-hud'; h.innerHTML = '<div class="p3-banner"></div><div class="p3-faixa"></div><div class="p3-tarja"></div><div class="p3-nome"></div><div class="p3-inst"></div><div class="p3-forca"><i></i><span>FORÇA</span></div>'; container.appendChild(h); }
      return h;
    }

    /* ---------------- PARTIDA ---------------- */
    const modelos = new Map();   // pid -> modelo
    let kitsChave = '';
    const camPos = new T3.Vector3(0, 30, 60), camAlvo = new T3.Vector3();
    let camAnt = null;
    // v4.3: foco suavizado (a câmera segue a bola sem tremer) e direção do ataque de quem tem a bola
    const foco = new T3.Vector3(); let dirAtq = 1, focoOk = false, golLado = 1;
    function jogo(pt, dt, t, camModo){
      const A = API(); if (!A) return false;
      if (ui.pen) return true;   // a disputa de pênaltis está aberta: o 3D está desenhando lá
      const palco = document.getElementById('mv-palco'); if (!palco) return false;
      if (!encaixar(palco)) return true;
      const V = A.V;
      // jogadores: monta quem entrou, tira quem saiu, refaz se mudou o uniforme
      const kc = V.kits ? JSON.stringify(V.kits) : ''; if (kc !== kitsChave) { modelos.forEach(remover); modelos.clear(); kitsChave = kc; }
      const vivos = new Set();
      V.jog.forEach(o => {
        const chave = o.k + o.pid; vivos.add(chave);
        let J = modelos.get(chave);
        if (!J) { J = montar(V.kits[o.k], o.num || '', o.pos === 'GOL', o); J.ang = o.k === 'h' ? Math.PI / 2 : -Math.PI / 2; modelos.set(chave, J); }
        J.g.visible = true; J.g.position.set(o.x - 52.5, 0, o.y - 34); animar(J, o.vx, o.vy, dt);
        const fi = ficha(J, V.kits[o.k], o.num || '', o.pos === 'GOL'); fi.visible = camModo === 'alta';
        const dono = V.bola && V.bola.owner && V.bola.owner.pid === o.pid && V.bola.owner.k === o.k; fi.scale.setScalar(dono ? 4.3 : 3.4);
        J.g.children.forEach(c => { if (c !== fi) c.visible = camModo !== 'alta'; });   // na Tática só as fichas (sem bonequinhos embaixo)
      });
      modelos.forEach((J, chave) => { if (!vivos.has(chave)) { remover(J); modelos.delete(chave); } });
      penEsconder();
      const b = V.bola; bola.visible = true; bola.position.set(b.x - 52.5, .13 + (b.h || 0), b.y - 34); bola.rotation.x += dt * 8;
      if (b.fl && b.fl.tipo === 'chute' && b.fl.gol && b.fl.t > .95) { const lado = b.fl.k === 'h' ? 1 : -1; if (gols[lado].estufa < .1) estufar(lado, (b.fl.ty || 34) - 34, .5 + (b.h || 0)); }
      pintarTorcida(V.kits.h, V.kits.a);
      try { placas(S.teams[pt.h].name, S.teams[pt.a].name, V.kits.h.c1); } catch (e) {}
      animarTorcida(t, V.celebra > 0); animarRedes(dt);
      // câmera (v4.3)
      const bx = b.x - 52.5, bz = b.y - 34;
      const own = b.owner || (b.fl && b.fl.de);
      if (own) {
        // o time ataca o gol oposto ao do seu goleiro (vale também depois da troca de lado no intervalo)
        const gk = V.jog.find(o => o.k === own.k && o.pos === 'GOL'), alvoDir = gk ? (gk.x < 52.5 ? 1 : -1) : (own.k === 'h' ? 1 : -1);
        dirAtq += (alvoDir - dirAtq) * Math.min(1, dt * 1.5);   // vira devagar quando troca a posse
      }
      if (!focoOk) { foco.set(bx, 0, bz); focoOk = true; }
      foco.lerp(new T3.Vector3(bx, 0, bz), Math.min(1, dt * 3.2));
      const cfx = foco.x, cfz = foco.z;
      bolaMarca.visible = camModo === 'alta'; if (bolaMarca.visible) bolaMarca.position.set(bx, 3.2, bz);
      let p, a, sk = 2.2;
      if (camModo === 'alta') {
        // de cima, enquadrando o campo inteiro (as linhas laterais encostam na borda)
        camera.fov = 36; const need = Math.max(72, 110 / camera.aspect) / 2, H = need / Math.tan(T3.MathUtils.degToRad(18));
        p = new T3.Vector3(0, H, H * .06); a = new T3.Vector3(0, 0, 0); sk = 3;
      } else if (camModo === 'gol') {
        // atrás do gol que o time com a bola ataca, alto, mirando o lance
        if (cfx > 10) golLado = 1; else if (cfx < -10) golLado = -1;   // troca de gol só quando a bola cruza o meio com folga
        const lg = golLado; p = new T3.Vector3(lg * 70, 17, T3.MathUtils.clamp(cfz * .45, -14, 14)); a = new T3.Vector3(T3.MathUtils.lerp(cfx, lg * 40, .35), 0, cfz * .75); camera.fov = 32; sk = 1.8;
      } else if (camModo === 'perto') {
        // atrás de quem ataca, na altura dos ombros, olhando para a frente da jogada
        p = new T3.Vector3(cfx - dirAtq * 13, 6, cfz + (cfz > 0 ? -5 : 5)); a = new T3.Vector3(cfx + dirAtq * 7, 1, cfz); camera.fov = 42; sk = 2.6;
      } else {
        // câmera de TV: na lateral, alta, panorâmica seguindo a bola (mostra ~40 m de campo)
        // v4.19: mais perto (jogadores maiores), um pouco mais baixa, como transmissão de TV
        p = new T3.Vector3(T3.MathUtils.clamp(cfx * .9, -42, 42), 15, 40); a = new T3.Vector3(T3.MathUtils.clamp(cfx + dirAtq * 4, -46, 46), 0, cfz * .6);
        // v4.20: perto da área a câmera fecha o zoom, como na TV
        const alvoFov = Math.abs(cfx) > 32 ? 17 : 21; jogo.fov = (jogo.fov || 21) + (alvoFov - (jogo.fov || 21)) * Math.min(1, dt * 1.4); camera.fov = jogo.fov; sk = 2.2;
      }
      if (camModo !== camAnt) { camPos.copy(p); camAlvo.copy(a); camAnt = camModo; }
      const k = Math.min(1, dt * sk); camPos.lerp(p, k); camAlvo.lerp(a, Math.min(1, dt * (sk + .8)));
      camera.position.copy(camPos); camera.lookAt(camAlvo); camera.updateProjectionMatrix();
      renderer.render(scene, camera);
      // HUD: gol em destaque, faixa dos lances, tarja e nome de quem tem a bola
      const H = hud(palco), e = V.evt, gol = e && /^GOO/.test(e.txt);
      const bn = H.querySelector('.p3-banner'), fx = H.querySelector('.p3-faixa'), tj = H.querySelector('.p3-tarja'), nm = H.querySelector('.p3-nome');
      bn.textContent = gol ? e.txt : ''; bn.classList.toggle('on', !!gol);
      fx.textContent = e && !gol ? e.txt : ''; fx.classList.toggle('on', !!(e && !gol));
      const o = b.owner || (b.fl && b.fl.de);
      if (o) {
        const kt = V.kits[o.k]; tj.style.display = 'flex';
        tj.innerHTML = `<span class="n" style="background:${kt.c1};color:${(c=>{const n=parseInt(String(c||'').replace('#',''),16);return isNaN(n)?'#fff':((n>>16&255)*.299+(n>>8&255)*.587+(n&255)*.114>150?'#0f172a':'#fff');})(kt.c1)}">${o.num || '?'}</span><div><b>${esc(o.name)}</b><small>${esc(o.pos)} · ${esc(kt.nome)} · ${b.owner ? 'em posse da bola' : 'acabou de tocar'}</small></div>`;
        const v = new T3.Vector3(o.x - 52.5, 2.25, o.y - 34).project(camera), r = palco.getBoundingClientRect();
        nm.style.display = v.z < 1 && camModo !== 'alta' ? 'block' : 'none'; nm.style.left = ((v.x + 1) / 2 * r.width) + 'px'; nm.style.top = ((1 - v.y) / 2 * r.height) + 'px'; nm.textContent = A.sobrenome(o.name);
      } else { tj.style.display = 'none'; nm.style.display = 'none'; }
      H.querySelector('.p3-inst').style.display = 'none'; H.querySelector('.p3-forca').style.display = 'none';
      return true;
    }

    /* ---------------- PÊNALTI ---------------- */
    // coordenadas do pênalti no jogo: gol em x=105, largura em z (30,34–37,66), centro 34.
    // No 3D: X = x − 52,5 e Z = 34 − z (assim o lado esquerdo da tela é o "canto esquerdo" do jogo).
    const GX = 52.5, wz = z => 34 - z;
    const pen = { bat: null, gk: null, chaveBat: '', chaveGk: '', ligado: false };
    const mira = new T3.Mesh(new T3.RingGeometry(.22, .3, 32), new T3.MeshBasicMaterial({ color: 0xfacc15, side: T3.DoubleSide, transparent: true, opacity: .95, depthTest: false }));
    mira.rotation.y = Math.PI / 2; mira.renderOrder = 10; mira.visible = false; scene.add(mira);
    const ray = new T3.Raycaster(), planoGol = new T3.Plane(new T3.Vector3(1, 0, 0), -GX), mouse = new T3.Vector2();
    function pontoGol(e){
      const r = renderer.domElement.getBoundingClientRect(); mouse.set((e.clientX - r.left) / r.width * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
      ray.setFromCamera(mouse, camera); const v = new T3.Vector3(); if (!ray.ray.intersectPlane(planoGol, v)) return null;
      return { z: Math.max(28.6, Math.min(39.4, 34 - v.z)), y: Math.max(.08, Math.min(3.3, v.y)) };
    }
    renderer.domElement.addEventListener('mousemove', e => { if (!ui.pen) return; const A = API(); const g = pontoGol(e); if (A && g) A.PV.mouse = g; });
    renderer.domElement.addEventListener('mouseleave', () => { const A = API(); if (A) A.PV.mouse = null; });
    renderer.domElement.addEventListener('click', e => { if (!ui.pen) return; const A = API(); const g = pontoGol(e); if (A && g) A.acaoPen(g); });
    function penEsconder(){ if (pen.bat) pen.bat.g.visible = false; if (pen.gk) pen.gk.g.visible = false; mira.visible = false; }
    function penModelo(qual, p, kt, gk){
      const chave = (p ? p.id : '') + JSON.stringify(kt) + gk;
      if (pen['chave' + qual] === chave && pen[qual]) return pen[qual];
      remover(pen[qual]);
      let hs = 0; String(p ? p.id : 'x').split('').forEach(c => { hs = (hs * 31 + c.charCodeAt(0)) >>> 0; });
      const vis = { pele: ['#f1c27d', '#e0ac69', '#c68642', '#8d5524', '#ffdbac', '#a0673b'][hs % 6], cabelo: ['#2b1a10', '#111111', '#5a3a1a', '#d8b45a'][(hs >> 3) % 4], chuteira: ['#111111', '#f97316', '#22d3ee', '#ffffff'][(hs >> 6) % 4] };
      pen[qual] = montar(kt, (p && p.num) || (gk ? 1 : ''), gk, vis); pen['chave' + qual] = chave; return pen[qual];
    }
    const L = (a, b, k) => a + (b - a) * k, C = (v, a, b) => Math.max(a, Math.min(b, v));
    function penalti(P, dt, t, cv){
      const A = API(); if (!A) return false;
      const palco = document.querySelector('.pen-palco'); if (!palco) return false;
      if (!encaixar(palco)) return true;
      modelos.forEach(J => { J.g.visible = false; }); bolaMarca.visible = false;
      const PV = A.PV, { kk, gk: gkKit } = A.timesPen(P);
      const kicker = P.fase === 'res' && P.ultimo ? (jog(timePen(P.vez), P.ultimo) || batedorAtual()) : batedorAtual();
      const goleiro = goleiroAtual();
      const J = penModelo('bat', kicker, kk, false), G = penModelo('gk', goleiro, gkKit, true);
      J.g.visible = true; G.g.visible = true;
      pintarTorcida(A.kit(timePen('h'), 'h'), A.kit(timePen('a'), 'a'));
      try { placas(timePen('h').name, timePen('a').name, A.kit(timePen('h'), 'h').c1); } catch (e) {}
      const anim = P.fase === 'anim' ? PV.tAnim : (P.fase === 'res' || P.fase === 'fim') ? 9 : -1;
      const kRun = anim < 0 ? 0 : C(anim / .45, 0, 1), kVoo = anim < 0 ? 0 : C((anim - .45) / .47, 0, 1);
      // batedor: corre e chuta
      J.g.position.set(L(GX - 13.4, GX - 11.45, kRun), 0, L(-3.0, -.25, kRun));
      if (P.fase === 'anim' && kRun < 1) { animar(J, 3, 2, dt); J.ang = Math.PI / 2 + .3; }
      else { animar(J, 0, 0, dt); J.ang = Math.PI / 2 + (kRun >= 1 ? .3 : .45); if (kRun >= 1 && P.fase === 'anim') { J.pernas[1].qu.rotation.x = -1.3; J.pernas[1].joe.rotation.x = .2; } }
      J.g.rotation.set(0, J.ang, 0);
      // goleiro: balança e mergulha
      const ga = A.goleiroAlvo(P), kg = anim < 0 ? 0 : C((anim - .5) / .32, 0, 1), e = 1 - (1 - kg) ** 3;
      if (kg > 0) {
        G.g.position.set(GX - .35, Math.max(0, (ga.y - .9)) * e, L(0, wz(ga.z), e)); G.ang = -Math.PI / 2;
        G.g.rotation.set(0, G.ang, 0); G.g.rotateZ(-wz(ga.z) / 2.6 * 1.3 * e);
        G.bracos.forEach(b => { b.om.rotation.set(-2.9 * e, 0, 0); b.cot.rotation.x = 0; });
      } else {
        G.g.position.set(GX - .35, 0, 0); G.ang = -Math.PI / 2; animar(G, 0, Math.sin(t * 2) * .6, dt); G.ang = -Math.PI / 2; G.g.rotation.set(0, G.ang, 0);
        G.bracos.forEach((b, i) => { b.om.rotation.set(-.3, 0, (i ? 1 : -1) * .9); });
      }
      // bola
      let bx = GX - 11, by = .13, bz = 0;
      if (P.res && kVoo > 0) {
        const a = A.alvoBola(P), az = wz(a.z);
        if (a.fim === 'defesa') { if (kVoo < .82) { const q = kVoo / .82; bx = L(GX - 11, GX - .4, q); by = L(.13, a.y, q) + Math.sin(q * Math.PI) * .25; bz = az * q; } else { const q = (kVoo - .82) / .18; bx = L(GX - .4, GX - 4, q); by = L(a.y, .2, q); bz = az + (az > 0 ? 2 : -2) * q; } }
        else if (a.fim === 'gol') { bx = L(GX - 11, GX + 1.8, kVoo); by = L(.13, a.y * .95, kVoo) + Math.sin(kVoo * Math.PI) * (P.res.cav ? .9 : .2); bz = az * kVoo; if (kVoo >= 1 && gols[1].estufa < .1 && P.fase === 'anim') estufar(1, az, a.y); }
        else if (a.fim === 'trave') { if (kVoo < .8) { const q = kVoo / .8; bx = L(GX - 11, GX, q); by = L(.13, a.y, q); bz = az * q; } else { const q = (kVoo - .8) / .2; bx = L(GX, GX - 5, q); by = L(a.y, .3, q); bz = az * 1.3; } }
        else { bx = L(GX - 11, GX + 8, kVoo); by = L(.13, a.y + 1.2 * kVoo, kVoo); bz = az * kVoo * 1.3; }
      }
      bola.visible = true; bola.position.set(bx, by, bz); if (kVoo > 0 && kVoo < 1) bola.rotation.x += dt * 25;
      animarRedes(dt); animarTorcida(t, P.fase === 'res' && P.res && P.res.gol);
      // mira
      const userChuta = P.vez === P.k, alvo = P.fase === 'escolha' ? (userChuta ? (P._mira && PV.meter ? P._mira : PV.mouse) : PV.mouse) : null;
      mira.visible = !!alvo; if (alvo) { mira.position.set(GX - .02, alvo.y, wz(alvo.z)); mira.material.color.set(userChuta ? 0xfacc15 : 0x22d3ee); }
      // v4.19: câmera de transmissão. Antes do chute: baixa e levemente de lado, atrás do batedor.
      // Quando a bola sai: corte para a câmera atrás do gol (vê a bola chegando, o goleiro voando e a rede estufando).
      const reverso = (P.fase === 'anim' && kVoo > .12) || P.fase === 'res' || P.fase === 'fim';
      if (reverso) { camera.fov = 40; camera.position.set(GX + 6.8, 2.1, 2.6); camera.lookAt(GX - 8, .9, -.4); }
      else { camera.fov = 24; camera.position.set(GX - 23, 3.0, -1.5); camera.lookAt(GX - 2, .6, .2); }
      camera.updateProjectionMatrix(); camAnt = null;
      renderer.render(scene, camera);
      // instrução e medidor de força
      const H = hud(palco), inst = H.querySelector('.p3-inst'), fo = H.querySelector('.p3-forca');
      ['.p3-banner', '.p3-faixa', '.p3-tarja', '.p3-nome'].forEach(s => { const el = H.querySelector(s); el.style.display = 'none'; });
      const txt = P.fase !== 'escolha' ? '' : userChuta ? (PV.meter ? 'Clique de novo (ou em Chutar) para bater: verde é a força certa' : 'Mire no gol com o mouse e clique para escolher o canto') : 'Você é o goleiro: clique no gol onde vai pular';
      inst.textContent = txt; inst.style.display = txt ? 'block' : 'none';
      fo.style.display = PV.meter ? 'block' : 'none'; if (PV.meter) fo.querySelector('i').style.bottom = (PV.meter.pow * 100) + '%';
      return true;
    }

    window.FOOTVR_3D = { jogo, pen: penalti };
    D3.pronto = true;
  }

  const css = document.createElement('style');
  css.textContent = `
  .p3-gl{position:absolute;inset:0;width:100%;height:100%;display:block}
  .mv-palco{position:relative}
  .p3-hud{position:absolute;inset:0;pointer-events:none;font-family:system-ui,sans-serif;z-index:2}
  .p3-banner{position:absolute;left:50%;top:40%;transform:translate(-50%,-50%) scale(.9);background:#fff;color:#0F172A;font:900 clamp(22px,4.4vw,48px) 'Barlow Condensed',system-ui;letter-spacing:.06em;text-transform:uppercase;padding:10px 34px;border-radius:12px;border-bottom:6px solid #16a34a;opacity:0;transition:.3s;box-shadow:0 14px 34px rgba(0,0,0,.45);white-space:nowrap}
  .p3-banner.on{opacity:1;transform:translate(-50%,-50%) scale(1)}
  .p3-faixa{position:absolute;left:50%;bottom:66px;transform:translateX(-50%);background:rgba(10,14,26,.85);color:#fff;font:800 13px system-ui;padding:8px 16px;border-radius:999px;opacity:0;transition:.3s;white-space:nowrap;max-width:92%;overflow:hidden;text-overflow:ellipsis}
  .p3-faixa.on{opacity:1}
  .p3-tarja{position:absolute;left:12px;bottom:12px;display:none;align-items:center;gap:10px;background:rgba(255,255,255,.96);color:#0F172A;border-radius:10px;padding:6px 14px 6px 6px;box-shadow:0 8px 20px rgba(0,0,0,.35)}
  .p3-tarja b{display:block;font:900 15px 'Barlow Condensed',system-ui;letter-spacing:.03em;text-transform:uppercase}.p3-tarja small{color:#475569;font-weight:700;font-size:11px}
  .p3-tarja .n{width:34px;height:34px;border-radius:8px;display:grid;place-items:center;font:900 16px 'Barlow Condensed',system-ui;color:#fff}
  .p3-nome{position:absolute;transform:translate(-50%,-100%);background:rgba(255,255,255,.95);color:#0F172A;font:800 11px system-ui;padding:2px 8px;border-radius:6px;white-space:nowrap;box-shadow:0 3px 8px rgba(0,0,0,.35);display:none}
  .p3-nome::after{content:"";position:absolute;left:50%;bottom:-4px;transform:translateX(-50%);border:4px solid transparent;border-top-color:rgba(255,255,255,.95);border-bottom:0}
  .p3-inst{position:absolute;left:50%;bottom:14px;transform:translateX(-50%);background:rgba(15,23,42,.9);color:#fff;font:700 13px system-ui;padding:8px 18px;border-radius:10px;white-space:nowrap;display:none}
  .p3-forca{position:absolute;right:18px;top:22%;width:22px;height:46%;border-radius:8px;background:linear-gradient(0deg,#60a5fa 0 33%,#22c55e 38% 82%,#f59e0b 87%,#ef4444);box-shadow:0 0 0 4px rgba(10,14,26,.8);display:none}
  .p3-forca i{position:absolute;left:-7px;right:-7px;height:4px;background:#fff;border-radius:2px}
  .p3-forca span{position:absolute;bottom:-22px;left:50%;transform:translateX(-50%);color:#fff;font:800 10px system-ui}
  .pen-palco.pn3d .p3-gl{cursor:crosshair}
  `;
  document.head.appendChild(css);
  carregar();
})();
