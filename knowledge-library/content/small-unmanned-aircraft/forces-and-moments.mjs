import { $, D2R, arrow, arrowDefs, fmt, frame, gauss, line, pressGroup, rng, samples, svgTxt } from '../figures.js';

const A = { CL0: 0.28, CLa: 3.45, CD0: 0.03, CDa: 0.30, CDp: 0.0437, e: 0.9, b: 2.8956, S: 0.55, rho: 1.2682, Sprop: 0.2027, Cprop: 1, kmotor: 80, m: 13.5 };
const AR = A.b * A.b / A.S;

/* Figure 1: lift, drag and moment at the aerodynamic centre */
{
  const id = 'c4-lift';
  const alpha = 10;
  let s = arrowDefs(id);
  const cx = 300;
  const cy = 150;
  // Airfoil in local coordinates: leading edge at +150, trailing edge at −150.
  const upper = [];
  const lower = [];
  for (let i = 0; i <= 40; i += 1) {
    const t = i / 40; // 0 at LE, 1 at TE
    const x = 150 - 300 * t;
    const th = 0.13 * 300 * (0.2969 * Math.sqrt(t) - 0.126 * t - 0.3516 * t * t + 0.2843 * t ** 3 - 0.1015 * t ** 4);
    const camber = 10 * Math.sin(Math.PI * t);
    upper.push([x, -camber - th]);
    lower.push([x, -camber + th * 0.6]);
  }
  const pts = upper.concat(lower.reverse()).map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join('L');
  s += `<g transform="translate(${cx},${cy}) rotate(${-alpha})"><path class="body" d="M${pts}Z"/>`;
  s += `<line class="ln m d" x1="-190" y1="0" x2="230" y2="0"/></g>`;
  const ac = [cx + 75 * Math.cos(alpha * D2R), cy - 75 * Math.sin(alpha * D2R)];
  // Body axes along / normal to the chord
  const bx = [ac[0] + 150 * Math.cos(alpha * D2R), ac[1] - 150 * Math.sin(alpha * D2R)];
  s += arrow(id, ac[0], ac[1], bx[0], bx[1]) + svgTxt(bx[0] + 6, bx[1] - 4, 'iᵇ (chord)', 'el', 'start');
  const bz = [ac[0] + 80 * Math.sin(alpha * D2R), ac[1] + 80 * Math.cos(alpha * D2R)];
  s += arrow(id, ac[0], ac[1], bz[0], bz[1]) + svgTxt(bz[0] + 8, bz[1] + 6, 'kᵇ', 'el', 'start');
  // Stability axes: along Va (horizontal) and down
  s += `<line class="ln m" x1="${ac[0]}" y1="${ac[1]}" x2="${ac[0] + 160}" y2="${ac[1]}"/>`;
  s += `<path class="vec m" d="M${ac[0] + 120},${ac[1]}A120,120 0 0 0 ${(ac[0] + 120 * Math.cos(alpha * D2R)).toFixed(1)},${(ac[1] - 120 * Math.sin(alpha * D2R)).toFixed(1)}"/>`;
  s += svgTxt(ac[0] + 128, ac[1] - 8, 'α', 'nl', 'start');
  // Va arrow below
  s += arrow(id, 40, 250, 160, 250, 'b') + svgTxt(100, 242, 'Vₐ (motion through the air)', 'el b');
  // Lift and drag
  s += arrow(id, ac[0], ac[1], ac[0], ac[1] - 120, 'r') + svgTxt(ac[0] + 8, ac[1] - 110, 'lift', 'nl r', 'start');
  s += arrow(id, ac[0], ac[1], ac[0] - 90, ac[1], 'r') + svgTxt(ac[0] - 94, ac[1] - 8, 'drag', 'nl r', 'end');
  s += `<path class="vec" d="M${ac[0] - 26},${ac[1] + 22}A34,34 0 0 0 ${ac[0] + 26},${ac[1] + 22}" marker-end="url(#${id}-r)"/>`;
  s += svgTxt(ac[0] - 34, ac[1] + 44, 'pitching moment m', 'el r', 'end');
  s += `<circle class="dot k" cx="${ac[0].toFixed(1)}" cy="${ac[1].toFixed(1)}" r="4"/>`;
  s += svgTxt(560, 60, 'aerodynamic centre', 'el', 'middle') + svgTxt(560, 76, '≈ quarter chord', 'el m', 'middle');
  s += `<line class="ax" x1="508" y1="66" x2="${ac[0] + 8}" y2="${ac[1] - 6}"/>`;
  $(id).innerHTML = s;
}

