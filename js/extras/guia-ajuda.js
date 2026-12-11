/* =====================================================================
   FootVR · v7.6 · GUIA DE AJUDA INTERATIVO NO JOGO
   ---------------------------------------------------------------------
   Onde fica: botão "❓ Ajuda" sempre visível na barra superior (.v32-top)
   em qualquer tela (PC, tablet e celular).
   ===================================================================== */
(function () {
  'use strict';

  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  const CATS = [
    ['tudo', '✨ Tudo'],
    ['taticas', '⚽ Táticas & Jogo'],
    ['prejogo', '🔥 Pré-Jogo & Vestiário'],
    ['mercado', '💼 Mercado & Finanças'],
    ['dm', '🏥 DM & Elenco'],
    ['saves', '💾 Saves & Celular']
  ];

  const ITENS = [
    {
      cat: 'taticas',
      ic: '⚽',
      tit: 'Táticas, Formação & Estilos de Jogo',
      onde: 'Menu lateral/inferior → Táticas (abas Formação, Instruções, Bola parada, Duplas e Análise)',
      resumo: 'Define esquema tático, 12 estilos de jogo (Posse, Tiki-Taka, Gegenpress, Contra-Ataque, Vertical, Retranca, etc.) com animação explicativa, bola parada ensaiada e ligações entre titulares.',
      efeito: 'Cada combinação enfrenta a estratégia do adversário no motor da partida (7 eixos reais). Todas as instruções têm 3 níveis com o meio como padrão equilibrado.'
    },
    {
      cat: 'taticas',
      ic: '🧢',
      tit: 'Auxiliar Técnico & Comissão Técnica',
      onde: 'Topo da aba Táticas → Formação (e contratação em Estrutura → Comissão Técnica)',
      resumo: 'Analisa o próximo adversário, sugere esquema/estilo com 1 clique e dá conselhos interativos no intervalo da partida.',
      efeito: 'Auxiliares de 1★ a 5★ dão bônus tático real em campo e leituras mais profundas contra rivais fortes.'
    },
    {
      cat: 'taticas',
      ic: '🎮',
      tit: 'Comando ao Vivo durante a Partida',
      onde: 'Tela da Partida ao Vivo (painel lateral/inferior)',
      resumo: 'Permite ajustar ritmo, saída de bola, amplitude, finalização, cera, marcação individual, fazer substituições, escolher entre 8 falas com o time ou pular para o 2º tempo / resultado final.',
      efeito: 'Muda posse, chances criadas, gasto de energia e reação emocional do time em tempo real.'
    },
    {
      cat: 'prejogo',
      ic: '⚔️',
      tit: 'Guerra Psicológica, Mosaico 3D & Tabus',
      onde: 'Início → Próxima Partida (ou Visão Geral → aba Jogos)',
      resumo: 'Antes de entrar em campo, escolha provocar, elogiar ou ficar em silêncio na imprensa; em jogos em casa, organize Mosaico 3D + Corredor de Fogo.',
      efeito: 'Mosaico 3D cria Efeito Caldeirão nos primeiros 25 min (+forma para você, −forma pro visitante). Quebrar tabu de 3+ jogos sem vencer dá +6 de moral no elenco e +5 na torcida.'
    },
    {
      cat: 'prejogo',
      ic: '🏨',
      tit: 'Regime de Concentração Pré-Jogo',
      onde: 'Início → Próxima Partida (ou Visão Geral → aba Jogos)',
      resumo: 'Escolha entre Folga em Casa (grátis), Hotel Padrão (R$ 40 mil) ou Regime Fechado / Retiro Tático (R$ 95 mil).',
      efeito: 'Folga sobe moral (+4) e energia (+5%), mas tem 15% de risco de noitada. Hotel dá +1,0 forma seguro. Regime Fechado dá +2,4 forma coletiva (e não tira moral em clássicos/decisões).'
    },
    {
      cat: 'prejogo',
      ic: '💬',
      tit: 'Conversa com o Jogador (Tom de Voz & Papo Pré-Jogo)',
      onde: 'Elenco → clique no jogador → 💬 Conversar',
      resumo: 'Permite elogiar, cobrar, prometer minutos, acalmar sobre proposta ou ter um Papo 1-a-1 para o próximo jogo escolhendo o Tom de Voz (🤝 Amigável, 🎯 Motivador ou 🔥 Cobrança Firme).',
      efeito: 'O tom altera de verdade a reação conforme a personalidade do atleta, e o Papo Pré-Jogo aplica bônus real de forma na próxima partida.'
    },
    {
      cat: 'prejogo',
      ic: '📱',
      tit: 'Vida Fora de Campo & Bastidores',
      onde: 'Caixa de Entrada (Inbox) e Início (Hub)',
      resumo: 'Decisões humanas e disciplinares (nascimento de filho, festa vazada, comercial, pedido de folga, ação social, discussão com torcedor).',
      efeito: 'Suas escolhas mexem diretamente na moral do jogador, clima do vestiário, apoio da torcida, caixa e disponibilidade para o próximo jogo.'
    },
    {
      cat: 'dm',
      ic: '💉',
      tit: 'Departamento Médico & Jogar no Sacrifício',
      onde: 'Menu → Departamento Médico (DM)',
      resumo: 'Acompanha lesionados, fadiga (<70% energia dobra risco de estiramento) e permite aplicar Infiltração Médica para liberar um lesionado para o próximo jogo.',
      efeito: 'No sacrifício, o atleta entra com −4,5 de forma e +4 de moral, mas há risco real (30%–45%) de agravar a lesão por +2 a +5 jogos após o apito final.'
    },
    {
      cat: 'mercado',
      ic: '🩺',
      tit: 'Exame Médico na Contratação',
      onde: 'Abre automaticamente na hora de assinar com qualquer reforço novo',
      resumo: 'Avalia Cardiológico, Joelho e Muscular no CT antes de fechar o contrato.',
      efeito: 'Se detectar Alerta Clínico, você pode renegociar com −20% de desconto no passe (−30% nas luvas), assinar assumindo o risco ou vetar no DM sem pagar nada.'
    },
    {
      cat: 'mercado',
      ic: '🤝',
      tit: 'Mercado, Trocas & Sala de Proposta Oficial',
      onde: 'Transferências / Mercado e Caixa de Entrada (Propostas Oficiais)',
      resumo: 'Na compra, você pode compor oferta com dinheiro + metas + % futura + jogador na troca. Ao receber proposta por alguém seu, vê a opinião do jogador, diretoria, auxiliar (com reposição interna) e torcida.',
      efeito: 'Você pode aceitar, abrir a Mesa de Negociação para pedir mais/cláusulas, pedir +20% rápido ou recusar em 3 tons (inclusive "voltem em julho").'
    },
    {
      cat: 'mercado',
      ic: '💰',
      tit: '% de Revenda Futura (Mais-Valia) & 🔁 Cláusula de Recompra',
      onde: 'Mesa de Negociação (ao vender) → acompanhamento em Finanças',
      resumo: 'Ao vender um atleta, você pode exigir % de venda futura (Mais-Valia) e, para jovens até 24 anos, incluir Cláusula de Recompra (Buy-Back) com preço travado por 2 temporadas.',
      efeito: 'A Mais-Valia cai automaticamente no caixa se ele for revendido depois; na Recompra, você traz o jovem de volta em 1 clique pelo valor travado mesmo que ele tenha dobrado de preço.'
    },
    {
      cat: 'prejogo',
      ic: '🏟️',
      tit: 'Venda de Mando de Campo',
      onde: 'Início → Próxima Partida (ou Visão Geral → aba Jogos), em jogos em casa do Brasileirão/Estadual',
      resumo: 'Receba ofertas de R$ 800 mil a R$ 2,2 mi para mandar a partida em estádio neutro (Brasília, Manaus, Cariacica ou Belém).',
      efeito: 'O dinheiro cai na hora no caixa, mas você perde o fator casa (sem mosaico). Se perder, a torcida protesta (−4); se vencer, a diretoria elogia (+2).'
    },
    {
      cat: 'dm',
      ic: '🎉',
      tit: 'Jogo de Despedida de Ídolo',
      onde: 'Ficha de qualquer veterano (34+ anos) no seu Elenco',
      resumo: 'Organiza um amistoso festivo com casa cheia em homenagem à carreira do veterano.',
      efeito: 'Gera renda extra de bilheteria (R$ 600 mil a R$ 1,8 mi), +5 na torcida, +6 de moral em todo o elenco e manchete especial.'
    },
    {
      cat: 'mercado',
      ic: '🎟️',
      tit: 'Sócio-Torcedor, Finanças & Empréstimos',
      onde: 'Menu → Finanças (aba Sócio-Torcedor / Financeiro)',
      resumo: 'Ajuste os preços dos 3 planos de sócio-torcedor nas barras deslizantes, controle folha salarial, receitas de bilheteria e empréstimos bancários.',
      efeito: 'Planos baratos atraem mais sócios; planos caros rendem mais por cabeça, mas acima de R$ 65 de média aumentam cancelamentos. O apoio da torcida impacta público e renda.'
    },
    {
      cat: 'dm',
      ic: '🌱',
      tit: 'Base (Sub-20 / Copinha), Olheiros & Satélites',
      onde: 'Elenco (Base), Olheiros (Scout) e Clubes Parceiros',
      resumo: 'Promova garotos da base, dispute a Copinha Sub-20, envie olheiros em missões com dias reais de calendário e faça parcerias com clubes satélites para emprestar jovens.',
      efeito: 'Desenvolve joias baratas com alto potencial para reforçar o time principal ou gerar grandes vendas.'
    },
    {
      cat: 'dm',
      ic: '🪜',
      tit: 'Mercado de Técnicos & Escada da Carreira',
      onde: 'Menu → Mercado de Técnicos',
      resumo: 'Mostra seu degrau atual na carreira (todo técnico começa em PEQUENO) e vagas abertas no Brasil e no mundo.',
      efeito: 'Você pode se candidatar até um degrau acima do maior clube que treinou por uma temporada inteira — boas campanhas e títulos destravam clubes grandes e gigantes.'
    },
    {
      cat: 'saves',
      ic: '💾',
      tit: 'Jogos Salvos, Backup SHA-256 & Dica no Celular',
      onde: 'Botão de Saves / Menu ••• no topo',
      resumo: 'Salva automaticamente no navegador (IndexedDB + localStorage) sem enviar dados pessoais a servidores (LGPD). Permite exportar e importar arquivo .json assinado com SHA-256.',
      efeito: 'No iPhone (Safari), recomenda-se adicionar o site à Tela de Início ou baixar um backup .json de vez em quando, pois o iOS pode limpar dados locais após 7 dias sem abrir.'
    }
  ];

  let catAtual = 'tudo';
  let buscaAtual = '';

  function fecharAjuda() {
    const el = document.getElementById('fv-ajuda-modal');
    if (el) el.remove();
  }

  function renderListaAjuda() {
    const box = document.getElementById('fv-aj-lista');
    if (!box) return;
    const q = buscaAtual.trim().toLowerCase();
    const filtrados = ITENS.filter(it => {
      if (catAtual !== 'tudo' && it.cat !== catAtual) return false;
      if (!q) return true;
      return (it.tit + ' ' + it.onde + ' ' + it.resumo + ' ' + it.efeito).toLowerCase().includes(q);
    });
    if (!filtrados.length) {
      box.innerHTML = `<div class="fv-aj-vazio">Nenhum tópico encontrado para "<b>${esc(buscaAtual)}</b>". Tente outra palavra (ex.: táticas, mosaico, exame, save).</div>`;
      return;
    }
    box.innerHTML = filtrados.map(it => `<article class="fv-aj-item">
      <div class="fv-aj-it-hd">
        <span class="fv-aj-ic">${it.ic}</span>
        <div>
          <h4>${esc(it.tit)}</h4>
          <span class="fv-aj-onde">📍 <b>Onde fica:</b> ${esc(it.onde)}</span>
        </div>
      </div>
      <p class="fv-aj-res">${esc(it.resumo)}</p>
      <div class="fv-aj-ef">⚡ <b>Efeito real no jogo:</b> ${esc(it.efeito)}</div>
    </article>`).join('');
  }

  function abrirAjuda() {
    fecharAjuda();
    catAtual = 'tudo';
    buscaAtual = '';
    const ov = document.createElement('div');
    ov.id = 'fv-ajuda-modal';
    ov.className = 'fv-aj-ov';
    ov.addEventListener('click', e => { if (e.target === ov) fecharAjuda(); });
    ov.innerHTML = `<div class="fv-aj-box" role="dialog" aria-modal="true" aria-label="Guia de Ajuda do FootVR">
      <div class="fv-aj-hd">
        <div>
          <span class="fv-aj-tag">📖 MANUAL DO TÉCNICO · FOOTVR</span>
          <h3>Guia de Ajuda — O que cada coisa faz</h3>
          <small>Encontre onde fica cada recurso e qual o impacto real dentro do jogo.</small>
        </div>
        <button type="button" class="fv-aj-x" id="fv-aj-fechar" aria-label="Fechar">✕</button>
      </div>
      <div class="fv-aj-ctrl">
        <input type="search" id="fv-aj-busca" class="fv-aj-busca" placeholder="🔍 Buscar assunto (ex: mosaico, sacrifício, mais-valia, táticas, save)...">
        <div class="fv-aj-cats" id="fv-aj-cats">
          ${CATS.map(([k, rot]) => `<button type="button" class="fv-aj-cat ${k === 'tudo' ? 'on' : ''}" data-aj-cat="${k}">${rot}</button>`).join('')}
        </div>
      </div>
      <div class="fv-aj-lista" id="fv-aj-lista"></div>
    </div>`;
    document.body.appendChild(ov);

    document.getElementById('fv-aj-fechar').onclick = fecharAjuda;
    document.getElementById('fv-aj-busca').addEventListener('input', e => {
      buscaAtual = e.target.value || '';
      renderListaAjuda();
    });
    document.getElementById('fv-aj-cats').addEventListener('click', e => {
      const b = e.target.closest('[data-aj-cat]');
      if (!b) return;
      catAtual = b.dataset.ajCat;
      document.querySelectorAll('.fv-aj-cat').forEach(x => x.classList.toggle('on', x === b));
      renderListaAjuda();
    });
    renderListaAjuda();
  }

  function injetarBotaoAjuda() {
    try {
      const alvo = document.querySelector('.v32-nav-dir, .fm-topbar-right, .v32-top');
      if (!alvo || document.getElementById('fv-btn-ajuda')) return;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.id = 'fv-btn-ajuda';
      btn.className = 'fv-btn-ajuda';
      btn.title = 'Abrir Guia de Ajuda do FootVR';
      btn.innerHTML = '<span>❓</span><span class="fv-aj-lbl">Ajuda</span>';
      btn.onclick = abrirAjuda;
      alvo.insertBefore(btn, alvo.firstChild);
    } catch (e) {}
  }

  if (typeof render === 'function') {
    const _rAj = render;
    window.render = render = function () {
      const res = _rAj.apply(this, arguments);
      injetarBotaoAjuda();
      return res;
    };
  }
  setTimeout(injetarBotaoAjuda, 600);

  const css = document.createElement('style');
  css.textContent = `
    .fv-btn-ajuda{display:inline-flex;align-items:center;gap:5px;border:1px solid var(--bd2,#cbd5e1);background:var(--sf,#fff);color:var(--tx,#0f172a);border-radius:999px;padding:6px 12px;font:800 .78rem var(--fonte,Inter,sans-serif);cursor:pointer;flex-shrink:0;height:36px}
    .fv-btn-ajuda:hover{border-color:#2563eb;color:#1d4ed8}
    .fv-aj-ov{position:fixed;inset:0;z-index:100000;background:rgba(15,23,42,.74);display:flex;align-items:center;justify-content:center;padding:14px}
    .fv-aj-box{width:min(820px,96vw);max-height:90dvh;background:#fff;color:#0f172a;border-radius:20px;overflow:hidden;display:flex;flex-direction:column;box-shadow:0 24px 60px rgba(0,0,0,.45);font-family:var(--fonte,Inter,sans-serif)}
    .fv-aj-hd{padding:18px 22px;background:linear-gradient(135deg,#0f172a,#1e3a8a);color:#fff;display:flex;justify-content:space-between;align-items:flex-start;gap:12px}
    .fv-aj-tag{display:inline-block;background:rgba(255,255,255,.16);padding:3px 10px;border-radius:999px;font-size:.68rem;font-weight:900;letter-spacing:.06em}
    .fv-aj-hd h3{margin:6px 0 2px;font:900 1.28rem 'Barlow Condensed',sans-serif;text-transform:uppercase}
    .fv-aj-hd small{opacity:.88;font-size:.78rem}
    .fv-aj-ov{z-index:2147483000}
    .fv-aj-hd h3{color:#fff!important;background:none!important;-webkit-text-fill-color:#fff;text-shadow:none!important;font-family:'Barlow Condensed',sans-serif!important;letter-spacing:.02em}
    .fv-aj-hd small{color:#e2e8f0!important;-webkit-text-fill-color:#e2e8f0}
    .fv-aj-hd .fv-aj-x{color:#fff!important;background:rgba(255,255,255,.16)!important;border:0}
    .fv-aj-x{width:34px;height:34px;border-radius:50%;border:0;background:rgba(255,255,255,.18);color:#fff;font-size:1rem;cursor:pointer;flex-shrink:0}
    .fv-aj-ctrl{padding:12px 18px;border-bottom:1px solid #e2e8f0;background:#f8fafc;display:flex;flex-direction:column;gap:10px}
    .fv-aj-busca{width:100%;padding:10px 14px;border-radius:12px;border:1.5px solid #cbd5e1;background:#fff;color:#0f172a;font-size:.88rem;font-weight:600;outline:none}
    .fv-aj-busca:focus{border-color:#2563eb}
    .fv-aj-cats{display:flex;gap:6px;flex-wrap:wrap}
    .fv-aj-cat{border:1px solid #cbd5e1;background:#fff;color:#334155;border-radius:999px;padding:6px 12px;font:800 .74rem var(--fonte,Inter,sans-serif);cursor:pointer}
    .fv-aj-cat.on{background:#0f172a;border-color:#0f172a;color:#fff}
    .fv-aj-lista{padding:14px 18px 20px;overflow-y:auto;-webkit-overflow-scrolling:touch;display:grid;gap:10px}
    .fv-aj-item{border:1px solid #e2e8f0;border-radius:14px;padding:13px 15px;background:#fff;display:flex;flex-direction:column;gap:7px}
    .fv-aj-it-hd{display:flex;align-items:flex-start;gap:10px}
    .fv-aj-ic{width:36px;height:36px;border-radius:10px;background:#f1f5f9;display:grid;place-items:center;font-size:1.15rem;flex-shrink:0}
    .fv-aj-item h4{margin:0;font-size:.94rem;font-weight:800;color:#0f172a}
    .fv-aj-onde{display:block;font-size:.74rem;color:#2563eb;margin-top:2px}
    .fv-aj-res{margin:0;font-size:.82rem;line-height:1.5;color:#334155}
    .fv-aj-ef{font-size:.78rem;line-height:1.45;color:#166534;background:#f0fdf4;border:1px solid #bbf7d0;border-radius:10px;padding:7px 10px}
    .fv-aj-vazio{text-align:center;padding:24px;color:#64748b;font-size:.86rem}
    .fv-aj-box{background:#121622;color:#F8FAFC;border:1px solid rgba(255,255,255,.16)}
    .fv-aj-hd{background:#181D2C;border-bottom:1px solid rgba(255,255,255,.08)}
    .fv-aj-tag{background:rgba(232,193,90,.14);color:#E8C15A}
    .fv-aj-hd h3{color:#F8FAFC!important}
    .fv-aj-hd small{color:#94A3B8!important;-webkit-text-fill-color:#94A3B8}
    .fv-aj-hd .fv-aj-x,.fv-aj-x{background:#22293E!important;color:#F8FAFC!important}
    .fv-aj-ctrl{background:#181D2C;border-bottom:1px solid rgba(255,255,255,.08)}
    .fv-aj-busca{background:#121622;color:#F8FAFC;border:1px solid rgba(255,255,255,.16)}
    .fv-aj-busca:focus{border-color:#E8C15A}
    .fv-aj-cat{background:#121622;color:#94A3B8;border:1px solid rgba(255,255,255,.16)}
    .fv-aj-cat.on{background:#E8C15A;border-color:#E8C15A;color:#111}
    .fv-aj-item{background:#181D2C;border:1px solid rgba(255,255,255,.08)}
    .fv-aj-ic{background:#22293E}
    .fv-aj-item h4{color:#F8FAFC}
    .fv-aj-onde{color:#E8C15A}
    .fv-aj-res{color:#94A3B8}
    .fv-aj-ef{color:#7CE3A6;background:rgba(31,166,83,.12);border:1px solid rgba(31,166,83,.35)}
    .fv-aj-vazio{color:#94A3B8}
    @media (max-width:768px){
      .fv-aj-ov{padding:6px;align-items:flex-end}
      .fv-aj-box{width:100%;max-height:92dvh;border-radius:18px 18px 10px 10px}
      .fv-aj-cats{flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none}
      .fv-aj-cats::-webkit-scrollbar{display:none}
      .fv-aj-cat{flex:0 0 auto;white-space:nowrap}
      .fv-aj-lbl{display:none}
      .fv-btn-ajuda{padding:6px 9px}
    }
  `;
  document.head.appendChild(css);

  window.FOOTVR_AJUDA = { abrir: abrirAjuda, fechar: fecharAjuda };
})();
