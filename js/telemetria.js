/* =====================================================================
   FootVR · TELEMETRIA LEVE (sem login, 100% assíncrona)
   Envia heartbeat silencioso para /api/telemetry/ping (Netlify Blobs)
   com nome do técnico, clube, temporada, posição, slots e tempo ativo.
   ===================================================================== */
(function () {
  'use strict';
  if (typeof window === 'undefined' || typeof fetch !== 'function') return;
  // Não envia telemetria quando rodando em localhost/file:// ou em bots/headless browsers (ex.: screenshot do Netlify)
  if (location.protocol === 'file:' || /^(localhost|127\.0\.0\.1)$/i.test(location.hostname)) return;
  if (navigator.webdriver || /HeadlessChrome|PhantomJS|Playwright|Puppeteer|bot|crawler|spider|Netlify|Lighthouse|facebookexternalhit|WhatsApp|Discordbot|Slackbot/i.test(navigator.userAgent || '')) return;

  const KEY_UID = 'footvr_tel_uid';
  const KEY_TEMPO = 'footvr_tel_playtime_s';
  const ENDPOINT = '/api/telemetry/ping';

  function getUid() {
    try {
      let id = localStorage.getItem(KEY_UID);
      if (id && id.length >= 8) return id;
      id = (crypto && crypto.randomUUID)
        ? crypto.randomUUID().replace(/-/g, '')
        : ('u' + Date.now().toString(36) + Math.random().toString(36).slice(2, 10));
      localStorage.setItem(KEY_UID, id);
      return id;
    } catch {
      return 'sess_' + Date.now().toString(36);
    }
  }

  function getDispositivo() {
    const ua = navigator.userAgent || '';
    const w = Math.min(window.innerWidth || screen.width || 0, 9999);
    const h = Math.min(window.innerHeight || screen.height || 0, 9999);
    const dim = w && h ? ` ${w}x${h}` : '';
    if (/iPhone/i.test(ua)) return 'iPhone' + dim;
    if (/iPad/i.test(ua)) return 'iPad' + dim;
    if (/Android/i.test(ua)) return 'Android' + dim;
    if (/Mac/i.test(ua)) return 'Mac' + dim;
    if (/Win/i.test(ua)) return 'Windows' + dim;
    return 'Web' + dim;
  }

  function lerSlots() {
    try {
      const raw = JSON.parse(localStorage.getItem('footvr_saves') || '{}');
      if (!raw || typeof raw !== 'object') return [];
      return Object.entries(raw).slice(0, 12).map(([nome, obj]) => {
        const s = obj && (obj.s || obj.state || obj);
        const m = s && Array.isArray(s.teams) && s.teams[s.user];
        return {
          nome: String(nome || obj?.nome || 'Slot').slice(0, 50),
          clube: String((m && m.name) || obj?.clube || obj?.time || '—').slice(0, 50),
          tecnico: String((s && s.tecnico) || obj?.tecnico || '—').slice(0, 50),
          temporada: Number(((s && s.anoIni) || 2026) + ((s && s.temporada) || obj?.temporada || 1) - 1) || 2026,
          dia: Number((s && s.dia) || obj?.dia || 0) || 0,
          salvoEm: String(obj?.salvoEm || obj?.data || obj?.updatedAt || '').slice(0, 40),
        };
      });
    } catch {
      return [];
    }
  }

  let tempoTotalSeg = 0;
  try {
    tempoTotalSeg = Math.max(0, parseInt(localStorage.getItem(KEY_TEMPO) || '0', 10) || 0);
  } catch {}
  let sessaoSeg = 0;
  let ultimaMarca = Date.now();
  let primeiroEnvio = true;
  let interacoes = 0;

  const marcarInteracao = () => {
    interacoes++;
    if (interacoes === 1) setTimeout(() => enviarPing(false), 1200);
  };
  ['pointerdown', 'keydown', 'touchstart'].forEach(ev => {
    window.addEventListener(ev, marcarInteracao, { passive: true });
  });

  function acumularTempo() {
    const agora = Date.now();
    const dt = Math.floor((agora - ultimaMarca) / 1000);
    ultimaMarca = agora;
    if (document.visibilityState === 'visible' && dt > 0 && dt <= 180) {
      tempoTotalSeg += dt;
      sessaoSeg += dt;
      try { localStorage.setItem(KEY_TEMPO, String(tempoTotalSeg)); } catch {}
    }
  }

  function montarPayload() {
    acumularTempo();
    let tecnico = 'Visitante';
    let clube = 'Sem carreira';
    let liga = '';
    let temporada = 0;
    let posicao = 0;
    let caixa = '';
    let jogos = 0;
    let telaAtual = 'capa';

    try {
      if (typeof tela !== 'undefined' && tela) telaAtual = String(tela);
      if (typeof S !== 'undefined' && S && !S.temporarioEditor && Array.isArray(S.teams)) {
        const m = S.teams[S.user];
        if (m) {
          tecnico = String(S.tecnico || 'Técnico');
          clube = String(m.name || 'Clube');
          liga = m.div === 'A' ? 'Série A' : m.div === 'B' ? 'Série B' : (typeof divNome === 'function' ? String(divNome(m)).split('·')[0].trim() : String(m.div || ''));
          temporada = ((S.anoIni || 2026) + (S.temporada || 1) - 1) || 2026;
          try {
            if (typeof classDiv === 'function') {
              const cl = classDiv(m.div) || [];
              const idx = cl.findIndex(x => x && x.id === m.id);
              if (idx >= 0) posicao = idx + 1;
            }
          } catch {}
          try {
            caixa = typeof dinheiro === 'function' ? dinheiro(m.caixa ?? S.caixa ?? 0) : String(Math.round(m.caixa ?? 0));
          } catch {}
          jogos = Number((m.st && m.st.j) || 0) || 0;
        }
      }
    } catch {}

    const payload = {
      deviceId: getUid(),
      tecnico,
      clube,
      liga,
      temporada,
      posicao,
      caixa,
      jogos,
      tela: telaAtual,
      slots: lerSlots(),
      tempoTotalSeg,
      sessaoSeg,
      dispositivo: getDispositivo(),
      versao: 'v2026.12',
      novaSessao: primeiroEnvio,
      interacoes,
    };
    primeiroEnvio = false;
    return payload;
  }

  function enviarPing(useBeacon) {
    try {
      // Só envia se já existe carreira/save OU se interagiu de verdade por pelo menos 8s
      const temSave = !!(localStorage.getItem('footvr_saves') && localStorage.getItem('footvr_saves') !== '{}') || (typeof S !== 'undefined' && S && !S.temporarioEditor && S.teams);
      if (!temSave && (interacoes < 2 || sessaoSeg < 8)) return;
      const data = JSON.stringify(montarPayload());
      if (useBeacon && navigator.sendBeacon) {
        navigator.sendBeacon(ENDPOINT, new Blob([data], { type: 'application/json' }));
        return;
      }
      fetch(ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: data,
        keepalive: true,
      }).catch(() => {});
    } catch {}
  }

  // Heartbeat inicial após 2.5s e depois a cada 60s enquanto a aba estiver ativa
  setTimeout(() => enviarPing(false), 2500);
  setInterval(() => {
    if (document.visibilityState === 'visible') enviarPing(false);
    else ultimaMarca = Date.now();
  }, 60000);

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') {
      enviarPing(true);
    } else {
      ultimaMarca = Date.now();
      enviarPing(false);
    }
  });
  window.addEventListener('pagehide', () => enviarPing(true));
})();
