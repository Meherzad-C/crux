import { $, arrow, arrowDefs, drawDiagram, fmt, frame, line, pressGroup, readNumber, samples, svgTxt } from '../figures.js';

const G = 9.81;

/* Figure 1: families of launch */
drawDiagram('c17-methods', {
  w: 680, h: 300,
  nodes: [
    { id: 'h', x: 100, y: 50, h: 46, label: 'Runway takeoff\n(HTOL)' },
    { id: 'a', x: 340, y: 50, h: 46, label: 'Assisted launch', hl: 1 },
    { id: 'v', x: 580, y: 50, h: 46, label: 'Vertical takeoff\n(VTOL)' },
    { id: 'r', x: 215, y: 150, h: 40, label: 'Rail launchers' },
    { id: 'z', x: 360, y: 150, h: 40, label: 'Zero length' },
    { id: 'o', x: 490, y: 150, h: 40, label: 'Other' },
  ],
  edges: [
    { from: 'a', fs: 'b', to: 'r', ts: 't' },
    { from: 'a', fs: 'b', to: 'z', ts: 't' },
    { from: 'a', fs: 'b', to: 'o', ts: 't' },
  ],
  notes: [
    { x: 100, y: 108, text: 'large and medium UAVs', c: 'm' },
    { x: 100, y: 128, text: 'Global Hawk, Predator,', c: 'm' },
    { x: 100, y: 146, text: 'Reaper', c: 'm' },
    { x: 215, y: 196, text: 'bungee' },
    { x: 215, y: 214, text: 'pneumatic' },
    { x: 215, y: 232, text: 'hydraulic-pneumatic' },
    { x: 360, y: 196, text: 'rocket-assisted (RATO)' },
    { x: 360, y: 214, text: 'tube launch' },
    { x: 490, y: 196, text: 'hand · truck' },
    { x: 490, y: 214, text: 'rotary · flywheel' },
    { x: 490, y: 232, text: 'air launch' },
    { x: 595, y: 108, text: 'thrust > weight', c: 'm' },
    { x: 595, y: 128, text: 'helicopters,', c: 'm' },
    { x: 595, y: 146, text: 'multicopters', c: 'm' },
    { x: 340, y: 284, text: 'small and medium UAVs, no runway needed', r: 1 },
  ],
});

/* Figure 2: speed against stroke */
{
  const f = frame({ id: 'c17-vs', x: 70, y: 16, w: 560, h: 220, xr: [0, 25], yr: [0, 80], xt: [0, 5, 10, 15, 20, 25], yt: [0, 20, 40, 60, 80], xl: 'stroke S (m)', yl: 'speed V (m/s)', yo: 40 });
  let s = f.svg;
  const n = 0.9;
  for (const [g, tone] of [[4, 'b'], [8, 'r'], [12, '']]) {
    const v = (S) => Math.sqrt(2 * g * G * S * n);
    s += line(f, samples(v, 0, 25, 160), tone);
    const xl = Math.min(24.5, (75 * 75) / (2 * g * G * n));
    s += svgTxt(f.sx(xl) - 4, f.sy(v(xl)) - 8, `${g} g`, `el ${tone}`.trim(), 'end');
  }
  const Sx = (41.12 ** 2) / (2 * 8 * G * n);
  s += `<line class="ax" stroke-dasharray="3 3" x1="${f.sx(0)}" x2="${f.sx(Sx).toFixed(1)}" y1="${f.sy(41.12).toFixed(1)}" y2="${f.sy(41.12).toFixed(1)}"/>`;
  s += `<line class="ax" stroke-dasharray="3 3" x1="${f.sx(Sx).toFixed(1)}" x2="${f.sx(Sx).toFixed(1)}" y1="${f.sy(41.12).toFixed(1)}" y2="${f.sy(0)}"/>`;
  s += `<circle class="dot o" cx="${f.sx(Sx).toFixed(1)}" cy="${f.sy(41.12).toFixed(1)}" r="5"/>`;
  s += svgTxt(f.sx(Sx) + 10, f.sy(41.12) + 18, `80 knots at 8 g: ${fmt(Sx, 1)} m`, 'el', 'start');
  s += svgTxt(f.sx(24.5), f.sy(6), 'efficiency n = 0.9', 'el m', 'end');
  $('c17-vs').innerHTML = s;
}

