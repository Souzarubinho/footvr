/* =====================================================================
   FootVR · v4.9 · CONVERSAS COM JOGADORES (mais temas, efeito antes de responder, reunião com o elenco)
   - Cada resposta mostra antes o que vai acontecer (moral +9, promessa de 2 jogos em 5, vira titular…),
     calculado pela personalidade do jogador (ambição, lealdade, ganância).
   - Temas novos: Meta pessoal (gols ou jogos na temporada), Ser mentor de um jovem (veteranos),
     Lesão e recuperação (quem está no DM).
   - Mentoria: o jovem treina melhor (+15% no ganho do treino especial) e o veterano fica orgulhoso.
   - Meta pessoal: se ele chegar lá, a moral sobe muito; você é avisado.
   - Reunião com o elenco: três discursos; cada jogador reage pela personalidade e pelo momento do time.
     Os líderes puxam o grupo. Uma por semana.
   ===================================================================== */
(function(){
  'use strict';
  if (typeof escolherTema !== 'function') return;
  const E = s => (typeof esc === 'function' ? esc(s) : String(s == null ? '' : s));
  const C = (v, a, b) => Math.max(a, Math.min(b, v));
  const ataque = p => /ATA|MEI|PE|PD|SA|CA|ME|MD/.test(String(p.pos));
  const golsTemp = p => (p.goals || 0);

  /* ---------- efeito previsto de cada resposta ---------- */
  function previa(op, p){
    const amb = p.per?.amb ?? 3, leal = p.per?.leal ?? 3, gan = p.per?.gan ?? 3, m = p.morale ?? 60;
    const s = v => (v > 0 ? '+' : '') + v;
    const T = {
      'prometer-subir': ['moral +10', 'promessa: subir em 8 rodadas'], 'paciencia': [`moral ${s(m >= 45 ? 3 : -4)}`],
      'treino-extra': ['moral +3', 'potencial +1'], 'honesto': [`moral ${s(amb >= 4 ? 1 : -7)}`],
      'liberar': ['moral +9', 'se vier proposta de fora, ele quer sair'], 'inegociavel': [`moral ${s(leal >= 4 ? 3 : -10)}`],
      'poupar': ['moral +4', 'energia +8', 'sai do próximo jogo'], 'esforco': [`moral ${s(leal >= 4 ? 2 : -4)}`],
      'apoio': ['moral +7'], 'foco': [`moral ${s(amb >= 4 ? 2 : -3)}`],
      'prometer-minutos': ['moral +9', 'promessa: 2 jogos em 5 rodadas', 'se quebrar: −18'],
      'treinar-mais': [`moral ${s(amb >= 4 ? 3 : -5)}`], 'emprestimo': ['moral +4', 'vira negociável'],
      'elogio': [`moral ${s(m >= 85 ? 1 : 5)}`], 'desafio': [`moral ${s(amb >= 4 ? 4 : -4)}`],
      'manter': [`moral ${s(p.papel === 'Titular' ? 3 : amb >= 4 ? -5 : 1)}`], 'rebaixar': ['moral −12', 'vira rotação'],
      'promover': ['moral +12', 'vira titular', 'no banco, a moral cai rápido'], 'renovar': ['moral +4', 'abre a renovação'],
      'avaliar': ['moral −4'], 'nao-renovar': ['moral −15', 'fica negociável'], 'salario-justo': [`moral ${s(gan >= 4 ? -6 : 0)}`], 'fim': ['sem efeito'],
      'meta-apoio': ['moral +6', 'se bater a meta: moral +12'], 'meta-coletivo': [`moral ${s(amb >= 4 ? -4 : 1)}`],
      'lesao-calma': ['moral +4', 'volta no tempo certo'], 'lesao-pressa': ['volta 1 rodada antes', `moral ${s(leal >= 4 ? 1 : -3)}`, 'risco de recaída'],
      'pre-decide': (p.ovr >= 75 || amb >= 4) ? ['forma +4 no próx. jogo', 'moral +5'] : (p.age <= 20 && amb <= 2) ? ['risco: forma −2 (pressão)', 'moral −2'] : ['forma +2 no próx. jogo', 'moral +3'],
      'pre-leve': (p.age <= 22 || m < 55) ? ['forma +3 no próx. jogo', 'moral +5'] : ['forma +1.5 no próx. jogo', 'moral +3'],
      'pre-raca': leal >= 3 ? ['forma +2.5 no próx. jogo', 'moral +3'] : ['forma +1 no próx. jogo', 'moral +1'],
    };
    if (String(op).startsWith('mentor:')) return ['moral +5', 'o jovem treina 15% melhor'];
    return T[op] || null;
  }

  function bonusTom(tom, p) {
    const amb = p.per?.amb ?? 3, leal = p.per?.leal ?? 3, m = p.morale ?? 60;
    if (tom === 'calmo') {
      if (p.age <= 22 || amb <= 2) return { mor: 2, forma: 0, txt: 'Tom amigável: +2 moral extra (perfil receptivo)' };
      return { mor: 0, forma: 0, txt: 'Tom amigável: conversa tranquila' };
    }
    if (tom === 'motivador') {
      const dm = m < 55 ? 3 : 2;
      return { mor: dm, forma: 0.8, txt: `Tom motivador: +${dm} moral extra e +0,8 forma` };
    }
    if (tom === 'firme') {
      if (amb >= 4 || leal >= 4) return { mor: 3, forma: 1.5, txt: 'Cobrança firme: +3 moral e +1,5 forma (perfil competitivo!)' };
      if (amb <= 2 || p.age <= 19) return { mor: -3, forma: -0.5, txt: 'Cobrança firme: −3 moral (pode intimidar esse perfil)' };
      return { mor: 1, forma: 0.5, txt: 'Cobrança firme: +1 moral e +0,5 forma' };
    }
    return { mor: 0, forma: 0, txt: '' };
  }

  /* ---------- temas novos + rótulos adaptados ao Tom (v48) ---------- */
  const ROTULOS_TOM = {
    calmo: {
      prejogo:  'Bate-papo leve antes do próximo jogo (motivação 1-a-1)',
      sentir:   'Como você está se sentindo no dia a dia?',
      papel:    'Vamos conversar com calma sobre o seu espaço no time',
      contrato: 'Como está sua cabeça em relação ao contrato?',
      elogiar:  'Queria te dar os parabéns pelo trabalho',
      cobrar:   'Quero te ajudar a retomar sua melhor fase',
      meta:     'Qual objetivo pessoal você sonha bater nesta temporada?',
      mentor:   'Gostaria que você apadrinhasse um garoto da base',
      lesao:    'Como você está se sentindo na recuperação?',
      evolucao: 'Como você sente que está evoluindo nos treinos?',
      carreira: 'Vamos conversar com calma sobre o seu futuro aqui'
    },
    motivador: {
      prejogo:  'Hora de chamar a responsabilidade no próximo jogo! (1-a-1)',
      sentir:   'Sinto que você pode explodir — como está a confiança?',
      papel:    'Quero você brigando por protagonismo neste elenco',
      contrato: 'Seu futuro aqui pode ser gigante — vamos falar de contrato',
      elogiar:  'Você está voando! Quero ainda mais de você',
      cobrar:   'Sei do seu potencial — está na hora de virar a chave!',
      meta:     'Bota uma meta alta para a temporada — eu banco você!',
      mentor:   'Preciso da sua liderança para puxar um garoto da base',
      lesao:    'A torcida já sente sua falta — como está a volta?',
      evolucao: 'Você tem talento para subir logo — como está se sentindo?',
      carreira: 'Quero te ver fazendo história aqui — qual é o seu sonho?'
    },
    firme: {
      prejogo:  'Próximo jogo sem corpo mole — quero entrega total (1-a-1)',
      sentir:   'Papo reto: tem algo te travando ou falta intensidade?',
      papel:    'Seu espaço aqui é conquistado em campo, não no nome',
      contrato: 'Antes de falar de contrato, precisa justificar em campo',
      elogiar:  'Fez o que se espera de você — não pode relaxar agora',
      cobrar:   'Seu rendimento está abaixo do aceitável. Precisa acordar!',
      meta:     'Quero metas concretas em campo — chega de promessa vazia',
      mentor:   'Quero postura de líder: cobre e oriente um garoto da base',
      lesao:    'Preciso de comprometimento máximo no DM para voltar logo',
      evolucao: 'Se quer subir pro profissional, precisa mostrar mais nos treinos',
      carreira: 'Sem ilusão: vamos alinhar o que você precisa provar aqui'
    }
  };
  const pickVar = (arr, p, salt) => {
    const idx = Math.abs(((p && p.id ? String(p.id).split('').reduce((a, ch) => a + ch.charCodeAt(0), 0) : 0) + (S ? (S.dia || 0) : 0) + (salt || 0))) % arr.length;
    return arr[idx];
  };

  const _tc = temasConversa;
  temasConversa = function(p, base){
    const t = _tc.apply(this, arguments);
    try {
      const tom = (ui && ui.conversa && ui.conversa.tom) || 'calmo';
      const mapa = ROTULOS_TOM[tom] || ROTULOS_TOM.calmo;
      if (!base) {
        if ((p.lesao || 0) > 0) t.unshift(['lesao', mapa.lesao]);
        else if (!p.preJogoDia || p.preJogoDia !== `${S.temporada}-${S.dia}`) t.unshift(['prejogo', mapa.prejogo]);
        if (!p.metaPessoal || p.metaPessoal.temp !== S.temporada) t.push(['meta', mapa.meta]);
        if (p.age >= 29 && !p.mentorDe && jovensPara(p).length) t.push(['mentor', mapa.mentor]);
        const emprestado = p.emp !== undefined && p.emp !== null && p.emp !== S.user && S.teams && S.teams[p.emp];
        if (emprestado) {
          for (let i = t.length - 1; i >= 0; i--) if (t[i][0] === 'contrato' || t[i][0] === 'papel') t.splice(i, 1);
          t.unshift(['emp_compra', 'Quer ficar de vez? Vamos negociar a compra']);
          t.unshift(['emp_voltar', 'Como você está se sentindo emprestado?']);
        }
      }
      return t.map(([k, n]) => [k, mapa[k] || n]);
    } catch (e) {}
    return t;
  };
  function jovensPara(p){
    const m = meu(), grupo = x => x.pos === 'GOL' ? 'g' : /ZAG|LAT|LD|LE/.test(x.pos) ? 'd' : /VOL|MC|MEI|ME|MD/.test(x.pos) ? 'm' : 'a';
    return (m.players || []).filter(j => j.id !== p.id && j.age <= 21 && !j.mentor).sort((a, b) => (grupo(a) === grupo(p) ? -1 : 0) - (grupo(b) === grupo(p) ? -1 : 0) || (b.pot || 0) - (a.pot || 0)).slice(0, 3);
  }
  const _et = escolherTema;
  escolherTema = function(tema){
    const c = ui.conversa; if (!c) return;
    const p = acharJogConversa(c), m = meu(); if (!p || c.ja) return;
    const tom = c.tom || 'calmo';
    const amb = p.per?.amb ?? 3, leal = p.per?.leal ?? 3, gan = p.per?.gan ?? 3, mor = p.morale ?? 60;
    const bt = bonusTom(tom, p);

    if (!['meta', 'mentor', 'lesao', 'prejogo', 'emp_compra', 'emp_voltar'].includes(tema)) {
      const rOrig = _et.apply(this, arguments);
      try {
        // Personaliza a última fala do jogador conforme o Tom escolhido + personalidade
        const ultJog = (c.linhas || []).slice().reverse().find(l => l.de === 'jog');
        if (ultJog) {
          if (tema === 'sentir') {
            if (tom === 'firme') {
              ultJog.txt = amb >= 4
                ? pickVar([
                    `Gosto de cobrança direta, professor. ${mor < 50 ? 'Não estou satisfeito com meu momento, mas vou responder em campo.' : 'Pode cobrar forte — é assim que eu cresço.'}`,
                    `Sem desculpa, professor. Se acha que dá para entregar mais, vou dobrar a intensidade já no próximo treino.`
                  ], p, 1)
                : p.age <= 20
                  ? `Fiquei meio tenso com a cobrança, professor... estou tentando fazer tudo certo, mas sinto a pressão.`
                  : pickVar([
                      `Entendi o recado, professor. ${mor < 50 ? 'Também ando incomodado e quero virar essa página.' : 'Não estou relaxado não, pode cobrar que eu aguento.'}`,
                      `Ok, professor, papo reto recebido. Vou mostrar resposta dentro das quatro linhas.`
                    ], p, 2);
            } else if (tom === 'motivador') {
              ultJog.txt = pickVar([
                `Ouvir isso de você dá um gás absurdo, professor! ${mor >= 70 ? 'Estou sentindo que essa fase vai ser inesquecível.' : 'Estava precisando desse voto de confiança pra soltar meu futebol.'}`,
                `É disso que eu precisava ouvir! Estou com fome de jogo e pronto pra arrebentar quando você precisar.`
              ], p, 3);
            } else if (mor >= 70 && !(p.energy <= 50)) {
              ultJog.txt = pickVar([
                `Estou super à vontade aqui, professor. Ambiente leve ajuda demais a render em campo.`,
                `Me sinto em casa no clube, professor. ${leal >= 4 ? 'Vestir essa camisa é um prazer todos os dias.' : 'O grupo me acolheu muito bem.'}`
              ], p, 4);
            }
          } else if (tema === 'papel') {
            if (tom === 'firme') {
              ultJog.txt = p.papel === 'Titular'
                ? (amb >= 4 ? `Eu sei que ninguém tem cadeira cativa, professor. Vou defender minha vaga com unhas e dentes.` : `Calma, professor, eu tenho entregado em campo... mas entendi que ninguém pode baixar a guarda.`)
                : (amb >= 4 ? `Eu treino pra ser titular, professor! Me dá uma sequência de verdade que eu provo em campo.` : `Entendi, professor. Vou trabalhar quieto até conquistar meu espaço.`);
            } else if (tom === 'motivador') {
              ultJog.txt = p.papel === 'Titular'
                ? `Pode deixar comigo! Quero ser referência desse time e puxar o elenco junto.`
                : `Isso me anima muito, professor! Quero brigar forte por minutos e provar que posso ser titular.`;
            }
          } else if (tema === 'contrato') {
            if (tom === 'firme') {
              ultJog.txt = gan >= 4
                ? `Com todo respeito, professor, eu sei o meu valor no mercado. Se o clube não valorizar, outros vão.`
                : `Justo, professor. Primeiro eu entrego em campo, depois a gente senta pra falar de números.`;
            } else if (tom === 'motivador') {
              ultJog.txt = leal >= 4
                ? `Meu desejo é construir uma história longa aqui! Se o projeto seguir ambicioso, eu quero ficar.`
                : `Gosto de ouvir que faço parte do projeto grande. Vamos alinhar isso direitinho com o clube.`;
            }
          } else if (tema === 'elogiar') {
            if (tom === 'firme') {
              ultJog.txt = amb >= 4 ? `Pode ficar tranquilo que eu não me acomodo, professor. Quero sempre o próximo nível.` : `Entendi, professor. Vou manter os pés no chão e seguir trabalhando.`;
              if (bt.mor) { efeitoMoral(p, bt.mor, c); c.extra = (c.extra ? c.extra + ' · ' : '') + bt.txt; }
            } else if (tom === 'motivador') {
              ultJog.txt = `Valeu demais, professor! Isso só aumenta minha vontade de decidir os próximos jogos!`;
              if (bt.mor) { efeitoMoral(p, bt.mor, c); c.extra = (c.extra ? c.extra + ' · ' : '') + bt.txt; }
            }
          } else if (tema === 'cobrar') {
            if (tom === 'calmo') {
              ultJog.txt = `Obrigado por conversar numa boa, professor. Eu sei que caí de rendimento e vou corrigir isso.`;
            } else if (tom === 'motivador') {
              ultJog.txt = `Você tem razão, eu posso muito mais que isso. No próximo jogo vou dar a resposta que você espera!`;
            } else if (tom === 'firme') {
              ultJog.txt = amb >= 4 ? `Cobrança justa, professor. Eu mesmo estou puto comigo. Vou dar a volta por cima já.` : `Pesado ouvir isso, professor... mas vou engolir seco e trabalhar mais.`;
            }
            if (bt.mor) { efeitoMoral(p, bt.mor, c); c.extra = (c.extra ? c.extra + ' · ' : '') + bt.txt; }
          }
          salvar(); renderModal();
        }
      } catch (e) {}
      return rOrig;
    }

    const T = Object.fromEntries(temasConversa(p, c.base)); falaVoce(c, T[tema]); c.tema = tema;
    p.conversouDia = `${S.temporada}-${S.dia}`;
    if (tema === 'prejogo') {
      if (tom === 'firme') {
        falaJog(c, amb >= 4
          ? 'Pode cobrar mesmo, professor! Jogo assim eu entro pilhado. O que você quer que eu faça lá dentro?'
          : p.age <= 20
            ? 'Tá certo, professor... vou me concentrar ao máximo para não errar. Qual é a ordem exata?'
            : 'Recado dado, professor. Não vai faltar seriedade. Qual é a minha missão nesse jogo?');
      } else if (tom === 'motivador') {
        falaJog(c, 'Adorei o clima, professor! Estou com sangue nos olhos pro próximo jogo. Como você quer que eu entre?');
      } else {
        falaJog(c, mor >= 65
          ? 'Estou tranquilo e focado pro próximo jogo, professor. O que você espera de mim em campo?'
          : 'Bom conversar assim sem peso, professor. Ando um pouco pressionado — qual é a orientação?');
      }
      c.opcoes = tom === 'firme'
        ? [
            ['pre-decide', '“Quero personalidade: pegue a bola e decida esse jogo”'],
            ['pre-raca', '“Não aceito perder dividida — entrega máxima 90 minutos”'],
            ['pre-leve', '“Faça o simples bem feito, sem inventar moda”']
          ]
        : tom === 'motivador'
          ? [
              ['pre-decide', '“Hoje é o seu dia! Chama a responsabilidade e brilha”'],
              ['pre-leve', '“Confio no seu talento — joga solto e aproveita o jogo”'],
              ['pre-raca', '“Contagia o estádio com sua raça do começo ao fim!”']
            ]
          : [
              ['pre-decide', '“Você decide hoje — chama a responsabilidade”'],
              ['pre-leve', '“Jogue leve, sem peso nenhum nas costas”'],
              ['pre-raca', '“Quero entrega máxima na marcação e raça”']
            ];
    } else if (tema === 'meta') {
      const alvo = ataque(p) ? Math.max(golsTemp(p) + 3, Math.round((p.ovr - 55) / 2.2)) : Math.max((p.cj || 0) + 8, 25);
      c.meta = ataque(p) ? { tipo: 'gols', alvo } : { tipo: 'jogos', alvo };
      if (tom === 'firme') {
        falaJog(c, ataque(p)
          ? `Já que é para falar em números, professor: eu me comprometo a chegar em ${alvo} gols (hoje tenho ${golsTemp(p)}). Pode me cobrar.`
          : `Vou provar em campo: quero bater pelo menos ${alvo} jogos em alto nível (hoje tenho ${p.cj || 0}).`);
      } else if (tom === 'motivador') {
        falaJog(c, ataque(p)
          ? `Se você me banca, eu miro alto: ${alvo} gols nessa temporada${amb >= 4 ? ' e briga pela artilharia' : ''}! Hoje já tenho ${golsTemp(p)}.`
          : `Com esse apoio eu quero ser pilar do time: pelo menos ${alvo} partidas jogando muito (hoje tenho ${p.cj || 0}).`);
      } else {
        falaJog(c, ataque(p) ? `Quero fazer ${alvo} gols nesta temporada${amb >= 4 ? ' e brigar pela artilharia' : ''}. Hoje tenho ${golsTemp(p)}.` : `Quero jogar pelo menos ${alvo} partidas e ser importante. Hoje tenho ${p.cj || 0}.`);
      }
      c.opcoes = [['meta-apoio', 'Vou te ajudar a chegar lá'], ['meta-coletivo', 'O coletivo vem primeiro']];
    } else if (tema === 'emp_compra') {
      const dono = S.teams[p.emp] ? S.teams[p.emp].name : 'clube dono';
      const bem = mor >= 55 && (golsTemp(p) + (p.ast || 0) >= 2 || (p.cj || 0) >= 8);
      falaJog(c, bem
        ? (tom === 'firme'
          ? `Quero ficar, professor. Fala com o ${dono} e resolve a minha compra: eu já me sinto do clube.`
          : `Eu me adaptei bem aqui, quero ficar de vez. Pode conversar com o ${dono} sobre a compra?`)
        : 'Ainda não sei se é a hora. Quero provar mais antes de pedir isso.');
      c.opcoes = [['emp-compra-sim', 'Vamos tentar negociar a compra'], ['emp-compra-nao', 'Vamos esperar o fim do empréstimo']];
    } else if (tema === 'emp_voltar') {
      const dono = S.teams[p.emp] ? S.teams[p.emp].name : 'clube dono';
      falaJog(c, mor >= 50
        ? 'Estou bem, aprendendo bastante. O ritmo aqui é diferente.'
        : `Sinto falta de jogar no ritmo do ${dono}. Não sei se estou rendendo como eles esperam.`);
      c.opcoes = [['emp-voltar-ok', 'Continue assim, você tem espaço'], ['emp-voltar-cobrar', 'Se não render, você volta ao ' + dono]];
    } else if (tema === 'mentor') {
      const js = jovensPara(p);
      falaJog(c, tom === 'firme'
        ? 'Aceito a cobrança de liderança, professor. Qual garoto precisa de pulso firme nos treinos?'
        : tom === 'motivador'
          ? 'Vai ser um baita prazer passar experiência pra molecada! Quem você quer que eu adote?'
          : (mor >= 50 ? 'Seria uma honra, professor. Quem você quer que eu acompanhe?' : 'Posso ajudar, mas ando meio desanimado. Quem seria?'));
      c.opcoes = js.map(j => [`mentor:${j.id}`, `${j.name} (${j.pos}, ${j.age} anos)`]);
    } else {
      falaJog(c, tom === 'firme'
        ? `Faltam ${p.lesao} rodada${p.lesao > 1 ? 's' : ''}, professor. Estou fazendo dois turnos no DM para voltar o mais rápido possível.`
        : `Ainda faltam ${p.lesao} rodada${p.lesao > 1 ? 's' : ''}, professor. Estou fazendo tudo que o departamento médico pede.`);
      c.opcoes = [['lesao-calma', 'Sem pressa, volte 100%'], ['lesao-pressa', 'Preciso de você o quanto antes']];
    }
    salvar(); renderModal();
  };
  const _rc = responderConversa;
  responderConversa = function(op){
    const c = ui.conversa; if (!c) return;
    const pAntes = acharJogConversa(c);
    const bt = pAntes ? bonusTom(c.tom || 'calmo', pAntes) : { mor: 0, forma: 0, txt: '' };
    const novo = op.startsWith('mentor:') || ['meta-apoio', 'meta-coletivo', 'lesao-calma', 'lesao-pressa', 'pre-decide', 'pre-leve', 'pre-raca', 'emp-compra-sim', 'emp-compra-nao', 'emp-voltar-ok', 'emp-voltar-cobrar'].includes(op);
    if (!novo) {
      const rOrig = _rc.apply(this, arguments);
      try {
        if (pAntes && (bt.mor || bt.forma)) {
          if (bt.mor) { pAntes.morale = C((pAntes.morale ?? 60) + bt.mor, 5, 100); c.efeito = (c.efeito || 0) + bt.mor; }
          if (bt.forma) pAntes.bonusFormaProx = (pAntes.bonusFormaProx || 0) + bt.forma;
          c.extra = (c.extra ? c.extra + ' · ' : '') + bt.txt;
          salvar(); renderModal();
        }
      } catch (e) {}
      return rOrig;
    }
    const p = pAntes, m = meu(); if (!p) return;
    const txt = (c.opcoes || []).find(x => x[0] === op); if (txt) falaVoce(c, txt[1]); c.opcoes = null;
    const amb = p.per?.amb ?? 3, leal = p.per?.leal ?? 3, morAt = p.morale ?? 60;
    if (op === 'pre-decide') {
      p.preJogoDia = `${S.temporada}-${S.dia}`;
      if (p.ovr >= 75 || amb >= 4) {
        falaJog(c, 'Pode deixar comigo, professor! Eu gosto desse tipo de jogo grande. Vou resolver lá dentro.');
        efeitoMoral(p, 5 + bt.mor, c); p.bonusFormaProx = (p.bonusFormaProx || 0) + 4 + bt.forma;
        c.extra = `🔥 ${p.name} entrou no modo decisivo (+4 forma no próximo jogo)! ${bt.txt}`;
      } else if (p.age <= 20 && amb <= 2) {
        falaJog(c, 'Nossa, professor... muita responsabilidade. Vou tentar não errar.');
        efeitoMoral(p, -2 + bt.mor, c); p.bonusFormaProx = (p.bonusFormaProx || 0) - 2 + bt.forma;
        c.extra = `⚠️ A cobrança pesou em ${p.name} (−2 forma no próximo jogo). ${bt.txt}`;
      } else {
        falaJog(c, 'Obrigado pela confiança, professor. Vou dar o meu máximo!');
        efeitoMoral(p, 3 + bt.mor, c); p.bonusFormaProx = (p.bonusFormaProx || 0) + 2 + bt.forma;
        c.extra = `✅ ${p.name} vai motivado para o próximo jogo (+2 forma). ${bt.txt}`;
      }
    } else if (op === 'pre-leve') {
      p.preJogoDia = `${S.temporada}-${S.dia}`;
      const f = (p.age <= 22 || morAt < 55) ? 3 : 1.5;
      const dm = (p.age <= 22 || morAt < 55) ? 5 : 3;
      falaJog(c, 'Isso tira um peso enorme das costas, professor. Vou jogar solto!');
      efeitoMoral(p, dm + bt.mor, c); p.bonusFormaProx = (p.bonusFormaProx || 0) + f + bt.forma;
      c.extra = `✨ ${p.name} vai leve e confiante para o próximo jogo (+${f} forma). ${bt.txt}`;
    } else if (op === 'pre-raca') {
      p.preJogoDia = `${S.temporada}-${S.dia}`;
      const f = leal >= 3 ? 2.5 : 1;
      const dm = leal >= 3 ? 3 : 1;
      falaJog(c, 'Pode contar com raça do primeiro ao último minuto, professor!');
      efeitoMoral(p, dm + bt.mor, c); p.bonusFormaProx = (p.bonusFormaProx || 0) + f + bt.forma;
      c.extra = `💪 ${p.name} prometeu entrega máxima no próximo jogo (+${f} forma). ${bt.txt}`;
    } else if (op === 'meta-apoio') { falaJog(c, 'Valeu, professor! Agora é correr atrás.'); efeitoMoral(p, 6 + bt.mor, c); p.metaPessoal = Object.assign({ temp: S.temporada, ok: false }, c.meta); c.extra = `Meta de ${p.name}: ${c.meta.alvo} ${c.meta.tipo} na temporada. ${bt.txt}`; }
    else if (op === 'emp-compra-sim') { falaJog(c, 'Obrigado, professor. Se o clube aceitar, eu fico de vez.'); efeitoMoral(p, 3 + bt.mor, c); p.querComprar = `${S.temporada}-${S.dia}`; c.extra = `💼 ${p.name} quer ficar de vez. Abra "Negociar compra" na ficha dele para fazer a proposta ao ${S.teams[p.emp] ? S.teams[p.emp].name : 'clube dono'}.`; }
    else if (op === 'emp-compra-nao') { falaJog(c, 'Tudo bem. Termino o empréstimo e a gente vê.'); efeitoMoral(p, bt.mor, c); c.extra = bt.txt; }
    else if (op === 'emp-voltar-ok') { falaJog(c, 'Vou seguir firme, pode contar comigo.'); efeitoMoral(p, 2 + bt.mor, c); c.extra = bt.txt; }
    else if (op === 'emp-voltar-cobrar') { falaJog(c, 'Entendo. Vou dar o meu melhor para provar que mereço ficar.'); efeitoMoral(p, -1 + bt.mor, c); c.extra = bt.txt; }
    else if (op === 'meta-coletivo') { falaJog(c, amb >= 4 ? 'Entendo, mas eu quero mais para a minha carreira.' : 'Claro, o time em primeiro lugar.'); efeitoMoral(p, (amb >= 4 ? -4 : 1) + bt.mor, c); c.extra = bt.txt; }
    else if (op === 'lesao-calma') { falaJog(c, 'Obrigado pela confiança. Volto melhor.'); efeitoMoral(p, 4 + bt.mor, c); c.extra = bt.txt; }
    else if (op === 'lesao-pressa') { falaJog(c, leal >= 4 ? 'Vou acelerar, pode contar comigo.' : 'Vou tentar... mas não quero me machucar de novo.'); efeitoMoral(p, (leal >= 4 ? 1 : -3) + bt.mor, c); p.lesao = Math.max(1, (p.lesao || 1) - 1); p.recaida = (p.recaida || 0) + 1; c.extra = `${p.name} volta 1 rodada antes, mas com mais risco de se lesionar de novo. ${bt.txt}`; }
    else {
      const j = (m.players || []).find(x => String(x.id) === op.slice(7));
      if (j) { try { if (!S.vestiario) S.vestiario = { grupos: {} }; if (!Array.isArray(S.vestiario.ment)) S.vestiario.ment = []; if (!S.vestiario.ment.some(x => String(x.jovem) === String(j.id))) S.vestiario.ment.push({ mentor: p.id, jovem: j.id, desde: S.dia, ganho: 0, pot: 0 }); } catch (e) {} p.mentorDe = j.id; j.mentor = p.id; falaJog(c, `Pode deixar. Vou ficar de olho no ${String(j.name).split(' ')[0]} nos treinos.`); efeitoMoral(p, 5 + bt.mor, c); j.morale = C((j.morale ?? 60) + 4, 5, 100); c.extra = `${p.name} agora é mentor de ${j.name}: o jovem evolui 15% mais no treino especial. ${bt.txt}`; }
    }
    fecharConversa(c); salvar(); renderModal();
  };

  // Aplica o bônus real de forma da conversa pré-jogo 1-a-1 quando a próxima partida começa!
  if (typeof minuto === 'function') {
    const _mnCv = minuto;
    window.minuto = minuto = function(pt) {
      try {
        if (pt && !pt._cvPreAplicado && pt.lados && (pt.h === S.user || pt.a === S.user)) {
          pt._cvPreAplicado = 1;
          const k = pt.h === S.user ? 'h' : 'a', L = pt.lados[k], t = S.teams[L.tid];
          if (t && Array.isArray(t.players)) {
            t.players.forEach(p => {
              if (p && p.bonusFormaProx) {
                const bf = p.bonusFormaProx;
                delete p.bonusFormaProx;
                if (L.campo && L.campo.includes(p.id)) {
                  L.forma = L.forma || {};
                  L.forma[p.id] = (L.forma[p.id] || 0) + bf;
                  if (typeof lance === 'function' && Math.abs(bf) >= 1.5) {
                    lance(pt, 'info', bf > 0
                      ? `💬 Papo reservado surtiu efeito: ${p.name} entrou ligado no jogo (+${bf.toFixed(1)} forma)!`
                      : `💬 ${p.name} pareceu sentir o peso da conversa pré-jogo (${bf.toFixed(1)} forma).`);
                  }
                }
              }
            });
          }
        }
      } catch (e) {}
      return _mnCv.apply(this, arguments);
    };
  }

  // mentoria entra no cálculo do treino especial (ficha-fm.js usa ganhoPrevisto)
  if (typeof ganhoPrevisto === 'function') {
    const _gp = ganhoPrevisto;
    ganhoPrevisto = function(p, alvo, dias){
      const g = _gp.apply(this, arguments);
      try { if (p && p.mentor && g && g.pts && !String(alvo).startsWith('pos:')) { const pts = Math.max(g.pts, Math.round(g.pts * 1.15 + .2)); return Object.assign({}, g, { pts, txt: g.txt.replace(/^\+\d+/, '+' + pts) + ' (com mentor)' }); } } catch (e) {}
      return g;
    };
  }

  // meta pessoal cumprida
  if (typeof posResultadoUsuario === 'function') {
    const _pr = posResultadoUsuario;
    posResultadoUsuario = function(){
      const r = _pr.apply(this, arguments);
      try {
        (meu().players || []).forEach(p => {
          const mt = p.metaPessoal; if (!mt || mt.ok || mt.temp !== S.temporada) return;
          const atual = mt.tipo === 'gols' ? golsTemp(p) : (p.cj || 0);
          if (atual >= mt.alvo) { mt.ok = true; p.morale = C((p.morale ?? 60) + 12, 5, 100); inbox('jog', `${p.name} bateu a meta pessoal`, `${mt.alvo} ${mt.tipo} na temporada. Ele agradece o apoio: moral ${p.morale}.`); }
        });
      } catch (e) {}
      return r;
    };
  }

  /* ---------- janela de conversa redesenhada (v4.10) ---------- */
  const ICO_TEMA = { prejogo: '🔥', sentir: '💬', papel: '📋', contrato: '✍️', cobrar: '⚠️', elogiar: '👏', meta: '🎯', mentor: '🧑‍🏫', lesao: '🩺', evolucao: '📈', carreira: '🧭', emp_compra: '💼', emp_voltar: '🔄' };
  const TONS = [['calmo', '🤝 Amigável'], ['motivador', '🎯 Motivador'], ['firme', '🔥 Cobrança Firme']];
  const humor = m => m >= 75 ? ['Muito feliz', '#16a34a', '😃'] : m >= 55 ? ['Satisfeito', '#22c55e', '🙂'] : m >= 35 ? ['Incomodado', '#d97706', '😐'] : ['Insatisfeito', '#dc2626', '😠'];
  function porque(p){
    const m = p.morale ?? 60; if (m >= 45) return '';
    if ((p.bancoCont || 0) >= 3) return 'Perdeu espaço no time e quer jogar mais.';
    if (p.sonho) return 'Sonha em jogar na Europa.';
    if ((p.anos || 2) <= 1 && p.emp === undefined) return 'Último ano de contrato, inseguro com o futuro.';
    if (p.aVenda) return 'Sabe que está na lista de venda.';
    const n = (p.notas || []).slice(-3).map(Number); if (n.length >= 2 && n.reduce((a, b) => a + b, 0) / n.length < 6.2) return 'Fase ruim, sem confiança.';
    return 'Anda insatisfeito no clube.';
  }
  const _pc = popupConversa;
  popupConversa = function(){
    const c = ui.conversa;
    try {
      if (!c || (c.posRecusa && !c.fim && !c.tema)) return _pc.apply(this, arguments);
      const p = acharJogConversa(c), m = meu(); if (!p) { ui.conversa = null; return ''; }
      if (typeof ensurePer === 'function') ensurePer(p);
      c.tom = c.tom || 'calmo'; c.linhas = c.linhas || [];
      const mor = p.morale ?? 60, [hTxt, hCor, hEmo] = humor(mor), pq = porque(p);
      const nomeCurto = String(p.name).split(' ')[0];
      let tags = (typeof perfilTags === 'function' ? perfilTags(p) : []).map(([n, d]) => `<span class="cvx-chip" title="${E(d)}">${E(n)}</span>`).join('');
      try { const L = (m.players || []).slice().sort((a, b) => (b.ovr + Math.max(0, b.age - 28) * 1.5) - (a.ovr + Math.max(0, a.age - 28) * 1.5)).slice(0, 4).map(x => x.id); if (L.includes(p.id)) tags = `<span class="cvx-chip lider">Líder do vestiário</span>` + tags; } catch (e) {}
      if (p.mentorDe) { const j = (m.players || []).find(x => x.id === p.mentorDe); if (j) tags += `<span class="cvx-chip">Mentor de ${E(j.name)}</span>`; }
      if (p.mentor) { const v = (m.players || []).find(x => x.id === p.mentor); if (v) tags += `<span class="cvx-chip">Mentor: ${E(v.name)}</span>`; }
      if (p.metaPessoal && p.metaPessoal.temp === S.temporada) { const mt = p.metaPessoal, at = mt.tipo === 'gols' ? golsTemp(p) : (p.cj || 0); tags += `<span class="cvx-chip">Meta ${at}/${mt.alvo} ${mt.tipo}${mt.ok ? ' ✓' : ''}</span>`; }
      const posTxt = (typeof POS_DET !== 'undefined' && POS_DET[p.pos]) || p.pos;
      const topo = `<div class="cvx-topo">
        <div class="cvx-cam">${typeof camisa === 'function' ? camisa(m, p.num || '', 54, p.name) : ''}</div>
        <div class="cvx-id"><span class="cvx-k">Conversa reservada</span><h2 id="conv-t">${E(p.name)}</h2>
          <div class="cvx-sub">${E(posTxt)} · ${p.age} anos · ${c.base ? 'Sub-23' : E(p.papel || 'Rotação')} · overall ${p.ovr}</div>
          <div class="cvx-chips">${tags}</div></div>
        <div class="cvx-moral" style="--c:${hCor}"><span class="cvx-emo">${hEmo}</span><b>${mor}</b><small>${hTxt}</small><div class="cvx-mbar"><i style="width:${mor}%"></i></div></div>
        <button class="cvx-x" data-acao="fechar-conv" aria-label="Fechar">×</button>
      </div>${pq ? `<div class="cvx-pq"><b>Por que ele está assim:</b> ${E(pq)}</div>` : ''}`;
      const ini = s => String(s).split(' ').map(x => x[0]).join('').slice(0, 2).toUpperCase();
      const chat = c.linhas.length ? c.linhas.map(l => l.de === 'voce'
        ? `<div class="cvx-l eu"><div class="cvx-b">${E(l.txt)}</div></div>`
        : `<div class="cvx-l ele"><span class="cvx-av" style="background:${m.c1 || '#0f172a'}">${E(ini(p.name))}</span><div class="cvx-b">${E(l.txt)}</div></div>`).join('')
        : `<div class="cvx-sis">Você chama ${E(nomeCurto)} para uma conversa reservada na sua sala.</div>`;
      const btPrev = bonusTom(c.tom, p);
      const tom = `<div class="cvx-tom"><span>Tom</span><div class="cvx-seg">${TONS.map(([k, n]) => `<button type="button" class="${c.tom === k ? 'on' : ''}" onclick="if(ui.conversa){ui.conversa.tom='${k}';renderModal();}">${n}</button>`).join('')}</div></div>${btPrev.txt ? `<div style="margin:-6px 0 10px;font-size:.73rem;font-weight:700;color:${btPrev.mor < 0 ? '#dc2626' : btPrev.mor > 0 ? '#15803d' : '#64748b'}">${E(btPrev.txt)}</div>` : ''}`;
      let corpo = '';
      if (c.ja && !c.linhas.length) corpo = `<p class="cvx-info">Vocês já conversaram nesta rodada. Fale com ele de novo depois do próximo jogo.</p><div class="cvx-acoes"><button class="btn cta" data-acao="fechar-conv">Fechar</button></div>`;
      else if (!c.tema && !c.fim) {
        const temas = temasConversa(p, c.base);
        const rumor = (S.rumores || []).find(r => String(r.pid) === String(p.id) && !r.desmentido && !r.conversado && r.estado !== 'desmentido' && r.estado !== 'conversado');
        corpo = `${tom}${rumor ? `<div class="cvx-rumor"><b>📰 Rumor: ${E(rumor.destino || 'exterior')} está de olho</b><div class="cvx-rumor-b"><button type="button" class="btn peq" onclick="responderRumorConversa('ficar')">Você é inegociável</button><button type="button" class="btn peq" onclick="responderRumorConversa('janela')">Foco agora, conversamos na janela</button><button type="button" class="btn peq" onclick="responderRumorConversa('liberar')">Se vier proposta justa, libero</button></div></div>` : ''}
          <p class="cvx-q">Sobre o que você quer falar?</p>
          <div class="cvx-temas">${temas.map(([k, n]) => `<button class="cvx-tema" data-acao="conv-tema" data-v="${k}"><span>${ICO_TEMA[k] || '💬'}</span>${E(n)}</button>`).join('')}</div>
          <div class="cvx-livre"><input type="text" id="conv-input-livre" placeholder="Ou escreva o que quer dizer para ${E(nomeCurto)}…"><button type="button" class="btn peq" onclick="falarComLivre()">Falar</button></div>`;
      } else if (c.opcoes && !c.fim) {
        corpo = `${tom}<p class="cvx-q">Sua resposta</p><div class="cvx-ops">${c.opcoes.map(([k, n]) => { const pv = previa(k, p);
          return `<button class="cvx-op" data-acao="conv-resp" data-v="${k}"><span class="t">${E(n)}</span>${pv ? `<span class="fx">${pv.map(x => `<i class="${/[−-]\d|se quebrar|risco/.test(x) ? 'neg' : /\+/.test(x) ? 'pos' : ''}">${E(x)}</i>`).join('')}</span>` : ''}</button>`; }).join('')}</div>`;
      } else {
        const ef = c.efeito || 0, antes = C(mor - ef, 0, 100), [h2, c2] = humor(mor);
        corpo = `<div class="cvx-res"><div class="cvx-res-n"><span>Moral</span><b>${antes} <i>→</i> <em style="color:${c2}">${mor}</em></b><small class="${ef > 0 ? 'pos' : ef < 0 ? 'neg' : ''}">${ef > 0 ? '+' : ''}${ef || 0} · ${h2}</small></div>
          ${c.extra ? `<p class="cvx-extra">${E(c.extra)}</p>` : ''}</div>
          <div class="cvx-acoes">${c.renovar ? `<button class="btn cta" data-acao="conv-renovar">Abrir renovação</button>` : ''}<button class="btn ${c.renovar ? '' : 'cta'}" data-acao="fechar-conv">Encerrar conversa</button></div>`;
      }
      return `<div class="modal" data-acao="fundo-conv"><div class="modal-box cvx" role="dialog" aria-modal="true" aria-labelledby="conv-t">
        ${topo}<div class="conversa cvx-chat">${chat}</div><div class="cvx-corpo">${corpo}</div></div></div>`;
    } catch (e) { console.warn('conversa', e); return _pc.apply(this, arguments); }
  };

  /* ---------- reunião com o elenco ---------- */
  const DISCURSOS = [['confio', '“Confio em vocês”', 'Apoio: funciona melhor depois de derrotas'], ['inaceitavel', '“Isso é inaceitável”', 'Cobrança: os ambiciosos gostam, os chateados pioram'], ['meta', '“Foco na meta”', 'Lembrar o objetivo: bom quando o time está no caminho']];
  function podeReunir(){ return !S.reuniaoDia || S.dia - S.reuniaoDia >= 7; }
  function reuniao(tipo){
    const m = meu(), ps = m.players || [], res = ((S.emprego && S.emprego.res) || []).slice(-3), d = res.filter(x => x === 'D').length, v = res.filter(x => x === 'V').length;
    let pos = 0; try { pos = classDiv(m.div).findIndex(t => t.id === S.user) + 1; } catch (e) {}
    const noCaminho = S.meta && pos && pos <= S.meta.pos;
    const L = new Set(ps.slice().sort((a, b) => (b.ovr + Math.max(0, b.age - 28) * 1.5) - (a.ovr + Math.max(0, a.age - 28) * 1.5)).slice(0, 4).map(x => x.id));
    let gost = 0, nao = 0; const lid = [];
    ps.forEach(p => {
      const amb = p.per?.amb ?? 3, mor = p.morale ?? 60; let dlt = 0;
      if (tipo === 'confio') dlt = d >= 2 ? 6 : v >= 2 ? 1 : 3;
      else if (tipo === 'inaceitavel') dlt = v >= 2 ? -5 : amb >= 4 ? 4 : mor < 40 ? -6 : -1;
      else dlt = noCaminho ? 4 : -2;
      if (L.has(p.id)) { dlt = Math.round(dlt * 1.3); lid.push([p.name, dlt]); }
      p.morale = C(mor + dlt, 5, 100); if (dlt > 0) gost++; else if (dlt < 0) nao++;
    });
    S.reuniaoDia = S.dia;
    const ld = lid.map(([n, x]) => `${n} (${x > 0 ? '+' : ''}${x})`).join(', ');
    const txt = `${gost} jogador${gost !== 1 ? 'es' : ''} gostaram${nao ? `, ${nao} não` : ''}. Líderes: ${ld}.`;
    inbox('jog', 'Reunião com o elenco', txt);
    ui.reuniao = { feita: true, txt, tipo };
    try { salvar(); } catch (e) {}
    render(); renderReuniao();
  }
  function renderReuniao(){
    let el = document.getElementById('cv-reuniao');
    if (!ui.reuniao) { if (el) el.remove(); return; }
    if (!el) { el = document.createElement('div'); el.id = 'cv-reuniao'; document.body.appendChild(el); }
    const r = ui.reuniao, pode = podeReunir();
    el.innerHTML = `<div class="modal" data-cv="fechar"><div class="modal-box cv-box" role="dialog" aria-modal="true">
      <h2 style="margin:0 0 4px">Reunião com o elenco</h2>
      <p class="mudo" style="margin:0 0 12px">Fale com o grupo todo. Cada jogador reage pela personalidade e pelo momento do time; os líderes puxam os outros. Uma reunião por semana.</p>
      ${r.feita ? `<div class="cv-res"><b>Resultado</b><p>${E(r.txt)}</p></div><div style="text-align:right;margin-top:12px"><button class="btn cta" data-cv="fechar">Fechar</button></div>`
        : !pode ? `<p class="cv-res">Você já reuniu o elenco nesta semana. Espere alguns dias.</p><div style="text-align:right;margin-top:12px"><button class="btn" data-cv="fechar">Fechar</button></div>`
        : `<div class="cv-disc">${DISCURSOS.map(([k, t, s]) => `<button class="btn cv-op" data-cv="${k}"><b>${t}</b><small><i>${s}</i></small></button>`).join('')}</div><div style="text-align:right;margin-top:12px"><button class="btn" data-cv="fechar">Cancelar</button></div>`}
    </div></div>`;
  }
  window.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('[data-cv]'); if (!b) return;
    const a = b.dataset.cv;
    if (a === 'fechar') { if (e.target !== b && b.classList.contains('modal')) return; ui.reuniao = null; renderReuniao(); return; }
    if (a === 'abrir') { ui.reuniao = { feita: false }; renderReuniao(); return; }
    if (DISCURSOS.some(([k]) => k === a)) reuniao(a);
  }, true);
  // a reunião de equipe e as mentorias ficam na tela Vestiário (que já existia); o botão leva para lá
  window.FV_REUNIAO_BTN = () => `<button type="button" class="btn peq cv-reu" onclick="tela='vestiario';render();window.scrollTo(0,0)">👥 Vestiário e reunião com o elenco</button>`;

  const css = document.createElement('style');
  css.id = 'conversas-css';
  css.textContent = `
  .cv-op{display:flex !important;flex-direction:column !important;align-items:flex-start !important;text-align:left !important;gap:3px;width:100% !important;height:auto !important;padding:9px 12px !important;white-space:normal !important;border-radius:12px !important}
  .cv-op b{font-weight:700;font-size:.86rem;color:var(--ink,#0f172a)}
  .cv-op small{display:flex;flex-wrap:wrap;gap:4px}
  .cv-op small i{font-style:normal;font-size:.7rem;font-weight:700;padding:1px 7px;border-radius:999px;background:#F1F5F9;color:#475569}
  .cv-op small i.pos{background:#dcfce7;color:#15803d}.cv-op small i.neg{background:#fee2e2;color:#b91c1c}
  .modal-box .temas:has(.cv-op){display:grid !important;grid-template-columns:1fr 1fr;gap:8px}
  .cv-lider{background:#fef3c7 !important;color:#92400e !important}
  .cv-box{width:min(560px,100%);padding:20px 22px}
  .cv-disc{display:grid;gap:8px}
  .cv-res{background:#F6F7F9;border-left:4px solid #0F172A;border-radius:0 10px 10px 0;padding:10px 14px;margin:0}
  .cv-res p{margin:4px 0 0;font-size:.88rem}
  .cv-reu{margin-top:10px !important;width:auto !important}
  .cvx{width:min(640px,96vw) !important;padding:0 !important;border-radius:20px !important;overflow:hidden;background:#fff !important}
  .cvx-topo{position:relative;display:flex;align-items:center;gap:14px;padding:16px 18px;border-bottom:1px solid #EEF0F4;background:#fff}
  .cvx-cam{flex-shrink:0;width:64px;height:64px;border-radius:14px;background:#F6F7F9;display:grid;place-items:center}
  .cvx-id{flex:1;min-width:0}
  .cvx-k{display:block;font:800 .68rem 'Barlow Condensed','Saira Condensed',sans-serif;letter-spacing:.14em;text-transform:uppercase;color:#64748B}
  .cvx-id h2{margin:0 !important;font:900 1.55rem/1.05 'Barlow Condensed','Saira Condensed',sans-serif !important;text-transform:uppercase;color:#0F172A !important;padding:0 !important}
  .cvx-id h2::before{display:none !important}
  .cvx-sub{font-size:.8rem;color:#475569;margin-top:2px}
  .cvx-chips{display:flex;flex-wrap:wrap;gap:5px;margin-top:6px}
  .cvx-chip{font-size:.7rem;font-weight:600;padding:2px 9px;border-radius:999px;background:#F1F5F9;color:#475569;border:1px solid #E2E8F0}
  .cvx-chip.lider{background:#fef3c7;color:#92400e;border-color:#fde68a}
  .cvx-moral{flex-shrink:0;width:92px;text-align:center;padding:8px 6px;border-radius:14px;background:color-mix(in srgb,var(--c) 9%,#fff);border:1px solid color-mix(in srgb,var(--c) 30%,#fff);margin-right:26px}
  .cvx-emo{display:block;font-size:1.2rem;line-height:1}
  .cvx-moral b{display:block;font:900 1.7rem/1 'Barlow Condensed','Saira Condensed',sans-serif;color:var(--c);margin-top:2px}
  .cvx-moral small{display:block;font-size:.66rem;font-weight:700;color:var(--c)}
  .cvx-mbar{height:5px;background:#E3E6EC;border-radius:3px;margin-top:5px;overflow:hidden}.cvx-mbar i{display:block;height:100%;background:var(--c)}
  .cvx-x{position:absolute;top:12px;right:12px;width:30px;height:30px;border-radius:50%;border:1px solid #E2E8F0;background:#fff;font-size:1.1rem;line-height:1;cursor:pointer;color:#475569}
  .cvx-pq{padding:8px 18px;background:#fff7ed;border-bottom:1px solid #fed7aa;font-size:.8rem;color:#9a3412}
  .cvx-chat{max-height:240px;overflow-y:auto;padding:14px 18px !important;background:#F6F7F9 !important;display:flex;flex-direction:column;gap:8px;border:0 !important}
  .cvx-l{display:flex;align-items:flex-end;gap:8px}
  .cvx-l.eu{justify-content:flex-end}
  .cvx-av{width:28px;height:28px;border-radius:50%;color:#fff;display:grid;place-items:center;font:800 .66rem var(--fonte,system-ui);flex-shrink:0}
  .cvx-b{max-width:78%;padding:9px 13px;border-radius:14px;font-size:.86rem;line-height:1.4}
  .cvx-l.ele .cvx-b{background:#fff;border:1px solid #E2E8F0;color:#0F172A;border-bottom-left-radius:4px}
  .cvx-l.eu .cvx-b{background:#0F172A;color:#fff;border-bottom-right-radius:4px}
  .cvx-sis{text-align:center;font-size:.8rem;color:#64748B}
  .cvx-corpo{padding:14px 18px 16px}
  .cvx-tom{display:flex;align-items:center;gap:10px;margin-bottom:12px}
  .cvx-tom > span{font-size:.72rem;font-weight:700;text-transform:uppercase;letter-spacing:.08em;color:#64748B}
  .cvx-seg{display:flex;flex:1;background:#F1F5F9;border-radius:10px;padding:3px}
  .cvx-seg button{flex:1;border:0;background:none;border-radius:8px;padding:6px 8px;font:600 .8rem var(--fonte,system-ui);color:#475569;cursor:pointer}
  .cvx-seg button.on{background:#fff;color:#0F172A;font-weight:700;box-shadow:0 1px 3px rgba(15,23,42,.12)}
  .cvx-q{margin:0 0 8px;font-size:.78rem;font-weight:700;color:#64748B;text-transform:uppercase;letter-spacing:.06em}
  .cvx-temas{display:grid;grid-template-columns:1fr 1fr;gap:8px}
  .cvx-tema{display:flex;align-items:center;gap:10px;text-align:left;padding:10px 12px;border-radius:12px;border:1px solid #E2E8F0;background:#fff;font:600 .84rem var(--fonte,system-ui);color:#0F172A;cursor:pointer}
  .cvx-tema span{width:28px;height:28px;border-radius:8px;background:#F6F7F9;display:grid;place-items:center;flex-shrink:0}
  .cvx-tema:hover,.cvx-op:hover{border-color:#0F172A}
  .cvx-ops{display:flex;flex-direction:column;gap:8px}
  .cvx-op{display:flex;align-items:center;justify-content:space-between;gap:12px;text-align:left;padding:11px 14px;border-radius:12px;border:1px solid #E2E8F0;background:#fff;cursor:pointer;font:inherit}
  .cvx-op .t{font-size:.88rem;font-weight:600;color:#0F172A}
  .cvx-op .fx{display:flex;flex-wrap:wrap;justify-content:flex-end;gap:4px;max-width:48%}
  .cvx-op .fx i{font-style:normal;font-size:.7rem;font-weight:700;padding:2px 8px;border-radius:999px;background:#F1F5F9;color:#475569;white-space:nowrap}
  .cvx-op .fx i.pos{background:#dcfce7;color:#15803d}.cvx-op .fx i.neg{background:#fee2e2;color:#b91c1c}
  .cvx-livre{display:flex;gap:8px;margin-top:10px}
  .cvx-livre input{flex:1;padding:9px 12px;border-radius:10px;border:1px solid #CBD5E1;font:inherit;font-size:.85rem}
  .cvx-livre .btn{width:auto !important}
  .cvx-rumor{background:#fffbeb;border:1px solid #fde68a;border-radius:12px;padding:10px 12px;margin-bottom:12px;font-size:.84rem}
  .cvx-rumor-b{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}.cvx-rumor-b .btn{width:auto !important}
  .cvx-res{display:flex;flex-direction:column;gap:8px}
  .cvx-res-n{display:flex;align-items:baseline;gap:12px}
  .cvx-res-n span{font-size:.72rem;font-weight:700;text-transform:uppercase;letter-spacing:.08em;color:#64748B}
  .cvx-res-n b{font:900 1.6rem 'Barlow Condensed','Saira Condensed',sans-serif;color:#0F172A}.cvx-res-n b i{font-style:normal;color:#94a3b8;margin:0 4px}.cvx-res-n b em{font-style:normal}
  .cvx-res-n small{font-weight:700;font-size:.8rem;color:#64748B}.cvx-res-n small.pos{color:#15803d}.cvx-res-n small.neg{color:#b91c1c}
  .cvx-extra{margin:0;padding:9px 12px;background:#F6F7F9;border-left:4px solid #0F172A;border-radius:0 10px 10px 0;font-size:.84rem;color:#334155}
  .cvx-acoes{display:flex;justify-content:flex-end;gap:8px;margin-top:12px}.cvx-acoes .btn{width:auto !important}
  .cvx-info{margin:0;font-size:.86rem;color:#475569}
  .cvx .btn.cta{box-shadow:none !important;filter:none !important;background:#16a34a !important;border:1px solid #16a34a !important;color:#fff !important;font-family:var(--fonte,system-ui) !important;font-weight:700 !important;text-transform:none !important;letter-spacing:0 !important;border-radius:10px !important;padding:8px 16px !important;height:auto !important}
  @media (max-width:560px){.cvx-temas{grid-template-columns:1fr}.cvx-moral{margin-right:0}}

  `;
  document.head.appendChild(css);
})();
