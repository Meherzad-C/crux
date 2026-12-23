import { $, D2R, R2D, arrow, arrowDefs, craft, draggable, fmt, pressGroup, svgTxt } from '../figures.js';

const TAU = 2 * Math.PI;
const mod = (a) => ((a % TAU) + TAU) % TAU;
const unwrap = (a, b) => a - TAU * Math.round((a - b) / TAU);
const u = (a) => [Math.cos(a), Math.sin(a)]; // [north, east]
const addv = (p, v, s = 1) => [p[0] + s * v[0], p[1] + s * v[1]];
const sub = (a, b) => [a[0] - b[0], a[1] - b[1]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1];
const norm = (a) => Math.hypot(a[0], a[1]);
const unit = (a) => { const l = norm(a); return [a[0] / l, a[1] / l]; };
const heading = (v) => Math.atan2(v[1], v[0]);

/* Figure 1: ball versus half-plane switching */
{
  const id = 'c11-switch';
  let s = arrowDefs(id);
  const a = [90, 220];
  const w = [360, 170];
  const b = [560, 40];
  s += `<line class="ln" x1="${a[0]}" y1="${a[1]}" x2="${w[0]}" y2="${w[1]}"/><line class="ln" x1="${w[0]}" y1="${w[1]}" x2="${b[0]}" y2="${b[1]}"/>`;
  for (const [p, name, dx, dy] of [[a, 'wᵢ₋₁', -6, 18], [w, 'wᵢ', 12, 22], [b, 'wᵢ₊₁', 12, 4]]) s += `<circle class="wp" cx="${p[0]}" cy="${p[1]}" r="5"/>` + svgTxt(p[0] + dx, p[1] + dy, name, 'nl', dx < 0 ? 'end' : 'start');
  s += `<circle cx="${w[0]}" cy="${w[1]}" r="18" fill="none" stroke="var(--muted)" stroke-dasharray="4 3"/>` + svgTxt(w[0] - 24, w[1] - 22, 'b-ball', 'el m', 'end');
  // bisector half-plane boundary
  const q1 = unit(sub(w, a));
  const q2 = unit(sub(b, w));
  const n = unit([q1[0] + q2[0], q1[1] + q2[1]]);
  const perp = [-n[1], n[0]];
  s += `<line class="ln r d" x1="${w[0] - 150 * perp[0]}" y1="${w[1] - 150 * perp[1]}" x2="${w[0] + 110 * perp[0]}" y2="${w[1] + 110 * perp[1]}"/>`;
  s += arrow(id, w[0], w[1], w[0] + 50 * n[0], w[1] + 50 * n[1], 'r') + svgTxt(w[0] + 54 * n[0] + 4, w[1] + 54 * n[1] + 12, 'nᵢ', 'nl r', 'start');
  s += svgTxt(w[0] - 150 * perp[0] - 6, w[1] - 150 * perp[1] + 10, 'half-plane H(wᵢ, nᵢ)', 'el r', 'end');
  // drifting aircraft track that misses the ball
  const pts = [];
  for (let t = 0; t <= 1; t += 0.02) pts.push([a[0] + 40 + t * 330, a[1] - 22 + t * -48 + 26 * Math.sin(t * Math.PI)]);
  s += `<path class="ln b" d="M${pts.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join('L')}"/>`;
  const last = pts.at(-1);
  s += craft(last[0], last[1], Math.atan2(last[1] - pts.at(-3)[1], last[0] - pts.at(-3)[0]), 11, 'craft h');
  s += svgTxt(250, 250, 'drifting track misses the ball but crosses the half-plane', 'el b');
  $(id).innerHTML = s;
}

