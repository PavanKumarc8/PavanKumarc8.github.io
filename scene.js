/* ------------------------------------------------------------------
   The dots. One cloud of points that is a 3D portrait at the top of
   the page and becomes a different object for every chapter.
   Plain WebGL2, no libraries. All motion happens on the graphics card.

   makeScene(canvas, stages)
     stages: [{ el, shape }]  el = the empty box the object sits in
   Colours come from the CSS of the chapter behind each dot:
     --p0 (nearly the background) to --p3 (brightest)
------------------------------------------------------------------- */
const TAU = Math.PI * 2;
const F = 5; // numbers per point: x, y, z, tone, size
const rnd = (() => { let s = 7; return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646; })();

/* ---------- shapes: each fills n points inside about -1..1 ---------- */
const loadPixels = async (src) => {
  const im = new Image();
  im.src = src;
  await im.decode();
  const c = document.createElement("canvas");
  c.width = im.width; c.height = im.height;
  const x = c.getContext("2d", { willReadFrequently: true });
  x.drawImage(im, 0, 0);
  return { w: im.width, h: im.height, d: x.getImageData(0, 0, im.width, im.height).data };
};

/* Points spread over the faces of a list of boxes, by area. */
function boxes(n, list, size) {
  const faces = [];
  for (const b of list) {
    const { x, y, z, w, h, d, tone = 0.5, side = tone * 0.55 } = b;
    const add = (area, t, f) => faces.push({ area: area * (b.dense || 1), t, f });
    add(w * h, tone, (u, v) => [x + (u - 0.5) * w, y + (v - 0.5) * h, z + d / 2]);
    add(w * h * 0.35, side, (u, v) => [x + (u - 0.5) * w, y + (v - 0.5) * h, z - d / 2]);
    add(w * d, b.top ?? Math.min(1, tone * 1.2), (u, v) => [x + (u - 0.5) * w, y + h / 2, z + (v - 0.5) * d]);
    add(w * d * 0.5, side, (u, v) => [x + (u - 0.5) * w, y - h / 2, z + (v - 0.5) * d]);
    add(h * d, side, (u, v) => [x + w / 2, y + (v - 0.5) * h, z + (u - 0.5) * d]);
    add(h * d, side, (u, v) => [x - w / 2, y + (v - 0.5) * h, z + (u - 0.5) * d]);
  }
  const total = faces.reduce((s, f) => s + f.area, 0);
  const out = [];
  for (const f of faces) {
    const k = Math.round((f.area / total) * n);
    // A low-discrepancy sequence keeps the spacing even, like print dots.
    for (let i = 0; i < k; i++) {
      const p = f.f((i * 0.7548776662 + 0.5) % 1, (i * 0.5698402910 + 0.5) % 1);
      out.push(p[0], p[1], p[2], f.t, size);
    }
  }
  return out;
}

