import { $, D2R, R2D, arrow, arrowDefs, fmt, frame, gauss, line, pressGroup, rng, samples, svgTxt } from '../figures.js';

const G = 9.81;

/* Figure 1: proof-mass accelerometer and the table thought experiment */
{
  const id = 'c7-proof';
  let s = arrowDefs(id);
  const spring = (x, y1, y2) => {
    const n = 6;
    let d = `M${x},${y1}`;
    for (let i = 1; i <= n; i += 1) d += `L${x + (i % 2 ? 10 : -10)},${y1 + (y2 - y1) * i / (n + 1)}`;
    return `<path class="ln" d="${d}L${x},${y2}"/>`;
  };
  // Left: horizontal sensitive axis
  s += `<rect class="body g" x="40" y="70" width="260" height="120" rx="8"/>`;
  s += `<rect class="body h" x="140" y="105" width="60" height="50" rx="4"/>` + svgTxt(170, 135, 'm', 'nl');
  s += `<path class="ln" d="M40,130L60,130L66,120L76,140L86,120L96,140L106,120L116,140L122,130L140,130"/>`;
  s += `<path class="ln" d="M200,130L218,130L224,120L234,140L244,120L254,140L264,120L274,140L280,130L300,130"/>`;
  s += svgTxt(91, 160, 'spring k', 'el m') + svgTxt(170, 92, 'proof mass', 'el r');
  s += `<line class="ln b" x1="140" x2="140" y1="172" y2="182"/><line class="ln b" x1="200" x2="200" y1="172" y2="182"/>`;
  s += svgTxt(170, 210, 'deflection δ ∝ acceleration', 'el b');
  s += arrow(id, 120, 240, 220, 240) + svgTxt(228, 244, 'case accelerates', 'el', 'start');
  s += svgTxt(170, 40, 'Proof mass on springs', 'nl');
  // Right: on a table
  const tx = 500;
  s += `<rect class="obst" x="380" y="208" width="240" height="14"/>` + svgTxt(500, 240, 'table', 'el m');
  s += `<rect class="body g" x="${tx - 50}" y="70" width="100" height="138" rx="8"/>`;
  s += spring(tx, 70, 110) + `<rect class="body h" x="${tx - 26}" y="110" width="52" height="40" rx="4"/>` + spring(tx, 150, 208);
  s += arrow(id, tx + 80, 160, tx + 80, 205) + svgTxt(tx + 88, 192, 'gravity on', 'el', 'start') + svgTxt(tx + 88, 207, 'the mass', 'el', 'start');
  s += arrow(id, tx - 80, 230, tx - 80, 180, 'b') + svgTxt(tx - 88, 196, 'table pushes', 'el b', 'end') + svgTxt(tx - 88, 211, 'the case only', 'el b', 'end');
  s += svgTxt(tx, 40, 'Reads 1 g at rest', 'nl r');
  $(id).innerHTML = s;
}

