/* =====================================================================
   FootVR · v3.39 · ABAS NA TELA ANTES DO JOGO
   Logo abaixo do cabeçalho da partida aparece uma barra com abas
   (Escalação · Preleção · Confronto · Clima e gramado · Adversário) e o botão Rolar a Bola sempre visível.
   Cada aba mostra só a sua parte, sem precisar rolar a página. Só aparecem as abas que existem no jogo.
   ===================================================================== */
(function(){
  'use strict';
  const ABAS = [
    ['esc', '👕 Escalação'],
    ['conf', '⚔️ Confronto'],
    ['clima', '🌧️ Clima e gramado'],
    ['adv', '🔎 Adversário'],
  ];
  // pré-jogo do clube (tela 'prejogo') ou a relação da Seleção, que usa a mesma tela do clube
  function preJogoAtivo(){
    if (typeof tela === 'undefined') return false;
    if (tela === 'prejogo') return true;
    return tela === 'selecoes' && typeof window.selPreAtivo === 'function' && !!window.selPreAtivo();
  }
  function montar(){
    try {
      if (!preJogoAtivo()) return;
      const rolar = [...document.querySelectorAll('[data-acao="iniciar-partida-oficial"]')].find(b => b.closest('section.card')); if (!rolar) return;
      const barraFim = rolar.closest('section'); if (!barraFim) return;
      const raiz = barraFim.parentElement; if (!raiz || raiz.querySelector(':scope > .pj-abas')) return;
      const filhos = [...raiz.children];
      const cab = filhos[0], escal = filhos.find(x => x.querySelector && x.querySelectorAll(':scope > .pilha').length >= 1);
      const cards = [...raiz.querySelectorAll('.fv8-card')];
      const achar = re => cards.filter(c => re.test((c.querySelector('.fv8-head') || c).textContent || ''));
      const prel = achar(/Preleç/i), clima = achar(/Altitude|clima|gramado/i).filter(c => !prel.includes(c));
      prel.forEach(c => c.remove());
      const grupos = {
        esc: escal ? [escal] : [],
        conf: achar(/Clássico|Confronto|Histórico|Retrospecto/i).filter(c => !prel.includes(c) && !clima.includes(c)),
        clima,
        adv: [],
      };
      // aba Adversário: cópia da coluna do rival (só leitura)
      const pilhas = escal ? escal.querySelectorAll(':scope > .pilha') : [];
      if (pilhas.length > 1) { const cp = pilhas[1].cloneNode(true); cp.classList.add('pj-adv'); grupos.adv = [cp]; }
      const lista = ABAS.filter(([k]) => grupos[k].length);
      if (lista.length < 2) return;
      let atual = (ui.prejogoAba && grupos[ui.prejogoAba] && grupos[ui.prejogoAba].length) ? ui.prejogoAba : 'esc';
      // área das abas extras (Confronto, Clima, Adversário) logo abaixo da barra
      const area = document.createElement('div'); area.className = 'pj-area';
      ['conf', 'clima', 'adv'].forEach(k => grupos[k].forEach(el => { el.dataset.pjAba = k; area.appendChild(el); }));
      // o que sobrou do bloco antigo (embaixo) some se ficou vazio
      filhos.slice(1).forEach(f => { if (f !== escal && f !== barraFim && f.querySelectorAll && !f.querySelector('.fv8-card') && f.textContent.trim() === '') f.style.display = 'none'; });
      if (escal) escal.dataset.pjAba = 'esc';
      const dispEsc = escal ? (escal.style.display || '') : '';
      const barra = document.createElement('div'); barra.className = 'pj-abas';
      const voltar = barraFim.querySelector('[data-acao="tela"]');
      barra.innerHTML = `${lista.map(([k, n]) => `<button type="button" data-pj="${k}" class="${k === atual ? 'on' : ''}">${n}${k === 'prel' && grupos.prel.some(c => /clássico/i.test(c.textContent)) ? ' <i>clássico</i>' : ''}</button>`).join('')}
        <span class="pj-dir">${voltar ? '<button type="button" class="pj-menu" data-pj-voltar="1">← Menu</button>' : ''}<button type="button" class="pj-rolar" data-pj-rolar="1">⚽ Rolar a Bola ▶</button></span>`;
      cab.after(barra); barra.after(area);
      barraFim.style.display = 'none';
      raiz.querySelectorAll(':scope > div').forEach(d => { if (d !== escal && d !== area && d !== barra && !d.querySelector('.fv8-card') && d.children.length && [...d.children].every(x => x.style.display === 'none' || x.dataset.pjAba)) d.style.display = 'none'; });
      const mostrar = k => {
        atual = k; ui.prejogoAba = k;
        barra.querySelectorAll('[data-pj]').forEach(b => b.classList.toggle('on', b.dataset.pj === k));
        if (escal) escal.style.display = k === 'esc' ? dispEsc : 'none';
        area.style.display = k === 'esc' ? 'none' : '';
        area.querySelectorAll('[data-pj-aba]').forEach(el => { el.style.display = el.dataset.pjAba === k ? '' : 'none'; });
      };
      barra.addEventListener('click', ev => {
        const b = ev.target.closest('button'); if (!b) return;
        if (b.dataset.pj) mostrar(b.dataset.pj);
        else if (b.dataset.pjRolar) rolar.click();
        else if (b.dataset.pjVoltar && voltar) voltar.click();
      });
      mostrar(atual);
      // sobras: o contêiner antigo dos cartões fica vazio depois que eles foram para as abas
      filhos.forEach(f => { if (f !== cab && f !== escal && f !== barraFim && f.children && f.querySelectorAll('*').length && !f.querySelector('.fv8-card, .pilha, button, select')) f.style.display = 'none'; });
    } catch (e) {}
  }
  if (typeof render === 'function') { const _r = render; render = function(){ const r = _r.apply(this, arguments); try { montar(); } catch (e) {} return r; }; }
  // alguns cartões (preleção, por exemplo) são redesenhados no lugar antigo depois de um clique: traz de volta para a aba
  const grupoDe = c => { const t = ((c.querySelector('.fv8-head') || c).textContent || ''); return /Preleç/i.test(t) ? 'prel' : /Clássico|Confronto|Histórico|Retrospecto/i.test(t) ? 'conf' : /Altitude|clima|gramado/i.test(t) ? 'clima' : null; };
  function reanexar(){
    try {
      if (!preJogoAtivo()) return;
      const area = document.querySelector('.pj-area'); if (!area) return;
      document.querySelectorAll('.fv8-card').forEach(c => {
        if (area.contains(c)) return;
        const g = grupoDe(c); if (!g) return;
        if (g === 'prel') { c.remove(); return; }
        area.querySelectorAll(`[data-pj-aba="${g}"]`).forEach(v => { if (grupoDe(v) === g && /Preleç/i.test(v.textContent) === /Preleç/i.test(c.textContent)) v.remove(); });
        c.dataset.pjAba = g; c.style.display = (ui.prejogoAba === g) ? '' : 'none'; area.appendChild(c);
      });
    } catch (e) {}
  }
  document.addEventListener('click', () => { setTimeout(reanexar, 0); setTimeout(reanexar, 120); }, true);

  const css = document.createElement('style');
  css.textContent = `
  .pj-abas{display:flex;align-items:center;gap:6px;flex-wrap:wrap;background:var(--sf,#fff);border:1px solid var(--bd,#E5E7EB);border-radius:16px;padding:6px;margin:14px 0;position:sticky;top:64px;z-index:20;box-shadow:0 6px 16px rgba(15,23,42,.06)}
  .pj-abas > button{border:0;background:transparent;border-radius:11px;padding:10px 16px;font:800 .9rem var(--fonte,Inter,sans-serif);color:#475569;cursor:pointer;display:flex;align-items:center;gap:7px}
  .pj-abas > button:hover{background:#F1F5F9;color:#0F172A}
  .pj-abas > button.on{background:#0F172A !important;color:#fff !important}
  .pj-abas > button i{font-style:normal;font-size:.66rem;background:#FEE2E2;color:#B91C1C;border-radius:999px;padding:2px 7px}
  .pj-dir{margin-left:auto;display:flex;gap:8px;align-items:center}
  .pj-menu{border:1px solid #E2E8F0;background:#fff;border-radius:11px;padding:10px 14px;font:700 .86rem var(--fonte,Inter,sans-serif);color:#334155;cursor:pointer}
  .pj-rolar{border:0;background:#16A34A !important;color:#fff !important;border-radius:11px;padding:11px 20px;font:900 .95rem var(--fonte,Inter,sans-serif);cursor:pointer;box-shadow:0 6px 16px rgba(22,163,74,.3)}
  .pj-rolar:hover{background:#15803D !important}
  .pj-area{display:grid;gap:16px}
  .pj-area > .fv8-card{max-width:none}
  .pj-adv{max-width:760px}
  @media (max-width:760px){ .pj-abas{position:static} .pj-dir{width:100%} .pj-rolar{flex:1} }
  `;
  document.head.appendChild(css);
})();
