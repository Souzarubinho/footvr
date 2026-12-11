/* =====================================================================
   FootVR · v3.16 · LIBERTADORES e SUL-AMERICANA mais claras
   - Quando o grupo termina, os dois classificados ficam com a linha toda verde (selo "Classificado")
     e os eliminados ficam apagados.
   - O mata-mata aparece sempre, em colunas: Oitavas · Quartas · Semifinais · Final. Antes de cada fase
     ser definida, mostra "a definir"; depois, os confrontos com placar de ida e volta.
   ===================================================================== */
(function(){
  'use strict';
  if (typeof telaCont !== 'function' || typeof tabelaGrupoCont !== 'function') return;

  const grupoFechado = (C, g) => !!C.r16 || (C.grupos[g] || []).every(id => C.st && C.st[id] && C.st[id].j >= 6);

  const _tg = tabelaGrupoCont;
  tabelaGrupoCont = function(C, g){
    let h = _tg.apply(this, arguments);
    if (!grupoFechado(C, g) || typeof h !== 'string') return h;
    const ordem = ordenarCont(C, C.grupos[g]);
    let i = 0;
    // linhas do corpo: 1º e 2º verdes, demais apagados
    h = h.replace(/<tr style="border-bottom:1px solid var\(--bd\);/g, m => {
      const pos = i++;
      return pos < 2 ? m + 'background:rgba(22,163,74,.12);' : m + 'opacity:.55;';
    });
    // primeira coluna do 1º e 2º com ✓
    let k = 0;
    h = h.replace(/(<td class="c" style="padding:7px 3px;text-align:center;font-weight:800;color:#16a34a;[^"]*">\s*)(\d+)/g, (m, a, n) => k++ < 2 ? a + '✓' : m);
    h = h.replace('Top 2 avançam', 'Classificados definidos');
    return h;
  };

  function colPlaceholder(n, rot){ return Array.from({ length: n }, () => `<div class="lb-ph">${rot}</div>`).join(''); }
  // v4.56: "1º jogo: A x B" e "2º jogo: B x A", com a soma e quem passa
  const E = x => String(x == null ? '' : x).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const nm = id => { const t = S.teams[id]; return t ? E(t.name.length > 15 && t.short ? t.short : t.name) : '<i>a definir</i>'; };
  const cr = id => { const t = S.teams[id]; return t && typeof crest === 'function' ? crest(t, 14) : ''; };
  const jg = (n, ca, fo, j, unico) => `<div class="lb-jg"><small>${n}º jogo${unico ? ' · jogo único' : ''}</small><span class="${ca === S.user || fo === S.user ? 'eu' : ''}">${cr(ca)}${nm(ca)} <b>${j && j.gh != null ? `${j.gh} x ${j.ga}` : 'x'}</b> ${nm(fo)}${cr(fo)}</span></div>`;
  const tie = t => {
    if (!t) return '';
    const w = (t.j2 && t.j2.gh != null) ? venceTie(t) : null, si = semIda(t);
    const sh = ((t.j1 && t.j1.ga) || 0) + ((t.j2 && t.j2.gh) || 0), sa = ((t.j1 && t.j1.gh) || 0) + ((t.j2 && t.j2.ga) || 0), pen = t.j2 && t.j2.pen;
    const soma = w != null ? `<div class="lb-soma">${si ? 'Jogo único' : `Soma ${nm(t.h)} ${sh} x ${sa} ${nm(t.a)}`}${pen && (si ? t.j2.gh === t.j2.ga : sh === sa) ? ` · pênaltis ${pen[0]} x ${pen[1]}` : ''} · <b>${nm(w)} passa</b></div>` : '';
    return `<div class="lb-tie ${t.h === S.user || t.a === S.user ? 'meu' : ''}">${jg(1, t.a, t.h, t.j1, si)}${jg(2, t.h, t.a, t.j2)}${soma}</div>`;
  };
  // v4.56: todo confronto de ida e volta do jogo (estaduais, Libertadores, Sul-Americana) usa o mesmo desenho
  if (typeof linhaTie === 'function') {
    const _lt = linhaTie;
    const lt2 = function(t, rot){ if (!t || (!t.j2 && !t.j1)) return _lt.apply(this, arguments); return (rot ? `<small class="mudo">${rot} · ida e volta</small>` : '') + tie(t); };
    try { linhaTie = lt2; } catch (e) {} window.linhaTie = lt2;
  }
  function chave(C){
    const col = (titulo, conteudo) => `<div class="lb-col"><div class="lb-ct">${titulo}</div>${conteudo}</div>`;
    const oit = C.r16 ? C.r16.map(tie).join('') : colPlaceholder(8, '1º x 2º · a definir');
    const qua = C.qf ? C.qf.map(tie).join('') : colPlaceholder(4, 'a definir');
    const sem = C.sf ? C.sf.map(tie).join('') : colPlaceholder(2, 'a definir');
    const fin = C.fin ? (typeof linhaKO === 'function' ? linhaKO(C.fin, '') : '') : colPlaceholder(1, 'a definir');
    return `<section class="lb-mm"><div class="lb-mmtop"><h3>Mata-mata</h3><span>ida e volta · final em jogo único</span></div>
      <div class="lb-grid">${col('Oitavas de final', oit)}${col('Quartas de final', qua)}${col('Semifinais', sem)}${col('Final', fin)}</div></section>`;
  }

  /* v4.38: fase montada antes da volta da anterior terminar ficava "A definir" para sempre (e os jogos não aconteciam).
     Completa cada confronto ainda não jogado com os vencedores dos dois confrontos que levam a ele. */
  const jogado = t => !!t && ((t.j1 && t.j1.gh != null) || (t.j2 && t.j2.gh != null) || t.gh != null);
  function preencher(C){
    if (!C || typeof venceTie !== 'function') return;
    const passo = (de, para) => {
      if (!Array.isArray(de) || !para) return;
      (Array.isArray(para) ? para : [para]).forEach((t, i) => {
        if (!t || jogado(t) || (t.h != null && t.a != null)) return;
        const h = venceTie(de[2 * i]), a = venceTie(de[2 * i + 1]);
        if (t.h == null && h != null) t.h = h;
        if (t.a == null && a != null) t.a = a;
      });
    };
    passo(C.r16, C.qf); passo(C.qf, C.sf); passo(C.sf, C.fin);
  }
  /* v4.54: confronto de ida e volta cuja ida não chegou a ser disputada (a fase ficou sem times no dia da ida).
     Antes: "nada + volta" virava conta inválida e o jogo classificava sempre o time de cima, mesmo perdendo.
     Agora: vale a volta como jogo único (empate vai para os pênaltis). */
  const semIda = t => !!t && t.j2 && t.j2.gh != null && (!t.j1 || t.j1.gh == null);
  if (typeof venceTie === 'function') {
    const _vt = venceTie;
    const vt2 = function(t){
      if (semIda(t)) {
        const j = t.j2; if (j.gh !== j.ga) return j.gh > j.ga ? t.h : t.a;
        if (!j.pen) j.pen = (typeof penaltis === 'function' ? penaltis() : [5, 4]);
        return j.pen[0] > j.pen[1] ? t.h : t.a;
      }
      return _vt.apply(this, arguments);
    };
    try { venceTie = vt2; } catch (e) {} window.venceTie = vt2;
  }
  // conserta a chave: confronto ainda não decidido com times que não são os vencedores certos da fase anterior
  // (ex.: quem perdeu avançou por causa da conta inválida) passa a ter os times certos; a ida jogada entre os times
  // errados é descartada e o confronto vale como jogo único na volta.
  function consertar(C){
    if (!C || typeof venceTie !== 'function') return 0;
    let n = 0;
    const fase = (de, para) => {
      if (!Array.isArray(de) || !para) return;
      (Array.isArray(para) ? para : [para]).forEach((t, i) => {
        if (!t) return;
        const h = venceTie(de[2 * i]), a = venceTie(de[2 * i + 1]);
        if (h == null || a == null) return;
        const decidido = (t.j2 && t.j2.gh != null) || t.gh != null;
        if (decidido || (t.h === h && t.a === a)) return;
        t.h = h; t.a = a;
        if (Array.isArray(para)) { t.j1 = {}; t.j2 = {}; }   // final é jogo único: só troca os times
        n++;
      });
    };
    fase(C.r16, C.qf); fase(C.qf, C.sf); fase(C.sf, C.fin);
    [C.r16, C.qf, C.sf].forEach(l => (l || []).forEach(t => { if (t && !t.j1) t.j1 = {}; if (t && !t.j2) t.j2 = {}; }));
    if (n) try { noticia(`${C.nome}: chave corrigida, ${n} ${n === 1 ? 'confronto refeito' : 'confrontos refeitos'} com os classificados certos.`); } catch (e) {}
    return n;
  }
  if (typeof jogosCont === 'function') {
    const _jc = jogosCont;
    window.jogosCont = jogosCont = function(C){ try { preencher(C); consertar(C); } catch (e) {} return _jc.apply(this, arguments); };
  }

  const _tc = telaCont;
  telaCont = function(k){
    try { preencher(S.cont && S.cont[k]); consertar(S.cont && S.cont[k]); } catch (e) {}
    const h = _tc.apply(this, arguments);
    const C = S.cont && S.cont[k]; if (!C || typeof h !== 'string') return h;
    const iKo = h.indexOf('<div class="grid g-ko"');
    const iGr = h.indexOf('<div style="display:grid;grid-template-columns:repeat(auto-fit, minmax(460px, 1fr))');
    if (iGr < 0) return h;
    const antes = h.slice(0, iKo >= 0 && iKo < iGr ? iKo : iGr);
    return antes + chave(C) + h.slice(iGr);
  };

  const css = document.createElement('style');
  css.textContent = `
  .lb-ok{display:inline-block;margin-left:6px;font:800 .62rem var(--fonte,system-ui);text-transform:uppercase;letter-spacing:.05em;color:#fff;background:#16a34a;padding:2px 7px;border-radius:999px;vertical-align:1px}
  .lb-mm{margin-bottom:22px;border:1px solid var(--bd,#e5e7eb);border-radius:16px;padding:14px 16px;background:var(--sf2,#f8fafc)}
  .lb-mmtop{display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:10px}
  .lb-mmtop h3{margin:0;font-size:1rem;font-weight:900;color:var(--ink,#0f172a)}
  .lb-mmtop span{font-size:.74rem;color:var(--tx3,#94a3b8);font-weight:700}
  .lb-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px}
  @media(max-width:900px){.lb-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}
  .lb-col{display:flex;flex-direction:column;gap:8px;justify-content:space-around}
  .lb-ct{font:800 .66rem var(--fonte,system-ui);text-transform:uppercase;letter-spacing:.08em;color:var(--tx3,#94a3b8)}
  .lb-ph{border:1px dashed var(--bd2,#cbd5e1);border-radius:10px;padding:10px;font-size:.74rem;color:var(--tx3,#94a3b8);text-align:center;background:var(--sf,#fff)}
  .lb-col .confronto{margin:0}
  .lb-tie{border:1px solid var(--bd,#e5e7eb);border-radius:10px;background:var(--sf,#fff);padding:6px 9px;display:flex;flex-direction:column;gap:4px}.lb-tie.meu{border-color:#16a34a;box-shadow:0 0 0 2px rgba(22,163,74,.15)}
  .lb-jg small{display:block;font-size:.62rem;font-weight:800;color:#64748B;text-transform:uppercase;letter-spacing:.04em}.lb-jg span{display:flex;align-items:center;gap:4px;font-size:.78rem;font-weight:700;color:#0F172A;flex-wrap:wrap}.lb-jg span.eu{color:#15803d}.lb-jg b{font-weight:900;margin:0 2px}
  .lb-soma{border-top:1px solid #EEF0F4;padding-top:4px;font-size:.72rem;color:#475569}.lb-soma b{color:#15803d}
  .lb-unico{display:block;margin:-4px 0 2px;font-size:.68rem;color:var(--tx3,#94a3b8);text-align:center}
  `;
  document.head.appendChild(css);
})();
