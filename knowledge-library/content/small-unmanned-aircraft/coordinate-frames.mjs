import { $, D2R, R2D, arrow, arrowDefs, craft, drawDiagram, fmt, pressGroup, svgTxt, wrap } from '../figures.js';

/* Figure 1: the chain of frames */
drawDiagram('c2-chain', {
  w: 680, h: 290,
  nodes: [
    { id: 'i', x: 70, y: 70, w: 104, h: 42, label: 'Inertial' },
    { id: 'v', x: 240, y: 70, w: 104, h: 42, label: 'Vehicle' },
    { id: 'v1', x: 410, y: 70, w: 104, h: 42, label: 'Vehicle-1' },
    { id: 'v2', x: 580, y: 70, w: 104, h: 42, label: 'Vehicle-2' },
    { id: 'b', x: 580, y: 210, w: 104, h: 42, label: 'Body', hl: true },
    { id: 's', x: 410, y: 210, w: 104, h: 42, label: 'Stability' },
    { id: 'w', x: 240, y: 210, w: 104, h: 42, label: 'Wind' },
  ],
  edges: [
    { from: 'i', fs: 'r', to: 'v', ts: 'l', label: 'shift' },
    { from: 'v', fs: 'r', to: 'v1', ts: 'l', label: 'ψ', r: true },
    { from: 'v1', fs: 'r', to: 'v2', ts: 'l', label: 'θ', r: true },
    { from: 'v2', fs: 'b', to: 'b', ts: 't', label: 'φ', ls: 'r', r: true },
    { from: 'b', fs: 'l', to: 's', ts: 'r', label: 'α' },
    { from: 's', fs: 'l', to: 'w', ts: 'r', label: 'β' },
  ],
  notes: [
    { x: 155, y: 112, text: 'to the CG' },
    { x: 325, y: 112, text: 'yaw about k' },
    { x: 495, y: 112, text: 'pitch about j' },
    { x: 598, y: 160, text: 'roll about i', a: 'start' },
    { x: 495, y: 252, text: 'left-handed\nabout j' },
    { x: 325, y: 252, text: 'about k' },
    { x: 410, y: 24, text: 'Euler angles: attitude relative to the ground', r: true },
    { x: 325, y: 282, text: 'aerodynamic angles: direction of the air', c: 'b' },
  ],
});

