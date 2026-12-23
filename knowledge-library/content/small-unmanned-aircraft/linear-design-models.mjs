import { $, D2R, R2D, arrow, arrowDefs, drawDiagram, fmt, frame, line, pressGroup, rk4, svgTxt } from '../figures.js';

const A = { m: 13.5, Jx: 0.8244, Jy: 1.135, Jz: 1.759, Jxz: 0.1204, S: 0.55, b: 2.8956, c: 0.18994, rho: 1.2682, Clp: -0.26, Cnp: 0.022, Clda: 0.08, Cnda: 0.06, Cmq: -3.6, Cma: -0.38, Cmde: -0.5, CYb: -0.98, CYdr: -0.17 };

/* Figure 1: transfer-function chains */
{
  drawDiagram('c5-chains', {
    w: 680, h: 300,
    nodes: [
      { id: 'da', x: 46, y: 64, w: 56, h: 36, label: 'δa', kind: 'ext' },
      { id: 'roll', x: 240, y: 64, w: 200, h: 42, label: 'aφ2 / s(s + aφ1)' },
      { id: 'course', x: 480, y: 64, w: 130, h: 42, label: '(g/Vg) / s' },
      { id: 'de', x: 46, y: 164, w: 56, h: 36, label: 'δe', kind: 'ext' },
      { id: 'pitch', x: 240, y: 164, w: 200, h: 42, label: 'aθ3 / (s² + aθ1 s + aθ2)' },
      { id: 'alt', x: 480, y: 164, w: 130, h: 42, label: 'Va / s' },
      { id: 'dt', x: 46, y: 254, w: 56, h: 36, label: 'δt', kind: 'ext' },
      { id: 'speed', x: 480, y: 254, w: 130, h: 42, label: '1 / (s + aV1)' },
    ],
    edges: [
      { from: 'da', fs: 'r', to: 'roll', ts: 'l' },
      { from: 'roll', fs: 'r', to: 'course', ts: 'l', label: 'φ' },
      { from: 'de', fs: 'r', to: 'pitch', ts: 'l' },
      { from: 'pitch', fs: 'r', to: 'alt', ts: 'l', label: 'θ' },
      { from: 'dt', fs: 'r', to: 'speed', ts: 'l', label: 'aV2 δt', r: true },
    ],
    notes: [
      { x: 590, y: 68, text: 'χ course', a: 'start' },
      { x: 590, y: 168, text: 'h altitude', a: 'start' },
      { x: 590, y: 258, text: 'V̄a airspeed', a: 'start' },
      { x: 18, y: 24, text: 'Lateral', a: 'start', r: true },
      { x: 18, y: 124, text: 'Longitudinal', a: 'start', r: true },
    ],
  });
  const svg = $('c5-chains');
  const id = 'c5-chains';
  let s = `<path class="e" d="M545,64H584" marker-end="url(#${id}-arrow-ink)"/><path class="e" d="M545,164H584" marker-end="url(#${id}-arrow-ink)"/><path class="e" d="M545,254H584" marker-end="url(#${id}-arrow-ink)"/>`;
  // Pitch feeds airspeed
  s += `<path class="e r" d="M370,164V230H415" marker-end="url(#${id}-arrow-accent)"/>`;
  s += svgTxt(380, 222, '−aV3 θ', 'el r', 'start');
  // Disturbances
  for (const [x, y, t] of [[240, 64, 'dφ2'], [480, 64, 'dχ'], [240, 164, 'dθ2'], [480, 164, 'dh'], [480, 254, 'dV']]) {
    s += `<path class="ge d" d="M${x + 40},${y - 50}V${y - 23}" marker-end="url(#${id}-arrow-ink)"/>`;
    s += svgTxt(x + 48, y - 38, t, 'el m', 'start');
  }
  svg.insertAdjacentHTML('beforeend', s);
}

