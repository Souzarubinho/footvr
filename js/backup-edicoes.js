/* FootVR · backup das edições (estrelas, forças, posições). Exporta/importa SFOOT_CUSTOM_EDITS_V2 em arquivo .json. */
(function(){
  'use strict';
  const CHAVE = 'SFOOT_CUSTOM_EDITS_V2';
  const msg = t => { try { if (typeof aviso === 'function') return aviso(t); } catch (e) {} alert(t); };
  function exportar(){
    let raw = null; try { raw = localStorage.getItem(CHAVE); } catch (e) {}
    let obj = {}; try { obj = JSON.parse(raw || '{}') || {}; } catch (e) {}
    const clubes = Object.keys(obj).length;
    if (!clubes) return msg('Não há edições salvas neste navegador para exportar.');
    const blob = new Blob([JSON.stringify({ footvrEdicoes: 1, em: new Date().toISOString(), customs: obj })], { type: 'application/json' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob);
    a.download = 'footvr-edicoes-' + new Date().toISOString().slice(0, 10) + '.json';
    document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
    msg('Backup baixado: ' + clubes + ' clubes com edições.');
  }
  function importar(){
    const inp = document.createElement('input'); inp.type = 'file'; inp.accept = '.json,application/json';
    inp.onchange = () => {
      const f = inp.files && inp.files[0]; if (!f) return;
      const rd = new FileReader();
      rd.onload = () => {
        let j; if (String(rd.result).length > 20 * 1024 * 1024) return msg('Arquivo grande demais.');
        try { j = JSON.parse(rd.result, (k, v) => (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : (typeof v === 'string' ? v.replace(/[<>]/g, '') : v)); } catch (e) { return msg('Arquivo inválido.'); }
        const novo = j && j.customs && typeof j.customs === 'object' ? j.customs : null;
        if (!novo || !Object.keys(novo).length) return msg('Este arquivo não tem edições.');
        let atual = {}; try { atual = JSON.parse(localStorage.getItem(CHAVE) || '{}') || {}; } catch (e) {}
        const junto = Object.assign({}, atual, novo); // o backup vence nos clubes em comum
        try { localStorage.setItem(CHAVE, JSON.stringify(junto)); } catch (e) {}
        try { if (typeof aplicarTodasEdicoesCustomizadas === 'function') aplicarTodasEdicoesCustomizadas(); } catch (e) {}
        try { if (typeof render === 'function') render(); } catch (e) {}
        msg('Edições restauradas: ' + Object.keys(novo).length + ' clubes.');
      };
      rd.readAsText(f);
    };
    inp.click();
  }
  document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('[data-acao="exportar-edicoes"],[data-acao="importar-edicoes"]'); if (!b) return;
    e.preventDefault(); e.stopImmediatePropagation();
    b.dataset.acao === 'exportar-edicoes' ? exportar() : importar();
  }, true);
  window.FOOTVR_BACKUP_EDICOES = { exportar, importar };
})();
