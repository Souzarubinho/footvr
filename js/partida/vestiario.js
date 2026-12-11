/* FootVR v3.72 — Vestiário e hierarquia (visual novo)
   Plantel ▾ › Vestiário. Usa o S.vestiario que o jogo já tinha (capitão, vice, grupos com satisfação)
   e acrescenta: hierarquia por influência real, grupos montados pelo elenco de verdade, mentorias
   veterano → jovem (evolução semanal), alertas que espalham insatisfação e reunião de equipe mensal. */
(function () {
  'use strict';
  if (typeof S === 'undefined') return;
  const clampV = (v, a, b) => Math.max(a, Math.min(b, v));
  const escV = s => (typeof esc === 'function' ? esc(String(s == null ? '' : s)) : String(s == null ? '' : s));
  const SUL = ['Argentina', 'Uruguai', 'Paraguai', 'Colômbia', 'Chile', 'Peru', 'Equador', 'Venezuela', 'Bolívia', 'Brasil'];
  const setor = p => { const x = p.pos || ''; return x === 'GOL' ? 'GOL' : /ZAG|LD|LE/.test(x) ? 'DEF' : /VOL|MEI/.test(x) ? 'MEI' : 'ATA'; };
  const SETOR_TXT = { GOL: 'GOL · posicionamento', DEF: 'DEF · liderança', MEI: 'MEI · visão de jogo', ATA: 'ATA · finalização' };
  const mor = p => (p.morale == null ? 70 : p.morale);

  function estado() {
    if (typeof garantirEstadoSugestoes === 'function') { try { garantirEstadoSugestoes(); } catch (e) {} }
    if (!S.vestiario) S.vestiario = { grupos: {} };
    const v = S.vestiario;
    if (!v.grupos) v.grupos = {};
    if (!Array.isArray(v.ment)) v.ment = [];
    return v;
  }
  function paisLocal(m) {
    const c = {};
    (m.players || []).forEach(p => { if (p.nac) c[p.nac] = (c[p.nac] || 0) + 1; });
    return Object.keys(c).sort((a, b) => c[b] - c[a])[0] || 'Brasil';
  }
  function influencia(p) {
    const leal = (p.per && p.per.leal) || 3;
    return (Math.max(0, (p.age || 24) - 20) * 2.2) + ((p.ovr || 60) - 60) + leal * 3 +
      (p.papel === 'Titular' ? 8 : 0) + (p.craque ? 10 : 0) + Math.min(p.cj || 0, 120) / 6 + Math.min(p.goals || 0, 20) * .6;
  }
  function hierarquia(m) {
    const v = estado();
    const ps = (m.players || []).slice().sort((a, b) => influencia(b) - influencia(a));
    let cap = jog(m, v.capitao);
    if (!cap) { cap = ps[0]; if (cap) v.capitao = cap.id; }
    const resto = ps.filter(p => p !== cap);
    return { cap, infl: resto.slice(0, 4), boa: resto.slice(4, 10), outros: resto.slice(10) };
  }
  function grupos(m) {
    const v = estado(), local = paisLocal(m);
    const ps = m.players || [];
    const vets = ps.filter(p => (p.age || 0) >= 29 && p.nac === local);
    const est = ps.filter(p => p.nac && p.nac !== local);
    const sul = est.filter(p => SUL.includes(p.nac)).length >= est.length / 2;
    const jov = ps.filter(p => (p.age || 30) <= 21);
    const adj = local === 'Brasil' ? 'brasileiros' : '';
    const def = [
      { k: 'veteranos', ico: '🎖️', nome: ('Veteranos ' + adj).trim(), ps: vets, txt: 'fecham com quem dá moral a eles' },
      { k: 'estrangeiros', ico: '🌎', nome: est.length && sul ? 'Sul-americanos' : 'Estrangeiros', ps: est, txt: sul ? 'unidos, falam espanhol' : 'precisam de adaptação' },
      { k: 'base', ico: '🌱', nome: 'Garotos da base', ps: jov, txt: 'seguem os líderes' }
    ];
    return def.filter(g => g.ps.length).map(g => {
      const media = g.ps.reduce((s, p) => s + mor(p), 0) / g.ps.length;
      const st = v.grupos[g.k] || (v.grupos[g.k] = { nome: g.nome, satisfacao: Math.round(media), alerta: false });
      const coesao = Math.round(clampV(media * .6 + (st.satisfacao || 70) * .4, 0, 100));
      return Object.assign(g, { coesao, media });
    });
  }
  function clima(m) {
    const gs = grupos(m), ps = m.players || [];
    const media = ps.reduce((s, p) => s + mor(p), 0) / Math.max(1, ps.length);
    const g = gs.length ? gs.reduce((s, x) => s + x.coesao, 0) / gs.length : media;
    const cap = jog(m, estado().capitao);
    return Math.round(clampV(media * .5 + g * .5 + (cap && cap.age >= 29 ? 4 : 0), 0, 100));
  }
  const climaTxt = c => c >= 80 ? 'Ótimo' : c >= 66 ? 'Bom' : c >= 50 ? 'Instável' : 'Ruim';
  const climaCor = c => c >= 66 ? '#4ADE80' : c >= 50 ? '#FACC15' : '#F87171';
  const barCor = c => c >= 66 ? '#16A34A' : c >= 50 ? '#F59E0B' : '#DC2626';
  const insatisfeitos = m => (m.players || []).filter(p => mor(p) < 45);

  function sugestoesMentoria(m) {
    const v = estado(), usados = new Set(v.ment.flatMap(x => [String(x.mentor), String(x.jovem)]));
    const mentores = (m.players || []).filter(p => (p.age || 0) >= 29 && !usados.has(String(p.id))).sort((a, b) => influencia(b) - influencia(a));
    const jovens = (m.players || []).filter(p => (p.age || 30) <= 21 && (p.pot || p.ovr) > (p.ovr || 0) && !usados.has(String(p.id))).sort((a, b) => ((b.pot || 0) - (b.ovr || 0)) - ((a.pot || 0) - (a.ovr || 0)));
    const out = [], usadosM = new Set();
    jovens.forEach(j => {
      const mt = mentores.find(x => setor(x) === setor(j) && !usadosM.has(x.id));
      if (mt && out.length < 3) { usadosM.add(mt.id); out.push({ mentor: mt, jovem: j }); }
    });
    return out;
  }
  function alertas(m) {
    const v = estado(), out = [], h = hierarquia(m), gs = grupos(m);
    const grupoDe = p => gs.find(g => g.ps.includes(p));
    insatisfeitos(m).sort((a, b) => mor(a) - mor(b)).slice(0, 3).forEach(p => {
      const g = grupoDe(p);
      const motivo = p.papel === 'Titular' ? 'com o momento do time' : 'com a falta de minutos';
      out.push({ t: 'r', txt: `😠 <b>${escV(p.name)}</b> está insatisfeito ${motivo} (moral ${mor(p)})${g ? ` e já reclama no grupo dos <b>${escV(g.nome.toLowerCase())}</b>` : ''}. Se nada mudar, o clima cai.` });
    });
    h.infl.concat(h.cap ? [h.cap] : []).filter(p => (p.anos || 0) <= 1).slice(0, 2).forEach(p => {
      out.push({ t: 'a', txt: `⚠️ <b>${escV(p.name)}</b> é influente e o contrato termina nesta temporada. Vender ou perder ele mexe com o vestiário.` });
    });
    gs.filter(g => g.coesao < 55).forEach(g => out.push({ t: 'a', txt: `⚠️ O grupo dos <b>${escV(g.nome.toLowerCase())}</b> está desunido (coesão ${g.coesao}). Uma reunião pode ajudar.` }));
    if (v.ultSaida && S.dia - v.ultSaida.dia <= 3) out.push({ t: 'a', txt: `💔 A saída de <b>${escV(v.ultSaida.nome)}</b> ainda pesa: ${escV(v.ultSaida.efeito)}` });
    if (!out.length) out.push({ t: 'v', txt: '✅ Nenhum problema no vestiário. O grupo está fechado com você.' });
    return out;
  }
  function chaveTemp() { return S.temporada || S.ano || (S.calendario && S.calendario.length) || 0; }
  function reuniaoLivre() {
    const r = estado().reuniao;
    if (!r || r.t !== chaveTemp()) return 0;
    return Math.max(0, 4 - (S.dia - r.d));
  }

  /* ---------- tela ---------- */
  function card(p, extra, cls) {
    return `<div class="vst-p ${cls || ''}"><b>${escV(p.name)}</b><small>${extra}</small></div>`;
  }
  function descricao(p, local) {
    if ((p.age || 0) >= 31) return `${p.age} anos · veterano`;
    if (p.craque) return 'craque do time';
    if ((p.goals || 0) >= 5) return 'artilheiro';
    if ((p.age || 30) <= 21) return 'jovem';
    if (p.nac && p.nac !== local) return escV(String(p.nac).toLowerCase());
    return (p.pos || '') + ' · ' + (p.papel || '').toLowerCase();
  }
  function telaVestiario() {
    const m = meu(), v = estado(), h = hierarquia(m), gs = grupos(m), c = clima(m), local = paisLocal(m);
    const ins = insatisfeitos(m), espera = reuniaoLivre();
    const nomeCurto = p => escV(String(p.name).split(' ').slice(-1)[0]);
    const pc = p => {
      if (mor(p) < 45) return card(p, '😠 insatisfeito', 'mal');
      return card(p, descricao(p, local));
    };
    const ment = v.ment.map(x => ({ x, mt: jog(m, x.mentor), jv: jog(m, x.jovem) })).filter(o => o.mt && o.jv);
    const sug = sugestoesMentoria(m);
    const capOpts = (m.players || []).slice().sort((a, b) => influencia(b) - influencia(a))
      .map(p => `<option value="${escV(p.id)}" ${String(p.id) === String(v.capitao) ? 'selected' : ''}>${escV(p.name)} (${p.age})</option>`).join('');
    const ult = v.reuniao;
    return `<div class="vst">
      <div class="vst-top">
        <div><small>${escV(m.name)} · VESTIÁRIO</small><h1>Clima do elenco</h1><p>Quem manda, quem segue e quem está insatisfeito</p></div>
        <div class="vst-kpis">
          <div><small>CLIMA GERAL</small><b style="color:${climaCor(c)}">${climaTxt(c)} · ${c}</b></div>
          <div><small>INSATISFEITOS</small><b style="color:${ins.length ? '#FCA5A5' : '#fff'}">${ins.length}</b></div>
          <div><small>MENTORIAS</small><b>${ment.length} ${ment.length === 1 ? 'dupla' : 'duplas'}</b></div>
        </div>
      </div>
      <div class="vst-grid">
        <section class="vst-card">
          <h4>Hierarquia</h4>
          <div class="vst-tier">Capitão</div>
          <div class="vst-row">${h.cap ? card(h.cap, `${h.cap.age} anos · ${mor(h.cap) < 45 ? '😠 insatisfeito' : 'líder do grupo'}`, 'cap') : ''}</div>
          <label class="vst-capsel">Braçadeira: <select data-acao="vest-trocar-cap">${capOpts}</select></label>
          <div class="vst-tier">Influentes</div><div class="vst-row">${h.infl.map(p => mor(p) < 45 ? card(p, '😠 insatisfeito', 'inf mal') : card(p, descricao(p, local), 'inf')).join('')}</div>
          <div class="vst-tier">Boa relação</div><div class="vst-row">${h.boa.map(pc).join('')}</div>
          ${h.outros.length ? `<div class="vst-tier">Outros</div><div class="vst-row">${h.outros.map(pc).join('')}</div>` : ''}
        </section>
        <div class="vst-col">
          <section class="vst-card">
            <h4>Grupos no vestiário</h4>
            ${gs.map(g => `<div class="vst-g"><b>${g.ico} ${escV(g.nome)}</b><p>${g.ps.slice(0, 5).map(nomeCurto).join(', ')}${g.ps.length > 5 ? ` +${g.ps.length - 5}` : ''} · ${escV(g.txt)}</p>
              <div class="vst-bar"><i style="width:${g.coesao}%;background:${barCor(g.coesao)}"></i></div><span class="vst-gn">coesão ${g.coesao}</span></div>`).join('') || '<p class="vst-vazio">Elenco sem grupos definidos.</p>'}
          </section>
          <section class="vst-card">
            <h4>Mentorias (veterano ensina jovem)</h4>
            ${ment.map(o => `<div class="vst-m"><span>🎓 <b>${escV(o.mt.name)}</b> → <b>${escV(o.jv.name)}</b></span><small>${SETOR_TXT[setor(o.jv)]} · ${o.x.ganho ? `<em>+${o.x.ganho} já</em> · ` : ''}${Math.max(0, S.dia - o.x.desde)} sem.</small><button type="button" data-vs-fim="${escV(o.jv.id)}" title="Encerrar mentoria">✕</button></div>`).join('') || '<p class="vst-vazio">Nenhuma mentoria ativa. Um veterano acelera a evolução de um jovem do mesmo setor.</p>'}
            ${ment.length < 3 && sug.length ? `<div class="vst-sug"><small>Sugestões do auxiliar</small>${sug.map(s => `<div class="vst-m"><span><b>${escV(s.mentor.name)}</b> (${s.mentor.age}) → <b>${escV(s.jovem.name)}</b> (${s.jovem.age}, pot. ${s.jovem.pot || s.jovem.ovr})</span><small>${SETOR_TXT[setor(s.jovem)]} · ~+2 de força em 6 meses</small><button type="button" class="vst-add" data-vs-ment="${escV(s.mentor.id)}|${escV(s.jovem.id)}">+ Criar</button></div>`).join('')}</div>` : ''}
          </section>
        </div>
        <div class="vst-col">
          <section class="vst-card">
            <h4>Alertas</h4>
            ${alertas(m).map(a => `<div class="vst-al ${a.t}">${a.txt}</div>`).join('')}
          </section>
          <section class="vst-card">
            <h4>Reunião de equipe</h4>
            ${[['motivar', '💬', '"Estamos no caminho certo, sigam assim."', 'Moral +4 para todos · rende menos se o time já está confiante'],
               ['cobrar', '🔥', '"Exijo mais! Ninguém tem lugar garantido."', 'Titulares respondem se o clima é bom · os insatisfeitos podem se revoltar'],
               ['acalmar', '🤝', '"Confio em cada um de vocês."', 'Acalma o grupo · recupera quem está insatisfeito']]
              .map(([k, i, f, d]) => `<button type="button" class="vst-re" data-vs-reu="${k}" ${espera ? 'disabled' : ''}><b>${i} ${f}</b><small>${d}</small></button>`).join('')}
            <p class="vst-nota">${espera ? `Próxima reunião em ${espera} ${espera === 1 ? 'semana' : 'semanas'}.` : 'Uma reunião por mês. Os líderes podem apoiar ou contrariar sua fala.'}
            ${ult && ult.res ? `<br><b>Última:</b> ${escV(ult.res)}` : ''}</p>
          </section>
        </div>
      </div>
    </div>`;
  }
  window.FOOTVR_VESTIARIO_HTML = telaVestiario;

  /* ---------- ações ---------- */
  function reuniao(tipo) {
    const m = meu(), v = estado(), ps = m.players || [];
    if (reuniaoLivre()) return;
    const media = ps.reduce((s, p) => s + mor(p), 0) / Math.max(1, ps.length);
    const cap = jog(m, v.capitao);
    const capApoia = cap && mor(cap) >= 55;
    let res = '';
    const add = (p, d) => { p.morale = clampV(mor(p) + d, 5, 100); };
    if (tipo === 'motivar') {
      const d = media > 75 ? 2 : 4;
      ps.forEach(p => add(p, d));
      Object.values(v.grupos).forEach(g => g.satisfacao = clampV((g.satisfacao || 70) + 3, 0, 100));
      res = `Motivou o grupo: moral +${d} para todos${media > 75 ? ' (o time já estava confiante)' : ''}.`;
    } else if (tipo === 'cobrar') {
      if (media >= 65) {
        let rev = 0;
        ps.forEach(p => { if (mor(p) < 50) { add(p, -4); rev++; } else if (p.papel === 'Titular') add(p, 6); else add(p, 2); });
        res = `Cobrança bem recebida: titulares +6 de moral${rev ? `, mas ${rev} insatisfeito(s) se irritaram (−4)` : ''}.`;
      } else {
        ps.forEach(p => add(p, (p.age || 0) >= 29 ? 2 : -4));
        Object.values(v.grupos).forEach(g => g.satisfacao = clampV((g.satisfacao || 70) - 5, 0, 100));
        res = 'O clima já estava pesado: os veteranos apoiaram (+2), o resto sentiu (−4).';
      }
    } else {
      let rec = 0;
      ps.forEach(p => { if (mor(p) < 55) { add(p, 8); rec++; } else add(p, 1); });
      Object.values(v.grupos).forEach(g => { g.satisfacao = clampV((g.satisfacao || 70) + 5, 0, 100); if (g.satisfacao >= 60) g.alerta = false; });
      res = `Grupo mais calmo: ${rec ? rec + ' jogador(es) insatisfeito(s) ganharam +8 de moral' : 'todos +1 de moral'}, grupos +5.`;
    }
    if (cap) res += capApoia ? ` ${cap.name} apoiou sua fala.` : ` ${cap.name} ficou calado — a braçadeira não ajudou.`;
    if (cap && !capApoia) ps.forEach(p => add(p, -1));
    v.reuniao = { t: chaveTemp(), d: S.dia, tipo, res };
    if (typeof inbox === 'function') inbox('dir', '🗣️ Reunião de equipe', res);
    if (typeof toast === 'function') toast(res);
    if (typeof salvar === 'function') salvar();
    render();
  }

  document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('[data-vs-reu],[data-vs-ment],[data-vs-fim]');
    if (!b || tela !== 'vestiario') return;
    e.preventDefault(); e.stopPropagation();
    const v = estado(), m = meu();
    if (b.dataset.vsReu) return reuniao(b.dataset.vsReu);
    if (b.dataset.vsMent) {
      const [mt, jv] = b.dataset.vsMent.split('|');
      const pm = (m.players || []).find(p => String(p.id) === mt), pj = (m.players || []).find(p => String(p.id) === jv);
      if (!pm || !pj || v.ment.length >= 3) return;
      v.ment.push({ mentor: pm.id, jovem: pj.id, desde: S.dia, ganho: 0, pot: 0 });
      pj.morale = clampV(mor(pj) + 3, 5, 100);
      if (typeof toast === 'function') toast(`🎓 ${pm.name} agora orienta ${pj.name}.`);
      if (typeof salvar === 'function') salvar();
      return render();
    }
    if (b.dataset.vsFim) {
      v.ment = v.ment.filter(x => String(x.jovem) !== b.dataset.vsFim);
      if (typeof salvar === 'function') salvar();
      return render();
    }
  }, true);

  /* ---------- efeitos semanais (a cada dia do calendário) ---------- */
  function semanal() {
    const m = meu(); if (!m) return;
    const v = estado(), ps = m.players || [];
    // mentorias: o jovem evolui mais rápido; o mentor ganha moral
    v.ment = v.ment.filter(x => {
      const mt = jog(m, x.mentor), jv = jog(m, x.jovem);
      if (!mt || !jv) return false;
      const sem = S.dia - x.desde;
      if ((jv.ovr || 0) < (jv.pot || 0) && Math.random() < .1) { jv.ovr++; x.ganho = (x.ganho || 0) + 1; }
      if (sem > 0 && sem % 12 === 0 && (x.pot || 0) < 2 && (jv.pot || 0) < 99) { jv.pot = (jv.pot || jv.ovr) + 1; x.pot = (x.pot || 0) + 1;
        if (typeof inbox === 'function') inbox('jog', '🎓 Mentoria dando resultado', `${jv.name} evoluiu com os conselhos de ${mt.name}: o potencial subiu para ${jv.pot}.`); }
      if (Math.random() < .3) jv.morale = clampV(mor(jv) + 1, 5, 100);
      return true;
    });
    // insatisfeito influente contamina o grupo
    const h = hierarquia(m), gs = grupos(m);
    [h.cap].concat(h.infl).filter(p => p && mor(p) < 40).forEach(p => {
      const g = gs.find(x => x.ps.includes(p));
      if (!g) return;
      g.ps.forEach(o => { if (o !== p) o.morale = clampV(mor(o) - 1, 5, 100); });
      const st = v.grupos[g.k]; if (st) { st.satisfacao = clampV((st.satisfacao || 70) - 3, 0, 100); st.alerta = st.satisfacao < 50; }
    });
    // satisfação dos grupos acompanha a moral dos membros
    gs.forEach(g => { const st = v.grupos[g.k]; if (st) st.satisfacao = Math.round((st.satisfacao || 70) * .8 + g.media * .2); });
    // saída de jogador influente
    const ids = new Set(ps.map(p => String(p.id)));
    (v.inflSnap || []).forEach(o => {
      if (ids.has(String(o.id))) return;
      const g = gs.find(x => x.k === o.g);
      const alvo = g ? g.ps : ps;
      alvo.forEach(p => p.morale = clampV(mor(p) - 4, 5, 100));
      const efeito = g ? `o grupo dos ${g.nome.toLowerCase()} perdeu uma referência (moral −4).` : 'o elenco perdeu uma referência (moral −4).';
      v.ultSaida = { nome: o.nome, dia: S.dia, efeito };
      if (typeof inbox === 'function') inbox('dir', '💔 Vestiário sentiu a saída', `A saída de ${o.nome} mexeu com o elenco: ${efeito}`);
    });
    v.inflSnap = [h.cap].concat(h.infl).filter(Boolean).map(p => ({ id: p.id, nome: p.name, g: (gs.find(x => x.ps.includes(p)) || {}).k }));
  }
  if (typeof fimDoDia === 'function') {
    const _fd = fimDoDia;
    window.fimDoDia = fimDoDia = function () {
      const r = _fd.apply(this, arguments);
      try { semanal(); } catch (e) { console.warn('vestiario', e); }
      return r;
    };
  }

  /* conserto: a troca de braçadeira chamava popupConfirmarCapitaoHtml (não existia) com o estado em
     ui.modalConfirmarCapitao, mas a janela lê ui.modalCapitao — a tela quebrava. Vale nos dois visuais. */
  window.popupConfirmarCapitaoHtml = function () {
    if (ui.modalConfirmarCapitao) { ui.modalCapitao = ui.modalConfirmarCapitao; ui.modalConfirmarCapitao = null; }
    return typeof popupConfirmarCapitao === "function" ? popupConfirmarCapitao() : "";
  };

  /* ---------- rota da tela ---------- */
  if (typeof telaHub === 'function') {
    const _th = telaHub;
    window.telaHub = telaHub = function () {
      if (tela === 'vestiario' && !window.FOOTVR_CLASSICO) return telaVestiario();
      return _th.apply(this, arguments);
    };
  }

  const css = document.createElement('style');
  css.textContent = `
  .vst{display:flex;flex-direction:column;gap:14px;text-shadow:none;font-family:"Inter Tight",Inter,system-ui,sans-serif}
  .vst *{text-shadow:none}
  .vst-top{display:flex;justify-content:space-between;align-items:center;gap:16px;flex-wrap:wrap;padding:20px 24px;border-radius:20px;color:#fff;background:radial-gradient(500px 200px at 0% 0%,rgba(109,40,217,.55),transparent 70%),#0B1220}
  .vst-top small{font:800 11px sans-serif;letter-spacing:.08em;color:#C4B5FD;text-transform:uppercase}
  .vst-top h1{font:900 30px "Arial Black",sans-serif;margin:4px 0 2px;color:#fff}.vst-top p{color:#CBD5E1;font-weight:600;font-size:14px;margin:0}
  .vst-kpis{display:flex;gap:12px;flex-wrap:wrap}.vst-kpis>div{min-width:150px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.14);border-radius:14px;padding:10px 16px}
  .vst-kpis small{color:#CBD5E1}.vst-kpis b{display:block;font:900 20px sans-serif;color:#fff;margin-top:2px}
  .vst-grid{display:grid;grid-template-columns:1.05fr 1fr 1fr;gap:14px;align-items:start}
  @media(max-width:1200px){.vst-grid{grid-template-columns:1fr 1fr}}@media(max-width:800px){.vst-grid{grid-template-columns:1fr}}
  .vst-col{display:flex;flex-direction:column;gap:14px}
  .vst-card{background:#fff;border:1px solid #E5E7EB;border-radius:18px;padding:16px 18px;color:#0F172A}
  .vst-card h4{font:900 13px sans-serif;letter-spacing:.06em;text-transform:uppercase;color:#1E293B;margin:0 0 10px}
  .vst-tier{text-align:center;font:900 11px sans-serif;letter-spacing:.1em;text-transform:uppercase;color:#475569;margin:12px 0 6px}
  .vst-row{display:flex;flex-wrap:wrap;gap:8px;justify-content:center}
  .vst-p{min-width:112px;max-width:150px;text-align:center;border:1.5px solid #E2E8F0;border-radius:12px;padding:7px 10px;background:#fff}
  .vst-p b{display:block;font-size:13.5px;color:#0F172A;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.vst-p small{font-size:11.5px;color:#475569;font-weight:600}
  .vst-p.cap{border:2px solid #F59E0B;background:#FFFBEB}.vst-p.cap b::before{content:"🎗️ "}
  .vst-p.inf{border:2px solid #8B5CF6}.vst-p.mal{border:2px solid #FCA5A5;background:#FEF2F2}.vst-p.mal small{color:#B91C1C}
  .vst-capsel{display:flex;justify-content:center;align-items:center;gap:6px;font-size:12px;font-weight:700;color:#475569;margin-top:6px}
  .vst-capsel select{font:700 12px sans-serif;border:1px solid #CBD5E1;border-radius:8px;padding:3px 6px;color:#0F172A;background:#fff}
  .vst-g{border:1px solid #E5E7EB;border-radius:14px;padding:10px 12px;margin-bottom:8px;position:relative}
  .vst-g b{font-size:14px;color:#0F172A}.vst-g p{font-size:12.5px;color:#334155;margin:3px 0 8px;font-weight:600}
  .vst-bar{height:8px;border-radius:9px;background:#E2E8F0;overflow:hidden;margin-right:80px}.vst-bar i{display:block;height:100%;border-radius:9px}
  .vst-gn{position:absolute;right:12px;bottom:6px;font:800 11.5px sans-serif;color:#334155}
  .vst-m{display:grid;grid-template-columns:1fr auto;gap:2px 8px;align-items:center;padding:8px 0;border-bottom:1px solid #F1F5F9;font-size:13px;color:#0F172A}
  .vst-m small{grid-column:1;color:#475569;font-weight:600}.vst-m em{color:#15803D;font-style:normal;font-weight:800}
  .vst-m button{grid-row:1/3;grid-column:2;border:1px solid #CBD5E1;background:#fff;border-radius:8px;padding:4px 9px;font-weight:800;color:#334155;cursor:pointer}
  .vst-m .vst-add{background:#0F172A;color:#fff;border-color:#0F172A}
  .vst-sug{margin-top:8px;background:#F8FAFC;border-radius:12px;padding:6px 10px}.vst-sug>small{font:800 11px sans-serif;text-transform:uppercase;letter-spacing:.06em;color:#475569}
  .vst-al{border-radius:12px;padding:10px 12px;font-size:13px;font-weight:600;margin-bottom:8px}
  .vst-al.r{background:#FEF2F2;border:1px solid #FECACA;color:#991B1B}.vst-al.a{background:#FFFBEB;border:1px solid #FDE68A;color:#92400E}.vst-al.v{background:#F0FDF4;border:1px solid #BBF7D0;color:#166534}
  .vst-re{display:block;width:100%;text-align:left;border:1.5px solid #E5E7EB;border-radius:14px;padding:10px 12px;margin-bottom:8px;background:#fff;cursor:pointer;color:#0F172A}
  .vst-re:hover:not([disabled]){border-color:#0F172A;background:#F8FAFC}.vst-re[disabled]{opacity:.5;cursor:not-allowed}
  .vst-re b{display:block;font-size:13.5px}.vst-re small{font-size:12px;color:#475569;font-weight:600}
  .vst-nota{font-size:12.5px;color:#334155;font-weight:600;margin:4px 0 0}.vst-vazio{font-size:13px;color:#475569;font-weight:600}
  `;
  document.head.appendChild(css);
})();
