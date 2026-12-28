/* LARMORX evidence: the surface viewer.
 *
 * A worked example on a cortical surface (static/evidence/<tool>.json, an example with a
 * `surface`): one mesh, one panel for each program's run, one map for each comparison. Every
 * panel shows the same vertices from the same side and turns with the others:
 *
 *   - drawn on: each program's own surface, or one that all share (the inflated, the folded);
 *   - painted with: values all share (the folds) or each program's own (its sulcal depth, its curvature);
 *   - the comparisons' maps: how far apart two surfaces put each vertex, or the difference of two
 *     values, on one scale; a program with several outputs has a map for each, chosen above;
 *   - a selected vertex, marked in every panel, with its exact numbers in every file.
 *
 * What an example holds: larmorx_validation.evidence.surface. Coordinates and values are the files' own float32 numbers,
 * or in a compact example coordinates to 1/256 mm (larmorx_validation.evidence.surface_store: unpack). An example
 * with a `cut` also shows the image cut through the chosen vertex (static/js/surface-cut.js). WebGL2 draws one panel after the
 * other in one hidden canvas and copies it into the panel's own (a page may hold only a few WebGL
 * contexts). Without JavaScript or WebGL2 the still pictures and the metrics remain. Vanilla
 * JavaScript, no dependencies. Apache-2.0, as the site.
 */