/* Figure 2: control-surface layouts */
{
  const id = 'c4-layouts';
  let s = '';
  const H = (d) => `<path class="body h" d="${d}"/>`;
  const B = (d) => `<path class="body" d="${d}"/>`;
  // Conventional, centre x = 115
  s += B('M110,30 Q115,18 120,30 L122,190 L108,190Z') + B('M30,84 L200,84 L200,104 L30,104Z') + B('M82,172 L148,172 L148,186 L82,186Z');
  s += H('M30,98 L66,98 L66,104 L30,104Z') + H('M164,98 L200,98 L200,104 L164,104Z') + H('M82,182 L148,182 L148,186 L82,186Z');
  s += `<line class="ln r" x1="115" y1="168" x2="115" y2="196"/>`;
  s += svgTxt(48, 124, 'aileron', 'el r') + svgTxt(182, 124, 'aileron', 'el r') + svgTxt(115, 206, 'elevator, rudder', 'el r');
  s += svgTxt(115, 236, 'Conventional', 'nl');
  // V-tail, centre x = 340
  s += B('M335,30 Q340,18 345,30 L347,180 L333,180Z') + B('M255,84 L425,84 L425,104 L255,104Z');
  s += B('M338,166 L296,186 L300,194 L338,178Z') + B('M342,166 L384,186 L380,194 L342,178Z');
  s += H('M255,98 L291,98 L291,104 L255,104Z') + H('M389,98 L425,98 L425,104 L389,104Z');
  s += H('M298,190 L320,180 L322,184 L300,194Z') + H('M382,190 L360,180 L358,184 L380,194Z');
  s += svgTxt(340, 212, 'ruddervators', 'el r') + svgTxt(340, 236, 'V-tail', 'nl');
  // Flying wing, centre x = 570
  s += B('M570,48 L660,118 L660,134 L630,134 L570,96 L510,134 L480,134 L480,118Z');
  s += H('M620,128 L660,128 L660,134 L620,134Z') + H('M480,128 L520,128 L520,134 L480,134Z');
  s += svgTxt(500, 152, 'elevon', 'el r') + svgTxt(640, 152, 'elevon', 'el r');
  s += svgTxt(570, 236, 'Flying wing', 'nl');
  s += svgTxt(570, 180, 'together = elevator', 'el m') + svgTxt(570, 196, 'differential = aileron', 'el m');
  $(id).innerHTML = s;
}

