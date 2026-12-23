import { $, D2R, Rvb, airframe3d, arrow, arrowDefs, bodyToNed, drawDiagram, fmt, frame, line, pressGroup, rk4, samples, svgTxt, view3d } from '../figures.js';

/* Figure 1: the twelve states on an aircraft */
{
  const id = 'c3-axes';
  const proj = view3d({ cx: 400, cy: 128, scale: 46, az: 30, el: 22 });
  const R = Rvb(0, 8 * D2R, 20 * D2R);
  let s = arrowDefs(id);
  // Home and inertial axes
  const home = [-1.6, -5.4, 1.0];
  const H = proj(home);
  for (const [v, name] of [[[1.4, 0, 0], 'N'], [[0, 1.4, 0], 'E'], [[0, 0, 1.0], 'D']]) {
    const b = proj(home.map((x, i) => x + v[i]));
    s += arrow(id, H.x, H.y, b.x, b.y, 'b') + svgTxt(b.x + 7, b.y + 4, name, 'el b', 'start');
  }
  s += svgTxt(H.x - 6, H.y + 18, 'home', 'el b', 'end');
  const O = proj([0, 0, 0]);
  s += `<line class="ln b d" x1="${H.x.toFixed(1)}" y1="${H.y.toFixed(1)}" x2="${O.x.toFixed(1)}" y2="${O.y.toFixed(1)}"/>`;
  s += svgTxt((H.x + O.x) / 2 - 8, (H.y + O.y) / 2 + 22, '(pn, pe, pd)', 'el b', 'middle');
  s += airframe3d(proj, R);
  const axes = [
    [[3.0, 0, 0], 'x: u, p, l'],
    [[0, 3.1, 0], 'y: v, q, m'],
    [[0, 0, 2.0], 'z: w, r, n'],
  ];
  for (const [v, name] of axes) {
    const b = proj(bodyToNed(R, v));
    s += arrow(id, O.x, O.y, b.x, b.y, 'r');
    s += svgTxt(b.x + 8, b.y + (b.y > O.y ? 14 : -4), name, 'el r', 'start');
  }
  s += svgTxt(560, 270, 'Euler angles φ, θ, ψ: attitude', 'el', 'middle');
  $(id).innerHTML = s;
}

