/* =====================================================================
   FootVR · v3.56 · ACRÉSCIMOS REALISTAS
   O tempo extra agora depende do que aconteceu em cada tempo:
   trocas (~30 s cada), atendimentos médicos (~1 min), gols (comemoração), cartões,
   revisão do VAR (às vezes), cera de quem vence em jogo apertado e as paradas
   que você faz para dar instruções. A placa do quarto árbitro explica o motivo.
   Vale nos dois visuais.
   ===================================================================== */
(function(){
  'use strict';
  if (typeof calcAcr !== 'function' || typeof iniciarAcr !== 'function') return;
  const r = (a, b) => a + Math.random() * (b - a);

  function motivos(pt, f){
    const noTempo = l => typeof l.min === 'number' && (f === 1 ? l.min <= 45 : l.min > 45);
    const ev = (pt.lances || []).filter(noTempo);
    const gols = ev.filter(l => l.tipo === 'gol').length;
    const cart = ev.filter(l => l.tipo === 'cartao' || l.tipo === 'vermelho').length;
    const subsTot = 10 - ((pt.lados && pt.lados.h && pt.lados.h.subs) || 0) - ((pt.lados && pt.lados.a && pt.lados.a.subs) || 0);
    const subs = f === 2 ? Math.max(0, subsTot - (pt.subsAte45 || 0)) : subsTot;
    const lesTot = pt.lesionados ? pt.lesionados.size : 0;
    const les = f === 2 ? Math.max(0, lesTot - (pt.lesAte45 || 0)) : lesTot;
    const pausas = (pt.pausasCmd && pt.pausasCmd[f]) || 0;
    const gh = (pt.gols || []).filter(g => g.t === 'h').length, ga = (pt.gols || []).filter(g => g.t === 'a').length;
    const apertado = f === 2 && Math.abs(gh - ga) <= 1 && gh !== ga;
    if (pt._varSort == null) pt._varSort = {};
    if (pt._varSort[f] == null) pt._varSort[f] = Math.random() < (gols ? .45 : .2);
    const var_ = false;   // v4.29: sem VAR, sem revisão nos acréscimos
    let s = (f === 1 ? r(30, 110) : r(60, 130));          // base em segundos
    s += subs * 25 + les * r(45, 70) + gols * r(25, 40) + cart * 10 + pausas * 20;
    if (var_) s += r(50, 100);
    if (apertado) s += r(20, 70);
    const min = Math.max(f === 1 ? 1 : 2, Math.min(f === 1 ? 6 : 10, Math.round(s / 60)));
    const lista = [];
    if (subs) lista.push(`${subs} substituiç${subs > 1 ? 'ões' : 'ão'}`);
    if (les) lista.push(`${les} atendimento${les > 1 ? 's' : ''} médico${les > 1 ? 's' : ''}`);
    if (gols) lista.push(`${gols} gol${gols > 1 ? 's' : ''}`);
    if (var_) lista.push('revisão do VAR');
    if (cart >= 3) lista.push(`${cart} cartões`);
    if (apertado) lista.push('cera');
    if (pausas) lista.push('paradas técnicas');
    return { min, lista };
  }
  calcAcr = function(pt, f){ try { const m = motivos(pt, f); pt['acrMotivos' + f] = m.lista; return m.min; } catch (e) { return f === 1 ? 2 : 4; } };

  const _ini = iniciarAcr;
  iniciarAcr = function(pt, f){
    const r0 = _ini.apply(this, arguments);
    try {
      const lista = pt['acrMotivos' + f] || [];
      if (lista.length) {
        const l = [...pt.lances].reverse().find(x => /quarto árbitro levanta a placa/i.test(x.txt || x.texto || ''));
        const k = l ? (l.txt != null ? 'txt' : 'texto') : null;
        if (l && k) l[k] = l[k].replace(/de acréscimo\.?$/, `de acréscimo (${lista.join(', ')}).`);
      }
      // guarda o que já aconteceu até o intervalo, para o 2º tempo contar só o dele
      if (f === 1) { pt.subsAte45 = 10 - pt.lados.h.subs - pt.lados.a.subs; pt.lesAte45 = pt.lesionados ? pt.lesionados.size : 0; }
    } catch (e) {}
    return r0;
  };
  // paradas que você faz no meio do jogo (Comando Técnico) contam um pouco
  document.addEventListener('click', ev => {
    const b = ev.target.closest && ev.target.closest('[data-acao="comando"]'); if (!b) return;
    try { const pt = live && live.meu; if (!pt || live.fim || live.intervalo) return;
      const f = pt.min > 45 ? 2 : 1; pt.pausasCmd = pt.pausasCmd || {}; pt.pausasCmd[f] = (pt.pausasCmd[f] || 0) + 1; } catch (e) {}
  }, true);
})();
