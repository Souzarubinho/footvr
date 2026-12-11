/* =====================================================================
   FootVR · v6.6 · SALA DE REUNIÃO INTERATIVA COM A DIRETORIA
   ---------------------------------------------------------------------
   - Dirigentes reais de 2026 (Presidente + Vice/Diretor de Futebol) para
     os clubes brasileiros (ex: Fluminense -> Mário Bittencourt e Matheus
     Montenegro) e dirigentes realistas para todos os outros clubes.
   - Reunião interativa com chat digitável: o técnico argumenta sobre
     jogadores caros no banco/vaiados, escalação, reforços, vendas, base
     e pressão da torcida para chegar a um denominador comum.
   ===================================================================== */
(function () {
  'use strict';

  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const norm = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
  const R = v => (typeof dinheiro === 'function' ? dinheiro(Math.round(v)) : 'R$ ' + Math.round(v));

  const DIRIGENTES_REAIS = {
    // Brasil — Série A & B (2026)
    'fluminense':    { pres: 'Mário Bittencourt',            vice: 'Matheus Montenegro',   cargoVice: 'Vice-Presidente Geral' },
    'flamengo':      { pres: 'Luiz Eduardo Baptista (BAP)',  vice: 'José Boto',            cargoVice: 'Diretor de Futebol' },
    'palmeiras':     { pres: 'Leila Pereira',                vice: 'Anderson Barros',      cargoVice: 'Diretor de Futebol' },
    'vasco':         { pres: 'Pedrinho',                     vice: 'Felipe Maestro',       cargoVice: 'Diretor Técnico' },
    'vasco da gama': { pres: 'Pedrinho',                     vice: 'Felipe Maestro',       cargoVice: 'Diretor Técnico' },
    'botafogo':      { pres: 'John Textor',                  vice: 'Alessandro Brito',     cargoVice: 'Diretor de Gestão Esportiva' },
    'sao paulo':     { pres: 'Julio Casares',                vice: 'Carlos Belmonte',      cargoVice: 'Diretor de Futebol' },
    'corinthians':   { pres: 'Augusto Melo',                 vice: 'Fabinho Soldado',      cargoVice: 'Executivo de Futebol' },
    'atletico-mg':   { pres: 'Sérgio Coelho',                vice: 'Paulo Bracks',         cargoVice: 'CSO / Futebol' },
    'cruzeiro':      { pres: 'Pedro Lourenço',               vice: 'Alexandre Mattos',     cargoVice: 'CEO de Futebol' },
    'gremio':        { pres: 'Alberto Guerra',               vice: 'Luís Vagner Vivian',   cargoVice: 'Executivo de Futebol' },
    'internacional': { pres: 'Alessandro Barcellos',         vice: 'André Mazzuco',        cargoVice: 'Diretor Executivo' },
    'bahia':         { pres: 'Emerson Ferretti',             vice: 'Cadu Santoro',         cargoVice: 'Diretor de Futebol' },
    'santos':        { pres: 'Marcelo Teixeira',             vice: 'Pedro Martins',        cargoVice: 'CEO de Futebol' },
    'fortaleza':     { pres: 'Marcelo Paz',                  vice: 'Sérgio Papellin',      cargoVice: 'Diretor de Futebol' },
    'athletico-pr':  { pres: 'Mário Celso Petraglia',        vice: 'Rodrigo Possebon',     cargoVice: 'Diretor de Futebol' },
    'vitoria':       { pres: 'Fábio Mota',                   vice: 'Manoel Tanajura',      cargoVice: 'Diretor de Futebol' },
    'ceara':         { pres: 'João Paulo Silva',             vice: 'Lucas Drubscky',       cargoVice: 'Executivo de Futebol' },
    'sport':         { pres: 'Yuri Romão',                   vice: 'Guilherme Falcão',     cargoVice: 'Comitê Gestor' },
    'red bull bragantino': { pres: 'Marquinho Chedid',       vice: 'Diego Cerri',          cargoVice: 'Diretor Esportivo' },
    'coritiba':      { pres: 'Marianna Libano',              vice: 'William Thomas',       cargoVice: 'Head Esportivo' },
    'juventude':     { pres: 'Fábio Pizzamiglio',            vice: 'Júlio Rondinelli',     cargoVice: 'Executivo de Futebol' },
    'mirassol':      { pres: 'Edson Antônio Ermenegildo',    vice: 'Paulinho',             cargoVice: 'Coordenador Técnico' },
    'chapecoense':   { pres: 'Alex Passos',                  vice: 'João Carlos Maringá',  cargoVice: 'Vice de Futebol' },
    'remo':          { pres: 'Antônio Carlos Teixeira',      vice: 'Sérgio Papellin',      cargoVice: 'Executivo de Futebol' },
    'paysandu':      { pres: 'Roger Aguilera',               vice: 'Felipe Albuquerque',   cargoVice: 'Executivo de Futebol' },
    'america-mg':    { pres: 'Alencar da Silveira Jr.',      vice: 'Fred Cascardo',        cargoVice: 'Diretor de Futebol' },
    'goias':         { pres: 'Aroldo Guidão Filho',          vice: 'Lucas Andrino',        cargoVice: 'Diretor de Futebol' },
    'atletico-go':   { pres: 'Adson Batista',                vice: 'Bruno Baptista',       cargoVice: 'Vice-Presidente' },
    'vila nova':     { pres: 'Hugo Jorge Bravo',             vice: 'Alarcon Pacheco',      cargoVice: 'Diretor de Futebol' },
    'cuiaba':        { pres: 'Cristiano Dresch',             vice: 'Alessandro Dresch',    cargoVice: 'Vice-Presidente' },
    'avai':          { pres: 'Júlio César Heerdt',           vice: 'Eduardo Freeland',     cargoVice: 'Diretor de Futebol' },
    'criciuma':      { pres: 'Vilmar Guedes',                vice: 'Ítalo Rodrigues',      cargoVice: 'Executivo de Futebol' },
    'crb':           { pres: 'Mário Marroquim',              vice: 'André Martins',        cargoVice: 'Executivo de Futebol' },
    'novorizontino': { pres: 'Genilson da Rocha Santos',     vice: 'Michel Alves',         cargoVice: 'Executivo de Futebol' },
    'operario-pr':   { pres: 'Álvaro Góes',                  vice: 'Bruno Batata',         cargoVice: 'Diretor de Futebol' },
    'ponte preta':   { pres: 'Marco Antonio Eberlin',        vice: 'João Brigatti',        cargoVice: 'Coordenador Técnico' },
    'guarani':       { pres: 'Rômulo Amaro',                 vice: 'Rodrigo Pastana',      cargoVice: 'Executivo de Futebol' },
    // Europa (Principais clubes)
    'manchester united': { pres: 'Omar Berrada',             vice: 'Jason Wilcox',         cargoVice: 'Diretor Técnico' },
    'manchester city':   { pres: 'Khaldoon Al Mubarak',      vice: 'Hugo Viana',           cargoVice: 'Diretor de Futebol' },
    'liverpool':         { pres: 'Tom Werner',               vice: 'Richard Hughes',       cargoVice: 'Diretor Esportivo' },
    'arsenal':           { pres: 'Josh Kroenke',             vice: 'Andrea Berta',         cargoVice: 'Diretor Esportivo' },
    'chelsea':           { pres: 'Todd Boehly',              vice: 'Paul Winstanley',      cargoVice: 'Diretor Esportivo' },
    'tottenham':         { pres: 'Daniel Levy',              vice: 'Johan Lange',          cargoVice: 'Diretor Técnico' },
    'newcastle':         { pres: 'Yasir Al-Rumayyan',        vice: 'Paul Mitchell',        cargoVice: 'Diretor Esportivo' },
    'real madrid':       { pres: 'Florentino Pérez',         vice: 'José Ángel Sánchez',   cargoVice: 'Diretor Geral' },
    'barcelona':         { pres: 'Joan Laporta',             vice: 'Deco',                 cargoVice: 'Diretor Esportivo' },
    'atletico de madrid':{ pres: 'Enrique Cerezo',           vice: 'Carlos Bucero',        cargoVice: 'Diretor de Futebol' },
    'psg':               { pres: 'Nasser Al-Khelaïfi',       vice: 'Luís Campos',          cargoVice: 'Conselheiro Esportivo' },
    'paris saint-germain':{ pres: 'Nasser Al-Khelaïfi',      vice: 'Luís Campos',          cargoVice: 'Conselheiro Esportivo' },
    'bayern de munique': { pres: 'Herbert Hainer',           vice: 'Max Eberl',            cargoVice: 'Diretor Esportivo' },
    'borussia dortmund': { pres: 'Hans-Joachim Watzke',      vice: 'Sebastian Kehl',       cargoVice: 'Diretor Esportivo' },
    'inter de milao':    { pres: 'Giuseppe Marotta',         vice: 'Piero Ausilio',        cargoVice: 'Diretor Esportivo' },
    'milan':             { pres: 'Paolo Scaroni',            vice: 'Geoffrey Moncada',     cargoVice: 'Diretor Técnico' },
    'juventus':          { pres: 'Gianluca Ferrero',         vice: 'Cristiano Giuntoli',   cargoVice: 'Diretor de Futebol' },
    'napoli':            { pres: 'Aurelio De Laurentiis',    vice: 'Giovanni Manna',       cargoVice: 'Diretor Esportivo' },
    'benfica':           { pres: 'Rui Costa',                vice: 'Lourenço Coelho',      cargoVice: 'Diretor Geral' },
    'porto':             { pres: 'André Villas-Boas',        vice: 'Andoni Zubizarreta',   cargoVice: 'Diretor Esportivo' },
    'sporting':          { pres: 'Frederico Varandas',       vice: 'Hugo Viana',           cargoVice: 'Diretor de Futebol' },
    // América do Sul (Principais clubes)
    'river plate':       { pres: 'Jorge Brito',              vice: 'Enzo Francescoli',     cargoVice: 'Secretário Técnico' },
    'boca juniors':      { pres: 'Juan Román Riquelme',      vice: 'Marcelo Delgado',      cargoVice: 'Conselho de Futebol' },
    'racing club':       { pres: 'Diego Milito',             vice: 'Sebastián Saja',       cargoVice: 'Diretor Esportivo' },
    'independiente':     { pres: 'Néstor Grindetti',         vice: 'Daniel Seoane',        cargoVice: 'Secretário Geral' },
    'estudiantes':       { pres: 'Juan Sebastián Verón',     vice: 'Marcos Angeleri',      cargoVice: 'Secretário Técnico' },
    'penarol':           { pres: 'Ignacio Ruglio',           vice: 'Eduardo Zaidensztat',  cargoVice: 'Vice-Presidente' },
    'nacional':          { pres: 'Ricardo Vairo',            vice: 'Flavio Perchman',      cargoVice: 'Vice-Presidente' }
  };

  const PERFIS_DIR = {
    merc:  { id: 'merc',  nome: 'Mercenária / Negociante', ico: '💰', cor: '#fbbf24', bg: 'rgba(245,158,11,.18)', desc: 'Prioriza caixa, vendas milionárias, folha enxuta e valorização de ativos.' },
    fdp:   { id: 'fdp',   nome: 'Linha-Dura / Impaciente', ico: '🔥', cor: '#f87171', bg: 'rgba(239,68,68,.18)',  desc: 'Zero paciência: cobra resultado imediato, não engole desculpa e pressiona o cargo.' },
    clube: { id: 'clube', nome: 'Projeto de Clube',        ico: '🏛️', cor: '#34d399', bg: 'rgba(16,185,129,.18)', desc: 'Pensa no clube a longo prazo, valoriza gestão técnica, base e equilíbrio.' },
    pop:   { id: 'pop',   nome: 'Populista / Política',    ico: '📣', cor: '#60a5fa', bg: 'rgba(59,130,246,.18)', desc: 'Vive de olho na arquibancada, imprensa e eleição; reage forte ao humor da torcida.' }
  };

  const PERFIL_CLUBE_MAP = {
    'botafogo': 'merc', 'red bull bragantino': 'merc', 'athletico-pr': 'merc', 'tottenham': 'merc',
    'chelsea': 'merc', 'napoli': 'merc', 'benfica': 'merc', 'porto': 'merc', 'cuiaba': 'merc', 'mirassol': 'merc',
    'flamengo': 'fdp', 'corinthians': 'fdp', 'atletico-mg': 'fdp', 'cruzeiro': 'fdp', 'vasco': 'fdp',
    'vasco da gama': 'fdp', 'santos': 'fdp', 'psg': 'fdp', 'paris saint-germain': 'fdp', 'real madrid': 'fdp',
    'atletico-go': 'fdp', 'sport': 'fdp', 'remo': 'fdp', 'paysandu': 'fdp',
    'palmeiras': 'clube', 'fortaleza': 'clube', 'bahia': 'clube', 'fluminense': 'clube',
    'internacional': 'clube', 'gremio': 'clube', 'arsenal': 'clube', 'liverpool': 'clube',
    'bayern de munique': 'clube', 'borussia dortmund': 'clube', 'inter de milao': 'clube', 'juventude': 'clube',
    'sao paulo': 'pop', 'barcelona': 'pop', 'boca juniors': 'pop', 'penarol': 'pop', 'vitoria': 'pop', 'ceara': 'pop'
  };

  function perfilDiretoria(t) {
    if (!t) return PERFIS_DIR.clube;
    if (t._perfilDir && PERFIS_DIR[t._perfilDir]) return PERFIS_DIR[t._perfilDir];
    const k = norm(t.name);
    if (PERFIL_CLUBE_MAP[k]) return PERFIS_DIR[PERFIL_CLUBE_MAP[k]];
    const match = Object.entries(PERFIL_CLUBE_MAP).find(([nm]) => k.includes(nm) || nm.includes(k));
    if (match) return PERFIS_DIR[match[1]];
    const keys = ['clube', 'merc', 'fdp', 'pop'];
    let h = 0; for (let i = 0; i < k.length; i++) h = (h * 33 + k.charCodeAt(i)) >>> 0;
    return PERFIS_DIR[keys[h % keys.length]];
  }

  function posicaoNaTabela(m) {
    try {
      if (typeof classDiv === 'function' && m) {
        const cl = classDiv(m.div);
        const i = cl.findIndex(t => t.id === m.id);
        if (i >= 0) return i + 1;
      }
    } catch (e) {}
    return null;
  }

  function dirigentesDoClube(t) {
    const perf = perfilDiretoria(t);
    if (!t) return { pres: 'Presidente do Clube', vice: 'Vice de Futebol', cargoVice: 'Vice-Presidente de Futebol', real: false, perfil: perf };
    if (typeof S !== 'undefined' && S && t.id === S.user && S.dirEleito) return Object.assign({}, S.dirEleito, { perfil: perf });
    const k = norm(t.name);
    if (DIRIGENTES_REAIS[k]) return Object.assign({ real: true, perfil: perf }, DIRIGENTES_REAIS[k]);
    const match = Object.entries(DIRIGENTES_REAIS).find(([nm]) => k.includes(nm) || nm.includes(k));
    if (match) return Object.assign({ real: true, perfil: perf }, match[1]);
    // Gera nomes consistentes por clube quando não há diretoria cadastrada
    const n1 = ['Carlos', 'Roberto', 'Eduardo', 'Marcelo', 'Ricardo', 'Fernando', 'Paulo', 'Marcos', 'Sérgio', 'Henrique'];
    const s1 = ['Almeida', 'Mendes', 'Nogueira', 'Ferreira', 'Monteiro', 'Ribeiro', 'Carvalho', 'Tavares', 'Barros', 'Azevedo'];
    let h = 0; for (let i = 0; i < k.length; i++) h = (h * 31 + k.charCodeAt(i)) >>> 0;
    return {
      pres: n1[h % n1.length] + ' ' + s1[(h >> 3) % s1.length],
      vice: n1[(h + 4) % n1.length] + ' ' + s1[(h + 7) % s1.length],
      cargoVice: 'Vice-Presidente de Futebol',
      real: false,
      perfil: perf
    };
  }

  function jogadorAlvoPolemico(m) {
    if (!m || !m.players || !m.players.length) return null;
    const titulares = new Set((m.lineup || []).filter(Boolean));
    // Prioriza jogador caro que está no banco ou com moral/nota baixa
    const caros = m.players.slice().sort((a, b) => (b.sal || 0) - (a.sal || 0)).slice(0, 6);
    return caros.find(p => !titulares.has(p.id))
      || caros.find(p => (p.morale || 70) < 55)
      || caros[0];
  }

  function estadoReuniao() {
    if (!S.reuniaoDir) S.reuniaoDir = { aberta: false, pauta: 'jogador', alvoId: null, msgs: [], acordo: null, turno: 0 };
    return S.reuniaoDir;
  }

  function abrirReuniao(pauta) {
    if (!S) return;
    const m = typeof meu === 'function' ? meu() : null;
    if (!m) return;
    const dir = dirigentesDoClube(m);
    const r = estadoReuniao();
    r.aberta = true;
    r.pauta = pauta || r.pauta || 'jogador';
    r.acordo = null;
    r.turno = 0;
    const alvo = jogadorAlvoPolemico(m);
    r.alvoId = alvo ? alvo.id : null;

    const tor = S.torcida ?? 60;
    const conf = S.diretoria ?? 60;
    const ult = (m.ult || []).slice(-5);
    const derr = ult.filter(x => x === 'D').length;
    const vit = ult.filter(x => x === 'V').length;
    const pos = posicaoNaTabela(m);
    const perf = dir.perfil || perfilDiretoria(m);
    const pid = perf.id;
    const climaTenso = conf < 48 || derr >= 3 || (pos && pos >= 15);

    const abertura = {
      jogador: alvo
        ? (pid === 'merc'
            ? `Professor, vou direto aos números: o ${alvo.name} consome ${R(alvo.sal)}/mês e está parado no banco. Ativo caro que não joga perde valor de revenda todo mês. Ou vira vitrine em campo ou vamos fazer dinheiro com ele já!`
            : pid === 'fdp'
              ? `Sem conversinha mole, professor: pagamos ${R(alvo.sal)}/mês pro ${alvo.name} e você deixa o cara encostado${pos ? ` com o time em ${pos}º lugar` : ''}. O conselho já está fervendo. Qual é a sua desculpa?`
              : pid === 'pop'
                ? `A imprensa e a torcida já começaram a perguntar por que o ${alvo.name} (${R(alvo.sal)}/mês) não joga, professor. Isso vira manchete negativa rápido. Como a gente responde pra arquibancada?`
                : (climaTenso
                    ? `Professor, estamos preocupados com o caso do ${alvo.name} (${R(alvo.sal)}/mês). Com o momento oscilando, deixar um dos maiores salários fora do time pesa no vestiário e no orçamento. Qual é o seu plano real para ele?`
                    : `Professor, queremos alinhar o planejamento do ${alvo.name} (${R(alvo.sal)}/mês). Ele tem peso na folha e está fora dos 11 — você pretende recuperá-lo no esquema ou prefere abrir negociação?`))
        : 'Professor, queremos revisar a gestão do elenco e o retorno técnico dos maiores salários do grupo.',
      mercado: pid === 'merc'
        ? (m.caixa < 15000
            ? `Nosso caixa está em ${R(m.caixa)}. Não vou tirar um centavo do clube sem vender antes. Me aponta quem dá lucro no mercado primeiro.`
            : `Temos ${R(m.caixa)} em caixa, mas só abro a carteira pra jogador com potencial de revenda ou oportunidade abaixo do preço. Nada de medalhão caro!`)
        : pid === 'fdp'
          ? (m.caixa < 15000
              ? `Só temos ${R(m.caixa)} em caixa e você ainda quer falar de mercado? Primeiro faz esse elenco jogar bola, depois vem pedir reforço!`
              : `Temos ${R(m.caixa)} em caixa. Se a gente investir pesado agora, eu quero título — sem mimimi de "adaptação". O que você quer?`)
          : pid === 'pop'
            ? `Temos ${R(m.caixa)} em caixa e a torcida vive pedindo contratação de impacto nas redes sociais. Você prefere um nome midiático pra acalmar a arquibancada ou reforços pontuais?`
            : (m.caixa < 15000
                ? `Com ${R(m.caixa)} em caixa, precisamos de responsabilidade total. Podemos buscar empréstimos ou vendas inteligentes antes de contratar.`
                : `Temos ${R(m.caixa)} em caixa e queremos investir com critério técnico, sem quebrar o equilíbrio financeiro do ${m.name}. Quais carências você vê?`),
      torcida: pid === 'pop'
        ? (tor >= 70
            ? `A torcida está em lua de mel (${tor}% de aprovação)! Isso é ouro pra gestão. O que podemos fazer juntos pra manter o estádio lotado e a imprensa elogiando?`
            : `O telefone não para de tocar, professor! A torcida está em ${tor}% e a oposição já está usando isso contra nós. Precisamos de uma resposta rápida que vire o clima na arquibancada!`)
        : pid === 'fdp'
          ? (tor >= 70
              ? `A torcida está feliz (${tor}%), ótimo — mas aqui no ${m.name} duas derrotas seguidas derrubam qualquer um. Não deixa o vestiário relaxar.`
              : `Arquibancada em ${tor}% e protesto na porta do CT! Não vou ficar levando pedrada por causa de futebol burocrático. Ou muda a postura já, ou o cargo fica em risco.`)
          : (tor >= 75
              ? `A torcida está comprando a ideia do trabalho (${tor}% de aprovação). Nosso papel agora é blindar o grupo e manter os pés no chão.`
              : `A arquibancada está cobrando (${tor}% de aprovação). Vamos alinhar como proteger o elenco e dar resposta dentro de campo.`),
      base: pid === 'merc'
        ? `A base (nível ${S.nivelBase || 2}) é nossa mina de ouro pra fazer caixa em euro. Se você não der vitrine pros garotos, estamos queimando milhões. Quem vai subir pra jogar?`
        : pid === 'fdp'
          ? `Base é bonito no papel, mas moleque verde não segura pressão de jogo grande. Só coloca garoto se for pra resolver — não quero perder ponto testando ninguém.`
          : `Investimos na base (nível ${S.nivelBase || 2}) pensando no futuro esportivo e financeiro do ${m.name}. Como você pretende integrar os destaques do Sub-20?`
    };

    const falaVice = {
      jogador: alvo
        ? (pid === 'merc'
            ? `Concordo com a leitura financeira, mas também sei que vender ${alvo.name} em baixa dá prejuízo. Se você der minutos e valorizar ele, pode ser melhor negócio.`
            : pid === 'fdp'
              ? `O presidente está no limite, professor. Seja direto e mostre convicção — se vacilar aqui, a pressão só vai piorar.`
              : pid === 'pop'
                ? `Se ${alvo.name} for ídolo ou tiver nome forte, barrar sem explicar direito gera ruído. Vamos alinhar a narrativa.`
                : `Do ponto de vista esportivo, a decisão é sua, professor — só precisamos entender se ${alvo.name} faz parte do projeto ou se já buscamos interessados.`)
        : 'Queremos ouvir sua leitura técnica do vestiário antes de qualquer movimento.',
      mercado: pid === 'merc'
        ? `O scout tem jovens baratos com potencial de revenda. Se você topar lapidar, o presidente libera mais fácil.`
        : pid === 'fdp'
          ? `Se pedir reforço agora, saiba que a cobrança por vitória imediata vai dobrar.`
          : `Podemos equilibrar saídas e chegadas sem comprometer a folha salarial.`,
      torcida: pid === 'pop'
        ? `Qualquer fala errada na coletiva vira crise amanhã. Precisamos jogar junto com a arquibancada.`
        : `A pressão externa respinga aqui dentro, mas quem controla o clima é o desempenho em campo.`,
      base: pid === 'fdp'
        ? `Eu até acho que 1 ou 2 garotos prontos podem ajudar no elenco, desde que não comprometam o resultado.`
        : `Subir os garotos certos alivia a folha e fortalece a identidade do clube.`
    };

    r.msgs = [
      { autor: dir.pres, cargo: 'Presidente', tipo: 'pres', texto: abertura[r.pauta] || abertura.jogador },
      { autor: dir.vice, cargo: dir.cargoVice, tipo: 'vice', texto: falaVice[r.pauta] || falaVice.jogador }
    ];
    renderReuniaoModal();
  }

  function fecharReuniao() {
    const r = estadoReuniao();
    r.aberta = false;
    const el = document.getElementById('fv-reuniao-modal');
    if (el) el.remove();
  }

  // Opinião própria da diretoria para falas que não caem nos temas acima.
  function respostaLivre(pid, txt, m, tor, turno) {
    const palavras = String(txt).trim().split(/\s+/);
    const eco = '«' + palavras.slice(0, 6).join(' ') + (palavras.length > 6 ? '…' : '') + '»';
    let h = 0; const base = norm(txt) + '|' + (turno || 0);
    for (let i = 0; i < base.length; i++) h = (h * 31 + base.charCodeAt(i)) >>> 0;
    const V = {
      merc: [
        { p: `Sobre ${eco}: não compro discurso, compro número. Se isso não gera valor pro ${m.name}, eu não quero ouvir mais.`, v: 'Vou levar pro departamento financeiro conferir o impacto antes de qualquer decisão.', d: 0, dt: 0, a: '💰 Diretoria Mercenária pediu o impacto financeiro por escrito antes de decidir.' },
        { p: `Entendi, professor. Com ${R(m.caixa || 0)} em caixa, isso precisa se pagar. Se a conta não fechar, a gente conversa de novo na semana que vem.`, v: 'Deixo a planilha pronta pra próxima reunião.', d: 0, dt: 0, a: '💰 Diretoria Mercenária adiou a decisão até a conta fechar.' },
        { p: `Gostei de ${eco}. Traz o plano por escrito que eu aprovo, e se der retorno, o orçamento da janela é seu.`, v: 'Concordo com o presidente: negócio bom a gente fecha rápido.', d: 1, dt: 0, a: '💰 Diretoria Mercenária aprovou o plano com retorno financeiro (+1 confiança).' }
      ],
      fdp: [
        { p: `${eco}? Quem define prioridade aqui sou eu, e estou de olho. Se isso virar desculpa, o próximo papo é sobre o seu cargo.`, v: 'Pelo jeito a conversa não avança hoje. Mostra resultado.', d: -2, dt: 0, a: '🔥 Diretoria Linha-Dura não engoliu a tese e apertou a cobrança (−2 confiança).' },
        { p: `Ouvi ${eco}. Não concordo, mas dou o benefício da dúvida: no próximo jogo você me mostra isso no campo.`, v: 'Sem conversa fiada. Vitória é o que importa.', d: 0, dt: 0, a: '🔥 Diretoria Linha-Dura deu um jogo de prazo para provar a tese.' },
        { p: `Finalmente uma resposta direta! Se você entregar o que está falando, o conselho fica quieto e você ganha crédito.`, v: 'Se cumprir o que falou, a gente segura a barra.', d: 2, dt: 0, a: '🔥 Diretoria Linha-Dura comprou a palavra do técnico (+2 confiança).' }
      ],
      clube: [
        { p: `Você fala de ${eco} com lógica. Vamos registrar no planejamento e acompanhar os números antes de qualquer mudança.`, v: 'De acordo. Decisão de elenco se faz com dado.', d: 1, dt: 0, a: '🏛️ Diretoria Projeto de Clube aceitou a análise e vai acompanhar os números (+1 confiança).' },
        { p: `Discordo de parte disso, professor. Vamos conversar com calma na próxima reunião pra não virar decisão precipitada.`, v: 'Melhor não mexer no grupo no calor do momento.', d: 0, dt: 0, a: '🏛️ Diretoria Projeto de Clube pediu calma antes de decidir.' },
        { p: `Concordo que ${eco} precisa ser pensado. Confio no seu trabalho, mas vou cobrar resultado no médio prazo.`, v: 'Vamos alinhar o acompanhamento com o departamento técnico.', d: 1, dt: 0, a: '🏛️ Diretoria Projeto de Clube deu respaldo com cobrança no médio prazo (+1 confiança).' }
      ],
      pop: [
        { p: `${eco} é bonito de dizer, mas a arquibancada não se importa com explicação técnica. Traz algo que a gente possa mostrar na imprensa.`, v: 'Sem discurso técnico na coletiva, professor. Vamos de vitória.', d: -1, dt: -1, a: '📣 Diretoria Populista achou o discurso fraco para a torcida (−1 confiança, −torcida).' },
        { p: `Não vou bater de frente com a sua visão, mas precisamos alinhar o discurso publicamente antes de qualquer declaração.`, v: 'A assessoria prepara uma nota neutra pra imprensa.', d: 0, dt: 0, a: '📣 Diretoria Populista pediu alinhamento do discurso antes da imprensa.' },
        { p: `Isso ajuda a narrativa do clube! Se você falar assim na coletiva, eu sustento a fala e a torcida compra.`, v: 'Ótima jogada de imagem. Eu cuido da repercussão.', d: 1, dt: 1, a: '📣 Diretoria Populista comprou a narrativa e vai sustentá-la (+1 confiança, +torcida).' }
      ]
    };
    const lista = V[pid] || V.clube;
    const x = lista[h % lista.length];
    return { pres: x.p, vice: x.v, delta: x.d, deltaTor: x.dt, acordo: x.a };
  }

  function enviarFalaTecnico(textoBruto) {
    const txt = String(textoBruto || '').trim();
    if (!txt) return;
    const m = typeof meu === 'function' ? meu() : null;
    if (!m) return;
    const dir = dirigentesDoClube(m);
    const perf = dir.perfil || perfilDiretoria(m);
    const pid = perf.id; // 'merc' | 'fdp' | 'clube' | 'pop'
    const r = estadoReuniao();
    const alvo = (m.players || []).find(p => p.id === r.alvoId) || jogadorAlvoPolemico(m);
    const nomeAlvo = alvo ? alvo.name : 'o jogador';
    const salAlvo = alvo ? R(alvo.sal || 0) : '';
    const idadeAlvo = alvo ? (alvo.age || 26) : 26;
    const energiaAlvo = alvo ? Math.round(alvo.energy ?? 85) : 85;

    r.msgs.push({ autor: S.tecnico || 'Você (Técnico)', cargo: 'Treinador', tipo: 'eu', texto: txt });
    r.turno++;

    const t = norm(txt);
    const conf = S.diretoria ?? 60;
    const tor = S.torcida ?? 60;
    const pos = posicaoNaTabela(m);
    const ult = (m.ult || []).slice(-5);
    const vit = ult.filter(x => x === 'V').length;
    const derr = ult.filter(x => x === 'D').length;
    const podeGanhar = !S._ultGanhoDir || ((S.dia || 0) - S._ultGanhoDir) >= 5;
    let respPres = '', respVice = '', deltaDir = 0, deltaTor = 0, acordoTxt = null;

    // 1. AGRESSÃO / BATER DE FRENTE / "QUEM ESCALA SOU EU"
    if (/quem escala sou eu|nao se met|eu mando|cala|demite|porra|merda|tanto faz|nao vou|bater de frente|interf/.test(t)) {
      if (pid === 'fdp') {
        if (vit >= 3 && conf >= 65) {
          respPres = `Você tem coragem de falar assim na minha sala, hein! Só não encerro seu ciclo hoje porque você vem ganhando (${vit} vitórias recentes). Mas no primeiro tropeço, não vai ter conversa.`;
          respVice = `Clima pesadíssimo... você ganhou no grito por causa dos resultados, mas queimou toda a sua gordura com o presidente.`;
          deltaDir = -3;
          acordoTxt = '🔥 Confronto direto: Presidente Linha-Dura engoliu seco pelos resultados, mas reduziu sua margem (−3 confiança).';
        } else {
          respPres = `Olha o tom com quem assina o seu salário! Aqui no ${m.name} treinador nenhum manda mais que a presidência. Se perder o próximo jogo, já pode arrumar as malas!`;
          respVice = `Você passou do ponto com uma diretoria que já não tem paciência. Vai precisar de vitórias imediatas pra sobreviver.`;
          deltaDir = -6;
          acordoTxt = '💥 Crise grave na sala: Diretoria Linha-Dura ameaçou seu cargo (−6 confiança).';
        }
      } else if (pid === 'merc') {
        respPres = `Você manda na escalação, mas eu mando no patrimônio do ${m.name}. Se o seu orgulho desvalorizar ativo caro do clube, quem sai mais barato trocar é o técnico.`;
        respVice = `Não precisa transformar gestão de ativo em guerra de ego, professor. Vamos focar no que dá retorno pro clube.`;
        deltaDir = -4;
        acordoTxt = '💸 Atrito patrimonial: Diretoria Mercenária avisou que patrimônio vem acima de ego (−4 confiança).';
      } else if (pid === 'pop') {
        respPres = `Cuidado com esse discurso arrogante, professor! Se isso vazar pra imprensa amanhã, a torcida cai matando em cima de você e da gente.`;
        respVice = `Não dá pra criar crise interna com a arquibancada de olho. Respira fundo e vamos pensar na imagem do clube.`;
        deltaDir = -4; deltaTor = -1;
        acordoTxt = '📣 Ruído político: Diretoria Populista temeu vazamento e desgaste com a torcida (−4 confiança).';
      } else {
        respPres = `Ninguém aqui está escalando o time no seu lugar, professor. Respeitamos sua autonomia, mas como instituição temos o dever de cobrar transparência. Esse tom não ajuda o projeto.`;
        respVice = `Concordo com o ${dir.pres.split(' ')[0]}: você tem autonomia, só precisa dialogar sem criar guerra no CT.`;
        deltaDir = -3;
        acordoTxt = '⚠️ Desgaste institucional: Diretoria reafirmou sua autonomia, mas reprovou o tom (−3 confiança).';
      }

    // 2. POUPAR / ENTRAR AOS POUCOS / DESGASTE / FÍSICO / LESÃO / IDADE
    } else if (/aos poucos|desgaste|poupar|fisico|cansac|cansa|rodiz|dosar|minuto|lesao|idade|veteran|ritmo/.test(t)) {
      const fazSentidoFisico = idadeAlvo >= 31 || energiaAlvo < 78 || (alvo && alvo.lesao > 0);
      if (pid === 'clube') {
        respPres = fazSentidoFisico
          ? `Faz todo sentido técnico, professor. O ${nomeAlvo} (${idadeAlvo} anos, ${energiaAlvo}% de energia) precisa de gestão de carga pra chegar inteiro nos jogos decisivos. Apoio esse controle.`
          : `Entendo a ideia de dosar o ${nomeAlvo}, mas com ${idadeAlvo} anos e ${energiaAlvo}% de energia ele tem fôlego pra entregar mais minutos. Quero vê-lo ganhando ritmo real nas próximas rodadas.`;
        respVice = fazSentidoFisico
          ? `O departamento de fisiologia concorda com você. Melhor ter ${nomeAlvo} inteiro no segundo tempo e nos clássicos do que estourado no DM.`
          : `Vamos acompanhar a minutagem dele de perto. Se o plano funcionar em campo, a diretoria banca.`;
        deltaDir = (fazSentidoFisico && podeGanhar) ? 2 : (podeGanhar ? 1 : 0);
        acordoTxt = fazSentidoFisico
          ? `🏛️ Diretoria Projeto de Clube aprovou sua gestão física de ${nomeAlvo} (${deltaDir ? '+' + deltaDir + ' confiança' : 'alinhado'}).`
          : `🏛️ Diretoria aceitou o plano gradual para ${nomeAlvo}, mas espera vê-lo com mais minutos em breve.`;
      } else if (pid === 'merc') {
        respPres = `Entrando aos poucos ganhando ${salAlvo}/mês?! Para o financeiro isso é péssimo negócio, professor. Jogador caro no banco perde valor de mercado. Se não aguenta 90 minutos, vamos abrir proposta por ele!`;
        respVice = `Calma, ${dir.pres.split(' ')[0]}: se ele se machucar por sobrecarga, aí sim ninguém compra. Deixa o professor rodar ele por 2 jogos pra manter vitrine.`;
        deltaDir = -1;
        acordoTxt = `💰 Diretoria Mercenária chiou do custo-benefício de ${nomeAlvo} no banco (−1 confiança), mas o vice segurou a venda por enquanto.`;
      } else if (pid === 'fdp') {
        respPres = `Papo de "entrar aos poucos" não cola comigo, professor! A gente paga ${salAlvo}/mês pra ele decidir jogo, não pra fazer participação especial. Se o time tropeçar com ele no banco, a conta é sua.`;
        respVice = `Se você bancar essa escolha e ganhar o próximo jogo, ninguém fala nada. Se empatar ou perder, a cobrança vai ser pesada.`;
        deltaDir = derr >= 2 ? -2 : -1;
        acordoTxt = `🔥 Diretoria Linha-Dura não comprou a desculpa do desgaste (${deltaDir} confiança). Vitória virou obrigação.`;
      } else {
        respPres = tor >= 60
          ? `Se você explicar isso bem na coletiva, a torcida até entende. Mas cuidado: se o time estiver perdendo e o ${nomeAlvo} no banco, o estádio vai cair em cima.`
          : `Com a torcida chiando (${tor}%), deixar um nome caro como ${nomeAlvo} no banco é pedir pra ser vaiado, professor! Bota ele pra jogar nem que seja um tempo.`;
        respVice = `Vou orientar a comunicação do clube a falar em "controle de carga" pra evitar desgaste na imprensa.`;
        deltaDir = tor >= 60 ? (podeGanhar ? 1 : 0) : -1;
        acordoTxt = tor >= 60
          ? `📣 Diretoria Populista topou alinhar o discurso de controle de carga para a imprensa.`
          : `📣 Diretoria Populista temeu reação negativa da arquibancada (−1 confiança).`;
      }

    // 3. EXIGIR VERBA / REFORÇOS DE PESO
    } else if (/exijo|quero mais verba|dinheiro agora|sem reforco nao da|elenco fraco|preciso de craque|reforcos de peso/.test(t)) {
      if (pid === 'merc') {
        respPres = `Pode tirar o cavalinho da chuva! Com ${R(m.caixa)} em caixa, não vou queimar patrimônio em craque caro sem revenda. Quer reforço? Venda primeiro quem está parado e me traga jovem barato com lucro futuro.`;
        respVice = `O presidente só aprova investimento se fechar a conta no azul. Melhor negociar saídas antes.`;
        deltaDir = -3;
        acordoTxt = '💰 Diretoria Mercenária fechou o cofre e exigiu vendas antes de contratar (−3 confiança).';
      } else if (pid === 'pop' && m.caixa >= 25000) {
        respPres = `Olha, a torcida realmente adora uma contratação de impacto — ainda mais com ${R(m.caixa)} no caixa. Se trouxermos um nome que incendeie a arquibancada, eu banco!`;
        respVice = `Só cuidado pra não estourar a folha salarial, ${dir.pres.split(' ')[0]}. Vamos buscar um nome forte dentro do teto.`;
        deltaDir = podeGanhar ? 1 : 0; deltaTor = podeGanhar ? 1 : 0;
        acordoTxt = '📣 Diretoria Populista gostou da ideia de um reforço de impacto para empolgar a torcida!';
      } else if (m.caixa < 25000 || conf < 55) {
        respPres = `Não vou quebrar o ${m.name} por pressão, professor. Com ${R(m.caixa)} em caixa e confiança em ${conf}%, primeiro faça esse elenco render antes de pedir mais dinheiro.`;
        respVice = `Concordo com o ${dir.pres.split(' ')[0]}. Sem resultados em campo, não há clima para abrir o cofre.`;
        deltaDir = pid === 'fdp' ? -4 : -2;
        acordoTxt = `❌ Pedido rejeitado: Diretoria barrou gastos extras (${deltaDir} confiança).`;
      } else {
        respPres = `Você foi duro no pedido, mas reconheço a carência do grupo. Posso liberar 1 reforço pontual dentro do orçamento — mas a cobrança por resultado vai subir na mesma proporção.`;
        respVice = `Vamos filtrar opções cirúrgicas no scout pra não errar o tiro.`;
        deltaDir = podeGanhar ? 1 : 0;
        acordoTxt = '⚖️ Acordo fechado: Diretoria aceitou buscar 1 reforço pontual, mas aumentou a cobrança.';
      }

    // 4. OPORTUNIDADES BARATAS / EMPRÉSTIMOS / SATISFEITO COM O GRUPO
    } else if (/barat|emprestimo|pontual|satisfeito|focar no que temos|grupo atual|sem gastar|economi/.test(t)) {
      if (pid === 'merc' || pid === 'clube') {
        respPres = pid === 'merc'
          ? `Aí sim você falou a minha língua, professor! Economia inteligente, empréstimo barato e zero desperdício de caixa. Assim que se administra um clube vencedor e lucrativo.`
          : `Excelente postura, professor. Valorizar o grupo atual e buscar apenas oportunidades cirúrgicas mantém as contas do ${m.name} saudáveis e o vestiário unido.`;
        respVice = `O departamento de scout já tem uma lista enxuta de atletas livres e empréstimos sem custo alto. Vamos trabalhar nisso.`;
        deltaDir = podeGanhar ? 2 : 0;
        acordoTxt = `${perf.ico} Diretoria elogiou sua responsabilidade financeira (${deltaDir ? '+' + deltaDir + ' confiança' : 'alinhado'}).`;
      } else if (pid === 'pop') {
        respPres = `Entendo o lado financeiro, mas cuidado: se a torcida achar que a gente está acomodado no mercado, vai sobrar crítica pra nós dois.`;
        respVice = `Se o time vencer com esse grupo, a torcida esquece contratação na hora. Mas precisa vencer!`;
        deltaDir = podeGanhar ? 1 : 0;
        acordoTxt = '📣 Diretoria Populista aceitou segurar gastos, mas alertou para a cobrança da arquibancada.';
      } else {
        respPres = `Ótimo — se você diz que esse elenco dá conta do recado, então não quero ouvir desculpa de "falta de peças" se perdermos pontos bobos.`;
        respVice = `Palavra registrada, professor. A cobrança sobre esse grupo agora é total.`;
        deltaDir = podeGanhar ? 1 : 0;
        acordoTxt = '🔥 Diretoria Linha-Dura cobrou compromisso total com resultados usando o elenco atual.';
      }

    // 5. PEDIR TEMPO / SEQUÊNCIA / 3 JOGOS / TESTAR
    } else if (/tempo|calma|sequencia|testar|rodada|avaliar|espera|paciencia|recuperar/.test(t)) {
      if (pid === 'fdp') {
        respPres = conf < 55
          ? `Tempo?! Aqui no ${m.name} ninguém tem 3 jogos de graça não, professor! Dou 1 ou no máximo 2 jogos pra ver ${nomeAlvo} e o time dando resposta — senão vamos tomar decisão drástica.`
          : `Vou engolir esse prazo de 2 jogos só porque você ainda tem crédito (${conf}%), mas minha paciência é curta. Não desperdice.`;
        respVice = `Você conhece o estilo do ${dir.pres.split(' ')[0]}. Traz a vitória no próximo jogo que a pressão baixa na hora.`;
        deltaDir = conf < 55 ? -2 : 0;
        acordoTxt = `🔥 Diretoria Linha-Dura deu prazo curto (2 jogos) sob forte cobrança${deltaDir ? ` (${deltaDir} confiança)` : ''}.`;
      } else if (pid === 'clube') {
        respPres = `Projeto sério não se avalia por um jogo isolado. Você tem 3 rodadas para recuperar ${nomeAlvo} no seu esquema com tranquilidade e respaldo.`;
        respVice = `Combinado. Vamos acompanhar os dados físicos e técnicos dele nessas 3 partidas.`;
        deltaDir = podeGanhar ? 2 : 0;
        acordoTxt = `🏛️ Diretoria Projeto de Clube garantiu 3 jogos de respaldo técnico (${deltaDir ? '+' + deltaDir + ' confiança' : 'alinhado'}).`;
      } else if (pid === 'merc') {
        respPres = `Tudo bem, 3 jogos pra tentar valorizar o ${nomeAlvo}. Mas se continuar sem mercado nem rendimento, na 4ª rodada a gente coloca na vitrine pra vender!`;
        respVice = `Justo. Ou recupera o futebol dele, ou a gente minimiza o prejuízo na janela.`;
        deltaDir = podeGanhar ? 1 : 0;
        acordoTxt = `💰 Prazo comercial fechado: 3 rodadas para valorizar ${nomeAlvo} antes de ir à lista de venda.`;
      } else {
        respPres = tor >= 55
          ? `Dá pra segurar 3 jogos porque a torcida ainda está do nosso lado (${tor}%). Mas se vier vaia, vamos ter que agir rápido.`
          : `Com a arquibancada em ${tor}%, pedir tempo é perigoso, professor. Vou segurar a imprensa por 2 jogos, mas preciso de vitória urgente.`;
        respVice = `Vamos blindar a comunicação nessa semana pra você trabalhar.`;
        deltaDir = tor >= 55 ? (podeGanhar ? 1 : 0) : -1;
        acordoTxt = `📣 Diretoria Populista condicionou o prazo à reação da arquibancada.`;
      }

    // 6. VENDER / NEGOCIAR / EMPRESTAR / FOLHA
    // 6a. TÉCNICO DEFENDE QUE O JOGADOR FIQUE (ex.: "ele não pode sair") — antes, a palavra "sair" caía em "vender"
    } else if (/(nao|nunca|jamais)[^.]{0,25}(sair|vender|negociar|emprest)|craque|nao pode sair|nao sai|fica no elenco|ele fica/.test(t)) {
      if (pid === 'merc') {
        respPres = `Se ele é o craque, então vale mais dentro do campo do que na vitrine, professor. Mantenho, mas quero retorno: ${salAlvo}/mês não pode ser só banco.`;
        respVice = `Registrado: ${nomeAlvo} fica no elenco. A diretoria cobra rendimento dele.`;
        deltaDir = 0;
        acordoTxt = `💰 Diretoria aceitou manter ${nomeAlvo}, mas cobra retorno em campo.`;
      } else if (pid === 'fdp') {
        respPres = `Craque no banco não ganha jogo, professor. Se ele é o melhor, prova no campo já no próximo jogo. Ele fica, mas se o time não render com ele, a conta é sua.`;
        respVice = `Sem drama: o presidente aceita manter, a cobrança é em resultado.`;
        deltaDir = 0;
        acordoTxt = `🔥 Diretoria aceitou manter ${nomeAlvo} com cobrança de resultado.`;
      } else if (pid === 'pop') {
        respPres = `Ótimo, a torcida ama o ${nomeAlvo}. Mantemos ele e blindamos isso na imprensa.`;
        respVice = `Vou alinhar a mensagem com a assessoria para não virar polêmica.`;
        deltaDir = 1; deltaTor = 1;
        acordoTxt = `📣 Diretoria manteve ${nomeAlvo} e vai sustentar a decisão publicamente (+1 confiança).`;
      } else {
        respPres = `Concordo que ${nomeAlvo} tem peso técnico. Ele fica no projeto e a gente ajusta o esquema para ele render.`;
        respVice = `Vamos montar o plano tático com ele dentro.`;
        deltaDir = 1;
        acordoTxt = `🏛️ Diretoria aceitou manter ${nomeAlvo} no projeto (+1 confiança).`;
      }

    // 6. VENDER / NEGOCIAR / EMPRESTAR / FOLHA
    } else if (/vender|negociar|emprest|sair|lista|troca|desfazer|folha|espaco/.test(t)) {
      if (pid === 'merc') {
        respPres = `Decisão inteligente! Melhor fazer dinheiro com ${nomeAlvo} agora e aliviar ${salAlvo}/mês da folha do que segurar ativo parado. Já vou acionar empresários!`;
        respVice = `Excelente alinhamento. Vamos buscar a melhor proposta possível sem queimar o preço.`;
        deltaDir = podeGanhar ? 2 : 0;
        acordoTxt = `💰 Diretoria Mercenária aplaudiu a decisão de negociar ${nomeAlvo} (${deltaDir ? '+' + deltaDir + ' confiança' : 'alinhado'}).`;
      } else if (pid === 'pop') {
        respPres = `Liberar ${nomeAlvo} pode gerar barulho na torcida se não trouxermos reposição à altura. Mas se você banca tecnicamente, vamos ouvir propostas.`;
        respVice = `Só vamos vazar a negociação quando tiver algo concreto, pra não incendiar rede social.`;
        deltaDir = podeGanhar ? 1 : 0;
        acordoTxt = `📣 Diretoria aceitou negociar ${nomeAlvo}, mas pediu cuidado com a repercussão.`;
      } else {
        respPres = `Assumir a saída de ${nomeAlvo} nunca é simples, mas se ele não encaixa no seu modelo de jogo, o melhor para o ${m.name} é negociar e abrir espaço na folha.`;
        respVice = `Vou colocar o departamento de mercado em alerta. Só não reclame depois se faltar peça na posição.`;
        deltaDir = podeGanhar ? 1 : 0;
        acordoTxt = `📋 Diretoria alinhou a disponibilização de ${nomeAlvo} no mercado.`;
      }

    // 7. TORCIDA / VAIA / BLINDAR / IMPRENSA / PROJETO PUBLICO
    } else if (/torcida|vaia|odio|arquibancada|estadio|pressao|cobran|blindar|imprensa|publicamente/.test(t)) {
      if (pid === 'pop') {
        if (tor < 50) {
          respPres = `Professor, aqui quem manda é o estádio lotado! Com ${tor}% de aprovação, não adianta eu ir pra microfone defender o trabalho se o time não der espetáculo no domingo.`;
          respVice = `O presidente está sofrendo pressão política forte. Uma vitória convincente resolve 90% disso.`;
          deltaDir = -2;
          acordoTxt = '📣 Diretoria Populista recusou bancar o discurso enquanto a torcida estiver revoltada (−2 confiança).';
        } else {
          respPres = `Pode deixar comigo! Vou dar entrevista hoje mesmo elogiando o trabalho e chamando a torcida pro estádio. Vamos aproveitar essa boa fase (${tor}%)!`;
          respVice = `Ótima jogada de imagem. Isso dá paz pro elenco trabalhar durante a semana.`;
          deltaDir = podeGanhar ? 1 : 0; deltaTor = podeGanhar ? 2 : 0;
          acordoTxt = '📣 Diretoria Populista foi a público elogiar o projeto (+torcida e blindagem).';
        }
      } else if (pid === 'clube') {
        respPres = `Conte com o nosso respaldo institucional, professor. Não vamos ceder a crise fabricada fora do CT — o trabalho sério se sustenta no médio prazo.`;
        respVice = `Vamos blindar o vestiário e manter o foco total no próximo adversário.`;
        deltaDir = podeGanhar ? 1 : 0; deltaTor = podeGanhar ? 1 : 0;
        acordoTxt = '🏛️ Diretoria Projeto de Clube blindou o elenco e bancou seu trabalho.';
      } else if (pid === 'fdp') {
        respPres = `Quem tem que bancar o seu trabalho é você ganhando jogo, professor! Eu não vou dar a cara a tapa na imprensa pra passar vergonha no domingo.`;
        respVice = `Diretoria só banca publicamente depois de sequência de vitórias. Foca no campo.`;
        deltaDir = tor < 50 ? -2 : -1;
        acordoTxt = `🔥 Diretoria Linha-Dura cobrou resposta dentro de campo em vez de discurso (${deltaDir} confiança).`;
      } else {
        respPres = `Torcida feliz significa bilheteria cheia e mais receita pro clube. Então concordo em proteger o grupo — desde que o estádio continue dando lucro.`;
        respVice = `Vamos alinhar a comunicação sem prometer o que não podemos cumprir.`;
        deltaDir = podeGanhar ? 1 : 0;
        acordoTxt = '💰 Diretoria aceitou blindar o elenco de olho na bilheteria.';
      }

    // 8. BASE / GAROTOS / SUB-20 / SUB-23
    } else if (/base|garoto|sub-20|sub20|sub-23|jovem|moleque|xerem|cotia|queimar|amadurecer/.test(t)) {
      const querUsarBase = !/queimar|nao vou|amadurecer|fora/.test(t);
      if (pid === 'merc') {
        respPres = querUsarBase
          ? `Perfeito! Cada garoto da base que vira titular vale milhões de euros lá fora e quase nada na folha. Bota a molecada pra jogar!`
          : `Ficar escondendo os garotos no Sub-20 é jogar dinheiro fora, professor! O mercado europeu quer ver eles jogando no profissional.`;
        respVice = querUsarBase
          ? `Vou já preparar renovação com multa alta pros 2 melhores do Sub-20.`
          : `Pelo menos empresta os que estão estourando idade pra não perderem valor.`;
        deltaDir = querUsarBase ? (podeGanhar ? 2 : 0) : -1;
        acordoTxt = querUsarBase
          ? `💰 Diretoria Mercenária vibrou com a vitrine para a base (${deltaDir ? '+' + deltaDir + ' confiança' : 'alinhado'}).`
          : `💰 Diretoria Mercenária reclamou de não valorizar os ativos da base (−1 confiança).`;
      } else if (pid === 'fdp') {
        respPres = querUsarBase
          ? `Se colocar garoto da base e o time ganhar, você vira gênio. Se perder ponto bobeando com moleque verde, não venha pedir paciência depois.`
          : `Concordo! Aqui não é escolinha pra ficar testando garoto em jogo que vale taça. Bota quem aguenta pressão.`;
        respVice = `Vamos subir apenas os que realmente estiverem prontos fisicamente.`;
        deltaDir = !querUsarBase ? (podeGanhar ? 1 : 0) : 0;
        acordoTxt = querUsarBase
          ? '🔥 Diretoria Linha-Dura liberou usar a base, mas avisou que não tolera tropeços.'
          : '🔥 Diretoria Linha-Dura concordou em priorizar jogadores prontos.';
      } else {
        respPres = querUsarBase
          ? `É exatamente essa identidade que queremos pro ${m.name}! Integrar os garotos com equilíbrio fortalece o clube e encanta a torcida.`
          : `Entendo o cuidado pra não queimar etapas. Mas não deixe de dar alguns minutos em jogos mais controlados pra eles ganharem casca.`;
        respVice = `A comissão da base está pronta para te passar os relatórios dos destaques toda semana.`;
        deltaDir = podeGanhar ? 1 : 0; deltaTor = querUsarBase && podeGanhar ? 1 : 0;
        acordoTxt = querUsarBase
          ? '🌱 Diretoria aprovou o plano de integração real da base.'
          : '🌱 Diretoria aceitou transição gradual da base sem queimar etapas.';
      }

    // 9. CONTRATAR / MERCADO / JANELA (geral)
    } else if (/contratar|reforco|verba|dinheiro|orcamento|mercado|janela/.test(t)) {
      if (m.caixa >= 30000) {
        respPres = pid === 'merc'
          ? `Temos ${R(m.caixa)}, mas cada real precisa voltar multiplicado. Traga nomes jovens ou com preço de oportunidade.`
          : `Temos ${R(m.caixa)} em caixa e margem para reforçar com inteligência. Indique nomes que resolvam de verdade.`;
        respVice = `O scout está pronto — mas qualquer investimento alto passa pelo crivo da presidência.`;
        deltaDir = podeGanhar ? 1 : 0;
        acordoTxt = '📋 Diretoria liberou busca no mercado dentro do perfil do clube.';
      } else {
        respPres = `Com ${R(m.caixa)} em caixa, esquece contratação cara. Primeiro faz caixa vendendo alguém ou usa quem já está no CT.`;
        respVice = `No máximo empréstimo barato ou jogador livre. Não vamos endividar o ${m.name}.`;
        deltaDir = -1;
        acordoTxt = '🚫 Verba travada: Diretoria barrou grandes gastos com o caixa baixo.';
      }

    // 10. PROMESSA DE RESULTADO / TÍTULO / AJUSTE TÁTICO
    } else if (/vitoria|ganhar|titulo|tatic|ajustar|melhorar|postura|resolver|confia|trabalho|campo/.test(t)) {
      respPres = pid === 'fdp'
        ? `Quero ver isso no placar, não na conversa! Se você ajustar essa postura e emendar vitórias, eu sou o primeiro a te aplaudir.`
        : pid === 'merc'
          ? `Vitórias valorizam o elenco inteiro e enchem os cofres com premiação. Se o time embalar, todo mundo sai ganhando.`
          : pid === 'pop'
            ? `É essa confiança que a torcida quer sentir! Trazendo vitória no próximo jogo, a arquibancada volta a cantar seu nome.`
            : `Gostei da autocrítica e da convicção, professor. Vamos te dar respaldo para fazer esses ajustes táticos com calma.`;
      respVice = `Combinado. Vamos acompanhar a resposta do time já na próxima rodada.`;
      deltaDir = podeGanhar ? 1 : 0;
      acordoTxt = `${perf.ico} Diretoria registrou seu compromisso tático e esportivo.`;

    // 11. FALLBACK INTELIGENTE CONTEXTUALIZADO PELO PERFIL (NUNCA GENÉRICO!)
    } else {
      if (pid === 'merc') {
        respPres = `Entendi seu ponto, professor, mas na minha cadeira tudo passa pelo caixa (${R(m.caixa)}) e pelo valor do elenco. Sobre ${nomeAlvo}, só quero ter certeza de que não estamos perdendo dinheiro.`;
        respVice = `Vamos cruzar sua visão técnica com os números financeiros antes da próxima janela.`;
      } else if (pid === 'fdp') {
        respPres = `Ouvi o que você disse, professor, mas comigo conversa bonita não sustenta ninguém${pos ? ` em ${pos}º lugar` : ''}. Quero resposta prática em campo já no próximo jogo.`;
        respVice = `O presidente está de olho em cada detalhe. Trazendo resultado, a poeira baixa.`;
      } else if (pid === 'pop') {
        respPres = `Anotado, professor — mas lembre que a torcida (${tor}% de aprovação) não tem a mesma paciência que a gente aqui na sala. Precisamos dar uma resposta visível pro estádio.`;
        respVice = `Vamos alinhar esse discurso com a assessoria pra evitar ruído na imprensa.`;
      } else {
        respPres = `Agradeço a franqueza, professor. Como gestão do ${m.name}, valorizamos esse diálogo aberto sobre ${r.pauta === 'jogador' ? nomeAlvo : 'o planejamento'}. Vamos avaliar juntos a evolução nas próximas rodadas.`;
        respVice = `Posição registrada com clareza. Seguimos alinhados para o bem do clube.`;
      }
      deltaDir = 0;
      // opinião própria: cita a fala do técnico, toma posição e tem consequência (varia a cada resposta)
      const _lv = respostaLivre(pid, txt, m, tor, r.turno);
      respPres = _lv.pres; respVice = _lv.vice; deltaDir = _lv.delta; deltaTor = _lv.deltaTor;
      acordoTxt = _lv.acordo;
    }

    r.msgs.push({ autor: dir.pres, cargo: 'Presidente', tipo: 'pres', texto: respPres });
    r.msgs.push({ autor: dir.vice, cargo: dir.cargoVice, tipo: 'vice', texto: respVice });
    r.acordo = acordoTxt;

    if (deltaDir > 0 || deltaTor > 0) S._ultGanhoDir = S.dia || 0;
    if (typeof ajustaClima === 'function') ajustaClima(deltaTor, deltaDir);
    if (typeof salvar === 'function') salvar();
    renderReuniaoModal();
  }

  function renderReuniaoModal() {
    const r = estadoReuniao();
    if (!r.aberta) return;
    const m = typeof meu === 'function' ? meu() : null;
    if (!m) return;
    const dir = dirigentesDoClube(m);
    const alvo = (m.players || []).find(p => p.id === r.alvoId) || jogadorAlvoPolemico(m);

    let wrap = document.getElementById('fv-reuniao-modal');
    if (!wrap) {
      wrap = document.createElement('div');
      wrap.id = 'fv-reuniao-modal';
      document.body.appendChild(wrap);
    }

    const sugestoesPorPauta = {
      jogador: [
        `Preciso de 3 jogos para recuperar ${alvo ? alvo.name : 'o atleta'} no meu esquema.`,
        `${alvo ? alvo.name : 'Ele'} não encaixa no meu time, prefiro negociar agora.`,
        `Quem escala sou eu — não vou colocar jogador só por causa do salário.`,
        `Vou usar ${alvo ? alvo.name : 'ele'} entrando aos poucos para evitar desgaste.`
      ],
      mercado: [
        `Exijo reforços de peso agora, senão não dá para brigar pelo título.`,
        `Podemos vender quem joga pouco para abrir espaço na folha e contratar.`,
        `Quero buscar oportunidades baratas ou empréstimos pontuais.`,
        `Estou satisfeito com o grupo atual, vamos focar no que temos.`
      ],
      torcida: [
        `Não vou deixar pressão da arquibancada interferir no meu trabalho.`,
        `Vamos blindar o elenco e responder dentro de campo nos próximos jogos.`,
        `A cobrança é justa, vou ajustar a postura tática do time.`,
        `A diretoria também precisa bancar o projeto publicamente na imprensa.`
      ],
      base: [
        `Vou dar minutos reais aos garotos do Sub-20 nas próximas rodadas.`,
        `A base ainda precisa amadurecer, não vou queimar moleque na fogueira.`,
        `Prefiro emprestar os jovens para ganharem rodagem fora.`,
        `Quero subir 2 destaques da base e negociar veteranos caros.`
      ]
    };
    const sugestoes = sugestoesPorPauta[r.pauta] || sugestoesPorPauta.jogador;

    wrap.innerHTML = `<div style="position:fixed;inset:0;background:rgba(15,23,42,.82);backdrop-filter:blur(5px);z-index:100005;display:flex;align-items:center;justify-content:center;padding:16px" onclick="if(event.target===this)window.FOOTVR_DIRETORIA.fechar()">
      <div style="width:min(780px,100%);max-height:88vh;background:var(--sf,#fff);border-radius:16px;overflow:hidden;display:flex;flex-direction:column;box-shadow:0 28px 70px rgba(0,0,0,.45);border:1px solid var(--bd,#e2e8f0)">
        <div style="background:#0f172a;color:#ffffff;padding:16px 20px;display:flex;justify-content:space-between;align-items:center;gap:12px">
          <div style="display:flex;align-items:center;gap:12px;min-width:0">
            ${typeof crest === 'function' ? crest(m, 38) : ''}
            <div style="min-width:0">
              <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
                <span style="font-size:.7rem;font-weight:800;letter-spacing:.08em;color:#facc15;text-transform:uppercase">Sala de Reunião · Administração do Clube</span>
                ${(() => { const pf = dir.perfil || perfilDiretoria(m); return `<span title="${esc(pf.desc)}" style="font-size:.68rem;font-weight:800;padding:2px 8px;border-radius:999px;background:${pf.bg};color:${pf.cor};border:1px solid ${pf.cor}55">${pf.ico} ${esc(pf.nome)}</span>`; })()}
              </div>
              <div style="margin:3px 0 0;font-size:1.12rem;font-weight:900;color:#ffffff !important;-webkit-text-fill-color:#ffffff;line-height:1.2">${esc(m.name)} — ${esc(dir.pres)} &amp; ${esc(dir.vice)}</div>
            </div>
          </div>
          <button type="button" onclick="window.FOOTVR_DIRETORIA.fechar()" style="background:#1e293b;border:1px solid #475569;color:#e2e8f0;border-radius:8px;width:32px;height:32px;cursor:pointer;font-size:1.1rem;flex-shrink:0">✕</button>
        </div>

        <div style="display:flex;gap:8px;padding:10px 18px;background:var(--sf2,#f8fafc);border-bottom:1px solid var(--bd,#e2e8f0);flex-wrap:wrap;align-items:center">
          <span style="font-size:.74rem;font-weight:800;color:var(--tx3)">PAUTA:</span>
          ${[['jogador', '⚖️ Escalação / Jogador Caro'], ['mercado', '💰 Mercado e Verba'], ['torcida', '📢 Pressão da Torcida'], ['base', '🌱 Categorias de Base']].map(([k, lbl]) =>
            `<button type="button" onclick="window.FOOTVR_DIRETORIA.abrir('${k}')" style="padding:5px 10px;border-radius:999px;border:1px solid ${r.pauta === k ? '#0f172a' : '#cbd5e1'};background:${r.pauta === k ? '#0f172a' : '#fff'};color:${r.pauta === k ? '#fff' : '#334155'};font-size:.75rem;font-weight:700;cursor:pointer">${lbl}</button>`
          ).join('')}
          <span style="margin-left:auto;font-size:.75rem;font-weight:800;color:${(S.diretoria || 60) >= 50 ? '#15803d' : '#dc2626'}">Confiança: ${S.diretoria || 60}%</span>
        </div>

        <div id="fv-reuniao-chat" style="flex:1;overflow-y:auto;padding:16px 20px;display:flex;flex-direction:column;gap:10px;background:#f8fafc">
          ${r.msgs.map(msg => {
            const eu = msg.tipo === 'eu';
            const corTag = msg.tipo === 'pres' ? '#1d4ed8' : msg.tipo === 'vice' ? '#7c3aed' : '#15803d';
            return `<div style="align-self:${eu ? 'flex-end' : 'flex-start'};max-width:84%;background:${eu ? '#dcfce7' : '#fff'};border:1px solid ${eu ? '#86efac' : '#e2e8f0'};border-radius:12px;padding:10px 14px;box-shadow:0 1px 2px rgba(0,0,0,.04)">
              <div style="font-size:.72rem;font-weight:800;color:${corTag};margin-bottom:3px">${esc(msg.autor)} <span style="font-weight:600;color:#64748b">· ${esc(msg.cargo)}</span></div>
              <div style="font-size:.86rem;line-height:1.45;color:#0f172a">${esc(msg.texto)}</div>
            </div>`;
          }).join('')}
          ${r.acordo ? `<div style="background:#eff6ff;border:1px solid #bfdbfe;border-radius:10px;padding:9px 12px;font-size:.8rem;font-weight:700;color:#1e40af">${esc(r.acordo)}</div>` : ''}
        </div>

        <div style="padding:10px 18px 14px;background:#fff;border-top:1px solid #e2e8f0">
          <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:8px">
            ${sugestoes.map(s => `<button type="button" onclick="window.FOOTVR_DIRETORIA.enviar(${JSON.stringify(s).replace(/"/g, '&quot;')})" style="font-size:.73rem;padding:4px 9px;border-radius:999px;border:1px solid #cbd5e1;background:#f8fafc;color:#334155;cursor:pointer">${esc(s)}</button>`).join('')}
          </div>
          <form onsubmit="event.preventDefault();const inp=this.querySelector('input');window.FOOTVR_DIRETORIA.enviar(inp.value);inp.value='';" style="display:flex;gap:8px">
            <input type="text" placeholder="Digite sua resposta para o presidente e o vice (ex: 'Deixa eu dar um tempo', 'A torcida está vaiando', 'Melhor vender')..." style="flex:1;padding:10px 12px;border-radius:10px;border:1.5px solid #cbd5e1;font-size:.86rem;color:#0f172a;background:#fff">
            <button type="submit" class="btn cta" style="padding:10px 18px;border-radius:10px;font-weight:800">Enviar</button>
          </form>
        </div>
      </div>
    </div>`;

    const chat = document.getElementById('fv-reuniao-chat');
    if (chat) chat.scrollTop = chat.scrollHeight;
  }

  // Botão limpo na barra superior (nunca tampa nenhum card nem colide com o selo da Netlify)
  function garantirBotaoReuniao() {
    const antigo = document.getElementById('fv-btn-reuniao');
    if (typeof S === 'undefined' || !S || typeof tela === 'undefined' || ['inicio', 'jogo'].includes(tela)) {
      if (antigo) antigo.remove();
      return;
    }
    const topo = document.querySelector('.v32-nav-dir, .fm-topbar-right, .v32-top');
    if (antigo && topo && antigo.parentElement === topo) return;
    if (antigo) antigo.remove();
    if (!topo) return;
    const btn = document.createElement('button');
    btn.id = 'fv-btn-reuniao';
    btn.type = 'button';
    btn.title = 'Pedir reunião com a Diretoria';
    btn.innerHTML = '<span>🏛️</span><span class="fv-aj-lbl">Diretoria</span>';
    btn.style.cssText = 'display:inline-flex;align-items:center;gap:5px;height:36px;padding:6px 11px;border-radius:999px;border:1.5px solid #f59e0b;background:#0f172a;color:#fff;font:800 .78rem var(--fonte,Inter,system-ui);cursor:pointer;flex-shrink:0';
    btn.onclick = () => abrirReuniao('jogador');
    topo.insertBefore(btn, topo.firstChild);
  }

  // Convocação automática da diretoria quando há jogador caro no banco ou clima tenso
  if (typeof fimDoDia === 'function') {
    const _fd = fimDoDia;
    window.fimDoDia = fimDoDia = function () {
      const res = _fd.apply(this, arguments);
      try {
        const m = typeof meu === 'function' ? meu() : null;
        if (m && S && S.dia > 4 && S.dia % 6 === 0) {
          const dir = dirigentesDoClube(m);
          const alvo = jogadorAlvoPolemico(m);
          const titulares = new Set((m.lineup || []).filter(Boolean));
          if (alvo && !titulares.has(alvo.id) && typeof inbox === 'function') {
            inbox('dir', `🏛️ ${dir.pres} pede reunião sobre ${alvo.name}`, `${dir.pres} (Presidente) e ${dir.vice} (${dir.cargoVice}) querem conversar com você sobre a situação de ${alvo.name}, que tem um dos maiores salários do elenco e está fora do time titular. Clique em "🏛️ Reunião com a Diretoria" para debater.`);
          }
        }
      } catch (e) {}
      return res;
    };
  }

  function cardDiretoriaHTML(t, ehMeu) {
    const dir = dirigentesDoClube(t);
    const badge = dir.real
      ? '<span style="background:#dcfce7;color:#15803d;padding:2px 8px;border-radius:999px;font-size:.7rem;font-weight:800">✓ Diretoria Real 2026</span>'
      : '<span style="background:#f1f5f9;color:#475569;padding:2px 8px;border-radius:999px;font-size:.7rem;font-weight:700">⚙️ Diretoria Gerada</span>';
    return `<section class="card fv-dir-card" style="margin-top:14px">
      <div class="fv-dir-top">
        <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap"><h3 style="margin:0;font-size:1rem">🏛️ Corpo Administrativo · ${esc(t.name)}</h3>${badge}</div>
        ${ehMeu ? `<button type="button" class="btn peq cta" data-acao="tela" data-v="diretoria">🏛️ Ir para Aba Diretoria</button>` : ''}
      </div>
      <div class="fv-dir-grid">
        <div class="fv-dir-box">
          <span style="display:block;font-size:.68rem;font-weight:800;text-transform:uppercase;color:#1d4ed8;letter-spacing:.05em">Presidente</span>
          <b style="font-size:.96rem;color:var(--ink,#0f172a)">${esc(dir.pres)}</b>
        </div>
        <div class="fv-dir-box">
          <span style="display:block;font-size:.68rem;font-weight:800;text-transform:uppercase;color:#7c3aed;letter-spacing:.05em">${esc(dir.cargoVice)}</span>
          <b style="font-size:.96rem;color:var(--ink,#0f172a)">${esc(dir.vice)}</b>
        </div>
      </div>
    </section>`;
  }

  function problemasAtivos(m) {
    const lista = [];
    const titulares = new Set((m.lineup || []).filter(Boolean));
    const alvo = jogadorAlvoPolemico(m);
    if (alvo) {
      const noBanco = !titulares.has(alvo.id);
      lista.push({
        pauta: 'jogador',
        cor: noBanco ? '#dc2626' : '#d97706',
        ico: '⚖️',
        tit: noBanco ? `Jogador caro no banco: ${alvo.name}` : `Cobrança sobre ${alvo.name}`,
        desc: `Salário ${R(alvo.sal)}/mês · ${noBanco ? 'fora dos 11 titulares' : 'cobrado pela torcida'}. A diretoria quer alinhamento.`
      });
    }
    if (m.caixa < 10000) {
      lista.push({
        pauta: 'mercado',
        cor: m.caixa < 0 ? '#dc2626' : '#d97706',
        ico: '💸',
        tit: m.caixa < 0 ? `Crise financeira: caixa negativo (${R(m.caixa)})` : `Caixa apertado (${R(m.caixa)})`,
        desc: 'Alinhe vendas, corte de folha ou aporte/empréstimo com a presidência.'
      });
    }
    const fimCont = (m.players || []).filter(p => (p.anos || 1) <= 1);
    if (fimCont.length) {
      lista.push({
        pauta: 'mercado',
        cor: '#2563eb',
        ico: '📝',
        tit: `${fimCont.length} ${fimCont.length === 1 ? 'contrato vence' : 'contratos vencem'} este ano`,
        desc: `${fimCont.slice(0, 3).map(p => p.name).join(', ')} precisam de definição de renovação ou venda.`
      });
    }
    const insat = (m.players || []).filter(p => (p.morale || 70) < 50);
    if (insat.length) {
      lista.push({
        pauta: 'torcida',
        cor: '#ea580c',
        ico: '🔥',
        tit: `Clima no vestiário: ${insat.length} ${insat.length === 1 ? 'atleta insatisfeito' : 'atletas insatisfeitos'}`,
        desc: `${insat.slice(0, 3).map(p => p.name).join(', ')} cobram minutos ou respaldo.`
      });
    }
    lista.push({
      pauta: 'base',
      cor: '#16a34a',
      ico: '🌱',
      tit: 'Planejamento da Base (Sub-17 / Sub-20 / Sub-23)',
      desc: 'Discutir promoções, aumento de multa rescisória e investimentos na base.'
    });
    return lista;
  }

  function pedidoDireto(tipo) {
    const m = typeof meu === 'function' ? meu() : null;
    if (!m) return;
    const textos = {
      verba: 'Presidente, precisamos de uma verba extra para reforçar o elenco nesta janela.',
      blindagem: 'Peço que a diretoria blinde o grupo na imprensa e dê tempo para o trabalho encaixar.',
      vender: `Acho melhor negociarmos ou vendermos ${(jogadorAlvoPolemico(m) || {}).name || 'o atleta caro'} para aliviar a folha e a pressão da torcida.`,
      base: 'Quero um pacto para dar mais minutos aos garotos da base e proteger a multa das joias.',
      torcida: 'Vamos fazer uma ação com a torcida e aliviar a pressão nas arquibancadas nos próximos jogos.'
    };
    const r = estadoReuniao();
    if (!r.msgs || !r.msgs.length) iniciarMensagensPauta(r, m, tipo === 'base' ? 'base' : tipo === 'torcida' ? 'torcida' : tipo === 'verba' ? 'mercado' : 'jogador');
    enviarFalaTecnico(textos[tipo] || textos.blindagem);
    if (typeof render === 'function') render();
  }

  function montarSugestoesPauta(pauta, alvo) {
    const nm = alvo ? alvo.name : 'o jogador';
    const mapa = {
      jogador: [
        `Preciso de 3 jogos para recuperar ${nm} no meu esquema.`,
        `${nm} não encaixa no meu time, prefiro negociar agora.`,
        `Quem escala sou eu — não vou colocar jogador só por causa do salário.`,
        `Vou usar ${nm} entrando aos poucos para evitar desgaste.`
      ],
      mercado: [
        `Exijo reforços de peso agora, senão não dá para brigar pelo título.`,
        `Podemos vender quem joga pouco para abrir espaço na folha e contratar.`,
        `Quero buscar oportunidades baratas ou empréstimos pontuais.`,
        `Estou satisfeito com o grupo atual, vamos focar no que temos.`
      ],
      torcida: [
        `Não vou deixar pressão da arquibancada interferir no meu trabalho.`,
        `Vamos blindar o elenco e responder dentro de campo nos próximos jogos.`,
        `A cobrança é justa, vou ajustar a postura tática do time.`,
        `A diretoria também precisa bancar o projeto publicamente na imprensa.`
      ],
      base: [
        `Vou dar minutos reais aos garotos do Sub-20 nas próximas rodadas.`,
        `A base ainda precisa amadurecer, não vou queimar moleque na fogueira.`,
        `Prefiro emprestar os jovens para ganharem rodagem fora.`,
        `Quero subir 2 destaques da base e negociar veteranos caros.`
      ]
    };
    return mapa[pauta] || mapa.jogador;
  }

  function iniciarMensagensPauta(r, m, pauta) {
    const dir = dirigentesDoClube(m);
    const alvo = jogadorAlvoPolemico(m);
    r.pauta = pauta || 'jogador';
    r.alvoId = alvo ? alvo.id : null;
    r.acordo = null;
    r.turno = 0;

    const tor = S.torcida ?? 60;
    const conf = S.diretoria ?? 60;
    const ult = (m.ult || []).slice(-5);
    const derr = ult.filter(x => x === 'D').length;
    const pos = posicaoNaTabela(m);
    const perf = dir.perfil || perfilDiretoria(m);
    const pid = perf.id;
    const climaTenso = conf < 48 || derr >= 3 || (pos && pos >= 15);

    const abertura = {
      jogador: alvo
        ? (pid === 'merc'
            ? `Professor, vou direto aos números: o ${alvo.name} consome ${R(alvo.sal)}/mês e está parado no banco. Ativo caro que não joga perde valor de revenda todo mês. Ou vira vitrine em campo ou vamos fazer dinheiro com ele já!`
            : pid === 'fdp'
              ? `Sem conversinha mole, professor: pagamos ${R(alvo.sal)}/mês pro ${alvo.name} e você deixa o cara encostado${pos ? ` com o time em ${pos}º lugar` : ''}. O conselho já está fervendo. Qual é a sua desculpa?`
              : pid === 'pop'
                ? `A imprensa e a torcida já começaram a perguntar por que o ${alvo.name} (${R(alvo.sal)}/mês) não joga, professor. Isso vira manchete negativa rápido. Como a gente responde pra arquibancada?`
                : (climaTenso
                    ? `Professor, estamos preocupados com o caso do ${alvo.name} (${R(alvo.sal)}/mês). Com o momento oscilando, deixar um dos maiores salários fora do time pesa no vestiário e no orçamento. Qual é o seu plano real para ele?`
                    : `Professor, queremos alinhar o planejamento do ${alvo.name} (${R(alvo.sal)}/mês). Ele tem peso na folha e está fora dos 11 — você pretende recuperá-lo no esquema ou prefere abrir negociação?`))
        : 'Professor, queremos revisar a gestão do elenco e o retorno técnico dos maiores salários do grupo.',
      mercado: pid === 'merc'
        ? (m.caixa < 15000
            ? `Nosso caixa está em ${R(m.caixa)}. Não vou tirar um centavo do clube sem vender antes. Me aponta quem dá lucro no mercado primeiro.`
            : `Temos ${R(m.caixa)} em caixa, mas só abro a carteira pra jogador com potencial de revenda ou oportunidade abaixo do preço. Nada de medalhão caro!`)
        : pid === 'fdp'
          ? (m.caixa < 15000
              ? `Só temos ${R(m.caixa)} em caixa e você ainda quer falar de mercado? Primeiro faz esse elenco jogar bola, depois vem pedir reforço!`
              : `Temos ${R(m.caixa)} em caixa. Se a gente investir pesado agora, eu quero título — sem mimimi de "adaptação". O que você quer?`)
          : pid === 'pop'
            ? `Temos ${R(m.caixa)} em caixa e a torcida vive pedindo contratação de impacto nas redes sociais. Você prefere um nome midiático pra acalmar a arquibancada ou reforços pontuais?`
            : (m.caixa < 15000
                ? `Com ${R(m.caixa)} em caixa, precisamos de responsabilidade total. Podemos buscar empréstimos ou vendas inteligentes antes de contratar.`
                : `Temos ${R(m.caixa)} em caixa e queremos investir com critério técnico, sem quebrar o equilíbrio financeiro do ${m.name}. Quais carências você vê?`),
      torcida: pid === 'pop'
        ? (tor >= 70
            ? `A torcida está em lua de mel (${tor}% de aprovação)! Isso é ouro pra gestão. O que podemos fazer juntos pra manter o estádio lotado e a imprensa elogiando?`
            : `O telefone não para de tocar, professor! A torcida está em ${tor}% e a oposição já está usando isso contra nós. Precisamos de uma resposta rápida que vire o clima na arquibancada!`)
        : pid === 'fdp'
          ? (tor >= 70
              ? `A torcida está feliz (${tor}%), ótimo — mas aqui no ${m.name} duas derrotas seguidas derrubam qualquer um. Não deixa o vestiário relaxar.`
              : `Arquibancada em ${tor}% e protesto na porta do CT! Não vou ficar levando pedrada por causa de futebol burocrático. Ou muda a postura já, ou o cargo fica em risco.`)
          : (tor >= 75
              ? `A torcida está comprando a ideia do trabalho (${tor}% de aprovação). Nosso papel agora é blindar o grupo e manter os pés no chão.`
              : `A arquibancada está cobrando (${tor}% de aprovação). Vamos alinhar como proteger o elenco e dar resposta dentro de campo.`),
      base: pid === 'merc'
        ? `A base (nível ${S.nivelBase || 2}) é nossa mina de ouro pra fazer caixa em euro. Se você não der vitrine pros garotos, estamos queimando milhões. Quem vai subir pra jogar?`
        : pid === 'fdp'
          ? `Base é bonito no papel, mas moleque verde não segura pressão de jogo grande. Só coloca garoto se for pra resolver — não quero perder ponto testando ninguém.`
          : `Investimos na base (nível ${S.nivelBase || 2}) pensando no futuro esportivo e financeiro do ${m.name}. Como você pretende integrar os destaques do Sub-20?`
    };

    const falaVice = {
      jogador: alvo
        ? (pid === 'merc'
            ? `Concordo com a leitura financeira, mas também sei que vender ${alvo.name} em baixa dá prejuízo. Se você der minutos e valorizar ele, pode ser melhor negócio.`
            : pid === 'fdp'
              ? `O presidente está no limite, professor. Seja direto e mostre convicção — se vacilar aqui, a pressão só vai piorar.`
              : pid === 'pop'
                ? `Se ${alvo.name} for ídolo ou tiver nome forte, barrar sem explicar direito gera ruído. Vamos alinhar a narrativa.`
                : `Do ponto de vista esportivo, a decisão é sua, professor — só precisamos entender se ${alvo.name} faz parte do projeto ou se já buscamos interessados.`)
        : 'Queremos ouvir sua leitura técnica do vestiário antes de qualquer movimento.',
      mercado: pid === 'merc'
        ? `O scout tem jovens baratos com potencial de revenda. Se você topar lapidar, o presidente libera mais fácil.`
        : pid === 'fdp'
          ? `Se pedir reforço agora, saiba que a cobrança por vitória imediata vai dobrar.`
          : `Podemos equilibrar saídas e chegadas sem comprometer a folha salarial.`,
      torcida: pid === 'pop'
        ? `Qualquer fala errada na coletiva vira crise amanhã. Precisamos jogar junto com a arquibancada.`
        : `A pressão externa respinga aqui dentro, mas quem controla o clima é o desempenho em campo.`,
      base: pid === 'fdp'
        ? `Eu até acho que 1 ou 2 garotos prontos podem ajudar no elenco, desde que não comprometam o resultado.`
        : `Subir os garotos certos alivia a folha e fortalece a identidade do clube.`
    };

    r.msgs = [
      { autor: dir.pres, cargo: 'Presidente', tipo: 'pres', texto: abertura[r.pauta] || abertura.jogador },
      { autor: dir.vice, cargo: dir.cargoVice, tipo: 'vice', texto: falaVice[r.pauta] || falaVice.jogador }
    ];
  }

  function trocarPautaPagina(pauta) {
    const m = typeof meu === 'function' ? meu() : null;
    if (!m) return;
    const r = estadoReuniao();
    iniciarMensagensPauta(r, m, pauta);
    if (typeof render === 'function') render();
  }

  function iniciaisNome(n) {
    return String(n || 'DR').split(/\s+/).filter(Boolean).slice(0, 2).map(w => w[0]).join('').toUpperCase();
  }

  // Equipe do departamento de futebol: nomes fictícios; o clube do jogador pode trocar cada cargo
  const NOMES_FICT = ['Rafael Duarte', 'Marcos Vieira', 'Caio Mendonça', 'Renato Lacerda', 'Bruno Tavares', 'Felipe Quintela', 'Otávio Ramalho', 'Gustavo Pimenta', 'Leandro Prado', 'Henrique Barbosa', 'Tiago Monteiro', 'André Sampaio'];
  const CARGOS_DEPTO = [
    { key: 'exec', cargo: 'Diretor Executivo de Futebol', idx: 0 },
    { key: 'esp', cargo: 'Diretor Esportivo', idx: 1 },
    { key: 'ger', cargo: 'Gerente de Futebol', idx: 2 },
    { key: 'base', cargo: 'Diretor de Categorias de Base', idx: 3 }
  ];
  const NOTA_PADRAO = 70;

  function notaDe(key) {
    const m = typeof meu === 'function' ? meu() : null;
    const c = m && S && S.deptoFut && S.deptoFut[key];
    return c ? c.nota : NOTA_PADRAO;
  }

  function descDepto(key, nota) {
    const k = nota / NOTA_PADRAO;
    const pct = v => (Math.round(v * 10) / 10).toString().replace('.', ',');
    if (key === 'exec') return 'Renovações saem com pedido salarial ' + pct(4 * k) + '% menor.';
    if (key === 'esp') return 'Negocia compras: ' + pct(3 * k) + '% de desconto no preço pedido pelo clube.';
    if (key === 'ger') return 'Cuida da rotina do elenco: a moral sobe ' + (nota >= 80 ? 2 : 1) + ' ponto(s) por semana.';
    return 'Desenvolve a base: os jovens ganham ' + (nota >= 80 ? 2 : 1) + ' ponto(s) de potencial por mês.';
  }

  function departamentoFutebol(t) {
    const base = [...String((t && t.name) || 'clube')].reduce((a, c) => a + c.charCodeAt(0), 0);
    const m = typeof meu === 'function' ? meu() : null;
    const ehMeu = !!(m && t && t.id === m.id);
    return CARGOS_DEPTO.map(c => {
      const cfg = ehMeu && S && S.deptoFut && S.deptoFut[c.key];
      const nota = cfg ? cfg.nota : NOTA_PADRAO;
      const padrao = NOMES_FICT[(base + c.idx * 3) % NOMES_FICT.length];
      return { key: c.key, cargo: c.cargo, nome: cfg ? cfg.nome : padrao, nota: nota, desc: descDepto(c.key, nota) };
    });
  }

  // Candidatos do mercado de diretoria: 3 por cargo, com notas diferentes, custo de contratação e salário mensal
  function candidatosDepto(key, t) {
    const seed = [...String(t.name)].reduce((a, c) => a + c.charCodeAt(0), 0)
      + [...key].reduce((a, c) => a + c.charCodeAt(0), 0) + (S.temporada || 0) * 7;
    const notas = [62 + (seed % 6), 72 + (seed % 5), 80 + (seed % 6)];
    return notas.map((nota, i) => ({
      i: i,
      nome: NOMES_FICT[(seed + i * 3 + 1) % NOMES_FICT.length],
      nota: nota,
      sal: Math.round((nota - 55) * 8),
      fee: Math.round((nota - 55) * (nota - 55) * 30)
    }));
  }

  function fecharTroca() {
    const el = document.getElementById('fv-troca-depto');
    if (el) el.remove();
  }

  function abrirTroca(key) {
    const m = typeof meu === 'function' ? meu() : null;
    const cargo = CARGOS_DEPTO.find(c => c.key === key);
    if (!cargo || !m) return;
    const atual = departamentoFutebol(m).find(d => d.key === key);
    const linhas = candidatosDepto(key, m).map(c => {
      const forte = c.nota > atual.nota ? 'melhor que o atual' : 'abaixo do atual';
      return '<div style="display:grid;grid-template-columns:1fr auto;gap:10px;align-items:center;border:1px solid #E2E8F0;border-radius:12px;padding:12px 14px">'
        + '<div><b style="font-size:.95rem">' + esc(c.nome) + '</b><br><small style="color:#64748B">Competência ' + c.nota + ' · ' + forte + '</small></div>'
        + '<div style="text-align:right"><div style="font-size:.8rem;color:#334155">Contratação: <b>' + dinheiro(c.fee) + '</b></div>'
        + '<div style="font-size:.8rem;color:#334155">Salário: <b>' + dinheiro(c.sal) + '/mês</b></div>' + '<div style="font-size:.74rem;color:#64748B">Custo anual com salário: ' + dinheiro(c.sal * 12) + '</div>'
        + '<button type="button" onclick="window.FOOTVR_DIRETORIA.contratarDepto(\'' + key + '\',' + c.i + ')" style="margin-top:6px;padding:6px 14px;border-radius:999px;border:0;background:#0F172A;color:#fff;font-weight:800;cursor:pointer">Contratar</button></div>'
        + '</div>';
    }).join('');
    fecharTroca();
    const wrap = document.createElement('div');
    wrap.id = 'fv-troca-depto';
    wrap.style.cssText = 'position:fixed;inset:0;background:rgba(15,23,42,.65);z-index:100006;display:flex;align-items:center;justify-content:center;padding:16px';
    wrap.innerHTML = '<div style="background:#fff;color:#0F172A;border-radius:16px;max-width:540px;width:100%;padding:18px;box-shadow:0 20px 45px rgba(0,0,0,.3);display:grid;gap:12px">'
      + '<div style="display:flex;justify-content:space-between;align-items:center;gap:10px">'
      + '<div><small style="font-weight:800;letter-spacing:.06em;text-transform:uppercase;color:#64748B">Mercado de diretoria</small><h3 style="margin:4px 0 0;font-size:1.1rem">' + esc(cargo.cargo) + '</h3></div>'
      + '<button type="button" onclick="window.FOOTVR_DIRETORIA.fecharTroca()" style="width:32px;height:32px;border-radius:50%;border:1px solid #CBD5E1;background:#fff;cursor:pointer;font-weight:800">✕</button></div>'
      + '<p style="margin:0;font-size:.86rem;color:#475569">Atual: <b>' + esc(atual.nome) + '</b> · competência ' + atual.nota + '). Quanto maior a competência, melhor o resultado do cargo para o clube.</p>'
      + linhas + '</div>';
    document.body.appendChild(wrap);
  }

  function contratarDepto(key, i) {
    const m = typeof meu === 'function' ? meu() : null;
    const cargo = CARGOS_DEPTO.find(c => c.key === key);
    const c = m && cargo ? candidatosDepto(key, m)[i] : null;
    if (!c) return;
    if (m.caixa < c.fee) { if (typeof aviso === 'function') aviso('Caixa insuficiente para contratar.'); return; }
    m.caixa -= c.fee;
    S.deptoFut = S.deptoFut || {};
    S.deptoFut[key] = { nome: c.nome, nota: c.nota, sal: c.sal };
    fecharTroca();
    if (typeof inbox === 'function') inbox('dir', 'Novo ' + cargo.cargo + ': ' + c.nome, c.nome + ' assumiu o cargo com competência ' + c.nota + '. Salário de ' + dinheiro(c.sal) + ' por mês entra na folha do clube.');
    if (typeof aviso === 'function') aviso(c.nome + ' assumiu o cargo.');
    if (typeof salvar === 'function') salvar();
    if (typeof render === 'function') render();
  }

  // ---- Efeitos reais do departamento de futebol ----
  (function ligarDepartamento() {
    const clampD = (v, a, b) => Math.max(a, Math.min(b, v));
    const kDe = key => notaDe(key) / NOTA_PADRAO;
    const nomeDe = key => { const d = departamentoFutebol(meu()).find(x => x.key === key); return d ? d.nome : 'Departamento'; };
    const cargoDe = key => (CARGOS_DEPTO.find(c => c.key === key) || {}).cargo || '';

    // Diretor Executivo (renovação) e Diretor Esportivo (compra): ajustam a negociação ao abrir
    if (typeof abrirNeg === 'function') {
      const _abrirNeg = abrirNeg;
      abrirNeg = function (pid, tid, renov) {
        const r = _abrirNeg.apply(this, arguments);
        const neg = typeof ui !== 'undefined' ? ui.neg : null;
        if (!neg || neg.pid !== pid || typeof meu !== 'function') return r;
        if (renov) {
          neg.fator = clampD(neg.fator * (1 - 0.04 * kDe('exec')), 0.8, 1.2);
          neg.msgs.push({ de: 'sis', txt: nomeDe('exec') + ' (' + cargoDe('exec') + '): ' + descDepto('exec', notaDe('exec')) });
        } else if (tid >= 0) {
          neg.form.fee = Math.round((+neg.form.fee || 0) * (1 - 0.03 * kDe('esp')));
          neg.msgs.push({ de: 'sis', txt: nomeDe('esp') + ' (' + cargoDe('esp') + '): ' + descDepto('esp', notaDe('esp')) });
        }
        return r;
      };
    }

    // Gerente (moral), Diretor de Base (potencial) e salários mensais: rotina diária
    if (typeof fimDoDia === 'function') {
      const _fimDoDia = fimDoDia;
      fimDoDia = function (partidas, d) {
        const diaAntes = S ? S.dia : 0;
        const r = _fimDoDia.apply(this, arguments);
        try {
          const m = meu();
          if (m && S && diaAntes % 7 === 0) {
            const ganho = notaDe('ger') >= 80 ? 2 : 1;
            m.players.forEach(p => { p.morale = clampD((p.morale || 0) + ganho, 5, 100); });
          }
          if (m && S && diaAntes % 30 === 0) {
            if (S.base23) { const ganho = notaDe('base') >= 80 ? 2 : 1; S.base23.forEach(p => { p.pot = Math.min(99, (p.pot || 0) + ganho); }); }
            const custo = Object.values(S.deptoFut || {}).reduce((a, x) => a + (x.sal || 0), 0);
            if (custo > 0) m.caixa -= custo;
          }
        } catch (e) { /* a rotina do dia não pode quebrar */ }
        return r;
      };
    }
  })();

  function telaDiretoria() {
    const m = typeof meu === 'function' ? meu() : null;
    if (!m) return '<section class="card"><p class="vazio">Carregue uma carreira.</p></section>';
    const dir = dirigentesDoClube(m);
    const r = estadoReuniao();
    if (!r.msgs || !r.msgs.length) iniciarMensagensPauta(r, m, r.pauta || 'jogador');
    const probs = problemasAtivos(m);
    const alvo = (m.players || []).find(p => p.id === r.alvoId) || jogadorAlvoPolemico(m);
    const conf = S.diretoria || 60, torc = S.torcida || 60;
    const nomePauta = { jogador: 'Elenco & Jogador Caro', mercado: 'Mercado & Orçamento', torcida: 'Torcida & Imprensa', base: 'Categorias de Base' }[r.pauta] || 'Reunião Geral';
    const perf = dir.perfil || perfilDiretoria(m);
    const sugestoes = montarSugestoesPauta(r.pauta, alvo);

    return `<div class="fv-adm-wrap">
      <!-- HERO DA PRESIDÊNCIA -->
      <section class="fv-adm-hero" style="--c:${m.c1 || '#0f172a'}">
        <div class="fv-adm-hl">
          <div class="fv-adm-crest">${typeof crest === 'function' ? crest(m, 54) : ''}</div>
          <div>
            <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
              <span class="fv-adm-eyebrow">Administrativo do Clube · ${dir.real ? 'Diretoria Real 2026' : 'Diretoria do Clube'}</span>
              <span title="${esc(perf.desc)}" style="font-size:.7rem;font-weight:800;padding:2px 9px;border-radius:999px;background:${perf.bg};color:${perf.cor};border:1px solid ${perf.cor}55">${perf.ico} ${esc(perf.nome)}</span>
            </div>
            <h2 class="fv-adm-title">${esc(m.name)} · Sala da Presidência</h2>
            <p class="fv-adm-sub">${esc(perf.desc)}</p>
          </div>
        </div>
        <div class="fv-adm-kpis">
          <div class="fv-adm-kpi">
            <span>Confiança</span>
            <b style="color:${conf >= 50 ? '#4ade80' : '#f87171'}">${conf}%</b>
            <i><em style="width:${conf}%;background:${conf >= 50 ? '#22c55e' : '#ef4444'}"></em></i>
          </div>
          <div class="fv-adm-kpi">
            <span>Torcida</span>
            <b>${torc}%</b>
            <i><em style="width:${torc}%;background:#38bdf8"></em></i>
          </div>
          <div class="fv-adm-kpi">
            <span>Caixa</span>
            <b style="color:${m.caixa < 0 ? '#f87171' : '#4ade80'}">${R(m.caixa)}</b>
            <small>${m.caixa < 0 ? 'No vermelho' : 'Em dia'}</small>
          </div>
        </div>
      </section>

      <!-- EXECUTIVOS DO CLUBE -->
      <div class="fv-adm-execs">
        <div class="fv-adm-exec">
          <div class="fv-adm-av pres">${iniciaisNome(dir.pres)}</div>
          <div class="fv-adm-exinfo">
            <span class="fv-adm-role pres">Presidente</span>
            <b>${esc(dir.pres)}</b>
            <small>Guarda o patrimônio do clube, cobra resultados e aprova grandes investimentos.</small>
          </div>
        </div>
        <div class="fv-adm-exec">
          <div class="fv-adm-av vice">${iniciaisNome(dir.vice)}</div>
          <div class="fv-adm-exinfo">
            <span class="fv-adm-role vice">${esc(dir.cargoVice)}</span>
            <b>${esc(dir.vice)}</b>
            <small>Faz a ponte entre vestiário, mercado e presidência para buscar acordos.</small>
          </div>
        </div>
      </div>

      <!-- DEPARTAMENTO DE FUTEBOL (nomes fictícios, funções do dia a dia) -->
      <div class="fv-adm-execs">
        ${departamentoFutebol(m).map(d => `
        <div class="fv-adm-exec">
          <div class="fv-adm-av" style="background:#334155;color:#fff">${iniciaisNome(d.nome)}</div>
          <div class="fv-adm-exinfo">
            <span class="fv-adm-role">${esc(d.cargo)}</span>
            <b>${esc(d.nome)}</b>
            <small>${esc(d.desc)}</small>
            <button type="button" onclick="window.FOOTVR_DIRETORIA.abrirTroca('${d.key}')" style="margin-top:6px;padding:4px 12px;border-radius:999px;border:1px solid #CBD5E1;background:#fff;font-weight:800;font-size:.72rem;cursor:pointer;color:#0F172A">Trocar</button>
          </div>
        </div>`).join('')}
      </div>

      <!-- ÁREA PRINCIPAL EM 2 COLUNAS -->
      <div class="fv-adm-grid">
        <!-- Coluna Esquerda: Pautas & Solicitações -->
        <div class="fv-adm-col">
          <section class="fv-adm-panel">
            <div class="fv-adm-ph"><h3>Pautas do momento</h3><span>${probs.length} tópicos</span></div>
            <div class="fv-adm-probs">
              ${probs.map(pr => `<button type="button" class="fv-adm-prob ${r.pauta === pr.pauta ? 'on' : ''}" style="--pc:${pr.cor}" onclick="window.FOOTVR_DIRETORIA.pauta('${pr.pauta}')">
                <span class="fv-adm-pico">${pr.ico}</span>
                <span class="fv-adm-ptxt"><b>${esc(pr.tit)}</b><small>${esc(pr.desc)}</small></span>
              </button>`).join('')}
            </div>
          </section>

          <section class="fv-adm-panel">
            <div class="fv-adm-ph"><h3>Pedidos diretos à Diretoria</h3><span>ação rápida</span></div>
            <div class="fv-adm-reqs">
              <button type="button" class="fv-adm-req" onclick="window.FOOTVR_DIRETORIA.pedido('verba')"><span>💰</span><b>Pedir verba extra</b><small>Reforços na janela</small></button>
              <button type="button" class="fv-adm-req" onclick="window.FOOTVR_DIRETORIA.pedido('blindagem')"><span>🛡️</span><b>Pedir blindagem</b><small>Tempo e respaldo</small></button>
              <button type="button" class="fv-adm-req" onclick="window.FOOTVR_DIRETORIA.pedido('vender')"><span>🏷️</span><b>Aval para vender</b><small>Aliviar folha/pressão</small></button>
              <button type="button" class="fv-adm-req" onclick="window.FOOTVR_DIRETORIA.pedido('base')"><span>🌱</span><b>Pacto pela base</b><small>Subir e blindar joias</small></button>
              <button type="button" class="fv-adm-req full" onclick="window.FOOTVR_DIRETORIA.pedido('torcida')"><span>📢</span><b>Ação conjunta com a torcida</b><small>Reduzir pressão nas arquibancadas</small></button>
            </div>
          </section>
        </div>

        <!-- Coluna Direita: Mesa de Reunião -->
        <section class="fv-adm-panel fv-adm-chatpanel">
          <div class="fv-adm-chathead">
            <div>
              <span class="fv-adm-livebadge">● MESA DE REUNIÃO · ${esc(nomePauta.toUpperCase())}</span>
              <h3>${esc(dir.pres)} & ${esc(dir.vice)}</h3>
            </div>
            <button type="button" class="fv-adm-reset" onclick="window.FOOTVR_DIRETORIA.pauta('${r.pauta}')">🔄 Reiniciar pauta</button>
          </div>

          <div id="fv-adm-chat" class="fv-adm-chat">
            ${r.msgs.map(msg => {
              const eu = msg.tipo === 'eu';
              const cls = eu ? 'eu' : msg.tipo === 'pres' ? 'pres' : 'vice';
              return `<div class="fv-adm-msg ${cls}">
                ${!eu ? `<div class="fv-adm-mav ${cls}">${iniciaisNome(msg.autor)}</div>` : ''}
                <div class="fv-adm-bubble">
                  <div class="fv-adm-mautor">${esc(msg.autor)} <span>· ${esc(msg.cargo)}</span></div>
                  <p>${esc(msg.texto)}</p>
                </div>
              </div>`;
            }).join('')}
            ${r.acordo ? `<div class="fv-adm-acordo">${esc(r.acordo)}</div>` : ''}
          </div>

          <div class="fv-adm-footer">
            <div class="fv-adm-sugs">
              ${sugestoes.map(s => `<button type="button" class="fv-adm-sug" onclick="window.FOOTVR_DIRETORIA.enviarPagina(${JSON.stringify(s).replace(/"/g, '&quot;')})">${esc(s)}</button>`).join('')}
            </div>
            <form class="fv-adm-form" onsubmit="event.preventDefault();const inp=this.querySelector('input');window.FOOTVR_DIRETORIA.enviarPagina(inp.value);inp.value='';">
              <input type="text" placeholder="Digite seu argumento para o presidente e o vice...">
              <button type="submit">Enviar ➤</button>
            </form>
          </div>
        </section>
      </div>
    </div>`;
  }

  function injetarCorpoAdministrativo() {
    if (typeof S === 'undefined' || !S || typeof tela === 'undefined') return;
    const area = document.querySelector('.fm-content') || document.querySelector('main') || document.getElementById('app');
    if (!area || area.querySelector('.fv-dir-card')) return;
    if (tela === 'clubes' && typeof ui !== 'undefined' && ui.clubeVer != null && S.teams[ui.clubeVer]) {
      const t = S.teams[ui.clubeVer];
      const alvo = area.querySelector('.j17-abas');
      if (alvo) alvo.insertAdjacentHTML('beforebegin', cardDiretoriaHTML(t, t.id === S.user));
    }
  }

  // CSS blindado (!important) com estética limpa de transmissão
  const cssDir = document.createElement('style');
  cssDir.textContent = `
    .fv-dir-top{display:flex !important;justify-content:space-between !important;align-items:center !important;gap:10px !important;flex-wrap:wrap;margin-bottom:10px}
    .fv-dir-grid{display:grid !important;grid-template-columns:repeat(2,minmax(0,1fr)) !important;gap:10px !important;width:100% !important}
    .fv-dir-box{background:var(--sf2,#f8fafc);border:1px solid var(--bd,#e2e8f0);border-radius:10px;padding:10px 14px;min-width:0}

    .fv-adm-wrap{display:flex !important;flex-direction:column !important;gap:14px !important}
    .fv-adm-hero{display:flex !important;justify-content:space-between !important;align-items:center !important;flex-wrap:wrap;gap:16px;padding:20px 24px;border-radius:14px;color:#fff !important;
      background:radial-gradient(500px 200px at 0% 40%,color-mix(in srgb,var(--c) 65%,transparent),transparent 72%),linear-gradient(115deg,#131722 0%,#0b0f19 100%);box-shadow:0 12px 28px -14px rgba(15,23,42,.55)}
    .fv-adm-hl{display:flex !important;align-items:center !important;gap:16px;min-width:0;flex:1}
    .fv-adm-crest{width:64px;height:64px;border-radius:14px;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.15);display:grid;place-items:center;flex-shrink:0}
    .fv-adm-eyebrow{display:block;font:800 .7rem 'Barlow Condensed',var(--fonte,system-ui);letter-spacing:.12em;text-transform:uppercase;color:#facc15 !important;-webkit-text-fill-color:#facc15 !important}
    .fv-adm-title{margin:3px 0 4px !important;font:900 1.65rem/1.08 'Barlow Condensed',var(--fonte,system-ui) !important;text-transform:uppercase;color:#ffffff !important;-webkit-text-fill-color:#ffffff !important;letter-spacing:.02em}
    .fv-adm-sub{margin:0 !important;font-size:.82rem;color:#cbd5e1 !important;-webkit-text-fill-color:#cbd5e1 !important}
    .fv-adm-kpis{display:flex !important;gap:10px !important;flex-wrap:wrap}
    .fv-adm-kpi{background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.13);border-radius:12px;padding:10px 14px;min-width:118px}
    .fv-adm-kpi span{display:block;font:800 .66rem var(--fonte,system-ui);text-transform:uppercase;letter-spacing:.08em;color:#94a3b8 !important}
    .fv-adm-kpi b{display:block;font:900 1.25rem/1.2 'Barlow Condensed',system-ui;color:#fff !important;margin-top:2px}
    .fv-adm-kpi small{display:block;font-size:.68rem;color:#94a3b8 !important;margin-top:2px}
    .fv-adm-kpi i{display:block;height:5px;background:rgba(255,255,255,.14);border-radius:99px;margin-top:6px;overflow:hidden}
    .fv-adm-kpi i em{display:block;height:100%;border-radius:99px}

    .fv-adm-execs{display:grid !important;grid-template-columns:repeat(2,minmax(0,1fr)) !important;gap:12px !important}
    .fv-adm-exec{background:#fff;border:1px solid #e2e8f0;border-radius:14px;padding:14px 16px;display:flex !important;align-items:center !important;gap:14px;box-shadow:0 2px 6px rgba(15,23,42,.04)}
    .fv-adm-av{width:46px;height:46px;border-radius:12px;display:grid;place-items:center;font:900 1rem var(--fonte,system-ui);color:#fff !important;flex-shrink:0}
    .fv-adm-av.pres{background:linear-gradient(135deg,#1d4ed8,#1e3a8a)}
    .fv-adm-av.vice{background:linear-gradient(135deg,#7c3aed,#5b21b6)}
    .fv-adm-exinfo{min-width:0}
    .fv-adm-role{display:inline-block;font:800 .64rem var(--fonte,system-ui);text-transform:uppercase;letter-spacing:.08em;padding:2px 7px;border-radius:999px;margin-bottom:3px}
    .fv-adm-role.pres{background:#dbeafe;color:#1d4ed8}
    .fv-adm-role.vice{background:#ede9fe;color:#6d28d9}
    .fv-adm-exinfo b{display:block;font-size:1rem;color:#0f172a}
    .fv-adm-exinfo small{display:block;font-size:.76rem;color:#64748b;margin-top:2px;line-height:1.35}

    .fv-adm-grid{display:grid !important;grid-template-columns:minmax(300px,.92fr) minmax(0,1.48fr) !important;gap:14px !important;align-items:start !important}
    .fv-adm-col{display:flex !important;flex-direction:column !important;gap:14px !important}
    .fv-adm-panel{background:#fff;border:1px solid #e2e8f0;border-radius:16px;padding:16px;box-shadow:0 2px 8px rgba(15,23,42,.04)}
    .fv-adm-ph{display:flex !important;justify-content:space-between !important;align-items:center !important;margin-bottom:12px}
    .fv-adm-ph h3{margin:0 !important;font:900 .95rem var(--fonte,system-ui);color:#0f172a !important;text-transform:uppercase;letter-spacing:.03em}
    .fv-adm-ph span{font-size:.7rem;font-weight:800;color:#64748b;background:#f1f5f9;padding:3px 8px;border-radius:999px;text-transform:uppercase}

    .fv-adm-probs{display:flex !important;flex-direction:column !important;gap:8px !important}
    .fv-adm-prob{display:flex !important;align-items:flex-start !important;gap:10px;width:100%;text-align:left;background:#f8fafc;border:1.5px solid #e2e8f0;border-left:4px solid var(--pc);border-radius:12px;padding:10px 12px;cursor:pointer;transition:all .15s}
    .fv-adm-prob:hover{background:#fff;border-color:#cbd5e1;transform:translateX(2px)}
    .fv-adm-prob.on{background:#fff;border-color:var(--pc);box-shadow:0 4px 12px rgba(15,23,42,.08)}
    .fv-adm-pico{width:30px;height:30px;border-radius:8px;background:#fff;border:1px solid #e2e8f0;display:grid;place-items:center;font-size:.95rem;flex-shrink:0}
    .fv-adm-ptxt b{display:block;font-size:.84rem;color:#0f172a;line-height:1.25}
    .fv-adm-ptxt small{display:block;font-size:.75rem;color:#64748b;margin-top:2px;line-height:1.35}

    .fv-adm-reqs{display:grid !important;grid-template-columns:repeat(2,minmax(0,1fr)) !important;gap:8px !important}
    .fv-adm-req{background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:10px 11px;text-align:left;cursor:pointer;display:flex !important;flex-direction:column !important;gap:2px;transition:all .15s}
    .fv-adm-req:hover{background:#0f172a;border-color:#0f172a;color:#fff !important}
    .fv-adm-req:hover b,.fv-adm-req:hover small{color:#fff !important}
    .fv-adm-req.full{grid-column:1 / -1;flex-direction:row !important;align-items:center !important;gap:10px}
    .fv-adm-req span{font-size:1.05rem}
    .fv-adm-req b{font-size:.8rem;color:#0f172a}
    .fv-adm-req small{font-size:.71rem;color:#64748b}

    .fv-adm-chatpanel{padding:0 !important;overflow:hidden;display:flex !important;flex-direction:column !important}
    .fv-adm-chathead{background:#0f172a;color:#fff !important;padding:14px 18px;display:flex !important;justify-content:space-between !important;align-items:center !important;gap:10px}
    .fv-adm-livebadge{display:block;font:800 .66rem var(--fonte,system-ui);letter-spacing:.09em;color:#4ade80 !important}
    .fv-adm-chathead h3{margin:2px 0 0 !important;font-size:1rem !important;color:#fff !important;-webkit-text-fill-color:#fff !important}
    .fv-adm-reset{background:rgba(255,255,255,.1);border:1px solid rgba(255,255,255,.18);color:#e2e8f0;padding:6px 11px;border-radius:8px;font:700 .74rem var(--fonte,system-ui);cursor:pointer}
    .fv-adm-reset:hover{background:rgba(255,255,255,.2)}

    .fv-adm-chat{padding:16px 18px;min-height:280px;max-height:370px;overflow-y:auto;display:flex !important;flex-direction:column !important;gap:12px;background:#f1f5f9}
    .fv-adm-msg{display:flex !important;align-items:flex-start !important;gap:10px;max-width:88%}
    .fv-adm-msg.eu{align-self:flex-end;flex-direction:row-reverse}
    .fv-adm-mav{width:34px;height:34px;border-radius:10px;display:grid;place-items:center;font:900 .74rem var(--fonte,system-ui);color:#fff;flex-shrink:0}
    .fv-adm-mav.pres{background:#1d4ed8}.fv-adm-mav.vice{background:#7c3aed}
    .fv-adm-bubble{background:#fff;border:1px solid #e2e8f0;border-radius:14px;padding:10px 14px;box-shadow:0 2px 5px rgba(15,23,42,.04)}
    .fv-adm-msg.eu .fv-adm-bubble{background:#16a34a;border-color:#15803d;color:#fff}
    .fv-adm-mautor{font-size:.72rem;font-weight:800;color:#1d4ed8;margin-bottom:3px}
    .fv-adm-msg.vice .fv-adm-mautor{color:#7c3aed}
    .fv-adm-msg.eu .fv-adm-mautor{color:#dcfce7}
    .fv-adm-mautor span{font-weight:600;color:#64748b}
    .fv-adm-msg.eu .fv-adm-mautor span{color:#bbf7d0}
    .fv-adm-bubble p{margin:0 !important;font-size:.86rem;line-height:1.45;color:#0f172a}
    .fv-adm-msg.eu .fv-adm-bubble p{color:#fff !important}
    .fv-adm-acordo{background:#dbeafe;border:1px solid #93c5fd;color:#1e3a8a;border-radius:10px;padding:10px 13px;font-size:.8rem;font-weight:800}

    .fv-adm-footer{padding:12px 16px 14px;background:#fff;border-top:1px solid #e2e8f0}
    .fv-adm-sugs{display:flex !important;flex-wrap:wrap;gap:6px;margin-bottom:10px}
    .fv-adm-sug{font-size:.74rem;font-weight:600;padding:5px 10px;border-radius:999px;border:1px solid #cbd5e1;background:#f8fafc;color:#1e293b;cursor:pointer;transition:all .12s}
    .fv-adm-sug:hover{background:#0f172a;color:#fff;border-color:#0f172a}
    .fv-adm-form{display:flex !important;gap:8px !important}
    .fv-adm-form input{flex:1;padding:11px 14px;border-radius:10px;border:1.5px solid #cbd5e1;font-size:.86rem;color:#0f172a;background:#f8fafc;outline:none}
    .fv-adm-form input:focus{border-color:#16a34a;background:#fff}
    .fv-adm-form button{background:#16a34a;color:#fff;border:none;padding:11px 20px;border-radius:10px;font:800 .85rem var(--fonte,system-ui);cursor:pointer;white-space:nowrap}
    .fv-adm-form button:hover{background:#15803d}

    @media (max-width:860px){.fv-adm-grid,.fv-dir-grid,.fv-adm-execs{grid-template-columns:1fr !important}}
  `;
  document.head.appendChild(cssDir);

  if (typeof render === 'function') {
    const _r = render;
    window.render = render = function () {
      const out = _r.apply(this, arguments);
      try {
        garantirBotaoReuniao();
        injetarCorpoAdministrativo();
        const ch = document.getElementById('fv-adm-chat');
        if (ch) ch.scrollTop = ch.scrollHeight;
      } catch (e) {}
      return out;
    };
  }

  window.FOOTVR_DIRETORIA = {
    dirigentesDoClube,
    abrir: abrirReuniao,
    fechar: fecharReuniao,
    enviar: enviarFalaTecnico,
    enviarPagina: txt => { enviarFalaTecnico(txt); if (typeof render === 'function') render(); },
    pauta: trocarPautaPagina,
    pedido: pedidoDireto,
    tela: telaDiretoria,
    abrirTroca,
    fecharTroca,
    contratarDepto
  };
})();
