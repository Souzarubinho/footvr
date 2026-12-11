/* =====================================================================
   FootVR · v4.8 · MORAL DENTRO DO JOGO
   - A moral pesa mais no rendimento (fMoral em app.js): feliz +6%, incomodado −6%, abaixo de 30 −12%.
   - Nota ao vivo: jogador com moral baixa tende a ir pior (−0,2 abaixo de 45, −0,45 abaixo de 30);
     muito feliz ganha um pouco (+0,1).
   - Comentarista: durante a partida, quem está com a moral baixa "aparece" na narração, com o motivo
     (perdeu espaço, promessa quebrada, cabeça na Europa, fim de contrato, vive má fase).
     Quem está muito feliz também é elogiado de vez em quando.
   - Auxiliar: avisa quando um titular seu está mal pela moral e sugere encorajar no intervalo ou substituir.
   - Na tela da partida, cada jogador da lista "Energia em campo" mostra o humor (😃 🙂 😐 😠).
   ===================================================================== */
(function(){
  'use strict';
  const nomeCurto = n => String(n || '').split(' ').slice(-1)[0];
  window.humorEmoji = p => { const m = p.morale ?? 60; const e = m >= 80 ? '😃' : m >= 55 ? '🙂' : m >= 35 ? '😐' : '😠'; return ` <span title="Moral ${m}" style="font-size:.85em">${e}</span>`; };

  function motivo(p){
    const nome = p.name;
    if ((p.bancoCont || 0) >= 3) return `não está feliz desde que perdeu espaço no time`;
    if ((S.inbox || []).some(x => x.pid === p.id && /se sente enganado/.test(x.titulo || ''))) return `ainda não engoliu a promessa que não foi cumprida`;
    if (p.sonho) return `parece estar com a cabeça na Europa`;
    if ((p.anos || 2) <= 1 && p.emp === undefined) return `está no último ano de contrato e o futuro dele é uma incógnita`;
    if (p.aVenda) return `sabe que está na lista de venda`;
    const n = (p.notas || []).slice(-3).map(Number); if (n.length >= 2 && n.reduce((a, b) => a + b, 0) / n.length < 6.2) return `vive uma fase ruim e a confiança sumiu`;
    return `anda insatisfeito no clube`;
  }
  const FRASES_MAL = [
    (n, m) => `🎙 Comentarista: "${n} parece desligado hoje. Ele ${m}."`,
    (n, m) => `🎙 Comentarista: "Que jogo apagado do ${n}… Dizem que ele ${m}."`,
    (n, m) => `🎙 Comentarista: "${n} erra o que normalmente acerta. Não é segredo que ele ${m}."`,
  ];
  const FRASES_BEM = [
    n => `🎙 Comentarista: "${n} está voando! Dá para ver a confiança em cada lance."`,
    n => `🎙 Comentarista: "Que fase do ${n}, joga leve, sorrindo."`,
  ];

  if (typeof minuto === 'function') {
    const _min = minuto;
    minuto = function(pt){
      const r = _min.apply(this, arguments);
      try {
        if (!pt || !pt.lados || pt.min < 8 || pt.min > 86 || (pt.h !== S.user && pt.a !== S.user)) return r;
        const k = pt.h === S.user ? 'h' : 'a', L = pt.lados[k], t = S.teams[L.tid];
        pt._mor = pt._mor || { ditos: {}, n: 0, aux: false };
        if (pt._mor.n >= 3 || (pt._mor.ult != null && pt.min - pt._mor.ult < 10)) return r;   // no máximo 3 por jogo, com 10 minutos entre eles
        const campo = (L.campo || []).filter(Boolean).map(id => typeof jog === 'function' ? jog(t, id) : null).filter(Boolean);
        const mal = campo.filter(p => (p.morale ?? 60) < 35 && !pt._mor.ditos[p.id]);
        const bem = campo.filter(p => (p.morale ?? 60) >= 92 && !pt._mor.ditos[p.id]);
        if (mal.length && Math.random() < .05) {
          const p = mal[(Math.random() * mal.length) | 0]; pt._mor.ditos[p.id] = 1; pt._mor.n++; pt._mor.ult = pt.min;
          pt.lances.push({ min: pt.min, tipo: 'info', txt: FRASES_MAL[(Math.random() * FRASES_MAL.length) | 0](p.name, motivo(p)) });
          if (!pt._mor.aux && pt.min < 70) {
            pt._mor.aux = true;
            pt.lances.push({ min: pt.min, tipo: 'tatica', txt: `🧢 Seu auxiliar: "Professor, o ${nomeCurto(p.name)} está mal (moral ${p.morale}). Dá para encorajar no intervalo ou trocar agora."` });
          }
        } else if (bem.length && Math.random() < .02) {
          const p = bem[(Math.random() * bem.length) | 0]; pt._mor.ditos[p.id] = 1; pt._mor.n++; pt._mor.ult = pt.min;
          pt.lances.push({ min: pt.min, tipo: 'info', txt: FRASES_BEM[(Math.random() * FRASES_BEM.length) | 0](p.name) });
        }
      } catch (e) {}
      return r;
    };
  }

  if (typeof notaLiveDe === 'function') {
    const _n = notaLiveDe;
    notaLiveDe = function(pt, k, id){
      let n = _n.apply(this, arguments);
      try {
        if (!pt || (pt.min || 0) < 10 || typeof n !== 'number') return n;
        const t = S.teams[pt.lados[k].tid], p = typeof jog === 'function' ? jog(t, id) : null; if (!p) return n;
        const m = p.morale ?? 60, aj = m < 30 ? -.45 : m < 45 ? -.2 : m >= 85 ? .1 : 0;
        n = Math.round(Math.max(3, Math.min(10, n + aj)) * 10) / 10;
      } catch (e) {}
      return n;
    };
  }
})();