/* Figure 2: rotating the frame versus rotating the vector */
{
  const id = 'c2-passive';
  let s = arrowDefs(id);
  const L = 105;
  const P = (cx, cy, ang, len) => [cx + len * Math.cos(ang * D2R), cy - len * Math.sin(ang * D2R)];
  // Left: fixed vector, two frames
  const [lx, ly] = [150, 160];
  for (const [ang, name] of [[0, 'i⁰'], [90, 'j⁰']]) {
    const [x, y] = P(lx, ly, ang, L);
    s += arrow(id, lx, ly, x, y) + svgTxt(x + (ang ? 0 : 12), y + (ang ? -8 : 4), name, 'el', ang ? 'middle' : 'start');
  }
  for (const [ang, name] of [[30, 'i¹'], [120, 'j¹']]) {
    const [x, y] = P(lx, ly, ang, L);
    s += arrow(id, lx, ly, x, y, 'r') + svgTxt(x + (ang === 30 ? 10 : -6), y + (ang === 30 ? 2 : -6), name, 'el r', ang === 30 ? 'start' : 'end');
  }
  const [px, py] = P(lx, ly, 60, 92);
  s += arrow(id, lx, ly, px, py, 'b') + svgTxt(px + 8, py - 4, 'p', 'nl b', 'start');
  s += `<path class="vec m" d="M${P(lx, ly, 0, 46).join(',')}A46,46 0 0 0 ${P(lx, ly, 30, 46).join(',')}" marker-end="url(#${id}-a)"/>`;
  s += svgTxt(lx + 56, ly - 10, 'θ', 'el', 'start');
  s += svgTxt(lx + 60, 228, 'p⁰ = (45, 78)', 'el', 'middle') + svgTxt(lx + 60, 248, 'p¹ = (78, 45)', 'el r', 'middle');
  s += svgTxt(lx + 60, 24, 'Frame turns, vector fixed', 'nl');
  // Right: one frame, vector turns
  const [rx, ry] = [480, 160];
  for (const [ang, name] of [[0, 'i⁰'], [90, 'j⁰']]) {
    const [x, y] = P(rx, ry, ang, L);
    s += arrow(id, rx, ry, x, y) + svgTxt(x + (ang ? 0 : 12), y + (ang ? -8 : 4), name, 'el', ang ? 'middle' : 'start');
  }
  const [p2x, p2y] = P(rx, ry, 60, 92);
  const [q2x, q2y] = P(rx, ry, 30, 92);
  s += arrow(id, rx, ry, p2x, p2y, 'b') + svgTxt(p2x + 8, p2y - 4, 'p', 'nl b', 'start');
  s += arrow(id, rx, ry, q2x, q2y, 'r') + svgTxt(q2x + 8, q2y + 2, 'q = R⁰¹ p', 'nl r', 'start');
  s += `<path class="vec m" d="M${P(rx, ry, 58, 70).join(',')}A70,70 0 0 1 ${P(rx, ry, 33, 70).join(',')}" marker-end="url(#${id}-a)"/>`;
  s += svgTxt(rx + 60, 228, 'same frame, p turned by −θ', 'el', 'middle');
  s += svgTxt(rx + 60, 24, 'Frame fixed, vector turns', 'nl');
  $(id).innerHTML = s;
}

/* Rotation from the vehicle frame to the body frame (rows are body axes in NED). */
function Rvb(phi, theta, psi) {
  const [cf, sf, ct, st, cp, sp] = [Math.cos(phi), Math.sin(phi), Math.cos(theta), Math.sin(theta), Math.cos(psi), Math.sin(psi)];
  return [
    [ct * cp, ct * sp, -st],
    [sf * st * cp - cf * sp, sf * st * sp + cf * cp, sf * ct],
    [cf * st * cp + sf * sp, cf * st * sp - sf * cp, cf * ct],
  ];
}

