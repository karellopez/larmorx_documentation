/* LARMORX documentation: maps on a cortical surface (evidence pages with `surfaces: true`).
 *
 * Every panel of an example shows one map on the same surface, seen from the same side: drag one and all
 * turn, point at a place and every panel says its value there. The data are the evidence JSON's `meshes`,
 * `scales` and `surfaces` (larmorx_validation.evidence.surface_register): a mesh's triangles and shapes and
 * each map as zlib-compressed byte planes, a map as 16-bit integers times its scale (-32768: no value).
 * One hidden WebGL 2 canvas draws every panel, one after the other, and the picture is copied into the panel's own
 * canvas, so a page may hold any number of panels. Without JavaScript or WebGL 2 the still pictures stay.
 */
(function () {
  'use strict';
  var UNKNOWN = -32768;
  var docs = {}, blobs = {}, meshes = {}, gl = null, canvas = null, prog = null, loc = {};

  function el(tag, attrs, text) {
    var e = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) { e.setAttribute(k, attrs[k]); });
    if (text !== undefined) e.textContent = text;
    return e;
  }
  function getJson(src) {
    return docs[src] || (docs[src] = fetch(src).then(function (r) { if (!r.ok) throw new Error(src + ': ' + r.status); return r.json(); }));
  }
  function getBlob(base, spec) {
    if (blobs[spec.blob]) return blobs[spec.blob];
    return (blobs[spec.blob] = fetch(base + spec.blob).then(function (r) {
      if (!r.ok) throw new Error(spec.blob + ': ' + r.status);
      return new Response(r.body.pipeThrough(new DecompressionStream('deflate'))).arrayBuffer();
    }).then(function (buf) {
      var raw = new Uint8Array(buf);
      if (spec.dtype === 'u1') return raw;
      var n = raw.length / 2, out = new Uint8Array(raw.length);
      for (var i = 0; i < n; i++) { out[2 * i] = raw[i]; out[2 * i + 1] = raw[n + i]; }
      return spec.dtype === 'u2' ? new Uint16Array(out.buffer) : new Int16Array(out.buffer);
    }));
  }

  /* ------------------------------------------------------------------ the drawing */
  var VERT = '#version 300 es\n' +
    'in vec3 p; in vec3 n; in float v; in float known; in float inside;\n' +
    'uniform mat3 turn; uniform vec2 zoom;\n' +
    'out vec3 at; out float light; out float value; out float have; out float hurt;\n' +
    'void main() { vec3 q = turn * p; vec3 m = turn * n; at = p; light = m.z; value = v; have = known; hurt = inside;\n' +
    '  gl_Position = vec4(q.xy * zoom, -q.z / 200.0, 1.0); }';
  var FRAG = '#version 300 es\n' +
    'precision highp float;\n' +
    'in vec3 at; in float light; in float value; in float have; in float hurt;\n' +
    'uniform sampler2D scale; uniform vec2 window; uniform vec3 none; uniform vec3 pick; uniform float picked;\n' +
    'out vec4 colour;\n' +
    'void main() {\n' +
    '  float t = clamp((value - window.x) / (window.y - window.x), 0.0, 1.0);\n' +
    '  vec3 c = texture(scale, vec2((t * 255.0 + 0.5) / 256.0, 0.5)).rgb;\n' +
    '  if (have < 0.999) c = none;\n' +
    '  c *= 0.70 + 0.30 * clamp(light, 0.0, 1.0);\n' +
    '  float w = max(fwidth(hurt), 1e-4);\n' +
    '  float line = 1.0 - smoothstep(0.8, 1.8, abs(hurt - 0.5) / w);\n' +
    '  if (hurt > 0.001) c = mix(c, vec3(0.55, 0.02, 0.24), line);\n' +
    '  if (picked > 0.5) { float d = distance(at, pick);\n' +
    '    c = mix(c, vec3(1.0), smoothstep(1.2, 1.5, d) * (1.0 - smoothstep(3.3, 3.6, d)));\n' +
    '    c = mix(c, vec3(0.09, 0.07, 0.06), smoothstep(1.8, 2.1, d) * (1.0 - smoothstep(2.7, 3.0, d))); }\n' +
    '  colour = vec4(c, 1.0);\n' +
    '}';

  function begin() {
    if (gl) return true;
    canvas = document.createElement('canvas');
    gl = canvas.getContext('webgl2', { antialias: true, alpha: true, preserveDrawingBuffer: true });
    if (!gl) return false;
    prog = gl.createProgram();
    [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]].forEach(function (s) {
      var sh = gl.createShader(s[0]);
      gl.shaderSource(sh, s[1]); gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(sh));
      gl.attachShader(prog, sh);
    });
    ['p', 'n', 'v', 'known', 'inside'].forEach(function (a, i) { gl.bindAttribLocation(prog, i, a); });
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
    ['turn', 'zoom', 'scale', 'window', 'none', 'pick', 'picked'].forEach(function (u) { loc[u] = gl.getUniformLocation(prog, u); });
    gl.enable(gl.DEPTH_TEST);
    return true;
  }
  function buffer(data, target) {
    var b = gl.createBuffer();
    gl.bindBuffer(target || gl.ARRAY_BUFFER, b);
    gl.bufferData(target || gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    return b;
  }
  /* x, y, z of one corner after the other */
  function triples(a, scale, Out) {
    var out = new Out(a.length);
    for (var i = 0; i < a.length; i++) out[i] = a[i] * scale;
    return out;
  }
  function normals(p, f) {
    var n = new Float32Array(p.length);
    for (var i = 0; i < f.length; i += 3) {
      var a = 3 * f[i], b = 3 * f[i + 1], c = 3 * f[i + 2];
      var ux = p[b] - p[a], uy = p[b + 1] - p[a + 1], uz = p[b + 2] - p[a + 2];
      var vx = p[c] - p[a], vy = p[c + 1] - p[a + 1], vz = p[c + 2] - p[a + 2];
      var x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx;
      [a, b, c].forEach(function (o) { n[o] += x; n[o + 1] += y; n[o + 2] += z; });
    }
    for (i = 0; i < n.length; i += 3) {
      var l = Math.hypot(n[i], n[i + 1], n[i + 2]) || 1;
      n[i] /= l; n[i + 1] /= l; n[i + 2] /= l;
    }
    return n;
  }
  function getMesh(base, src, doc, hemi) {
    var key = src + hemi, m = doc.meshes[hemi];
    if (meshes[key]) return meshes[key];
    return (meshes[key] = Promise.all([getBlob(base, m.faces)].concat(m.shapes.map(function (s) { return getBlob(base, s.xyz); }))).then(function (got) {
      var faces = triples(got[0], 1, Uint16Array), out = { n: m.vertices, count: faces.length, index: buffer(faces, gl.ELEMENT_ARRAY_BUFFER), shapes: {} };
      m.shapes.forEach(function (s, i) {
        var p = triples(got[i + 1], s.xyz.scale, Float32Array), q = normals(p, faces);
        out.shapes[s.id] = { p: p, n: q, pb: buffer(p), nb: buffer(q) };
      });
      return out;
    }));
  }
  var textures = {};
  function texture(name, steps) {
    if (textures[name]) return textures[name];
    var c = document.createElement('canvas'), g = c.getContext('2d');
    c.width = 256; c.height = 1;
    var fill = g.createLinearGradient(0, 0, 256, 0);
    steps.forEach(function (s, i) { fill.addColorStop(i / (steps.length - 1), s); });
    g.fillStyle = fill; g.fillRect(0, 0, 256, 1);
    var t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c);
    [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(function (p) { gl.texParameteri(gl.TEXTURE_2D, p[0], p[1]); });
    return (textures[name] = t);
  }
  var maps = {};
  function getMap(base, spec) {
    var key = spec.blob + (spec.lesion ? spec.lesion.blob : '');
    if (maps[key]) return maps[key];
    var need = [getBlob(base, spec)];
    if (spec.lesion) need.push(getBlob(base, spec.lesion));
    return (maps[key] = Promise.all(need).then(function (got) {
      var raw = got[0], v = new Float32Array(raw.length), known = new Float32Array(raw.length);
      for (var i = 0; i < raw.length; i++) if (raw[i] !== UNKNOWN) { v[i] = raw[i] * spec.scale; known[i] = 1; }
      var inside = got[1] ? Float32Array.from(got[1], function (x) { return x / 255; }) : new Float32Array(raw.length);
      return { v: v, known: known, vb: buffer(v), kb: buffer(known), ib: buffer(inside) };
    }));
  }

  /* ------------------------------------------------------------------ an example */
  function View(box) {
    var self = this;
    this.box = box; this.src = box.dataset.src; this.base = box.dataset.blobs;
    this.stages = {};
    [].forEach.call(box.querySelectorAll('.sv-panel'), function (p) {
      self.stages[p.dataset.panel] = { panel: p, stage: p.querySelector('.sv-stage'), number: p.querySelector('.sv-number'), at: null };
    });
    this.yaw = 0; this.pitch = 0; this.zoom = 1; this.shape = 'inflated'; this.pick = -1;
    getJson(this.src).then(function (doc) {
      self.doc = doc;
      self.ex = doc.surfaces.filter(function (s) { return s.id === box.dataset.id; })[0];
      self.controls();
      self.show(self.ex.outputs[0].id);
    }).catch(function (e) { box.classList.add('sv-still'); console.warn('surface:', e); });
  }
  View.prototype.controls = function () {
    var self = this, bar = this.box.querySelector('.sv-controls');
    function group(label, items, current, pick) {
      var g = el('div', { 'class': 'sv-group', role: 'group', 'aria-label': label });
      items.forEach(function (it) {
        var b = el('button', { type: 'button', 'aria-pressed': String(it.id === current) }, it.label);
        b.addEventListener('click', function () {
          if (current !== null) [].forEach.call(g.children, function (o) { o.setAttribute('aria-pressed', String(o === b)); });
          pick(it.id);
        });
        if (current === null) b.removeAttribute('aria-pressed');
        g.appendChild(b);
      });
      return g;
    }
    bar.textContent = '';
    bar.appendChild(group('What is shown', this.ex.outputs, this.ex.outputs[0].id, function (id) { self.show(id); }));
    var second = el('div', { 'class': 'sv-second' });
    second.appendChild(group('Seen from', [{ id: 'out', label: 'Outside' }, { id: 'in', label: 'Middle' }, { id: 'top', label: 'Above' }, { id: 'under', label: 'Below' }], null, function (id) {
      self.yaw = id === 'in' ? Math.PI : 0;
      self.pitch = id === 'top' ? Math.PI / 2 : id === 'under' ? -Math.PI / 2 : 0;
      self.zoom = 1; self.draw();
    }));
    second.appendChild(group('Surface', this.doc.meshes[this.ex.outputs[0].mesh].shapes, this.shape, function (id) { self.shape = id; self.draw(); }));
    second.appendChild(group('Size', [{ id: '+', label: '+' }, { id: '-', label: '−' }], null, function (id) {
      self.zoom = Math.min(6, Math.max(1, self.zoom * (id === '+' ? 1.4 : 1 / 1.4))); self.draw();
    }));
    bar.appendChild(second);
    Object.keys(this.stages).forEach(function (id) { self.stage(self.stages[id]); });
    window.addEventListener('resize', function () { self.draw(); });
  };
  View.prototype.stage = function (s) {
    var self = this, from = null;
    s.canvas = el('canvas', { tabindex: '0', role: 'img', 'aria-label': s.panel.dataset.label + '. Arrow keys turn it.' });
    s.read = el('output', { 'class': 'sv-read', 'aria-hidden': 'true' });
    s.stage.appendChild(s.canvas); s.stage.appendChild(s.read);
    s.canvas.addEventListener('pointerdown', function (e) { from = [e.clientX, e.clientY, self.yaw, self.pitch]; s.canvas.setPointerCapture(e.pointerId); });
    s.canvas.addEventListener('pointermove', function (e) {
      if (from) {
        self.yaw = from[2] + (e.clientX - from[0]) * 0.011;
        self.pitch = Math.max(-1.6, Math.min(1.6, from[3] + (e.clientY - from[1]) * 0.011));
        self.pick = -1; self.draw();
      } else if (e.pointerType !== 'touch') self.find(s, e);
    });
    ['pointerup', 'pointercancel'].forEach(function (n) { s.canvas.addEventListener(n, function (e) {
      var still = from && Math.hypot(e.clientX - from[0], e.clientY - from[1]) < 4;
      from = null; if (still) self.find(s, e);
    }); });
    s.canvas.addEventListener('pointerleave', function () { if (!from) { self.pick = -1; self.draw(); } });
    s.canvas.addEventListener('keydown', function (e) {
      var k = { ArrowLeft: [-0.15, 0], ArrowRight: [0.15, 0], ArrowUp: [0, -0.15], ArrowDown: [0, 0.15] }[e.key];
      if (!k) return;
      e.preventDefault(); self.yaw += k[0]; self.pitch = Math.max(-1.6, Math.min(1.6, self.pitch + k[1])); self.draw();
    });
  };
  View.prototype.show = function (id) {
    var self = this, out = this.ex.outputs.filter(function (o) { return o.id === id; })[0];
    this.wanted = id;
    this.box.classList.add('sv-busy');
    var ids = Object.keys(out.maps);
    return getMesh(this.base, this.src, this.doc, out.mesh).then(function (mesh) {
      return Promise.all(ids.map(function (p) { return getMap(self.base, out.maps[p]); })).then(function (got) {
        if (self.wanted !== id) return;
        self.out = out; self.mesh = mesh; self.maps = {}; self.pick = -1;
        ids.forEach(function (p, i) { self.maps[p] = got[i]; });
        self.words();
        self.box.classList.remove('sv-busy'); self.box.classList.add('sv-live');
        self.draw();
      });
    });
  };
  View.prototype.words = function () {
    var self = this, out = this.out, k = this.ex.outputs.indexOf(out), j = this.doc.surfaces.indexOf(this.ex);
    this.box.querySelector('.sv-says').textContent = out.says;
    var bar = this.box.querySelector('.sv-bar');
    bar.style.background = 'linear-gradient(90deg,' + this.doc.scales[out.scale].join(',') + ')';
    var ends = this.box.querySelectorAll('.sv-end');
    ends[0].textContent = out.ends[0]; ends[1].textContent = out.ends[1];
    Object.keys(this.stages).forEach(function (id) {
      var s = self.stages[id], v = out.numbers && out.numbers.values[id];
      s.panel.hidden = !(id in out.maps);
      s.number.textContent = '';
      if (v === undefined || v === null) return;
      var b = el('span', { 'class': 'num', 'data-ev': self.doc.tool + ':/surfaces/' + j + '/outputs/' + k + '/numbers/values/' + id }, fixed(v));
      s.number.appendChild(b); s.number.appendChild(document.createTextNode(' ' + out.numbers.label));
    });
  };
  function fixed(v) { return Math.abs(v) >= 1.5 ? v.toFixed(2) : v.toFixed(3); }
  View.prototype.matrix = function () {
    var side = this.out.mesh === 'R' ? 1 : -1, cy = Math.cos(this.yaw), sy = Math.sin(this.yaw), cp = Math.cos(this.pitch), sp = Math.sin(this.pitch);
    // right, up and towards the reader, for the half seen from outside
    var B = [[0, side, 0], [0, 0, 1], [side, 0, 0]];
    var Y = [[cy, 0, sy], [0, 1, 0], [-sy, 0, cy]], X = [[1, 0, 0], [0, cp, -sp], [0, sp, cp]];
    function mul(a, b) { return a.map(function (r) { return [0, 1, 2].map(function (c) { return r[0] * b[0][c] + r[1] * b[1][c] + r[2] * b[2][c]; }); }); }
    return mul(X, mul(Y, B));
  };
  View.prototype.draw = function () {
    if (!this.out || this.waiting) return;
    var self = this;
    this.waiting = true;
    requestAnimationFrame(function () { self.waiting = false; self.paint(); });
  };
  View.prototype.paint = function () {
    var self = this, m = this.matrix(), shape = this.mesh.shapes[this.shape], out = this.out;
    var flat = new Float32Array([m[0][0], m[1][0], m[2][0], m[0][1], m[1][1], m[2][1], m[0][2], m[1][2], m[2][2]]);
    gl.useProgram(prog);
    gl.uniformMatrix3fv(loc.turn, false, flat);
    gl.uniform2f(loc.window, out.window[0], out.window[1]);
    gl.uniform3f(loc.none, 0.647, 0.616, 0.561);
    gl.uniform1f(loc.picked, this.pick >= 0 ? 1 : 0);
    if (this.pick >= 0) gl.uniform3f(loc.pick, shape.p[3 * this.pick], shape.p[3 * this.pick + 1], shape.p[3 * this.pick + 2]);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, texture(out.scale, this.doc.scales[out.scale])); gl.uniform1i(loc.scale, 0);
    Object.keys(this.maps).forEach(function (id) {
      var s = self.stages[id], map = self.maps[id], r = Math.min(window.devicePixelRatio || 1, 2);
      var w = Math.round(s.stage.clientWidth * r), h = Math.round(s.stage.clientHeight * r);
      if (!w || !h) return;
      if (canvas.width < w || canvas.height < h) { canvas.width = Math.max(w, canvas.width); canvas.height = Math.max(h, canvas.height); }
      gl.viewport(0, canvas.height - h, w, h);
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      // 184 mm across at size 1, as the still pictures
      gl.uniform2f(loc.zoom, self.zoom / 92, self.zoom / 92 * w / h);
      [[0, shape.pb, 3], [1, shape.nb, 3], [2, map.vb, 1], [3, map.kb, 1], [4, map.ib, 1]].forEach(function (a) {
        gl.bindBuffer(gl.ARRAY_BUFFER, a[1]); gl.enableVertexAttribArray(a[0]); gl.vertexAttribPointer(a[0], a[2], gl.FLOAT, false, 0, 0);
      });
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, self.mesh.index);
      gl.drawElements(gl.TRIANGLES, self.mesh.count, gl.UNSIGNED_SHORT, 0);
      if (s.canvas.width !== w || s.canvas.height !== h) { s.canvas.width = w; s.canvas.height = h; }
      var g = s.canvas.getContext('2d');
      g.clearRect(0, 0, w, h); g.drawImage(canvas, 0, 0, w, h, 0, 0, w, h);
      var v = self.pick >= 0 && map.known[self.pick] ? map.v[self.pick] : null;
      s.read.textContent = self.pick < 0 ? '' : v === null ? 'no value' : out.read === 'ratio' ? '× ' + Math.pow(2, v).toFixed(2) : v.toFixed(2) + (out.unit ? ' ' + out.unit : '');
    });
  };
  /* the vertex under the pointer, the nearest to the reader */
  View.prototype.find = function (s, e) {
    var box = s.canvas.getBoundingClientRect(), k = 92 / this.zoom * 2 / box.width;
    var x = (e.clientX - box.left - box.width / 2) * k, y = -(e.clientY - box.top - box.height / 2) * k;
    var m = this.matrix(), p = this.mesh.shapes[this.shape].p, best = -1, depth = -1e9;
    for (var i = 0; i < p.length; i += 3) {
      var a = p[i], b = p[i + 1], c = p[i + 2];
      var dx = m[0][0] * a + m[0][1] * b + m[0][2] * c - x;
      if (dx > 1.6 || dx < -1.6) continue;
      var dy = m[1][0] * a + m[1][1] * b + m[1][2] * c - y;
      var d = dx * dx + dy * dy;
      if (d > 2.6) continue;
      var z = m[2][0] * a + m[2][1] * b + m[2][2] * c - 2 * d;
      if (z > depth) { depth = z; best = i / 3; }
    }
    if (best !== this.pick) { this.pick = best; this.draw(); }
  };

  /* What the page shows against the still pictures' data: every map decoded, its extremes within its window's integers. */
  window.LX_SURFACE = { views: [], ready: function () {
    return Promise.all(window.LX_SURFACE.views.map(function (v) { return v.out ? v.out.id : null; }));
  } };
  function start() {
    var boxes = [].slice.call(document.querySelectorAll('.sv'));
    if (!boxes.length) return;
    var able = window.DecompressionStream && window.IntersectionObserver;
    try { able = able && begin(); } catch (e) { able = false; console.warn('surface:', e); }
    if (!able) { boxes.forEach(function (b) { b.classList.add('sv-still'); }); return; }
    var see = new IntersectionObserver(function (seen) {
      seen.forEach(function (s) { if (s.isIntersecting) { see.unobserve(s.target); window.LX_SURFACE.views.push(new View(s.target)); } });
    }, { rootMargin: '400px' });
    boxes.forEach(function (b) { see.observe(b); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
