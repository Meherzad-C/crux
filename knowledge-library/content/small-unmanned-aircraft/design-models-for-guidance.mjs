import { $, D2R, R2D, arrow, arrowDefs, craft, drawDiagram, fmt, frame, line, pressGroup, svgTxt } from '../figures.js';

/* Figure 1: the closed loop and its design model */
drawDiagram('c9-hierarchy', {
  w: 680, h: 250,
  groups: [
    { x: 118, y: 14, w: 300, h: 222, label: 'Full closed loop (Chapters 3–8)' },
    { x: 452, y: 14, w: 214, h: 222, label: 'Design model (Chapter 9)' },
  ],
  nodes: [
    { id: 'cmd', x: 54, y: 125, w: 84, h: 52, label: 'Vₐ, h, χ\ncommands', kind: 'ext' },
    { id: 'ap', x: 196, y: 80, w: 110, h: 40, label: 'Autopilot' },
    { id: 'ac', x: 340, y: 80, w: 110, h: 40, label: '6-DOF aircraft' },
    { id: 'se', x: 340, y: 190, w: 110, h: 40, label: 'Sensors' },
    { id: 'es', x: 196, y: 190, w: 110, h: 40, label: 'Estimator' },
    { id: 'resp', x: 559, y: 80, w: 170, h: 40, label: '1st/2nd-order loops' },
    { id: 'kin', x: 559, y: 190, w: 170, h: 40, label: 'Kinematics + wind' },
  ],
  edges: [
    { from: 'cmd', fs: 'r', to: 'ap', ts: 'l' },
    { from: 'ap', fs: 'r', to: 'ac', ts: 'l', label: 'δ' },
    { from: 'ac', fs: 'b', to: 'se', ts: 't' },
    { from: 'se', fs: 'l', to: 'es', ts: 'r' },
    { from: 'es', fs: 't', to: 'ap', ts: 'b', label: 'x̂', ls: 'r' },
    { from: 'resp', fs: 'b', to: 'kin', ts: 't', label: 'Vₐ, h, χ', ls: 'r', r: true },
  ],
  notes: [
    { x: 435, y: 130, text: '≈', r: true },
  ],
});

/* Figure 2: forces in a pull-up */
{
  const id = 'c9-pullup';
  let s = arrowDefs(id);
  const [cx, cy, R] = [250, 420, 330];
  // Climbing arc
  const arcPts = [];
  for (let a = -40; a <= 10; a += 1) arcPts.push([cx + R * Math.sin(a * D2R), cy - R * Math.cos(a * D2R)]);
  s += `<path class="ln m d" d="M${arcPts.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join('L')}"/>`;
  const gamma = 25;
  const a = -gamma;
  const P = [cx + R * Math.sin(a * D2R), cy - R * Math.cos(a * D2R)];
  // tangent direction (direction of travel, to the right and up)
  const tx = Math.cos(gamma * D2R);
  const ty = -Math.sin(gamma * D2R);
  // normal toward centre
  const nx = cx - P[0];
  const ny = cy - P[1];
  const nl = Math.hypot(nx, ny);
  s += `<g transform="translate(${P[0].toFixed(1)},${P[1].toFixed(1)}) rotate(${-gamma})"><path class="body" d="M-60,-4 L50,-4 Q66,0 50,4 L-60,4Z"/><path class="body" d="M-56,-4 L-62,-22 L-50,-22 L-44,-4Z"/></g>`;
  s += arrow(id, P[0], P[1], P[0] + 120 * tx, P[1] + 120 * ty, 'b') + svgTxt(P[0] + 124 * tx + 4, P[1] + 124 * ty, 'Vg', 'nl b', 'start');
  s += arrow(id, P[0], P[1], P[0] + 120 * nx / nl, P[1] + 120 * ny / nl, 'r') + svgTxt(P[0] + 120 * nx / nl - 8, P[1] + 120 * ny / nl + 18, 'L cos φ', 'nl r', 'end');
  s += arrow(id, P[0], P[1], P[0], P[1] + 110) + svgTxt(P[0] + 8, P[1] + 104, 'mg', 'nl', 'start');
  // weight component across the path
  const wc = 110 * Math.cos(gamma * D2R);
  s += `<line class="ln m d" x1="${P[0].toFixed(1)}" y1="${P[1].toFixed(1)}" x2="${(P[0] - wc * nx / nl).toFixed(1)}" y2="${(P[1] - wc * ny / nl).toFixed(1)}"/>`;
  s += svgTxt(P[0] + 60, P[1] + 70, 'mg cos γ across the path', 'el m', 'start');
  s += `<line class="ln m" x1="${P[0]}" y1="${P[1]}" x2="${P[0] + 150}" y2="${P[1]}"/>`;
  s += `<path class="vec m" d="M${P[0] + 70},${P[1]}A70,70 0 0 0 ${(P[0] + 70 * tx).toFixed(1)},${(P[1] + 70 * ty).toFixed(1)}"/>` + svgTxt(P[0] + 78, P[1] - 10, 'γ', 'nl', 'start');
  s += svgTxt(560, 50, 'L cos φ − mg cos γ', 'nl') + svgTxt(560, 72, '= m Vg γ̇', 'nl r');
  s += svgTxt(560, 100, 'centripetal force bends', 'el m') + svgTxt(560, 116, 'the path upward', 'el m');
  $(id).innerHTML = s;
}

