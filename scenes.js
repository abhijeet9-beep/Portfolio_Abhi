// Original animated illustrations of each type of robot cell. Drawn as vectors, so they stay sharp at any size.
(() => {
  const W = 800, H = 500, FL = 440, BX = 92, BY = 340, L = 286, TOOL = 62;
  const INK = '#131f55', SUN = '#ffcf1f', STEEL = '#aeb8ee', DARK = '#5c69ba', RED = '#ff7a5c', GRN = '#4fe0a0', SKY = '#7fc4ff', PALE = '#e6eaff';
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  function make(cv) {
    const c = cv.getContext('2d'), s = {x: 330, y: 190, g: 1, tool: 'grip', held: null, t: 0, v: {}};
    const box = (x, y, w, h, r, f) => { c.fillStyle = f; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); };
    const dot = (x, y, r, f) => { c.fillStyle = f; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };
    const line = (x1, y1, x2, y2, w, f) => { c.strokeStyle = f; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); };
    // movement steps
    const go = (x, y, sp = 330) => dt => { const dx = x - s.x, dy = y - s.y, d = Math.hypot(dx, dy), k = sp * dt; if (d <= k) { s.x = x; s.y = y; return true; } s.x += dx / d * k; s.y += dy / d * k; };
    const wait = t => dt => (t -= dt) <= 0;
    const ease = (k, to, sp = 3) => dt => { s.v[k] += clamp(to - s.v[k], -sp * dt, sp * dt); return Math.abs(to - s.v[k]) < 1e-3; };
    const until = f => () => f();
    const grip = g => { let n = .22; return dt => { s.g += (g - s.g) * Math.min(1, dt * 16); return (n -= dt) <= 0; }; };
    function limb(a, b, w1, w2, col) { const t = Math.atan2(b.y - a.y, b.x - a.x), q = Math.sin(t), k = Math.cos(t); c.fillStyle = col; c.beginPath(); c.moveTo(a.x + q * w1, a.y - k * w1); c.lineTo(b.x + q * w2, b.y - k * w2); c.lineTo(b.x - q * w2, b.y + k * w2); c.lineTo(a.x - q * w1, a.y + k * w1); c.fill(); dot(a.x, a.y, w1, col); dot(b.x, b.y, w2, col); }
    const joint = (p, r) => { dot(p.x, p.y, r, INK); dot(p.x, p.y, r * .4, '#ffe88a'); };
    function tool(kind, x, y, half) { // y = flange height, tool tip is y + TOOL
      box(x - 8, y, 16, TOOL - 30, 3, PALE);
      if (kind === 'vac') { box(x - 48, y + TOOL - 32, 96, 10, 4, PALE); [-38, 0, 38].forEach(o => { box(x + o - 3, y + TOOL - 24, 6, 14, 1, STEEL); box(x + o - 10, y + TOOL - 11, 20, 10, 4, RED); }); }
      if (kind === 'grip') { box(x - 34, y + TOOL - 34, 68, 11, 4, PALE); box(x - half - 9, y + TOOL - 26, 9, 48, 3, '#fff'); box(x + half, y + TOOL - 26, 9, 48, 3, '#fff'); }
    }
    function arm(half) {
      const w = {x: s.x, y: s.y - TOOL}; let dx = w.x - BX, dy = w.y - BY, r = Math.hypot(dx, dy); const m = 2 * L - 3; if (r > m) { dx *= m / r; dy *= m / r; r = m; w.x = BX + dx; w.y = BY + dy; }
      const a = Math.atan2(dy, dx) - Math.acos(clamp(r / (2 * L), -1, 1)), e = {x: BX + Math.cos(a) * L, y: BY + Math.sin(a) * L}, b = {x: BX, y: BY};
      box(BX - 62, FL - 20, 124, 20, 5, INK); limb({x: BX, y: FL - 34}, b, 42, 36, '#e0ac00'); limb(b, e, 29, 21, SUN); limb(e, w, 21, 13, '#ffdf66'); joint(b, 17); joint(e, 13);
      if (s.held) s.held(w.x, w.y + TOOL);
      tool(s.tool, w.x, w.y, half); joint(w, 9);
    }
    const lamp = (x, y, col) => { c.save(); c.shadowColor = col; c.shadowBlur = 24; dot(x, y, 10, col); c.restore(); };
    const steel = (x, y) => { box(x - 26, y, 52, 40, 6, STEEL); box(x - 14, y + 10, 28, 20, 10, DARK); };       // raw part, y = top
    const done = (x, y) => { box(x - 26, y, 52, 40, 6, GRN); box(x - 14, y + 10, 28, 20, 10, '#1f8f61'); };
    const S = {
      solar() {
        const panel = (x, y) => { box(x - 92, y, 184, 14, 3, '#24439b'); for (let i = 0; i < 6; i++) box(x - 86 + i * 30, y + 3, 24, 5, 1, SKY); };
        s.tool = 'vac'; s.v = {n: 5, slide: 0, on: 0};
        return {half: 0, *run() { for (;;) {
          const top = 408 - s.v.n * 17; yield go(300, 200); yield go(300, top - 26, 200); s.v.laser = 1; yield wait(.6); s.v.laser = 0; yield go(300, top, 90); yield wait(.2);
          s.held = panel; s.v.n--; yield go(300, 200); yield go(575, 200); yield go(575, 330, 200); s.held = null; s.v.on = 1; yield wait(.2); yield go(575, 200);
          yield ease('slide', 1, .9); s.v.on = 0; s.v.slide = 0; if (s.v.n < 1) { yield go(330, 190); yield wait(.4); s.v.n = 5; } } },
          back() { box(195, 408, 210, 10, 3, '#d59a5b'); [205, 290, 378].forEach(x => box(x, 418, 18, 22, 2, '#b77e43')); for (let i = 0; i < s.v.n; i++) panel(300, 391 - i * 17);
            box(470, 372, 400, 12, 3, STEEL); [490, 640, 770].forEach(x => box(x, 384, 14, 56, 0, DARK)); const x = 575 + s.v.slide * 330; box(x - 100, 344, 200, 12, 4, PALE); box(x - 80, 356, 160, 16, 4, DARK); if (s.v.on) panel(x, 330); },
          front() { if (s.v.laser) { const y = 408 - s.v.n * 17; [-80, 80].forEach(o => line(s.x + o, s.y - 34, s.x + o, y, 3, RED)); } } };
      },
      sort() {
        const cell = (x, y) => { box(x - 26, y, 46, 22, 5, '#ff9d2e'); box(x + 20, y + 6, 6, 10, 2, PALE); box(x - 26, y, 12, 22, 5, INK); };
        const junk = [(x, y) => box(x - 15, y - 4, 30, 26, 3, '#3f9b6d'), (x, y) => { c.fillStyle = STEEL; c.beginPath(); c.moveTo(x - 18, y + 22); c.lineTo(x - 6, y - 2); c.lineTo(x + 18, y + 22); c.fill(); }, (x, y) => box(x - 20, y + 10, 40, 12, 6, DARK)];
        let k = 0; const items = []; s.v = {roll: 0, bin: 0}; const add = x => { items.push({x, b: k % 2 === 0, j: junk[k % 3]}); k++; };
        for (let x = 500; x < 900; x += 92) add(x); let hold = null;
        return {half: 27, tick(dt) { if (hold) return; const d = 62 * dt; s.v.roll += d; items.forEach(i => i.x -= d); while (items.length && items[0].x < 356) items.shift(); if (items[items.length - 1].x < 850) add(items[items.length - 1].x + 92); },
          *run() { for (;;) { yield go(470, 250); let it; yield until(() => (it = items.find(i => i.b && i.x > 455 && i.x < 475))); hold = it; yield go(it.x, 340, 420); yield grip(0); s.held = cell; items.splice(items.indexOf(it), 1); hold = null;
            yield go(470, 240, 420); yield go(232, 240, 420); yield go(232, 312, 420); yield grip(1); s.held = null; s.v.bin = Math.min(5, s.v.bin + 1); yield go(232, 230, 420); } },
          back() { for (let i = 0; i < s.v.bin; i++) cell(205 + i % 2 * 56, 408 - (i >> 1) * 24); box(172, 366, 124, 74, 8, 'rgba(79,224,160,.85)'); box(312, 396, 72, 44, 6, DARK);
            box(372, 362, 460, 22, 11, STEEL); for (let x = 386; x < 840; x += 28) { dot(x, 373, 7, INK); const a = -s.v.roll / 7; line(x, 373, x + Math.cos(a) * 6, 373 + Math.sin(a) * 6, 2, STEEL); } [420, 600, 770].forEach(x => box(x, 384, 12, 56, 0, DARK));
            box(612, 60, 12, 40, 0, DARK); box(590, 96, 56, 40, 8, PALE); dot(618, 138, 12, INK); c.fillStyle = 'rgba(127,196,255,.2)'; c.beginPath(); c.moveTo(612, 146); c.lineTo(530, 362); c.lineTo(706, 362); c.lineTo(624, 146); c.fill();
            items.forEach(i => { i.b ? cell(i.x, 340) : i.j(i.x, 340); if (i.b && i.x > 400 && i.x < 690) { c.strokeStyle = GRN; c.lineWidth = 4; c.strokeRect(i.x - 34, 331, 68, 38); } }); }, front() {}};
      },
      mill() {
        s.v = {door: 1, n: 3, ok: 0, spin: 0, part: 0};
        return {half: 27, *run() { for (;;) { const y = 398 - (s.v.n - 1) % 3 * 42;
          yield go(252, 190); yield go(252, y, 260); yield grip(0); s.held = steel; s.v.n--; yield go(252, 190); yield go(500, 210); yield go(610, 290); yield go(610, 326, 160); yield grip(1); s.held = null; s.v.part = 1; yield go(610, 280); yield go(480, 210);
          yield ease('door', 0, 2.2); s.v.cut = 1; yield wait(2); s.v.cut = 0; s.v.part = 2; yield ease('door', 1, 2.2); yield go(610, 280); yield go(610, 326, 160); yield grip(0); s.held = done; s.v.part = 0; yield go(610, 280); yield go(400, 210); yield go(376, 398 - s.v.ok * 42, 300); yield grip(1); s.held = null; s.v.ok++; yield go(376, 200);
          if (!s.v.n) { yield wait(.5); s.v.n = 3; s.v.ok = 0; } } },
          back() { for (let i = 0; i < s.v.n; i++) steel(252, 398 - i * 42); for (let i = 0; i < s.v.ok; i++) done(376, 398 - i * 42); [[205, SKY], [329, GRN]].forEach(([x, f]) => { c.strokeStyle = f; c.lineWidth = 6; c.lineJoin = 'round'; c.beginPath(); c.moveTo(x, 300); c.lineTo(x, 438); c.lineTo(x + 94, 438); c.lineTo(x + 94, 300); c.stroke(); });
            box(500, 96, 288, 344, 16, PALE); box(526, 130, 176, 252, 10, INK); box(530, 366, 168, 14, 2, DARK); box(716, 150, 56, 70, 6, INK); box(722, 158, 44, 26, 3, SKY); dot(730, 200, 5, GRN); dot(746, 200, 5, SUN); lamp(744, 80, s.v.cut ? SUN : GRN);
            const j = s.v.cut ? Math.sin(s.t * 30) * 14 : 0, h = s.v.cut ? 100 : 40; box(590 + j, 130, 40, h, 4, STEEL); box(604 + j, 130 + h, 12, 56, 3, '#fff'); if (s.v.part) (s.v.part > 1 ? done : steel)(610, 326);
            if (s.v.cut) for (let i = 0; i < 9; i++) line(610 + j, 318, 610 + j + Math.sin(i * 9 + s.t * 40) * 60, 318 + Math.cos(i * 5 + s.t * 33) * 34, 2.5, SUN); }, front() { const h = 252 * (1 - s.v.door); if (h > 1) { box(526, 130, 176, h, 10, 'rgba(127,196,255,.5)'); box(526, 130 + h - 12, 176, 12, 4, DARK); } } };
      },
      grind() {
        s.tool = 'vac'; s.v = {rack: 'grip', lid: 0, parts: 3, wheel: 0};
        const lid = (x, y) => { box(x - 62, y, 124, 12, 4, '#fff'); box(x - 14, y - 6, 28, 8, 3, STEEL); };
        const swap = t => [go(236, 230), go(236, 352, 260), () => { s.v.rack = s.tool; s.tool = null; return true; }, wait(.2), go(236, 262, 260), () => { s.v.turn = 1; return true; }, wait(.25), go(236, 352, 260), () => { s.tool = t; s.v.rack = null; s.v.turn = 0; return true; }, wait(.2), go(236, 230)];
        return {half: 27, *run() { for (;;) { yield go(400, 220); yield go(400, 324, 260); yield wait(.2); s.held = (x, y) => lid(x, y + 6); s.v.lid = 1; yield go(400, 210); yield go(520, 250); yield go(520, 396, 320); s.held = null; s.v.lid = 2; yield wait(.15); yield go(520, 230);
          const old = s.tool; yield* swap('grip'); s.v.rack = old; yield go(400, 220); yield go(400, 368, 260); yield grip(0); s.held = steel; s.v.parts--; yield go(400, 200); yield go(560, 214); s.v.cut = 1; yield go(592, 214, 90); yield wait(1.6); s.v.cut = 0; yield go(560, 214); s.held = done; yield go(400, 200); yield go(400, 368, 260); yield grip(1); s.held = null; s.v.parts = 3; yield go(400, 220);
          yield* swap('vac'); s.v.rack = 'grip'; yield go(520, 230); yield go(520, 396, 320); s.held = (x, y) => lid(x, y + 6); s.v.lid = 1; yield go(520, 230); yield go(400, 210); yield go(400, 324, 260); s.held = null; s.v.lid = 0; yield wait(.4); yield go(400, 200); } },
          tick(dt) { s.v.wheel += dt * (s.v.cut ? 22 : 5); },
          back() { box(190, 404, 92, 36, 5, INK); [198, 262].forEach(x => box(x, 330, 8, 80, 3, DARK)); if (s.v.rack && !(s.tool === s.v.rack)) tool(s.v.rack, 236, 342, 27);
            steel(370, 376); if (s.v.parts > 2) steel(430, 376); box(338, 350, 124, 90, 8, 'rgba(127,196,255,.75)'); if (s.v.lid === 0) lid(400, 336); box(470, 414, 100, 26, 5, DARK); if (s.v.lid === 2) lid(520, 402);
            box(640, 210, 150, 230, 14, PALE); box(660, 300, 110, 60, 8, INK); lamp(716, 192, s.v.cut ? SUN : GRN); c.save(); c.translate(690, 234); c.rotate(s.v.wheel); dot(0, 0, 70, STEEL); dot(0, 0, 58, '#8792d6'); for (let i = 0; i < 8; i++) { c.rotate(Math.PI / 4); box(24, -4, 32, 8, 4, STEEL); } dot(0, 0, 18, INK); c.restore(); },
          front() { if (s.v.cut && s.x > 585) for (let i = 0; i < 16; i++) { const q = (s.t * 3 + i / 16) % 1; line(618 - q * 26, 236 + q * 40, 618 - q * (60 + i * 5), 236 + q * (70 + i * 7), 3, i % 3 ? SUN : RED); } } };
      },
      measure() {
        s.v = {probe: 0, i: 0}; const pts = [.1, .22, .38]; let drift = .5, bad = false; const bolt = (x, y) => { box(x - 26, y, 52, 14, 4, PALE); box(x - 13, y + 14, 26, 32, 2, STEEL); for (let i = 0; i < 4; i++) line(x - 13, y + 19 + i * 7, x + 13, y + 22 + i * 7, 2, DARK); };
        return {half: 27, *run() { for (;;) { yield go(250, 210); yield go(250, 350, 280); yield grip(0); s.held = bolt; s.v.t = 1; yield go(250, 200); yield go(462, 200); yield go(462, 316, 240); yield grip(1); s.held = null; s.v.on = 1; yield go(462, 210); yield go(300, 200); yield ease('probe', 1, 1.4); yield wait(.4);
          bad = drift > .8; pts.push(drift); if (pts.length > 7) pts.shift(); drift = bad ? .05 : drift + .19; yield wait(.7); yield ease('probe', 0, 1.8); if (bad) { s.v.msg = 1; yield wait(1.1); s.v.msg = 0; } yield go(462, 210); yield go(462, 316, 240); yield grip(0); s.held = bolt; s.v.on = 0; yield go(462, 200); yield go(250, 200); yield go(250, 350, 280); yield grip(1); s.held = null; s.v.t = 0; yield go(250, 200); yield wait(.2); } },
          back() { box(196, 396, 108, 44, 6, DARK); if (!s.v.t) bolt(250, 350); box(396, 362, 148, 78, 8, STEEL); box(384, 352, 172, 14, 4, PALE); box(538, 108, 20, 246, 4, PALE); box(420, 100, 138, 26, 6, PALE); const y = 126 + s.v.probe * 134; box(456, 112, 12, y - 100, 3, DARK); line(462, y, 462, y + 40, 4, '#fff'); dot(462, y + 46, 7, RED); if (s.v.on) bolt(462, 316);
            box(584, 120, 204, 190, 14, INK); c.strokeStyle = STEEL; c.lineWidth = 4; c.strokeRect(584, 120, 204, 190); box(676, 310, 20, 130, 0, DARK); box(640, 428, 92, 12, 4, DARK); c.fillStyle = 'rgba(79,224,160,.18)'; c.fillRect(600, 160, 172, 92);
            line(600, 160, 772, 160, 2, GRN); line(600, 252, 772, 252, 2, GRN); c.strokeStyle = '#fff'; c.lineWidth = 3; c.beginPath(); pts.forEach((p, i) => { const x = 610 + i * 25, q = 252 - p * 104; i ? c.lineTo(x, q) : c.moveTo(x, q); }); c.stroke(); pts.forEach((p, i) => dot(610 + i * 25, 252 - p * 104, 6, p > .8 ? RED : GRN));
            c.fillStyle = '#fff'; c.font = '600 17px Figtree, sans-serif'; c.fillText(s.v.msg ? 'Correcting the lathe' : bad ? 'Out of tolerance' : 'Within tolerance', 604, 288); lamp(686, 96, bad ? RED : GRN); }, front() {}};
      }
    }[cv.dataset.scene]();
    const it = S.run(); let cur = it.next().value;
    function draw() {
      const w = cv.clientWidth, d = Math.min(devicePixelRatio || 1, 3); if (cv.width !== Math.round(w * d)) { cv.width = Math.round(w * d); cv.height = Math.round(w * d * H / W); }
      c.setTransform(cv.width / W, 0, 0, cv.width / W, 0, 0); c.clearRect(0, 0, W, H); const z = cv.width / W * .88; c.setTransform(z, 0, 0, z, cv.width * .105, cv.height * .12); c.fillStyle = 'rgba(255,255,255,.1)'; for (let x = -58; x < W + 40; x += 44) for (let y = -58; y < FL; y += 44) { c.beginPath(); c.arc(x, y, 1.8, 0, 7); c.fill(); }
      box(-120, FL, W + 240, H - FL + 20, 0, 'rgba(10,16,54,.6)'); S.back(); arm(s.held ? S.half : S.half + 4 + s.g * 14); S.front();
    }
    const step = dt => { s.t += dt; if (S.tick) S.tick(dt); if (cur(dt)) cur = it.next().value; };
    for (let i = 0; i < 260; i++) step(1 / 30);
    let seen = false, last = 0; new IntersectionObserver(e => { seen = e[0].isIntersecting; if (seen) draw(); }).observe(cv); addEventListener('resize', draw); draw();
    if (!still) requestAnimationFrame(function f(t) { const dt = Math.min(.04, (t - last) / 1000); last = t; if (seen && cv.dataset.paused !== '1') { step(dt); draw(); } requestAnimationFrame(f); });
  }
  document.querySelectorAll('canvas[data-scene]').forEach(make);
  const b = document.getElementById('pause'); if (b) b.addEventListener('click', () => { const v = document.querySelector('canvas[data-scene]'), p = v.dataset.paused === '1'; v.dataset.paused = p ? '0' : '1'; b.textContent = p ? 'Pause' : 'Play'; });
})();
