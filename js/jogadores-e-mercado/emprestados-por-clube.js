// Empréstimos por clube: lista, para cada clube do jogo, quem ele cedeu e quem recebeu emprestado.
// Fica na aba Mercado > Empréstimos, abaixo do painel do seu clube.
(function () {
  const norm = s => (typeof normTxt === 'function' ? normTxt(String(s || '')) : String(s || '').toLowerCase());

  // Resolve o clube dono de um jogador emprestado (p.emp pode ser índice ou id)
  function donoDe(p) {
    if (p.emp === undefined || p.emp === null) return -1;
    const porId = S.teams.findIndex(x => x.id === p.emp);
    if (porId >= 0) return porId;
    return typeof p.emp === 'number' && S.teams[p.emp] ? p.emp : -1;
  }

  function coletar() {
    const mapa = new Map(); // índice do clube -> { cedidos: [], recebidos: [] }
    const bloco = i => {
      if (!mapa.has(i)) mapa.set(i, { cedidos: [], recebidos: [] });
      return mapa.get(i);
    };
    const vistos = new Set();

    // 1) Cedidos vindos da base de empréstimos do jogo
    const base = typeof MAPA_EMPRESTADOS_FORA_PADRAO !== 'undefined' ? MAPA_EMPRESTADOS_FORA_PADRAO : {};
    const idxPorNome = new Map();
    S.teams.forEach((t, i) => idxPorNome.set(norm(t.name), i));
    Object.keys(base).forEach(k => {
      const info = base[k];
      const i = idxPorNome.get(info.clube);
      if (i === undefined) return;
      const t = S.teams[i];
      const p = (t.players || []).find(x => norm(x.name) === k) || null;
      const chave = i + '|' + k;
      if (vistos.has(chave)) return;
      vistos.add(chave);
      bloco(i).cedidos.push({ nome: p ? p.name : k, pos: p ? p.pos : '', ovr: p ? p.ovr : null, para: info.destino, ate: info.ate });
    });

    // 2) Empréstimos feitos durante o jogo (jogador com dono em outro clube)
    S.teams.forEach((t, j) => {
      (t.players || []).forEach(p => {
        const o = donoDe(p);
        if (o < 0 || o === j) return;
        const chave = o + '|' + p.name;
        if (vistos.has(chave)) return;
        vistos.add(chave);
        bloco(o).cedidos.push({ nome: p.name, pos: p.pos, ovr: p.ovr, para: t.name, ate: p.ate || 'fim da temporada' });
        bloco(j).recebidos.push({ nome: p.name, pos: p.pos, ovr: p.ovr, de: S.teams[o].name, ate: p.ate || 'fim da temporada' });
      });
    });

    return mapa;
  }

  function linhaCedido(c) {
    return `<li><b>${esc(c.nome)}</b>${c.pos ? ` · ${esc(c.pos)}` : ''}${c.ovr ? ` · ${c.ovr}` : ''} <span class="mudo">cedido para ${esc(c.para)} até ${esc(c.ate)}</span></li>`;
  }

  function linhaRecebido(r) {
    return `<li><b>${esc(r.nome)}</b>${r.pos ? ` · ${esc(r.pos)}` : ''}${r.ovr ? ` · ${r.ovr}` : ''} <span class="mudo">recebido de ${esc(r.de)} até ${esc(r.ate)}</span></li>`;
  }

  function secaoPorClube() {
    if (typeof S === 'undefined' || !S || !S.teams) return '';
    const mapa = coletar();
    const itens = [...mapa.entries()]
      .filter(([, v]) => v.cedidos.length || v.recebidos.length)
      .map(([i, v]) => ({ t: S.teams[i], v }))
      .sort((a, b) => a.t.name.localeCompare(b.t.name, 'pt-BR'));

    const total = itens.reduce((a, x) => a + x.v.cedidos.length, 0);
    const corpo = itens.length
      ? itens.map(({ t, v }) => `
        <details style="border:1px solid var(--linha);border-radius:10px;padding:10px 14px;margin-bottom:8px;background:rgba(255,255,255,0.02)">
          <summary style="cursor:pointer;font-weight:700;display:flex;align-items:center;gap:8px">${crest(t, 22)} ${esc(t.name)}
            <span class="mudo" style="font-weight:400">· ${v.cedidos.length} cedido(s) · ${v.recebidos.length} recebido(s)</span></summary>
          ${v.cedidos.length ? `<p class="mudo" style="margin:10px 0 4px">Cedidos</p><ul style="margin:0;padding-left:18px">${v.cedidos.map(linhaCedido).join('')}</ul>` : ''}
          ${v.recebidos.length ? `<p class="mudo" style="margin:10px 0 4px">Recebidos</p><ul style="margin:0;padding-left:18px">${v.recebidos.map(linhaRecebido).join('')}</ul>` : ''}
        </details>`).join('')
      : `<p class="vazio" style="padding:14px;border:1px dashed var(--linha);border-radius:10px">Nenhum empréstimo entre clubes nesta temporada.</p>`;

    return `<div style="margin-top:22px"><h3 style="margin-bottom:6px;font-size:1.05rem;font-weight:800;color:var(--txt)">Empréstimos por clube</h3>
      <p class="mudo" style="margin:0 0 10px">${total} jogador(es) cedido(s) entre ${itens.length} clube(s). Abra um clube para ver cedidos e recebidos.</p>${corpo}</div>`;
  }

  // Acrescenta a seção ao painel de Mercado > Empréstimos (o painel original fica igual)
  const _pe = painelEmprestimos;
  painelEmprestimos = function () {
    return _pe() + secaoPorClube();
  };
  window.FOOTVR_EMP_CLUBE = { secaoPorClube };
})();