/* Figure 3: lift and drag coefficients with stall blending */
{
  const id = 'c4-cl';
  const presets = { book: [27, 50], soft: [20, 10] };
  const buttons = document.querySelectorAll('[data-c]');
  const sigma = (a, M, a0) => (1 + Math.exp(-M * (a - a0)) + Math.exp(M * (a + a0))) / ((1 + Math.exp(-M * (a - a0))) * (1 + Math.exp(M * (a + a0))));
  const flat = (a) => 2 * Math.sign(a) * Math.sin(a) ** 2 * Math.cos(a);
  const lin = (a) => A.CL0 + A.CLa * a;
  function draw() {
    const a0d = Number($('c4-a0').value);
    const M = Number($('c4-m').value);
    const ad = Number($('c4-alpha').value);
    $('c4-a0-out').textContent = `${a0d}°`;
    $('c4-m-out').textContent = `${M}`;
    $('c4-alpha-out').textContent = `${ad}°`;
    const a0 = a0d * D2R;
    const blend = (a) => (1 - sigma(a, M, a0)) * lin(a) + sigma(a, M, a0) * flat(a);
    const f = frame({ id: `${id}-l`, x: 54, y: 20, w: 270, h: 220, xr: [-40, 60], yr: [-1.2, 2.4], xt: [-40, -20, 0, 20, 40, 60], yt: [-1, 0, 1, 2], fx: (v) => `${v}°`, xl: 'angle of attack α', yl: 'CL', yo: 34 });
    let s = f.svg;
    s += line(f, samples((d) => lin(d * D2R), -40, 60, 100), 'd');
    s += line(f, samples((d) => flat(d * D2R), -40, 60, 200), 't');
    s += line(f, samples((d) => blend(d * D2R), -40, 60, 400), 'r');
    s += `<circle class="dot" cx="${f.sx(ad).toFixed(1)}" cy="${f.sy(Math.max(-1.2, Math.min(2.4, blend(ad * D2R)))).toFixed(1)}" r="5"/>`;
    s += svgTxt(f.sx(22), f.sy(2.25), 'linear', 'el', 'end') + svgTxt(f.sx(52), f.sy(0.95), 'flat plate', 'el', 'middle');
    const g = frame({ id: `${id}-r`, x: 410, y: 20, w: 250, h: 220, xr: [-40, 60], yr: [-0.2, 0.5], xt: [-40, -20, 0, 20, 40, 60], yt: [-0.2, 0, 0.2, 0.4], fx: (v) => `${v}°`, xl: 'angle of attack α', yl: 'CD', yo: 40 });
    s += g.svg;
    const cdq = (a) => A.CDp + lin(a) ** 2 / (Math.PI * A.e * AR);
    s += line(g, samples((d) => A.CD0 + A.CDa * d * D2R, -40, 60, 50), 'd');
    s += line(g, samples((d) => cdq(d * D2R), -40, 60, 200), 'r');
    s += `<circle class="dot" cx="${g.sx(ad).toFixed(1)}" cy="${g.sy(Math.min(0.5, cdq(ad * D2R))).toFixed(1)}" r="5"/>`;
    s += svgTxt(g.sx(-36), g.sy(-0.14), 'linear < 0', 'el', 'start') + svgTxt(g.sx(30), g.sy(0.3), 'quadratic', 'el r', 'end');
    $(id).innerHTML = s;
    const a = ad * D2R;
    $('c4-cl-log').textContent = `At α = ${ad}°: σ = ${fmt(sigma(a, M, a0), 3)}, linear CL = ${fmt(lin(a), 2)}, flat plate ${fmt(flat(a), 2)}, blended ${fmt(blend(a), 2)}. Quadratic CD = ${fmt(cdq(a), 3)}, so L/D ≈ ${fmt(blend(a) / cdq(a), 1)}.`;
    pressGroup(buttons, Object.keys(presets).find((k) => presets[k].join() === [a0d, M].join()) ?? '', 'c');
  }
  for (const k of ['a0', 'm', 'alpha']) $(`c4-${k}`).addEventListener('input', draw);
  buttons.forEach((b) => b.addEventListener('click', () => { [$('c4-a0').value, $('c4-m').value] = presets[b.dataset.c]; draw(); }));
  draw();
}

/* Figure 4: thrust model */
{
  const id = 'c4-thrust';
  const f = frame({ id, x: 70, y: 20, w: 470, h: 200, xr: [0, 1], yr: [-200, 850], xt: [0, 0.2, 0.4, 0.6, 0.8, 1], yt: [-200, 0, 200, 400, 600, 800], fx: (v) => fmt(v, 1), xl: 'throttle δt', yl: 'thrust (N)' });
  let s = f.svg;
  const T = (dt, Va) => 0.5 * A.rho * A.Sprop * A.Cprop * ((A.kmotor * dt) ** 2 - Va * Va);
  const styles = [[15, 'b'], [25, ''], [35, 'r']];
  for (const [Va, cls] of styles) {
    s += line(f, samples((d) => T(d, Va), 0, 1, 100), cls);
    s += svgTxt(552, f.sy(T(1, Va)) + 4 + (Va === 25 ? 0 : Va === 15 ? -6 : 6), `Vₐ = ${Va} m/s`, `el ${cls}`, 'start');
  }
  const W = A.m * 9.81;
  s += `<line class="ln m d" x1="${f.sx(0)}" x2="${f.sx(1)}" y1="${f.sy(W).toFixed(1)}" y2="${f.sy(W).toFixed(1)}"/>`;
  s += svgTxt(f.sx(0.02), f.sy(W) - 6, `weight ≈ ${fmt(W, 0)} N`, 'el m', 'start');
  $(id).innerHTML = s;
}

