/* =====================================================================
   FootVR · v6.8 · PLANTÃO "DIA D" — FECHAMENTO DA JANELA (DEADLINE DAY)
   ---------------------------------------------------------------------
   Onde fica: Mercado › Transferências (barra "⏰ Plantão Dia D")
   Utilidade real no jogo:
   - Abre o plantão ao vivo das últimas horas da janela com:
     1) 3 Pechinchas Relâmpago (jogadores com 25% de desconto porque o
        clube precisa fazer caixa antes de fechar a janela).
     2) 1 Proposta Desesperada (+25% acima do valor de mercado) de um
        clube interessado em um jogador do seu elenco — fature alto ou recuse!
   ===================================================================== */
(function () {
  'use strict';

  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const R = v => (typeof dinheiro === 'function' ? dinheiro(Math.round(v)) : 'R$ ' + Math.round(v));

  function estadoDiaD() {
    if (!S.diaDMercado || S.diaDMercado.v !== 1) S.diaDMercado = { v: 1, aberto: false, temp: 0, pechinchas: [], venda: null };
    return S.diaDMercado;
  }

  function gerarPlantao() {
    const m = typeof meu === 'function' ? meu() : null;
    if (!m || !S.teams) return;
    const dd = estadoDiaD();
    dd.temp = S.temporada || 1;

    // 3 pechinchas com 25% de desconto
    const cands = [];
    S.teams.forEach(t => {
      if (!t || t.id === S.user || !t.players) return;
      if (!['A', 'B', 'S', 'PL', 'LL', 'SA', 'LP', 'MLS'].includes(t.div)) return;
      t.players.forEach(p => {
        if (p.age >= 19 && p.age <= 32 && p.ovr >= 67 && p.ovr <= 82 && p.emp === undefined) cands.push({ p, t });
      });
    });
    cands.sort(() => Math.random() - 0.5);
    dd.pechinchas = cands.slice(0, 3).map((x, i) => {
      const valOrig = typeof valor === 'function' ? valor(x.p) : Math.max(2500, x.p.ovr * 160);
      const valDesc = Math.max(900, Math.round(valOrig * 0.75));
      return { uid: 'dd_' + Date.now() + '_' + i, pid: x.p.id, tid: x.t.id, nome: x.p.name, pos: x.p.pos, age: x.p.age, ovr: x.p.ovr, clube: x.t.name, valOrig, valDesc, fechado: false };
    });

    // 1 proposta desesperada (+25%) por um jogador do seu elenco
    const meus = (m.players || []).filter(p => p.ovr >= 64).sort((a, b) => b.ovr - a.ovr);
    const alvo = meus[Math.floor(Math.random() * Math.min(8, meus.length))];
    const compradores = S.teams.filter(t => t && t.id !== S.user && ['PL', 'LL', 'SA', 'SPL', 'A'].includes(t.div));
    const comp = compradores[Math.floor(Math.random() * compradores.length)];
    if (alvo && comp) {
      const valBase = typeof valor === 'function' ? valor(alvo) : Math.max(3000, alvo.ovr * 180);
      const oferta = Math.round(valBase * 1.25);
      dd.venda = { pid: alvo.id, nome: alvo.name, pos: alvo.pos, age: alvo.age, ovr: alvo.ovr, compradorTid: comp.id, comprador: comp.name, valBase, oferta, status: 'pendente' };
    } else {
      dd.venda = null;
    }
  }

  function abrirPlantao() {
    const dd = estadoDiaD();
    if (!dd.pechinchas.length || dd.temp !== (S.temporada || 1)) gerarPlantao();
    dd.aberto = true;
    renderModalDiaD();
  }

  function fecharPlantao() {
    estadoDiaD().aberto = false;
    const el = document.getElementById('fv-diad-modal');
    if (el) el.remove();
  }

  function comprarPechincha(uid) {
    const m = typeof meu === 'function' ? meu() : null;
    if (!m) return;
    const dd = estadoDiaD();
    const of = dd.pechinchas.find(x => x.uid === uid && !x.fechado);
    if (!of) return;
    if (m.caixa < of.valDesc) { if (typeof aviso === 'function') aviso(`Caixa insuficiente (${R(of.valDesc)}).`); return; }
    const orig = S.teams[of.tid];
    const p = orig && (orig.players || []).find(x => String(x.id) === String(of.pid));
    if (!p) { of.fechado = true; renderModalDiaD(); return; }
    orig.players = orig.players.filter(x => x !== p);
    orig.caixa = (orig.caixa || 0) + of.valDesc;
    m.caixa -= of.valDesc;
    p.anos = 3; p.morale = 84; p.num = 0;
    m.players.push(p);
    of.fechado = true;
    if (!S.extrato) S.extrato = [];
    S.extrato.unshift({ temp: S.temporada, dia: S.dia, desc: `Dia D (-25%): ${of.nome} (${of.clube})`, v: -of.valDesc });
    if (typeof inbox === 'function') inbox('mer', `⏰ Contratação no Dia D: ${of.nome}`, `No apagar das luzes da janela, o ${m.name} fechou com ${of.nome} (${of.pos}, OVR ${of.ovr}) por ${R(of.valDesc)} — 25% abaixo do valor de mercado!`);
    if (typeof aviso === 'function') aviso(`⏰ ${of.nome} fechado no Dia D por ${R(of.valDesc)}!`);
    if (typeof salvar === 'function') salvar();
    renderModalDiaD();
    if (typeof render === 'function') render();
  }

  function responderVenda(aceitar) {
    const m = typeof meu === 'function' ? meu() : null;
    if (!m) return;
    const dd = estadoDiaD(), v = dd.venda;
    if (!v || v.status !== 'pendente') return;
    if (!aceitar) {
      v.status = 'recusada';
      if (typeof aviso === 'function') aviso(`Você recusou a proposta de ${R(v.oferta)} do ${v.comprador} por ${v.nome}.`);
      if (typeof salvar === 'function') salvar();
      renderModalDiaD();
      return;
    }
    const p = (m.players || []).find(x => String(x.id) === String(v.pid));
    if (!p) { v.status = 'encerrada'; renderModalDiaD(); return; }
    m.players = m.players.filter(x => x !== p);
    m.lineup = (m.lineup || []).map(id => String(id) === String(p.id) ? null : id);
    m.caixa += v.oferta;
    const dest = S.teams[v.compradorTid];
    if (dest && dest.players) dest.players.push(p);
    v.status = 'aceita';
    if (!S.extrato) S.extrato = [];
    S.extrato.unshift({ temp: S.temporada, dia: S.dia, desc: `Venda relâmpago Dia D: ${v.nome} → ${v.comprador}`, v: v.oferta });
    if (typeof inbox === 'function') inbox('mer', `💰 Venda milionária no Dia D: ${v.nome}`, `O ${v.comprador} pagou ${R(v.oferta)} (+25% acima do mercado) por ${v.nome} no fechamento da janela!`);
    if (typeof aviso === 'function') aviso(`💰 ${v.nome} vendido ao ${v.comprador} por ${R(v.oferta)}!`);
    if (typeof salvar === 'function') salvar();
    renderModalDiaD();
    if (typeof render === 'function') render();
  }

  function renderModalDiaD() {
    const dd = estadoDiaD();
    if (!dd.aberto) return;
    const m = typeof meu === 'function' ? meu() : null;
    if (!m) return;
    let wrap = document.getElementById('fv-diad-modal');
    if (!wrap) { wrap = document.createElement('div'); wrap.id = 'fv-diad-modal'; document.body.appendChild(wrap); }

    const v = dd.venda;
    wrap.innerHTML = `<div style="position:fixed;inset:0;background:rgba(15,23,42,.85);backdrop-filter:blur(5px);z-index:100008;display:flex;align-items:center;justify-content:center;padding:16px" onclick="if(event.target===this)window.FOOTVR_DIAD.fechar()">
      <div style="width:min(820px,100%);max-height:88vh;background:#fff;border-radius:16px;overflow:hidden;display:flex;flex-direction:column;box-shadow:0 30px 70px rgba(0,0,0,.5)">
        <div style="background:linear-gradient(120deg,#7c2d12,#0f172a 65%);color:#fff;padding:16px 22px;display:flex;justify-content:space-between;align-items:center">
          <div>
            <span style="font-size:.7rem;font-weight:900;letter-spacing:.1em;color:#fbbf24;text-transform:uppercase">● AO VIVO · ÚLTIMAS HORAS DA JANELA</span>
            <h3 style="margin:2px 0 0;font-size:1.3rem;color:#fff">⏰ Plantão Dia D — Transferências Relâmpago</h3>
          </div>
          <div style="display:flex;align-items:center;gap:12px">
            <span style="font-size:.82rem;font-weight:800;color:#4ade80">Caixa: ${R(m.caixa)}</span>
            <button type="button" onclick="window.FOOTVR_DIAD.fechar()" style="background:#1e293b;border:1px solid #475569;color:#e2e8f0;width:32px;height:32px;border-radius:8px;cursor:pointer">✕</button>
          </div>
        </div>

        <div style="padding:18px 22px;overflow-y:auto;display:flex;flex-direction:column;gap:16px">
          <div>
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px">
              <b style="font-size:.9rem;color:#0f172a">🔥 Pechinchas Relâmpago (−25% antes do fechamento)</b>
              <button type="button" class="btn peq" onclick="window.FOOTVR_DIAD.renovar()">🔄 Novas ofertas</button>
            </div>
            <div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px">
              ${dd.pechinchas.map(o => `<div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:12px;display:flex;flex-direction:column;gap:4px">
                <div style="display:flex;justify-content:space-between;align-items:center"><b>${esc(o.nome)}</b><span style="font-size:.72rem;font-weight:900;color:#16a34a">OVR ${o.ovr}</span></div>
                <small style="color:#64748b">${esc(o.pos)} · ${o.age} anos · ${esc(o.clube)}</small>
                <div style="margin:4px 0"><s style="font-size:.74rem;color:#94a3b8">${R(o.valOrig)}</s> <b style="color:#15803d;font-size:1rem">${R(o.valDesc)}</b></div>
                ${o.fechado ? '<span style="font-size:.75rem;color:#64748b;font-weight:700">✓ Negócio fechado</span>'
                  : `<button type="button" class="btn peq cta" onclick="window.FOOTVR_DIAD.comprar('${o.uid}')">Fechar agora</button>`}
              </div>`).join('')}
            </div>
          </div>

          ${v ? `<div style="background:#fffbeb;border:1.5px solid #fcd34d;border-radius:12px;padding:14px 16px">
            <div style="font-size:.72rem;font-weight:900;color:#b45309;text-transform:uppercase;margin-bottom:4px">🚨 PROPOSTA DESESPERADA (+25% ACIMA DO MERCADO)</div>
            <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap">
              <div>
                <b style="font-size:.96rem;color:#0f172a">${esc(v.comprador)} oferece ${R(v.oferta)} por ${esc(v.nome)} (${esc(v.pos)}, OVR ${v.ovr})</b>
                <small style="display:block;color:#64748b">Valor normal de mercado: ${R(v.valBase)} · Lucro extra de ${R(v.oferta - v.valBase)}!</small>
              </div>
              ${v.status === 'pendente'
                ? `<div style="display:flex;gap:8px"><button type="button" class="btn peq" onclick="window.FOOTVR_DIAD.venda(false)">Recusar</button><button type="button" class="btn peq cta" onclick="window.FOOTVR_DIAD.venda(true)">💰 Aceitar ${R(v.oferta)}</button></div>`
                : `<span style="font-size:.8rem;font-weight:800;color:${v.status === 'aceita' ? '#15803d' : '#64748b'}">${v.status === 'aceita' ? '✓ Vendido!' : '✗ Recusada'}</span>`}
            </div>
          </div>` : ''}
        </div>
      </div>
    </div>`;
  }

  function injetarBarraDiaD() {
    if (typeof S === 'undefined' || !S || typeof tela === 'undefined' || tela !== 'mercado') return;
    const area = document.querySelector('.fm-content') || document.querySelector('main') || document.getElementById('app');
    if (!area || area.querySelector('.fv-diad-bar')) return;
    const alvo = area.querySelector('.mn-tabs') || area.querySelector('.mn-hero') || area.querySelector('.card');
    if (!alvo) return;
    alvo.insertAdjacentHTML('afterend', `<div class="fv-diad-bar" style="background:linear-gradient(110deg,#7c2d12,#1e293b 65%);color:#fff;border-radius:12px;padding:12px 16px;margin:10px 0;display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap">
      <div>
        <b style="display:block;font-size:.9rem;color:#fde68a">⏰ Plantão "Dia D" — Ofertas Relâmpago da Janela</b>
        <span style="font-size:.76rem;color:#e2e8f0"><b>Para que serve:</b> confira 3 pechinchas com <b>25% de desconto</b> e propostas desesperadas (+25% acima do valor) pelos seus atletas.</span>
      </div>
      <button type="button" class="btn peq cta" onclick="window.FOOTVR_DIAD.abrir()" style="background:#f59e0b;color:#0f172a;border:none;font-weight:900">⏰ Abrir Plantão Dia D</button>
    </div>`);
  }

  if (typeof render === 'function') {
    const _r = render;
    window.render = render = function () {
      const out = _r.apply(this, arguments);
      try { injetarBarraDiaD(); } catch (e) {}
      return out;
    };
  }

  window.FOOTVR_DIAD = {
    abrir: abrirPlantao,
    fechar: fecharPlantao,
    comprar: comprarPechincha,
    venda: responderVenda,
    renovar: () => { gerarPlantao(); renderModalDiaD(); }
  };
})();