/* Figure 3: Euler-angle attitude explorer */
{
  const id = 'c2-attitude';
  const svg = $(id);
  const log = $('c2-attitude-log');
  const inputs = { psi: $('c2-psi'), theta: $('c2-theta'), phi: $('c2-phi') };
  const presets = { level: [0, 0, 0], turn: [60, 5, 35], lock: [40, 88, 30] };
  const presetButtons = document.querySelectorAll('[data-a]');
  const az = 35 * D2R;
  const el = 24 * D2R;
  const S = 54;
  const cx = 230;
  const cy = 170;
  // NED point -> screen, with a far value for painter's sorting.
  const proj = ([n, e, d]) => {
    const x = e;
    const y = n;
    const z = -d;
    const u = x * Math.cos(az) - y * Math.sin(az);
    const depth = x * Math.sin(az) + y * Math.cos(az);
    const v = z * Math.cos(el) + depth * Math.sin(el);
    return { x: cx + S * u, y: cy - S * v, far: depth * Math.cos(el) - z * Math.sin(el) };
  };
  const model = [
    { cls: 'body', pts: [[1.8, 0, 0], [1.2, 0, -0.2], [-1.6, 0, -0.12], [-1.6, 0, 0.08], [1.2, 0, 0.2]] },
    { cls: 'body', pts: [[1.8, 0, 0], [1.2, -0.16, 0], [-1.6, -0.08, 0], [-1.6, 0.08, 0], [1.2, 0.16, 0]] },
    { cls: 'body', pts: [[0.45, -2.3, 0], [0.45, 0, 0], [-0.25, 0, 0], [-0.25, -2.3, 0]] },
    { cls: 'body', pts: [[0.45, 0, 0], [0.45, 2.0, 0], [-0.25, 2.0, 0], [-0.25, 0, 0]] },
    { cls: 'body h', pts: [[0.45, 2.0, 0], [0.45, 2.3, 0], [-0.25, 2.3, 0], [-0.25, 2.0, 0]] },
    { cls: 'body', pts: [[-1.2, -0.9, 0], [-1.2, 0.9, 0], [-1.6, 0.9, 0], [-1.6, -0.9, 0]] },
    { cls: 'body', pts: [[-1.15, 0, 0], [-1.6, 0, 0], [-1.65, 0, -0.75], [-1.4, 0, -0.75]] },
  ];

  function draw() {
    const psi = Number(inputs.psi.value);
    const theta = Number(inputs.theta.value);
    const phi = Number(inputs.phi.value);
    $('c2-psi-out').textContent = `${psi}°`;
    $('c2-theta-out').textContent = `${theta}°`;
    $('c2-phi-out').textContent = `${phi}°`;
    const R = Rvb(phi * D2R, theta * D2R, psi * D2R);
    // body -> vehicle: transpose
    const toV = ([x, y, z]) => [0, 1, 2].map((k) => R[0][k] * x + R[1][k] * y + R[2][k] * z);
    let s = arrowDefs(id);
    // World axes
    const world = [[[2.8, 0, 0], 'N'], [[0, 2.8, 0], 'E'], [[0, 0, 2.2], 'D']];
    for (const [end, name] of world) {
      const a = proj(end.map((v) => -v * (name === 'D' ? 0 : 1)));
      const b = proj(end);
      s += `<line class="ln m d" x1="${a.x.toFixed(1)}" y1="${a.y.toFixed(1)}" x2="${b.x.toFixed(1)}" y2="${b.y.toFixed(1)}"/>`;
      s += svgTxt(b.x + 8, b.y + 4, name, 'el m', 'start');
    }
    // Aircraft polygons, far first
    const polys = model.map((part) => {
      const pts = part.pts.map((p) => proj(toV(p)));
      return { cls: part.cls, pts, far: pts.reduce((sum, p) => sum + p.far, 0) / pts.length };
    }).sort((a, b) => b.far - a.far);
    for (const p of polys) s += `<path class="${p.cls}" d="M${p.pts.map((q) => `${q.x.toFixed(1)},${q.y.toFixed(1)}`).join('L')}Z"/>`;
    // Body axes
    const o = proj([0, 0, 0]);
    const axes = [[[2.7, 0, 0], 'iᵇ nose'], [[0, 2.9, 0], 'jᵇ right wing'], [[0, 0, 1.6], 'kᵇ belly']];
    for (const [end, name] of axes) {
      const b = proj(toV(end));
      s += arrow(id, o.x, o.y, b.x, b.y, 'r');
      const dx = b.x - o.x;
      s += svgTxt(b.x + (dx >= 0 ? 8 : -8), b.y + (b.y > o.y ? 14 : -6), name, 'el r', dx >= 0 ? 'start' : 'end');
    }
    // Matrix readout
    const rows = ['nose', 'right wing', 'belly'];
    s += svgTxt(560, 40, 'Rᵥᵇ (rows in N, E, D)', 'nl');
    s += svgTxt(510, 66, 'N', 'tk') + svgTxt(570, 66, 'E', 'tk') + svgTxt(630, 66, 'D', 'tk');
    R.forEach((row, i) => {
      const y = 92 + i * 28;
      s += svgTxt(476, y, rows[i], 'el m', 'end');
      row.forEach((v, j) => { s += svgTxt(510 + j * 60, y, fmt(v, 3), 'el mono'); });
    });
    s += `<path class="axis" d="M482,74v86M658,74v86"/>`;
    const nearLock = Math.abs(theta) >= 80;
    if (nearLock) s += svgTxt(570, 200, 'θ near ±90°: yaw and roll', 'el r') + svgTxt(570, 216, 'turn about almost the same axis', 'el r');
    svg.innerHTML = s;
    const heading = ((psi % 360) + 360) % 360;
    log.textContent = nearLock
      ? `Pitch ${theta}°: the nose points almost straight ${theta > 0 ? 'up' : 'down'}. Changing ψ or φ now produces nearly the same body orientation, so the heading is ill-defined. This is gimbal lock.`
      : `Nose heading ${heading}° from north, pitched ${theta}°, banked ${phi}° ${phi >= 0 ? 'right' : 'left'} wing down. The nose direction in north-east-down components is the first row of Rᵥᵇ: (${R[0].map((v) => fmt(v, 2)).join(', ')}).`;
    pressGroup(presetButtons, Object.keys(presets).find((key) => presets[key].join() === [psi, theta, phi].join()) ?? '', 'a');
  }
  for (const input of Object.values(inputs)) input.addEventListener('input', draw);
  presetButtons.forEach((button) => button.addEventListener('click', () => {
    const [psi, theta, phi] = presets[button.dataset.a];
    inputs.psi.value = psi;
    inputs.theta.value = theta;
    inputs.phi.value = phi;
    draw();
  }));
  draw();
}