/* Figure 3: launcher calculator */
{
  const el = { m: $('c17-m'), v: $('c17-v'), s: $('c17-s'), n: $('c17-n'), gl: $('c17-gl') };
  const pBtns = document.querySelectorAll('[data-p]');
  const lBtns = document.querySelectorAll('[data-l]');
  let prof = 'const';
  const shapes = {
    const: { f: () => 1, name: 'constant force' },
    cord: { f: (x) => 2 * (1 - x), name: 'elastic cord' },
    hp: { f: (x) => (x < 0.15 ? 0.3 + 0.7 * x / 0.15 : 1) / 0.9475, name: 'tailored ramp and hold' },
  };
  const presets = {
    ex: [320, 25, 4.6, 0.97, 8], ref: [453.6, 41.12, 12, 0.9, 8], cat: [40, 26, 4, 0.95, 10], q47: [280, 20, 5.3, 0.96, 8], hand: [1.814, 9.96, 0.9, 1, 8],
  };
  const travel = (fn) => {
    let t = 0;
    let e = 0;
    const N = 4000;
    for (let i = 0; i < N; i += 1) {
      const x = (i + 0.5) / N;
      e += fn(x) / N;
      t += 1 / N / Math.sqrt(Math.max(1e-9, e));
    }
    return t;
  };
  const tConst = travel(shapes.const.f);
  const tTxt = (v) => (v >= 1 ? `${fmt(v, 2)} s` : `${fmt(v, 2)} s`);
  const fTxt = (F) => (F >= 1000 ? `${fmt(F / 1000, 1)} kN` : `${fmt(F)} N`);
  const draw = () => {
    const [m, V, S, n, gl] = ['m', 'v', 's', 'n', 'gl'].map((k) => readNumber(el[k]));
    if (![m, V, S, n, gl].every(Number.isFinite)) return;
    const a = V * V / (2 * S * n);
    const F = m * a;
    const ke = 0.5 * m * V * V;
    const shape = shapes[prof];
    const peakFactor = Math.max(...samples(shape.f, 0, 1, 200).map((p) => p[1]));
    const peakG = a * peakFactor / G;
    const t = V / a * travel(shape.f) / tConst;
    const Flim = m * gl * G;
    const top = Math.max(F * peakFactor, Flim) * 1.2;
    const unit = top >= 3000 ? 1000 : 1;
    const step = [0.5, 1, 2, 5, 10, 20, 50, 100, 200, 500, 1000].find((k) => top / unit / k <= 6) ?? 2000;
    const yt = [];
    for (let k = 0; k <= top / unit; k += step) yt.push(k);
    const xs = [0.5, 1, 2, 5, 10].find((k) => S / k <= 6);
    const xt = [];
    for (let k = 0; k <= S + 1e-9; k += xs) xt.push(+k.toFixed(2));
    const f = frame({ id: 'c17-calc', x: 80, y: 16, w: 550, h: 220, xr: [0, S], yr: [0, top / unit], xt, yt, fx: (v) => fmt(v, v % 1 ? 1 : 0), xl: 'stroke (m)', yl: `force (${unit === 1000 ? 'kN' : 'N'})`, yo: 46 });
    let s = f.svg;
    const pts = samples((x) => F * shape.f(x / S) / unit, 0, S, 200);
    const d = pts.map(([px, py], i) => `${i ? 'L' : 'M'}${f.sx(px).toFixed(1)},${f.sy(py).toFixed(1)}`).join('');
    s += `<path class="area b" d="${d}L${f.sx(S).toFixed(1)},${f.sy(0).toFixed(1)}L${f.sx(0).toFixed(1)},${f.sy(0).toFixed(1)}Z" ${f.clip}/>`;
    s += line(f, pts, 'b');
    s += `<line class="ax" stroke-dasharray="4 3" x1="${f.sx(0)}" x2="${f.sx(S).toFixed(1)}" y1="${f.sy(F / unit).toFixed(1)}" y2="${f.sy(F / unit).toFixed(1)}"/>`;
    s += `<line class="ge r d" x1="${f.sx(0)}" x2="${f.sx(S).toFixed(1)}" y1="${f.sy(Flim / unit).toFixed(1)}" y2="${f.sy(Flim / unit).toFixed(1)}"/>`;
    const near = Math.abs(f.sy(Flim / unit) - f.sy(F / unit)) < 16;
    s += svgTxt(f.sx(S) - 6, f.sy(Flim / unit) - 6, `${gl} g limit`, 'el r', 'end');
    s += svgTxt(f.sx(S) - (near ? 90 : 6), f.sy(F / unit) + 16, `average ${fTxt(F)}`, 'el', 'end');
    s += svgTxt(f.sx(S * 0.04), f.sy(0) - 12, `area = ½mV²/n = ${fmt(ke / n / 1000, ke / n < 1e4 ? 2 : 0)} kJ`, 'el m', 'start');
    $('c17-calc').innerHTML = s;
    $('c17-a').textContent = `${fmt(a / G, 1)} g`;
    $('c17-pk').textContent = `${fmt(peakG, 1)} g`;
    $('c17-t').textContent = tTxt(t);
    $('c17-ke').textContent = ke >= 1e4 ? `${fmt(ke / 1000)} kJ` : `${fmt(ke)} J`;
    const over = peakG > gl * 1.001;
    $('c17-calc-log').textContent = `a = V²/(2Sn) = ${fmt(V, 1)}² / (2 × ${fmt(S, 1)} × ${n}) = ${fmt(a, 1)} m/s² (${fmt(a / G, 1)} g); average force ${fTxt(F)}. With ${shape.name} the peak is ${fmt(peakG, 1)} g${over ? `, over the ${gl} g limit: lengthen the stroke to ${fmt(V * V * peakFactor / (2 * n * gl * G), 1)} m or change the profile` : `, within the ${gl} g limit`}.`;
    pressGroup(pBtns, prof, 'p');
    pressGroup(lBtns, Object.keys(presets).find((k) => presets[k].every((v, i) => Math.abs(v - [m, V, S, n, gl][i]) < 1e-6)) ?? '', 'l');
  };
  for (const k of Object.keys(el)) el[k].addEventListener('input', draw);
  for (const b of pBtns) b.addEventListener('click', () => { prof = b.dataset.p; draw(); });
  for (const b of lBtns) {
    b.addEventListener('click', () => {
      ['m', 'v', 's', 'n', 'gl'].forEach((k, i) => { el[k].value = String(presets[b.dataset.l][i]); });
      draw();
    });
  }
  draw();
}

