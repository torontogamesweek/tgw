(function () {
  "use strict";

  const stage = document.getElementById("paradeStage");
  if (!stage) return;

  const PATH = [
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

  const MUTED = true;
  const BPM = 96;
  const SPB = 60 / BPM;
  const SPS = SPB / 4;
  const STEPS = 32;

  let actx = null, master = null, delay = null, delayFb = null;
  let transportStart = 0, nextStepTime = 0, currentStep = 0, schedTimer = null;
  let noiseBuf = null;
  const voices = [];

  function ensureAudio() {
    if (actx) { if (actx.state === "suspended") actx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    actx = new AC();

    master = actx.createGain();
    master.gain.value = MUTED ? 0 : 0.85;
    const comp = actx.createDynamicsCompressor();
    master.connect(comp);
    comp.connect(actx.destination);

    delay = actx.createDelay(1.0);
    delay.delayTime.value = SPB * 0.75;
    delayFb = actx.createGain();
    delayFb.gain.value = 0.3;
    delay.connect(delayFb); delayFb.connect(delay);
    delay.connect(master);

    noiseBuf = actx.createBuffer(1, actx.sampleRate, actx.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;

    transportStart = actx.currentTime + 0.12;
    nextStepTime = transportStart;
    currentStep = 0;
    schedTimer = setInterval(scheduler, 25);
  }

  function scheduler() {
    const lookahead = 0.13;
    while (nextStepTime < actx.currentTime + lookahead) {
      for (const v of voices) {
        const ev = v.pattern[currentStep];
        if (ev) { v.lastHit = nextStepTime; v.trigger(ev, nextStepTime); }
      }
      nextStepTime += SPS;
      currentStep = (currentStep + 1) % STEPS;
    }
  }

  const mtof = (m) => 440 * Math.pow(2, (m - 69) / 12);
  const SCALE = [0, 3, 5, 7, 10];
  const ROOT = 57;
  function scaleMidi(base, deg) {
    const oct = Math.floor(deg / SCALE.length);
    const idx = ((deg % SCALE.length) + SCALE.length) % SCALE.length;
    return base + oct * 12 + SCALE[idx];
  }

  function pitch(midi, time, dur, opt) {
    opt = opt || {};
    const o = actx.createOscillator();
    o.type = opt.type || "triangle";
    o.frequency.value = mtof(midi);
    let node = o;
    if (opt.cutoff) {
      const lp = actx.createBiquadFilter();
      lp.type = "lowpass"; lp.frequency.value = opt.cutoff;
      o.connect(lp); node = lp;
    }
    const g = actx.createGain();
    node.connect(g); g.connect(master);
    if (opt.send) { const s = actx.createGain(); s.gain.value = opt.send; g.connect(s); s.connect(delay); }
    const peak = opt.gain || 0.3;
    g.gain.setValueAtTime(0.0001, time);
    g.gain.linearRampToValueAtTime(peak, time + (opt.attack || 0.008));
    g.gain.exponentialRampToValueAtTime(0.0001, time + dur);
    o.start(time); o.stop(time + dur + 0.05);
  }

  function noise(time, dur, { hp, bp, gain }) {
    const src = actx.createBufferSource(); src.buffer = noiseBuf;
    const filt = actx.createBiquadFilter();
    if (bp) { filt.type = "bandpass"; filt.frequency.value = bp; filt.Q.value = 1.2; }
    else { filt.type = "highpass"; filt.frequency.value = hp || 1000; }
    const g = actx.createGain();
    src.connect(filt); filt.connect(g); g.connect(master);
    g.gain.setValueAtTime(gain || 0.5, time);
    g.gain.exponentialRampToValueAtTime(0.001, time + dur);
    src.start(time); src.stop(time + dur + 0.02);
  }

  const DRUMS = {
    kick(time) {
      const o = actx.createOscillator(); o.type = "sine";
      const g = actx.createGain(); o.connect(g); g.connect(master);
      o.frequency.setValueAtTime(140, time);
      o.frequency.exponentialRampToValueAtTime(45, time + 0.12);
      g.gain.setValueAtTime(0.9, time);
      g.gain.exponentialRampToValueAtTime(0.001, time + 0.2);
      o.start(time); o.stop(time + 0.22);
    },
    snare(time) { noise(time, 0.16, { hp: 1600, gain: 0.5 }); pitch(scaleMidi(ROOT, 1), time, 0.08, { type: "triangle", gain: 0.12 }); },
    hat(time) { noise(time, 0.04, { hp: 8000, gain: 0.3 }); },
    clap(time) { noise(time, 0.12, { bp: 1500, gain: 0.5 }); },
  };

  function pat(pairs) { const p = new Array(STEPS).fill(null); for (const [s, d] of pairs) p[s % STEPS] = { deg: d }; return p; }
  function drumPat(steps) { const p = new Array(STEPS).fill(null); for (const s of steps) p[s % STEPS] = { hit: 1 }; return p; }

  const seq = (n, every, off) => { const a = []; for (let i = off || 0; i < n; i += every) a.push(i); return a; };

  const CAST = [
    { fam: "bass", file: "CH_CI_01.png", pattern: pat([[0, 0], [8, 0], [16, 3], [24, 0]]),
      trigger: (ev, t) => pitch(scaleMidi(ROOT - 24, ev.deg), t, SPS * 4, { type: "triangle", cutoff: 420, gain: 0.38 }) },
    { fam: "bass", file: "CH_CI_05.png", pattern: pat([[0, 0], [6, 0], [8, 3], [16, 0], [22, 0], [24, 3]]),
      trigger: (ev, t) => pitch(scaleMidi(ROOT - 24, ev.deg), t, SPS * 2.5, { type: "sawtooth", cutoff: 360, gain: 0.3 }) },
    { fam: "bass", file: "CH_CI_09.png", pattern: pat([[0, 0], [10, 3], [16, 0], [26, 3]]),
      trigger: (ev, t) => pitch(scaleMidi(ROOT - 24, ev.deg), t, SPS * 5, { type: "triangle", cutoff: 300, gain: 0.34 }) },

    { fam: "beat", file: "CH_SQ_01.png", drum: "kick", pattern: drumPat([0, 8, 16, 24]),
      trigger: (ev, t) => DRUMS.kick(t) },
    { fam: "beat", file: "CH_SQ_03.png", drum: "snare", pattern: drumPat([8, 24]),
      trigger: (ev, t) => DRUMS.snare(t) },
    { fam: "beat", file: "CH_SQ_05.png", drum: "hat", pattern: drumPat(seq(STEPS, 2)),
      trigger: (ev, t) => DRUMS.hat(t) },
    { fam: "beat", file: "CH_SQ_07.png", drum: "clap", pattern: drumPat([4, 12, 20, 28]),
      trigger: (ev, t) => DRUMS.clap(t) },

    { fam: "melody", file: "CH_TR_01.png", pattern: pat([[0, 4], [4, 5], [8, 6], [12, 5], [20, 4], [24, 2]]),
      trigger: (ev, t) => pitch(scaleMidi(ROOT + 12, ev.deg), t, SPS * 3, { type: "triangle", gain: 0.2, send: 0.25 }) },
    { fam: "melody", file: "CH_TR_04.png", pattern: pat([[2, 7], [6, 6], [10, 4], [18, 5], [22, 7], [26, 9]]),
      trigger: (ev, t) => pitch(scaleMidi(ROOT + 12, ev.deg), t, SPS * 2.5, { type: "square", gain: 0.12, send: 0.3 }) },
    { fam: "melody", file: "CH_TR_07.png", pattern: pat([[0, 9], [8, 7], [16, 6], [24, 4]]),
      trigger: (ev, t) => pitch(scaleMidi(ROOT + 12, ev.deg), t, SPS * 4, { type: "triangle", gain: 0.18, send: 0.35 }) },

    { fam: "fx", file: "CH_MULTI_01.png", pattern: pat([[2, 11], [7, 13], [14, 12], [19, 14], [27, 11]]),
      trigger: (ev, t) => pitch(scaleMidi(ROOT + 24, ev.deg), t, SPS * 1.5, { type: "sine", gain: 0.14, send: 0.5 }) },
    { fam: "fx", file: "CH_MULTI_03.png", pattern: pat([[0, 0], [16, 3]]),
      trigger: (ev, t) => { [0, 2, 4].forEach((d) => pitch(scaleMidi(ROOT + 12, ev.deg + d), t, SPS * 6, { type: "sawtooth", cutoff: 900, gain: 0.08, send: 0.3 })); } },
    { fam: "fx", file: "CH_MULTI_05.png", pattern: pat([[0, 14], [6, 12], [12, 10], [18, 9], [24, 7]]),
      trigger: (ev, t) => pitch(scaleMidi(ROOT + 24, ev.deg), t, SPS * 2, { type: "triangle", gain: 0.1, send: 0.45 }) },
  ];

  const EMERGE_GAP = 2600 * 7;
  const SPEED = 0.00006;
  const POOL = 28;
  const characters = [];
  for (let i = 0; i < POOL; i++) {
    const c = CAST[i % CAST.length];
    const el = document.createElement("img");
    el.className = "character";
    el.src = ART + c.file;
    el.draggable = false;
    el.alt = "";
    el.style.visibility = "hidden";
    stage.appendChild(el);
    const ch = { el, state: "waiting", pos: 0, bobOff: Math.random() * Math.PI * 2, poofStart: 0, spinStart: -1e9 };
    el.addEventListener("click", () => { ch.spinStart = performance.now(); });
    characters.push(ch);
  }
  let nextEmerge = performance.now() + 400;

  function releaseOne() {
    const w = characters.find((c) => c.state === "waiting");
    if (!w) return false;
    w.state = "marching";
    w.pos = 0;
    const [nx, ny] = atArc(0);
    place(w.el, nx, ny, sizeAt(ny) * 0.8, 0, Math.round(ny * 1000), 0);
    w.el.style.visibility = "visible";
    return true;
  }

  const caveBtn = document.createElement("div");
  const cavePt = atArc(0);
  caveBtn.style.cssText = "position:absolute;width:13%;height:15%;transform:translate(-50%,-50%);border-radius:50%;cursor:pointer;pointer-events:auto";
  caveBtn.style.left = cavePt[0] * 100 + "%";
  caveBtn.style.top = cavePt[1] * 100 + "%";
  stage.appendChild(caveBtn);
  caveBtn.addEventListener("click", releaseOne);

  const logoEl = document.getElementById("logo");
  const worldEl = document.getElementById("world");
  let logoBoinkAt = -9999;
  function boinkLogo() { logoBoinkAt = performance.now(); }
  function handPos() {
    if (!logoEl || !worldEl) return [0.5, 0.1];
    const lr = logoEl.getBoundingClientRect();
    const wr = worldEl.getBoundingClientRect();
    if (!wr.width || !wr.height) return [0.5, 0.1];
    const hx = lr.left + lr.width / 2;
    const hy = lr.top + lr.height * 0.42;
    return [(hx - wr.left) / wr.width, (hy - wr.top) / wr.height];
  }

  const topLayer = document.createElement("div");
  topLayer.style.cssText = "position:fixed;inset:0;z-index:3;pointer-events:none;overflow:visible";
  document.body.appendChild(topLayer);
  function handPx() {
    if (!logoEl) return [window.innerWidth / 2, 80];
    const lr = logoEl.getBoundingClientRect();
    return [lr.left + lr.width / 2, lr.top + lr.height * 0.52];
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

  function place(el, nx, ny, sizeFrac, pop, z, spin) {
    el.style.left = nx * 100 + "%";
    el.style.top = ny * 100 + "%";
    el.style.width = sizeFrac * 100 + "%";
    el.style.transform = `translate(-50%, -88%) rotate(${spin || 0}deg) scale(${1 + pop})`;
    el.style.zIndex = String(z);
  }

  const SPIN_DUR = 550;
  function spinAngle(ch, now) {
    const t = (now - ch.spinStart) / SPIN_DUR;
    if (t < 0 || t > 1) return 0;
    return (1 - Math.pow(1 - t, 3)) * 360;
  }

  function sizeAt(ny) {
    const MAX = 0.085, MIN = 0.03, SHRINK = 0.45, HORIZON = 0.28;
    if (ny >= SHRINK) return MAX;
    return MIN + (MAX - MIN) * Math.max(0, (ny - HORIZON) / (SHRINK - HORIZON));
  }

  const POOF_DUR = 300;
  const JUMP_DUR = 520;

  let prev = performance.now();
  function loop(now) {
    const dt = Math.min(48, now - prev); prev = now;
    const beatPhase = now / 650;

    if (logoEl) {
      const b = now - logoBoinkAt;
      const s = b >= 0 && b < 320 ? 1 + Math.sin((b / 320) * Math.PI) * 0.12 : 1;
      logoEl.style.transformOrigin = "center bottom";
      logoEl.style.transform = `scale(${s})`;
    }

    if (now >= nextEmerge) {
      nextEmerge = now + (releaseOne() ? EMERGE_GAP : 400);
    }

    for (const ch of characters) {
      if (ch.state === "waiting") continue;

      if (ch.state === "jump") {
        const p = (now - ch.jumpStart) / JUMP_DUR;
        if (p >= 1) {
          boinkLogo();
          ch.state = "poof";
          ch.poofStart = now;
          continue;
        }
        const s = atArc(1);
        const [sx, sy] = toPx(s[0], s[1]);
        const [hx, hy] = handPx();
        const e = 1 - Math.pow(1 - p, 2);
        placePx(ch.el, sx + (hx - sx) * e, sy + (hy - sy) * e, sizeAt(s[1]) * (1 + p * 0.5), 0, 20, p * 360);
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
        placePx(ch.el, hx, hy, sizeAt(0.4) * 1.5 * (1 - p), 0, 20);
        continue;
      }

      ch.pos += SPEED * dt;
      if (ch.pos >= 1) {
        ch.state = "jump";
        ch.jumpStart = now;
        topLayer.appendChild(ch.el);
        continue;
      }
      const [nx, ny] = atArc(ch.pos);
      const hop = -Math.abs(Math.sin((beatPhase + ch.bobOff) * Math.PI * 2)) * 0.006;
      const grow = Math.min(1, ch.pos / 0.07);
      place(ch.el, nx, ny + hop, sizeAt(ny) * (0.80 + 0.20 * grow), 0, Math.round(ny * 1000), spinAngle(ch, now));
    }
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
})();
