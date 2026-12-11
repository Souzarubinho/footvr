/* FootVR v3.81 — Comando Técnico & Intervalo: estatísticas da partida, gols e cartões
   Bloco no topo da coluna da direita da janela do intervalo (vale nos dois visuais). */
(function () {
  'use strict';
  if (typeof renderModal !== 'function') return;
  const H = s => (typeof esc === 'function' ? esc(String(s == null ? '' : s)) : String(s == null ? '' : s));
  const nomeDe = (pt, lado, pid) => {
    const t = S.teams[pt.lados[lado].tid]; const p = t && pid != null ? (t.players || []).find(x => String(x.id) === String(pid)) : null;
    return p ? p.name : '';
  };
  function bloco(pt) {
    const th = S.teams[pt.lados.h.tid], ta = S.teams[pt.lados.a.tid];
    const sh = (pt.st && pt.st.h) || {}, sa = (pt.st && pt.st.a) || {};
    const pTot = (sh.posse || 0) + (sa.posse || 0), ph = pTot ? Math.round((sh.posse || 0) / pTot * 100) : 50;
    const claro = c => { const m = String(c || '').replace('#', ''); if (m.length < 6) return false; const r = parseInt(m.slice(0, 2), 16), g = parseInt(m.slice(2, 4), 16), b = parseInt(m.slice(4, 6), 16); return (r * .3 + g * .59 + b * .11) > 200; };
    const cor = t => !t ? '#64748B' : !claro(t.c1) ? t.c1 : (t.c2 && !claro(t.c2) ? t.c2 : '#334155');
    const c1 = cor(th), c2 = cor(ta);
    const linha = (rot, a, b, fmt) => {
      const tot = (a || 0) + (b || 0), pa = tot ? (a || 0) / tot * 100 : 50;
      const f = fmt || (v => Math.round(v || 0));
      return `<div class="ivs-l"><b>${f(a)}</b><div class="ivs-bar"><i style="width:${pa}%;background:${c1}"></i><i style="width:${100 - pa}%;background:${c2}"></i></div><b>${f(b)}</b><span>${rot}</span></div>`;
    };
    const gols = (pt.gols || []).slice().sort((x, y) => x.min - y.min);
    const golTxt = g => { const n = nomeDe(pt, g.t, g.pid) || 'Gol'; const a = g.ast ? nomeDe(pt, g.t, g.ast) : '';
      return `<div class="ivs-g ${g.t}"><em>${g.min}'</em>⚽ <b>${H(n)}</b>${g.contra ? ' (contra)' : ''}${a ? `<small>assist. ${H(a)}</small>` : ''}</div>`; };
    const cartoes = (pt.lances || []).filter(l => l.tipo === 'cartao' || /vermelho/i.test(l.tipo || '')).map(l => {
      const verm = /vermelh|expuls/i.test(l.txt || ''); const m = (l.txt || '').match(/para ([^(]+?) \(/);
      return `<span class="ivs-c">${verm ? '🟥' : '🟨'} ${l.min}' ${H(m ? m[1].trim() : (l.txt || '').slice(0, 30))}</span>`;
    });
    return `<div id="ivs" class="ivs">
      <div class="ivs-hd"><b>📊 Estatísticas da partida</b><small>${pt.min || 0}' de jogo</small></div>
      <div class="ivs-gols"><div>${gols.filter(g => g.t === 'h').map(golTxt).join('') || `<p class="ivs-v">${H(th ? th.short || th.name : '')}: sem gols</p>`}</div>
        <div>${gols.filter(g => g.t === 'a').map(golTxt).join('') || `<p class="ivs-v">${H(ta ? ta.short || ta.name : '')}: sem gols</p>`}</div></div>
      <div class="ivs-times"><span style="color:${c1}">${H(th ? th.short || th.name : '')}</span><span style="color:${c2}">${H(ta ? ta.short || ta.name : '')}</span></div>
      ${linha('Posse de bola', ph, 100 - ph, v => Math.round(v) + '%')}
      ${linha('Finalizações', sh.fin, sa.fin)}
      ${linha('No alvo', sh.alvo, sa.alvo)}
      ${linha('Gols esperados (xG)', sh.xg, sa.xg, v => (v || 0).toFixed(2))}
      ${linha('Escanteios', sh.esc, sa.esc)}
      ${linha('Defesas do goleiro', sh.defesas, sa.defesas)}
      ${linha('Desarmes', sh.desarmes, sa.desarmes)}
      ${cartoes.length ? `<div class="ivs-cs">${cartoes.join('')}</div>` : ''}
    </div>`;
  }
  function injetar() {
    try {
      if (!ui.comando || typeof live === 'undefined' || !live || !live.meu) return;
      const col = document.querySelector('.modal-box.cmd .cmd-grid2 > :nth-child(2)'); if (!col) return;
      const velho = document.getElementById('ivs'); if (velho) velho.remove();
      col.insertAdjacentHTML('afterbegin', bloco(live.meu));
    } catch (e) {}
  }
  const _rm = renderModal;
  window.renderModal = renderModal = function () { const r = _rm.apply(this, arguments); injetar(); return r; };

  const css = document.createElement('style');
  css.textContent = `
  .ivs{background:#fff;border:1px solid #E5E7EB;border-radius:14px;padding:12px 14px;margin-bottom:14px;color:#0F172A}
  .ivs-hd{display:flex;justify-content:space-between;align-items:baseline;margin-bottom:8px}.ivs-hd b{font:900 14px sans-serif}.ivs-hd small{font:700 12px sans-serif;color:#475569}
  .ivs-gols{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:10px}
  .ivs-g{font-size:13px;padding:4px 0;border-bottom:1px dashed #E2E8F0}.ivs-g em{font-style:normal;font-weight:900;color:#475569;margin-right:4px}.ivs-g small{display:block;color:#475569;font-weight:600;font-size:11.5px;margin-left:30px}
  .ivs-gols>div:last-child{text-align:right}.ivs-gols>div:last-child small{margin-left:0}
  .ivs-v{font-size:12.5px;color:#64748B;font-weight:600;margin:2px 0}
  .ivs-times{display:flex;justify-content:space-between;font:900 12px sans-serif;margin:4px 0 2px}
  .ivs-l{display:grid;grid-template-columns:44px 1fr 44px;align-items:center;gap:8px;position:relative;padding:12px 0 2px}
  .ivs-l b{font:900 13px sans-serif;color:#0F172A}.ivs-l b:last-of-type{text-align:right}
  .ivs-l span{position:absolute;top:0;left:0;right:0;text-align:center;font:700 11.5px sans-serif;color:#475569}
  .ivs-bar{display:flex;height:7px;border-radius:9px;overflow:hidden;background:#E2E8F0;gap:2px}.ivs-bar i{display:block;height:100%}
  .ivs-cs{display:flex;flex-wrap:wrap;gap:6px;margin-top:10px}.ivs-c{background:#F8FAFC;border:1px solid #E2E8F0;border-radius:999px;padding:3px 9px;font:700 12px sans-serif;color:#334155}
  `;
  document.head.appendChild(css);
})();
