// Robot cell on the home page: 2-link inverse kinematics with a pick-and-place cycle.
(() => {
  const cv = document.getElementById('arm'), c = cv.getContext('2d');
  const mode = document.getElementById('mode'), hint = document.getElementById('hint'), stop = document.getElementById('stop');
  const W = 720, H = 450, FLOOR = 396, BASE = {x: 92, y: 316}, L1 = 196, L2 = 190, TOOL = 58, S = 46;
  const PICK = {x: 262, y: 340}, PLACE = {x: 432, y: 376}, SAFE = 178;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const touch = matchMedia('(hover: none)').matches;
  const colors = ['#ff7a5c', '#4fe0a0', '#7fc4ff'];
  if (touch) hint.textContent = 'Touch the cell to steer the arm';
  let tcp = {x: 300, y: SAFE}, grip = 1, gripTo = 1, held = null, stopped = still, manual = null, step = 0, wait = 0, belt = 0, n = 0, stack = [];
  let next = {x: PICK.x, c: colors[0]};
  const bot = {x: 800, dir: -1, walk: 0, reach: 0, load: null, phase: 'away', t: 0, lift: 0}; // humanoid helper
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const topOf = k => PLACE.y - S * k;
  function steps() {
    const py = PICK.y - S, qy = topOf(stack.length) - S;
    return [
      {x: PICK.x, y: SAFE}, {x: PICK.x, y: py}, {grip: 0}, {x: PICK.x, y: SAFE},
      {x: PLACE.x, y: SAFE}, {x: PLACE.x, y: qy}, {grip: 1}, {x: PLACE.x, y: SAFE}
    ];
  }
  function moveTo(t, sp) {
    const dx = t.x - tcp.x, dy = t.y - tcp.y, d = Math.hypot(dx, dy);
    if (d <= sp) { tcp.x = t.x; tcp.y = t.y; return true; }
    tcp.x += dx / d * sp; tcp.y += dy / d * sp; return false;
  }
  function update(dt) {
    grip += (gripTo - grip) * Math.min(1, dt * 14);
    if (next && next.x < PICK.x) { next.x = Math.min(PICK.x, next.x + 120 * dt); belt += 120 * dt; }
    helper(dt);
    if (manual) {
      const k = Math.min(1, dt * 9);
      tcp.x += (manual.x - tcp.x) * k; tcp.y += (manual.y - tcp.y) * k; return;
    }
    if (wait > 0) { wait -= dt; return; }
    if (step === 4 && (stack.length === 3 || bot.phase !== 'away' && bot.x < 640)) return; // keep clear of the humanoid
    const s = steps()[step];
    if ('grip' in s) {
      gripTo = s.grip; wait = .28;
      if (s.grip === 0) { held = next; next = null; }
      else if (held) { stack.push(held); held = null; n++; next = {x: 176, c: colors[n % 3]}; }
      step++;
    } else {
      if (step === 1 && (!next || next.x < PICK.x)) return;
      if (moveTo(s, 250 * dt)) step++;
    }
    if (step > 7) { step = 0; if (stack.length === 3 && bot.phase === 'away') bot.phase = 'come'; }
  }
  function helper(dt) {
    const b = bot, near = (v, to, sp) => v + clamp(to - v, -sp * dt, sp * dt), STOP = 566;
    b.t += dt;
    if (b.phase === 'come') { b.dir = -1; b.x = near(b.x, STOP, 95); b.walk += dt * 6.4; if (b.x === STOP) b.phase = 'reach'; }
    else if (b.phase === 'reach') { b.reach = near(b.reach, 1, 2.2); if (b.reach === 1) { b.load = stack; stack = []; b.phase = 'lift'; } }
    else if (b.phase === 'lift') { b.lift = near(b.lift, 1, 2); if (b.lift === 1) b.phase = 'turn'; }
    else if (b.phase === 'turn') { b.dir = near(b.dir, 1, 3.6); if (b.dir === 1) b.phase = 'leave'; }
    else if (b.phase === 'leave') { b.x = near(b.x, 850, 95); b.walk += dt * 6.4; if (b.x === 850) Object.assign(b, {phase: 'away', reach: 0, load: null, lift: 0, dir: -1, x: 800}); }
  }
  function human() {
    const b = bot; if (b.phase === 'away') return;
    const moving = b.phase === 'come' || b.phase === 'leave', bob = moving ? Math.abs(Math.sin(b.walk)) * 4 : 0, d = b.dir, X = b.x;
    const hip = {x: X, y: 282 - bob}, sh = {x: X, y: 186 - bob};
    const seg = (a, e, l1, l2, bend, w, col) => { // two-link limb
      const dx = e.x - a.x, dy = e.y - a.y, r = clamp(Math.hypot(dx, dy), 1, l1 + l2 - .5), an = Math.atan2(dy, dx) + bend * Math.acos(clamp((l1 * l1 + r * r - l2 * l2) / (2 * l1 * r), -1, 1));
      const k = {x: a.x + Math.cos(an) * l1, y: a.y + Math.sin(an) * l1}; limb(a, k, w, w - 2, col); limb(k, e, w - 2, w - 4, col); c.fillStyle = '#131f55'; c.beginPath(); c.arc(k.x, k.y, w * .5, 0, 7); c.fill();
    };
    const leg = (ph, col) => { const s = moving ? Math.sin(b.walk + ph) : (ph ? .35 : -.35), up = moving ? Math.max(0, Math.cos(b.walk + ph)) * 16 : 0, f = {x: X + s * 26 * (moving ? d : 1), y: 384 - up}; seg(hip, f, 54, 54, d > 0 ? -1 : 1, 13, col); rr(f.x - 13 + d * 6, f.y + 2, 30, 11, 5, '#131f55'); };
    const ly = PLACE.y - b.lift * 26, lx = b.load ? X + d * (X === 566 && Math.abs(d) < 1 ? 120 : 120) : 0, reach = b.reach;
    const hand = o => reach > 0 ? {x: X + d * (30 + reach * (b.load ? 66 : 80)), y: 258 + o + reach * 40 - b.lift * 26} : {x: X + (moving ? Math.sin(b.walk + (o ? 0 : Math.PI)) * 24 * -d : 0) + d * 4, y: 274};
    seg({x: X + d * 4, y: sh.y + 12}, hand(16), 54, 58, d > 0 ? 1 : -1, 10, '#aab4ea'); leg(Math.PI, '#aab4ea');
    if (b.load) { const px = X + d * 118; b.load.forEach((q, i) => part(px, ly - S * i, q.c)); }
    leg(0, '#eef1ff');
    rr(X - 25, sh.y - 6, 50, 92, 20, '#eef1ff'); rr(X - 15 + d * 5, sh.y + 16, 30, 24, 8, '#ffcf1f'); rr(X - 17, hip.y - 10, 34, 24, 10, '#aab4ea');
    rr(X - 6, sh.y - 20, 12, 18, 3, '#131f55'); rr(X - 22, sh.y - 62, 44, 46, 19, '#eef1ff'); rr(X - 15 + d * 7, sh.y - 49, 30, 19, 9, '#131f55');
    c.fillStyle = '#7ff0ff'; [-6, 6].forEach(o => { c.beginPath(); c.arc(X + d * 9 + o, sh.y - 39, 3.2, 0, 7); c.fill(); });
    seg({x: X + d * 2, y: sh.y + 14}, hand(0), 54, 58, d > 0 ? 1 : -1, 11, '#eef1ff');
  }
  function release() { // coming back from manual control: rejoin the cycle at a safe height
    manual = null; step = held ? 4 : 0; gripTo = held ? 0 : 1;
  }
  function limb(a, b, w1, w2, col) {
    const t = Math.atan2(b.y - a.y, b.x - a.x), s = Math.sin(t), k = Math.cos(t);
    c.fillStyle = col; c.beginPath();
    c.moveTo(a.x + s * w1, a.y - k * w1); c.lineTo(b.x + s * w2, b.y - k * w2);
    c.lineTo(b.x - s * w2, b.y + k * w2); c.lineTo(a.x - s * w1, a.y + k * w1); c.fill();
    c.beginPath(); c.arc(a.x, a.y, w1, 0, 7); c.arc(b.x, b.y, w2, 0, 7); c.fill();
  }
  const joint = (p, r) => { c.fillStyle = '#131f55'; c.beginPath(); c.arc(p.x, p.y, r, 0, 7); c.fill(); c.fillStyle = '#ffe88a'; c.beginPath(); c.arc(p.x, p.y, r * .4, 0, 7); c.fill(); };
  const rr = (x, y, w, h, r, f) => { c.fillStyle = f; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); };
  const part = (x, y, col) => { rr(x - S / 2, y - S, S, S, 7, col); rr(x - S / 2 + 9, y - S + 9, S - 18, 7, 3, 'rgba(255,255,255,.45)'); };
  function draw() {
    const w = cv.clientWidth, d = Math.min(devicePixelRatio || 1, 2);
    if (cv.width !== Math.round(w * d)) { cv.width = Math.round(w * d); cv.height = Math.round(w * d * H / W); }
    c.setTransform(cv.width / W, 0, 0, cv.width / W, 0, 0); c.clearRect(0, 0, W, H);
    c.fillStyle = 'rgba(255,255,255,.13)';
    for (let x = 28; x < W; x += 36) for (let y = 28; y < FLOOR; y += 36) { c.beginPath(); c.arc(x, y, 1.6, 0, 7); c.fill(); }
    rr(0, FLOOR, W, H - FLOOR, 0, 'rgba(12,20,64,.55)');
    rr(158, PICK.y, 138, 20, 10, '#8f9be0'); c.fillStyle = '#131f55';
    for (let i = 0; i < 6; i++) { const x = 170 + i * 23; c.save(); c.translate(x, PICK.y + 10); c.rotate(belt / 7); c.beginPath(); c.arc(0, 0, 6.5, 0, 7); c.fill(); c.fillStyle = '#8f9be0'; c.fillRect(-1, -6, 2, 6); c.fillStyle = '#131f55'; c.restore(); }
    rr(172, PICK.y + 20, 10, FLOOR - PICK.y - 20, 0, '#5c69ba'); rr(272, PICK.y + 20, 10, FLOOR - PICK.y - 20, 0, '#5c69ba');
    rr(PLACE.x - 52, PLACE.y, 104, 8, 2, '#d59a5b'); [-46, -7, 32].forEach(o => rr(PLACE.x + o, PLACE.y + 8, 14, FLOOR - PLACE.y - 8, 2, '#b77e43'));
    if (next) part(next.x, PICK.y, next.c);
    stack.forEach((b, i) => part(PLACE.x, topOf(i), b.c));
    human();
    // inverse kinematics, elbow up
    const wr = {x: tcp.x, y: tcp.y - TOOL}; let dx = wr.x - BASE.x, dy = wr.y - BASE.y, r = Math.hypot(dx, dy);
    const m = L1 + L2 - 2; if (r > m) { dx *= m / r; dy *= m / r; r = m; wr.x = BASE.x + dx; wr.y = BASE.y + dy; }
    const a1 = Math.atan2(dy, dx) - Math.acos(clamp((L1 * L1 + r * r - L2 * L2) / (2 * L1 * r), -1, 1));
    const el = {x: BASE.x + Math.cos(a1) * L1, y: BASE.y + Math.sin(a1) * L1};
    rr(BASE.x - 52, FLOOR - 18, 104, 18, 5, '#131f55'); limb({x: BASE.x, y: FLOOR - 26}, BASE, 36, 31, '#e0ac00');
    limb(BASE, el, 25, 19, '#ffcf1f'); limb(el, wr, 19, 12, '#ffdf66');
    joint(BASE, 15); joint(el, 12);
    const g = 13 + grip * 14, y = wr.y;
    rr(wr.x - 7, y, 14, TOOL - 34, 3, '#dfe4ff'); rr(wr.x - 33, y + TOOL - 36, 66, 11, 4, '#dfe4ff'); joint(wr, 8);
    if (held) part(wr.x, y + TOOL + S, held.c);
    const f = held ? S / 2 + 1 : g + 8; rr(wr.x - f - 8, y + TOOL - 28, 8, 48, 3, '#fff'); rr(wr.x + f, y + TOOL - 28, 8, 48, 3, '#fff');
  }
  function label() {
    mode.textContent = stopped ? 'Stopped' : manual ? 'Manual' : 'Auto';
    mode.className = 'mode' + (stopped ? ' off' : manual ? ' man' : '');
    stop.textContent = stopped ? 'Start' : 'Stop'; stop.setAttribute('aria-pressed', stopped);
  }
  const at = e => { const b = cv.getBoundingClientRect(); return {x: clamp((e.clientX - b.left) / b.width * W, 178, 520), y: clamp((e.clientY - b.top) / b.height * H, 110, 290)}; };
  cv.addEventListener('pointermove', e => { if (!stopped) { manual = at(e); label(); } });
  cv.addEventListener('pointerdown', e => { if (!stopped) { manual = at(e); label(); } });
  ['pointerleave', 'pointercancel'].forEach(t => cv.addEventListener(t, () => { if (manual) { release(); label(); } }));
  cv.addEventListener('pointerup', e => { if (e.pointerType !== 'mouse' && manual) { release(); label(); } });
  stop.addEventListener('click', () => { stopped = !stopped; label(); });
  let last = 0, seen = true;
  new IntersectionObserver(e => { seen = e[0].isIntersecting; }).observe(cv);
  function frame(t) { const dt = Math.min(.04, (t - last) / 1000); last = t; if (seen) { if (!stopped) update(dt); draw(); } requestAnimationFrame(frame); }
  label(); requestAnimationFrame(frame);

  // Career path: the tool travels along the rail as you scroll
  const rail = document.querySelector('.rail'), fill = document.getElementById('fill'), tool = document.getElementById('tool');
  const go = () => { const b = rail.getBoundingClientRect(), p = clamp((innerHeight * .6 - b.top) / b.height, 0, 1) * 100; fill.style.height = tool.style.top = p + '%'; };
  addEventListener('scroll', go, {passive: true}); addEventListener('resize', go); go();

  // Skills pendant
  const tabs = [...document.querySelectorAll('[role=tab]')];
  const pick = i => tabs.forEach((t, j) => { const on = i === j; t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1; document.getElementById(t.getAttribute('aria-controls')).classList.toggle('off', !on); });
  tabs.forEach((t, i) => { t.addEventListener('click', () => pick(i)); t.addEventListener('keydown', e => { const d = {ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1}[e.key]; if (d) { e.preventDefault(); const j = (i + d + tabs.length) % tabs.length; pick(j); tabs[j].focus(); } }); });
})();
