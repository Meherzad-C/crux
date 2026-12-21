import { $, arrow, arrowDefs, drawDiagram, fmt, frame, line, readNumber, samples, svgTxt } from '../figures.js';

const G = 9.81;
const isa = (h) => 1.225 * (1 - 2.25577e-5 * h) ** 4.25588;

/* Figure 1: engine classification */
drawDiagram('c6-classes', {
  w: 680, h: 270,
  nodes: [
    { id: 'all', x: 340, y: 30, h: 32, label: 'Aircraft engines' },
    { id: 'nab', x: 170, y: 100, h: 32, label: 'Non-air-breathing' },
    { id: 'ab', x: 500, y: 100, h: 32, label: 'Air-breathing' },
    { id: 'rk', x: 54, y: 172, h: 32, label: 'Rocket' },
    { id: 'el', x: 150, y: 172, h: 32, label: 'Electric', hl: 1 },
    { id: 'so', x: 258, y: 172, h: 32, label: 'Solar', hl: 1 },
    { id: 'pi', x: 390, y: 172, h: 32, label: 'Piston', hl: 1 },
    { id: 'gt', x: 560, y: 172, h: 32, label: 'Gas turbine' },
    { id: 'tj', x: 380, y: 244, h: 30, label: 'Turbojet' },
    { id: 'tf', x: 478, y: 244, h: 30, label: 'Turbofan' },
    { id: 'tp', x: 580, y: 244, h: 30, label: 'Turboprop', hl: 1 },
  ],
  edges: [
    { from: 'all', fs: 'b', to: 'nab', ts: 't' },
    { from: 'all', fs: 'b', to: 'ab', ts: 't' },
    { from: 'nab', fs: 'b', to: 'rk', ts: 't' },
    { from: 'nab', fs: 'b', to: 'el', ts: 't' },
    { from: 'nab', fs: 'b', to: 'so', ts: 't' },
    { from: 'ab', fs: 'b', to: 'pi', ts: 't' },
    { from: 'ab', fs: 'b', to: 'gt', ts: 't' },
    { from: 'gt', fs: 'b', to: 'tj', ts: 't' },
    { from: 'gt', fs: 'b', to: 'tf', ts: 't' },
    { from: 'gt', fs: 'b', to: 'tp', ts: 't' },
  ],
  notes: [
    { x: 660, y: 212, text: '+ turboshaft', c: 'm', a: 'end' },
    { x: 20, y: 244, text: 'highlighted: drives a propeller', r: 1, a: 'start' },
  ],
});

/* Figure 2: hover calculator from momentum theory */
{
  const el = { m: $('c6-m'), d: $('c6-d'), n: $('c6-n'), alt: $('c6-alt') };
  const presets = { quad: [1.24, 0.24, 4], heli: [200, 4, 1], fan: [50, 0.6, 1] };
  const draw = () => {
    const m = readNumber(el.m);
    const d = readNumber(el.d);
    const n = Number(el.n.value);
    const alt = Number(el.alt.value);
    const rho = isa(alt);
    $('c6-alt-out').value = `${fmt(alt)} m`;
    const f = frame({ id: 'c6-hover', x: 76, y: 16, w: 560, h: 250, xr: [1, 3000], yr: [0.5, 100], lx: true, ly: true,
      xt: [1, 10, 100, 1000], yt: [1, 10, 100], fx: (v) => fmt(v), fy: (v) => fmt(v),
      xl: 'disk loading (kg of aircraft per m² of disk, log scale)', yl: 'ideal power loading (kg/kW)', yo: 48 });
    let s = '';
    const bands = [[10, 50, 'helicopters', 'b'], [50, 150, 'tilt rotors', ''], [150, 2500, 'fans', 'g']];
    for (const [a, b, name, tone] of bands) {
      s += `<rect class="area ${tone}" x="${f.sx(a).toFixed(1)}" y="16" width="${(f.sx(b) - f.sx(a)).toFixed(1)}" height="250" opacity="0.55"/>`;
      s += svgTxt(((f.sx(a) + f.sx(b)) / 2).toFixed(1), 32, name, 'el m');
    }
    s += f.svg;
    const pl = (dl) => 1000 / G * Math.sqrt(2 * rho / (dl * G));
    s += line(f, samples((x) => x, 0, 3.48, 80).map(([x]) => [10 ** x, pl(10 ** x)]), '');
    s += svgTxt(630, 58, `ideal L/P = √(2ρ/(L/A)) at ${fmt(alt)} m`, 'el', 'end');
    const ok = [m, d].every(Number.isFinite);
    if (ok) {
      const A = n * Math.PI * d * d / 4;
      const L = m * G;
      const dl = m / A;
      const P = L ** 1.5 / Math.sqrt(2 * rho * A);
      const ve = Math.sqrt(2 * L / (rho * A));
      const plv = m / (P / 1000);
      if (dl >= 1 && dl <= 3000) {
        s += `<circle class="dot" cx="${f.sx(dl).toFixed(1)}" cy="${f.sy(plv).toFixed(1)}" r="7"/>`;
        s += svgTxt((f.sx(dl) + 11).toFixed(1), (f.sy(plv) - 8).toFixed(1), 'your aircraft', 'el r', 'start');
      }
      $('c6-dl').textContent = `${fmt(dl, dl < 10 ? 1 : 0)} kg/m²`;
      $('c6-p').textContent = P < 1000 ? `${fmt(P)} W` : `${fmt(P / 1000, 1)} kW`;
      $('c6-pl').textContent = `${fmt(plv, 1)} kg/kW`;
      $('c6-ve').textContent = `${fmt(ve, 1)} m/s`;
      $('c6-hover-log').textContent = `${n} rotor${n > 1 ? 's' : ''} of ${fmt(d, 2)} m give ${fmt(A, 3)} m² of disk. Holding ${fmt(L, 1)} N needs an ideal ${P < 1000 ? `${fmt(P)} W` : `${fmt(P / 1000, 2)} kW`}, with the wake leaving at ${fmt(ve, 1)} m/s. `
        + `Doubling the rotor diameter would cut that power by about 50%; flying at 3,000 m instead of sea level raises it by about ${fmt((Math.sqrt(1.225 / isa(3000)) - 1) * 100)}%.`
        + (dl < 1 || dl > 3000 ? ' (Off the chart.)' : '');
    } else {
      for (const k of ['c6-dl', 'c6-p', 'c6-pl', 'c6-ve']) $(k).textContent = '–';
      $('c6-hover-log').textContent = 'Enter a mass and a rotor diameter greater than zero.';
    }
    $('c6-hover').innerHTML = s;
  };
  for (const k of ['m', 'd', 'n', 'alt']) el[k].addEventListener(k === 'n' ? 'change' : 'input', draw);
  for (const button of document.querySelectorAll('[data-h]')) {
    button.addEventListener('click', () => {
      [el.m.value, el.d.value, el.n.value] = presets[button.dataset.h];
      draw();
    });
  }
  draw();
}

