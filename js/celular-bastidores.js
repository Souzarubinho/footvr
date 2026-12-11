/* =====================================================================
   FootVR · v6.8 · CELULAR DO TÉCNICO (GRUPO DO ELENCO & EMPRESÁRIOS)
   ---------------------------------------------------------------------
   Onde fica: Elenco › Bastidores (Celular)
   Utilidade real no jogo:
   - Grupo do Elenco: conversar com capitão e líderes altera moral real
     do elenco (+4 a +8) e gera "Vestiário Fechado" antes de jogos.
     Cada jogador fala no idioma do seu país (espanhol, inglês, francês,
     italiano, alemão, holandês, português de Portugal ou do Brasil) com
     tradução automática estilo WhatsApp!
   - Empresários: trazem oportunidades com 15% de desconto (contratação
     direta) e avisam sobre sondagens europeias nas suas joias da base
     (permitindo renovar e blindar a multa na hora).
   ===================================================================== */
(function () {
  'use strict';

  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const norm = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
  const R = v => (typeof dinheiro === 'function' ? dinheiro(Math.round(v)) : 'R$ ' + Math.round(v));

  const AGENTES = [
    { id: 'ag1', nome: 'Giuliano Bertolucci', agencia: 'Bertolucci Sports', cor: '#1d4ed8' },
    { id: 'ag2', nome: 'André Cury', agencia: 'Link Assessoria', cor: '#0f766e' },
    { id: 'ag3', nome: 'Carlos Leite', agencia: 'CL Gestão Esportiva', cor: '#7c3aed' },
    { id: 'ag4', nome: 'Jorge Mendes', agencia: 'Gestifute Europa', cor: '#b45309' }
  ];

  // Mapa de nacionalidade -> idioma nativo do vestiário
  const NAC_ES_AR = new Set(['argentina', 'uruguai', 'uruguay']);
  const NAC_ES = new Set([
    'venezuela', 'colombia', 'paraguai', 'paraguay', 'chile', 'equador', 'ecuador', 'peru', 'bolivia',
    'espanha', 'spain', 'mexico', 'costa rica', 'panama', 'honduras', 'el salvador', 'guatemala',
    'cuba', 'republica dominicana', 'nicaragua', 'porto rico', 'guine equatorial'
  ]);
  const NAC_EN = new Set([
    'inglaterra', 'england', 'escocia', 'scotland', 'pais de gales', 'wales', 'irlanda', 'ireland',
    'republic of ireland', 'irlanda do norte', 'northern ireland', 'estados unidos', 'eua', 'usa',
    'united states', 'canada', 'australia', 'nova zelandia', 'new zealand', 'nigeria', 'gana', 'ghana',
    'africa do sul', 'south africa', 'jamaica', 'trinidad e tobago', 'quenia', 'zimbabue', 'zimbabwe', 'liberia'
  ]);
  const NAC_FR = new Set([
    'franca', 'france', 'belgica', 'belgium', 'suica', 'switzerland', 'senegal', 'costa do marfim',
    'ivory coast', 'camaroes', 'cameroon', 'mali', 'argelia', 'algeria', 'marrocos', 'morocco',
    'tunisia', 'rd congo', 'congo dr', 'congo', 'guine', 'guinea', 'burkina faso', 'gabao', 'gabon',
    'togo', 'benim', 'benin', 'haiti', 'madagascar', 'niger', 'comores', 'mauritania'
  ]);
  const NAC_IT = new Set(['italia', 'italy', 'san marino']);
  const NAC_DE = new Set(['alemanha', 'germany', 'austria', 'liechtenstein']);
  const NAC_NL = new Set(['holanda', 'paises baixos', 'netherlands', 'suriname', 'curacao', 'aruba']);
  const NAC_PT_PT = new Set(['portugal']);
  const NAC_PT_BR = new Set(['brasil', 'brazil', 'angola', 'mocambique', 'cabo verde', 'guine-bissau', 'sao tome e principe']);

  function idiomaDoJogador(p) {
    const n = norm(p && p.nac);
    if (!n || NAC_PT_BR.has(n)) return 'pt-BR';
    if (NAC_PT_PT.has(n)) return 'pt-PT';
    if (NAC_ES_AR.has(n)) return 'es-AR';
    if (NAC_ES.has(n)) return 'es';
    if (NAC_EN.has(n)) return 'en';
    if (NAC_FR.has(n)) return 'fr';
    if (NAC_IT.has(n)) return 'it';
    if (NAC_DE.has(n)) return 'de';
    if (NAC_NL.has(n)) return 'nl';
    return 'en'; // outros estrangeiros se comunicam em inglês no grupo internacional
  }

  function bandeiraHtml(p) {
    try {
      if (p && p.nac && typeof window.flagPais === 'function') return window.flagPais(p.nac, 15) + ' ';
      if (p && typeof window.bandeiraJog === 'function') return window.bandeiraJog(p) + ' ';
    } catch (e) {}
    return '';
  }

  function falarNoIdioma(p, tipo, clubeNome) {
    const lang = idiomaDoJogador(p);
    const cl = clubeNome || 'o clube';
    const F = {
      aberturaCap: {
        'pt-BR': [`Fala professor! Criamos esse grupo só da liderança do ${cl} com você. O elenco está focado pra temporada — qualquer recado antes dos jogos pode mandar aqui.`, null],
        'pt-PT': [`Olá mister! Criámos este grupo só da liderança do ${cl} consigo. O balneário está focado na época — qualquer recado antes dos jogos pode mandar aqui.`, null],
        'es-AR': [`¡Hola míster! Armamos este grupo solo con los referentes de ${cl} y vos. El plantel está metidísimo para la temporada — cualquier mensaje antes de los partidos mandalo acá.`, `Fala professor! Criamos esse grupo só com os líderes do ${cl} e você. O elenco está focado pra temporada.`],
        'es': [`¡Hola profe! Creamos este grupo solo de los capitanes de ${cl} contigo. El vestuario está muy enfocado para la temporada — cualquier mensaje antes de los partidos puedes enviarlo aquí.`, `Fala professor! Criamos esse grupo só da liderança do ${cl} com você. O elenco está focado pra temporada.`],
        'en': [`Hey gaffer! We set up this group just for the ${cl} leadership and you. The squad is locked in for the season — drop any message before matches right here.`, `Fala professor! Criamos esse grupo só da liderança do ${cl} com você. O elenco está focado pra temporada.`],
        'fr': [`Salut coach ! On a créé ce groupe avec les cadres de ${cl} et vous. Le vestiaire est à fond pour la saison — n'hésitez pas à envoyer vos consignes ici avant les matchs.`, `Fala professor! Criamos esse grupo com as lideranças do ${cl} e você. O vestiário está focado pra temporada.`],
        'it': [`Ciao mister! Abbiamo creato questo gruppo con i leader dello spogliatoio del ${cl} e te. La squadra è concentratissima per la stagione — scrivi qui qualsiasi messaggio prima delle partite.`, `Fala professor! Criamos esse grupo com os líderes do ${cl} e você. O time está super focado na temporada.`],
        'de': [`Hallo Trainer! Wir haben diese Gruppe für die Führungsspieler von ${cl} und dich erstellt. Die Mannschaft ist voll fokussiert — schreib uns hier einfach vor den Spielen.`, `Fala professor! Criamos esse grupo com os líderes do ${cl} e você. O elenco está totalmente focado.`],
        'nl': [`Hoi trainer! We hebben deze groep aangemaakt voor de leiders van ${cl} en jou. De selectie is scherp voor dit seizoen — stuur hier gerust berichten voor de wedstrijden.`, `Fala professor! Criamos esse grupo com os líderes do ${cl} e você. O elenco está ligado na temporada.`]
      },
      aberturaVice: {
        'pt-BR': [`Os garotos que subiram da base estão bem integrados. Se você passar confiança pro grupo, a gente fecha o vestiário contigo!`, null],
        'pt-PT': [`Os miúdos que subiram da formação estão bem integrados. Se passar confiança ao grupo, fechamos o balneário consigo!`, null],
        'es-AR': [`Los pibes que subieron de inferiores se adaptaron bárbaro. ¡Si le das confianza al grupo, cerramos el vestuario a muerte con vos!`, `Os garotos da base se adaptaram muito bem. Se passar confiança pro grupo, fechamos o vestiário contigo!`],
        'es': [`Los chicos que subieron de la cantera están muy bien integrados. ¡Si transmites confianza al grupo, el vestuario está a muerte contigo!`, `Os garotos da base estão bem integrados. Se passar confiança pro grupo, o vestiário fecha contigo!`],
        'en': [`The academy lads have settled in really well. Give this squad confidence and the whole dressing room will back you 100%!`, `Os garotos da base se integraram muito bem. Passe confiança pro grupo e o vestiário fecha 100% contigo!`],
        'fr': [`Les jeunes du centre de formation sont super bien intégrés. Si vous donnez confiance au groupe, tout le vestiaire sera derrière vous !`, `Os garotos da base estão bem integrados. Se passar confiança, o vestiário inteiro fecha contigo!`],
        'it': [`I ragazzi della Primavera si sono integrati alla grande. Se dai fiducia al gruppo, tutto lo spogliatoio sarà con te!`, `Os garotos da base se integraram muito bem. Se der confiança, o vestiário inteiro estará contigo!`],
        'de': [`Die Jungs aus der Jugend haben sich super eingefügt. Wenn du der Truppe Vertrauen gibst, steht die ganze Kabine hinter dir!`, `Os garotos da base se integraram bem. Se der confiança ao grupo, o vestiário inteiro fecha contigo!`],
        'nl': [`De jongens uit de jeugd draaien goed mee. Geef de groep vertrouwen en de hele kleedkamer staat achter je!`, `Os garotos da base estão bem integrados. Dê confiança ao grupo e todo o vestiário estará contigo!`]
      },
      positivo: {
        'pt-BR': [`É isso que a gente queria ouvir, professor! O vestiário está 100% fechado com você. Vamos entrar mordendo no próximo jogo!`, null],
        'pt-PT': [`Era mesmo isso que queríamos ouvir, mister! O balneário está 100% consigo. Vamos entrar com tudo no próximo jogo!`, null],
        'es-AR': [`¡Eso es lo que queríamos escuchar, profe! El vestuario está 100% con vos. ¡Vamos a salir a comernos la cancha en el próximo partido!`, `É isso que queríamos ouvir, professor! O vestiário está 100% contigo. Vamos entrar com tudo no próximo jogo!`],
        'es': [`¡Eso es justo lo que queríamos escuchar, míster! El vestuario está 100% contigo. ¡Vamos a dejarlo todo en el próximo partido!`, `É isso que queríamos ouvir, professor! O vestiário está 100% contigo. Vamos dar tudo no próximo jogo!`],
        'en': [`That's exactly what we wanted to hear, boss! The dressing room is 100% behind you. We'll leave everything out there next match!`, `É exatamente isso que queríamos ouvir, professor! O vestiário está 100% contigo. Vamos dar tudo no próximo jogo!`],
        'fr': [`C'est exactement ce qu'on voulait entendre, coach ! Le vestiaire est à 100% avec vous. On va tout donner au prochain match !`, `É exatamente isso que queríamos ouvir, professor! O vestiário está 100% contigo. Vamos dar tudo no próximo jogo!`],
        'it': [`È proprio quello che volevamo sentire, mister! Lo spogliatoio è al 100% con te. Daremo tutto nella prossima partita!`, `É exatamente isso que queríamos ouvir, professor! O vestiário está 100% contigo. Vamos dar tudo no próximo jogo!`],
        'de': [`Genau das wollten wir hören, Trainer! Die Kabine steht zu 100% hinter dir. Im nächsten Spiel geben wir alles!`, `É isso que queríamos ouvir, professor! O vestiário está 100% contigo. Vamos dar tudo no próximo jogo!`],
        'nl': [`Dat is precies wat we wilden horen, trainer! De kleedkamer staat 100% achter je. We gaan knallen in de volgende wedstrijd!`, `É exatamente isso que queríamos ouvir, professor! O vestiário está 100% contigo. Vamos com tudo no próximo jogo!`]
      },
      base: {
        'pt-BR': [`Boa, professor! A gente ajuda os mais novos a entrarem sem peso e segura a bronca dentro de campo. Isso mantém o grupo inteiro motivado.`, null],
        'pt-PT': [`Muito bem, mister! Nós ajudamos os miúdos a entrar sem pressão e assumimos a responsabilidade em campo. Isso motiva toda a equipa.`, null],
        'es-AR': [`¡Bárbaro, profe! Nosotros arropamos a los pibes para que jueguen sueltos y nos hacemos cargo adentro de la cancha. ¡Gran mensaje!`, `Boa, professor! A gente abraça os garotos pra jogarem leves e segura a bronca em campo.`],
        'es': [`¡Genial, míster! Nosotros arropamos a los jóvenes para que jueguen sin presión y damos la cara en el campo. Eso motiva a toda la plantilla.`, `Boa, professor! A gente abraça os mais novos pra jogarem sem peso e segura a bronca em campo.`],
        'en': [`Love that, gaffer! We'll look after the young lads so they play without pressure and take the heat on the pitch. Keeps everyone hungry.`, `Boa, professor! Vamos proteger os garotos pra jogarem sem pressão e assumir a responsabilidade em campo.`],
        'fr': [`Super, coach ! On va encadrer les jeunes pour qu'ils jouent libérés et assumer la pression sur le terrain. Tout le groupe apprécie.`, `Boa, professor! Vamos dar suporte aos jovens pra jogarem soltos e segurar a pressão em campo.`],
        'it': [`Ottimo, mister! Aiuteremo i giovani a giocare senza pressioni prendendoci noi le responsabilità in campo. Grande spirito di gruppo.`, `Boa, professor! Vamos ajudar os jovens a jogarem sem pressão e assumir a responsabilidade em campo.`],
        'de': [`Stark, Trainer! Wir nehmen den Druck von den Jungen und gehen auf dem Platz voran. Das hält die ganze Mannschaft motiviert.`, `Boa, professor! Vamos tirar o peso dos jovens e chamar a responsabilidade em campo.`],
        'nl': [`Mooi, trainer! Wij helpen de jonge gasten zonder druk te spelen en pakken onze verantwoordelijkheid op het veld.`, `Boa, professor! Vamos ajudar os jovens a jogar sem peso e assumir a bronca em campo.`]
      },
      pesado: {
        'pt-BR': [`Pesado, professor... A gente sabe que precisa melhorar, mas cobrar nesse tom no grupo pode rachar o vestiário. Vamos conversar olho no olho no treino.`, null],
        'pt-PT': [`Pesado, mister... Sabemos que temos de melhorar, mas cobrar neste tom no grupo pode dividir o balneário. Falemos cara a cara no treino.`, null],
        'es-AR': [`Durísimo, profe... Sabemos que hay que mejorar, pero apurar así por el grupo puede romper el vestuario. Hablemos cara a cara en el entrenamiento.`, `Pesado, professor... Sabemos que precisamos melhorar, mas cobrar nesse tom no grupo pode rachar o vestiário.`],
        'es': [`Duro, míster... Sabemos que debemos mejorar, pero reclamar en este tono en el grupo puede dividir el vestuario. Hablemos cara a cara en el entreno.`, `Pesado, professor... Sabemos que precisamos melhorar, mas cobrar nesse tom no grupo pode rachar o vestiário.`],
        'en': [`That's harsh, boss... We know we have to do better, but calling everyone out like this in the group chat can split the dressing room. Let's talk face to face at training.`, `Pesado, professor... Sabemos que precisamos melhorar, mas cobrar nesse tom no grupo pode rachar o vestiário.`],
        'fr': [`C'est dur, coach... On sait qu'on doit faire mieux, mais parler comme ça dans le groupe risque de casser le vestiaire. Parlons-en les yeux dans les yeux à l'entraînement.`, `Pesado, professor... Sabemos que precisamos melhorar, mas cobrar assim no grupo pode rachar o vestiário.`],
        'it': [`Parole pesanti, mister... Sappiamo di dover migliorare, ma usare questo tono in chat rischia di spaccare lo spogliatoio. Parliamone di persona al campo.`, `Pesado, professor... Sabemos que precisamos melhorar, mas falar nesse tom no grupo pode rachar o vestiário.`],
        'de': [`Das sitzt, Trainer... Wir wissen, dass wir besser werden müssen, aber dieser Ton in der Gruppe kann die Kabine spalten. Lass uns beim Training offen reden.`, `Pesado, professor... Sabemos que precisamos melhorar, mas esse tom no grupo pode rachar o vestiário.`],
        'nl': [`Dat komt hard aan, trainer... We weten dat het beter moet, maar deze toon in de groepsapp kan de kleedkamer verdelen. Laten we op de training praten.`, `Pesado, professor... Sabemos que precisamos melhorar, mas esse tom no grupo pode rachar o vestiário.`]
      },
      neutro: {
        'pt-BR': [`Recado dado, professor! Vou repassar pro restante do grupo no vestiário antes do treino de amanhã.`, null],
        'pt-PT': [`Recado entendido, mister! Vou passar a mensagem ao resto do plantel antes do treino de amanhã.`, null],
        'es-AR': [`¡Anotado, profe! Se lo transmito al resto de los muchachos en el vestuario antes del entrenamiento de mañana.`, `Recado anotado, professor! Vou repassar pro restante do grupo antes do treino de amanhã.`],
        'es': [`¡Mensaje recibido, míster! Se lo transmito al resto del grupo en el vestuario antes del entrenamiento de mañana.`, `Recado recebido, professor! Vou repassar pro restante do grupo antes do treino de amanhã.`],
        'en': [`Message received, gaffer! I'll pass it on to the rest of the lads before training tomorrow.`, `Recado recebido, professor! Vou repassar pro restante do grupo antes do treino de amanhã.`],
        'fr': [`Bien reçu, coach ! Je fais passer le message au reste du groupe avant l'entraînement de demain.`, `Recado recebido, professor! Vou repassar pro restante do grupo antes do treino de amanhã.`],
        'it': [`Messaggio ricevuto, mister! Lo riferisco subito al resto della squadra prima dell'allenamento di domani.`, `Recado recebido, professor! Vou repassar pro restante do grupo antes do treino de amanhã.`],
        'de': [`Alles klar, Trainer! Ich gebe das morgen vor dem Training an den Rest der Mannschaft weiter.`, `Recado dado, professor! Vou repassar pro restante do grupo antes do treino de amanhã.`],
        'nl': [`Duidelijk, trainer! Ik geef het morgen voor de training door aan de rest van de selectie.`, `Recado dado, professor! Vou repassar pro restante do grupo antes do treino de amanhã.`]
      }
    };
    const pack = F[tipo] || F.neutro;
    const [texto, trad] = pack[lang] || pack['pt-BR'];
    return { texto, trad, lang };
  }

  function estadoZap() {
    if (!S.zapTec || (S.zapTec.v !== 1 && S.zapTec.v !== 2)) {
      S.zapTec = { v: 2, aba: 'grupo', grupoMsgs: [], agMsgs: [], ofertas: [], ultDia: -1 };
    }
    // Migração suave v1 -> v2: reescreve mensagens iniciais no idioma real dos líderes
    if (S.zapTec.v === 1) {
      S.zapTec.v = 2;
      S.zapTec.grupoMsgs = [];
    }
    return S.zapTec;
  }

  function lideresElenco(m) {
    if (!m || !m.players || !m.players.length) return [];
    return m.players.slice().sort((a, b) => (b.ovr + (b.age >= 28 ? 6 : 0)) - (a.ovr + (a.age >= 28 ? 6 : 0))).slice(0, 3);
  }

  function janelaEstaAberta() {
    try { return typeof janelaAberta === 'function' ? !!janelaAberta() : true; } catch (e) { return true; }
  }

  function gerarOportunidadesAgentes(m) {
    const z = estadoZap();
    const aberta = janelaEstaAberta();
    if (!aberta) {
      // Janela fechada: empresários só podem oferecer atletas LIVRES / SEM CLUBE
      const livres = ((S && S.mercado) || []).filter(p => p && p.age >= 19 && p.age <= 34 && p.ovr >= 64 && p.ovr <= 82);
      if (!livres.length) { z.ofertas = []; return; }
      const embaralhados = livres.slice().sort(() => Math.random() - 0.5).slice(0, 3);
      z.ofertas = embaralhados.map((p, i) => {
        const luvasOrig = Math.max(400, Math.round((typeof valor === 'function' ? valor(p) : p.ovr * 120) * 0.22));
        const luvasDesc = Math.max(250, Math.round(luvasOrig * 0.85));
        const ag = AGENTES[i % AGENTES.length];
        return {
          uid: 'of_lv_' + Date.now() + '_' + i,
          pid: p.id, tid: null, livre: true,
          nome: p.name, pos: p.pos, age: p.age, ovr: p.ovr, sal: p.sal || 120,
          clube: 'Sem clube (Livre)', valOrig: luvasOrig, valDesc: luvasDesc,
          agNome: ag.nome, agEmp: ag.agencia, cor: ag.cor,
          fechado: false
        };
      });
      return;
    }
    const outros = (S.teams || []).filter(t => t && t.id !== S.user && t.players && t.players.length >= 11 && ['A', 'B', 'S', 'LP', 'MLS'].includes(t.div));
    const cands = [];
    outros.forEach(t => {
      t.players.forEach(p => {
        if (p.age >= 19 && p.age <= 31 && p.ovr >= 66 && p.ovr <= 80 && p.emp === undefined) {
          cands.push({ p, t });
        }
      });
    });
    if (!cands.length) return;
    cands.sort(() => Math.random() - 0.5);
    z.ofertas = cands.slice(0, 3).map((x, i) => {
      const valOrig = typeof valor === 'function' ? valor(x.p) : Math.max(2000, x.p.ovr * 150);
      const valDesc = Math.max(800, Math.round(valOrig * 0.85));
      const ag = AGENTES[i % AGENTES.length];
      return {
        uid: 'of_' + Date.now() + '_' + i,
        pid: x.p.id, tid: x.t.id, livre: false,
        nome: x.p.name, pos: x.p.pos, age: x.p.age, ovr: x.p.ovr, sal: x.p.sal || 120,
        clube: x.t.name, valOrig, valDesc, agNome: ag.nome, agEmp: ag.agencia, cor: ag.cor,
        fechado: false
      };
    });
  }

  function inicializarConversas() {
    const m = typeof meu === 'function' ? meu() : null;
    if (!m) return;
    const z = estadoZap();
    const lids = lideresElenco(m);
    const capP = lids[0] || null;
    const viceP = lids[1] || null;
    const cap = capP ? capP.name : 'Capitão';
    const vice = viceP ? viceP.name : 'Líder do elenco';

    if (!z.grupoMsgs.length) {
      const f1 = falarNoIdioma(capP, 'aberturaCap', m.name);
      const f2 = falarNoIdioma(viceP, 'aberturaVice', m.name);
      z.grupoMsgs = [
        { autor: cap, nac: capP ? capP.nac : 'Brasil', cargo: 'Capitão', tipo: 'jog', texto: f1.texto, trad: f1.trad },
        { autor: vice, nac: viceP ? viceP.nac : 'Brasil', cargo: 'Líder do Vestiário', tipo: 'jog', texto: f2.texto, trad: f2.trad }
      ];
    }
    if (!z.ofertas.length) gerarOportunidadesAgentes(m);
    if (!z.agMsgs.length) {
      const joia = (S.base23 && S.base23[0]) || (m.players || []).filter(p => p.age <= 21).sort((a, b) => (b.pot || b.ovr) - (a.pot || a.ovr))[0];
      z.agMsgs = [
        { autor: AGENTES[0].nome, cargo: AGENTES[0].agencia, tipo: 'ag', texto: `Professor, separei 3 oportunidades de mercado com 15% de desconto direto com os clubes. Dá uma olhada nos cartões ao lado — se aprovar, fechamos hoje mesmo.` }
      ];
      if (joia) {
        z.agMsgs.push({
          autor: AGENTES[3].nome, cargo: AGENTES[3].agencia, tipo: 'ag',
          texto: `⚠️ Alerta de bastidor: olheiros da Europa perguntaram por ${joia.name} (${joia.pos}, ${joia.age} anos). Vale a pena blindar a multa dele antes que chegue proposta oficial.`,
          joiaNome: joia.name
        });
      }
    }
  }

  function enviarMensagemGrupo(textoBruto) {
    const txt = String(textoBruto || '').trim();
    if (!txt) return;
    const m = typeof meu === 'function' ? meu() : null;
    if (!m) return;
    const z = estadoZap();
    const lids = lideresElenco(m);
    const quemP = lids.length ? lids[Math.floor(Math.random() * Math.min(lids.length, 3))] : null;
    const quemNome = quemP ? quemP.name : 'Líder';

    z.grupoMsgs.push({ autor: S.tecnico || 'Você (Técnico)', cargo: 'Treinador', tipo: 'eu', texto: txt });
    const t = norm(txt);
    let chaveResp = 'neutro', deltaMor = 2, efeitoTxt = '✅ Comunicação alinhada: +2 de moral no elenco.';

    if (/fechado|confio|junto|campeao|titulo|raça|raca|vitoria|ganhar|foco|familia|uniao|vamos/.test(t)) {
      chaveResp = 'positivo';
      deltaMor = 6;
      efeitoTxt = '🔥 Vestiário Fechado: +6 de moral em todo o elenco!';
    } else if (/base|garoto|jovem|moleque|oportunidade|rodizio|descanso/.test(t)) {
      chaveResp = 'base';
      deltaMor = 4;
      efeitoTxt = '🌱 Elenco unido com a base: +4 de moral no grupo!';
    } else if (/cobrar|acorda|vergonha|ridiculo|banco|fora|lixo|horrivel/.test(t)) {
      chaveResp = 'pesado';
      deltaMor = -5;
      efeitoTxt = '⚠️ Clima pesado no grupo: −5 de moral no elenco.';
    }

    const fala = falarNoIdioma(quemP, chaveResp, m.name);
    (m.players || []).forEach(p => { p.morale = Math.max(5, Math.min(100, (p.morale || 70) + deltaMor)); });
    z.grupoMsgs.push({
      autor: quemNome,
      nac: quemP ? quemP.nac : 'Brasil',
      cargo: quemP === lids[0] ? 'Capitão' : 'Liderança',
      tipo: 'jog',
      texto: fala.texto,
      trad: fala.trad,
      efeito: efeitoTxt
    });
    if (z.grupoMsgs.length > 24) z.grupoMsgs = z.grupoMsgs.slice(-20);
    if (typeof salvar === 'function') salvar();
    if (typeof render === 'function') render();
  }

  function contratarViaAgente(uid) {
    const m = typeof meu === 'function' ? meu() : null;
    if (!m) return;
    const z = estadoZap();
    const of = z.ofertas.find(o => o.uid === uid && !o.fechado);
    if (!of) return;
    const aberta = janelaEstaAberta();
    if (!aberta && !of.livre) {
      if (typeof aviso === 'function') aviso('🔒 Janela de transferências fechada! Fora da janela só é permitido contratar jogadores sem clube (livres).');
      return;
    }
    if (m.caixa < of.valDesc) {
      if (typeof aviso === 'function') aviso(`Caixa insuficiente (${R(m.caixa)}). Precisa de ${R(of.valDesc)}.`);
      return;
    }
    if (of.livre) {
      const pLiv = (S.mercado || []).find(x => String(x.id) === String(of.pid));
      if (!pLiv) {
        of.fechado = true;
        if (typeof aviso === 'function') aviso(`${of.nome} já assinou com outro clube.`);
        if (typeof render === 'function') render();
        return;
      }
      S.mercado = (S.mercado || []).filter(x => x !== pLiv);
      m.caixa -= of.valDesc;
      pLiv.anos = 2;
      pLiv.morale = 82;
      pLiv.num = 0;
      delete pLiv.semClube;
      m.players.push(pLiv);
      of.fechado = true;
      if (!S.extrato) S.extrato = [];
      S.extrato.unshift({ temp: S.temporada, dia: S.dia, desc: `Luvas (livre via empresário): ${of.nome}`, v: -of.valDesc });
      z.agMsgs.push({ autor: of.agNome, cargo: of.agEmp, tipo: 'ag', texto: `🤝 Assinado! ${of.nome} estava livre no mercado e chegou ao ${m.name} por ${R(of.valDesc)} de luvas (já pode jogar!).` });
      if (typeof inbox === 'function') inbox('mer', `📱 Reforço livre via empresário: ${of.nome}`, `${of.nome} (${of.pos}, ${of.age} anos, OVR ${of.ovr}) estava sem clube e assinou com o ${m.name} por ${R(of.valDesc)} de luvas.`);
      if (typeof aviso === 'function') aviso(`✅ ${of.nome} (sem clube) contratado por ${R(of.valDesc)} de luvas!`);
      if (typeof salvar === 'function') salvar();
      if (typeof render === 'function') render();
      return;
    }
    const orig = S.teams[of.tid];
    const pOrig = orig && (orig.players || []).find(x => String(x.id) === String(of.pid));
    if (!pOrig) {
      of.fechado = true;
      if (typeof aviso === 'function') aviso(`${of.nome} já foi negociado com outro clube.`);
      if (typeof render === 'function') render();
      return;
    }
    orig.players = orig.players.filter(x => x !== pOrig);
    orig.caixa = (orig.caixa || 0) + of.valDesc;
    m.caixa -= of.valDesc;
    pOrig.anos = 3;
    pOrig.morale = 82;
    pOrig.num = 0;
    m.players.push(pOrig);
    of.fechado = true;
    if (!S.extrato) S.extrato = [];
    S.extrato.unshift({ temp: S.temporada, dia: S.dia, desc: `Contratação via empresário: ${of.nome} (${of.clube})`, v: -of.valDesc });
    z.agMsgs.push({ autor: of.agNome, cargo: of.agEmp, tipo: 'ag', texto: `🤝 Negócio fechado! ${of.nome} já assinou contrato de 3 anos com o ${m.name} por ${R(of.valDesc)} (economia de ${R(of.valOrig - of.valDesc)}!).` });
    if (typeof inbox === 'function') inbox('mer', `📱 Reforço fechado via empresário: ${of.nome}`, `${of.nome} (${of.pos}, ${of.age} anos, OVR ${of.ovr}) chegou do ${of.clube} por ${R(of.valDesc)} com intermediação de ${of.agNome}.`);
    if (typeof aviso === 'function') aviso(`✅ ${of.nome} contratado via empresário por ${R(of.valDesc)}!`);
    if (typeof salvar === 'function') salvar();
    if (typeof render === 'function') render();
  }

  function renovarOfertasAgentes() {
    const m = typeof meu === 'function' ? meu() : null;
    if (!m) return;
    gerarOportunidadesAgentes(m);
    const z = estadoZap();
    z.agMsgs.push({ autor: AGENTES[1].nome, cargo: AGENTES[1].agencia, tipo: 'ag', texto: `Atualizei a lista com 3 novos nomes disponíveis no mercado com desconto exclusivo.` });
    if (typeof salvar === 'function') salvar();
    if (typeof render === 'function') render();
  }

  function blindarJoia(nome) {
    const m = typeof meu === 'function' ? meu() : null;
    if (!m) return;
    const custo = 800;
    if (m.caixa < custo) { if (typeof aviso === 'function') aviso(`Caixa insuficiente (${R(custo)}).`); return; }
    m.caixa -= custo;
    const p = (m.players || []).find(x => x.name === nome) || (S.base23 || []).find(x => x.name === nome);
    if (p) { p.anos = Math.max(p.anos || 2, 4); p.morale = Math.min(100, (p.morale || 70) + 10); }
    const z = estadoZap();
    z.agMsgs.push({ autor: AGENTES[3].nome, cargo: AGENTES[3].agencia, tipo: 'ag', texto: `🛡️ Contrato de ${nome} renovado até 4 anos com multa blindada! O garoto ficou super motivado (+10 moral).` });
    if (typeof aviso === 'function') aviso(`🛡️ Multa de ${nome} blindada com sucesso!`);
    if (typeof salvar === 'function') salvar();
    if (typeof render === 'function') render();
  }

  function telaBastidores() {
    const m = typeof meu === 'function' ? meu() : null;
    if (!m) return '<section class="card"><p class="vazio">Carregue uma carreira.</p></section>';
    inicializarConversas();
    const z = estadoZap();
    const aba = z.aba || 'grupo';
    const mediaMor = Math.round((m.players || []).reduce((s, p) => s + (p.morale || 70), 0) / Math.max(1, (m.players || []).length));
    const sugsGrupo = [
      'Grupo fechado! Confio em vocês para vencer o próximo jogo.',
      'Vamos dar espaço aos garotos da base e manter o vestiário unido.',
      'Preciso de foco total e raça em campo nessa sequência!'
    ];

    return `<div class="fv-zap-wrap">
      <section class="fv-zap-hero">
        <div>
          <span class="fv-zap-eye">📱 Celular do Técnico · Bastidores em Tempo Real</span>
          <h2>Grupo do Elenco & Empresários</h2>
          <p><b>Para que serve:</b> fale direto com os líderes do vestiário para subir a <b>moral real do elenco</b> antes de jogos decisivos, e negocie com <b>empresários</b> que oferecem reforços com <b>15% de desconto</b> ou alertam sobre assédio europeu às suas joias.</p>
        </div>
        <div class="fv-zap-kpis">
          <div><span>Moral média</span><b style="color:${mediaMor >= 65 ? '#4ade80' : '#fbbf24'}">${mediaMor}%</b></div>
          <div><span>Caixa livre</span><b style="color:#4ade80">${R(m.caixa)}</b></div>
        </div>
      </section>

      <div class="fv-zap-tabs">
        <button type="button" class="${aba === 'grupo' ? 'on' : ''}" onclick="window.FOOTVR_ZAP.aba('grupo')">💬 Grupo do Elenco (${m.short})</button>
        <button type="button" class="${aba === 'agentes' ? 'on' : ''}" onclick="window.FOOTVR_ZAP.aba('agentes')">🤝 Empresários & Oportunidades (${z.ofertas.filter(o => !o.fechado).length})</button>
      </div>

      ${aba === 'grupo' ? `
        <div class="fv-zap-grid">
          <section class="fv-zap-card">
            <h3>👑 Lideranças no Grupo</h3>
            <p class="fv-zap-mudo">Responder positivamente aumenta a moral real de todos os jogadores e melhora o rendimento em campo. Estrangeiros falam no idioma nativo!</p>
            <div style="display:flex;flex-direction:column;gap:8px;margin-top:10px">
              ${lideresElenco(m).map((p, i) => `<div class="fv-zap-lid">
                ${typeof tagposP === 'function' ? tagposP(p) : `<span class="fv-zap-pos">${esc(p.pos)}</span>`}
                <div style="flex:1"><b>${bandeiraHtml(p)}${esc(p.name)}</b><small>${i === 0 ? 'Capitão' : 'Líder'} · OVR ${p.ovr} · Moral ${p.morale || 70}%${p.nac ? ' · ' + esc(p.nac) : ''}</small></div>
              </div>`).join('')}
            </div>
          </section>

          <section class="fv-zap-chatbox">
            <div class="fv-zap-chhead"><b>💬 Grupo: Elenco ${esc(m.name)}</b><span>${(m.players || []).length} participantes</span></div>
            <div class="fv-zap-msgs" id="fv-zap-scroll">
              ${z.grupoMsgs.map(msg => {
                const fl = msg.nac && typeof window.flagPais === 'function' ? window.flagPais(msg.nac, 13) + ' ' : '';
                return `<div class="fv-zap-b ${msg.tipo === 'eu' ? 'eu' : ''}">
                  <small>${fl}<b>${esc(msg.autor)}</b> · ${esc(msg.cargo)}</small>
                  <p>${esc(msg.texto)}</p>
                  ${msg.trad ? `<div class="fv-zap-trad">🌐 <i>${esc(msg.trad)}</i></div>` : ''}
                  ${msg.efeito ? `<div class="fv-zap-fx">${esc(msg.efeito)}</div>` : ''}
                </div>`;
              }).join('')}
            </div>
            <div class="fv-zap-foot">
              <div class="fv-zap-sugs">${sugsGrupo.map(s => `<button type="button" onclick="window.FOOTVR_ZAP.enviarGrupo(${JSON.stringify(s).replace(/"/g, '&quot;')})">${esc(s)}</button>`).join('')}</div>
              <form class="fv-zap-form" onsubmit="event.preventDefault();const i=this.querySelector('input');window.FOOTVR_ZAP.enviarGrupo(i.value);i.value='';">
                <input type="text" placeholder="Mande uma mensagem para o grupo do elenco...">
                <button type="submit">Enviar ➤</button>
              </form>
            </div>
          </section>
        </div>
      ` : (() => {
        const janAberta = janelaEstaAberta();
        if (!janAberta && z.ofertas.some(o => !o.fechado && !o.livre)) gerarOportunidadesAgentes(m);
        return `<div class="fv-zap-grid">
          <section class="fv-zap-card">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px">
              <h3 style="margin:0">${janAberta ? '🏷️ Oportunidades (-15%)' : '🏷️ Atletas Livres (Sem Clube)'}</h3>
              <button type="button" class="btn peq" onclick="window.FOOTVR_ZAP.atualizarOfertas()">🔄 Pedir novos nomes</button>
            </div>
            ${!janAberta ? `<div style="background:#fef3c7;border:1px solid #f59e0b;color:#92400e;border-radius:8px;padding:7px 10px;font-size:.76rem;font-weight:700;margin-bottom:8px">🔒 Janela de transferências fechada — empresários só podem fechar jogadores <b>sem clube (livres)</b> até a reabertura.</div>` : ''}
            <p class="fv-zap-mudo">${janAberta ? 'Jogadores oferecidos diretamente por empresários com 15% de desconto sobre o valor de mercado.' : 'Atletas sem clube oferecidos por empresários (você paga apenas as luvas com 15% de desconto).'}</p>
            <div style="display:flex;flex-direction:column;gap:10px;margin-top:10px">
              ${z.ofertas.length ? z.ofertas.map(o => {
                const bloq = !janAberta && !o.livre;
                return `<div class="fv-zap-of">
                <div style="display:flex;justify-content:space-between;align-items:center">
                  <b>${esc(o.nome)} <span class="pill" style="font-size:.68rem">${esc(o.pos)}</span></b>
                  <b style="color:#16a34a">OVR ${o.ovr}</b>
                </div>
                <small style="color:#64748b">${o.age} anos · ${esc(o.clube)} · Agente: ${esc(o.agNome)}</small>
                <div style="display:flex;justify-content:space-between;align-items:center;margin-top:6px">
                  <div><s style="font-size:.74rem;color:#94a3b8">${R(o.valOrig)}</s> <b style="color:#15803d;font-size:.94rem">${R(o.valDesc)}</b>${o.livre ? ' <small style="color:#64748b">(luvas)</small>' : ''}</div>
                  ${o.fechado ? '<span style="font-size:.74rem;font-weight:800;color:#64748b">✓ Encerrado</span>'
                    : bloq ? '<button type="button" class="btn peq" disabled style="opacity:.6;cursor:not-allowed">🔒 Janela fechada</button>'
                    : `<button type="button" class="btn peq cta" onclick="window.FOOTVR_ZAP.contratar('${o.uid}')">Contratar</button>`}
                </div>
              </div>`;
              }).join('') : '<p class="fv-zap-mudo">Nenhum atleta livre disponível no momento. Clique em "Pedir novos nomes" ou aguarde a janela abrir.</p>'}
            </div>
          </section>

          <section class="fv-zap-chatbox">
            <div class="fv-zap-chhead"><b>📱 Mensagens de Empresários</b><span>Contatos diretos</span></div>
            <div class="fv-zap-msgs">
              ${z.agMsgs.map(msg => `<div class="fv-zap-b">
                <small><b>${esc(msg.autor)}</b> · ${esc(msg.cargo)}</small>
                <p>${esc(msg.texto)}</p>
                ${msg.joiaNome ? `<button type="button" class="btn peq cta" style="margin-top:6px" onclick="window.FOOTVR_ZAP.blindar(${JSON.stringify(msg.joiaNome).replace(/"/g, '&quot;')})">🛡️ Blindar multa de ${esc(msg.joiaNome)} (R$ 800 mil)</button>` : ''}
              </div>`).join('')}
            </div>
          </section>
        </div>`;
      })()}
    </div>`;
  }

  const css = document.createElement('style');
  css.textContent = `
    .fv-zap-wrap{display:flex !important;flex-direction:column !important;gap:14px !important}
    .fv-zap-hero{display:flex !important;justify-content:space-between !important;align-items:center !important;gap:16px;flex-wrap:wrap;padding:20px 24px;border-radius:14px;background:linear-gradient(120deg,#064e3b,#0f172a 65%);color:#fff !important}
    .fv-zap-eye{display:block;font:800 .7rem var(--fonte,system-ui);letter-spacing:.1em;text-transform:uppercase;color:#6ee7b7 !important}
    .fv-zap-hero h2{margin:3px 0 4px !important;font:900 1.55rem/1.1 'Barlow Condensed',sans-serif !important;text-transform:uppercase;color:#fff !important;-webkit-text-fill-color:#fff !important}
    .fv-zap-hero p{margin:0 !important;font-size:.82rem;color:#cbd5e1 !important;max-width:720px;line-height:1.45}
    .fv-zap-hero p b{color:#fff !important}
    .fv-zap-kpis{display:flex !important;gap:10px !important}
    .fv-zap-kpis > div{background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.15);border-radius:10px;padding:8px 14px;min-width:110px}
    .fv-zap-kpis span{display:block;font-size:.66rem;text-transform:uppercase;color:#94a3b8;font-weight:800}
    .fv-zap-kpis b{font:900 1.2rem 'Barlow Condensed',sans-serif;color:#fff}
    .fv-zap-tabs{display:flex !important;gap:8px !important;flex-wrap:wrap}
    .fv-zap-tabs button{padding:9px 16px;border-radius:10px;border:1px solid #cbd5e1;background:#fff;color:#334155;font:800 .84rem var(--fonte,system-ui);cursor:pointer}
    .fv-zap-tabs button.on{background:#0f172a;color:#fff;border-color:#0f172a}
    .fv-zap-grid{display:grid !important;grid-template-columns:minmax(290px,.95fr) minmax(0,1.45fr) !important;gap:14px !important;align-items:start !important}
    .fv-zap-card{background:#fff;border:1px solid #e2e8f0;border-radius:14px;padding:16px}
    .fv-zap-card h3{margin:0 0 6px !important;font-size:.96rem;color:#0f172a}
    .fv-zap-mudo{margin:0;font-size:.78rem;color:#64748b;line-height:1.4}
    .fv-zap-lid{display:flex !important;align-items:center !important;gap:10px;padding:9px 11px;border-radius:10px;background:#f8fafc;border:1px solid #e2e8f0}
    .fv-zap-lid b{display:flex;align-items:center;gap:5px;font-size:.86rem;color:#0f172a}.fv-zap-lid small{font-size:.74rem;color:#64748b}
    .fv-zap-pos{background:#0f172a;color:#fff;font:800 .7rem var(--fonte,system-ui);padding:4px 7px;border-radius:6px}
    .fv-zap-of{background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:11px 12px}
    .fv-zap-chatbox{background:#fff;border:1px solid #e2e8f0;border-radius:14px;overflow:hidden;display:flex !important;flex-direction:column !important}
    .fv-zap-chhead{background:#075e54;color:#fff;padding:12px 16px;display:flex !important;justify-content:space-between !important;align-items:center !important}
    .fv-zap-chhead b{font-size:.94rem}.fv-zap-chhead span{font-size:.74rem;opacity:.85}
    .fv-zap-msgs{background:#e5ddd5;padding:14px 16px;min-height:280px;max-height:380px;overflow-y:auto;display:flex !important;flex-direction:column !important;gap:10px}
    .fv-zap-b{align-self:flex-start;max-width:84%;background:#fff;border-radius:12px;padding:9px 13px;box-shadow:0 1px 2px rgba(0,0,0,.1)}
    .fv-zap-b.eu{align-self:flex-end;background:#dcf8c6}
    .fv-zap-b small{display:flex;align-items:center;gap:4px;font-size:.72rem;color:#075e54;margin-bottom:2px}
    .fv-zap-b p{margin:0 !important;font-size:.85rem;color:#0f172a;line-height:1.4}
    .fv-zap-trad{margin-top:5px;padding-top:5px;border-top:1px dashed #e2e8f0;font-size:.74rem;color:#64748b;line-height:1.35}
    .fv-zap-fx{margin-top:6px;font-size:.74rem;font-weight:800;color:#15803d;background:#f0fdf4;border:1px solid #bbf7d0;padding:4px 8px;border-radius:6px}
    .fv-zap-foot{padding:10px 14px 12px;background:#f0f2f5;border-top:1px solid #d1d5db}
    .fv-zap-sugs{display:flex !important;flex-wrap:wrap;gap:6px;margin-bottom:8px}
    .fv-zap-sugs button{font-size:.73rem;padding:4px 9px;border-radius:999px;border:1px solid #cbd5e1;background:#fff;color:#1e293b;cursor:pointer}
    .fv-zap-sugs button:hover{background:#075e54;color:#fff;border-color:#075e54}
    .fv-zap-form{display:flex !important;gap:8px !important}
    .fv-zap-form input{flex:1;padding:10px 12px;border-radius:999px;border:1px solid #cbd5e1;font-size:.85rem;background:#fff;color:#0f172a}
    .fv-zap-form button{background:#075e54;color:#fff;border:none;padding:10px 18px;border-radius:999px;font:800 .82rem var(--fonte,system-ui);cursor:pointer}
    @media (max-width:860px){.fv-zap-grid{grid-template-columns:1fr !important}}
  `;
  document.head.appendChild(css);

  window.FOOTVR_ZAP = {
    tela: telaBastidores,
    aba: a => { estadoZap().aba = a; if (typeof render === 'function') render(); },
    enviarGrupo: enviarMensagemGrupo,
    contratar: contratarViaAgente,
    atualizarOfertas: renovarOfertasAgentes,
    blindar: blindarJoia
  };
})();