/* Figure 2: body rates versus Euler-angle rates */
{
  const id = 'c3-rates';
  const keys = ['phi', 'theta', 'p', 'q', 'r'];
  const el = Object.fromEntries(keys.map((k) => [k, $(`c3-${k}`)]));
  const presets = { turn: [30, 0, 0, 0.1, 0.17], level: [0, 0, 0.1, 0.05, 0.1], climb: [20, 75, 0, 0.05, 0.1] };
  const buttons = document.querySelectorAll('[data-k]');
  function draw() {
    const [phiD, thetaD, p, q, r] = keys.map((k) => Number(el[k].value));
    $('c3-phi-out').textContent = `${phiD}°`;
    $('c3-theta-out').textContent = `${thetaD}°`;
    for (const k of ['p', 'q', 'r']) $(`c3-${k}-out`).textContent = `${fmt(Number(el[k].value), 2)} rad/s`;
    const phi = phiD * D2R;
    const theta = thetaD * D2R;
    const phiDot = p + Math.sin(phi) * Math.tan(theta) * q + Math.cos(phi) * Math.tan(theta) * r;
    const thetaDot = Math.cos(phi) * q - Math.sin(phi) * r;
    const psiDot = (Math.sin(phi) * q + Math.cos(phi) * r) / Math.cos(theta);
    let s = '';
    // Bars
    const cx = 170;
    const k = 110 / 0.6;
    s += `<line class="axis" x1="${cx}" x2="${cx}" y1="26" y2="262"/>`;
    s += svgTxt(cx - 110, 18, '−0.6', 'tk') + svgTxt(cx, 18, '0', 'tk') + svgTxt(cx + 110, 18, '+0.6 rad/s', 'tk');
    const pairs = [['p', p, 'φ̇', phiDot], ['q', q, 'θ̇', thetaDot], ['r', r, 'ψ̇', psiDot]];
    pairs.forEach(([a, av, b, bv], i) => {
      const y = 44 + i * 76;
      const bar = (v, yy, cls) => {
        const w = Math.max(-0.66, Math.min(0.66, v)) * k;
        return `<rect class="bar ${cls}" x="${(w < 0 ? cx + w : cx).toFixed(1)}" y="${yy}" width="${Math.abs(w).toFixed(1)}" height="20" rx="3"/>`;
      };
      s += bar(av, y, 'b') + svgTxt(20, y + 15, a, 'nl b', 'start') + svgTxt(cx + (av >= 0 ? -8 : 8), y + 15, fmt(av, 3), 'el b', av >= 0 ? 'end' : 'start');
      s += bar(bv, y + 26, 'r') + svgTxt(20, y + 41, b, 'nl r', 'start') + svgTxt(cx + (bv >= 0 ? -8 : 8), y + 41, Math.abs(bv) > 9.99 ? 'large' : fmt(bv, 3), 'el r', bv >= 0 ? 'end' : 'start');
    });
    // Plot of psi-dot versus theta
    const f = frame({ id, x: 380, y: 24, w: 270, h: 210, xr: [-90, 90], yr: [-3, 3], xt: [-90, -45, 0, 45, 90], yt: [-3, -2, -1, 0, 1, 2, 3], fx: (v) => `${v}°`, xl: 'pitch θ', yl: 'ψ̇ (rad/s)', yo: 34 });
    s += f.svg;
    const pts = samples((t) => (Math.sin(phi) * q + Math.cos(phi) * r) / Math.cos(t * D2R), -89.5, 89.5, 360).filter(([, y]) => Math.abs(y) < 6);
    s += line(f, pts, 'r');
    const my = Math.max(-3, Math.min(3, psiDot));
    s += `<circle class="dot" cx="${f.sx(thetaD).toFixed(1)}" cy="${f.sy(my).toFixed(1)}" r="5"/>`;
    $(id).innerHTML = s;
    const turn = Math.abs(thetaDot) < 0.01 && Math.abs(q) > 0.01;
    $('c3-rates-log').textContent = `φ̇ = ${fmt(phiDot, 3)}, θ̇ = ${fmt(thetaDot, 3)}, ψ̇ = ${fmt(psiDot, 3)} rad/s.`
      + (Math.abs(thetaD) > 80 ? ' Near θ = ±90°, tan θ and sec θ make the Euler rates huge for modest body rates.'
        : turn ? ' The pitch gyro reads q ≠ 0, yet the pitch angle is not changing: in a banked turn, part of the heading rate shows up about the wing axis.'
          : phiD === 0 && thetaD === 0 ? ' With φ = θ = 0, the Euler rates equal the body rates.' : '');
    pressGroup(buttons, Object.keys(presets).find((key) => presets[key].join() === [phiD, thetaD, p, q, r].join()) ?? '', 'k');
  }
  for (const k of keys) el[k].addEventListener('input', draw);
  buttons.forEach((b) => b.addEventListener('click', () => {
    presets[b.dataset.k].forEach((v, i) => { el[keys[i]].value = v; });
    draw();
  }));
  draw();
}

