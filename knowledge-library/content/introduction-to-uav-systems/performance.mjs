import { $, fmt, frame, line, readNumber, samples, svgTxt } from '../figures.js';

const G = 9.81;
/** Specific fuel consumption in lb/(hp·h) converted to SI (N of fuel per J of shaft energy, i.e. 1/m). */
const sfc = (lbPerHpH) => lbPerHpH * 4.44822 / (745.7 * 3600);
/** ISA troposphere density in kg/m³. */
const isa = (h) => 1.225 * (1 - 2.25577e-5 * h) ** 4.25588;

/* Figure 1: mission profile */
{
  const gy = 210;
  let s = `<line class="axis" x1="20" y1="${gy}" x2="660" y2="${gy}"/>`;
  for (let x = 24; x < 660; x += 14) s += `<line class="ax" x1="${x}" y1="${gy}" x2="${x - 8}" y2="${gy + 8}"/>`;
  s += `<path class="ln" d="M40,${gy}L70,${gy}L170,80L300,80M400,80L520,80L620,${gy - 12}L640,${gy}"/>`;
  s += '<ellipse class="ln r" cx="350" cy="80" rx="54" ry="15"/>';
  for (const [x, y] of [[70, gy], [170, 80], [300, 80], [400, 80], [520, 80], [620, gy - 12]]) s += `<circle class="dot k" cx="${x}" cy="${y}" r="3.5"/>`;
  const label = (x, y, name, qty, a = 'middle', qy = 16) => svgTxt(x, y, name, 'nl', a) + svgTxt(x, y + qy, qty, 'el m', a);
  s += label(55, 232, 'Launch', 'V ≥ 1.1 Vs');
  s += label(112, 128, 'Climb', 'rate of climb', 'end');
  s += label(235, 64, 'Cruise out', 'range', 'middle', 44);
  s += svgTxt(350, 46, 'Target area', 'nl r') + svgTxt(350, 116, 'endurance: payload at work', 'el r');
  s += label(460, 64, 'Cruise back', 'range', 'middle', 44);
  s += label(586, 128, 'Descend', 'glide angle', 'start');
  s += label(648, 232, 'Recover', 'deceleration', 'end');
  $('c4-mission').innerHTML = s;
}

/* Figure 2: Breguet range chart */
{
  const etaOverC = 0.85 / sfc(0.45) / 1000; // km
  const f = frame({
    id: 'c4-breguet', x: 76, y: 16, w: 560, h: 250, xr: [0, 16000], yr: [0.4, 1],
    xt: [0, 4000, 8000, 12000, 16000], yt: [0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1],
    fx: (v) => fmt(v), fy: (v) => fmt(v, 1), xl: 'range (km)', yl: 'end weight ÷ take-off weight', yo: 50,
  });
  let s = f.svg;
  for (const ld of [5, 10, 15, 20]) {
    const pts = samples((r) => r, 0.4, 1, 60).map(([r]) => [etaOverC * ld * Math.log(1 / r), r]);
    s += line(f, pts, ld === 15 ? 'r' : '');
    const r = 0.5;
    const x = f.sx(etaOverC * ld * Math.log(1 / r));
    if (x < 630) s += svgTxt((x + 6).toFixed(1), (f.sy(r) + 4).toFixed(1), `L/D ${ld}`, ld === 15 ? 'el r' : 'el', 'start');
    else s += svgTxt(628, (f.sy(0.58) + 4).toFixed(1), `L/D ${ld}`, 'el', 'end');
  }
  const R = etaOverC * 15 * Math.log(1 / 0.7);
  s += `<circle class="dot" cx="${f.sx(R).toFixed(1)}" cy="${f.sy(0.7).toFixed(1)}" r="5.5"/>`;
  s += svgTxt((f.sx(R) + 8).toFixed(1), (f.sy(0.7) - 8).toFixed(1), `30% fuel, L/D 15: ${fmt(Math.round(R / 100) * 100)} km`, 'el r', 'start');
  s += svgTxt(630, 36, 'η = 0.85, c = 0.45 lb/hp·h', 'el m', 'end');
  $('c4-breguet').innerHTML = s;
}

