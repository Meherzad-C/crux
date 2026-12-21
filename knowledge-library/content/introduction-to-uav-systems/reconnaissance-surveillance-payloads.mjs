import { $, fmt, frame, line, readNumber, samples, svgTxt } from '../figures.js';

/* Figure 1: spectrum and sensor bands (log wavelength) */
{
  const x0 = 40;
  const w = 600;
  const lo = -7; // 0.1 µm
  const hi = 0; // 1 m
  const sx = (m) => x0 + (Math.log10(m) - lo) / (hi - lo) * w;
  let s = '';
  const bands = [
    [1e-7, 4e-7, 'UV', 'g'], [4e-7, 7e-7, 'visible', 'b'], [7e-7, 3e-6, 'near IR', 'g'],
    [3e-6, 1.5e-5, 'thermal IR', 'g'], [1.5e-5, 1e-3, 'far IR', 'g'], [1e-3, 1, 'microwave, radio', 'g'],
  ];
  bands.forEach(([a, b, name, tone], i) => {
    s += `<rect class="bar ${tone}" x="${sx(a).toFixed(1)}" y="70" width="${(sx(b) - sx(a)).toFixed(1)}" height="26" opacity="${tone === 'g' ? 0.6 + 0.08 * (i % 2) : 1}"/>`;
    const above = i >= 1 && i <= 3;
    s += svgTxt(((sx(a) + sx(b)) / 2).toFixed(1), i === 1 ? 44 : above ? 60 : 88, name, i === 1 ? 'el b' : 'el', 'middle');
  });
  s += `<line class="axis" x1="${x0}" x2="${x0 + w}" y1="96" y2="96"/>`;
  for (const [m, t] of [[1e-7, '0.1 µm'], [1e-6, '1 µm'], [1e-5, '10 µm'], [1e-4, '100 µm'], [1e-3, '1 mm'], [1e-2, '1 cm'], [1e-1, '10 cm'], [1, '1 m']]) {
    s += `<line class="ax" x1="${sx(m).toFixed(1)}" x2="${sx(m).toFixed(1)}" y1="96" y2="102"/>${svgTxt(sx(m).toFixed(1), 116, t, 'tk')}`;
  }
  const sensors = [
    [4e-7, 1e-6, 'EO camera: reflected light', 'b', 150, 'passive'],
    [3e-6, 1.2e-5, 'thermal IR camera: emitted heat', '', 190, 'passive'],
    [8e-3, 0.3, 'radar: own illumination', 'r', 230, 'active'],
  ];
  for (const [a, b, name, tone, y, kind] of sensors) {
    s += `<rect class="bar ${tone}" x="${sx(a).toFixed(1)}" y="${y - 14}" width="${(sx(b) - sx(a)).toFixed(1)}" height="12" rx="3"/>`;
    const right = sx(b) + 8 + name.length * 6.4 < 676;
    s += svgTxt((right ? sx(b) + 8 : sx(a) - 8).toFixed(1), y - 4, `${name} (${kind})`, tone === 'r' ? 'el r' : tone === 'b' ? 'el b' : 'el', right ? 'start' : 'end');
  }
  s += svgTxt(x0, 30, 'wavelength (log scale)', 'el m', 'start');
  $('c10-spectrum').innerHTML = s;
}

/* Johnson-type target transfer probability function */
const ttpf = (n, n50) => {
  const r = n / n50;
  const e = 2.7 + 0.7 * r;
  return r ** e / (1 + r ** e);
};

/* Figure 2: probability of success against cycles */
{
  const f = frame({ id: 'c10-johnson', x: 70, y: 20, w: 560, h: 230, xr: [0, 12], yr: [0, 1], xt: [0, 2, 4, 6, 8, 10, 12], yt: [0, 0.25, 0.5, 0.75, 1],
    fy: (v) => fmt(v, 2), xl: 'cycles across the target', yl: 'probability of success', yo: 46 });
  let s = f.svg;
  const tasks = [[1, 'detection', 'r'], [3, 'recognition (optimistic)', 'b'], [4, 'recognition (pessimistic)', 'b d'], [6.4, 'identification', '']];
  for (const [n50, name, cls] of tasks) {
    s += line(f, samples((n) => ttpf(n, n50), 0.01, 12, 200), cls);
  }
  s += `<line class="ax" stroke-dasharray="3 3" x1="70" x2="630" y1="${f.sy(0.5)}" y2="${f.sy(0.5)}"/>`;
  const labels = [[1.25, 0.97, 'detection', 'el r', 'start'], [4.1, 0.86, 'recognition, opt.', 'el b', 'end'], [5.2, 0.72, 'recognition, pess.', 'el b', 'start'], [7.6, 0.56, 'identification', 'el', 'start']];
  for (const [x, y, t, cls, a] of labels) s += svgTxt(f.sx(x).toFixed(1), f.sy(y).toFixed(1), t, cls, a);
  const p = ttpf(1.8, 1);
  s += `<circle class="dot" cx="${f.sx(1.8).toFixed(1)}" cy="${f.sy(p).toFixed(1)}" r="5"/>${svgTxt((f.sx(1.8) + 8).toFixed(1), (f.sy(p) + 34).toFixed(1), `1.8 cycles ≈ ${fmt(p * 100)}%`, 'el r', 'start')}`;
  $('c10-johnson').innerHTML = s;
}

