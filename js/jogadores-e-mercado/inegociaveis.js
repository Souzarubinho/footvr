/* FootVR v3.86 — ídolos e craques inegociáveis + rumores honestos
   - Inegociável: craque/estrela com 29+ anos no clube dele (ex.: Arrascaeta no Flamengo), ou o capitão.
     Ao tentar negociar, o próprio jogador recusa (não abre a negociação).
   - Rumor "seu alvo" só usa jogadores que você marcou como alvo (🎯). Se o alvo é inegociável,
     o rumor vira "clube avisa que X é inegociável". Sem alvos, esse rumor não aparece.
   - Todo rumor ganha o botão Ignorar (some da lista). */
(function () {
  'use strict';
  if (typeof S === 'undefined') return;
  const estrela = (p, t) => { try { if (p.craque || p.fenomeno) return true; return !!(typeof tipoEstrela === 'function' && tipoEstrela(p, t)); } catch (e) { return false; } };
  function donoDe(pid) { for (const t of (S.teams || [])) { const p = (t.players || []).find(x => String(x.id) === String(pid)); if (p) return { p, t }; } return null; }
  function inegociavel(p, t) {
    if (!p || !t || t.id === S.user) return false;
    if (t.capitao && String(t.capitao) === String(p.id)) return true;
    return estrela(p, t) && (p.age || 0) >= 29;
  }
  window.FOOTVR_INEGOCIAVEL = inegociavel;
  const motivo = (p, t) => (p.age || 0) >= 31 ? `${p.name} é ídolo do ${t.name} e já avisou que quer encerrar a carreira lá.` : `${p.name} é peça intocável do ${t.name} e não quer sair. O próprio jogador recusou conversar.`;

  // 1. negociação: o jogador recusa
  if (typeof abrirNeg === 'function') {
    const _an = abrirNeg;
    window.abrirNeg = abrirNeg = function (pid, tid, renov) {
      try {
        if (!renov) { const d = donoDe(pid); if (d && inegociavel(d.p, d.t)) { if (typeof aviso === 'function') aviso('🚫 ' + motivo(d.p, d.t)); return; } }
      } catch (e) {}
      return _an.apply(this, arguments);
    };
  }

  // 2. rumores honestos
  function corrigirRumores() {
    if (!Array.isArray(S.rumores)) return;
    const favs = Array.isArray(S.favoritosMercado) ? S.favoritosMercado : [];
    S.rumores = S.rumores.filter(r => {
      if (r.tipo !== 'seu_alvo' || r._honesto) return true;
      const ehFav = favs.some(f => String(f.pid) === String(r.pid));
      if (!ehFav) return false;                          // não é alvo seu: rumor falso sobre "o atacante que você observa"
      const d = donoDe(r.pid); if (!d) return false;
      r._honesto = true;
      if (inegociavel(d.p, d.t)) {
        r.tipo = 'inegociavel';
        r.titulo = `${d.t.name} avisa: ${d.p.name} é inegociável`;
      } else {
        r.titulo = `${d.t.name} pede ${typeof dinheiro === 'function' ? dinheiro(Math.round(valor(d.p) * 1.1)) : ''} por ${d.p.name}, que você observa`;
      }
      return true;
    });
  }
  if (typeof gerarRumoresRodada === 'function') {
    const _gr = gerarRumoresRodada;
    window.gerarRumoresRodada = gerarRumoresRodada = function () { const r = _gr.apply(this, arguments); try { corrigirRumores(); } catch (e) {} return r; };
  }
  // rumores já salvos no save
  const _r = render;
  window.render = render = function () { try { if (S && S.rumores) corrigirRumores(); } catch (e) {} return _r.apply(this, arguments); };

  // 3. botão Ignorar em todos os rumores (e no "inegociável")
  function botoes() {
    try {
      document.querySelectorAll('[data-acao="rumor-acelerar"], [data-acao="rumor-desmentir"], [data-acao="rumor-conversar"]').forEach(b => {
        const box = b.parentElement; if (!box || box.querySelector('[data-acao="rumor-ignorar"]')) return;
        const card = box.closest('[data-rumor-id]');
        let id = b.dataset.id || (card && card.dataset.rumorId);
        if (!id) { const pid = b.dataset.pid || b.dataset.v; const r = (S.rumores || []).find(x => String(x.pid) === String(pid)); id = r && r.id; }
        if (!id) return;
        box.insertAdjacentHTML('beforeend', `<button type="button" class="fv8-btn-soft" data-acao="rumor-ignorar" data-id="${id}" title="Não tenho interesse — tirar da lista">✕ Ignorar</button>`);
      });
    } catch (e) {}
  }
  const _r2 = render;
  window.render = render = function () { const r = _r2.apply(this, arguments); botoes(); return r; };
})();