/* Figure 2: accelerometer readings, static versus coordinated turn */
{
  const id = 'c7-accelfig';
  let mode = 'turn';
  const buttons = document.querySelectorAll('[data-s]');
  function draw() {
    const phiD = Number($('c7-phi').value);
    const thetaInput = $('c7-theta');
    thetaInput.disabled = mode === 'turn';
    const thetaD = mode === 'turn' ? 0 : Number(thetaInput.value);
    $('c7-phi-out').textContent = `${phiD}°`;
    $('c7-theta-out').textContent = mode === 'turn' ? '0° (held)' : `${thetaD}°`;
    const phi = phiD * D2R;
    const th = thetaD * D2R;
    let a;
    if (mode === 'static') a = [G * Math.sin(th), -G * Math.cos(th) * Math.sin(phi), -G * Math.cos(th) * Math.cos(phi)];
    else a = [0, 0, -G / Math.cos(phi)];
    const phiInfRaw = Math.atan2(-a[1], -a[2]) * R2D;
    const phiInf = Math.abs(phiInfRaw) < 0.05 ? 0 : phiInfRaw;
    let s = arrowDefs(id);
    // Rear view, aircraft rolled by phi (right wing down = clockwise on screen when viewed from behind)
    const [cx, cy] = [170, 140];
    s += `<line class="ln m d" x1="40" x2="300" y1="${cy}" y2="${cy}"/>`;
    s += `<g transform="translate(${cx},${cy}) rotate(${phiD})"><path class="body" d="M-120,-3 L120,-3 L120,3 L-120,3Z"/><circle class="body" cx="0" cy="0" r="12"/><path class="body" d="M-3,-12 L-2,-40 L3,-40 L3,-12Z"/><line class="ln b d" x1="0" y1="0" x2="0" y2="80"/></g>`;
    // Specific force vector (in body y-z plane), screen: body y to the right, z down, rotated by phi
    const scale = 9;
    const by = a[1] * scale;
    const bz = a[2] * scale;
    const sx = cx + by * Math.cos(phi) - bz * Math.sin(phi);
    const sy = cy + by * Math.sin(phi) + bz * Math.cos(phi);
    s += arrow(id, cx, cy, sx, sy, 'r') + svgTxt(sx + 8, sy, 'specific force', 'el r', 'start');
    s += arrow(id, 40, 40, 40, 90) + svgTxt(48, 60, 'g', 'el', 'start');
    s += svgTxt(cx + 90 * Math.sin(phi) * 0, cy + 110, 'body z (dashed)', 'el b');
    // Bars
    const x0 = 470;
    const k = 140 / 20;
    s += `<line class="axis" x1="${x0}" x2="${x0}" y1="30" y2="180"/>`;
    s += svgTxt(x0 - 140, 24, '−20', 'tk') + svgTxt(x0, 24, '0', 'tk') + svgTxt(x0 + 140, 24, '+20 m/s²', 'tk', 'end');
    ['aₓ', 'a_y', 'a_z'].forEach((name, i) => {
      const v = Math.max(-20, Math.min(20, a[i]));
      const y = 44 + i * 44;
      s += `<rect class="bar ${i === 2 ? 'r' : 'b'}" x="${(v < 0 ? x0 + v * k : x0).toFixed(1)}" y="${y}" width="${Math.abs(v * k).toFixed(1)}" height="22" rx="3"/>`;
      s += svgTxt(x0 - 150, y + 16, ['x', 'y', 'z'][i], 'nl', 'end') + svgTxt(v < 0 ? x0 + 8 : x0 - 8, y + 16, fmt(a[i], 2), 'el', v < 0 ? 'start' : 'end');
    });
    s += svgTxt(x0, 222, `roll inferred from accelerometers: ${fmt(phiInf, 1)}°`, 'nl r');
    s += svgTxt(x0, 244, `true roll: ${phiD}°`, 'el');
    $(id).innerHTML = s;
    $('c7-accelfig-log').textContent = mode === 'static'
      ? `Held still, the accelerometers point at gravity: (${a.map((v) => fmt(v, 2)).join(', ')}) m/s². Roll and pitch can be read off directly (φ = ${fmt(phiInf, 1)}°).`
      : `In a coordinated turn at ${phiD}° bank, the reading is (0, 0, ${fmt(a[2], 2)}) m/s²: a load factor of ${fmt(1 / Math.cos(phi), 2)} g along body z, and nothing sideways. Treating it as gravity gives roll ${fmt(phiInf, 1)}°, so the bank is invisible to the accelerometers.`;
    pressGroup(buttons, mode, 's');
  }
  $('c7-phi').addEventListener('input', draw);
  $('c7-theta').addEventListener('input', draw);
  buttons.forEach((b) => b.addEventListener('click', () => { mode = b.dataset.s; draw(); }));
  draw();
}

/* Figure 3: pressure against altitude */
{
  const id = 'c7-baro';
  const P0 = 101325;
  const T0 = 288.15;
  const L0 = -0.0065;
  const g = 9.80665;
  const R = 8.31432;
  const M = 0.0289644;
  const rho0 = P0 * M / (R * T0);
  const baro = (h) => P0 * (T0 / (T0 + L0 * h)) ** (g * M / (R * L0)) / 1000;
  const lin = (h) => (P0 - rho0 * g * h) / 1000;
  const fl = frame({ id: `${id}-l`, x: 60, y: 20, w: 250, h: 200, xr: [0, 11000], yr: [0, 110], xt: [0, 2500, 5000, 7500, 10000], yt: [0, 25, 50, 75, 100], fx: (v) => `${v / 1000} km`, xl: 'altitude above sea level', yl: 'pressure (kPa)', yo: 40 });
  let s = fl.svg + line(fl, samples(baro, 0, 11000, 100), 'r') + line(fl, samples(lin, 0, 11000, 10).filter(([, v]) => v >= 0), 'd');
  s += svgTxt(fl.sx(9000), fl.sy(32), 'barometric', 'el r', 'middle') + svgTxt(fl.sx(5200), fl.sy(25), 'constant ρ', 'el', 'end');
  const fr = frame({ id: `${id}-r`, x: 400, y: 20, w: 250, h: 200, xr: [0, 500], yr: [95, 102], xt: [0, 100, 200, 300, 400, 500], yt: [95, 97, 99, 101], fx: (v) => `${v} m`, xl: 'altitude above sea level', yl: 'pressure (kPa)', yo: 40 });
  s += fr.svg + line(fr, samples(baro, 0, 500, 50), 'r') + line(fr, samples(lin, 0, 500, 10), 'd');
  s += svgTxt(fr.sx(480), fr.sy(96.4), `500 m: ${fmt(baro(500), 2)} vs ${fmt(lin(500), 2)} kPa`, 'el', 'end');
  $(id).innerHTML = s;
}