/* Figure 3: contrast surviving the atmosphere */
{
  const V = 10;
  const kv = 4.1 / V;
  const ki = 0.29 / V;
  const vis = (ab) => (R) => 1 / (1 + ab * (Math.exp(kv * R) - 1));
  const f = frame({ id: 'c10-atmo', x: 70, y: 20, w: 560, h: 230, xr: [0, 8], yr: [0, 1], xt: [0, 2, 4, 6, 8], yt: [0, 0.25, 0.5, 0.75, 1],
    fy: (v) => fmt(v, 2), xl: 'range (km), visibility 10 km', yl: 'contrast remaining (fraction)', yo: 46 });
  let s = f.svg;
  s += line(f, samples((R) => Math.exp(-ki * R), 0, 8, 80), 'b');
  s += line(f, samples(vis(0.5), 0, 8, 80), '');
  s += line(f, samples(vis(2.5), 0, 8, 80), 'r');
  s += svgTxt(f.sx(7.9), f.sy(Math.exp(-ki * 7.9)) - 8, 'thermal, 10 µm (haze only)', 'el b', 'end');
  s += svgTxt(f.sx(2.6), f.sy(vis(0.5)(2.6)) - 8, 'visible, sunlit (A/B = 0.5)', 'el', 'start');
  s += svgTxt(f.sx(0.9), f.sy(vis(2.5)(0.9)) + 18, 'visible, overcast (A/B = 2.5)', 'el r', 'start');
  s += `<circle class="dot k" cx="${f.sx(5).toFixed(1)}" cy="${f.sy(Math.exp(-kv * 5)).toFixed(1)}" r="4"/>${svgTxt(f.sx(5) + 8, f.sy(Math.exp(-kv * 5)) - 6, `τ(5 km) = ${fmt(Math.exp(-kv * 5), 2)} at 500 nm`, 'el m', 'start')}`;
  $('c10-atmo').innerHTML = s;
}