/* Figure 3: course-commanded kinematic guidance model */
{
  const id = 'c9-simfig';
  const Va = 13;
  let chic = 90;
  const buttons = document.querySelectorAll('[data-cc]');
  function draw() {
    const wn = Number($('c9-wn').value);
    const z = Number($('c9-z').value);
    const we = Number($('c9-w').value);
    $('c9-wn-out').textContent = `${fmt(wn, 2)} rad/s`;
    $('c9-z-out').textContent = fmt(z, 2);
    $('c9-w-out').textContent = `${fmt(we, 1)} m/s`;
    const bChi = wn * wn;
    const bChiDot = 2 * z * wn;
    let chi = 0;
    let chiDot = 0;
    let pn = 0;
    let pe = 0;
    const dt = 0.01;
    const track = [];
    const marks = [];
    const chiS = [];
    const psiS = [];
    let ok = true;
    for (let k = 0; k <= 4000; k += 1) {
      const t = k * dt;
      const cmd = t < 5 ? 0 : chic * D2R;
      const cross = (we * Math.cos(chi)) / Va;
      if (Math.abs(cross) > 1) { ok = false; break; }
      const psi = chi - Math.asin(cross);
      if (k % 10 === 0) {
        track.push([pe, pn]);
        chiS.push([t, chi * R2D]);
        psiS.push([t, psi * R2D]);
      }
      if (k % 500 === 0) marks.push([pe, pn, psi]);
      const chiDDot = bChiDot * (0 - chiDot) + bChi * (cmd - chi);
      chiDot += dt * chiDDot;
      chi += dt * chiDot;
      pn += dt * Va * Math.cos(psi);
      pe += dt * (Va * Math.sin(psi) + we);
    }
    // Top view, fit
    const es = track.map((p) => p[0]);
    const ns = track.map((p) => p[1]);
    const span = Math.max(Math.max(...es) - Math.min(...es), Math.max(...ns) - Math.min(...ns), 50);
    const k = 250 / span;
    const me = (Math.max(...es) + Math.min(...es)) / 2;
    const mn = (Math.max(...ns) + Math.min(...ns)) / 2;
    const X = (e) => 160 + (e - me) * k;
    const Y = (n) => 150 - (n - mn) * k;
    let s = arrowDefs(id);
    s += `<path class="ln r" d="M${track.map(([e, n]) => `${X(e).toFixed(1)},${Y(n).toFixed(1)}`).join('L')}"/>`;
    for (const [e, n, psi] of marks) s += craft(X(e), Y(n), psi - Math.PI / 2, 9);
    if (we > 0) s += arrow(id, 30, 280, 30 + 6 * we, 280, 'b') + svgTxt(36 + 6 * we, 284, 'wind', 'el b', 'start');
    s += arrow(id, 300, 60, 300, 30) + svgTxt(300, 22, 'N', 'el');
    s += svgTxt(160, 296, `${fmt(span, 0)} m across`, 'tk');
    const f = frame({ id, x: 400, y: 20, w: 260, h: 210, xr: [0, 40], yr: [-30, 270], xt: [0, 10, 20, 30, 40], yt: [0, 90, 180, 270], fx: (v) => `${v} s`, fy: (v) => `${v}°`, xl: 'time', yl: 'angle', yo: 40 });
    s += f.svg + `<line class="ln m d" x1="400" x2="660" y1="${f.sy(chic).toFixed(1)}" y2="${f.sy(chic).toFixed(1)}"/>`;
    s += line(f, psiS, 'd') + line(f, chiS, 'r');
    s += svgTxt(656, f.sy(chic) - 6, 'χᶜ', 'el m', 'end');
    $(id).innerHTML = s;
    const peak = Math.max(...chiS.map(([, v]) => v));
    const crabRaw = chiS.at(-1)[1] - psiS.at(-1)[1];
    const crabEnd = Math.abs(crabRaw) < 0.05 ? 0 : crabRaw;
    $('c9-simfig-log').textContent = ok
      ? `bχ = ${fmt(bChi, 2)}, bχ̇ = ${fmt(bChiDot, 2)}. Course peaks at ${fmt(peak, 1)}° (${fmt(Math.max(0, peak - chic), 1)}° overshoot). Final crab angle χ − ψ = ${fmt(crabEnd, 1)}°.`
      : 'The crosswind exceeds the airspeed, so no heading can hold the course.';
    pressGroup(buttons, chic, 'cc');
  }
  for (const k of ['wn', 'z', 'w']) $(`c9-${k}`).addEventListener('input', draw);
  buttons.forEach((b) => b.addEventListener('click', () => { chic = Number(b.dataset.cc); draw(); }));
  draw();
}
