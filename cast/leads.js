/*!
Wonky Crayon, the two leads. Copyright 2026 Yanjun Chen (https://battam1111.github.io)
CC BY-NC-ND 4.0: https://creativecommons.org/licenses/by-nc-nd/4.0/
SPDX-License-Identifier: CC-BY-NC-ND-4.0
*/
// The two who are in every picture. ren is a person: the character 人, "human", in two strokes, with two eyes in the
// long one. agent is an AI: a blue dot with two eyes.
// These files are drawings that happen to be written down as code: pass them on whole, and do not change them.
// `on` says what they are drawn on and how: { g, fine, body, eye, agent, size }, the canvas, a finer one for the eyes so
// that the grain does not eat them, three colours, and one of SIZE.
(function (root) {
  'use strict';
  const { clamp, lerp, mix, E, bar, limb, dot } = root.Crayon;

  // Small on a page the strokes are a little heavier and the eyes a little larger, as small type is.
  const SIZE = {
    film: { w: .124, arm: .84, eye: [.125, .0215, .031, 1.1], ball: [.34, .24, .155, .17, .13] },
    page: { w: .13, arm: .8, eye: [.14, .024, .034, 1], ball: [.36, .26, .17, .18, .14] },
  };
  const STRIDE = .30; // half a step; one turn of the legs carries a person 4 * STRIDE

  // A person h tall. At rest, in units of h: the head at (.10, -1), the feet at (-.49, 0) and (.494, 0).
  //   x, y, hop      where the feet are, and how high off the ground
  //   feet           [a, b]: stand on these two points instead. The head of the one below is a foothold for the one above.
  //   walk           the phase of the legs, one turn being two steps, and st how long a step is
  //   dir            1 faces right, -1 left. lean: how far the head hangs over, in degrees. sp: how wide the legs are apart
  //   sq, rot, py    squashed, turned, and about which height. kick: the right foot, moved
  //   arms, up       arms out, how far, and how high they are lifted
  //   look, blink    where the eyes go, [x, y] from -1 to 1. eyes: 0 leaves them out
  //   inset          drawn a little smaller than it stands, so that a crowd shows a gap between its people
  // Gives back the head T, the hip K, the feet A and B, and the middle between the feet M. Without `on` that is all it does.
  function ren(on, o) {
    const h = o.h, D = o.dir ?? 1, th = (o.lean ?? 30.5) * Math.PI / 180; let FL, FR, K, Q, T, M, ex = [1, 0], s = o.sp ?? 1;
    if (o.feet) { const [a, b] = o.feet, l = Math.hypot(b[0] - a[0], b[1] - a[1]), al = Math.atan2(b[1] - a[1], b[0] - a[0]); M = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; ex = [Math.cos(al), Math.sin(al)]; s = l / (.984 * h); }
    else M = [o.x, o.y - (o.hop || 0)];
    if (o.walk != null) { // like a pair of compasses: the long stroke stays straight, the short one swings from the hip. At phase 0 it is a plain 人
      const S = o.st ?? STRIDE, f = p => { p -= Math.floor(p); return p < .5 ? [lerp(S, -S, p * 2), 0] : [lerp(-S, S, E.io2(p * 2 - 1)), -.11 * Math.sin((p * 2 - 1) * Math.PI)]; }, b = Math.cos(o.walk * 4 * Math.PI);
      FL = f(o.walk + .5); FR = f(o.walk); T = [.10 + .02 * b, -(.985 - .04 * b)]; K = mix(FL, T, .5); Q = [K[0] + .15 * clamp((FR[0] - FL[0]) / S, -1, 1), K[1] + .02];
    } else {
      const of = .305 * s; FL = [-.49 * s, 0]; FR = [.494 * s, 0]; K = [-.185 * s, -Math.sqrt(Math.max(.05, .3602 - of * of))]; Q = [K[0] + .19 * Math.min(1, s), K[1]]; T = [K[0] + .561 * Math.sin(th), K[1] - .561 * Math.cos(th)];
      if (o.kick) FR = [FR[0] + o.kick[0], FR[1] + o.kick[1]];
    }
    const sq = o.sq ?? 1, r = o.rot || 0, cr = Math.cos(r), sr = Math.sin(r), py = o.py ?? 0;
    const at = p => { const x = p[0] * D * (1 + (1 - sq) * .35), y = p[1] * sq - py, X = x * cr - y * sr, Y = x * sr + y * cr + py; return [M[0] + (X * ex[0] - Y * ex[1]) * h, M[1] + (X * ex[1] + Y * ex[0]) * h]; };
    const t = at(T), k = at(K), a = at(FL), b = at(FR), q = at(Q), body = { T: t, K: k, A: a, B: b, M };
    if (!on) return body;
    const { g, size: Z } = on, w = (o.w ?? Z.w) * h, col = o.col || on.body;
    if (o.inset) { const c = [(t[0] * 2 + a[0] + b[0]) / 4, (t[1] * 2 + a[1] + b[1]) / 4]; for (const p of [t, k, a, b, q]) { p[0] = lerp(c[0], p[0], o.inset); p[1] = lerp(c[1], p[1], o.inset); } body.T = at(T); }
    if (o.arms) { // a person with one more stroke is 大, "big"
      const m = mix(k, t, .52), d = .5 * h * o.arms, c = (o.up ?? 0) * 1.1;
      if (Math.abs(c) < .06) bar(g, [m[0] - d, m[1] + .02 * h], [m[0] + d, m[1] - .02 * h], w * .92, col, { seed: 5 }); else for (const s of [-1, 1]) bar(g, m, [m[0] + s * Math.cos(c) * d, m[1] - Math.sin(c) * d], w * Z.arm, col, { seed: 5 + s });
    }
    bar(g, q, b, w, col, { seed: o.seed || 2 }); limb(g, a, k, t, w, col);
    if (o.eyes !== 0) { // the pupils move along the body more than across it, so they never leave the face
      const [down, R, gap, lid] = Z.eye, dx = k[0] - t[0], dy = k[1] - t[1], l = Math.hypot(dx, dy), u = [dx / l, dy / l], n = [-u[1] * Math.sign(D), u[0] * Math.sign(D)], look = o.look || [0, 0];
      const la = (look[0] * u[0] + look[1] * u[1]) * .024, ln = clamp(look[0] * n[0] + look[1] * n[1], -1, 1) * .009, c = [t[0] + (u[0] * (down + la) + n[0] * ln) * h, t[1] + (u[1] * (down + la) + n[1] * ln) * h];
      for (const s of [-1, 1]) { const X = c[0] - n[0] * s * gap * h, Y = c[1] - n[1] * s * gap * h; o.blink > .5 ? bar(on.fine, [X - R * lid * h, Y], [X + R * lid * h, Y], R * .8 * h, on.eye) : dot(on.fine, X, Y, R * h, on.eye); }
    }
    return body;
  }

  function agent(on, x, y, r, o = {}) { // an AI, r from its middle to its edge
    const [gap, move, R, lid, thick] = on.size.ball, k = o.look || [0, 0]; dot(on.g, x, y, r, o.col || on.agent); if (o.eyes === 0) return;
    for (const s of [-1, 1]) { const X = x + s * r * gap + k[0] * r * move, Y = y - r * .06 + k[1] * r * move; o.blink ? bar(on.fine, [X - r * lid, Y], [X + r * lid, Y], r * thick, on.eye) : dot(on.fine, X, Y, r * R, on.eye); }
  }

  Object.assign(root.Crayon, { SIZE, STRIDE, ren, agent });
})(typeof window !== 'undefined' ? window : globalThis);