(function () {
  'use strict';
  var EV = window.LX_EVIDENCE = window.LX_EVIDENCE || { docs: {}, viewers: [] };
  var doc = document, root = doc.documentElement;

  /* ---------------------------------------------------------- the renderer */
  var VS = '#version 300 es\n' +
    'in vec3 pos; in vec3 nor; in vec3 col; uniform mat3 rot; uniform vec3 mid; uniform vec2 scale; uniform vec2 shift;' +
    'out vec3 c; out vec3 n;' +
    'void main() { vec3 p = rot * (pos - mid); n = rot * nor; c = col;' +
    ' gl_Position = vec4((p.xy + shift) * scale, -p.z / 1000.0, 1.0); }';
  var FS = '#version 300 es\nprecision highp float; in vec3 c; in vec3 n; out vec4 o;' +
    'void main() { float l = clamp(normalize(n).z, 0.0, 1.0); o = vec4(min(c * (0.45 + 0.6 * l), vec3(1.0)), 1.0); }';
  var shared = null;
  function renderer() {
    if (shared !== null) return shared;
    var canvas = doc.createElement('canvas');
    var gl = canvas.getContext('webgl2', { antialias: true, alpha: true, premultipliedAlpha: true, preserveDrawingBuffer: false });
    if (!gl) { shared = false; return shared; }
    function shader(type, src) {
      var s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
      return s;
    }
    var p = gl.createProgram();
    gl.attachShader(p, shader(gl.VERTEX_SHADER, VS)); gl.attachShader(p, shader(gl.FRAGMENT_SHADER, FS));
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    gl.useProgram(p); gl.enable(gl.DEPTH_TEST);
    var at = {}, un = {};
    ['pos', 'nor', 'col'].forEach(function (k) { at[k] = gl.getAttribLocation(p, k); gl.enableVertexAttribArray(at[k]); });
    ['rot', 'mid', 'scale', 'shift'].forEach(function (k) { un[k] = gl.getUniformLocation(p, k); });
    shared = { gl: gl, canvas: canvas, at: at, un: un };
    return shared;
  }

  /* ------------------------------------------------------------- geometry */
  function normalsOf(xyz, faces) {
    var n = new Float32Array(xyz.length);
    for (var i = 0; i < faces.length; i += 3) {
      var a = 3 * faces[i], b = 3 * faces[i + 1], c = 3 * faces[i + 2];
      var ux = xyz[b] - xyz[a], uy = xyz[b + 1] - xyz[a + 1], uz = xyz[b + 2] - xyz[a + 2];
      var vx = xyz[c] - xyz[a], vy = xyz[c + 1] - xyz[a + 1], vz = xyz[c + 2] - xyz[a + 2];
      var x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx;
      [a, b, c].forEach(function (k) { n[k] += x; n[k + 1] += y; n[k + 2] += z; });
    }
    for (var j = 0; j < n.length; j += 3) {
      var l = Math.hypot(n[j], n[j + 1], n[j + 2]) || 1;
      n[j] /= l; n[j + 1] /= l; n[j + 2] /= l;
    }
    return n;
  }
  /* A sphere's outward direction at each vertex (a folded face's own normal points inwards). */
  function outwards(xyz) {
    var n = new Float32Array(xyz.length);
    for (var j = 0; j < n.length; j += 3) {
      var l = Math.hypot(xyz[j], xyz[j + 1], xyz[j + 2]) || 1;
      n[j] = xyz[j] / l; n[j + 1] = xyz[j + 1] / l; n[j + 2] = xyz[j + 2] / l;
    }
    return n;
  }
  function frame(xyz) {
    var lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity];
    for (var i = 0; i < xyz.length; i++) { var k = i % 3; if (xyz[i] < lo[k]) lo[k] = xyz[i]; if (xyz[i] > hi[k]) hi[k] = xyz[i]; }
    var mid = [0, 1, 2].map(function (k) { return (lo[k] + hi[k]) / 2; }), r = 0;
    for (var j = 0; j < xyz.length; j += 3) r = Math.max(r, Math.hypot(xyz[j] - mid[0], xyz[j + 1] - mid[1], xyz[j + 2] - mid[2]));
    return { mid: mid, radius: r };
  }
  /* A compact example's arrays (larmorx_validation.evidence.surface_store): the faces around each vertex one after
     another, each beginning where the last one ended; coordinates less the mean of the neighbours before them; a paint in bytes. */
  function unfan(counts, starts, c, b) {
    var f = new Uint32Array(3 * c.length), i = 0, k = 0, last = 0;
    for (var a = 0; a < counts.length; a++) for (var j = 0; j < counts[a]; j++, i++) {
      f[3 * i] = a; f[3 * i + 1] = starts[i >> 3] >> (i & 7) & 1 ? a + b[k++] : last;
      f[3 * i + 2] = last = a + c[i];
    }
    return f;
  }
  function unnear(d, f, step) {
    var n = d.length / 3, out = new Float32Array(3 * n), q = new Int16Array(3 * n), ends = new Uint32Array(n + 1), i, k, v;
    function sides(go) { for (i = 0; i < f.length; i += 3) for (k = 0; k < 3; k++) { var a = f[i + k], b = f[i + (k + 1) % 3]; if (a > b) go(a, b); else go(b, a); } }
    sides(function (a) { ends[a + 1]++; });
    for (v = 0; v < n; v++) ends[v + 1] += ends[v];
    var u = new Uint32Array(f.length), fill = ends.slice();
    sides(function (a, b) { u[fill[a]++] = b; });
    for (v = 0; v < n; v++) for (k = 0; k < 3; k++) {
      var s = 0, m = ends[v + 1] - ends[v];
      for (i = ends[v]; i < ends[v + 1]; i++) s += q[3 * u[i] + k];
      q[3 * v + k] = d[k * n + v] + (m ? Math.floor(s / m) : 0);
      out[3 * v + k] = q[3 * v + k] * step;
    }
    return out;
  }
  function stretched(a, scale, inter) {
    var out = new Float32Array(a.length);
    for (var i = 0; i < a.length; i++) out[i] = a[i] * scale + inter;
    return out;
  }
  function apart(a, b) {
    var out = new Float32Array(a.length / 3);
    for (var i = 0; i < out.length; i++) out[i] = Math.hypot(a[3 * i] - b[3 * i], a[3 * i + 1] - b[3 * i + 1], a[3 * i + 2] - b[3 * i + 2]);
    return out;
  }
  function mul(a, b) { // 3 x 3, rows
    var o = [];
    for (var i = 0; i < 3; i++) for (var j = 0; j < 3; j++) o.push(a[3 * i] * b[j] + a[3 * i + 1] * b[3 + j] + a[3 * i + 2] * b[6 + j]);
    return o;
  }
  function turn(axis, t) {
    var c = Math.cos(t), s = Math.sin(t);
    return axis === 'x' ? [1, 0, 0, 0, c, -s, 0, s, c] : [c, 0, s, 0, 1, 0, -s, 0, c];
  }
  /* The viewer's right, up and towards for each named side of a left hemisphere (x to the subject's
     right, y to the front, z up); on a right one outer and inner change places. */
  var SIDES = {
    lateral: [0, -1, 0, 0, 0, 1, -1, 0, 0], medial: [0, 1, 0, 0, 0, 1, 1, 0, 0],
    front: [-1, 0, 0, 0, 0, 1, 0, 1, 0], back: [1, 0, 0, 0, 0, 1, 0, -1, 0],
    top: [1, 0, 0, 0, 1, 0, 0, 0, 1], bottom: [-1, 0, 0, 0, 1, 0, 0, 0, -1]
  };
  function side(name, hemi) {
    if (hemi === 'rh') name = { lateral: 'medial', medial: 'lateral' }[name] || name;
    return SIDES[name].slice();
  }

  /* ============================================================== viewer */
  function SurfaceViewer(section, d, ex, base) {
    var K = this.K = EV.kit, self = this;
    this.section = section; this.ex = ex; this.sf = ex.surface;
    ex.panelById = {}; ex.panels.forEach(function (p) { ex.panelById[p.id] = p; });
    ex.diffById = {}; ex.diffs.forEach(function (x) { ex.diffById[x.id] = x; });
    // the mesh's shapes and paints and the comparisons' maps, read as the panels' arrays are
    var names = { shapes: { arrays: {} }, paints: { arrays: {} }, maps: { arrays: {} } };
    this.sf.shapes.forEach(function (s) { if (!s.own) names.shapes.arrays[s.id] = s; });
    this.sf.paints.forEach(function (s) { if (!s.own) names.paints.arrays[s.id] = s; });
    ex.diffs.forEach(function (x) { Object.keys(x.maps).forEach(function (o) { if (x.maps[o].blob || x.maps[o].from) names.maps.arrays[x.id + '|' + o] = x.maps[o]; }); });
    this.store = new K.Store({ panelById: Object.assign({}, ex.panelById, names) }, base);
    var def = ex['default'];
    this.s = { output: def.output, shape: def.shape, paint: def.paint, side: def.side, rot: side(def.side, this.sf.hemisphere), zoom: def.zoom || 1, vertex: def.vertex,
      panels: def.panels.slice(), diffs: def.diffs.slice(), mode: 'grid', a: def.compare.a, b: def.compare.b, blinkB: false };
    this.arrays = {}; this.waiting = {}; this.geometry = {}; this.colours = {};
    if (!renderer()) {
      var note = section.querySelector('.ev-still');
      if (note) note.appendChild(doc.createTextNode(' This browser has no WebGL2, so the surfaces cannot be turned.'));
      section.classList.add('ev-failed');
      return;
    }
    this.build();
    this.load('mesh').then(function () { self.update(); }).catch(function (e) { self.fail(e); });
  }
  EV.SurfaceViewer = SurfaceViewer;
  /* Whether a comparison's map has something to show (null: no such output; neither form: every value equal). */
  function differs(m) { return !!m && !!(m.blob || m.from); }
  var P = SurfaceViewer.prototype;

  P.fail = function (e) {
    if (this.status) { this.status.textContent = 'The surfaces could not be loaded (' + e.message + '); the metrics remain.'; this.status.hidden = false; }
    this.section.classList.add('ev-failed');
  };

  /* The arrays, decoded on first use: "mesh" (the faces' corners), else a store key. */
  P.load = function (key) {
    var self = this;
    if (this.arrays[key]) return Promise.resolve(this.arrays[key]);
    if (this.waiting[key]) return this.waiting[key];
    var keep = function (a) { self.arrays[key] = a; delete self.waiting[key]; return a; };
    if (key === 'mesh' && this.sf.mesh.pack === 'fan') {
      var parts = this.sf.mesh.parts, at = ['counts', 'starts', 'c', 'b'], here = this.store.ex.panelById;
      here.fan = { arrays: parts };
      return this.waiting[key] = Promise.all(at.map(function (k) { return self.store.get('fan:' + k); })).then(function (p) { return keep(unfan(p[0], p[1], p[2], p[3])); });
    }
    if (key === 'mesh') {
      this.store.ex.panelById.mesh = { arrays: { all: this.sf.mesh } };
      return this.store.get('mesh:all').then(function (d) {
        var f = new Uint32Array(d.length), t = 0;
        for (var i = 0; i < d.length; i++) { t += d[i]; f[i] = t; }
        self.arrays.mesh = f; return f;
      });
    }
    var spec = this.store.spec(key);
    // the same array as another's is read once; a distance's map is computed from the two surfaces
    if (spec.same) return this.waiting[key] = this.load(spec.same).then(keep);
    if (spec.from) return this.waiting[key] = Promise.all(spec.from.map(function (k) { return self.load(k); })).then(function (p) { return keep(apart(p[0], p[1])); });
    if (spec.pack === 'near') return this.waiting[key] = Promise.all([this.store.get(key), this.load('mesh')]).then(function (p) { return keep(unnear(p[0], p[1], spec.scale)); });
    // values kept in steps carry both `scale` and `inter`; a difference map's `scale` alone is the top of its colours
    return this.waiting[key] = this.store.get(key).then(function (a) { return keep(spec.inter === undefined ? a : stretched(a, spec.scale, spec.inter)); });
  };
  P.shapeOf = function (id) { return this.sf.shapes.filter(function (s) { return s.id === id; })[0]; };
  P.paintOf = function (id) { return this.sf.paints.filter(function (s) { return s.id === id; })[0]; };
  P.outputOf = function (id) { return this.ex.outputs.filter(function (o) { return o.id === id; })[0]; };
  /* A comparison's map of the output looked at; null where it has none (an input has no such output). */
  P.mapOf = function (id) { return this.ex.diffById[id].maps[this.s.output] || null; };
  /* The paint a panel shows: the chosen one, or the one that stands in where the panel has no such value. */
  P.paintFor = function (id) {
    var p = this.paintOf(this.s.paint);
    return p.own && !this.ex.panelById[id].arrays[p.id] ? (p['else'] ? this.paintOf(p['else']) : null) : p;
  };
  /* A cell's shape: a panel's own surface, or the shape all share. A comparison is drawn on B's (or on A's: `on`). */
  P.shapeKey = function (kind, id) {
    var x = this.ex.diffById[id], p = this.ex.panelById[kind === 'd' ? (x.on ? x[x.on] : x.b) : id], s = this.shapeOf(p.shape || this.s.shape);
    return s.own ? p.id + ':position' : 'shapes:' + s.id;
  };
  P.paintKey = function (kind, id) {
    if (kind === 'd') return 'maps:' + id + '|' + this.s.output;
    var p = this.paintFor(id);
    return p ? (p.own ? id + ':' : 'paints:') + p.id : null; // null: nothing to show (the input has no sphere)
  };

  /* ---------------------------------------------------------- the controls */
  P.build = function () {
    var K = this.K, el = K.el, self = this, ex = this.ex, s = this.s;
    var viewer = this.viewer = this.section.querySelector('.ev-viewer');
    viewer.classList.add('is-live');
    var bar = el('div', { class: 'ev-toolbar' });
    if (ex.outputs.length > 1) bar.appendChild(K.field('Compared', K.segmented('Compared', ex.outputs.map(function (o) { return { id: o.id, label: o.name || o.label }; }), s.output, function (id) { s.output = id; self.places(); self.layout(); self.update(); })));
    bar.appendChild(K.field('Drawn on', K.segmented('Drawn on', this.sf.shapes.map(function (x) { return { id: x.id, label: x.label }; }), s.shape, function (id) { s.shape = id; self.update(); })));
    if (this.sf.paints.length > 1) bar.appendChild(K.field('Painted with', K.segmented('Painted with', this.sf.paints.map(function (x) { return { id: x.id, label: x.label, title: x.note || null }; }), s.paint, function (id) { s.paint = id; self.update(); })));
    bar.appendChild(K.field('Side', K.segmented('Side', [['lateral', 'Outer'], ['medial', 'Inner'], ['front', 'Front'], ['back', 'Back'], ['top', 'Top'], ['bottom', 'Bottom']].map(function (x) { return { id: x[0], label: x[1] }; }), s.side, function (id) { s.side = id; s.rot = side(id, self.sf.hemisphere); self.update(); })));
    var bar2 = el('div', { class: 'ev-toolbar ev-toolbar--2' });
    bar2.appendChild(K.field('Compare', K.segmented('Compare', [{ id: 'grid', label: 'Side by side' }, { id: 'blink', label: 'Blink' }], s.mode, function (id) { s.mode = id; self.layout(); self.update(); })));
    this.aSel = el('select', { 'aria-label': 'Surface A' }); this.bSel = el('select', { 'aria-label': 'Surface B' });
    K.shownPanels(ex).forEach(function (p) {
      if (p.port === 'input') return;
      var name = p.label + (p.sub ? ', ' + p.sub : '');
      self.aSel.appendChild(el('option', { value: p.id, text: name })); self.bSel.appendChild(el('option', { value: p.id, text: name }));
    });
    this.aSel.value = s.a; this.bSel.value = s.b;
    this.aSel.addEventListener('change', function () { s.a = self.aSel.value; self.update(); });
    this.bSel.addEventListener('change', function () { s.b = self.bSel.value; self.update(); });
    this.blinkBtn = el('button', { type: 'button', class: 'ev-btn', text: 'Show B' });
    this.blinkBtn.addEventListener('click', function () { s.blinkB = !s.blinkB; self.update(); });
    this.ab = el('div', { class: 'ev-toolbar ev-ab', hidden: true }, [K.field('A', this.aSel), K.field('B', this.bSel), this.blinkBtn]);
    var tools = el('div', { class: 'ev-field ev-actions' });
    this.goSel = el('select', { 'aria-label': 'Comparison to look at' });
    this.goBtn = el('button', { type: 'button', class: 'ev-btn' });
    this.goBtn.addEventListener('click', function () { self.face(self.mapOf(self.goSel.value).at); });
    tools.appendChild(this.goSel); tools.appendChild(this.goBtn);
    [['Zoom out', K.MINUS, 1 / 1.4], ['Zoom in', '+', 1.4]].forEach(function (z) {
      var b = el('button', { type: 'button', class: 'ev-btn ev-icon', 'aria-label': z[0], text: z[1] });
      b.addEventListener('click', function () { self.zoomBy(z[2]); });
      tools.appendChild(b);
    });
    var reset = el('button', { type: 'button', class: 'ev-btn', text: 'Reset view' });
    reset.addEventListener('click', function () { s.zoom = ex['default'].zoom || 1; s.side = ex['default'].side; s.rot = side(s.side, self.sf.hemisphere); s.vertex = ex['default'].vertex; self.press('Side', s.side); self.update(); });
    tools.appendChild(reset); bar2.appendChild(tools);
    var chooser = el('details', { class: 'ev-chooser' }, [el('summary', { text: 'Panels shown' })]), list = el('div', { class: 'ev-chooser-list' });
    function box(kind, id, label, sub) {
      var arr = kind === 'p' ? s.panels : s.diffs, i = el('input', { type: 'checkbox', checked: arr.indexOf(id) >= 0 });
      i.addEventListener('change', function () {
        var at = arr.indexOf(id);
        if (i.checked && at < 0) arr.push(id); else if (!i.checked && at >= 0) arr.splice(at, 1);
        var order = (kind === 'p' ? K.shownPanels(ex) : K.shownDiffs(ex)).map(function (x) { return x.id; });
        arr.sort(function (a, b) { return order.indexOf(a) - order.indexOf(b); });
        self.layout(); self.update();
      });
      return el('label', { class: 'ev-check' }, [i, el('span', {}, [label, sub ? el('small', { text: sub }) : null])]);
    }
    list.appendChild(el('p', { class: 'ev-chooser-head', text: 'Surfaces' }));
    K.shownPanels(ex).forEach(function (p) { list.appendChild(box('p', p.id, p.label, p.sub)); });
    list.appendChild(el('p', { class: 'ev-chooser-head', text: 'Comparisons' }));
    K.shownDiffs(ex).forEach(function (x) { list.appendChild(box('d', x.id, x.label, x.role_label)); });
    chooser.appendChild(list);
    this.status = el('p', { class: 'ev-status', role: 'status', hidden: true });
    this.grid = el('div', { class: 'ev-panels ev-live' });
    this.legend = el('div', { class: 'ev-colorbar ev-sf-legend' });
    this.readout = el('div', { class: 'ev-readout', 'aria-live': 'polite' });
    var help = el('p', { class: 'ev-help', text: 'Drag a surface to turn all of them; select a point to mark its vertex in every panel (Ctrl and the wheel, or two fingers, to zoom). Keys on a focused panel: arrows turn, + and ' + K.MINUS + ' zoom.' });
    var old = viewer.querySelector('.ev-panels'), still = viewer.querySelector('.ev-still');
    var more = el('details', { class: 'ev-more' }, [el('summary', { text: 'Compare, find and zoom' }), bar2]);
    more.open = !window.matchMedia('(max-width: 760px)').matches;
    [bar, more, this.ab, chooser, this.status].forEach(function (x) { viewer.insertBefore(x, old); });
    old.replaceWith(this.grid);
    if (still) still.remove();
    [this.legend, help, this.readout].forEach(function (x) { viewer.appendChild(x); });
    var stillCut = viewer.querySelector('.ev-cut-still');
    if (stillCut) stillCut.remove();
    if (ex.cut && EV.SurfaceCut) { this.cut = new EV.SurfaceCut(this); viewer.appendChild(this.cut.box); }
    this.places(); this.layout();
    new MutationObserver(function () { self.colours = {}; self.update(); }).observe(root, { attributes: true, attributeFilter: ['data-theme'] });
    window.addEventListener('resize', function () { self.update(); });
  };
  /* The comparisons that differ in the output looked at, whose largest difference can be visited. */
  P.places = function () {
    var self = this, el = this.K.el, was = this.goSel.value;
    var differ = this.K.shownDiffs(this.ex).filter(function (x) { return differs(x.maps[self.s.output]); });
    this.goSel.innerHTML = '';
    differ.forEach(function (x) { self.goSel.appendChild(el('option', { value: x.id, text: x.label })); });
    if (differ.some(function (x) { return x.id === was; })) this.goSel.value = was;
    this.goSel.hidden = this.goBtn.hidden = !differ.length;
    this.goBtn.textContent = 'Go to the largest ' + (this.outputOf(this.s.output).kind === 'value' ? 'difference' : 'distance');
  };
  P.press = function (label, id) {
    Array.prototype.forEach.call(this.viewer.querySelectorAll('.ev-seg[aria-label="' + label + '"] button'), function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-id') === id)); });
  };

  P.layout = function () {
    var self = this, s = this.s;
    this.grid.innerHTML = ''; this.cells = [];
    this.ab.hidden = s.mode === 'grid';
    this.grid.classList.toggle('ev-sf-one', s.mode !== 'grid');
    if (s.mode === 'grid') {
      s.panels.forEach(function (id) { self.cell('p', id); });
      s.diffs.forEach(function (id) { if (self.mapOf(id)) self.cell('d', id); });
    } else this.cell('ab', 'ab');
  };
  P.cell = function (kind, id) {
    var K = this.K, el = K.el, ex = this.ex, s = this.s, canvas = el('canvas', { tabindex: 0, role: 'img' });
    var box = el('div', { class: 'ev-canvas ev-sf-canvas', style: 'aspect-ratio:1' }, [canvas]), cap, cls, label, c = { kind: kind, id: id, canvas: canvas, box: box };
    if (kind === 'p') {
      var p = ex.panelById[id]; label = p.label;
      cap = [el('span', { class: 'ev-role' }, [K.pmark(p.port), K.PORTS[p.port]]), el('span', { class: 'ev-label', text: p.label }), p.sub ? el('span', { class: 'ev-sub', text: p.sub }) : null];
      cls = 'ev-panel role-' + p.role + ' port-' + p.port;
    } else if (kind === 'd') {
      var x = ex.diffById[id]; label = x.label; c.note = el('span', { class: 'ev-sub ev-range' });
      cap = [el('span', { class: 'ev-role' }, [K.pmark(x.port), x.role_label]), el('span', { class: 'ev-label', text: x.label }), c.note];
      cls = 'ev-panel ev-diff kind-' + x.kind + ' port-' + x.port;
      if (!differs(this.mapOf(id))) {
        var value = this.outputOf(s.output).kind === 'value';
        box.appendChild(el('p', { class: 'ev-identical' }, [el('b', { text: 'Bit-identical' }), el('span', { text: K.count(this.sf.vertices) + ' of ' + K.count(this.sf.vertices) + (value ? ' vertices with the same value' : ' vertices at the same place') })]));
        c.note.textContent = value ? 'every value equal' : 'every coordinate equal'; c.same = true;
      }
    } else { label = 'A and B'; c.cap = el('span', { class: 'ev-label' }); cap = [c.cap]; cls = 'ev-panel ev-abpanel'; }
    canvas.setAttribute('aria-label', label);
    this.bind(c);
    this.grid.appendChild(el('figure', { class: cls }, [box, el('figcaption', {}, cap)]));
    this.cells.push(c);
  };

  /* ---------------------------------------------------------- interaction */
  P.bind = function (c) {
    var self = this, s = this.s, pts = {}, start = null, pinch = null, canvas = c.canvas;
    canvas.style.touchAction = 'pan-y';
    canvas.addEventListener('pointerdown', function (e) {
      canvas.setPointerCapture(e.pointerId); pts[e.pointerId] = { x: e.clientX, y: e.clientY };
      var ids = Object.keys(pts);
      if (ids.length === 1) start = { x: e.clientX, y: e.clientY, rot: s.rot.slice(), moved: false };
      else if (ids.length === 2) { pinch = { d: Math.hypot(pts[ids[0]].x - pts[ids[1]].x, pts[ids[0]].y - pts[ids[1]].y), z: s.zoom }; start = null; }
    });
    canvas.addEventListener('pointermove', function (e) {
      if (!pts[e.pointerId]) return;
      pts[e.pointerId] = { x: e.clientX, y: e.clientY };
      var ids = Object.keys(pts);
      if (pinch && ids.length === 2) { s.zoom = self.K.clamp(pinch.z * Math.hypot(pts[ids[0]].x - pts[ids[1]].x, pts[ids[0]].y - pts[ids[1]].y) / pinch.d, 1, 12); self.update(); return; }
      if (!start) return;
      var dx = e.clientX - start.x, dy = e.clientY - start.y;
      if (Math.abs(dx) + Math.abs(dy) > 4) start.moved = true;
      if (!start.moved) return;
      var k = 3 / (c.box.clientWidth || 300) / Math.sqrt(s.zoom);
      s.rot = mul(turn('x', dy * k), mul(turn('y', dx * k), start.rot)); s.side = null; self.press('Side', null); self.update();
    });
    function end(e) { if (start && !start.moved) self.pick(e, c); delete pts[e.pointerId]; if (Object.keys(pts).length < 2) pinch = null; start = null; }
    canvas.addEventListener('pointerup', end);
    canvas.addEventListener('pointercancel', function (e) { delete pts[e.pointerId]; start = pinch = null; });
    canvas.addEventListener('wheel', function (e) { if (!(e.ctrlKey || e.metaKey)) return; e.preventDefault(); self.zoomBy(e.deltaY < 0 ? 1.15 : 1 / 1.15); }, { passive: false });
    canvas.addEventListener('keydown', function (e) {
      var k = e.key, t = 0.15;
      if (k === 'ArrowLeft') s.rot = mul(turn('y', -t), s.rot); else if (k === 'ArrowRight') s.rot = mul(turn('y', t), s.rot);
      else if (k === 'ArrowUp') s.rot = mul(turn('x', -t), s.rot); else if (k === 'ArrowDown') s.rot = mul(turn('x', t), s.rot);
      else if (k === '+' || k === '=') s.zoom = Math.min(12, s.zoom * 1.4); else if (k === '-') s.zoom = Math.max(1, s.zoom / 1.4); else return;
      e.preventDefault(); if (k.slice(0, 5) === 'Arrow') { s.side = null; self.press('Side', null); } self.update();
    });
  };
  P.zoomBy = function (f) { this.s.zoom = this.K.clamp(this.s.zoom * f, 1, 12); this.update(); };
  /* A vertex's place on screen: x, y in [-1, 1] and how near (the view turns about the middle; a
     zoomed view keeps the selected vertex in it). */
  P.view = function (key) {
    var g = this.geometry[key], s = this.s, r = s.rot, z = s.zoom / (1.06 * g.radius), shift = [0, 0];
    var self = this, at = function (v) {
      var x = g.xyz[3 * v] - g.mid[0], y = g.xyz[3 * v + 1] - g.mid[1], w = g.xyz[3 * v + 2] - g.mid[2];
      return [r[0] * x + r[1] * y + r[2] * w, r[3] * x + r[4] * y + r[5] * w, r[6] * x + r[7] * y + r[8] * w];
    };
    if (s.zoom > 1 && s.vertex !== null) { var p = at(s.vertex), f = 1 - 1 / s.zoom; shift = [-p[0] * f, -p[1] * f]; }
    void self;
    return { scale: z, shift: shift, at: function (v) { var p = at(v); return [(p[0] + shift[0]) * z, (p[1] + shift[1]) * z, p[2]]; } };
  };
  P.pick = function (e, c) {
    var b = c.box.getBoundingClientRect(), x = 2 * (e.clientX - b.left) / b.width - 1, y = 1 - 2 * (e.clientY - b.top) / b.height;
    var kind = c.kind === 'ab' ? 'p' : c.kind, id = c.kind === 'ab' ? (this.s.blinkB ? this.s.b : this.s.a) : c.id;
    var key = this.shapeKey(kind, id), g = this.geometry[key], v = this.view(key), best = -1, near = -Infinity, n = this.sf.vertices;
    if (!g) return;
    // among the vertices under the pointer the one in front, turned towards the viewer
    var r = 10 / b.width, rot = this.s.rot;
    for (var i = 0; i < n; i++) {
      if (rot[6] * g.normal[3 * i] + rot[7] * g.normal[3 * i + 1] + rot[8] * g.normal[3 * i + 2] <= 0) continue;
      var p = v.at(i), d = Math.hypot(p[0] - x, p[1] - y);
      if (d < r && p[2] - 40 * d * g.radius > near) { near = p[2] - 40 * d * g.radius; best = i; }
    }
    if (best >= 0) { this.s.vertex = best; this.update(); }
  };
  /* Turns the surfaces so that a vertex faces the reader. */
  P.face = function (v) {
    var s = this.s, key = this.shapeKey('p', s.b), g = this.geometry[key];
    s.vertex = v;
    if (g) {
      var n = [g.normal[3 * v], g.normal[3 * v + 1], g.normal[3 * v + 2]], up = Math.abs(n[2]) > 0.9 ? [0, 1, 0] : [0, 0, 1];
      var x = [up[1] * n[2] - up[2] * n[1], up[2] * n[0] - up[0] * n[2], up[0] * n[1] - up[1] * n[0]], l = Math.hypot(x[0], x[1], x[2]) || 1;
      x = x.map(function (a) { return a / l; });
      s.rot = x.concat([n[1] * x[2] - n[2] * x[1], n[2] * x[0] - n[0] * x[2], n[0] * x[1] - n[1] * x[0]], n);
      s.side = null; this.press('Side', null);
    }
    this.update();
  };

  /* ----------------------------------------------------------- rendering */
  P.update = function () {
    var self = this;
    if (this.pending) return;
    this.pending = true;
    requestAnimationFrame(function () { self.pending = false; self.render(); });
  };
  P.jobs = function () {
    var s = this.s;
    if (s.mode !== 'grid') return [{ c: this.cells[0], kind: 'p', id: s.blinkB ? s.b : s.a }, { kind: 'p', id: s.blinkB ? s.a : s.b }];
    return this.cells.filter(function (c) { return !c.same; }).map(function (c) { return { c: c, kind: c.kind, id: c.id }; });
  };
  P.render = function () {
    var self = this, need = { mesh: 1 }, jobs = this.jobs();
    jobs.forEach(function (j) { need[self.shapeKey(j.kind, j.id)] = 1; var k = self.paintKey(j.kind, j.id); if (k) need[k] = 1; });
    var missing = Object.keys(need).filter(function (k) { return !self.arrays[k]; });
    if (missing.length) {
      this.status.textContent = 'Loading the surfaces…'; this.status.hidden = false;
      Promise.all(missing.map(function (k) { return self.load(k); })).then(function () { self.status.hidden = true; self.render(); }).catch(function (e) { self.fail(e); });
      return;
    }
    jobs.forEach(function (j) { if (j.c) self.draw(j); });
    this.drawLegend(); this.drawReadout();
    if (this.cut) this.cut.update();
    var s = this.s;
    if (s.mode === 'blink') {
      var on = this.ex.panelById[s.blinkB ? s.b : s.a];
      this.cells[0].cap.textContent = 'Showing ' + (s.blinkB ? 'B: ' : 'A: ') + on.label + (on.sub ? ', ' + on.sub : '');
      this.blinkBtn.textContent = s.blinkB ? 'Show A' : 'Show B';
      clearTimeout(this.timer);
      if (!this.K.reduced()) this.timer = setTimeout(function () { if (s.mode === 'blink') { s.blinkB = !s.blinkB; self.update(); } }, 900);
    }
  };
  P.buffers = function (key) {
    if (this.geometry[key]) return this.geometry[key];
    var gl = renderer().gl, xyz = this.arrays[key], faces = this.arrays.mesh, g = frame(xyz);
    g.xyz = xyz; g.normal = /:position$/.test(key) && this.sf.shapes.some(function (h) { return h.own && h.ball; }) ? outwards(xyz) : normalsOf(xyz, faces);
    g.pos = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, g.pos); gl.bufferData(gl.ARRAY_BUFFER, xyz, gl.STATIC_DRAW);
    g.nor = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, g.nor); gl.bufferData(gl.ARRAY_BUFFER, g.normal, gl.STATIC_DRAW);
    if (!this.index) { this.index = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.index); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, faces, gl.STATIC_DRAW); }
    this.geometry[key] = g;
    return g;
  };
  /* A value's colour, as the stills were drawn (larmorx_validation.evidence.surface). */
  P.colour = function (palette, t) {
    if (palette === 'folds') { t = this.K.clamp(t, -1, 1); return [158 - 61 * t, 153 - 61 * t, 145 - 59 * t]; }
    var L = { paper: [240, 235, 224], neg: [70, 125, 234], pos: [199, 103, 23] };
    if (palette === 'sequential') return this.K.mix(L.paper, L.pos, this.K.clamp(t, 0, 1));
    return this.K.mix(L.paper, t < 0 ? L.neg : L.pos, Math.min(1, Math.abs(t)));
  };
  /* The comparisons shown share one scale. */
  P.mapRange = function () {
    var self = this, m = 0;
    this.s.diffs.forEach(function (id) { var x = self.mapOf(id); if (differs(x)) m = Math.max(m, x.scale); });
    return m || 1;
  };
  P.colourBuffer = function (kind, id) {
    var key = this.paintKey(kind, id), p = kind === 'd' ? null : this.paintFor(id), range = kind === 'd' ? this.mapRange() : p ? p.range : 1;
    var palette = kind === 'd' ? (this.outputOf(this.s.output).kind === 'value' ? 'diverging' : 'sequential') : p ? p.palette : 'folds', name = key + '|' + range;
    var regions = palette === 'regions' ? p.colors : null;
    if (this.colours[name]) return this.colours[name];
    var gl = renderer().gl, n = this.sf.vertices, out = new Uint8Array(3 * n), a = key ? this.arrays[key] : null;
    for (var i = 0; i < n; i++) { var c = regions ? regions[a[i]] || [200, 195, 186] : a ? this.colour(palette, a[i] / range) : [158, 153, 145]; out[3 * i] = c[0]; out[3 * i + 1] = c[1]; out[3 * i + 2] = c[2]; }
    var b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, out, gl.STATIC_DRAW);
    this.colours[name] = b;
    return b;
  };
  P.draw = function (j) {
    var R = renderer(), gl = R.gl, c = j.c, dpr = Math.min(2, window.devicePixelRatio || 1), W = Math.max(1, Math.round(c.box.clientWidth * dpr));
    var key = this.shapeKey(j.kind, j.id), g = this.buffers(key), col = this.colourBuffer(j.kind, j.id), v = this.view(key), r = this.s.rot;
    if (R.canvas.width !== W || R.canvas.height !== W) { R.canvas.width = R.canvas.height = W; }
    gl.viewport(0, 0, W, W); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.bindBuffer(gl.ARRAY_BUFFER, g.pos); gl.vertexAttribPointer(R.at.pos, 3, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ARRAY_BUFFER, g.nor); gl.vertexAttribPointer(R.at.nor, 3, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ARRAY_BUFFER, col); gl.vertexAttribPointer(R.at.col, 3, gl.UNSIGNED_BYTE, true, 0, 0);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.index);
    gl.uniformMatrix3fv(R.un.rot, false, new Float32Array([r[0], r[3], r[6], r[1], r[4], r[7], r[2], r[5], r[8]]));
    gl.uniform3fv(R.un.mid, new Float32Array(g.mid)); gl.uniform2f(R.un.scale, v.scale, v.scale); gl.uniform2f(R.un.shift, v.shift[0], v.shift[1]);
    gl.drawElements(gl.TRIANGLES, this.arrays.mesh.length, gl.UNSIGNED_INT, 0);
    if (c.canvas.width !== W || c.canvas.height !== W) { c.canvas.width = c.canvas.height = W; }
    var x = c.canvas.getContext('2d'); x.clearRect(0, 0, W, W); x.drawImage(R.canvas, 0, 0);
    this.mark(x, W, dpr, v, g);
    if (c.note && j.kind === 'd') {
      var m = this.mapOf(j.id), u = this.outputOf(this.s.output).unit, sig = this.K.sig; u = u ? ' ' + u : '';
      c.note.textContent = 'on average ' + sig(m.mean) + u + ', 95 % within ' + sig(m.p95) + u + ', at most ' + sig(m.max) + u;
    }
  };
  /* The selected vertex: a ring where it faces the reader, a dashed one where it is behind. */
  P.mark = function (x, W, dpr, v, g) {
    var i = this.s.vertex; if (i === null) return;
    var p = v.at(i), r = this.s.rot, front = r[6] * g.normal[3 * i] + r[7] * g.normal[3 * i + 1] + r[8] * g.normal[3 * i + 2] > 0;
    var cx = (p[0] + 1) / 2 * W, cy = (1 - p[1]) / 2 * W;
    x.save(); x.beginPath(); x.arc(cx, cy, 6 * dpr, 0, 2 * Math.PI);
    if (!front) x.setLineDash([2 * dpr, 3 * dpr]);
    x.lineWidth = 4 * dpr; x.strokeStyle = 'rgba(255,253,247,0.9)'; x.stroke();
    x.lineWidth = 1.6 * dpr; x.strokeStyle = '#16130f'; x.stroke(); x.restore();
  };
  P.bar = function (palette, lo, hi, note) {
    var self = this, stops = [-1, -0.5, 0, 0.5, 1].map(function (t) { return 'rgb(' + self.colour(palette, palette === 'sequential' ? (t + 1) / 2 : t).map(Math.round).join(',') + ')'; });
    var el = this.K.el;
    return el('div', { class: 'ev-sf-bar' }, [el('span', { class: 'ev-cb-l', text: lo }), el('span', { class: 'ev-cb-bar', style: 'background:linear-gradient(90deg,' + stops.join(',') + ')' }), el('span', { class: 'ev-cb-r', text: hi }), el('span', { class: 'ev-cb-note', text: note })]);
  };
  /* The regions' names in their colours (a paint's `colors`: value -> [r, g, b, name]). */
  P.names = function (p) {
    var el = this.K.el;
    return el('div', { class: 'ev-sf-names' }, Object.keys(p.colors).map(function (v) {
      var c = p.colors[v];
      return el('span', { class: 'ev-sf-name' }, [el('i', { style: 'background:rgb(' + c.slice(0, 3).join(',') + ')' }), c[3]]);
    }).concat([el('span', { class: 'ev-cb-note', text: p.label + (p.note ? ': ' + p.note : '') })]));
  };
  P.drawLegend = function () {
    var p = this.paintOf(this.s.paint), sig = this.K.sig, unit = p.unit ? ' ' + p.unit : '', o = this.outputOf(this.s.output), u = o.unit ? ' ' + o.unit : '';
    this.legend.innerHTML = '';
    if (p.palette === 'regions') this.legend.appendChild(this.names(p));
    else {
      var ends = p.ends || [(p.palette === 'sequential' ? '0' : this.K.MINUS + sig(p.range)), (p.palette === 'sequential' ? '' : '+') + sig(p.range) + unit];
      this.legend.appendChild(this.bar(p.palette, ends[0], ends[1], p.label + (p.note ? ': ' + p.note : '')));
    }
    if (this.s.mode === 'grid' && this.cells.some(function (c) { return c.kind === 'd' && !c.same; })) {
      var value = o.kind === 'value', r = sig(this.mapRange());
      this.legend.appendChild(this.bar(value ? 'diverging' : 'sequential', value ? this.K.MINUS + r : '0', (value ? '+' : '') + r + u + ' or more', o.map_note));
    }
  };
  P.drawReadout = function () {
    var K = this.K, el = K.el, self = this, i = this.s.vertex, ex = this.ex, rows = [], o = this.outputOf(this.s.output), unit = o.unit ? ' ' + o.unit : '';
    this.readout.innerHTML = '';
    if (i === null) return;
    // a compact example's coordinates are kept to 1/256 mm
    var compact = this.sf.mesh.pack === 'fan', num = function (v) { return compact ? v.toFixed(2) : K.f32(v); };
    var key = o.array || o.id, wait = [];
    ex.panels.forEach(function (p) {
      var spec = p.arrays[key];
      if (self.s.panels.indexOf(p.id) < 0 || !spec) return;
      var a = self.arrays[p.id + ':' + key];
      if (!a) { wait.push(p.id + ':' + key); return; }
      var text = o.kind === 'value' ? K.f32(a[i]) + unit : num(a[3 * i]) + ', ' + num(a[3 * i + 1]) + ', ' + num(a[3 * i + 2]);
      if (o.names && o.names[a[i]]) text = o.names[a[i]] + ' (' + text + ')';
      rows.push(el('tr', {}, [el('th', { scope: 'row', text: p.label + (p.sub ? ', ' + p.sub : '') }), el('td', { class: 'n', text: text })]));
    });
    if (wait.length) { Promise.all(wait.map(function (k) { return self.load(k); })).then(function () { self.drawReadout(); }); return; }
    this.s.diffs.forEach(function (id) {
      var x = ex.diffById[id], m = self.mapOf(id);
      if (!m) return;
      var a = differs(m) ? self.arrays['maps:' + id + '|' + o.id] : null;
      if (differs(m) && !a) return;
      var text = !differs(m) ? '0 (equal)' : o.kind === 'value' ? (a[i] > 0 ? '+' : '') + K.f32(a[i]) + unit : num(a[i]) + unit + ' apart';
      rows.push(el('tr', { class: 'is-diff' }, [el('th', { scope: 'row', text: x.label }), el('td', { class: 'n', text: text })]));
    });
    this.readout.appendChild(el('p', { class: 'ev-where', text: 'Vertex ' + K.count(i) + ' of ' + K.count(this.sf.vertices) + ': ' + o.where }));
    this.readout.appendChild(el('table', {}, [el('tbody', {}, rows)]));
  };

  /* The maps against the JSON: each one's largest value and where. */
  P.check = function () {
    var self = this, out = [];
    this.ex.diffs.forEach(function (x) {
      Object.keys(x.maps).forEach(function (o) {
        var m = x.maps[o]; if (!differs(m)) return;
        out.push(self.load('maps:' + x.id + '|' + o).then(function (a) {
          var at = 0; for (var i = 1; i < a.length; i++) if (Math.abs(a[i]) > Math.abs(a[at])) at = i;
          var ok = m.from ? Math.abs(a[at] - m.max) < 0.01 && Math.abs(a[m.at] - m.max) < 0.01 : at === m.at && Math.abs(a[at]) === Math.fround(m.max);
          return { diff: x.id, output: o, ok: ok, shown: [at, a[at]], json: [m.at, m.max] };
        }));
      });
    });
    return Promise.all(out);
  };
})();
