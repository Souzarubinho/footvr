/* FootVR v3.75 — valores e multas realistas para clubes sul-americanos (fora do Brasil, div 'S')
   Antes usavam a mesma curva dos clubes brasileiros: um titular de 20 anos do Independiente valia
   R$ 59 mi e tinha multa de R$ 250 mi. Agora o valor cai para ~45% e a multa automática é 2x–3x o
   valor (antes 3x–4,5x para jovens). Multa escolhida na renovação (multaMult) continua valendo. */
(function () {
  'use strict';
  if (typeof valor !== 'function' || typeof multaDe !== 'function') return;
  // v4.22: fator de valor por liga. As 5 grandes e o Brasil ficam como estão; o resto do mundo vale menos
  // (antes um MEI 72 do América do México valia R$ 40 mi e tinha multa de R$ 125 mi).
  const FATOR_LIGA = { S: .45, L: .45, LP: .7, NED: .7, E: .7, CH: .62, TR: .6, BEL: .6, SPL: .6, MLS: .55, MEX: .55,
    SCO: .5, GRE: .5, AUT: .5, DEN: .5, UKR: .5, SB: .5, LL2: .5, BL2: .5, L2: .45, LP2: .35 };
  let chave = '', cache = null;
  function fatorDe(p) {
    if (!p || typeof S === 'undefined' || !S || !S.teams) return 1;
    const ch = `${S.temporada}:${S.dia}:${(S.transf || []).length}:${S.teams.length}:${S.user}`;
    if (ch !== chave || !cache) {
      cache = new Map();
      S.teams.forEach(t => { const f = FATOR_LIGA[t.div]; if (f && t.id !== S.user) (t.players || []).forEach(q => cache.set(q.id, f)); });
      chave = ch;
    }
    return cache.get(p.id) || 1;
  }
  const ehSul = p => fatorDe(p) < 1;
  const arred = v => Math.max(50, v >= 10000 ? Math.round(v / 500) * 500 : v >= 1000 ? Math.round(v / 100) * 100 : Math.round(v / 10) * 10);

  const _valor = valor;
  window.valor = valor = function (p) {
    const v = _valor.apply(this, arguments);
    const f = fatorDe(p); return f < 1 ? arred(v * f) : v;
  };

  const _multa = multaDe;
  window.multaDe = multaDe = function (p) {
    if (p && !p.multaMult && ehSul(p)) {
      if (p.multaSul !== S.temporada + ':v422' || p.multaTemp !== S.temporada) {
        const k = 20 + Math.floor(Math.random() * 11); // 2,0x a 3,0x
        p.multa = Math.round(valor(p) * k / 10 / 100) * 100;
        p.multaTemp = S.temporada; p.multaSul = S.temporada + ':v422';
      }
      return p.multa;
    }
    return _multa.apply(this, arguments);
  };
  window.FOOTVR_EH_SUL = ehSul;
})();