/* Figure 2: coordinated turn */
{
  const id = 'c5-turnfig';
  const presets = { project: [10, 11.5], aero: [25, 30] };
  const buttons = document.querySelectorAll('[data-t]');
  function draw() {
    const Va = Number($('c5-va').value);
    const phiD = Number($('c5-phi').value);
    $('c5-va-out').textContent = `${Va} m/s`;
    $('c5-phi-out').textContent = `${phiD}°`;
    const g = 9.81;
    const phi = phiD * D2R;
    const R = Va * Va / (g * Math.tan(phi));
    const rate = g * Math.tan(phi) / Va;
    let s = arrowDefs(id);
    // Rear view
    const [cx, cy] = [170, 160];
    s += `<g transform="translate(${cx},${cy}) rotate(${phiD})"><path class="body" d="M-130,-3 L130,-3 L130,3 L-130,3Z"/><circle class="body" cx="0" cy="0" r="14"/><path class="body" d="M-4,-14 L-2,-44 L4,-44 L4,-14Z"/></g>`;
    const L = 110;
    const lx = cx + L * Math.sin(phi);
    const ly = cy - L * Math.cos(phi);
    s += arrow(id, cx, cy, lx, ly, 'r') + svgTxt(lx + 6, ly - 4, 'lift', 'nl r', 'start');
    s += `<line class="ln m d" x1="${cx}" y1="${cy}" x2="${cx}" y2="${ly.toFixed(1)}"/><line class="ln m d" x1="${cx}" y1="${ly.toFixed(1)}" x2="${lx.toFixed(1)}" y2="${ly.toFixed(1)}"/>`;
    s += svgTxt(cx - 8, cy - 70, 'L cos φ', 'el m', 'end') + svgTxt((cx + lx) / 2, ly + 18, 'L sin φ', 'el m', 'start');
    s += arrow(id, cx, cy + 14, cx, cy + 110 * Math.cos(phi) + 14) + svgTxt(cx + 8, cy + 100, 'weight', 'el', 'start');
    s += arrow(id, lx + 20, ly + 30, lx + 70, ly + 30, 'b') + svgTxt(lx + 74, ly + 34, 'to centre', 'el b', 'start');
    s += svgTxt(cx, 288, 'Rear view', 'nl');
    // Top view
    const [ox, oy] = [520, 150];
    const k = Math.min(1.1, 115 / R);
    const r = R * k;
    s += `<circle cx="${ox}" cy="${oy}" r="${r.toFixed(1)}" fill="none" stroke="var(--red)" stroke-width="2"/>`;
    s += `<line class="ln m" x1="${ox}" y1="${oy}" x2="${(ox + r).toFixed(1)}" y2="${oy}"/>` + svgTxt(ox + r / 2, oy - 8, `R = ${fmt(R, 0)} m`, 'el');
    s += `<circle class="dot k" cx="${ox}" cy="${oy}" r="3"/>`;
    const bar = 100 * k;
    s += `<line class="axis" x1="${ox - bar / 2}" x2="${ox + bar / 2}" y1="282" y2="282"/>` + svgTxt(ox, 276, '100 m', 'tk');
    $(id).innerHTML = s;
    $('c5-turnfig-log').textContent = `Turn rate ${fmt(rate * R2D, 1)}°/s (a full circle every ${fmt(2 * Math.PI / rate, 0)} s), radius ${fmt(R, 1)} m, load factor ${fmt(1 / Math.cos(phi), 2)}: the wing must make ${fmt((1 / Math.cos(phi) - 1) * 100, 0)}% more lift than in level flight.`;
    pressGroup(buttons, Object.keys(presets).find((key) => presets[key].join() === [Va, phiD].join()) ?? '', 't');
  }
  $('c5-va').addEventListener('input', draw);
  $('c5-phi').addEventListener('input', draw);
  buttons.forEach((b) => b.addEventListener('click', () => { [$('c5-va').value, $('c5-phi').value] = presets[b.dataset.t]; draw(); }));
  draw();
}