/* Figure 4: hydraulic-pneumatic launcher */
drawDiagram('c17-hp', {
  w: 680, h: 270,
  nodes: [
    { id: 'p', x: 80, y: 50, h: 40, label: 'Hydraulic pump' },
    { id: 'acc', x: 235, y: 54, h: 44, kind: 'store', label: 'N₂ / oil accumulators' },
    { id: 'cyl', x: 400, y: 50, h: 40, label: 'Launch cylinder' },
    { id: 'rv', x: 570, y: 50, h: 44, label: 'Crosshead +\ncable reeving' },
    { id: 'rel', x: 120, y: 160, h: 44, label: 'Hydraulic release\n(programmed)' },
    { id: 'sh', x: 360, y: 160, h: 44, label: 'Shuttle + UAV\non the rail', hl: 1 },
    { id: 'fly', x: 590, y: 160, h: 40, kind: 'ext', label: 'UAV flies off' },
    { id: 'br', x: 360, y: 240, h: 40, label: 'Nylon tape + rotary brake' },
  ],
  edges: [
    { from: 'p', fs: 'r', to: 'acc', ts: 'l', label: 'oil' },
    { from: 'acc', fs: 'r', to: 'cyl', ts: 'l' },
    { from: 'cyl', fs: 'r', to: 'rv', ts: 'l' },
    { from: 'rv', fs: 'b', to: 'sh', ts: 't', r: 1, label: 'cable pulls', ls: 'r' },
    { from: 'rel', fs: 'r', to: 'sh', ts: 'l', label: 'lets go' },
    { from: 'sh', fs: 'r', to: 'fly', ts: 'l', r: 1 },
    { from: 'sh', fs: 'b', to: 'br', ts: 't', label: 'end of stroke', ls: 'r' },
  ],
});

