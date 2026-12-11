/* =====================================================================
   FootVR · v3.50 · CAIXA DE ENTRADA NO VISUAL NOVO (Opção A aprovada)
   Topo escuro com números, departamentos em abas, lista em cartões com cor por setor
   e leitura grande à direita. Usa a caixa de entrada que já existe (mesmos botões e ações):
   só muda a moldura e o visual. O visual clássico não muda.
   ===================================================================== */
(function(){
  'use strict';
  if (window.FOOTVR_CLASSICO || typeof telaInbox !== 'function') return;
  const H = s => (typeof esc === 'function' ? esc(String(s == null ? '' : s)) : String(s == null ? '' : s));
  // cor do "avatar" de cada mensagem pelo ícone do setor
  const CORES = [
    [/🏆|🥇|🎖|🏅/, '#FEF3C7'], [/🩺|🚑|🏥|🤕/, '#DBEAFE'], [/💼|📝|🤝/, '#FFEDD5'], [/💰|💵|💸/, '#DCFCE7'],
    [/📰|🗞|🎙|📣/, '#F1F5F9'], [/🌱|🔭|👶/, '#DCFCE7'], [/⚽|🏟|📅/, '#E0E7FF'], [/🏋|🎯/, '#FCE7F3'], [/🏛|📊|⭐/, '#FEF3C7'], [/🧤/, '#E0E7FF'],
  ];
  const corDe = t => { for (const [re, c] of CORES) if (re.test(t)) return c; return '#EEF2FF'; };
  const num = (html, v) => { const m = html.match(new RegExp('data-v="' + v + '"[\\s\\S]*?inbox-v3-side-count[^>]*>\\s*(\\d+)')); return m ? +m[1] : 0; };

  const _ti = telaInbox;
  telaInbox = function(){
    const html = _ti.apply(this, arguments);
    try {
      if (typeof html !== 'string' || !S || !S.teams) return html;
      const m = meu();
      const total = num(html, 'todas'), nl = num(html, 'nao-lidas'), pend = num(html, 'pendentes'), merc = num(html, 'mer');
      let data = ''; try { if (typeof dataDia === 'function') data = dataDia(Math.min(S.dia, S.calendario.length - 1)).toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'short', year: 'numeric' }); } catch (e) {}
      const hex = c => (/^#[0-9a-f]{6}$/i.test(c || '') ? c : null);
      const c1 = hex(m.c1) || '#0B1220', c2 = hex(m.c2) || '#111827';
      const hero = `<div class="ix-hero" style="background:linear-gradient(120deg,${c1} 0%,${c2} 100%)">
        <div class="ix-hl"><small>${H(m.name).toUpperCase()} · CAIXA DE ENTRADA</small><h1>Mensagens</h1>${data ? `<div>${H(data)}</div>` : ''}</div>
        <div class="ix-kp ${nl ? 'q' : ''}"><span>Não lidas</span><b>${nl}</b></div>
        <div class="ix-kp ${pend ? 'q' : ''}"><span>Esperando resposta</span><b>${pend}</b></div>
        <div class="ix-kp"><span>Mercado</span><b>${merc}</b></div>
        <div class="ix-kp"><span>Total</span><b>${total}</b></div>
        <button type="button" class="ix-todas" data-acao="inbox-marcar-todas">✓ Marcar todas lidas</button>
      </div>`;
      return `<div class="ix">${hero}${html}</div>`;
    } catch (e) { return html; }
  };
  // depois de desenhar: cor do avatar por setor
  function pintar(){
    try {
      if (typeof tela === 'undefined' || tela !== 'inbox') return;
      document.querySelectorAll('.ix .inbox-v3-item-ico:not([data-ix])').forEach(el => { el.dataset.ix = '1'; el.style.background = corDe(el.textContent || ''); });
      const cr = document.querySelector('.ix .inbox-v3-header-crest'); if (cr) cr.dataset.ix = '1';
    } catch (e) {}
  }
  if (typeof render === 'function') { const _r = render; render = function(){ const r = _r.apply(this, arguments); pintar(); return r; }; }

  const css = document.createElement('style');
  css.textContent = `
  .v32-main:has(.ix) > .v32-pg{display:none !important}
  .ix{display:flex;flex-direction:column;gap:14px}
  .ix-hero{border-radius:20px;color:#fff;padding:18px 24px;display:flex;align-items:center;gap:12px;flex-wrap:wrap;
    background:radial-gradient(600px 220px at 0% 30%,rgba(59,130,246,.35),transparent 70%),linear-gradient(120deg,#0B1220,#111827 60%,#0B0F19)}
  .ix-hl{flex:1;min-width:240px}.ix-hl small{color:#BFDBFE;font-weight:800;letter-spacing:.1em;font-size:.7rem}
  .ix-hl h1{font:900 1.8rem var(--fonte,Inter,sans-serif);letter-spacing:-.02em;color:#fff;margin:2px 0}.ix-hl div{color:#CBD5E1;font-weight:600;font-size:.9rem}
  .ix-kp{background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.12);border-radius:14px;padding:9px 15px;min-width:120px}
  .ix-kp span{display:block;color:#CBD5E1;font-size:.68rem;font-weight:800;letter-spacing:.06em;text-transform:uppercase}.ix-kp b{font-size:1.25rem;color:#fff}
  .ix-kp.q{border-color:rgba(251,191,36,.6);background:rgba(251,191,36,.12)}.ix-kp.q b{color:#FDE68A}
  .ix-todas{border:1px solid rgba(255,255,255,.3);background:transparent;color:#fff;border-radius:11px;padding:10px 14px;font:800 .85rem var(--fonte,Inter,sans-serif);cursor:pointer}
  .ix-todas:hover{background:rgba(255,255,255,.1)}
  .ix .inbox-v3-container{display:grid !important;grid-template-columns:minmax(380px,520px) minmax(0,1fr) !important;gap:16px !important;background:none !important;border:0 !important;box-shadow:none !important;padding:0 !important;height:auto !important;min-height:0 !important;overflow:visible !important}
  /* departamentos em abas */
  .ix .inbox-v3-sidebar{grid-column:1/-1 !important;display:flex !important;flex-direction:row !important;flex-wrap:wrap !important;gap:6px;background:#fff !important;border:1px solid #E5E7EB !important;border-radius:16px !important;padding:6px !important;width:auto !important;height:auto !important;position:static !important;overflow:visible !important}
  .ix .inbox-v3-side-label{display:none !important}
  .ix .inbox-v3-side-btn{width:auto !important;display:inline-flex !important;align-items:center;gap:7px;border:0 !important;background:transparent !important;border-radius:11px !important;padding:8px 10px !important;font:800 .8rem var(--fonte,Inter,sans-serif) !important;color:#334155 !important;white-space:nowrap;margin:0 !important;box-shadow:none !important}
  .ix .inbox-v3-side-btn:hover{background:#F1F5F9 !important;color:#0F172A !important}
  .ix .inbox-v3-side-btn.active{background:#0F172A !important;color:#fff !important}
  .ix .inbox-v3-side-count{background:#E2E8F0 !important;color:#334155 !important;border-radius:999px !important;font-size:.7rem !important;font-weight:800 !important;padding:1px 7px !important;min-width:0 !important}
  .ix .inbox-v3-side-btn.active .inbox-v3-side-count{background:#3B82F6 !important;color:#fff !important}
  .ix .inbox-v3-side-count.alerta{background:#BE123C !important;color:#fff !important}
  /* lista em cartões */
  .ix .inbox-v3-list-pane{background:#fff !important;border:1px solid #E5E7EB !important;border-radius:18px !important;overflow:hidden !important;max-height:calc(100vh - 300px);display:flex;flex-direction:column;min-height:420px}
  .ix .inbox-v3-list-toolbar{background:#fff !important;border-bottom:1px solid #EEF1F5 !important}
  .ix .inbox-v3-list-items{overflow:auto;flex:1;padding:6px 8px}
  .ix .inbox-v3-group-header{font:900 .7rem var(--fonte,Inter,sans-serif) !important;letter-spacing:.08em !important;color:#64748B !important;padding:10px 8px 6px !important;background:none !important;border:0 !important}
  .ix .inbox-v3-item{border-radius:14px !important;border:0 !important;border-left:4px solid transparent !important;padding:10px 10px !important;margin-bottom:2px !important;background:transparent !important;align-items:center !important;gap:10px !important}
  .ix .inbox-v3-item:hover{background:#F8FAFC !important}
  .ix .inbox-v3-item.active{background:#EFF6FF !important;border-left-color:#3B82F6 !important}
  .ix .inbox-v3-item-ico{width:40px !important;height:40px !important;border-radius:12px !important;display:grid !important;place-items:center !important;font-size:1.2rem !important;flex:none;background:#EEF2FF}
  .ix .inbox-v3-item-title{color:#0F172A !important;font-size:.9rem !important}
  .ix .inbox-v3-item.nao-lida .inbox-v3-item-title{font-weight:900 !important}
  .ix .inbox-v3-item-sub{color:#475569 !important;font-size:.8rem !important}
  .ix .inbox-v3-item-date{color:#64748B !important;font-weight:700 !important}
  .ix .inbox-v3-item-dot{background:#3B82F6 !important}.ix .inbox-v3-item-dot.lida{opacity:0 !important}
  /* leitura grande */
  .ix .inbox-v3-read-pane{background:#fff !important;border:1px solid #E5E7EB !important;border-radius:18px !important;overflow:hidden !important;padding:0 !important;align-self:start}
  .ix .inbox-v3-header{margin:0 !important;padding:20px 22px !important;border:0 !important;border-radius:0 !important;background:linear-gradient(120deg,color-mix(in srgb,var(--club-c1,#7A1F2B) 80%,#000),#0B1220) !important}
  .ix .inbox-v3-header h2{color:#fff !important;font:900 1.25rem var(--fonte,Inter,sans-serif) !important}
  .ix .inbox-v3-header span{color:#E2E8F0 !important;font-weight:700 !important}
  .ix .inbox-v3-header-crest{width:54px !important;height:54px !important;border-radius:14px !important;background:rgba(255,255,255,.15) !important;display:grid !important;place-items:center !important;font-size:1.6rem !important;border:0 !important}
  .ix .inbox-v3-actions-bar{padding:14px 22px 0 !important;margin:0 !important;border:0 !important;display:flex;gap:8px;flex-wrap:wrap}
  .ix .inbox-v3-actions-bar button{border-radius:10px !important;font-weight:800 !important}
  .ix .inbox-v3-letter-card{margin:14px 22px 22px !important;border:1px solid #EEF1F5 !important;border-radius:14px !important;box-shadow:none !important;font-size:.98rem !important;line-height:1.6 !important;color:#1E293B !important}
  @media (max-width:1100px){ .ix .inbox-v3-container{grid-template-columns:1fr !important} .ix .inbox-v3-list-pane{max-height:420px} }
  `;
  document.head.appendChild(css);
})();