/* Figure 4: Aerosonde design-model coefficients and open-loop responses */
{
  const id = 'c5-coeffs';
  const G = A.Jx * A.Jz - A.Jxz ** 2;
  const G3 = A.Jz / G;
  const G4 = A.Jxz / G;
  const Cpp = G3 * A.Clp + G4 * A.Cnp;
  const Cpda = G3 * A.Clda + G4 * A.Cnda;
  function draw() {
    const Va = Number($('c5-v').value);
    $('c5-v-out').textContent = `${Va} m/s`;
    const aphi1 = -0.25 * A.rho * Va * A.S * A.b * A.b * Cpp;
    const aphi2 = 0.5 * A.rho * Va * Va * A.S * A.b * Cpda;
    const k = A.rho * Va * Va * A.c * A.S / (2 * A.Jy);
    const at1 = -k * A.Cmq * A.c / (2 * Va);
    const at2 = -k * A.Cma;
    const at3 = k * A.Cmde;
    const ab1 = -A.rho * Va * A.S / (2 * A.m) * A.CYb;
    const ab2 = A.rho * Va * A.S / (2 * A.m) * A.CYdr;
    const wn = Math.sqrt(at2);
    const zeta = at1 / (2 * wn);
    const du = 1 * D2R;
    // Roll rate after an aileron step
    const pSeries = [];
    for (let t = 0; t <= 1.0001; t += 0.01) pSeries.push([t, aphi2 / aphi1 * (1 - Math.exp(-aphi1 * t)) * du * R2D]);
    // Pitch after an elevator step
    const thSeries = [];
    let x = [0, 0];
    const f = ([th, thd]) => [thd, -at1 * thd - at2 * th + at3 * du];
    for (let t = 0; t <= 10.0001; t += 0.01) {
      thSeries.push([t, x[0] * R2D]);
      x = rk4(f, x, 0.01);
    }
    const pMax = Math.ceil(aphi2 / aphi1 * R2D * du + 1);
    const fl = frame({ id: `${id}-l`, x: 60, y: 20, w: 230, h: 200, xr: [0, 1], yr: [0, pMax], xt: [0, 0.25, 0.5, 0.75, 1], yt: [0, pMax / 2, pMax], fx: (v) => `${v} s`, fy: (v) => fmt(v, 1), xl: 'time', yl: 'roll rate p (°/s)', yo: 40 });
    let s = fl.svg + line(fl, pSeries, 'b');
    s += `<line class="ln m d" x1="${fl.sx(1 / aphi1).toFixed(1)}" x2="${fl.sx(1 / aphi1).toFixed(1)}" y1="20" y2="220"/>` + svgTxt(fl.sx(1 / aphi1) + 5, 36, `τ = ${fmt(1 / aphi1, 2)} s`, 'el m', 'start');
    const ymin = -3;
    const fr = frame({ id: `${id}-r`, x: 390, y: 20, w: 270, h: 200, xr: [0, 10], yr: [ymin, 0.5], xt: [0, 2, 4, 6, 8, 10], yt: [-3, -2, -1, 0], fx: (v) => `${v} s`, xl: 'time', yl: 'pitch θ (°)', yo: 34 });
    s += fr.svg + line(fr, thSeries.map(([t, v]) => [t, Math.max(ymin - 1, v)]), 'r');
    const ss = at3 / at2 * du * R2D;
    s += `<line class="ln m d" x1="390" x2="660" y1="${fr.sy(ss).toFixed(1)}" y2="${fr.sy(ss).toFixed(1)}"/>` + svgTxt(656, fr.sy(ss) - 6, `steady ${fmt(ss, 2)}°`, 'el m', 'end');
    $(id).innerHTML = s;
    $('c5-coeffs-log').textContent = `At ${Va} m/s: aφ1 = ${fmt(aphi1, 2)}, aφ2 = ${fmt(aphi2, 2)}; aθ1 = ${fmt(at1, 3)}, aθ2 = ${fmt(at2, 2)}, aθ3 = ${fmt(at3, 2)}; aβ1 = ${fmt(ab1, 3)}, aβ2 = ${fmt(ab2, 3)}. Pitch model: ωn = ${fmt(wn, 2)} rad/s, ζ = ${fmt(zeta, 3)}.`;
  }
  $('c5-v').addEventListener('input', draw);
  draw();
}

/* Figure 5: modes on the s-plane (schematic) */
{
  const id = 'c5-modesfig';
  let s = arrowDefs(id);
  const [ox, oy] = [520, 140];
  s += `<line class="axis" x1="30" x2="650" y1="${oy}" y2="${oy}"/><line class="axis" x1="${ox}" x2="${ox}" y1="16" y2="264"/>`;
  s += svgTxt(656, oy + 4, 'Re', 'el m', 'start') + svgTxt(ox + 6, 24, 'Im', 'el m', 'start');
  s += `<rect x="30" y="16" width="${ox - 30}" height="248" fill="var(--blue-soft)" opacity="0.35"/>`;
  s += svgTxt(150, 256, 'stable (left half-plane)', 'el b');
  const X = (v) => `<g><line class="ln r" x1="${v[0] - 6}" y1="${v[1] - 6}" x2="${v[0] + 6}" y2="${v[1] + 6}"/><line class="ln r" x1="${v[0] - 6}" y1="${v[1] + 6}" x2="${v[0] + 6}" y2="${v[1] - 6}"/></g>`;
  const poles = [
    [[80, oy], 'roll', 0, 22],
    [[300, oy - 70], 'short period', 0, -14], [[300, oy + 70], '', 0, 0],
    [[455, oy - 95], 'Dutch roll', 0, -14], [[455, oy + 95], '', 0, 0],
    [[500, oy - 28], 'phugoid', -10, -6], [[500, oy + 28], '', 0, 0],
    [[545, oy], 'spiral', 0, 22],
  ];
  for (const [p, label, dx, dy] of poles) {
    s += X(p);
    if (label) s += svgTxt(p[0] + dx, p[1] + dy, label, 'el', dx < 0 ? 'end' : 'middle');
  }
  s += svgTxt(600, oy + 40, 'unstable', 'el r', 'middle');
  $(id).innerHTML = s;
}