/* Figure 5: zero-length RATO geometry */
{
  const id = 'c17-rato-fig';
  let s = arrowDefs(id);
  s += '<line class="ax" x1="20" x2="660" y1="250" y2="250"/>';
  s += '<path class="body g" d="M250,250 L300,178 L312,182 L268,250Z"/><path class="body g" d="M350,250 L330,186 L342,184 L366,250Z"/>';
  const cx = 320;
  const cy = 160;
  const ang = -15;
  s += `<g transform="rotate(${ang} ${cx} ${cy})">`;
  s += `<path class="body" d="M210,${cy} Q218,${cy - 13} 250,${cy - 14} L420,${cy - 10} Q440,${cy - 6} 446,${cy} Q440,${cy + 6} 420,${cy + 9} L250,${cy + 13} Q218,${cy + 13} 210,${cy}Z"/>`;
  s += `<path class="body" d="M300,${cy - 4} L345,${cy - 4} L352,${cy + 2} L294,${cy + 2}Z"/>`;
  s += `<path class="body" d="M212,${cy - 6} L198,${cy - 34} L210,${cy - 34} L230,${cy - 8}Z"/>`;
  s += `<rect class="body b" x="262" y="${cy + 14}" width="62" height="14" rx="6"/>`;
  s += '</g>';
  s += `<circle class="dot k" cx="${cx}" cy="${cy}" r="5"/>`;
  const th = (-30 * Math.PI) / 180;
  const ux = Math.cos(th);
  const uy = Math.sin(th);
  s += `<line class="ge r d" x1="${(cx - 170 * ux).toFixed(1)}" y1="${(cy - 170 * uy).toFixed(1)}" x2="${(cx + 200 * ux).toFixed(1)}" y2="${(cy + 200 * uy).toFixed(1)}"/>`;
  s += arrow(id, (cx - 150 * ux).toFixed(1), (cy - 150 * uy).toFixed(1), (cx - 70 * ux).toFixed(1), (cy - 70 * uy).toFixed(1), 'r');
  s += arrow(id, cx, cy, cx, cy + 62, '');
  s += svgTxt(cx + 8, cy + 66, 'weight', 'el', 'start');
  s += svgTxt((cx + 160 * ux).toFixed(1), (cy + 160 * uy - 10).toFixed(1), 'thrust line through the CG,', 'el r', 'middle');
  s += svgTxt((cx + 160 * ux).toFixed(1), (cy + 160 * uy + 8).toFixed(1), 'tilted up to carry the weight', 'el r', 'middle');
  s += svgTxt((cx - 150 * ux - 8).toFixed(1), (cy - 150 * uy + 4).toFixed(1), 'rocket thrust', 'el r', 'end');
  s += svgTxt(cx + 14, cy - 10, 'CG', 'el', 'start');
  s += '<line class="ax" x1="118" x2="204" y1="128" y2="180"/>';
  s += svgTxt(80, 104, 'holdback: releases', 'el', 'middle') + svgTxt(80, 122, 'at ignition', 'el', 'middle');
  s += `<rect class="body b" x="560" y="214" width="40" height="12" rx="5" transform="rotate(35 580 220)"/>`;
  s += arrow(id, 560, 180, 576, 204, '');
  s += svgTxt(545, 272, 'spent case jettisoned: overhead hazard', 'el m', 'middle');
  s += svgTxt(308, 272, 'launch stand', 'el m', 'middle');
  s += `<path class="ln" d="M380,250 A60,60 0 0 0 377,231"/>`;
  s += svgTxt(400, 246, 'launch angle', 'el', 'start');
  $(id).innerHTML = s;
}

