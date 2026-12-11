/* =====================================================================
   FootVR · v3.22 · ESTÁDIO EM 3D (Clube › Estrutura)
   - Arena em perspectiva: fachada com volume nas cores do clube, anéis de arquibancada com torcida,
     gramado listrado, refletores com feixes de luz e sombra no chão.
   - Cresce com o clube: 1 anel (até 30 mil), 2 anéis (até 60 mil), 3 anéis (acima de 60 mil);
     cobertura a partir do nível 3; telão no nível 4; faixa de LED nas cores do clube no nível 5.
   ===================================================================== */
(function(){
  'use strict';
  if (typeof estadioSVG !== 'function') return;
  let seq = 0;
  const escS = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  function estadio3D(t){
    const e = t.est || { nome: 'Estádio', cap: 40000, nivel: 2 };
    const id = 'e3d' + (++seq), c1 = t.c1 || '#1e3a8a', c2 = (t.c2 && t.c2 !== t.c1) ? t.c2 : '#ffffff';
    const niv = e.nivel || 2, cap = e.cap || 40000;
    const aneis = cap > 60000 ? 3 : cap > 30000 ? 2 : 1;
    const cx = 300, cy = 190;
    const R = [[262, 112], [236, 99], [208, 86], [180, 73]];             // contorno externo → anéis
    const tiers = R.slice(0, aneis + 1);
    const campo = [150, 52];
    // torcida (pontinhos nas cores do clube)
    const torcida = `<pattern id="${id}t" width="7" height="5" patternUnits="userSpaceOnUse"><rect width="7" height="5" fill="#1b2433"/>
      <circle cx="1.6" cy="1.4" r="1.1" fill="${c1}"/><circle cx="5" cy="1.6" r="1" fill="${c2}"/><circle cx="3.4" cy="3.8" r="1.1" fill="#e8e2d6"/><circle cx="6.4" cy="4" r=".8" fill="${c1}"/></pattern>`;
    const faixas = Array.from({ length: 12 }, (_, i) => `<rect x="${cx - campo[0] + i * (campo[0] * 2 / 12)}" y="${cy - campo[1]}" width="${campo[0] * 2 / 12}" height="${campo[1] * 2}" fill="${i % 2 ? '#2f9a4f' : '#278a45'}"/>`).join('');
    const torres = niv >= 2 ? [[52, 70], [548, 70], [96, 262], [504, 262]].map(([x, y], i) => `
      <polygon points="${x},${y} ${cx + (i % 2 ? -40 : 40)},${cy + 10} ${cx + (i % 2 ? -120 : 120)},${cy + 30}" fill="url(#${id}luz)" opacity=".55"/>
      <line x1="${x}" y1="${y}" x2="${x}" y2="${y + 70}" stroke="#94a3b8" stroke-width="4"/>
      <rect x="${x - 14}" y="${y - 10}" width="28" height="12" rx="2" fill="#f8fafc" filter="url(#${id}brilho)"/>`).join('') : '';
    const cobertura = niv >= 3 ? `<path d="M ${cx - R[0][0]} ${cy} A ${R[0][0]} ${R[0][1]} 0 0 1 ${cx + R[0][0]} ${cy} L ${cx + tiers[tiers.length - 1][0] + 6} ${cy} A ${tiers[tiers.length - 1][0] + 6} ${tiers[tiers.length - 1][1] + 4} 0 0 0 ${cx - tiers[tiers.length - 1][0] - 6} ${cy} Z" fill="url(#${id}teto)" opacity="${niv >= 4 ? .92 : .8}"/>
      ${niv >= 4 ? `<path d="M ${cx - R[0][0]} ${cy} A ${R[0][0]} ${R[0][1]} 0 0 0 ${cx + R[0][0]} ${cy} L ${cx + tiers[tiers.length - 1][0] + 6} ${cy} A ${tiers[tiers.length - 1][0] + 6} ${tiers[tiers.length - 1][1] + 4} 0 0 1 ${cx - tiers[tiers.length - 1][0] - 6} ${cy} Z" fill="url(#${id}teto)" opacity=".35"/>` : ''}` : '';
    const led = niv >= 5 ? `<ellipse cx="${cx}" cy="${cy}" rx="${R[0][0] - 2}" ry="${R[0][1] - 2}" fill="none" stroke="${c1}" stroke-width="3" filter="url(#${id}brilho)" opacity=".95"/>` : '';
    const telao = niv >= 4 ? `<g transform="translate(${cx - 46} ${cy - R[0][1] - 40})"><rect width="92" height="30" rx="4" fill="#0b0f19" stroke="#334155"/><text x="46" y="20" text-anchor="middle" font-family="Arial Black,Impact,sans-serif" font-size="13" fill="#22c55e">${escS((t.short || '').slice(0, 3))} 0 x 0</text><line x1="46" y1="30" x2="46" y2="40" stroke="#475569" stroke-width="3"/></g>` : '';
    return `<div class="e3d-wrap"><svg class="e3d" viewBox="0 0 600 340" role="img" aria-label="Estádio ${escS(e.nome)} em 3D">
      <defs>
        <linearGradient id="${id}ceu" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#070b16"/><stop offset=".65" stop-color="#121a2e"/><stop offset="1" stop-color="#1c2741"/></linearGradient>
        <linearGradient id="${id}fach" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="#05070c"/></linearGradient>
        <linearGradient id="${id}teto" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e2e8f0"/><stop offset="1" stop-color="#94a3b8"/></linearGradient>
        <radialGradient id="${id}luz" cx="0" cy="0" r="1"><stop offset="0" stop-color="#fffbe6" stop-opacity=".55"/><stop offset="1" stop-color="#fffbe6" stop-opacity="0"/></radialGradient>
        <radialGradient id="${id}grama" cx=".5" cy=".5" r=".7"><stop offset="0" stop-color="#fff" stop-opacity=".12"/><stop offset="1" stop-color="#000" stop-opacity=".25"/></radialGradient>
        <filter id="${id}brilho" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="2.5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
        <filter id="${id}sombra" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="10"/></filter>
        <clipPath id="${id}campo"><ellipse cx="${cx}" cy="${cy}" rx="${campo[0]}" ry="${campo[1]}"/></clipPath>
        ${torcida}
      </defs>
      <rect width="600" height="340" fill="url(#${id}ceu)"/>
      ${Array.from({ length: 26 }, (_, i) => `<circle cx="${(i * 97) % 600}" cy="${(i * 37) % 120}" r="${i % 3 ? .8 : 1.2}" fill="#fff" opacity=".5"/>`).join('')}
      <ellipse cx="${cx}" cy="${cy + 52}" rx="${R[0][0] + 10}" ry="${R[0][1] - 20}" fill="#000" opacity=".55" filter="url(#${id}sombra)"/>
      <!-- fachada com volume -->
      <ellipse cx="${cx}" cy="${cy + 30}" rx="${R[0][0]}" ry="${R[0][1]}" fill="url(#${id}fach)"/>
      <rect x="${cx - R[0][0]}" y="${cy}" width="${R[0][0] * 2}" height="30" fill="url(#${id}fach)"/>
      ${Array.from({ length: 18 }, (_, i) => { const a = Math.PI * (i + .5) / 18; const x = cx - Math.cos(a) * R[0][0]; const y = cy + Math.sin(a) * R[0][1]; return `<line x1="${x.toFixed(1)}" y1="${y.toFixed(1)}" x2="${x.toFixed(1)}" y2="${(y + 30).toFixed(1)}" stroke="${c2}" stroke-opacity=".35" stroke-width="2"/>`; }).join('')}
      <!-- arquibancadas -->
      ${tiers.map(([rx, ry], i) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="url(#${id}t)" stroke="#0b1220" stroke-width="${i ? 3 : 2}"/>`).join('')}
      <ellipse cx="${cx}" cy="${cy}" rx="${tiers[tiers.length - 1][0] - 14}" ry="${tiers[tiers.length - 1][1] - 10}" fill="#0f172a"/>
      <!-- gramado -->
      <g clip-path="url(#${id}campo)">${faixas}<rect x="${cx - campo[0]}" y="${cy - campo[1]}" width="${campo[0] * 2}" height="${campo[1] * 2}" fill="url(#${id}grama)"/></g>
      <g fill="none" stroke="#fff" stroke-opacity=".85" stroke-width="1.4">
        <ellipse cx="${cx}" cy="${cy}" rx="${campo[0] - 12}" ry="${campo[1] - 6}"/>
        <line x1="${cx}" y1="${cy - campo[1] + 6}" x2="${cx}" y2="${cy + campo[1] - 6}"/>
        <ellipse cx="${cx}" cy="${cy}" rx="18" ry="8"/>
        <path d="M ${cx - campo[0] + 12} ${cy - 18} Q ${cx - campo[0] + 40} ${cy - 18} ${cx - campo[0] + 40} ${cy} Q ${cx - campo[0] + 40} ${cy + 18} ${cx - campo[0] + 12} ${cy + 18}"/>
        <path d="M ${cx + campo[0] - 12} ${cy - 18} Q ${cx + campo[0] - 40} ${cy - 18} ${cx + campo[0] - 40} ${cy} Q ${cx + campo[0] - 40} ${cy + 18} ${cx + campo[0] - 12} ${cy + 18}"/>
      </g>
      ${cobertura}${led}${torres}${telao}
    </svg>
    <div class="e3d-leg"><b>${escS(e.nome)}</b><span>${cap.toLocaleString('pt-BR')} lugares · ${aneis} ${aneis > 1 ? 'anéis' : 'anel'} de arquibancada${niv >= 3 ? ' · cobertura' : ''}${niv >= 4 ? ' · telão' : ''}${niv >= 5 ? ' · LED' : ''}</span></div></div>`;
  }
  estadioSVG = function(t){ try { return estadio3D(t); } catch (e) { return ''; } };
  window.estadio3D = estadio3D;

  const css = document.createElement('style');
  css.textContent = `
  .e3d-wrap{border-radius:16px;overflow:hidden;background:#070b16;box-shadow:0 14px 34px rgba(0,0,0,.28);position:relative}
  .e3d{display:block;width:100%;height:auto}
  .e3d-leg{position:absolute;left:14px;bottom:12px;display:flex;flex-direction:column;gap:2px;color:#fff;text-shadow:0 2px 8px rgba(0,0,0,.6)}
  .e3d-leg b{font:900 1.1rem var(--fonte-titulo,var(--fonte,system-ui))}.e3d-leg span{font-size:.76rem;opacity:.85}
  `;
  document.head.appendChild(css);
})();