/* Figure 3: inertial coupling with no applied moments */
{
  const id = 'c3-coupling';
  const J = { Jx: 0.8244, Jy: 1.135, Jz: 1.759 };
  let jxz = 0.1204;
  const buttons = document.querySelectorAll('[data-j]');
  function gammas(Jxz) {
    const { Jx, Jy, Jz } = J;
    const G = Jx * Jz - Jxz * Jxz;
    return {
      G1: Jxz * (Jx - Jy + Jz) / G, G2: (Jz * (Jz - Jy) + Jxz * Jxz) / G, G5: (Jz - Jx) / Jy, G6: Jxz / Jy, G7: ((Jx - Jy) * Jx + Jxz * Jxz) / G,
    };
  }
  function draw() {
    const p0 = Number($('c3-p0').value);
    const r0 = Number($('c3-r0').value);
    $('c3-p0-out').textContent = `${fmt(p0, 1)} rad/s`;
    $('c3-r0-out').textContent = `${fmt(r0, 1)} rad/s`;
    const g = gammas(jxz);
    const deriv = ([p, q, r]) => [g.G1 * p * q - g.G2 * q * r, g.G5 * p * r - g.G6 * (p * p - r * r), g.G7 * p * q - g.G1 * q * r];
    let x = [p0, 0, r0];
    const dt = 0.01;
    const series = [[], [], []];
    for (let t = 0; t <= 4.0001; t += dt) {
      x.forEach((v, i) => series[i].push([t, v]));
      x = rk4(deriv, x, dt);
    }
    const ymax = Math.max(0.5, ...series.flat().map(([, v]) => Math.abs(v))) * 1.1;
    const step = ymax > 2 ? 1 : 0.5;
    const yt = [];
    for (let v = -Math.floor(ymax / step) * step; v <= ymax; v += step) yt.push(+v.toFixed(2));
    const f = frame({ id, x: 70, y: 20, w: 470, h: 200, xr: [0, 4], yr: [-ymax, ymax], xt: [0, 1, 2, 3, 4], yt, fx: (v) => `${v} s`, xl: 'time', yl: 'rate (rad/s)' });
    let s = f.svg;
    s += line(f, series[0], 'b') + line(f, series[1], 'r') + line(f, series[2], 'd');
    const last = (i) => series[i].at(-1)[1];
    const tags = [['p roll', last(0), 'el b'], ['q pitch', last(1), 'el r'], ['r yaw', last(2), 'el']];
    tags.sort((a, b) => b[1] - a[1]);
    let prev = -Infinity;
    for (const [name, v, cls] of tags) {
      let y = f.sy(v) + 4;
      if (y - prev < 15) y = prev + 15;
      prev = y;
      s += svgTxt(552, y, name, cls, 'start');
    }
    $(id).innerHTML = s;
    pressGroup(buttons, jxz ? 'aero' : 'zero', 'j');
    const qMax = Math.max(...series[1].map(([, v]) => Math.abs(v)));
    const rMax = Math.max(...series[2].map(([, v]) => Math.abs(v - r0)));
    $('c3-coupling-log').textContent = `Over 4 s, |q| reaches ${fmt(qMax, 2)} rad/s and r changes by up to ${fmt(rMax, 2)} rad/s with no applied moment. Γ₁ = ${fmt(g.G1, 3)}, Γ₂ = ${fmt(g.G2, 3)}, Γ₅ = ${fmt(g.G5, 3)}, Γ₆ = ${fmt(g.G6, 3)}, Γ₇ = ${fmt(g.G7, 3)}.`;
  }
  $('c3-p0').addEventListener('input', draw);
  $('c3-r0').addEventListener('input', draw);
  buttons.forEach((b) => b.addEventListener('click', () => { jxz = b.dataset.j === 'aero' ? 0.1204 : 0; draw(); }));
  draw();
}

/* Figure 4: structure of the 12-state model */
drawDiagram('c3-structure', {
  w: 680, h: 270,
  nodes: [
    { id: 'f', x: 56, y: 70, w: 72, h: 42, label: 'Forces', kind: 'ext' },
    { id: 'td', x: 250, y: 70, w: 190, h: 42, label: 'Translational dynamics' },
    { id: 'pk', x: 500, y: 70, w: 170, h: 42, label: 'Position kinematics' },
    { id: 'm', x: 56, y: 200, w: 72, h: 42, label: 'Moments', kind: 'ext' },
    { id: 'rd', x: 250, y: 200, w: 190, h: 42, label: 'Rotational dynamics' },
    { id: 'ak', x: 500, y: 200, w: 170, h: 42, label: 'Attitude kinematics' },
  ],
  edges: [
    { from: 'f', fs: 'r', to: 'td', ts: 'l', label: 'f' },
    { from: 'td', fs: 'r', to: 'pk', ts: 'l', label: 'u, v, w' },
    { from: 'm', fs: 'r', to: 'rd', ts: 'l', label: 'l, m, n' },
    { from: 'rd', fs: 'r', to: 'ak', ts: 'l', label: 'p, q, r' },
    { from: 'rd', fs: 't', to: 'td', ts: 'b', label: 'p, q, r', ls: 'r', r: true },
    { from: 'ak', fs: 't', to: 'pk', ts: 'b', label: 'φ, θ, ψ', ls: 'r', r: true },
  ],
  notes: [
    { x: 622, y: 64, text: 'pn, pe, pd', a: 'start' },
    { x: 622, y: 194, text: 'φ, θ, ψ', a: 'start' },
    { x: 250, y: 258, text: 'body-frame rates', c: 'm' },
    { x: 500, y: 258, text: 'inertial position and attitude', c: 'm' },
  ],
});
{
  const svg = $('c3-structure');
  svg.insertAdjacentHTML('beforeend', '<path class="e" d="M585,70H612" marker-end="url(#c3-structure-arrow-ink)"/><path class="e" d="M585,200H612" marker-end="url(#c3-structure-arrow-ink)"/>');
}
