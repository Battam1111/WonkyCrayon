/*!
Required Notice: Copyright 2026 Yanjun Chen (https://battam1111.github.io)
PolyForm Noncommercial License 1.0.0: https://polyformproject.org/licenses/noncommercial/1.0.0
SPDX-License-Identifier: PolyForm-Noncommercial-1.0.0
*/
// A film on black card. One page is one film, and its script says what is to be seen at the time t: renderAt(t) draws that
// one frame, and the same t gives the same frame every time, so a film can be written out frame by frame and looked at
// anywhere.
// There are four layers: bg (far away), main (people, large shapes), fine (letters, eyes, small things) and text, which the
// crayon leaves alone. One shader turns the first three into crayon and lays all four on the card. The grain of the paper
// moves with the camera; the outlines are drawn again eight times a second; the grain itself never flickers, so a film
// survives being compressed twice.
// The names below are global on purpose: a script is written with them (see examples/film.html).
// Load it after crayon.js and cast/leads.js. Set before it: window.SIZE = [w, h] for another size of frame, window.TXT for
// the words in another language.
'use strict';
const { clamp, lerp, mix: mix2, seg, E, hash, rng, bar, limb, dot, box, glyph, STRIDE } = Crayon;
const [W, H] = window.SIZE || [1080, 1920], FPS = 30;
const C = { ink: Crayon.INKS.dark.dark, cream: Crayon.INKS.dark.body, ochre: Crayon.INKS.dark.hot, blue: Crayon.INKS.dark.agent, dim: Crayon.INKS.dark.line, dim2: '#4a443b', dim3: '#38332c' };
const KAI = '"ZCOOL KuaiLe"'; // the letters, from Google Fonts: the page has to load it

// ---------- Time ----------
const go = (t, a, b, from, to, e = E.io3) => lerp(from, to, e(seg(t, a, b)));
const ring = (t, t0, f = 3.2, d = 5) => t < t0 ? 0 : Math.exp(-(t - t0) * d) * Math.cos((t - t0) * f * 2 * Math.PI); // what is left of a landing: 1, swinging out to 0
function keys(t, K) { // key frames: [[t, v], [t, v, easing], ...], v a number or a list of them
  if (t <= K[0][0]) return K[0][1];
  for (let i = 1; i < K.length; i++) if (t < K[i][0]) { const a = K[i - 1], b = K[i], u = (b[2] || E.io3)(seg(t, a[0], b[0])); return Array.isArray(a[1]) ? a[1].map((v, j) => lerp(v, b[1][j], u)) : lerp(a[1], b[1], u); }
  return K[K.length - 1][1];
}
const two = t => Math.floor(t * 15 + 1e-6) / 15; // on twos: fifteen drawings a second for a character
const blinkAt = (t, seed = 1) => { const p = (t + hash(seed) * 3) % (2.6 + hash(seed + 3) * 1.6); return p < .10 ? 1 : 0; };

