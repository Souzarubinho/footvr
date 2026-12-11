/* =====================================================================
   FootVR · v3.19 · EDIÇÕES DO JOGO SEMPRE SALVAS
   O save da carreira ocupa quase todo o localStorage (limite ~5 MB), e as edições de clubes/jogadores
   (chave SFOOT_CUSTOM_EDITS_V2) não cabiam mais: a gravação falhava em silêncio.
   Agora essa chave fica em memória + IndexedDB (sem limite prático), com cópia no localStorage quando couber.
   Carregado ANTES do app.js.
   ===================================================================== */
(function(){
  'use strict';
  const CHAVE = 'SFOOT_CUSTOM_EDITS_V2', IDB_CHAVE = 'custom_edits_v2';
  let mem = null;
  try { mem = window.localStorage.getItem(CHAVE); } catch (e) {}
  const proto = Storage.prototype, _get = proto.getItem, _set = proto.setItem, _rem = proto.removeItem;

  function abrir(){
    return new Promise(res => {
      try {
        const req = indexedDB.open('SFOOT_DB', 1);
        req.onupgradeneeded = () => { const db = req.result; if (!db.objectStoreNames.contains('saves')) db.createObjectStore('saves'); };
        req.onsuccess = () => res(req.result); req.onerror = () => res(null); req.onblocked = () => res(null);
      } catch (e) { res(null); }
    });
  }
  function gravarIDB(valor){
    abrir().then(db => { if (!db) return; try { const tx = db.transaction('saves', 'readwrite'); const st = tx.objectStore('saves'); valor == null ? st.delete(IDB_CHAVE) : st.put(valor, IDB_CHAVE); } catch (e) {} });
  }
  proto.getItem = function(k){ if (this === window.localStorage && k === CHAVE) return mem; return _get.call(this, k); };
  proto.setItem = function(k, v){
    if (this === window.localStorage && k === CHAVE) {
      mem = String(v); gravarIDB(mem);
      try { _set.call(this, k, mem); } catch (e) { try { _rem.call(this, k); } catch (e2) {} }   // cópia só se couber
      return;
    }
    return _set.call(this, k, v);
  };
  proto.removeItem = function(k){ if (this === window.localStorage && k === CHAVE) { mem = null; gravarIDB(null); } return _rem.call(this, k); };

  // carrega do IndexedDB (assíncrono) e reaplica as edições quando chegar
  abrir().then(db => {
    if (!db) return;
    try {
      const req = db.transaction('saves', 'readonly').objectStore('saves').get(IDB_CHAVE);
      req.onsuccess = () => {
        const v = req.result;
        if (v && v !== mem) {
          mem = v;
          try {
            if (typeof aplicarTodasEdicoesCustomizadas === 'function') aplicarTodasEdicoesCustomizadas();
            if (typeof render === 'function' && typeof S !== 'undefined' && S) render();
          } catch (e) {}
        } else if (!v && mem) gravarIDB(mem);   // migra o que estava só no localStorage
      };
    } catch (e) {}
  });
})();
