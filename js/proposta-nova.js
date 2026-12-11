/* =====================================================================
   FootVR · v3.52 · PROPOSTA OFICIAL NA CAIXA DE ENTRADA = "SALA DE DECISÃO" (Opção A aprovada)
   Quando você abre uma proposta de compra ainda sem resposta:
   - os dois clubes frente a frente e o jogador no meio; a oferta em barra
   - a opinião do jogador, da diretoria, do seu auxiliar e da torcida
   - 4 decisões com as consequências: Aceitar · Negociar · Pedir mais · Recusar (3 tons)
   As respostas têm efeito: moral do jogador, humor da torcida e, no "voltem em julho",
   o clube volta com uma oferta maior depois. Só no visual novo.
   ===================================================================== */
(function(){
  'use strict';
  if (window.FOOTVR_CLASSICO || typeof render !== 'function') return;
  const H = s => (typeof esc === 'function' ? esc(String(s == null ? '' : s)) : String(s == null ? '' : s));
  const din = v => (typeof dinheiro === 'function' ? dinheiro(v) : 'R$ ' + v);
  const cl = (v, a, b) => Math.max(a, Math.min(b, v));

  function limparNomeClube(s){
    return String(s == null ? '' : s)
      .replace(/^(?:proposta|oferta|interesse|sondagem|investida)\s+(?:d[oa]s?|de)\s+/i, '')
      .replace(/\s+por\s+.*$/i, '')
      .trim();
  }
  function resolverClubeExt(nome){
    if (!nome) return null;
    if (window.timePorNome) {
      const ach = window.timePorNome(nome);
      if (ach) return ach;
    }
    if (typeof timeExterior === 'function') {
      const ext = timeExterior(nome);
      if (ext) return ext;
    }
    const sig = nome.replace(/[^A-Za-z]/g, '').slice(0, 3).toUpperCase() || 'CLB';
    return { name: nome, short: sig, c1: '#1e293b', c2: '#f8fafc' };
  }
  // clube rico: muito dinheiro em caixa em relação à oferta, ou clube grande do exterior
  function rico(c){ const t = c.t; if (!t) return true; return (t.caixa || 0) > c.pr.valor * 2.5 || (t.base || 0) >= 82; }
  function contexto(){
    if (!S || !Array.isArray(S.inbox) || typeof tela === 'undefined' || tela !== 'inbox') return null;
    const ativo = document.querySelector('.inbox-v3-item.active'), sel = ui.inboxSelId != null ? ui.inboxSelId : (ativo && ativo.dataset.v);
    const msg = S.inbox.find(x => String(x.id) === String(sel));
    if (!msg || !msg.propId || msg.processada) return null;
    try { if (window.FV_PROPOSTAS15 && FV_PROPOSTAS15.sanear) FV_PROPOSTAS15.sanear(); } catch (e) {}   // v4.24: nunca mostrar "Clube" sem nome
    const pr = (S.propostas || []).find(x => String(x.id) === String(msg.propId));
    if (!pr || pr.tipo === 'emp') return null;
    if (pr.ext && pr.ext.clube) pr.ext.clube = limparNomeClube(pr.ext.clube) || pr.ext.clube;
    const m = meu(), p = typeof jog === 'function' ? jog(m, pr.pid) : null;
    if (!p) return null;
    const t = pr.ext ? null : S.teams[pr.tid];
    const dados = pr.dados || msg.dadosProposta || {};
    const q = pr.tipo === 'troca' && t ? jog(t, pr.qid) : null;
    if (pr.tipo === 'troca' && !q) return null;
    const nome = pr.ext ? limparNomeClube(pr.ext.clube) : (t ? t.name : 'Clube');
    return { msg, pr, m, p, t, q, dados, nome };
  }
  // opiniões, calculadas com o que o jogo já sabe — linguagem realista de vestiário, diretoria e arquibancada
  function opinioes(c){
    const { p, m, t, pr, nome } = c, vp = typeof valor === 'function' ? valor(p) : pr.valor;
    let inter = 50; try { if (typeof interesse === 'function') inter = t ? interesse(p, m, t) : 55 + (p.per && p.per.amb ? p.per.amb * 5 : 0); } catch (e) {}
    if (p.convencidoSair || p.aVenda) inter = Math.max(inter, 70);
    const jogQuer = inter >= 60 ? 'sair' : inter >= 35 ? 'conversar' : 'ficar';
    const rank = [...m.players].sort((a, b) => b.ovr - a.ovr).findIndex(x => x.id === p.id);
    const anosRest = Math.max(1, p.anos || 1);
    const pot = p.pot || p.ovr;
    const joia = p.age <= 22 && pot >= p.ovr + 4;
    const salAtual = p.sal || 0;
    const salOf = c.dados.salProposto || 0;
    const saltoSal = salOf && salAtual ? Math.round((salOf / Math.max(1, salAtual * 4) - 1) * 100) : 0;

    // Substituto imediato na mesma posição no elenco
    const mesmos = (m.players || []).filter(x => x.id !== p.id && (typeof filtraPos === 'function' ? filtraPos(x, p.pos) : x.pos === p.pos)).sort((a, b) => b.ovr - a.ovr);
    const repos = mesmos[0] || null;

    // 1. Fala natural do jogador em 1ª pessoa
    let falaJog = '';
    if (jogQuer === 'sair') {
      if (pr.ext && p.age <= 24) falaJog = `"Professor, tenho ${p.age} anos e a proposta do ${nome} é a chance de dar um salto na minha carreira. Peço que o clube ouça com carinho."`;
      else if (rank >= 12) falaJog = `"Aqui tenho tido poucos minutos. No ${nome} me garantiram espaço para jogar, então gostaria muito de fechar."`;
      else if (saltoSal >= 35) falaJog = `"Sendo sincero, a proposta salarial do ${nome} muda a vida da minha família. Quero aproveitar essa oportunidade."`;
      else falaJog = `"Respeito muito o ${m.name}, mas conversei com meu empresário e acho que chegou o momento de buscar esse novo desafio no ${nome}."`;
    } else if (jogQuer === 'conversar') {
      falaJog = `"Estou focado no ${m.name}, mas o ${nome} apresentou um projeto interessante. Quero ver como os clubes vão conduzir isso."`;
    } else {
      falaJog = `"Sou muito feliz aqui no ${m.name} e identificado com a torcida. Não tenho pressa nenhuma para sair agora."`;
    }
    const jog = { av: '⚽', quem: `${p.name} (${p.age}a · ${p.pos})`, txt: falaJog,
      selo: jogQuer === 'sair' ? ['q', 'Quer sair'] : jogQuer === 'conversar' ? ['q', 'Aberto a ouvir'] : ['ok', 'Quer ficar'] };

    // 2. Diretoria com contexto financeiro e de contrato
    const r = vp ? pr.valor / vp : 1;
    const pctDif = Math.round((r - 1) * 100);
    let txtDir = '';
    if (anosRest <= 1 && r >= 0.85) txtDir = `"Ele só tem 1 ano de contrato! Se recusarmos ${din(pr.valor)} agora, corremos o risco de perdê-lo de graça no ano que vem."`;
    else if (r >= 1.25) txtDir = `"Proposta irrecusável do ponto de vista financeiro: ${pctDif}% acima do valor de mercado. Dá fôlego imediato ao caixa."`;
    else if (r >= 1.0) txtDir = `"Cobre o valor dele (${pctDif >= 0 ? '+' + pctDif + '%' : pctDif + '%'}), mas vale ir à mesa tentar puxar mais à vista ou incluir % de venda futura."`;
    else txtDir = `"Oferta ${Math.abs(pctDif)}% abaixo do que vale no mercado. Só faz sentido se o clube precisar muito fazer caixa hoje."`;
    const dir = { av: '🏛️', quem: 'Diretoria Financeira', txt: txtDir,
      selo: (anosRest <= 1 && r >= 0.85) || r >= 1.15 ? ['ok', 'A favor'] : r >= .95 ? ['ok', 'Negociar mais'] : ['no', 'Contra'] };

    // 3. Auxiliar técnico com reposição real e potencial
    let txtAux = '';
    if (rank < 6) {
      txtAux = `"É um dos pilares do nosso time titular. ${repos ? `Se sair, o substituto imediato seria ${repos.name} (OVR ${repos.ovr}).` : 'Não temos reposição direta à altura no elenco!'}"`;
    } else if (joia) {
      txtAux = `"Cuidado: ele tem só ${p.age} anos e potencial para bater OVR ${pot}. Se vender agora, exija ao menos 15%–20% de mais-valia na mesa!"`;
    } else if (rank < 14) {
      txtAux = `"Peça útil na rotação, mas ${repos ? `${repos.name} (OVR ${repos.ovr}) segura bem a posição` : 'dá para repor no mercado com esse valor'}."`;
    } else {
      txtAux = `"Tem jogado pouco nesta temporada${repos ? ` e ${repos.name} (OVR ${repos.ovr}) está bem à frente na fila` : ''}. A saída não enfraquece o time."`;
    }
    const aux = { av: '📋', quem: 'Seu Auxiliar Técnico', txt: txtAux,
      selo: rank < 6 ? ['no', 'Contra'] : (joia || rank < 14) ? ['nt', joia ? 'Cuidado · Joia' : 'Neutro'] : ['ok', 'A favor'] };

    // 4. Torcida com tom real de arquibancada/redes
    const contra = cl(Math.round(30 + (p.ovr - 70) * 4 + (rank < 6 ? 15 : 0) + (joia ? 14 : 0) + Math.min(15, (p.cj || 0) / 8) - (r >= 1.3 ? 12 : 0)), 8, 95);
    let txtTor = '';
    if (contra >= 65) txtTor = joia ? `"Vender uma joia de ${p.age} anos agora?! A torcida quer títulos, não balcão de negócios!"` : `"Vender um titular desse nível no meio do projeto é falta de ambição!"`;
    else if (contra >= 42) txtTor = `"Só aceitamos se pagarem pesado e ainda segurarem porcentagem numa venda futura."`;
    else txtTor = `"Por ${din(pr.valor)} num jogador que mal entra, é bom negócio — usa o dinheiro para trazer reforço de peso!"`;
    const tor = { av: '📣', quem: 'Termômetro da Torcida', txt: txtTor,
      selo: contra >= 50 ? ['no', `Contra · ${contra}%`] : ['ok', `A favor · ${100 - contra}%`] };
    return { lista: [jog, dir, aux, tor], jogQuer, rank, contra, inter, repos, anosRest, pot, joia };
  }
  function sala(c){
    const { pr, p, m, t, dados, nome } = c, o = opinioes(c), vp = typeof valor === 'function' ? valor(p) : pr.valor;
    const pctVista = pr.ext ? 0.72 : 0.78;
    const vista = Math.round(pr.valor * pctVista), metas = pr.valor - vista;
    const anos = dados.anos || (String(dados.financeiro || '').match(/(\d+)\s*temporadas/) || [])[1] || (p.age <= 24 ? 5 : 3);
    const dias = pr.expira != null ? Math.max(0, pr.expira - S.dia) : null;
    const tRiv = t || (pr.ext ? resolverClubeExt(nome) : null);
    const e1 = typeof crest === 'function' ? crest(m, 48) : '', e2 = tRiv && typeof crest === 'function' ? crest(tRiv, 48) : '<span style="font-size:1.6rem">🌍</span>';
    const perdaTor = o.contra >= 50 ? Math.round(o.contra / 9) : 0, perdaMeio = o.rank < 6 ? Math.max(1, Math.round((p.ovr - 65) / 4)) : 0;
    const podePedir = !pr.pediu;
    const multa = p.multa || Math.round(vp * 1.9 / 100) * 100;
    const caixaDepois = (m.caixa || 0) + pr.valor;
    const estT = (typeof estTot === 'function' ? estTot(p, 'geral') : null) || {};
    const jogosTemp = estT.j || 0, golsTemp = estT.g || 0, assTemp = estT.a || 0;
    const ligaRiv = pr.ext ? (pr.ext.liga || pr.ext.pais || 'Exterior') : (t && t.div ? `Série ${t.div}` : 'Brasil');
    const condMetas = p.pos === 'GOL' ? '15 jogos sem sofrer gol + 20 partidas' : (['CA', 'ATA', 'PE', 'PD', 'SA'].includes(p.pos) ? '10 participações em gol + 20 jogos' : '20 partidas como titular + vaga continental');
    return `<div class="px">
      <div class="px-top" style="--c1:${m.c1 || '#7A1F2B'};--c2:${(t && t.c1) || '#DC2626'}">
        <div class="px-top-row">
          <span class="px-tag">🚨 PROPOSTA OFICIAL${dias != null ? ` · responder em ${dias} dia${dias === 1 ? '' : 's'}` : ''}</span>
          <span class="px-sub-tag">${o.joia ? '💎 Joia com potencial ' + o.pot : `📊 Temporada: ${jogosTemp}J · ${golsTemp}G · ${assTemp}A`} · Contrato: ${o.anosRest}a · Multa: ${din(multa)}</span>
        </div>
        <div class="px-r"><div class="px-cl"><span class="px-esc">${e1}</span><div><small>SEU CLUBE</small><b>${H(m.name)}</b></div></div>
          <div class="px-jog"><div class="o">${p.ovr}</div><b>${H(p.name)}</b><small>${H(p.pos)} · ${p.age} anos · vale ${din(vp)}</small></div>
          <div class="px-cl dir"><div><small>QUER COMPRAR · ${H(ligaRiv).toUpperCase()}</small><b>${H(nome)}</b></div><span class="px-esc">${e2}</span></div></div></div>
      <div class="px-sec"><span class="px-lbl">A oferta & engenharia financeira</span>
        <div class="px-bar"><span style="flex:${Math.round(pctVista*100)};background:#16A34A">${din(vista)} à vista (${Math.round(pctVista*100)}%)</span><span style="flex:${Math.round((1-pctVista)*100)};background:#0EA5E9">${din(metas)} em metas</span></div>
        <div class="px-k"><div><small>Total da operação</small><b>${din(pr.valor)}</b></div><div><small>Valor de mercado</small><b>${din(vp)}</b></div><div><small>Salário oferecido</small><b>${dados.cartaBranca ? 'Carta branca' : dados.salProposto ? din(dados.salProposto) + '/mês' : '—'}</b></div><div><small>Contrato proposto</small><b>${anos} temporadas</b></div></div>
        <div class="px-meta-strip">
          <span>🎯 <b>Metas:</b> ${condMetas}</span>
          <span>🏦 <b>Seu caixa após venda:</b> ${din(caixaDepois)}</span>
          <span>🔄 <b>Reposição interna (${H(p.pos)}):</b> ${o.repos ? `${H(o.repos.name)} (OVR ${o.repos.ovr})` : 'Sem substituto direto'}</span>
        </div></div>
      <div class="px-sec"><span class="px-lbl">O que cada um acha</span>
        <div class="px-op">${o.lista.map(x => `<div><span class="av">${x.av}</span><div><b>${H(x.quem)}</b><p>${H(x.txt)}</p><span class="px-selo ${x.selo[0]}">${H(x.selo[1])}</span></div></div>`).join('')}</div></div>
      <div class="px-sec" style="border:0"><span class="px-lbl">Sua decisão</span>
        <div class="px-dec">
          <button type="button" class="px-d ok" data-acao="inbox-aceitar-prop" data-v="${H(pr.id)}" data-px-efeito="aceitar"><b>✓ Aceitar</b><p>Vende agora por ${din(pr.valor)}.</p><span class="px-ef"><i class="up">+ ${din(pr.valor)}</i>${perdaTor ? `<i class="dn">torcida −${perdaTor}</i>` : ''}${perdaMeio ? `<i class="dn">time −${perdaMeio}</i>` : ''}</span></button>
          <button type="button" class="px-d dk" data-acao="prop-neg" data-v="${H(pr.id)}"><b>↺ Negociar</b><p>Abre a mesa para pedir mais, metas ou % de revenda futura.</p><span class="px-ef"><i class="nt">até 4 tentativas</i></span></button>
          <button type="button" class="px-d ${podePedir ? '' : 'off'}" ${podePedir ? `data-px="pedir" data-v="${H(pr.id)}"` : 'disabled'}><b>💬 Pedir mais</b><p>${podePedir ? `Resposta rápida: "Façam ${din(Math.round(pr.valor * 1.2 / 100) * 100)} e conversamos."` : (pr.limite ? 'Eles disseram que esse é o limite.' : 'Você já pediu mais uma vez.')}</p><span class="px-ef"><i class="nt">pode subir 20%</i><i class="dn">ou eles desistem</i></span></button>
          <button type="button" class="px-d no" data-acao="inbox-recusar-prop" data-v="${H(pr.id)}" data-px-efeito="educado"><b>✕ Recusar</b><p>Recusa educada: "Não está à venda". Ou escolha outro tom embaixo.</p><span class="px-ef"><i class="up">torcida gosta</i>${o.jogQuer === 'sair' ? '<i class="dn">jogador chateado</i>' : ''}</span></button>
        </div>
        <div class="px-rec"><span class="px-lbl" style="color:#991B1B">Como recusar</span>
          <button type="button" class="px-chip" data-acao="inbox-recusar-prop" data-v="${H(pr.id)}" data-px-efeito="educado">🙂 "Não está à venda, obrigado"</button>
          <button type="button" class="px-chip" data-acao="inbox-recusar-prop" data-v="${H(pr.id)}" data-px-efeito="duro">😠 "Nem com o dobro"</button>
          <button type="button" class="px-chip" data-acao="inbox-recusar-prop" data-v="${H(pr.id)}" data-px-efeito="adiar">🤝 "Agora não, voltem em julho"</button>
          <button type="button" class="px-chip conv" data-px="conversar" data-pid="${H(p.id)}">💬 Conversar com ${H(p.name.split(' ')[0])} antes</button>
        </div>
        <div class="px-mini"><button type="button" class="px-link" data-acao="inbox-marcar-lida" data-v="${H(c.msg.id)}">✉ Marcar como não lida</button><button type="button" class="px-link" data-px="carta">📄 Ler a carta completa</button></div>
        <div class="px-carta" hidden>${H(c.msg.texto || dados.textoCompleto || '').replace(/\n/g, '<br>')}</div>
      </div></div>`;
  }
  /* ---------- v3.71: proposta de TROCA na sala de decisão ---------- */
  function papelEmMeu(x){
    const m = meu(), mesmos = (m.players || []).filter(q => q.id !== x.id && (typeof filtraPos === 'function' ? filtraPos(q, x.pos) : q.pos === x.pos));
    const acima = mesmos.filter(q => q.ovr > x.ovr).length;
    return acima === 0 ? 'titular' : acima <= 1 ? 'rotação' : 'reserva';
  }
  function salaTroca(c){
    const { pr, p, q, m, t, nome } = c, vp = valor(p), vq = valor(q), dif = pr.dif || 0;
    let inter = 50; try { inter = interesse(p, m, t); } catch (e) {}
    let interQ = 50; try { interQ = interesse(q, t, m); } catch (e) {}
    const quer = inter >= 60 ? ['q', 'Quer ir'] : inter >= 35 ? ['q', 'Quer conversar'] : ['ok', 'Quer ficar'];
    const dOvr = q.ovr - p.ovr, dPot = (q.pot || q.ovr) - (p.pot || p.ovr), dIdade = p.age - q.age;
    const aux = dOvr >= 2 || (dPot >= 4 && dOvr >= -2)
      ? ['ok', 'A favor', q.name + (dOvr >= 2 ? ' é melhor agora' : ' tem mais futuro') + (dIdade > 0 ? ' e é mais novo.' : '.')]
      : dOvr <= -4 ? ['no', 'Contra', 'Perdemos qualidade: ' + p.name + ' é bem melhor.'] : ['nt', 'Neutro', 'Troca equilibrada. Muda pouco o time.'];
    const balanco = vq + dif - vp;
    const dir = balanco >= vp * .08 ? ['ok', 'A favor', 'Saímos ganhando ' + din(Math.abs(balanco)) + ' no valor.']
      : balanco <= -vp * .12 ? ['no', 'Contra', 'Saímos perdendo ' + din(Math.abs(balanco)) + ' no valor.'] : ['nt', 'Neutro', 'No dinheiro, fica elas por elas.'];
    const barra = (rot, a, b, max) => `<div class="tx-cmp"><div class="tx-b esq"><i style="width:${Math.round(a / max * 100)}%"></i></div><span>${rot} <b>${a}</b> · <b>${b}</b></span><div class="tx-b dir"><i style="width:${Math.round(b / max * 100)}%"></i></div></div>`;
    const e1 = typeof crest === 'function' ? crest(m, 40) : '', e2 = typeof crest === 'function' ? crest(t, 40) : '';
    const dias = pr.expira != null ? Math.max(0, pr.expira - S.dia) : null;
    const tit = new Set((t.lineup || []).slice(0, 11));
    const alt = (t.players || []).filter(x => x.id !== q.id && x.emp === undefined && Math.abs(valor(x) - vp) <= vp * .5).sort((a, b) => b.ovr - a.ovr).slice(0, 12);
    const fala = (txt) => '&quot;' + H(txt) + '&quot;';
    return `<div class="px">
      <div class="px-top" style="--c1:${m.c1 || '#7A1F2B'};--c2:${t.c1 || '#DC2626'}"><span class="px-tag">🔁 PROPOSTA DE TROCA · ${H(nome)}${dias != null ? ` · responder em ${dias} dia${dias === 1 ? '' : 's'}` : ''}</span>
        <div class="tx-r"><div class="tx-pc"><span class="px-esc">${e1}</span><div><small>VOCÊ CEDE</small><b>${H(p.name)}</b><small>${H(p.pos)} · ${p.age} anos · ${din(vp)}</small></div><span class="o">${p.ovr}</span></div>
          <div class="tx-sw">⇄</div>
          <div class="tx-pc dir"><span class="o">${q.ovr}</span><div><small>VOCÊ RECEBE</small><b>${H(q.name)}</b><small>${H(q.pos)} · ${q.age} anos · ${din(vq)}</small></div><span class="px-esc">${e2}</span></div></div>
        <div class="tx-dif">${dif > 0 ? `+ o ${H(nome)} paga ${din(dif)} de diferença` : dif < 0 ? `você paga ${din(-dif)} de diferença` : 'troca sem dinheiro'}</div></div>
      <div class="px-sec"><span class="px-lbl">Comparação</span>
        ${barra('Força', p.ovr, q.ovr, 99)}${barra('Potencial', p.pot || p.ovr, q.pot || q.ovr, 99)}${barra('Idade', p.age, q.age, 40)}${barra('Salário (mil)', p.sal, q.sal, Math.max(p.sal, q.sal, 1))}
        <div class="tx-cmp"><div style="text-align:right;font-weight:800">${typeof situacaoNoTime === 'function' ? H(situacaoNoTime(m, p)) : ''} no seu time</div><span>Papel</span><div style="font-weight:800">Seria ${papelEmMeu(q)} (${H(q.pos)})</div></div></div>
      <div class="px-sec"><span class="px-lbl">O que cada um acha</span><div class="px-op">
        <div><span class="av">⚽</span><div><b>${H(p.name)}</b><p>${fala(inter >= 60 ? 'Seria uma boa ir para o ' + nome + '.' : inter >= 35 ? 'Quero ouvir antes de decidir.' : 'Estou bem aqui, não quero sair.')}</p><span class="px-selo ${quer[0]}">${quer[1]}</span></div></div>
        <div><span class="av">📋</span><div><b>Seu auxiliar</b><p>${fala(aux[2])}</p><span class="px-selo ${aux[0]}">${aux[1]}</span></div></div>
        <div><span class="av">🏛️</span><div><b>Diretoria</b><p>${fala(dir[2])}</p><span class="px-selo ${dir[0]}">${dir[1]}</span></div></div>
        <div><span class="av">🔄</span><div><b>${H(q.name)}</b><p>${fala(interQ >= 40 ? 'Topo jogar no ' + m.name + '.' : 'Não sei se quero ir para aí.')}</p><span class="px-selo ${interQ >= 40 ? 'ok' : 'q'}">${interQ >= 40 ? 'Quer vir' : 'Em dúvida'}</span></div></div></div></div>
      <div class="px-sec" style="border:0"><span class="px-lbl">Sua decisão</span>
        <div class="px-dec">
          <button type="button" class="px-d ok" data-acao="inbox-aceitar-prop" data-v="${H(pr.id)}"><b>✓ Aceitar troca</b><p>${H(p.name.split(' ')[0])} vai, ${H(q.name.split(' ')[0])} vem${dif ? ` ${dif > 0 ? '+' : '−'} ${din(Math.abs(dif))}` : ''}.</p></button>
          <button type="button" class="px-d dk" data-acao="prop-neg" data-v="${H(pr.id)}"><b>↺ Negociar</b><p>Pedir mais dinheiro na diferença.</p></button>
          <div class="px-d"><b>🔄 Pedir outro jogador</b><p>Escolha outro do ${H(t.short || nome)}:</p>${alt.length ? `<select class="tx-sel" data-px-outro="1"><option value="">— escolher —</option>${alt.map(x => `<option value="${x.id}">${H(x.name)} · ${x.pos} · ${x.ovr} · ${din(valor(x))}${tit.has(x.id) ? ' · titular' : ''}</option>`).join('')}</select>` : '<p>Ninguém de valor parecido.</p>'}</div>
          <button type="button" class="px-d no" data-acao="inbox-recusar-prop" data-v="${H(pr.id)}" data-px-efeito="educado"><b>✕ Recusar</b><p>Recusa educada. Ou escolha o tom embaixo.</p></button>
        </div>
        <div class="px-rec"><span class="px-lbl" style="color:#991B1B">Como recusar</span>
          <button type="button" class="px-chip" data-acao="inbox-recusar-prop" data-v="${H(pr.id)}" data-px-efeito="educado">🙂 Não está à venda, obrigado</button>
          <button type="button" class="px-chip" data-acao="inbox-recusar-prop" data-v="${H(pr.id)}" data-px-efeito="duro">😠 Nem pensar</button>
          <button type="button" class="px-chip" data-acao="inbox-recusar-prop" data-v="${H(pr.id)}" data-px-efeito="adiar">🤝 Agora não, voltem em julho</button>
          <button type="button" class="px-chip conv" data-px="conversar" data-pid="${H(p.id)}">💬 Conversar com ${H(p.name.split(' ')[0])} antes</button></div>
        <div class="px-mini"><button type="button" class="px-link" data-acao="inbox-marcar-lida" data-v="${H(c.msg.id)}">✉ Marcar como não lida</button></div>
      </div></div>`;
  }
  // pedir outro jogador na troca: o clube aceita se não for peça importante deles
  document.addEventListener('change', ev => {
    const s = ev.target; if (!s || !s.dataset || !s.dataset.pxOutro || !s.value) return;
    const c = contexto(); if (!c || c.pr.tipo !== 'troca') return;
    const { pr, p, t, nome } = c, x = jog(t, s.value); if (!x) return;
    const rank = [...t.players].sort((a, b) => b.ovr - a.ovr).findIndex(y => y.id === x.id);
    if (rank < 6 && Math.random() < .7) { aviso('O ' + nome + ' não libera ' + x.name + ': ele é peça importante deles.'); s.value = ''; return; }
    pr.qid = x.id; pr.dif = Math.round((valor(p) - valor(x)) * .85 / 100) * 100;
    try { inbox('mer', nome + ' aceitou mudar a troca', 'O ' + nome + ' topa trocar ' + p.name + ' por ' + x.name + (pr.dif ? ', ' + (pr.dif > 0 ? 'pagando' : 'recebendo') + ' ' + din(Math.abs(pr.dif)) + ' de diferença' : '') + '. A decisão continua com você.', { pid: p.id }); } catch (e) {}
    aviso('O ' + nome + ' topou: agora a troca é por ' + x.name + '.');
    try { salvar(); } catch (e) {} render();
  });
  function montar(){
    try {
      const c = contexto(); if (!c) return;
      const chave = String(c.pr.id) + ':' + (c.pr.valor || '') + ':' + (c.pr.qid || '') + ':' + (c.pr.dif || '');
      const pane = document.querySelector('.inbox-v3-read-pane'); if (!pane || pane.dataset.px === chave) return;
      pane.dataset.px = chave;
      pane.innerHTML = c.pr.tipo === 'troca' ? salaTroca(c) : sala(c);
      pane.classList.add('px-pane');
    } catch (e) { try { console.warn('proposta-nova', e); } catch (x) {} }
  }
  const _r = render; render = function(){ const r = _r.apply(this, arguments); montar(); return r; };

  // efeitos das decisões (antes do jogo processar o clique, guardamos o que precisamos)
  document.addEventListener('click', ev => {
    const el = ev.target.closest && ev.target.closest('[data-px-efeito],[data-px]'); if (!el) return;
    const c = contexto();
    if (el.dataset.px === 'carta') { const d = document.querySelector('.px-carta'); if (d) d.hidden = !d.hidden; return; }
    if (el.dataset.px === 'conversar') { if (typeof abrirConversa === 'function') abrirConversa(el.dataset.pid, false); return; }
    if (!c) return;
    const { pr, p } = c, o = opinioes(c), quer = o.jogQuer === 'sair';
    const clima = (t) => { try { if (typeof ajustaClima === 'function') ajustaClima(t, 0); } catch (e) {} };
    const moral = d => { p.morale = cl((p.morale || 60) + d, 5, 100); };
    if (el.dataset.px === 'pedir') {
      ev.stopImmediatePropagation();
      if (pr.max == null) pr.max = Math.round(pr.valor * (1.05 + Math.random() * .2) / 100) * 100;
      const nv = Math.round(pr.valor * 1.2 / 100) * 100; pr.pediu = true;
      if (nv <= pr.max) {
        pr.valor = nv; c.msg.lida = true;
        if (typeof inbox === 'function') inbox('mer', `${c.nome} aceitou subir a oferta por ${p.name}`, `Depois do seu pedido, o ${c.nome} melhorou a proposta para ${din(nv)}. A decisão continua com você.`, { propId: pr.id, pid: p.id, dadosProposta: c.dados, urgente: true });
        const nova = S.inbox.find(x => String(x.propId) === String(pr.id) && x !== c.msg); if (nova) { c.msg.processada = 'substituida'; ui.inboxSelId = nova.id; }
        if (typeof aviso === 'function') aviso(`O ${c.nome} aceitou subir para ${din(nv)}.`);
      } else if (pr.max > pr.valor * 1.01 && (rico(c) || Math.random() < .5)) {
        // v3.99b: "esse é o nosso limite" — o clube sobe até o teto e não passa disso
        const lim = Math.round(pr.max / 100) * 100; pr.valor = lim; pr.limite = true; c.msg.lida = true;
        if (typeof inbox === 'function') inbox('mer', `${c.nome}: "esse é o nosso limite"`, `O ${c.nome} respondeu ao seu pedido: "Podemos chegar a ${din(lim)} por ${p.name}. Esse é o nosso limite, não passamos disso." A proposta continua de pé.`, { propId: pr.id, pid: p.id, dadosProposta: c.dados, urgente: true });
        const nova = S.inbox.find(x => String(x.propId) === String(pr.id) && x !== c.msg); if (nova) { c.msg.processada = 'substituida'; ui.inboxSelId = nova.id; }
        if (typeof aviso === 'function') aviso(`${c.nome}: "esse é o nosso limite" — ${din(lim)}.`);
      } else {
        S.propostas = (S.propostas || []).filter(x => x !== pr);
        c.msg.processada = 'recusada'; c.msg.lida = true; c.msg.urgente = false;
        if (typeof inbox === 'function') inbox('mer', `${c.nome} desistiu de ${p.name}`, `O ${c.nome} achou ${din(nv)} caro demais e retirou a proposta.`, { pid: p.id });
        if (typeof aviso === 'function') aviso(`O ${c.nome} achou caro e desistiu.`);
      }
      if (typeof salvar === 'function') salvar(); render(); return;
    }
    const ef = el.dataset.pxEfeito;
    if (ef === 'aceitar') { const pid = p.id, perda = o.contra >= 50 ? Math.round(o.contra / 9) : 0; setTimeout(() => { if (!jog(meu(), pid) && perda) { clima(-perda); try { salvar(); } catch (e) {} } }, 60); return; }
    if (ef === 'educado') { moral(quer ? -3 : 2); }
    else if (ef === 'duro') { moral(quer ? -7 : 3); clima(o.contra >= 50 ? 4 : 2); }
    else if (ef === 'adiar') {
      moral(quer ? -1 : 1);
      S.propRetorno = S.propRetorno || [];
      S.propRetorno.push(pr.tipo === 'troca' ? { tipo: 'troca', pid: p.id, tid: pr.tid, qid: pr.qid, dif: Math.round((pr.dif || 0) + valor(p) * .08), dia: S.dia + 30 } : { pid: p.id, tid: pr.ext ? null : pr.tid, ext: pr.ext || null, valor: Math.round(pr.valor * 1.12 / 100) * 100, dia: S.dia + 30 });
    }
    if (ef) setTimeout(() => { if (typeof aviso === 'function') aviso(ef === 'adiar' ? `Recusado por enquanto. O ${c.nome} deve voltar com uma oferta melhor.` : ef === 'duro' ? 'Recado dado: ele não sai. A torcida gostou.' : 'Proposta recusada com educação.'); }, 30);
  }, true);

  // "voltem em julho": o clube volta com oferta maior (se o jogador ainda for seu)
  function retornos(){
    try {
      if (!S || !Array.isArray(S.propRetorno) || !S.propRetorno.length) return;
      const m = meu(), hoje = S.dia;
      S.propRetorno = S.propRetorno.filter(r => {
        if (hoje < r.dia) return true;
        const p = typeof jog === 'function' ? jog(m, r.pid) : null;
        if (!p || (typeof janelaAberta === 'function' && !janelaAberta())) return hoje < r.dia + 120 && !!p;
        const id = typeof uid === 'function' ? uid() : 'pr' + Date.now();
        const nome = r.ext ? r.ext.clube : (S.teams[r.tid] ? S.teams[r.tid].name : 'Clube');
        if (r.tipo === 'troca') { const q = S.teams[r.tid] && jog(S.teams[r.tid], r.qid); if (!q) return false;
          S.propostas = S.propostas || []; S.propostas.push({ id, tipo: 'troca', pid: p.id, tid: r.tid, qid: q.id, dif: r.dif, expira: hoje + 3 });
          if (typeof inbox === 'function') inbox('mer', `Proposta: ${nome} voltou com a troca por ${p.name}`, `Como combinado, o ${nome} voltou: oferece ${q.name}${r.dif > 0 ? ' + ' + din(r.dif) : ''} por ${p.name}.`, { propId: id, pid: p.id, urgente: true });
          return false; }
        const pr = r.ext ? { id, pid: p.id, ext: r.ext, valor: r.valor, expira: hoje + 3 } : { id, pid: p.id, tid: r.tid, valor: r.valor, max: Math.round(r.valor * 1.15), expira: hoje + 3, pediu: false };
        S.propostas = S.propostas || []; S.propostas.push(pr);
        if (typeof inbox === 'function') inbox('mer', `Proposta: ${nome} voltou por ${p.name} · ${din(r.valor)}`, `Como combinado, o ${nome} voltou a procurar o clube e agora oferece ${din(r.valor)} por ${p.name}.`, { propId: id, pid: p.id, urgente: true });
        return false;
      });
    } catch (e) {}
  }
  const _r2 = render; render = function(){ retornos(); return _r2.apply(this, arguments); };

  const css = document.createElement('style');
  css.textContent = `
  .px-pane{padding:0 !important;overflow:hidden !important}
  .px-top{padding:16px 20px;color:#fff;background:radial-gradient(500px 200px at 0% 50%,color-mix(in srgb,var(--c1) 70%,transparent),transparent 70%),radial-gradient(500px 200px at 100% 50%,color-mix(in srgb,var(--c2) 50%,transparent),transparent 70%),#0B1220}
  .px-tag{display:inline-block;background:#BE123C;color:#fff;font:800 .72rem var(--fonte,Inter,sans-serif);border-radius:999px;padding:4px 10px}
  .px-top-row{display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap}
  .px-sub-tag{font-size:.72rem;font-weight:700;color:#E2E8F0;background:rgba(255,255,255,.1);border:1px solid rgba(255,255,255,.18);padding:4px 10px;border-radius:999px}
  .px-meta-strip{display:flex;flex-wrap:wrap;gap:8px 14px;margin-top:10px;padding:9px 12px;background:#F8FAFC;border:1px solid #E2E8F0;border-radius:10px;font-size:.75rem;color:#334155}
  .px-meta-strip b{color:#0F172A}
  .px-r{display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:12px;margin-top:10px}
  .px-cl{display:flex;align-items:center;gap:10px;min-width:0}.px-cl.dir{justify-content:flex-end;text-align:right}
  .px-cl b{display:block;font-size:.98rem;color:#fff}.px-cl small{color:#CBD5E1;font-weight:800;font-size:.66rem;letter-spacing:.06em}
  .px-esc{width:52px;height:52px;border-radius:50%;background:#fff;display:grid;place-items:center;flex:none}.px-esc img{max-width:38px;max-height:38px}
  .px-jog{background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.18);border-radius:16px;padding:8px 14px;text-align:center}
  .px-jog .o{font:900 1.7rem "Arial Black",sans-serif;color:#FDE047;line-height:1}.px-jog b{display:block;color:#fff;font-size:.95rem}.px-jog small{color:#CBD5E1;font-weight:700;font-size:.74rem}
  .px-sec{padding:14px 20px;border-bottom:1px solid #EEF1F5}
  .px-lbl{color:#334155;font-size:.72rem;font-weight:900;text-transform:uppercase;letter-spacing:.05em}
  .px-bar{display:flex;height:30px;border-radius:10px;overflow:hidden;margin:8px 0 6px;font:800 .76rem var(--fonte,Inter,sans-serif);color:#fff}.px-bar span{display:flex;align-items:center;justify-content:center;white-space:nowrap}
  .px-k{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-top:8px}.px-k div{background:#F8FAFC;border-radius:12px;padding:8px 10px}.px-k small{display:block;color:#475569;font-weight:800;font-size:.66rem;text-transform:uppercase}.px-k b{font-size:.98rem;color:#0F172A}
  .px-op{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:8px}
  .px-op > div{border:1px solid #E5E7EB;border-radius:14px;padding:10px 12px;display:flex;gap:10px;align-items:flex-start}
  .px-op .av{font-size:1.3rem}.px-op b{display:block;font-size:.86rem;color:#0F172A}.px-op p{font-size:.8rem;color:#334155;line-height:1.4;margin:2px 0 6px}
  .px-selo{display:inline-block;font:800 .7rem var(--fonte,Inter,sans-serif);border-radius:999px;padding:3px 9px}
  .px-selo.ok,.px-ef .up{background:#DCFCE7;color:#166534}.px-selo.no,.px-ef .dn{background:#FEE2E2;color:#991B1B}.px-selo.q{background:#FEF3C7;color:#92400E}.px-selo.nt,.px-ef .nt{background:#F1F5F9;color:#334155}
  .px-dec{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-top:8px}
  .px-d{border:2px solid #E5E7EB;border-radius:16px;padding:11px;background:#fff;text-align:left;cursor:pointer;font-family:inherit;color:#0F172A}
  .px-d:hover{transform:translateY(-1px);box-shadow:0 6px 14px rgba(15,23,42,.08)}
  .px-d b{display:block;font-size:.95rem;margin-bottom:3px}.px-d p{font-size:.76rem;color:#475569;line-height:1.35;margin:0}
  .px-d.ok{border-color:#16A34A;background:#F0FDF4}.px-d.dk{border-color:#0F172A}.px-d.no{border-color:#FCA5A5;background:#FFF5F5}
  .px-d.off{opacity:.5;cursor:not-allowed}
  .px-ef{display:flex;flex-wrap:wrap;gap:4px;margin-top:7px}.px-ef i{font:800 .68rem var(--fonte,Inter,sans-serif);font-style:normal;border-radius:999px;padding:3px 8px}
  .px-rec{display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin-top:10px;padding:10px 12px;background:#FEF2F2;border:1px solid #FECACA;border-radius:12px}
  .px-chip{border:1px solid #FCA5A5;background:#fff;border-radius:999px;padding:7px 12px;font:700 .8rem var(--fonte,Inter,sans-serif);color:#0F172A;cursor:pointer}.px-chip:hover{background:#FFF1F2}
  .px-chip.conv{border-color:#CBD5E1}
  .px-mini{display:flex;gap:14px;margin-top:10px}.px-link{border:0;background:none;color:#334155;font:700 .8rem var(--fonte,Inter,sans-serif);cursor:pointer;text-decoration:underline;padding:0}
  .px-carta{margin-top:10px;background:#F8FAFC;border-radius:12px;padding:12px 14px;font-size:.86rem;line-height:1.55;color:#1E293B}
  .tx-r{display:grid;grid-template-columns:1fr auto 1fr;gap:10px;align-items:center;margin-top:10px}
  .tx-pc{background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.18);border-radius:14px;padding:10px;display:flex;gap:10px;align-items:center;min-width:0}
  .tx-pc.dir{justify-content:flex-end;text-align:right}.tx-pc .o{font:900 1.6rem "Arial Black",sans-serif;color:#FDE047}
  .tx-pc b{display:block;color:#fff;font-size:.95rem}.tx-pc small{color:#CBD5E1;font-weight:700;font-size:.68rem;display:block}
  .tx-sw{font:900 1.6rem sans-serif;color:#FDE047}.tx-dif{text-align:center;color:#FDE68A;font-weight:800;margin-top:8px;font-size:.86rem}
  .tx-cmp{display:grid;grid-template-columns:1fr 150px 1fr;gap:8px;align-items:center;margin-top:7px;font-size:.8rem;color:#334155}
  .tx-cmp > span{text-align:center;color:#475569;font-weight:700}.tx-cmp b{color:#0F172A}
  .tx-b{height:8px;border-radius:9px;background:#E2E8F0;overflow:hidden;display:flex}.tx-b.esq{justify-content:flex-end}.tx-b.esq i{background:#7A1F2B}.tx-b.dir i{background:#C8102E}.tx-b i{display:block;height:100%}
  .tx-sel{width:100%;margin-top:6px;border:1px solid #CBD5E1;border-radius:9px;padding:6px 8px;font:700 .76rem var(--fonte,Inter,sans-serif);color:#0F172A;background:#fff}
  @media (max-width:1250px){ .px-dec{grid-template-columns:1fr 1fr} .px-op{grid-template-columns:1fr} .px-k{grid-template-columns:1fr 1fr} }
  `;
  document.head.appendChild(css);
})();