/* Figure 4: load-line range prediction */
{
  const mrt = (fc) => 0.031 * 10 ** (2.7 * fc);
  const el = { task: $('c10-task'), h: $('c10-h'), dt: $('c10-dt'), k: $('c10-k'), chk: $('c10-chk') };
  const presets = { book: ['1', 4, 2, 0.1, 1500], ex101: ['1.8', 5, 2, 0.1, 1500], fog: ['1', 4, 2, 0.6, 1500] };
  const draw = () => {
    const N = Number(el.task.value);
    const h = Number(el.h.value);
    const dt0 = Number(el.dt.value);
    const k = Number(el.k.value);
    $('c10-h-out').value = `${fmt(h, 1)} m`;
    $('c10-dt-out').value = `${fmt(dt0, 2)} °C`;
    $('c10-k-out').value = `${fmt(k, 2)} /km`;
    const freq = (Rm) => N * Rm / (1000 * h);
    const req = (Rm) => mrt(freq(Rm));
    const avail = (Rm) => dt0 * Math.exp(-k * Rm / 1000);
    let lo = 1;
    let hi = 60000;
    for (let i = 0; i < 80; i += 1) { const mid = (lo + hi) / 2; if (avail(mid) >= req(mid)) lo = mid; else hi = mid; }
    const rmax = lo;
    const span = Math.min(30, Math.max(4, Math.ceil(rmax / 1000 * 1.6)));
    const f = frame({ id: 'c10-load', x: 70, y: 20, w: 560, h: 240, xr: [0, span], yr: [0.01, 20], ly: true,
      xt: samples((x) => x, 0, span, Math.min(span, 10)).map(([x]) => Math.round(x * 10) / 10), yt: [0.01, 0.1, 1, 10],
      fx: (v) => fmt(v, v % 1 ? 1 : 0), fy: (v) => fmt(v, v < 1 ? 2 : 0), xl: 'range to target (km)', yl: 'ΔT (°C, log scale)', yo: 48 });
    let s = f.svg;
    s += line(f, samples((R) => req(R * 1000), 0.001, span, 200), 'r');
    s += line(f, samples((R) => avail(R * 1000), 0, span, 100), 'b d');
    const cx = f.sx(rmax / 1000);
    const cy = f.sy(avail(rmax));
    s += `<circle class="dot" cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="6"/>`;
    s += `<line class="ax" stroke-dasharray="3 3" x1="${cx.toFixed(1)}" x2="${cx.toFixed(1)}" y1="${cy.toFixed(1)}" y2="260"/>`;
    s += svgTxt((cx + 8).toFixed(1), (cy - 10).toFixed(1), `${fmt(rmax / 1000, 2)} km`, 'el r', 'start');
    // Top axis: spatial frequency at a few ranges
    for (const R of [span * 0.25, span * 0.5, span * 0.75, span]) {
      s += svgTxt(f.sx(R).toFixed(1), 14, `${fmt(freq(R * 1000), 2)} c/mrad`, 'tk');
    }
    s += svgTxt(80, 286 + 30, 'required ΔT (generic MRT mapped to range)', 'el r', 'start') + svgTxt(400, 316, 'available ΔT₀·e^(−kR)', 'el b', 'start');
    $('c10-load').innerHTML = s;
    $('c10-rmax').textContent = `${fmt(rmax / 1000, 2)} km`;
    $('c10-fx').textContent = `${fmt(freq(rmax), 2)} c/mrad`;
    const chk = readNumber(el.chk);
    let chkText = '';
    if (Number.isFinite(chk)) {
      const fc = freq(chk);
      $('c10-fchk').textContent = `${fmt(fc, 2)} c/mrad`;
      chkText = ` At ${fmt(chk)} m this task needs ${fmt(fc, 2)} cycles/mrad (${fmt(fc * 2000)} lines/rad); the sensor ${avail(chk) >= req(chk) ? 'can' : 'cannot'} do it there (${fmt(avail(chk), 2)} °C available, ${fmt(req(chk), 2)} °C needed).`;
    } else {
      $('c10-fchk').textContent = '–';
      chkText = ' Enter a check range in metres to see the spatial frequency it requires.';
    }
    $('c10-load-log').textContent = `Lines needed: ${fmt(2 * N, 1)} across a ${fmt(h, 1)} m target. The available contrast falls below the required contrast beyond ${fmt(rmax)} m.${chkText}`;
  };
  for (const k of ['h', 'dt', 'k', 'chk']) el[k].addEventListener('input', draw);
  el.task.addEventListener('change', draw);
  for (const b of document.querySelectorAll('[data-z]')) {
    b.addEventListener('click', () => {
      [el.task.value, el.h.value, el.dt.value, el.k.value, el.chk.value] = presets[b.dataset.z];
      draw();
    });
  }
  draw();
}

/* Figure 5: field-of-view footprint geometry */
{
  const alt = 1500;
  const dep = 45;
  const fov = 7;
  const rad = Math.PI / 180;
  const near = alt / Math.tan((dep + fov / 2) * rad);
  const far = alt / Math.tan((dep - fov / 2) * rad);
  const sNear = alt / Math.sin((dep + fov / 2) * rad);
  const sFar = alt / Math.sin((dep - fov / 2) * rad);
  const wNear = sNear * Math.tan(fov * rad);
  const wFar = sFar * Math.tan(fov * rad);
  const k = 0.13;
  const ax = 40;
  const ay = 50;
  const gy = ay + alt * k;
  let s = `<line class="axis" x1="20" x2="330" y1="${gy}" y2="${gy}"/>`;
  s += `<path class="body" d="M${ax - 10},${ay} L${ax + 12},${ay - 3} L${ax + 16},${ay} L${ax + 12},${ay + 3}Z"/>`;
  s += `<line class="ax" stroke-dasharray="4 3" x1="${ax}" x2="${ax}" y1="${ay + 6}" y2="${gy}"/>` + svgTxt(ax + 6, (ay + gy) / 2, `${fmt(alt)} m`, 'el m', 'start');
  const xn = ax + near * k;
  const xf = ax + far * k;
  s += `<path class="area" d="M${ax},${ay} L${xn.toFixed(1)},${gy} L${xf.toFixed(1)},${gy}Z"/>`;
  s += `<line class="ln" x1="${ax}" y1="${ay}" x2="${xn.toFixed(1)}" y2="${gy}"/><line class="ln" x1="${ax}" y1="${ay}" x2="${xf.toFixed(1)}" y2="${gy}"/>`;
  s += `<line class="ln m d" x1="${ax}" y1="${ay}" x2="${(ax + alt * k).toFixed(1)}" y2="${gy}"/>`;
  s += svgTxt(xn - 4, gy + 18, `${fmt(near)} m`, 'el', 'end') + svgTxt(xf + 4, gy + 18, `${fmt(far)} m`, 'el', 'start');
  s += svgTxt(xn - 34, gy - 60, `slant ${fmt(sNear)} m`, 'el m', 'end') + svgTxt(xf + 6, gy - 56, `slant ${fmt(sFar)} m`, 'el m', 'start');
  s += svgTxt(ax + 60, ay + 14, `look-down ${dep}°, FOV ${fov}°`, 'el', 'start');
  s += `<path class="ln r" d="M${xn.toFixed(1)},${gy + 26} L${xf.toFixed(1)},${gy + 26}" stroke-width="3"/>` + svgTxt((xn + xf) / 2, gy + 44, `${fmt(far - near)} m deep`, 'el r');
  // Top view keystone
  const kk = 0.48;
  const cx = 510;
  const yb = 250;
  const yt = yb - (far - near) * kk;
  s += `<path class="area" d="M${cx - wNear * kk / 2},${yb} L${cx + wNear * kk / 2},${yb} L${cx + wFar * kk / 2},${yt.toFixed(1)} L${cx - wFar * kk / 2},${yt.toFixed(1)}Z"/>`;
  s += `<path class="ln r" d="M${cx - wNear * kk / 2},${yb} L${cx + wNear * kk / 2},${yb} L${cx + wFar * kk / 2},${yt.toFixed(1)} L${cx - wFar * kk / 2},${yt.toFixed(1)}Z"/>`;
  s += svgTxt(cx, yb + 18, `≈ ${fmt(wNear, 0)} m (near edge)`, 'el') + svgTxt(cx, yt - 10, `≈ ${fmt(wFar, 0)} m (far edge)`, 'el');
  s += svgTxt(cx + wFar * kk / 2 + 10, (yb + yt) / 2 + 4, `${fmt(far - near)} m`, 'el r', 'start');
  s += svgTxt(cx, 288, 'footprint seen from above', 'el m');
  $('c10-fov').innerHTML = s;
}

