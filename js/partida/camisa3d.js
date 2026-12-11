/* =====================================================================
   FootVR · v3.12 · CAMISA 3D COM PATROCINADORES (Finanças › Patrocínios na camisa)
   - Camisa desenhada com volume: sombreado de tecido, dobras, malha, gola, punhos e sombra no chão.
   - Desenho real dos principais clubes (listras do Fluminense, Flamengo, Botafogo, Grêmio…);
     demais clubes: camisa lisa nas cores do clube.
   - Patrocínio impresso acompanhando a curva do peito (master), na manga, ao lado do escudo,
     nas costas (abaixo do número) e no calção. Espaço livre selecionado aparece tracejado.
   - Gira entre frente e costas (animação 3D) e inclina com o mouse; clicar num espaço abre as propostas dele.
   ===================================================================== */
(function(){
  'use strict';
  if (typeof telaFinancas !== 'function') return;
  const escS = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const lum = hex => { const h = String(hex || '#000').replace('#', ''); const v = h.length === 3 ? h.split('').map(x => x + x).join('') : h.padEnd(6, '0'); const [r, g, b] = [0, 2, 4].map(i => parseInt(v.slice(i, i + 2), 16) / 255).map(c => c <= .03928 ? c / 12.92 : Math.pow((c + .055) / 1.055, 2.4)); return .2126 * r + .7152 * g + .0722 * b; };
  const contraste = c => lum(c) > .45 ? '#0F172A' : '#FFFFFF';
  const nrm = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

  // desenho dos uniformes principais (camisa 1)
  const PADROES = {
    'fluminense':      { tipo: 'v', cores: ['#7A1F2B', '#FFFFFF', '#00613C', '#FFFFFF'], larg: 22, gola: '#FFFFFF' },
    'flamengo':        { tipo: 'h', cores: ['#C8102E', '#111111'], larg: 26, gola: '#111111' },
    'botafogo':        { tipo: 'v', cores: ['#111111', '#FFFFFF'], larg: 24, gola: '#111111' },
    'atletico-mg':     { tipo: 'v', cores: ['#111111', '#FFFFFF'], larg: 26, gola: '#111111' },
    'atletico mineiro':{ tipo: 'v', cores: ['#111111', '#FFFFFF'], larg: 26, gola: '#111111' },
    'gremio':          { tipo: 'v', cores: ['#0D80BF', '#111111', '#0D80BF', '#FFFFFF'], larg: 20, gola: '#111111' },
    'vasco da gama':   { tipo: 'diag', base: '#FFFFFF', cor: '#111111', gola: '#111111' },
    'vasco':           { tipo: 'diag', base: '#FFFFFF', cor: '#111111', gola: '#111111' },
    'sao paulo':       { tipo: 'faixa', base: '#FFFFFF', cores: ['#E30613', '#111111'], gola: '#111111' },
    'santos':          { tipo: 'liso', base: '#FFFFFF', gola: '#111111' },
    'corinthians':     { tipo: 'liso', base: '#FFFFFF', gola: '#111111' },
    'palmeiras':       { tipo: 'liso', base: '#006437', gola: '#FFFFFF' },
    'internacional':   { tipo: 'liso', base: '#D0021B', gola: '#FFFFFF' },
    'cruzeiro':        { tipo: 'liso', base: '#0A3D91', gola: '#FFFFFF' },
    'bahia':           { tipo: 'liso', base: '#FFFFFF', gola: '#0057A8' },
    'juventus':        { tipo: 'v', cores: ['#111111', '#FFFFFF'], larg: 24, gola: '#111111' },
    'internazionale':  { tipo: 'v', cores: ['#0068A8', '#111111'], larg: 22, gola: '#111111' },
    'ac milan':        { tipo: 'v', cores: ['#C8102E', '#111111'], larg: 22, gola: '#111111' },
    'barcelona':       { tipo: 'v', cores: ['#A50044', '#004D98'], larg: 30, gola: '#EDBB00' },
    'atletico madrid': { tipo: 'v', cores: ['#CB3524', '#FFFFFF'], larg: 24, gola: '#272E61' },
    'galatasaray':     { tipo: 'metade', cores: ['#FDB912', '#A90432'], gola: '#A90432' },
    'besiktas':        { tipo: 'liso', base: '#111111', gola: '#FFFFFF' },
    'fenerbahce':      { tipo: 'v', cores: ['#FFED00', '#163962'], larg: 24, gola: '#163962' },
    // v3.22: mais clubes (desenho tradicional da camisa 1)
    'athletico-pr': { tipo: 'h', cores: ['#C8102E', '#111111'], larg: 22, gola: '#111111' },
    'red bull bragantino': { tipo: 'liso', base: '#FFFFFF', gola: '#D50032' },
    'fortaleza': { tipo: 'h', cores: ['#1D4E9E', '#C8102E', '#FFFFFF'], larg: 20, gola: '#1D4E9E' },
    'ceara': { tipo: 'v', cores: ['#111111', '#FFFFFF'], larg: 24, gola: '#111111' },
    'sport': { tipo: 'h', cores: ['#C8102E', '#111111'], larg: 24, gola: '#111111' },
    'vitoria': { tipo: 'h', cores: ['#C8102E', '#111111'], larg: 24, gola: '#111111' },
    'chapecoense': { tipo: 'liso', base: '#00843D', gola: '#FFFFFF' },
    'coritiba': { tipo: 'fh', base: '#FFFFFF', cor: '#00543C', gola: '#00543C' },
    'mirassol': { tipo: 'liso', base: '#F5D000', gola: '#00843D' },
    'remo': { tipo: 'liso', base: '#0B1F4D', gola: '#FFFFFF' },
    'juventude': { tipo: 'v', cores: ['#00843D', '#FFFFFF'], larg: 24, gola: '#00843D' },
    'goias': { tipo: 'liso', base: '#00843D', gola: '#FFFFFF' },
    'atletico-go': { tipo: 'v', cores: ['#C8102E', '#111111'], larg: 24, gola: '#111111' },
    'real madrid': { tipo: 'liso', base: '#FFFFFF', gola: '#C9A227' },
    'manchester city': { tipo: 'liso', base: '#6CABDD', gola: '#1C2C5B' },
    'manchester united': { tipo: 'liso', base: '#DA291C', gola: '#111111' },
    'liverpool': { tipo: 'liso', base: '#C8102E', gola: '#F6EB61' },
    'arsenal': { tipo: 'liso', base: '#EF0107', gola: '#FFFFFF' },
    'chelsea': { tipo: 'liso', base: '#034694', gola: '#FFFFFF' },
    'tottenham': { tipo: 'liso', base: '#FFFFFF', gola: '#132257' },
    'newcastle': { tipo: 'v', cores: ['#111111', '#FFFFFF'], larg: 22, gola: '#111111' },
    'aston villa': { tipo: 'liso', base: '#670E36', gola: '#95BFE5' },
    'bayern de munique': { tipo: 'liso', base: '#DC052D', gola: '#FFFFFF' },
    'borussia dortmund': { tipo: 'liso', base: '#FDE100', gola: '#111111' },
    'bayer leverkusen': { tipo: 'liso', base: '#E32221', gola: '#111111' },
    'paris saint-germain': { tipo: 'fv', base: '#004170', cor: '#DA291C', gola: '#FFFFFF' },
    'napoli': { tipo: 'liso', base: '#12A0D7', gola: '#FFFFFF' },
    'as roma': { tipo: 'liso', base: '#8E1F2F', gola: '#F0BC42' },
    'lazio': { tipo: 'liso', base: '#87D8F7', gola: '#FFFFFF' },
    'fiorentina': { tipo: 'liso', base: '#482E92', gola: '#FFFFFF' },
    'atalanta': { tipo: 'v', cores: ['#1E71B8', '#111111'], larg: 22, gola: '#111111' },
    'benfica': { tipo: 'liso', base: '#E30613', gola: '#FFFFFF' },
    'fc porto': { tipo: 'v', cores: ['#0033A0', '#FFFFFF'], larg: 22, gola: '#0033A0' },
    'sporting cp': { tipo: 'h', cores: ['#008057', '#FFFFFF'], larg: 22, gola: '#008057' },
    'braga': { tipo: 'liso', base: '#E30613', gola: '#FFFFFF' },
    'psv': { tipo: 'v', cores: ['#E30613', '#FFFFFF'], larg: 24, gola: '#E30613' },
    'ajax': { tipo: 'fv', base: '#FFFFFF', cor: '#D2122E', gola: '#D2122E' },
    'feyenoord': { tipo: 'metade', cores: ['#FFFFFF', '#E30613'], gola: '#111111' },
    'celtic': { tipo: 'h', cores: ['#018749', '#FFFFFF'], larg: 22, gola: '#018749' },
    'rangers': { tipo: 'liso', base: '#1B458F', gola: '#FFFFFF' },
    'club brugge': { tipo: 'v', cores: ['#0A3D91', '#111111'], larg: 22, gola: '#111111' },
    'anderlecht': { tipo: 'liso', base: '#4B2582', gola: '#FFFFFF' },
    'olympiacos': { tipo: 'v', cores: ['#E30613', '#FFFFFF'], larg: 22, gola: '#E30613' },
    'boca juniors': { tipo: 'fh', base: '#0B3A88', cor: '#F5C400', gola: '#F5C400' },
    'river plate': { tipo: 'diag', base: '#FFFFFF', cor: '#E30613', gola: '#E30613' },
    'sevilla': { tipo: 'liso', base: '#FFFFFF', gola: '#D50032' },
    'valencia': { tipo: 'liso', base: '#FFFFFF', gola: '#111111' },
    'athletic club': { tipo: 'v', cores: ['#E30613', '#FFFFFF'], larg: 24, gola: '#111111' },
    'real sociedad': { tipo: 'v', cores: ['#0067B1', '#FFFFFF'], larg: 24, gola: '#0067B1' },
    'villarreal': { tipo: 'liso', base: '#FFE667', gola: '#005187' },
    'marseille': { tipo: 'liso', base: '#FFFFFF', gola: '#2FAEE0' },
    'lyon': { tipo: 'liso', base: '#FFFFFF', gola: '#14387F' },
    'as monaco': { tipo: 'metade', cores: ['#E30613', '#FFFFFF'], gola: '#E30613' },
    'al-hilal': { tipo: 'liso', base: '#1A3C8E', gola: '#FFFFFF' },
    'al-nassr': { tipo: 'liso', base: '#FCD116', gola: '#1A3C8E' },
    'inter miami': { tipo: 'liso', base: '#F7B5CD', gola: '#111111' },
  };
  function padraoDe(t){
    const p = PADROES[nrm(t.name)];
    if (p) return p;
    return { tipo: 'liso', base: t.c1 || '#1F2A44', gola: (t.c2 && t.c2 !== t.c1) ? t.c2 : contraste(t.c1 || '#1F2A44') };
  }
  // cor dominante na área do peito (para o texto do patrocínio)
  const corPeito = p => p.tipo === 'v' || p.tipo === 'h' ? p.cores[0] : p.tipo === 'metade' ? p.cores[0] : p.base;

  /* ---------------- geometria ---------------- */
  const CORPO = 'M108 34 C96 38 80 42 66 48 L18 94 L46 130 L78 110 C80 160 78 250 74 318 C130 331 190 331 246 318 C242 250 240 160 242 110 L274 130 L302 94 L254 48 C240 42 224 38 212 34 C196 54 124 54 108 34 Z';
  const CALCAO = 'M84 8 L236 8 L250 118 L172 124 L160 70 L148 124 L70 118 Z';

  function fundo(p, id, w, h){
    let s = '';
    if (p.tipo === 'v') { const L = p.larg || 22; for (let x = -L, i = 0; x < w + L; x += L, i++) s += `<rect x="${x}" y="0" width="${L + .5}" height="${h}" fill="${p.cores[i % p.cores.length]}"/>`; }
    else if (p.tipo === 'h') { const L = p.larg || 24; for (let y = 0, i = 0; y < h + L; y += L, i++) s += `<rect x="0" y="${y}" width="${w}" height="${L + .5}" fill="${p.cores[i % p.cores.length]}"/>`; }
    else if (p.tipo === 'diag') s = `<rect width="${w}" height="${h}" fill="${p.base}"/><polygon points="70,20 120,20 270,330 220,330" fill="${p.cor}"/>`;
    else if (p.tipo === 'faixa') s = `<rect width="${w}" height="${h}" fill="${p.base}"/><rect x="0" y="118" width="${w}" height="16" fill="${p.cores[0]}"/><rect x="0" y="134" width="${w}" height="10" fill="#FFFFFF"/><rect x="0" y="144" width="${w}" height="16" fill="${p.cores[1]}"/>`;
    else if (p.tipo === 'fv') s = `<rect width="${w}" height="${h}" fill="${p.base}"/><rect x="${w / 2 - 34}" y="0" width="68" height="${h}" fill="${p.cor}"/>`;
    else if (p.tipo === 'fh') s = `<rect width="${w}" height="${h}" fill="${p.base}"/><rect x="0" y="122" width="${w}" height="46" fill="${p.cor}"/>`;
    else if (p.tipo === 'metade') s = `<rect width="${w / 2}" height="${h}" fill="${p.cores[0]}"/><rect x="${w / 2}" width="${w / 2}" height="${h}" fill="${p.cores[1]}"/>`;
    else s = `<rect width="${w}" height="${h}" fill="${p.base}"/>`;
    return s;
  }
  function defs(id){
    return `<defs>
      <clipPath id="${id}c"><path d="${CORPO}"/></clipPath>
      <linearGradient id="${id}cil" x1="0" x2="1"><stop offset="0" stop-color="#000" stop-opacity=".42"/><stop offset=".18" stop-color="#000" stop-opacity=".12"/><stop offset=".46" stop-color="#fff" stop-opacity=".14"/><stop offset=".56" stop-color="#fff" stop-opacity=".1"/><stop offset=".84" stop-color="#000" stop-opacity=".14"/><stop offset="1" stop-color="#000" stop-opacity=".45"/></linearGradient>
      <linearGradient id="${id}ver" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".12"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".22"/></linearGradient>
      <pattern id="${id}malha" width="4" height="4" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r=".7" fill="#000" fill-opacity=".09"/><circle cx="3" cy="3" r=".7" fill="#fff" fill-opacity=".06"/></pattern>
      <filter id="${id}blur" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="7"/></filter>
      <filter id="${id}blur2" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="3"/></filter>
      <filter id="${id}sombra" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="9"/></filter>
    </defs>`;
  }
  // dobras e volume (por cima de tudo que é impresso, dentro do recorte)
  const VOLUME = id => `
    <rect width="320" height="340" fill="url(#${id}malha)"/>
    <rect width="320" height="340" fill="url(#${id}cil)"/>
    <rect width="320" height="340" fill="url(#${id}ver)"/>
    <g filter="url(#${id}blur)">
      <path d="M92 130 C110 200 100 262 98 312" stroke="#000" stroke-opacity=".22" stroke-width="16" fill="none"/>
      <path d="M232 128 C214 196 222 262 226 314" stroke="#000" stroke-opacity=".2" stroke-width="14" fill="none"/>
      <path d="M150 210 C170 236 168 280 176 318" stroke="#000" stroke-opacity=".12" stroke-width="10" fill="none"/>
      <path d="M196 116 C188 186 204 246 212 312" stroke="#fff" stroke-opacity=".16" stroke-width="20" fill="none"/>
      <ellipse cx="150" cy="150" rx="66" ry="38" fill="#fff" fill-opacity=".08"/>
      <path d="M30 98 C48 104 62 112 74 122" stroke="#000" stroke-opacity=".3" stroke-width="12" fill="none"/>
      <path d="M290 98 C272 104 258 112 246 122" stroke="#000" stroke-opacity=".3" stroke-width="12" fill="none"/>
    </g>`;

  /* ---------------- patrocínios ---------------- */
  // marcas que não tinham selo próprio: cores para o painel e para a camisa
  const CORES_MARCA = {
    'c6 bank': ['#1a1a1a', '#ffffff'], 'santander': ['#ec0000', '#ffffff'], 'banco do brasil': ['#ffef00', '#0033a0'], 'btg pactual': ['#0b2341', '#ffffff'],
    'picpay': ['#21c25e', '#ffffff'], 'mercado livre': ['#ffe600', '#2d3277'], 'brahma': ['#c8102e', '#ffffff'], 'ambev': ['#003b71', '#ffffff'],
    'chevrolet': ['#1f1f1f', '#d4af37'], 'fiat': ['#8b0b1f', '#ffffff'], 'vivo': ['#660099', '#ffffff'], 'claro': ['#da291c', '#ffffff'], 'tim': ['#004691', '#ffffff'],
    'latam airlines': ['#1b0088', '#ffffff'], 'gerdau': ['#003a70', '#ffffff'], 'vale': ['#007e7a', '#ecb11f'], 'casas bahia': ['#0033a0', '#ffffff'],
    'magazine luiza': ['#0086ff', '#ffffff'], 'assai atacadista': ['#00428c', '#f7a600'], 'reckitt': ['#ff007f', '#ffffff'], 'motorola': ['#001428', '#ffffff'],
    'esportes da sorte': ['#0a7d3b', '#ffd400'], 'estrelabet': ['#2b0a57', '#ffcc00'], 'sportingbet': ['#0b2d71', '#ffffff'], 'betfair': ['#ffb80c', '#1e1e1e'],
    'novibet': ['#002b45', '#2fe6a8'], 'parimatch': ['#1a1a1a', '#ffe000'], 'kto': ['#ff3a1f', '#ffffff'], 'stake': ['#0f212e', '#ffffff'],
    'betnacional': ['#00a651', '#ffffff'], 'casa de apostas': ['#111827', '#f59e0b']
  };
  if (typeof logoPatrocinadorHTML === 'function') {
    const _lp = logoPatrocinadorHTML;
    logoPatrocinadorHTML = function(nome){
      const c = CORES_MARCA[nrm(String(nome || '').trim())];
      if (!c) return _lp.apply(this, arguments);
      return `<div style="display:inline-flex;align-items:center;justify-content:center;background:${c[0]};color:${c[1]};font-weight:900;font-size:0.80rem;padding:3px 10px;border-radius:7px;box-shadow:0 2px 8px rgba(0,0,0,0.25);font-family:sans-serif">${escS(nome)}</div>`;
    };
  }
  // cores da marca, tiradas do mesmo selo que aparece no painel (logoPatrocinadorHTML)
  const MARCAS = {};
  function marcaDe(nome){
    if (nome in MARCAS) return MARCAS[nome];
    let r = null;
    try {
      const h = typeof logoPatrocinadorHTML === 'function' ? logoPatrocinadorHTML(nome) : '';
      const bg = h.match(/background:\s*(#[0-9a-f]{3,8})/i), fg = h.match(/;color:\s*(#[0-9a-f]{3,8})/i);
      const destaque = [...h.matchAll(/<span[^>]*color:\s*(#[0-9a-f]{3,8})[^>]*>([^<]+)<\/span>/gi)];
      const txt = h.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
      if (bg && fg && txt) r = { bg: bg[1], fg: fg[1], txt, extra: destaque.map(m => ({ cor: m[1], s: m[2].trim() })) };
    } catch (e) {}
    return (MARCAS[nome] = r);
  }
  function placa(nome, cx, cy, larg, maxFs){
    const mk = marcaDe(nome); if (!mk) return null;
    const t = mk.txt, fs = Math.max(7, Math.min(maxFs * .78, (larg - 10) / (Math.max(3, t.length) * .6)));
    const w = Math.min(larg, t.length * fs * .62 + fs * 1.4), h = fs * 1.55;
    // trecho com outra cor (ex.: a estrela da Heineken, o X da Caixa)
    let partes = [t];
    mk.extra.forEach(x => { partes = partes.flatMap(s => { const k = s.indexOf(x.s); return k < 0 || s === x.s ? [s] : [s.slice(0, k), x.s, s.slice(k + x.s.length)].filter(Boolean); }); });
    const spans = partes.map(s => { const e = mk.extra.find(x => x.s === s); return `<tspan fill="${e ? e.cor : mk.fg}">${escS(s)}</tspan>`; }).join('');
    return `<g filter="drop-shadow(0 1px 1.5px rgba(0,0,0,.35))"><rect x="${(cx - w / 2).toFixed(1)}" y="${(cy - h / 2).toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" rx="${(h * .28).toFixed(1)}" fill="${mk.bg}"/>
      <text x="${cx}" y="${(cy + fs * .36).toFixed(1)}" text-anchor="middle" font-family="'Archivo Black','Arial Black',Impact,sans-serif" font-size="${fs.toFixed(1)}" font-weight="900">${spans}</text></g>`;
  }
  function texto(nome, cx, cy, larg, maxFs, cor, curva, id, extra = ''){
    const pl = placa(nome, cx, cy, larg, maxFs); if (pl) return pl;
    const t = String(nome || '').toUpperCase();
    const fs = Math.max(8, Math.min(maxFs, larg / (Math.max(3, t.length) * .62)));
    const sombra = cor === '#FFFFFF' ? '#000' : '#fff';
    if (curva) {
      const pid = id + 'arc' + Math.round(cx) + Math.round(cy);
      const d = `M${cx - larg / 2 - 10} ${cy - curva} Q${cx} ${cy + curva} ${cx + larg / 2 + 10} ${cy - curva}`;
      return `<path id="${pid}" d="${d}" fill="none"/>
        <text font-family="'Archivo Black','Arial Black',Impact,sans-serif" font-size="${fs.toFixed(1)}" font-weight="900" letter-spacing=".04em" fill="${sombra}" fill-opacity=".18" transform="translate(0 1.4)"><textPath href="#${pid}" startOffset="50%" text-anchor="middle">${escS(t)}</textPath></text>
        <text font-family="'Archivo Black','Arial Black',Impact,sans-serif" font-size="${fs.toFixed(1)}" font-weight="900" letter-spacing=".04em" fill="${cor}" ${extra}><textPath href="#${pid}" startOffset="50%" text-anchor="middle">${escS(t)}</textPath></text>`;
    }
    return `<text x="${cx}" y="${cy + fs * .35}" text-anchor="middle" font-family="'Archivo Black','Arial Black',Impact,sans-serif" font-size="${fs.toFixed(1)}" font-weight="900" letter-spacing=".03em" fill="${cor}" ${extra}>${escS(t)}</text>`;
  }
  function zona(k, cx, cy, w, h, rot, conteudo, livreTxt){
    const c = S.camisa || {}, sel = (ui.slotCamisa || 'master') === k, pv = ui.c3dPrev && ui.c3dPrev.k === k ? ui.c3dPrev : null, ct = pv || c[k];
    const tr = rot ? ` transform="rotate(${rot} ${cx} ${cy})"` : '';
    if (pv) return `<g${tr}>${conteudo(ct)}<rect x="${cx - w / 2 - 4}" y="${cy - h / 2 - 4}" width="${w + 8}" height="${h + 8}" rx="8" fill="none" stroke="#F5B83D" stroke-width="2" stroke-dasharray="5 4"/></g>`;
    const caixa = !ct && sel
      ? `<rect x="${cx - w / 2}" y="${cy - h / 2}" width="${w}" height="${h}" rx="6" fill="#ffffff" fill-opacity=".18" stroke="#F5B83D" stroke-width="2" stroke-dasharray="6 4"/><text x="${cx}" y="${cy + 4}" text-anchor="middle" font-family="system-ui,sans-serif" font-size="${Math.min(12, h * .42)}" font-weight="800" fill="#F5B83D">${livreTxt}</text>`
      : '';
    return `<g${tr}>${ct ? conteudo(ct) : ''}${caixa}</g>`;
  }
  // camada de clique (por cima do volume)
  function alvo(k, cx, cy, w, h, rot){
    const c = S.camisa || {}, sel = (ui.slotCamisa || 'master') === k, ct = c[k];
    const tr = rot ? ` transform="rotate(${rot} ${cx} ${cy})"` : '';
    const nome = (SLOTS_CAMISA.find(x => x[0] === k) || [])[1] || k;
    return `<g class="c3d-zona ${sel ? 'sel' : ''}" data-acao="camisa-slot" data-v="${k}"${tr} role="button" aria-label="${escS(nome)}${ct ? ': ' + escS(ct.nome) : ', livre'}"><rect x="${cx - w / 2 - 5}" y="${cy - h / 2 - 5}" width="${w + 10}" height="${h + 10}" rx="8" fill="transparent" stroke="${ct && sel ? '#F5B83D' : 'transparent'}" stroke-width="2"/></g>`;
  }

  const listrada = p => p.tipo !== 'liso';
  const contornoDe = (p, ink) => listrada(p) ? `stroke="${ink === '#FFFFFF' ? '#111111' : '#FFFFFF'}" stroke-width="3.2" stroke-linejoin="round" paint-order="stroke"` : `stroke="${ink === '#FFFFFF' ? 'rgba(0,0,0,.25)' : 'rgba(255,255,255,.25)'}" stroke-width=".6" paint-order="stroke"`;
  function camisaFrente(t, id){
    const p = padraoDe(t), base = corPeito(p), ink = listrada(p) ? '#FFFFFF' : contraste(base), gola = p.gola, ct2 = contornoDe(p, ink);
    const urls = typeof urlsEscudo === 'function' ? urlsEscudo(t) : [];
    const escudo = urls.length ? `<image href="${escS(urls[0])}" x="196" y="76" width="34" height="34" preserveAspectRatio="xMidYMid meet"/>` : `<g transform="translate(198 76)">${typeof crest === 'function' ? crest(t, 30) : ''}</g>`;
    const impressos = `
      ${zona('master', 160, 180, 156, 46, 0, ct => texto(ct.nome, 160, 180, 150, 34, ink, 7, id, ct2), '+ Patrocinador master')}
      ${zona('escudo', 112, 94, 52, 22, 0, ct => texto(ct.nome, 112, 94, 50, 12, ink, 0, id, listrada(p) ? 'stroke="#111" stroke-width="2" paint-order="stroke"' : ''), '+ Escudo')}
      ${zona('mangaD', 50, 100, 42, 18, 52, ct => texto(ct.nome, 50, 100, 42, 11, ink, 0, id, listrada(p) ? 'stroke="#111" stroke-width="2.2" paint-order="stroke"' : ''), '+ Manga')}
      ${zona('mangaE', 270, 100, 42, 18, -52, ct => texto(ct.nome, 270, 100, 42, 11, ink, 0, id, listrada(p) ? 'stroke="#111" stroke-width="2.2" paint-order="stroke"' : ''), '+ Manga')}`;
    return `<svg class="c3d-svg" viewBox="0 0 320 350" role="img" aria-label="Camisa ${escS(t.name)}, frente">${defs(id)}
      <ellipse cx="160" cy="336" rx="118" ry="10" fill="#000" fill-opacity=".22" filter="url(#${id}sombra)"/>
      <path d="M116 34 C138 24 182 24 204 34 C192 46 128 46 116 34Z" fill="${gola}" />
      <path d="M118 35 C140 27 180 27 202 35 C190 44 130 44 118 35Z" fill="#000" fill-opacity=".45"/>
      <g clip-path="url(#${id}c)">${fundo(p, id, 320, 340)}${escudo}
        <g opacity=".9"><path d="M152 64 l8 7 8-7" fill="none" stroke="${gola}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></g>
        ${impressos}
        ${VOLUME(id)}
      </g>
      <path d="${CORPO}" fill="none" stroke="#000" stroke-opacity=".35" stroke-width="1.6"/>
      <path d="M108 34 C124 58 196 58 212 34" fill="none" stroke="${gola}" stroke-width="8" stroke-linecap="round"/>
      <path d="M108 34 C124 58 196 58 212 34" fill="none" stroke="#000" stroke-opacity=".18" stroke-width="2" transform="translate(0 3)"/>
      <path d="M18 94 L46 130" stroke="${gola}" stroke-width="9"/><path d="M302 94 L274 130" stroke="${gola}" stroke-width="9"/>
      <path d="M66 48 C74 70 78 90 78 110 M254 48 C246 70 242 90 242 110" fill="none" stroke="#000" stroke-opacity=".18" stroke-width="1.4"/>
      <path d="M74 318 C130 331 190 331 246 318" fill="none" stroke="#000" stroke-opacity=".25" stroke-width="2"/>
      ${alvo('master', 160, 180, 156, 46, 0)}${alvo('escudo', 112, 94, 52, 22, 0)}${alvo('mangaD', 50, 100, 42, 18, 52)}${alvo('mangaE', 270, 100, 42, 18, -52)}
    </svg>`;
  }
  function camisaCostas(t, id){
    const p = padraoDe(t), base = corPeito(p), ink = listrada(p) ? '#FFFFFF' : contraste(base), gola = p.gola;
    const j = (t.players || []).find(x => x.num === 10) || (t.players || []).slice().sort((a, b) => b.ovr - a.ovr)[0];
    const nome = j ? String(j.name).split(' ').slice(-1)[0].toUpperCase() : t.short;
    const num = j && j.num ? j.num : 10;
    const corNum = ink, contorno = listrada(p) ? '#111111' : ink === '#FFFFFF' ? 'rgba(0,0,0,.35)' : 'rgba(255,255,255,.4)';
    const impressos = zona('costas', 160, 128, 150, 34, 0, ct => texto(ct.nome, 160, 128, 144, 26, ink, 4, id + 'b', contornoDe(p, ink)), '+ Costas');
    const pid = id + 'nome';
    return `<svg class="c3d-svg" viewBox="0 0 320 350" role="img" aria-label="Camisa ${escS(t.name)}, costas">${defs(id)}
      <ellipse cx="160" cy="336" rx="118" ry="10" fill="#000" fill-opacity=".22" filter="url(#${id}sombra)"/>
      <g clip-path="url(#${id}c)">${fundo(p, id, 320, 340)}
        ${impressos}
        ${VOLUME(id)}
      </g>
      <path d="${CORPO}" fill="none" stroke="#000" stroke-opacity=".35" stroke-width="1.6"/>
      <path d="M108 34 C128 46 192 46 212 34" fill="none" stroke="${gola}" stroke-width="8" stroke-linecap="round"/>
      ${alvo('costas', 160, 128, 150, 34, 0)}
      <path d="M18 94 L46 130" stroke="${gola}" stroke-width="9"/><path d="M302 94 L274 130" stroke="${gola}" stroke-width="9"/>
      <path d="M66 48 C74 70 78 90 78 110 M254 48 C246 70 242 90 242 110" fill="none" stroke="#000" stroke-opacity=".18" stroke-width="1.4"/>
    </svg>`;
  }
  function calcao(t, id){
    const p = padraoDe(t);
    const corC = PADROES[nrm(t.name)] ? (p.tipo === 'liso' && lum(p.base) > .6 ? '#111111' : p.gola === '#FFFFFF' ? '#FFFFFF' : (p.gola || t.c2)) : (t.c2 || '#FFFFFF');
    const ink = contraste(corC);
    return `<svg class="c3d-svg c3d-calcao" viewBox="0 0 320 132" role="img" aria-label="Calção">
      <defs><clipPath id="${id}cc"><path d="${CALCAO}"/></clipPath><linearGradient id="${id}cg" x1="0" x2="1"><stop offset="0" stop-color="#000" stop-opacity=".35"/><stop offset=".5" stop-color="#fff" stop-opacity=".1"/><stop offset="1" stop-color="#000" stop-opacity=".35"/></linearGradient>
        <linearGradient id="${id}cv" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity=".25"/><stop offset=".25" stop-color="#000" stop-opacity="0"/></linearGradient></defs>
      <g clip-path="url(#${id}cc)"><rect width="320" height="132" fill="${corC}"/>
        ${zona('calcao', 110, 82, 58, 18, 0, ct => texto(ct.nome, 110, 82, 56, 11, ink, 0, id + 'c'), '+ Calção')}
        <rect width="320" height="132" fill="url(#${id}cg)"/><rect width="320" height="132" fill="url(#${id}cv)"/>
        <path d="M160 70 L160 124" stroke="#000" stroke-opacity=".25" stroke-width="3"/></g>
      <path d="${CALCAO}" fill="none" stroke="#000" stroke-opacity=".35" stroke-width="1.4"/>
      <path d="M84 10 L236 10" stroke="${p.gola || '#fff'}" stroke-width="6"/>
      ${alvo('calcao', 110, 82, 58, 18, 0)}
    </svg>`;
  }

  let seq = 0;
  function palco(){
    const m = meu(), lado = ui.c3dLado || 'frente', id = 'c3d' + (++seq);
    const c = S.camisa || {};
    const receita = SLOTS_CAMISA.reduce((s, [k]) => s + ((c[k] && c[k].porRodada) || 0), 0);
    // na frente, a camada de cliques fica por cima do volume; os impressos ficam dentro do recorte
    let frente = camisaFrente(m, id + 'f');
    return `<div class="c3d">
      <div class="c3d-bar">
        <div class="c3d-seg"><button type="button" data-c3d="frente" class="${lado === 'frente' ? 'on' : ''}">Frente</button><button type="button" data-c3d="costas" class="${lado === 'costas' ? 'on' : ''}">Costas e calção</button></div>
        <span class="c3d-dica">Clique num espaço da camisa</span>
      </div>
      <div class="c3d-cena"><div class="c3d-flip ${lado === 'costas' ? 'virada' : ''}">
        <div class="c3d-face c3d-f">${frente}</div>
        <div class="c3d-face c3d-b">${camisaCostas(m, id + 'b')}${calcao(m, id + 'c')}</div>
      </div></div>
      ${ui.c3dPrev ? `<div class="c3d-prev">👁 Prévia: <b>${escS(ui.c3dPrev.nome)}</b> em ${escS(((SLOTS_CAMISA.find(x => x[0] === ui.c3dPrev.k) || [])[1] || '').toLowerCase())} · ainda não assinado</div>` : ''}
      <div class="c3d-rodape"><span>Na camisa hoje</span><b>${receita ? (typeof dinheiro === 'function' ? dinheiro(receita) : receita) + ' por rodada' : 'nenhum patrocinador'}</b></div>
    </div>`;
  }

  const _tf = telaFinancas;
  telaFinancas = function(){
    const html = _tf.apply(this, arguments);
    if (typeof html !== 'string') return html;
    const i = html.indexOf('<div class="camisas">'); if (i < 0) return html;
    const j = html.indexOf('<div class="slot-painel">', i); if (j < 0) return html;
    let p; try { p = palco(); } catch (e) { console.error(e); return html; }
    return html.slice(0, i) + p + html.slice(j);
  };

  // girar / escolher lado sem redesenhar a tela (para a animação 3D)
  function virar(lado){
    ui.c3dLado = lado;
    const f = document.querySelector('.c3d-flip'); if (f) f.classList.toggle('virada', lado === 'costas');
    document.querySelectorAll('[data-c3d]').forEach(b => b.classList.toggle('on', b.dataset.c3d === lado));
  }
  document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('[data-c3d]'); if (b) { virar(b.dataset.c3d); return; }
  });
  // ao escolher costas/calção pelas abas, mostra as costas
  document.addEventListener('click', e => {
    const z = e.target.closest && e.target.closest('[data-acao="camisa-slot"]'); if (!z) return;
    const k = z.dataset.v; ui.c3dLado = (k === 'costas' || k === 'calcao') ? 'costas' : 'frente';
  }, true);
  // prévia: passar o mouse (ou tocar) numa proposta mostra a marca na camisa antes de assinar
  function redesenharPalco(){
    const el = document.querySelector('.c3d'); if (!el) return;
    const tmp = document.createElement('div'); tmp.innerHTML = palco(); el.replaceWith(tmp.firstElementChild);
  }
  function previa(of){
    const k = ui.slotCamisa || 'master';
    const nome = of ? (of.querySelector('b') || {}).textContent : null;
    const novo = nome ? { k, nome: nome.trim() } : null;
    if (JSON.stringify(novo) === JSON.stringify(ui.c3dPrev || null)) return;
    ui.c3dPrev = novo;
    if (novo) ui.c3dLado = (k === 'costas' || k === 'calcao') ? 'costas' : 'frente';
    redesenharPalco();
  }
  document.addEventListener('pointerover', e => { const of = e.target.closest && e.target.closest('.ofertas-slot .patro-of'); if (of) previa(of); });
  document.addEventListener('pointerout', e => { const of = e.target.closest && e.target.closest('.ofertas-slot .patro-of'); if (of && !of.contains(e.relatedTarget)) { if (!ui.c3dFixa) previa(null); } });
  document.addEventListener('click', e => {
    const of = e.target.closest && e.target.closest('.ofertas-slot .patro-of');
    if (of && !e.target.closest('button')) { ui.c3dFixa = true; previa(of); return; }
    if (e.target.closest && e.target.closest('[data-acao="camisa-slot"], .ofertas-slot button')) { ui.c3dPrev = null; ui.c3dFixa = false; }
  }, true);
  // inclinação com o mouse
  document.addEventListener('pointermove', e => {
    const cena = e.target.closest && e.target.closest('.c3d-cena'); if (!cena) return;
    const r = cena.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
    cena.style.setProperty('--ry', (x * 14).toFixed(2) + 'deg'); cena.style.setProperty('--rx', (-y * 10).toFixed(2) + 'deg');
  });
  document.addEventListener('pointerleave', e => { const c = e.target && e.target.classList && e.target.classList.contains('c3d-cena') ? e.target : null; if (c) { c.style.setProperty('--ry', '0deg'); c.style.setProperty('--rx', '0deg'); } }, true);

  const css = document.createElement('style');
  css.textContent = `
  .camisa-wrap{align-items:stretch}
  .c3d{display:flex;flex-direction:column;gap:10px;min-width:0;flex:1 1 340px;max-width:440px}
  .c3d-bar{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap}
  .c3d-seg{display:inline-flex;background:var(--sf2,#f1f5f9);border:1px solid var(--bd,#e2e8f0);border-radius:999px;padding:3px}
  .c3d-seg button{border:0;background:none;padding:6px 14px;border-radius:999px;font:800 .8rem var(--fonte,system-ui);color:var(--tx2,#475569);cursor:pointer}
  .c3d-seg button.on{background:var(--ink,#0f172a);color:#fff}
  .c3d-dica{font-size:.74rem;color:var(--tx3,#94a3b8);font-weight:700}
  .c3d-cena{position:relative;perspective:1100px;border-radius:18px;padding:18px 10px 8px;
    background:radial-gradient(120% 80% at 50% 0%,#ffffff 0%,#eef1f6 55%,#dfe4ec 100%);border:1px solid var(--bd,#e2e8f0);min-height:380px;overflow:hidden}
  .c3d-cena::after{content:"";position:absolute;left:10%;right:10%;bottom:0;height:40px;background:radial-gradient(50% 100% at 50% 100%,rgba(15,23,42,.10),transparent);pointer-events:none}
  .c3d-flip{position:relative;width:100%;height:100%;min-height:360px;transform-style:preserve-3d;transition:transform .8s cubic-bezier(.2,.8,.2,1);transform:rotateX(var(--rx,0deg)) rotateY(var(--ry,0deg))}
  .c3d-flip.virada{transform:rotateX(var(--rx,0deg)) rotateY(calc(180deg + var(--ry,0deg)))}
  .c3d-face{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:flex-start;backface-visibility:hidden;-webkit-backface-visibility:hidden}
  .c3d-b{transform:rotateY(180deg)}
  .c3d-svg{width:100%;max-width:340px;height:auto;display:block;filter:drop-shadow(0 18px 18px rgba(15,23,42,.18))}
  .c3d-b .c3d-svg:first-child{max-width:270px}
  .c3d-calcao{max-width:200px !important;margin-top:-6px}
  .c3d-zona{cursor:pointer}
  .c3d-zona:hover rect{fill:rgba(245,184,61,.16)}
  .c3d-prev{background:#fef9c3;color:#854d0e;border:1px dashed #F5B83D;border-radius:10px;padding:6px 10px;font-size:.8rem;font-weight:700}
  .ofertas-slot .patro-of{cursor:pointer}
  .c3d-rodape{display:flex;justify-content:space-between;align-items:center;font-size:.8rem;color:var(--tx2,#475569);padding:0 4px}
  .c3d-rodape b{color:var(--ink,#0f172a);font-weight:900}
  @media (prefers-reduced-motion:reduce){.c3d-flip{transition:none}}
  `;
  document.head.appendChild(css);
})();
