import { $, D2R, R2D, arrow, arrowDefs, craft, draggable, fmt, frame, line, pressGroup, samples, svgTxt } from '../figures.js';

const unwrap = (a, b) => a - 2 * Math.PI * Math.round((a - b) / (2 * Math.PI));

/* Figure 1: straight-line path geometry */
{
  const id = 'c10-geom';
  let s = arrowDefs(id);
  const r = [120, 220];
  const chiq = 55 * D2R; // from north (screen up), clockwise
  const dir = [Math.sin(chiq), -Math.cos(chiq)];
  s += `<line class="ln" x1="${r[0] - 60 * dir[0]}" y1="${r[1] - 60 * dir[1]}" x2="${r[0] + 520 * dir[0]}" y2="${r[1] + 520 * dir[1]}"/>`;
  s += `<circle class="dot k" cx="${r[0]}" cy="${r[1]}" r="4"/>` + svgTxt(r[0] - 10, r[1] + 18, 'r', 'nl', 'end');
  s += arrow(id, r[0], r[1], r[0] + 70 * dir[0], r[1] + 70 * dir[1], 'b') + svgTxt(r[0] + 70 * dir[0] - 10, r[1] + 70 * dir[1] - 10, 'q', 'nl b', 'end');
  s += arrow(id, r[0], r[1], r[0], r[1] - 110) + svgTxt(r[0], r[1] - 118, 'north', 'el m');
  s += `<path class="vec m" d="M${r[0]},${r[1] - 60}A60,60 0 0 1 ${(r[0] + 60 * dir[0]).toFixed(1)},${(r[1] + 60 * dir[1]).toFixed(1)}"/>` + svgTxt(r[0] + 20, r[1] - 66, 'χq', 'el', 'start');
  const p = [390, 150];
  // projection of p onto line
  const rel = [p[0] - r[0], p[1] - r[1]];
  const along = rel[0] * dir[0] + rel[1] * dir[1];
  const foot = [r[0] + along * dir[0], r[1] + along * dir[1]];
  s += `<line class="ln r d" x1="${foot[0].toFixed(1)}" y1="${foot[1].toFixed(1)}" x2="${p[0]}" y2="${p[1]}"/>`;
  s += svgTxt((foot[0] + p[0]) / 2 + 8, (foot[1] + p[1]) / 2 + 4, 'epy (cross-track)', 'el r', 'start');
  s += `<line class="ln b d" x1="${r[0] + 6 * -dir[1]}" y1="${r[1] + 6 * dir[0]}" x2="${(foot[0] + 6 * -dir[1]).toFixed(1)}" y2="${(foot[1] + 6 * dir[0]).toFixed(1)}"/>`;
  s += svgTxt((r[0] + foot[0]) / 2 + 14, (r[1] + foot[1]) / 2 + 20, 'epx (along-track)', 'el b', 'start');
  s += craft(p[0], p[1], 10 * D2R - Math.PI / 2 + 90 * D2R, 13, 'craft h') + svgTxt(p[0] + 14, p[1] - 12, 'p', 'nl', 'start');
  s += arrow(id, p[0], p[1], p[0] + 60 * Math.sin(100 * D2R), p[1] - 60 * Math.cos(100 * D2R)) + svgTxt(p[0] + 66, p[1] + 16, 'χ', 'el', 'start');
  $(id).innerHTML = s;
}

/* Figure 2: desired altitude on an inclined line */
{
  const id = 'c10-climb';
  let s = arrowDefs(id);
  s += `<line class="axis" x1="40" x2="640" y1="200" y2="200"/>` + svgTxt(640, 216, 'horizontal distance along q', 'tk', 'end');
  const r = [90, 170];
  const slope = 0.25;
  s += `<line class="ln" x1="${r[0]}" y1="${r[1]}" x2="620" y2="${r[1] - slope * (620 - r[0])}"/>` + svgTxt(612, r[1] - slope * 530 - 10, 'path', 'el', 'end');
  s += `<circle class="dot k" cx="${r[0]}" cy="${r[1]}" r="4"/>` + svgTxt(r[0] - 8, r[1] - 8, 'r', 'nl', 'end');
  s += `<line class="ln m d" x1="${r[0]}" x2="${r[0]}" y1="${r[1]}" y2="200"/>` + svgTxt(r[0] + 6, 190, '−rd', 'el m', 'start');
  const px = 420;
  const py = 150;
  s += craft(px, py, 0, 12, 'craft h') + svgTxt(px + 16, py + 4, 'aircraft', 'el r', 'start');
  const hd = r[1] - slope * (px - r[0]);
  s += `<line class="ln r d" x1="${px}" x2="${px}" y1="${hd}" y2="200"/>`;
  s += `<circle class="dot" cx="${px}" cy="${hd}" r="4"/>` + svgTxt(px - 8, hd - 10, 'hd', 'nl r', 'end');
  s += `<line class="ln b" x1="${r[0]}" x2="${px}" y1="208" y2="208"/>` + svgTxt((r[0] + px) / 2, 226, '√(sn² + se²)', 'el b');
  s += svgTxt(260, 36, 'rise = horizontal length × (−qd)/√(qn² + qe²)', 'el m');
  $(id).innerHTML = s;
}

