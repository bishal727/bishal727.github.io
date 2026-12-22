// Bishal Lamichhane personal site. Nepal palette (crimson + deep blue), light and dark themes.
// Parts: hero molecule field, rotating tagline, hydration-shell lab, count-up facts, spotlight/tilt cards,
// Gaussian-process agent demo, scale explorer, journey route, clickable toolbox, terminal,
// poster lightbox, scroll progress, reveal-on-scroll, nav highlight. Plain JS, no libraries.
{
  const $ = id => document.getElementById(id);
  const NS = "http://www.w3.org/2000/svg";
  const el = (n, a = {}) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); return e; };
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = matchMedia("(pointer: fine)").matches;
  // colours come from the CSS theme (light or dark); re-read whenever the theme changes
  let ACC, ACC2, SOFT, MUTE, BG, INK, LINE, LINE2, BLUE, GOLD, CARD2, DARK;
  const readPal = () => {
    const cs = getComputedStyle(document.documentElement), v = n => cs.getPropertyValue(n).trim();
    ACC = v("--acc"); ACC2 = v("--acc2"); SOFT = v("--soft"); MUTE = v("--mute"); BG = v("--bg"); INK = v("--ink");
    LINE = v("--line"); LINE2 = v("--line2"); BLUE = v("--blue"); GOLD = v("--gold"); CARD2 = v("--card2");
    DARK = document.documentElement.getAttribute("data-theme") === "dark";
  };
  readPal();
  {
    const btn = $("themeBtn"), meta = document.querySelector('meta[name="theme-color"]');
    const label = () => btn && btn.setAttribute("aria-label", DARK ? "Switch to light mode" : "Switch to dark mode");
    label();
    if (btn) btn.addEventListener("click", () => {
      const next = DARK ? "light" : "dark";
      document.documentElement.setAttribute("data-theme", next);
      try { localStorage.setItem("theme", next); } catch (e) {}
      readPal(); label();
      if (meta) meta.content = BG;
      document.dispatchEvent(new Event("themechange"));
    });
  }
  const yr = $("yr"); if (yr) yr.textContent = new Date().getFullYear();

  // ---------------- hero: colourful water molecules fly across and dodge the cursor ----------------
  {
    const cv = $("field"), hero = $("home");
    if (cv && cv.getContext) {
      const ctx = cv.getContext("2d");
      let W = 0, H = 0, dpr = 1, P = [], mouse = { x: -1e4, y: -1e4 }, vis = true, sprites = [];
      // one pre-rendered water sprite per colour: theme crimson, deep blue and gold O, lighter-tinted H of the same hue
      let HUES = [];
      const mix = (h, w, f) => { const a = parseInt(h.slice(1), 16), b = parseInt(w.slice(1), 16);
        const c = [16, 8, 0].map(k => Math.round(((a >> k) & 255) * (1 - f) + ((b >> k) & 255) * f));
        return `rgb(${c[0]},${c[1]},${c[2]})`; };
      const OC = { length: 5 };
      function sprite(hue) {
        const s = document.createElement("canvas"), R = 64; s.width = s.height = R * 2;
        const g = s.getContext("2d"), ball = (x, y, r, a, b, c) => {
          const gr = g.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r);
          gr.addColorStop(0, a); gr.addColorStop(.5, b); gr.addColorStop(1, c);
          g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, 6.283); g.fill();
        };
        g.shadowColor = DARK ? "rgba(0,0,0,.45)" : "rgba(60,40,20,.25)"; g.shadowBlur = 6; g.shadowOffsetY = 2;   // soft depth, no neon glow
        const ang = 104.5 / 2 * Math.PI / 180, d = 24;          // H–O–H angle 104.5°
        const h0 = mix(hue, "#ffffff", .85), h1 = mix(hue, "#ffffff", .45), h2 = mix(hue, "#0b0f14", .35);
        ball(R - Math.sin(ang) * d, R + Math.cos(ang) * d - 8, 11, h0, h1, h2);
        ball(R + Math.sin(ang) * d, R + Math.cos(ang) * d - 8, 11, h0, h1, h2);
        ball(R, R - 8, 19, mix(hue, "#ffffff", .6), hue, mix(hue, "#0b0f14", .45));
        return s;
      }
      const make = () => {
        const n = Math.round(Math.max(22, Math.min(70, W * H / 15000)));
        P = Array.from({ length: n }, () => {
          const z = Math.random();                              // depth: 0 far, 1 near
          const sp = .25 + z * .9;
          return { x: Math.random() * W, y: Math.random() * H, z, s: .2 + z * .28,
                   vx: sp * (.6 + Math.random() * .4), vy: sp * (Math.random() - .5) * .5, bx: 0, by: 0,
                   a: Math.random() * 6.28, va: (Math.random() - .5) * .03, k: Math.floor(Math.random() * OC.length) };
        }).sort((a, b) => a.z - b.z);
      };
      const size = () => {
        dpr = Math.min(devicePixelRatio || 1, 2);
        W = cv.clientWidth; H = cv.clientHeight; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); make(); if (still) draw();
      };
      function draw() {
        ctx.clearRect(0, 0, W, H);
        for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) {           // faint hydrogen-bond links between near neighbours
          const a = P[i], b = P[j]; if (Math.abs(a.z - b.z) > .25) continue;
          const d2 = (a.x - b.x) ** 2 + (a.y - b.y) ** 2;
          if (d2 < 12000) { ctx.strokeStyle = BLUE; ctx.globalAlpha = (1 - d2 / 12000) * (DARK ? .3 : .22); ctx.lineWidth = 1; ctx.setLineDash([2, 5]); ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); }
        }
        ctx.setLineDash([]); ctx.globalAlpha = 1;
        for (const p of P) {
          const sz = 128 * p.s;
          ctx.globalAlpha = (DARK ? .5 : .55) + p.z * .4;
          ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.a); ctx.drawImage(sprites[p.k], -sz / 2, -sz / 2, sz, sz); ctx.restore();
        }
        ctx.globalAlpha = 1;
      }
      function step() {
        if (vis) {
          for (const p of P) {
            const dx = p.x - mouse.x, dy = p.y - mouse.y, d2 = dx * dx + dy * dy, R2 = 26000;
            if (d2 < R2) { const f = (1 - d2 / R2) * (1.1 + p.z), d = Math.sqrt(d2) || 1; p.bx += dx / d * f; p.by += dy / d * f; p.va += (Math.random() - .5) * .02; }
            p.bx *= .92; p.by *= .92; p.va = Math.max(-.06, Math.min(.06, p.va * .995));
            p.x += p.vx + p.bx; p.y += p.vy + p.by + Math.sin(performance.now() / 900 + p.a) * .15; p.a += p.va;
            if (p.x > W + 50) { p.x = -50; p.y = Math.random() * H; } if (p.x < -60) p.x = W + 50;
            if (p.y < -50) p.y = H + 50; if (p.y > H + 50) p.y = -50;
          }
          draw();
          requestAnimationFrame(step);
        } else looping = false;
      }
      let looping = !still;
      const paint = () => { HUES = [ACC, BLUE, GOLD, ACC, BLUE]; sprites = HUES.map(sprite); if (still) draw(); };
      paint(); document.addEventListener("themechange", paint);
      hero.addEventListener("pointermove", e => { const r = cv.getBoundingClientRect(); mouse = { x: e.clientX - r.left, y: e.clientY - r.top }; });
      hero.addEventListener("pointerleave", () => { mouse = { x: -1e4, y: -1e4 }; });
      hero.addEventListener("pointerdown", e => {                // tap or click: a burst pushes nearby molecules away
        const r = cv.getBoundingClientRect(), mx = e.clientX - r.left, my = e.clientY - r.top;
        for (const p of P) { const dx = p.x - mx, dy = p.y - my, d = Math.hypot(dx, dy) || 1; if (d < 260) { const f = (1 - d / 260) * 14; p.bx += dx / d * f; p.by += dy / d * f; p.va += (Math.random() - .5) * .3; } }
      });
      new ResizeObserver(size).observe(cv);
      new IntersectionObserver(es => {
        vis = es[0].isIntersecting;
        if (vis && !looping && !still) { looping = true; requestAnimationFrame(step); }
      }).observe(hero);
      size();
      if (!still) requestAnimationFrame(step);
    }
  }

  // ---------------- rotating tagline ----------------
  {
    const words = ["simulations of ions in water", "AI agents that learn from failure", "chemical processes, flowsheet to plant"];
    const w = $("rotWord"); let i = 0, n = words[0].length, dir = -1, hold = 40;
    if (w && still) setInterval(() => { i = (i + 1) % words.length; w.textContent = words[i]; }, 4000);
    else if (w) setInterval(() => {
      if (hold > 0) { hold--; return; }
      n += dir;
      if (n <= 0) { dir = 1; i = (i + 1) % words.length; }
      if (n >= words[i].length) { dir = -1; hold = 45; }
      w.textContent = words[i].slice(0, Math.max(n, 0)) || "\u200b";
    }, 45);
  }

  // ---------------- hydration-shell lab ----------------
  {
    const svg = $("shell"), molsG = $("mols"), bulkG = $("bulk");
    const exLabel = $("exLabel"), ring = $("ring"), note = $("shellNote"), shellLabel = $("shellLabel");
    const C = { x: 300, y: 270 };
    const ION = {
      Mg: { n: 6, rs: 150, ri: 56, grad: "url(#gMg)", txt: "#FFFFFF", base: 5.2, Ea: 10.5,
            note: "Mg²⁺ grips six waters so tightly that in real water each stays about a microsecond." },
      Ca: { n: 8, rs: 172, ri: 70, grad: "url(#gCa)", txt: "#3A2A05", base: 1.4, Ea: 2.5,
            note: "Ca²⁺ is bigger and looser: seven or eight waters, swapped in about a nanosecond." },
    };
    let ion = "Mg", T = 298, swaps = 0;

    function water(parent) {
      const g = el("g");
      const h1 = el("circle", { r: 9, fill: "url(#gH)" }), h2 = el("circle", { r: 9, fill: "url(#gH)" });
      const o = el("circle", { r: 17, fill: "url(#gO)" });
      g.append(h1, h2, o); parent.append(g);
      return { g, h1, h2, o, ph: Math.random() * 6.283, z: 0 };
    }
    function place(m, x, y, z, dir, op) {
      const s = 0.72 + 0.28 * (z + 1) / 2, a1 = dir - 0.95, a2 = dir + 0.95;
      m.g.setAttribute("transform", `translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${s.toFixed(3)})`);
      m.h1.setAttribute("cx", (Math.cos(a1) * 19).toFixed(1)); m.h1.setAttribute("cy", (Math.sin(a1) * 19).toFixed(1));
      m.h2.setAttribute("cx", (Math.cos(a2) * 19).toFixed(1)); m.h2.setAttribute("cy", (Math.sin(a2) * 19).toFixed(1));
      m.g.setAttribute("opacity", (op ?? (0.55 + 0.45 * (z + 1) / 2)).toFixed(2));
      m.z = z; m.x = x; m.y = y;
    }
    const mark = (m, on) => { m.o.setAttribute("stroke", on ? ACC : "none"); m.o.setAttribute("stroke-width", on ? 4 : 0); };
    function dirs(n) {
      if (n === 6) return [[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]];
      const out = [], h = 0.5, r = Math.sqrt(1 - h * h);            // square antiprism
      for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2; out.push([r * Math.cos(a), h, r * Math.sin(a)]); }
      for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + Math.PI / 4; out.push([r * Math.cos(a), -h, r * Math.sin(a)]); }
      return out;
    }

    const ionG = el("g");
    ionG.append(el("ellipse", { cx: C.x + 10, cy: C.y + 76, rx: 52, ry: 10, fill: "#000", opacity: 0.25 }));
    const ionC = el("circle", { cx: C.x, cy: C.y });
    const ionE = el("circle", { cx: C.x, cy: C.y, fill: "none", style: "stroke:var(--blue2)", "stroke-opacity": 0.5, "stroke-width": 2 });
    const ionT = el("text", { x: C.x, y: C.y + 10, "text-anchor": "middle", "font-family": "Cambria, Caladea, Times New Roman, Times, serif", "font-size": 30, "font-weight": 700 });
    ionG.append(ionC, ionE, ionT);

    let slots = [], bulk = [], ex = null, nextAt = 0, last = performance.now();
    function build() {
      molsG.textContent = ""; bulkG.textContent = "";
      const I = ION[ion];
      ionC.setAttribute("r", I.ri); ionC.setAttribute("fill", I.grad); ionE.setAttribute("r", I.ri);
      ionT.setAttribute("fill", I.txt); ionT.textContent = ion === "Mg" ? "Mg²⁺" : "Ca²⁺";
      ring.setAttribute("r", I.rs);
      shellLabel.textContent = `first hydration shell: ${I.n} waters`;
      slots = dirs(I.n).map(v => ({ v, m: water(molsG) }));
      bulk = Array.from({ length: 16 }, (_, i) => ({ m: water(bulkG), a: i / 16 * 6.283 + Math.random() * 0.25, r: I.rs + 62 + Math.random() * 38, w: (Math.random() - 0.5) * 0.25 }));
      ex = null; nextAt = 1.2;
    }
    const speed = () => Math.exp(ION[ion].Ea / 0.0019872 * (1 / 298 - 1 / T));   // rough Arrhenius factor vs 298 K
    function caption() {
      const f = speed(), I = ION[ion];
      let s = I.note;
      if (T > 300) s += ` At ${T} K they leave roughly ${f < 10 ? f.toFixed(1) : Math.round(f)}× sooner than at room temperature.`;
      else if (T < 296) s += ` At ${T} K they stay roughly ${(1 / f).toFixed(1)}× longer.`;
      s += " Tap the picture to kick one out.";
      note.textContent = s;
    }
    function startSwap() {
      if (ex) return;
      const si = Math.floor(Math.random() * slots.length);
      let best = 0, bd = 1e9;
      const sm = slots[si].m;
      bulk.forEach((b, i) => { const d = (b.m.x - sm.x) ** 2 + (b.m.y - sm.y) ** 2; if (d < bd) { bd = d; best = i; } });
      ex = { si, bi: best, t: 0, from: { x: bulk[best].m.x, y: bulk[best].m.y } };
      mark(sm, true); mark(bulk[best].m, true);
    }
    function frame(now) {
      const dt = Math.min((now - last) / 1000, 0.05); last = now;
      const I = ION[ion], tt = now / 1000;
      const jig = 2 + (T - 280) / 120 * 5;
      const ry = still ? 0.6 : tt * 0.3, rx = 0.45;
      const cy = Math.cos(ry), sy = Math.sin(ry), cx = Math.cos(rx), sx = Math.sin(rx);
      if (!still) {
        nextAt -= dt * Math.pow(speed(), 0.45);
        if (nextAt <= 0 && !ex) { startSwap(); nextAt = I.base * (0.6 + Math.random() * 0.8); }
      }
      bulk.forEach((b, i) => {
        if (ex && ex.bi === i) return;
        if (!still) b.a += b.w * dt;
        const rr = b.r + Math.sin(tt * 1.3 + b.m.ph) * jig;
        place(b.m, C.x + Math.cos(b.a) * rr, C.y + Math.sin(b.a) * rr * 0.92, -0.2, b.a + Math.sin(tt + b.m.ph), 0.5);
      });
      let lab = null;
      slots.forEach((s, i) => {
        const [x, y, z] = s.v;
        const x1 = x * cy + z * sy, z1 = -x * sy + z * cy, y1 = y * cx - z1 * sx, z2 = y * sx + z1 * cx;
        const wob = still ? 0 : Math.sin(tt * 2.2 + s.m.ph) * jig;
        const px = C.x + x1 * (I.rs + wob), py = C.y + y1 * (I.rs + wob), ang = Math.atan2(y1, x1);
        if (ex && ex.si === i) {
          const p = ex.t, e = p * p * (3 - 2 * p);
          const out = I.rs + 95;
          place(s.m, C.x + x1 * (I.rs + (out - I.rs) * e), C.y + y1 * (I.rs + (out - I.rs) * e), z2, ang, 0.95 - 0.5 * e);
          const b = bulk[ex.bi];
          place(b.m, ex.from.x + (px - ex.from.x) * e, ex.from.y + (py - ex.from.y) * e, z2, ang, 0.42 + 0.55 * e);
          lab = { x: C.x + x1 * (out + 36), y: C.y + y1 * (out + 36) };
          ex.t += dt / 1.5;
          if (ex.t >= 1) {
            const leaver = s.m; s.m = b.m; b.m = leaver;
            mark(s.m, false); mark(b.m, false);
            molsG.append(s.m.g); bulkG.append(b.m.g);
            b.a = Math.atan2(leaver.y - C.y, leaver.x - C.x); b.r = Math.hypot(leaver.x - C.x, (leaver.y - C.y) / 0.92);
            ex = null; swaps++; $("swapN").textContent = swaps;
          }
        } else place(s.m, px, py, z2, ang);
      });
      const back = slots.filter(s => s.m.z < 0).sort((a, b) => a.m.z - b.m.z);
      const front = slots.filter(s => s.m.z >= 0).sort((a, b) => a.m.z - b.m.z);
      back.forEach(s => molsG.append(s.m.g)); molsG.append(ionG); front.forEach(s => molsG.append(s.m.g));
      if (ex && ex.bi !== undefined) molsG.append(bulk[ex.bi].m.g);
      if (lab) {
        exLabel.setAttribute("x", Math.max(60, Math.min(540, lab.x)).toFixed(0));
        exLabel.setAttribute("y", Math.max(28, Math.min(488, lab.y)).toFixed(0));
        exLabel.setAttribute("opacity", "1");
      } else exLabel.setAttribute("opacity", "0");
      if (!still && labVis) requestAnimationFrame(frame); else running = false;
    }
    let labVis = true, running = true;
    if (svg) {
      new IntersectionObserver(es => {                            // pause the animation while the lab is off screen
        labVis = es[0].isIntersecting;
        if (labVis && !running && !still) { running = true; last = performance.now(); requestAnimationFrame(frame); }
      }).observe(svg);
      build(); caption();
      const setIon = k => {
        ion = k; $("ionMg").setAttribute("aria-pressed", String(k === "Mg")); $("ionCa").setAttribute("aria-pressed", String(k === "Ca"));
        build(); caption(); if (still) frame(performance.now());
      };
      $("ionMg").addEventListener("click", () => setIon("Mg"));
      $("ionCa").addEventListener("click", () => setIon("Ca"));
      $("tempK").addEventListener("input", e => { T = +e.target.value; $("tempOut").textContent = `${T} K`; caption(); });
      svg.addEventListener("click", () => { startSwap(); if (still) { ex = null; } });
      requestAnimationFrame(frame);
    }
  }

  // ---------------- count-up numbers ----------------
  {
    const nums = [...document.querySelectorAll(".count")];
    if (nums.length && !still) {
      nums.forEach(n => { n.textContent = "0"; });
      const io = new IntersectionObserver(es => es.forEach(e => {
        if (!e.isIntersecting) return;
        io.unobserve(e.target);
        const to = +e.target.dataset.to, t0 = performance.now();
        const tick = now => { const p = Math.min((now - t0) / 1100, 1); e.target.textContent = Math.round(to * (1 - (1 - p) ** 3)); if (p < 1) requestAnimationFrame(tick); };
        requestAnimationFrame(tick);
      }), { threshold: .6 });
      nums.forEach(n => io.observe(n));
    }
  }

  // ---------------- spotlight + gentle tilt ----------------
  {
    document.addEventListener("pointermove", e => {
      const s = e.target.closest?.(".spot");
      if (!s) return;
      const r = s.getBoundingClientRect();
      s.style.setProperty("--mx", `${e.clientX - r.left}px`); s.style.setProperty("--my", `${e.clientY - r.top}px`);
    });
    if (fine && !still) {
      const tilt = (sel, k) => document.querySelectorAll(sel).forEach(c => {
        c.addEventListener("pointermove", e => {
          const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
          c.style.setProperty("--ry", `${(x * k).toFixed(2)}deg`); c.style.setProperty("--rx", `${(-y * k).toFixed(2)}deg`);
        });
        c.addEventListener("pointerleave", () => { c.style.removeProperty("--ry"); c.style.removeProperty("--rx"); });
      });
      tilt(".pillars article", 8); tilt(".poster-thumb", 12);
    }
  }

  // ---------------- Gaussian-process agent demo ----------------
  {
    const svg = $("gp");
    const truth = x => 0.55 * Math.sin(6.2 * x + 0.4) + 0.25 * Math.sin(15 * x) + 0.1;
    const LO = 0.55, HI = 0.85, YMIN = -1, YMAX = 1.25;
    const ell = 0.075, sf2 = 0.35, sn2 = 2e-4, m0 = 0.1;
    let pts = [], showTruth = false, autoT = 0;
    const k = (a, b) => sf2 * Math.exp(-((a - b) ** 2) / (2 * ell * ell));
    function chol(A) {
      const n = A.length, L = A.map(() => new Array(n).fill(0));
      for (let i = 0; i < n; i++) for (let j = 0; j <= i; j++) {
        let s = A[i][j]; for (let q = 0; q < j; q++) s -= L[i][q] * L[j][q];
        L[i][j] = i === j ? Math.sqrt(Math.max(s, 1e-12)) : s / L[j][j];
      }
      return L;
    }
    const fwd = (L, b) => { const y = []; for (let i = 0; i < b.length; i++) { let s = b[i]; for (let q = 0; q < i; q++) s -= L[i][q] * y[q]; y.push(s / L[i][i]); } return y; };
    const bwd = (L, y) => { const n = y.length, x = new Array(n); for (let i = n - 1; i >= 0; i--) { let s = y[i]; for (let q = i + 1; q < n; q++) s -= L[q][i] * x[q]; x[i] = s / L[i][i]; } return x; };
    function posterior(xs) {
      if (!pts.length) return xs.map(() => ({ mu: m0, sd: Math.sqrt(sf2) }));
      const X = pts.map(p => p.x), Y = pts.map(p => p.y - m0);
      const L = chol(X.map(a => X.map(b => k(a, b))).map((r, i) => { r[i] += sn2; return r; }));
      const alpha = bwd(L, fwd(L, Y));
      return xs.map(x => {
        const ks = X.map(a => k(a, x)), v = fwd(L, ks);
        const mu = m0 + ks.reduce((s, kk, i) => s + kk * alpha[i], 0);
        return { mu, sd: Math.sqrt(Math.max(sf2 - v.reduce((s, q) => s + q * q, 0), 1e-9)) };
      });
    }
    const erf = x => { const t = 1 / (1 + 0.3275911 * Math.abs(x)), y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x); return x >= 0 ? y : -y; };
    const Phi = z => 0.5 * (1 + erf(z / Math.SQRT2));
    function run(x) { x = Math.min(0.995, Math.max(0.005, x)); pts.push({ x, y: truth(x) + (Math.random() - 0.5) * 0.02 }); draw(); }
    function agentPick() {
      const xs = Array.from({ length: 300 }, (_, i) => (i + 0.5) / 300), P = posterior(xs);
      let best = xs[0], bv = -1;
      P.forEach((p, i) => {
        if (pts.some(q => Math.abs(q.x - xs[i]) < 0.02)) return;
        const v = Phi((HI - p.mu) / p.sd) - Phi((LO - p.mu) / p.sd) + 0.25 * p.sd;
        if (v > bv) { bv = v; best = xs[i]; }
      });
      run(best);
    }
    let hover = null;
    function draw() {
      if (!svg) return;
      const W = svg.clientWidth || 600, H = svg.clientHeight || 320, ml = 16, mr = 14, mt = 14, mb = 30;
      const X = x => ml + x * (W - ml - mr), Y = y => mt + (YMAX - y) / (YMAX - YMIN) * (H - mt - mb);
      svg.setAttribute("viewBox", `0 0 ${W} ${H}`); svg.textContent = "";
      svg.append(el("rect", { x: ml, y: Y(HI), width: W - ml - mr, height: Y(LO) - Y(HI), fill: ACC, opacity: 0.07 }));
      [HI, LO].forEach(v => svg.append(el("line", { x1: ml, x2: W - mr, y1: Y(v), y2: Y(v), stroke: ACC, "stroke-opacity": 0.35, "stroke-dasharray": "3 5" })));
      const gz = el("text", { x: W - mr - 6, y: Y(HI) - 7, "text-anchor": "end" }); gz.textContent = "good zone: matches experiment"; svg.append(gz);
      const xs = Array.from({ length: 160 }, (_, i) => i / 159), P = posterior(xs);
      const up = xs.map((x, i) => `${X(x).toFixed(1)},${Y(Math.min(YMAX, P[i].mu + 2 * P[i].sd)).toFixed(1)}`);
      const dn = xs.map((x, i) => `${X(x).toFixed(1)},${Y(Math.max(YMIN, P[i].mu - 2 * P[i].sd)).toFixed(1)}`).reverse();
      svg.append(el("polygon", { points: up.concat(dn).join(" "), fill: ACC, opacity: 0.16 }));
      if (showTruth) svg.append(el("polyline", { points: xs.map(x => `${X(x).toFixed(1)},${Y(truth(x)).toFixed(1)}`).join(" "), fill: "none", stroke: INK, "stroke-width": 1.8, "stroke-dasharray": "5 6", opacity: 0.75 }));
      svg.append(el("polyline", { points: xs.map((x, i) => `${X(x).toFixed(1)},${Y(P[i].mu).toFixed(1)}`).join(" "), fill: "none", stroke: ACC, "stroke-width": 2.5 }));
      svg.append(el("line", { x1: ml, x2: W - mr, y1: H - mb, y2: H - mb, stroke: LINE2 }));
      const xl = el("text", { x: ml, y: H - 9 }); xl.textContent = "force-field setting →"; svg.append(xl);
      if (hover !== null) {
        const hp = posterior([hover])[0];
        svg.append(el("line", { x1: X(hover), x2: X(hover), y1: mt, y2: H - mb, stroke: ACC2, "stroke-opacity": 0.5 }));
        const t = el("text", { x: Math.min(X(hover) + 8, W - 150), y: mt + 14 });
        t.textContent = `predicted ${hp.mu.toFixed(2)} ± ${(2 * hp.sd).toFixed(2)}`; t.setAttribute("style", `fill:${ACC2}`); svg.append(t);
      }
      pts.forEach((p, i) => {
        const good = p.y >= LO && p.y <= HI, r = i === pts.length - 1 ? 8 : 6.5;
        svg.append(good ? el("circle", { cx: X(p.x), cy: Y(p.y), r, fill: ACC, stroke: BG, "stroke-width": 2 })
                        : el("circle", { cx: X(p.x), cy: Y(p.y), r: r - 1, fill: BG, stroke: SOFT, "stroke-width": 2.2 }));
      });
      const good = pts.filter(p => p.y >= LO && p.y <= HI).length;
      $("score").textContent = `Runs ${pts.length} · good results ${good}`;
    }
    if (svg) {
      const reset = () => { clearInterval(autoT); pts = []; run(0.12); run(0.86); };
      const xAt = e => { const r = svg.getBoundingClientRect(); return Math.min(1, Math.max(0, (e.clientX - r.left - 16) / (r.width - 30))); };
      svg.addEventListener("click", e => run(xAt(e)));
      svg.addEventListener("pointermove", e => { hover = xAt(e); draw(); });
      svg.addEventListener("pointerleave", () => { hover = null; draw(); });
      $("agentBtn").addEventListener("click", agentPick);
      $("autoBtn").addEventListener("click", () => { clearInterval(autoT); let n = 0; agentPick(); autoT = setInterval(() => { if (++n >= 5) return clearInterval(autoT); agentPick(); }, still ? 50 : 650); });
      $("resetBtn").addEventListener("click", reset);
      $("truthChk").addEventListener("change", e => { showTruth = e.target.checked; draw(); });
      new ResizeObserver(draw).observe(svg);
      document.addEventListener("themechange", draw);
      reset();
    }
  }

  // ---------------- scale explorer ----------------
  {
    const S = [
      { tick: "1 Å", sub: "ions", name: "Ångström scale: ions and their water", art: "ion", cards: [
        ["Simulation · 2025 –", "Better models of metal ions", "More faithful computer models of how Mg²⁺ and Ca²⁺ behave in water and around biomolecules. First results are in the case study above."],
        ["AI agents · 2026", "AI agents that learn from failure", "A forecaster and a detective that make molecular simulations more reliable. Try it above."] ] },
      { tick: "1 nm", sub: "nanomaterials", name: "Nanometre scale: carbon nanomaterials", art: "nano", cards: [
        ["Lab research · 2023", "Graphene in perovskite films", "Graphene-based nanomaterials made and characterized, then built into perovskite films for better transport and stability."],
        ["Lab research · 2022 – 2023", "Carbon nanotube composites", "Nanotubes grown from several carbon sources and added to glass-fibre composites to make them stronger."] ] },
      { tick: "1 µm", sub: "pores", name: "Micrometre scale: pores and surfaces", art: "pore", cards: [
        ["Lab research · 2022 – 2023", "Biochar against dye effluents", "Biochar adsorbents for textile and carpet wastewater, with adsorption kinetics and thermodynamics."],
        ["Coursework", "Diffusion modelling", "Modelling and simulation of a diffusion process."] ] },
      { tick: "10 cm", sub: "devices", name: "Device scale: things you can hold", art: "sun", cards: [
        ["Lab research · KOICA-funded · 2023", "Solar heat for cold climates", "Durability and performance tests of selective-coating solar collectors and solar hand warmers."],
        ["Coursework", "Portable water filter", "Design of a portable water filtration unit."] ] },
      { tick: "10 m", sub: "units", name: "Unit scale: columns and reactors", art: "column", cards: [
        ["Coursework", "Carbon capture stripper", "Design of the stripping section of a CO₂ capture unit."],
        ["Coursework", "Tartaric acid from tamarind", "A process to extract tartaric acid from tamarind pulp."],
        ["Coursework", "CFD studies", "Computational fluid dynamics of flow problems."] ] },
      { tick: "100 m", sub: "plants", name: "Plant scale: whole processes", art: "plant", cards: [
        ["Industry, Japan · 2024 – 2025", "Hydrogen from city gas", "PFDs, P&IDs and heat and material balances for making hydrogen from methane (13A gas)."],
        ["B.E. thesis · 2023", "Algae to biofuels: does it pay?", "Techno-economics of turning algal biomass into biodiesel and bioethanol."],
        ["Internship · 2020", "Running a brewery", "Wort, yeast, CO₂ and wastewater quality checks at Gorkha Brewery."] ] },
    ];
    // drawings in the site palette: crimson accent, blue and soft structure
    const art = () => { const T = ACC, L = LINE2, I2 = DARK ? "#E9E4DA" : "#FFFFFF", S2 = SOFT, B = BLUE, D = DARK ? "#262B40" : "#EFE7DA", F = DARK ? "#1B1F30" : "#FFFFFF"; return {
      ion: `<svg viewBox="0 0 300 300"><defs><radialGradient id="aIon" cx="35%" cy="30%"><stop offset="0" stop-color="${DARK ? "#E3EBFC" : "#D6E0F5"}"/><stop offset="1" stop-color="${B}"/></radialGradient></defs><circle cx="150" cy="150" r="100" fill="none" stroke="${T}" stroke-opacity=".35" stroke-dasharray="4 7"/><circle cx="150" cy="150" r="46" fill="url(#aIon)"/>${[0,1,2,3,4,5].map(i => { const a = i * Math.PI / 3, x = 150 + Math.cos(a) * 100, y = 150 + Math.sin(a) * 100; return `<circle cx="${x}" cy="${y}" r="21" fill="${T}"/><circle cx="${x + Math.cos(a - .9) * 24}" cy="${y + Math.sin(a - .9) * 24}" r="10" fill="${I2}"/><circle cx="${x + Math.cos(a + .9) * 24}" cy="${y + Math.sin(a + .9) * 24}" r="10" fill="${I2}"/>`; }).join("")}</svg>`,
      nano: `<svg viewBox="0 0 300 300"><g stroke="${T}" stroke-width="2.5" fill="none" opacity=".85">${Array.from({ length: 6 }, (_, r) => Array.from({ length: 6 }, (_, c) => { const x = 30 + c * 48 + (r % 2) * 24, y = 30 + r * 42; return `<path d="M${x} ${y - 16} l14 8 v16 l-14 8 l-14 -8 v-16 z"/>`; }).join("")).join("")}</g><rect x="40" y="196" width="220" height="56" rx="28" fill="${F}" stroke="${S2}" stroke-width="2.5"/><g stroke="${S2}" stroke-width="2" opacity=".6">${Array.from({ length: 9 }, (_, i) => `<path d="M${64 + i * 22} 200 v48"/>`).join("")}</g></svg>`,
      pore: `<svg viewBox="0 0 300 300"><path d="M60 90 C 90 30, 220 30, 245 95 S 260 240, 170 255 S 20 210, 60 90 Z" fill="${D}" stroke="${L}" stroke-width="2"/><g fill="${D}">${[[110,110,22],[175,95,16],[200,160,26],[130,180,18],[95,150,12],[165,215,14]].map(([x,y,r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join("")}</g><g fill="${T}">${[[110,110],[200,160],[130,180],[30,60],[270,70],[260,250],[40,250],[175,95]].map(([x,y]) => `<circle cx="${x}" cy="${y}" r="6"/>`).join("")}</g><text x="150" y="290" text-anchor="middle" fill="${S2}" font-size="14" font-family="ui-monospace,Menlo,Consolas,monospace">dye molecules trapped in pores</text></svg>`,
      sun: `<svg viewBox="0 0 300 300"><circle cx="230" cy="70" r="32" fill="none" stroke="${T}" stroke-width="4"/><g stroke="${T}" stroke-width="4" stroke-linecap="round">${Array.from({ length: 8 }, (_, i) => { const a = i * Math.PI / 4; return `<path d="M${230 + Math.cos(a) * 44} ${70 + Math.sin(a) * 44} L${230 + Math.cos(a) * 56} ${70 + Math.sin(a) * 56}"/>`; }).join("")}</g><path d="M40 230 L170 150 L230 190 L100 270 Z" fill="${F}" stroke="${S2}" stroke-width="2.5"/><g stroke="${S2}" stroke-width="1.5" opacity=".6"><path d="M72 250 L200 170"/><path d="M58 240 L186 160"/><path d="M86 260 L214 180"/></g><rect x="200" y="225" width="70" height="46" rx="14" fill="${T}" opacity=".85"/></svg>`,
      column: `<svg viewBox="0 0 300 300"><rect x="120" y="30" width="60" height="240" rx="30" fill="${F}" stroke="${S2}" stroke-width="2.5"/><g stroke="${T}" stroke-width="2.5">${Array.from({ length: 7 }, (_, i) => `<path d="M128 ${70 + i * 28} H172"/>`).join("")}</g><path d="M180 60 H240 V118" fill="none" stroke="${S2}" stroke-width="5"/><path d="M60 200 H120" stroke="${S2}" stroke-width="5"/><circle cx="240" cy="140" r="22" fill="none" stroke="${T}" stroke-width="4"/></svg>`,
      plant: `<svg viewBox="0 0 300 300"><rect x="0" y="240" width="300" height="60" fill="${D}"/><rect x="30" y="130" width="40" height="110" rx="20" fill="${F}" stroke="${S2}" stroke-width="2"/><rect x="90" y="170" width="70" height="70" rx="10" fill="${F}" stroke="${S2}" stroke-width="2"/><circle cx="210" cy="200" r="40" fill="${F}" stroke="${S2}" stroke-width="2"/><rect x="250" y="80" width="18" height="160" fill="${L}"/><path d="M70 160 H90 M160 200 H170 M250 120 H200 V160" fill="none" stroke="${T}" stroke-width="4"/><g fill="${S2}" opacity=".45"><circle cx="252" cy="62" r="10"/><circle cx="238" cy="42" r="13"/><circle cx="216" cy="22" r="16"/></g></svg>`,
    }; };
    const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
    const range = $("scale"), ticks = $("ticks");
    if (range) {
      ticks.innerHTML = S.map((s, i) => `<li data-i="${i}" style="left:${(i / (S.length - 1) * 100).toFixed(2)}%"><b>${esc(s.tick)}</b><span>${esc(s.sub)}</span></li>`).join("");
      let curI = -1;
      const show = i => {
        if (i === curI) return; curI = i;
        const s = S[i]; range.value = i; range.setAttribute("aria-valuetext", s.name);
        $("scaleGhost").textContent = s.tick;
        $("scaleName").textContent = s.name; $("scaleArt").innerHTML = art()[s.art];
        $("cards").innerHTML = s.cards.map(([k, h, p]) => `<article class="spot"><p class="pill">${esc(k)}</p><h3>${esc(h)}</h3><p>${esc(p)}</p></article>`).join("");
        [...ticks.children].forEach((li, j) => li.classList.toggle("on", j === i));
      };
      range.addEventListener("input", () => show(+range.value));
      ticks.addEventListener("click", e => { const li = e.target.closest("li"); if (li) show(+li.dataset.i); });
      show(0);
      document.addEventListener("themechange", () => { const i = curI; curI = -1; show(i); });
      addEventListener("claude:export", e => e.detail?.setRows?.("#cards", S.flatMap(s => s.cards.map(([k, h, p]) => ({ Scale: s.tick, Project: h, When: k, About: p })))));
    }
  }

  // ---------------- journey route: a small plane cruises back and forth and flies to the chosen stop ----------------
  {
    const svg = $("route"), path = $("routePath"), done = $("routeDone"), plane = $("plane");
    if (svg && path) {
      const stops = { np: [110, 150, "Nepal"], jp: [520, 120, "Japan"], us: [890, 90, "USA"] };
      const total = path.getTotalLength(), at = {};
      done.style.strokeDasharray = `${total} ${total}`;
      for (const key in stops) {
        const [x, y] = stops[key]; let best = 0, bd = 1e9;
        for (let l = 0; l <= total; l += 2) { const p = path.getPointAtLength(l), d = (p.x - x) ** 2 + (p.y - y) ** 2; if (d < bd) { bd = d; best = l; } }
        at[key] = best;
        const c = el("circle", { cx: x, cy: y, r: 12, class: "city", "data-s": key, tabindex: "-1" }); svg.append(c);
        const t = el("text", { x, y: y + (key === "jp" ? 42 : -26), "text-anchor": "middle" }); t.textContent = stops[key][2]; svg.append(t);
        c.addEventListener("click", () => select(key));
      }
      svg.append(plane);                                          // keep the plane above the cities
      const clamp = l => Math.max(0, Math.min(total, l));
      // the plane (drawn nose to +x) sits on the route and points along it, turned round when flying west
      const putPlane = (l, dir) => {
        const p = path.getPointAtLength(clamp(l)), a = path.getPointAtLength(clamp(l - 2)), b = path.getPointAtLength(clamp(l + 2));
        const ang = Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI + (dir < 0 ? 180 : 0);
        plane.setAttribute("transform", `translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) rotate(${ang.toFixed(1)})`);
      };
      const putTrail = l => { done.style.strokeDashoffset = String(total - l); };
      const tabs = [...document.querySelectorAll(".stops button")], roles = [...document.querySelectorAll("#roles article")];
      let pos = at.us, dir = -1, trail = at.us, fly = null, restUntil = 0, vis = true, looping = false, last = 0;
      const CRUISE = total / 11;                                  // px per second: one crossing in about 11 s
      function tick(now) {
        const dt = Math.min((now - last) / 1000, 0.05); last = now;
        if (fly) {
          const p = Math.min((now - fly.t0) / fly.dur, 1), e = p * p * (3 - 2 * p);
          pos = fly.from + (fly.to - fly.from) * e; trail = fly.tFrom + (fly.to - fly.tFrom) * e;
          putTrail(trail);
          if (p >= 1) { fly = null; restUntil = now + 2200; }   // land at the stop for a moment
        } else if (now > restUntil) {
          pos += dir * CRUISE * dt;
          if (pos >= total) { pos = total; dir = -1; } else if (pos <= 0) { pos = 0; dir = 1; }
        }
        putPlane(pos, dir);
        if (vis) requestAnimationFrame(tick); else looping = false;
      }
      const run = () => { if (!still && vis && !looping) { looping = true; last = performance.now(); requestAnimationFrame(tick); } };
      function select(key) {
        tabs.forEach(b => { const on = b.dataset.s === key; b.setAttribute("aria-selected", String(on)); b.tabIndex = on ? 0 : -1; if (on) $("roles").setAttribute("aria-labelledby", b.id); });
        roles.forEach(r => { r.hidden = r.dataset.s !== key; });
        svg.querySelectorAll(".city").forEach(c => { c.classList.toggle("on", c.dataset.s === key); c.setAttribute("r", c.dataset.s === key ? 16 : 12); });
        const to = at[key];
        if (still) { pos = trail = to; putTrail(to); putPlane(to, 1); return; }
        if (Math.abs(to - pos) > 1) dir = to > pos ? 1 : -1;
        fly = { from: pos, to, tFrom: trail, t0: performance.now(), dur: 500 + Math.abs(to - pos) / total * 1300 };
        run();
      }
      tabs.forEach((b, i) => {
        b.addEventListener("click", () => select(b.dataset.s));
        b.addEventListener("keydown", e => { const k = e.key, j = k === "ArrowRight" ? i + 1 : k === "ArrowLeft" ? i - 1 : k === "Home" ? 0 : k === "End" ? tabs.length - 1 : null; if (j !== null) { e.preventDefault(); const n = tabs[(j + tabs.length) % tabs.length]; n.focus(); select(n.dataset.s); } });
      });
      new IntersectionObserver(es => { vis = es[0].isIntersecting; run(); }).observe(svg);   // pause while off screen
      putTrail(trail); putPlane(pos, still ? 1 : dir); select("us");
    }
  }

  // ---------------- toolbox: click a skill to see where it was used ----------------
  {
    const chips = $("chips"), used = $("used");
    if (chips && used) chips.addEventListener("click", e => {
      const b = e.target.closest("button"); if (!b) return;
      const on = b.getAttribute("aria-pressed") !== "true";
      chips.querySelectorAll("button").forEach(x => x.setAttribute("aria-pressed", "false"));
      b.setAttribute("aria-pressed", String(on));
      used.textContent = on ? `${b.textContent}: ${b.dataset.used}` : "Pick a tool above.";
    });
  }

  // ---------------- terminal ----------------
  {
    const out = $("tout"), form = $("tform"), inp = $("tin");
    if (out && form && inp) {
      const CMDS = {
        help: () => [["c", "Commands:"], ["", "  whoami      who I am\n  about       a short story\n  projects    things I have built\n  skills      my toolbox\n  agents      the AI agents project\n  journey     where I have been\n  languages   what I speak\n  poster      my latest poster\n  contact     how to reach me\n  cv          download my CV\n  squeue      what I am running\n  clear       clean the screen"]],
        whoami: () => [["", "Bishal Lamichhane: chemical engineer, Ph.D. student at the University of Kansas.\nMolecular simulation + AI agents for more reliable computational models."]],
        about: () => [["", "Brewery tanks in Nepal → hydrogen plants in Japan → single ions on a supercomputer in Kansas.\nSame engineer, twelve orders of magnitude apart."]],
        projects: () => [["", "• Better models of metal ions in water (Ph.D., first results in section 03)\n• AI agents that learn from failed simulations (CPE 715)\n• Hydrogen from city gas: PFDs, P&IDs, balances (IMAC Engineering, Japan)\n• Solar heat for cold climates (KOICA project, Kathmandu University)\n• Biochar against dye effluents · carbon nanotube composites · graphene in perovskites\n• Algae to biofuels: techno-economics (B.E. thesis)"], ["m", "Tip: scroll up to the projects explorer and drag the scale bar."]],
        skills: () => [["", "simulation   molecular dynamics · quantum chemistry · HPC and Slurm\ncode         Python · MATLAB · C and C++\nAI           machine learning · Gaussian processes · AI coding agents\nprocess      Aspen Plus · Polymath · PFD and P&ID · heat and material balances · AutoCAD"]],
        agents: () => [["", "Agent 1, the forecaster: a Gaussian process predicts a run's result with an error bar.\nAgent 2, the detective: reads structures in good and bad runs and finds what went wrong."], ["m", "Play with the forecaster in section 02."]],
        journey: () => [["", "2018–2023  Nepal   B.E. Chemical Engineering, labs, brewery internship\n2024–2025  Japan   Chemical engineer, IMAC Engineering\n2025–now   USA     Ph.D., University of Kansas; TA for C&PE 511"]],
        languages: () => [["", "नेपाली (native) · English (fluent) · हिन्दी (fluent) · 日本語 (conversational)"]],
        poster: () => [["", "MW413 · ACS Midwest Regional Meeting · 27 Oct 2026\n“Balancing divalent ion–functional group interactions in the polarizable Drude force field”"], ["m", "Opening it in section 05…"], () => { location.hash = "#poster"; }],
        contact: () => [["", "email     bishallamichhane09@gmail.com\nlinkedin  linkedin.com/in/bishal-lamichhane-8785a9211\ngithub    github.com/bishal727"]],
        cv: () => [["c", "Downloading CV…"], () => { const a = document.createElement("a"); a.href = "files/Bishal_Lamichhane_CV.pdf"; a.download = ""; a.click(); }],
        squeue: () => [["", "  JOBID   PARTITION  NAME              ST  TIME\n  2025    ku-phd     phd-bishal         R  ongoing\n  715     agents     learn-from-fail   CD  done\n  413     acs-mwrm   poster-MW413      CD  done"], ["m", "R = running, CD = completed"]],
        ls: () => [["", "about  agents  contact  cv  journey  languages  poster  projects  skills"]],
        date: () => [["", new Date().toString()]],
        pwd: () => [["", "/home/bishal"]],
        clear: () => { out.textContent = ""; return []; },
      };
      const print = (cls, text) => { const d = document.createElement("div"); if (cls) d.className = cls; d.textContent = text; out.append(d); };
      const hist = []; let hi = 0;
      function exec(raw) {
        const cmd = raw.trim();
        print("c", `bishal@ku-hpc:~$ ${cmd}`);
        if (!cmd) return;
        hist.push(cmd); hi = hist.length;
        const low = cmd.toLowerCase();
        let res;
        if (low.startsWith("sudo")) res = low.includes("hire") ? [["c", "[sudo] permission granted."], ["", "Great choice. Write to bishallamichhane09@gmail.com and I will reply quickly."]] : [["e", "bishal is not in the sudoers file. This incident will be reported. 😉"]];
        else if (low.startsWith("echo ")) res = [["", cmd.slice(5)]];
        else if (low === "exit") res = [["m", "There is no escape from good molecular dynamics. Try help."]];
        else if (CMDS[low]) res = CMDS[low]();
        else res = [["e", `command not found: ${cmd}`], ["m", "Type help to see what I understand."]];
        res.forEach(r => typeof r === "function" ? r() : print(r[0], r[1]));
        out.scrollTop = out.scrollHeight;
      }
      print("m", "Last login: today on ku-hpc · type help and press Enter");
      form.addEventListener("submit", e => { e.preventDefault(); exec(inp.value); inp.value = ""; });
      inp.addEventListener("keydown", e => {
        if (e.key === "ArrowUp" && hist.length) { hi = Math.max(0, hi - 1); inp.value = hist[hi]; e.preventDefault(); }
        else if (e.key === "ArrowDown" && hist.length) { hi = Math.min(hist.length, hi + 1); inp.value = hist[hi] || ""; e.preventDefault(); }
        else if (e.key === "Tab" && inp.value) {
          const m = Object.keys(CMDS).filter(c => c.startsWith(inp.value.toLowerCase()));
          if (m.length === 1) { inp.value = m[0]; e.preventDefault(); }
          else if (m.length > 1) { print("m", m.join("  ")); out.scrollTop = out.scrollHeight; e.preventDefault(); }
        }
      });
      $("shellWin").addEventListener("click", e => { if (!e.target.closest("a")) inp.focus({ preventScroll: true }); });
      $("sugg").addEventListener("click", e => { const b = e.target.closest("button"); if (b) exec(b.textContent); });
    }
  }

  // ---------------- poster lightbox, copy, nav, progress, reveal ----------------
  {
    const lb = $("lightbox"), open = $("posterOpen"), close = $("posterClose");
    if (lb && open) {
      const big = lb.querySelector("img[data-src]");
      const shut = () => { lb.hidden = true; document.body.style.overflow = ""; open.focus(); };
      open.addEventListener("click", () => {
        if (big && !big.src) big.src = big.dataset.src;           // load the full poster only when asked for
        lb.hidden = false; document.body.style.overflow = "hidden"; close.focus();
      });
      close.addEventListener("click", shut);
      lb.addEventListener("click", e => { if (e.target === lb) shut(); });
      addEventListener("keydown", e => {
        if (lb.hidden) return;
        if (e.key === "Escape") shut();
        else if (e.key === "Tab") { e.preventDefault(); close.focus(); }   // the close button is the only control in the dialog
      });
    }
    const cp = $("copyMail");
    if (cp) cp.addEventListener("click", async () => {
      try { await navigator.clipboard.writeText("bishallamichhane09@gmail.com"); cp.textContent = "Copied ✓"; }
      catch { cp.textContent = "Select the address to copy"; }
      setTimeout(() => { cp.textContent = "Copy"; }, 2000);
    });
    const links = [...document.querySelectorAll(".top nav a")];
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) links.forEach(a => a.classList.toggle("on", a.getAttribute("href") === "#" + (e.target.dataset.nav || e.target.id)));
    }), { rootMargin: "-45% 0px -50% 0px" });
    document.querySelectorAll("main section[id]").forEach(s => io.observe(s));
    const prog = $("prog");
    const onScroll = () => { const h = document.documentElement, max = h.scrollHeight - h.clientHeight; prog.style.transform = `scaleX(${max > 0 ? h.scrollTop / max : 0})`; };
    addEventListener("scroll", onScroll, { passive: true }); onScroll();
    if (!still && "IntersectionObserver" in window) {
      const items = document.querySelectorAll("main section:not(.hero) h2, .pillars article, .case-main, .cases article, .agent-list li, .play, .roles, .poster-grid > *, .chips, .langs li, .list li, .shell-win, .links li");
      const rio = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { const t = e.target; t.classList.add("in-view"); rio.unobserve(t); setTimeout(() => { t.classList.remove("rv", "in-view"); t.style.transitionDelay = ""; }, 1000); } }), { rootMargin: "0px 0px -8% 0px" });
      items.forEach((it, i) => { it.classList.add("rv"); it.style.transitionDelay = `${(i % 4) * 70}ms`; rio.observe(it); });
    }
  }
}
