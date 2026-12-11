/* =====================================================================
   FootVR · v6.5 · CATEGORIAS DE BASE DE TODOS OS CLUBES (SUB-23, SUB-20, SUB-17)
                   + CAMPEONATO BRASILEIRO SUB-20 (2026)
   ---------------------------------------------------------------------
   1. Base completa (Sub-23, Sub-20 e Sub-17) para TODOS os clubes do jogo:
      - Dados reais 2026 para clubes brasileiros, Manchester United e gigantes
        europeus/sul-americanos, marcados como "Base real 2026".
      - Geração determinística realista para clubes/categorias sem elenco real,
        explicitamente identificada como "Gerado automaticamente".
   2. Campeonato Brasileiro Sub-20 2026:
      - 20 clubes reais da edição 2026, turno único (19 rodadas), G-8 para
        quartas/semi/final em ida e volta e Z-3 rebaixados.
      - Avança automaticamente conforme as datas do calendário (mar–set).
   ===================================================================== */
(function () {
  'use strict';

  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const norm = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();

  /* -------------------------------------------------------------------
     1. ELENCOS REAIS DE BASE 2026 (EUROPA, AMÉRICA DO SUL E BRASIL)
     ------------------------------------------------------------------- */
  const BASE_REAL_EXTERIOR = {
    'manchester united': [
      // Sub-23 / U21
      { name: 'Chido Obi', pos: 'ATA', age: 18, ovr: 66, pot: 86, cat: 'sub20' },
      { name: 'Sékou Koné', pos: 'VOL', age: 20, ovr: 67, pot: 85, cat: 'sub23' },
      { name: 'Jack Fletcher', pos: 'MEI', age: 19, ovr: 65, pot: 84, cat: 'sub20' },
      { name: 'Tyler Fletcher', pos: 'VOL', age: 19, ovr: 63, pot: 82, cat: 'sub20' },
      { name: 'Harry Amass', pos: 'LAT', age: 19, ovr: 66, pot: 85, cat: 'sub20' },
      { name: 'Ethan Wheatley', pos: 'ATA', age: 20, ovr: 65, pot: 82, cat: 'sub23' },
      { name: 'Elyh Harrison', pos: 'GOL', age: 20, ovr: 64, pot: 81, cat: 'sub23' },
      { name: 'Louis Jackson', pos: 'ZAG', age: 20, ovr: 64, pot: 80, cat: 'sub23' },
      { name: 'Shea Lacey', pos: 'ATA', age: 18, ovr: 64, pot: 86, cat: 'sub20' },
      { name: 'Gabriele Biancheri', pos: 'ATA', age: 19, ovr: 64, pot: 83, cat: 'sub20' },
      { name: 'Jaydan Kamason', pos: 'LAT', age: 19, ovr: 63, pot: 81, cat: 'sub20' },
      { name: 'James Scanlon', pos: 'MEI', age: 19, ovr: 63, pot: 81, cat: 'sub20' },
      // Sub-17 / U18
      { name: 'Godwill Kukonki', pos: 'ZAG', age: 17, ovr: 61, pot: 84, cat: 'sub17' },
      { name: 'Bendito Mantato', pos: 'ATA', age: 17, ovr: 61, pot: 85, cat: 'sub17' },
      { name: 'Jim Thwaites', pos: 'MEI', age: 17, ovr: 60, pot: 83, cat: 'sub17' },
      { name: 'Amir Ibragimov', pos: 'ATA', age: 17, ovr: 60, pot: 84, cat: 'sub17' },
      { name: 'Will Murdock', pos: 'GOL', age: 17, ovr: 58, pot: 80, cat: 'sub17' }
    ],
    'manchester city': [
      { name: 'Nico O\'Reilly', pos: 'MEI', age: 20, ovr: 69, pot: 86, cat: 'sub23' },
      { name: 'Jahmai Simpson-Pusey', pos: 'ZAG', age: 20, ovr: 67, pot: 84, cat: 'sub23' },
      { name: 'Divine Mukasa', pos: 'MEI', age: 18, ovr: 64, pot: 86, cat: 'sub20' },
      { name: 'Stephen Mfuni', pos: 'ZAG', age: 17, ovr: 61, pot: 84, cat: 'sub17' },
      { name: 'Reigan Heskey', pos: 'ATA', age: 17, ovr: 60, pot: 83, cat: 'sub17' }
    ],
    'arsenal': [
      { name: 'Tommy Setford', pos: 'GOL', age: 19, ovr: 64, pot: 83, cat: 'sub20' },
      { name: 'Ayden Heaven', pos: 'ZAG', age: 19, ovr: 65, pot: 84, cat: 'sub20' },
      { name: 'Josh Nichols', pos: 'LAT', age: 19, ovr: 64, pot: 82, cat: 'sub20' },
      { name: 'Max Dowman', pos: 'MEI', age: 16, ovr: 62, pot: 88, cat: 'sub17' },
      { name: 'Jack Porter', pos: 'GOL', age: 17, ovr: 59, pot: 82, cat: 'sub17' }
    ],
    'chelsea': [
      { name: 'Josh Acheampong', pos: 'LAT', age: 19, ovr: 68, pot: 86, cat: 'sub20' },
      { name: 'Tyrique George', pos: 'ATA', age: 19, ovr: 67, pot: 85, cat: 'sub20' },
      { name: 'Shim Mheuka', pos: 'ATA', age: 18, ovr: 64, pot: 85, cat: 'sub20' },
      { name: 'Reggie Walsh', pos: 'MEI', age: 17, ovr: 60, pot: 84, cat: 'sub17' }
    ],
    'liverpool': [
      { name: 'Trey Nyoni', pos: 'MEI', age: 18, ovr: 67, pot: 86, cat: 'sub20' },
      { name: 'Rio Ngumoha', pos: 'ATA', age: 17, ovr: 64, pot: 88, cat: 'sub17' },
      { name: 'Jayden Danns', pos: 'ATA', age: 20, ovr: 68, pot: 84, cat: 'sub23' },
      { name: 'Amara Nallo', pos: 'ZAG', age: 19, ovr: 64, pot: 82, cat: 'sub20' }
    ],
    'real madrid': [
      { name: 'Joan Martínez', pos: 'ZAG', age: 18, ovr: 66, pot: 87, cat: 'sub20' },
      { name: 'Jesús Fortea', pos: 'LAT', age: 18, ovr: 65, pot: 85, cat: 'sub20' },
      { name: 'Gonzalo García', pos: 'ATA', age: 21, ovr: 69, pot: 84, cat: 'sub23' },
      { name: 'Paulo Iago', pos: 'MEI', age: 18, ovr: 63, pot: 83, cat: 'sub20' },
      { name: 'Enzo Alves', pos: 'ATA', age: 16, ovr: 60, pot: 85, cat: 'sub17' }
    ],
    'barcelona': [
      { name: 'Toni Fernández', pos: 'ATA', age: 17, ovr: 65, pot: 87, cat: 'sub17' },
      { name: 'Guille Fernández', pos: 'MEI', age: 17, ovr: 65, pot: 87, cat: 'sub17' },
      { name: 'Quim Junyent', pos: 'MEI', age: 18, ovr: 64, pot: 84, cat: 'sub20' },
      { name: 'Diego Kochen', pos: 'GOL', age: 19, ovr: 66, pot: 85, cat: 'sub20' },
      { name: 'Andrés Cuenca', pos: 'ZAG', age: 18, ovr: 64, pot: 84, cat: 'sub20' }
    ],
    'bayern de munique': [
      { name: 'Lennart Karl', pos: 'MEI', age: 17, ovr: 64, pot: 87, cat: 'sub17' },
      { name: 'Wisdom Mike', pos: 'ATA', age: 17, ovr: 61, pot: 85, cat: 'sub17' },
      { name: 'Jonah Kusi-Asare', pos: 'ATA', age: 18, ovr: 65, pot: 84, cat: 'sub20' },
      { name: 'Javier Fernández', pos: 'VOL', age: 19, ovr: 65, pot: 83, cat: 'sub20' }
    ],
    'psg': [
      { name: 'Ibrahim Mbaye', pos: 'ATA', age: 18, ovr: 66, pot: 86, cat: 'sub20' },
      { name: 'Axel Tape', pos: 'ZAG', age: 18, ovr: 64, pot: 84, cat: 'sub20' },
      { name: 'Quentin Ndjantou', pos: 'MEI', age: 18, ovr: 63, pot: 83, cat: 'sub20' }
    ],
    'river plate': [
      { name: 'Ian Subiabre', pos: 'ATA', age: 19, ovr: 67, pot: 86, cat: 'sub20' },
      { name: 'Agustín Ruberto', pos: 'ATA', age: 20, ovr: 68, pot: 85, cat: 'sub23' },
      { name: 'Santiago Lencina', pos: 'MEI', age: 20, ovr: 65, pot: 83, cat: 'sub23' },
      { name: 'Felipe Esquivel', pos: 'ATA', age: 17, ovr: 61, pot: 84, cat: 'sub17' }
    ],
    'boca juniors': [
      { name: 'Milton Delgado', pos: 'VOL', age: 20, ovr: 68, pot: 85, cat: 'sub23' },
      { name: 'Dylan Gorosito', pos: 'LAT', age: 19, ovr: 65, pot: 83, cat: 'sub20' },
      { name: 'Camilo Rey Domenech', pos: 'VOL', age: 19, ovr: 66, pot: 84, cat: 'sub20' },
      { name: 'Iker Zufiaurre', pos: 'ATA', age: 20, ovr: 65, pot: 82, cat: 'sub23' }
    ]
  };

  // Nomes por região para geração determinística quando um clube não tem base real cadastrada
  const NOMES_REG = {
    br: {
      n: ['Gabriel', 'Lucas', 'Matheus', 'Pedro', 'João', 'Rafael', 'Cauã', 'Enzo', 'Vitor', 'Guilherme', 'Arthur', 'Davi', 'Bernardo', 'Henrique', 'Kauã', 'Ryan', 'Thiago', 'Murilo', 'Breno', 'Yuri'],
      s: ['Silva', 'Santos', 'Oliveira', 'Souza', 'Pereira', 'Costa', 'Rodrigues', 'Almeida', 'Nascimento', 'Lima', 'Araújo', 'Fernandes', 'Carvalho', 'Gomes', 'Martins', 'Rocha', 'Ribeiro', 'Alves', 'Mendes', 'Barbosa']
    },
    en: {
      n: ['Oliver', 'Jack', 'Harry', 'Charlie', 'George', 'Noah', 'Leo', 'Alfie', 'Freddie', 'Ethan', 'Callum', 'Jude', 'Mason', 'Toby', 'Finley', 'Jayden', 'Kieran', 'Dylan', 'Owen', 'Harvey'],
      s: ['Smith', 'Jones', 'Taylor', 'Brown', 'Williams', 'Wilson', 'Davies', 'Evans', 'Thomas', 'Roberts', 'Walker', 'Wright', 'Thompson', 'White', 'Hughes', 'Edwards', 'Green', 'Hall', 'Wood', 'Clarke']
    },
    es: {
      n: ['Mateo', 'Lucas', 'Martín', 'Hugo', 'Daniel', 'Pablo', 'Alejandro', 'Álvaro', 'Adrián', 'Diego', 'Thiago', 'Lautaro', 'Valentín', 'Bautista', 'Joaquín', 'Nicolás', 'Franco', 'Santiago', 'Tomás', 'Ignacio'],
      s: ['García', 'Rodríguez', 'González', 'Fernández', 'López', 'Martínez', 'Sánchez', 'Pérez', 'Gómez', 'Díaz', 'Romero', 'Sosa', 'Torres', 'Ruiz', 'Álvarez', 'Benítez', 'Medina', 'Castro', 'Morales', 'Vargas']
    },
    eu: {
      n: ['Lukas', 'Leon', 'Noah', 'Matteo', 'Lorenzo', 'Théo', 'Louis', 'Jules', 'Tiago', 'Diogo', 'Daan', 'Sem', 'Kacper', 'Milo', 'Sander', 'Emil', 'Jonas', 'Felix', 'Marco', 'Luca'],
      s: ['Müller', 'Weber', 'Rossi', 'Bianchi', 'Moreau', 'Laurent', 'Ferreira', 'Mendes', 'De Vries', 'Bakker', 'Kowalski', 'Novak', 'Lindqvist', 'Fischer', 'Esposito', 'Conti', 'Dubois', 'Roux', 'Sousa', 'Silva']
    }
  };

  function hashStr(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  }
  function prng(seed) {
    let s = seed >>> 0;
    return () => { s = (Math.imul(1664525, s) + 1013904223) >>> 0; return s / 4294967296; };
  }

  function regiaoClube(t) {
    if (!t) return 'br';
    if (['A', 'B', 'C', 'L'].includes(t.div)) return 'br';
    if (['PL', 'CH', 'MLS', 'SCO'].includes(t.div)) return 'en';
    if (['LL', 'LL2', 'S', 'MEX'].includes(t.div)) return 'es';
    return 'eu';
  }

  function obterBaseClube(t) {
    if (!t) return { sub23: [], sub20: [], sub17: [], qtdReais: 0, qtdGerados: 0 };
    const sub23 = [], sub20 = [], sub17 = [];
    const vistos = new Set((t.players || []).map(p => norm(p.name)));
    let qtdReais = 0, qtdGerados = 0;

    // 1) Se for o clube do usuário, inclui os garotos reais já no save (S.base23 e S.base.garotos)
    if (typeof S !== 'undefined' && S && t.id === S.user) {
      (S.base23 || []).forEach(p => {
        if (!p || vistos.has(norm(p.name))) return;
        vistos.add(norm(p.name));
        const item = { name: p.name, pos: p.pos || 'MEI', age: p.age || 19, ovr: p.ovr || 60, pot: p.pot || 78, real: true };
        if (item.age >= 20) sub23.push(item); else if (item.age >= 18) sub20.push(item); else sub17.push(item);
        qtdReais++;
      });
      ((S.base && S.base.garotos) || []).forEach(p => {
        if (!p || vistos.has(norm(p.name))) return;
        vistos.add(norm(p.name));
        const item = { name: p.name, pos: p.pos || 'MEI', age: p.age || 18, ovr: p.ovr || 59, pot: p.pot || 79, real: true };
        if (item.age >= 20) sub23.push(item); else if (item.age >= 18) sub20.push(item); else sub17.push(item);
        qtdReais++;
      });
    }

    // 2) Dados reais brasileiros (DADOS_BASE_SUB20_ESPN)
    try {
      if (typeof DADOS_BASE_SUB20_ESPN !== 'undefined' && DADOS_BASE_SUB20_ESPN.elencos && t.short && DADOS_BASE_SUB20_ESPN.elencos[t.short]) {
        DADOS_BASE_SUB20_ESPN.elencos[t.short].forEach(p => {
          if (vistos.has(norm(p.name))) return;
          vistos.add(norm(p.name));
          const item = { name: p.name, pos: p.pos || 'MEI', age: p.age || 18, ovr: p.ovr || 60, pot: p.pot || 80, real: true };
          if (item.age >= 20) sub23.push(item); else if (item.age >= 18) sub20.push(item); else sub17.push(item);
          qtdReais++;
        });
      }
    } catch (e) {}

    // 3) Dados reais internacionais (Manchester United, Real Madrid, Barça, etc.)
    const nk = norm(t.name);
    const listaExt = BASE_REAL_EXTERIOR[nk] || Object.entries(BASE_REAL_EXTERIOR).find(([k]) => nk.includes(k) || k.includes(nk))?.[1];
    if (listaExt) {
      listaExt.forEach(p => {
        if (vistos.has(norm(p.name))) return;
        vistos.add(norm(p.name));
        const item = { name: p.name, pos: p.pos, age: p.age, ovr: p.ovr, pot: p.pot, real: true };
        if (p.cat === 'sub23') sub23.push(item); else if (p.cat === 'sub17') sub17.push(item); else sub20.push(item);
        qtdReais++;
      });
    }

    // 4) Completa cada categoria (Sub-23, Sub-20, Sub-17) com atletas gerados determinísticos (mínimo 6 por categoria)
    const reg = NOMES_REG[regiaoClube(t)] || NOMES_REG.br;
    const rng = prng(hashStr((t.name || 'clube') + '|' + (t.id || 0) + '|base2026'));
    const baseForca = Math.max(55, Math.min(86, t.base || 68));
    const POS_SEQ = ['GOL', 'ZAG', 'LAT', 'VOL', 'MEI', 'ATA', 'ZAG', 'MEI', 'ATA'];

    const completar = (arr, minQtd, minAge, maxAge, ovrDelta, potBonus) => {
      let idx = 0;
      while (arr.length < minQtd && idx < 40) {
        idx++;
        const nome = reg.n[Math.floor(rng() * reg.n.length)] + ' ' + reg.s[Math.floor(rng() * reg.s.length)];
        if (vistos.has(norm(nome))) continue;
        vistos.add(norm(nome));
        const pos = POS_SEQ[(arr.length + idx) % POS_SEQ.length];
        const age = minAge + Math.floor(rng() * (maxAge - minAge + 1));
        const ovr = Math.max(48, Math.min(72, Math.round(baseForca - ovrDelta + (rng() * 8 - 4))));
        const pot = Math.max(ovr + 6, Math.min(88, Math.round(baseForca + potBonus + (rng() * 10 - 3))));
        arr.push({ name: nome, pos, age, ovr, pot, real: false });
        qtdGerados++;
      }
      arr.sort((a, b) => b.pot - a.pot || b.ovr - a.ovr);
    };

    completar(sub23, 6, 20, 22, 10, 4);
    completar(sub20, 7, 18, 19, 13, 6);
    completar(sub17, 6, 15, 17, 16, 8);

    return { sub23, sub20, sub17, qtdReais, qtdGerados };
  }

  function valorJovemBase(p) {
    const dif = Math.max(0, (p.pot || 75) - 65);
    return Math.max(600, Math.round((p.ovr || 58) * 35 + dif * dif * 18));
  }

  function acaoBaseJovem(acao, tid, nome, pos, age, ovr, pot) {
    if (!S || !S.teams) return;
    const m = typeof meu === 'function' ? meu() : null;
    const t = S.teams[tid];
    if (!m || !t) return;
    const val = valorJovemBase({ ovr, pot });
    const R = v => (typeof dinheiro === 'function' ? dinheiro(v) : 'R$ ' + v);

    if (acao === 'sondar') {
      if (typeof aviso === 'function') aviso(`🔍 Sondagem por ${nome} (${t.name}): valor estimado em ${R(val)}, potencial ${pot}, salário ~${R(Math.max(15, Math.round(ovr * 0.7)))}/rodada.`);
      if (typeof inbox === 'function') inbox('mer', `🔍 Relatório de sondagem: ${nome} (${t.name})`, `O departamento de scout avaliou ${nome} (${pos}, ${age} anos, Força ${ovr}, Potencial ${pot}) da base do ${t.name}. Valor estimado de compra: ${R(val)}. Empréstimo: ${R(Math.round(val * 0.15))}.`);
      return;
    }
    if (acao === 'conversar') {
      const resp = t.id === S.user
        ? `"Professor, estou me dedicando ao máximo nos treinos da base do ${m.name}! Se surgir uma chance no profissional, vou dar a vida em campo."`
        : `"Fico feliz com o interesse do ${m.name}! Se os clubes se acertarem e eu tiver espaço para evoluir, topo o desafio."`;
      if (typeof aviso === 'function') aviso(`💬 ${nome}: ${resp}`);
      if (typeof inbox === 'function') inbox('jog', `💬 Conversa com ${nome} (${t.name})`, `${nome} (${pos}, ${age} anos): ${resp}`);
      return;
    }
    if (acao === 'contratar') {
      if (m.caixa < val) { if (typeof aviso === 'function') aviso(`Caixa insuficiente para contratar ${nome}. Precisa de ${R(val)}.`); return; }
      m.caixa -= val;
      const novo = {
        id: 'jb_' + Date.now() + '_' + Math.floor(Math.random() * 999),
        name: nome, pos, age, ovr, pot, sal: Math.max(15, Math.round(ovr * 0.7)), anos: 4,
        morale: 80, energy: 95, multa: Math.round(val * 2.5), goals: 0, ast: 0
      };
      if (age <= 20) { S.base23 = S.base23 || []; S.base23.push(novo); }
      else m.players.push(novo);
      if (!S.extrato) S.extrato = [];
      S.extrato.unshift({ temp: S.temporada, dia: S.dia, desc: `Contratação da base: ${nome} (${t.name})`, v: -val });
      if (typeof inbox === 'function') inbox('mer', `✅ Joia contratada: ${nome}`, `${nome} (${pos}, ${age} anos, POT ${pot}) deixou a base do ${t.name} e assinou com o ${m.name} por ${R(val)}!`);
      if (typeof aviso === 'function') aviso(`✅ ${nome} contratado por ${R(val)}!`);
      if (typeof salvar === 'function') salvar();
      if (typeof render === 'function') render();
      return;
    }
    if (acao === 'emprestimo') {
      const taxa = Math.max(200, Math.round(val * 0.15));
      if (m.caixa < taxa) { if (typeof aviso === 'function') aviso(`Caixa insuficiente para taxa de empréstimo (${R(taxa)}).`); return; }
      m.caixa -= taxa;
      const novo = {
        id: 'je_' + Date.now() + '_' + Math.floor(Math.random() * 999),
        name: nome, pos, age, ovr, pot, sal: Math.max(12, Math.round(ovr * 0.55)), anos: 1,
        morale: 78, energy: 95, empDe: t.name, goals: 0, ast: 0
      };
      m.players.push(novo);
      if (!S.extrato) S.extrato = [];
      S.extrato.unshift({ temp: S.temporada, dia: S.dia, desc: `Empréstimo da base: ${nome} (${t.name})`, v: -taxa });
      if (typeof inbox === 'function') inbox('mer', `🤝 Empréstimo fechado: ${nome}`, `${nome} (${pos}, ${age} anos) chega por empréstimo de 1 temporada vindo da base do ${t.name} (taxa ${R(taxa)}).`);
      if (typeof aviso === 'function') aviso(`🤝 ${nome} chegou por empréstimo (${R(taxa)})!`);
      if (typeof salvar === 'function') salvar();
      if (typeof render === 'function') render();
      return;
    }
    if (acao === 'subir') {
      const novo = {
        id: 'jp_' + Date.now() + '_' + Math.floor(Math.random() * 999),
        name: nome, pos, age, ovr, pot, sal: Math.max(15, Math.round(ovr * 0.65)), anos: 4,
        morale: 85, energy: 95, multa: Math.round(val * 3), goals: 0, ast: 0
      };
      m.players.push(novo);
      if (S.base23) S.base23 = S.base23.filter(x => norm(x.name) !== norm(nome));
      if (S.base && S.base.garotos) S.base.garotos = S.base.garotos.filter(x => norm(x.name) !== norm(nome));
      if (typeof aviso === 'function') aviso(`⬆️ ${nome} foi promovido ao elenco profissional!`);
      if (typeof salvar === 'function') salvar();
      if (typeof render === 'function') render();
      return;
    }
    if (acao === 'multa') {
      const custo = 500;
      if (m.caixa < custo) { if (typeof aviso === 'function') aviso('Caixa insuficiente para renovação de multa.'); return; }
      m.caixa -= custo;
      if (typeof aviso === 'function') aviso(`📜 Contrato de ${nome} renovado! Multa rescisória aumentada para ${R(Math.round(val * 4))}.`);
      if (typeof salvar === 'function') salvar();
      if (typeof render === 'function') render();
    }
  }

  function renderAbaBaseClube(t) {
    const b = obterBaseClube(t);
    const subAba = (typeof ui !== 'undefined' && ui.baseCatClube) || 'sub20';
    const lista = subAba === 'sub23' ? b.sub23 : subAba === 'sub17' ? b.sub17 : b.sub20;
    const ehMeu = typeof S !== 'undefined' && S && t.id === S.user;
    const avisoOrigem = b.qtdReais > 0
      ? `<span style="background:#dcfce7;color:#15803d;padding:3px 9px;border-radius:999px;font-size:.74rem;font-weight:800">✓ ${b.qtdReais} atletas reais 2026</span> ${b.qtdGerados > 0 ? `<span style="background:#f1f5f9;color:#475569;padding:3px 9px;border-radius:999px;font-size:.74rem;font-weight:700">⚙️ ${b.qtdGerados} complementados automaticamente</span>` : ''}`
      : `<span style="background:#fef3c7;color:#92400e;padding:3px 9px;border-radius:999px;font-size:.74rem;font-weight:800">⚙️ Base gerada automaticamente (clube sem lista pública completa)</span>`;

    return `<section class="card j17-card">
      <div class="j17-tit" style="flex-wrap:wrap;gap:8px">
        <div>🌱 Categorias de Base · ${esc(t.name)}</div>
        <div style="display:flex;gap:6px;flex-wrap:wrap">${avisoOrigem}</div>
      </div>
      <div style="display:flex;gap:8px;margin:10px 0 14px;flex-wrap:wrap">
        ${[['sub23', `Sub-23 (${b.sub23.length})`], ['sub20', `Sub-20 (${b.sub20.length})`], ['sub17', `Sub-17 (${b.sub17.length})`]].map(([k, lbl]) =>
          `<button type="button" data-base-cat="${k}" style="padding:7px 14px;border-radius:8px;border:1px solid ${subAba === k ? '#16a34a' : '#cbd5e1'};background:${subAba === k ? '#16a34a' : '#fff'};color:${subAba === k ? '#fff' : '#334155'};font-weight:800;font-size:.82rem;cursor:pointer">${lbl}</button>`
        ).join('')}
      </div>
      <div class="rolagem">
        <table class="tab">
          <thead><tr><th>Jogador</th><th>Pos.</th><th class="c">Idade</th><th class="c">Força</th><th class="c">Potencial</th><th>Origem</th><th>Ações</th></tr></thead>
          <tbody>
            ${lista.map(p => {
              const args = `${t.id},${JSON.stringify(p.name).replace(/"/g, '&quot;')},${JSON.stringify(p.pos).replace(/"/g, '&quot;')},${p.age},${p.ovr},${p.pot}`;
              const botoes = ehMeu
                ? `<button type="button" class="btn peq cta" onclick="window.FOOTVR_BASE_CLUBES.acao('subir',${args})" style="padding:3px 7px;font-size:.72rem">⬆ Subir</button>
                   <button type="button" class="btn peq" onclick="window.FOOTVR_BASE_CLUBES.acao('multa',${args})" style="padding:3px 7px;font-size:.72rem">📜 +Multa</button>
                   <button type="button" class="btn peq" onclick="window.FOOTVR_BASE_CLUBES.acao('conversar',${args})" style="padding:3px 7px;font-size:.72rem">💬</button>`
                : `<button type="button" class="btn peq" onclick="window.FOOTVR_BASE_CLUBES.acao('sondar',${args})" style="padding:3px 7px;font-size:.72rem" title="Sondar">🔍</button>
                   <button type="button" class="btn peq cta" onclick="window.FOOTVR_BASE_CLUBES.acao('contratar',${args})" style="padding:3px 7px;font-size:.72rem">💰 Contratar</button>
                   <button type="button" class="btn peq" onclick="window.FOOTVR_BASE_CLUBES.acao('emprestimo',${args})" style="padding:3px 7px;font-size:.72rem">🤝 Empréstimo</button>
                   <button type="button" class="btn peq" onclick="window.FOOTVR_BASE_CLUBES.acao('conversar',${args})" style="padding:3px 7px;font-size:.72rem" title="Conversar">💬</button>`;
              return `<tr>
                <td><b>${esc(p.name)}</b></td>
                <td><span class="pill" style="font-size:.72rem">${esc(p.pos)}</span></td>
                <td class="c">${p.age} anos</td>
                <td class="c"><b>${p.ovr}</b></td>
                <td class="c"><b style="color:${p.pot >= 83 ? '#16a34a' : '#2563eb'}">${p.pot}</b></td>
                <td>${p.real
                  ? '<span style="color:#15803d;font-weight:800;font-size:.74rem">✓ Real 2026</span>'
                  : '<span style="color:#64748b;font-weight:600;font-size:.74rem">⚙️ Gerado</span>'}</td>
                <td style="white-space:nowrap;display:flex;gap:4px;align-items:center">${botoes}</td>
              </tr>`;
            }).join('')}
          </tbody>
        </table>
      </div>
    </section>`;
  }

  document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('[data-base-cat]');
    if (!b || typeof ui === 'undefined') return;
    e.preventDefault(); e.stopPropagation();
    ui.baseCatClube = b.dataset.baseCat;
    if (typeof render === 'function') render();
  }, true);

  /* -------------------------------------------------------------------
     2. CAMPEONATO BRASILEIRO SUB-20 (2026)
     ------------------------------------------------------------------- */
  const CLUBES_SUB20_2026 = [
    'América-MG', 'Athletico-PR', 'Avaí', 'Bahia', 'Botafogo',
    'Corinthians', 'Criciúma', 'Cruzeiro', 'Cuiabá', 'Flamengo',
    'Fluminense', 'Fortaleza', 'Grêmio', 'Juventude', 'Palmeiras',
    'Red Bull Bragantino', 'Santos', 'São Paulo', 'Vasco da Gama', 'Vitória'
  ];

  function anoAtual() {
    try { if (typeof anoTemp === 'function') return anoTemp(); } catch (e) {}
    return 2026;
  }
  function dataHoje() {
    try {
      if (S && S.calendario && typeof dataDia === 'function') {
        return dataDia(Math.min(Math.max(S.dia || 0, 0), S.calendario.length - 1));
      }
    } catch (e) {}
    return new Date(2026, 0, 1);
  }
  function estadoSub20() {
    if (!S.brSub20 || S.brSub20.v !== 1) S.brSub20 = { v: 1, ed: {} };
    return S.brSub20;
  }
  function poisson(l) {
    const L = Math.exp(-l); let k = 0, p = 1;
    do { k++; p *= Math.random(); } while (p > L);
    return k - 1;
  }

  function acharTimeReal(nome) {
    if (!S || !S.teams) return null;
    const n = norm(nome);
    return S.teams.find(t => norm(t.name) === n)
      || S.teams.find(t => norm(t.name).includes(n) || n.includes(norm(t.name)));
  }

  function criarSub20(ano) {
    const clubes = [];
    const vistos = new Set();
    CLUBES_SUB20_2026.forEach(nome => {
      const t = acharTimeReal(nome);
      const id = t ? 'r' + t.id : 'v_' + norm(nome).replace(/\W+/g, '');
      if (vistos.has(id)) return;
      vistos.add(id);
      const base = t ? (t.base || 68) : 64;
      const bonusUser = t && t.id === S.user ? ((S.nivelBase || 2) - 2) * 2.5 : 0;
      const b = t ? obterBaseClube(t) : null;
      const arts = b && b.sub20.length ? b.sub20.filter(x => x.pos !== 'GOL').map(x => x.name) : ['Gabriel Silva', 'Lucas Souza', 'Pedro Lima', 'Matheus Costa'];
      clubes.push({
        id, real: t ? t.id : null, nome: t ? t.name : nome,
        c1: t ? t.c1 : '#1e293b', forca: Math.round((55 + (base - 60) * 0.6 + bonusUser) * 10) / 10,
        arts
      });
    });

    // Gera 19 rodadas de turno único (round-robin)
    const ids = clubes.map(c => c.id);
    const arr = ids.slice();
    if (ano > 2026) arr.sort(() => Math.random() - 0.5);
    const rodadas = [];
    const n = arr.length;
    for (let r = 0; r < n - 1; r++) {
      const jogos = [];
      for (let i = 0; i < n / 2; i++) {
        const a = arr[i], b = arr[n - 1 - i];
        jogos.push({ h: r % 2 ? a : b, a: r % 2 ? b : a, gh: null, ga: null });
      }
      // Datas: março a julho (uma rodada a cada ~7 dias a partir de 04/03)
      const dt = new Date(ano, 2, 4 + r * 7).getTime();
      rodadas.push({ num: r + 1, data: dt, jogos });
      arr.splice(1, 0, arr.pop());
    }

    return {
      ano, clubes, mapa: Object.fromEntries(clubes.map(c => [c.id, c])),
      rodadas, ko: { qf: null, sf: null, fin: null }, art: {}, campeao: null, vice: null
    };
  }

  function tabelaSub20(ed) {
    const tab = {};
    ed.clubes.forEach(c => { tab[c.id] = { id: c.id, j: 0, v: 0, e: 0, d: 0, gp: 0, gc: 0, sg: 0, pts: 0 }; });
    ed.rodadas.forEach(r => r.jogos.forEach(j => {
      if (j.gh == null) return;
      const A = tab[j.h], B = tab[j.a];
      A.j++; B.j++; A.gp += j.gh; A.gc += j.ga; B.gp += j.ga; B.gc += j.gh;
      if (j.gh > j.ga) { A.v++; A.pts += 3; B.d++; }
      else if (j.gh < j.ga) { B.v++; B.pts += 3; A.d++; }
      else { A.e++; B.e++; A.pts++; B.pts++; }
    }));
    Object.values(tab).forEach(x => { x.sg = x.gp - x.gc; });
    return Object.values(tab).sort((a, b) => b.pts - a.pts || b.v - a.v || b.sg - a.sg || b.gp - a.gp || ed.mapa[b.id].forca - ed.mapa[a.id].forca);
  }

  function marcarGolsSub20(ed, cid, gols) {
    if (!gols) return;
    const c = ed.mapa[cid];
    if (!c || !c.arts || !c.arts.length) return;
    for (let i = 0; i < gols; i++) {
      const nm = c.arts[Math.floor(Math.random() * Math.min(c.arts.length, 4))];
      const k = cid + '|' + nm;
      if (!ed.art[k]) ed.art[k] = { nome: nm, cid, g: 0 };
      ed.art[k].g++;
    }
  }

  function simJogoSub20(ed, hid, aid) {
    const fh = (ed.mapa[hid]?.forca || 60) + 2;
    const fa = ed.mapa[aid]?.forca || 60;
    const d = fh - fa;
    const gh = poisson(Math.max(0.3, Math.min(3.2, 1.35 * Math.exp(d / 18))));
    const ga = poisson(Math.max(0.3, Math.min(3.2, 1.15 * Math.exp(-d / 18))));
    marcarGolsSub20(ed, hid, gh);
    marcarGolsSub20(ed, aid, ga);
    return [gh, ga];
  }

  function simMataMata(ed, pares) {
    pares.forEach(p => {
      if (p.venc != null) return;
      const [g1h, g1a] = simJogoSub20(ed, p.h, p.a);
      const [g2h, g2a] = simJogoSub20(ed, p.a, p.h);
      p.j1 = [g1h, g1a]; p.j2 = [g2h, g2a];
      const th = g1h + g2a, ta = g1a + g2h;
      p.th = th; p.ta = ta;
      if (th === ta) {
        let ph = 0, pa = 0;
        for (let i = 0; i < 5; i++) { if (Math.random() < 0.75) ph++; if (Math.random() < 0.75) pa++; }
        while (ph === pa) { if (Math.random() < 0.75) ph++; if (Math.random() < 0.75) pa++; }
        p.pen = [ph, pa];
        p.venc = ph > pa ? p.h : p.a;
      } else {
        p.venc = th > ta ? p.h : p.a;
      }
    });
  }

  function processarSub20() {
    if (!S || !S.teams) return null;
    const ano = anoAtual();
    const est = estadoSub20();
    let ed = est.ed[ano];
    if (!ed) { ed = criarSub20(ano); est.ed[ano] = ed; }
    const agora = dataHoje().getTime();
    let mudou = false;

    ed.rodadas.forEach(r => {
      if (agora < r.data) return;
      r.jogos.forEach(j => {
        if (j.gh != null) return;
        const [gh, ga] = simJogoSub20(ed, j.h, j.a);
        j.gh = gh; j.ga = ga; mudou = true;
      });
    });

    const todasFeitas = ed.rodadas.every(r => r.jogos.every(j => j.gh != null));
    if (todasFeitas && !ed.ko.qf && agora >= new Date(ano, 7, 5).getTime()) {
      const tb = tabelaSub20(ed);
      ed.ko.qf = [
        { h: tb[0].id, a: tb[7].id, venc: null },
        { h: tb[3].id, a: tb[4].id, venc: null },
        { h: tb[1].id, a: tb[6].id, venc: null },
        { h: tb[2].id, a: tb[5].id, venc: null }
      ];
      simMataMata(ed, ed.ko.qf);
      mudou = true;
    }
    if (ed.ko.qf && !ed.ko.sf && agora >= new Date(ano, 7, 20).getTime()) {
      ed.ko.sf = [
        { h: ed.ko.qf[0].venc, a: ed.ko.qf[1].venc, venc: null },
        { h: ed.ko.qf[2].venc, a: ed.ko.qf[3].venc, venc: null }
      ];
      simMataMata(ed, ed.ko.sf);
      mudou = true;
    }
    if (ed.ko.sf && !ed.ko.fin && agora >= new Date(ano, 8, 10).getTime()) {
      ed.ko.fin = [{ h: ed.ko.sf[0].venc, a: ed.ko.sf[1].venc, venc: null }];
      simMataMata(ed, ed.ko.fin);
      ed.campeao = ed.ko.fin[0].venc;
      ed.vice = ed.campeao === ed.ko.fin[0].h ? ed.ko.fin[0].a : ed.ko.fin[0].h;
      mudou = true;
    }
    if (mudou) { try { salvar(); } catch (e) {} }
    return ed;
  }

  function renderSub20() {
    const ed = processarSub20();
    if (!ed) return '<section class="card"><p class="vazio">Brasileirão Sub-20 indisponível.</p></section>';
    const tb = tabelaSub20(ed);
    const feitas = ed.rodadas.filter(r => r.jogos.every(j => j.gh != null)).length;
    const meuId = S.user != null ? 'r' + S.user : '';
    const art = Object.values(ed.art).sort((a, b) => b.g - a.g).slice(0, 10);
    const escClube = cid => {
      const c = ed.mapa[cid];
      if (!c) return '—';
      const t = c.real != null && S.teams[c.real];
      const lbl = esc(c.nome) + ' Sub-20';
      const ico = t && typeof crest === 'function' ? crest(t, 16) + ' ' : '';
      return t ? `<button type="button" data-acao="clube-ver" data-v="${t.id}" onclick="ui.j17Aba='base';ui.baseCatClube='sub20';" style="background:none;border:0;padding:0;font:inherit;color:inherit;cursor:pointer;display:inline-flex;align-items:center;gap:6px">${ico}<span>${lbl}</span></button>` : (ico + lbl);
    };
    const renderFaseKO = (titulo, pares) => !pares ? '' : `
      <div style="margin-bottom:14px">
        <b style="display:block;font-size:.82rem;text-transform:uppercase;color:var(--tx3);margin-bottom:6px">${titulo} (Ida e Volta)</b>
        <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:10px">
          ${pares.map(p => `<div style="background:var(--sf2);border:1px solid var(--bd);border-radius:10px;padding:10px 12px;font-size:.82rem">
            <div style="display:flex;justify-content:space-between;${p.venc === p.h ? 'font-weight:900;color:#15803d' : ''}"><span>${escClube(p.h)}</span><span>${p.th != null ? p.th : '—'}</span></div>
            <div style="display:flex;justify-content:space-between;margin-top:4px;${p.venc === p.a ? 'font-weight:900;color:#15803d' : ''}"><span>${escClube(p.a)}</span><span>${p.ta != null ? p.ta : '—'}</span></div>
            ${p.j1 ? `<div style="font-size:.72rem;color:var(--tx3);margin-top:6px">Ida: ${p.j1[0]}×${p.j1[1]} · Volta: ${p.j2[0]}×${p.j2[1]}${p.pen ? ` · Pên: ${p.pen[0]}×${p.pen[1]}` : ''}</div>` : ''}
          </div>`).join('')}
        </div>
      </div>`;

    return `<section class="card" style="margin-top:16px">
      <div class="card-tit" style="flex-wrap:wrap;gap:10px">
        <div>
          <h2 style="margin:0">🏆 Brasileirão Sub-20 ${ed.ano}</h2>
          <span class="mudo">20 clubes · Turno único (19 rodadas) · G-8 vai ao mata-mata (ida e volta) · Z-3 rebaixados</span>
        </div>
        <div style="display:flex;gap:8px;align-items:center">
          <span class="pill" style="background:#dcfce7;color:#15803d;font-weight:800">${ed.campeao ? 'Campeão: ' + esc(ed.mapa[ed.campeao]?.nome || '') : feitas === 0 ? 'Começa em 04/03' : `Rodada ${feitas}/19`}</span>
        </div>
      </div>

      ${ed.ko.qf ? `<div style="margin:14px 0 18px">${renderFaseKO('Final', ed.ko.fin)}${renderFaseKO('Semifinal', ed.ko.sf)}${renderFaseKO('Quartas de Final', ed.ko.qf)}</div>` : ''}

      <div style="display:grid;grid-template-columns:minmax(0,1.6fr) minmax(260px,1fr);gap:18px;align-items:start;margin-top:12px">
        <div class="rolagem">
          <table class="tab">
            <thead><tr><th>#</th><th>Clube</th><th class="c">P</th><th class="c">J</th><th class="c">V</th><th class="c">E</th><th class="c">D</th><th class="c">SG</th></tr></thead>
            <tbody>
              ${tb.map((x, idx) => {
                const pos = idx + 1;
                const faixa = pos <= 8 ? 'border-left:3px solid #16a34a' : pos >= 18 ? 'border-left:3px solid #dc2626' : '';
                return `<tr class="${x.id === meuId ? 'eu' : ''}" style="${faixa}">
                  <td><b>${pos}</b></td>
                  <td>${escClube(x.id)}</td>
                  <td class="c"><b>${x.pts}</b></td>
                  <td class="c">${x.j}</td>
                  <td class="c">${x.v}</td>
                  <td class="c">${x.e}</td>
                  <td class="c">${x.d}</td>
                  <td class="c">${x.sg > 0 ? '+' + x.sg : x.sg}</td>
                </tr>`;
              }).join('')}
            </tbody>
          </table>
          <div style="display:flex;gap:14px;font-size:.74rem;color:var(--tx3);margin-top:8px">
            <span><b style="color:#16a34a">■</b> G-8: Classificados às Quartas de Final</span>
            <span><b style="color:#dc2626">■</b> Z-3: Rebaixados à Série B Sub-20</span>
          </div>
        </div>

        <div style="background:var(--sf2);border:1px solid var(--bd);border-radius:12px;padding:14px">
          <h3 style="margin:0 0 10px;font-size:.92rem">⚽ Artilharia Sub-20</h3>
          ${art.length ? `<div style="display:flex;flex-direction:column;gap:8px">${art.map((a, i) => `
            <div style="display:flex;justify-content:space-between;align-items:center;font-size:.82rem;padding-bottom:6px;border-bottom:1px dashed var(--bd)">
              <span><b>${i + 1}.</b> ${esc(a.nome)} <small class="mudo">· ${esc(ed.mapa[a.cid]?.nome || '')}</small></span>
              <b>${a.g} ${a.g === 1 ? 'gol' : 'gols'}</b>
            </div>`).join('')}</div>` : '<p class="mudo" style="font-size:.82rem">A artilharia começa a contar a partir da 1ª rodada em março.</p>'}
        </div>
      </div>
    </section>`;
  }

  // Hook em telaComp para renderizar ui.comp === 'sub20'
  if (typeof telaComp === 'function') {
    const _tc = telaComp;
    window.telaComp = telaComp = function () {
      if (typeof ui !== 'undefined' && ui.comp === 'sub20') {
        let h = '';
        try { if (typeof window.renderHeaderCompeticoesModerno === 'function') h = window.renderHeaderCompeticoesModerno('sub20', 'base', { nome: 'Brasileirão Sub-20' }); } catch (e) {}
        return h + renderSub20();
      }
      return _tc.apply(this, arguments);
    };
  }

  // Hook em FOOTVR_VIVO para o card do Brasileirão Sub-20 no menu de competições
  if (typeof window.FOOTVR_VIVO === 'function') {
    const _fv = window.FOOTVR_VIVO;
    window.FOOTVR_VIVO = function (ch) {
      if (ch === 'sub20') {
        try {
          const ed = processarSub20();
          if (ed) {
            const feitas = ed.rodadas.filter(r => r.jogos.every(j => j.gh != null)).length;
            const pct = ed.campeao ? 100 : Math.round((feitas / 19) * 85);
            return {
              cls: ed.campeao ? 'fim' : feitas > 0 ? 'live' : 'soon',
              chip: ed.campeao ? 'encerrado' : feitas > 0 ? `Rodada ${feitas}/19` : 'em breve',
              pct,
              linha: ed.campeao ? `Campeão: ${ed.mapa[ed.campeao]?.nome || ''}` : feitas > 0 ? 'Acompanhe a tabela e o mata-mata Sub-20' : 'Início em 04/03 · 20 clubes',
              meu: !!(S && S.user != null && ed.mapa['r' + S.user]),
              campeao: ed.campeao
            };
          }
        } catch (e) {}
      }
      return _fv.apply(this, arguments);
    };
  }

  // Avança automaticamente a cada dia do jogo
  if (typeof fimDoDia === 'function') {
    const _fd = fimDoDia;
    window.fimDoDia = fimDoDia = function () {
      const r = _fd.apply(this, arguments);
      try { processarSub20(); } catch (e) {}
      return r;
    };
  }

  window.FOOTVR_BASE_CLUBES = { obterBaseClube, renderAbaBaseClube, processarSub20, renderSub20, acao: acaoBaseJovem };
})();
