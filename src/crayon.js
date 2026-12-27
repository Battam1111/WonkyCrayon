/*!
Required Notice: Copyright 2026 Yanjun Chen (https://battam1111.github.io)
PolyForm Noncommercial License 1.0.0: https://polyformproject.org/licenses/noncommercial/1.0.0
SPDX-License-Identifier: PolyForm-Noncommercial-1.0.0
*/
// The crayon: what a film, a picture and a web page have in common.
// A shape is filled flat on a 2D canvas, which every stroke here takes first. A shader then turns the flat shapes into
// crayon: the edge goes ragged, the grain of the paper runs across, and the stroke never quite covers.
// Nothing here is random: the same numbers give the same crooked line every time.
(function (root) {
  'use strict';

  // ---------- Arithmetic ----------
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, t) => a + (b - a) * t, mix = (p, q, t) => [lerp(p[0], q[0], t), lerp(p[1], q[1], t)];
  const seg = (t, a, b) => clamp((t - a) / (b - a)); // how far t has got from a to b
  const E = { // easings
    lin: x => x, in2: x => x * x, in3: x => x * x * x,
    out2: x => 1 - (1 - x) ** 2, out3: x => 1 - (1 - x) ** 3, out5: x => 1 - (1 - x) ** 5,
    io2: x => x < .5 ? 2 * x * x : 1 - (2 - 2 * x) ** 2 / 2, io3: x => x < .5 ? 4 * x * x * x : 1 - (2 - 2 * x) ** 3 / 2,
    back: x => 1 + 2.7 * (x - 1) ** 3 + 1.7 * (x - 1) ** 2, exp: x => x >= 1 ? 1 : 1 - 2 ** (-10 * x),
  };
  const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  const rng = a => { a |= 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };

  // ---------- Colours: one colour, one meaning ----------
  // body is a person, hot is the one being talked about, agent is an AI and nothing else; dark is the card.
  const INKS = {
    dark: { line: '#7a7164', faint: '#514a41', body: '#f3ecdf', eye: '#23201c', hot: '#e08a5e', agent: '#8fbccb', dark: '#23201c', paper: '#f3ecdf', moss: '#7f8f7a', leaf: '#a9b89f', shell: '#4c5a48', sun: '#dba545' },
    light: { line: '#8f877a', faint: '#b9b1a4', body: '#2b2723', eye: '#fdfdfb', hot: '#cf6a3b', agent: '#5b9ab3', dark: '#23201c', paper: '#efe6d3', moss: '#6f8a6c', leaf: '#93a888', shell: '#4f6250', sun: '#dba545' },
  };

  // ---------- Strokes ----------
  function bar(g, a, b, w, col, o = {}) { // one crayon stick from a to b, both ends cut a little askew; p0 and p1: how much of it is drawn
    const p0 = o.p0 ?? 0, p1 = o.p1 ?? 1; if (p1 <= p0) return;
    const s = mix(a, b, p0), e = mix(a, b, p1), dx = e[0] - s[0], dy = e[1] - s[1], l = Math.hypot(dx, dy) || 1e-6, ux = dx / l, uy = dy / l, nx = -uy * w / 2, ny = ux * w / 2;
    const k = w * .16, h = (hash((o.seed || 1) * 3.7) - .5) * 2 * k, m = (hash((o.seed || 1) * 9.1 + 5) - .5) * 2 * k;
    g.fillStyle = col; g.beginPath(); g.moveTo(s[0] + nx + ux * h, s[1] + ny + uy * h); g.lineTo(e[0] + nx + ux * m, e[1] + ny + uy * m); g.lineTo(e[0] - nx - ux * m, e[1] - ny - uy * m); g.lineTo(s[0] - nx - ux * h, s[1] - ny - uy * h); g.closePath(); g.fill();
  }
  function limb(g, a, k, b, w, col) { // one bent stick from a to b, through k
    g.strokeStyle = col; g.lineWidth = w; g.lineCap = 'butt'; g.lineJoin = 'round'; g.beginPath(); g.moveTo(a[0], a[1]);
    g.quadraticCurveTo(2 * k[0] - (a[0] + b[0]) / 2, 2 * k[1] - (a[1] + b[1]) / 2, b[0], b[1]); g.stroke();
  }
  const dot = (g, x, y, r, col) => { if (r > 0) { g.fillStyle = col; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } };
  const box = (g, x, y, w, h, col, rot = 0) => { g.save(); g.translate(x, y); g.rotate(rot); g.fillStyle = col; g.fillRect(-w / 2, -h / 2, w, h); g.restore(); }; // (x, y) is its middle
  const along = (g, P) => { g.beginPath(); P.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); };
  const path = (g, P, w, col) => { g.strokeStyle = col; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; along(g, P); g.stroke(); };
  const fill = (g, P, col) => { g.fillStyle = col; along(g, P); g.closePath(); g.fill(); };

  // Characters made of straight sticks, in the order they are written, so that one can be written stroke by stroke and
  // taken apart again. A stroke is [x1, y1, x2, y2] in units of the size; p is how much of it is written.
  const GLYPH = {
    正: [[-.42, -.42, .42, -.42], [.03, -.42, .03, .42], [.03, -.03, .37, -.03], [-.25, -.06, -.25, .42], [-.50, .42, .50, .42]],
    上: [[.02, -.50, .02, .42], [.04, -.06, .40, -.09], [-.50, .44, .50, .44]],
    不: [[-.46, -.40, .46, -.40], [.06, -.36, -.42, .12], [0, -.18, 0, .46], [.12, -.08, .44, .16]],
    中: [[-.36, -.28, -.36, .18], [-.36, -.28, .36, -.28], [.36, -.28, .36, .18], [-.36, .16, .36, .16], [0, -.52, 0, .52]],
    八: [[-.08, -.34, -.42, .30], [.08, -.38, .44, .30]],
    刀: [[-.30, -.30, .32, -.30], [.32, -.30, .24, .40], [.24, .40, .06, .30], [.02, -.28, -.34, .42]],
    口: [[-.34, -.34, -.34, .34], [-.34, -.34, .34, -.34], [.34, -.34, .34, .34], [-.34, .32, .34, .32]],
    卌: [[-.36, -.42, -.36, .42], [-.12, -.42, -.12, .42], [.12, -.42, .12, .42], [.36, -.42, .36, .42], [-.56, .30, .56, -.30]], // a tally of five: four strokes and one across
  };
  function glyph(g, c, x, y, s, col, p = 1, w = .11) { // col may be one colour per stroke
    GLYPH[c].forEach((k, i, all) => { const u = clamp(p * all.length - i); if (u > 0) bar(g, [x + k[0] * s, y + k[1] * s], [x + k[2] * s, y + k[3] * s], s * w, Array.isArray(col) ? col[i] : col, { p1: E.io2(u), seed: i + 2 }); });
  }

  // ---------- What the shaders share ----------
  // The noise everything is roughened with: 256 x 256 texels, four channels, to be bound as uN and repeated.
  const noise = () => { const a = new Uint8Array(65536 * 4); for (let i = 0, s = 20261225; i < a.length; i++) { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; a[i] = (t ^ t >>> 14) >>> 24; } return a; }; // rng(20261225) * 256, written out because every page waits for it
  // cray(s, px, q, k, w, b) reads the flat layer s at the pixel px as crayon. q is where that pixel lies on the paper and k
  // how many units of paper it is wide; w is how far the line wanders, how ragged its edge is and how much grain shows; b
  // is which drawing of the line this is, for it is drawn again a few times a second.
  // The numbers are those of one crayon at two sizes: on a frame 1080 wide, and in a drawing a hundred pixels tall.
  const GRAIN = {
    film: { wander: [.0105, 2], edge: [.10, 1.1, .47, 1.3], grain: [.115, .60, .02], cover: 3.05, uneven: true },
    page: { wander: [.021, 2.2], edge: [.16, 1.5, .60, 1.5], grain: [.13, .62, .03], cover: 3 },
  };
  const cray = o => { const n = x => x.toFixed(4), [f0, a0] = o.wander.map(n), [f1, a1, f2, a2] = o.edge.map(n), [gx, gy, gw] = o.grain.map(n); return `
vec4 n4(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return texture(uN,(i+f+.5)/256.); }
float fbm(vec2 p){ return (n4(p).r*.5+n4(p*2.03+17.3).g*.27+n4(p*4.1+41.7).b*.15)/.92; }
vec4 cray(sampler2D s, vec2 px, vec2 q, float k, vec3 w, float b){
  vec2 d=(n4(q*${f0}+b*vec2(13.1,7.7)).rg-.5)*w.x*${a0};
  d+=(n4(q*${f1}+b*vec2(3.1,5.3)).ba-.5)*w.y*${a1};
  d+=(n4(q*${f2}).rg-.5)*w.y*${a2};
  vec4 c=texture(s,(px+d/k)/uRes);
  float g=fbm(q*vec2(${gx},${gy})+vec2(0.,n4(q*${gw}).r*2.));
  c*=mix(1.,clamp(${n(o.cover)}-3.9*g,0.,1.),w.z);${o.uneven ? '\n  c.rgb*=.93+.14*n4(q*.05+7.).g;' : ''}
  return c;
}`; };

  root.Crayon = { clamp, lerp, mix, seg, E, hash, rng, INKS, bar, limb, dot, box, path, fill, GLYPH, glyph, noise, GRAIN, cray };
})(typeof window !== 'undefined' ? window : globalThis);