const SHAPES = {
  /* the portrait: tone and depth come from assets/face.png */
  async face(n) {
    const { w, h, d } = await loadPixels(new URL("assets/face.png", import.meta.url).href);
    let solid = 0;
    for (let i = 2; i < d.length; i += 4) if (d[i] > 128) solid++;
    const step = Math.sqrt(solid / (n * 0.985) / 0.866), out = [];
    for (let r = 0, y = 0; y < h; r++, y += step * 0.866)
      for (let x = (r % 2) * step * 0.5; x < w; x += step) {
        const i = ((y | 0) * w + (x | 0)) * 4;
        if (d[i + 2] < 140) continue;
        // dots shrink to nothing where the photo was cropped
        const soft = (v, a) => Math.min(1, Math.max(0, v / a));
        const fade = soft(1 - y / h, 0.17) * soft(x / w, 0.1) * soft(1 - x / w, 0.1);
        if (fade < 0.06) continue;
        const t = d[i] / 255;
        out.push((x - w / 2) / (h / 2), 1 - (y / h) * 2, (d[i + 1] / 255) * 0.57 - 0.36, t, (step / (h / 2)) * (0.46 + 0.7 * t) * Math.sqrt(fade));
      }
    return out;
  },

  /* a file of code with one line pulled out */
  code(n) {
    const rows = [[0, 5, 3, 4], [1, 4, 6], [1, 3, 2, 5], [2, 7, 3], [2, 3, 4, 2], [3, 6], [2, 5, 5], [1, 2], [0, 1], [0, 4, 7], [1, 6, 2, 3], [1, 3, 5], [2, 4, 4], [0, 1]];
    const list = [], gap = 0.139;
    rows.forEach((r, i) => {
      const y = 0.9 - i * gap, hit = i === 6;
      let x = -0.95 + r[0] * 0.17;
      for (let k = 1; k < r.length; k++) {
        const w = r[k] * 0.118;
        list.push({ x: x + w / 2 + (hit ? 0.1 : 0), y, z: hit ? 0.5 : 0, w, h: hit ? 0.115 : 0.075, d: hit ? 0.1 : 0.05, tone: hit ? 1 : [0.42, 0.66, 0.34][(i + k) % 3], side: hit ? 0.9 : 0.3, dense: hit ? 1.5 : 1 });
        x += w + 0.06;
      }
    });
    return boxes(n, list, 0.0135);
  },

  /* four tickets, sorted into a stack */
  tickets(n) {
    const out = [], per = n / 4;
    for (let k = 0; k < 4; k++) {
      const W = 1.75, H = 0.78, z = 0.62 - k * 0.42, oy = -0.42 + k * 0.28, ox = -0.12 + k * 0.08;
      for (let i = 0, got = 0; got < per && i < per * 2; i++) {
        const u = (i * 0.7548776662 + 0.5) % 1, v = (i * 0.5698402910 + 0.5) % 1;
        const x = (u - 0.5) * W, y = (v - 0.5) * H;
        const notch = (yy) => Math.hypot(x - 0.36, y - yy) < 0.085;
        if (notch(H / 2) || notch(-H / 2)) continue;
        got++;
        const edge = Math.min(W / 2 - Math.abs(x), H / 2 - Math.abs(y)) < 0.028;
        const perf = Math.abs(x - 0.36) < 0.016 && ((y * 12) % 1 + 1) % 1 < 0.55;
        const line = x < 0.2 && x > -0.74 && [0.2, 0.06, -0.08, -0.22].some((l, j) => Math.abs(y - l) < 0.026 && x < -0.74 + [0.55, 0.9, 0.78, 0.4][j]);
        const flag = x > 0.46 && x < 0.76 && Math.abs(y) < 0.13;
        const t = flag ? [1, 0.36, 0.62, 0.5][k] : line ? 0.72 : edge || perf ? 0.66 : 0.2 - k * 0.03;
        out.push(x + ox, y + oy, z + (rnd() - 0.5) * 0.02, t, t > 0.3 ? 0.0165 : 0.0115);
      }
    }
    return out;
  },

  /* ${} cut out of a thick sheet */
  async braces(n) {
    await document.fonts.load('800 200px "Mona Sans"').catch(() => {});
    const c = document.createElement("canvas");
    c.width = 640; c.height = 480;
    const x = c.getContext("2d", { willReadFrequently: true });
    x.font = '700 340px "Mona Sans", sans-serif';
    x.textAlign = "center"; x.textBaseline = "middle";
    x.fillText("${ }", 320, 250);
    const d = x.getImageData(0, 0, 640, 480).data;
    const on = (a, b) => d[((b | 0) * 640 + (a | 0)) * 4 + 3] > 128;
    const inside = [], edge = [];
    for (let j = 2; j < 478; j += 1.5) for (let i = 2; i < 638; i += 1.5) if (on(i, j))
      (on(i - 3, j) && on(i + 3, j) && on(i, j - 3) && on(i, j + 3) ? inside : edge).push([i, j]);
    const out = [], D = 0.42, put = (p, z, t) => out.push((p[0] - 320) / 200, (240 - p[1]) / 200, z, t, 0.0145);
    for (let i = 0; i < n * 0.4; i++) { const p = inside[(i * 7919) % inside.length]; put(p, D / 2, 0.64 + 0.3 * (1 - p[1] / 480)); }
    for (let i = 0; i < n * 0.45; i++) put(edge[(i * 7919) % edge.length], (rnd() - 0.5) * D, 0.34);
    for (let i = 0; i < n * 0.1; i++) put(inside[(i * 6007) % inside.length], -D / 2, 0.15);
    // three dots between the braces: the value that gets filled in
    for (let i = 0; i < n * 0.05; i++) {
      const a = rnd() * TAU, b = Math.acos(2 * rnd() - 1), k = i % 3;
      out.push(0.35 + k * 0.17 + Math.sin(b) * Math.cos(a) * 0.05, -0.02 + Math.sin(b) * Math.sin(a) * 0.05, Math.cos(b) * 0.05, 1, 0.0145);
    }
    return out;
  },

  /* two rooms, and the wall between them */
  rooms(n) {
    const out = [];
    const ball = (cx, cy, cz, r, k, t, s) => {
      for (let i = 0; i < k; i++) {
        const y = 1 - (2 * (i + 0.5)) / k, a = i * 2.399963, q = Math.sqrt(1 - y * y);
        out.push(cx + q * Math.cos(a) * r, cy + y * r, cz + q * Math.sin(a) * r, t * (0.75 + 0.25 * y), s);
      }
    };
    for (const [side, t] of [[-1, 0.95], [1, 0.5]]) {
      const cx = side * 0.72;
      ball(cx, 0, 0, 0.2, n * 0.1, t, 0.016);
      for (let j = 0; j < 9; j++) {
        const a = (j / 9) * TAU + side * 0.3, el = Math.sin(j * 2.1) * 0.75;
        const p = [cx + Math.cos(a) * 0.46, el * 0.62, Math.sin(a) * 0.56];
        ball(p[0], p[1], p[2], 0.062 + (j % 3) * 0.014, n * 0.018, t * 0.92, 0.0145);
        for (let i = 0; i < n * 0.011; i++) { const u = rnd(); out.push(cx + (p[0] - cx) * u, p[1] * u, p[2] * u, t * 0.55, 0.0105); }
      }
    }
    for (let i = 0; i < n * 0.27; i++) {
      const u = (i * 0.7548776662) % 1, v = (i * 0.5698402910) % 1;
      out.push((rnd() - 0.5) * 0.012, (u - 0.5) * 1.8, (v - 0.5) * 1.8, 0.26, 0.0125);
    }
    return out;
  },

  /* a quiet surface behind the lists */
  wave(n) {
    const out = [], cols = Math.round(Math.sqrt(n * 2.6)), rows = Math.round(n / cols);
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
      const x = (i / (cols - 1) - 0.5) * 5.2, z = (j / (rows - 1) - 0.5) * 2.6;
      const y = Math.sin(x * 2.1 + z * 1.2) * 0.13 + Math.sin(z * 3.1 - x * 0.9) * 0.1;
      const near = 1 - Math.min(1, Math.max(0, (z - 0.1) / 0.75)); // gone before the lists start
      if (near > 0.02) out.push(x, y, z, (0.17 + Math.max(-0.12, y * 0.95)) * near, (0.011 + Math.max(0, y) * 0.026) * Math.sqrt(near));
    }
    return out;
  },

  /* five jobs, five steps */
  steps(n) {
    const list = [];
    for (let i = 0; i < 5; i++) {
      const h = 0.24 + i * 0.36;
      list.push({ x: -0.96 + i * 0.48, y: -0.95 + h / 2, z: 0, w: 0.44, h, d: 0.62, tone: 0.42, side: 0.24, top: 0.8 });
    }
    return boxes(n, list, 0.0148);
  },

  /* a tick you can walk around */
  tick(n) {
    const seg = [[-0.82, 0.0, -0.22, -0.6], [-0.22, -0.6, 0.9, 0.66]], T = 0.17, D = 0.36, out = [];
    const L = seg.map((s) => Math.hypot(s[2] - s[0], s[3] - s[1])), sum = L[0] + L[1];
    seg.forEach((s, k) => {
      const ux = (s[2] - s[0]) / L[k], uy = (s[3] - s[1]) / L[k];
      for (let i = 0; i < (n * L[k]) / sum; i++) {
        const u = (i * 0.7548776662) % 1, v = (i * 0.5698402910) % 1;
        const l = u * (L[k] + T * (k ? 1 : 2)) - T * (k ? 1 : 1), f = i % 10;
        const face = f < 5, back = f === 9;
        const a = face || back ? (v - 0.5) * 2 * T : (f % 2 ? T : -T), z = face ? D / 2 : back ? -D / 2 : (v - 0.5) * D;
        out.push(s[0] + ux * l - uy * a, s[1] + uy * l + ux * a, z, face ? 0.98 : back ? 0.2 : 0.46, 0.0148);
      }
    });
    return out;
  },

  /* the earth, turned to India */
  async globe(n) {
    const { w, d } = await loadPixels(new URL("assets/land.png", import.meta.url).href);
    const out = [], k = Math.round(n * 1.55), turn = (82 * Math.PI) / 180, tilt = 0.3;
    const place = (lon, lat, r) => {
      const a = lon - turn, x = Math.cos(lat) * Math.sin(a), y = Math.sin(lat), z = Math.cos(lat) * Math.cos(a);
      return [x * r, (y * Math.cos(tilt) - z * Math.sin(tilt)) * r, (y * Math.sin(tilt) + z * Math.cos(tilt)) * r];
    };
    for (let i = 0; i < k; i++) {
      const y = 1 - (2 * (i + 0.5)) / k, lat = Math.asin(y), lon = ((i * 2.399963) % TAU) - Math.PI;
      const px = d[((((Math.PI / 2 - lat) / Math.PI) * 180) | 0) * w * 4 + (((lon + Math.PI) / TAU) * 360 | 0) * 4];
      const p = place(lon, lat, 1);
      // land is brighter near home; no borders are drawn
      const near = Math.exp(-(Math.pow((lon * 57.3 - 80) / 15, 2) + Math.pow((lat * 57.3 - 19) / 12, 2)));
      if (px > 60) out.push(p[0], p[1], p[2], 0.4 + near * 0.24, 0.0165);
      else if (i % 3 === 0) out.push(p[0], p[1], p[2], 0.1, 0.009);
    }
    // one pin for each city he would work in; the tallest is Vijayawada
    const cities = [[80.65, 16.5, 1], [78.48, 17.4], [77.59, 12.97], [80.27, 13.08], [73.86, 18.52], [72.88, 19.08], [77.2, 28.6], [83.2, 17.7]];
    for (const [lo, la, home] of cities) {
      const lon = (lo * Math.PI) / 180, lat = (la * Math.PI) / 180, up = home ? 0.36 : 0.12, r = home ? 0.05 : 0.021;
      for (let i = 0; i < n * (home ? 0.008 : 0.002); i++) { const p = place(lon, lat, 1 + rnd() * up); out.push(p[0], p[1], p[2], 0.95, 0.012); }
      const c = place(lon, lat, 1 + up);
      for (let i = 0; i < n * (home ? 0.02 : 0.005); i++) { const a = rnd() * TAU, b = Math.acos(2 * rnd() - 1); out.push(c[0] + Math.sin(b) * Math.cos(a) * r, c[1] + Math.sin(b) * Math.sin(a) * r, c[2] + Math.cos(b) * r, 1, 0.015); }
    }
    return out;
  },
};