/* Figure 3: power required and available */
{
  const m = 1000;
  const W = m * G;
  const S = 12;
  const eta = 0.8;
  const c = sfc(0.5);
  const clMax = 1.5;
  const ids = ['alt', 'pw', 'ff', 'cdo', 'ar', 'e'];
  const el = Object.fromEntries(ids.map((k) => [k, $(`c4-${k}`)]));
  const presets = {
    base: { alt: 3000, pw: 90, ff: 0.3, cdo: 0.025, ar: 16, e: 0.8 },
    ex41: { cdo: 0.03, ar: 8, e: 0.9 },
    stub: { ar: 5, e: 0.75 },
  };
  const draw = () => {
    const v = Object.fromEntries(ids.map((k) => [k, Number(el[k].value)]));
    const rho = isa(v.alt);
    const sigma = rho / 1.225;
    const K = 1 / (Math.PI * v.e * v.ar);
    const PA = eta * v.pw * 1000 * sigma;
    const PR = (V) => (0.5 * rho * V * V * S * v.cdo + 2 * K * W * W / (rho * V * V * S)) * V;
    const Vs = Math.sqrt(2 * W / (rho * S * clMax));
    const Vlow = 1.1 * Vs;
    const q = 2 * W / (rho * S);
    let VE = Math.sqrt(q * Math.sqrt(K / (3 * v.cdo)));
    let VR = Math.sqrt(q * Math.sqrt(K / v.cdo));
    const limited = VE < Vlow;
    VE = Math.max(VE, Vlow);
    VR = Math.max(VR, Vlow);
    const ldAt = (V) => { const cl = q / (V * V); return cl / (v.cdo + K * cl * cl); };
    const ldMax = 1 / (2 * Math.sqrt(K * v.cdo));
    // Best climb: largest excess power at or above 1.1 Vs.
    let Vroc = Vlow;
    let best = -Infinity;
    for (let V = Vlow; V < 140; V += 0.1) { const x = PA - PR(V); if (x > best) { best = x; Vroc = V; } }
    const roc = best / W;
    let Vmax = NaN;
    if (best > 0) {
      let lo = Vroc;
      let hi = 200;
      for (let i = 0; i < 60; i += 1) { const mid = (lo + hi) / 2; if (PA - PR(mid) > 0) lo = mid; else hi = mid; }
      Vmax = lo;
    }
    const Wend = W * (1 - v.ff);
    const range = eta / c * ldAt(VR) * Math.log(W / Wend) / 1000;
    const clE = q / (VE * VE);
    const endurance = eta / c * Math.sqrt(2 * rho * S) * clE ** 1.5 / (v.cdo + K * clE * clE) * (Wend ** -0.5 - W ** -0.5) / 3600;

    const f = frame({
      id: 'c4-power-fig', x: 70, y: 16, w: 570, h: 240, xr: [0, 100], yr: [0, 180],
      xt: [0, 20, 40, 60, 80, 100], yt: [0, 40, 80, 120, 160], xl: 'true airspeed (m/s)', yl: 'power (kW)', yo: 46,
    });
    let s = f.svg;
    s += `<line class="ax" stroke-dasharray="3 3" x1="${f.sx(Vs).toFixed(1)}" x2="${f.sx(Vs).toFixed(1)}" y1="16" y2="256"/>`;
    s += svgTxt((f.sx(Vs) - 4).toFixed(1), 30, 'stall', 'el m', 'end');
    s += line(f, samples((V) => PR(V) / 1000, Vs * 0.95, 100, 160), '');
    s += line(f, [[0, PA / 1000], [100, PA / 1000]], 'r');
    s += svgTxt(636, (f.sy(PA / 1000) - 7).toFixed(1), 'power available', 'el r', 'end');
    let prLabelV = 96;
    for (let V = 40; V <= 96; V += 0.5) { if (PR(V) / 1000 >= Math.max(PA / 1000 + 30, 100)) { prLabelV = V; break; } }
    if (PR(prLabelV) / 1000 < 172) s += svgTxt((f.sx(prLabelV) - 10).toFixed(1), (f.sy(PR(prLabelV) / 1000) + 4).toFixed(1), 'power required', 'el', 'end');
    const tip = Math.min(100, VR * 1.6);
    s += line(f, [[0, 0], [tip, PR(VR) / VR * tip / 1000]], 'b d');
    const dot = (V, cls, r = 5.5) => `<circle class="dot ${cls}" cx="${f.sx(V).toFixed(1)}" cy="${f.sy(PR(V) / 1000).toFixed(1)}" r="${r}"/>`;
    if (best > 0) {
      s += `<line class="vec" x1="${f.sx(Vroc).toFixed(1)}" x2="${f.sx(Vroc).toFixed(1)}" y1="${f.sy(PA / 1000).toFixed(1)}" y2="${f.sy(PR(Vroc) / 1000).toFixed(1)}"/>`;
      s += dot(Vmax, 'o', 6);
    }
    s += dot(VE, 'k') + dot(VR, 'b');
    const legend = [['k', `best endurance ${fmt(VE)} m/s`], ['b', `best range ${fmt(VR)} m/s`], ['', `best climb ${fmt(Vroc)} m/s`], ['o', best > 0 ? `max speed ${fmt(Vmax)} m/s` : 'no level flight']];
    legend.forEach(([cls, text], i) => {
      const x = 76 + i * 150;
      s += `<circle class="dot ${cls}" cx="${x}" cy="318" r="5"/>${svgTxt(x + 9, 322, text, 'el', 'start')}`;
    });
    $('c4-power-fig').innerHTML = s;

    $('c4-alt-out').value = `${fmt(v.alt)} m`;
    $('c4-pw-out').value = `${fmt(v.pw)} kW`;
    $('c4-ff-out').value = `${fmt(v.ff * 100)}%`;
    $('c4-cdo-out').value = fmt(v.cdo, 3);
    $('c4-ar-out').value = fmt(v.ar, 1);
    $('c4-e-out').value = fmt(v.e, 2);
    $('c4-ld').textContent = fmt(ldMax, 1);
    $('c4-range-out').textContent = best > 0 ? `${fmt(range)} km` : '–';
    $('c4-end-out').textContent = best > 0 ? `${fmt(endurance, 1)} h` : '–';
    $('c4-roc-out').textContent = best > 0 ? `${fmt(roc, 1)} m/s` : 'none';
    $('c4-power-log').textContent = best > 0
      ? `At ${fmt(v.alt)} m the air density is ${fmt(rho, 3)} kg/m³ and the engine gives ${fmt(PA / 1000, 1)} kW through the propeller. Stall is ${fmt(Vs, 1)} m/s. `
        + `Best climb is ${fmt(roc, 1)} m/s (${fmt(roc * 196.85)} ft/min). Best-range speed is ${fmt(VR / VE, 2)} times best-endurance speed${limited ? ', because the ideal endurance speed would be too close to stall and is held at 1.1 Vs' : ''}.`
      : `At ${fmt(v.alt)} m the power available (${fmt(PA / 1000, 1)} kW) is below the minimum power required: the aircraft is above its ceiling and cannot hold level flight.`;
  };
  for (const input of Object.values(el)) input.addEventListener('input', draw);
  for (const button of document.querySelectorAll('[data-q]')) {
    button.addEventListener('click', () => {
      const p = button.dataset.q === 'base' ? presets.base : { ...presets.base, ...presets[button.dataset.q] };
      for (const [k, value] of Object.entries(p)) el[k].value = value;
      draw();
    });
  }
  draw();
}

