import { $, D2R, R2D, drawDiagram, fmt, frame, gauss, line, rng, svgTxt } from '../figures.js';

const G = 9.81;

/* Small dense-matrix helpers for the EKF. */
const mul = (A, B) => A.map((row) => B[0].map((_, j) => row.reduce((s, v, k) => s + v * B[k][j], 0)));
const T = (A) => A[0].map((_, j) => A.map((row) => row[j]));
const add = (A, B) => A.map((row, i) => row.map((v, j) => v + B[i][j]));
function inv3(M) {
  const [[a, b, c], [d, e, f], [g, h, i]] = M;
  const A = e * i - f * h;
  const B = -(d * i - f * g);
  const C = d * h - e * g;
  const det = a * A + b * B + c * C;
  return [
    [A / det, -(b * i - c * h) / det, (b * f - c * e) / det],
    [B / det, (a * i - c * g) / det, -(a * f - c * d) / det],
    [C / det, -(a * h - b * g) / det, (a * e - b * d) / det],
  ];
}

/* Figure 1: low-pass filter trade-off */
{
  const id = 'c8-lpffig';
  const Ts = 0.01;
  const truth = (t) => 0.3 * Math.sin(2 * Math.PI * 0.4 * t) + 0.12 * Math.sin(2 * Math.PI * 1.3 * t + 1);
  function draw() {
    const alpha = Number($('c8-alpha').value);
    const sigma = Number($('c8-noise').value);
    $('c8-alpha-out').textContent = fmt(alpha, 2);
    $('c8-noise-out').textContent = `${fmt(sigma, 2)} rad/s`;
    const rand = rng(11);
    let y = 0;
    let yClean = 0;
    const tr = [];
    const meas = [];
    const est = [];
    let eNoise = 0;
    let eLag = 0;
    let n = 0;
    for (let k = 0; k <= 500; k += 1) {
      const t = k * Ts;
      const u = truth(t) + sigma * gauss(rand);
      y = alpha * y + (1 - alpha) * u;
      yClean = alpha * yClean + (1 - alpha) * truth(t);
      tr.push([t, truth(t)]);
      if (k % 2 === 0) meas.push([t, u]);
      est.push([t, y]);
      if (t > 1) {
        eNoise += (y - yClean) ** 2;
        eLag += (yClean - truth(t)) ** 2;
        n += 1;
      }
    }
    const f = frame({ id, x: 70, y: 16, w: 560, h: 200, xr: [0, 5], yr: [-0.8, 0.8], xt: [0, 1, 2, 3, 4, 5], yt: [-0.8, -0.4, 0, 0.4, 0.8], fx: (v) => `${v} s`, fy: (v) => fmt(v, 1), xl: 'time', yl: 'roll rate (rad/s)' });
    let s = f.svg;
    s += meas.map(([t, v]) => `<circle cx="${f.sx(t).toFixed(1)}" cy="${f.sy(Math.max(-0.8, Math.min(0.8, v))).toFixed(1)}" r="1.4" fill="var(--muted)" opacity="0.6"/>`).join('');
    s += line(f, tr, 'd') + line(f, est, 'r');
    s += svgTxt(636, 40, 'gyro samples', 'el m', 'end') + svgTxt(636, 56, 'truth (dashed)', 'el', 'end') + svgTxt(636, 72, 'LPF estimate', 'el r', 'end');
    $(id).innerHTML = s;
    const a = alpha > 0 ? -Math.log(alpha) / Ts : Infinity;
    $('c8-lpffig-log').textContent = `Cut-off a = ${Number.isFinite(a) ? fmt(a, 1) : '∞'} rad/s (${Number.isFinite(a) ? fmt(a / (2 * Math.PI), 2) : '∞'} Hz). RMS error from leftover noise ${fmt(Math.sqrt(eNoise / n), 3)} rad/s; from lag ${fmt(Math.sqrt(eLag / n), 3)} rad/s.`;
  }
  $('c8-alpha').addEventListener('input', draw);
  $('c8-noise').addEventListener('input', draw);
  draw();
}

