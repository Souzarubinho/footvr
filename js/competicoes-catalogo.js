/* =====================================================================
   FootVR · v6.1 · CATÁLOGO MUNDIAL DE COMPETIÇÕES (dados 2026)
   ---------------------------------------------------------------------
   Levantamento na internet em 23/11/2026. Cada país traz TODAS as
   competições sênior relevantes: ligas, copas, taças da liga, supercopas,
   regionais/estaduais e torneios internacionais.

   aba  = chave já existente no motor do jogo (liga, copa, lib, ucl…)
   cd   = competição nova, simulada pelo motor copas-domesticas.js
   sem aba/cd = competição real, mas sem clubes no jogo (mostrada como info)
   ===================================================================== */
(function(){
  'use strict';

  const FONTES = {
    wp: 'Wikipedia · temporadas 2025-26/2026',
    cbf: 'CBF · calendário 2026',
    ge: 'GE · cobertura 2026',
    fa: 'The FA / EFL',
    rfef: 'RFEF',
    lega: 'Lega Serie A',
    dfl: 'DFL / DFB',
    fff: 'FFF',
    fpf: 'FPF',
    knvb: 'KNVB',
    rbfa: 'RBFA',
    scottish: 'Scottish FA / SPFL',
    epo: 'EPO / Super League',
    oefb: 'ÖFB',
    dbu: 'DBU',
    tff: 'TFF',
    uaf: 'UAF',
    spl: 'SPL',
    ussf: 'USSF / MLS',
    ligamx: 'Liga MX',
    afa: 'AFA / Liga Profesional',
    fbf: 'FBF',
    anfp: 'ANFP',
    dimayor: 'DIMAYOR',
    ligapro: 'LigaPro',
    apf: 'APF',
   auf: 'AUF',
    ligafutve: 'Liga FUTVE',
    conmebol: 'CONMEBOL',
    uefa: 'UEFA',
    fifa: 'FIFA'
  };

  // K(nome, oficial, tipo, clubes, formato, meses, abaOuCd, fonte)
  const K = (nome, oficial, tipo, clubes, formato, meses, chave, fonte) =>
    ({ nome, oficial, tipo, clubes, formato, meses, chave: chave || null, fonte: fonte || 'wp' });

  const CATALOGO = {

    br: { nome:'Brasil', iso:'br', comps:[
      K('Brasileirão Série A','Campeonato Brasileiro Série A','liga','20','pontos corridos, 38 rodadas','jan–dez','liga:A','cbf'),
      K('Brasileirão Série B','Campeonato Brasileiro Série B','liga','20','pontos corridos + playoff de acesso','mar–nov','liga:B','cbf'),
      K('Brasileirão Série C','Campeonato Brasileiro Série C','liga','20','4 grupos de 5 + mata-mata; 4 acessos','abr–out',null,'cbf'),
      K('Brasileirão Série D','Campeonato Brasileiro Série D','liga','96','16 grupos de 6 + mata-mata; 6 acessos','abr–set',null,'cbf'),
      K('Copa do Brasil','Copa Betano do Brasil','copa','126','9 fases; ida e volta nas oitavas, quartas e semi; final única','fev–dez','copa','cbf'),
      K('Campeonatos Estaduais','27 campeonatos estaduais','estadual','27','grupos + mata-mata em cada estado','jan–abr','estaduais','ge'),
      K('Copa do Nordeste','Copa do Nordeste','regional','20','4 grupos de 5 (A×B e C×D); quartas em jogo único, semi e final ida/volta','mar–jun','cd_copanordeste','ge'),
      K('Copa Verde','Copa Verde','regional','24','Copa Norte (2 grupos de 6) + Copa Centro-Oeste (2 grupos de 6) + final geral','mar–jun','cd_copaverde','cbf'),
      K('Supercopa do Brasil','Supercopa Rei','supercopa','2','2026: Flamengo (Brasileiro 2025) x Corinthians (Copa do Brasil 2025)','fev','cd_supercoparei','cbf'),
      K('Copinha','Copa São Paulo de Futebol Júnior','juvenile','128','32 grupos de 4 + mata-mata (sub-20)','jan','copinha','wp'),
      K('Brasileirão Sub-20','Campeonato Brasileiro Sub-20','juvenile','20','20 clubes, turno único (19 rodadas) + quartas, semi e final em ida e volta','mar–set','sub20','cbf'),
      K('Libertadores','CONMEBOL Libertadores','internacional','—','fase de grupos + mata-mata','mar–nov','lib','conmebol'),
      K('Sul-Americana','CONMEBOL Sudamericana','internacional','—','preliminares, grupos e mata-mata','mar–nov','sul','conmebol')
    ]},

    int: { nome:'Internacionais', ico:'🏆', comps:[
      K('Libertadores','CONMEBOL Libertadores','internacional','—','grupos + mata-mata','mar–nov','lib','conmebol'),
      K('Sul-Americana','CONMEBOL Sudamericana','internacional','—','preliminares, grupos + mata-mata','mar–nov','sul','conmebol'),
      K('Champions League','UEFA Champions League','internacional','—','league phase + mata-mata','set–mai','ucl','uefa'),
      K('Liga Europa','UEFA Europa League','internacional','—','league phase + mata-mata','set–mai','uel','uefa'),
      K('Conference League','UEFA Conference League','internacional','—','league phase + mata-mata','set–mai','uecl','uefa'),
      K('Copa do Mundo','FIFA World Cup','seleção','—','fase de grupos + mata-mata','jun–jul','wc','fifa'),
      K('Nations League','UEFA Nations League','seleção','—','grupos + final four','set–nov','nl','uefa'),
      K('Copa América','CONMEBOL Copa América','seleção','—','grupos + mata-mata','jun–jul','ca','conmebol')
    ]},

    eng: { nome:'Inglaterra', iso:'gb-eng', comps:[
      K('Premier League','Premier League','liga','20','todos contra todos, 38 rodadas','ago–mai','pl','fa'),
      K('Championship','EFL Championship','liga','24','todos contra todos + play-offs de acesso','ago–mai','ch','fa'),
      K('League One','EFL League One','liga','24','todos contra todos + play-offs','ago–mai',null,'fa'),
      K('League Two','EFL League Two','liga','24','todos contra todos + play-offs','ago–mai',null,'fa'),
      K('National League','National League','liga','72','3 divisões de 24 clubes','ago–mai',null,'fa'),
      K('Copa da Inglaterra','FA Cup','copa','124 na fase principal','eliminação a jogo único','out–mai','cd_facup','fa'),
      K('Copa da Liga Inglesa','EFL Cup','taça da liga','92','jogo único; semi em ida e volta','jul–mar','cd_eflcup','fa'),
      K('EFL Trophy','EFL Trophy','copa','64','16 grupos de 4 + mata-mata','set–abr','cd_efltrophy','fa'),
      K('FA Trophy','FA Trophy','copa','336','eliminação (níveis 5 a 8)','ago–mai',null,'fa'),
      K('Community Shield','FA Community Shield','supercopa','2','jogo único','ago','cd_community','fa'),
      K('Champions League','UEFA Champions League','internacional','—','league phase + mata-mata','set–mai','ucl','uefa'),
      K('Liga Europa','UEFA Europa League','internacional','—','league phase + mata-mata','set–mai','uel','uefa'),
      K('Conference League','UEFA Conference League','internacional','—','league phase + mata-mata','set–mai','uecl','uefa')
    ]},

    esp: { nome:'Espanha', iso:'es', comps:[
      K('La Liga','LaLiga EA Sports','liga','20','todos contra todos, 38 rodadas','ago–mai','ll','wp'),
      K('LaLiga 2','LaLiga Hypermotion','liga','22','todos contra todos + play-offs','ago–mai','ll2','wp'),
      K('Primera Federación','Primera Federación','liga','40','2 grupos de 20 + play-offs','ago–jun',null,'rfef'),
      K('Copa do Rei','Copa del Rey','copa','126','preliminar e semi em ida e volta; demais jogos únicos','set–abr','cd_copadelrey','rfef'),
      K('Copa Federación','Copa RFEF','regional','111 regionais / 32 nacionais','fases regionais + fase nacional',null,'rfef'),
      K('Supercopa da Espanha','Supercopa de España','supercopa','4','final four em janeiro','jan','cd_supercopaes','rfef'),
      K('Champions League','UEFA Champions League','internacional','—','league phase + mata-mata','set–mai','ucl','uefa'),
      K('Liga Europa','UEFA Europa League','internacional','—','league phase + mata-mata','set–mai','uel','uefa'),
      K('Conference League','UEFA Conference League','internacional','—','league phase + mata-mata','set–mai','uecl','uefa')
    ]},

    ita: { nome:'Itália', iso:'it', comps:[
      K('Serie A','Serie A','liga','20','todos contra todos, 38 rodadas','ago–mai','sa','lega'),
      K('Serie B','Serie BKT','liga','20','todos contra todos + play-offs','ago–mai','sb','lega'),
      K('Serie C','Serie C','liga','60','3 grupos de 20 + play-offs','ago–jun',null,'lega'),
      K('Copa da Itália','Coppa Italia','copa','44','jogo único até as quartas; semi ida e volta','ago–mai','cd_coppaitalia','lega'),
      K('Coppa Italia Serie C','Coppa Italia Serie C','copa','60','eliminação; semi e final ida e volta','ago–abr',null,'lega'),
      K('Coppa Italia Serie D','Coppa Italia Serie D','copa','162','eliminação; semi e final ida e volta','ago–mar',null,'lega'),
      K('Supercopa da Itália','Supercoppa Italiana','supercopa','4','final four em dezembro','dez','cd_supercopaitalia','lega'),
      K('Champions League','UEFA Champions League','internacional','—','league phase + mata-mata','set–mai','ucl','uefa'),
      K('Liga Europa','UEFA Europa League','internacional','—','league phase + mata-mata','set–mai','uel','uefa'),
      K('Conference League','UEFA Conference League','internacional','—','league phase + mata-mata','set–mai','uecl','uefa')
    ]},

    ale: { nome:'Alemanha', iso:'de', comps:[
      K('Bundesliga','Bundesliga','liga','18','todos contra todos, 34 rodadas','ago–mai','bl','dfl'),
      K('2. Bundesliga','2. Bundesliga','liga','18','todos contra todos, 34 rodadas','ago–mai','bl2','dfl'),
      K('3. Liga','3. Liga','liga','20','todos contra todos, 38 rodadas','ago–mai',null,'dfl'),
      K('Copa da Alemanha','DFB-Pokal','copa','64','6 fases a jogo único','ago–mai','cd_dfbpokal','dfl'),
      K('Verbandspokal','Verbandspokal','regional','21 copas','eliminações por federação; classificatórias à DFB-Pokal','ago–mai',null,'dfl'),
      K('Supercopa da Alemanha','Franz Beckenbauer Supercup','supercopa','2','jogo único com pênaltis diretos','ago','cd_supercupale','dfl'),
      K('Champions League','UEFA Champions League','internacional','—','league phase + mata-mata','set–mai','ucl','uefa'),
      K('Liga Europa','UEFA Europa League','internacional','—','league phase + mata-mata','set–mai','uel','uefa'),
      K('Conference League','UEFA Conference League','internacional','—','league phase + mata-mata','set–mai','uecl','uefa')
    ]},

    fra: { nome:'França', iso:'fr', comps:[
      K('Ligue 1','Ligue 1 McDonald\'s','liga','18','todos contra todos + play-off de descida','ago–mai','l1','fff'),
      K('Ligue 2','Ligue 2 BKT','liga','18','todos contra todos + play-offs','ago–mai','l2','fff'),
      K('Championnat National','Championnat National','liga','18','todos contra todos','ago–mai',null,'fff'),
      K('Copa da França','Coupe de France','copa','64 na fase final','qualificatórias regionais + 6 fases nacionais','set–mai','cd_coupedefranca','fff'),
      K('Taça da Liga Francesa','Coupe de la Ligue','taça da liga','—','suspensa desde 2020; sem edição em 2026',null,'fff'),
      K('Supercopa da França','Trophée des Champions','supercopa','2','jogo único sem prorrogação','jan','cd_tropheechampions','fff'),
      K('Champions League','UEFA Champions League','internacional','—','league phase + mata-mata','set–mai','ucl','uefa'),
      K('Liga Europa','UEFA Europa League','internacional','—','league phase + mata-mata','set–mai','uel','uefa'),
      K('Conference League','UEFA Conference League','internacional','—','league phase + mata-mata','set–mai','uecl','uefa')
    ]},

    por: { nome:'Portugal', iso:'pt', comps:[
      K('Liga Portugal','Primeira Liga','liga','18','todos contra todos, 34 rodadas','ago–mai','lp','fpf'),
      K('Liga Portugal 2','Liga Portugal 2','liga','18','todos contra todos, 34 rodadas','ago–mai','lp2','fpf'),
      K('Liga 3','Liga 3','liga','20','2 séries de 10 + fases de promoção/descida','ago–mai',null,'fpf'),
      K('Taça de Portugal','Taça de Portugal','copa','149','jogo único; semi em ida e volta','ago–mai','cd_tacaportugal','fpf'),
      K('Taça da Liga','Taça da Liga','taça da liga','8','quartas a jogo único + final four','out–jan','cd_tacaliga','fpf'),
      K('Supertaça de Portugal','Supertaça Cândido de Oliveira','supercopa','2','jogo único','jul','cd_supertacapt','fpf'),
      K('Champions League','UEFA Champions League','internacional','—','league phase + mata-mata','set–mai','ucl','uefa'),
      K('Liga Europa','UEFA Europa League','internacional','—','league phase + mata-mata','set–mai','uel','uefa'),
      K('Conference League','UEFA Conference League','internacional','—','league phase + mata-mata','set–mai','uecl','uefa')
    ]},

    hol: { nome:'Holanda', iso:'nl', comps:[
      K('Eredivisie','VriendenLoterij Eredivisie','liga','18','34 rodadas + play-offs','ago–mai','ned','knvb'),
      K('Eerste Divisie','Keuken Kampioen Divisie','liga','20','38 rodadas + play-offs de acesso','ago–abr',null,'knvb'),
      K('Tweede Divisie','Tweede Divisie','liga','18','ida e volta + play-offs','ago–mai',null,'knvb'),
      K('Copa da Holanda','KNVB Beker','copa','~110','eliminação a jogo único','set–abr','cd_knvbbeker','knvb'),
      K('Copa distrital','KNVB Districtbekers','regional','—','copas amadoras distritais, classificatórias','2025–26',null,'knvb'),
      K('Supertaça da Holanda','Johan Cruijff Schaal','supercopa','2','jogo único','ago','cd_cruijff','knvb'),
      K('Champions League','UEFA Champions League','internacional','—','league phase + mata-mata','set–mai','ucl','uefa'),
      K('Liga Europa','UEFA Europa League','internacional','—','league phase + mata-mata','set–mai','uel','uefa'),
      K('Conference League','UEFA Conference League','internacional','—','league phase + mata-mata','set–mai','uecl','uefa')
    ]},

    bel: { nome:'Bélgica', iso:'be', comps:[
      K('Pro League','Jupiler Pro League','liga','16','temporada regular + play-offs','jul–mai','bel','rbfa'),
      K('Challenger Pro League','Challenger Pro League','liga','16','ida e volta + play-offs de acesso','ago–mai',null,'rbfa'),
      K('Division 1','Belgian Division 1','liga','28','2 grupos (VV e ACFF) + play-offs','ago–mai',null,'rbfa'),
      K('Division 2','Belgian Division 2','liga','50','3 grupos regionais','ago–mai',null,'rbfa'),
      K('Copa da Bélgica','Croky Cup','copa','301','várias preliminares + mata-mata; semi ida e volta','jul–mai','cd_crokycup','rbfa'),
      K('Supertaça da Bélgica','Belgian Super Cup','supercopa','2','jogo único','jul','cd_supercupbe','rbfa'),
      K('Champions League','UEFA Champions League','internacional','—','league phase + mata-mata','set–mai','ucl','uefa'),
      K('Liga Europa','UEFA Europa League','internacional','—','league phase + mata-mata','set–mai','uel','uefa'),
      K('Conference League','UEFA Conference League','internacional','—','league phase + mata-mata','set–mai','uecl','uefa')
    ]},

    esc: { nome:'Escócia', iso:'gb-sct', comps:[
      K('Premiership','Scottish Premiership','liga','12','33 rodadas + split','ago–mai','sco','scottish'),
      K('Championship','Scottish Championship','liga','10','36 rodadas + play-offs','ago–mai',null,'scottish'),
      K('League One','Scottish League One','liga','10','36 rodadas + play-offs','ago–mai',null,'scottish'),
      K('League Two','Scottish League Two','liga','10','36 rodadas + play-offs','ago–mai',null,'scottish'),
      K('Copa da Escócia','Scottish Cup','copa','132','eliminação a jogo único','ago–mai','cd_scottishcup','scottish'),
      K('Copa da Liga Escocesa','Premier Sports Cup','taça da liga','45','8 grupos + mata-mata','jul–dez','cd_leaguecupesc','scottish'),
      K('Challenge Cup','KDM Evolution Trophy','copa','40','league phase + eliminatórias','ago–abr','cd_challengecup','scottish'),
      K('Champions League','UEFA Champions League','internacional','—','league phase + mata-mata','set–mai','ucl','uefa'),
      K('Liga Europa','UEFA Europa League','internacional','—','league phase + mata-mata','set–mai','uel','uefa'),
      K('Conference League','UEFA Conference League','internacional','—','league phase + mata-mata','set–mai','uecl','uefa')
    ]},

    gre: { nome:'Grécia', iso:'gr', comps:[
      K('Super League 1','Stoiximan Super League','liga','14','26 rodadas + play-offs','ago–mai','gre','epo'),
      K('Super League 2','Super League 2','liga','—','grupos Norte e Sul + play-offs','set–abr',null,'epo'),
      K('Gamma Ethniki','Gamma Ethniki','liga','—','6 grupos regionais','set–mai',null,'epo'),
      K('Copa da Grécia','Betsson Greek Cup','copa','31','qualificatória, league phase de 20 e mata-mata','ago–abr','cd_greekcup','epo'),
      K('Supertaça da Grécia','Greek Super Cup','supercopa','2','jogo único com prorrogação','ago','cd_supercupgre','epo'),
      K('Champions League','UEFA Champions League','internacional','—','league phase + mata-mata','set–mai','ucl','uefa'),
      K('Liga Europa','UEFA Europa League','internacional','—','league phase + mata-mata','set–mai','uel','uefa'),
      K('Conference League','UEFA Conference League','internacional','—','league phase + mata-mata','set–mai','uecl','uefa')
    ]},

    aus: { nome:'Áustria', iso:'at', comps:[
      K('Bundesliga','Admiral Bundesliga','liga','12','22 rodadas + play-off campeão','ago–mai','aut','oefb'),
      K('2. Liga','Admiral 2. Liga','liga','16','30 rodadas','ago–mai',null,'oefb'),
      K('Regionalliga','ÖFB Regionalliga','liga','63','3 grupos regionais','ago–mai',null,'oefb'),
      K('Copa da Áustria','UNIQA ÖFB Cup','copa','64','6 fases a jogo único','jul–mai','cd_oefbcup','oefb'),
      K('Supercopa da Áustria','Austrian Super Cup','supercopa','—','sem edição confirmada em 2026',null,'oefb'),
      K('Champions League','UEFA Champions League','internacional','—','league phase + mata-mata','set–mai','ucl','uefa'),
      K('Liga Europa','UEFA Europa League','internacional','—','league phase + mata-mata','set–mai','uel','uefa'),
      K('Conference League','UEFA Conference League','internacional','—','league phase + mata-mata','set–mai','uecl','uefa')
    ]},

    din: { nome:'Dinamarca', iso:'dk', comps:[
      K('Superliga','Danish Superliga','liga','12','22 rodadas + split','jul–mai','den','dbu'),
      K('1st Division','BetiniaLiga','liga','12','32 rodadas','jul–mai',null,'dbu'),
      K('2nd Division','CampoBet 2. Division','liga','12','32 rodadas','ago–jun',null,'dbu'),
      K('Copa da Dinamarca','Oddset Pokalen','copa','104','7 fases; semi ida e volta','ago–mai','cd_pokalen','dbu'),
      K('Supercopa da Dinamarca','Danish Super Cup','supercopa','—','sem edição confirmada em 2026',null,'dbu'),
      K('Champions League','UEFA Champions League','internacional','—','league phase + mata-mata','set–mai','ucl','uefa'),
      K('Liga Europa','UEFA Europa League','internacional','—','league phase + mata-mata','set–mai','uel','uefa'),
      K('Conference League','UEFA Conference League','internacional','—','league phase + mata-mata','set–mai','uecl','uefa')
    ]},

    tur: { nome:'Turquia', iso:'tr', comps:[
      K('Süper Lig','Trendyol Süper Lig','liga','18','34 rodadas','ago–mai','tr','tff'),
      K('1. Lig','TFF 1. Lig','liga','18','34 rodadas + play-offs','ago–mai',null,'tff'),
      K('2. Lig','Nesine 2. Lig','liga','37','2 grupos + play-offs','ago–mai',null,'tff'),
      K('3. Lig','Nesine 3. Lig','liga','64','4 grupos de 16','ago–mai',null,'tff'),
      K('Copa da Turquia','Ziraat Türkiye Kupası','copa','155','eliminatórias + 3 grupos de 8 + mata-mata','set–mai','cd_turkcup','tff'),
      K('Supertaça da Turquia','Turkcell Süper Kupa','supercopa','4','final four em janeiro','jan','cd_supercuptr','tff'),
      K('Champions League','UEFA Champions League','internacional','—','league phase + mata-mata','set–mai','ucl','uefa'),
      K('Liga Europa','UEFA Europa League','internacional','—','league phase + mata-mata','set–mai','uel','uefa'),
      K('Conference League','UEFA Conference League','internacional','—','league phase + mata-mata','set–mai','uecl','uefa')
    ]},

    ucr: { nome:'Ucrânia', iso:'ua', comps:[
      K('Premier League','Ukrainian Premier League','liga','16','30 rodadas','ago–mai','ukr','uaf'),
      K('First League','PFL Persha Liha','liga','16','30 rodadas + play-off','jul–mai',null,'uaf'),
      K('Second League','PFL Druha Liha','liga','~20','2 grupos + play-offs','jul–mai',null,'uaf'),
      K('Copa da Ucrânia','VBET Ukrainian Cup','copa','68','eliminação com pênaltis diretos','ago–mai','cd_ukrcup','uaf'),
      K('Supercopa da Ucrânia','Super Cup of Ukraine','supercopa','—','sem edição confirmada em 2026',null,'uaf'),
      K('Champions League','UEFA Champions League','internacional','—','league phase + mata-mata','set–mai','ucl','uefa'),
      K('Liga Europa','UEFA Europa League','internacional','—','league phase + mata-mata','set–mai','uel','uefa'),
      K('Conference League','UEFA Conference League','internacional','—','league phase + mata-mata','set–mai','uecl','uefa')
    ]},

    ara: { nome:'Arábia Saudita', iso:'sa', comps:[
      K('Saudi Pro League','Roshan Saudi Pro League','liga','18','34 rodadas','ago–mai','spl','spl'),
      K('Primeira Divisão','Saudi First Division League','liga','18','34 rodadas; 3 acessos','set–mai',null,'spl'),
      K('Copa do Rei','King\'s Cup','copa','32','5 fases a jogo único','ago–mai','cd_kingscup','spl'),
      K('Supertaça da Arábia Saudita','Saudi Super Cup','supercopa','4','final four','ago/dez','cd_saudisuper','spl'),
      K('Liga dos Campeões da AFC','AFC Champions League Elite','internacional','—','league phase + mata-mata','set–mai',null,'wp'),
      K('Copa da AFC','AFC Champions League Two','internacional','—','grupos + mata-mata','set–mai',null,'wp')
    ]},

    eua: { nome:'Estados Unidos', iso:'us', comps:[
      K('MLS','Major League Soccer','liga','30','34 jogos, 2 conferências','fev–nov','mls','ussf'),
      K('MLS Cup Playoffs','MLS Cup Playoffs','playoffs','16','mata-mata por conferência até a MLS Cup','nov–dez','cd_mlscup','ussf'),
      K('Supporters’ Shield','Supporters’ Shield','liga','30','prêmio ao líder da temporada regular','fev–nov','mls','ussf'),
      K('Taça dos EUA','Lamar Hunt U.S. Open Cup','copa','80','7 fases de eliminação simples','mar–out','cd_usopencup','ussf'),
      K('USL Championship','USL Championship','liga','25','2 conferências + playoffs','mar–nov',null,'ussf'),
      K('USL League One','USL League One','liga','17','32 jogos + playoffs','mar–nov',null,'ussf'),
      K('MLS NEXT Pro','MLS NEXT Pro','liga','30','28 jogos + playoffs','fev–nov',null,'ussf'),
      K('USL Cup','USL Cup','taça da liga','42','grupos + mata-mata','abr–out',null,'ussf'),
      K('Leagues Cup','Leagues Cup','internacional','36','18 MLS x 18 Liga MX, só confrontos entre ligas','ago–set','cd_leaguescup','ussf'),
      K('Campeones Cup','Campeones Cup','internacional','2','campeão MLS x campeão Liga MX','set','cd_campeonescup','ussf'),
      K('CONCACAF Champions Cup','Concacaf Champions Cup','internacional','27','principal torneio continental (MLS x Liga MX)','fev–mai','cd_concacaf','ussf')
    ]},

    mex: { nome:'México', iso:'mx', comps:[
      K('Liga MX · Apertura','Liga MX Apertura','liga','18','17 jogos + liguilla','jul–dez','cd_aperturamex','ligamx'),
      K('Liga MX · Clausura','Liga MX Clausura','liga','18','17 jogos + liguilla','jan–mai','cd_clausuramex','ligamx'),
      K('Liga de Expansão MX','Liga de Expansión MX','liga','16','Apertura e Clausura com liguilla','jan–dez',null,'ligamx'),
      K('Campeão dos Campeões','Campeón de Campeones','supercopa','2','campeões do Apertura e do Clausura','jul','cd_campeonmex','ligamx'),
      K('Copa MX','Copa México','copa','—','suspensa desde 2020–21; sem edição em 2026',null,'ligamx'),
      K('Supercopa da Liga MX','Supercopa de la Liga MX','supercopa','—','sem edição em 2026',null,'ligamx'),
      K('Leagues Cup','Leagues Cup','internacional','36','18 clubes da Liga MX x 18 da MLS','ago–set','cd_leaguescup','ussf'),
      K('Campeones Cup','Campeones Cup','internacional','2','campeão da Liga MX x campeão da MLS','set','cd_campeonescup','ussf'),
      K('CONCACAF Champions Cup','Concacaf Champions Cup','internacional','27','principal torneio continental (Liga MX x MLS)','fev–mai','cd_concacaf','ussf')
    ]},

    sula: { nome:'América do Sul', ico:'🌎', paises:true, comps:[
      K('Libertadores','CONMEBOL Libertadores','internacional','—','grupos + mata-mata','mar–nov','lib','conmebol'),
      K('Sul-Americana','CONMEBOL Sudamericana','internacional','—','preliminares, grupos + mata-mata','mar–nov','sul','conmebol'),
      K('Recopa Sul-Americana','CONMEBOL Recopa','internacional','2','campeão da Libertadores x campeão da Sul-Americana','fev',null,'conmebol')
    ]}
  };

  // países sul-americanos: liga + copas (o motor de país continua existindo)
  const SUL = {
    arg: { nome:'Argentina', iso:'ar', comps:[
      K('Liga Profissional','Liga Profesional 2026','liga','30','Tabela Anual · 30 clubes (Apertura + Clausura)','jan–dez','arg','afa'),
      K('Torneo Apertura','Torneo Apertura 2026','liga','30','2 zonas de 15 + oitavas, quartas, semi e final (jogo único)','jan–mai','cd_apertura','afa'),
      K('Torneo Clausura','Torneo Clausura 2026','liga','30','2 zonas de 15 + oitavas, quartas, semi e final (jogo único)','jul–dez','cd_clausura','afa'),
      K('Copa da Argentina','Copa Argentina','copa','64','eliminação direta em jogo único (sede neutra)','jan–dez','cd_copaarg','afa'),
      K('Supercopa da Argentina','Supercopa Argentina','supercopa','2','2026: Estudiantes x Independiente Rivadavia · jogo único','mar','cd_supercopaarg','afa'),
      K('Supercopa Internacional','Supercopa Internacional','supercopa','2','2026: Estudiantes x Rosario Central · jogo único','set','cd_supercopaint','afa'),
      K('Troféu dos Campeões','Trofeo de Campeones','supercopa','2','Campeão do Apertura x Campeão do Clausura · jogo único','dez','cd_trofeocampeoes','afa'),
      K('Primera Nacional','Primera Nacional','liga','36','2 zonas de 18 + playoffs de acesso','fev–nov',null,'afa')
    ]},
    bol: { nome:'Bolívia', iso:'bo', comps:[
      K('Divisão Profissional','División Profesional','liga','16','30 rodadas','abr–dez','bol','fbf'),
      K('Copa da Bolívia','Copa Paceña','copa','16','4 grupos + mata-mata','ago–nov','cd_copabol','fbf')
    ]},
    chi: { nome:'Chile', iso:'cl', comps:[
      K('Primera División','Campeonato Nacional','liga','16','pontos corridos + definições','fev–dez','chi','anfp'),
      K('Primera B','Campeonato Primera B','liga','16','pontos corridos + playoff','fev–nov',null,'anfp'),
      K('Copa do Chile','Copa Chile','copa','32','grupos + mata-mata','mar–nov','cd_copachi','anfp'),
      K('Copa da Liga','Copa de la Liga','taça da liga','16','1ª edição em 2026','jun–jul','cd_copaligachi','anfp'),
      K('Supercopa do Chile','Supercopa de Chile','supercopa','4','final four em janeiro','jan','cd_supercopachi','anfp')
    ]},
    col: { nome:'Colômbia', iso:'co', comps:[
      K('Primera A','Liga BetPlay Dimayor','liga','20','Apertura + Finalización com liguillas','jan–dez','col','dimayor'),
      K('Primera B','Torneo BetPlay Dimayor','liga','16','Apertura + Finalización','jan–nov',null,'dimayor'),
      K('Copa da Colômbia','Copa BetPlay Dimayor','copa','36','grupos + eliminatórias','mar–nov','cd_copacol','dimayor'),
      K('Superliga da Colômbia','Superliga BetPlay','supercopa','2','final em ida e volta','jan','cd_superligacol','dimayor')
    ]},
    ecu: { nome:'Equador', iso:'ec', comps:[
      K('Série A','Liga Ecuabet','liga','16','etapas + definição final','fev–dez','ecu','ligapro'),
      K('Série B','Serie B','liga','12','pontos corridos','fev–nov',null,'ligapro'),
      K('Copa do Equador','Copa Ecuador','copa','51','classificatórias + 16-avos em diante','mar–dez','cd_copaecu','ligapro'),
      K('Supercopa do Equador','Supercopa Ecuador','supercopa','2','jogo único','mai','cd_supercopaecu','ligapro'),
      K('Copa da Liga','Copa de la Liga','taça da liga','—','edição 2026 não confirmada',null,'ligapro')
    ]},
    par: { nome:'Paraguai', iso:'py', comps:[
      K('Primera División','Torneo de Primera División','liga','12','Apertura + Clausura','jan–nov','par','apf'),
      K('División Intermedia','División Intermedia','liga','16','pontos corridos','mar–out',null,'apf'),
      K('Copa do Paraguai','Copa Paraguay','copa','74','eliminação a jogo único','jun–dez','cd_copapar','apf'),
      K('Supertaça do Paraguai','Supercopa Paraguay','supercopa','2','jogo único','dez','cd_supercopapar','apf')
    ]},
    per: { nome:'Peru', iso:'pe', comps:[
      K('Liga 1','Liga 1','liga','18','Apertura + Clausura + playoffs','fev–dez','per','wp'),
      K('Liga 2','Liga2','liga','18','2 grupos regionais','mar–nov',null,'wp'),
      K('Copa da Liga','Copa de la Liga','taça da liga','34','grupos + mata-mata; semi ida e volta','jun–nov','cd_copaper','wp'),
      K('Copa Bicentenario','Copa Bicentenario','copa','—','não realizada; última edição em 2021',null,'wp')
    ]},
    uru: { nome:'Uruguai', iso:'uy', comps:[
      K('Campeonato Uruguayo','Liga AUF Uruguaya','liga','16','Apertura + Intermedio + Clausura + finais','fev–nov','uru','auf'),
      K('Segunda División','Segunda División Profesional','liga','14','Torneo Competencia + pontos corridos','mar–dez',null,'auf'),
      K('Copa do Uruguai','Copa AUF Uruguay','copa','40','eliminação com clubes de todas as divisões','ago–dez','cd_copauru','auf'),
      K('Copa da Liga AUF','Copa de la Liga AUF','taça da liga','—','torneio de verão em janeiro','jan','cd_copaligauru','auf'),
      K('Supertaça do Uruguai','Supercopa Uruguaya','supercopa','2','jogo único','jan','cd_supercopauru','auf')
    ]},
    ven: { nome:'Venezuela', iso:'ve', comps:[
      K('Liga FUTVE','Liga FUTVE','liga','14','Apertura + Clausura com quadrangulares','jan–dez','ven','ligafutve'),
      K('Copa da Venezuela','Copa Venezuela','copa','27','5 grupos + mata-mata','jun–dez','cd_copaven','ligafutve'),
      K('Supertaça da Venezuela','Supercopa de Venezuela','supercopa','—','edição 2026 não confirmada',null,'ligafutve'),
      K('Segunda División','Segunda División de Venezuela','liga','—','detalhes não confirmados',null,'ligafutve')
    ]}
  };

  Object.keys(SUL).forEach(k => {
    CATALOGO[k] = SUL[k];
    CATALOGO[k].iso = CATALOGO[k].iso || SUL[k].iso;
    // Libertadores, Sul-Americana e Recopa também integram a temporada de cada país da CONMEBOL
    CATALOGO[k].comps = CATALOGO[k].comps.concat(CATALOGO.sula.comps.map(c => Object.assign({}, c)));
  });
  CATALOGO.hist = { nome:'Histórico', ico:'📜', comps:[
    K('Todos os Tempos','Campeões e recordes','histórico','—','títulos e recordes de todas as competições','—','tt','wp')
  ]};

  window.CATALOGO_COMPETICOES = CATALOGO;
  window.FONTES_COMPETICOES = FONTES;
  window.competicoesDoPais = function(chave){ return CATALOGO[chave] ? CATALOGO[chave].comps : []; };
  window.competicaoPorChave = function(chave){
    let achou = null;
    Object.keys(CATALOGO).forEach(p => (CATALOGO[p].comps || []).forEach(c => { if (c.chave === chave && !achou) achou = Object.assign({ pais:p }, c); }));
    return achou;
  };

  /* ========================= TELA DO CATÁLOGO ========================= */
  if (typeof telaComp === 'function') {
    const CAT = CATALOGO;
    const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[c]));
    const TIPOS = {
      liga:'Liga', torneio:'Torneio', copa:'Copa', 'taça da liga':'Taça da liga',
      regional:'Copa regional', estadual:'Campeonato estadual', supercopa:'Supercopa',
      playoffs:'Playoffs', internacional:'Competição internacional', seleção:'Seleções',
      juvenile:'Juvenil', histórico:'Histórico'
    };
    const ORDEM = ['liga','torneio','copa','taça da liga','regional','estadual','supercopa','playoffs','internacional','seleção','juvenile','histórico'];
    const ICONE = {
      liga:'🏆', torneio:'🔁', copa:'🥇', 'taça da liga':'🥈', regional:'🗺️',
      estadual:'🏅', supercopa:'✨', playoffs:'🔥', internacional:'🌍', seleção:'🧤',
      juvenile:'🧒', histórico:'📜'
    };
    const jogavel = ch => {
      if (!ch) return false;
      if (ch.indexOf('cd_') === 0) return !!(window.COPAS_DOMESTICAS_POR_ID && window.COPAS_DOMESTICAS_POR_ID[ch.slice(3)]);
      return true;
    };

    /* ---------- dados "vivos" de cada competição ---------- */
    const cacheVivo = new Map();
    const DIA = 864e5;
    const anoAtual = () => { try { if (typeof anoTemp === 'function') return anoTemp(); } catch (e) {} return 2026; };
    const shortNome = id => { const t = S && S.teams && S.teams[id]; if (!t) return 'A definir'; return t.short && t.short.length <= 13 ? t.short : (String(t.name).length > 17 ? String(t.name).slice(0, 16) + '…' : t.name); };
    const crestDe = id => { try { const t = S && S.teams && S.teams[id]; return t && typeof crest === 'function' ? crest(t, 16) : ''; } catch (e) { return ''; } };
    const fmtDia = n => { if (n == null) return ''; const d = new Date(n * DIA); return String(d.getUTCDate()).padStart(2, '0') + '/' + String(d.getUTCMonth() + 1).padStart(2, '0'); };
    const rodadas = codigo => {
      try {
        const C = S.cal14 && S.cal14.ligas && S.cal14.ligas[codigo];
        if (C) return { fx: C.fx, datas: (C.datas || []).map(d => Math.round(d / DIA)), jogadas: C.prox || 0 };
        if ((codigo === 'A' || codigo === 'B') && S.fixtures && S.fixtures[codigo]) {
          const datas = [], cal = S.calendario || []; let jog = 0;
          cal.forEach((d, i) => { if (d && d.tipo === 'liga') { try { datas[d.r] = Math.round(dataDia(i).getTime() / DIA); } catch (e) {} if (i < S.dia) jog = Math.max(jog, d.r + 1); } });
          return { fx: S.fixtures[codigo], datas, jogadas: jog };
        }
      } catch (e) {}
      return null;
    };
    function vivoDe(ch){
      if (cacheVivo.has(ch)) return cacheVivo.get(ch);
      const r = { chip:'', cls:'', pct:0, linha:'', meu:false, campeao:null };
      try {
        if (!S || !S.teams) { cacheVivo.set(ch, r); return r; }
        if (ch.indexOf('cd_') === 0) {
          const id = ch.slice(3);
          const cup = window.COPAS_DOMESTICAS_POR_ID && window.COPAS_DOMESTICAS_POR_ID[id];
          const ed = (window.FOOTVR_COPAS_DOMESTICAS && window.FOOTVR_COPAS_DOMESTICAS.estado().ed[anoAtual() + ':' + id]) || null;
          let total = 0, feitos = 0, prox = null, proxFase = '';
          const lista = ed ? ed.clubes.map(c => c.id)
            : (cup && cup.tipo === 'supercopa') ? []
            : (cup && window.FOOTVR_COPAS_DOMESTICAS.timesDaCopa(cup).map(t => t.id)) || [];
          r.meu = lista.indexOf(S.user) >= 0;
          if (ed) {
            (ed.fases || []).forEach((fase, i) => {
              const conf = (ed.conf || [])[i] || {};
              (fase || []).forEach(x => {
                if (!x) return;
                if (conf.grupos && x.jogos) {
                  x.jogos.forEach(j => {
                    total++; if (j.gh != null) feitos++;
                    else if (!prox && (!r.meu || j.h === S.user || j.a === S.user)) { prox = j; proxFase = x.nome || 'Grupo'; }
                  });
                  return;
                }
                if (x.h == null || x.a == null) return;
                total += conf.duas ? 2 : 1;
                if (x.j1 && x.j1.gh != null) feitos++;
                if (conf.duas) {
                  if (x.j2 && x.j2.gh != null) feitos++;
                  else if (!prox && (!r.meu || x.h === S.user || x.a === S.user)) { prox = { h:x.a, a:x.h }; proxFase = (conf.nome || '') + ' · 2º jogo'; }
                } else {
                  if (x.gh != null) feitos++;
                  else if (!prox && (!r.meu || x.h === S.user || x.a === S.user)) { prox = x; proxFase = conf.nome || ''; }
                }
              });
            });
            if (ed.campeao != null) { r.campeao = ed.campeao; r.chip = 'campeã'; r.cls = 'cam'; r.pct = 100; }
            else { r.chip = 'ao vivo'; r.cls = 'live'; r.pct = total ? Math.round(feitos / total * 100) : 0; }
            if (prox && prox.h != null && prox.a != null) r.linha = `${esc(proxFase)} · ${crestDe(prox.h)} ${esc(shortNome(prox.h))} × ${esc(shortNome(prox.a))} ${crestDe(prox.a)}`;
            else if (!ed.campeao) r.linha = 'Próximas fases a sortear';
          } else {
            r.chip = 'em breve'; r.cls = 'soon';
            r.linha = cup ? `Sorteio a partir de ${String(cup.ini[1]).padStart(2,'0')}/${String(cup.ini[0]).padStart(2,'0')}` : '';
          }
        } else if (ch === 'nl' || ch === 'ca') {
          r.chip = 'em breve'; r.cls = 'soon';
          r.linha = 'Ainda não simulada neste jogo';
        } else if (ch === 'wc' && window.FOOTVR_SELECOES && window.FOOTVR_SELECOES.estado) {
          const E = window.FOOTVR_SELECOES.estado();
          const ks = Object.keys(E.copas || {}).map(Number).filter(a => a <= anoAtual()).sort((a, b) => b - a);
          const copa = ks.length ? E.copas[ks[0]] : null;
          if (!copa) { r.chip = 'em breve'; r.cls = 'soon'; r.linha = 'Seleções definidas pela força de cada país'; }
          else {
            const total = copa.jogos.length || 104;
            const feitos = copa.jogos.filter(x => x.ga != null).length;
            const dias = copa.jogos.map(x => Date.UTC(x.data[0], x.data[1], x.data[2]) / DIA);
            const periodo = `${fmtDia(Math.min(...dias))} a ${fmtDia(Math.max(...dias))}`;
            if (copa.campeao) { r.chip = 'campeã'; r.cls = 'cam'; r.pct = 100; r.linha = `Campeã: ${esc(copa.campeao)} · vice: ${esc(copa.vice || '')} · ${periodo}`; }
            else { r.chip = 'ao vivo'; r.cls = 'live'; r.pct = Math.round(feitos / total * 100); r.linha = `${periodo} · ${feitos} de ${total} jogos`; }
          }
        } else if (ch.indexOf('cat_') !== 0) {
          const ehLiga = ch.indexOf('liga:') === 0;
          const ctx = (typeof contextoComp === 'function') ? contextoComp(ehLiga ? 'liga' : ch) : null;
          r.meu = !!ctx && (ctx.times || []).some(t => t && t.id === S.user);
          const codigo = ehLiga ? ch.split(':')[1] : (ctx && ctx.comp) || null;
          const R = codigo ? rodadas(codigo) : null;
          if (R && R.fx && R.fx.length) {
            const total = R.fx.length, feitos = Math.min(total, R.jogadas || 0);
            r.pct = Math.round(feitos / total * 100);
            r.chip = 'rodada ' + Math.min(total, feitos + 1) + '/' + total;
            r.cls = 'live';
            const prox = (R.fx[feitos] || []).filter(p => Array.isArray(p) && p.length >= 2);
            const meuPar = r.meu && prox.find(p => p[0] === S.user || p[1] === S.user);
            const par = meuPar || prox[0];
            if (par) r.linha = `${meuPar ? 'Seu jogo · ' : ''}${crestDe(par[0])} ${esc(shortNome(par[0]))} × ${esc(shortNome(par[1]))} ${crestDe(par[1])}`;
            const dt = R.datas && R.datas[feitos];
            if (dt != null) r.linha += ` · ${fmtDia(dt)}`;
          } else {
            const cal = S.calendario || [];
            r.pct = cal.length ? Math.round((S.dia || 0) / cal.length * 100) : 0;
            r.chip = 'temporada'; r.cls = 'temp';
            r.linha = 'Acompanhe a tabela e a artilharia';
          }
        }
      } catch (e) {}
      cacheVivo.set(ch, r); return r;
    }

    function htmlCatalogo(pais){
      cacheVivo.clear();
      const c = CAT[pais];
      if (!c) return '<section class="card"><p class="vazio">Catálogo não encontrado.</p></section>';
      const bandeira = c.iso
        ? `<img class="cct-flag" src="https://flagcdn.com/w40/${c.iso}.png" alt="">`
        : `<span class="cct-ico">${c.ico || '🌍'}</span>`;
      const grupos = {};
      (c.comps || []).forEach(x => { (grupos[x.tipo] || (grupos[x.tipo] = [])).push(x); });
      const ordem = ORDEM.filter(t => grupos[t]).concat(Object.keys(grupos).filter(t => ORDEM.indexOf(t) < 0));
      const secoes = ordem.map(tipo => {
        const cards = grupos[tipo].map(x => {
          const j = jogavel(x.chave);
          const a = j ? ` data-acao="cat-ir" data-v="${esc(x.chave)}" role="button" tabindex="0"` : '';
          const v = j ? vivoDe(x.chave) : null;
          const cls = ['cct-card', j ? 'jog' : '', v && v.cls ? 's-' + v.cls : '', v && v.campeao != null ? 'campea' : '', v && v.meu ? 'meu' : ''].filter(Boolean).join(' ');
          const chip = v && v.chip
            ? `<span class="cct-chip ${v.cls}">${v.cls === 'live' ? '<i></i>' : ''}${esc(v.chip)}</span>`
            : '<span class="cct-chip ref">info</span>';
          const corpo = v && v.linha ? `<div class="cct-next">${v.linha}</div>` : `<p class="cct-fmt">${esc(x.formato)}</p>`;
          return `<div class="${cls}"${a}>
            <div class="cct-cab"><div class="cct-flagbox">${bandeira}</div><div class="cct-titulo"><b>${esc(x.nome)}</b><small>${esc(x.oficial)}</small></div>${chip}</div>
            <div class="cct-bar"><span style="width:${v ? v.pct : 0}%"></span></div>
            ${corpo}
            <div class="cct-pe"><span>${ICONE[tipo] || '⚽'} ${esc(TIPOS[tipo] || tipo)} · ${esc(x.clubes)} clubes</span><span>${esc(x.meses)}</span></div>
            ${v && v.meu && x.chave !== 'liga:A' && x.chave !== 'liga:B' ? '<div class="cct-meu">⭐ Seu clube está na disputa</div>' : ''}
            ${j ? '<div class="cct-abrir">Abrir competição →</div>' : `<div class="cct-fonte">Fonte: ${esc((window.FONTES_COMPETICOES || {})[x.fonte] || x.fonte || '—')}</div>`}
          </div>`;
        }).join('');
        return `<section class="cct-sec"><h3>${ICONE[tipo] || '⚽'} ${esc(TIPOS[tipo] || tipo)} <small>${grupos[tipo].length}</small></h3><div class="cct-grid">${cards}</div></section>`;
      }).join('');
      const total = (c.comps || []).length;
      const jogaveis = (c.comps || []).filter(x => jogavel(x.chave));
      const vivos = jogaveis.filter(x => vivoDe(x.chave).cls === 'live').length;
      const meus = jogaveis.filter(x => vivoDe(x.chave).meu).length;
      return `<section class="cct">
        <div class="card cct-topo"><div class="cct-tit">${bandeira}<div><h2>Catálogo 2026 · ${esc(c.nome)}</h2><p>${total} competições reais · ${jogaveis.length} jogáveis · ${vivos} em andamento · seu clube em ${meus}</p></div></div>
        <p class="cct-aviso">O painel acompanha o seu save: barra de progresso, próximo jogo e destaque verde quando o seu clube está na disputa. Cartões <b>jogáveis</b> abrem a tela correspondente; os demais são referência do formato real de 2026.</p></div>
        ${secoes}
      </section>`;
    }
    document.addEventListener('click', e => {
      const el = e.target.closest && e.target.closest('[data-acao="cat-ir"]'); if (!el) return;
      e.preventDefault(); e.stopPropagation();
      const ch = el.dataset.v || '';
      if (ch.indexOf('liga:') === 0) { ui.comp = 'liga'; ui.divTabela = ch.split(':')[1]; }
      else ui.comp = ch;
      ui.compSub = 'base';
      if (typeof render === 'function') render();
    }, true);
    const _tc = telaComp;
    window.telaComp = telaComp = function(){
      const aba = typeof ui !== 'undefined' && ui.comp ? String(ui.comp) : '';
      if (aba.indexOf('cat_') === 0) {
        let h = '';
        try { if (typeof window.renderHeaderCompeticoesModerno === 'function') h = window.renderHeaderCompeticoesModerno(aba, 'base', null); } catch (e) {}
        return h + htmlCatalogo(aba.slice(4));
      }
      return _tc.apply(this, arguments);
    };
    // reaproveitado pelo cabeçalho de COMPETIÇÕES (campeonatos.js) para os cards vivos
    window.FOOTVR_VIVO = vivoDe;
    window.FOOTVR_VIVO_RESET = () => cacheVivo.clear();
    const css = document.createElement('style');
    css.textContent = `
    .cct-flag{width:40px;height:28px;border-radius:6px;object-fit:cover;box-shadow:0 0 0 1px rgba(0,0,0,.12);flex-shrink:0}
    .cct-ico{font-size:2rem;line-height:1;width:40px;text-align:center}
    .cct-topo{padding:16px 18px}
    .cct-tit{display:flex;gap:12px;align-items:center}
    .cct-tit h2{margin:0;font-size:1.05rem;color:var(--ink,#0f172a)}
    .cct-tit p{margin:2px 0 0;font-size:.74rem;color:var(--tx3,#94a3b8);font-weight:700}
    .cct-aviso{margin:12px 0 0;padding:10px 12px;border-radius:10px;background:rgba(22,163,74,.07);color:var(--tx2,#475569);font-size:.76rem;line-height:1.5}
    .cct-sec{margin-top:18px}
    .cct-sec>h3{margin:0 0 9px;font:800 .74rem var(--fonte,system-ui);text-transform:uppercase;letter-spacing:.07em;color:var(--tx2,#475569)}
    .cct-sec>h3 small{font-size:.62rem;background:var(--sf2,#f8fafc);border:1px solid var(--bd,#e5e7eb);border-radius:999px;padding:1px 7px;margin-left:5px}
    .cct-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(258px,1fr));gap:10px}
    .cct-card{position:relative;overflow:hidden;border:1px solid var(--bd,#e5e7eb);border-radius:14px;background:var(--sf,#fff);padding:12px;color:var(--ink,#0f172a);transition:transform .16s,box-shadow .16s,border-color .16s}
    .cct-card.jog{cursor:pointer}
    .cct-card.jog:hover{transform:translateY(-3px);border-color:#16a34a;box-shadow:0 10px 24px rgba(15,23,42,.13)}
    .cct-card.s-live{border-color:rgba(22,163,74,.45);background:linear-gradient(150deg,rgba(22,163,74,.09),var(--sf,#fff) 55%)}
    .cct-card.s-cam{border-color:rgba(234,179,8,.55);background:linear-gradient(150deg,rgba(234,179,8,.14),var(--sf,#fff) 55%)}
    .cct-card.s-soon{border-color:rgba(59,130,246,.35)}
    .cct-card.meu{box-shadow:0 0 0 2px rgba(22,163,74,.2)}
    .cct-cab{display:flex;gap:9px;align-items:flex-start}
    .cct-flagbox{flex:0 0 40px;display:flex;align-items:center;justify-content:center}
    .cct-titulo{flex:1;min-width:0}
    .cct-titulo b{display:block;font-size:.83rem;line-height:1.2}
    .cct-titulo small{display:block;font-size:.62rem;color:var(--tx3,#94a3b8);font-style:italic;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin-top:2px}
    .cct-chip{font-size:.54rem;font-weight:900;text-transform:uppercase;letter-spacing:.06em;padding:3px 7px;border-radius:999px;white-space:nowrap;display:inline-flex;align-items:center;gap:4px;background:rgba(100,116,139,.14);color:#64748b}
    .cct-chip.live{background:rgba(22,163,74,.15);color:#15803d}
    .cct-chip.cam{background:rgba(234,179,8,.2);color:#a16207}
    .cct-chip.soon{background:rgba(59,130,246,.13);color:#1d4ed8}
    .cct-chip.temp{background:rgba(99,102,241,.13);color:#4338ca}
    .cct-chip i{width:6px;height:6px;border-radius:50%;background:#16a34a;animation:cct-pulse 1.4s infinite}
    @keyframes cct-pulse{0%,100%{opacity:1;box-shadow:0 0 0 0 rgba(22,163,74,.5)}50%{opacity:.45;box-shadow:0 0 0 5px rgba(22,163,74,0)}}
    .cct-bar{height:5px;border-radius:99px;background:var(--bd,#e5e7eb);margin:11px 0 8px;overflow:hidden}
    .cct-bar span{display:block;height:100%;border-radius:99px;background:linear-gradient(90deg,#16a34a,#86efac)}
    .cct-card.s-cam .cct-bar span{background:linear-gradient(90deg,#ca8a04,#fde047)}
    .cct-next{font-size:.7rem;color:var(--tx2,#475569);line-height:1.4;min-height:2.5em}
    .cct-next img{vertical-align:-3px}
    .cct-pe{display:flex;justify-content:space-between;gap:6px;margin-top:9px;font-size:.6rem;font-weight:700;color:var(--tx3,#94a3b8)}
    .cct-meu{margin-top:7px;font-size:.62rem;font-weight:800;color:#15803d}
    .cct-fmt{margin:8px 0 0;font-size:.7rem;color:var(--tx2,#475569);line-height:1.45}
    .cct-fonte{margin-top:7px;font-size:.58rem;color:var(--tx3,#94a3b8)}
    .cct-abrir{margin-top:7px;font-size:.64rem;font-weight:800;color:#15803d}`;
    document.head.appendChild(css);
  }
})();
