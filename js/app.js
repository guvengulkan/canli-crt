(function () {
  'use strict';

  const CATS = window.CATEGORIES;
  const $ = (id) => document.getElementById(id);
  const el = {
    screen: $('screen'), slot: $('playerSlot'), osd: $('osd'), osdNum: $('osdNum'), osdCat: $('osdCat'),
    osdLive: $('osdLive'), osdLiveText: $('osdLiveText'), osdName: $('osdName'), osdSrc: $('osdSrc'),
    message: $('message'), off: $('offScreen'), stat: $('static'), digits: $('digits'), knob: $('knob'),
    prev: $('prevBtn'), next: $('nextBtn'), random: $('randomBtn'), power: $('powerBtn'), powerLabel: $('powerLabel'),
    sound: $('soundBtn'), soundLabel: $('soundLabel'), soundWave: $('soundWave'),
    presets: $('presetRow'), guide: $('guideRow'), guideCat: $('guideCat')
  };

  const OFFLINE_TTL = 20 * 60 * 1000; // kapalı bulunan kanal 20 dk boyunca atlanır
  const PLAY_HINT_MS = 9000;          // bu süre içinde oynamazsa "dokun" ipucu
  const LOAD_GIVEUP_MS = 25000;       // hiç tepki yoksa sonraki kaynağa geç

  const state = { cat: 0, ch: 0, power: true, muted: true, turns: 0, dir: 1, token: 0 };
  let player = null, timers = [], osdTimer = null, staticTimer = null;

  // ---------- yardımcılar ----------
  const num = (c, i) => String((c + 1) * 100 + i + 1);
  const key = (c, i) => c + '-' + i;
  function loadOffline() {
    try { return JSON.parse(sessionStorage.getItem('crt-offline') || '{}'); } catch (e) { return {}; }
  }
  let offline = loadOffline();
  function isOffline(c, i) {
    const t = offline[key(c, i)];
    return t && Date.now() - t < OFFLINE_TTL;
  }
  function setOffline(c, i, v) {
    if (v) offline[key(c, i)] = Date.now(); else delete offline[key(c, i)];
    try { sessionStorage.setItem('crt-offline', JSON.stringify(offline)); } catch (e) {}
  }
  function clearTimers() { timers.forEach(clearTimeout); timers = []; }
  function later(fn, ms) { const t = setTimeout(fn, ms); timers.push(t); return t; }

  // ---------- YouTube IFrame API ----------
  let ytReady = false; const ytQueue = [];
  window.onYouTubeIframeAPIReady = function () { ytReady = true; ytQueue.splice(0).forEach((f) => f()); };
  (function loadYT() {
    const s = document.createElement('script');
    s.src = 'https://www.youtube.com/iframe_api';
    s.async = true;
    document.head.appendChild(s);
  })();
  function whenYT(fn) { if (ytReady && window.YT && YT.Player) fn(); else ytQueue.push(fn); }

  // ---------- çizim ----------
  function renderPresets() {
    el.presets.innerHTML = '';
    CATS.forEach((c, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'preset';
      b.setAttribute('aria-pressed', String(i === state.cat));
      b.innerHTML = '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + c.icon + '"></path></svg>';
      b.appendChild(document.createTextNode(c.name));
      b.addEventListener('click', () => tune(i, firstAvailable(i), 1));
      el.presets.appendChild(b);
    });
  }

  function statusText(c, i) {
    const on = c === state.cat && i === state.ch && state.power;
    const ch = CATS[c].channels[i];
    if (isOffline(c, i)) return 'Şu an yayında değil';
    return (on ? 'Şimdi ekranda · ' : '') + ch.place;
  }

  function renderGuide() {
    const cat = CATS[state.cat];
    el.guideCat.textContent = cat.name;
    el.guide.innerHTML = '';
    cat.channels.forEach((ch, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'chan' + (isOffline(state.cat, i) ? ' offline' : '');
      b.setAttribute('aria-pressed', String(i === state.ch && state.power));
      const n = document.createElement('span'); n.className = 'num'; n.textContent = num(state.cat, i);
      const t = document.createElement('span'); t.className = 'txt';
      const nm = document.createElement('span'); nm.className = 'nm'; nm.textContent = ch.name;
      const st = document.createElement('span'); st.className = 'st'; st.textContent = statusText(state.cat, i);
      t.append(nm, st); b.append(n, t);
      b.addEventListener('click', () => { setOffline(state.cat, i, false); tune(state.cat, i, 1); });
      el.guide.appendChild(b);
    });
  }

  function renderOSD() {
    const cat = CATS[state.cat], ch = cat.channels[state.ch];
    const n = state.power ? num(state.cat, state.ch) : '--';
    el.digits.textContent = n;
    el.osdNum.textContent = n;
    el.osdCat.textContent = cat.name;
    el.osdName.textContent = ch.name;
    el.osdSrc.textContent = ch.by + ' · ' + ch.place;
    el.knob.style.transform = 'rotate(' + state.turns * 30 + 'deg)';
    el.osd.classList.remove('faded');
    clearTimeout(osdTimer);
    osdTimer = setTimeout(() => el.osd.classList.add('faded'), 5000);
    if (location.hash !== '#' + n && state.power) history.replaceState(null, '', '#' + n);
  }

  function setLive(kind) {
    // kind: 'wait' | 'live' | 'none'
    el.osdLive.hidden = kind === 'none';
    el.osdLive.classList.toggle('wait', kind === 'wait');
    el.osdLiveText.textContent = kind === 'wait' ? 'ARANIYOR' : 'CANLI';
  }

  function showMessage(text, onClick) {
    el.message.hidden = false;
    el.message.textContent = text;
    el.message.style.pointerEvents = onClick ? 'auto' : 'none';
    el.message.style.cursor = onClick ? 'pointer' : 'default';
    el.message.onclick = onClick || null;
  }
  function hideMessage() { el.message.hidden = true; el.message.onclick = null; }

  function staticBurst(ms) {
    el.stat.hidden = false;
    clearTimeout(staticTimer);
    staticTimer = setTimeout(() => { el.stat.hidden = true; }, ms || 450);
  }

  // ---------- oynatıcı ----------
  function destroyPlayer() {
    clearTimers();
    if (player && player.destroy) { try { player.destroy(); } catch (e) {} }
    player = null;
    el.slot.innerHTML = '';
  }

  function ytParams() {
    return 'autoplay=1&mute=1&controls=0&playsinline=1&rel=0&modestbranding=1&iv_load_policy=3&disablekb=1&enablejsapi=1&origin=' +
      encodeURIComponent(location.origin === 'null' ? '' : location.origin);
  }

  function loadChannel() {
    destroyPlayer();
    hideMessage();
    const token = ++state.token;
    trySource(0, token);
  }

  function trySource(idx, token) {
    if (token !== state.token) return;
    const ch = CATS[state.cat].channels[state.ch];
    const src = ch.sources[idx];
    if (!src) return channelFailed(token);
    destroyPlayer();
    setLive('wait');
    const next = () => { if (token === state.token) trySource(idx + 1, token); };

    const f = document.createElement('iframe');
    f.title = ch.name + ' canlı yayını';
    f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    f.referrerPolicy = 'strict-origin-when-cross-origin';
    f.setAttribute('allowfullscreen', '');

    if (src.iframe) {
      // Açık web kamerası sitesinin oynatıcısı: canlılığı dışarıdan okunamaz, yüklenirse yayında sayılır.
      f.src = src.iframe;
      f.className = 'webcam';
      let loaded = false;
      f.addEventListener('load', () => { loaded = true; if (token === state.token) setLive('live'); });
      later(() => { if (!loaded) next(); }, LOAD_GIVEUP_MS);
      el.slot.appendChild(f);
      return;
    }

    const base = 'https://www.youtube.com/embed/';
    f.src = src.yt ? base + encodeURIComponent(src.yt) + '?' + ytParams()
                   : base + 'live_stream?channel=' + encodeURIComponent(src.ytChannel) + '&' + ytParams();
    f.id = 'yt-' + token;
    el.slot.appendChild(f);

    let gotEvent = false, playing = false;
    later(() => { if (!gotEvent) next(); }, LOAD_GIVEUP_MS);
    later(() => {
      if (!playing && token === state.token && gotEvent) {
        showMessage('Oynatmak için ekrana dokun', () => { hideMessage(); try { player.playVideo(); } catch (e) {} });
      }
    }, PLAY_HINT_MS);

    whenYT(() => {
      if (token !== state.token) return;
      player = new YT.Player(f.id, {
        events: {
          onReady: (e) => {
            gotEvent = true;
            if (!state.muted) { e.target.unMute(); e.target.setVolume(80); } else { e.target.mute(); }
            try { e.target.playVideo(); } catch (err) {}
          },
          onStateChange: (e) => {
            gotEvent = true;
            if (token !== state.token) return;
            if (e.data === YT.PlayerState.PLAYING) {
              playing = true;
              hideMessage();
              let live = true;
              try {
                const d = e.target.getVideoData && e.target.getVideoData();
                if (d && d.isLive === false) live = false;
              } catch (err) {}
              if (!live) return next(); // yayın bitmiş, kayıt oynuyor: canlı sayma
              setLive('live');
              setOffline(state.cat, state.ch, false);
            } else if (e.data === YT.PlayerState.ENDED) {
              next();
            }
          },
          onError: () => { gotEvent = true; next(); }
        }
      });
    });
  }

  function channelFailed(token) {
    if (token !== state.token) return;
    destroyPlayer();
    setOffline(state.cat, state.ch, true);
    renderGuide();
    setLive('none');
    staticBurst(100000);
    const target = nextAvailable(state.cat, state.ch, state.dir);
    if (target === -1) {
      el.stat.hidden = true;
      showMessage('Bu kategoride şu an açık yayın yok. Başka bir kategori seç.');
      return;
    }
    showMessage('YAYIN YOK · sonraki kanala geçiliyor');
    later(() => { if (token === state.token) tune(state.cat, target, state.dir); }, 1400);
  }

  function nextAvailable(c, from, dir) {
    const n = CATS[c].channels.length;
    for (let k = 1; k < n; k++) {
      const i = ((from + dir * k) % n + n) % n;
      if (!isOffline(c, i)) return i;
    }
    return -1;
  }
  function firstAvailable(c) {
    const n = CATS[c].channels.length;
    for (let i = 0; i < n; i++) if (!isOffline(c, i)) return i;
    return 0;
  }

  // ---------- kontroller ----------
  function tune(cat, ch, dir) {
    state.cat = cat; state.ch = ch; state.dir = dir || 1;
    state.turns++;
    if (!state.power) setPower(true, true);
    staticBurst(450);
    renderPresets(); renderGuide(); renderOSD();
    loadChannel();
  }
  function step(dir) {
    const n = CATS[state.cat].channels.length;
    tune(state.cat, ((state.ch + dir) % n + n) % n, dir);
  }
  function surprise() {
    let c = Math.floor(Math.random() * CATS.length);
    if (c === state.cat) c = (c + 1) % CATS.length;
    const n = CATS[c].channels.length;
    let i = Math.floor(Math.random() * n);
    if (isOffline(c, i)) i = firstAvailable(c);
    tune(c, i, 1);
  }
  function setPower(on, silent) {
    state.power = on;
    el.power.setAttribute('aria-pressed', String(on));
    el.powerLabel.textContent = on ? 'Kapat' : 'Aç';
    el.screen.classList.toggle('flicker', on);
    if (!on) {
      state.token++;
      destroyPlayer(); hideMessage();
      el.stat.hidden = true;
      el.off.hidden = false;
      el.osd.hidden = true;
      renderOSD(); renderGuide();
      return;
    }
    el.off.hidden = true;
    el.osd.hidden = false;
    el.screen.classList.remove('turning-on'); void el.screen.offsetWidth; el.screen.classList.add('turning-on');
    if (!silent) { renderOSD(); renderGuide(); loadChannel(); }
  }
  function setMuted(m) {
    state.muted = m;
    el.sound.setAttribute('aria-pressed', String(!m));
    el.soundLabel.textContent = m ? 'Sesi aç' : 'Sesi kapat';
    el.soundWave.setAttribute('opacity', m ? '.25' : '1');
    if (player && player.mute) {
      try { if (m) player.mute(); else { player.unMute(); player.setVolume(80); } } catch (e) {}
    }
  }

  el.knob.addEventListener('click', () => step(1));
  el.next.addEventListener('click', () => step(1));
  el.prev.addEventListener('click', () => step(-1));
  el.random.addEventListener('click', surprise);
  el.power.addEventListener('click', () => setPower(!state.power));
  el.sound.addEventListener('click', () => setMuted(!state.muted));

  document.addEventListener('keydown', (e) => {
    if (e.target && /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.key === 'ArrowUp' || e.key === 'PageUp') { e.preventDefault(); step(1); }
    else if (e.key === 'ArrowDown' || e.key === 'PageDown') { e.preventDefault(); step(-1); }
    else if (e.key === 'r' || e.key === 'R') surprise();
    else if (e.key === 'm' || e.key === 'M') setMuted(!state.muted);
    else if (/^[1-8]$/.test(e.key)) { const c = Number(e.key) - 1; if (CATS[c]) tune(c, firstAvailable(c), 1); }
  });

  // #21 gibi bağlantıyla doğrudan kanal aç
  function fromHash() {
    const m = /^#(\d)(\d{1,2})$/.exec(location.hash); // #105, eski #15 de çalışır
    if (!m) return null;
    const c = Number(m[1]) - 1, i = Number(m[2]) - 1;
    if (CATS[c] && CATS[c].channels[i]) return [c, i];
    return null;
  }
  window.addEventListener('hashchange', () => {
    const h = fromHash();
    if (h && (h[0] !== state.cat || h[1] !== state.ch)) tune(h[0], h[1], 1);
  });

  const start = fromHash() || [0, firstAvailable(0)];
  state.turns = -1;
  tune(start[0], start[1], 1);
})();