// ---------- The layers and the shader ----------
const mk = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c.getContext('2d', { willReadFrequently: false }); };
const L = { bg: mk(), main: mk(), fine: mk(), text: mk() }, g = L.main, f = L.fine, b = L.bg;
const out = document.createElement('canvas'); out.width = W; out.height = H; out.id = 'out'; document.body.appendChild(out);
const gl = out.getContext('webgl2', { preserveDrawingBuffer: true, antialias: false, alpha: false }), tex = {};
const FS = `#version 300 es
precision highp float;
uniform sampler2D uA,uB,uC,uT,uN; uniform vec2 uRes,uPan,uPanA,uSpot; uniform float uBoil,uDim; uniform vec3 uWA,uWB,uWC,uInk; out vec4 o;${Crayon.cray(Crayon.GRAIN.film)}
void main(){
  vec2 px=vec2(gl_FragCoord.x,uRes.y-gl_FragCoord.y), q=px+uPan, qa=px+uPanA;
  vec2 qr=mat2(.80,.60,-.60,.80)*qa; float f1=.5*fbm(qa*.0037)+.5*fbm(qr*.0053+9.), f2=n4(qa*.33).r, f3=n4(qa*.9+3.).g, f4=n4(vec2(qa.x*.012+qa.y*.16,qa.y*.012-qa.x*.16)).b;
  vec3 col=uInk*(1.+(f1-.5)*.62+(f2-.5)*.20+(f3-.5)*.20+smoothstep(.84,1.,f4)*.30);
  float v=length((px-uSpot)/vec2(uRes.x*.80,uRes.y*.60));
  col*=mix(1.34,.60,smoothstep(.10,1.25,v));
  vec4 a=cray(uA,px,qa,1.,uWA,uBoil); col=col*(1.-a.a)+a.rgb;
  vec4 b=cray(uB,px,q,1.,uWB,uBoil); col=col*(1.-b.a)+b.rgb;
  vec4 c=cray(uC,px,q,1.,uWC,uBoil); col=col*(1.-c.a)+c.rgb;
  col*=1.-uDim;
  vec4 t=texture(uT,px/uRes); col=col*(1.-t.a)+t.rgb;
  o=vec4(col,1.);
}`;
const sh = (ty, src) => { const s = gl.createShader(ty); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
const P = gl.createProgram(); gl.attachShader(P, sh(gl.VERTEX_SHADER, '#version 300 es\nin vec2 p; void main(){ gl_Position=vec4(p,0.,1.); }')); gl.attachShader(P, sh(gl.FRAGMENT_SHADER, FS)); gl.bindAttribLocation(P, 0, 'p'); gl.linkProgram(P); gl.useProgram(P);
gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
const U = n => gl.getUniformLocation(P, n);
{
  const unit = (i, name, wrap) => { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.LINEAR); for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, wrap); gl.uniform1i(U(name), i); return t; };
  [['bg', 'uA'], ['main', 'uB'], ['fine', 'uC'], ['text', 'uT']].forEach(([k, name], i) => { tex[k] = unit(i, name, gl.CLAMP_TO_EDGE); });
  unit(4, 'uN', gl.REPEAT); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 256, 256, 0, gl.RGBA, gl.UNSIGNED_BYTE, Crayon.noise());
}
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
const mixHex = (p, q, u) => { const a = hex(p), c = hex(q); return `rgb(${a.map((v, i) => Math.round(lerp(v, c[i], clamp(u)) * 255)).join(',')})`; };
const TONE = i => ['#f3ecdf', '#e2d9c8', '#f3ecdf', '#d6ccb9'][Math.floor(hash(i * 1.7) * 4)]; // one cream crayon, pressed harder here and lighter there

// ---------- The camera ----------
// cam: { x, y, z, r }, what it looks at, how large and turned by how much; par: how much of its movement the far layer follows
function setCam(g, c, par = 1) {
  const z = Math.pow(c.z, par), r = c.r || 0, co = Math.cos(r) * z, si = Math.sin(r) * z, x = c.x * par, y = c.y * par, [ox, oy] = [W / 2 + (c.sx || 0), H / 2 + (c.sy || 0)];
  g.setTransform(co, si, -si, co, ox - (x * co - y * si), oy - (x * si + y * co));
}
const track = (fn, kf, t0, t1) => { // following on a spring: what it follows jumps, the camera glides after. Worked out once from end to end, so any frame can be asked for
  const dt = 1 / 120, a = [], n = Math.ceil((t1 - t0) / dt); let v = fn(t0).slice(), s = v.map(() => 0);
  for (let i = 0; i <= n; i++) { const t = t0 + i * dt, p = fn(t), k = kf(t), w = Math.sqrt(k); v = v.map((q, j) => { s[j] += (k * (p[j] - q) - 2 * w * s[j]) * dt; return q + s[j] * dt; }); a.push(v.slice()); }
  return t => { const u = clamp((t - t0) / dt, 0, n), i = Math.min(n - 1, Math.floor(u)); return mix2(a[i], a[i + 1], u - i); };
};
const shake = (t, t0, A, q = 13, k = 7) => t < t0 ? [0, 0] : [A * Math.exp(-(t - t0) * k) * Math.sin((t - t0) * q * 6.28), A * Math.exp(-(t - t0) * k) * Math.cos((t - t0) * q * 5.1)];

