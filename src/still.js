/*!
Required Notice: Copyright 2026 Yanjun Chen (https://battam1111.github.io)
PolyForm Noncommercial License 1.0.0: https://polyformproject.org/licenses/noncommercial/1.0.0
SPDX-License-Identifier: PolyForm-Noncommercial-1.0.0
*/
// Still pictures, with the crayon and the characters of the films: covers, charts, the figures of an essay.
// Load it after film.js. A page says what its pictures are, pics({ 'name': { size: [w, h], draw or shot } }), and pic(name)
// draws one of them on the canvas (see examples/board.html). The page sets window.SIZE to that size before film.js.
//   draw: drawn by hand, in pixels from the top left corner, with whatever film.js has and what is in `still` below
//   shot: a moment of a film with large letters over it, given as cover() in film.js takes it
'use strict';
window.pics = P => { window.PICS = P; };
window.pic = name => {
  const o = PICS[name]; if (o.shot) return cover(o.shot);
  const keep = FILM; if (!pans.b.length) { pans.a.push([0, 0]); pans.b.push([0, 0]); }
  FILM = { dur: 0, par: 1, seed: o.seed || 0, cam: () => ({ x: W / 2, y: H / 2, z: 1, r: 0 }), spot: () => o.spot || [W / 2, H * .45], layers: o.layers, draw: o.draw }; renderAt(0); FILM = keep;
};