/* Figure 6: step-stare pattern and search times */
{
  let s = '';
  const x0 = 30;
  const y0 = 40;
  const S = 220;
  s += `<rect x="${x0}" y="${y0}" width="${S}" height="${S}" fill="none" stroke="var(--panel-ink)" stroke-width="1.6"/>`;
  s += svgTxt(x0 + S / 2, y0 - 10, '1 km × 1 km', 'el m');
  const cw = S / 4;
  const ch = S / 3;
  let n = 1;
  const centers = [];
  for (let r = 0; r < 3; r += 1) {
    for (let c = 0; c < 4; c += 1) {
      const cc = r % 2 ? 3 - c : c;
      const x = x0 + cc * cw;
      const y = y0 + (2 - r) * ch;
      s += `<rect class="area" x="${(x - 4).toFixed(1)}" y="${(y - 4).toFixed(1)}" width="${(cw + 8).toFixed(1)}" height="${(ch + 8).toFixed(1)}" rx="4" opacity="0.55"/>`;
      centers.push([x + cw / 2, y + ch / 2]);
      s += svgTxt((x + cw / 2).toFixed(1), (y + ch / 2 + 5).toFixed(1), String(n), 'nl');
      n += 1;
    }
  }
  s += `<path class="ln r d" d="M${centers.map(([x, y]) => `${x.toFixed(1)},${(y + 12).toFixed(1)}`).join('L')}"/>`;
  s += svgTxt(x0 + S / 2, y0 + S + 22, 'step, stare, step: 12+ looks per km²', 'el m');
  // Bars
  const bx = 400;
  const bars1 = [['low clutter', 6], ['medium clutter', 14], ['high clutter', 20]];
  s += svgTxt(bx - 10, 46, 'seconds per scene', 'gl', 'start');
  bars1.forEach(([t, v], i) => {
    const y = 58 + i * 24;
    s += svgTxt(bx + 100, y + 13, t, 'el', 'end') + `<rect class="bar b" x="${bx + 108}" y="${y}" width="${v * 6}" height="16" rx="3"/>${svgTxt(bx + 114 + v * 6, y + 13, `${v} s`, 'el', 'start')}`;
  });
  const bars2 = [['point (~1 km²)', 5, ''], ['route, 10 km', 10, ''], ['area 10 km², high clutter', 53, 'r']];
  s += svgTxt(bx - 10, 158, 'minutes per mission', 'gl', 'start');
  bars2.forEach(([t, v, tone], i) => {
    const y = 170 + i * 28;
    s += svgTxt(bx + 100, y + 13, t, tone ? 'el r' : 'el', 'end') + `<rect class="bar ${tone}" x="${bx + 108}" y="${y}" width="${(v * 2).toFixed(1)}" height="16" rx="3"/>${svgTxt((bx + 114 + v * 2).toFixed(1), y + 13, `${v} min`, tone ? 'el r' : 'el', 'start')}`;
  });
  $('c10-search-fig').innerHTML = s;
}
