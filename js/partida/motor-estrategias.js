/* =====================================================================
   FootVR · v7.0 · MOTOR COMBINATÓRIO DE ESTRATÉGIAS (7 EIXOS TÁTICOS)
   ---------------------------------------------------------------------
   Substitui a tabela fixa simples por uma engine emergente onde TODAS
   as combinações de Formação + Estilo + Linha + Mentalidade + Marcação
   + Perfil real dos jogadores + Energia + Moral interagem entre si:
   1. Superioridade numérica no meio-campo
   2. Amplitude & corredores laterais vs funil central
   3. Sobrecarga na área (atacantes vs zagueiros/volantes)
   4. Espaço nas costas (profundidade rival × velocidade real do ataque)
   5. Coerência Elenco × Estratégia (passe, drible, físico, energia, foco)
   6. Duelo de Marcação (zona vs individual) & Bloco com 1 a menos
   7. Diagnóstico Tático ao Vivo no Comando Técnico & Intervalo
   ===================================================================== */
(function () {
  'use strict';

  function mediaArr(arr, fb) {
    return arr.length ? arr.reduce((a, b) => a + b, 0) / arr.length : fb;
  }
  function clampN(v, a, b) {
    return Math.max(a, Math.min(b, v));
  }

  function perfilLado(pt, k) {
    const L = pt && pt.lados ? pt.lados[k] : null;
    const t = L && S && S.teams ? S.teams[L.tid] : null;
    if (!L || !t) return null;
    const tac = L.tac || { estilo: 'equilibrado', linha: 'media', ment: 'equilibrada', marc: 'zona' };
    const jogs = [];
    let nZag = 0, nLat = 0, nVol = 0, nMei = 0, nAtq = 0, nLargos = 0;
    const ritFrente = [], pasMeio = [], driMeio = [], defTras = [], fisArea = [], enTodos = [], morTodos = [];

    (L.campo || []).forEach((id, i) => {
      if (!id) return;
      const p = typeof jog === 'function' ? jog(t, id) : (t.players || []).find(x => String(x.id) === String(id));
      const s = L.slots && L.slots[i];
      if (!p || !s) return;
      jogs.push({ p, s });
      const at = p.at || {};
      const en = L.en && L.en[id] != null ? L.en[id] : (p.energy || 85);
      enTodos.push(en);
      morTodos.push(p.morale != null ? p.morale : 70);

      if (s.pos === 'ZAG') { nZag++; defTras.push(at.def || p.ovr); }
      else if (s.pos === 'LAT') { nLat++; defTras.push(at.def || p.ovr); if (s.w || tac.ment === 'ofensiva') nLargos++; }
      else if (s.pos === 'VOL') { nVol++; pasMeio.push(at.pas || p.ovr); defTras.push(at.def || p.ovr); }
      else if (s.pos === 'MEI') {
        nMei++;
        pasMeio.push(at.pas || p.ovr);
        driMeio.push(at.dri || p.ovr);
        if (s.w) { nLargos++; ritFrente.push(at.rit || p.ovr); }
      } else if (s.pos === 'ATA') {
        nAtq++;
        ritFrente.push(at.rit || p.ovr);
        fisArea.push(at.fis || p.ovr);
        if (s.w) nLargos++;
      }
    });

    const nMeio = nVol + nMei;
    const nDefTotal = nZag + nLat + (nVol > 0 ? 0.5 : 0);
    const focoAtivo = !!(L.fala && L.fala.ate >= (pt.min || 0) && L.fala.tipo === 'foco');

    return {
      L, t, tac, n: jogs.length,
      nZag, nLat, nVol, nMei, nMeio, nAtq, nLargos, nDefTotal, focoAtivo,
      ritFrente: mediaArr(ritFrente, 68),
      pasMeio: mediaArr(pasMeio, 68),
      driMeio: mediaArr(driMeio, 68),
      defTras: mediaArr(defTras, 68),
      fisArea: mediaArr(fisArea, 68),
      enMed: mediaArr(enTodos, 80),
      morMed: mediaArr(morTodos, 70)
    };
  }

  function avaliarEstrategia(pt, k, R) {
    const o = k === 'h' ? 'a' : 'h';
    const A = perfilLado(pt, k);
    const B = perfilLado(pt, o);
    if (!A || !B) return { score: 0, motivos: [] };

    let score = 0;
    const motivos = [];
    const e1 = A.tac.estilo || 'equilibrado';
    const e2 = B.tac.estilo || 'equilibrado';

    // 0. Base do duelo de estilos (inclui os 5 novos estilos: tiki_taka, gegenpress, vertical, funil, catenaccio)
    const mapBase = { tiki_taka: 'posse', gegenpress: 'pressao', vertical: 'contra', funil: 'posse', catenaccio: 'retranca' };
    const b1 = mapBase[e1] || e1, b2 = mapBase[e2] || e2;
    if (typeof MATCHUP !== 'undefined' && MATCHUP[b1] && MATCHUP[b1][b2]) {
      score += MATCHUP[b1][b2] * 0.55;
    }

    // Efeitos específicos dos novos estilos + novas instruções (saída, amplitude, ritmo)
    if (e1 === 'funil' && (B.tac.amplitude === 'aberta' || B.nLargos >= 3)) {
      score += 0.16;
      motivos.push({ tipo: 'ok', txt: 'Funil central pune rival aberto demais nos flancos' });
    }
    if (A.tac.amplitude === 'aberta' && (B.tac.amplitude === 'fechada' || e2 === 'funil' || B.nLargos <= 1)) {
      score += 0.15;
      motivos.push({ tipo: 'ok', txt: 'Amplitude máxima abre espaços nas laterais' });
    }
    if (A.tac.saida === 'direta' && (e2 === 'pressao' || e2 === 'gegenpress')) {
      score += 0.16;
      motivos.push({ tipo: 'ok', txt: 'Ligação direta anula a pressão alta adversária' });
    } else if (A.tac.saida === 'curta' && (e2 === 'pressao' || e2 === 'gegenpress') && A.pasMeio < 72) {
      score -= 0.15;
      motivos.push({ tipo: 'bad', txt: 'Saída curta arriscada contra pressão alta rival' });
    }
    if (e1 === 'gegenpress') {
      if (A.enMed >= 68) {
        score += 0.2;
        motivos.push({ tipo: 'ok', txt: `Gegenpressing sufocante com energia alta (${Math.round(A.enMed)}%)` });
      } else if (A.enMed < 58) {
        score -= 0.26;
        motivos.push({ tipo: 'bad', txt: `Gegenpressing sem fôlego (${Math.round(A.enMed)}%) deixa espaços atrás` });
      }
    }
    if (e1 === 'catenaccio' && (A.tac.linha === 'baixa' || A.n < B.n)) {
      score += 0.16;
      motivos.push({ tipo: 'ok', txt: 'Catenaccio ultrabaixo fecha os espaços na área' });
    }
    if (e1 === 'tiki_taka' && (A.pasMeio + A.driMeio) / 2 >= 75) {
      score += 0.16;
      motivos.push({ tipo: 'ok', txt: 'Tiki-Taka envolvente com meio-campo técnico' });
    }
    if (e1 === 'vertical' && A.ritFrente >= 76 && (B.tac.linha === 'alta' || B.tac.ment === 'ofensiva')) {
      score += 0.22;
      motivos.push({ tipo: 'ok', txt: `Transição vertical (ritmo ${Math.round(A.ritFrente)}) destrói linha alta` });
    }

    // 1. EIXO: Superioridade numérica no meio-campo
    const difMeio = A.nMeio - B.nMeio;
    if (difMeio >= 1) {
      const peso = (e1 === 'posse' || e1 === 'pressao' || e1 === 'equilibrado') ? 0.16 : 0.10;
      score += Math.min(2, difMeio) * peso;
      motivos.push({ tipo: 'ok', txt: `Superioridade no meio-campo (${A.nMeio} × ${B.nMeio})` });
    } else if (difMeio <= -2) {
      score -= 0.14;
      motivos.push({ tipo: 'bad', txt: `Em desvantagem numérica no meio (${A.nMeio} × ${B.nMeio})` });
    }

    // 2. EIXO: Amplitude & Flancos vs Funil Central
    if (A.nLargos >= 3 && B.nLargos <= 1 && B.nZag <= 2) {
      score += (e1 === 'pontas' ? 0.24 : 0.14);
      motivos.push({ tipo: 'ok', txt: `Amplitude pelos flancos pune formação estreita rival` });
    } else if (e1 === 'pontas' && A.nLargos <= 1) {
      score -= 0.16;
      motivos.push({ tipo: 'bad', txt: `Jogo pelas pontas sem pontas/alas abertos suficientes` });
    } else if (e2 === 'pontas' && A.nZag >= 3 && A.nLat >= 2) {
      score += 0.16;
      motivos.push({ tipo: 'ok', txt: `Linha de 5 neutraliza cruzamentos rivais` });
    }

    // 3. EIXO: Sobrecarga na área (atacantes vs zagueiros)
    if (A.nAtq >= 2 && B.nZag <= 2 && B.nVol === 0) {
      score += 0.18;
      motivos.push({ tipo: 'ok', txt: `Dupla/trio de ataque sobrecarrega os ${B.nZag} zagueiros sem volante` });
    } else if (B.nAtq >= 2 && A.nZag >= 3) {
      score += 0.12;
      motivos.push({ tipo: 'ok', txt: `Trio de zagueiros encaixa sobre os atacantes rivais` });
    }

    // 4. EIXO: Profundidade & Espaço nas costas (Linha × Mentalidade × Velocidade real)
    const expRival = (B.tac.linha === 'alta' ? 1 : B.tac.linha === 'media' ? 0.35 : 0) + (B.tac.ment === 'ofensiva' ? 0.6 : 0) + (e2 === 'pressao' ? 0.5 : 0);
    if (expRival >= 1.1 && (e1 === 'contra' || e1 === 'longa' || e1 === 'pontas')) {
      const fVel = clampN((A.ritFrente - 64) / 22, -0.35, 1.15);
      if (fVel > 0.2) {
        score += 0.22 * fVel;
        motivos.push({ tipo: 'ok', txt: `Ataque veloz (ritmo ${Math.round(A.ritFrente)}) castiga espaço nas costas da linha alta` });
      } else {
        score -= 0.1;
        motivos.push({ tipo: 'bad', txt: `Contra-ataque perde força com ataque lento (ritmo ${Math.round(A.ritFrente)})` });
      }
    }

    // Retranca + Linha Baixa: sem escape sofre pressão; com foco + contra-ataque vira armadilha!
    if (e1 === 'retranca' && A.tac.linha === 'baixa') {
      if (A.morMed >= 72 || A.focoAtivo) {
        score += 0.12;
        motivos.push({ tipo: 'ok', txt: `Bloco baixo concentrado (moral ${Math.round(A.morMed)}%) segura a pressão` });
      } else {
        score -= 0.14;
        motivos.push({ tipo: 'bad', txt: `Retranca baixa com time desconcentrado cede muita pressão` });
      }
      if (A.tac.ment === 'defensiva' && A.ritFrente < 72 && B.nAtq >= 2) {
        score -= 0.12;
        motivos.push({ tipo: 'bad', txt: `Time muito recuado sem escape de velocidade — risco de sufoco` });
      }
    }

    // 5. EIXO: Coerência Elenco × Estratégia (Atributos reais & Energia)
    if (e1 === 'posse') {
      const tec = (A.pasMeio + A.driMeio) / 2;
      if (tec >= 74) {
        score += 0.15;
        motivos.push({ tipo: 'ok', txt: `Meio-campo técnico (passe/drible ${Math.round(tec)}) sustenta a posse` });
      } else if (tec < 65) {
        score -= 0.14;
        motivos.push({ tipo: 'bad', txt: `Meio-campo limitado (passe ${Math.round(A.pasMeio)}) sofre para trocar passes` });
      }
    }
    if (e1 === 'pressao') {
      if (A.enMed >= 70) {
        score += 0.15;
        motivos.push({ tipo: 'ok', txt: `Fôlego alto (${Math.round(A.enMed)}%) mantém pressão sufocante` });
      } else if (A.enMed < 58) {
        score -= 0.24;
        motivos.push({ tipo: 'bad', txt: `Time cansado (${Math.round(A.enMed)}%) abre buracos tentando pressionar alto` });
      }
    }
    if (e1 === 'pontas' && A.fisArea >= 74) {
      score += 0.1;
      motivos.push({ tipo: 'ok', txt: `Presença física na área (${Math.round(A.fisArea)}) potencializa cruzamentos` });
    }

    // 6. EIXO: Marcação (Zona vs Individual)
    if (A.tac.marc === 'individual') {
      if (e2 === 'pontas') {
        score += 0.12;
        motivos.push({ tipo: 'ok', txt: `Marcação individual encaixada neutraliza pontas rivais` });
      } else if (e2 === 'posse') {
        score -= 0.12;
        motivos.push({ tipo: 'bad', txt: `Tabelas da posse rival quebram a marcação individual` });
      }
    }

    // 7. EIXO: Desvantagem numérica (expulsão) — fechar a casinha funciona!
    if (A.n < B.n) {
      if (e1 === 'retranca' || (A.tac.linha === 'baixa' && A.tac.ment === 'defensiva')) {
        score += 0.18;
        motivos.push({ tipo: 'ok', txt: `Com 1 a menos, bloco compacto segura a desvantagem` });
      } else if (A.tac.linha === 'alta' || A.tac.ment === 'ofensiva') {
        score -= 0.22;
        motivos.push({ tipo: 'bad', txt: `Exposto demais com 1 jogador a menos em campo!` });
      }
    }

    // Amortecedor realista pelo gap de OVR (diferença extrema respeita hierarquia; parecidos = tática decide!)
    const teto = (typeof MOTOR !== 'undefined' && MOTOR.TETO_TAT) ? Math.max(MOTOR.TETO_TAT, 0.26) : 0.26;
    const amort = (typeof MOTOR !== 'undefined' && MOTOR.AMORT) ? MOTOR.AMORT : 18;
    const gap = (R && R[k] && R[o] && typeof geralR === 'function') ? Math.abs(geralR(R[k]) - geralR(R[o])) : 0;
    const fatorGap = gap > 22 ? 0.35 : 1 / (1 + gap / (amort * 1.15));
    const finalScore = clampN(score * teto * fatorGap, -teto, teto);

    return { score: finalScore, motivos: motivos.slice(0, 4) };
  }

  // Substitui vantTatica global mantendo 100% de compatibilidade com dominioX e fatorChance
  window.vantTatica = function (pt, k, R) {
    try {
      return avaliarEstrategia(pt, k, R).score;
    } catch (e) {
      return 0;
    }
  };
  try { vantTatica = window.vantTatica; } catch (e) {}

  // Injeta o Diagnóstico Tático Combinatório ao vivo dentro de #analise (Comando Técnico & Intervalo)
  if (typeof analiseHtml === 'function') {
    const _ah = analiseHtml;
    window.analiseHtml = analiseHtml = function () {
      let html = _ah.apply(this, arguments);
      try {
        if (typeof live !== 'undefined' && live && live.meu) {
          const ev = avaliarEstrategia(live.meu, live.k, live.meu._R);
          if (ev && ev.motivos && ev.motivos.length) {
            const pct = Math.round(ev.score * 100);
            const cor = pct >= 4 ? '#15803d' : pct <= -4 ? '#dc2626' : '#334155';
            const sinal = pct > 0 ? '+' : '';
            const bloco = `<div class="fv-strat-box">
              <div class="fv-strat-hd"><span>🧠 Duelo Estratégico em Campo</span><b style="color:${cor}">${sinal}${pct}% impacto tático</b></div>
              <div class="fv-strat-list">${ev.motivos.map(m => `<span class="fv-strat-p ${m.tipo}">${m.tipo === 'ok' ? '✅' : '⚠️'} ${m.txt}</span>`).join('')}</div>
            </div>`;
            html = bloco + html;
          }
        }
      } catch (e) {}
      return html;
    };
  }

  const css = document.createElement('style');
  css.textContent = `
    .fv-strat-box{background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:10px 12px;margin-bottom:10px;font-family:var(--fonte,Inter,sans-serif)}
    .fv-strat-hd{display:flex;justify-content:space-between;align-items:center;font-size:.76rem;font-weight:900;color:#0f172a;text-transform:uppercase;letter-spacing:.04em;margin-bottom:6px}
    .fv-strat-list{display:flex;flex-wrap:wrap;gap:5px}
    .fv-strat-p{font-size:.73rem;font-weight:700;padding:3px 9px;border-radius:999px;line-height:1.35}
    .fv-strat-p.ok{background:#dcfce7;color:#166534;border:1px solid #bbf7d0}
    .fv-strat-p.bad{background:#fee2e2;color:#991b1b;border:1px solid #fecaca}
  `;
  document.head.appendChild(css);

  window.FOOTVR_ESTRATEGIAS = { avaliar: avaliarEstrategia, perfil: perfilLado };
})();
