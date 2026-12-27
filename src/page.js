/*!
Required Notice: Copyright 2026 Yanjun Chen (https://battam1111.github.io)
PolyForm Noncommercial License 1.0.0: https://polyformproject.org/licenses/noncommercial/1.0.0
SPDX-License-Identifier: PolyForm-Noncommercial-1.0.0
*/
// Drawings on a web page. Everything but the strokes is left transparent, so a drawing sits on the page itself, light or
// dark. One WebGL context serves every canvas of the page.
// Load it after crayon.js and cast/leads.js.
//   Crayon.studio(sheet, draw, boil) draws one picture. sheet: { g, w, h, r, ink }, the 2D context of a canvas, its size
//   in pixels, how many of them make one CSS pixel, and the colours (Crayon.INKS has a set for either theme). draw gets a
//   pen, and the pen works in CSS pixels. boil says which drawing of the lines this is: step it eight times a second and
//   the picture is alive, leave it and it stands still.
//   Crayon.studio.ready() says whether it can draw yet: the shader is compiled in the background and nothing waits for it.
(function (root) {
  'use strict';
  const K = root.Crayon, { hash } = K;

  // ---------- The studio: two flat layers and one shader ----------
  const FRAG = `#version 300 es
precision highp float;
uniform sampler2D uA,uB,uN; uniform vec2 uRes; uniform float uK,uBoil; out vec4 o;${K.cray(K.GRAIN.page)}
void main(){ vec2 px=gl_FragCoord.xy; px.y=uRes.y-px.y; vec2 q=px*uK; vec4 a=cray(uA,px,q,uK,vec3(2.6,2.6,.92),uBoil), b=cray(uB,px,q,uK,vec3(.9,.9,.35),uBoil); o=a*(1.-b.a)+b; }`;
  const cv = document.createElement('canvas'), gl = cv.getContext('webgl2', { alpha: true, antialias: false, preserveDrawingBuffer: true }); let P, U, tex, plain = !gl; // plain: no WebGL, or it was lost; the shapes are then shown as they are
  cv.addEventListener('webglcontextlost', () => { plain = true; });
  if (gl) {
    const sh = (k, s) => { const x = gl.createShader(k); gl.shaderSource(x, s); gl.compileShader(x); return x; };
    P = gl.createProgram(); gl.attachShader(P, sh(gl.VERTEX_SHADER, '#version 300 es\nin vec2 p; void main(){ gl_Position=vec4(p,0.,1.); }')); gl.attachShader(P, sh(gl.FRAGMENT_SHADER, FRAG)); gl.bindAttribLocation(P, 0, 'p'); gl.linkProgram(P);
  }
  const later = gl && gl.getExtension('KHR_parallel_shader_compile');
  const ready = () => { // the first time this is true, the program is set up
    if (plain || U) return true; if (later && !gl.getProgramParameter(P, later.COMPLETION_STATUS_KHR)) return false; if (!gl.getProgramParameter(P, gl.LINK_STATUS)) { plain = true; return true; }
    gl.useProgram(P); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    U = Object.fromEntries(['uA', 'uB', 'uN', 'uRes', 'uK', 'uBoil'].map(n => [n, gl.getUniformLocation(P, n)]));
    const mk = (i, wrap) => { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.LINEAR); for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, wrap); return t; };
    tex = [mk(0, gl.CLAMP_TO_EDGE), mk(1, gl.CLAMP_TO_EDGE)]; gl.uniform1i(U.uA, 0); gl.uniform1i(U.uB, 1); gl.uniform1i(U.uN, 2);
    mk(2, gl.REPEAT); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 256, 256, 0, gl.RGBA, gl.UNSIGNED_BYTE, K.noise());
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); return true;
  };
  // The two layers of each size of canvas, the six sizes used last.
  const layers = new Map(), pair = (w, h) => { const k = w + 'x' + h, p = layers.get(k) || [0, 1].map(() => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c.getContext('2d'); }); layers.delete(k); layers.set(k, p); if (layers.size > 6) layers.delete(layers.keys().next().value); return p; };
  const studio = (sheet, draw, boil = 0) => {
    const { w, h, r, g } = sheet, [A, B] = pair(w, h); for (const c of [A, B]) { c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, w, h); c.setTransform(r, 0, 0, r, 0, 0); }
    draw(pen(A, B, sheet.ink)); g.clearRect(0, 0, w, h);
    if (plain) { g.drawImage(A.canvas, 0, 0); g.drawImage(B.canvas, 0, 0); return; }
    if (cv.width < w || cv.height < h) { cv.width = Math.max(cv.width, w); cv.height = Math.max(cv.height, h); }
    gl.viewport(0, 0, w, h); gl.enable(gl.SCISSOR_TEST); gl.scissor(0, 0, w, h); [A, B].forEach((c, i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, tex[i]); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c.canvas); });
    gl.uniform2f(U.uRes, w, h); gl.uniform1f(U.uK, 2.1 / r); gl.uniform1f(U.uBoil, boil); gl.drawArrays(gl.TRIANGLES, 0, 3); g.drawImage(cv, 0, cv.height - h, w, h, 0, 0, w, h);
  };

  // ---------- The pen ----------
  // The strokes of crayon.js on the two layers: A is coarse, B is fine and for what must stay clean (eyes, small marks).
  function pen(A, B, C) {
    const on = { g: A, fine: B, body: C.body, eye: C.eye, agent: C.agent, size: K.SIZE.page }, dark = { ...on, eye: C.dark };
    const p = {
      C, A, B,
      bar: (a, b, w, col, o = {}) => K.bar(o.on || A, a, b, w, col, o), limb: (a, k, b, w, col) => K.limb(A, a, k, b, w, col), dot: (x, y, r, col, g = A) => K.dot(g, x, y, r, col),
      path: (P, w, col, g = A) => K.path(g, P, w, col), fill: (P, col, g = A) => K.fill(g, P, col), glyph: (c, x, y, s, col, w = .125, p = 1) => K.glyph(A, c, x, y, s, col, p, w),
      turn: (x, y, a, fn) => { for (const g of [A, B]) { g.save(); g.translate(x, y); g.rotate(a); } fn(); A.restore(); B.restore(); },
      agent: (x, y, r, o) => K.agent(dark, x, y, r, o), ren: o => K.ren(o.dry ? null : on, o), // the two leads; ren({ ..., dry: 1 }) only says where the head and the feet are
      flat: (x0, x1, y, s = 1) => { p.path([[x0, y], [x1, y]], 4.2 * s, C.line); for (let x = x0 + 9; x < x1 - 8; x += 31) { const h = hash(x * .13); if (h > .35) p.bar([x + h * 12, y + 9 + h * 9], [x + h * 12 - 8, y + 16 + h * 9], 2, C.faint, { seed: x }); } }, // the ground
      stick: (x, y) => { p.bar([x + 1, y - 2], [x + 6, y - 11], 5, C.hot, { seed: 2 }); p.bar([x + 5, y - 9], [x + 19, y - 35], 10, C.hot, { seed: 5 }); p.bar([x + 9, y - 13], [x + 15, y - 24], 10.5, C.paper, { seed: 6 }); }, // the crayon itself, its tip at (x, y)
    };
    return p;
  }

  K.studio = Object.assign(studio, { ready });
})(window);
