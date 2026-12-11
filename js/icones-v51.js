/* =====================================================================
   v4.51 · Ícones de posição e força (opção A, aprovada)
   - Posição: pílula clara com bolinha da cor do setor (ataque vermelho, meio verde, defesa azul, gol laranja)
   - Força: quadro branco com borda bronze/prata/ouro e a palavra "força" embaixo
   ===================================================================== */
(function(){
  'use strict';
  const P = 'html body .tagpos.tagpos.tagpos', N = 'html body .nota.nota.nota';
  const css = document.createElement('style');
  css.id = 'icones-v51';
  css.textContent = `
  ${P}{display:inline-flex !important;align-items:center !important;justify-content:center !important;gap:4px !important;min-width:40px !important;
    font:800 .74rem/1 'Barlow Condensed','Saira Condensed',sans-serif !important;letter-spacing:.05em !important;text-transform:uppercase;
    padding:4px 9px !important;border-radius:999px !important;border:1px solid transparent !important;background:#dc2626 !important;color:#ffffff !important;
    box-shadow:0 1px 2px rgba(15,23,42,.12) !important;vertical-align:middle;white-space:nowrap}
  ${P}::before{display:none !important}
  /* Cada posição com sua própria cor distinta */
  ${P}.tp-GOL{background:#d97706 !important;color:#ffffff !important}
  ${P}.tp-ZAG,${P}[class*="tp-ZAG"]{background:#2563eb !important;color:#ffffff !important}
  ${P}.tp-LD{background:#0284c7 !important;color:#ffffff !important}
  ${P}.tp-LE{background:#0891b2 !important;color:#ffffff !important}
  ${P}.tp-LAT{background:#0369a1 !important;color:#ffffff !important}
  ${P}.tp-VOL{background:#0f766e !important;color:#ffffff !important}
  ${P}.tp-MC{background:#16a34a !important;color:#ffffff !important}
  ${P}.tp-MEI{background:#65a30d !important;color:#ffffff !important}
  ${P}.tp-MD{background:#4f46e5 !important;color:#ffffff !important}
  ${P}.tp-ME{background:#7c3aed !important;color:#ffffff !important}
  ${P}.tp-PE{background:#db2777 !important;color:#ffffff !important}
  ${P}.tp-PD{background:#e11d48 !important;color:#ffffff !important}
  ${P}.tp-SA{background:#ea580c !important;color:#ffffff !important}
  ${P}.tp-CA,${P}.tp-ATA{background:#dc2626 !important;color:#ffffff !important}
  ${N}{display:inline-flex !important;flex-direction:column !important;align-items:center !important;justify-content:center !important;
    min-width:40px !important;width:auto !important;height:36px !important;padding:0 5px !important;border-radius:10px !important;
    background:#fff !important;border:1.5px solid #CBD5E1 !important;color:#334155 !important;
    font:900 1.05rem/1 'Barlow Condensed','Saira Condensed',sans-serif !important;box-shadow:none !important;vertical-align:middle}
  ${N}::after{content:'força';display:block;font:800 .48rem/1 'Inter Tight',sans-serif;letter-spacing:.08em;text-transform:uppercase;margin-top:2px;opacity:.85}
  ${N}.n1{border-color:#E0B23F !important;background:#FFFBEB !important;color:#854D0E !important}
  ${N}.n2{border-color:#94A3B8 !important;background:#fff !important;color:#334155 !important}
  ${N}.n3{border-color:#D6A07A !important;background:#fff !important;color:#7C4A23 !important}
  ${N}.n4{border-color:#E2E8F0 !important;background:#F8FAFC !important;color:#64748B !important}
  `;
  document.head.appendChild(css);
})();
