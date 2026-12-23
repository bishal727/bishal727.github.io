// Bishal Lamichhane personal site. Nepal palette (crimson + deep blue), light and dark themes.
// Shared by every page: each part runs only where its elements exist.
// Atoms and molecules are drawn by js/atoms.js, which loads first on the pages that show them (home, projects).
// Parts: hero molecule field, rotating tagline, hydration-shell lab, spotlight/tilt cards,
// Gaussian-process agent demo, scale explorer, journey route and photos, clickable toolbox, terminal,
// poster lightbox, reveal-on-scroll. Plain JS, no libraries.
{
  const $ = id => document.getElementById(id);
  const NS = "http://www.w3.org/2000/svg";
  const el = (n, a = {}) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); return e; };
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = matchMedia("(pointer: fine)").matches;
  // colours come from the CSS theme (light or dark); re-read whenever the theme changes
  let ACC, ACC2, SOFT, MUTE, BG, INK, LINE, LINE2, BLUE, GOLD, CARD, CARD2, DARK;
  const readPal = () => {
    const cs = getComputedStyle(document.documentElement), v = n => cs.getPropertyValue(n).trim();
    ACC = v("--acc"); ACC2 = v("--acc2"); SOFT = v("--soft"); MUTE = v("--mute"); BG = v("--bg"); INK = v("--ink");
    LINE = v("--line"); LINE2 = v("--line2"); BLUE = v("--blue"); GOLD = v("--gold"); CARD = v("--card"); CARD2 = v("--card2");
    DARK = document.documentElement.getAttribute("data-theme") === "dark";
  };
  readPal();
  const rgb = hex => [1, 3, 5].map(i => parseInt(hex.length === 4 ? hex[(i + 1) / 2].repeat(2) : hex.slice(i, i + 2), 16));   // "#abc" or "#aabbcc"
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

  // ---------------- hero: glossy water molecules tumble across and dodge the cursor ----------------
  {
    const cv = $("field"), hero = $("home");
    if (cv && cv.getContext) {
      const ctx = cv.getContext("2d"), { norm, perp, spin, rand } = Atoms;
      let W = 0, H = 0, res = 1, q = 1, slow = 0, last = 0, P = [], text = null, mouse = { x: -1e4, y: -1e4 }, vis = true;
      const make = () => {
        const n = Math.round(Math.max(14, Math.min(54, W * H / 21000)));
        const t = hero.querySelector(".hero-text").getBoundingClientRect(), c = cv.getBoundingClientRect();
        text = { x0: t.left - c.left, x1: t.right - c.left, y0: t.top - c.top, y1: t.bottom - c.top };
        P = Array.from({ length: n }, () => {
          const z = Math.random();                              // depth: 0 far, 1 near
          const sp = .25 + z * .9, u = rand();
          return { x: Math.random() * W, y: Math.random() * H, z, s: 6.5 + z * z * 13,      // s: pixels per ångström
                   vx: sp * (.6 + Math.random() * .4), vy: sp * (Math.random() - .5) * .5, bx: 0, by: 0, ph: Math.random() * 6.28,
                   u, p: perp(u, rand()), k: rand(), va: .004 + Math.random() * .012 };
        }).sort((a, b) => a.z - b.z);
      };
      const size = (keep) => {
        W = cv.clientWidth; H = cv.clientHeight; if (!W || !H) return;
        res = Math.min(Math.max(devicePixelRatio || 1, 1.5), 2, Math.sqrt(4.5e6 / (W * H))) * q;     // smooth edges, capped on very large screens
        cv.width = Math.round(W * res); cv.height = Math.round(H * res); ctx.setTransform(cv.width / W, 0, 0, cv.height / H, 0, 0); if (keep !== true) make(); if (still) draw();
      };
      function draw() {
        ctx.clearRect(0, 0, W, H);
        for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) {           // faint hydrogen-bond links between near neighbours
          const a = P[i], b = P[j]; if (Math.abs(a.z - b.z) > .25) continue;
          const d2 = (a.x - b.x) ** 2 + (a.y - b.y) ** 2;
          if (d2 < 12000) { ctx.strokeStyle = BLUE; ctx.globalAlpha = (1 - d2 / 12000) * (DARK ? .3 : .22); ctx.lineWidth = 1; ctx.setLineDash([2, 5]); ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); }
        }
        ctx.setLineDash([]); ctx.globalAlpha = 1;
        // molecules fade back while they pass behind the words, so the text stays easy to read
        const behind = p => Math.max(0, Math.min(1, 1 + Math.min(p.x - text.x0, text.x1 - p.x, p.y - text.y0, text.y1 - p.y) / 40));
        const balls = [];
        P.forEach((p, i) => {
          const from = balls.length, far = .55 * (1 - p.z), fog = far + (.74 - far) * behind(p);
          for (const a of Atoms.water([0, 0, 0], p.u, p.p)) balls.push({ x: p.x + a.x * p.s, y: p.y + a.y * p.s, z: a.z * p.s + (i - P.length / 2) * 40,
            r: Atoms.R[a.e] * p.s, c: Atoms.C[a.e], fog, from, n: 3 });
        });
        Atoms.draw(ctx, W, H, res, balls, [], rgb(BG));
      }
      function step(now) {
        if (vis) {
          const gap = now - last; last = now;                   // slow graphics: draw at a lower resolution
          slow = gap > 40 && gap < 1000 ? slow + 1 : Math.max(0, slow - 1);
          if (slow > 30 && q > .5) { q *= .72; slow = 0; size(true); }
          for (const p of P) {
            const dx = p.x - mouse.x, dy = p.y - mouse.y, d2 = dx * dx + dy * dy, R2 = 26000;
            if (d2 < R2) { const f = (1 - d2 / R2) * (1.1 + p.z), d = Math.sqrt(d2) || 1; p.bx += dx / d * f; p.by += dy / d * f; p.va += .002; }
            p.bx *= .92; p.by *= .92; p.va = Math.min(.09, p.va > .016 ? p.va * .985 : p.va);
            p.x += p.vx + p.bx; p.y += p.vy + p.by + Math.sin(performance.now() / 900 + p.ph) * .15;
            p.u = norm(spin(p.u, p.k, p.va)); p.p = perp(p.u, spin(p.p, p.k, p.va));
            if (p.x > W + 50) { p.x = -50; p.y = Math.random() * H; } if (p.x < -60) p.x = W + 50;
            if (p.y < -50) p.y = H + 50; if (p.y > H + 50) p.y = -50;
          }
          draw();
          requestAnimationFrame(step);
        } else looping = false;
      }
      let looping = !still;
      if (still) for (const ev of ["themechange", "atomsready"]) document.addEventListener(ev, draw);
      hero.addEventListener("pointermove", e => { const r = cv.getBoundingClientRect(); mouse = { x: e.clientX - r.left, y: e.clientY - r.top }; });
      hero.addEventListener("pointerleave", () => { mouse = { x: -1e4, y: -1e4 }; });
      hero.addEventListener("pointerdown", e => {                // tap or click: a burst pushes nearby molecules away
        const r = cv.getBoundingClientRect(), mx = e.clientX - r.left, my = e.clientY - r.top;
        for (const p of P) { const dx = p.x - mx, dy = p.y - my, d = Math.hypot(dx, dy) || 1; if (d < 260) { const f = (1 - d / 260) * 14; p.bx += dx / d * f; p.by += dy / d * f; p.va += .05; } }
      });
      new ResizeObserver(() => size()).observe(cv);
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
  // A small 3D model in ångströms: real ion–oxygen distances, real water geometry, drawn by atoms.js on the canvas behind the labels.
  if ($("shell")) {
    const svg = $("shell"), cv = $("shellGl"), exLabel = $("exLabel"), note = $("shellNote"), shellLabel = $("shellLabel");
    const { norm, perp, spin, rand } = Atoms;
    const VW = 600, VH = 560, C = { x: 300, y: 260 }, PX = 50;      // PX: drawing units per ångström
    const ION = {
      Mg: { n: 6, rs: 2.09, ri: 0.92, bulk: [4.1, 4.9], base: 5.2, Ea: 10.5,
            note: "Mg²⁺ grips six waters so tightly that in real water each stays about a microsecond." },
      Ca: { n: 8, rs: 2.46, ri: 1.18, bulk: [4.4, 4.95], base: 1.4, Ea: 2.5,
            note: "Ca²⁺ is bigger and looser: seven or eight waters, swapped in about a nanosecond." },
    };
    const SQ = .86;                                                  // the bulk ring is a little wider than tall
    let ion = "Mg", T = 298, swaps = 0;

    function dirs(n) {
      if (n === 6) return [[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]];
      const out = [], h = 0.5, r = Math.sqrt(1 - h * h);            // square antiprism
      for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2; out.push([r * Math.cos(a), h, r * Math.sin(a)]); }
      for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + Math.PI / 4; out.push([r * Math.cos(a), -h, r * Math.sin(a)]); }
      return out;
    }
    // one water: oxygen position o, dipole u, in-plane vector p, tumbling axis k, fog (0 clear, 1 gone)
    const water = () => { const u = rand(); return { o: [0, 0, 0], u, p: perp(u, rand()), k: rand(), w: .3 + Math.random() * .5, ph: Math.random() * 6.283, fog: .58 }; };
    const FOG = .58;

    let slots = [], bulk = [], ex = null, nextAt = 0, last = performance.now(), yaw = .5;
    function build() {
      const I = ION[ion];
      shellLabel.textContent = `first hydration shell: ${I.n} waters, ${ion}–O ${I.rs.toFixed(2)} Å`;
      slots = dirs(I.n).map(v => ({ v, m: water(), fresh: true }));
      bulk = Array.from({ length: 13 }, (_, i) => ({ m: water(), a: i / 13 * 6.283 + Math.random() * .15, r: I.bulk[0] + Math.random() * (I.bulk[1] - I.bulk[0]), z: -1.4 + Math.random() * 1.6 }));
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
      // a water near the rim of the picture leaves, so the swap is easy to see
      const rim = slots.map((_, i) => i).filter(i => Math.abs(slots[i].m.o[2]) < 1.5);
      const si = rim.length ? rim[Math.floor(Math.random() * rim.length)] : 0, o = slots[si].m.o, a0 = Math.atan2(o[1], o[0]);
      let best = 0, bd = 1e9, turn = 1;
      bulk.forEach((b, i) => {                                       // the newcomer waits a little to one side, not straight behind
        const da = Math.atan2(Math.sin(b.a - a0), Math.cos(b.a - a0)), d = Math.abs(Math.abs(da) - .55);
        if (d < bd) { bd = d; best = i; turn = da > 0 ? -1 : 1; }
      });
      ex = { si, b: bulk[best], from: bulk[best].m.o.slice(), turn, t: 0 };
    }
    const ease = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
    const lerp = (a, b, f) => a + (b - a) * f;
    function face(m, dir, f) {                                       // turn a water so its oxygen points at the ion
      m.u = norm([0, 1, 2].map(i => lerp(m.u[i], dir[i], f) + (f < 1 ? 1e-4 : 0))); m.p = perp(m.u, m.p);
    }
    let res = 2, slow = 0, seen = 0, box = 0;
    function resize() {
      box = svg.clientWidth || VW;
      const w = Math.round(Math.min(box * Math.max(devicePixelRatio || 1, 2), 1400) * res / 2), h = Math.round(w * VH / VW);
      if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    }
    function paint(I) {
      const ctx = cv.getContext("2d"), k = cv.width / VW;
      ctx.setTransform(k, 0, 0, k, 0, 0); ctx.clearRect(0, 0, VW, VH);
      const g = ctx.createRadialGradient(C.x, C.y, 0, C.x, C.y, 235);
      g.addColorStop(0, BLUE + "2b"); g.addColorStop(1, BLUE + "00"); ctx.fillStyle = g; ctx.fillRect(0, 0, VW, VH);
      ctx.strokeStyle = BLUE; ctx.globalAlpha = .4; ctx.lineWidth = 1.5; ctx.setLineDash([4, 7]);
      ctx.beginPath(); ctx.arc(C.x, C.y, I.rs * PX, 0, 6.2832); ctx.stroke(); ctx.setLineDash([]); ctx.globalAlpha = 1;
      const atoms = [{ e: ion, x: 0, y: 0, z: 0, r: I.ri, tag: ion }], add = (m, near) => {
        const from = atoms.length;
        for (const a of Atoms.water(m.o, m.u, m.p)) { a.fog = m.fog; if (!near) { a.from = from; a.n = 3; } atoms.push(a); }
      };
      slots.forEach(s => add(s.m, true)); if (ex) add(ex.b.m, true);
      const n = atoms.length; atoms.forEach(a => { a.n = n; });      // ion and shell shade and mirror each other
      bulk.forEach(b => { if (!ex || ex.b !== b) add(b.m, false); });
      Atoms.draw(ctx, VW, VH, k, Atoms.project(atoms, PX, C.x, C.y), [], rgb(CARD));
    }
    function frame(now) {
      const gap = now - last, dt = Math.min(gap / 1000, 0.05); last = now;
      if (!still && res > .8 && ++seen > 20) {                       // slow graphics: lower the drawing resolution, not the motion
        slow = gap > 40 && gap < 1000 ? slow + 1 : Math.max(0, slow - 1);
        if (slow > 12) { res *= .72; slow = 0; seen = 0; resize(); }
      }
      const I = ION[ion], tt = now / 1000, heat = (T - 280) / 120, jig = still ? 0 : .035 + heat * .1;
      if (!still) {
        yaw += dt * .3;
        nextAt -= dt * Math.pow(speed(), 0.45);
        if (nextAt <= 0 && !ex) { startSwap(); nextAt = I.base * (0.6 + Math.random() * 0.8); }
      }
      const cy = Math.cos(yaw), sy = Math.sin(yaw), cx = Math.cos(.45), sx = Math.sin(.45);
      // bulk water: slow drift, tumbling, and a gentle push apart
      for (const b of bulk) {
        if (ex && ex.b === b) continue;
        const m = b.m;
        if (!still) {
          b.a += dt * .035;
          for (const c of bulk) {
            if (c === b || (ex && ex.b === c)) continue;
            const da = Math.atan2(Math.sin(b.a - c.a), Math.cos(b.a - c.a)), d = Math.hypot(da * b.r, b.r - c.r);
            if (d < 2.1) { b.a += Math.sign(da || 1) * (2.1 - d) * dt * .25; }
          }
          b.r += (Math.max(I.bulk[0], Math.min(I.bulk[1], b.r)) - b.r) * dt; b.z += (Math.max(-1.4, Math.min(.2, b.z)) - b.z) * dt;
          const w = m.w * (1 + heat * 1.6) * dt; m.u = norm(spin(m.u, m.k, w)); m.p = perp(m.u, spin(m.p, m.k, w));
        }
        const r = b.r + Math.sin(tt * 1.3 + m.ph) * jig;
        m.o = [Math.cos(b.a) * r, Math.sin(b.a) * r * SQ, b.z]; m.fog += (FOG - m.fog) * (still ? 1 : Math.min(1, dt * 3));
      }
      let lab = null;
      slots.forEach((s, i) => {
        const [x, y, z] = s.v, x1 = x * cy + z * sy, z1 = -x * sy + z * cy, m = s.m;
        const d = [x1, y * cx - z1 * sx, y * sx + z1 * cx], fast = still || s.fresh ? 1 : 1 - Math.exp(-dt * 7);
        const rr = I.rs + Math.sin(tt * 2.2 + m.ph) * jig, home = d.map(v => v * rr);
        const sway = still ? d : norm([d[0] + Math.sin(tt * 1.7 + m.ph) * jig * 2, d[1] + Math.cos(tt * 1.4 + m.ph) * jig * 2, d[2]]);
        s.fresh = false;
        if (ex && ex.si === i) {                                     // the old water lets go first, then the new one moves in
          const out = ease(ex.t / .62), inn = ease((ex.t - .34) / .66), b = ex.b, far = (I.bulk[0] + I.bulk[1]) / 2;
          const a = Math.atan2(d[1], d[0]) + ex.turn * .5 * out, flatR = Math.hypot(d[0], d[1]) * rr;
          const r = lerp(flatR, far, out);
          m.o = [Math.cos(a) * r, Math.sin(a) * r * lerp(1, SQ, out), lerp(home[2], Math.min(home[2], 0), out)];
          m.fog = FOG * ease((out - .5) * 2); face(m, d, fast * (1 - out));
          const nm = b.m; nm.o = [0, 1, 2].map(q => lerp(ex.from[q], home[q], inn)); nm.fog = lerp(nm.fog, 0, Math.max(inn, dt * 4)); face(nm, d, fast * inn);
          const far2 = Math.hypot(m.o[0], m.o[1]) || 1, lr = Math.max(far2, 2.2) + 1.65;      // the label sits just outside the leaving water
          lab = { x: C.x + m.o[0] / far2 * lr * PX, y: C.y + m.o[1] / far2 * lr * PX + 6 };
          ex.t += dt / 2.1;
          if (ex.t >= 1) {
            s.m = nm; b.m = m; b.a = Math.atan2(m.o[1] / SQ, m.o[0]); b.r = Math.hypot(m.o[0], m.o[1] / SQ); b.z = m.o[2];
            ex = null; swaps++; $("swapN").textContent = swaps;
          }
        } else { m.o = home; m.fog += (0 - m.fog) * fast; face(m, sway, fast); }
      });
      paint(I);
      if (lab) {
        exLabel.setAttribute("x", Math.max(60, Math.min(540, lab.x)).toFixed(0));
        exLabel.setAttribute("y", Math.max(28, Math.min(488, lab.y)).toFixed(0));
        exLabel.setAttribute("opacity", "1");
      } else exLabel.setAttribute("opacity", "0");
      if (!still && labVis) requestAnimationFrame(frame); else running = false;
    }
    let labVis = true, running = true;
    if (svg && cv) {
      const redraw = () => { if (still) frame(performance.now()); };
      new IntersectionObserver(es => {                            // pause the animation while the lab is off screen
        labVis = es[0].isIntersecting;
        if (labVis && !running && !still) { running = true; last = performance.now(); seen = 0; requestAnimationFrame(frame); }
      }).observe(svg);
      build(); caption(); resize();
      new ResizeObserver(() => { resize(); redraw(); }).observe(svg);
      for (const ev of ["themechange", "atomsready"]) document.addEventListener(ev, redraw);
      const setIon = k => {
        ion = k; $("ionMg").setAttribute("aria-pressed", String(k === "Mg")); $("ionCa").setAttribute("aria-pressed", String(k === "Ca"));
        build(); caption(); redraw();
      };
      $("ionMg").addEventListener("click", () => setIon("Mg"));
      $("ionCa").addEventListener("click", () => setIon("Ca"));
      $("tempK").addEventListener("input", e => { T = +e.target.value; $("tempOut").textContent = `${T} K`; caption(); });
      svg.addEventListener("click", () => { if (!still) startSwap(); });
      requestAnimationFrame(frame);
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
      tilt(".pillars a", 8); tilt(".poster-thumb", 12);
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
        ["Simulation · 2025 –", "Better models of metal ions", "More faithful computer models of how Mg²⁺ and Ca²⁺ behave in water and around biomolecules. See the first results.", "research.html"],
        ["AI agents · 2026", "AI agents that learn from failure", "A forecaster and a detective that make molecular simulations more reliable. Try the demo.", "agents.html"] ] },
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
    // the two atomic scales are real structures drawn by atoms.js; both return balls (and sticks) in a 300 × 300 frame
    const model = {
      ion: () => {                                                   // [Mg(H2O)6]2+: octahedral, Mg–O 2.09 Å, hydrogens facing out
        const atoms = [{ e: "Mg", x: 0, y: 0, z: 0, r: .92, tag: "Mg" }];
        [[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]].forEach((v, i) => {
          const t = d => Atoms.spin(Atoms.spin(d, [0, 1, 0], .62), [1, 0, 0], .5), u = t(v), p = t([v[1], v[2], v[0]]);
          atoms.push(...Atoms.water(u.map(q => q * 2.09), u, p));
        });
        atoms.forEach(a => { a.n = atoms.length; });
        return [Atoms.project(atoms, 41, 150, 150), []];
      },
      nano: () => {                                                  // graphene sheet above a (5,5) carbon nanotube, C–C 1.42 Å
        const CC = 1.42, a = CC * Math.sqrt(3), atoms = [], tube = [];
        const sheet = (f, W, H, list) => { for (let i = -14; i < 15; i++) for (let j = -14; j < 15; j++) for (const b of [0, CC]) {
          const x = (i + (j & 1) / 2) * a, y = j * 1.5 * CC + b - .36; if (Math.abs(x) < W && y >= -H && y < H) list.push(f(x, y)); } };
        const turn = (v, rx, rz) => Atoms.spin(Atoms.spin(v, [1, 0, 0], rx), [0, 0, 1], rz);
        sheet((x, y) => { const v = turn([x, y, .22 * Math.sin(x * .55 + y * .3)], 1.02, -.16); return { e: "C", x: v[0] + .2, y: v[1] - 5, z: v[2], r: .4 }; }, 8.6, 8.2, atoms);
        const N = 5, per = N * 3 * CC, rad = per / 6.28318;          // rolled along the armchair direction
        sheet((x, y) => { const t = y / rad, v = turn(Atoms.spin([x, rad * Math.sin(t), rad * Math.cos(t)], [0, 1, 0], .42), .12, -.16); return { e: "C", x: v[0], y: v[1] + 5, z: v[2], r: .4 }; }, 9, per / 2 + .001, tube);
        const sticks = [], out = [];
        const near = (p, q) => p !== q && Math.hypot(p.x - q.x, p.y - q.y, p.z - q.z) < CC * 1.16;
        const trim = g => { const k = g.filter(p => g.filter(q => near(p, q)).length > 1); return k.length < g.length ? trim(k) : k; };   // no dangling carbons
        for (const g of [atoms, tube].map(trim)) {
          const from = out.length, balls = Atoms.project(g.map(q => ({ ...q, from, n: g.length, fog: Math.max(0, -q.z) * .045 })), 13.4, 150, 146, 620); out.push(...balls);
          g.forEach((p, i) => g.forEach((q, j) => { if (j > i && near(p, q)) sticks.push({ a: balls[i], b: balls[j], r: 2.4, c: Atoms.C.bond, fog: (balls[i].fog + balls[j].fog) / 2 }); }));
        }
        return [out, sticks];
      },
    };
    const render = key => {
      const cv = document.createElement("canvas"), px = Math.round(Math.max(300, $("scaleArt").clientWidth) * Math.max(2, devicePixelRatio || 1));
      cv.width = cv.height = Math.min(px, 1200);
      const ctx = cv.getContext("2d"), k = cv.width / 300; ctx.setTransform(k, 0, 0, k, 0, 0);
      Atoms.draw(ctx, 300, 300, k, ...model[key](), rgb(CARD));
      return cv;
    };
    // drawings in the site palette: crimson accent, blue and soft structure
    const art = () => { const T = ACC, L = LINE2, S2 = SOFT, D = DARK ? "#262B40" : "#EFE7DA", F = DARK ? "#1B1F30" : "#FFFFFF"; return {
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
        $("scaleName").textContent = s.name; if (model[s.art]) $("scaleArt").replaceChildren(render(s.art)); else $("scaleArt").innerHTML = art()[s.art];
        $("cards").innerHTML = s.cards.map(([k, h, p, to]) => `<article class="spot"><p class="pill">${esc(k)}</p><h3>${to ? `<a href="${to}">${esc(h)}</a>` : esc(h)}</h3><p>${esc(p)}</p></article>`).join("");
        [...ticks.children].forEach((li, j) => li.classList.toggle("on", j === i));
      };
      range.addEventListener("input", () => show(+range.value));
      ticks.addEventListener("click", e => { const li = e.target.closest("li"); if (li) show(+li.dataset.i); });
      show(0);
      for (const ev of ["themechange", "atomsready"]) document.addEventListener(ev, () => { const i = curI; curI = -1; show(i); });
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
        const c = el("g", { class: "city", "data-s": key, transform: `translate(${x} ${y})` }), g = el("g");   // a round photo pin
        g.append(el("circle", { r: 30 }), el("image", { href: `img/journey/pin-${key}.webp`, x: -27, y: -27, width: 54, height: 54 })); c.append(g); svg.append(c);
        const t = el("text", { x, y: y + (key === "jp" ? 62 : -46), "text-anchor": "middle" }); t.textContent = stops[key][2]; svg.append(t);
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
      const tabs = [...document.querySelectorAll(".stops button")], roles = [...document.querySelectorAll("#roles article, #shots ul")];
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
        svg.querySelectorAll(".city").forEach(c => { c.classList.toggle("on", c.dataset.s === key); });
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
      putTrail(trail); putPlane(pos, still ? 1 : dir);
      const fromHash = () => { const k = location.hash.slice(1); return k in stops ? k : null; };      // journey.html#jp opens on Japan
      select(fromHash() || "us");
      addEventListener("hashchange", () => { const k = fromHash(); if (k) select(k); });
    }
  }

  // ---------------- journey photos: click one to see it large, then step through that country ----------------
  {
    const box = $("shots"), dlg = $("viewer");
    if (box && dlg && dlg.showModal) {
      const img = $("viewImg"), cap = $("viewCap"), num = $("viewNum");
      let set = [], i = 0;
      const show = n => {
        i = (n + set.length) % set.length;
        const a = set[i];
        img.src = a.href; img.alt = a.querySelector("img").alt;
        cap.textContent = a.querySelector("span").textContent; num.textContent = `${i + 1} / ${set.length}`;
      };
      box.addEventListener("click", e => {
        const a = e.target.closest("a"); if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return;
        e.preventDefault();
        set = [...a.closest("ul").querySelectorAll("a")]; show(set.indexOf(a));
        dlg.showModal(); document.body.style.overflow = "hidden";
      });
      $("viewPrev").addEventListener("click", () => show(i - 1));
      $("viewNext").addEventListener("click", () => show(i + 1));
      $("viewClose").addEventListener("click", () => dlg.close());
      dlg.addEventListener("click", e => { if (e.target === dlg || e.target.tagName === "FIGURE") dlg.close(); });
      dlg.addEventListener("keydown", e => { if (e.key === "ArrowRight") show(i + 1); else if (e.key === "ArrowLeft") show(i - 1); });
      let x0 = null;                                              // swipe on a touch screen
      dlg.addEventListener("touchstart", e => { x0 = e.touches.length === 1 ? e.touches[0].clientX : null; }, { passive: true });
      dlg.addEventListener("touchend", e => { if (x0 === null) return; const dx = e.changedTouches[0].clientX - x0; x0 = null; if (Math.abs(dx) > 50) show(dx < 0 ? i + 1 : i - 1); });
      dlg.addEventListener("close", () => { document.body.style.overflow = ""; img.removeAttribute("src"); set[i].focus(); });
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
        projects: () => [["", "• Better models of metal ions in water (Ph.D., see the Research page)\n• AI agents that learn from failed simulations (CPE 715)\n• Hydrogen from city gas: PFDs, P&IDs, balances (IMAC Engineering, Japan)\n• Solar heat for cold climates (KOICA project, Kathmandu University)\n• Biochar against dye effluents · carbon nanotube composites · graphene in perovskites\n• Algae to biofuels: techno-economics (B.E. thesis)"], ["m", "Tip: drag the scale bar on the Projects page."]],
        skills: () => [["", "simulation   molecular dynamics · quantum chemistry · HPC and Slurm\ncode         Python · MATLAB · C and C++\nAI           machine learning · Gaussian processes · AI coding agents\nprocess      Aspen Plus · Polymath · PFD and P&ID · heat and material balances · AutoCAD"]],
        agents: () => [["", "Agent 1, the forecaster: a Gaussian process predicts a run's result with an error bar.\nAgent 2, the detective: reads structures in good and bad runs and finds what went wrong."], ["m", "Play with the forecaster on the AI agents page."]],
        journey: () => [["", "2018–2023  Nepal   B.E. Chemical Engineering, labs, brewery internship\n2024–2025  Japan   Chemical engineer, IMAC Engineering\n2025–now   USA     Ph.D., University of Kansas; TA for C&PE 511"]],
        languages: () => [["", "नेपाली (native) · English (fluent) · हिन्दी (fluent) · 日本語 (conversational)"]],
        poster: () => [["", "MW413 · ACS Midwest Regional Meeting · 27 Oct 2026\n“Balancing divalent ion–functional group interactions in the polarizable Drude force field”"], ["m", "Opening it…"], () => { location.href = "research.html#poster"; }],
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

  // ---------------- poster lightbox, copy, nav, print, reveal ----------------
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
    const nav = document.querySelector(".top nav"), here = nav && nav.querySelector("[aria-current]");
    if (here) nav.scrollLeft = here.offsetLeft - nav.offsetLeft - 40;        // on a phone, bring the current page's link into view
    // print everything, including the parts that are closed on screen
    let shutAgain = [];
    addEventListener("beforeprint", () => { shutAgain = [...document.querySelectorAll("details:not([open])")]; shutAgain.forEach(d => { d.open = true; }); });
    addEventListener("afterprint", () => { shutAgain.forEach(d => { d.open = false; }); });
    if (!still && "IntersectionObserver" in window) {
      const items = document.querySelectorAll(".pillars a, .poster-grid > *, .list li, .shell-win");
      const rio = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { const t = e.target; t.classList.add("in-view"); rio.unobserve(t); setTimeout(() => { t.classList.remove("rv", "in-view"); t.style.transitionDelay = ""; }, 1000); } }), { rootMargin: "0px 0px -8% 0px" });
      items.forEach((it, i) => { it.classList.add("rv"); it.style.transitionDelay = `${(i % 4) * 70}ms`; rio.observe(it); });
    }
  }
}