const still = (() => {
  const BAD = '#c4532f', WOOD = '#8a6f4d', SOFT = '#d9cfbe', MUTE = '#a59b8b'; // what is crooked or wrong; wood; small print; the column that loses
  // ---------- Letters ----------
  const say = (s, x, y, size, col = C.cream, o = {}) => txt(f, s, x, y, size, col, o); // in crayon, centred unless o.al says otherwise
  const plain = (font, s, x, y, col, al) => { const T = L.text; T.save(); T.setTransform(1, 0, 0, 1, 0, 0); T.font = font; T.textAlign = al; T.fillStyle = col; T.fillText(s, x, y); T.restore(); };
  const note = (s, x, y, size = 30, col = SOFT, al = 'left') => plain(`900 ${size}px "Noto Sans SC"`, s, x, y, col, al); // small print, not in crayon: sources, units, explanations
  const mono = (s, x, y, size = 32, col = SOFT) => plain(`${size}px Consolas, "Cascadia Mono", monospace`, s, x, y, col, 'left'); // what a program or a model said, word for word
  const title = (s, z = 76) => say(s, 90, 126, z, C.cream, { al: 'left' }); // the line at the top left of a figure
  const wide = (s, size) => { f.save(); f.font = `${size}px ${KAI}`; const w = f.measureText(s).width; f.restore(); return w; };
  const hook = (rows, skip = '') => rows.map(([s, y, z, col, dx = 0]) => { // a cover that is all letters: rows of [words, baseline, size, colour, shift]. What is in skip is left out, for a person or a thing to stand there. Gives back where each letter is
    f.save(); f.font = `${z}px ${KAI}`; const w = [...s].map(c => f.measureText(c).width); f.restore(); let x = W / 2 + dx - w.reduce((p, q) => p + q, 0) / 2 + (/[？！]$/.test(s) ? z * .22 : 0); // a wide question mark is half empty: without this the row looks off to the left
    return [...s].map((c, i) => { const p = { c, x: x + w[i] / 2, w: w[i], y, z }; x += w[i]; if (!skip.includes(c)) say(c, p.x, y, z, C[col], { rot: (hash(i * 7.3 + z) - .5) * .05 }); return p; }); });
  // ---------- Lines and columns ----------
  const rule = (x0, x1, y, w = 16, col = C.dim) => bar(g, [x0, y + 2], [x1, y - 2], w, col, { seed: 7 }); // the ground, or an axis: never quite level
  const dash = (a, b, w = 8, col = C.cream, n = 22, G = g) => { for (let i = 0; i < n; i++) bar(G, mix2(a, b, i / n), mix2(a, b, (i + .58) / n), w, col, { seed: i + 3 }); };
  const column = (x, y, w, h, col, seed = 3) => { const k = 5; g.fillStyle = col; g.beginPath(); g.moveTo(x - w / 2 + (hash(seed) - .5) * k, y); g.lineTo(x - w / 2 + (hash(seed + 1) - .5) * k, y - h + (hash(seed + 2) - .5) * k * 1.6); g.lineTo(x + w / 2 + (hash(seed + 3) - .5) * k, y - h + (hash(seed + 4) - .5) * k * 1.6); g.lineTo(x + w / 2 + (hash(seed + 5) - .5) * k, y); g.closePath(); g.fill(); }; // a column standing on y, as tall as the number says, its corners a little off
  function columns(items, o) { // items: [{ v, name, col, show }]; o: { x0, x1, y: the ground, per: how tall one unit is, w, size, dots: an AI on top of each }
    rule(o.x0 - 30, o.x1 + 30, o.y + 10); const n = items.length, step = (o.x1 - o.x0) / n;
    items.forEach((it, i) => { const x = o.x0 + step * (i + .5), h = it.v * o.per, z = o.size || 76; column(x, o.y, o.w, h, it.col, i * 7 + 3); say(it.show ?? String(it.v), x, h > z * 1.7 ? o.y - h + z * 1.12 : o.y - h - (o.dots ? 150 : 26), z, h > z * 1.7 ? C.ink : it.nc || C.cream);
      note(it.name, x, o.y + 62, o.ns || 34, it.nc || C.cream, 'center'); if (o.dots) agent(f, x, o.y - h - 56, 54, { look: it.look || [0, -.2], blink: it.blink }); });
  }
  const arrow = (a, b, w = 20, col = C.ochre, head = 3.2) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], n = [-u[1], u[0]], k = w * head, c = [b[0] - u[0] * k, b[1] - u[1] * k]; bar(g, a, [c[0] + u[0] * 6, c[1] + u[1] * 6], w, col, { seed: 4 }); Crayon.fill(g, [b, [c[0] + n[0] * k * .62, c[1] + n[1] * k * .62], [c[0] - n[0] * k * .62, c[1] - n[1] * k * .62]], col); }; // from a to b, the point on b
  const bend = (cx, cy, r, a0, a1, w = 18, col = C.ochre, o = {}) => { // an arc from the angle a0 to a1, with a point on it unless o.head is 0; o.dash: in how many pieces
    const n = o.dash || 1, d = o.head === 0 ? 0 : w * 1.5 / r * Math.sign(a1 - a0), P = (a, q = r) => [cx + Math.cos(a) * q, cy + Math.sin(a) * q]; g.strokeStyle = col; g.lineWidth = w; g.lineCap = 'butt'; for (let i = 0; i < n; i++) { const s = lerp(a0, a1 - d, i / n), e = lerp(a0, a1 - d, (i + (n > 1 ? .55 : 1)) / n); g.beginPath(); g.arc(cx, cy, r, s, e, a1 < a0); g.stroke(); }
    if (d) Crayon.fill(g, [P(a1 + d * .5), P(a1 - d * 1.3, r + w * 1.6), P(a1 - d * 1.3, r - w * 1.6)], col); };
  const tick = (x, y, s = 1, col = '#b9683f') => { bar(g, [x - 20 * s, y], [x + 2 * s, y + 24 * s], 14 * s, col); bar(g, [x, y + 26 * s], [x + 46 * s, y - 28 * s], 14 * s, col, { seed: 4 }); };
  const cross = (x, y, s = 1, col = BAD) => { bar(g, [x - 30 * s, y - 30 * s], [x + 30 * s, y + 30 * s], 16 * s, col); bar(g, [x + 30 * s, y - 30 * s], [x - 30 * s, y + 30 * s], 16 * s, col, { seed: 4 }); };
  const bit = (x, y, w, h, col, o = {}) => { const k = o.look || [0, 0]; box(g, x, y - h / 2, w, h, col, o.rot || 0); for (const d of [-1, 1]) { const X = x + d * w * .2 + k[0] * w * .1, Y = y - h * .58 + k[1] * h * .14; o.blink ? bar(f, [X - w * .1, Y], [X + w * .1, Y], w * .07, C.ink) : dot(f, X, Y, w * .082, C.ink); } }; // one step or one round, as a small block with eyes standing on y
  return { BAD, WOOD, SOFT, MUTE, say, hook, note, title, mono, wide, rule, dash, column, columns, arrow, bend, bit, tick, cross };
})();