/* Figure 2: one-state continuous-discrete Kalman filter */
{
  const id = 'c8-kffig';
  function draw() {
    const Q = 10 ** Number($('c8-q').value);
    const sigma = Number($('c8-r').value);
    const Tg = Number($('c8-tgps').value);
    $('c8-q-out').textContent = `${fmt(Q, Q < 0.1 ? 3 : 2)} m²/s`;
    $('c8-r-out').textContent = `${fmt(sigma, 1)} m`;
    $('c8-tgps-out').textContent = `${fmt(Tg, 1)} s`;
    const R = sigma * sigma;
    const rand = rng(5);
    const dt = 0.01;
    let x = 0;
    let xdr = 0;
    let xh = 0;
    let P = 4;
    let nextGps = Tg;
    const dr = [];
    const kf = [];
    const band = [];
    const fixes = [];
    let sq = 0;
    let cnt = 0;
    for (let k = 0; k <= 3000; k += 1) {
      const t = k * dt;
      const v = 15 + 2 * Math.sin(0.3 * t);
      const vm = v + 0.3 + 0.2 * gauss(rand);
      // propagate
      x += v * dt;
      xdr += vm * dt;
      xh += vm * dt;
      P += Q * dt;
      if (t >= nextGps - 1e-9) {
        const y = x + sigma * gauss(rand);
        fixes.push([t, y - x]);
        const L = P / (P + R);
        xh += L * (y - xh);
        P *= (1 - L);
        nextGps += Tg;
      }
      if (k % 5 === 0) {
        dr.push([t, xdr - x]);
        kf.push([t, xh - x]);
        band.push([t, 2 * Math.sqrt(P)]);
      }
      if (t > 5) { sq += (xh - x) ** 2; cnt += 1; }
    }
    const f = frame({ id, x: 70, y: 16, w: 496, h: 210, xr: [0, 30], yr: [-12, 12], xt: [0, 5, 10, 15, 20, 25, 30], yt: [-12, -6, 0, 6, 12], fx: (v) => `${v} s`, xl: 'time', yl: 'position error (m)' });
    let s = f.svg;
    const top = band.map(([t, b]) => `${f.sx(t).toFixed(1)},${f.sy(Math.min(12, b)).toFixed(1)}`);
    const bot = band.slice().reverse().map(([t, b]) => `${f.sx(t).toFixed(1)},${f.sy(Math.max(-12, -b)).toFixed(1)}`);
    s += `<path class="area" d="M${top.join('L')}L${bot.join('L')}Z"/>`;
    s += fixes.map(([t, e]) => `<circle class="dot b" cx="${f.sx(t).toFixed(1)}" cy="${f.sy(Math.max(-12, Math.min(12, e))).toFixed(1)}" r="3"/>`).join('');
    s += line(f, dr, 'd') + line(f, kf, 'r');
    s += svgTxt(574, f.sy(Math.min(11, dr.at(-1)[1])) + 4, 'dead', 'el', 'start') + svgTxt(574, f.sy(Math.min(11, dr.at(-1)[1])) + 19, 'reckoning', 'el', 'start');
    s += svgTxt(574, f.sy(0) + 4, 'Kalman', 'el r', 'start') + svgTxt(574, f.sy(0) + 20, '± 2√P', 'el m', 'start');
    s += svgTxt(574, f.sy(-9), 'GPS fixes', 'el b', 'start');
    $(id).innerHTML = s;
    $('c8-kffig-log').textContent = `After 5 s, Kalman RMS error ${fmt(Math.sqrt(sq / cnt), 2)} m against GPS σ = ${fmt(sigma, 1)} m; dead reckoning has drifted ${fmt(dr.at(-1)[1], 1)} m. Steady gain at a fix ≈ ${fmt(1 - R / (R + (band.at(-1)[1] / 2) ** 2 + Q * Tg), 2)}.`;
  }
  for (const k of ['q', 'r', 'tgps']) $(`c8-${k}`).addEventListener('input', draw);
  draw();
}