// ---------- Letters ----------
// In another language: the script keeps its words, and window.TXT gives what to write instead, as 'words' or as [words, how
// many times the width of the original they may take]; what does not fit is made smaller.
const TR = window.TXT || null;
function tr(g, s, size, font) { if (!TR) return [s, size]; const r = TR[s]; if (!r) return [TR['¥'] ? s.replace('¥', TR['¥']) : s, size]; const [e, k] = Array.isArray(r) ? r : [r, 1.2]; g.font = `${size}px ${font}`; return [e, size * Math.min(1, k * g.measureText(s).width / g.measureText(e).width)]; }
function txt(g, s, x, y, size, col, o = {}) {
  g.save(); [s, size] = tr(g, s, size, o.font || KAI); g.translate(x, y); if (o.rot) g.rotate(o.rot); if (o.sc) g.scale(o.sc, o.sc * (o.sy ?? 1));
  g.font = `${o.wt || ''} ${size}px ${o.font || KAI}`; g.textAlign = o.al || 'center'; g.textBaseline = 'alphabetic'; g.fillStyle = g.strokeStyle = col; g.lineWidth = o.lw ?? size * .012; g.lineJoin = 'round';
  if (o.lw !== 0) write(g, s, 'strokeText'); write(g, s, 'fillText'); g.restore();
}
function write(g, s, how) { // one line at the origin. The 9 of ZCOOL KuaiLe is open and reads as a 7 from afar, so that figure is drawn here
  if (!s.includes('9') || !g.font.includes('KuaiLe')) return g[how](s, 0, 0);
  const al = g.textAlign, z = parseFloat(g.font.match(/([\d.]+)px/)[1]), w = [...s].map(c => g.measureText(c).width), all = w.reduce((a, b) => a + b, 0); let x = al === 'center' ? -all / 2 : al === 'right' ? -all : 0; g.textAlign = 'center';
  [...s].forEach((c, i) => { const X = x + w[i] / 2; if (c === '9') nine(g, X, z, how); else g[how](c, X, 0); x += w[i]; }); g.textAlign = al;
}
function nine(g, x, z, how) { // a closed ring and a slanting stem, as heavy as the other figures
  const edge = how === 'strokeText'; g.save(); g.lineWidth = z * .098 + (edge ? g.lineWidth : 0); if (!edge) g.strokeStyle = g.fillStyle; g.lineJoin = 'round'; g.lineCap = 'butt'; g.translate(x - z * .27, 0); g.beginPath();
  [[.18, -.67], [.07, -.43], [.38, -.35], [.46, -.63]].forEach(([a, b], i) => i ? g.lineTo(a * z, b * z) : g.moveTo(a * z, b * z)); g.closePath(); g.moveTo(.455 * z, -.60 * z); g.lineTo(.33 * z, .03 * z); g.stroke(); g.restore();
}
function label(s, x, y, z, u, col = C.cream) { // large letters over everything, with an edge of card round them as if cut out; u is how far they have popped up
  if (u <= 0) return; const e = E.back(u); f.save(); [s, z] = tr(f, s, z, KAI); f.setTransform(1, 0, 0, 1, 0, 0); f.translate(x, y); f.scale(e, e); f.font = `${z}px ${KAI}`; f.textAlign = 'center'; f.lineJoin = 'round'; f.strokeStyle = C.ink; f.lineWidth = z * .40; write(f, s, 'strokeText'); f.restore();
  f.save(); f.setTransform(1, 0, 0, 1, 0, 0); txt(f, s, x, y, z, col, { sc: e }); f.restore();
}
function source(s, u, y = 1548) { if (u <= 0) return; const T = L.text; T.save(); T.setTransform(1, 0, 0, 1, 0, 0); T.globalAlpha = clamp(u); T.font = '900 38px "Noto Sans SC"'; s = TR?.[s] ?? s; T.textAlign = 'center'; T.lineJoin = 'round'; T.strokeStyle = C.ink; T.lineWidth = 14; T.strokeText(s, W / 2, y); T.fillStyle = '#d9cfbe'; T.fillText(s, W / 2, y); T.restore(); } // where a number comes from, small
let CAP_Y = 1452, CAP_FONT = '"Noto Sans SC","Microsoft YaHei"';
function caption(g, s, u) { // a caption, on a torn strip of black paper so that it can be read over anything
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); const y = CAP_Y, size = 58; g.font = `900 ${size}px ${CAP_FONT}`; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.lineJoin = 'round';
  const full = g.measureText(s).width; if (full > 960) g.font = `900 ${size * 960 / full}px ${CAP_FONT}`;
  const w = Math.min(full, 960) / 2 + 30, a = y - 66, b = y + 26, j = i => (hash(i + s.length) - .5) * 9;
  g.globalAlpha = u * .80; g.fillStyle = '#191613'; g.beginPath(); g.moveTo(W / 2 - w + j(1), a + j(2)); g.lineTo(W / 2 + w + j(3), a + j(4)); g.lineTo(W / 2 + w + j(5), b + j(6)); g.lineTo(W / 2 - w + j(7), b + j(8)); g.closePath(); g.fill();
  g.globalAlpha = u; g.fillStyle = C.cream; g.fillText(s, W / 2, y); g.restore();
}