/* Figure 4: glide paths */
{
  const h = 30;
  const x0 = 60;
  const top = 40;
  const gy = 190;
  const kx = 580 / 420;
  const cases = [[14, 'L/D 14', ''], [7, 'L/D 7', ''], [4, 'flaps, L/D 4', 'b'], [3, 'parafoil, L/D 3', 'r']];
  let s = `<line class="axis" x1="40" y1="${gy}" x2="660" y2="${gy}"/>`;
  s += `<line class="ax" x1="${x0}" y1="${top}" x2="${x0}" y2="${gy}"/>` + svgTxt(x0 - 6, top + 4, '30 m', 'tk', 'end');
  const lab = [[640, 208, 'end'], [350, 208, 'middle'], [226, 224, 'middle'], [170, 208, 'middle']];
  cases.forEach(([ld, name, tone], i) => {
    const d = h * ld;
    const x = x0 + d * kx;
    s += `<line class="ln ${tone}" x1="${x0}" y1="${top}" x2="${x.toFixed(1)}" y2="${gy}"/>`;
    s += `<circle class="dot ${tone || 'k'}" cx="${x.toFixed(1)}" cy="${gy}" r="4"/>`;
    s += svgTxt(lab[i][0], lab[i][1], name, `el ${tone}`, lab[i][2]);
    s += svgTxt(440, 60 + i * 18, `${name}: ${fmt(Math.atan(1 / ld) * 180 / Math.PI, 1)}°, ${fmt(d)} m`, `el ${tone}`, 'start');
  });
  s += svgTxt(440, 36, 'vertical scale exaggerated', 'el m', 'start');
  $('c4-glide-fig').innerHTML = s;
}

