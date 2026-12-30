'use strict';
/* Ойна дыбыстары. Аудио файл жоқ: әуен де, әсерлер де Web Audio арқылы осы жерде жасалады.
   Әуен бір рет буферге жазылады да, қайталанып ойнайды, сондықтан процессорды жүктемейді. */
window.Sound = (() => {
  const AC = window.AudioContext || window.webkitAudioContext;
  const FIRST = { oina_sound: true, oina_phone_sound: false };   // телефонда әдепкіде үнсіз: сыныпта отыз телефон қатар шуламауы керек
  let ctx = null, out = null, noise = null, key = 'oina_sound', now = null, want = null, turn = 0;
  const loops = {};
  const isOn = (k = key) => { try { const v = localStorage.getItem(k); return v === null ? FIRST[k] : v === '1'; } catch { return FIRST[k]; } };
  const hz = n => 440 * 2 ** ((n - 69) / 12);

  /* --- аспаптар: кез келген контексте (тірі не жазба) ойнайды --- */
  function hiss(c) {
    const b = c.createBuffer(1, c.sampleRate, c.sampleRate), d = b.getChannelData(0);
    let x = 1; for (let i = 0; i < d.length; i++) { x = x * 16807 % 2147483647; d[i] = x / 1073741823 - 1; }
    return b;
  }
  function tone(c, to, { t, n, len = .3, vol = .2, type = 'triangle', slide = 0, cut = 0, soft = .004 }) {
    const o = c.createOscillator(), g = c.createGain(); let end = g;
    o.type = type; o.frequency.setValueAtTime(hz(n), t);
    if (slide) o.frequency.exponentialRampToValueAtTime(hz(n + slide), t + len);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + soft); g.gain.exponentialRampToValueAtTime(.0005, t + len);
    if (cut) { const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.setValueAtTime(cut, t); f.frequency.exponentialRampToValueAtTime(Math.max(200, cut / 5), t + len); f.Q.value = 2; g.connect(f); end = f; }
    o.connect(g); end.connect(to); o.start(t); o.stop(t + len + .03);
  }
  function brush(c, to, buf, { t, len = .06, vol = .1, freq = 7000, type = 'highpass', q = .7, sweep = 0 }) {
    const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    s.buffer = buf; s.loop = true; f.type = type; f.frequency.setValueAtTime(freq, t); f.Q.value = q;
    if (sweep) f.frequency.exponentialRampToValueAtTime(sweep, t + len);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0005, t + len);
    s.connect(f); f.connect(g); g.connect(to); s.start(t, t % .7); s.stop(t + len + .02);
  }
  const kick = (c, to, t, vol = .5) => tone(c, to, { t, n: 45, len: .2, vol, type: 'sine', slide: -17 });
  /** Домбыраға ұқсас шертпе: ашық тембр, тез басылатын жоғарғы жиіліктер */
  const pluck = (c, to, t, n, vol = .16, len = .5) => { tone(c, to, { t, n, len, vol, type: 'sawtooth', cut: 3400, soft: .002 }); tone(c, to, { t, n: n + 12, len: len * .5, vol: vol * .35, type: 'triangle', soft: .002 }); };

  /** Ре минор пентатоникасындағы көрші нота: кездейсоқ бөгде дыбыс шықпайды */
  const near = (n, d) => { do n += d; while (![0, 3, 5, 7, 10].includes((n - 50 + 120) % 12)); return n; };

  /* --- әуендер --- */
  const SCORE = {
    // Лобби: ре минор пентатоника, «шабыс» ырғағы
    lobby: { beat: 60 / 112, beats: 32, make(c, to, buf, at, b) {
      const bass = [38, 38, 41, 36, 38, 38, 43, 45], tune = [[62, 65, 67, 69], [69, 67, 65, 62], [65, 67, 69, 72], [67, 65, 62, 60], [62, 65, 67, 69], [72, 74, 72, 69], [70, 69, 67, 65], [69, 67, 64, 69]];
      for (let m = 0; m < 8; m++) for (let k = 0; k < 4; k++) {
        const t = at + (m * 4 + k) * b;
        for (const [d, v] of [[0, 1], [.5, .55], [.75, .7]]) pluck(c, to, t + d * b, bass[m] + (d ? 12 : 0), .1 * v, .34);
        pluck(c, to, t, tune[m][k], .13, .6);
        if (k % 2) pluck(c, to, t + .5 * b, near(tune[m][k], m % 2 ? -1 : 1), .07, .4);
        if (k % 2 === 0) kick(c, to, t, .3); else brush(c, to, buf, { t, len: .09, vol: .07, freq: 2600, type: 'bandpass' });
        for (const d of [0, .5, .75]) brush(c, to, buf, { t: t + d * b, len: .03, vol: d ? .022 : .035 });
      }
    } },
    // Сұрақ: үнемі алға итеретін үздіксіз ырғақ
    think: { beat: 60 / 124, beats: 16, make(c, to, buf, at, b) {
      const root = [50, 50, 53, 48], up = [0, 7, 12, 7, 15, 12, 7, 12];
      for (let m = 0; m < 4; m++) for (let k = 0; k < 8; k++) {
        const t = at + (m * 4 + k / 2) * b;
        tone(c, to, { t, n: root[m] + up[k] + (up[k] === 15 && m > 1 ? 1 : 0), len: .17, vol: .085, type: 'square', cut: 1500 });
        if (k % 2 === 0) { tone(c, to, { t, n: root[m] - 12, len: .22, vol: .2, type: 'triangle' }); brush(c, to, buf, { t, len: .025, vol: .05, freq: 8500 }); }
        if (k % 4 === 0) kick(c, to, t, .34); if (k % 4 === 2) brush(c, to, buf, { t, len: .07, vol: .05, freq: 3000, type: 'bandpass' });
      }
      for (const [k, n] of [[0, 74], [3, 77], [6, 76], [8, 74], [11, 72], [14, 69]]) pluck(c, to, at + k * b, n, .06, .7);
    } }
  };
  /** Екі айналым жазылып, екіншісі алынады: соңғы дыбыстардың құйрығы басына түзу жалғасады */
  const loop = name => loops[name] ||= (async () => {
    const { beat, beats, make } = SCORE[name], len = beat * beats, rate = 32000;
    const c = new (window.OfflineAudioContext || window.webkitOfflineAudioContext)(1, Math.ceil(len * 2 * rate), rate), buf = hiss(c);
    make(c, c.destination, buf, 0, beat); make(c, c.destination, buf, len, beat);
    const all = (await c.startRendering()).getChannelData(0), from = Math.round(len * rate), n = Math.min(from, all.length - from);
    const one = ctx.createBuffer(1, n, rate); one.getChannelData(0).set(all.subarray(from, from + n));
    return one;
  })().catch(e => { delete loops[name]; throw e; });

  /* --- әсерлер --- */
  const FX = {
    tap: (c, o, t) => tone(c, o, { t, n: 79, len: .08, vol: .16, type: 'sine' }),
    join: (c, o, t) => { const n = [62, 65, 67, 69, 72, 74][turn++ % 6] + 12; pluck(c, o, t, n, .12, .3); pluck(c, o, t + .07, n + 5, .1, .3); },
    count: (c, o, t) => { tone(c, o, { t, n: 69, len: .16, vol: .28, type: 'sine' }); kick(c, o, t, .35); },
    go: (c, o, t) => { for (const n of [62, 69, 74, 81]) tone(c, o, { t, n, len: .5, vol: .1, type: 'triangle' }); kick(c, o, t, .5); },
    read: (c, o, t) => { brush(c, o, noise, { t, len: .42, vol: .1, freq: 500, sweep: 4200, type: 'bandpass' }); pluck(c, o, t + .2, 62, .12, .8); pluck(c, o, t + .28, 69, .12, .8); },
    tick: (c, o, t) => tone(c, o, { t, n: 86, len: .05, vol: .13, type: 'square', cut: 4000 }),
    gong: (c, o, t) => { for (const [n, v] of [[50, .3], [57, .16], [62.3, .12], [69.7, .07]]) tone(c, o, { t, n, len: 1.5, vol: v, type: 'sine' }); brush(c, o, noise, { t, len: .5, vol: .06, freq: 3000 }); },
    good: (c, o, t) => { [74, 78, 81, 86].forEach((n, k) => pluck(c, o, t + k * .075, n, .14, .45)); },
    bad: (c, o, t) => { tone(c, o, { t, n: 55, len: .22, vol: .16, type: 'sawtooth', cut: 900 }); tone(c, o, { t: t + .17, n: 50, len: .4, vol: .17, type: 'sawtooth', cut: 800 }); },
    board: (c, o, t) => { [62, 65, 69, 74, 77].forEach((n, k) => pluck(c, o, t + k * .06, n, .11, .6)); brush(c, o, noise, { t, len: .35, vol: .05, freq: 1500, sweep: 6000, type: 'bandpass' }); },
    drum: (c, o, t) => { for (let k = 0, at = 0; at < 3.3; k++, at += .062) brush(c, o, noise, { t: t + at, len: .055, vol: .03 + at * .035 + (k % 2) * .012, freq: 900 + at * 260, type: 'bandpass', q: 1 }); for (const [d, n] of [[.4, 62], [1.9, 65]]) pluck(c, o, t + d, n, .2, 1), kick(c, o, t + d, .5); },
    fanfare: (c, o, t) => { [[0, 62], [.13, 66], [.26, 69], [.42, 74], [.42, 69], [.42, 66], [.78, 72], [.92, 74], [.92, 78], [.92, 81]].forEach(([d, n]) => pluck(c, o, t + d, n, .13, d > .4 ? 1.1 : .3)); kick(c, o, t + .42, .5); kick(c, o, t + .92, .5); brush(c, o, noise, { t: t + .92, len: .9, vol: .07, freq: 5000 }); }
  };
  /** Браузер дыбысты адам бетке тигеннен кейін ғана қосады */
  function wake() {
    if (!AC || !isOn()) return false;
    if (!ctx) {
      ctx = new AC({ latencyHint: 'interactive' });
      const guard = ctx.createDynamicsCompressor(); out = ctx.createGain(); out.gain.value = 1.7;
      out.connect(guard); guard.connect(ctx.destination); noise = hiss(ctx);
    }
    if (ctx.state !== 'running') ctx.resume().then(sync).catch(() => {});
    return ctx.state === 'running';
  }
  function halt(fade = .35) { if (!now) return; const { src, g } = now; now = null; g.gain.setTargetAtTime(0, ctx.currentTime, fade / 3); src.stop(ctx.currentTime + fade * 2); }
  async function sync() {
    const name = isOn() ? want : null;
    if (now?.name === name) return;
    halt();
    if (!name || !wake()) return;
    const buf = await loop(name).catch(() => null);
    if (!buf || want !== name || now || !isOn()) return;
    const src = ctx.createBufferSource(), g = ctx.createGain();
    src.buffer = buf; src.loop = true; g.gain.value = 0; g.gain.setTargetAtTime(name === 'lobby' ? .5 : .55, ctx.currentTime, .12);
    src.connect(g); g.connect(out); src.start(); now = { name, src, g };
  }
  const gesture = () => { if (want || ctx?.state === 'suspended') { wake(); sync(); } };
  for (const e of ['pointerdown', 'keydown']) addEventListener(e, gesture, { passive: true });
  document.addEventListener('visibilitychange', () => { if (document.hidden && key === 'oina_phone_sound') ctx?.suspend().catch(() => {}); else if (!document.hidden) gesture(); });
  return {
    isOn,
    /** Қай баптау қолданылады: үлкен экран мен жеке ойын бір бөлек, ойыншының телефоны бір бөлек */
    use(k) { key = k; },
    play(name, delay = 0) { if (FX[name] && wake()) FX[name](ctx, out, ctx.currentTime + .01 + delay); },
    music(name) { want = name || null; sync(); },
    toggle(k = key) { key = k; try { localStorage.setItem(k, isOn(k) ? '0' : '1'); } catch { /* жеке терезе */ } if (isOn()) { wake(); FX.tap(ctx, out, ctx.currentTime + .02); } sync(); },
    stop() { want = null; halt(); },
    /** Тексеруге арналған: әуенді не әсерді буферге жазады */
    async render(name) {
      const rate = 32000, len = SCORE[name] ? SCORE[name].beat * SCORE[name].beats * 2 : 4, c = new OfflineAudioContext(1, len * rate, rate), keep = noise; noise = hiss(c);
      if (SCORE[name]) { SCORE[name].make(c, c.destination, noise, 0, SCORE[name].beat); SCORE[name].make(c, c.destination, noise, len / 2, SCORE[name].beat); } else FX[name](c, c.destination, .02);
      const b = await c.startRendering(); noise = keep; return b.getChannelData(0);
    }
  };
})();