/* Figure 3: torque over a four-stroke cycle */
{
  const single = (deg) => {
    const t = ((deg % 720) + 720) % 720;
    if (t < 180) return -0.12;
    if (t < 360) return -0.55 * Math.sin((t - 180) * Math.PI / 180);
    if (t < 540) return 3.6 * Math.sin((t - 360) * Math.PI / 180) ** 1.4;
    return -0.18;
  };
  let mean = 0;
  for (let t = 0; t < 720; t += 1) mean += single(t) / 720;
  const engine = (n) => (deg) => {
    let sum = 0;
    for (let k = 0; k < n; k += 1) sum += single(deg + k * 720 / n);
    return sum / n / mean;
  };
  const f = frame({ id: 'c6-torque', x: 70, y: 40, w: 560, h: 200, xr: [0, 720], yr: [-2, 11], xt: [0, 180, 360, 540, 720], yt: [-2, 0, 2, 4, 6, 8, 10],
    fx: (v) => `${v}°`, xl: 'crank angle over one cycle', yl: 'torque ÷ mean torque', yo: 46 });
  let s = f.svg;
  s += `<line class="ax" stroke-dasharray="2 3" x1="70" x2="630" y1="${f.sy(1).toFixed(1)}" y2="${f.sy(1).toFixed(1)}"/>`;
  s += line(f, samples(engine(1), 0, 720, 360), '');
  s += line(f, samples(engine(2), 0, 720, 360), 'b d');
  s += line(f, samples(engine(4), 0, 720, 360), 'r');
  const phases = [['intake', 90], ['compression', 270], ['power', 450], ['exhaust', 630]];
  for (const [p, a] of phases) s += svgTxt(f.sx(a).toFixed(1), 26, p, 'el m');
  s += svgTxt(636, (f.sy(1) + 4).toFixed(1), 'mean', 'tk', 'start');
  const lg = [['', '1 cylinder'], ['b d', '2 cylinders'], ['r', '4 cylinders']];
  lg.forEach(([cls, t], i) => {
    const x = 120 + i * 170;
    s += `<line class="ln ${cls}" x1="${x}" x2="${x + 28}" y1="300" y2="300"/>${svgTxt(x + 36, 304, t, 'el', 'start')}`;
  });
  $('c6-torque').innerHTML = s;
}

