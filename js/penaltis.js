/* =====================================================================
   FootVR · v3.32 · PÊNALTIS COM CARA DE TRANSMISSÃO
   Mantém a mesma lógica e as mesmas posições do gol (as animações continuam valendo), mas:
   - estádio à noite: céu escuro, refletores, torcida nas cores do time da casa, placas de LED;
   - gramado com faixas e luz no ponto do pênalti; rede com profundidade (laterais e fundo);
   - batedor aparecendo de costas: corre e chuta quando a cobrança acontece;
   - no gol a rede balança, a tela pisca e sobe confete nas cores de quem marcou; na defesa o goleiro brilha.
   ===================================================================== */
(function(){
  'use strict';
  if (typeof cenaPen !== 'function') return;
  const _cena = cenaPen;

  function ultimoChute(P){
    try { const l = P.kicks && P.kicks[P.vez]; return l && l.length ? l[l.length - 1] : null; } catch (e) { return null; }
  }
  function corT(k){ try { const t = timePen(k); return [t.c1 || '#16A34A', t.c2 && t.c2 !== t.c1 ? t.c2 : '#ffffff']; } catch (e) { return ['#16A34A', '#ffffff']; } }

  cenaPen = function(P, b, g, ku, gkCor, userChuta){
    let s = _cena.apply(this, arguments);
    if (typeof s !== 'string') return s;
    try {
      // céu noturno e refletores no lugar do sol
      s = s.replace('stop-color="#bfe0ff"', 'stop-color="#050A14"').replace('stop-color="#e9f5ff"', 'stop-color="#13213A"');
      s = s.replace('<circle cx="530" cy="34" r="20" fill="#fff3c4"/>', `
        <defs>
          <radialGradient id="pc-luz" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#FFFDE8" stop-opacity=".95"/><stop offset=".35" stop-color="#FFF7C2" stop-opacity=".35"/><stop offset="1" stop-color="#FFF7C2" stop-opacity="0"/></radialGradient>
          <radialGradient id="pc-spot" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#ffffff" stop-opacity=".22"/><stop offset="1" stop-color="#ffffff" stop-opacity="0"/></radialGradient>
          <linearGradient id="pc-rede-fundo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0B1220" stop-opacity=".55"/><stop offset="1" stop-color="#0B1220" stop-opacity=".25"/></linearGradient>
          <radialGradient id="pc-vinheta" cx="50%" cy="55%" r="70%"><stop offset=".6" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".45"/></radialGradient>
        </defs>
        <g class="pc-refl"><circle cx="70" cy="22" r="60" fill="url(#pc-luz)"/><circle cx="530" cy="22" r="60" fill="url(#pc-luz)"/>
          <rect x="44" y="12" width="52" height="18" rx="3" fill="#F8FAFC"/><rect x="504" y="12" width="52" height="18" rx="3" fill="#F8FAFC"/>
          <g stroke="#CBD5E1" stroke-width="2">${[52, 62, 72, 82, 512, 522, 532, 542].map(x => `<line x1="${x}" y1="12" x2="${x}" y2="30"/>`).join('')}</g></g>`);
      // grama mais escura (noite) e luz no ponto do pênalti
      s = s.replace('fill="#47c27a"/>', 'fill="#2F8F4F"/>').replace(/fill="#52cc85"/g, 'fill="#379C57"');
      // rede com profundidade: fundo escuro e laterais
      s = s.replace('<rect x="104" y="64" width="392" height="236" rx="6" fill="#e9f6ee" opacity=".5"/>',
        `<path d="M104 64 L128 84 L128 300 L104 300Z" fill="#0B1220" opacity=".35"/><path d="M496 64 L472 84 L472 300 L496 300Z" fill="#0B1220" opacity=".35"/>
         <rect x="128" y="84" width="344" height="216" fill="url(#pc-rede-fundo)"/><rect x="104" y="64" width="392" height="236" rx="6" fill="#0F172A" opacity=".18"/>`);
      s = s.replace('<g stroke="#fff" stroke-width="1" opacity=".65">', '<g class="pc-rede" stroke="#E2E8F0" stroke-width="1" opacity=".55">');
      // faixa de LED com as cores
      const [h1, h2] = corT('h');
      s = s.replace('<rect x="0" y="150" width="600" height="14" fill="#13213a"/>', `<rect x="0" y="150" width="600" height="14" fill="#0B1220"/><rect class="pc-led" x="0" y="150" width="600" height="14" fill="url(#pc-ledg)" opacity=".75"/>
        <defs><linearGradient id="pc-ledg" x1="0" x2="1"><stop offset="0" stop-color="${h1}"/><stop offset=".5" stop-color="${h2}"/><stop offset="1" stop-color="${h1}"/></linearGradient></defs>`);
      // batedor de costas + luz no ponto + vinheta + efeitos de resultado
      const kk = P.vez, [k1, k2] = corT(kk);
      const ult = P.fase === 'res' ? ultimoChute(P) : null, gol = ult && ult.gol;
      const confete = gol ? Array.from({ length: 34 }, (_, i) => { const x = 60 + (i * 71) % 480, d = (i % 7) * .07, c = i % 3 === 0 ? k2 : i % 3 === 1 ? k1 : '#FDE047'; return `<rect class="pc-conf" x="${x}" y="300" width="7" height="11" rx="1.5" fill="${c}" style="animation-delay:${d}s;--dx:${(i % 2 ? 1 : -1) * (20 + (i * 13) % 60)}px"/>`; }).join('') : '';
      const batedor = `<g class="pc-bat ${P.fase === 'res' ? 'chutou' : ''}" transform="translate(240 425)">
          <ellipse cx="0" cy="-2" rx="22" ry="5" fill="rgba(0,0,0,.35)"/>
          <g class="pc-bat-corpo">
            <rect class="pc-perna e" x="-12" y="-44" width="9" height="40" rx="4" fill="#E2B48C"/><rect class="pc-perna d" x="3" y="-44" width="9" height="40" rx="4" fill="#E2B48C"/>
            <rect x="-13" y="-22" width="10" height="16" rx="3" fill="${k1}"/><rect x="3" y="-22" width="10" height="16" rx="3" fill="${k1}"/>
            <rect x="-15" y="-56" width="30" height="16" rx="4" fill="${k2 === '#ffffff' ? '#0F172A' : k2}"/>
            <path d="M-22 -92 L-14 -100 H14 L22 -92 L18 -78 L14 -80 V-56 H-14 V-80 L-18 -78Z" fill="${k1}"/>
            <text x="0" y="-66" text-anchor="middle" font-family="Inter,sans-serif" font-weight="900" font-size="13" fill="${k2}">${b && b.num ? b.num : ''}</text>
            <circle cx="0" cy="-108" r="10" fill="#2B1A10"/>
          </g></g>`;
      const efeitos = `<ellipse cx="300" cy="380" rx="90" ry="22" fill="url(#pc-spot)"/>${batedor}
        <rect width="600" height="430" fill="url(#pc-vinheta)" pointer-events="none"/>
        ${gol ? `<rect class="pc-flash" width="600" height="430" fill="#fff" pointer-events="none"/>${confete}` : ''}`;
      s = s.replace(/<\/svg>\s*$/, efeitos + '</svg>');
      if (gol) s = s.replace('class="pen-cena pcena"', 'class="pen-cena pcena pc-gol"');
      else if (ult && !ult.gol) s = s.replace('class="pen-cena pcena"', 'class="pen-cena pcena pc-perdeu"');
    } catch (e) {}
    return s;
  };

  const css = document.createElement('style');
  css.textContent = `
  .pcena{border-radius:0;background:#050A14}
  .pcena .pc-refl circle{animation:pc-pisca 3s ease-in-out infinite}
  @keyframes pc-pisca{50%{opacity:.8}}
  .pcena .pc-led{animation:pc-led 6s linear infinite}
  @keyframes pc-led{50%{opacity:.35}}
  .pcena #pen-bola{filter:drop-shadow(0 4px 4px rgba(0,0,0,.45))}
  .pcena .pc-bat{transition:transform .5s cubic-bezier(.3,.7,.2,1)}
  .pen-palco.chutando .pcena .pc-bat,.pcena .pc-bat.chutou{transform:translate(282px,392px)}
  .pen-palco.chutando .pcena .pc-perna.d,.pcena .pc-bat.chutou .pc-perna.d{transform-box:fill-box;transform-origin:50% 0;animation:pc-chute .45s ease-out forwards}
  @keyframes pc-chute{0%{transform:rotate(0)}40%{transform:rotate(38deg)}100%{transform:rotate(-55deg)}}
  .pcena.pc-gol .pc-rede{transform-box:fill-box;transform-origin:50% 0;animation:pc-rede .9s ease-out 2}
  @keyframes pc-rede{0%{transform:scale(1,1)}30%{transform:scale(1.03,1.06) translateY(4px)}60%{transform:scale(.99,1)}100%{transform:scale(1,1)}}
  .pcena .pc-flash{opacity:0;animation:pc-flash .7s ease-out}
  @keyframes pc-flash{0%{opacity:.55}100%{opacity:0}}
  .pcena .pc-conf{opacity:0;transform-box:fill-box;animation:pc-conf 1.8s ease-out forwards}
  @keyframes pc-conf{0%{opacity:1;transform:translate(0,0) rotate(0)}100%{opacity:0;transform:translate(var(--dx),-260px) rotate(540deg)}}
  .pcena .zona-c rect{fill:rgba(255,255,255,.05) !important;stroke:rgba(255,255,255,.45) !important;stroke-width:1.5 !important;stroke-dasharray:6 6}
  .pcena .zona-c text{fill:rgba(255,255,255,.85) !important;font:700 12px Inter,sans-serif !important;letter-spacing:.02em}
  .pcena .zona-c:hover rect{fill:rgba(255,255,255,.16) !important;stroke:#fff !important}
  .pcena .zona-c.on rect{fill:rgba(34,197,94,.28) !important;stroke:#22C55E !important;stroke-dasharray:none}
    .pcena.pc-perdeu #pen-gk{filter:drop-shadow(0 0 12px rgba(253,224,71,.8))}
  @media (prefers-reduced-motion: reduce){ .pcena *{animation:none !important;transition:none !important} }
  `;
  document.head.appendChild(css);
})();
