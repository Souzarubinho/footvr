/* =====================================================================
   FootVR · v7.8 · TROFÉUS REALISTAS EM SVG METÁLICO (SALA DE TROFÉUS)
   Cada competição tem sua taça desenhada com silhueta, materiais
   (ouro, prata, madeira mogno, mármore escuro) e detalhes inspirados
   nos troféus reais:
     · Mundial / Intercontinental: pilares espirais + globo dourado
     · Copa Libertadores: jogador chutando no topo + globo + taça prata + base alta de madeira com plaquinhas
     · Copa Sul-Americana: globo de prata com mapa da América do Sul + haste esguia + base mogno
     · Recopa Sul-Americana: ânfora clássica prata/ouro com tampa coroada
     · Brasileirão Série A: bola dourada no topo + fitas espirais douradas + faixa verde-amarela
     · Copa do Brasil: cálice alto prata/ouro com alças curvas em asa + faixa azul/ouro
     · Brasileirão Série B: taça prata elegante com aletas e faixa verde
     · Estadual: taça clássica prata/ouro com louros e alças torneadas
     · Supercopa do Brasil: coluna dourada com asas modernas e estrela no topo
   ===================================================================== */
(function () {
  'use strict';
  let seq = 0;

  function defsBase(id) {
    return `<defs>
      <linearGradient id="${id}g" x1="0" y1="0" x2="1" y2="0.15">
        <stop offset="0%" stop-color="#8a5a0a"/>
        <stop offset="22%" stop-color="#f5c542"/>
        <stop offset="46%" stop-color="#fff6c7"/>
        <stop offset="72%" stop-color="#eab308"/>
        <stop offset="100%" stop-color="#7c4d08"/>
      </linearGradient>
      <linearGradient id="${id}s" x1="0" y1="0" x2="1" y2="0.12">
        <stop offset="0%" stop-color="#64748b"/>
        <stop offset="24%" stop-color="#e2e8f0"/>
        <stop offset="48%" stop-color="#ffffff"/>
        <stop offset="74%" stop-color="#cbd5e1"/>
        <stop offset="100%" stop-color="#475569"/>
      </linearGradient>
      <linearGradient id="${id}w" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stop-color="#29160a"/>
        <stop offset="35%" stop-color="#5c2f14"/>
        <stop offset="65%" stop-color="#45210d"/>
        <stop offset="100%" stop-color="#1e0f06"/>
      </linearGradient>
      <linearGradient id="${id}b" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stop-color="#0f172a"/>
        <stop offset="45%" stop-color="#334155"/>
        <stop offset="100%" stop-color="#090d16"/>
      </linearGradient>
      <radialGradient id="${id}gl" cx="38%" cy="32%" r="65%">
        <stop offset="0%" stop-color="#ffffff" stop-opacity=".95"/>
        <stop offset="45%" stop-color="#fde047" stop-opacity=".9"/>
        <stop offset="100%" stop-color="#a16207"/>
      </radialGradient>
      <radialGradient id="${id}sl" cx="36%" cy="30%" r="65%">
        <stop offset="0%" stop-color="#ffffff"/>
        <stop offset="50%" stop-color="#e2e8f0"/>
        <stop offset="100%" stop-color="#64748b"/>
      </radialGradient>
    </defs>`;
  }

  const FORMAS = {
    // 1. Mundial de Clubes / Intercontinental (pilares espirais dourados + globo no topo + base ônix)
    'Mundial': (id) => {
      const G = `url(#${id}g)`, S = `url(#${id}s)`, B = `url(#${id}b)`, GL = `url(#${id}gl)`;
      return `
        <circle cx="60" cy="22" r="13.5" fill="${GL}" stroke="#8a5a0a" stroke-width="1"/>
        <ellipse cx="60" cy="22" rx="13.2" ry="4.5" fill="none" stroke="#92400e" stroke-width=".9" opacity=".65"/>
        <ellipse cx="60" cy="22" rx="5.5" ry="13.2" fill="none" stroke="#92400e" stroke-width=".9" opacity=".65"/>
        <path d="M51 14c4 2 8 2 14-1M49 28c6-2 13-2 20 1" fill="none" stroke="#92400e" stroke-width=".8" opacity=".55"/>
        <path d="M49 34c4 10 9 20 5 36-2 7-5 12-7 16h26c-2-4-5-9-7-16-4-16 1-26 5-36z" fill="${G}" stroke="#7c4d08" stroke-width="1"/>
        <path d="M52 35c5 11 10 21 3 38M68 35c-5 11-10 21-3 38M60 35v51" fill="none" stroke="#fff7cc" stroke-width="1.4" opacity=".65"/>
        <path d="M47 45c8 5 18 5 26 0M49 60c7 4 15 4 22 0M47 75c8 4 18 4 26 0" fill="none" stroke="#7c4d08" stroke-width="1.1" opacity=".55"/>
        <rect x="42" y="86" width="36" height="6" rx="1.5" fill="${S}" stroke="#475569" stroke-width=".8"/>
        <path d="M36 92h48l4 10H32z" fill="${B}" stroke="#475569" stroke-width=".8"/>
        <rect x="28" y="102" width="64" height="9" rx="2.5" fill="${B}" stroke="#64748b" stroke-width=".8"/>
        <rect x="46" y="104.5" width="28" height="4" rx="1" fill="${G}"/>`;
    },

    // 2. Copa Libertadores da América (jogador chutando + globo prata + taça com alças + base alta de mogno com plaquinhas)
    'Libertadores': (id) => {
      const G = `url(#${id}g)`, S = `url(#${id}s)`, W = `url(#${id}w)`, SL = `url(#${id}sl)`;
      const placas = [0, 1, 2, 3].map(r =>
        [0, 1, 2, 3, 4].map(c =>
          `<rect x="${39.5 + c * 8.4}" y="${74 + r * 8.2}" width="6.2" height="5.4" rx=".8" fill="${S}" stroke="#475569" stroke-width=".45"/>`
        ).join('')
      ).join('');
      return `
        <!-- Estatueta do jogador no topo -->
        <circle cx="59" cy="9.5" r="2.6" fill="${S}" stroke="#475569" stroke-width=".6"/>
        <path d="M57 12.5h4l1.5 5.5 4.2 3.2-1.4 1.8-4.5-2.8-1.8 4.8h-2.8l1.2-6-3.2 2.4-1.2-1.6 3-3.5z" fill="${S}" stroke="#475569" stroke-width=".5"/>
        <circle cx="67.5" cy="22.5" r="2.1" fill="${S}" stroke="#475569" stroke-width=".5"/>
        <!-- Globo prata superior -->
        <circle cx="60" cy="31" r="8.2" fill="${SL}" stroke="#64748b" stroke-width=".8"/>
        <ellipse cx="60" cy="31" rx="8" ry="2.6" fill="none" stroke="#64748b" stroke-width=".6" opacity=".7"/>
        <path d="M53 33.5h14" stroke="#475569" stroke-width=".9"/>
        <!-- Taça prata com alças -->
        <path d="M40 36h40c0 13-7 22-20 24-13-2-20-11-20-24z" fill="${S}" stroke="#64748b" stroke-width="1"/>
        <path d="M40 39c-10 0-12 10-3 15 2 1 5 2 7 2M80 39c10 0 12 10 3 15-2 1-5 2-7 2" fill="none" stroke="${S}" stroke-width="3.6" stroke-linecap="round"/>
        <path d="M45 42h30" stroke="#ffffff" stroke-width="1.2" opacity=".7"/>
        <rect x="55" y="59" width="10" height="7" fill="${S}" stroke="#64748b" stroke-width=".7"/>
        <path d="M43 66h34l3 5H40z" fill="${S}" stroke="#64748b" stroke-width=".8"/>
        <!-- Base alta de madeira mogno cheia de plaquinhas de prata -->
        <path d="M36 71h48l3 38H33z" fill="${W}" stroke="#29160a" stroke-width="1"/>
        <rect x="30" y="106" width="60" height="6" rx="1.5" fill="${W}" stroke="#7c4d08" stroke-width=".8"/>
        ${placas}
        <rect x="49" y="68" width="22" height="2.4" rx=".8" fill="${G}"/>`;
    },

    // 3. Copa Sul-Americana (globo prata com mapa da América do Sul + colar + coluna esguia + base mogno)
    'Sul-Americana': (id) => {
      const S = `url(#${id}s)`, W = `url(#${id}w)`, SL = `url(#${id}sl)`;
      return `
        <circle cx="60" cy="29" r="18" fill="${SL}" stroke="#64748b" stroke-width="1"/>
        <!-- Linhas do globo + silhueta da América do Sul -->
        <ellipse cx="60" cy="29" rx="17.5" ry="6" fill="none" stroke="#64748b" stroke-width=".7" opacity=".5"/>
        <ellipse cx="60" cy="29" rx="8" ry="17.5" fill="none" stroke="#64748b" stroke-width=".7" opacity=".5"/>
        <path d="M56 17c3 0 6 2 8 5 2 3 1 6-1 9-2 3-3 6-4 10-2-2-3-5-4-8-2-3-4-5-3-9 0-3 2-7 4-7z" fill="#94a3b8" stroke="#475569" stroke-width=".7" opacity=".85"/>
        <!-- Colar e haste elegante de prata -->
        <path d="M47 45c4 5 22 5 26 0l-5 8H52z" fill="${S}" stroke="#64748b" stroke-width=".9"/>
        <path d="M54 53h12l-2 27h-8z" fill="${S}" stroke="#64748b" stroke-width=".9"/>
        <ellipse cx="60" cy="82" rx="18" ry="4.2" fill="${S}" stroke="#64748b" stroke-width=".9"/>
        <!-- Base de madeira mogno com frisos de prata -->
        <path d="M38 85h44l4 24H34z" fill="${W}" stroke="#29160a" stroke-width="1"/>
        <rect x="37" y="91" width="46" height="3.2" fill="${S}" opacity=".9"/>
        <rect x="44" y="98" width="32" height="6" rx="1" fill="${S}" stroke="#475569" stroke-width=".6"/>
        <rect x="31" y="108" width="58" height="5" rx="1.5" fill="${W}"/>`;
    },

    // 4. Recopa Sul-Americana (taça clássica prata/ouro com tampa coroada e alças)
    'Recopa Sul-Americana': (id) => {
      const G = `url(#${id}g)`, S = `url(#${id}s)`, W = `url(#${id}w)`;
      return `
        <circle cx="60" cy="11" r="3.8" fill="${G}" stroke="#7c4d08" stroke-width=".8"/>
        <path d="M43 24c4-9 30-9 34 0z" fill="${S}" stroke="#64748b" stroke-width=".9"/>
        <rect x="41" y="23" width="38" height="3.5" rx="1" fill="${G}" stroke="#7c4d08" stroke-width=".6"/>
        <path d="M41 26.5h38l-3 25c-2 8-8 12-16 12s-14-4-16-12z" fill="${S}" stroke="#64748b" stroke-width="1"/>
        <path d="M41 31c-12 0-14 16 1 20M79 31c12 0 14 16-1 20" fill="none" stroke="${G}" stroke-width="3.4" stroke-linecap="round"/>
        <path d="M45 36h30M47 44h26" stroke="#94a3b8" stroke-width="1" opacity=".7"/>
        <path d="M55 63.5h10l2 14H53z" fill="${S}" stroke="#64748b" stroke-width=".8"/>
        <path d="M42 77.5h36l3 7H39z" fill="${G}" stroke="#7c4d08" stroke-width=".8"/>
        <rect x="34" y="84.5" width="52" height="24" rx="2.5" fill="${W}" stroke="#29160a" stroke-width="1"/>
        <rect x="44" y="92" width="32" height="9" rx="1.5" fill="${G}"/>`;
    },

    // 5. Campeonato Brasileiro Série A (taça CBF: bola dourada no topo + fitas espirais douradas + anel verde/amarelo)
    'Série A': (id) => {
      const G = `url(#${id}g)`, B = `url(#${id}b)`, GL = `url(#${id}gl)`;
      return `
        <!-- Bola dourada no topo -->
        <circle cx="60" cy="16" r="10.5" fill="${GL}" stroke="#8a5a0a" stroke-width="1"/>
        <path d="M54 11l6 3 6-3M53 20l7-3 7 3M60 6v20" fill="none" stroke="#92400e" stroke-width=".8" opacity=".45"/>
        <!-- Corpo espiral vazado característico do Brasileirão -->
        <path d="M48 25c-8 10-10 24-4 38 4 9 8 15 9 20h14c1-5 5-11 9-20 6-14 4-28-4-38-4 4-8 6-12 6s-8-2-12-6z" fill="${G}" stroke="#7c4d08" stroke-width="1"/>
        <ellipse cx="60" cy="48" rx="7" ry="15" fill="#fffbeb" opacity=".32"/>
        <path d="M45 36c9 6 21 6 30 0M44 50c10 7 22 7 32 0M47 64c8 5 18 5 26 0" fill="none" stroke="#7c4d08" stroke-width="1.3" opacity=".6"/>
        <path d="M48 31c6 12 12 25 7 45" fill="none" stroke="#fff7cc" stroke-width="1.8" opacity=".7"/>
        <!-- Colar dourado + faixas verde e amarela do Brasil -->
        <rect x="44" y="83" width="32" height="6" rx="1.5" fill="${G}" stroke="#7c4d08" stroke-width=".8"/>
        <rect x="38" y="89" width="44" height="5" fill="#16a34a"/>
        <rect x="38" y="94" width="44" height="5" fill="#facc15"/>
        <path d="M33 99h54l3 12H30z" fill="${B}" stroke="#475569" stroke-width=".8"/>
        <rect x="46" y="102.5" width="28" height="4.5" rx="1" fill="${G}"/>`;
    },

    // 6. Copa do Brasil (cálice alto prata/ouro com alças em asa S-curvas + faixa azul/ouro)
    'Copa': (id) => {
      const G = `url(#${id}g)`, S = `url(#${id}s)`, B = `url(#${id}b)`;
      return `
        <!-- Alças em asa S-curvas icônicas da Copa do Brasil -->
        <path d="M42 20c-16-6-24 10-18 26 4 10 13 14 22 14M78 20c16-6 24 10 18 26-4 10-13 14-22 14" fill="none" stroke="${G}" stroke-width="4.4" stroke-linecap="round"/>
        <path d="M42 20c-16-6-24 10-18 26" fill="none" stroke="#fff6c7" stroke-width="1.2" opacity=".7"/>
        <!-- Cálice alto espelhado -->
        <path d="M41 14h38c0 22-6 38-19 44-13-6-19-22-19-44z" fill="${S}" stroke="#64748b" stroke-width="1"/>
        <rect x="39" y="12" width="42" height="4.5" rx="2" fill="${G}" stroke="#7c4d08" stroke-width=".7"/>
        <path d="M46 25h28" stroke="#eab308" stroke-width="2.2"/>
        <!-- Haste + base em degraus -->
        <path d="M55 58h10l3 20H52z" fill="${S}" stroke="#64748b" stroke-width=".8"/>
        <ellipse cx="60" cy="79" rx="17" ry="4" fill="${G}" stroke="#7c4d08" stroke-width=".8"/>
        <rect x="38" y="83" width="44" height="6" fill="#1d4ed8"/>
        <rect x="38" y="89" width="44" height="3.5" fill="${G}"/>
        <path d="M33 92.5h54l4 18H29z" fill="${B}" stroke="#475569" stroke-width=".9"/>
        <rect x="45" y="98" width="30" height="7" rx="1.2" fill="${G}"/>`;
    },

    // 7. Campeonato Brasileiro Série B (taça prata elegante + faixa verde + base escura)
    'Série B': (id) => {
      const S = `url(#${id}s)`, B = `url(#${id}b)`;
      return `
        <path d="M39 16h42c0 20-7 34-21 38-14-4-21-18-21-38z" fill="${S}" stroke="#64748b" stroke-width="1"/>
        <path d="M39 22c-11 0-13 13-3 19 3 2 6 3 9 3M81 22c11 0 13 13 3 19-3 2-6 3-9 3" fill="none" stroke="${S}" stroke-width="3.8" stroke-linecap="round"/>
        <path d="M44 24h32" stroke="#ffffff" stroke-width="1.4" opacity=".8"/>
        <rect x="54" y="54" width="12" height="18" fill="${S}" stroke="#64748b" stroke-width=".8"/>
        <path d="M42 72h36l4 10H38z" fill="${S}" stroke="#64748b" stroke-width=".9"/>
        <rect x="35" y="82" width="50" height="8" fill="#15803d"/>
        <rect x="31" y="90" width="58" height="20" rx="2.5" fill="${B}" stroke="#475569" stroke-width=".9"/>
        <rect x="45" y="97" width="30" height="6" rx="1.2" fill="${S}"/>`;
    },

    // 8. Campeonato Estadual (taça clássica prata & ouro com louros e base madeira)
    'Estadual': (id) => {
      const G = `url(#${id}g)`, S = `url(#${id}s)`, W = `url(#${id}w)`;
      return `
        <path d="M36 16h48v20c0 16-10 27-24 27S36 52 36 36z" fill="${S}" stroke="#64748b" stroke-width="1"/>
        <rect x="34" y="14" width="52" height="4.5" rx="2" fill="${G}" stroke="#7c4d08" stroke-width=".7"/>
        <path d="M36 22H22v8c0 11 8 18 16 18M84 22h14v8c0 11-8 18-16 18" fill="none" stroke="${G}" stroke-width="4.2" stroke-linecap="round"/>
        <circle cx="60" cy="36" r="8" fill="none" stroke="${G}" stroke-width="1.6" stroke-dasharray="3 2"/>
        <rect x="54" y="63" width="12" height="16" fill="${S}" stroke="#64748b" stroke-width=".8"/>
        <path d="M40 79h40l3 8H37z" fill="${G}" stroke="#7c4d08" stroke-width=".8"/>
        <rect x="32" y="87" width="56" height="22" rx="2.5" fill="${W}" stroke="#29160a" stroke-width="1"/>
        <rect x="44" y="94" width="32" height="8" rx="1.2" fill="${G}"/>`;
    },

    // 9. Supercopa do Brasil (estrela dourada no topo + asas modernas + coluna verde/ouro + base escura)
    'Recopa do Brasil': (id) => {
      const G = `url(#${id}g)`, S = `url(#${id}s)`, B = `url(#${id}b)`;
      return `
        <path d="M60 6l3.8 8 8.8 1.1-6.5 6 1.7 8.7L60 25.5l-7.8 4.3 1.7-8.7-6.5-6 8.8-1.1z" fill="${G}" stroke="#7c4d08" stroke-width=".9"/>
        <!-- Asas laterais estilizadas -->
        <path d="M38 33c-12 4-16 17-8 27 5 6 12 9 19 10M82 33c12 4 16 17 8 27-5 6-12 9-19 10" fill="none" stroke="${G}" stroke-width="4" stroke-linecap="round"/>
        <path d="M40 32h40c-1 18-8 31-20 34-12-3-19-16-20-34z" fill="${G}" stroke="#7c4d08" stroke-width="1"/>
        <path d="M47 40h26l-3 18H50z" fill="${S}" opacity=".85"/>
        <rect x="54" y="66" width="12" height="13" fill="${G}" stroke="#7c4d08" stroke-width=".8"/>
        <rect x="42" y="79" width="36" height="5" fill="#16a34a"/>
        <rect x="36" y="84" width="48" height="25" rx="2.5" fill="${B}" stroke="#475569" stroke-width=".9"/>
        <rect x="46" y="92" width="28" height="8" rx="1.2" fill="${G}"/>`;
    }
  };

  window.TROFEU_COMP = function (k, ganho, s = 72) {
    const id = 'tqr' + (seq++);
    const forma = FORMAS[k] || FORMAS.Estadual;
    return `<svg class="tq ${ganho ? 'tq-ouro' : 'tq-cinza'}" width="${s}" height="${s}" viewBox="0 0 120 120" aria-hidden="true">
      ${defsBase(id)}
      ${forma(id)}
    </svg>`;
  };

  const css = document.createElement('style');
  css.id = 'trofeus-css';
  css.textContent = `
  .trofeu .tq{display:block;margin:0 auto 8px;width:108px !important;height:108px !important;transition:transform .2s ease}
  .trofeu:hover .tq{transform:translateY(-2px) scale(1.03)}
  .trofeu .tq-ouro{filter:drop-shadow(0 8px 14px rgba(180,120,10,.45))}
  .trofeu .tq-cinza{filter:grayscale(92%) brightness(1.06) opacity(.52)}
  .trofeu:not(.vazio-t){background:linear-gradient(180deg,#fffbea,#fff 72%) !important;border:1.5px solid #facc15 !important;box-shadow:0 12px 26px -14px rgba(202,138,4,.58) !important}
  .trofeu:not(.vazio-t) strong{color:#a16207 !important}
  `;
  document.head.appendChild(css);
})();