/* Figure 3: vector-field path following simulation */
{
  const id = 'c10-fieldfig';
  const svg = $(id);
  const Va = 13;
  const bChi = 0.5;
  const bChiDot = 1.4;
  const rho = 80;
  const lambda = 1;
  let mode = 'line';
  let start = { line: { n: -120, e: 150 }, orbit: { n: -110, e: 160 } };
  const buttons = document.querySelectorAll('[data-pt]');
  // world (e, n) metres -> screen
  const X = (e) => 205 + e;
  const Y = (n) => 165 - n;
  const toWorld = (x, y) => ({ e: x - 205, n: 165 - y });
  function desired(n, e, chi, g) {
    if (mode === 'line') {
      const chiq = unwrap(0, chi);
      const epy = e; // path along north through the origin
      return chiq - g.chiInf * (2 / Math.PI) * Math.atan(g.kPath * epy);
    }
    const d = Math.hypot(n, e);
    const vp = unwrap(Math.atan2(e, n), chi);
    return vp + lambda * (Math.PI / 2 + Math.atan(g.kOrbit * (d - rho) / rho));
  }
  function draw() {
    const chiInf = Number($('c10-chiinf').value) * D2R;
    const kLog = Number($('c10-k').value);
    const kPath = 10 ** kLog;
    const kOrbit = 10 ** (kLog + 1.7);
    const w = Number($('c10-w').value);
    const wdir = Number($('c10-wdir').value) * D2R;
    const wn = w * Math.cos(wdir);
    const we = w * Math.sin(wdir);
    $('c10-chiinf-out').textContent = `${fmt(chiInf * R2D, 0)}°`;
    $('c10-k-out').textContent = mode === 'line' ? `k_path = ${fmt(kPath, 3)} /m` : `k_orbit = ${fmt(kOrbit, 2)}`;
    $('c10-w-out').textContent = `${fmt(w, 2)} m/s`;
    $('c10-wdir-out').textContent = `${fmt(wdir * R2D, 0)}°`;
    const g = { chiInf, kPath, kOrbit };
    let s = arrowDefs(id);
    s += `<clipPath id="${id}-clip"><rect x="10" y="10" width="390" height="310"/></clipPath><g clip-path="url(#${id}-clip)">`;
    // Field arrows
    for (let x = 22; x < 400; x += 30) {
      for (let y = 22; y < 320; y += 30) {
        const { e, n } = toWorld(x, y);
        const cd = desired(n, e, 0, g);
        const dx = Math.sin(cd) * 10;
        const dy = -Math.cos(cd) * 10;
        s += `<line class="field" x1="${(x - dx).toFixed(1)}" y1="${(y - dy).toFixed(1)}" x2="${(x + dx).toFixed(1)}" y2="${(y + dy).toFixed(1)}" marker-end="url(#${id}-a)" opacity="0.45"/>`;
      }
    }
    // Path
    if (mode === 'line') s += `<line class="ln b" x1="${X(0)}" x2="${X(0)}" y1="0" y2="330"/>`;
    else s += `<circle cx="${X(0)}" cy="${Y(0)}" r="${rho}" fill="none" stroke="var(--blue)" stroke-width="2.2"/><circle class="dot b" cx="${X(0)}" cy="${Y(0)}" r="3"/>`;
    // Simulate
    let { n, e } = start[mode];
    let chi = 0;
    let chiDot = 0;
    const dt = 0.05;
    const pts = [];
    const err = [];
    let tIn = null;
    let feasible = true;
    let prevChic = null;
    for (let k = 0; k <= 1400; k += 1) {
      const t = k * dt;
      const chic = desired(n, e, chi, g);
      const cross = (-wn * Math.sin(chi) + we * Math.cos(chi)) / Va;
      if (Math.abs(cross) >= 1) { feasible = false; break; }
      const psi = chi - Math.asin(cross);
      const ev = mode === 'line' ? e : Math.hypot(n, e) - rho;
      if (k % 2 === 0) { pts.push([X(e), Y(n)]); err.push([t, ev]); }
      if (tIn === null && Math.abs(ev) < 2) tIn = t;
      if (tIn !== null && Math.abs(ev) > 4) tIn = null;
      // Feed forward the rate of the course command, as in the guidance model of Chapter 9.
      const chicDot = prevChic === null ? 0 : (unwrap(chic, prevChic) - prevChic) / dt;
      prevChic = chic;
      chiDot += dt * (bChiDot * (chicDot - chiDot) + bChi * (chic - chi));
      chi += dt * chiDot;
      n += dt * (Va * Math.cos(psi) + wn);
      e += dt * (Va * Math.sin(psi) + we);
    }
    s += `<path class="ln r" d="M${pts.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join('L')}"/>`;
    s += '</g>';
    const st = start[mode];
    s += `<circle class="handle" data-handle="start" data-x="${X(st.e)}" data-y="${Y(st.n)}" cx="${X(st.e)}" cy="${Y(st.n)}" r="9" tabindex="0" role="button" aria-label="Start position, drag or use arrow keys"/>`;
    s += svgTxt(X(st.e) + 12, Y(st.n) + 18, 'start', 'el r', 'start');
    if (w > 0) s += arrow(id, 340, 300, 340 + 5 * Math.sin(wdir) * w, 300 - 5 * Math.cos(wdir) * w, 'b') + svgTxt(370, 316, 'wind', 'el b', 'middle');
    // Error plot
    const lim = mode === 'line' ? 200 : 150;
    const f = frame({ id: `${id}-e`, x: 470, y: 20, w: 190, h: 240, xr: [0, 70], yr: [-lim, lim], xt: [0, 35, 70], yt: [-lim, 0, lim], fx: (v) => `${v} s`, xl: 'time', yl: mode === 'line' ? 'cross-track error (m)' : 'd − ρ (m)', yo: 44 });
    s += f.svg + line(f, err, 'r');
    svg.innerHTML = s;
    $('c10-fieldfig-log').textContent = !feasible
      ? 'The crosswind exceeds the airspeed in some direction the aircraft must fly, so the course cannot be held.'
      : `${mode === 'line' ? 'Cross-track error' : 'Radial error d − ρ'} settles within 2 m ${tIn !== null ? `after ${fmt(tIn, 1)} s` : 'only after the 70 s shown, if at all'}; wind (wn, we) = (${fmt(wn + 0, 1)}, ${fmt(we + 0, 1)}) m/s.`;
    pressGroup(buttons, mode, 'pt');
  }
  draggable(svg, (name, x, y) => {
    const px = Math.max(14, Math.min(396, x));
    const py = Math.max(14, Math.min(316, y));
    start[mode] = toWorld(px, py);
    draw();
  });
  for (const k of ['chiinf', 'k', 'w', 'wdir']) $(`c10-${k}`).addEventListener('input', draw);
  buttons.forEach((b) => b.addEventListener('click', () => { mode = b.dataset.pt; draw(); }));
  draw();
}

/* Figure 4: desired course versus cross-track error */
{
  const id = 'c10-kpath';
  const f = frame({ id, x: 70, y: 16, w: 470, h: 180, xr: [-200, 200], yr: [-100, 100], xt: [-200, -100, 0, 100, 200], yt: [-90, -45, 0, 45, 90], fx: (v) => `${v} m`, fy: (v) => `${v}°`, xl: 'cross-track error epy', yl: 'χd − χq' });
  let s = f.svg;
  const ks = [[0.01, 'b'], [0.05, ''], [0.2, 'r']];
  for (const [k, cls] of ks) {
    s += line(f, samples((e) => -90 * (2 / Math.PI) * Math.atan(k * e), -200, 200, 300), cls);
    s += svgTxt(552, f.sy(-90 * (2 / Math.PI) * Math.atan(k * 180)) + (cls === 'b' ? -2 : cls === 'r' ? 14 : 6), `k = ${k}`, `el ${cls}`, 'start');
  }
  $(id).innerHTML = s;
}