/* Figure 2: fillet geometry */
{
  const id = 'c11-fillet';
  let s = arrowDefs(id);
  // screen coordinates, x right, y down
  const w = [470, 60];
  const q1 = unit([1, -0.2]);
  const q2 = unit([-0.1, 1]);
  const a = [w[0] - 380 * q1[0], w[1] - 380 * q1[1]];
  const b = [w[0] + 210 * q2[0], w[1] + 210 * q2[1]];
  s += `<line class="ln" x1="${a[0]}" y1="${a[1]}" x2="${w[0]}" y2="${w[1]}"/><line class="ln" x1="${w[0]}" y1="${w[1]}" x2="${b[0].toFixed(1)}" y2="${b[1].toFixed(1)}"/>`;
  const rho = Math.acos(-dot(q1, q2));
  const R = 60;
  const dc = R / Math.sin(rho / 2);
  const dir = unit(sub(q1, q2));
  const c = [w[0] - dc * dir[0], w[1] - dc * dir[1]];
  const r1 = [w[0] - R / Math.tan(rho / 2) * q1[0], w[1] - R / Math.tan(rho / 2) * q1[1]];
  const r2 = [w[0] + R / Math.tan(rho / 2) * q2[0], w[1] + R / Math.tan(rho / 2) * q2[1]];
  s += `<circle cx="${c[0].toFixed(1)}" cy="${c[1].toFixed(1)}" r="${R}" fill="none" stroke="var(--line)" stroke-dasharray="4 3"/>`;
  s += `<path class="ln r" d="M${r1[0].toFixed(1)},${r1[1].toFixed(1)}A${R},${R} 0 0 1 ${r2[0].toFixed(1)},${r2[1].toFixed(1)}"/>`;
  s += `<circle class="dot k" cx="${c[0].toFixed(1)}" cy="${c[1].toFixed(1)}" r="3.5"/>` + svgTxt(c[0] - 10, c[1] + 4, 'c', 'nl', 'end');
  s += `<line class="ln m d" x1="${w[0]}" y1="${w[1]}" x2="${c[0].toFixed(1)}" y2="${c[1].toFixed(1)}"/>`;
  s += svgTxt((w[0] + c[0]) / 2 - 10, (w[1] + c[1]) / 2 - 4, 'R / sin(ϱ/2)', 'el m', 'end');
  s += `<line class="ln m" x1="${c[0].toFixed(1)}" y1="${c[1].toFixed(1)}" x2="${r1[0].toFixed(1)}" y2="${r1[1].toFixed(1)}"/>` + svgTxt((c[0] + r1[0]) / 2 - 6, (c[1] + r1[1]) / 2 + 14, 'R', 'el', 'end');
  for (const [p, name, dx] of [[r1, 'r₁', -8], [r2, 'r₂', 10]]) s += `<circle class="dot" cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="4"/>` + svgTxt(p[0] + dx, p[1] - 8, name, 'nl r', dx < 0 ? 'end' : 'start');
  s += `<circle class="wp" cx="${w[0]}" cy="${w[1]}" r="5"/>` + svgTxt(w[0] + 10, w[1] - 6, 'wᵢ', 'nl', 'start');
  // half-plane boundaries through r1 (normal q1) and r2 (normal q2)
  for (const [p, q, name, sg] of [[r1, q1, 'H₁', 1], [r2, q2, 'H₂', -1]]) {
    const pp = [-q[1] * sg, q[0] * sg];
    s += `<line class="ln b d" x1="${(p[0] - 60 * pp[0]).toFixed(1)}" y1="${(p[1] - 60 * pp[1]).toFixed(1)}" x2="${(p[0] + 60 * pp[0]).toFixed(1)}" y2="${(p[1] + 60 * pp[1]).toFixed(1)}"/>`;
    s += svgTxt(p[0] + 64 * pp[0] + 6, p[1] + 64 * pp[1] + 4, name, 'el b', 'start');
  }
  s += arrow(id, a[0] + 40 * q1[0], a[1] + 40 * q1[1], a[0] + 100 * q1[0], a[1] + 100 * q1[1]) + svgTxt(a[0] + 70 * q1[0], a[1] + 70 * q1[1] - 12, 'qᵢ₋₁', 'el');
  s += arrow(id, b[0] - 60 * q2[0], b[1] - 60 * q2[1], b[0], b[1]) + svgTxt(b[0] + 10, b[1] - 6, 'qᵢ', 'el', 'start');
  s += svgTxt(w[0] + 16, w[1] + 44, `ϱ ≈ ${fmt(rho * R2D, 0)}°`, 'el', 'start');
  s += svgTxt(590, 210, 'tangent points lie', 'el m') + svgTxt(590, 226, 'R / tan(ϱ/2) from wᵢ', 'el m');
  $(id).innerHTML = s;
}