/* Figure 3: attitude EKF versus accelerometer inversion */
{
  const id = 'c8-attfig';
  const Va = 25;
  const dt = 0.01;
  const sg = 0.13 * D2R;
  const sa = 0.0025 * G;
  function phiTrue(t, bank) {
    const ramp = (t0, t1, a, b) => (t <= t0 ? a : t >= t1 ? b : a + (b - a) * (t - t0) / (t1 - t0));
    if (t < 8) return 0;
    if (t < 25) return ramp(8, 10, 0, bank);
    if (t < 45) return ramp(25, 29, bank, -bank);
    return ramp(45, 48, -bank, 0);
  }
  function draw() {
    const bank = Number($('c8-bank').value) * D2R;
    const qa = Number($('c8-qa').value);
    $('c8-bank-out').textContent = `${fmt(bank * R2D, 0)}°`;
    $('c8-qa-out').textContent = fmt(qa, 3);
    const rand = rng(21);
    let xh = [0, 0];
    let P = [[0.05, 0], [0, 0.05]];
    const Qm = [[qa * qa, 0], [0, qa * qa]];
    const Rm = [[sa * sa, 0, 0], [0, sa * sa, 0], [0, 0, sa * sa]];
    let ly = 0;
    let lz = -G;
    const truth = [];
    const inv = [];
    const ekf = [];
    let eInv = 0;
    let eEkf = 0;
    let n = 0;
    let prevPhi = 0;
    for (let k = 0; k <= 6000; k += 1) {
      const t = k * dt;
      const phi = phiTrue(t, bank);
      const phiDot = (phi - prevPhi) / dt;
      prevPhi = phi;
      const psiDot = G * Math.tan(phi) / Va;
      const p = k ? phiDot : 0;
      const q = Math.sin(phi) * psiDot;
      const r = Math.cos(phi) * psiDot;
      // Sensors (theta = 0, coordinated): accelerometer model evaluated at truth
      const ym = [0 + sa * gauss(rand), r * Va - G * Math.sin(phi) + sa * gauss(rand), -q * Va - G * Math.cos(phi) + sa * gauss(rand)];
      const pm = p + 0.5 * D2R + sg * gauss(rand);
      const qm = q - 0.3 * D2R + sg * gauss(rand);
      const rm = r + sg * gauss(rand);
      // Accelerometer inversion
      ly = 0.9 * ly + 0.1 * ym[1];
      lz = 0.9 * lz + 0.1 * ym[2];
      const phiInv = Math.atan2(-ly, -lz);
      // EKF predict
      const [ph, th] = xh;
      const fx = [pm + qm * Math.sin(ph) * Math.tan(th) + rm * Math.cos(ph) * Math.tan(th), qm * Math.cos(ph) - rm * Math.sin(ph)];
      const A = [
        [qm * Math.cos(ph) * Math.tan(th) - rm * Math.sin(ph) * Math.tan(th), (qm * Math.sin(ph) + rm * Math.cos(ph)) / Math.cos(th) ** 2],
        [-qm * Math.sin(ph) - rm * Math.cos(ph), 0],
      ];
      xh = [ph + dt * fx[0], th + dt * fx[1]];
      P = add(P, mul([[dt, 0], [0, dt]], add(add(mul(A, P), mul(P, T(A))), Qm)));
      // EKF update with accelerometers
      const [p2, t2] = xh;
      const h = [qm * Va * Math.sin(t2) + G * Math.sin(t2), rm * Va * Math.cos(t2) - pm * Va * Math.sin(t2) - G * Math.cos(t2) * Math.sin(p2), -qm * Va * Math.cos(t2) - G * Math.cos(t2) * Math.cos(p2)];
      const C = [
        [0, qm * Va * Math.cos(t2) + G * Math.cos(t2)],
        [-G * Math.cos(p2) * Math.cos(t2), -rm * Va * Math.sin(t2) - pm * Va * Math.cos(t2) + G * Math.sin(p2) * Math.sin(t2)],
        [G * Math.sin(p2) * Math.cos(t2), (qm * Va + G * Math.cos(p2)) * Math.sin(t2)],
      ];
      const S = add(mul(mul(C, P), T(C)), Rm);
      const L = mul(mul(P, T(C)), inv3(S));
      const innov = ym.map((v, i) => [v - h[i]]);
      const dx = mul(L, innov);
      xh = [xh[0] + dx[0][0], xh[1] + dx[1][0]];
      const LC = mul(L, C);
      P = mul([[1 - LC[0][0], -LC[0][1]], [-LC[1][0], 1 - LC[1][1]]], P);
      if (k % 10 === 0) {
        truth.push([t, phi * R2D]);
        inv.push([t, phiInv * R2D]);
        ekf.push([t, xh[0] * R2D]);
      }
      eInv += (phiInv - phi) ** 2;
      eEkf += (xh[0] - phi) ** 2;
      n += 1;
    }
    const ym = Math.ceil(bank * R2D / 10) * 10 + 10;
    const f = frame({ id, x: 70, y: 16, w: 520, h: 210, xr: [0, 60], yr: [-ym, ym], xt: [0, 10, 20, 30, 40, 50, 60], yt: [-ym, -ym / 2, 0, ym / 2, ym], fx: (v) => `${v} s`, xl: 'time', yl: 'roll φ (°)' });
    let s = f.svg + line(f, truth, 'd') + line(f, inv, 'b') + line(f, ekf, 'r');
    s += svgTxt(598, f.sy(0) - 6, 'inversion', 'el b', 'start') + svgTxt(598, 40, 'EKF', 'el r', 'start') + svgTxt(598, 56, 'truth (dashed)', 'el', 'start');
    $(id).innerHTML = s;
    $('c8-attfig-log').textContent = `RMS roll error over the flight: accelerometer inversion ${fmt(Math.sqrt(eInv / n) * R2D, 1)}°, EKF ${fmt(Math.sqrt(eEkf / n) * R2D, 2)}°.`;
  }
  $('c8-bank').addEventListener('input', draw);
  $('c8-qa').addEventListener('input', draw);
  draw();
}

