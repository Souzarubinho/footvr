/* =====================================================================
   FootVR · v6.0 · DADOS DAS COPAS DOMÉSTICAS (formatos 2026 / 2025-26)
   ---------------------------------------------------------------------
   Fontes: federações oficiais e Wikipedia (levantamento 23/11/2026).
   "max" = número de clubes do formato real; no jogo usamos os clubes que
   existem na carreira (arredondados para a potência de 2 imediatamente
   inferior), sempre com os elencos atuais do save.
   "duplas" = fases disputadas em ida e volta; "final4" = Final Four.
   ===================================================================== */
(function(){
  'use strict';
  const C = [];
  const add = o => C.push(Object.assign({ tipo: 'principal', duplas: [], final4: false, divs: [], max: 32, ini: [8, 1], fim: [5, 31], nota: '' }, o));

  /* ------------------------------ INGLATERRA ------------------------------ */
  add({ id:'facup', pais:'Inglaterra', iso:'gb-eng', nome:'Copa da Inglaterra', oficial:'FA Cup', divs:['PL','CH'], max:124, ini:[8,15], fim:[5,16],
    nota:'747 inscritos, 124 na fase principal · 8 fases, jogo único sem replays · final em 16 de maio.' });
  add({ id:'eflcup', pais:'Inglaterra', iso:'gb-eng', nome:'Copa da Liga Inglesa', oficial:'EFL Cup', tipo:'liga', divs:['PL','CH'], max:92, ini:[7,12], fim:[3,22], duplas:['sf'],
    nota:'92 clubes (Premier + EFL) · 7 fases, jogo único; semifinais em ida e volta · final em Wembley em 22 de março.' });
  add({ id:'community', pais:'Inglaterra', iso:'gb-eng', nome:'Supercopa da Inglaterra', oficial:'FA Community Shield', tipo:'supercopa', divs:['PL'], max:2, ini:[8,9], fim:[8,9],
    nota:'Campeão da Premier League x campeão da FA Cup · jogo único em agosto.' });
  add({ id:'efltrophy', pais:'Inglaterra', iso:'gb-eng', nome:'EFL Trophy', oficial:'EFL Trophy', tipo:'secundaria', divs:['CH'], max:64, ini:[8,19], fim:[4,7],
    nota:'64 clubes da League One/Two + 16 equipes acadêmicas · 16 grupos de 4 e depois mata-mata.' });

  /* ------------------------------- ESPANHA -------------------------------- */
  add({ id:'copadelrey', pais:'Espanha', iso:'es', nome:'Copa do Rei', oficial:'Copa del Rey MAPFRE', divs:['LL','LL2'], max:126, ini:[9,17], fim:[4,25], duplas:['sf'],
    nota:'126 clubes da 1ª à 6ª divisão · preliminar e semifinais em ida e volta; demais fases jogo único · final em 25 de abril.' });
  add({ id:'supercopaes', pais:'Espanha', iso:'es', nome:'Supertaça da Espanha', oficial:'Supercopa de España', tipo:'supercopa', divs:['LL'], max:4, ini:[1,7], fim:[1,11], final4:true,
    nota:'4 clubes (campeão e vice da Liga e da Copa) · Final Four em janeiro, sem prorrogação.' });

  /* -------------------------------- ITÁLIA -------------------------------- */
  add({ id:'coppaitalia', pais:'Itália', iso:'it', nome:'Copa da Itália', oficial:'Coppa Italia', divs:['SA','SB'], max:44, ini:[8,9], fim:[5,13], duplas:['sf'],
    nota:'44 clubes da Serie A, B e C · jogo único até as quartas; semifinal em ida e volta · final em 13 de maio.' });
  add({ id:'supercopaitalia', pais:'Itália', iso:'it', nome:'Supertaça da Itália', oficial:'Supercoppa Italiana', tipo:'supercopa', divs:['SA'], max:4, ini:[12,18], fim:[12,22], final4:true,
    nota:'Campeão e vice da Serie A e da Coppa Italia · Final Four em dezembro, sem prorrogação.' });

  /* ------------------------------- ALEMANHA ------------------------------- */
  add({ id:'dfbpokal', pais:'Alemanha', iso:'de', nome:'Copa da Alemanha', oficial:'DFB-Pokal', divs:['BL','BL2'], max:64, ini:[8,15], fim:[5,23],
    nota:'64 clubes (36 profissionais, copas regionais e 3. Liga) · 6 fases, jogo único · final no Olympiastadion em 23 de maio.' });
  add({ id:'supercupale', pais:'Alemanha', iso:'de', nome:'Supertaça da Alemanha', oficial:'Franz Beckenbauer Supercup', tipo:'supercopa', divs:['BL'], max:2, ini:[8,22], fim:[8,22],
    nota:'Campeão da Bundesliga x campeão da DFB-Pokal · jogo único, pênaltis diretos se empatar.' });

  /* -------------------------------- FRANÇA -------------------------------- */
  add({ id:'coupedefranca', pais:'França', iso:'fr', nome:'Copa da França', oficial:'Coupe de France', divs:['L1','L2'], max:64, ini:[9,13], fim:[5,22],
    nota:'Clubes de todas as divisões e ultramarinos · fases regionais e 6 fases nacionais, sempre jogo único · final em 22 de maio.' });
  add({ id:'tropheechampions', pais:'França', iso:'fr', nome:'Supertaça da França', oficial:'Trophée des Champions', tipo:'supercopa', divs:['L1'], max:2, ini:[1,8], fim:[1,8],
    nota:'Campeão da Ligue 1 x campeão da Coupe de France · jogo único sem prorrogação.' });

  /* ------------------------------- PORTUGAL ------------------------------- */
  add({ id:'tacaportugal', pais:'Portugal', iso:'pt', nome:'Taça de Portugal', oficial:'Taça de Portugal Generali Tranquilidade', divs:['LP','LP2'], max:128, ini:[8,30], fim:[5,24], duplas:['sf'],
    nota:'149 clubes de todas as divisões · 8 fases, jogo único; semifinal em ida e volta · final no Jamor em 24 de maio.' });
  add({ id:'tacaliga', pais:'Portugal', iso:'pt', nome:'Taça da Liga', oficial:'Taça da Liga', tipo:'liga', divs:['LP','LP2'], max:8, ini:[10,28], fim:[1,10],
    nota:'8 clubes · quartas em jogo único e Final Four em Leiria, de outubro a janeiro.' });
  add({ id:'supertacapt', pais:'Portugal', iso:'pt', nome:'Supertaça de Portugal', oficial:'Supertaça Cândido de Oliveira', tipo:'supercopa', divs:['LP'], max:2, ini:[8,1], fim:[8,1],
    nota:'Campeão da Liga x campeão da Taça · jogo único em agosto.' });

  /* ----------------------------- PAÍSES BAIXOS ---------------------------- */
  add({ id:'knvbbeker', pais:'Holanda', iso:'nl', nome:'Copa da Holanda', oficial:'KNVB Beker', divs:['NED'], max:64, ini:[9,2], fim:[4,19],
    nota:'Até 110 clubes (34 profissionais e amadores) · 8 fases, jogo único · final em 19 de abril.' });
  add({ id:'cruijff', pais:'Holanda', iso:'nl', nome:'Supertaça da Holanda', oficial:'Johan Cruijff Schaal', tipo:'supercopa', divs:['NED'], max:2, ini:[8,2], fim:[8,2],
    nota:'Campeão da Eredivisie x campeão da KNVB Beker · jogo único em agosto.' });

  /* ------------------------------- BÉLGICA -------------------------------- */
  add({ id:'crokycup', pais:'Bélgica', iso:'be', nome:'Copa da Bélgica', oficial:'Croky Cup', divs:['BEL'], max:64, ini:[7,19], fim:[5,14], duplas:['sf'],
    nota:'301 clubes · 11 fases, jogo único; semifinal em ida e volta · final em 14 de maio.' });
  add({ id:'supercupbe', pais:'Bélgica', iso:'be', nome:'Supertaça da Bélgica', oficial:'Volkswagen Supercup', tipo:'supercopa', divs:['BEL'], max:2, ini:[7,20], fim:[7,20],
    nota:'Campeões da Pro League e da Croky Cup · jogo único em julho.' });

  /* ------------------------------- ESCÓCIA -------------------------------- */
  add({ id:'scottishcup', pais:'Escócia', iso:'gb-sct', nome:'Copa da Escócia', oficial:'Scottish Cup', divs:['SCO'], max:64, ini:[8,9], fim:[5,23],
    nota:'132 clubes de todos os níveis · 10 fases, jogo único · final em 23 de maio.' });
  add({ id:'leaguecupesc', pais:'Escócia', iso:'gb-sct', nome:'Copa da Liga Escocesa', oficial:'Scottish League Cup', tipo:'liga', divs:['SCO'], max:32, ini:[7,12], fim:[12,14],
    nota:'45 clubes · 8 grupos de 5 e 5 clubes europeus com bye, depois mata-mata · final em 14 de dezembro.' });
  add({ id:'challengecup', pais:'Escócia', iso:'gb-sct', nome:'Challenge Cup', oficial:'Scottish Challenge Cup', tipo:'secundaria', divs:['SCO'], max:32, ini:[8,12], fim:[4,5],
    nota:'40 clubes da Championship, League One/Two e 10 equipes B · nova league phase e mata-mata.' });

  /* ------------------------------- GRÉCIA --------------------------------- */
  add({ id:'greekcup', pais:'Grécia', iso:'gr', nome:'Copa da Grécia', oficial:'Betsson Greek Cup', divs:['GRE'], max:32, ini:[8,18], fim:[4,25],
    nota:'31 clubes · qualificatória, league phase de 20 clubes, play-offs, quartas, semifinal e final; sem prorrogação até a semi.' });
  add({ id:'supercupgre', pais:'Grécia', iso:'gr', nome:'Supertaça da Grécia', oficial:'Superbet Super Cup', tipo:'supercopa', divs:['GRE'], max:2, ini:[1,15], fim:[1,15],
    nota:'Campeão da Liga x campeão da Copa · jogo único com 30 min de prorrogação.' });

  /* ------------------------------- ÁUSTRIA -------------------------------- */
  add({ id:'oefbcup', pais:'Áustria', iso:'at', nome:'Copa da Áustria', oficial:'UNIQA ÖFB Cup', divs:['AUT'], max:64, ini:[7,25], fim:[5,1],
    nota:'64 clubes · 6 fases, jogo único · final em 1º de maio.' });

  /* ------------------------------ DINAMARCA ------------------------------- */
  add({ id:'pokalen', pais:'Dinamarca', iso:'dk', nome:'Copa da Dinamarca', oficial:'Oddset Pokalen', divs:['DEN'], max:64, ini:[8,5], fim:[5,14], duplas:['sf'],
    nota:'104 clubes · 7 fases, jogo único; semifinal em ida e volta · final no Parken em 14 de maio.' });

  /* ------------------------------- TURQUIA -------------------------------- */
  add({ id:'turkcup', pais:'Turquia', iso:'tr', nome:'Copa da Turquia', oficial:'Ziraat Türkiye Kupası', divs:['TR'], max:64, ini:[9,10], fim:[5,20], duplas:['sf'],
    nota:'155 clubes · 4 eliminatórias, grupos de 8, quartas, semifinal e final; semifinal em ida e volta.' });
  add({ id:'supercuptr', pais:'Turquia', iso:'tr', nome:'Supertaça da Turquia', oficial:'Turkcell Süper Kupa', tipo:'supercopa', divs:['TR'], max:4, ini:[1,5], fim:[1,10], final4:true,
    nota:'4 clubes classificados via Liga e Copa · duas semifinais e final em campo neutro, em janeiro.' });

  /* ------------------------------- UCRÂNIA -------------------------------- */
  add({ id:'ukrcup', pais:'Ucrânia', iso:'ua', nome:'Copa da Ucrânia', oficial:'VBET Кубок України', divs:['UKR'], max:64, ini:[8,8], fim:[5,20],
    nota:'68 clubes · 7 fases, jogo único com pênaltis diretos (exceto a final) · final em 20 de maio.' });

  /* ---------------------------- ARÁBIA SAUDITA ---------------------------- */
  add({ id:'kingscup', pais:'Arábia Saudita', iso:'sa', nome:'Copa do Rei', oficial:"King's Cup", divs:['SPL'], max:16, ini:[8,31], fim:[5,8],
    nota:'32 clubes da Pro League e da First Division · 5 fases, todos em jogo único · final em 8 de maio.' });
  add({ id:'saudisuper', pais:'Arábia Saudita', iso:'sa', nome:'Supertaça da Arábia Saudita', oficial:'Saudi Super Cup', tipo:'supercopa', divs:['SPL'], max:4, ini:[8,19], fim:[8,23], final4:true,
    nota:'Campeões e vices da Liga e da Copa · Final Four em agosto.' });

  /* --------------------------- ESTADOS UNIDOS ----------------------------- */
  add({ id:'usopencup', pais:'Estados Unidos', iso:'us', nome:'Taça dos EUA', oficial:'Lamar Hunt U.S. Open Cup', divs:['MLS'], max:64, ini:[3,17], fim:[10,21],
    nota:'80 clubes (MLS, USL e amadores) · 7 fases de eliminação simples, de março a outubro.' });
  add({ id:'mlscup', pais:'Estados Unidos', iso:'us', nome:'MLS Cup Playoffs', oficial:'MLS Cup Playoffs', tipo:'playoffs', divs:['MLS'], max:16, ini:[11,19], fim:[12,18],
    nota:'16 clubes classificados pelas conferências Leste e Oeste · mata-mata de eliminação simples até a MLS Cup em 18 de dezembro.' });
  add({ id:'leaguescup', pais:'Estados Unidos', iso:'us', nome:'Leagues Cup', oficial:'Leagues Cup', divs:['MLS','MEX'], max:32, ini:[8,4], fim:[9,6],
    nota:'18 clubes da MLS e 18 da Liga MX · todos os jogos entre ligas diferentes, 54 partidas, de 4 de agosto a 6 de setembro.' });
  add({ id:'campeonescup', pais:'Estados Unidos', iso:'us', nome:'Campeones Cup', oficial:'Campeones Cup', tipo:'supercopa', divs:['MLS','MEX'], max:2, ini:[9,16], fim:[9,16],
    nota:'Campeão da MLS x campeão da Liga MX · jogo único em setembro.' });
  add({ id:'concacaf', pais:'América do Norte', iso:'us', nome:'CONCACAF Champions Cup', oficial:'Concacaf Champions Cup', tipo:'copa', divs:['MLS','MEX'], max:16, ini:[2,4], fim:[5,30], duplas:['of','qf','sf'],
    nota:'Principal torneio continental da América do Norte, Central e Caribe (MLS x Liga MX) · ida e volta até a final única em maio.' });

  /* ------------------------------- MÉXICO -------------------------------- */
  add({ id:'campeonmex', pais:'México', iso:'mx', nome:'Campeão dos Campeões', oficial:'Campeón de Campeones', tipo:'supercopa', divs:['MEX'], max:2, ini:[7,25], fim:[7,25],
    nota:'Campeões do Apertura e do Clausura · jogo único em 25 de julho. A Copa MX está suspensa desde 2019-20.' });
  add({ id:'aperturamex', pais:'México', iso:'mx', nome:'Apertura da Liga MX', oficial:'Liga MX Apertura', tipo:'torneio', grupos:2, divs:['MEX'], max:16, ini:[7,1], fim:[12,27], duplas:['sf'],
    nota:'18 clubes · fase de grupos com 17 jogos e liguilla (quartas, semifinais e final); torneio de julho a dezembro.' });
  add({ id:'clausuramex', pais:'México', iso:'mx', nome:'Clausura da Liga MX', oficial:'Liga MX Clausura', tipo:'torneio', grupos:2, divs:['MEX'], max:16, ini:[1,1], fim:[5,24], duplas:['sf'],
    nota:'18 clubes · fase de grupos com 17 jogos e liguilla (quartas, semifinais e final); torneio de janeiro a maio.' });

  /* -------------------------------- BRASIL -------------------------------- */
  add({ id:'copanordeste', pais:'Brasil', iso:'br', nome:'Copa do Nordeste', oficial:'Copa do Nordeste', tipo:'regional', grupos:4, divs:['A','B','C'], regiao:'NE', max:20, ini:[3,25], fim:[6,7], duplas:['sf','final'],
    nota:'20 clubes nordestinos (fora da Libertadores/Sul-Americana) · 4 grupos de 5, quartas em jogo único, semifinal e final em ida e volta · final em 7 de junho.' });
  add({ id:'copaverde', pais:'Brasil', iso:'br', nome:'Copa Verde', oficial:'Copa Verde', tipo:'regional', grupos:4, divs:['A','B','C'], regiao:'NC', max:24, ini:[3,26], fim:[6,7], duplas:['final'],
    nota:'24 clubes do Norte, Centro-Oeste e ES · Copa Norte (Grupos A e B) e Copa Centro-Oeste (Grupos C e D) + mata-mata até a final em ida e volta.' });
  add({ id:'supercoparei', pais:'Brasil', iso:'br', nome:'Supercopa do Brasil', oficial:'Supercopa Rei', tipo:'supercopa', divs:['A'], max:2, ini:[2,1], fim:[2,1],
    paresFixos2026:['Flamengo','Corinthians'],
    nota:'Campeão brasileiro x campeão da Copa do Brasil · Em 2026: Flamengo x Corinthians em jogo único no Mané Garrincha (1º de fevereiro).' });

  /* --------------------------- AMÉRICA DO SUL ----------------------------- */
  const sul = (id, pais, iso, nome, oficial, o) => add(Object.assign({ id, pais, iso, nome, oficial, divs:['S'], paisFiltro:pais }, o || {}));
  sul('copaarg','Argentina','ar','Copa da Argentina','Copa Argentina AXION Energy',{ max:64, ini:[1,18], fim:[12,2], nota:'64 clubes · R64, R32, oitavas, quartas, semifinal e final, sempre em jogo único em sede neutra.' });
  sul('apertura','Argentina','ar','Torneo Apertura','Torneo Apertura 2026',{ tipo:'torneio', grupos:2, max:30, ini:[1,22], fim:[5,24], nota:'30 clubes em 2 zonas de 15 · fase regular + oitavas, quartas, semifinal e final em jogo único (22 de janeiro a 24 de maio).' });
  sul('clausura','Argentina','ar','Torneo Clausura','Torneo Clausura 2026',{ tipo:'torneio', grupos:2, max:30, ini:[7,1], fim:[12,12], nota:'30 clubes em 2 zonas de 15 · fase regular + oitavas, quartas, semifinal e final em jogo único (julho a 12 de dezembro).' });
  sul('supercopaarg','Argentina','ar','Supercopa da Argentina','Supercopa Argentina',{ tipo:'supercopa', max:2, ini:[3,20], fim:[3,20], paresFixos2026:['Estudiantes','Independiente Rivadavia'], nota:'Campeão do Trofeo de Campeones x campeão da Copa Argentina · Em 2026: Estudiantes x Independiente Rivadavia (jogo único).' });
  sul('trofeocampeoes','Argentina','ar','Troféu dos Campeões','Trofeo de Campeones',{ tipo:'supercopa', max:2, ini:[12,19], fim:[12,19], nota:'Campeão do Torneo Apertura x campeão do Torneo Clausura · jogo único em dezembro.' });
  sul('supercopaint','Argentina','ar','Supercopa Internacional','Supercopa Internacional',{ tipo:'supercopa', max:2, ini:[9,10], fim:[9,10], paresFixos2026:['Estudiantes','Rosario Central'], nota:'Campeão do Trofeo de Campeones x líder da Tabela Anual · Em 2026: Estudiantes x Rosario Central (jogo único).' });

  sul('copabol','Bolívia','bo','Copa da Bolívia','Copa Bolivia',{ max:16, ini:[8,18], fim:[11,25], duplas:['qf','sf','final'], nota:'16 clubes da División Profesional · grupos de 4, depois quartas, semifinal e final em ida e volta.' });

  sul('copachi','Chile','cl','Copa do Chile','Copa Chile Coca-Cola Sin Azúcar',{ max:32, ini:[3,1], fim:[11,30], duplas:['sf'], nota:'32 clubes · 8 grupos de 4, oitavas, quartas e semifinal em ida e volta; final única.' });
  sul('copaligachi','Chile','cl','Copa da Liga do Chile','Copa de la Liga',{ tipo:'liga', max:16, ini:[3,20], fim:[11,14], duplas:['sf'], nota:'16 clubes da Primera División · 4 grupos de 4 em ida e volta, semifinal em ida e volta e final única.' });
  sul('supercopachi','Chile','cl','Supertaça do Chile','Supercopa de Chile',{ tipo:'supercopa', max:4, ini:[1,20], fim:[1,25], final4:true, nota:'4 clubes classificados via Liga, Copa e Copa da Liga · Final Four em janeiro.' });

  sul('copacol','Colômbia','co','Copa da Colômbia','Copa BetPlay Dimayor',{ max:32, ini:[5,6], fim:[12,22], duplas:['sf','final'], nota:'36 clubes da Primera A e B · fase de grupos, oitavas e quartas em jogo único; semifinal e final em ida e volta.' });
  sul('superligacol','Colômbia','co','Superliga da Colômbia','Superliga BetPlay',{ tipo:'supercopa', max:2, ini:[1,15], fim:[1,31], duplas:['final'], nota:'Campeões dos torneios anuais · final em ida e volta em janeiro.' });

  sul('copaecu','Equador','ec','Copa do Equador','Copa Ecuador Banco Pichincha',{ max:32, ini:[3,28], fim:[12,2], duplas:['sf'], nota:'51 clubes · qualificatória, primeira fase, R32, oitavas, quartas, semifinal (ida e volta) e final.' });
  sul('supercopaecu','Equador','ec','Supertaça do Equador','Supercopa Ecuador',{ tipo:'supercopa', max:2, ini:[5,13], fim:[5,13], nota:'Campeão da Serie A x campeão da Copa · jogo único, 90 min e pênaltis.' });

  sul('copapar','Paraguai','py','Copa do Paraguai','Copa Paraguay',{ max:64, ini:[6,2], fim:[12,6], nota:'74 clubes · fases iniciais por divisão, depois oitavas, quartas, semifinal e final; sempre jogo único com pênaltis.' });
  sul('supercopapar','Paraguai','py','Supertaça do Paraguai','Supercopa Paraguay',{ tipo:'supercopa', max:2, ini:[12,13], fim:[12,13], nota:'Campeão da Copa x campeão da Liga · jogo único em dezembro.' });

  sul('copaper','Peru','pe','Copa do Peru','Copa de la Liga',{ max:32, ini:[6,11], fim:[11,15], duplas:['sf'], nota:'34 clubes da Liga 1 e Liga 2 · 10 grupos, oitavas e quartas em jogo único; semifinal em ida e volta e final neutra.' });

  sul('copauru','Uruguai','uy','Copa do Uruguai','Copa AUF Uruguay',{ max:32, ini:[8,4], fim:[12,20], nota:'40 clubes de todas as divisões e OFI · eliminação direta até a final.' });
  sul('copaligauru','Uruguai','uy','Copa da Liga do Uruguai','Copa de la Liga AUF',{ tipo:'liga', max:16, ini:[1,10], fim:[1,25], nota:'Torneio de verão organizado pela AUF em janeiro, com clubes da primeira divisão.' });
  sul('supercopauru','Uruguai','uy','Supertaça do Uruguai','Supercopa Uruguaya',{ tipo:'supercopa', max:2, ini:[1,25], fim:[1,25], nota:'Campeão da Liga x campeão da Copa · jogo único em janeiro.' });

  sul('copaven','Venezuela','ve','Copa da Venezuela','Copa Venezuela',{ max:16, ini:[6,24], fim:[12,24], nota:'28 clubes da Liga FUTVE e FUTVE 2 · grupos, oitavas, quartas, semifinal e final, em jogo único.' });
  sul('supercopaven','Venezuela','ve','Supertaça da Venezuela','Supercopa de Venezuela',{ tipo:'supercopa', max:2, ini:[7,1], fim:[7,1], nota:'Campeão da Liga x campeão da Copa · jogo único com 30 min de prorrogação.' });

  window.COPAS_DOMESTICAS = C;
  window.COPAS_DOMESTICAS_POR_ID = Object.fromEntries(C.map(c => [c.id, c]));
})();
