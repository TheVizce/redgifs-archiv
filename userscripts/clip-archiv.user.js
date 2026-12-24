// ==UserScript==
// @name         Clip-Archiv für RedGifs
// @namespace    https://thevizce.github.io/
// @version      1.4
// @description  Merkt Videos auf redgifs.com vor und übergibt sie ans eigene Clip-Archiv. Liest nur, ändert nichts am Konto.
// @author       TheVizce
// @match        https://www.redgifs.com/*
// @match        https://thevizce.github.io/redgifs-archiv/*
// @grant        GM.getValue
// @grant        GM.setValue
// @grant        GM.xmlHttpRequest
// @grant        unsafeWindow
// @connect      api.redgifs.com
// @run-at       document-start
// @homepageURL  https://github.com/TheVizce/redgifs-archiv
// @updateURL    https://raw.githubusercontent.com/TheVizce/redgifs-archiv/main/userscripts/clip-archiv.meta.js
// @downloadURL  https://raw.githubusercontent.com/TheVizce/redgifs-archiv/main/userscripts/clip-archiv.user.js
// ==/UserScript==

(function () {
  'use strict';
  const VERSION = '1.4', BOX = 'outbox';
  // Nur diese lesenden Endpunkte werden für das Archiv abgefragt
  const ALLOWED = /^https:\/\/api\.redgifs\.com\/v2\/(auth\/temporary|gifs\/search|gifs\/[a-z0-9]+|gifs|users\/[\w.%-]+\/search|search\/suggest)(\?|$)/;
  // Nur GM.* (Promises): läuft in Tampermonkey und in der iPhone-App „Userscripts“
  let B = {};                       // zuletzt gelesener Stand der Vormerkliste
  const load = async () => { const b = await GM.getValue(BOX, {}); return (B = b && typeof b === 'object' ? b : {}); };
  const store = b => { B = b; return GM.setValue(BOX, b); };

  /* RedGifs-Datensatz → Felder des Archivs (keine Video-Adressen, die laufen ab) */
  function pack(g) {
    if (!g || typeof g !== 'object' || typeof g.id !== 'string' || !g.urls || g.type === 2) return null;
    return { id: g.id.toLowerCase(), user: g.userName || '', tags: Array.isArray(g.tags) ? g.tags : [], dur: g.duration || 0, w: g.width || 0, h: g.height || 0,
      created: g.createDate || 0, audio: typeof g.hasAudio === 'boolean' ? g.hasAudio : undefined, thumb: g.urls.thumbnail || g.urls.poster || '' };
  }

  // Im großen Player des Archivs (Kennung im Fensternamen): Ton merken. Alle anderen eingebetteten Seiten in Ruhe lassen.
  if (window.top !== window) { if (location.pathname.startsWith('/ifr/') && window.name === 'clip-archiv-player') embedSide(); return; }
  if (location.pathname.startsWith('/ifr/')) return;
  if (location.hostname === 'thevizce.github.io') return archiveSide();
  siteSide();

  /* ---------- Im eingebetteten Player: Ton wie zuletzt gewählt ---------- */
  async function embedSide() {
    const tell = state => window.parent.postMessage({ rga: 'ton', v: VERSION, state }, 'https://thevizce.github.io');
    tell('da');
    let sound = true, tapAt = 0, waiting = false, tries = 0, own = 0, until = 0;
    try { sound = (await GM.getValue('sound', true)) !== false; } catch (e) {}
    // Safari (und alles am iPhone) hält ein Video an, wenn der Ton ohne Antippen angeht. Dort gar nicht erst versuchen.
    const ua = navigator.userAgent, needTap = /iP(hone|ad|od)/.test(ua) || (/Safari\//.test(ua) && !/Chrome|Chromium|Edg|Android/.test(ua));
    const vid = () => { const l = [...document.querySelectorAll('video')]; return l.find(v => !v.paused) || l[0]; };
    const mute = (v, m) => { own = Date.now(); v.muted = m; if (!m && !v.volume) v.volume = 1; };
    async function on(v) {
      if (!sound) return tell('aus');
      if (!v.muted) return tell('an');
      if (waiting || Date.now() < until) return;
      if (needTap) { waiting = true; return tell('tippen'); }
      mute(v, false);
      try { await v.play(); if (v.paused || v.muted) throw 0; tell('an'); }
      catch (e) { waiting = true; mute(v, true); v.play().catch(() => {}); tell('tippen'); }   // Safari verlangt ein Antippen im Video
    }
    const hooked = new WeakSet();
    function hook(v) {
      if (hooked.has(v)) return; hooked.add(v);
      v.addEventListener('playing', () => on(v));
      v.addEventListener('volumechange', () => {
        if (Date.now() - own < 120) return;
        if (Date.now() - tapAt < 1000) { waiting = false; sound = !v.muted; GM.setValue('sound', sound); tell(sound ? 'an' : 'aus'); }
        else if (v.muted && ++tries < 4) on(v);                                // Seite hat selbst wieder stummgeschaltet
      });
      if (!v.paused || needTap) on(v);
    }
    /* Ein Tipp irgendwo aufs Video genügt. Ton noch im Antippen selbst einschalten (Safari gibt nur dann frei),
       danach nachsehen, ob die Seite auf denselben Tipp hin pausiert oder wieder stummgeschaltet hat. touchend, weil die Seite click unterdrücken kann. */
    let moved = false;
    addEventListener('touchstart', () => { moved = false; }, { capture: true, passive: true });
    addEventListener('touchmove', () => { moved = true; }, { capture: true, passive: true });
    const tap = e => {
      if (e.type === 'touchend' && moved) return;
      const v = vid(); if (!v) return;
      if (!waiting && Date.now() > until) { tapAt = Date.now(); return; }
      if (waiting) { waiting = false; until = Date.now() + 700; }
      const go = () => { if (v.muted) mute(v, false); if (v.paused) v.play().catch(() => {}); };
      mute(v, false); v.play().catch(() => {});
      [60, 250, 600].forEach(t => setTimeout(go, t));
      setTimeout(() => { if (v.muted || v.paused) { waiting = true; mute(v, true); v.play().catch(() => {}); tell('tippen'); } else tell('an'); }, 800);
    };
    addEventListener('touchend', tap, true); addEventListener('click', tap, true);
    const look = () => document.querySelectorAll('video').forEach(hook);
    new MutationObserver(look).observe(document, { childList: true, subtree: true }); look();
  }

  /* ---------- Im Archiv: Vorgemerktes übergeben, Suche weiterleiten ---------- */
  function archiveSide() {
    const send = m => window.postMessage(m, location.origin);
    let last = '';
    const deliver = async force => { const items = Object.values(await load()), key = Object.keys(B).sort().join(); if (items.length && (force || key !== last)) send({ rga: 'deliver', items }); last = key; };
    window.addEventListener('message', e => {
      const d = e.data;
      if (e.origin !== location.origin || !d || typeof d !== 'object') return;
      if (d.rga === 'ping') { send({ rga: 'hello', v: VERSION }); deliver(true); }
      if (d.rga === 'ack' && Array.isArray(d.ids)) load().then(b => { d.ids.forEach(i => delete b[i]); last = Object.keys(b).sort().join(); return store(b); });
      if (d.rga === 'api') {
        const reply = m => send(Object.assign({ rga: 'apires', id: d.id }, m));
        if (typeof d.url !== 'string' || !ALLOWED.test(d.url)) return reply({ error: 'Anfrage nicht erlaubt' });
        const p = GM.xmlHttpRequest({
          method: 'GET', url: d.url, anonymous: true, timeout: 20000, responseType: 'text',
          headers: Object.assign({ Accept: 'application/json' }, typeof d.token === 'string' && d.token ? { Authorization: 'Bearer ' + d.token } : {}),
          onload: r => { let j = null; try { j = JSON.parse(r.responseText); } catch (e) {} reply({ status: r.status, j }); },
          onerror: () => reply({ error: 'RedGifs nicht erreichbar' }), ontimeout: () => reply({ error: 'RedGifs antwortet nicht' })
        });
        if (p && p.catch) p.catch(() => {});
      }
    });
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') deliver(); });
    send({ rga: 'hello', v: VERSION });
  }
  /* ---------- Auf RedGifs: mitlesen, was die Seite ohnehin lädt ---------- */
  function siteSide() {
    const known = new Map();        // id → Daten
    let page = new Map(), path = location.pathname + location.search, scrolling = false;
    const see = g => { const p = pack(g); if (p) { known.set(p.id, p); page.set(p.id, Date.now()); } };
    const take = j => { if (!j || typeof j !== 'object') return; if (Array.isArray(j.gifs)) j.gifs.forEach(see); if (j.gif) see(j.gif); };
    const isApi = u => /^https:\/\/api\.redgifs\.com\//.test(String(u));
    // In der iPhone-App läuft das Skript abgeschottet: Mitlesen geht dort nicht, es bleiben die Links.
    // Creator, Tags und Vorschaubild holt dann das Archiv beim Übernehmen nach.
    const W = typeof unsafeWindow === 'undefined' ? window : unsafeWindow;
    try {
      const f0 = W.fetch;
      W.fetch = function (...a) {
        const p = f0.apply(this, a);
        try { const u = a[0] && a[0].url ? a[0].url : a[0]; if (isApi(u)) p.then(r => r.clone().json()).then(take).catch(() => {}); } catch (e) {}
        return p;
      };
      const X = W.XMLHttpRequest.prototype, o0 = X.open;
      X.open = function (m, u) {
        if (isApi(u)) this.addEventListener('load', () => { try { take(this.responseType === 'json' ? this.response : JSON.parse(this.responseText)); } catch (e) {} });
        return o0.apply(this, arguments);
      };
    } catch (e) { console.warn('Clip-Archiv: Mitlesen nicht möglich, nutze nur Links', e); }

    const watchId = () => { const m = location.pathname.match(/^\/watch\/([a-z0-9]+)/i); return m ? m[1].toLowerCase() : null; };
    function pageIds() {
      const ids = new Set(page.keys());
      document.querySelectorAll('a[href*="/watch/"]').forEach(a => { const m = a.getAttribute('href').match(/\/watch\/([a-z0-9]+)/i); if (m) ids.add(m[1].toLowerCase()); });
      return [...ids];
    }
    async function put(ids) { const b = await load(); let n = 0; ids.forEach(id => { if (!b[id]) n++; b[id] = known.get(id) || b[id] || { id }; }); await store(b); say(n ? n + ' vorgemerkt' : 'Schon vorgemerkt'); }

    let root, msgT;
    const el = s => root.querySelector(s);
    function say(t) { el('#m').textContent = t; clearTimeout(msgT); msgT = setTimeout(() => { el('#m').textContent = ''; }, 3500); draw(); }
    function draw() {
      const w = watchId(), n = Object.keys(B).length;
      el('#one').hidden = !w; el('#one').textContent = w && B[w] ? 'Dieses Video ✓' : 'Dieses Video vormerken';
      el('#all').hidden = el('#scr').hidden = !!w; el('#all').textContent = 'Alle geladenen vormerken (' + pageIds().length + ')';
      el('#scr').textContent = scrolling ? 'Scrollen anhalten' : 'Bis zum Ende scrollen';
      el('#go').textContent = 'Archiv öffnen (' + n + ' vorgemerkt)'; el('#t').textContent = 'Archiv' + (n ? ' ' + n : '');
    }
    async function autoScroll() {
      if (scrolling) { scrolling = false; return draw(); }
      scrolling = true; draw(); const start = path; let same = 0, last = 0;
      while (scrolling && same < 5 && path === start && page.size < 3000) {
        window.scrollTo(0, document.documentElement.scrollHeight); await new Promise(r => setTimeout(r, 1500));
        const n = pageIds().length; same = n === last ? same + 1 : 0; last = n; draw();
      }
      scrolling = false; say(pageIds().length + ' geladen');
    }
    function build() {
      const host = document.createElement('div');
      host.style.cssText = 'position:fixed;z-index:2147483000;right:12px;bottom:calc(76px + env(safe-area-inset-bottom,0px))';
      root = host.attachShadow({ mode: 'open' });
      root.innerHTML = '<style>:host{all:initial}*{box-sizing:border-box}[hidden]{display:none!important}button{font:600 13px/1.2 system-ui,sans-serif;color:#e6edef;background:#20282c;border:1px solid #2c373c;border-radius:8px;padding:9px 12px;cursor:pointer;text-align:left}button:hover{border-color:#2dd4bf}#t{background:#2dd4bf;color:#04201c;border-radius:99px;float:right}#p{display:grid;gap:6px;background:#181e21;border:1px solid #2c373c;border-radius:12px;padding:10px;margin-bottom:8px;width:240px}#m{font:12px system-ui,sans-serif;color:#2dd4bf;min-height:15px}</style><div id="p" hidden><button id="one"></button><button id="all"></button><button id="scr"></button><button id="go"></button><div id="m" role="status"></div></div><button id="t">Archiv</button>';
      (document.body || document.documentElement).appendChild(host);
      el('#t').onclick = () => { el('#p').hidden = !el('#p').hidden; draw(); };
      el('#one').onclick = () => put([watchId()]); el('#all').onclick = () => put(pageIds()); el('#scr').onclick = autoScroll;
      el('#go').onclick = () => window.open('https://thevizce.github.io/redgifs-archiv/', '_blank', 'noopener');
      load().then(draw);
      document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') load().then(draw); });
      setInterval(() => {
        const now = location.pathname + location.search;
        // Neue Unterseite: nur behalten, was gerade eben (für sie) geladen wurde
        if (now !== path) { path = now; const t = Date.now() - 2500; page = new Map([...page].filter(([, at]) => at > t)); }
        if (!host.isConnected) (document.body || document.documentElement).appendChild(host);
        draw();
      }, 800);
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build); else build();
  }
})();
