/* =====================================================================
   FootVR · v3.55 · NOTÍCIAS VERDADEIRAS
   Corrige notícias já salvas que citavam o jogador com o clube errado
   (ex.: "tirar Breno Bidon do Red Bull Bragantino" quando ele é do Corinthians).
   Vale nos dois visuais. Roda uma vez por carregamento.
   ===================================================================== */
(function(){
  'use strict';
  if (typeof render !== 'function') return;
  let feito = null;
  const RE = /(prepara oferta astronômica para tirar )(.+?)( do )(.+)$/;
  // clube certo do jogador; se houver homônimos e um deles for do clube citado, a notícia já está certa
  function clubeDe(nome, citado){
    const ts = (S.teams || []).filter(t => (t.players || []).some(p => p.name === nome));
    if (!ts.length || ts.some(t => t.name === citado)) return null;
    return ts[0];
  }
  function corrigir(){
    if (!S || !Array.isArray(S.inbox)) return;
    const chave = S.inbox.length + ':' + ((S.noticias || []).length);
    if (feito && feito.s === S && feito.k === chave) return;
    feito = { s: S, k: chave };
    try {
      S.inbox.forEach(msg => {
        const m = String(msg.titulo || '').match(RE); if (!m) return;
        const t = clubeDe(m[2], m[4].trim()); if (!t) return;
        const errado = m[4].trim();
        const troca = s => String(s || '').split(errado).join(t.name);
        msg.titulo = troca(msg.titulo); msg.texto = troca(msg.texto);
        ['tag', 'resumoSub', 'sub'].forEach(k => { if (typeof msg[k] === 'string') msg[k] = troca(msg[k]).replace(/· [A-Z0-9]{2,4}$/, '· ' + String(t.short || '').toUpperCase()); });
      });
      if (Array.isArray(S.noticias)) S.noticias = S.noticias.map(n => {
        if (typeof n !== 'string') return n;
        const m = n.match(RE); if (!m) return n;
        const t = clubeDe(m[2], m[4].trim()); return t ? n.split(m[4].trim()).join(t.name) : n;
      });
    } catch (e) {}
  }
  const _r = render; render = function(){ corrigir(); return _r.apply(this, arguments); };
})();