/* resting angle (x, y), size against its box, and how much it sways */
const POSE = {
  face: { rx: 0, ry: 0, fit: 0.5, sway: 0.1, follow: 0.34 },
  code: { rx: 0.1, ry: -0.56, fit: 0.47, sway: 0.1, follow: 0.3 },
  tickets: { rx: 0.42, ry: -0.5, fit: 0.43, sway: 0.1, follow: 0.3 },
  braces: { rx: 0.08, ry: -0.5, fit: 0.38, sway: 0.2, follow: 0.35 },
  rooms: { rx: 0.2, ry: 0.5, fit: 0.4, sway: 0.2, follow: 0.35 },
  wave: { rx: 0.5, ry: 0.08, fit: 0.92, wide: 0.6, sway: 0.03, follow: 0.1 },
  steps: { rx: 0.35, ry: 0.55, fit: 0.41, sway: 0.08, follow: 0.3 },
  tick: { rx: 0.05, ry: -0.45, fit: 0.42, sway: 0.3, follow: 0.35 },
  globe: { rx: 0, ry: 0, fit: 0.47, sway: 0.22, follow: 0.3 },
};

const VERT = `#version 300 es
precision highp float;
in vec3 pA; in vec2 tA; in vec3 pB; in vec2 tB; in float seed;
uniform vec2 uView; uniform float uDpr, uT, uTime, uWave;
uniform vec3 uCA, uCB; uniform float uSA, uSB; uniform mat3 uRA, uRB;
uniform vec3 uMouse; uniform vec3 uFocA, uFocB;
out float vTone; out float vY;
float hash(float n){ return fract(sin(n)*43758.5453); }
void main(){
  float lag = hash(seed*91.7)*.45;
  float t = smoothstep(0.,1., clamp((uT*1.45 - lag),0.,1.));
  vec3 a = pA, b = pB;
  float ripple = sin(uTime*.9 + pB.x*1.7 + pB.z*2.3)*.06*uWave;
  b.y += ripple;
  vec3 A = uRA*a*uSA + uCA, B = uRB*b*uSB + uCB;
  vec3 p = mix(A,B,t);
  // mid-flight the cloud opens up and turns
  float air = sin(t*3.14159);
  float an = seed*6.2832*3. + t*2.4;
  vec3 drift = vec3(cos(an), sin(an*1.3+seed*9.), sin(an))*(.18+.5*hash(seed*13.3));
  p += drift*air*min(uView.x,uView.y)*.42;
  // idle breathing
  p.xy += vec2(sin(uTime*.7+p.y*.011), cos(uTime*.6+p.x*.009))*mix(uSA,uSB,t)*.006;
  float D = 1.9*max(uView.y, 700.);
  float per = D/(D - p.z);
  vec2 s = (p.xy - uView*.5)*per + uView*.5;
  // the pointer parts the dots
  vec2 m = s - uMouse.xy; float R = .085*uView.y+46.; float f = exp(-dot(m,m)/(R*R))*uMouse.z;
  s += normalize(m+vec2(.001))*f*R*.62;
  per *= 1.+f*.5;
  gl_Position = vec4(s.x/uView.x*2.-1., 1.-s.y/uView.y*2., clamp(-p.z/4000.,-.99,.99), 1.);
  float sA = tA.y*uSA, sB = tB.y*uSB;
  gl_PointSize = max(mix(sA,sB,t)*per*uDpr*(1.-air*.25), 1.1);
  float depthA = clamp((uRA*a).z*.95+.86,0.,1.), depthB = clamp((uRB*b).z*.95+.86,0.,1.);
  float fa = uFocA.z*(1.-smoothstep(uFocA.y*.9,uFocA.y,abs(a.x-uFocA.x)));
  float fb = uFocB.z*(1.-smoothstep(uFocB.y*.9,uFocB.y,abs(b.x-uFocB.x)));
  float ta = mix(tA.x*mix(.3,1.,depthA), min(1.,tA.x*1.5+.2), fa);
  float tb = mix(tB.x*mix(.3,1.,depthB), min(1.,tB.x*1.5+.2), fb);
  vTone = clamp(mix(ta,tb,t),0.,1.);
}`;
const FRAG = `#version 300 es
precision mediump float;
in float vTone; out vec4 o;
uniform float uH; uniform float uTop[4]; uniform float uDim[4]; uniform vec3 uPal[16];
void main(){
  vec2 c = gl_PointCoord-.5; float r = length(c);
  float aa = fwidth(r); float al = 1.-smoothstep(.5-aa,.5,r);
  if(al<.5) discard;
  float y = uH - gl_FragCoord.y; int k = 0;
  for(int i=1;i<4;i++) if(y>=uTop[i]) k=i;
  float v = vTone*3.*uDim[k]; vec3 a,b;
  if(v<1.){a=uPal[k*4];b=uPal[k*4+1];} else if(v<2.){a=uPal[k*4+1];b=uPal[k*4+2];v-=1.;} else {a=uPal[k*4+2];b=uPal[k*4+3];v-=2.;}
  o = vec4(mix(a,b,v),1.);
}`;