/* Figure 5: net recovery calculator */
{
  const inputs = { m: $('c4-nm'), v: $('c4-nv'), s: $('c4-ns') };
  const presets = { 43: [25, 6, 0.8], 56: [15, 9, 1.4] };
  const draw = () => {
    const m = readNumber(inputs.m);
    const v = readNumber(inputs.v);
    const s = readNumber(inputs.s);
    const log = $('c4-net-log');
    const x0 = 140;
    const w = 480;
    const gMax = 8;
    const sx = (g) => x0 + Math.min(g, gMax) / gMax * w;
    let out = '';
    for (let g = 0; g <= gMax; g += 1) out += `<line class="grid" x1="${sx(g)}" x2="${sx(g)}" y1="30" y2="110"/>${svgTxt(sx(g), 128, `${g} g`, 'tk')}`;
    out += `<line class="ge r d" x1="${sx(3)}" x2="${sx(3)}" y1="22" y2="114"/>` + svgTxt(sx(3) + 6, 22, '3 g design limit', 'el r', 'start');
    if ([m, v, s].some((n) => !Number.isFinite(n))) {
      $('c4-net').innerHTML = out;
      log.textContent = 'Enter a mass, an impact speed and a net stretch, all greater than zero.';
      return;
    }
    const a = v * v / (2 * s);
    const g = a / G;
    const F = m * a;
    out += svgTxt(x0 - 10, 64, 'deceleration', 'el', 'end');
    out += `<rect class="bar ${g > 3 ? 'r' : 'b'}" x="${x0}" y="50" width="${(sx(g) - x0).toFixed(1)}" height="22" rx="3"/>`;
    out += svgTxt(Math.min(sx(g) + 8, 610).toFixed(1), 96, `${fmt(g, 2)} g${g > gMax ? ' (off scale)' : ''}`, g > 3 ? 'el r' : 'el', g > 7 ? 'end' : 'start');
    out += svgTxt(340, 160, `force on the net: ${fmt(F, 1)} N`, 'nl');
    $('c4-net').innerHTML = out;
    log.textContent = `a = V²/(2S) = ${fmt(v, 1)}²/(2 × ${fmt(s, 2)}) = ${fmt(a, 1)} m/s², which is ${fmt(g, 2)} g. The net pulls with F = ma = ${fmt(m, 1)} × ${fmt(a, 1)} = ${fmt(F, 1)} N. `
      + (g > 3 ? 'Too harsh: use a stretchier net or a slower approach.' : 'Within the 3 g guideline.');
  };
  for (const input of Object.values(inputs)) input.addEventListener('input', draw);
  for (const button of document.querySelectorAll('[data-n]')) {
    button.addEventListener('click', () => {
      [inputs.m.value, inputs.v.value, inputs.s.value] = presets[button.dataset.n];
      draw();
    });
  }
  draw();
}
