/*!
Wonky Crayon, the characters of the essays. Copyright 2026 Yanjun Chen (https://yanjunchen.me)
CC BY-NC-ND 4.0: https://creativecommons.org/licenses/by-nc-nd/4.0/
SPDX-License-Identifier: CC-BY-NC-ND-4.0
*/
// Every essay has a character that is the essay in one gesture: Crayon.CAST.<name>(p, u, t). So have a paper that got in, an
// engine and the page that is not there. Held still they stand for it; look at one and it does its act. They are drawn with
// the pen of src/page.js.
// These files are drawings that happen to be written down as code: pass them on whole, and do not change them.
(function (root) {
  'use strict';
  const { lerp, seg, hash, E: { io2: io, out3: out, back } } = root.Crayon;
  const there = (u, a = .22, b = .72) => io(seg(u, 0, a)) * (1 - io(seg(u, b, 1))); // goes there, stays, comes back

  // About 100 units tall, standing at (0, 0).
  // u is how far its act has got (0 at rest); t is the clock, for whatever moves meanwhile.
  const BOOKS = ['hot', 'agent', 'body', 'moss', 'line', 'hot', 'agent'];
  const CAST = {
    // "Crooked" is "not" sitting on "straight". Look at it and it straightens up for a moment.
    crooked(p, u) { const k = there(u), C = p.C; p.turn(32, 0, .19 * (1 - k), () => { p.glyph('正', -32, -29.5, 62, C.body); p.glyph('不', -31, -82 - 9 * k, 53, C.hot, .13); }); p.agent(52, -9, 9, { look: [-.8, -.7], blink: u > .5 && u < .56 }); },
    // A picture that is written, not drawn.
    picture(p, u, t) {
      const C = p.C, k = u ? u * 1.9 : 0, a = -2.2 + k * .8; p.bar([-26, -26], [-36, 0], 4.5, C.line); p.bar([26, -26], [36, 0], 4.5, C.line); p.fill([[-52, -112], [51, -110], [52, -27], [-51, -26]], C.paper);
      const X = Math.cos(a) * 32, Y = -62 + Math.sin(a) * 26; p.dot(X, Y, 8, C.sun); p.dot(X + 3.6, Y - 2, 6.6, C.paper); p.path([[-50, -58], [-30, -76], [-14, -60], [8, -80], [28, -58], [50, -68]], 4.6, C.moss); p.path([[-50, -50], [-24, -62], [4, -52], [30, -60], [50, -54]], 3.6, C.moss);
      for (let r = 0; r < 2; r++) for (let i = -3; i < 4; i++) { const x = i * 14 + (r ? 7 : 0) + (k * 12) % 14; if (Math.abs(x) < 44) p.bar([x - 4, -40 + r * 6], [x + 4, -40 + r * 6], 2, C.agent, { seed: i + 9 }); } const b = -16 + k * 14; p.bar([b - 10, -43], [b + 10, -43], 4, C.dark, { on: p.B }); p.fill([[b + 1, -60], [b + 11, -47], [b + 1, -47]], C.hot, p.B); p.agent(-60, -11, 11, { look: [.9, -.7], blink: u > .8 && u < .86 });
    },
    // Pushing it up the slope; it slips back.
    uphill(p, u) {
      const C = p.C, k = u < .62 ? io(seg(u, 0, .6)) : 1 - io(seg(u, .66, .95)), s = 46 + 24 * k, r = 23, bx = -26 + .87 * s - .493 * r, by = -.493 * s - .87 * r, x = bx - 47, y = Math.min(0, -.567 * (x + 26));
      p.bar([-26, 0], [70, -54.4], 4.2, C.line); const q = p.ren({ x, y, h: 62, lean: 38 + 6 * k, look: [1, -.3], seed: 4 }); p.bar([q.T[0] - 7, q.T[1] + 18], [bx - r + 2, by + 3], 6.2, C.body, { seed: 7 }); p.agent(bx, by, r, { look: [.7, -.5] });
    },
    // One score, split: the knife comes down and "divide" opens.
    split(p, u, t) { const C = p.C, k = there(u, .16, .7), y = 5 * k; p.bar([-5 - 9 * k, -112], [-28 - 9 * k, -72], 8, C.hot, { seed: 2 }); p.bar([5 + 9 * k, -114], [29 + 9 * k, -72], 8, C.hot, { seed: 3 }); p.glyph('刀', 0, -50 + y, 58, C.body); for (let i = 0; i < 6; i++) { const X = (i - 2.5) * 18, h = u ? 7 * Math.max(0, Math.sin((u * 5 - i * .35) * Math.PI)) * (u < .8) : 0; p.fill([[X - 7.5, -13 - h], [X + 7.5, -13.4 - h], [X + 7.2, -h], [X - 7.2, -h]], C.body); for (const s of [-1, 1]) p.dot(X + s * 2.9, -8 - h, 1.3, C.eye, p.B); } },
    // It gets to where the turtle was. The turtle has moved on.
    chase(p, u, t) {
      const C = p.C, k = io(seg(u, .05, .4)), m = io(seg(u, .3, .6)), z = 1 - io(seg(u, .82, 1)), rx = -46 + 24 * k * z, tx = 26 + 20 * m * z, ry = -15 - 26 * Math.sin(Math.PI * seg(u, .05, .4)), w = 30, y = -9;
      for (const s of [-1, 1]) { const a = -Math.PI / 2 + s * .27 - .25; p.bar([rx + Math.cos(a) * 10, ry + Math.sin(a) * 10], [rx + Math.cos(a) * 32, ry + Math.sin(a) * 32], 6.6, C.agent, { seed: s + 3 }); } p.agent(rx, ry, 14.5, { look: [1, 0] });
      [-20, -8, 10, 21].forEach((X, i) => { const a = Math.sin(u * 26 + i * 1.7) * .55 * (m > 0 && m < 1); p.bar([tx + X, y - 1], [tx + X + Math.sin(a) * 11, y - 1 + Math.cos(a) * 10], 6.4, C.leaf, { seed: i }); }); p.dot(tx + w + 6, y - 7, 8, C.leaf); p.dot(tx + w + 8.4, y - 9, 1.5, C.dark, p.B); A2(p, tx, y, w); p.ren({ x: tx - 2, y: y - w + 2, h: 50, sp: .7, lean: 26, look: [-.8, .3], seed: 3 });
    },
    // Ten years of books on one head, and no way to copy them to another.
    books(p, u, t) { const C = p.C, on = u > 0 && u < .96, r = p.ren({ x: 0, y: 0, h: 46, walk: on ? u * 3 : .0, look: [.6, -1], blink: u > .4 && u < .46 }); let X = r.T[0], Y = r.T[1] - 1; for (let i = 0; i < 9; i++) { const s = on ? Math.sin(t * 5 + i * .28) * (i / 8) ** 1.4 * 5 : (hash(i) - .5) * 2, w = 30 * (.84 + .3 * hash(i * 3.3)); p.turn(X + s, Y - 3.9 - i * 7.7, (hash(i + 2) - .5) * .06 + s * .012, () => { p.fill([[-w / 2, -3.6], [w / 2, -3.6], [w / 2, 3.6], [-w / 2, 3.6]], C[BOOKS[i % 7]]); }); } },
    // "Crowd" is one person standing on two. Look at it and the one on top comes down.
    crowd(p, u) {
      const C = p.C, h = 57, w = .118, L = { x: -31, y: 0, h, w, seed: 3, look: [0, -1] }, R = { x: 31, y: 0, h, w, seed: 5, look: [0, -1] }, a = p.ren({ ...L, dry: 1 }).T, b = p.ren({ ...R, dry: 1 }).T, k = there(u, .3, .74), d = k * k * 24;
      if (k > .02) { const q = 1 - (1 - k) ** 2; p.ren({ ...L, x: -31 - d, look: [k, 0] }); p.ren({ ...R, x: 31 - d, look: [k, 0] }); p.ren({ x: lerp((a[0] + b[0]) / 2, 68, k), y: lerp((a[1] + b[1]) / 2, 0, q) - 60 * k * (1 - k), h, w, col: C.hot, sp: lerp(1.1, 1, k), look: [-k, 0] }); }
      else { p.ren(L); p.ren(R); p.ren({ feet: [a, b], h, w, col: C.hot }); }
    },
    // What is this one worth? The tag swings.
    price(p, u, t) { const C = p.C, sw = u ? .42 * Math.sin(u * 22) * (1 - u) : 0, r = p.ren({ x: -20, y: 0, h: 92, look: [1, u ? .8 : .4], blink: u > .7 && u < .76 }), X = r.T[0] + 20, Y = r.T[1] + 40; p.path([[r.T[0] + 3, r.T[1] + 9], [r.T[0] + 14, r.T[1] + 25], [X, Y]], 1.8, C.body); p.turn(X, Y, .12 + sw, () => { p.fill([[-9, -8], [8, -22], [42, -22], [42, 22], [8, 22], [-9, 8]], C.hot); p.dot(0, 0, 3.2, C.eye); p.path([[17, -8], [20, -13], [27, -14], [31, -9], [29, -3], [24, 1], [24, 6]], 3.6, C.dark, p.B); p.dot(24, 12.5, 2.3, C.dark, p.B); }); },
    // In Chinese, taking the blame is carrying the wok. It is on this one's own back, and still the arm points at the agent.
    // Look, and the wok lands on the agent's head. The agent shakes its head, and back it comes.
    wok(p, u) {
      const C = p.C, h = 80, x = -11, X = 56, r = 13.5, s = h / 330, k = u ? io(seg(u, .06, .28)) * (1 - io(seg(u, .6, .82))) : 0, hit = u > .28 && u < .5 ? Math.exp(-(u - .28) * 22) : 0, press = u > .82 ? Math.sin((u - .82) * 34) * Math.exp(-(u - .82) * 16) : 0, no = u > .4 && u < .62 ? Math.sin((u - .4) * 57) : 0;
      const me = { x, y: 0, h, lean: 56 - 24 * k + 12 * press, col: C.hot, seed: 3 }, { T, K } = p.ren({ ...me, dry: 1 }), l = Math.hypot(T[0] - K[0], T[1] - K[1]), n = [(T[1] - K[1]) / l, (K[0] - T[0]) / l], a = Math.atan2(T[1] - K[1], T[0] - K[0]) + Math.PI, m = [lerp(K[0], T[0], .56), lerp(K[1], T[1], .56)], q = r * (1 - .2 * hit);
      p.agent(X + no * 2.2, -q, r, { look: k > .5 ? [no * .5, -.2] : [-.8, -.7], blink: hit > .35 });
      p.turn(lerp(lerp(K[0], T[0], .34) + n[0] * h * .08, X + no * 3.4, k), lerp(lerp(K[1], T[1], .34) + n[1] * h * .08, -2 * q + 1, k) - 150 * k * (1 - k), lerp(a, Math.PI + .2 + no * .07, k), () => {
        const g = p.A; p.bar([116 * s, lerp(-6, 14, k) * s], [262 * s, lerp(-38, 92, k) * s], 34 * s, '#a07f55', { seed: 3 }); g.fillStyle = C.line; g.beginPath(); g.arc(0, -4 * s, 130 * s, 0, Math.PI); g.closePath(); g.fill(); p.bar([-142 * s, -4 * s], [142 * s, -4 * s], 25 * s, C.body, { seed: 2 });
      });
      p.bar(m, [m[0] + h * .62, m[1] + h * (.15 - .3 * k)], h * .1, C.hot, { seed: 6 }); p.ren({ ...me, look: [1, k > .5 ? .3 : -.1], blink: press > .4 });
    },
    // Not born yet: asleep inside an egg that is only a line. Look, and it wakes, knocks until the egg rocks, and looks
    // back at you. Then it goes to sleep again.
    unborn(p, u) {
      const C = p.C, up = there(u, .16, .84), v = u - .26, a = v > 0 && v < .56 ? .16 * Math.sin(v * 36) * Math.exp(-v * 4.4) : 0, x = -a * 82, y = -24 - 19 * up, r = 18, shut = up < .45, P = []; for (let i = 0; i <= 26; i++) { const q = i / 26 * 2 * Math.PI - 1.1, s = Math.sin(q); P.push([Math.cos(q) * 38 * (1 + .14 * s), -52 + 51 * s]); }
      p.turn(0, 0, a, () => {
        p.path(P, 5.4, C.body); p.agent(x, y, r, { look: [.75, -.35], blink: u > .66 && u < .71, eyes: shut ? 0 : 1 }); if (shut) for (const s of [-1, 1]) p.path([[x + s * 6.8 - 3.8, y - 1.6], [x + s * 6.8, y + .8], [x + s * 6.8 + 3.8, y - 1.6]], 2.4, C.dark, p.B); // asleep: two lids
        if (Math.abs(a) > .055) for (const k of [-1, 0, 1]) { const s = -Math.sign(a), X = s * (47 + 2 * Math.abs(k)), Y = -46 + k * 13; p.bar([X, Y], [X + s * 9, Y + k * 4], 3, C.hot, { seed: k + 3 }); } // a knock
      });
      if (shut) [[39, -84, 7.5], [49, -98, 9.5], [61, -114, 12]].forEach(([X, Y, s], i) => p.path([[X, Y], [X + s, Y - .5], [X + .5, Y + s], [X + s + .5, Y + s]], 2.3 + i * .4, C.line));
    },
    // A red packet is about to fall into these hands, and so this has to be a lucky year. Look, and it does: out come the
    // coins, up jumps the person, twice, and then the packet goes back up to hang there for the next one.
    lucky(p, u) {
      const C = p.C, h = 56, w = 25, H = w * 1.36, a = u ? seg(u, .05, .2) ** 2 : 0, k = a * (1 - io(seg(u, .7, .92))), v = u - .2, hit = v > 0 && v < .2 ? Math.exp(-v * 22) : 0, jump = u > .3 && u < .62 ? 10 * Math.abs(Math.sin((u - .3) / .16 * Math.PI)) : 0, y = lerp(-93, -h * 1.12 - H / 2 + 3, k) - jump + 4 * hit;
      p.ren({ x: -2, y: 0, h, hop: jump, sq: 1 - .1 * hit, arms: .98, up: .78, look: [.3, -1], col: C.hot, seed: 2, blink: u > .5 && u < .54 });
      p.turn(7 - 6 * k, y, .2 - .16 * k + .08 * Math.sin(u * 40) * (k > .9), () => {
        const P = []; for (let i = 0; i <= 8; i++) { const t = i / 8; P.push([lerp(-.49, .49, t) * w, (-.24 + .68 * t * (1 - t)) * H]); }
        p.fill([[-w / 2, -H / 2 + .6], [w / 2, -H / 2], [w / 2, H / 2], [-w / 2, H / 2 + .6]], '#c4532f'); p.path(P, 1.8, '#8f3a20', p.B); p.dot(0, -.5, w * .16, C.sun, p.B);
      });
      if (k < 1) for (const [X, l] of [[-6, 5], [5, 7], [16, 4]]) if (l * (1 - k) > 1.5) p.bar([X + 2.4, y - H / 2 - 4 - l * (1 - k)], [X + 1, y - H / 2 - 4], 2.6, C.line, { seed: X + 9 }); // it is falling
      if (v > 0 && v < .42) for (const [s, q] of [[-1, 1], [1, 1.1], [-.46, 1.24], [.5, 1.3]]) p.dot(1 + s * (15 + 116 * v), -92 - 150 * q * v + 760 * v * v, 3.4, C.sun);
    },
    // One name is called, and three of them stand up. Look, and they sit down, it is called again, and up they all come,
    // each of them looking at the other two.
    roll(p, u) {
      const C = p.C, WOOD = '#a07f55', top = -31, r = 16.5, sat = u ? io(seg(u, .02, .18)) : 0, v = u - .34, call = v > 0 && v < .34 ? Math.sin(v * 52) * Math.exp(-v * 10) : 0, met = u > .62 ? Math.sin(seg(u, .62, .96) * Math.PI * 2) : 0;
      for (const g of [p.A, p.B]) { g.save(); g.beginPath(); g.rect(-90, -170, 180, 170 + top); g.clip(); } // whoever sits is behind the desk
      [-43, 0, 43].forEach((x, i) => { const k = !u ? 1 : u < .4 ? 1 - sat : back(seg(u, .4 + i * .03, .56 + i * .03)), at = i === 1 ? (met < -.2 ? 1 : -1) : i ? -1 : 1; p.agent(x, lerp(top + 6, top - r + 2, k), r, { look: k < .5 ? [0, -1] : [at * .9, -.1], blink: u > .3 && u < .33 || u > .8 + i * .03 && u < .83 + i * .03 }); });
      for (const g of [p.A, p.B]) g.restore();
      p.bar([-70, top + 3], [70, top + 1], 8, WOOD, { seed: 2, on: p.B }); for (const s of [-1, 1]) p.bar([s * 55, top + 6], [s * 58, 0], 6, WOOD, { seed: s + 5, on: p.B });
      const O = []; for (let i = 0; i <= 16; i++) { const a = i / 16 * 2 * Math.PI - 1.9; O.push([22 + 14 * Math.cos(a), 17 * Math.sin(a)]); }
      p.turn(-1, -92 - 3 * Math.abs(call), .05 + .15 * call, () => { p.bar([-31, -18], [-32, 19], 7.6, C.hot, { seed: 1 }); p.path([[-31, -16], [-17, -17], [-8, -12], [-7, -5], [-14, 1], [-30, 3]], 7, C.hot); p.path(O, 7.2, C.hot); });
    },
    // The ground itself has eyes: the environment that learns along.
    ground(p, u) { const C = p.C, k = u ? there(u, .3, .7) : 0, h = 34 + 26 * k, P = []; for (let i = 0; i <= 24; i++) { const x = -44 + i * 3.4; P.push([x, 1.5 - h * Math.exp(-(((x + 4) / 20) ** 2))]); } p.fill([...P, [38, 6], [-44, 6]], C.line); for (const s of [-1, 1]) u > .84 && u < .9 ? p.bar([-4 + s * 6 - 3, 14 - h], [-4 + s * 6 + 3, 14 - h], 2, C.eye, { on: p.B }) : p.dot(-4 + s * 6 + 1.5, 14 - h, 2.6, C.eye, p.B); p.agent(50 + 3 * k, -14, 14, { look: [-.9, -.3 * k] }); },
    // Measured before anything else.
    ruler(p, u) { const C = p.C, k = u ? there(u, .3, .72) : 0, r = 20 + 9 * k; p.fill([[-34, -108], [-16, -108], [-16, 0], [-34, 0]], C.paper); for (let i = 1; i < 11; i++) p.bar([-15, -i * 10], [i % 5 ? -23.5 : -29.5, -i * 10], 3.6, C.dark, { on: p.B, seed: i }); p.bar([-14, -2 * r], [26, -2 * r], 2.6, C.hot); p.agent(12, -r, r, { look: [-.8, -.5] }); p.ren({ x: 58, y: 0, h: 56, dir: -1, look: [-1, .1], seed: 6 }); },
    // Eight runs of one experiment inside a single program: one frame, eight legs hopping at once.
    eight(p, u, t) {
      const C = p.C, k = Math.sin(Math.PI * u), X = 62, T = -112, B = -20; for (const s of [-1, 1]) p.bar([s * 40, B], [s * 44, 0], 4.5, C.line, { seed: s + 5 });
      for (const x of [-31, 0, 31]) p.bar([x, T + 4], [x, B - 4], 2.4, C.line, { seed: x }); p.bar([-X + 4, (T + B) / 2], [X - 4, (T + B) / 2], 2.4, C.line, { seed: 8 });
      for (let i = 0; i < 8; i++) { const x = (i % 4 - 1.5) * 31, y = B - 6 - (i < 4 ? 46 : 0), h = k * 9 * Math.abs(Math.sin(t * 7 + i * 1.3)), b = 3 + 4 * (1 - h / 9); p.bar([x - 5, y - h], [x + 6, y - h], 4, C.agent, { seed: i }); p.bar([x - 3, y - h], [x - 3 + b, y - 15 - h], 5, C.agent, { seed: i + 3 }); p.bar([x - 3 + b, y - 14 - h], [x - 1, y - 32 - h], 7, C.agent, { seed: i + 6 }); }
      p.bar([-X, T], [X, T], 5, C.hot, { seed: 1 }); p.bar([-X, B], [X, B], 5, C.hot, { seed: 2 }); p.bar([-X, T - 2], [-X, B + 2], 5, C.hot, { seed: 3 }); p.bar([X, T - 2], [X, B + 2], 5, C.hot, { seed: 4 });
    },
    // A page that is not there: the line breaks off, and the agent has walked up to look. It draws its own ground.
    gap: Object.assign((p, u, t, half) => {
      const C = p.C, k = u ? there(u, .3, .74) : 0; p.flat(-half, -34, 0); p.flat(88, half, 0); p.agent(lerp(-104, -52, k), -14, 14, { look: [.5 + .4 * k, .1 + .9 * k], blink: u > .5 && u < .54 });
      if (u) for (let i = 0; i < 4; i++) { const f = seg(u, .34 + i * .05, .72 + i * .05); if (f > 0 && f < 1) p.bar([-38 + i * 6, 2 + f * f * 70], [-33 + i * 6, 5 + f * f * 70], 3.4, C.line, { seed: i }); }
    }, { own: true }),
    // A paper that got in: the arrow through the target.
    hit(p, u) { const C = p.C, k = u ? out(seg(u, .12, .3)) : 1, y = lerp(-90, 0, k), q = u > .3 ? Math.sin((u - .3) * 40) * Math.exp(-(u - .3) * 14) * 3 : 0; p.glyph('中', q, -50, 92, C.body, .115, .8); p.bar([q, -108 + y], [q, -14 + y], 8, C.hot); p.fill([[q - 11, -17 + y], [q + 11, -17 + y], [q, y]], C.hot); for (const s of [-1, 1]) p.bar([q, -96 + y], [q + s * 11, -106 + y], 4, C.hot, { seed: s + 4 }); },
  };
  function A2(p, x, y, w) { const C = p.C, g = p.A; g.fillStyle = C.moss; g.beginPath(); g.arc(x, y, w, Math.PI, 0); g.closePath(); g.fill(); for (const k of [-.5, 0, .5]) p.bar([x + k * w * .7, y - w * .82 * (1 - k * k)], [x + k * w * 1.3, y - 2], 2.2, C.shell, { seed: k * 4 + 5 }); p.bar([x - w, y - 1], [x + w, y - 1], 3.6, C.shell); }

  root.Crayon.CAST = CAST;
})(window);
