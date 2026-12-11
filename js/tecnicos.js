/* =====================================================================
   FootVR · v3.19 · TÉCNICOS REAIS de clubes e seleções (temporada 2026-27)
   - Dados em js/tecnicos-dados.js (gerado a partir da Wikipédia).
   - Cada clube ganha t.manager (aparece no pré-jogo, na página do clube e nas tabelas).
   - Cada seleção mostra o técnico em Seleções & Copa; quando você assume a seleção, o nome é o seu.
   - O seu clube continua com você como técnico.
   ===================================================================== */
(function(){
  'use strict';
  const D = window.TECNICOS_DADOS; if (!D) return;
  const TIRAR = new Set(['fc', 'cf', 'sc', 'ac', 'afc', 'club', 'clube', 'de', 'da', 'do', 'futebol', 'football', 'esporte', 'regatas', 'ec', 'se', 'cr', 'sport', 'the', 'fk', 'sk', 'if', 'bk', 'cd', 'ud', 'rcd', 'ss', 'ssc', 'us', 'as', 'ogc', 'losc', 'rc', 'ca', 'sv', 'vfb', 'vfl', 'tsg', 'kv', 'krc', 'kaa', 'rsc', 'royal', 'cp', 'fc.', 'calcio', 'club.', 'ff', 'ik', 'bv', 'sad', 'futbol', 'clube.', 'and']);
  const tokens = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/ø/g, 'o').replace(/æ/g, 'ae').replace(/ı/g, 'i').toLowerCase().replace(/[^a-z0-9 ]/g, ' ').split(/\s+/).filter(Boolean);
  const chave = s => tokens(s).join(' ');
  const essencial = s => tokens(s).filter(t => !TIRAR.has(t)).join(' ');
  const ALIAS = {
    'atletico mineiro': 'Atlético-MG', 'athletico paranaense': 'Athletico-PR', 'red bull bragantino': 'Red Bull Bragantino', 'bragantino': 'Red Bull Bragantino', 'vasco da gama': 'Vasco', 'vasco': 'Vasco', 'newcastle united': 'Newcastle', 'tottenham hotspur': 'Tottenham', 'athletic bilbao': 'Athletic Club', 'deportivo a coruna': 'Deportivo', 'mainz 05': 'Mainz', 'sc paderborn': 'SC Paderborn 07', 'auxerre': 'AJ Auxerre', 'estoril praia': 'Estoril', 'estrela da amadora': 'Estrela',
    'bayern munich': 'Bayern de Munique', 'inter milan': 'Internazionale', 'internazionale': 'Internazionale', 'milan': 'AC Milan', 'roma': 'AS Roma', 'porto': 'FC Porto', 'monaco': 'AS Monaco',
    'brighton hove albion': 'Brighton', 'hoffenheim': 'TSG Hoffenheim', 'rennes': 'Stade Rennais', 'koln': 'FC Cologne', '1 fc koln': 'FC Cologne', 'paris saint germain': 'Paris Saint-Germain',
    'psv eindhoven': 'PSV', 'feyenoord': 'Feyenoord', 'ajax': 'Ajax', 'az': 'AZ Alkmaar', 'kobenhavn': 'Copenhague', 'copenhagen': 'Copenhague', 'aek athens': 'AEK Atenas', 'heart of midlothian': 'Hearts',
    'rapid wien': 'Rapid Viena', 'rapid vienna': 'Rapid Viena', 'austria wien': 'Austria Viena', 'red bull salzburg': 'Red Bull Salzburg', 'salzburg': 'Red Bull Salzburg',
    'america mineiro': 'América-MG', 'atletico goianiense': 'Atlético-GO', 'operario ferroviario': 'Operário-PR', 'hamburger sv': 'Hamburg SV', 'union sg': 'Union Saint-Gilloise', 'cercle brugge': 'Cercle Brugge KSV',
    'ob': 'Odense Boldklub', 'asteras tripolis': 'Asteras Tripoli', 'd c united': 'DC United', 'a e kifisia': 'Kifisia', 'paris fc': 'Paris FC', 'lorient': 'Lorient', 'genk': 'Racing Genk', 'sint truiden': 'Sint-Truidense', 'copenhagen': 'Copenhague',
    'besiktas': 'Beşiktaş', 'fenerbahce': 'Fenerbahçe', 'istanbul basaksehir': 'Başakşehir', 'basaksehir': 'Başakşehir', 'kasimpasa': 'Kasımpaşa', 'goztepe': 'Göztepe', 'caykur rizespor': 'Çaykur Rizespor', 'rizespor': 'Çaykur Rizespor', 'eyupspor': 'Eyüpspor', 'genclerbirligi': 'Gençlerbirliği', 'corum': 'Çorum FK', 'amed': 'Amed SK', 'erzurumspor': 'Erzurumspor',
  };
  // liga do Wikipédia → divisões do jogo
  const LIGA_DIV = [
    [/brasileir.*s[eé]rie a|serie a.*brasil|campeonato brasileiro s[eé]rie a/i, ['A']], [/s[eé]rie b/i, ['B', 'C']], [/premier league/i, ['PL']], [/championship/i, ['CH']], [/la liga|laliga(?! 2)/i, ['LL']],
    [/segunda|laliga 2/i, ['LL2']], [/^2\.? ?bundesliga|2\. bundesliga/i, ['BL2']], [/austrian/i, ['AUT']], [/bundesliga/i, ['BL']], [/serie a/i, ['SA']], [/serie b/i, ['SB']], [/ligue 1/i, ['L1']], [/ligue 2/i, ['L2']],
    [/primeira|liga portugal/i, ['LP']], [/s[uü]per lig/i, ['TR']], [/eredivisie/i, ['NED']], [/belgian|pro league/i, ['BEL']], [/scottish/i, ['SCO']], [/greece|greek/i, ['GRE']], [/danish/i, ['DEN']], [/saudi/i, ['SPL']], [/major league|mls/i, ['MLS']], [/argentin/i, ['S']],
  ];
  function divsDa(liga){ const m = LIGA_DIV.find(([re]) => re.test(liga)); return m ? m[1] : null; }

  function acharTime(nome, divs){
    const pool = S.teams.filter(t => !divs || divs.includes(t.div) || t.div === 'E');
    const k = chave(nome), e = essencial(nome), al = ALIAS[k] || ALIAS[e];
    if (al) { const t = pool.find(t => t.name === al) || S.teams.find(t => t.name === al); if (t) return t; }
    const ex = S.teams.find(t => t.name === nome); if (ex && (!divs || divs.includes(ex.div))) return ex;
    let t = pool.find(t => chave(t.name) === k || (t.nomeEN && chave(t.nomeEN) === k)); if (t) return t;
    t = pool.find(t => e && (essencial(t.name) === e || (t.nomeEN && essencial(t.nomeEN) === e))); if (t) return t;
    // um contém o outro (apenas se for único)
    if (!e || e.split(' ').length < 2) return null;
    const cont = pool.filter(t => { const a = essencial(t.name); return a && a.split(' ').length >= 2 && (a.split(' ').every(x => e.split(' ').includes(x)) || e.split(' ').every(x => a.split(' ').includes(x))); });
    return cont.length === 1 ? cont[0] : null;
  }

  let aplicadoEm = -1;
  function aplicar(){
    if (!S || !S.teams || aplicadoEm === S.teams.length) return;
    aplicadoEm = S.teams.length;
    const usados = new Set();
    Object.entries(D.clubes || {}).forEach(([liga, mapa]) => {
      const divs = divsDa(liga);
      Object.entries(mapa).forEach(([clube, tec]) => {
        const t = acharTime(clube, divs) || acharTime(clube, null);
        if (!t || t.id === S.user || usados.has(t.id)) return;
        usados.add(t.id); t.manager = String(tec);
      });
    });
  }
  // técnico de cada seleção (nome em português do jogo)
  const SEL = {};
  Object.entries(D.selecoes || {}).forEach(([pais, tec]) => {
    const pt = window.PAISES_FOOTVR && PAISES_FOOTVR.canon(pais) || pais;
    SEL[pt] = String(tec);
  });
  window.tecnicoDaSelecao = pais => {
    const voce = S && S.sel && S.sel.tecnico === pais;
    return voce ? ((S.treinador || S.tecnico || 'Você') + ' (você)') : (SEL[pais] || null);
  };
  window.tecnicoDoClube = t => !t ? null : t.id === S.user ? (S.treinador || S.tecnico || 'Você') : (t.manager || null);

  // página do clube: técnico ao lado do estádio
  if (typeof telaClubes === 'function') {
    const _tc = telaClubes;
    telaClubes = function(){
      const h = _tc.apply(this, arguments);
      try {
        const t = S.teams.find(x => x.id === ui.clubeVer) || null; const tec = tecnicoDoClube(t);
        if (t && tec && typeof h === 'string') {
          const alvo = '>' + divNome(t) + '</span>';
          const i = h.indexOf(alvo);
          if (i >= 0) return h.slice(0, i + alvo.length) + `<span class="pill" style="background:var(--sf3);color:var(--tx2);font-size:0.80rem">👔 Técnico: ${esc(tec)}</span>` + h.slice(i + alvo.length);
        }
      } catch (e) {}
      return h;
    };
  }
  { const _r = render; render = function(){ try { aplicar(); } catch (e) {} return _r.apply(this, arguments); }; }
  window.FOOTVR_TECNICOS = { aplicar, SEL, acharTime };
})();