/* vale nos dois visuais (conserto de botões que não faziam nada) */
(function(){
  'use strict';
  // v3.50: Arquivar / Desarquivar / Excluir definitivamente não tinham ação no jogo (o botão não fazia nada)
  document.addEventListener('click', ev => {
    const el = ev.target.closest && ev.target.closest('[data-acao="inbox-excluir-msg"],[data-acao="inbox-desarquivar-msg"],[data-acao="inbox-excluir-definitivo"]');
    if (!el || !S || !Array.isArray(S.inbox)) return;
    const a = el.dataset.acao, msg = S.inbox.find(x => String(x.id) === String(el.dataset.v)); if (!msg) return;
    ev.stopImmediatePropagation();
    const fim = txt => { ui.inboxSelId = null; if (typeof aviso === 'function') aviso(txt); if (typeof salvar === 'function') salvar(); render(); };
    if (a === 'inbox-excluir-msg') { msg.arquivada = true; msg.lida = true; fim('Mensagem arquivada. Ela fica na pasta Arquivadas.'); }
    else if (a === 'inbox-desarquivar-msg') { msg.arquivada = false; fim('Mensagem de volta à caixa de entrada.'); }
    else {
      const apagar = () => { if (msg.propId) S.propostas = (S.propostas || []).filter(pr => String(pr.id) !== String(msg.propId)); S.inbox = S.inbox.filter(x => x !== msg); fim('Mensagem excluída.'); };
      if (typeof confirmar === 'function') confirmar('Excluir de vez?', 'A mensagem some da caixa de entrada e não dá para recuperar.', apagar); else apagar();
    }
  }, true);

})();
