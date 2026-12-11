/* =====================================================================
   FootVR · v3.59 · MULTA RESCISÓRIA NA RENOVAÇÃO
   Ao renovar, você escolhe a multa como múltiplo do valor de mercado
   (3x, 5x, 8x). Ela acompanha a valorização do jogador a cada temporada,
   para clubes ricos não levarem o jogador barato. Em troca, multa mais alta
   faz o jogador pedir um salário um pouco maior. Vale nos dois visuais.
   ===================================================================== */
(function(){
  'use strict';
  if (typeof multaDe !== 'function' || typeof demanda !== 'function' || typeof assinar !== 'function') return;
  const din = v => (typeof dinheiro === 'function' ? dinheiro(v) : 'R$ ' + v);
  const OPC = [['', 'Automática'], ['3', '3x o valor'], ['5', '5x o valor'], ['8', '8x o valor (blindado)']];
  const PESO = { 3: 1.05, 5: 1.12, 8: 1.22 };

  // multa escolhida acompanha o valor de mercado
  const _md = multaDe;
  multaDe = function(p){
    if (p && p.multaMult) { p.multa = Math.round(valor(p) * p.multaMult / 100) * 100; p.multaTemp = S.temporada; return p.multa; }
    return _md.apply(this, arguments);
  };
  // multa mais alta: ele pede um pouco mais de salário
  const _dm = demanda;
  demanda = function(p, neg){
    const d = _dm.apply(this, arguments);
    const k = neg && neg.renov && neg.form ? PESO[+neg.form.multaMult] : 0;
    return k ? Math.round(d * k) : d;
  };
  const _as = assinar;
  assinar = function(neg, p){
    const r = _as.apply(this, arguments);
    try { if (neg && neg.renov && neg.form && +neg.form.multaMult) { p.multaMult = +neg.form.multaMult; p.multaTemp = null; multaDe(p); } } catch (e) {}
    return r;
  };

  // campo na tela de contrato da renovação
  function injetar(){
    try {
      const neg = ui.neg; if (!neg || !neg.renov || neg.etapa !== 'contrato' || neg.fechado) return;
      const papel = document.querySelector('[data-campo="papel"]'); if (!papel || document.querySelector('[data-campo="multaMult"]')) return;
      const p = (typeof pegarJogadorNeg === 'function' && pegarJogadorNeg(neg)) || jog(meu(), neg.pid); if (!p) return;
      const v = valor(p), atual = multaDe(p), sel = neg.form.multaMult || '';
      const nova = sel ? Math.round(v * +sel / 100) * 100 : atual;
      const lab = document.createElement('label');
      lab.innerHTML = `Multa rescisória<select data-campo="multaMult">${OPC.map(([k, n]) => `<option value="${k}" ${String(sel) === k ? 'selected' : ''}>${n}${k ? ' · ' + din(Math.round(v * +k / 100) * 100) : ' · ' + din(atual)}</option>`).join('')}</select>`;
      papel.closest('label').after(lab);
      const box = papel.closest('label').parentElement;
      const info = document.createElement('p'); info.className = 'resumo-neg mr-info';
      info.innerHTML = `🔒 Multa hoje: <b>${din(atual)}</b>${p.multaMult ? ` (${p.multaMult}x o valor)` : ''} · valor de mercado ${din(v)}. ${sel ? `Com a nova, fica <b>${din(nova)}</b> e sobe junto com o valor dele. Multa mais alta: ele pede uns ${Math.round((PESO[+sel] - 1) * 100)}% a mais de salário.` : 'Escolha 3x, 5x ou 8x para proteger o jogador de clubes ricos.'}`;
      box.after(info);
      lab.querySelector('select').addEventListener('change', () => setTimeout(() => { if (typeof renderModal === 'function') renderModal(); }, 0));
    } catch (e) {}
  }
  if (typeof renderModal === 'function') { const _rm = renderModal; renderModal = function(){ const r = _rm.apply(this, arguments); injetar(); return r; }; }
})();
