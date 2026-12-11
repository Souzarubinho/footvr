/* =====================================================================
   FootVR · v4.12 · JANELA FECHADA = SÓ SONDAGEM
   Com a janela de transferências fechada nenhum clube pode fazer proposta oficial pelos seus jogadores.
   O máximo é sondar: o clube conversa com o empresário, tenta um pré-acordo com o jogador e promete
   voltar com a proposta oficial quando a janela abrir (o retorno usa S.propRetorno, de proposta-nova.js).
   Vale para todos os geradores de proposta do jogo (eles são embrulhados aqui) e limpa propostas
   que ficaram abertas depois que a janela fechou.
   ===================================================================== */
(function(){
  'use strict';
  const aberta = () => { try { return typeof janelaAberta !== 'function' || janelaAberta(); } catch (e) { return true; } };
  const quando = () => { try { return proximaJanela(); } catch (e) { return 'a próxima janela'; } };
  const din = v => (typeof dinheiro === 'function' ? dinheiro(v) : v);
  const nomeClube = pr => pr.ext ? `${pr.ext.clube}${pr.ext.pais ? ' (' + pr.ext.pais + ')' : ''}` : (S.teams[pr.tid] ? S.teams[pr.tid].name : 'Um clube');
  const ehMsgProposta = x => x && x.tipo === 'mer' && /^(Proposta|Aumento de Proposta|Contraproposta|Nova proposta)/i.test(x.titulo || '');

  // transforma propostas oficiais em sondagens (pré-acordo com o jogador) para a próxima janela
  function converter(novas, inboxAntes){
    if (!novas.length) return;
    const m = meu();
    const ids = new Set(novas.map(pr => pr.id));
    S.propostas = (S.propostas || []).filter(pr => !ids.has(pr.id));
    // tira as mensagens "Proposta…" que acabaram de ser criadas
    if (Array.isArray(S.inbox)) S.inbox = S.inbox.filter(x => inboxAntes.has(x.id) || !ehMsgProposta(x));
    S.propRetorno = S.propRetorno || []; S.sondagens = S.sondagens || [];
    novas.forEach(pr => {
      const p = typeof jog === 'function' ? jog(m, pr.pid) : null; if (!p) return;
      const clube = nomeClube(pr), chave = pr.pid + '|' + (pr.tid ?? clube);
      if (!S.propRetorno.some(r => r.pid === pr.pid && (r.tid ?? (r.ext && r.ext.clube)) === (pr.tid ?? (pr.ext && pr.ext.clube)))) {
        if (pr.tipo === 'troca') S.propRetorno.push({ tipo: 'troca', pid: pr.pid, tid: pr.tid, qid: pr.qid, dif: pr.dif || 0, dia: S.dia + 1, sond: 1 });
        else if (pr.valor) S.propRetorno.push({ pid: pr.pid, tid: pr.ext ? null : pr.tid, ext: pr.ext || null, valor: pr.valor, dia: S.dia + 1, sond: 1 });
        else return;   // empréstimo: só na janela
      }
      if (S.sondagens.some(s => s.k === chave && s.temp === S.temporada)) return;   // uma mensagem por clube e jogador
      // pré-acordo com o jogador: ambicioso e de moral baixa se anima; quem está feliz quase não liga
      const amb = (p.per && p.per.amb) || 3, mor = p.morale ?? 60;
      const topou = Math.random() < .25 + amb * .08 + (mor < 50 ? .2 : 0);
      if (topou) { p.preAcordo = { clube, temp: S.temporada }; p.morale = Math.max(5, mor - (amb >= 4 ? 4 : 2)); }
      S.sondagens.push({ k: chave, temp: S.temporada, pid: p.id, clube, dia: S.dia, topou });
      inbox('mer', `Sondagem: ${clube} sonda ${p.name}`,
        `A janela de transferências está fechada, então o ${clube} não pode fazer oferta formal por ${p.name}.\n\n` +
        `O clube procurou o empresário do jogador${topou ? ' e chegou a um pré-acordo pessoal com ele' : ', mas o jogador ainda não deu resposta'}. ` +
        `A ideia é voltar com uma oferta formal${pr.valor ? ' de cerca de ' + din(pr.valor) : ''} quando a janela abrir (${quando()}).\n\n` +
        (topou ? `${p.name} já está com a cabeça no ${clube}. Uma conversa ou uma renovação pode segurá-lo.` : `Por enquanto, ${p.name} segue focado no clube.`),
        { pid: p.id, sondagem: true });
    });
  }

  function guardar(nome){
    const f = window[nome]; if (typeof f !== 'function') return;
    window[nome] = function(){
      if (aberta() || !S) return f.apply(this, arguments);
      const antes = new Set((S.propostas || []).map(pr => pr.id)), inboxAntes = new Set((S.inbox || []).map(x => x.id));
      const r = f.apply(this, arguments);
      try { converter((S.propostas || []).filter(pr => !antes.has(pr.id) && !pr.minha), inboxAntes); if (Array.isArray(S.inbox)) S.inbox = S.inbox.filter(x => inboxAntes.has(x.id) || !ehMsgProposta(x)); } catch (e) { console.warn('janela-fechada', e); }
      return r;
    };
  }
  ['gerarPropostas', 'ofertasExterior', 'gerarPropostasParaListados', 'propostasIA', 'gerarRumoresRodada', 'gerarEspeculacoesMercado'].forEach(guardar);

  // sincronizarPropostasInbox recria propostas a partir de mensagens antigas da caixa de entrada.
  // Ela não pode ler as sondagens (viravam "Proposta") nem, com a janela fechada, reabrir propostas que já venceram.
  if (typeof sincronizarPropostasInbox === 'function') {
    const _s = sincronizarPropostasInbox;
    window.sincronizarPropostasInbox = function(){
      if (!S || !Array.isArray(S.inbox)) return _s.apply(this, arguments);
      const guard = [];
      // v4.15: consultas informais não são propostas (antes viravam "Proposta oficial: Real Betis…" já expirada)
      S.inbox.forEach(x => { if (!x || x.consulta || !/contato informal/i.test(x.texto || '')) return; x.consulta = true;
        const mm = /Representantes do (.+?) entraram em contato informal com o staff de (.+?) para/.exec(x.texto || ''); if (mm) x.titulo = `Consulta: ${mm[1]} sonda ${mm[2]}`;
        x.texto = String(x.texto).replace('exigirá proposta oficial no papel', 'exigirá uma oferta formal no papel'); delete x.propId; delete x.processada; delete x.dadosProposta; delete x.resumoSub;
        if (Array.isArray(S.propostas)) S.propostas = S.propostas.filter(pr => !String(pr.id).startsWith('prop_rec_' + x.id)); });
      S.inbox = S.inbox.filter((x, i) => { if (x && (x.sondagem || x.consulta)) { guard.push([i, x]); return false; } return true; });
      const antes = new Set((S.propostas || []).map(pr => pr.id));
      let r;
      try { r = _s.apply(this, arguments); }
      finally {
        guard.forEach(([i, x]) => S.inbox.splice(Math.min(i, S.inbox.length), 0, x));
        if (!aberta() && Array.isArray(S.propostas)) {
          const novas = S.propostas.filter(pr => !antes.has(pr.id));
          if (novas.length) { const ids = new Set(novas.map(pr => pr.id)); S.propostas = S.propostas.filter(pr => !ids.has(pr.id));
            S.inbox.forEach(x => { if (x && ids.has(x.propId)) x.processada = x.processada || 'expirada'; }); }
        }
      }
      return r;
    };
  }

  // propostas que ficaram abertas quando a janela fechou: as que vieram de mensagens antigas vencem; as outras viram sondagem
  function limpar(){
    if (!S || aberta() || !Array.isArray(S.propostas) || !S.propostas.length) return;
    const rec = S.propostas.filter(pr => String(pr.id).startsWith('prop_rec_'));
    if (rec.length) { const ids = new Set(rec.map(pr => pr.id)); S.propostas = S.propostas.filter(pr => !ids.has(pr.id)); (S.inbox || []).forEach(x => { if (x && ids.has(x.propId)) x.processada = x.processada || 'expirada'; }); }
    const velhas = S.propostas.filter(pr => !pr.minha);
    if (!velhas.length) return;
    const inboxAntes = new Set((S.inbox || []).map(x => x.id));
    converter(velhas, inboxAntes);
    (S.inbox || []).forEach(x => { if (x && !inboxAntes.has(x.id)) return; if (x && velhas.some(pr => String(pr.id) === String(x.propId))) x.processada = x.processada || 'expirada'; });
  }
  if (typeof render === 'function') {
    const _r = render;
    window.render = render = function(){ try { limpar(); } catch (e) {} return _r.apply(this, arguments); };
  }
})();