/* Figure 4: angle of attack and sideslip */
{
  const id = 'c2-alphabeta';
  let s = arrowDefs(id);
  const P = (cx, cy, ang, len) => [cx + len * Math.cos(ang * D2R), cy - len * Math.sin(ang * D2R)];
  const arc = (cx, cy, a1, a2, r) => {
    const [x1, y1] = P(cx, cy, a1, r);
    const [x2, y2] = P(cx, cy, a2, r);
    return `<path class="vec m" d="M${x1.toFixed(1)},${y1.toFixed(1)}A${r},${r} 0 0 ${a2 > a1 ? 0 : 1} ${x2.toFixed(1)},${y2.toFixed(1)}"/>`;
  };
  // Side view
  const [sx, sy] = [170, 150];
  const theta = 16;
  const gammaA = 6;
  s += `<line class="ln m d" x1="30" x2="330" y1="${sy}" y2="${sy}"/>` + svgTxt(32, sy - 8, 'horizon', 'el m', 'start');
  s += `<g transform="translate(${sx},${sy}) rotate(${-theta})"><path class="body" d="M-110,0 Q-100,-12 -70,-12 L70,-10 Q105,-6 112,0 Q105,6 70,9 L-70,12 Q-100,12 -110,0Z"/><path class="body" d="M-104,-10 L-112,-46 L-92,-46 L-78,-10Z"/><ellipse class="body g" cx="6" cy="0" rx="34" ry="5"/></g>`;
  const [bx, by] = P(sx, sy, theta, 150);
  s += arrow(id, sx, sy, bx, by) + svgTxt(bx + 6, by, 'iᵇ', 'el', 'start');
  const [vx, vy] = P(sx, sy, gammaA, 150);
  s += arrow(id, sx, sy, vx, vy, 'b') + svgTxt(vx + 6, vy + 8, 'Vₐ', 'el b', 'start');
  s += arc(sx, sy, gammaA, theta, 118) + svgTxt(sx + 126, sy - 28, 'α', 'nl r', 'start');
  s += arc(sx, sy, 0, gammaA, 86) + svgTxt(sx + 94, sy - 2, 'γₐ', 'el', 'start');
  s += arc(sx, sy, 0, theta, 60) + svgTxt(sx + 50, sy - 22, 'θ', 'el', 'start');
  s += svgTxt(170, 236, 'Side view: γₐ = θ − α', 'nl');
  // Top view
  const [tx, ty] = [500, 140];
  s += `<g transform="translate(${tx},${ty})"><path class="body" d="M-100,0 Q-92,-10 -64,-10 L70,-9 Q100,-6 108,0 Q100,6 70,9 L-64,10 Q-92,10 -100,0Z"/><path class="body" d="M-6,-9 L-18,-96 L14,-96 L26,-9ZM-6,9 L-18,96 L14,96 L26,9Z"/><path class="body" d="M-84,-8 L-96,-38 L-78,-38 L-66,-8ZM-84,8 L-96,38 L-78,38 L-66,8Z"/></g>`;
  const [nx, ny] = P(tx, ty, 0, 160);
  s += arrow(id, tx, ty, nx, ny) + svgTxt(nx - 6, ny - 10, 'iᵇ nose', 'el', 'end');
  const [wx, wy] = P(tx, ty, -14, 160);
  s += arrow(id, tx, ty, wx, wy, 'b') + svgTxt(wx - 4, wy + 18, 'Vₐ', 'el b', 'end');
  s += arc(tx, ty, 0, -14, 130) + svgTxt(tx + 136, ty + 16, 'β', 'nl r', 'start');
  s += svgTxt(tx - 20, 116 + 110, 'right wing', 'el m', 'middle');
  s += svgTxt(500, 256, 'Top view: sideslip β', 'nl');
  $(id).innerHTML = s;
}

