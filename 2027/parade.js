(function () {
  "use strict";

  const stage = document.getElementById("paradeStage");
  if (!stage) return;

  const PATH = window.PARADE_PATH || [
    [0.142, 0.782], [0.340, 0.792], [0.457, 0.890], [0.657, 0.869], [0.721, 0.828],
    [0.749, 0.777], [0.721, 0.642], [0.355, 0.629], [0.348, 0.495], [0.988, 0.460],
    [0.996, 0.428], [0.830, 0.421], [0.775, 0.375], [0.458, 0.371], [0.604, 0.357],
    [0.511, 0.287],
  ];

  if (location.hash.indexOf("editpath") >= 0) { runPathEditor(stage, PATH); return; }

  function runPathEditor(stage, basePath) {
    const points = basePath.map((p) => [p[0], p[1]]);
    const NS = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(NS, "svg");
    svg.setAttribute("width", "100%");
    svg.setAttribute("height", "100%");
    svg.style.cssText = "position:absolute;inset:0;pointer-events:none;overflow:visible";
    const poly = document.createElementNS(NS, "polyline");
    poly.setAttribute("fill", "none");
    poly.setAttribute("stroke", "black");
    poly.setAttribute("stroke-width", "3");
    svg.appendChild(poly);
    stage.appendChild(svg);
    stage.style.pointerEvents = "auto";

    const out = document.createElement("textarea");
    out.readOnly = true;
    out.style.cssText = "position:fixed;left:0;bottom:0;width:100%;height:80px;z-index:99999;font:12px monospace;background:#ffffffee;border:0;";
    document.body.appendChild(out);

    const rect = () => stage.getBoundingClientRect();
    function refresh() {
      const r = rect();
      poly.setAttribute("points", points.map((p) => `${p[0] * r.width},${p[1] * r.height}`).join(" "));
      out.value = "const PATH = [\n" + points.map((p) => `    [${p[0].toFixed(3)}, ${p[1].toFixed(3)}],`).join("\n") + "\n  ];";
    }

    points.forEach((pt, i) => {
      const dot = document.createElement("div");
      dot.textContent = i;
      dot.style.cssText = "position:absolute;width:24px;height:24px;margin:-12px;border-radius:50%;background:#e4002b;border:2px solid #fff;color:#fff;font:bold 12px sans-serif;text-align:center;line-height:24px;cursor:grab;pointer-events:auto;z-index:99998;box-shadow:0 1px 4px rgba(0,0,0,.4)";
      const place = () => { dot.style.left = pt[0] * 100 + "%"; dot.style.top = pt[1] * 100 + "%"; };
      place();
      dot.addEventListener("pointerdown", (e) => {
        e.preventDefault();
        dot.setPointerCapture(e.pointerId);
        const move = (ev) => {
          const r = rect();
          pt[0] = Math.max(0, Math.min(1, (ev.clientX - r.left) / r.width));
          pt[1] = Math.max(0, Math.min(1, (ev.clientY - r.top) / r.height));
          place();
          refresh();
        };
        const up = () => {
          document.removeEventListener("pointermove", move);
          document.removeEventListener("pointerup", up);
        };
        document.addEventListener("pointermove", move);
        document.addEventListener("pointerup", up);
      });
      stage.appendChild(dot);
    });
    refresh();
    window.addEventListener("resize", refresh);
  }

  const ART = "images/2027/characters/textured/";

  const navToggle = document.getElementById("nav-toggle");
  const primaryNav = document.getElementById("primary-navigation");
  if (navToggle && primaryNav) {
    navToggle.addEventListener("click", () => {
      const open = navToggle.getAttribute("aria-expanded") === "true";
      navToggle.setAttribute("aria-expanded", String(!open));
      primaryNav.classList.toggle("expanded");
    });
  }

  (function pinPoster() {
    const world = document.getElementById("world");
    const main = document.querySelector("main");
    if (!world || !main) return;
    let pinned = null;
    function scrollTop() {
      return window.pageYOffset || document.documentElement.scrollTop || document.body.scrollTop || 0;
    }
    function update() {
      const wh = world.offsetHeight;
      const vh = window.innerHeight;
      const pinStart = wh - vh;
      const shouldPin = pinStart > 0 && scrollTop() >= pinStart;
      if (shouldPin === pinned) return;
      pinned = shouldPin;
      if (shouldPin) {
        world.style.position = "fixed";
        world.style.top = "auto";
        world.style.bottom = "0";
        world.style.left = "0";
        main.style.paddingTop = wh + "px";
      } else {
        world.style.position = "";
        world.style.top = world.style.bottom = world.style.left = "";
        main.style.paddingTop = "";
      }
    }
    window.addEventListener("scroll", update, { passive: true });
    document.addEventListener("scroll", update, { passive: true, capture: true });
    window.addEventListener("resize", () => { pinned = null; update(); });
    update();
  })();

  function at(t) {
    t = Math.max(0, Math.min(0.99999, t));
    const n = PATH.length;
    const f = t * (n - 1);
    const i = Math.floor(f);
    const s = f - i;
    const p0 = PATH[Math.max(0, i - 1)];
    const p1 = PATH[i];
    const p2 = PATH[Math.min(n - 1, i + 1)];
    const p3 = PATH[Math.min(n - 1, i + 2)];
    const lp = (a, b, k0, k1, k) =>
      k1 === k0 ? a.slice() : [a[0] + ((b[0] - a[0]) * (k - k0)) / (k1 - k0), a[1] + ((b[1] - a[1]) * (k - k0)) / (k1 - k0)];
    const kn = (ti, a, b) => ti + Math.pow(Math.hypot(b[0] - a[0], b[1] - a[1]), 0.5);
    const t0 = 0, t1 = kn(t0, p0, p1), t2 = kn(t1, p1, p2), t3 = kn(t2, p2, p3);
    const tt = t1 + (t2 - t1) * s;
    const A1 = lp(p0, p1, t0, t1, tt), A2 = lp(p1, p2, t1, t2, tt), A3 = lp(p2, p3, t2, t3, tt);
    const B1 = lp(A1, A2, t0, t2, tt), B2 = lp(A2, A3, t1, t3, tt);
    return lp(B1, B2, t1, t2, tt);
  }

  const ARC = [{ t: 0, len: 0 }];
  (function buildArc() {
    const N = 500;
    let total = 0, prevPt = at(0);
    for (let k = 1; k <= N; k++) {
      const tt = k / N;
      const pt = at(tt);
      total += Math.hypot(pt[0] - prevPt[0], pt[1] - prevPt[1]);
      ARC.push({ t: tt, len: total });
      prevPt = pt;
    }
    for (const e of ARC) e.len /= total || 1;
  })();
  function atArc(d) {
    d = Math.max(0, Math.min(1, d));
    let lo = 0, hi = ARC.length - 1;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (ARC[mid].len < d) lo = mid + 1; else hi = mid;
    }
    const b = ARC[lo], a = ARC[Math.max(0, lo - 1)];
    const w = b.len === a.len ? 0 : (d - a.len) / (b.len - a.len);
    return at(a.t + (b.t - a.t) * w);
  }

  let soundMuted = true;
  const VOL = 0.85;

  let actx = null, master = null, delay = null, delayFb = null, sfxOut = null, reverb = null, reverbGain = null;
  let sfxPitch = 1;
  let sfxLevel = 1;
  let noiseBuf = null;

  function ensureAudio() {
    if (actx) { if (actx.state === "suspended") actx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    actx = new AC();

    master = actx.createGain();
    master.gain.value = soundMuted ? 0 : VOL;
    const comp = actx.createDynamicsCompressor();
    master.connect(comp);
    comp.connect(actx.destination);
    sfxOut = master;

    delay = actx.createDelay(1.0);
    delay.delayTime.value = 0.375;   // dotted eighth echo
    delayFb = actx.createGain();
    delayFb.gain.value = 0.3;
    delay.connect(delayFb); delayFb.connect(delay);
    delay.connect(master);

    reverb = actx.createConvolver();
    reverb.buffer = makeImpulse(2.4, 2.6);
    reverbGain = actx.createGain();
    reverbGain.gain.value = 0.8;
    reverb.connect(reverbGain); reverbGain.connect(master);

    noiseBuf = actx.createBuffer(1, actx.sampleRate, actx.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }

  const mtof = (m) => 440 * Math.pow(2, (m - 69) / 12);

  function noise(time, dur, { hp, bp, gain }) {
    const src = actx.createBufferSource(); src.buffer = noiseBuf;
    const filt = actx.createBiquadFilter();
    if (bp) { filt.type = "bandpass"; filt.frequency.value = bp; filt.Q.value = 1.2; }
    else { filt.type = "highpass"; filt.frequency.value = hp || 1000; }
    const g = actx.createGain();
    src.connect(filt); filt.connect(g); g.connect(sfxOut);
    g.gain.setValueAtTime(gain || 0.5, time);
    g.gain.exponentialRampToValueAtTime(0.001, time + dur);
    src.start(time); src.stop(time + dur + 0.02);
  }

  function slide(t, f0, f1, dur, type, gain) {
    const o = actx.createOscillator(), g = actx.createGain();
    o.type = type; o.connect(g); g.connect(sfxOut);
    o.frequency.setValueAtTime(f0 * sfxPitch, t);
    o.frequency.exponentialRampToValueAtTime(f1 * sfxPitch, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(gain, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.start(t); o.stop(t + dur + 0.03);
  }

  const SFX = {
    rise(t) { slide(t, 180, 620, 0.18, "triangle", 0.3); },
    step(t) {
      const o = actx.createOscillator(), g = actx.createGain();
      const lp = actx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 900;
      o.type = "triangle"; o.connect(lp); lp.connect(g); g.connect(sfxOut);
      const f = 150 * sfxPitch;
      o.frequency.setValueAtTime(f, t);
      o.frequency.exponentialRampToValueAtTime(f * 0.7, t + 0.07);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.028, t + 0.005);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.09);
      o.start(t); o.stop(t + 0.12);
    },
  };

  const MELODY = [0, 2, 4, 7, 9, 12];

  function playSFXAt(name, note) {
    if (!actx || soundMuted || !SFX[name]) return;
    sfxPitch = Math.pow(2, note / 12);
    SFX[name](actx.currentTime + 0.01);
    sfxPitch = 1;
  }

  function playCharStep(ch) {
    if (!actx || soundMuted) return;
    sfxPitch = Math.pow(2, (ch.note - 12) / 12);
    SFX.step(actx.currentTime + 0.005);
    sfxPitch = 1;
  }

  function makeImpulse(dur, decay) {
    const rate = actx.sampleRate, len = (rate * dur) | 0;
    const buf = actx.createBuffer(2, len, rate);
    for (let c = 0; c < 2; c++) {
      const ch = buf.getChannelData(c);
      for (let i = 0; i < len; i++) ch[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decay);
    }
    return buf;
  }

  // one synth note: layered oscillators, adsr, optional filter and sends
  function voice(midi, t, dur, opt) {
    opt = opt || {};
    const freq = mtof(midi);
    const vca = actx.createGain();
    const pan = actx.createStereoPanner(); pan.pan.value = opt.pan || 0;
    vca.connect(pan);
    const dry = actx.createGain(); dry.gain.value = opt.dry == null ? 1 : opt.dry;
    pan.connect(dry); dry.connect(sfxOut);
    if (opt.reverb && reverb) { const s = actx.createGain(); s.gain.value = opt.reverb; pan.connect(s); s.connect(reverb); }
    if (opt.send && delay) { const s = actx.createGain(); s.gain.value = opt.send; pan.connect(s); s.connect(delay); }
    let dest = vca, filt;
    if (opt.cutoff) { filt = actx.createBiquadFilter(); filt.type = "lowpass"; filt.frequency.value = opt.cutoff; if (opt.q) filt.Q.value = opt.q; filt.connect(vca); dest = filt; }
    const oscs = [];
    const types = opt.types || ["triangle"];
    const det = opt.detune || [0];
    const vg = 1 / (types.length * det.length);
    for (const ty of types) for (const dt of det) {
      const o = actx.createOscillator(); o.type = ty; o.frequency.value = freq; o.detune.value = dt;
      const og = actx.createGain(); og.gain.value = vg; o.connect(og); og.connect(dest); oscs.push(o);
    }
    if (opt.sub) { const o = actx.createOscillator(); o.type = "sine"; o.frequency.value = freq / 2; const og = actx.createGain(); og.gain.value = opt.sub; o.connect(og); og.connect(dest); oscs.push(o); }
    for (const p of (opt.partials || [])) { const o = actx.createOscillator(); o.type = p.type || "sine"; o.frequency.value = freq * p.ratio; const og = actx.createGain(); og.gain.value = p.gain; o.connect(og); og.connect(dest); oscs.push(o); }
    const a = opt.attack || 0.008, d = opt.decay || 0.1, s = opt.sustain == null ? 0.7 : opt.sustain, r = opt.release || 0.3, peak = (opt.gain || 0.3) * sfxLevel;
    const g = vca.gain, end = t + dur;
    g.setValueAtTime(0.0001, t);
    g.linearRampToValueAtTime(peak, t + a);
    g.linearRampToValueAtTime(Math.max(0.0001, peak * s), t + a + d);
    g.setValueAtTime(Math.max(0.0001, peak * s), end);
    g.exponentialRampToValueAtTime(0.0001, end + r);
    for (const o of oscs) { o.start(t); o.stop(end + r + 0.05); }
  }

  // the chord loop every sound borrows from
  const PROG = [
    { name: "Cmaj9", notes: [60, 64, 67, 71, 74] },
    { name: "Gadd9", notes: [55, 59, 62, 69] },
    { name: "Am9", notes: [57, 60, 64, 67, 71] },
    { name: "Fmaj9", notes: [53, 57, 60, 64, 67] },
  ];
  // detune spread in cents for fat saws
  const SUPERSAW = [-24, -14, -6, 6, 14, 24];

  // one timbre per character
  const CHARVOICE = [
    { roll: 0.05, dur: 0.8, opt: { types: ["triangle"], detune: [-5, 5], cutoff: 2200, attack: 0.01, decay: 0.25, sustain: 0.4, release: 0.5, gain: 0.15, reverb: 0.28, send: 0.16 } },        // warm
    { roll: 0.045, dur: 0.75, opt: { types: ["sawtooth"], detune: SUPERSAW, cutoff: 2600, attack: 0.015, decay: 0.25, sustain: 0.4, release: 0.5, gain: 0.085, reverb: 0.3, send: 0.2 } },     // supersaw
    { roll: 0.06, dur: 0.95, opt: { types: ["sine"], partials: [{ ratio: 2.01, gain: 0.35 }, { ratio: 3.0, gain: 0.12 }], attack: 0.005, decay: 0.3, sustain: 0.15, release: 0.7, gain: 0.16, reverb: 0.4, send: 0.18 } }, // bell
    { roll: 0.04, dur: 0.7, opt: { types: ["square"], cutoff: 1700, attack: 0.01, decay: 0.2, sustain: 0.45, release: 0.4, gain: 0.065, reverb: 0.25, send: 0.16 } },                         // reedy
    { roll: 0.055, dur: 0.9, opt: { types: ["sine", "triangle"], detune: [-3, 3], cutoff: 2400, attack: 0.02, decay: 0.3, sustain: 0.4, release: 0.55, gain: 0.12, reverb: 0.35, send: 0.16 } }, // soft
  ];
  function currentChord() { const n = PROG.length; return PROG[((chordIdx % n) + n) % n]; }
  function pickTone(c, note, oct) { const n = c.notes.length; return c.notes[((note % n) + n) % n] + (oct || 0); }

  function drumKick(t, g) {
    const o = actx.createOscillator(), gg = actx.createGain();
    o.type = "sine"; o.connect(gg); gg.connect(sfxOut);
    o.frequency.setValueAtTime(140, t); o.frequency.exponentialRampToValueAtTime(48, t + 0.1);
    gg.gain.setValueAtTime((g || 0.3) * sfxLevel, t); gg.gain.exponentialRampToValueAtTime(0.001, t + 0.18);
    o.start(t); o.stop(t + 0.2);
  }
  function softHat(t, g) { noise(t, 0.03, { hp: 9000, gain: g || 0.028 }); }
  // clap with a reverb tail, our snare
  function clap(t, g) {
    const src = actx.createBufferSource(); src.buffer = noiseBuf;
    const f = actx.createBiquadFilter(); f.type = "bandpass"; f.frequency.value = 1800; f.Q.value = 0.7;
    const g1 = actx.createGain();
    src.connect(f); f.connect(g1); g1.connect(sfxOut);
    if (reverb) { const s = actx.createGain(); s.gain.value = 0.6; g1.connect(s); s.connect(reverb); }
    g1.gain.setValueAtTime((g || 0.12) * sfxLevel, t); g1.gain.exponentialRampToValueAtTime(0.001, t + 0.12);
    src.start(t); src.stop(t + 0.16);
  }

  // just a beat, no notes. all melody comes from the characters
  function playGroove(c, t, barLen) {
    const beat = barLen / 2;
    const eighth = beat / 2;
    drumKick(t, 0.22);
    drumKick(t + beat + eighth, 0.12);      // off-beat kick for the lope
    clap(t + beat, 0.1);
    softHat(t + eighth, 0.025);
    softHat(t + beat + eighth, 0.025);
  }

  let lastDownbeat = -1, lastChordUnit = -1, chordIdx = 0;
  function playPulse(db) {
    if (!actx || soundMuted) return;
    const t = actx.currentTime + 0.02;
    const barLen = (BEAT * 4) / 1000;
    // chord moves every ~2s but stays silent, hits borrow from it
    const unit = Math.floor(db / 2);
    if (unit !== lastChordUnit) { lastChordUnit = unit; chordIdx = unit; }
    playGroove(currentChord(), t, barLen);
  }

  // a character hits the logo: an arpeggio capped by a wandering top note
  let leadPos = 5, leadDir = 1;
  function playBoink(note, strength) {
    if (!actx || soundMuted) return;
    const str = strength || 0;
    const t = actx.currentTime + 0.01;
    drumKick(t, 0.2);
    const c = currentChord();
    const scale = c.notes.map((n) => n + 12).concat(c.notes.map((n) => n + 24));
    // random walk so the line never repeats but stays in the chord
    if (Math.random() < 0.22) leadDir = -leadDir;
    if (Math.random() >= 0.12) leadPos += leadDir * (Math.random() < 0.75 ? 1 : 2);
    if (leadPos >= scale.length) { leadPos = scale.length - 2; leadDir = -1; }
    if (leadPos < 0) { leadPos = 1; leadDir = 1; }
    const top = scale[leadPos];
    const tones = c.notes.map((n) => n + 12).filter((n) => n < top);
    const roll = (tones.length ? tones : c.notes.map((n) => n + 12)).concat([top]);
    roll.forEach((n, i) => {
      const isTop = i === roll.length - 1;
      voice(n, t + i * 0.024, isTop ? 0.9 : 0.4, {
        types: isTop ? ["sawtooth", "triangle"] : ["triangle"], detune: isTop ? SUPERSAW : [0],
        cutoff: 3800, attack: 0.003, decay: isTop ? 0.26 : 0.1, sustain: isTop ? 0.18 : 0.05,
        release: isTop ? 0.9 : 0.3, gain: (isTop ? 0.15 : 0.07) + 0.03 * str, reverb: 0.5, send: 0.3, pan: (i % 2 ? 0.25 : -0.25),
      });
    });
    // sparkle run, longer when hits come fast
    const spk = 3 + Math.round(str * 4);
    for (let i = 0; i < spk; i++) voice(scale[(i * 2) % scale.length] + 12, t + 0.05 + i * 0.033, 0.5, { types: ["sine"], attack: 0.002, decay: 0.18, sustain: 0.04, release: 0.6, gain: 0.03 + 0.025 * str, reverb: 0.6, send: 0.28, pan: (i % 2 ? 0.4 : -0.4) });
  }

  // soft pluck when a character emerges or gets back on the path
  function playEmerge(note) {
    if (!actx || soundMuted) return;
    const t = actx.currentTime + 0.01;
    voice(pickTone(currentChord(), note, 12), t, 0.5, { types: ["triangle"], detune: [-4, 4], cutoff: 2200, attack: 0.005, decay: 0.18, sustain: 0.08, release: 0.5, gain: 0.12, reverb: 0.35, send: 0.2 });
  }
  // tap a character: it rings a chord in its own voice
  function playRiff(ch) {
    if (!actx || soundMuted) return;
    const t = actx.currentTime + 0.01;
    const c = currentChord();
    const prof = CHARVOICE[ch.voiceId % CHARVOICE.length];
    const oct = ch.oct || 0;
    // position picks the note, left low to right high, snapped to the chord
    const nx = ch.curPos ? Math.max(0, Math.min(1, ch.curPos[0])) : 0.5;
    const ext = c.notes.concat(c.notes.map((n) => n + 12));
    const lead = ext[Math.round(nx * (ext.length - 1))] + oct + 12;
    // soft chord underneath, picked note on top
    c.notes.slice(0, 3).forEach((n, i) => voice(n + oct, t + i * prof.roll, prof.dur * 0.8, Object.assign({}, prof.opt, { gain: prof.opt.gain * 0.5, pan: (i - 1) * 0.22 })));
    voice(lead, t + 0.03, prof.dur, Object.assign({}, prof.opt, { gain: prof.opt.gain * 1.2, pan: 0.05 }));
  }

  const CROWD = window.PARADE_CROWD;
  const BALLOONS = window.PARADE_BALLOONS;
  const EMERGE_GAP = CROWD ? CROWD.gap : 6000;
  const SPEED = CROWD ? CROWD.speed : 0.00006;
  const SPRITES = [];
  for (const [g, n] of [["CI", 13], ["MULTI", 5], ["SQ", 9], ["TR", 10]])
    for (let k = 1; k <= n; k++) SPRITES.push(`CH_${g}_${String(k).padStart(2, "0")}.webp`);
  for (let k = SPRITES.length - 1; k > 0; k--) { const j = (Math.random() * (k + 1)) | 0; const t = SPRITES[k]; SPRITES[k] = SPRITES[j]; SPRITES[j] = t; }
  const POOL = SPRITES.length * 2;   // reuse sprites so there's always a crowd
  const BEAT = 250;
  const characters = [];
  for (let i = 0; i < POOL; i++) {
    const el = document.createElement("img");
    el.className = "character";
    el.src = ART + SPRITES[i % SPRITES.length];
    el.draggable = false;
    el.alt = "";
    el.style.visibility = "hidden";
    stage.appendChild(el);
    const cad = [2, 2, 4, 2, 2, 8, 2, 4][i % 8];
    const ch = { el, i, state: "waiting", pos: 0, cadence: cad, phaseOff: i % cad, note: MELODY[i % MELODY.length], voiceId: i % 5, oct: [0, 12, 0, -12, 12, 0][i % 6], face: 1, prevFace: 1, turnStart: -1e9, corr: 1, offY: (Math.random() - 0.5) * 0.028, poofStart: 0, reactStart: -1e9, reactType: "spin", curPos: null };
    const setCorr = () => { if (el.naturalWidth) ch.corr = el.naturalWidth / 218; };
    el.addEventListener("load", setCorr); setCorr();
    characters.push(ch);
  }
  let nextEmerge = performance.now() + 400;

  let releaseIdx = 0;
  let zSeq = 0;
  function releaseOne() {
    for (let k = 0; k < characters.length; k++) {
      const w = characters[(releaseIdx + k) % characters.length];
      if (w.state !== "waiting") continue;
      releaseIdx = (releaseIdx + k + 1) % characters.length;
      w.state = "marching";
      w.pos = 0;
      w.zSeq = -(++zSeq) * 10 + Math.floor(Math.random() * 16);
      const [nx, ny] = atArc(0);
      place(w.el, nx, ny, sizeAt(ny) * 0.8 * w.corr, 0, w.zSeq, 0);
      w.el.style.visibility = "visible";
      playEmerge(w.note);
      return true;
    }
    return false;
  }

  const caveBtn = document.createElement("div");
  const cavePt = atArc(0);
  caveBtn.style.cssText = "position:absolute;width:13%;height:15%;transform:translate(-50%,-50%);border-radius:50%;cursor:pointer;pointer-events:auto";
  caveBtn.style.left = cavePt[0] * 100 + "%";
  caveBtn.style.top = cavePt[1] * 100 + "%";
  stage.appendChild(caveBtn);
  // auto-release until they click the cave twice, then it's up to them
  let caveClicks = 0;
  const AUTO_FEED_UNTIL = 2;
  caveBtn.addEventListener("click", () => { caveClicks++; releaseOne(); });

  const logoEl = document.getElementById("logo");
  const worldEl = document.getElementById("world");

  stage.style.pointerEvents = "auto";
  let drag = null;
  function stageToN(cx, cy) {
    const wr = worldEl.getBoundingClientRect();
    if (!wr.width) return null;
    return [(cx - wr.left) / wr.width, (cy - wr.top) / wr.height];
  }
  function grabNearest(mx, my) {
    let best = null, bd = 0.08 * 0.08;
    for (const ch of characters) {
      if ((ch.state === "marching" || ch.state === "returning") && ch.curPos) {
        const d = (ch.curPos[0] - mx) * (ch.curPos[0] - mx) + (ch.curPos[1] - my) * (ch.curPos[1] - my);
        if (d < bd) { bd = d; best = ch; }
      }
    }
    return best;
  }
  const FRONT_X = window.PARADE_FRONT_X;
  let frontStage = null, frontFrom = 0, frontTo = 0;
  if (FRONT_X && worldEl) {
    frontStage = document.createElement("div");
    frontStage.className = "parade-stage parade-front";
    worldEl.appendChild(frontStage);
    const firstPast = (x) => { for (let p = 0; p <= 1; p += 0.001) if (atArc(p)[0] > x) return p; return 1; };
    frontFrom = firstPast(FRONT_X[0]);
    frontTo = firstPast(FRONT_X[1]);
  }
  function giveBalloon(ch) {
    const b = document.createElement("div");
    b.className = "balloon";
    b.innerHTML = `<img src="${BALLOONS[(ch.i / 3) % BALLOONS.length | 0]}" alt="" /><svg viewBox="0 0 100 150"><path d="M50 0 C 72 45, 30 90, 50 150" fill="none" stroke="#fdf6e9" stroke-width="6" stroke-linecap="round"/></svg>`;
    ch.balloon = b;
  }
  function holdBalloon(ch, nx, ny, size, now) {
    if (!BALLOONS || ch.i % 3) return;
    if (!ch.balloon) giveBalloon(ch);
    const b = ch.balloon;
    if (b.parentNode !== ch.el.parentNode) ch.el.parentNode.appendChild(b);
    const wide = size * ch.corr;
    const tall = ch.el.naturalWidth ? (wide * ch.el.naturalHeight) / ch.el.naturalWidth : wide;
    b.style.width = size * 0.42 * 100 + "%";
    b.style.left = (nx - ch.face * wide * 0.24) * 100 + "%";
    b.style.top = (ny - tall * 0.34) * 100 + "%";
    b.style.zIndex = String(ch.zSeq - 1);
    b.style.transform = `translate(-50%, -100%) rotate(${Math.sin(now * 0.0016 + ch.i) * 7}deg)`;
  }
  function dropBalloon(ch) {
    const b = ch.balloon;
    if (!b) return;
    ch.balloon = null;
    b.classList.add("away");
    b.getBoundingClientRect();
    b.style.top = "-5%";
    b.style.transform = "translate(60%, -100%) rotate(12deg)";
    setTimeout(() => b.remove(), 5200);
  }
  function pickLayer(ch) {
    if (!frontStage) return;
    let front;
    if (ch.state === "dragging" || ch.state === "flung" || ch.state === "returning") front = true;
    else if (ch.state === "marching") front = ch.pos >= frontFrom && ch.pos < frontTo;
    else return;
    const want = front ? frontStage : stage;
    if (ch.el.parentNode !== want) want.appendChild(ch.el);
  }

  function onStageDown(e) {
    if (e.target === caveBtn) return;
    if (drag) return;   // already dragging one, ignore new grabs
    const n = stageToN(e.clientX, e.clientY);
    if (!n) return;
    const ch = grabNearest(n[0], n[1]);
    if (!ch) return;
    e.preventDefault();
    drag = { ch, startX: e.clientX, startY: e.clientY };
  }
  stage.addEventListener("pointerdown", onStageDown);
  if (frontStage) frontStage.addEventListener("pointerdown", onStageDown);
  window.addEventListener("pointermove", (e) => {
    if (!drag) return;
    const n = stageToN(e.clientX, e.clientY);
    if (!n) return;
    const ch = drag.ch;
    const moved = Math.hypot(e.clientX - drag.startX, e.clientY - drag.startY);
    if (moved > 6 && (ch.state === "marching" || ch.state === "returning")) { ch.state = "dragging"; playSFXAt("rise", ch.note); }
    if (ch.state === "dragging") {
      if (ch.dragPos) { ch.vx = n[0] - ch.dragPos[0]; ch.vy = n[1] - ch.dragPos[1]; }
      ch.dragPos = n;
    }
  });
  function sendReturning(ch) {
    const dp = (ch.dragPos || ch.curPos || [0.2, 0.5]).slice();
    ch.state = "returning";
    ch.returnFrom = dp;
    ch.returnT = nearestPathT(dp[0], dp[1]);
    ch.returnStart = performance.now();
    ch.dragPos = null; ch.vx = 0; ch.vy = 0;
  }
  function endDrag() {
    if (!drag) return;
    const ch = drag.ch;
    if (ch.state === "dragging") sendReturning(ch);
    else if (ch.state === "marching") { kickReaction(ch); ch.dragPos = null; ch.vx = 0; ch.vy = 0; }
    drag = null;
  }
  // cancel must end a drag too, or the character never recycles
  window.addEventListener("pointerup", endDrag);
  window.addEventListener("pointercancel", endDrag);

  const LOGO_SRC = logoEl ? logoEl.getAttribute("src") : "";
  const LOGO_WOW = (logoEl && logoEl.dataset.wow) || "images/2027/logo/logo-wow.png";
  const HAND_Y = logoEl && logoEl.dataset.handY ? Number(logoEl.dataset.handY) : null;
  const wowPreload = new Image();
  wowPreload.src = LOGO_WOW;
  const FACES = logoEl && logoEl.dataset.faces ? logoEl.dataset.faces.split(",") : [];
  window.addEventListener("load", () => FACES.forEach((src) => { new Image().src = src; }));
  const FACE_DUR = 900;
  let faceIdx = -1;
  let logoShown = LOGO_SRC;
  let logoBoinkAt = -9999;
  let logoBoinkStrength = 0;
  let logoHue = 130;
  let logoHueIdx = 0;
  const LOGO_HUES = [60, 110, 85, 130, 45];
  function boinkLogo() { logoBoinkAt = performance.now(); logoHue = LOGO_HUES[logoHueIdx % LOGO_HUES.length]; logoHueIdx++; faceIdx++; }
  function handPos() {
    if (!logoEl || !worldEl) return [0.5, 0.1];
    const lr = logoEl.getBoundingClientRect();
    const wr = worldEl.getBoundingClientRect();
    if (!wr.width || !wr.height) return [0.5, 0.1];
    const hx = lr.left + lr.width / 2;
    const hy = lr.top + lr.height * (HAND_Y ?? 0.42);
    return [(hx - wr.left) / wr.width, (hy - wr.top) / wr.height];
  }

  const topLayer = document.createElement("div");
  topLayer.style.cssText = "position:fixed;inset:0;z-index:3;pointer-events:none;overflow:visible";
  document.body.appendChild(topLayer);
  function handPx() {
    if (!logoEl) return [window.innerWidth / 2, 80];
    const lr = logoEl.getBoundingClientRect();
    return [lr.left + lr.width / 2, lr.top + lr.height * (HAND_Y ?? 0.52)];
  }
  function toPx(nx, ny) {
    const wr = worldEl.getBoundingClientRect();
    return [wr.left + nx * wr.width, wr.top + ny * wr.height];
  }
  function placePx(el, x, y, sizeFrac, pop, z, spin) {
    const wr = worldEl.getBoundingClientRect();
    el.style.left = x + "px";
    el.style.top = y + "px";
    el.style.width = sizeFrac * wr.width + "px";
    el.style.transform = `translate(-50%, -88%) rotate(${spin || 0}deg) scale(${1 + pop})`;
    el.style.zIndex = String(z);
  }

  const CONFETTI = ["#f6a5c0", "#9fd0f0", "#f5d24e", "#c3a6e6", "#f4a97f", "#e86a7c", "#8fd0c4", "#6a7de0", "#f28d3c"];
  function spawnConfetti(x, y, count) {
    const rr = () => 25 + Math.random() * 55 + "%";
    for (let i = 0; i < count; i++) {
      const p = document.createElement("div");
      p.className = "confetti";
      const ang = Math.random() * Math.PI * 2;
      const dist = 40 + Math.random() * 100;
      const sz = 9 + Math.random() * 11;
      p.style.left = x + "px";
      p.style.top = y + "px";
      p.style.width = sz + "px";
      p.style.height = sz * (0.65 + Math.random() * 0.7) + "px";
      p.style.background = CONFETTI[(Math.random() * CONFETTI.length) | 0];
      p.style.borderRadius = `${rr()} ${rr()} ${rr()} ${rr()} / ${rr()} ${rr()} ${rr()} ${rr()}`;
      p.style.setProperty("--dx", Math.cos(ang) * dist + "px");
      p.style.setProperty("--dy", Math.sin(ang) * dist * 0.5 + 70 + Math.random() * 90 + "px");
      p.style.setProperty("--rot", Math.random() * 700 - 350 + "deg");
      p.style.setProperty("--dur", 0.7 + Math.random() * 0.7 + "s");
      topLayer.appendChild(p);
      p.addEventListener("animationend", () => p.remove());
    }
  }

  const STARS = window.PARADE_STARS;
  const CALM = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let nextSparkle = performance.now() + 800;
  function spawnCaveSparkle() {
    const cave = atArc(0);
    const s = document.createElement(STARS ? "img" : "div");
    s.className = STARS ? "cave-sparkle cave-star" : "cave-sparkle";
    if (STARS) { s.src = STARS[(Math.random() * STARS.length) | 0]; s.alt = ""; }
    const sz = STARS ? worldEl.offsetWidth * (0.01 + Math.random() * 0.012) : 3 + Math.random() * 6;
    const tints = ["#f5e04a", "#f7d93a", "#f2e676", "#ecd22e"];
    if (!STARS) {
      s.style.background = tints[(Math.random() * tints.length) | 0];
      s.style.opacity = 0.45 + Math.random() * 0.5;
    }
    s.style.left = (cave[0] + (Math.random() * 0.05 - 0.035)) * 100 + "%";
    s.style.top = (cave[1] - 0.022 + (Math.random() - 0.5) * 0.012) * 100 + "%";
    s.style.width = sz + "px";
    s.style.height = STARS ? "auto" : sz + "px";
    const swayDir = Math.random() < 0.5 ? 1 : -1;
    s.style.setProperty("--rise", (32 + Math.random() * 45) * (STARS ? 2 : 1) + "px");
    s.style.setProperty("--sway", swayDir * (22 + Math.random() * 26) + "px");
    s.style.setProperty("--drift", -swayDir * (6 + Math.random() * 14) + "px");
    s.style.setProperty("--dur", 2.2 + Math.random() * 1.6 + "s");
    (frontStage || stage).appendChild(s);
    s.addEventListener("animationend", () => s.remove());
  }

  function spawnFootstep(nx, ny, layer) {
    const f = document.createElement("div");
    f.className = "footstep";
    const sz = 10 + Math.random() * 7;
    f.style.left = (nx + (Math.random() - 0.5) * 0.008) * 100 + "%";
    f.style.top = ny * 100 + "%";
    f.style.width = sz + "px";
    f.style.height = sz * 0.5 + "px";
    f.style.setProperty("--fdrift", (Math.random() - 0.5) * 16 + "px");
    f.style.setProperty("--fdur", 0.34 + Math.random() * 0.2 + "s");
    (layer || stage).appendChild(f);
    f.addEventListener("animationend", () => f.remove());
  }

  let boinks = [];
  let celebrateUntil = 0;
  function onBoink(now, x, y, note) {
    boinks.push(now);
    boinks = boinks.filter((t) => now - t < 2500);
    const recent = boinks.filter((t) => now - t < 1000).length;
    const strength = Math.min(1, (recent - 1) / 7);
    logoBoinkStrength = strength;
    boinkLogo();
    playBoink(note, strength);
    spawnConfetti(x, y, 8 + recent * 4);
    if (recent >= 3 && now > celebrateUntil) {
      celebrateUntil = now + 2600;
      spawnConfetti(x, y, 45);
    }
  }


  const SPK = '<path d="M3.5 9.5 H7 L12 5.3 V18.7 L7 14.5 H3.5 Z" fill="currentColor" stroke-linejoin="round"/>';
  const ICON_ON = '<svg viewBox="0 0 24 24" width="27" height="27" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">' + SPK + '<path d="M15.5 9.3 a4 4 0 0 1 0 5.4"/><path d="M18.2 7 a7.5 7.5 0 0 1 0 10"/></svg>';
  const ICON_OFF = '<svg viewBox="0 0 24 24" width="27" height="27" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">' + SPK + '<path d="M16 9.2 L21 14.8 M21 9.2 L16 14.8"/></svg>';
  const muteBtn = document.createElement("button");
  muteBtn.className = "sound-toggle muted";
  muteBtn.setAttribute("aria-label", "Toggle sound");
  muteBtn.innerHTML = ICON_OFF;
  document.body.appendChild(muteBtn);
  muteBtn.addEventListener("click", () => {
    ensureAudio();
    if (actx.state === "suspended") actx.resume();
    soundMuted = !soundMuted;
    master.gain.setTargetAtTime(soundMuted ? 0 : VOL, actx.currentTime, 0.02);
    muteBtn.classList.toggle("muted", soundMuted);
    muteBtn.innerHTML = soundMuted ? ICON_OFF : ICON_ON;
  });

  function place(el, nx, ny, sizeFrac, pop, z, spin, sx, sy) {
    el.style.left = nx * 100 + "%";
    el.style.top = ny * 100 + "%";
    el.style.width = sizeFrac * 100 + "%";
    el.style.transform = `translate(-50%, -88%) rotate(${spin || 0}deg) scale(${(sx || 1) * (1 + pop)}, ${(sy || 1) * (1 + pop)})`;
    el.style.zIndex = String(z);
  }

  const REACTIONS = ["spin", "backflip"];
  const REACT_DUR = 560;
  function reactState(ch, now) {
    const t = (now - ch.reactStart) / REACT_DUR;
    if (t < 0 || t > 1) return null;
    switch (ch.reactType) {
      case "backflip": { const e = Math.sin(Math.PI * t); return { rot: t * 360, sx: 1 - 0.07 * e, sy: 1 + 0.09 * e, lift: Math.sin(Math.PI * t) * 0.05 }; }
      case "hop": return { rot: 0, sx: 1, sy: 1, lift: Math.sin(Math.PI * t) * 0.05 };
      case "squish": { const k = Math.sin(Math.PI * t); return { rot: 0, sx: 1 + 0.4 * k, sy: 1 - 0.4 * k, lift: 0 }; }
      case "wobble": return { rot: Math.sin(t * Math.PI * 5) * 24 * (1 - t), sx: 1, sy: 1, lift: 0 };
      default: { const e = Math.sin(Math.PI * t); return { rot: (1 - Math.pow(1 - t, 3)) * 360, sx: 1 - 0.08 * e, sy: 1 + 0.10 * e, lift: 0 }; }
    }
  }
  function kickReaction(ch) {
    ch.reactStart = performance.now();
    ch.reactType = REACTIONS[(Math.random() * REACTIONS.length) | 0];
    playRiff(ch);
  }
  function nearestPathT(nx, ny) {
    let best = 0, bd = Infinity;
    for (let k = 0; k <= 120; k++) {
      const t = k / 120;
      const q = atArc(t);
      const d = (q[0] - nx) * (q[0] - nx) + (q[1] - ny) * (q[1] - ny);
      if (d < bd) { bd = d; best = t; }
    }
    return best;
  }

  function sizeAt(ny) {
    const MAX = 0.085, MIN = 0.03, SHRINK = 0.45, HORIZON = 0.28;
    if (ny >= SHRINK) return MAX;
    return MIN + (MAX - MIN) * Math.max(0, (ny - HORIZON) / (SHRINK - HORIZON));
  }

  if (CROWD) {
    for (let k = 0; k < CROWD.start; k++) {
      const w = characters[releaseIdx];
      releaseOne();
      w.pos = 0.9 - (k / CROWD.start) * 0.82 + (Math.random() - 0.5) * 0.04;
    }
  }

  const POOF_DUR = 300;
  const JUMP_DUR = 520;

  let prev = performance.now();
  function loop(now) {
    const dt = Math.min(48, now - prev); prev = now;

    if (logoEl) {
      const celebrating = now < celebrateUntil;
      let want = celebrating ? LOGO_WOW : LOGO_SRC;
      if (!celebrating && faceIdx >= 0 && FACES.length && now - logoBoinkAt < FACE_DUR) want = FACES[faceIdx % FACES.length];
      if (want !== logoShown) { logoShown = want; logoEl.src = want; }
      const b = now - logoBoinkAt;
      const str = logoBoinkStrength;
      const pop = b >= 0 && b < 320 ? Math.sin((b / 320) * Math.PI) : 0;
      const s = 1 + pop * (0.12 + 0.3 * str);
      const wobAmp = 7 * (1 + str * 1.7);
      const wob = celebrating ? Math.sin(now * 0.025) * wobAmp : (b >= 0 && b < 420 ? Math.sin(b * 0.055) * wobAmp * (1 - b / 420) : 0);
      logoEl.style.transformOrigin = "center bottom";
      logoEl.style.transform = `rotate(${wob}deg) scale(${s})`;
      logoEl.style.filter = pop > 0.01 ? `hue-rotate(${Math.min(120, pop * logoHue)}deg) saturate(${1 + pop * (0.5 + str * 0.5)})` : "";
    }

    if (caveClicks < AUTO_FEED_UNTIL && now >= nextEmerge) {
      nextEmerge = now + (releaseOne() ? EMERGE_GAP : 400);
    }

    if (now >= nextSparkle) {
      spawnCaveSparkle();
      nextSparkle = now + (STARS && !CALM ? 450 + Math.random() * 600 : 3800 + Math.random() * 4200);
    }

    if (characters.some((c) => c.state === "marching")) {
      const db = Math.floor(now / (BEAT * 4));
      if (db !== lastDownbeat) { lastDownbeat = db; playPulse(db); }
    }

    for (const ch of characters) {
      if (ch.state === "waiting") continue;
      pickLayer(ch);

      if (ch.state === "jump") {
        const p = (now - ch.jumpStart) / JUMP_DUR;
        if (p >= 1) {
          const bh = handPx();
          onBoink(now, bh[0], bh[1], ch.note);
          ch.state = "poof";
          ch.poofStart = now;
          continue;
        }
        const s = atArc(1);
        const [sx, sy] = toPx(s[0], s[1]);
        const [hx, hy] = handPx();
        const e = 1 - Math.pow(1 - p, 2);
        placePx(ch.el, sx + (hx - sx) * e, sy + (hy - sy) * e, sizeAt(s[1]) * (1 + p * 0.5) * ch.corr, 0, 20, p * 360);
        continue;
      }

      if (ch.state === "poof") {
        const p = (now - ch.poofStart) / POOF_DUR;
        if (p >= 1) {
          ch.state = "waiting";
          ch.el.style.visibility = "hidden";
          stage.appendChild(ch.el);
          continue;
        }
        const [hx, hy] = handPx();
        placePx(ch.el, hx, hy, sizeAt(0.4) * 1.5 * (1 - p) * ch.corr, 0, 20);
        continue;
      }

      if (ch.state === "dragging") {
        if (!drag || drag.ch !== ch) { sendReturning(ch); continue; }   // lost its pointer, send it home
        const [dx, dy] = ch.dragPos || [0.2, 0.5];
        place(ch.el, dx, dy, sizeAt(0.6) * 1.1 * ch.corr, 0, 100000, 0);
        holdBalloon(ch, dx, dy, sizeAt(0.6) * 1.1, now);
        ch.el.style.filter = "grayscale(0.82)";
        continue;
      }

      if (ch.state === "flung") {
        ch.flungVy += 0.0013 * (dt / 16);
        let fx = ch.flungPos[0] + ch.flungVx * (dt / 16);
        let fy = ch.flungPos[1] + ch.flungVy * (dt / 16);
        if (fy > 0.9) { fy = 0.9; ch.flungVy *= -0.5; ch.flungVx *= 0.7; }
        if (fx < 0.02) { fx = 0.02; ch.flungVx *= -0.5; }
        if (fx > 0.98) { fx = 0.98; ch.flungVx *= -0.5; }
        ch.flungPos = [fx, fy];
        ch.flungRot += ch.flungVx * 700;
        if (fy >= 0.899 && Math.abs(ch.flungVy) < 0.004 && Math.abs(ch.flungVx) < 0.003) {
          ch.state = "returning";
          ch.returnFrom = [fx, fy];
          ch.returnT = nearestPathT(fx, fy);
          ch.returnStart = now;
          continue;
        }
        place(ch.el, fx, fy, sizeAt(0.6) * ch.corr, 0, 100000, ch.flungRot);
        ch.el.style.filter = "grayscale(0.82)";
        continue;
      }

      if (ch.state === "returning") {
        const rt = (now - ch.returnStart) / 700;
        if (rt >= 1) { ch.state = "marching"; ch.pos = ch.returnT; playEmerge(ch.note); continue; }
        const tgt = atArc(ch.returnT);
        const rx = ch.returnFrom[0] + (tgt[0] - ch.returnFrom[0]) * rt;
        const ry = ch.returnFrom[1] + (tgt[1] - ch.returnFrom[1]) * rt;
        ch.curPos = [rx, ry];
        place(ch.el, rx, ry, sizeAt(ry) * ch.corr, 0, ch.zSeq, 0);
        holdBalloon(ch, rx, ry, sizeAt(ry), now);
        const g = 0.82 * (1 - rt);   // colour returns as it nears the path
        ch.el.style.filter = g > 0.02 ? "grayscale(" + g.toFixed(2) + ")" : "";
        continue;
      }

      ch.pos += SPEED * (1 + ch.pos * 0.4) * dt;
      if (ch.pos >= 1) {
        ch.state = "jump";
        ch.jumpStart = now;
        dropBalloon(ch);
        topLayer.appendChild(ch.el);
        const s0 = atArc(1);
        const p0 = toPx(s0[0], s0[1]);
        placePx(ch.el, p0[0], p0[1], sizeAt(s0[1]) * ch.corr, 0, 20, 0);
        continue;
      }
      const [nx, ny] = atArc(ch.pos);
      ch.curPos = [nx, ny];
      const behind = atArc(Math.max(0, ch.pos - 0.004));
      let nf = ch.face;
      if (nx - behind[0] > 0.0006) nf = 1;
      else if (nx - behind[0] < -0.0006) nf = -1;
      if (nf !== ch.face) { ch.prevFace = ch.face; ch.face = nf; ch.turnStart = now; }
      if (now - ch.reactStart > REACT_DUR && Math.random() < dt * 0.00004) { ch.reactStart = now; ch.reactType = "hop"; }
      const localCycle = (now / BEAT - ch.phaseOff) / ch.cadence;
      const frac = localCycle - Math.floor(localCycle);
      const bounce = Math.sin(frac * Math.PI);
      const hop = -bounce * (0.006 + ch.cadence * 0.0013);
      const land = Math.pow(1 - bounce, 3);
      const grow = Math.min(1, ch.pos / 0.07);
      const stepFloor = Math.floor(localCycle);
      if (grow > 0.9 && ch.lastStepFloor !== undefined && stepFloor !== ch.lastStepFloor) {
        spawnFootstep(nx, ny - sizeAt(ny) * 0.12, ch.el.parentNode);
        playCharStep(ch);
      }
      ch.lastStepFloor = stepFloor;
      const r = reactState(ch, now);
      if (r) {
        const rt = Math.max(0, Math.min(1, (now - ch.reactStart) / REACT_DUR));
        ch.el.style.filter = `drop-shadow(0 5px 7px rgba(0,0,0,0.22)) saturate(${1 + 0.45 * Math.sin(rt * Math.PI)})`;
      } else if (ch.el.style.filter) {
        ch.el.style.filter = "";
      }
      const lift = r ? r.lift : 0;
      const tt = (now - ch.turnStart) / 220;
      const fsc = tt >= 1 ? ch.face : tt < 0.5 ? ch.prevFace * Math.cos(tt * Math.PI) : ch.face * -Math.cos(tt * Math.PI);
      const sx = fsc * (r ? r.sx : 1) * (1 + 0.1 * land);
      const sy = (r ? r.sy : 1) * (1 - 0.13 * land);
      place(ch.el, nx, ny + hop - lift + ch.offY, sizeAt(ny) * (0.80 + 0.20 * grow) * ch.corr, 0, ch.zSeq, r ? r.rot : 0, sx, sy);
      if (grow >= 1) holdBalloon(ch, nx, ny + hop + ch.offY, sizeAt(ny), now);
    }
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
})();