/* v3.87: o save antigo tinha propostas/mensagens de um "Rival da Série A" sem nome — vira um clube real da Série A */
(function () {
  'use strict';
  const RE = /Rival da S[ée]rie A/g;
  function migrar() {
    if (typeof S === 'undefined' || !S || !S.teams) return;
    const temProp = (S.propostas || []).some(pr => pr.ext && RE.test(pr.ext.clube || '')); RE.lastIndex = 0;
    const temRum = (S.rumores || []).some(r => RE.test(r.clubeInt || '')); RE.lastIndex = 0;
    const temMsg = (S.inbox || []).some(x => RE.test((x.titulo || '') + (x.txt || x.texto || '') + JSON.stringify(x.dadosProposta || {}))); RE.lastIndex = 0;
    if (!temProp && !temRum && !temMsg) return;
    const rv = S.teams.filter(t => t.div === 'A' && t.id !== S.user); if (!rv.length) return;
    const escolhido = {};
    const clubePara = chave => escolhido[chave] || (escolhido[chave] = rv[Math.floor(Math.random() * rv.length)]);
    (S.propostas || []).forEach(pr => {
      if (!pr.ext || !/Rival da S[ée]rie A/.test(pr.ext.clube || '')) return;
      const t = clubePara(pr.pid);
      pr.tid = t.id; delete pr.ext; if (!pr.max) pr.max = Math.round(pr.valor * 1.15);
      if (pr.dados) { pr.dados.clube = t.name; pr.dados.pais = 'Brasil'; if (pr.dados.textoCompleto) pr.dados.textoCompleto = pr.dados.textoCompleto.replace(RE, t.name).replace(/\(Espanha\)/g, '(Brasil)'); }
    });
    (S.rumores || []).forEach(r => { if (/Rival da S[ée]rie A/.test(r.clubeInt || '')) { const t = clubePara(r.pid); r.clubeInt = t.name; r.titulo = (r.titulo || '').replace(RE, t.name); } });
    (S.inbox || []).forEach(x => {
      const blob = (x.titulo || '') + (x.txt || '') + (x.texto || '') + JSON.stringify(x.dadosProposta || {});
      if (!/Rival da S[ée]rie A/.test(blob)) return;
      const t = clubePara(x.pid);
      ['titulo', 'txt', 'texto', 'corpo'].forEach(k => { if (typeof x[k] === 'string') x[k] = x[k].replace(RE, t.name).replace(/\(Espanha\)/g, '(Brasil)'); });
      if (x.dadosProposta) { if (x.dadosProposta.clube) x.dadosProposta.clube = t.name; x.dadosProposta.pais = 'Brasil'; if (x.dadosProposta.textoCompleto) x.dadosProposta.textoCompleto = x.dadosProposta.textoCompleto.replace(RE, t.name).replace(/\(Espanha\)/g, '(Brasil)'); }
    });
  }
  const _r = render;
  window.render = render = function () { try { migrar(); } catch (e) {} return _r.apply(this, arguments); };
})();