/* Shared guidance simulation pieces */
const VA = 13;
function lineCourse(r, q, p, chi) {
  const chiq = unwrap(heading(q), chi);
  const epy = -Math.sin(chiq) * (p[0] - r[0]) + Math.cos(chiq) * (p[1] - r[1]);
  return chiq - (60 * D2R) * (2 / Math.PI) * Math.atan(0.05 * epy);
}
function orbitCourse(c, rho, lam, p, chi) {
  const d = norm(sub(p, c));
  const vp = unwrap(heading(sub(p, c)), chi);
  return vp + lam * (Math.PI / 2 + Math.atan(4 * (d - rho) / rho));
}
const inH = (p, r, n) => dot(sub(p, r), n) >= 0;

/* Figure 3: waypoint managers */
{
  const id = 'c11-wpp';
  const W = [[-100, -280], [100, -150], [-80, 0], [110, 150], [-60, 280]];
  const N = W.length;
  const s = 1.1;
  const X = (e) => 340 + e * s;
  const Y = (n) => 150 - n * s;
  let mode = 'fillet';
  const buttons = document.querySelectorAll('[data-mg]');
  const q = (i) => unit(sub(W[i + 1], W[i]));
  function draw() {
    const R = Number($('c11-r').value);
    $('c11-r-out').textContent = `${R} m`;
    let p = [...W[0]];
    let chi = heading(q(0));
    let chiDot = 0;
    let i = 1;
    let state = 1;
    let prevChic = null;
    let key = '';
    let flown = 0;
    const pts = [];
    const dt = 0.02;
    let done = false;
    for (let k = 0; k < 8000 && !done; k += 1) {
      let chic;
      let k2;
      if (mode === 'half') {
        if (i < N - 1 && inH(p, W[i], unit([q(i - 1)[0] + q(i)[0], q(i - 1)[1] + q(i)[1]]))) i += 1;
        chic = lineCourse(W[i - 1], q(i - 1), p, chi);
        k2 = `l${i}`;
        if (i === N - 1 && inH(p, W[N - 1], q(N - 2))) done = true;
      } else {
        if (i <= N - 2) {
          const qa = q(i - 1);
          const qb = q(i);
          const rho = Math.acos(Math.max(-1, Math.min(1, -dot(qa, qb))));
          if (state === 1) {
            chic = lineCourse(W[i - 1], qa, p, chi);
            if (inH(p, addv(W[i], qa, -R / Math.tan(rho / 2)), qa)) state = 2;
          } else {
            const c = addv(W[i], unit(sub(qa, qb)), -R / Math.sin(rho / 2));
            const lam = Math.sign(qa[0] * qb[1] - qa[1] * qb[0]);
            chic = orbitCourse(c, R, lam, p, chi);
            if (inH(p, addv(W[i], qb, R / Math.tan(rho / 2)), qb)) { i += 1; state = 1; }
          }
        } else {
          chic = lineCourse(W[N - 2], q(N - 2), p, chi);
          if (inH(p, W[N - 1], q(N - 2))) done = true;
        }
        k2 = `${i}-${state}`;
      }
      if (k2 !== key) { prevChic = null; key = k2; }
      const chicDot = prevChic === null ? 0 : (unwrap(chic, prevChic) - prevChic) / dt;
      prevChic = chic;
      chiDot += dt * (2 * (chicDot - chiDot) + 1 * (chic - chi));
      chi += dt * chiDot;
      p = [p[0] + dt * VA * Math.cos(chi), p[1] + dt * VA * Math.sin(chi)];
      flown += VA * dt;
      if (k % 5 === 0) pts.push([X(p[1]), Y(p[0])]);
    }
    let svg = arrowDefs(id);
    svg += `<path class="ln m d" d="M${W.map(([n, e]) => `${X(e)},${Y(n)}`).join('L')}"/>`;
    svg += `<path class="ln r" d="M${pts.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join('L')}"/>`;
    W.forEach(([n, e], j) => { svg += `<circle class="wp" cx="${X(e)}" cy="${Y(n)}" r="5"/>` + svgTxt(X(e), Y(n) + (n > 0 ? -12 : 22), `w${j + 1}`, 'el'); });
    svg += arrow(id, 640, 70, 640, 36) + svgTxt(640, 28, 'N', 'el');
    $(id).innerHTML = svg;
    // lengths
    let LW = 0;
    for (let j = 1; j < N; j += 1) LW += norm(sub(W[j], W[j - 1]));
    let LF = LW;
    for (let j = 1; j < N - 1; j += 1) {
      const rho = Math.acos(-dot(q(j - 1), q(j)));
      LF += R * (Math.PI - rho) - 2 * R / Math.tan(rho / 2);
    }
    $('c11-wpp-log').textContent = mode === 'half'
      ? `Half-plane switching: path length |W| = ${fmt(LW, 0)} m, flown ${fmt(flown, 0)} m. The aircraft passes every waypoint, then overshoots each new leg.`
      : `Fillets of R = ${R} m: |W| = ${fmt(LW, 0)} m, formula |W|F = ${fmt(LF, 0)} m, flown ${fmt(flown, 0)} m. The small difference is the follower settling onto each line and arc.`;
    pressGroup(buttons, mode, 'mg');
  }
  $('c11-r').addEventListener('input', draw);
  buttons.forEach((b) => b.addEventListener('click', () => { mode = b.dataset.mg; draw(); }));
  draw();
}

