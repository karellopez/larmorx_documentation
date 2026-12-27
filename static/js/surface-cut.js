/* LARMORX evidence: the image cut through the chosen vertex.
 *
 * A part of the surface viewer (static/js/surface-example.js) for an example with a `cut`
 * (larmorx_validation.evidence.surface_cut): the image a surface was placed in, cut in three
 * directions through the vertex chosen above, with the lines of the surfaces on it, as FreeSurfer's own
 * viewer shows them. FreeSurfer's line is wide and light; a port's is a row of dashes in its colour, drawn on
 * it: where they follow the same line the dashes lie inside. A click moves to the vertex nearest to the
 * point. The image between two layers is their weighted mean, so the lines and the image are cut at the
 * same place. Vanilla JavaScript, no dependencies. Apache-2.0, as the site.
 */
(function () {
  'use strict';
  var EV = window.LX_EVIDENCE = window.LX_EVIDENCE || { docs: {}, viewers: [] };
  /* across which axis, the axes to the right and up, whether the first runs backwards, the letters left, right, top, bottom */
  var PLANES = [
    { name: 'Coronal', a: 1, u: 0, v: 2, back: false, marks: ['L', 'R', 'S', 'I'] },
    { name: 'Axial', a: 2, u: 0, v: 1, back: false, marks: ['L', 'R', 'A', 'P'] },
    { name: 'Sagittal', a: 0, u: 1, v: 2, back: true, marks: ['A', 'P', 'S', 'I'] }
  ];
  /* A line's colour, width and dashes (on, off, start), in pixels of the page. */
  var STYLES = {
    original: { colour: '#fffdf7', width: 4, under: 'rgba(22,19,15,0.55)' },
    replica: { colour: '#467dea', width: 2, dash: [6, 10], at: 0 },
    'clean-room': { colour: '#e07014', width: 2, dash: [6, 10], at: 8 },
    input: { colour: '#f2c14e', width: 1.6 },
    other: { colour: '#5ec4b2', width: 1.6 }
  };

  /* A volume of bytes from its picture: the layers side by side, `columns` in a row, nothing lost (a connection
     dropped on the way is tried again). */
  function layers(url, im, times) {
    return new Promise(function (done, fail) {
      var pic = new Image();
      pic.onload = function () {
        var nx = im.shape[0], ny = im.shape[1], nz = im.shape[2], out = new Uint8Array(nx * ny * nz);
        var c = document.createElement('canvas'), g; c.width = pic.width; c.height = pic.height;
        g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(pic, 0, 0);
        for (var k = 0; k < nz; k++) {
          var d = g.getImageData((k % im.columns) * nx, Math.floor(k / im.columns) * ny, nx, ny).data;
          for (var i = 0; i < nx * ny; i++) out[k * nx * ny + i] = d[4 * i];
        }
        done(out);
      };
      pic.onerror = function () { if (--times > 0) setTimeout(function () { pic.src = url + '?' + times; }, 600); else fail(new Error('the image did not load')); };
      pic.src = url;
    });
  }

  function Cut(owner) {
    this.owner = owner; this.K = owner.K; this.spec = owner.ex.cut;
    this.s = { image: this.spec.images[0].id, wide: this.spec.fields[0], lines: this.spec.lines.map(function (x) { return x.shown; }) };
    this.at = null; this.vertex = null; this.found = {};
    this.build();
  }
  EV.SurfaceCut = Cut;
  var P = Cut.prototype;

  P.build = function () {
    var K = this.K, el = K.el, self = this, s = this.s, ex = this.owner.ex, spec = this.spec;
    var bar = el('div', { class: 'ev-toolbar' });
    if (spec.images.length > 1) bar.appendChild(K.field('Image', K.segmented('Image', spec.images.map(function (x) { return { id: x.id, label: x.label, title: x.note || null }; }), s.image, function (id) { s.image = id; self.draw(); })));
    bar.appendChild(K.field('Width', K.segmented('Width', spec.fields.map(function (w) { return { id: w, label: w + ' mm' }; }), s.wide, function (w) { s.wide = +w; self.draw(); })));
    var key = el('div', { class: 'ev-cut-key', role: 'group', 'aria-label': 'Lines' });
    spec.lines.forEach(function (x, k) {
      var i = el('input', { type: 'checkbox', checked: s.lines[k] });
      i.addEventListener('change', function () { s.lines[k] = i.checked; self.draw(); });
      key.appendChild(el('label', { class: 'ev-check' }, [i, el('i', { class: 'ev-cut-line ev-cut-line--' + x.style, 'aria-hidden': 'true' }), el('span', { text: x.name })]));
    });
    this.note = el('p', { class: 'ev-cut-note' });
    this.box = el('div', { class: 'ev-cut' }, [el('p', { class: 'ev-cut-title', text: 'The image cut through the chosen vertex' }), bar, key]);
    var row = el('div', { class: 'ev-cut-row' });
    this.panes = PLANES.map(function (p) {
      var canvas = el('canvas', { tabindex: 0, role: 'img', 'aria-label': p.name + ' cut through the chosen vertex' });
      var box = el('div', { class: 'ev-canvas ev-cut-canvas', style: 'aspect-ratio:1' }, [canvas]), sub = el('span', { class: 'ev-sub' });
      row.appendChild(el('figure', { class: 'ev-panel' }, [box, el('figcaption', {}, [el('span', { class: 'ev-label', text: p.name }), sub])]));
      canvas.addEventListener('click', function (e) { self.pick(e, p, box); });
      canvas.addEventListener('keydown', function (e) {
        var k = e.key, d = [0, 0, 0];
        if (k === 'ArrowLeft') d[p.u] = p.back ? 1 : -1; else if (k === 'ArrowRight') d[p.u] = p.back ? -1 : 1;
        else if (k === 'ArrowUp') d[p.v] = 1; else if (k === 'ArrowDown') d[p.v] = -1;
        else if (k === 'PageUp') d[p.a] = 1; else if (k === 'PageDown') d[p.a] = -1; else return;
        e.preventDefault(); self.at = self.at.map(function (x, i) { return x + d[i]; }); self.draw();
      });
      return { plane: p, canvas: canvas, box: box, sub: sub };
    });
    this.box.appendChild(row); this.box.appendChild(this.note);
    this.note.textContent = (spec.note ? spec.note + ' ' : '') + 'Select a point to move to the vertex nearest to it. Keys on a focused cut: arrows move by 1 mm, Page Up and Page Down to the next layer.';
    void ex;
  };

  /* The chosen vertex moved: the three planes go through it. */
  P.update = function () {
    var self = this, o = this.owner, v = o.s.vertex;
    if (v === null) return;
    var im = this.image(), keys = ['mesh', this.spec.follow].concat(this.spec.lines.filter(function (x, k) { return self.s.lines[k]; }).map(function (x) { return x.of; }));
    var waits = keys.filter(function (k) { return !o.arrays[k]; }).map(function (k) { return o.load(k); });
    if (!im.data) waits.push(im.wait = im.wait || layers(o.store.base + im.blob, im, 3).then(function (b) { im.data = b; }));
    if (waits.length) { Promise.all(waits).then(function () { self.update(); }).catch(function (e) { o.fail(e); }); return; }
    if (this.vertex !== v) { var x = o.arrays[this.spec.follow]; this.at = [x[3 * v], x[3 * v + 1], x[3 * v + 2]]; this.vertex = v; }
    this.show();
  };
  P.draw = function () { this.update(); };
  P.image = function () { var id = this.s.image; return this.spec.images.filter(function (x) { return x.id === id; })[0]; };

  P.pick = function (e, p, box) {
    var r = box.getBoundingClientRect(), w = this.s.wide, x = this.owner.arrays[this.spec.follow], at = this.at.slice(), best = -1, near = Infinity;
    var du = ((e.clientX - r.left) / r.width - 0.5) * w;
    at[p.u] += p.back ? -du : du; at[p.v] -= ((e.clientY - r.top) / r.height - 0.5) * w;
    for (var i = 0; i < x.length; i += 3) {
      var a = x[i] - at[0], b = x[i + 1] - at[1], c = x[i + 2] - at[2], d = a * a + b * b + c * c;
      if (d < near) { near = d; best = i / 3; }
    }
    this.vertex = null; this.owner.s.vertex = best; this.owner.update();
  };

  /* Where a plane cuts a surface: lines of points, each face's piece joined to its neighbour's. */
  P.section = function (key, axis, c) {
    var name = key + '|' + axis + '|' + c;
    if (this.found[name]) return this.found[name];
    if (Object.keys(this.found).length > 40) this.found = {};
    var x = this.owner.arrays[key], f = this.owner.arrays.mesh, n = x.length / 3, piece = [], bySide = new Map();
    function side(a, b) { return a < b ? a * n + b : b * n + a; }
    for (var i = 0; i < f.length; i += 3) {
      var a = f[i], b = f[i + 1], d = f[i + 2], p = x[3 * a + axis] >= c, q = x[3 * b + axis] >= c, r = x[3 * d + axis] >= c;
      if (p === q && q === r) continue;
      var e = p === q ? [side(b, d), side(d, a)] : q === r ? [side(a, b), side(d, a)] : [side(a, b), side(b, d)], k = piece.length;
      piece.push(e);
      e.forEach(function (s) { var l = bySide.get(s); if (l) l.push(k); else bySide.set(s, [k]); });
    }
    var used = new Uint8Array(piece.length), lines = [];
    function next(s) { var l = bySide.get(s); for (var i = 0; i < l.length; i++) if (!used[l[i]]) return l[i]; return -1; }
    function go(k, s) { var out = []; while (k >= 0 && !used[k]) { used[k] = 1; s = piece[k][0] === s ? piece[k][1] : piece[k][0]; out.push(s); k = next(s); } return out; }
    function point(s) {
      var a = Math.floor(s / n), b = s % n, da = x[3 * a + axis] - c, t = da / (da - (x[3 * b + axis] - c));
      return [0, 1, 2].map(function (i) { return x[3 * a + i] * (1 - t) + x[3 * b + i] * t; });
    }
    for (var k = 0; k < piece.length; k++) {
      if (used[k]) continue;
      var s = piece[k][0], ahead = go(k, s), back = next(s), behind = back >= 0 ? go(back, s).reverse() : [];
      lines.push(behind.concat([s], ahead).map(point));
    }
    this.found[name] = lines;
    return lines;
  };

  P.show = function () {
    var self = this, im = this.image(), n = im.shape, o = im.origin, h = im.spacing, wide = this.s.wide, at = this.at, K = this.K;
    var lo = (im.window[0] - im.inter) / im.scale, k = 255 / ((im.window[1] - im.window[0]) / im.scale);
    this.panes.forEach(function (pane) {
      var p = pane.plane, dpr = Math.min(2, window.devicePixelRatio || 1), W = Math.max(1, Math.round(pane.box.clientWidth * dpr)), px = W / wide;
      if (pane.canvas.width !== W || pane.canvas.height !== W) { pane.canvas.width = pane.canvas.height = W; }
      var g = pane.canvas.getContext('2d'), nu = n[p.u], nv = n[p.v], step = [1, n[0], n[0] * n[1]];
      g.fillStyle = '#000'; g.fillRect(0, 0, W, W);
      var z = K.clamp((at[p.a] - o[p.a]) / h[p.a], 0, n[p.a] - 1), z0 = Math.min(Math.floor(z), n[p.a] - 2), w = z - z0;
      var img = new ImageData(nu, nv), d = img.data;
      for (var j = 0; j < nv; j++) for (var i = 0; i < nu; i++) {
        var q = (p.back ? nu - 1 - i : i) * step[p.u] + (nv - 1 - j) * step[p.v] + z0 * step[p.a], v = im.data[q] * (1 - w) + im.data[q + step[p.a]] * w, t = 4 * (j * nu + i);
        d[t] = d[t + 1] = d[t + 2] = (v - lo) * k; d[t + 3] = 255;
      }
      var off = self.off || (self.off = document.createElement('canvas')); off.width = nu; off.height = nv; off.getContext('2d').putImageData(img, 0, 0);
      // the image's corner: half a voxel beyond the middle of its first (or last) one
      var left = p.back ? at[p.u] - (o[p.u] + (nu - 0.5) * h[p.u]) : o[p.u] - 0.5 * h[p.u] - at[p.u], top = at[p.v] - (o[p.v] + (nv - 0.5) * h[p.v]);
      g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
      g.drawImage(off, W / 2 + left * px, W / 2 + top * px, nu * h[p.u] * px, nv * h[p.v] * px);
      var X = function (r) { return W / 2 + (p.back ? at[p.u] - r[p.u] : r[p.u] - at[p.u]) * px; }, Y = function (r) { return W / 2 + (at[p.v] - r[p.v]) * px; };
      g.lineJoin = 'round'; g.lineCap = 'butt';
      ['input', 'other', 'original', 'replica', 'clean-room'].forEach(function (style) {
        self.spec.lines.forEach(function (line, i) {
          if (line.style !== style || !self.s.lines[i]) return;
          var S = STYLES[style], lines = self.section(line.of, p.a, at[p.a]);
          g.beginPath();
          lines.forEach(function (l) { l.forEach(function (r, i) { if (i) g.lineTo(X(r), Y(r)); else g.moveTo(X(r), Y(r)); }); });
          var thin = wide > 60 ? 0.7 : 1;
          g.setLineDash([]);
          if (S.under) { g.lineWidth = (S.width + 1.6) * thin * dpr; g.strokeStyle = S.under; g.stroke(); }
          if (S.dash) { g.setLineDash(S.dash.map(function (x) { return x * dpr; })); g.lineDashOffset = -S.at * dpr; }
          g.lineWidth = S.width * thin * dpr; g.strokeStyle = S.colour; g.stroke();
        });
      });
      g.setLineDash([]);
      var follow = self.owner.arrays[self.spec.follow], v = self.vertex, here = [follow[3 * v], follow[3 * v + 1], follow[3 * v + 2]];
      if (Math.abs(here[p.a] - at[p.a]) < 0.01) {
        g.beginPath(); g.arc(X(here), Y(here), 7 * dpr, 0, 2 * Math.PI); g.lineWidth = 3.5 * dpr; g.strokeStyle = 'rgba(22,19,15,0.7)'; g.stroke(); g.lineWidth = 1.6 * dpr; g.strokeStyle = '#fffdf7'; g.stroke();
      }
      // the letters and a scale of 10 mm
      g.font = (11 * dpr) + 'px "JetBrains Mono", monospace'; g.fillStyle = 'rgba(255,253,247,0.85)'; g.strokeStyle = 'rgba(0,0,0,0.7)'; g.lineWidth = 3 * dpr;
      var pad = 7 * dpr, say = function (t, x, y, ax, by) { g.textAlign = ax; g.textBaseline = by; g.strokeText(t, x, y); g.fillText(t, x, y); };
      say(p.marks[0], pad, W / 2, 'left', 'middle'); say(p.marks[1], W - pad, W / 2, 'right', 'middle'); say(p.marks[2], W / 2, pad, 'center', 'top'); say(p.marks[3], W / 2, W - pad, 'center', 'bottom');
      g.fillStyle = 'rgba(255,253,247,0.9)'; g.fillRect(pad, W - pad - 2 * dpr, 10 * px, 2 * dpr); say('10 mm', pad, W - pad - 6 * dpr, 'left', 'bottom');
      pane.sub.textContent = ['x', 'y', 'z'][p.a] + ' = ' + at[p.a].toFixed(1) + ' mm';
    });
  };
})();