/* Figure 6: RATO sizing */
{
  const el = { m: $('c17-rm'), v: $('c17-rv'), isp: $('c17-isp'), tb: $('c17-tb') };
  const btns = document.querySelectorAll('[data-r]');
  const presets = { pio: [175, 40, 200, 1], exd: [40, 15, 200, 0.5], q50: [20, 20, 220, 0.3] };
  const draw = () => {
    const [m, V, isp, tb] = ['m', 'v', 'isp', 'tb'].map((k) => readNumber(el[k]));
    $('c17-isp-o').textContent = `${isp} s`;
    $('c17-tb-o').textContent = `${fmt(tb, 2)} s`;
    if (![m, V].every(Number.isFinite)) return;
    const I = m * V;
    const wp = I / isp;
    const F = I / tb;
    const acc = F / m;
    const f = frame({ id: 'c17-imp', x: 80, y: 16, w: 550, h: 220, xr: [0, 45], yr: [0, 24000], xt: [0, 10, 20, 30, 40], yt: [0, 6000, 12000, 18000, 24000], fy: (v) => fmt(v), xl: 'speed at burnout V₂ (m/s)', yl: 'impulse (N·s)', yo: 52 });
    let s = f.svg;
    for (const [mm, tone] of [[50, ''], [250, 'b'], [500, 'r']]) {
      s += line(f, samples((v) => mm * v, 0, 45, 2), tone);
      const xe = Math.min(44, 23000 / mm);
      s += svgTxt(f.sx(xe) - 6, f.sy(mm * xe) - 8, `${mm} kg`, `el ${tone}`.trim(), 'end');
    }
    s += `<circle class="dot o" cx="${f.sx(Math.min(V, 45)).toFixed(1)}" cy="${f.sy(Math.min(I, 24000)).toFixed(1)}" r="6"/>`;
    const right = V > 30;
    s += svgTxt(f.sx(Math.min(V, 45)) + (right ? -12 : 12), f.sy(Math.min(I, 24000)) + (I > 20000 ? 20 : -10), `${fmt(m)} kg at ${fmt(V, V % 1 ? 1 : 0)} m/s: ${fmt(I)} N·s`, 'el', right ? 'end' : 'start');
    $('c17-imp').innerHTML = s;
    $('c17-I').textContent = `${fmt(I)} N·s`;
    $('c17-wp').textContent = `${fmt(wp, 1)} N`;
    $('c17-F').textContent = F >= 1000 ? `${fmt(F / 1000, 2)} kN` : `${fmt(F)} N`;
    $('c17-g').textContent = `${fmt(acc / G, 1)} g`;
    $('c17-rato-log').textContent = `Propellant ${fmt(I)} / ${isp} = ${fmt(wp, 1)} N (${fmt(wp / 4.448, 1)} lbf, ${fmt(wp / G, 2)} kg); the whole unit weighs about ${fmt(2 * wp)} N. Burning in ${fmt(tb, 2)} s needs an average thrust of ${F >= 1000 ? `${fmt(F / 1000, 2)} kN` : `${fmt(F)} N`} and accelerates the aircraft at ${fmt(acc, 1)} m/s² (${fmt(acc / G, 1)} g).`;
    pressGroup(btns, Object.keys(presets).find((k) => presets[k].every((v, i) => Math.abs(v - [m, V, isp, tb][i]) < 1e-6)) ?? '', 'r');
  };
  for (const k of Object.keys(el)) el[k].addEventListener('input', draw);
  for (const b of btns) {
    b.addEventListener('click', () => {
      ['m', 'v', 'isp', 'tb'].forEach((k, i) => { el[k].value = String(presets[b.dataset.r][i]); });
      draw();
    });
  }
  draw();
}
