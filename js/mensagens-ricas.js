/* =====================================================================
   FootVR · v3.91 · MENSAGENS COMPLETAS E TÍTULO COMEMORADO
   - Remetente de verdade no cabeçalho (presidente, médico, olheiro…), não "Comunicado Oficial" em tudo.
   - Campeão: festa na tela ao ganhar, e a mensagem mostra a campanha inteira (jogos, placares, artilheiros,
     final, premiação e reputação).
   - Risco de lesão: ficha de cada jogador (jogos seguidos, energia, idade, risco, quando é o próximo jogo),
     com Poupar e Ver ficha.
   - Relatório do olheiro: os jogadores indicados viram cartões clicáveis (Ver ficha, Negociar, Scout).
   - Conquista desbloqueada: botão para a Sala de Troféus, onde ficam as conquistas.
   - Bandeira da nacionalidade (bandeiraHtml) usada nos cartões.
   ===================================================================== */
(function(){
  'use strict';
  if (typeof render !== 'function' || typeof inbox !== 'function') return;
  const H = s => (typeof esc === 'function' ? esc(String(s == null ? '' : s)) : String(s == null ? '' : s));
  const din = v => (typeof dinheiro === 'function' ? dinheiro(v) : v);
  const norm = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const brasao = (t, w) => (t && typeof crest === 'function' ? crest(t, w) : '');
  const ano = temp => (S.anoIni || 2026) + (temp || S.temporada) - 1;

  /* ---------- bandeira ---------- */
  function bandeiraHtml(p, w){
    const nac = p && (p.nac || p.pais); if (!nac) return '';
    const P = window.PAISES_FOOTVR, u = P && P.bandeira(nac, 40);
    const nome = (P && P.canon(nac)) || nac;
    return u ? `<img class="mr-flag" src="${u}" width="${w || 18}" height="${Math.round((w || 18) * .67)}" alt="${H(nome)}" title="${H(nome)}" loading="lazy">` : '';
  }
  window.bandeiraHtml = bandeiraHtml;

  /* ---------- quem fala ---------- */
  function fisio(){
    const L = (typeof PROFISSIONAIS_COMISSAO !== 'undefined' && PROFISSIONAIS_COMISSAO.fisio) || [];
    const id = S.comissao && S.comissao.fisio;
    return L.find(x => x.id === id) || L[0] || { nome: 'Departamento médico', cargo: '' };
  }
  function remetente(m){
    if (m.de) return m.de;
    const clube = (meu() || {}).name || 'clube', t = m.titulo || '';
    const ol = t.match(/Relat[oó]rio de (.+?):/); if (ol) return `${ol[1]} · olheiro do ${clube}`;
    if (/Campe[aã]o/i.test(t)) return `Presidência do ${clube}`;
    if (/Conquista desbloqueada/i.test(t)) return 'Sua carreira · Sala de Troféus';
    if (m.tipo === 'med') { const f = fisio(); return `${f.nome}${f.cargo ? ' · ' + f.cargo : ''}`; }
    if (m.tipo === 'dir') return `Diretoria do ${clube}`;
    return null;
  }

  /* ---------- premiação e títulos ---------- */
  if (typeof premiar === 'function') {
    const _p = premiar;
    premiar = function(t, v){
      const r = _p.apply(this, arguments);
      try { if (t && t.id === S.user && v > 0) (S._premioLog = S._premioLog || []).push({ v, temp: S.temporada, dia: S.dia }); } catch (e) {}
      return r;
    };
  }
  const PREMIO_FIXO = { 'Estadual': 5000, 'Recopa do Brasil': 3000 };

  function ehDoTitulo(tit, r){
    const d = r.d || {}, j = (r.jogos || []).find(x => x.h === S.user || x.a === S.user); if (!j) return null;
    const n = tit.nome || '';
    let ok;
    if (n === 'Estadual') ok = d.tipo === 'est' || j.compK === 'est';
    else if (/^S[ée]rie/.test(n)) ok = d.tipo === 'liga';
    else if (n === 'Copa') ok = d.tipo === 'copa';
    else {
      let rot = ''; try { rot = norm(typeof rotuloDia === 'function' ? rotuloDia(d) : ''); } catch (e) {}
      const alvo = [n, (tit.det || '').replace(/\s\d{4}$/, '')].map(norm).filter(Boolean);
      ok = alvo.some(a => rot.includes(a) || a.includes(rot.split(',')[0] || '###'));
    }
    return ok ? { d, j } : null;
  }
  // diário compacto dos jogos do seu time (o jogo só guarda os últimos dias em S.resultados)
  if (typeof aplicarResultado === 'function') {
    const _ar = aplicarResultado;
    aplicarResultado = function(pt){
      const r = _ar.apply(this, arguments);
      try {
        if (pt && (pt.h === S.user || pt.a === S.user) && !(live && live.amistoso && live.meu === pt)) {
          const nomeDe = g => { const L = pt.lados && pt.lados[g.t], t = L && S.teams[L.tid], p = t && typeof jog === 'function' ? jog(t, g.pid) : null; return p ? p.name : (g.nome || ''); };
          const gh = pt.gols.filter(g => g.t === 'h').length, ga = pt.gols.length - gh;
          const pen = Array.isArray(pt.pen) ? { h: pt.pen[0], a: pt.pen[1] } : pt.pen || null;
          const d = Object.assign({}, S.calendario[S.dia] || {});
          (S._diario = S._diario || []).push({ temp: S.temporada, dia: S.dia, d, jogos: [{ h: pt.h, a: pt.a, gh, ga, pen, compK: pt.compK, gols: pt.gols.map(g => ({ t: g.t, nome: nomeDe(g) })) }] });
          S._diario = S._diario.filter(x => x.temp >= S.temporada - 1).slice(-160);
        }
      } catch (e) {}
      return r;
    };
  }
  function campanha(tit){
    const doDiario = (S._diario || []).filter(x => x.temp === tit.temporada), dias = new Set(doDiario.map(x => x.dia));
    const antigos = tit.temporada === S.temporada ? (S.resultados || []).filter(r => !doDiario.length || !dias.has(S.calendario.indexOf(r.d))) : [];
    const jogos = doDiario.concat(doDiario.length ? [] : antigos).map(r => ehDoTitulo(tit, r)).filter(Boolean);
    const c = { jogos: [], v: 0, e: 0, d: 0, gp: 0, gc: 0, art: {}, maior: null };
    jogos.forEach(({ d, j }) => {
      const casa = j.h === S.user, lado = casa ? 'h' : 'a', opp = S.teams[casa ? j.a : j.h];
      const gp = casa ? j.gh : j.ga, gc = casa ? j.ga : j.gh;
      let res = gp > gc ? 'V' : gp < gc ? 'D' : 'E', penTxt = '';
      if (j.pen && res === 'E') { const pn = Array.isArray(j.pen) ? { h: j.pen[0], a: j.pen[1] } : j.pen, pp = casa ? pn.h : pn.a, pc = casa ? pn.a : pn.h; if (pp != null) { penTxt = ` (${pp}–${pc} pên.)`; res = pp > pc ? 'V' : 'D'; } }
      c[res === 'V' ? 'v' : res === 'D' ? 'd' : 'e']++; c.gp += gp; c.gc += gc;
      (j.gols || []).filter(g => g.t === lado).forEach(g => { c.art[g.nome] = (c.art[g.nome] || 0) + 1; });
      let fase = ''; try { fase = String(rotuloDia(d)).split(',').slice(1).join(',').trim() || String(rotuloDia(d)); } catch (e) {}
      const item = { fase, opp, casa, gp, gc, res, penTxt };
      c.jogos.push(item);
      if (res === 'V' && (!c.maior || gp - gc > c.maior.gp - c.maior.gc)) c.maior = item;
    });
    c.artilheiros = Object.entries(c.art).sort((a, b) => b[1] - a[1]).slice(0, 3);
    c.final = c.jogos[c.jogos.length - 1] || null;
    return c;
  }
  function tituloDaMsg(m){
    if (m.tituloRef != null && S.titulos[m.tituloRef]) return S.titulos[m.tituloRef];
    const alvo = norm((m.titulo || '').replace(/^.*Campe[aã]o:\s*/i, ''));
    const t = (S.titulos || []).find(x => x.temporada === m.temp && (norm(x.det) === alvo || norm(x.nome) === alvo || alvo.includes(norm(x.nome))));
    return t || null;
  }
  const chipRes = r => `<i class="mr-res ${r}">${r}</i>`;
  function htmlTitulo(m){
    const t = tituloDaMsg(m); if (!t) return null;
    const c = campanha(t), clube = S.teams.find(x => x.name === t.clube) || meu();
    const premio = t.premio != null ? t.premio : PREMIO_FIXO[t.nome];
    const nome = t.det || t.nome, j = c.jogos.length, apr = j ? Math.round((c.v * 3 + c.e) / (j * 3) * 100) : 0;
    const linhas = c.jogos.map(x => `<div class="mr-jogo ${x === c.final ? 'final' : ''}"><span class="mr-fase">${H(x.fase || '')}${x === c.final ? ' · <b>decisão</b>' : ''}</span><span class="mr-adv">${brasao(x.opp, 18)} ${x.casa ? '' : '@ '}${H(x.opp ? x.opp.name : '?')}</span><b class="mr-placar">${x.gp} × ${x.gc}${H(x.penTxt)}</b>${chipRes(x.res)}</div>`).join('');
    return `<div class="mr-tit">
      <div class="mr-tit-top"><div class="mr-taca">🏆</div><div><span>Campeão · ${ano(t.temporada)}</span><b>${H(nome)}</b><em>${brasao(clube, 20)} ${H(t.clube || '')} · técnico ${H(S.tecnico || '')}</em></div></div>
      <p class="mr-carta">"Parabéns, ${H(S.tecnico || 'professor')}. Em nome de toda a diretoria e da torcida: esse título é seu e do grupo. ${premio ? `A premiação de <b>${din(premio)}</b> já entrou no caixa do clube.` : ''} Agora é pensar no próximo."<br><small>— Presidência do ${H(t.clube || '')}</small></p>
      <div class="mr-kpis">
        <div><span>Campanha</span><b>${c.v}V · ${c.e}E · ${c.d}D</b></div>
        <div><span>Aproveitamento</span><b>${j ? apr + '%' : '—'}</b></div>
        <div><span>Gols</span><b>${c.gp} pró · ${c.gc} contra</b></div>
        <div class="ouro"><span>Premiação</span><b>${premio ? din(premio) : 'não informada'}</b></div>
      </div>
      ${c.artilheiros.length ? `<div class="mr-art"><span>Artilheiros do time</span>${c.artilheiros.map(([n, g], i) => `<b>${i === 0 ? '⚽ ' : ''}${H(n)} <small>${g} gol${g > 1 ? 's' : ''}</small></b>`).join('')}</div>` : ''}
      ${c.maior ? `<p class="mr-nota">Maior vitória: ${c.maior.gp} × ${c.maior.gc} sobre o ${H(c.maior.opp ? c.maior.opp.name : '')}${c.maior.fase ? ` (${H(c.maior.fase)})` : ''}.</p>` : ''}
      <h4 class="mr-h">O caminho até o título</h4>
      ${linhas || '<p class="mr-nota">Os jogos desta campanha não ficaram registrados neste save.</p>'}
      <div class="mr-acts"><button type="button" class="mr-btn" data-mr-tela="trofeus">🏆 Ver na Sala de Troféus</button></div>
    </div>`;
  }

  /* festa na tela quando um título novo aparece */
  function checarTitulos(){
    if (!S || !Array.isArray(S.titulos)) return;
    const n = S.titulos.length;
    if (S._titVistos == null || S._titVistos > n) { S._titVistos = n; return; }
    if (n === S._titVistos) return;
    const novos = (S._premioLog || []).filter(x => !x.usado && x.temp === S.temporada && x.dia >= S.dia - 2);   // só o prêmio do dia do título
    for (let i = S._titVistos; i < n; i++) {
      const t = S.titulos[i];
      if (t.premio == null) { const v = novos.reduce((a, x) => a + x.v, 0); if (v) { t.premio = v; novos.forEach(x => x.usado = true); } }
      if (t.dia == null) t.dia = S.dia;
      const nome = t.det || t.nome;
      let msg = (S.inbox || []).find(m => m.tituloRef == null && /Campe[aã]o/i.test(m.titulo || '') && m.temp === S.temporada && norm(m.titulo).includes(norm(nome)));
      if (!msg) msg = inbox('dir', `Campeão: ${nome}`, '', {});
      msg.tituloRef = i; msg.titulo = `🏆 Campeão: ${nome}`; msg.lida = false;
      const c = campanha(t);
      msg.texto = `${t.clube} campeão${c.jogos.length ? ` com ${c.v} vitória${c.v === 1 ? '' : 's'}, ${c.e} empate${c.e === 1 ? '' : 's'} e ${c.d} derrota${c.d === 1 ? '' : 's'}` : ''}${t.premio ? `. Premiação de ${din(t.premio)} no caixa` : ''}.`;
      (S._festa = S._festa || []).push(i);
    }
    S._titVistos = n;
    try { if (typeof salvar === 'function') salvar(); } catch (e) {}
  }
  function festa(){
    if (!S._festa || !S._festa.length || document.getElementById('mr-festa')) return;
    if (typeof live !== 'undefined' && live && !live.fim) return;   // espera o jogo acabar
    const i = S._festa.shift(), t = S.titulos[i]; if (!t) return;
    const c = campanha(t), clube = S.teams.find(x => x.name === t.clube) || meu(), msg = (S.inbox || []).find(m => m.tituloRef === i);
    const premio = t.premio != null ? t.premio : PREMIO_FIXO[t.nome];
    const conf = Array.from({ length: 70 }, (_, k) => `<i style="left:${Math.random() * 100}%;background:${['#facc15', clube.c1 || '#7a1c2e', clube.c2 || '#0f6b3c', '#fff'][k % 4]};animation-delay:${(Math.random() * 2.5).toFixed(2)}s;animation-duration:${(2.6 + Math.random() * 2).toFixed(2)}s"></i>`).join('');
    const d = document.createElement('div'); d.id = 'mr-festa';
    d.innerHTML = `<div class="mr-conf">${conf}</div><div class="mr-fbox" role="dialog" aria-modal="true">
      <div class="mr-fbrasao">${brasao(clube, 74)}</div>
      <div class="mr-ftaca">🏆</div>
      <span class="mr-fano">${ano(t.temporada)}</span>
      <h2>CAMPEÃO!</h2>
      <b class="mr-fcomp">${H(t.det || t.nome)}</b>
      <div class="mr-fkpi">${c.jogos.length ? `<div><b>${c.v}</b><span>vitória${c.v === 1 ? '' : 's'}</span></div><div><b>${c.e}</b><span>empate${c.e === 1 ? '' : 's'}</span></div><div><b>${c.d}</b><span>derrota${c.d === 1 ? '' : 's'}</span></div><div><b>${c.gp}</b><span>gols</span></div>` : ''}${premio ? `<div class="ouro"><b>${din(premio)}</b><span>premiação</span></div>` : ''}</div>
      ${c.final ? `<p>Decisão: ${H(t.clube)} ${c.final.gp} × ${c.final.gc} ${H(c.final.opp ? c.final.opp.name : '')}${H(c.final.penTxt)}</p>` : ''}
      <div class="mr-facts">${msg ? `<button type="button" class="mr-btn ouro" data-mr-msg="${H(msg.id)}">Ver a campanha completa</button>` : ''}<button type="button" class="mr-btn" data-mr-tela="trofeus">Sala de Troféus</button><button type="button" class="mr-btn" data-mr-fechar>Fechar</button></div>
    </div>`;
    document.body.appendChild(d);
    try { if (typeof salvar === 'function') salvar(); } catch (e) {}
  }

  /* ---------- risco de lesão ---------- */
  function htmlRisco(m){
    const time = meu(), nomes = (m.texto || '').split(/;\s*|\.\s+Jogando/)[0] ? (m.texto || '').split('. Jogando')[0].split(/;\s*/).map(s => s.replace(/\s*\(.*$/, '').trim()) : [];
    const lista = nomes.map(n => (time.players || []).find(p => p.name === n)).filter(Boolean);
    if (!lista.length) return null;
    const f = fisio();
    const prox = (() => { try { const pr = typeof proximoConfrontoReal === 'function' ? proximoConfrontoReal(time) : null; return pr && pr.opp ? `${pr.casa ? '' : '@ '}${pr.opp.name}${pr.compNome ? ' · ' + pr.compNome : ''}` : ''; } catch (e) { return ''; } })();
    const corE = v => v >= 80 ? '#10b981' : v >= 60 ? '#f59e0b' : '#ef4444';
    const titular = p => (time.lineup || []).some(id => String(id) === String(p.id));
    return `<div class="mr-med">
      <p class="mr-carta">"Professor, ${lista.length > 1 ? 'esses jogadores estão' : 'esse jogador está'} no limite. Pelos nossos exames, ${lista.length > 1 ? 'eles correm' : 'ele corre'} risco alto de lesão muscular se ${lista.length > 1 ? 'jogarem' : 'jogar'} de novo sem descanso. Minha recomendação é poupar${prox ? ` no próximo jogo (<b>${H(prox)}</b>)` : ' no próximo jogo'}."<br><small>— ${H(f.nome)}${f.cargo ? ', ' + H(f.cargo) : ''}</small></p>
      ${lista.map(p => { const r = typeof nivelRisco === 'function' ? nivelRisco(p) : 'alto';
        return `<div class="mr-pl">
          <div class="mr-pl-top">${bandeiraHtml(p)}<b>${H(p.name)}</b><small>${H(p.pos)} · ${p.age} anos · OVR ${p.ovr}</small><span class="mr-risco ${r === 'alto' ? 'alto' : r === 'médio' ? 'medio' : ''}">risco ${H(r)}</span></div>
          <div class="mr-pl-dados">
            <div><span>Jogos seguidos</span><b>${p.seq || 0}</b></div>
            <div><span>Energia</span><b style="color:${corE(p.energy)}">${Math.round(p.energy)}%</b></div>
            <div><span>Situação</span><b>${titular(p) ? 'titular escalado' : 'fora do time titular'}</b></div>
          </div>
          <div class="mr-acts"><button type="button" class="mr-btn ouro" data-mr-poupar="${H(p.id)}" ${titular(p) ? '' : 'disabled'}>${titular(p) ? 'Poupar no próximo jogo' : 'Já está fora do time'}</button><button type="button" class="mr-btn" data-acao="ver-jog" data-v="${H(p.id)}" data-t="${S.user}">Ver ficha</button></div>
        </div>`; }).join('')}
    </div>`;
  }

  /* ---------- relatório do olheiro ---------- */
  const _inbox = inbox;
  inbox = function(tipo, titulo){
    const item = _inbox.apply(this, arguments);
    try {
      const ol = String(titulo || '').match(/Relat[oó]rio de (.+?):/);
      if (ol && S.scout) { const o = (S.scout.olheiros || []).find(x => x.nome === ol[1] && x.relatorio); if (o) item.rel = JSON.parse(JSON.stringify(o.relatorio.itens || [])); }
    } catch (e) {}
    return item;
  };
  function itensRelatorio(m){
    if (m.rel) return m.rel;
    const ol = (m.titulo || '').match(/Relat[oó]rio de (.+?):/), o = ol && S.scout && (S.scout.olheiros || []).find(x => x.nome === ol[1] && x.relatorio);
    const partes = [...(m.texto || '').matchAll(/([^:;]+?) \((\w+), (\d+) anos, ([^)]+)\)/g)].map(x => ({ nome: x[1].trim(), pos: x[2], idade: +x[3], clube: x[4].trim() }));
    if (o && partes.every(x => o.relatorio.itens.some(i => i.nome === x.nome))) return o.relatorio.itens;
    return partes.map(x => { const t = S.teams.find(tt => tt.name === x.clube), p = t && (t.players || []).find(q => q.name === x.nome);
      return { ...x, pid: p ? p.id : null, tid: t ? S.teams.indexOf(t) : null, ovr: p ? p.ovr : null }; });
  }
  function htmlScout(m){
    const itens = itensRelatorio(m); if (!itens.length) return null;
    return `<div class="mr-sc">${itens.map(x => {
      const t = x.tid != null ? S.teams[x.tid] : null, p = t && (t.players || []).find(q => String(q.id) === String(x.pid));
      const pot = x.potLo != null ? (x.potLo === x.potHi ? x.potLo : `${x.potLo}–${x.potHi}`) : '';
      return `<div class="mr-sc-c">
        <div class="mr-sc-h">${x.ovr != null ? `<span class="o">${x.ovr}</span>` : ''}<div><b>${p ? bandeiraHtml(p) : ''} ${H(x.nome)}</b><small>${H(x.pos)} · ${x.idade} anos${p && p.nac ? ' · ' + H(p.nac) : ''}</small><small>${brasao(t, 14)} ${H(x.clube)}</small></div></div>
        ${pot ? `<div class="mr-sc-pot"><span>Potencial estimado</span><b>${pot}</b></div>` : ''}
        ${x.coment ? `<p>${H(x.coment)}</p>` : ''}
        ${p ? `<div class="mr-acts"><button type="button" class="mr-btn" data-acao="ver-jog" data-v="${H(p.id)}" data-t="${x.tid}">Ver ficha</button><button type="button" class="mr-btn ouro" data-acao="neg" data-v="${H(p.id)}" data-t="${x.tid}">Negociar</button></div>` : '<p class="mr-nota">Já mudou de clube.</p>'}
      </div>`; }).join('')}</div>
      <div class="mr-acts"><button type="button" class="mr-btn" data-mr-scout>🕵️ Abrir Mercado › Scout</button></div>`;
  }

  /* ---------- conquista ---------- */
  function htmlConquista(m){
    const total = typeof LISTA_CONQUISTAS_TECNICO !== 'undefined' ? LISTA_CONQUISTAS_TECNICO.length : 0, feitas = Object.keys(S.conquistas || {}).length;
    return `<div class="mr-conq"><div class="mr-conq-ico">🎖️</div><div><b>${H((m.titulo || '').replace(/^.*Conquista desbloqueada:\s*/, ''))}</b><p>${H(m.texto || '')}</p>
      ${total ? `<div class="mr-bar"><i style="width:${Math.round(feitas / total * 100)}%"></i></div><small>${feitas} de ${total} conquistas da carreira</small>` : ''}</div></div>
      <div class="mr-acts"><button type="button" class="mr-btn ouro" data-mr-tela="trofeus">Ver todas as conquistas (Carreira › Sala de Troféus)</button></div>`;
  }

  /* ---------- aplicar na mensagem aberta ---------- */
  function enriquecer(){
    if (typeof tela === 'undefined' || tela !== 'inbox' || !S) return;
    const sel = (S.inbox || []).find(x => String(x.id) === String(ui.inboxSelId)); if (!sel) return;
    const hd = document.querySelector('.inbox-v3-header-text span');
    const rem = remetente(sel);
    if (hd && rem && /Comunicado Oficial/.test(hd.textContent)) hd.textContent = hd.textContent.replace('Comunicado Oficial', rem);
    const card = document.querySelector('.inbox-v3-letter-card'); if (!card || card.dataset.mr || card.dataset.pc) return;
    let html = null;
    try {
      const t = sel.titulo || '';
      if (/Campe[aã]o/i.test(t) && !/Conquista/.test(t)) html = htmlTitulo(sel);
      else if (t === 'Risco de lesão') html = htmlRisco(sel);
      else if (/Relat[oó]rio de .+?:/.test(t)) html = htmlScout(sel);
      else if (/Conquista desbloqueada/.test(t)) html = htmlConquista(sel);
    } catch (e) { console.warn('mensagens-ricas', e); }
    if (!html) return;
    card.dataset.mr = '1'; card.innerHTML = html;
  }

  document.addEventListener('click', e => {
    const b = e.target.closest('[data-mr-tela],[data-mr-msg],[data-mr-fechar],[data-mr-poupar],[data-mr-scout]'); if (!b) return;
    e.preventDefault(); e.stopPropagation();
    const f = document.getElementById('mr-festa');
    if (b.hasAttribute('data-mr-fechar')) { if (f) f.remove(); return; }
    if (f) f.remove();
    if (b.dataset.mrTela) { tela = b.dataset.mrTela; render(); window.scrollTo(0, 0); return; }
    if (b.dataset.mrMsg) { tela = 'inbox'; ui.inboxFiltro = 'todas'; ui.inboxSelId = b.dataset.mrMsg; const m = S.inbox.find(x => String(x.id) === b.dataset.mrMsg); if (m) m.lida = true; render(); return; }
    if (b.hasAttribute('data-mr-scout')) { tela = 'mercado'; ui.mercado = 'scout'; render(); window.scrollTo(0, 0); return; }
    if (b.dataset.mrPoupar) {
      const m = meu(), id = b.dataset.mrPoupar, p = m.players.find(x => String(x.id) === id);
      if (p && typeof pouparJogador === 'function') pouparJogador(p, 1);
      else {
        if (p) p.poupado = 1;
        m.lineup = (m.lineup || []).map(x => String(x) === id ? null : x);
        if (Array.isArray(m.bancoRelacionados)) m.bancoRelacionados = m.bancoRelacionados.filter(x => String(x) !== id);
      }
      // coloca o melhor reserva disponível da mesma posição
      const i = (m.lineup || []).indexOf(null);
      if (i >= 0 && p) {
        const usados = new Set(m.lineup.filter(Boolean).map(String));
        const res = m.players.filter(q => !usados.has(String(q.id)) && String(q.id) !== id && (typeof disponivel !== 'function' || disponivel(q)) && q.pos === p.pos).sort((a, c) => c.ovr - a.ovr)[0];
        if (res) { m.lineup[i] = res.id; m.bancoRelacionados = (m.bancoRelacionados || []).filter(x => String(x) !== String(res.id)); if (typeof aviso === 'function') aviso(`🛑 ${p.name} poupado e fora da relação. ${res.name} entra no time.`); }
        else if (typeof aviso === 'function') aviso(`🛑 ${p.name} poupado e fora da relação. Escolha o substituto em Táticas.`);
      } else if (p && typeof aviso === 'function') {
        aviso(`🛑 ${p.name} poupado e fora da relação do próximo jogo.`);
      }
      try { if (typeof salvar === 'function') salvar(); } catch (e2) {}
      render();
    }
  }, true);

  /* bandeira ao lado do nome em todo jogador clicável (cartões do elenco, listas, mercado…) */
  function acharJog(id, t){
    const tm = S.teams.find(x => String(x.id) === String(t)) || S.teams[+t];
    let p = tm && (tm.players || []).find(q => String(q.id) === String(id));
    if (!p) p = (S.mercado || []).find(q => String(q.id) === String(id)) || (S.livres || []).find(q => String(q.id) === String(id));
    return p;
  }
  // põe a bandeira antes do primeiro texto com o nome do jogador dentro de "raiz"; devolve se achou
  function marcarNome(raiz, p){
    if (!raiz || !p || !(p.nac || p.pais)) return false;
    const w = document.createTreeWalker(raiz, NodeFilter.SHOW_TEXT); let n;
    while ((n = w.nextNode())) {
      if (!n.nodeValue.includes(p.name)) continue;
      const ant = n.previousSibling; if (ant && ant.classList && ant.classList.contains('mr-flag')) return true;
      if (n.parentElement && n.parentElement.closest('.mr-flag, [title="Ver ficha"] svg, option, select')) continue;
      const i = n.nodeValue.indexOf(p.name), antes = n.splitText(i);
      const tmp = document.createElement('span'); tmp.innerHTML = bandeiraHtml(p, 16);
      if (tmp.firstChild) antes.parentNode.insertBefore(tmp.firstChild, antes);
      return true;
    }
    return false;
  }
  function bandeirasNaTela(){
    if (!S || !S.teams) return;
    // 1) elemento clicável do jogador (ou o cartão em volta dele, até 4 níveis acima)
    document.querySelectorAll('[data-acao="ver-jog"][data-v],[data-acao="neg"][data-v],[data-acao="sondar"][data-v],[data-acao="comparar-jog"][data-v],[data-acao="venda-abrir"][data-v]').forEach(el => {
      if (el.dataset.mrBand) return; el.dataset.mrBand = '1';
      const p = acharJog(el.dataset.v, el.dataset.t != null ? el.dataset.t : S.user); if (!p) return;
      let raiz = el;
      for (let i = 0; i < 5 && raiz; i++, raiz = raiz.parentElement) { if (raiz.dataset && raiz.dataset.mrCard === String(p.id)) return; if (marcarNome(raiz, p)) { if (raiz.dataset) raiz.dataset.mrCard = String(p.id); return; } }
    });
    // 2) Táticas: os nomes do seu elenco não têm botão de ficha; casa pelo nome
    if (typeof tela !== 'undefined' && tela === 'tatica') {
      const area = document.querySelector('.fm-content') || document.querySelector('main') || document.body;
      const porNome = new Map((meu().players || []).map(p => [p.name, p]));
      const w = document.createTreeWalker(area, NodeFilter.SHOW_TEXT), alvos = []; let n;
      while ((n = w.nextNode())) { const t = n.nodeValue.trim(); if (porNome.has(t)) alvos.push([n, porNome.get(t)]); }
      alvos.forEach(([n, p]) => {
        const ant = n.previousSibling; if (ant && ant.classList && ant.classList.contains('mr-flag')) return;
        if (!(p.nac || p.pais) || (n.parentElement && n.parentElement.closest('select, option, svg, .mr-flag'))) return;
        const tmp = document.createElement('span'); tmp.innerHTML = bandeiraHtml(p, 14);
        if (tmp.firstChild) n.parentNode.insertBefore(tmp.firstChild, n);
      });
    }
  }

  /* dia sem jogo do seu time: nada de tela "Ao vivo" vazia.
     - nenhum jogo no dia (ex.: data do Carioca depois que ele acabou): o dia passa e você fica onde estava;
     - só outros times jogam: vai direto para os resultados. */
  if (typeof iniciarDia === 'function') {
    const _id = iniciarDia;
    iniciarDia = function(){
      let jogos = null;
      try { jogos = jogosDoDia(S.calendario[S.dia]).filter(j => j && S.teams[j.h] && S.teams[j.a]); } catch (e) {}
      if (!jogos || jogos.some(j => j.h === S.user || j.a === S.user)) return _id.apply(this, arguments);
      const voltar = tela === 'jogo' || tela === 'resultados' ? 'hub' : tela, dataTxt = (() => { try { return typeof dataCompletaDia === 'function' ? dataCompletaDia(S.dia) : ''; } catch (e) { return ''; } })();
      const r = _id.apply(this, arguments);
      try {
        if (!live || live.meu) return r;
        if (!jogos.length) {
          live = null; tela = voltar; render();
          if (typeof aviso === 'function') aviso(`${dataTxt ? dataTxt + ': ' : ''}dia sem jogos. O calendário avançou.`);
        } else {
          if (live.res) window._ultimosResultadosLive = { res: live.res, d: live.d, meu: null };
          ui.comando = false; tela = 'resultados'; try { salvar(); } catch (e) {} render(); window.scrollTo(0, 0);
          if (typeof aviso === 'function') aviso('Seu time folgou hoje. Veja os resultados da rodada.');
        }
      } catch (e) { console.warn('dia sem jogo', e); }
      return r;
    };
  }

  /* ---------- renovação: não renovar (deixar acabar) e nada de renovar emprestado ---------- */
  const emprestadoAqui = p => p && p.emp !== undefined && p.emp !== null && p.emp !== S.user;
  const donoNome = p => { const t = S.teams.find(x => x.id === p.emp) || S.teams[p.emp]; return t ? t.name : 'outro clube'; };
  if (typeof abrirNeg === 'function') {
    const _an = abrirNeg;
    abrirNeg = function(pid, tid, renov){
      if (renov) {
        const p = (meu().players || []).find(x => String(x.id) === String(pid));
        if (emprestadoAqui(p)) { if (typeof aviso === 'function') aviso(`${p.name} está emprestado pelo ${donoNome(p)}. Não dá para renovar o contrato de quem não é seu; para ficar com ele, negocie a compra com o ${donoNome(p)}.`); return; }
      }
      return _an.apply(this, arguments);
    };
  }
  function ajustarRenovacoes(){
    if (!S || !S.teams) return;
    const m = meu();
    // botões "Renovar" nas listas
    document.querySelectorAll('[data-acao="renovar"][data-v]').forEach(b => {
      if (b.dataset.mrRen) return; b.dataset.mrRen = '1';
      const p = (m.players || []).find(x => String(x.id) === String(b.dataset.v)); if (!p) return;
      if (emprestadoAqui(p)) { b.outerHTML = `<span class="mr-tag emp" title="Emprestado: o contrato é com o ${H(donoNome(p))}">🔁 Emprestado · ${H(donoNome(p))}</span>`; return; }
      const vizinho = b.parentElement && b.parentElement.querySelector('[data-acao="toggle-deixar-expirar"]');
      if (vizinho) return;   // a ficha já tem o botão
      if (p.deixarExpirar) b.outerHTML = `<span class="mr-tag sai" title="Você decidiu não renovar">📋 Não renova · sai livre</span><button type="button" class="btn peq fant" data-acao="toggle-deixar-expirar" data-v="${H(p.id)}">Desfazer</button>`;
      else b.insertAdjacentHTML('afterend', `<button type="button" class="btn peq fant" data-acao="toggle-deixar-expirar" data-v="${H(p.id)}" title="Deixar o contrato acabar: ele sai livre no fim da temporada">Não renovar</button>`);
    });
    // modal de renovação: opção de não renovar
    const neg = ui.neg;
    if (neg && neg.renov) {
      document.querySelectorAll('[data-acao="fechar-neg"]').forEach(b => {
        if (b.parentElement.querySelector('[data-mr-naorenova]')) return;
        b.insertAdjacentHTML('afterend', `<button type="button" class="btn fant" data-mr-naorenova="${H(neg.pid)}" title="Ele cumpre o contrato e sai livre no fim">Não renovar · deixar o contrato acabar</button>`);
      });
    }
  }
  document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('[data-mr-naorenova]'); if (!b) return;
    e.preventDefault(); e.stopImmediatePropagation();
    const p = (meu().players || []).find(x => String(x.id) === b.dataset.mrNaorenova); if (!p) return;
    p.deixarExpirar = true; ui.neg = null;
    if (typeof aviso === 'function') aviso(`Combinado: o contrato de ${p.name} não será renovado. Ele cumpre o vínculo e sai livre no fim.`);
    try { if (typeof salvar === 'function') salvar(); } catch (e2) {}
    if (typeof renderModal === 'function') renderModal(); render();
  }, true);
  if (typeof renderModal === 'function') { const _rm = renderModal; renderModal = function(){ const r = _rm.apply(this, arguments); setTimeout(() => { try { ajustarRenovacoes(); } catch (e) {} }, 0); return r; }; }

  /* nacionalidade que falta: jogador de clube brasileiro sem país cadastrado é brasileiro
     (é o que bandeiraJog do jogo já assumia); marca nacV='inferida' para não confundir com dado real */
  const DIVS_BR = ['A', 'B', 'C', 'D', 'L'];
  function completarNacionalidades(soMeu){
    if (!S || !S.teams) return;
    (soMeu ? [meu()] : S.teams).forEach(t => {
      if (!t || !DIVS_BR.includes(t.div)) return;
      (t.players || []).forEach(p => { if (!p.nac && !p.pais) { p.nac = 'Brasil'; p.nacV = 'inferida'; } });
    });
  }
  let nacFeita = false;

  /* ---------- janela de transferências: proposta só com a janela aberta ---------- */
  // fora da janela não chega proposta (venda, empréstimo, exterior), as pendentes expiram e nada pode ser aceito.
  // Jogador sem contrato continua podendo ser contratado a qualquer momento (regra do jogo).
  const janelaOk = () => typeof janelaAberta !== 'function' || janelaAberta();
  try { if (typeof ACOES_JANELA !== 'undefined') ['aceitar', 'aceitar-ext', 'aceitar-pemp', 'aceitar-troca', 'aceitar-emprestimo-sobretaxa', 'inbox-aceitar-prop', 'prop-neg', 'venda-aceitar', 'deal-aceitar', 'deal-enviar'].forEach(a => { if (!ACOES_JANELA.includes(a)) ACOES_JANELA.push(a); }); } catch (e) {}
  function expirarPropostas(){
    if (!S || !Array.isArray(S.propostas)) return;
    // proposta nova não expira no mesmo dia em que chegou: marca o dia de chegada antes de checar a janela
    S.propostas.forEach(pr => { if (pr && pr.criadoDia == null) pr.criadoDia = S.dia; });
    if (janelaOk() || !S.propostas.length) return;
    const fica = S.propostas.filter(pr => pr.prox || pr.acordo || pr.criadoDia >= S.dia), n = S.propostas.length - fica.length;
    S.propostas = fica; if (!n) return;
    if (!S._janelaAvisada || S._janelaAvisada !== `${S.temporada}-${typeof proximaJanela === 'function' ? proximaJanela() : ''}`) {
      S._janelaAvisada = `${S.temporada}-${typeof proximaJanela === 'function' ? proximaJanela() : ''}`;
      try { inbox('mer', 'Janela de transferências fechada', `A janela fechou e ${n === 1 ? 'a proposta pendente expirou' : `as ${n} propostas pendentes expiraram`}. Novas propostas só chegam quando a janela reabrir${typeof proximaJanela === 'function' ? ` (${proximaJanela()})` : ''}. Jogadores sem contrato podem ser contratados a qualquer momento.`); } catch (e) {}
    }
  }
  /* ---------- v3.99 · VALOR DAS PROPOSTAS ----------
     Antes cada gerador sorteava uma faixa sobre o valor (75–100%, 85–130%…): saía 32 mi por quem vale 43.
     Agora toda proposta de compra nasce perto do valor de mercado, e sobe para quem está em alta:
       · jovem com potencial alto (até 21 anos: +5% por ponto de potencial a crescer; até 23: metade)
       · boa fase (média das últimas notas), gols e assistências na temporada
       · revelação (até 21 anos e nota média 7+) — o clube paga bem mais (ex.: vale 20, oferecem 50–60)
     Jogador à venda ou insatisfeito recebe oferta um pouco menor. O teto (até onde o clube vai no "Pedir mais"
     ou na negociação) também sai daí. */
  const arredV = v => (typeof arred === 'function' ? arred(v) : Math.round(v / 100) * 100);
  function precoJusto(p){
    const v = typeof valor === 'function' ? valor(p) : 1000;
    const fm = typeof mediaNotas === 'function' ? mediaNotas(p) : null, cresce = Math.max(0, (p.pot || p.ovr) - p.ovr);
    let m = 1;
    if (p.age <= 21) m += Math.min(1.2, cresce * .05); else if (p.age <= 23) m += Math.min(.5, cresce * .025);
    if (fm) m += Math.max(-.12, Math.min(.35, (fm - 6.6) * .3));
    const ga = (p.goals || 0) + (p.ast || 0) * .6; if (ga >= 8) m += Math.min(.25, (ga - 8) * .02);
    if (p.age <= 21 && fm && fm >= 7) m += .25;
    return { v, m: Math.max(.95, Math.min(3, m)), revelacao: p.age <= 21 && ((fm && fm >= 7) || cresce >= 12) };
  }
  window.FOOTVR_PRECO_JUSTO = precoJusto;
  function normalizarPropostas(){
    if (!S || !Array.isArray(S.propostas)) return;
    const m = meu(), acordados = new Set(S.propostas.filter(x => x.acordo).map(x => String(x.pid)));
    const tiradas = new Set();   // v4.27: proposta descartada leva a mensagem junto (antes ficava "expirada")
    S.propostas = S.propostas.filter(pr => { const ok = filtroJusto(pr); if (!ok && pr) tiradas.add(String(pr.id)); return ok; });
    if (tiradas.size && Array.isArray(S.inbox)) S.inbox = S.inbox.filter(msg => !(msg && msg.propId != null && tiradas.has(String(msg.propId)) && (!msg.processada || msg.processada === 'expirada')));
    function filtroJusto(pr){
      if (pr._justo || pr.acordo || pr.tipo === 'emp' || pr.tipo === 'troca' || typeof pr.valor !== 'number') { pr._justo = 1; return true; }
      if (acordados.has(String(pr.pid))) return false;   // já tem acordo fechado com outro clube
      const p = typeof jog === 'function' ? jog(m, pr.pid) : null; if (!p) return true;
      const { v, m: mult } = precoJusto(p), justo = v * mult;
      const tc = pr.ext ? null : S.teams[pr.tid], ricoClube = !!pr.ext || (tc && ((tc.base || 0) >= 82 || (tc.caixa || 0) > justo * 4));   // clube grande/rico paga um pouco mais
      const faixa = p.aVenda ? [.92, 1.05] : (p.morale || 60) < 30 ? [.95, 1.1] : ricoClube ? [1.05, 1.35] : [1, 1.22];
      let nv = arredV(justo * (faixa[0] + Math.random() * (faixa[1] - faixa[0])));
      const t = pr.ext ? null : S.teams[pr.tid];
      if (t && typeof t.caixa === 'number' && t.caixa < nv) { if (t.caixa < v * .9) return false; nv = arredV(t.caixa * .95); }
      const antigo = pr.valor; pr.valor = nv; pr.max = arredV(Math.max(nv * 1.06, Math.min(justo * 1.35, nv * (1.12 + Math.random() * .18))));
      pr._justo = 1;
      if (antigo !== nv) (S.inbox || []).forEach(msg => { if (String(msg.propId) === String(pr.id) && msg.texto) msg.texto = msg.texto.split(din(antigo)).join(din(nv)); });
      return true;
    }
  }

  /* ---------- v3.99 · ACORDO PARA A PRÓXIMA JANELA ----------
     Com a janela fechada não chega proposta comum. Mas, de vez em quando, um clube propõe um acordo
     agora para levar o jogador quando a janela abrir. Aceitando, o jogador fica até a data e então se transfere. */
  function diaAbertura(){
    if (typeof janelaAberta !== 'function') return null;
    for (let i = S.dia + 1; i < (S.calendario || []).length; i++) if (janelaAberta(i)) return i;
    return null;
  }
  function dataTxtDia(i){ try { return typeof dataTxt === 'function' ? dataTxt(i, true) : (typeof proximaJanela === 'function' ? proximaJanela() : 'a abertura da janela'); } catch (e) { return 'a abertura da janela'; } }
  function propostaProxJanela(){
    if (!S || janelaOk() || Math.random() > .035) return;
    const m = meu(); if ((m.players || []).length <= 18) return;
    if ((S.propostas || []).some(x => x.prox && !x.acordo)) return;
    const dia = diaAbertura(); if (dia == null) return;
    const livres = m.players.filter(p => p.emp === undefined && !(S.propostas || []).some(x => String(x.pid) === String(p.id)));
    const destaque = livres.map(p => ({ p, j: precoJusto(p) })).sort((a, b) => (b.j.m * (b.p.ovr + 10)) - (a.j.m * (a.p.ovr + 10))).slice(0, 8);
    if (!destaque.length) return;
    const { p, j } = destaque[(Math.random() * destaque.length) | 0], justo = j.v * j.m;
    const clubes = S.teams.filter(t => t.id !== S.user && (t.caixa || 0) > justo && (typeof mediaOvr !== 'function' || mediaOvr(t) >= p.ovr - 8));
    if (!clubes.length) return;
    const t = clubes[(Math.random() * clubes.length) | 0], nv = arredV(justo * (1.02 + Math.random() * .2));
    const id = typeof uid === 'function' ? uid() : 'px' + Date.now();
    S.propostas.push({ id, pid: p.id, tid: t.id, valor: nv, max: arredV(nv * 1.2), expira: S.dia + 5, prox: true, efetiva: dia, _justo: 1 });
    inbox('mer', `Acordo para a próxima janela: ${t.name} quer ${p.name}`, `A janela está fechada, mas o ${t.name} propõe um acordo agora: ${din(nv)} por ${p.name}${j.revelacao ? ' (o clube o vê como revelação)' : ''}. Se você aceitar, ele continua no seu elenco e só se transfere quando a janela abrir, em ${dataTxtDia(dia)}. Responda em até 5 dias.`, { propId: id, pid: p.id, urgente: true, acordoProx: true });
  }
  // aceitar com a janela fechada: vira acordo (só para propostas "para a próxima janela")
  window.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('[data-acao="inbox-aceitar-prop"],[data-acao="aceitar"]'); if (!b || !S) return;
    const pr = (S.propostas || []).find(x => String(x.id) === String(b.dataset.v)); if (!pr || !pr.prox || janelaOk()) return;
    e.preventDefault(); e.stopImmediatePropagation();
    const p = jog(meu(), pr.pid), t = S.teams[pr.tid]; if (!p || !t) return;
    pr.acordo = true; pr.expira = 99999;
    S.propostas = S.propostas.filter(x => x === pr || String(x.pid) !== String(pr.pid));
    (S.inbox || []).forEach(m => { if (String(m.propId) === String(pr.id)) { m.processada = 'acordo'; m.urgente = false; m.lida = true; } });
    inbox('mer', `Acordo fechado: ${p.name} vai para o ${t.name}`, `Acordo de ${din(pr.valor)} assinado. ${p.name} continua com você até a abertura da janela (${dataTxtDia(pr.efetiva)}) e então se apresenta ao ${t.name}. O dinheiro entra no dia da transferência.`, { pid: p.id });
    if (typeof aviso === 'function') aviso(`Acordo fechado: ${p.name} vai para o ${t.name} em ${dataTxtDia(pr.efetiva)}.`);
    try { if (typeof salvar === 'function') salvar(); } catch (e2) {} render();
  }, true);
  // recusar ou deixar passar o prazo de uma proposta da próxima janela
  function limparProx(){ if (!S || !S.propostas) return; S.propostas = S.propostas.filter(pr => !pr.prox || pr.acordo || S.dia <= pr.expira); }
  // na data de abertura, o acordo vira transferência
  function cumprirAcordos(){
    if (!S || !janelaOk() || !(S.propostas || []).some(x => x.acordo)) return;
    const m = meu();
    S.propostas.filter(x => x.acordo && S.dia >= (x.efetiva || 0)).forEach(pr => {
      S.propostas = S.propostas.filter(x => x !== pr);
      const p = jog(m, pr.pid), t = S.teams[pr.tid];
      if (!p || !t) return;
      if (m.lineup) m.lineup = m.lineup.map(id => String(id) === String(p.id) ? null : id);
      if (m.bancoRelacionados) m.bancoRelacionados = m.bancoRelacionados.filter(id => String(id) !== String(p.id));
      m.caixa += pr.valor; t.caixa -= pr.valor;
      transferirJogador(p, m, t);
      S.propostas = S.propostas.filter(x => String(x.pid) !== String(p.id));
      try { if (typeof registrarTransf === 'function') registrarTransf({ de: m.name, para: t.name, nome: p.name, pos: p.pos, valor: pr.valor }); } catch (e) {}
      try { if (typeof noticia === 'function') noticia(`${p.name} se apresenta ao ${t.name}: acordo de ${din(pr.valor)} fechado antes da janela.`); } catch (e) {}
      inbox('mer', `${p.name} se transferiu para o ${t.name}`, `A janela abriu e o acordo foi cumprido: ${p.name} se apresentou ao ${t.name}. ${din(pr.valor)} entraram no caixa.`, { pid: p.id });
    });
  }

  if (typeof fimDoDia === 'function') {
    const _fd = fimDoDia;
    fimDoDia = function(){ const r = _fd.apply(this, arguments); try { limparProx(); expirarPropostas(); cumprirAcordos(); normalizarPropostas(); propostaProxJanela(); } catch (e) { console.warn('propostas', e); } return r; };
  }
  // "Pedir mais" / negociação: o teto do clube vem do valor justo (ver normalizarPropostas)
  // v3.99b: a mensagem da proposta é criada em sincronizarPropostasInbox; antes dela, aplica a janela e o valor justo
  // (antes a oferta do exterior nascia com a janela fechada, virava mensagem com valor inflado e depois sumia,
  //  deixando a mensagem "pendente" — e no dia seguinte vinha outra igual).
  function mensagensOrfas(){
    if (!S || !Array.isArray(S.inbox)) return;
    const ids = new Set((S.propostas || []).map(x => String(x.id)));
    S.inbox.forEach(msg => { if (msg && msg.propId != null && !msg.processada && !ids.has(String(msg.propId))) { msg.processada = 'expirada'; msg.urgente = false; } });
  }
  if (typeof sincronizarPropostasInbox === 'function') {
    const _sp = sincronizarPropostasInbox;
    sincronizarPropostasInbox = function(){
      try { expirarPropostas(); normalizarPropostas(); } catch (e) {}
      const r = _sp.apply(this, arguments);
      try { mensagensOrfas(); } catch (e) {}
      return r;
    };
  }
  ['gerarPropostas', 'gerarPropostasParaListados', 'propostasIA'].forEach(n => {
    try { const f = window[n] || eval(n); if (typeof f !== 'function') return; const w = function(){ if (!janelaOk()) return; return f.apply(this, arguments); }; eval(`${n} = w`); } catch (e) {}
  });

  /* ---------- tabela do Brasileirão com time da divisão errada (save antigo) ----------
     Se a atualização de dados mudou times de divisão (ex.: Chapecoense, Coritiba, Remo e Athletico subiram),
     a tabela de jogos salva continuava com eles na Série B: time jogando duas vezes na rodada, ou na A e na B.
     Aqui as rodadas que ainda não foram jogadas são refeitas com os times certos de cada divisão. */
  function repararTabelas(){
    if (!S || !S.fixtures || !S.teams || typeof gerarTabela !== 'function') return;
    const prox = (S.calendario || []).slice(S.dia).find(d => d.tipo === 'liga'), r0 = prox ? prox.r : null;
    ['A', 'B'].forEach(div => {
      const F = S.fixtures[div]; if (!Array.isArray(F)) return;
      const ids = S.teams.filter(t => t.div === div).map(t => t.id), set = new Set(ids);
      const errado = F.some(r => (r || []).some(([h, a]) => !set.has(h) || !set.has(a)));
      if (!errado) return;
      if (ids.length < 4 || ids.length % 2) { S.fixtures[div] = F.map(r => (r || []).filter(([h, a]) => set.has(h) && set.has(a))); return; }
      const nova = gerarTabela(ids);
      S.fixtures[div] = F.map((r, i) => (r0 != null && i >= r0) ? (nova[i] || []) : (r || []).filter(([h, a]) => set.has(h) && set.has(a)));
      console.info(`FootVR: tabela da Série ${div} refeita a partir da rodada ${r0 + 1} (havia time de outra divisão).`);
    });
    // um time não pode aparecer duas vezes na mesma rodada (A + B)
    const n = Math.max((S.fixtures.A || []).length, (S.fixtures.B || []).length);
    for (let i = 0; i < n; i++) {
      const vistos = new Set();
      ['A', 'B'].forEach(div => { const R = (S.fixtures[div] || [])[i]; if (!R) return; S.fixtures[div][i] = R.filter(([h, a]) => { if (vistos.has(h) || vistos.has(a)) return false; vistos.add(h); vistos.add(a); return true; }); });
    }
  }
  const tabelasVistas = new WeakSet();

  const _r = render;
  window.render = render = function(){
    try { if (S && S.fixtures && !tabelasVistas.has(S)) { repararTabelas(); tabelasVistas.add(S); } } catch (e) { console.warn('tabelas', e); }
    try { completarNacionalidades(nacFeita); nacFeita = true; } catch (e) {}
    try { expirarPropostas(); normalizarPropostas(); mensagensOrfas(); } catch (e) {}
    try { checarTitulos(); } catch (e) { console.warn('mensagens-ricas titulos', e); }
    const out = _r.apply(this, arguments);
    setTimeout(() => { try { enriquecer(); festa(); bandeirasNaTela(); ajustarRenovacoes(); } catch (e) { console.warn('mensagens-ricas', e); } }, 0);
    return out;
  };

  const css = document.createElement('style');
  css.textContent = `
  .ficha-nac{display:inline-flex;align-items:center;gap:6px;margin:6px 0 2px;background:rgba(255,255,255,.14);border-radius:999px;padding:3px 10px 3px 4px;font-weight:800;font-size:.82rem}
  .ficha-nac img{border-radius:3px;box-shadow:0 0 0 1px rgba(0,0,0,.2)}
  .atrib > .ficha-notas{grid-column:span 2;grid-template-columns:auto 1fr !important;align-items:center;gap:8px}
  .atrib > .ficha-notas .notas-chips{margin-top:0;justify-content:flex-end}
  .ficha-box .atrib > div > span:first-child{min-width:0;font-size:.78rem;line-height:1.15;letter-spacing:-.01em}
  .ficha-notas .notas-chips{display:flex;gap:4px;flex-wrap:wrap;margin-top:4px}
  .ficha-notas .notas-chips i{font-style:normal;color:#fff;font-weight:900;font-size:.74rem;border-radius:6px;padding:2px 6px;line-height:1.3}
  .mr-tag{display:inline-flex;align-items:center;gap:4px;border-radius:999px;padding:3px 10px;font-size:.74rem;font-weight:800;white-space:nowrap}.mr-tag.emp{background:#dbeafe;color:#1d4ed8}.mr-tag.sai{background:var(--sf3,#eef1f5);color:var(--tx2,#475569)}
  .mr-flag{display:inline-block;vertical-align:-2px;border-radius:2px;box-shadow:0 0 0 1px rgba(0,0,0,.12);margin-right:4px}
  .mr-carta{margin:0 0 14px;background:var(--sf2,#f6f8fb);border-left:4px solid #7a1c2e;border-radius:10px;padding:12px 14px;color:var(--tx2,#475569);font-style:italic;line-height:1.55}
  .mr-carta small{font-style:normal;font-weight:800;color:var(--tx,#0f172a)}
  .mr-acts{display:flex;gap:8px;flex-wrap:wrap;margin-top:10px}
  .mr-btn{border:1px solid var(--bd2,#cbd5e1);background:var(--sf,#fff);color:var(--tx,#0f172a);border-radius:10px;padding:8px 14px;font:800 .82rem var(--fonte,system-ui);cursor:pointer}
  .mr-btn.ouro{background:#7a1c2e;border-color:#7a1c2e;color:#fff}.mr-btn:disabled{opacity:.5;cursor:default}
  .mr-nota{font-size:.82rem;color:var(--tx3,#94a3b8);margin:8px 0}
  .mr-h{margin:16px 0 6px;font-size:.8rem;text-transform:uppercase;letter-spacing:.06em;color:var(--tx3,#94a3b8)}
  .mr-tit-top{display:flex;gap:14px;align-items:center;background:linear-gradient(135deg,#1c1917,#78350f 60%,#ca8a04);color:#fff;border-radius:16px;padding:16px 18px;margin-bottom:14px}
  .mr-taca{font-size:2.6rem;filter:drop-shadow(0 4px 10px rgba(250,204,21,.6))}
  .mr-tit-top span{display:block;font-size:.72rem;font-weight:900;letter-spacing:.12em;text-transform:uppercase;color:#fde68a}
  .mr-tit-top b{display:block;font-size:1.35rem;font-weight:900}.mr-tit-top em{font-style:normal;font-size:.82rem;opacity:.9;display:flex;align-items:center;gap:6px}
  .mr-kpis{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:8px}
  .mr-kpis div{background:var(--sf2,#f6f8fb);border-radius:12px;padding:10px 12px}.mr-kpis span{display:block;font-size:.72rem;color:var(--tx3,#94a3b8);font-weight:700}
  .mr-kpis b{font-size:1rem;color:var(--tx,#0f172a)}.mr-kpis .ouro{background:#fef9c3}.mr-kpis .ouro b{color:#854d0e}
  .mr-art{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin-top:10px}.mr-art span{font-size:.75rem;font-weight:800;color:var(--tx3,#94a3b8)}
  .mr-art b{background:var(--sf2,#f6f8fb);border-radius:999px;padding:4px 10px;font-size:.82rem}.mr-art small{color:var(--tx3,#94a3b8)}
  .mr-jogo{display:grid;grid-template-columns:minmax(90px,1.1fr) 2fr auto 26px;gap:10px;align-items:center;padding:8px 6px;border-bottom:1px dashed var(--bd,#e2e8f0);font-size:.86rem}
  .mr-jogo.final{background:#fef9c3;border-radius:10px;border-bottom:0}
  .mr-fase{color:var(--tx3,#94a3b8);font-size:.78rem}.mr-adv{display:flex;align-items:center;gap:6px;font-weight:700;color:var(--tx,#0f172a)}
  .mr-placar{font-weight:900;white-space:nowrap}
  .mr-res{font-style:normal;display:grid;place-items:center;width:24px;height:24px;border-radius:50%;color:#fff;font-weight:900;font-size:.75rem}
  .mr-res.V{background:#22c55e}.mr-res.E{background:#94a3b8}.mr-res.D{background:#ef4444}
  .mr-pl{border:1px solid var(--bd,#e2e8f0);border-radius:14px;padding:12px 14px;margin-top:10px}
  .mr-pl-top{display:flex;align-items:center;gap:8px;flex-wrap:wrap}.mr-pl-top b{font-size:1rem}.mr-pl-top small{color:var(--tx3,#94a3b8);font-weight:700}
  .mr-risco{margin-left:auto;background:#e2e8f0;border-radius:999px;padding:3px 10px;font-size:.75rem;font-weight:900}
  .mr-risco.alto{background:#fee2e2;color:#b91c1c}.mr-risco.medio{background:#fef3c7;color:#b45309}
  .mr-pl-dados{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:10px}
  .mr-pl-dados div{background:var(--sf2,#f6f8fb);border-radius:10px;padding:8px 10px}.mr-pl-dados span{display:block;font-size:.7rem;color:var(--tx3,#94a3b8);font-weight:700}
  .mr-sc{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:10px}
  .mr-sc-c{border:1px solid var(--bd,#e2e8f0);border-radius:14px;padding:12px}
  .mr-sc-h{display:flex;gap:10px;align-items:flex-start}.mr-sc-h .o{background:#0f172a;color:#fff;border-radius:10px;padding:6px 8px;font-weight:900}
  .mr-sc-h b{display:block}.mr-sc-h small{display:flex;align-items:center;gap:4px;color:var(--tx3,#94a3b8);font-weight:700;font-size:.76rem}
  .mr-sc-pot{display:flex;justify-content:space-between;background:var(--sf2,#f6f8fb);border-radius:10px;padding:6px 10px;margin-top:10px;font-size:.82rem}
  .mr-sc-c p{font-size:.82rem;color:var(--tx2,#475569);margin:8px 0 0}
  .mr-conq{display:flex;gap:14px;align-items:flex-start}.mr-conq-ico{font-size:2.4rem}.mr-conq b{font-size:1.05rem}.mr-conq p{margin:4px 0 8px;color:var(--tx2,#475569)}
  .mr-bar{height:8px;border-radius:999px;background:var(--sf3,#eef1f5);overflow:hidden;max-width:320px}.mr-bar i{display:block;height:100%;background:linear-gradient(90deg,#f59e0b,#22c55e)}
  .mr-conq small{color:var(--tx3,#94a3b8);font-weight:700}
  #mr-festa{position:fixed;inset:0;z-index:999999;display:grid;place-items:center;padding:16px;background:radial-gradient(circle at 50% 35%,rgba(250,204,21,.35),rgba(2,6,23,.92) 60%);animation:mrIn .4s ease}
  @keyframes mrIn{from{opacity:0}to{opacity:1}}
  .mr-conf{position:absolute;inset:0;overflow:hidden;pointer-events:none}
  .mr-conf i{position:absolute;top:-20px;width:9px;height:14px;border-radius:2px;animation:mrCai linear infinite}
  @keyframes mrCai{to{transform:translateY(110vh) rotate(720deg)}}
  .mr-fbox{position:relative;background:linear-gradient(160deg,#1c1917,#422006);color:#fff;border:2px solid #facc15;border-radius:24px;padding:26px 28px;max-width:520px;width:100%;text-align:center;box-shadow:0 30px 80px rgba(0,0,0,.6),0 0 60px rgba(250,204,21,.35)}
  .mr-fbrasao{display:flex;justify-content:center}.mr-ftaca{font-size:4.5rem;line-height:1;margin-top:-8px;animation:mrPula 1.2s ease-in-out infinite;filter:drop-shadow(0 6px 18px rgba(250,204,21,.7))}
  @keyframes mrPula{50%{transform:translateY(-8px) scale(1.06)}}
  .mr-fano{display:block;font-weight:900;letter-spacing:.3em;color:#fde68a;font-size:.8rem;margin-top:6px}
  .mr-fbox h2{margin:2px 0;font-size:2.6rem;font-weight:900;letter-spacing:.06em;background:linear-gradient(180deg,#fef08a,#ca8a04);-webkit-background-clip:text;background-clip:text;color:transparent}
  .mr-fcomp{display:block;font-size:1.15rem}
  .mr-fkpi{display:flex;justify-content:center;gap:10px;flex-wrap:wrap;margin:16px 0 8px}
  .mr-fkpi div{background:rgba(255,255,255,.08);border-radius:12px;padding:8px 12px;min-width:70px}.mr-fkpi b{display:block;font-size:1.25rem}.mr-fkpi span{font-size:.7rem;opacity:.8}
  .mr-fkpi .ouro{background:#facc15;color:#422006}
  .mr-fbox p{opacity:.9;margin:6px 0 0}
  .mr-facts{display:flex;justify-content:center;gap:8px;flex-wrap:wrap;margin-top:18px}
  .mr-facts .mr-btn{background:rgba(255,255,255,.1);color:#fff;border-color:rgba(255,255,255,.25)}.mr-facts .mr-btn.ouro{background:#facc15;color:#422006;border-color:#facc15}
  `;
  document.head.appendChild(css);
})();