/* Figure 4: compass heading geometry */
{
  const id = 'c7-compassfig';
  let s = arrowDefs(id);
  const [cx, cy] = [300, 200];
  const P = (ang, len) => [cx + len * Math.sin(ang * D2R), cy - len * Math.cos(ang * D2R)];
  const delta = 12;
  const psi = 55;
  const [tnx, tny] = P(0, 170);
  s += arrow(id, cx, cy, tnx, tny) + svgTxt(tnx, tny - 8, 'true north', 'el');
  const [mnx, mny] = P(delta, 170);
  s += arrow(id, cx, cy, mnx, mny, 'b') + svgTxt(mnx + 6, mny + 2, 'magnetic north', 'el b', 'start');
  const [nx, ny] = P(psi, 150);
  s += arrow(id, cx, cy, nx, ny, 'r') + svgTxt(nx + 8, ny, 'nose (heading)', 'el r', 'start');
  s += `<g transform="translate(${cx},${cy}) rotate(${psi - 90})"><path class="craft" transform="scale(2.4)" d="M14,0 L4,-2 L2,-13 L-2,-13 L-3,-2 L-10,-2 L-12,-6 L-15,-6 L-14,0 L-15,6 L-12,6 L-10,2 L-3,2 L-2,13 L2,13 L4,2 Z"/></g>`;
  const arc = (a1, a2, r, cls) => {
    const [x1, y1] = P(a1, r);
    const [x2, y2] = P(a2, r);
    return `<path class="${cls}" d="M${x1.toFixed(1)},${y1.toFixed(1)}A${r},${r} 0 0 1 ${x2.toFixed(1)},${y2.toFixed(1)}"/>`;
  };
  s += arc(0, delta, 130, 'vec b') + svgTxt(cx + 14, cy - 140, 'δ', 'nl b', 'start');
  s += arc(delta, psi, 96, 'vec') + svgTxt(cx + 70, cy - 82, 'ψm', 'nl r', 'start');
  s += arc(0, psi, 62, 'vec m') + svgTxt(cx + 22, cy - 66, 'ψ', 'nl', 'start');
  s += svgTxt(560, 120, 'ψ = δ + ψm', 'nl') + svgTxt(560, 142, 'heading = declination', 'el m') + svgTxt(560, 158, '+ magnetic heading', 'el m');
  $(id).innerHTML = s;
}

/* Figure 5: Gauss–Markov GPS error */
{
  const id = 'c7-gpsfig';
  const ax = { n: { sd: 0.21, name: 'north', budget: 4.7 }, h: { sd: 0.40, name: 'altitude', budget: 9.2 } };
  let axis = 'h';
  let win = 43200;
  let seed = 3;
  const axButtons = document.querySelectorAll('[data-ax]');
  const winButtons = document.querySelectorAll('[data-win]');
  function draw() {
    const { sd, name, budget } = ax[axis];
    const Ts = 1;
    const phi = Math.exp(-Ts / 1100);
    const rand = rng(seed * 7 + (axis === 'h' ? 1 : 0));
    let v = sd / Math.sqrt(1 - phi * phi) * gauss(rand);
    const pts = [];
    const step = Math.max(1, Math.round(win / 1200));
    let sum = 0;
    let sum2 = 0;
    for (let n = 0; n <= win; n += 1) {
      if (n % step === 0) pts.push([n, v]);
      sum += v;
      sum2 += v * v;
      v = phi * v + sd * gauss(rand);
    }
    const mean = sum / (win + 1);
    const std = Math.sqrt(sum2 / (win + 1) - mean * mean);
    const ymax = Math.max(5, Math.ceil(Math.max(...pts.map(([, y]) => Math.abs(y))) / 5) * 5);
    const hours = win > 1000;
    const xt = hours ? [0, 10800, 21600, 32400, 43200] : [0, 25, 50, 75, 100];
    const f = frame({ id, x: 70, y: 20, w: 560, h: 200, xr: [0, win], yr: [-ymax, ymax], xt, yt: [-ymax, -ymax / 2, 0, ymax / 2, ymax], fx: (t) => (hours ? `${t / 3600} h` : `${t} s`), xl: 'time', yl: `${name} error (m)` });
    $(id).innerHTML = f.svg + `<line class="ln m d" x1="70" x2="630" y1="${f.sy(0)}" y2="${f.sy(0)}"/>` + line(f, pts, 'r');
    $('c7-gpsfig-log').textContent = `${name[0].toUpperCase()}${name.slice(1)} error over ${hours ? '12 hours' : '100 s'}: mean ${fmt(mean, 2)} m, standard deviation ${fmt(std, 2)} m. The model’s steady-state standard deviation is ${fmt(sd / Math.sqrt(1 - phi * phi), 1)} m (budget ${budget} m).${hours ? '' : ' Over this short window the error is nearly a constant offset.'}`;
    pressGroup(axButtons, axis, 'ax');
    pressGroup(winButtons, win, 'win');
  }
  axButtons.forEach((b) => b.addEventListener('click', () => { axis = b.dataset.ax; draw(); }));
  winButtons.forEach((b) => b.addEventListener('click', () => { win = Number(b.dataset.win); draw(); }));
  $('c7-gps-seed').addEventListener('click', () => { seed += 1; draw(); });
  draw();
}