/* Figure 5: Dryden gusts */
{
  const id = 'c4-gust';
  const rows = [[200, 50, 1.06, 0.7], [200, 50, 2.12, 1.4], [533, 533, 1.5, 1.5], [533, 533, 3.0, 3.0]];
  const names = ['low altitude, light', 'low altitude, moderate', 'medium altitude, light', 'medium altitude, moderate'];
  const buttons = document.querySelectorAll('[data-g]');
  let level = 1;
  let seed = 7;
  const Va = 25;
  function draw() {
    const [Lu, Lw, su, sw] = rows[level];
    const rand = rng(seed);
    const dt = 0.05;
    const n = Math.round(60 / dt);
    const au = Va / Lu;
    const phiU = Math.exp(-au * dt);
    let u = su * gauss(rand);
    const aw = Va / Lw;
    const bw = aw / Math.sqrt(3);
    // Controllable canonical form of (s + bw)/(s + aw)^2, driven by unit-intensity white noise.
    let x1 = 0;
    let x2 = 0;
    const kw = sw * Math.sqrt(3 * aw);
    // Warm up so the filter starts near steady state.
    for (let k = 0; k < 2000; k += 1) {
      const eta = gauss(rand) / Math.sqrt(dt);
      const d1 = x2;
      const d2 = -aw * aw * x1 - 2 * aw * x2 + eta;
      x1 += dt * d1;
      x2 += dt * d2;
    }
    const us = [];
    const ws = [];
    for (let k = 0; k <= n; k += 1) {
      const t = k * dt;
      us.push([t, u]);
      ws.push([t, kw * (bw * x1 + x2)]);
      u = phiU * u + su * Math.sqrt(1 - phiU * phiU) * gauss(rand);
      const eta = gauss(rand) / Math.sqrt(dt);
      const d1 = x2;
      const d2 = -aw * aw * x1 - 2 * aw * x2 + eta;
      x1 += dt * d1;
      x2 += dt * d2;
    }
    const ymax = Math.ceil(Math.max(3 * su, 3 * sw));
    const yt = [-ymax, -ymax / 2, 0, ymax / 2, ymax];
    const f = frame({ id, x: 70, y: 20, w: 470, h: 200, xr: [0, 60], yr: [-ymax, ymax], xt: [0, 15, 30, 45, 60], yt, fx: (v) => `${v} s`, fy: (v) => fmt(v, 1), xl: 'time', yl: 'gust (m/s)' });
    let s = f.svg + line(f, us, 'b') + line(f, ws, 'r');
    s += svgTxt(552, 60, 'u gust (x)', 'el b', 'start') + svgTxt(552, 78, `L = ${Lu} m`, 'el m', 'start');
    s += svgTxt(552, 140, 'w gust (z)', 'el r', 'start') + svgTxt(552, 158, `L = ${Lw} m`, 'el m', 'start');
    $(id).innerHTML = s;
    const sd = (arr) => {
      const mean = arr.reduce((a, [, v]) => a + v, 0) / arr.length;
      return Math.sqrt(arr.reduce((a, [, v]) => a + (v - mean) ** 2, 0) / arr.length);
    };
    $('c4-gust-log').textContent = `${names[level][0].toUpperCase()}${names[level].slice(1)} turbulence. Sample standard deviation over 60 s: u ${fmt(sd(us), 2)} m/s (model ${su}), w ${fmt(sd(ws), 2)} m/s (model ${sw}). Long wavelengths vary slowly, so a one-minute record can sit well away from the model value. Try a new sample.`;
    pressGroup(buttons, level, 'g');
  }
  buttons.forEach((b) => b.addEventListener('click', () => { level = Number(b.dataset.g); draw(); }));
  $('c4-reseed').addEventListener('click', () => { seed += 1; draw(); });
  draw();
}
