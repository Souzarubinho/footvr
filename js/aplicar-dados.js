/* =====================================================================
   FootVR · aplica força (OVR) e estrela de js/dados-jogadores.js
   - Casa por nome + clube (nomes repetidos como "Pedro" ou "Danilo" não se misturam).
   - Cada jogador é atualizado UMA vez por versão dos dados (marca p.dadosV), então a evolução
     dele nas temporadas seguintes não é apagada.
   - Força nova fica protegida (p.ovrManual) contra as rotinas que reajustam níveis.
   - Atributos são deslocados pela mesma diferença do nível (mantém o estilo do jogador).
   - Jogadores editados à mão no editor do jogo (p.editadoManual) não são tocados.
   ===================================================================== */
(function(){
  'use strict';
  const D = window.DADOS_JOGADORES;
  if (!D || !D.j || typeof render !== 'function') return;

  const norm = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();
  const STOP = new Set(['fc','cf','ec','sc','ac','cd','club','clube','de','do','da','del','the','afc','sv','ss','as','us','cr','se','esporte','futebol','football','calcio','rc','rcd','ca','fk','sk','vfl','vfb','tsg','1','and']);
  const toks = s => norm(s).split(' ').filter(t => t && !STOP.has(t));
  function simClube(a, b){
    const na = norm(a), nb = norm(b); if (!na || !nb) return 0; if (na === nb) return 1;
    const A = toks(a), B = toks(b); if (!A.length || !B.length) return 0;
    let i = 0; A.forEach(t => { if (B.some(u => u === t || (t.length > 3 && (u.startsWith(t) || t.startsWith(u))))) i++; });
    return i / Math.max(A.length, B.length);
  }
  const ESTRELA = ['nenhuma', 'azul', 'amarela', 'vermelha'];

  function registroPara(p, clube){
    const lista = D.j[norm(p.name)]; if (!lista) return null;
    if (!clube) return lista.length === 1 ? lista[0] : null;        // mercado/sem clube: só se o nome for único
    let melhor = null, nota = 0;
    lista.forEach(r => { const s = simClube(r[0], clube.name); if (s > nota) { nota = s; melhor = r; } });
    if (nota >= 0.5) return melhor;
    if (clube.short) { const r2 = lista.find(r => norm(r[0]) === norm(clube.short)); if (r2) return r2; }
    return null;
  }

  const DIV_PAIS = {
    A:'Brasil', B:'Brasil', C:'Brasil', D:'Brasil', L:'Brasil',
    PL:'Inglaterra', CH:'Inglaterra', LL:'Espanha', LL2:'Espanha',
    SA:'Itália', SB:'Itália', BL:'Alemanha', BL2:'Alemanha',
    L1:'França', L2:'França', LP:'Portugal', LP2:'Portugal',
    NED:'Holanda', BEL:'Bélgica', SCO:'Escócia', GRE:'Grécia',
    AUT:'Áustria', DEN:'Dinamarca', UKR:'Ucrânia', TR:'Turquia',
    SPL:'Arábia Saudita', MLS:'Estados Unidos', MEX:'México'
  };

  function canonPais(n){
    if (!n) return null;
    const s = String(n).trim();
    if (!s || /^\d+$/.test(s)) return null;
    try { if (window.PAISES_FOOTVR && PAISES_FOOTVR.canon) return PAISES_FOOTVR.canon(s) || s; } catch (e) {}
    return s;
  }

  function atualizar(p, clube){
    if (!p) return 0;
    // nacionalidade (marca própria: corrige o país mesmo em quem já recebeu força/estrela)
    if (p.nacV !== D.v) {
      p.nacV = D.v;
      if (!p.editadoManual) {
        let rn = registroPara(p, clube);
        if (!rn) {
          const lista = D.j[norm(p.name)];
          if (lista && lista.length === 1) rn = lista[0];
        }
        const real = rn && rn[4] ? canonPais(rn[4]) : null;
        if (real) p.nac = real;
        else {
          const atual = canonPais(p.nac);
          if (atual) p.nac = atual;
          else if (clube) p.nac = canonPais(clube.pais) || DIV_PAIS[clube.div] || 'Brasil';
        }
      }
    }
    if (p.dadosV === D.v) return 0;
    p.dadosV = D.v;
    if (p.editadoManual) return 0;
    const r = registroPara(p, clube); if (!r) return 0;
    const [, ovr, est, idade] = r;
    // idade só é corrigida quando está muito errada (5+ anos), ex.: Fábio do Fluminense aparecia com 21 em vez de 46
    if (typeof idade === 'number' && idade > 14 && typeof p.age === 'number' && Math.abs(idade - p.age) >= 5) p.age = idade;
    // Preserva as forças calibradas no BR2026 (Série A/B): nunca rebaixa OVR de atletas do Brasil
    const ehBR = !!(clube && (clube.div === 'A' || clube.div === 'B'));
    const aplicarOvr = typeof ovr === 'number' && ovr > 0 && ovr !== p.ovr && (!ehBR || ovr > (p.ovr || 0));
    if (aplicarOvr){
      const delta = ovr - (p.ovr || ovr);
      p.ovr = ovr;
      if (p.at && typeof p.at === 'object') {
        for (const k in p.at) { if (typeof p.at[k] === 'number') p.at[k] = Math.max(20, Math.min(99, Math.round(p.at[k] + delta))); }
      } else if (typeof gerarAtributos === 'function') {
        p.at = gerarAtributos(p);
      }
      if (typeof p.pot === 'number') p.pot = Math.max(p.pot + Math.min(0, delta), ovr);
    }
    p.ovrManual = true;
    const e = ESTRELA[est] || 'nenhuma';
    p.estrela = e;
    p.fenomeno = e === 'vermelha';
    p.craque = e === 'amarela' || e === 'vermelha';
    p.ascensao = e === 'azul';
    return 1;
  }

  let _brOvrMap = null;
  function mapaOvrBR2026() {
    if (_brOvrMap) return _brOvrMap;
    _brOvrMap = new Map();
    try {
      if (typeof BR2026 === 'string') {
        BR2026.split('\n').slice(1).forEach(l => {
          const f = l.split(';');
          if (f.length >= 9) {
            const cl = norm(f[0]), nm = norm(f[5]), o = parseInt(f[8], 10);
            if (cl && nm && o > 0) _brOvrMap.set(cl + '|' + nm, o);
          }
        });
      }
    } catch (e) {}
    return _brOvrMap;
  }

  let ultimo = 0;
  function aplicarDadosJogadores(){
    try {
      if (typeof S === 'undefined' || !S || !S.teams) return 0;
      let n = 0;
      const brMap = mapaOvrBR2026();
      S.teams.forEach(t => {
        if (!t || !t.players) return;
        const ehBR = t.div === 'A' || t.div === 'B';
        const clN = ehBR ? norm(t.name) : '';
        t.players.forEach(p => {
          n += atualizar(p, t);
          // Restaura OVR calibrado do BR2026 em saves já abertos onde aplicar-dados tinha rebaixado
          if (ehBR && p && !p.editadoManual && !p.brOvrRestaurado) {
            p.brOvrRestaurado = 1;
            const ovrOrig = brMap.get(clN + '|' + norm(p.name));
            if (ovrOrig && ovrOrig > (p.ovr || 0)) {
              const delta = ovrOrig - (p.ovr || ovrOrig);
              p.ovr = ovrOrig;
              if (p.at && typeof p.at === 'object') {
                for (const k in p.at) { if (typeof p.at[k] === 'number') p.at[k] = Math.max(20, Math.min(99, Math.round(p.at[k] + delta))); }
              }
              if (typeof p.pot === 'number') p.pot = Math.max(p.pot, ovrOrig);
              n++;
            }
          }
        });
      });
      (S.mercado || []).forEach(p => { n += atualizar(p, null); });
      if (n) {
        S.teams.forEach(t => { if (t && t.players) t.players.sort((a, b) => b.ovr - a.ovr); });
        S.dadosJogadoresV = D.v;
        if (n > 20 && Date.now() - ultimo > 5000) { ultimo = Date.now(); console.info(`[FootVR] força e estrela atualizadas em ${n} jogadores (dados ${D.v}).`); }
      }
      return n;
    } catch (e) { return 0; }
  }
  window.aplicarDadosJogadores = aplicarDadosJogadores;

  // roda antes de cada tela: na carreira carregada, numa carreira nova e quando entram times novos no jogo
  const _render = render;
  render = function(){ aplicarDadosJogadores(); return _render.apply(this, arguments); };
  if (typeof iniciarDia === 'function'){
    const _id = iniciarDia;
    iniciarDia = function(){ aplicarDadosJogadores(); return _id.apply(this, arguments); };
  }
})();