/* Figure 4: GPS-smoothing EKF structure */
drawDiagram('c8-gpsfig', {
  w: 680, h: 270,
  nodes: [
    { id: 'in', x: 92, y: 60, w: 150, h: 42, label: 'Vₐ, q, r, φ, θ', kind: 'ext' },
    { id: 'pred', x: 290, y: 60, w: 160, h: 42, label: 'Predict: f(x, u)' },
    { id: 'gps', x: 92, y: 170, w: 150, h: 42, label: 'GPS at 1 Hz', kind: 'ext' },
    { id: 'wind', x: 92, y: 236, w: 150, h: 42, label: 'Wind triangle = 0', kind: 'ext' },
    { id: 'upd', x: 290, y: 200, w: 160, h: 42, label: 'Update: Lᵢ, P' },
    { id: 'x', x: 530, y: 130, w: 260, h: 48, label: 'pₙ, pₑ, Vg, χ, wₙ, wₑ, ψ', hl: true },
  ],
  edges: [
    { from: 'in', fs: 'r', to: 'pred', ts: 'l', label: 'fast inputs' },
    { from: 'pred', fs: 'r', to: 'x', ts: 't', fo: 0, tO: -60 },
    { from: 'gps', fs: 'r', to: 'upd', ts: 'l', tO: -10, label: 'pₙ, pₑ, Vg, χ' },
    { from: 'wind', fs: 'r', to: 'upd', ts: 'l', tO: 12, label: 'pseudo' , ls: 'b' },
    { from: 'upd', fs: 'r', to: 'x', ts: 'b', tO: -60, r: true },
  ],
  notes: [
    { x: 530, y: 190, text: 'seven-state estimate', c: 'm' },
    { x: 530, y: 210, text: 'wind and heading for guidance', c: 'm' },
  ],
});