/* Figure 4: Dubins path solver */
{
  const id = 'c11-dubinsfig';
  const svgEl = $(id);
  const X = (e) => 340 + e;
  const Y = (n) => 165 - n;
  const pts = { s: [-40, -170], e: [40, 170] };
  function candidates(ps, cs, pe, ce, R) {
    const crs = addv(ps, u(cs + Math.PI / 2), R);
    const cls = addv(ps, u(cs - Math.PI / 2), R);
    const cre = addv(pe, u(ce + Math.PI / 2), R);
    const cle = addv(pe, u(ce - Math.PI / 2), R);
    const out = [];
    // RSR
    {
      const psi = heading(sub(cre, crs));
      const t1 = addv(crs, u(psi - Math.PI / 2), R);
      const t2 = addv(cre, u(psi - Math.PI / 2), R);
      out.push({ name: 'RSR', c1: crs, l1: 1, a1: mod(psi - cs), t1, t2, c2: cre, l2: 1, a2: mod(ce - psi) });
    }
    // RSL
    {
      const l = norm(sub(cle, crs));
      if (l >= 2 * R) {
        const psi = heading(sub(cle, crs)) + Math.asin(2 * R / l);
        out.push({ name: 'RSL', c1: crs, l1: 1, a1: mod(psi - cs), t1: addv(crs, u(psi - Math.PI / 2), R), t2: addv(cle, u(psi + Math.PI / 2), R), c2: cle, l2: -1, a2: mod(psi - ce) });
      }
    }
    // LSR
    {
      const l = norm(sub(cre, cls));
      if (l >= 2 * R) {
        const psi = heading(sub(cre, cls)) - Math.asin(2 * R / l);
        out.push({ name: 'LSR', c1: cls, l1: -1, a1: mod(cs - psi), t1: addv(cls, u(psi + Math.PI / 2), R), t2: addv(cre, u(psi - Math.PI / 2), R), c2: cre, l2: 1, a2: mod(ce - psi) });
      }
    }
    // LSL
    {
      const psi = heading(sub(cle, cls));
      out.push({ name: 'LSL', c1: cls, l1: -1, a1: mod(cs - psi), t1: addv(cls, u(psi + Math.PI / 2), R), t2: addv(cle, u(psi + Math.PI / 2), R), c2: cle, l2: -1, a2: mod(psi - ce) });
    }
    for (const c of out) c.L = R * c.a1 + norm(sub(c.t2, c.t1)) + R * c.a2;
    return { out, crs, cls, cre, cle };
  }
  // SVG arc from point a to point b around centre c (NED), sweeping angle ang in direction lam.
  function arcPath(a, b, c, ang, lam, R) {
    if (ang < 1e-6) return '';
    const sweep = lam > 0 ? 1 : 0;
    if (ang > TAU - 1e-3) {
      const opp = addv(c, sub(c, a));
      return `M${X(a[1])},${Y(a[0])}A${R},${R} 0 0 ${sweep} ${X(opp[1])},${Y(opp[0])}A${R},${R} 0 0 ${sweep} ${X(a[1])},${Y(a[0])}`;
    }
    return `M${X(a[1]).toFixed(1)},${Y(a[0]).toFixed(1)}A${R},${R} 0 ${ang > Math.PI ? 1 : 0} ${sweep} ${X(b[1]).toFixed(1)},${Y(b[0]).toFixed(1)}`;
  }
  function draw() {
    const cs = Number($('c11-chis').value) * D2R;
    const ce = Number($('c11-chie').value) * D2R;
    const R = Number($('c11-dr').value);
    $('c11-chis-out').textContent = `${fmt(cs * R2D, 0)}°`;
    $('c11-chie-out').textContent = `${fmt(ce * R2D, 0)}°`;
    $('c11-dr-out').textContent = `${R} m`;
    const ps = pts.s;
    const pe = pts.e;
    const { out, crs, cls, cre, cle } = candidates(ps, cs, pe, ce, R);
    const best = out.reduce((a, b) => (b.L < a.L ? b : a));
    let s = arrowDefs(id);
    for (const c of [crs, cls, cre, cle]) s += `<circle cx="${X(c[1]).toFixed(1)}" cy="${Y(c[0]).toFixed(1)}" r="${R}" fill="none" stroke="var(--line)" stroke-dasharray="3 4"/>`;
    const pathOf = (c) => arcPath(ps, c.t1, c.c1, c.a1, c.l1, R) + `M${X(c.t1[1]).toFixed(1)},${Y(c.t1[0]).toFixed(1)}L${X(c.t2[1]).toFixed(1)},${Y(c.t2[0]).toFixed(1)}` + arcPath(c.t2, pe, c.c2, c.a2, c.l2, R);
    for (const c of out) if (c !== best) s += `<path class="ln m" d="${pathOf(c)}" opacity="0.55"/>`;
    s += `<path class="ln r" d="${pathOf(best)}"/>`;
    for (const c of [best]) {
      s += `<circle class="dot" cx="${X(c.t1[1]).toFixed(1)}" cy="${Y(c.t1[0]).toFixed(1)}" r="3"/><circle class="dot" cx="${X(c.t2[1]).toFixed(1)}" cy="${Y(c.t2[0]).toFixed(1)}" r="3"/>`;
    }
    for (const [key, p, chi, label] of [['s', ps, cs, 'start'], ['e', pe, ce, 'end']]) {
      const tip = addv(p, u(chi), 34);
      s += arrow(id, X(p[1]), Y(p[0]), X(tip[1]), Y(tip[0]), 'b');
      s += `<circle class="handle${key === 'e' ? ' b' : ''}" data-handle="${key}" data-x="${X(p[1])}" data-y="${Y(p[0])}" cx="${X(p[1])}" cy="${Y(p[0])}" r="8" tabindex="0" role="button" aria-label="${label} position, drag or use arrow keys"/>`;
      s += svgTxt(X(p[1]) + 12, Y(p[0]) + 22, label, 'el', 'start');
    }
    // length table
    const sorted = [...out].sort((a, b) => a.L - b.L);
    s += svgTxt(560, 24, 'Candidate lengths', 'el m', 'start');
    sorted.forEach((c, k) => { s += svgTxt(560, 44 + k * 18, `${c.name}  ${fmt(c.L, 0)} m`, c === best ? 'el r' : 'el', 'start'); });
    svgEl.innerHTML = s;
    const dist = norm(sub(pe, ps));
    $('c11-dubinsfig-log').textContent = `Dubins path: ${best.name}, ${fmt(best.L, 0)} m (first arc ${fmt(best.a1 * R2D, 0)}°, line ${fmt(norm(sub(best.t2, best.t1)), 0)} m, last arc ${fmt(best.a2 * R2D, 0)}°).${dist < 3 * R ? ` The points are ${fmt(dist, 0)} m apart, less than the 3R = ${3 * R} m the book requires.` : ''}`;
  }
  draggable(svgEl, (name, x, y) => {
    const px = Math.max(20, Math.min(540, x));
    const py = Math.max(15, Math.min(315, y));
    pts[name] = [165 - py, px - 340];
    draw();
  });
  for (const k of ['chis', 'chie', 'dr']) $(`c11-${k}`).addEventListener('input', draw);
  draw();
}