// ---------- Who and what there is to draw ----------
const on = g => ({ g, fine: g === L.main ? L.fine : g, body: C.cream, eye: C.ink, agent: C.blue, size: Crayon.SIZE.film }); // eyes go on the fine layer
const ren = (g, o) => Crayon.ren(g && on(g), o.h * (o.z || 1) > 60 ? o : { ...o, eyes: 0 }); // a person; too small for eyes, none. ren(null, o) only says where the head and the feet are
const agent = (g, x, y, r, o) => Crayon.agent(on(g), x, y, r, o); // an AI
function ground(cx, o0 = 0, col = C.dim) { // the ground: a crayon line with some hatching under it
  const o = cx - o0, k0 = Math.floor((o - 1700) / 90); bar(g, [cx - 2000, 14], [cx + 2000, 10], 20, col, { seed: 7 });
  for (let i = 0; i < 40; i++) { const k = k0 + i, r = hash(k), y = 60 + 520 * hash(k + 50) * hash(k + 91) + 30, x = o0 + k * 90 + r * 60; bar(g, [x, y], [x - 60 - 70 * r, y + 46 + 40 * r], 13, C.dim3, { seed: k }); }
}
function practice(cx, cy, w, hh, p, col = C.dim, seed = 30) { // the square a child learns to write a character in; p is how much of it is drawn
  const x0 = cx - w / 2, x1 = cx + w / 2, y0 = cy - hh / 2, y1 = cy + hh / 2, A = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]]; A.forEach((a, i) => bar(g, a, A[(i + 1) % 4], 13, col, { seed: i + seed, p1: E.io2(clamp(p * 1.6 - i * .15)) }));
  const n = 15; for (let k = 0; k < n; k++) if (k / n < p * 1.4 - .4) { const u = k / n, e = u + .034; bar(g, [lerp(x0, x1, u), cy], [lerp(x0, x1, e), cy], 7, C.dim2); bar(g, [cx, lerp(y0, y1, u)], [cx, lerp(y0, y1, e)], 7, C.dim2); }
}
function scribble(x, y, R, p, t, col = C.dim) { // a tangle, as in a troubled head; p is how much of it there is
  const n = Math.floor(170 * p), k = Math.floor(t * 8) % 3 * .05; g.strokeStyle = col; g.lineWidth = 11 * R / 100; g.lineJoin = g.lineCap = 'round'; g.beginPath();
  for (let i = 0; i <= n; i++) { const a = i * .31, X = x + R * (1.0 * Math.sin(a * 1.0 + k) + .55 * Math.sin(a * 2.37 + 1.3)), Y = y + R * (.62 * Math.cos(a * 1.13) + .42 * Math.sin(a * 2.9 + k)); i ? g.lineTo(X, Y) : g.moveTo(X, Y); } g.stroke();
}
function iris(t, at, p, q, r = 60, col = C.blue) { // from one scene to the next: a dot at p grows over the whole frame and shrinks to the dot at q (both on the screen)
  const a = seg(t, at - .28, at), z = seg(t, at, at + .34); if (!((a > 0 && t < at) || (t >= at && z < 1))) return; f.save(); f.setTransform(1, 0, 0, 1, 0, 0); const e = E.io3(z); dot(f, t < at ? p[0] : lerp(p[0], q[0], e), t < at ? p[1] : lerp(p[1], q[1], e), t < at ? 1700 * E.in3(a) : lerp(1700, r, E.out3(z)), col); f.restore();
}