const hex = (s) => { const m = s.trim().replace("#", ""); return [0, 2, 4].map((i) => parseInt(m.slice(i, i + 2), 16) / 255); };
const rot = (rx, ry) => { const a = Math.cos(rx), b = Math.sin(rx), c = Math.cos(ry), s = Math.sin(ry);
  // screen y points down, so y is flipped here once
  return new Float32Array([c, -(b * s), -(a * s), 0, -a, b, s, b * c, a * c]); };

export function makeScene(canvas, stages, { still = false } = {}) {
  const gl = canvas.getContext("webgl2", { antialias: true, alpha: true, powerPreference: "high-performance" });
  if (!gl) return null;
  const prog = gl.createProgram();
  for (const [type, src] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]]) {
    const s = gl.createShader(type);
    gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(prog, s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost()) { console.warn(gl.getShaderInfoLog(s)); return null; }
  }
  ["pA", "tA", "pB", "tB", "seed"].forEach((n, i) => gl.bindAttribLocation(prog, i, n));
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
  gl.useProgram(prog);
  const U = {};
  for (const n of ["uView", "uDpr", "uT", "uTime", "uWave", "uCA", "uCB", "uSA", "uSB", "uRA", "uRB", "uMouse", "uFocA", "uFocB", "uH", "uTop", "uPal", "uDim"]) U[n] = gl.getUniformLocation(prog, n);
  gl.enable(gl.DEPTH_TEST);

  const small = Math.min(innerWidth, innerHeight) < 600 || (navigator.hardwareConcurrency || 8) <= 2;
  const N = small ? 28000 : 44000;
  const plump = Math.sqrt(44000 / N); // fewer dots, so each one is larger

  /* Every shape is cut or repeated to exactly N points, then ordered so
     that neighbours travel together when the cloud changes shape. */
  const bufs = {};
  const pack = (raw) => {
    const k = raw.length / F, idx = new Uint32Array(N);
    for (let i = 0; i < N; i++) idx[i] = k >= N ? Math.floor((i * k) / N) : i % k;
    const key = new Float32Array(k);
    for (let i = 0; i < k; i++) key[i] = Math.round(raw[i * F + 1] * 5) * 100 + raw[i * F];
    const order = idx.sort((a, b) => key[a] - key[b]);
    const out = new Float32Array(N * F);
    order.forEach((s, i) => { for (let j = 0; j < F; j++) out[i * F + j] = raw[s * F + j]; });
    return out;
  };
  const load = (name) => (bufs[name] ||= (async () => {
    const data = pack(await SHAPES[name](N));
    if (name !== "face") for (let i = 4; i < data.length; i += F) data[i] *= plump;
    const b = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, b);
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    bufs[name].ready = b;
    return b;
  })());
  const dust = gl.createBuffer();
  {
    const d = new Float32Array(N * F);
    for (let i = 0; i < N; i++) d.set([(rnd() - 0.5) * 4.4, (rnd() - 0.5) * 2.6, (rnd() - 0.5) * 2, 0.25 + rnd() * 0.4, 0.006], i * F);
    gl.bindBuffer(gl.ARRAY_BUFFER, dust); gl.bufferData(gl.ARRAY_BUFFER, d, gl.STATIC_DRAW);
  }
  const seedBuf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, seedBuf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(Array.from({ length: N }, rnd)), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(4); gl.vertexAttribPointer(4, 1, gl.FLOAT, false, 0, 0);
  const bind = (buf, at) => {
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.enableVertexAttribArray(at); gl.vertexAttribPointer(at, 3, gl.FLOAT, false, F * 4, 0);
    gl.enableVertexAttribArray(at + 1); gl.vertexAttribPointer(at + 1, 2, gl.FLOAT, false, F * 4, 12);
  };

  /* chapters, top to bottom, for the colours */
  const chapters = [...document.querySelectorAll("[data-chapter]")];
  let pals = [];
  const readColours = () => {
    pals = chapters.map((c) => { const s = getComputedStyle(c); return [0, 1, 2, 3].flatMap((i) => hex(s.getPropertyValue("--p" + i))); });
  };
  readColours();

  let W = 0, H = 0, dpr = 1;
  const resize = () => {
    W = document.documentElement.clientWidth; H = canvas.clientHeight || innerHeight;
    // always at least twice the screen's pixels, so small dots stay round
    dpr = small ? Math.min(devicePixelRatio || 1, 2) : Math.min(2, Math.sqrt(9e6 / (W * H)));
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    gl.viewport(0, 0, canvas.width, canvas.height);
  };
  resize();

  const mouse = { x: -999, y: -999, f: 0, tx: 0, ty: 0, sx: 0, sy: 0, on: false };
  if (!still && matchMedia("(pointer: fine)").matches) {
    addEventListener("pointermove", (e) => { mouse.x = e.clientX; mouse.y = e.clientY; mouse.on = true; mouse.tx = e.clientX / W - 0.5; mouse.ty = e.clientY / H - 0.5; }, { passive: true });
    document.addEventListener("pointerleave", () => { mouse.on = false; mouse.tx = mouse.ty = 0; });
  }

  const focus = {}; // shape name -> x of the part to light up
  let start = 0, last = 0, settled = "", dead = false;
  const seat = (st) => {
    const r = st.el.getBoundingClientRect(), p = POSE[st.shape];
    const s = Math.min(r.height, r.width / (p.wide || 1.12)) * p.fit * (st.scale || 1);
    return { c: [r.left + r.width / 2 + (st.dx || 0) * r.width, r.top + r.height / 2 + (st.dy || 0) * r.height, 0], s, top: r.top, bottom: r.bottom };
  };
  const pose = (name, time) => {
    const p = POSE[name];
    return rot(p.rx + (still ? 0 : mouse.sy * p.follow * 0.6), p.ry + (still ? 0 : mouse.sx * p.follow + Math.sin(time * 0.45) * p.sway));
  };
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

  function draw(now) {
    if (dead) return;
    if (!still) requestAnimationFrame(draw);
    const time = now / 1000, dt = Math.min(0.05, time - last); last = time;
    if (document.documentElement.clientWidth !== W || (canvas.clientHeight && canvas.clientHeight !== H)) resize();

    // which object is arriving, and how far along it is
    let i = 0, t = 1;
    const seats = stages.map(seat);
    for (let k = 1; k < stages.length; k++) if (seats[k].top < H * 0.93) i = k;
    if (i > 0) t = clamp((H * 0.93 - seats[i].top) / (H * 0.58), 0, 1);
    let from = i > 0 ? stages[i - 1].shape : null, to = stages[i].shape;
    if (still) t = t > 0.5 ? 1 : 0;
    load(to); if (stages[i + 1]) load(stages[i + 1].shape); if (from) load(from);
    if (!bufs[to].ready) return;
    const A = { ...(i > 0 ? seats[i - 1] : seats[0]) }, B = seats[i];
    let bufA;
    if (i === 0) {
      if (!start) start = time;
      bufA = dust;
      A.s = Math.max(W, H) * 0.42; A.c = [W / 2, H / 2, 0];
      t = still ? 1 : clamp((time - start) / 2.3, 0, 1);
      t = 1 - Math.pow(1 - t, 2.2);
      from = to;
    } else {
      start ||= time - 9;
      if (!bufs[from].ready) return;
      bufA = bufs[from].ready;
      A.c[1] = Math.max(A.c[1], -H * 0.75);
    }
    // nothing to see: skip the frame
    const out = t === 1 && (B.bottom < -H * 0.2 || B.top > H * 1.2);
    if (out && settled === to) return;
    settled = out ? to : "";

    const ease = 1 - Math.exp(-dt * 5);
    mouse.sx += (mouse.tx - mouse.sx) * ease; mouse.sy += (mouse.ty - mouse.sy) * ease;
    mouse.f += ((mouse.on ? 1 : 0) - mouse.f) * ease;

    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    if (out) return;
    bind(bufA, 0); bind(bufs[to].ready, 2);
    gl.uniform2f(U.uView, W, H); gl.uniform1f(U.uDpr, dpr); gl.uniform1f(U.uT, t); gl.uniform1f(U.uTime, still ? 0 : time % 1000);
    gl.uniform1f(U.uWave, to === "wave" ? 1 : 0);
    gl.uniform3fv(U.uCA, A.c); gl.uniform3fv(U.uCB, B.c); gl.uniform1f(U.uSA, A.s); gl.uniform1f(U.uSB, B.s);
    gl.uniformMatrix3fv(U.uRA, false, pose(from, time)); gl.uniformMatrix3fv(U.uRB, false, pose(to, time));
    gl.uniform3f(U.uMouse, mouse.x, mouse.y, still ? 0 : mouse.f);
    const foc = (n) => (n in focus ? [focus[n], 0.26, 1] : [0, 1, 0]);
    gl.uniform3fv(U.uFocA, foc(from)); gl.uniform3fv(U.uFocB, foc(to));
    // the chapters on screen right now, with their colours
    // (over the small print of a chapter that is ending, they go faint)
    const tops = [], pal = [], dim = [];
    const goal = stages[i].el.closest("[data-chapter]"), flying = t > 0 && t < 1;
    for (let k = 0; k < chapters.length && tops.length < 4; k++) {
      const r = chapters[k].getBoundingClientRect();
      if (r.bottom > 0 && r.top < H) { tops.push(r.top * dpr); pal.push(...pals[k]); dim.push(flying && i > 1 && chapters[k] !== goal ? 0.16 : 1); }
    }
    if (!tops.length) return;
    while (tops.length < 4) { tops.push(1e6); pal.push(...pal.slice(-12)); dim.push(1); }
    gl.uniform1f(U.uH, canvas.height); gl.uniform1fv(U.uTop, tops); gl.uniform3fv(U.uPal, pal); gl.uniform1fv(U.uDim, dim);
    gl.drawArrays(gl.POINTS, 0, N);
    if (!canvas.dataset.on) { canvas.dataset.on = "1"; document.documentElement.classList.add("dots"); }
  }

  canvas.addEventListener("webglcontextlost", (e) => { e.preventDefault(); dead = true; document.documentElement.classList.remove("dots"); });
  const ping = () => { if (still) requestAnimationFrame(draw); };
  if (still) {
    addEventListener("scroll", ping, { passive: true }); addEventListener("resize", ping);
    Promise.all(stages.map((s) => load(s.shape))).then(ping);
  }
  load(stages[0].shape).then(() => {
    requestAnimationFrame(draw);
    // build the other objects one by one while the page is idle, so scrolling never waits
    const rest = stages.slice(1).map((s) => s.shape), idle = window.requestIdleCallback || ((f) => setTimeout(f, 120));
    const next = () => { const s = rest.shift(); if (s) idle(() => load(s).then(() => setTimeout(next, 60)), { timeout: 1500 }); };
    if (!still) setTimeout(next, 2500);
  });
  return { recolour() { readColours(); settled = ""; ping(); }, light(shape, x) { focus[shape] = x; ping(); } };
}
