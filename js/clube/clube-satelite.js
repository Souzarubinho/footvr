/* =====================================================================
   FootVR · v6.8 · CLUBES PARCEIROS / SATÉLITES
   ---------------------------------------------------------------------
   Onde fica: Clube › Parcerias
   Utilidade real no jogo:
   1. Enviar jovens (até 22 anos) do elenco ou base por empréstimo com
      TITULARIDADE GARANTIDA — evoluem +1 a +2 de OVR a cada 4 rodadas
      e você pode chamá-los de volta quando quiser.
   2. Vitrine exclusiva com as promessas do clube parceiro com 20% de
      desconto na contratação (prioridade de compra).
   ===================================================================== */
(function () {
  'use strict';

  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const R = v => (typeof dinheiro === 'function' ? dinheiro(Math.round(v)) : 'R$ ' + Math.round(v));
  const norm = s => String(s || '').trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

  const GIGANTES_BLOQ = new Set([
    'river plate', 'boca juniors', 'racing', 'racing club', 'independiente', 'san lorenzo', 'estudiantes',
    'velez sarsfield', 'velez', 'penarol', 'nacional', 'olimpia', 'club olimpia', 'cerro porteno',
    'colo-colo', 'colo colo', 'universidad de chile', 'universidad catolica', 'atletico nacional',
    'millonarios', 'america de cali', 'junior', 'ldu', 'ldu quito', 'independiente del valle',
    'barcelona sc', 'emelec', 'sporting cristal', 'universitario', 'alianza lima', 'bolivar', 'the strongest'
  ]);

  const DIV_LABEL = {
    B: '🇧🇷 Brasileirão Série B',
    C: '🇧🇷 Brasileirão Série C',
    D: '🇧🇷 Brasileirão Série D',
    L: '🇧🇷 Regional / Estadual',
    LP2: '🇵🇹 Liga Portugal 2',
    LL2: '🇪🇸 LaLiga 2',
    SB: '🇮🇹 Serie B (Itália)',
    BL2: '🇩🇪 2. Bundesliga',
    L2: '🇫🇷 Ligue 2',
    CH: '🏴󠁧󠁢󠁥󠁮󠁧󠁿 Championship',
    S: '🌎 América do Sul'
  };

  const DIV_BR = new Set(['B', 'C', 'D', 'L']);
  const DIV_EUR = new Set(['LP2', 'LL2', 'SB', 'BL2', 'L2', 'CH']);
  const DIV_SUL = new Set(['S']);

  function estadoSat() {
    if (!S.satelites || S.satelites.v !== 1) S.satelites = { v: 1, parceiros: [], emprestados: [] };
    return S.satelites;
  }

  function regiaoClube(t) {
    if (DIV_BR.has(t.div)) return 'BR';
    if (DIV_EUR.has(t.div)) return 'EUR';
    if (DIV_SUL.has(t.div)) return 'SUL';
    return 'OUT';
  }

  function perfilParceria(t) {
    if (t.div === 'B') return { ic: '🇧🇷', txt: 'Rodagem de alto nível no Brasil' };
    if (t.div === 'C' || t.div === 'D' || t.div === 'L') return { ic: '🌱', txt: 'Titularidade imediata para garotos' };
    if (DIV_EUR.has(t.div)) return { ic: '🇪🇺', txt: 'Vitrine e adaptação ao futebol europeu' };
    return { ic: '🌎', txt: 'Olheiro e garimpo sul-americano' };
  }

  function hexRgb(h) {
    h = String(h || '').replace('#', '');
    if (h.length === 3) h = h.split('').map(c => c + c).join('');
    const n = parseInt(h, 16);
    return isNaN(n) || h.length !== 6 ? [30, 41, 59] : [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  function lum(h) { const c = hexRgb(h); return c[0] * 0.299 + c[1] * 0.587 + c[2] * 0.114; }
  function tom(h, f) { const c = hexRgb(h); return `rgb(${c.map(v => Math.min(255, Math.round(v * f))).join(',')})`; }
  function fundoClube(t) {
    let b = lum(t.c1) < 175 ? t.c1 : (lum(t.c2) < 175 ? t.c2 : '#1e293b');
    if (lum(b) < 25) b = '#1f2937';
    return `linear-gradient(135deg,${tom(b, 1.05)},${tom(b, 0.52)})`;
  }

  function candidatosParceria(filtroReg) {
    if (!S || !S.teams) return [];
    const st = estadoSat();
    const ja = new Set(st.parceiros.map(p => p.tid));
    const m = typeof meu === 'function' ? meu() : null;
    const meuBase = (m && m.base) || 72;
    const todos = S.teams.filter(t => {
      if (!t || t.id === S.user || ja.has(t.id) || !(t.players || []).length) return false;
      const reg = regiaoClube(t);
      if (reg === 'OUT') return false;
      const nm = norm(t.name);
      if (GIGANTES_BLOQ.has(nm)) return false;
      // Nunca deixa gigantes europeus (OVR >= 80) ou FC Porto/Benfica/Sporting principais aparecerem como satélite
      if ((t.base || 0) >= 80 || nm === 'fc porto' || nm === 'porto' || nm === 'benfica' || nm === 'sporting cp') return false;
      // Clubes sul-americanos só entram se forem menores que o seu clube (nunca gigantes da Libertadores)
      if (reg === 'SUL' && (t.base || 70) >= Math.min(72, meuBase)) return false;
      if (filtroReg && filtroReg !== 'TODOS' && reg !== filtroReg) return false;
      return true;
    });
    const ordemDiv = { B: 1, C: 2, D: 3, L: 4, LP2: 5, LL2: 6, SB: 7, BL2: 8, L2: 9, CH: 10, S: 11 };
    return todos
      .sort((a, b) => {
        if (filtroReg === 'TODOS') {
          const da = ordemDiv[a.div] || 99, db = ordemDiv[b.div] || 99;
          if (da !== db) return da - db;
        }
        return (b.base || 0) - (a.base || 0);
      })
      .slice(0, 16);
  }

  function taxaParceria(t) {
    if (t.div === 'B') return 2200;
    if (DIV_EUR.has(t.div)) return 2500;
    if (t.div === 'S') return 1800;
    if (t.div === 'C') return 1400;
    return 950;
  }

  function setFiltro(reg) {
    if (typeof ui !== 'undefined') ui.satFiltro = reg;
    if (typeof render === 'function') render();
  }

  function fecharParceria(tid) {
    const m = typeof meu === 'function' ? meu() : null;
    const t = S.teams[tid];
    if (!m || !t) return;
    const st = estadoSat();
    if (st.parceiros.length >= 2) {
      if (typeof aviso === 'function') aviso('Limite de 2 clubes parceiros atingido. Encerre um para abrir vaga.');
      return;
    }
    const taxa = taxaParceria(t);
    if (m.caixa < taxa) {
      if (typeof aviso === 'function') aviso(`Caixa insuficiente para taxa anual (${R(taxa)}).`);
      return;
    }
    m.caixa -= taxa;
    st.parceiros.push({ tid: t.id, nome: t.name, div: t.div, taxa, desde: S.dia || 0 });
    if (!S.extrato) S.extrato = [];
    S.extrato.unshift({ temp: S.temporada, dia: S.dia, desc: `Parceria de base com ${t.name}`, v: -taxa });
    if (typeof inbox === 'function') inbox('dir', `🤝 Parceria oficial fechada com ${t.name}`, `O ${m.name} firmou acordo de clube satélite com o ${t.name} (${R(taxa)}/ano). Você já pode enviar jovens para ganhar rodagem e comprar promessas deles com 20% de desconto.`);
    if (typeof aviso === 'function') aviso(`🤝 Parceria fechada com ${t.name}!`);
    if (typeof salvar === 'function') salvar();
    if (typeof render === 'function') render();
  }

  function encerrarParceria(tid) {
    const st = estadoSat();
    st.emprestados.filter(e => e.parceiroTid === tid).forEach(e => chamarDeVolta(e.uid, true));
    st.parceiros = st.parceiros.filter(p => p.tid !== tid);
    if (typeof aviso === 'function') aviso('Parceria encerrada e atletas devolvidos.');
    if (typeof salvar === 'function') salvar();
    if (typeof render === 'function') render();
  }

  function enviarJovem(pid, parceiroTid) {
    const m = typeof meu === 'function' ? meu() : null;
    const parc = S.teams[parceiroTid];
    if (!m || !parc) return;
    const p = (m.players || []).find(x => String(x.id) === String(pid));
    if (!p) return;
    const st = estadoSat();
    m.players = m.players.filter(x => x !== p);
    m.lineup = (m.lineup || []).map(id => String(id) === String(p.id) ? null : id);
    st.emprestados.push({
      uid: 'sat_' + Date.now() + '_' + Math.floor(Math.random() * 999),
      parceiroTid, parceiroNome: parc.name,
      jogador: p, jogos: 0, ovrGanho: 0, diaEnvio: S.dia || 0
    });
    if (typeof aviso === 'function') aviso(`✈️ ${p.name} enviado ao ${parc.name} com titularidade garantida!`);
    if (typeof salvar === 'function') salvar();
    if (typeof render === 'function') render();
  }

  function chamarDeVolta(uid, silencioso) {
    const m = typeof meu === 'function' ? meu() : null;
    if (!m) return;
    const st = estadoSat();
    const idx = st.emprestados.findIndex(e => e.uid === uid);
    if (idx < 0) return;
    const item = st.emprestados[idx];
    st.emprestados.splice(idx, 1);
    m.players.push(item.jogador);
    if (!silencioso && typeof aviso === 'function') aviso(`✅ ${item.jogador.name} retornou ao ${m.name} (+${item.ovrGanho} OVR ganhos no ${item.parceiroNome})!`);
    if (!silencioso) {
      if (typeof salvar === 'function') salvar();
      if (typeof render === 'function') render();
    }
  }

  function contratarPromessaParceiro(parceiroTid, nome, pos, age, ovr, pot) {
    const m = typeof meu === 'function' ? meu() : null;
    const parc = S.teams[parceiroTid];
    if (!m || !parc) return;
    const valCheio = Math.max(800, Math.round(ovr * 35 + Math.max(0, pot - 65) * Math.max(0, pot - 65) * 16));
    const valDesc = Math.round(valCheio * 0.8);
    if (m.caixa < valDesc) { if (typeof aviso === 'function') aviso(`Caixa insuficiente (${R(valDesc)}).`); return; }
    m.caixa -= valDesc;
    const novo = {
      id: 'psat_' + Date.now() + '_' + Math.floor(Math.random() * 999),
      name: nome, pos, age, ovr, pot, sal: Math.max(15, Math.round(ovr * 0.65)), anos: 4, morale: 84, energy: 95, goals: 0, ast: 0
    };
    if (age <= 20) { S.base23 = S.base23 || []; S.base23.push(novo); } else m.players.push(novo);
    if (!S.extrato) S.extrato = [];
    S.extrato.unshift({ temp: S.temporada, dia: S.dia, desc: `Prioridade parceiro (-20%): ${nome} (${parc.name})`, v: -valDesc });
    if (typeof aviso === 'function') aviso(`⭐ ${nome} contratado do parceiro ${parc.name} com 20% de desconto (${R(valDesc)})!`);
    if (typeof salvar === 'function') salvar();
    if (typeof render === 'function') render();
  }

  if (typeof fimDoDia === 'function') {
    const _fd = fimDoDia;
    window.fimDoDia = fimDoDia = function () {
      const res = _fd.apply(this, arguments);
      try {
        const st = estadoSat();
        st.emprestados.forEach(item => {
          item.jogos++;
          if (item.jogos % 4 === 0 && item.jogador.ovr < (item.jogador.pot || 84)) {
            const ganho = Math.random() < 0.35 ? 2 : 1;
            item.jogador.ovr = Math.min(item.jogador.pot || 85, item.jogador.ovr + ganho);
            item.ovrGanho += ganho;
            item.jogador.morale = Math.min(100, (item.jogador.morale || 75) + 4);
          }
        });
      } catch (e) {}
      return res;
    };
  }

  function telaParcerias() {
    const m = typeof meu === 'function' ? meu() : null;
    if (!m) return '<section class="card"><p class="vazio">Carregue uma carreira.</p></section>';
    const st = estadoSat();
    const filtroReg = (typeof ui !== 'undefined' && ui.satFiltro) || 'BR';
    const jovensMeus = (m.players || []).filter(p => p.age <= 22).sort((a, b) => (b.pot || b.ovr) - (a.pot || a.ovr));
    const cands = candidatosParceria(filtroReg);
    const filtros = [
      ['BR', '🇧🇷 Brasil (Série B / C / D)'],
      ['EUR', '🇵🇹 Portugal & Europa (2ª Div.)'],
      ['SUL', '🌎 América do Sul'],
      ['TODOS', '🌐 Todos']
    ];

    return `<div class="fv-sat-wrap">
      <section class="fv-sat-hero">
        <div>
          <span class="fv-sat-eye">🤝 Rede de Clubes Satélites · Formação & Mercado</span>
          <h2>Parcerias Oficiais do ${esc(m.name)}</h2>
          <p><b>Para que serve:</b> feche acordo com até <b>2 clubes menores</b> para (1) emprestar seus jovens com <b>titularidade garantida e evolução acelerada (+1 a +2 OVR a cada 4 jogos)</b>, e (2) comprar as melhores promessas deles com <b>20% de desconto exclusivo</b>.</p>
        </div>
        <div class="fv-sat-kpis">
          <div><span>Parceiros ativos</span><b>${st.parceiros.length}/2</b></div>
          <div><span>Jovens em rodagem</span><b style="color:#4ade80">${st.emprestados.length}</b></div>
        </div>
      </section>

      ${st.parceiros.length ? `
        <div class="fv-sat-grid">
          ${st.parceiros.map(p => {
            const t = S.teams[p.tid];
            const baseParceiro = (t && window.FOOTVR_BASE_CLUBES) ? window.FOOTVR_BASE_CLUBES.obterBaseClube(t).sub20.slice(0, 3) : [];
            const empsAqui = st.emprestados.filter(e => e.parceiroTid === p.tid);
            const ligaTxt = DIV_LABEL[p.div] || ('Liga ' + p.div);
            return `<section class="fv-sat-card fv-sat-ativo">
              <div class="fv-sat-at-hd" style="background:${t ? fundoClube(t) : 'linear-gradient(135deg,#1e293b,#0f172a)'}">
                <div style="display:flex;align-items:center;gap:12px;min-width:0">
                  <span class="fv-sat-esc-lg">${t && typeof crest === 'function' ? crest(t, 34) : ''}</span>
                  <div style="min-width:0"><b class="fv-sat-at-nome">${esc(p.nome)}</b><small class="fv-sat-at-sub">${ligaTxt} · Taxa ${R(p.taxa)}/ano</small></div>
                </div>
                <button type="button" class="fv-sat-enc" onclick="window.FOOTVR_SAT.encerrar(${p.tid})">Encerrar</button>
              </div>
              <div class="fv-sat-at-body">
                <div class="fv-sat-sec" style="margin-top:0;padding-top:0;border-top:0">
                  <b>✈️ Enviar jovem seu (titularidade garantida):</b>
                  ${jovensMeus.length ? `<div style="display:flex;gap:6px;margin-top:6px">
                    <select id="sat-sel-${p.tid}" style="flex:1;padding:8px;border-radius:9px;border:1px solid #cbd5e1;font-size:.82rem;background:#fff">
                      ${jovensMeus.map(j => `<option value="${esc(j.id)}">${esc(j.name)} (${j.pos}, ${j.age}a, OVR ${j.ovr})</option>`).join('')}
                    </select>
                    <button type="button" class="btn peq cta" onclick="const s=document.getElementById('sat-sel-${p.tid}');if(s)window.FOOTVR_SAT.enviar(s.value,${p.tid})">Enviar</button>
                  </div>` : '<small style="color:#64748b;display:block;margin-top:4px">Sem jovens ≤ 22 anos no elenco principal.</small>'}
                </div>

                ${empsAqui.length ? `<div class="fv-sat-sec">
                  <b>📈 Seus jovens evoluindo lá (${empsAqui.length}):</b>
                  <div style="display:flex;flex-direction:column;gap:6px;margin-top:6px">
                    ${empsAqui.map(e => `<div style="display:flex;justify-content:space-between;align-items:center;background:#f0fdf4;border:1px solid #bbf7d0;border-radius:9px;padding:8px 10px;font-size:.8rem">
                      <span><b>${esc(e.jogador.name)}</b> (${e.jogador.pos}) · OVR <b>${e.jogador.ovr}</b> <b style="color:#16a34a">(+${e.ovrGanho})</b> · ${e.jogos} jogos</span>
                      <button type="button" class="btn peq" onclick="window.FOOTVR_SAT.voltar('${e.uid}')">Chamar de volta</button>
                    </div>`).join('')}
                  </div>
                </div>` : ''}

                ${baseParceiro.length ? `<div class="fv-sat-sec">
                  <b>⭐ Prioridade de compra na base do ${esc(p.nome)} (-20%):</b>
                  <div style="display:flex;flex-direction:column;gap:6px;margin-top:6px">
                    ${baseParceiro.map(j => {
                      const valC = Math.max(800, Math.round(j.ovr * 35 + Math.max(0, j.pot - 65) * Math.max(0, j.pot - 65) * 16));
                      const valD = Math.round(valC * 0.8);
                      return `<div style="display:flex;justify-content:space-between;align-items:center;background:#f8fafc;border:1px solid #e2e8f0;border-radius:9px;padding:8px 10px;font-size:.8rem">
                        <span><b>${esc(j.name)}</b> (${j.pos}, ${j.age}a) · OVR ${j.ovr} / POT <b style="color:#16a34a">${j.pot}</b></span>
                        <button type="button" class="btn peq cta" onclick="window.FOOTVR_SAT.comprar(${p.tid},${JSON.stringify(j.name).replace(/"/g, '&quot;')},${JSON.stringify(j.pos).replace(/"/g, '&quot;')},${j.age},${j.ovr},${j.pot})">Comprar · ${R(valD)}</button>
                      </div>`;
                    }).join('')}
                  </div>
                </div>` : ''}
              </div>
            </section>`;
          }).join('')}
        </div>
      ` : ''}

      ${st.parceiros.length < 2 ? `
        <section class="fv-sat-card">
          <div class="fv-sat-cands-hd">
            <div>
              <h3>🌐 Clubes disponíveis para parceria</h3>
              <small>${2 - st.parceiros.length} vaga${st.parceiros.length === 1 ? '' : 's'} restante${st.parceiros.length === 1 ? '' : 's'} · Clubes reais das divisões de acesso e ligas formadoras</small>
            </div>
            <div class="fv-sat-tabs">
              ${filtros.map(([k, rot]) => `<button type="button" class="fv-sat-tab ${filtroReg === k ? 'on' : ''}" onclick="window.FOOTVR_SAT.filtrar('${k}')">${rot}</button>`).join('')}
            </div>
          </div>
          <div class="fv-sat-cands">
            ${cands.length ? cands.map(t => {
              const taxa = taxaParceria(t);
              const ligaTxt = DIV_LABEL[t.div] || ('Liga ' + t.div);
              const perf = perfilParceria(t);
              const nJov = (t.players || []).filter(p => p.age <= 21).length;
              const semCaixa = m.caixa < taxa;
              return `<div class="fv-sat-cand-card">
                <div class="fv-sat-cc-top" style="background:${fundoClube(t)}">
                  <span class="fv-sat-esc">${typeof crest === 'function' ? crest(t, 30) : ''}</span>
                  <div class="fv-sat-cc-id">
                    <b>${esc(t.name)}</b>
                    <span>${ligaTxt}</span>
                  </div>
                  <span class="fv-sat-ovr" title="Força média do elenco">${t.base || 62}</span>
                </div>
                <div class="fv-sat-cc-body">
                  <div class="fv-sat-cc-perf">${perf.ic} ${perf.txt}</div>
                  <div class="fv-sat-cc-meta">
                    <div><small>Taxa anual</small><b>${R(taxa)}</b></div>
                    <div><small>Jovens ≤21a</small><b>${nJov} atletas</b></div>
                    <div><small>Desconto base</small><b style="color:#16a34a">−20%</b></div>
                  </div>
                  <button type="button" class="fv-sat-cc-btn" ${semCaixa ? 'disabled' : ''} onclick="window.FOOTVR_SAT.fechar(${t.id})">
                    ${semCaixa ? 'Caixa insuficiente' : `🤝 Fechar parceria · ${R(taxa)}`}
                  </button>
                </div>
              </div>`;
            }).join('') : '<p class="at-mudo" style="grid-column:1/-1;text-align:center;padding:24px">Nenhum clube disponível nessa região.</p>'}
          </div>
        </section>
      ` : ''}
    </div>`;
  }

  const css = document.createElement('style');
  css.textContent = `
    .fv-sat-wrap{display:flex !important;flex-direction:column !important;gap:14px !important}
    .fv-sat-hero{display:flex !important;justify-content:space-between !important;align-items:center !important;gap:16px;flex-wrap:wrap;padding:20px 24px;border-radius:16px;background:linear-gradient(120deg,#1e3a8a,#0f172a 65%);color:#fff !important;box-shadow:0 8px 24px rgba(15,23,42,.16)}
    .fv-sat-eye{display:block;font:800 .7rem var(--fonte,system-ui);letter-spacing:.1em;text-transform:uppercase;color:#93c5fd !important}
    .fv-sat-hero h2{margin:3px 0 5px !important;font:900 1.55rem/1.1 'Barlow Condensed',sans-serif !important;text-transform:uppercase;color:#fff !important;-webkit-text-fill-color:#fff !important}
    .fv-sat-hero p{margin:0 !important;font-size:.82rem;color:#cbd5e1 !important;max-width:740px;line-height:1.45}
    .fv-sat-hero p b{color:#fff !important}
    .fv-sat-kpis{display:flex !important;gap:10px !important}
    .fv-sat-kpis > div{background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.15);border-radius:12px;padding:9px 15px;min-width:115px}
    .fv-sat-kpis span{display:block;font-size:.66rem;text-transform:uppercase;color:#94a3b8;font-weight:800}
    .fv-sat-kpis b{font:900 1.35rem 'Barlow Condensed',sans-serif;color:#fff}
    .fv-sat-grid{display:grid !important;grid-template-columns:repeat(2,minmax(0,1fr)) !important;gap:14px !important}
    .fv-sat-card{background:#fff;border:1px solid #e2e8f0;border-radius:16px;padding:18px;box-shadow:0 2px 10px rgba(15,23,42,.04)}
    .fv-sat-ativo{padding:0 !important;overflow:hidden}
    .fv-sat-at-hd{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:14px 16px;color:#fff}
    .fv-sat-at-nome{display:block;font-size:1rem;font-weight:900;color:#fff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
    .fv-sat-at-sub{display:block;font-size:.74rem;color:rgba(255,255,255,.82);font-weight:600;margin-top:2px}
    .fv-sat-esc-lg{width:44px;height:44px;border-radius:50%;background:#fff;display:inline-flex;align-items:center;justify-content:center;flex:0 0 44px;box-shadow:0 2px 6px rgba(0,0,0,.2)}
    .fv-sat-enc{border:1px solid rgba(255,255,255,.3);background:rgba(220,38,38,.85);color:#fff;border-radius:9px;padding:6px 11px;font:800 .74rem var(--fonte,Inter,sans-serif);cursor:pointer;flex:none}
    .fv-sat-at-body{padding:14px 16px}
    .fv-sat-sec{margin-top:12px;padding-top:10px;border-top:1px dashed #e2e8f0;font-size:.82rem}
    .fv-sat-cands-hd{display:flex;justify-content:space-between;align-items:flex-end;gap:12px;flex-wrap:wrap;margin-bottom:14px;padding-bottom:12px;border-bottom:1px solid #f1f5f9}
    .fv-sat-cands-hd h3{margin:0;font:900 1.15rem 'Barlow Condensed',sans-serif;text-transform:uppercase;color:#0f172a;letter-spacing:.02em}
    .fv-sat-cands-hd small{display:block;font-size:.78rem;color:#64748b;margin-top:2px}
    .fv-sat-tabs{display:flex;gap:6px;flex-wrap:wrap}
    .fv-sat-tab{border:1px solid #e2e8f0;background:#f8fafc;color:#334155;border-radius:999px;padding:6px 13px;font:700 .78rem var(--fonte,Inter,sans-serif);cursor:pointer;transition:all .12s}
    .fv-sat-tab:hover{border-color:#94a3b8;color:#0f172a}
    .fv-sat-tab.on{background:#0f172a !important;color:#fff !important;border-color:#0f172a !important}
    .fv-sat-cands{display:grid !important;grid-template-columns:repeat(auto-fill,minmax(265px,1fr)) !important;gap:12px !important}
    .fv-sat-cand-card{background:#fff;border:1px solid #e2e8f0;border-radius:14px;overflow:hidden;display:flex;flex-direction:column;transition:transform .14s,box-shadow .14s}
    .fv-sat-cand-card:hover{transform:translateY(-2px);box-shadow:0 10px 22px rgba(15,23,42,.09)}
    .fv-sat-cc-top{padding:12px 14px;display:flex;align-items:center;gap:10px;color:#fff}
    .fv-sat-esc{width:40px;height:40px;border-radius:50%;background:#fff;display:inline-flex;align-items:center;justify-content:center;flex:0 0 40px;box-shadow:0 2px 6px rgba(0,0,0,.2);overflow:hidden}
    .fv-sat-esc img,.fv-sat-esc svg{max-width:28px;max-height:28px;object-fit:contain}
    .fv-sat-cc-id{flex:1;min-width:0}
    .fv-sat-cc-id b{display:block;font-size:.92rem;font-weight:900;color:#fff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
    .fv-sat-cc-id span{display:block;font-size:.71rem;color:rgba(255,255,255,.86);font-weight:700;margin-top:1px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
    .fv-sat-ovr{background:rgba(15,23,42,.45);border:1px solid rgba(255,255,255,.25);color:#fde047;font:900 1.05rem 'Barlow Condensed',sans-serif;padding:4px 8px;border-radius:8px;flex:none}
    .fv-sat-cc-body{padding:11px 13px 13px;display:flex;flex-direction:column;gap:9px;flex:1}
    .fv-sat-cc-perf{font-size:.76rem;font-weight:700;color:#334155;background:#f8fafc;border-radius:8px;padding:6px 9px}
    .fv-sat-cc-meta{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}
    .fv-sat-cc-meta > div{background:#f8fafc;border:1px solid #f1f5f9;border-radius:8px;padding:6px 7px;text-align:center}
    .fv-sat-cc-meta small{display:block;font-size:.63rem;font-weight:800;color:#64748b;text-transform:uppercase}
    .fv-sat-cc-meta b{display:block;font-size:.8rem;font-weight:900;color:#0f172a;margin-top:2px}
    .fv-sat-cc-btn{margin-top:auto;width:100%;border:0;border-radius:10px;padding:9px 12px;background:#16a34a;color:#fff;font:800 .8rem var(--fonte,Inter,sans-serif);cursor:pointer;transition:background .12s}
    .fv-sat-cc-btn:hover:not(:disabled){background:#15803d}
    .fv-sat-cc-btn:disabled{background:#cbd5e1;color:#64748b;cursor:not-allowed}
    @media (max-width:860px){.fv-sat-grid{grid-template-columns:1fr !important}}
  `;
  document.head.appendChild(css);

  window.FOOTVR_SAT = {
    tela: telaParcerias,
    fechar: fecharParceria,
    encerrar: encerrarParceria,
    enviar: enviarJovem,
    voltar: chamarDeVolta,
    comprar: contratarPromessaParceiro,
    filtrar: setFiltro
  };
})();
