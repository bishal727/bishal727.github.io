// Bishal Lamichhane personal site.
// Parts: rotating tagline, hydration-shell lab (hero), Gaussian-process agent demo, scale explorer,
// journey route, poster lightbox, nav highlight. Plain JS, no libraries.
{
  const $ = id => document.getElementById(id);
  const NS = "http://www.w3.org/2000/svg";
  const el = (n, a = {}) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); return e; };
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const yr = $("yr"); if (yr) yr.textContent = new Date().getFullYear();

  // ---------------- rotating tagline ----------------
  {
    const words = ["simulations of ions in water", "AI agents that learn from failure", "chemical processes, flowsheet to plant", "ai"];
    const w = $("rotWord"), cols = ["#7fd6ff", "#ff8a7c", "#ffcf4a"]; let i = 0, n = words[0].length, dir = -1, hold = 0;
    if (w && still) setInterval(() => { i = (i + 1) % words.length; w.textContent = words[i]; w.style.setProperty("--rw", cols[i]); }, 4000);
    else if (w) setInterval(() => {
      if (hold > 0) { hold--; return; }
      n += dir;
      if (n <= 0) { dir = 1; i = (i + 1) % words.length; w.style.setProperty("--rw", cols[i]); }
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
      Mg: { n: 6, rs: 150, ri: 56, grad: "url(#gMg)", txt: "#05324a", base: 5.2, Ea: 10.5,
            note: "Mg²⁺ grips six waters so tightly that in real water each stays about a microsecond." },
      Ca: { n: 8, rs: 172, ri: 70, grad: "url(#gCa)", txt: "#4a3000", base: 1.4, Ea: 2.5,
            note: "Ca²⁺ is bigger and looser: seven or eight waters, swapped in about a nanosecond." },
    };
    let ion = "Mg", T = 298, swaps = 0;

    function water(parent) {
      const g = el("g");
      const h1 = el("circle", { r: 9, fill: "url(#gH)" }), h2 = el("circle", { r: 9, fill: "url(#gH)" });
      g.append(h1, h2, el("circle", { r: 17, fill: "url(#gO)" })); parent.append(g);
      return { g, h1, h2, ph: Math.random() * 6.283, z: 0 };
    }
    function place(m, x, y, z, dir, op) {
      const s = 0.72 + 0.28 * (z + 1) / 2, a1 = dir - 0.95, a2 = dir + 0.95;
      m.g.setAttribute("transform", `translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${s.toFixed(3)})`);
      m.h1.setAttribute("cx", (Math.cos(a1) * 19).toFixed(1)); m.h1.setAttribute("cy", (Math.sin(a1) * 19).toFixed(1));
      m.h2.setAttribute("cx", (Math.cos(a2) * 19).toFixed(1)); m.h2.setAttribute("cy", (Math.sin(a2) * 19).toFixed(1));
      m.g.setAttribute("opacity", (op ?? (0.55 + 0.45 * (z + 1) / 2)).toFixed(2));
      m.z = z; m.x = x; m.y = y;
    }
    function dirs(n) {
      if (n === 6) return [[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]];
      const out = [], h = 0.5, r = Math.sqrt(1 - h * h);            // square antiprism
      for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2; out.push([r * Math.cos(a), h, r * Math.sin(a)]); }
      for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + Math.PI / 4; out.push([r * Math.cos(a), -h, r * Math.sin(a)]); }
      return out;
    }

    // ion
    const ionG = el("g");
    ionG.append(el("ellipse", { cx: C.x + 10, cy: C.y + 76, rx: 52, ry: 10, fill: "#000", opacity: 0.18 }));
    const ionC = el("circle", { cx: C.x, cy: C.y });
    const ionE = el("circle", { cx: C.x, cy: C.y, fill: "none", stroke: "#ffffff", "stroke-opacity": 0.45, "stroke-width": 2 });
    const ionT = el("text", { x: C.x, y: C.y + 10, "text-anchor": "middle", "font-family": "Fraunces, Georgia, serif", "font-size": 30, "font-weight": 600 });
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
    function speed() {                       // rough Arrhenius factor relative to 298 K
      return Math.exp(ION[ion].Ea / 0.0019872 * (1 / 298 - 1 / T));
    }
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
      let best = 0, bd = 1e9;                 // nearest bulk water to that slot takes its place
      const sm = slots[si].m;
      bulk.forEach((b, i) => { const d = (b.m.x - sm.x) ** 2 + (b.m.y - sm.y) ** 2; if (d < bd) { bd = d; best = i; } });
      ex = { si, bi: best, t: 0, from: { x: bulk[best].m.x, y: bulk[best].m.y } };
    }
    function frame(now) {
      const dt = Math.min((now - last) / 1000, 0.05); last = now;
      const I = ION[ion], tt = now / 1000;
      const jig = 2 + (T - 280) / 120 * 5;
      const ry = still ? 0.6 : tt * 0.3, rx = 0.45;
      const cy = Math.cos(ry), sy = Math.sin(ry), cx = Math.cos(rx), sx = Math.sin(rx);
      // swap clock
      if (!still) {
        nextAt -= dt * Math.pow(speed(), 0.45);
        if (nextAt <= 0 && !ex) { startSwap(); nextAt = I.base * (0.6 + Math.random() * 0.8); }
      }
      // bulk drift
      bulk.forEach((b, i) => {
        if (ex && ex.bi === i) return;
        if (!still) b.a += b.w * dt;
        const rr = b.r + Math.sin(tt * 1.3 + b.m.ph) * jig;
        place(b.m, C.x + Math.cos(b.a) * rr, C.y + Math.sin(b.a) * rr * 0.92, -0.2, b.a + Math.sin(tt + b.m.ph), 0.55);
      });
      // shell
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
          if (ex.t >= 1) {                    // roles swap: the incomer joins the shell, the leaver joins the bulk
            const leaver = s.m; s.m = b.m; b.m = leaver;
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
      if (!still) requestAnimationFrame(frame);
    }
    if (svg) {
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

  // ---------------- Gaussian-process agent demo ----------------
  {
    const svg = $("gp");
    const truth = x => 0.55 * Math.sin(6.2 * x + 0.4) + 0.25 * Math.sin(15 * x) + 0.1;
    const LO = 0.55, HI = 0.85, YMIN = -1, YMAX = 1.25;
    const ell = 0.075, sf2 = 0.35, sn2 = 2e-4, m0 = 0.1;
    let pts = [], showTruth = false;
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
    function run(x) {
      x = Math.min(0.995, Math.max(0.005, x));
      pts.push({ x, y: truth(x) + (Math.random() - 0.5) * 0.02 });
      draw();
    }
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
    function draw() {
      if (!svg) return;
      const W = svg.clientWidth || 600, H = svg.clientHeight || 320, ml = 16, mr = 14, mt = 14, mb = 30;
      const X = x => ml + x * (W - ml - mr), Y = y => mt + (YMAX - y) / (YMAX - YMIN) * (H - mt - mb);
      svg.setAttribute("viewBox", `0 0 ${W} ${H}`); svg.textContent = "";
      svg.append(el("rect", { x: ml, y: Y(HI), width: W - ml - mr, height: Y(LO) - Y(HI), fill: "#7fd6ff", opacity: 0.13 }));
      const gz = el("text", { x: W - mr - 6, y: Y(HI) - 6, "text-anchor": "end" }); gz.textContent = "good zone: matches experiment"; svg.append(gz);
      const xs = Array.from({ length: 160 }, (_, i) => i / 159), P = posterior(xs);
      const up = xs.map((x, i) => `${X(x).toFixed(1)},${Y(Math.min(YMAX, P[i].mu + 2 * P[i].sd)).toFixed(1)}`);
      const dn = xs.map((x, i) => `${X(x).toFixed(1)},${Y(Math.max(YMIN, P[i].mu - 2 * P[i].sd)).toFixed(1)}`).reverse();
      svg.append(el("polygon", { points: up.concat(dn).join(" "), fill: "#2aa3dc", opacity: 0.28 }));
      if (showTruth) svg.append(el("polyline", { points: xs.map(x => `${X(x).toFixed(1)},${Y(truth(x)).toFixed(1)}`).join(" "), fill: "none", stroke: "#ffffff", "stroke-width": 2, "stroke-dasharray": "5 6", opacity: 0.8 }));
      svg.append(el("polyline", { points: xs.map((x, i) => `${X(x).toFixed(1)},${Y(P[i].mu).toFixed(1)}`).join(" "), fill: "none", stroke: "#7fd6ff", "stroke-width": 2.5 }));
      svg.append(el("line", { x1: ml, x2: W - mr, y1: H - mb, y2: H - mb, stroke: "#ffffff33" }));
      const xl = el("text", { x: ml, y: H - 9 }); xl.textContent = "force-field setting →"; svg.append(xl);
      const yl = el("text", { x: W - mr, y: H - 9, "text-anchor": "end" }); yl.textContent = "blue band = agent’s 95 % belief"; svg.append(yl);
      pts.forEach((p, i) => {
        const good = p.y >= LO && p.y <= HI;
        svg.append(el("circle", { cx: X(p.x), cy: Y(p.y), r: i === pts.length - 1 ? 8 : 6.5, fill: good ? "#7fd6ff" : "#ff6b5a", stroke: "#08202f", "stroke-width": 2 }));
      });
      const good = pts.filter(p => p.y >= LO && p.y <= HI).length;
      $("score").textContent = `Runs ${pts.length} · good results ${good}`;
    }
    if (svg) {
      const reset = () => { pts = []; run(0.12); run(0.86); };
      svg.addEventListener("click", e => { const r = svg.getBoundingClientRect(); run((e.clientX - r.left - 16) / (r.width - 30)); });
      $("agentBtn").addEventListener("click", agentPick);
      $("resetBtn").addEventListener("click", reset);
      $("truthChk").addEventListener("change", e => { showTruth = e.target.checked; draw(); });
      const ro = new ResizeObserver(draw); ro.observe(svg);
      reset();
    }
  }

  // ---------------- scale explorer ----------------
  {
    const S = [
      { tick: "1 Å", sub: "ions", c: "sim", name: "Ångström scale: ions and their water", art: "ion", cards: [
        ["Ph.D. research · 2025 –", "Better models of metal ions", "More faithful computer models of how Mg²⁺ and Ca²⁺ behave in water and around biomolecules. More here once it is published.", "sim"],
        ["CPE 715 · 2026", "AI agents that learn from failure", "A forecaster and a detective that make molecular simulations more reliable. Try it above.", "ai"] ] },
      { tick: "1 nm", sub: "nanomaterials", c: "lab", name: "Nanometre scale: carbon nanomaterials", art: "nano", cards: [
        ["2023", "Graphene in perovskite films", "Graphene-based nanomaterials made and characterized, then built into perovskite films for better transport and stability.", "lab"],
        ["2022 – 2023", "Carbon nanotube composites", "Nanotubes grown from several carbon sources and added to glass-fibre composites to make them stronger.", "lab"] ] },
      { tick: "1 µm", sub: "pores", c: "lab", name: "Micrometre scale: pores and surfaces", art: "pore", cards: [
        ["2022 – 2023", "Biochar against dye effluents", "Biochar adsorbents for textile and carpet wastewater, with adsorption kinetics and thermodynamics.", "lab"],
        ["Coursework", "Diffusion modelling", "Modelling and simulation of a diffusion process.", "sim"] ] },
      { tick: "10 cm", sub: "devices", c: "lab", name: "Device scale: things you can hold", art: "sun", cards: [
        ["KOICA-funded project · 2023", "Solar heat for cold climates", "Durability and performance tests of selective-coating solar collectors and solar hand warmers.", "lab"],
        ["Coursework", "Portable water filter", "Design of a portable water filtration unit.", "proc"] ] },
      { tick: "10 m", sub: "units", c: "proc", name: "Unit scale: columns and reactors", art: "column", cards: [
        ["Coursework", "Carbon capture stripper", "Design of the stripping section of a CO₂ capture unit.", "proc"],
        ["Coursework", "Tartaric acid from tamarind", "A process to extract tartaric acid from tamarind pulp.", "proc"],
        ["Coursework", "CFD studies", "Computational fluid dynamics of flow problems.", "sim"] ] },
      { tick: "100 m", sub: "plants", c: "proc", name: "Plant scale: whole processes", art: "plant", cards: [
        ["Industry, Japan · 2024 – 2025", "Hydrogen from city gas", "PFDs, P&IDs and heat and material balances for making hydrogen from methane (13A gas).", "proc"],
        ["B.E. thesis · 2023", "Algae to biofuels: does it pay?", "Techno-economics of turning algal biomass into biodiesel and bioethanol.", "proc"],
        ["Internship · 2020", "Running a brewery", "Wort, yeast, CO₂ and wastewater quality checks at Gorkha Brewery.", "proc"] ] },
    ];
    const ART = {
      ion: `<svg viewBox="0 0 300 300"><circle cx="150" cy="150" r="48" fill="url(#aIon)"/>${[0,1,2,3,4,5].map(i => { const a = i * Math.PI / 3, x = 150 + Math.cos(a) * 100, y = 150 + Math.sin(a) * 100; return `<circle cx="${x}" cy="${y}" r="22" fill="#d23a28"/><circle cx="${x + Math.cos(a - .9) * 24}" cy="${y + Math.sin(a - .9) * 24}" r="11" fill="#e8eef2"/><circle cx="${x + Math.cos(a + .9) * 24}" cy="${y + Math.sin(a + .9) * 24}" r="11" fill="#e8eef2"/>`; }).join("")}<defs><radialGradient id="aIon" cx="35%" cy="30%"><stop offset="0" stop-color="#e9f8ff"/><stop offset="1" stop-color="#2aa3dc"/></radialGradient></defs></svg>`,
      nano: `<svg viewBox="0 0 300 300"><g stroke="#7fd6ff" stroke-width="3" fill="none" opacity=".9">${Array.from({ length: 6 }, (_, r) => Array.from({ length: 6 }, (_, c) => { const x = 30 + c * 48 + (r % 2) * 24, y = 30 + r * 42; return `<path d="M${x} ${y - 16} l14 8 v16 l-14 8 l-14 -8 v-16 z"/>`; }).join("")).join("")}</g><rect x="40" y="196" width="220" height="56" rx="28" fill="#0f4a6e" stroke="#ff6b5a" stroke-width="3"/><g stroke="#ff6b5a" stroke-width="2" opacity=".7">${Array.from({ length: 9 }, (_, i) => `<path d="M${64 + i * 22} 200 v48"/>`).join("")}</g></svg>`,
      pore: `<svg viewBox="0 0 300 300"><path d="M60 90 C 90 30, 220 30, 245 95 S 260 240, 170 255 S 20 210, 60 90 Z" fill="#3b2a1e"/><g fill="#0b3550">${[[110,110,22],[175,95,16],[200,160,26],[130,180,18],[95,150,12],[165,215,14]].map(([x,y,r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join("")}</g><g fill="#ff6b5a">${[[110,110],[200,160],[130,180],[30,60],[270,70],[260,250],[40,250],[175,95]].map(([x,y]) => `<circle cx="${x}" cy="${y}" r="6"/>`).join("")}</g><text x="150" y="290" text-anchor="middle" fill="#cfe6f3" font-size="15" font-family="Inter,sans-serif">dye molecules trapped in pores</text></svg>`,
      sun: `<svg viewBox="0 0 300 300"><circle cx="230" cy="70" r="34" fill="#ffcf4a"/><g stroke="#ffcf4a" stroke-width="4">${Array.from({ length: 8 }, (_, i) => { const a = i * Math.PI / 4; return `<path d="M${230 + Math.cos(a) * 44} ${70 + Math.sin(a) * 44} L${230 + Math.cos(a) * 58} ${70 + Math.sin(a) * 58}"/>`; }).join("")}</g><path d="M40 230 L170 150 L230 190 L100 270 Z" fill="#1d6e9c" stroke="#7fd6ff" stroke-width="3"/><g stroke="#7fd6ff" stroke-width="2" opacity=".6"><path d="M72 250 L200 170"/><path d="M58 240 L186 160"/><path d="M86 260 L214 180"/></g><rect x="200" y="225" width="70" height="46" rx="14" fill="#ff6b5a"/></svg>`,
      column: `<svg viewBox="0 0 300 300"><rect x="120" y="30" width="60" height="240" rx="30" fill="#1d6e9c"/><g stroke="#7fd6ff" stroke-width="3">${Array.from({ length: 7 }, (_, i) => `<path d="M126 ${70 + i * 28} H174"/>`).join("")}</g><path d="M180 60 H240 V120" fill="none" stroke="#ff6b5a" stroke-width="6"/><path d="M60 200 H120" stroke="#ff6b5a" stroke-width="6"/><circle cx="240" cy="140" r="22" fill="none" stroke="#7fd6ff" stroke-width="5"/></svg>`,
      plant: `<svg viewBox="0 0 300 300"><rect x="0" y="240" width="300" height="60" fill="#071f30"/><rect x="30" y="130" width="40" height="110" rx="20" fill="#1d6e9c"/><rect x="90" y="170" width="70" height="70" rx="10" fill="#2aa3dc"/><circle cx="210" cy="200" r="40" fill="#1d6e9c"/><rect x="250" y="80" width="18" height="160" fill="#0f4a6e"/><path d="M70 160 H90 M160 200 H170 M250 120 H200 V160" fill="none" stroke="#ff6b5a" stroke-width="5"/><g fill="#cfe6f3" opacity=".6"><circle cx="252" cy="62" r="10"/><circle cx="238" cy="42" r="13"/><circle cx="216" cy="22" r="16"/></g></svg>`,
    };
    const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
    const range = $("scale"), ticks = $("ticks");
    if (range) {
      const NAMES = { sim: "Simulation", ai: "AI agents", proc: "Process engineering", lab: "Lab research" };
      ticks.innerHTML = S.map((s, i) => `<li data-i="${i}" class="c-${s.c}" style="left:${(i / (S.length - 1) * 100).toFixed(2)}%"><b>${esc(s.tick)}</b><span>${esc(s.sub)}</span></li>`).join("");
      const show = i => {
        const s = S[i]; range.value = i; range.setAttribute("aria-valuetext", s.name);
        const view = range.closest("section"); $("scaleGhost").textContent = s.tick; ["sim", "ai", "proc", "lab"].forEach(c => view.classList.toggle("c-" + c, c === s.c));
        $("scaleName").textContent = s.name; $("scaleArt").innerHTML = ART[s.art];
        $("cards").innerHTML = s.cards.map(([k, h, p, c]) => `<article class="c-${c}"><p class="pill">${esc(NAMES[c])} · ${esc(k)}</p><h3>${esc(h)}</h3><p>${esc(p)}</p></article>`).join("");
        [...ticks.children].forEach((li, j) => li.classList.toggle("on", j === i));
      };
      range.addEventListener("input", () => show(+range.value));
      ticks.addEventListener("click", e => { const li = e.target.closest("li"); if (li) show(+li.dataset.i); });
      show(0);
      addEventListener("claude:export", e => e.detail?.setRows?.("#cards", S.flatMap(s => s.cards.map(([k, h, p, c]) => ({ Scale: s.tick, Kind: NAMES[c], Project: h, When: k, About: p })))));
    }
  }

  // ---------------- journey route ----------------
  {
    const svg = $("route"), path = $("routePath"), plane = $("plane");
    if (svg && path) {
      const stops = { np: [110, 150, "Nepal", "lab"], jp: [520, 120, "Japan", "proc"], us: [890, 90, "USA", "sim"] };
      const total = path.getTotalLength(), at = {};
      for (const key in stops) {
        const [x, y] = stops[key]; let best = 0, bd = 1e9;
        for (let l = 0; l <= total; l += 2) { const p = path.getPointAtLength(l), d = (p.x - x) ** 2 + (p.y - y) ** 2; if (d < bd) { bd = d; best = l; } }
        at[key] = best;
        const c = el("circle", { cx: x, cy: y, r: 13, class: `city c-${stops[key][3]}`, "data-s": key }); svg.append(c);
        const t = el("text", { x, y: y + (key === "jp" ? 42 : -26), "text-anchor": "middle" }); t.textContent = stops[key][2]; svg.append(t);
        c.addEventListener("click", () => select(key));
      }
      svg.append(plane);
      let cur = at.us, anim = 0;
      const put = l => { const p = path.getPointAtLength(l); plane.setAttribute("cx", p.x); plane.setAttribute("cy", p.y); };
      const tabs = [...document.querySelectorAll(".stops button")], roles = [...document.querySelectorAll("#roles article")];
      function select(key) {
        tabs.forEach(b => b.setAttribute("aria-selected", String(b.dataset.s === key)));
        roles.forEach(r => { r.hidden = r.dataset.s !== key; });
        svg.querySelectorAll(".city").forEach(c => { c.classList.toggle("on", c.dataset.s === key); c.setAttribute("r", c.dataset.s === key ? 17 : 12); });
        plane.setAttribute("class", "c-" + stops[key][3]);
        const from = cur, to = at[key], t0 = performance.now(), dur = still ? 1 : 900;
        cancelAnimationFrame(anim);
        const step = now => { const p = Math.min((now - t0) / dur, 1), e = p * p * (3 - 2 * p); cur = from + (to - from) * e; put(cur); if (p < 1) anim = requestAnimationFrame(step); };
        anim = requestAnimationFrame(step);
      }
      tabs.forEach(b => b.addEventListener("click", () => select(b.dataset.s)));
      put(cur); select("us");
    }
  }

  // ---------------- poster lightbox, copy, nav ----------------
  {
    const lb = $("lightbox"), open = $("posterOpen"), close = $("posterClose");
    if (lb && open) {
      const shut = () => { lb.hidden = true; open.focus(); };
      open.addEventListener("click", () => { lb.hidden = false; close.focus(); });
      close.addEventListener("click", shut);
      lb.addEventListener("click", e => { if (e.target === lb) shut(); });
      addEventListener("keydown", e => { if (e.key === "Escape" && !lb.hidden) shut(); });
    }
    const cp = $("copyMail");
    if (cp) cp.addEventListener("click", async () => {
      try { await navigator.clipboard.writeText("bishallamichhane09@gmail.com"); cp.textContent = "Copied"; }
      catch { cp.textContent = "Select the address to copy"; }
      setTimeout(() => { cp.textContent = "Copy"; }, 2000);
    });
    const links = [...document.querySelectorAll(".top nav a")];
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) links.forEach(a => a.classList.toggle("on", a.getAttribute("href") === "#" + e.target.id));
    }), { rootMargin: "-45% 0px -50% 0px" });
    document.querySelectorAll("main section[id]").forEach(s => io.observe(s));
  }
}