/* Figure 5: wind triangle */
{
  const id = 'c2-tri';
  const svg = $(id);
  const log = $('c2-triangle-log');
  const ids = ['va', 'vw', 'wdir', 'chi'];
  const input = Object.fromEntries(ids.map((k) => [k, $(`c2-${k}`)]));
  const presets = { cross: [13, 5, 90, 0], head: [13, 5, 180, 0], strong: [10, 12, 90, 0] };
  const presetButtons = document.querySelectorAll('[data-w]');

  function solve(Va, Vw, wdir, chi) {
    const wn = Vw * Math.cos(wdir);
    const we = Vw * Math.sin(wdir);
    const along = wn * Math.cos(chi) + we * Math.sin(chi);
    const cross = -wn * Math.sin(chi) + we * Math.cos(chi);
    const disc = along * along - Vw * Vw + Va * Va;
    if (Math.abs(cross) > Va || disc < 0) return { ok: false, wn, we, cross };
    const Vg = along + Math.sqrt(disc);
    if (Vg <= 0) return { ok: false, wn, we, cross, backwards: true };
    const psi = chi - Math.asin(cross / Va);
    return { ok: true, wn, we, Vg, psi, cross };
  }

  function draw() {
    const Va = Number(input.va.value);
    const Vw = Number(input.vw.value);
    const wdirDeg = Number(input.wdir.value);
    const chiDeg = Number(input.chi.value);
    $('c2-va-out').textContent = `${fmt(Va, 1)} m/s`;
    $('c2-vw-out').textContent = `${fmt(Vw, 1)} m/s`;
    $('c2-wdir-out').textContent = `${wdirDeg}°`;
    $('c2-chi-out').textContent = `${chiDeg}°`;
    const r = solve(Va, Vw, wdirDeg * D2R, chiDeg * D2R);
    // NED (n, e) -> screen: north up, east right.
    const pts = [[0, 0]];
    let psi = chiDeg * D2R;
    if (r.ok) {
      psi = r.psi;
      pts.push([r.Vg * Math.cos(chiDeg * D2R), r.Vg * Math.sin(chiDeg * D2R)]);
      pts.push([Va * Math.cos(psi), Va * Math.sin(psi)]);
    } else {
      pts.push([Va * Math.cos(chiDeg * D2R), Va * Math.sin(chiDeg * D2R)]);
      pts.push([Va * Math.cos(chiDeg * D2R) + r.wn, Va * Math.sin(chiDeg * D2R) + r.we]);
    }
    const ns = pts.map((p) => p[0]);
    const es = pts.map((p) => p[1]);
    const span = Math.max(Math.max(...es) - Math.min(...es), (Math.max(...ns) - Math.min(...ns)) * 1.5, 1);
    const k = Math.min(380 / span, 240 / Math.max(Math.max(...ns) - Math.min(...ns), 1), 16);
    const midE = (Math.max(...es) + Math.min(...es)) / 2;
    const midN = (Math.max(...ns) + Math.min(...ns)) / 2;
    const X = (e) => 240 + (e - midE) * k;
    const Y = (n) => 165 - (n - midN) * k;
    let s = arrowDefs(id);
    const o = [X(0), Y(0)];
    // Desired ground track
    const cdir = [Math.cos(chiDeg * D2R), Math.sin(chiDeg * D2R)];
    s += `<line class="ln m d" x1="${X(-cdir[1] * 60)}" y1="${Y(-cdir[0] * 60)}" x2="${X(cdir[1] * 60)}" y2="${Y(cdir[0] * 60)}" clip-path="url(#${id}-clip)"/>`;
    s += `<clipPath id="${id}-clip"><rect x="10" y="10" width="450" height="300"/></clipPath>`;
    if (r.ok) {
      const g = [X(r.Vg * cdir[1]), Y(r.Vg * cdir[0])];
      const a = [X(Va * Math.sin(psi)), Y(Va * Math.cos(psi))];
      s += arrow(id, o[0], o[1], a[0], a[1], 'b') + svgTxt((o[0] + a[0]) / 2 - 10, (o[1] + a[1]) / 2, 'Vₐ', 'nl b', 'end');
      if (Vw > 0) s += arrow(id, a[0], a[1], g[0], g[1]) + svgTxt((a[0] + g[0]) / 2, (a[1] + g[1]) / 2 - 10, 'Vw', 'nl');
      s += arrow(id, o[0], o[1], g[0], g[1], 'r') + svgTxt((o[0] + g[0]) / 2 + 12, (o[1] + g[1]) / 2 + 4, 'Vg', 'nl r', 'start');
      s += craft(o[0], o[1], psi - Math.PI / 2, 15, 'craft h');
    } else {
      const a = [X(pts[1][1]), Y(pts[1][0])];
      const w = [X(pts[2][1]), Y(pts[2][0])];
      s += arrow(id, o[0], o[1], a[0], a[1], 'b') + arrow(id, a[0], a[1], w[0], w[1]);
      s += svgTxt(240, 300, 'No heading reaches the desired course', 'el r');
    }
    // North arrow
    s += arrow(id, 620, 90, 620, 40) + svgTxt(620, 30, 'N', 'nl');
    s += arrow(id, 620, 90, 660, 90) + svgTxt(668, 94, 'E', 'el', 'start');
    svg.innerHTML = s;
    log.innerHTML = '';
    const b = document.createElement('b');
    if (r.ok) {
      const crab = wrap(chiDeg * D2R - psi) * R2D;
      b.textContent = `Heading ψ = ${fmt(((psi * R2D) % 360 + 360) % 360, 1)}°, ground speed Vg = ${fmt(r.Vg, 1)} m/s.`;
      log.append(b, ` Crab angle χ − ψ = ${fmt(crab, 1)}°. Crosswind component ${fmt(r.cross, 1)} m/s, ${fmt(Math.abs(r.cross) / Va * 100, 0)}% of airspeed.`);
    } else {
      b.textContent = 'Infeasible.';
      log.append(b, r.backwards
        ? ' The headwind exceeds the airspeed, so the aircraft drifts backwards along the course.'
        : ` The crosswind component (${fmt(Math.abs(r.cross), 1)} m/s) exceeds the airspeed, so no heading can hold this course.`);
    }
    pressGroup(presetButtons, Object.keys(presets).find((key) => presets[key].join() === [Va, Vw, wdirDeg, chiDeg].join()) ?? '', 'w');
  }
  for (const k of ids) input[k].addEventListener('input', draw);
  presetButtons.forEach((button) => button.addEventListener('click', () => {
    presets[button.dataset.w].forEach((v, i) => { input[ids[i]].value = v; });
    draw();
  }));
  draw();
}
