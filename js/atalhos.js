/* =====================================================================
   FootVR · v3.31 · ATALHOS
   - ESC fecha o Comando Técnico / Intervalo (volta ao jogo) e as janelas abertas por cima.
   ===================================================================== */
(function(){
  'use strict';
  document.addEventListener('keydown', ev => {
    if (ev.key !== 'Escape' || ev.defaultPrevented) return;
    const alvo = ev.target;
    if (alvo && /^(INPUT|TEXTAREA|SELECT)$/.test(alvo.tagName) && alvo.value) { alvo.blur(); return; }
    // janelas próprias dos módulos novos primeiro
    const mat = document.getElementById('v32-materia'); if (mat) { mat.remove(); return; }
    const fechar = document.querySelector('[data-acao="fechar-cmd"]');
    if (typeof ui !== 'undefined' && ui && ui.comando && fechar) { ev.preventDefault(); fechar.click(); return; }
    // demais janelas com botão de fechar
    const x = document.querySelector('#modal [data-acao^="fechar"], .modal [data-acao^="fechar"]');
    if (x) { ev.preventDefault(); x.click(); }
  });
})();

/* v3.37: substituições destacadas no lance a lance (▲ entra em verde, ▼ sai em vermelho) */
(function(){
  'use strict';
  function marcarSubs(){
    try {
      document.querySelectorAll('#feed li.l-sub:not([data-sub])').forEach(li => {
        li.dataset.sub = '1';
        const txt = li.innerHTML;
        li.innerHTML = txt
          .replace(/entra ([^,<.(]+)/, '<b class="sub-in">▲ $1</b>')
          .replace(/sai ([^,<.(]+)/, '<b class="sub-out">▼ $1</b>');
      });
    } catch (e) {}
  }
  if (typeof atualizarLive === 'function') { const _al = atualizarLive; atualizarLive = function(){ const r = _al.apply(this, arguments); marcarSubs(); return r; }; }
  const css = document.createElement('style');
  css.textContent = `
  #feed li.l-sub{background:linear-gradient(90deg,#ECFDF5,#fff) !important;border-left:4px solid #16A34A !important;border-radius:10px !important;padding:8px 10px !important;margin:4px 0 !important;font-weight:600}
  #feed li.l-sub::after{content:"SUBSTITUIÇÃO";display:inline-block;margin-left:8px;background:#16A34A;color:#fff;font:800 .62rem Inter,sans-serif;letter-spacing:.08em;padding:2px 7px;border-radius:999px;vertical-align:1px}
  #feed li.l-sub .sub-in{color:#15803D}
  #feed li.l-sub .sub-out{color:#DC2626}
  `;
  document.head.appendChild(css);
})();
