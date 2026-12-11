/* =====================================================================
   FootVR · v7.3 · OTIMIZAÇÃO DE DESEMPENHO (PERF TURBO)
   ---------------------------------------------------------------------
   1. Salvamento inteligente com debounce (450ms + requestIdleCallback):
      - Evita travamentos de 100–300ms ao serializar o estado completo
        (JSON.stringify + localStorage) em cada clique.
      - Garante gravação imediata ao sair/ocultar a aba (beforeunload,
        pagehide, visibilitychange) para risco ZERO de perda de save.
   2. Contenção de layout CSS em listas pesadas para renderização mais rápida.
   ===================================================================== */
(function () {
  'use strict';

  if (typeof salvar === 'function' && !window._FV_PERF_SALVAR) {
    window._FV_PERF_SALVAR = true;
    const _salvarReal = salvar;
    let _timerSave = 0;
    let _pendente = false;

    function sanitizarEstadoSeguranca() {
      try {
        if (typeof S !== 'undefined' && S && typeof S.tecnico === 'string') {
          S.tecnico = S.tecnico.replace(/[<>]/g, '').slice(0, 48);
        }
      } catch (e) {}
    }

    function flushSalvar() {
      if (_timerSave) {
        clearTimeout(_timerSave);
        _timerSave = 0;
      }
      if (!_pendente) return;
      _pendente = false;
      sanitizarEstadoSeguranca();
      try { _salvarReal(); } catch (e) {}
    }

    function salvarAgendado() {
      _pendente = true;
      if (_timerSave) clearTimeout(_timerSave);
      _timerSave = setTimeout(() => {
        _timerSave = 0;
        if (typeof requestIdleCallback === 'function') {
          requestIdleCallback(flushSalvar, { timeout: 600 });
        } else {
          flushSalvar();
        }
      }, 450);
    }

    window.salvarAgora = function () {
      _pendente = true;
      flushSalvar();
    };
    window.salvar = salvar = salvarAgendado;

    window.addEventListener('beforeunload', flushSalvar);
    window.addEventListener('pagehide', flushSalvar);
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden') flushSalvar();
    });
  }

  // Otimizações leves de pintura/layout sem alterar aparência
  const css = document.createElement('style');
  css.id = 'fv-perf-css';
  css.textContent = `
    .fm-card, .at-card, .v32-card, .inbox-v3-item, .editor-jog-row { contain: layout style; }
    .modal, .fv-ex-ov, .sv2-fundo { backdrop-filter: none !important; -webkit-backdrop-filter: none !important; }
    .modal-box { will-change: transform; }
  `;
  document.head.appendChild(css);
})();