/* Figure 4: gas turbine core and its three uses */
drawDiagram('c6-turbine-fig', {
  w: 680, h: 300,
  nodes: [
    { id: 'in', x: 56, y: 150, h: 40, label: 'Inlet' },
    { id: 'co', x: 168, y: 150, h: 40, label: 'Compressor' },
    { id: 'bu', x: 290, y: 150, h: 40, label: 'Burner', hl: 1 },
    { id: 'tu', x: 404, y: 150, h: 40, label: 'Turbine' },
    { id: 'no', x: 590, y: 150, h: 40, label: 'Nozzle' },
    { id: 'fan', x: 168, y: 54, h: 40, label: 'Fan: bypass air\naround the core' },
    { id: 'gb', x: 540, y: 254, h: 40, label: 'Gearbox → propeller\nor rotor' },
  ],
  edges: [
    { from: 'in', fs: 'r', to: 'co', ts: 'l' },
    { from: 'co', fs: 'r', to: 'bu', ts: 'l' },
    { from: 'bu', fs: 'r', to: 'tu', ts: 'l', r: 1 },
    { from: 'tu', fs: 'r', to: 'no', ts: 'l', label: 'turbojet thrust' },
    { from: 'tu', fs: 'b', fo: -18, to: 'co', ts: 'b', mid: 210, label: 'shaft drives the compressor', ls: 'b' },
    { from: 'tu', fs: 't', to: 'fan', ts: 'r', label: 'turbofan' },
    { from: 'tu', fs: 'b', fo: 18, to: 'gb', ts: 't', label: 'turboprop, turboshaft' },
  ],
  notes: [{ x: 290, y: 116, text: 'fuel + air burn', c: 'm' }],
});

/* Figure 5: solar and fuel-cell energy loop */
drawDiagram('c6-solar', {
  w: 680, h: 290,
  nodes: [
    { id: 'sun', x: 70, y: 56, h: 42, kind: 'ext', label: 'Sunlight\n≈ 1 kW/m²' },
    { id: 'pv', x: 240, y: 56, h: 40, label: 'Solar cells' },
    { id: 'mo', x: 570, y: 56, h: 40, label: 'Motors and\npropellers', hl: 1 },
    { id: 'ely', x: 240, y: 160, h: 40, label: 'Electrolyser' },
    { id: 'gas', x: 410, y: 160, h: 34, kind: 'store', label: 'H₂ + O₂' },
    { id: 'fc', x: 570, y: 160, h: 40, label: 'Fuel cell' },
    { id: 'wat', x: 240, y: 252, h: 30, kind: 'store', label: 'Water' },
  ],
  edges: [
    { from: 'sun', fs: 'r', to: 'pv', ts: 'l' },
    { from: 'pv', fs: 'r', to: 'mo', ts: 'l', label: 'power by day' },
    { from: 'pv', fs: 'b', to: 'ely', ts: 't', label: 'surplus' },
    { from: 'ely', fs: 'r', to: 'gas', ts: 'l', label: 'split' },
    { from: 'gas', fs: 'r', to: 'fc', ts: 'l' },
    { from: 'fc', fs: 't', to: 'mo', ts: 'b', label: 'power by night', r: 1 },
    { from: 'fc', fs: 'b', to: 'wat', ts: 'r', label: 'water returned' },
    { from: 'wat', fs: 't', to: 'ely', ts: 'b' },
  ],
});

/* Figure 6: propeller velocity triangles and efficiency */
{
  const id = 'c6-prop';
  let s = arrowDefs(id);
  const base = 220;
  const vn = 70;
  const stations = [['hub', 34], ['mid-blade', 90], ['tip', 160]];
  let x = 20;
  for (const [name, vt] of stations) {
    s += arrow(id, x, base, x + vt, base) + svgTxt(x + vt / 2, base + 18, `ωr`, 'el', 'middle');
    s += arrow(id, x + vt, base, x + vt, base - vn, 'b');
    s += `<line class="vec" x1="${x}" y1="${base}" x2="${x + vt}" y2="${base - vn}"/>`;
    const phi = Math.atan2(vn, vt) * 180 / Math.PI;
    s += svgTxt(x + vt / 2, base - vn - 16, `${name}: ${fmt(phi)}°`, 'el r');
    x += vt + 28;
  }
  s += svgTxt(20, 44, 'forward speed V (support) is the same at every station;', 'el m', 'start');
  s += svgTxt(20, 60, 'rotation ωr grows with radius, so the flow angle flattens', 'el m', 'start');
  s += svgTxt(20, 272, 'velocity triangles along one blade', 'el m', 'start');
  const f = frame({ id, x: 420, y: 30, w: 240, h: 190, xr: [0, 2], yr: [0, 1], xt: [0, 1, 2], yt: [0, 0.5, 1],
    fx: (v) => (v === 1 ? 'design' : v === 0 ? '0' : '2×'), fy: (v) => `${v * 100}%`, xl: 'airspeed', yl: 'propeller efficiency', yo: 40 });
  const eta = (v) => (v <= 1 ? 0.8 * (1 - (1 - v) ** 2) : Math.max(0, 0.8 * (1 - ((v - 1) / 0.7) ** 2)));
  s += f.svg + line(f, samples(eta, 0, 1.7, 100), 'r');
  s += `<circle class="dot" cx="${f.sx(1)}" cy="${f.sy(0.8)}" r="5"/>${svgTxt(f.sx(1), f.sy(0.8) - 12, 'choose cruise here', 'el r')}`;
  $(id).innerHTML = s;
}