// ---------- The film ----------
let FILM = null, TITLE = null; const pans = { a: [], b: [] };
// { dur, cam(t), draw(t, cam), over(t): captions and the like, which a cover leaves out, cuts: the times of the cuts,
//   spot(t): where the light falls, dim(t), ink(t): the card, par, layers(t), wob(t), seed }
function film(o) {
  FILM = o; let pa = [0, 0], pb = [0, 0], pc = null; // the grain moves with the camera: every frame's shift is added up beforehand, so any frame can be asked for
  for (let i = 0; i <= Math.ceil(o.dur * FPS) + 2; i++) { const c = o.cam(i / FPS); if (pc && !(o.cuts || []).some(x => Math.round(x * FPS) === i)) { const z = (c.z + pc.z) / 2, za = Math.pow(z, o.par ?? .5), p = o.par ?? .5; pb = [pb[0] + (c.x - pc.x) * z, pb[1] + (c.y - pc.y) * z]; pa = [pa[0] + (c.x - pc.x) * p * za, pa[1] + (c.y - pc.y) * p * za]; } pans.a.push(pa); pans.b.push(pb); pc = c; }
}
function renderAt(t) {
  const o = FILM, i = Math.min(pans.b.length - 1, Math.round(t * FPS)), c = o.cam(t), par = o.par ?? .5;
  for (const k in L) { L[k].setTransform(1, 0, 0, 1, 0, 0); L[k].clearRect(0, 0, W, H); }
  setCam(L.bg, c, par); setCam(L.main, c); setCam(L.fine, c);
  o.draw(t, c);
  if (TITLE) { TITLE.lines.forEach(([s, y, z, col, x = W / 2]) => label(s, x, y, z, 1, C[col] || col)); if (TITLE.also) { for (const k of [g, f, b]) k.setTransform(1, 0, 0, 1, 0, 0); TITLE.also(); } } else if (o.over) o.over(t, c);
  gl.viewport(0, 0, W, H); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  ['bg', 'main', 'fine', 'text'].forEach((k, n) => { gl.activeTexture(gl.TEXTURE0 + n); gl.bindTexture(gl.TEXTURE_2D, tex[k]); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, L[k].canvas); });
  const wz = clamp(Math.pow(c.z, .8), .12, 1.5), w = o.wob ? o.wob(t) : 1, lay = o.layers ? o.layers(t) : {}; // each layer's [wander, ragged edge, grain]
  gl.uniform2f(U('uRes'), W, H); gl.uniform2f(U('uPan'), ...pans.b[i]); gl.uniform2f(U('uPanA'), ...pans.a[i]); gl.uniform1f(U('uBoil'), Math.floor(t * 8) % 6 + (o.seed || 0));
  gl.uniform3f(U('uWA'), ...(lay.a || [4, 4, 1])); gl.uniform3f(U('uWB'), ...(lay.b || [5.2 * wz * w, 5.5 * Math.min(1, wz * 1.2), 1])); gl.uniform3f(U('uWC'), ...(lay.c || [1.6, 1.8, .9]));
  gl.uniform3f(U('uInk'), ...hex(o.ink ? o.ink(t) : C.ink)); gl.uniform2f(U('uSpot'), ...(o.spot ? o.spot(t) : [W / 2, H * .42])); gl.uniform1f(U('uDim'), o.dim ? o.dim(t) : 0);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
}
// A cover: the moment t of the film, made smaller by s, under a title. lines: [[words, baseline, size, colour, x]]; yg is
// the row the ground comes to, dx a shift, px the column the middle of the camera comes to, also() draws what is still missing.
window.cover = o => { const c0 = FILM.cam; FILM.cam = t => { const c = c0(t), z = c.z * (o.s ?? .8); return { ...c, x: c.x + (o.dx ?? 0) + (o.px ? (W / 2 - o.px) / z : 0), y: (H / 2 - (o.yg ?? 1330)) / z, z, sx: 0, sy: 0 }; }; TITLE = o; renderAt(o.t); TITLE = null; FILM.cam = c0; };
window.play = () => { let t0; const step = n => { t0 ??= n; renderAt((n - t0) / 1000 % FILM.dur); requestAnimationFrame(step); }; requestAnimationFrame(step); }; // in real time, over and over
window.renderAt = renderAt;
