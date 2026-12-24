// Glossy atoms for the site. Every atom is a true sphere, ray-traced per pixel in WebGL2 under a small studio-light
// set-up: clear-coat reflections, soft shadows, and neighbouring atoms mirrored in each other. No libraries.
// Browsers without WebGL2 get shaded 2D balls instead.
//
//   Atoms.draw(ctx, w, h, scale, balls, sticks, haze)
//
// draws onto a 2D canvas context whose units are CSS pixels (x right, y down, z towards the viewer).
//   balls:  { x, y, z, r, c, fog, from, n, tag }   c = Atoms.C colour, fog 0..1 fades into the haze colour,
//           from / n = the range of balls that shade and mirror this one, tag = text printed on the ball
//   sticks: { a, b, r, c }                         a and b are balls
const Atoms = (() => {
  // standard element colours (oxygen red, hydrogen white, carbon dark grey); the two ions keep the site's blue and gold
  const C = { O: [200, 14, 32], H: [212, 213, 218], C: [52, 54, 62], Mg: [36, 82, 190], Ca: [226, 160, 30], bond: [120, 122, 132] };
  const TAG_FONT = "'Site Sans', 'Segoe UI', system-ui, Arial, sans-serif";
  const TAGS = { Mg: ["Mg²⁺", "#FFFFFF"], Ca: ["Ca²⁺", "#2E1F02"] };
  const DEPTH = 1200;        // half of the z range, in CSS pixels
  const MAXB = 1024;         // most balls in one drawing

  // ---- water: O–H 0.957 Å, H–O–H 104.5°. u = direction of the dipole (O towards the hydrogens), p = in-plane unit vector ⟂ u
  const HC = 0.9572 * Math.cos(52.26 * Math.PI / 180), HS = 0.9572 * Math.sin(52.26 * Math.PI / 180);
  const R = { O: 0.74, H: 0.47 };          // drawn radii in Å: about half the van der Waals size, so the structure stays visible
  const water = (o, u, p) => [
    { e: "O", x: o[0], y: o[1], z: o[2] },
    { e: "H", x: o[0] + u[0] * HC + p[0] * HS, y: o[1] + u[1] * HC + p[1] * HS, z: o[2] + u[2] * HC + p[2] * HS },
    { e: "H", x: o[0] + u[0] * HC - p[0] * HS, y: o[1] + u[1] * HC - p[1] * HS, z: o[2] + u[2] * HC - p[2] * HS },
  ];
  // small vector helpers
  const norm = v => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const perp = (u, p) => { const d = dot(u, p); return norm([p[0] - u[0] * d, p[1] - u[1] * d, p[2] - u[2] * d]); };   // p made ⟂ u
  const spin = (v, k, a) => { const c = Math.cos(a), s = Math.sin(a), d = dot(k, v) * (1 - c), x = cross(k, v); return [0, 1, 2].map(i => v[i] * c + x[i] * s + k[i] * d); };
  const rand = () => { const z = Math.random() * 2 - 1, a = Math.random() * 6.2832, r = Math.sqrt(1 - z * z); return [r * Math.cos(a), r * Math.sin(a), z]; };

  // ---- WebGL ----
  const VS = `#version 300 es
  precision highp float; precision highp int;
  layout(location=0) in vec2 q;
  layout(location=1) in vec4 iA;   // ball: centre, radius      stick: end a, radius
  layout(location=2) in vec4 iB;   // ball: -, -, -, -1         stick: end b, 1
  layout(location=3) in vec4 iC;   // colour, fog
  layout(location=4) in vec4 iD;   // from, n, own index, tag
  uniform vec2 uSize;
  out vec2 vP; flat out vec4 A, B, K, D;
  void main() {
    vec2 lo = iA.xy, hi = iA.xy;
    if (iB.w > 0.) { lo = min(lo, iB.xy); hi = max(hi, iB.xy); }
    lo -= iA.w + 1.; hi += iA.w + 1.;
    vP = mix(lo, hi, q); A = iA; B = iB; K = iC; D = iD;
    gl_Position = vec4(vP.x / uSize.x * 2. - 1., 1. - vP.y / uSize.y * 2., 0., 1.);
  }`;
  const FS = `#version 300 es
  precision highp float; precision highp int; precision highp sampler2D;
  in vec2 vP; flat in vec4 A, B, K, D;
  uniform float uPx, uDepth; uniform vec3 uHaze; uniform sampler2D uBalls, uTag;
  out vec4 frag;
  const vec3 L = vec3(-.46, .68, .57);                       // key light: upper left, in front (y up here)
  float box(vec2 p, vec2 c, vec2 h, float s) { vec2 d = abs(p - c) - h; return (1. - smoothstep(-s, s, d.x)) * (1. - smoothstep(-s, s, d.y)); }
  // the studio: warm floor, bright ceiling, one big window-like softbox, a strip light on the right, a low fill
  vec3 studio(vec3 d) {
    float up = d.y * .5 + .5;
    vec3 c = mix(vec3(.20, .18, .17), vec3(.62, .66, .74), smoothstep(.15, .95, up));
    c *= .75 + .25 * smoothstep(-1., .4, d.z);
    vec3 l = normalize(L), t = normalize(cross(vec3(0, 1, 0), l)), b = cross(l, t);
    float f = dot(d, l);
    if (f > 0.) {
      vec2 p = vec2(dot(d, t), dot(d, b)) / f;
      float w = box(p, vec2(0), vec2(.40, .46), .05);
      w *= 1. - .8 * box(p, vec2(0), vec2(.016, 1.), .012);    // window bar
      c += vec3(7.2, 7., 6.7) * w;
    }
    c += vec3(1.5, 1.7, 2.1) * box(vec2(atan(d.x, d.z), d.y), vec2(1.75, .1), vec2(.16, .62), .10);
    c += vec3(.5, .42, .36) * smoothstep(.75, 1., dot(d, normalize(vec3(.35, -.85, .3))));
    return c;
  }
  vec3 ambient(vec3 n) { return mix(vec3(.19, .18, .19), vec3(.56, .59, .66), smoothstep(-.9, .9, n.y)) + .10 * max(n.z, 0.); }
  void main() {
    vec3 P, N; float cov; int self = -1;
    vec3 base = K.rgb;
    if (B.w < 0.) {
      vec2 d = vP - A.xy; float r = A.w, l = length(d);
      cov = clamp((r - l) / uPx + .5, 0., 1.); if (cov <= 0.) discard;
      d *= min(1., r * .9995 / max(l, 1e-5));
      float z = sqrt(max(r * r - dot(d, d), 0.));
      P = vec3(A.xy + d, A.z + z); N = vec3(d, z) / r; self = int(D.z);
      if (D.w > .5) {                                          // name printed on the ball, under the gloss
        vec2 uv = d / r * .5 + .5;
        float a = texture(uTag, vec2((uv.x + D.w - 1.) * .5, uv.y)).a;
        base = mix(base, D.w > 1.5 ? vec3(.027, .013, .001) : vec3(1.), a);
      }
    } else {                                                   // round stick from a to b, seen along z
      vec3 ax = B.xyz - A.xyz; float len = length(ax); ax /= len;
      vec3 o = vec3(vP, 0.) - vec3(A.xy, A.z), v = vec3(0, 0, 1);
      float dv = ax.z, a = 1. - dv * dv; if (a < 1e-4) discard;
      vec3 m = o - ax * dot(o, ax), w = v - ax * dv;
      vec2 side = normalize(vec2(-ax.y, ax.x)); float off = abs(dot(vP - A.xy, side));
      cov = clamp((A.w - off) / uPx + .5, 0., 1.); if (cov <= 0.) discard;
      float bb = dot(m, w), h = max(bb * bb - a * (dot(m, m) - A.w * A.w), 0.), t = (-bb + sqrt(h)) / a;
      vec3 q = o + v * t; float s = dot(q, ax); if (s < 0. || s > len) discard;
      P = q + A.xyz; N = normalize(q - ax * s);
    }
    gl_FragDepth = clamp(.5 - P.z / uDepth * .5, 0., 1.);
    // light everything in a y-up frame
    vec3 n = vec3(N.x, -N.y, N.z), l = normalize(L), r = reflect(vec3(0, 0, -1), n);
    vec3 lw = vec3(l.x, -l.y, l.z), rw = vec3(r.x, -r.y, r.z);
    float ao = 1., sh = 1., hit = 1e9; vec3 hn = vec3(0), hc = vec3(0);
    int i0 = int(D.x), i1 = i0 + int(D.y);
    for (int i = i0; i < i1; i++) {
      if (i == self) continue;
      vec4 s = texelFetch(uBalls, ivec2(i, 0), 0); vec3 c = s.xyz - P; float d2 = dot(c, c), rr = s.w * s.w;
      float dl = sqrt(d2), nl = dot(N, c) / dl;
      ao *= 1. - .85 * clamp(nl * .85 + .15, 0., 1.) * min(rr / d2, 1.);
      float tl = dot(c, lw);                                   // soft shadow of the key light
      if (tl > 0.) { float m = sqrt(max(d2 - tl * tl, 0.)); sh *= smoothstep(-.22, .22, (m - s.w) / (tl + s.w * .5)); }
      float tr = dot(c, rw), q = rr - d2 + tr * tr;            // mirror image of the neighbour
      if (q > 0. && tr > 0.) { float t = tr - sqrt(q); if (t > 0. && t < hit) { hit = t; hn = (rw * t - c) / s.w; hc = texelFetch(uBalls, ivec2(i, 1), 0).rgb; } }
    }
    float ndl = max(dot(n, l), 0.);
    vec3 lit = ambient(n) * ao + vec3(1.35, 1.3, 1.24) * ndl * sh;
    vec3 col = base * lit;
    col += base * base * .10 * (1. - ndl);                     // a little light carried through the material
    float F = .05 + .60 * pow(1. - max(n.z, 0.), 4.5);
    vec3 env = studio(r);
    if (hit < 1e8) { vec3 m = vec3(hn.x, -hn.y, hn.z); env = mix(env, hc * (ambient(m) + 1.6 * max(dot(m, l), 0.)), D.y > 60. ? .3 : .6); }
    else env *= mix(.45, 1., ao);
    col += env * F * 1.15;
    col = col * (1. + col * .10) / (1. + col * .42);           // soft highlight roll-off
    col = pow(clamp(col, 0., 1.), vec3(1. / 2.2));
    col = mix(col, uHaze, K.a);
    frag = vec4(col * cov, cov);
  }`;

  const lin = C => C.map(v => Math.pow(v / 255, 2.2));
  const LIN = new Map();
  const linear = c => { let v = LIN.get(c); if (!v) LIN.set(c, v = lin(c)); return v; };
  let gl = null, cv = null, G = null, dead = false;
  const inst = new Float32Array((MAXB * 3) * 16), tex = new Float32Array(MAXB * 2 * 4);

  function setup() {
    const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o; };
    const pr = gl.createProgram();
    gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) {
      if (!gl.isContextLost()) console.warn("atoms: falling back to 2D", gl.getProgramInfoLog(pr), gl.getAttachedShaders(pr).map(s => gl.getShaderInfoLog(s)).join("\n"));
      return null;
    }
    gl.useProgram(pr);
    const quad = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, quad);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, inst.byteLength, gl.DYNAMIC_DRAW);
    for (let i = 0; i < 4; i++) { gl.enableVertexAttribArray(1 + i); gl.vertexAttribPointer(1 + i, 4, gl.FLOAT, false, 64, i * 16); gl.vertexAttribDivisor(1 + i, 1); }
    const near = f => { gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, f); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); };
    // the two ion names, side by side; drawn again once the web font is in
    const t = document.createElement("canvas"); t.width = 1024; t.height = 512; const g = t.getContext("2d"), tagTex = gl.createTexture();
    const drawTags = () => {
      g.clearRect(0, 0, 1024, 512); g.textAlign = "center"; g.font = "700 158px " + TAG_FONT; g.fillStyle = "#fff";
      g.fillText(TAGS.Mg[0], 262, 308); g.fillText(TAGS.Ca[0], 774, 308);
      gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, tagTex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, t); gl.generateMipmap(gl.TEXTURE_2D); near(gl.LINEAR_MIPMAP_LINEAR);
      gl.activeTexture(gl.TEXTURE0);
    };
    drawTags();
    if (document.fonts) document.fonts.load("700 158px 'Site Sans'", TAGS.Mg[0]).then(drawTags, () => {});
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, MAXB, 2, 0, gl.RGBA, gl.FLOAT, null); near(gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    const u = n => gl.getUniformLocation(pr, n);
    gl.uniform1i(u("uBalls"), 0); gl.uniform1i(u("uTag"), 1); gl.uniform1f(u("uDepth"), DEPTH);
    gl.enable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.enable(gl.SCISSOR_TEST);
    return { size: u("uSize"), px: u("uPx"), haze: u("uHaze") };
  }
  function start() {
    if (cv) return;
    cv = document.createElement("canvas"); cv.width = cv.height = 16;
    gl = cv.getContext("webgl2", { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: "low-power" });
    if (!gl) return;
    cv.addEventListener("webglcontextlost", e => { e.preventDefault(); dead = true; });
    cv.addEventListener("webglcontextrestored", () => { G = setup(); dead = false; document.dispatchEvent(new Event("atomsready")); });
    G = setup();
  }

  function flat(ctx, balls, sticks, haze) {                    // fallback without WebGL2
    const mix = (c, w, f) => c.map((v, i) => Math.round(v * (1 - f) + w[i] * f)), rgb = c => `rgb(${c.join()})`;
    const all = sticks.map(s => ({ s, z: (s.a.z + s.b.z) / 2 })).concat(balls.map(b => ({ b, z: b.z }))).sort((a, b) => a.z - b.z);
    ctx.save(); ctx.lineCap = "round";
    for (const { s, b } of all) {
      if (s) { ctx.strokeStyle = rgb(s.c); ctx.lineWidth = s.r * 2; ctx.beginPath(); ctx.moveTo(s.a.x, s.a.y); ctx.lineTo(s.b.x, s.b.y); ctx.stroke(); continue; }
      const g = ctx.createRadialGradient(b.x - b.r * .35, b.y - b.r * .42, b.r * .05, b.x, b.y, b.r), k = c => rgb(mix(c, haze, b.fog || 0));
      g.addColorStop(0, k(mix(b.c, [255, 255, 255], .9))); g.addColorStop(.22, k(mix(b.c, [255, 255, 255], .25))); g.addColorStop(.6, k(b.c)); g.addColorStop(1, k(mix(b.c, [10, 10, 20], .5)));
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, 6.2832); ctx.fill();
      if (b.tag) { ctx.fillStyle = TAGS[b.tag][1]; ctx.textAlign = "center"; ctx.font = `700 ${b.r * .6}px ${TAG_FONT}`; ctx.fillText(TAGS[b.tag][0], b.x, b.y + b.r * .2); }
    }
    ctx.restore();
  }

  function draw(ctx, w, h, scale, balls, sticks = [], haze = [255, 255, 255]) {
    start();
    if (!G || dead) return flat(ctx, balls, sticks, haze);
    const W = Math.round(w * scale), H = Math.round(h * scale), nb = Math.min(balls.length, MAXB), ns = Math.min(sticks.length, MAXB * 2);
    if (!W || !H) return;
    if (cv.width < W || cv.height < H) { cv.width = Math.max(cv.width, W); cv.height = Math.max(cv.height, H); }
    balls.forEach((b, i) => { b.i = i; });
    for (let i = 0; i < nb; i++) { const b = balls[i]; tex.set([b.x, b.y, b.z, b.r], i * 4); tex.set(linear(b.c), (MAXB + i) * 4); }
    // sticks first, then balls from back to front, so the soft edges blend over what is behind them
    let k = 0;
    for (let i = 0; i < ns; i++, k++) { const s = sticks[i]; inst.set([s.a.x, s.a.y, s.a.z, s.r, s.b.x, s.b.y, s.b.z, 1, ...linear(s.c), s.fog || 0, 0, s.shade || 0, -1, 0], k * 16); }
    for (const b of balls.slice(0, nb).sort((p, q) => p.z - q.z)) inst.set([b.x, b.y, b.z, b.r, 0, 0, 0, -1, ...linear(b.c), b.fog || 0, b.from || 0, b.n || 0, b.i, b.tag === "Mg" ? 1 : b.tag === "Ca" ? 2 : 0], k++ * 16);
    gl.viewport(0, cv.height - H, W, H); gl.scissor(0, cv.height - H, W, H);      // top-left corner of the shared canvas
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, MAXB, 2, gl.RGBA, gl.FLOAT, tex);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, inst, 0, k * 16);
    gl.uniform2f(G.size, w, h); gl.uniform1f(G.px, 1 / scale); gl.uniform3f(G.haze, haze[0] / 255, haze[1] / 255, haze[2] / 255);
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, k);
    ctx.drawImage(cv, 0, 0, W, H, 0, 0, w, h);
  }

  // Å model -> screen balls: px pixels per Å, centre (cx, cy), slight perspective from a camera `far` pixels away
  const project = (atoms, px, cx, cy, far = 1100) => atoms.map(a => {
    const z = a.z * px, f = far / (far - z);
    return { x: cx + a.x * px * f, y: cy + a.y * px * f, z, r: (a.r || R[a.e]) * px * f, c: C[a.e], tag: a.tag, fog: a.fog || 0, from: a.from || 0, n: a.n || 0 };
  });
  return { draw, project, water, C, R, norm, dot, cross, perp, spin, rand };
})();
