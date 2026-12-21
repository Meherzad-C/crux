import { $, arrow, arrowDefs, drawDiagram, fmt, frame, line, pressGroup, readNumber, samples, svgTxt } from '../figures.js';

const G = 9.81;

/* Figure 1: rotor layouts from above */
{
  const id = 'c20-configs';
  let s = arrowDefs(id);
  const disc = (x, y, r, cls = 'area g') => `<circle class="${cls}" cx="${x}" cy="${y}" r="${r}"/><circle class="ln" fill="none" cx="${x}" cy="${y}" r="${r}"/>`;
  let x = 85;
  const y = 105;
  s += disc(x - 10, y, 56);
  s += `<path class="body" d="M${x - 28},${y} Q${x - 26},${y - 12} ${x - 4},${y - 12} L${x + 4},${y - 12} Q${x + 12},${y - 8} ${x + 12},${y} Q${x + 12},${y + 8} ${x + 4},${y + 12} L${x - 4},${y + 12} Q${x - 26},${y + 12} ${x - 28},${y}Z"/>`;
  s += `<rect class="body" x="${x + 10}" y="${y - 3}" width="62" height="6" rx="3"/>`;
  s += `<line class="ln r" x1="${x + 72}" x2="${x + 72}" y1="${y - 16}" y2="${y + 16}"/>`;
  s += svgTxt(x - 10, y - 32, '↺ rotor', 'el', 'middle') + svgTxt(x - 10, y + 44, '↻ body reacts', 'el m', 'middle');
  s += svgTxt(x, 196, 'Single rotor', 'nl') + svgTxt(x, 216, 'tail rotor (accent)', 'el r') + svgTxt(x, 234, 'takes ≈10% of power', 'el m');
  x = 255;
  s += disc(x, y, 56) + `<circle class="ln d" fill="none" cx="${x}" cy="${y}" r="48"/>`;
  s += `<circle class="body" cx="${x}" cy="${y}" r="12"/>`;
  s += svgTxt(x, y - 30, '↺ upper', 'el', 'middle') + svgTxt(x, y + 40, '↻ lower', 'el', 'middle');
  s += svgTxt(x, 196, 'Coaxial', 'nl') + svgTxt(x, 216, 'one axis, opposite spin', 'el m') + svgTxt(x, 234, 'Ingenuity, Sprite', 'el m');
  x = 425;
  s += disc(x, y - 32, 40) + disc(x, y + 32, 40);
  s += `<rect class="body" x="${x - 9}" y="${y - 44}" width="18" height="88" rx="8"/>`;
  s += svgTxt(x + 26, y - 30, '↺', 'el', 'middle') + svgTxt(x + 26, y + 40, '↻', 'el', 'middle');
  s += svgTxt(x, 196, 'Tandem', 'nl') + svgTxt(x, 216, 'fore and aft, opposite', 'el m') + svgTxt(x, 234, 'no tail rotor', 'el m');
  x = 595;
  for (const [dx, dy, cw] of [[-38, -38, 1], [38, -38, 0], [-38, 38, 0], [38, 38, 1]]) {
    s += `<line class="ln" x1="${x}" y1="${y}" x2="${x + dx}" y2="${y + dy}"/>`;
    s += `<circle class="area g" cx="${x + dx}" cy="${y + dy}" r="26"/><circle class="ln r" fill="none" cx="${x + dx}" cy="${y + dy}" r="26"/>`;
    s += svgTxt(x + dx, y + dy + 5, cw ? '↻' : '↺', 'el r', 'middle');
  }
  s += `<rect class="body" x="${x - 12}" y="${y - 12}" width="24" height="24" rx="5"/>`;
  s += svgTxt(x, 196, 'Quad rotor', 'nl') + svgTxt(x, 216, 'two each way', 'el r') + svgTxt(x, 234, 'speed control only', 'el m');
  s += svgTxt(340, 262, 'seen from above; arrows show the direction of spin', 'el m');
  $(id).innerHTML = s;
}

/* Figure 2: hybrid layouts */
drawDiagram('c20-hybrids', {
  w: 680, h: 300,
  nodes: [
    { id: 'a', x: 88, y: 40, h: 40, label: 'Tilt rotor' },
    { id: 'b', x: 254, y: 40, h: 40, label: 'Tilt wing' },
    { id: 'c', x: 420, y: 40, h: 40, label: 'Thrust vectoring' },
    { id: 'd', x: 590, y: 40, h: 40, label: 'Fixed wing + quad', hl: 1 },
  ],
  edges: [],
  notes: [
    { x: 88, y: 92, text: 'wingtip rotors tilt 90°' },
    { x: 88, y: 114, text: 'complex drive, costly', c: 'm' },
    { x: 88, y: 136, text: 'transition needs', c: 'm' },
    { x: 88, y: 154, text: 'precise control', c: 'm' },
    { x: 88, y: 184, text: 'V-22, AW609 (manned)' },
    { x: 88, y: 206, text: 'no UAV in service', c: 'm' },
    { x: 254, y: 92, text: 'wing and engines tilt' },
    { x: 254, y: 114, text: 'wing stalls in transition', c: 'm' },
    { x: 254, y: 136, text: 'controls ineffective', c: 'm' },
    { x: 254, y: 154, text: 'meanwhile', c: 'm' },
    { x: 254, y: 184, text: 'not recommended' },
    { x: 254, y: 206, text: 'folding wing: in work', c: 'm' },
    { x: 420, y: 92, text: 'jet nozzles swivel' },
    { x: 420, y: 114, text: 'reaction jets in hover', c: 'm' },
    { x: 420, y: 136, text: 'costly, heavy, thirsty', c: 'm' },
    { x: 420, y: 154, text: 'accident-prone', c: 'm' },
    { x: 420, y: 184, text: 'Harrier (manned)' },
    { x: 420, y: 206, text: 'no UAV in service', c: 'm' },
    { x: 590, y: 92, text: '4 lift motors + cruise', r: 1 },
    { x: 590, y: 114, text: 'lift motors stop,', c: 'm' },
    { x: 590, y: 136, text: 'blades aligned in cruise', c: 'm' },
    { x: 590, y: 154, text: 'no tilt mechanism', c: 'm' },
    { x: 590, y: 184, text: 'ThunderB, FVR-90,', r: 1 },
    { x: 590, y: 206, text: 'Penguin C Mk2: flying', r: 1 },
    { x: 340, y: 258, text: 'goal: rotary-wing vertical flight with fixed-wing speed and efficiency', c: 'm' },
  ],
});

/* Figure 3: airspeed along a blade */
{
  const w = 1500;
  const vInf = 15;
  const f = frame({ id: 'c20-blade', x: 70, y: 16, w: 560, h: 220, xr: [0, 10], yr: [0, 160], xt: [0, 2, 4, 6, 8, 10], yt: [0, 40, 80, 120, 160], xl: 'radius from hub (cm)', yl: 'local airspeed (m/s)', yo: 40 });
  let s = f.svg;
  s += line(f, samples((r) => r / 100 * w, 0, 10, 2), 'r');
  s += line(f, samples((r) => Math.hypot(vInf, r / 100 * w), 0, 10, 80), 'b');
  s += `<line class="ax" stroke-dasharray="4 3" x1="${f.sx(0)}" x2="${f.sx(10)}" y1="${f.sy(105).toFixed(1)}" y2="${f.sy(105).toFixed(1)}"/>`;
  s += svgTxt(f.sx(0.3), f.sy(105) - 8, 'average ≈ 0.7 × tip speed = 105 m/s', 'el', 'start');
  s += svgTxt(f.sx(7.4), f.sy(111) + 22, 'hover: V = rω', 'el r', 'start');
  s += svgTxt(f.sx(0.3), f.sy(15) - 10, `forward flight at ${vInf} m/s: √(V∞² + (rω)²)`, 'el b', 'start');
  s += svgTxt(f.sx(9.9), f.sy(150) - 10, 'tip 150 m/s', 'el', 'end');
  $('c20-blade').innerHTML = s;
}

/* Figure 4: control mixing */
{
  const id = 'c20-mix';
  const cx = 300;
  const cy = 150;
  const rotors = [
    { k: 'FL', x: cx - 95, y: cy - 95, cw: true },
    { k: 'FR', x: cx + 95, y: cy - 95, cw: false },
    { k: 'RL', x: cx - 95, y: cy + 95, cw: false },
    { k: 'RR', x: cx + 95, y: cy + 95, cw: true },
  ];
  const modes = {
    hover: { d: { FL: 0, FR: 0, RL: 0, RR: 0 }, res: 'holds position', log: 'All four rotors at the same speed: thrust equals weight, and the clockwise and anticlockwise reaction torques cancel.' },
    climb: { d: { FL: 1, FR: 1, RL: 1, RR: 1 }, res: '↑ climbs', log: 'All four speed up equally: more thrust than weight, and the torques still cancel, so it climbs without turning.' },
    fwd: { d: { FL: 0, FR: 0, RL: 1, RR: 1 }, res: '↑ pitches, moves forward', log: 'The rear pair speeds up, pitching the nose down and tilting the thrust forward. Total thrust rises so no height is lost, then the speeds are evened out again.' },
    right: { d: { FL: 1, FR: -1, RL: 1, RR: -1 }, res: '→ rolls and moves right', log: 'The left pair speeds up and the right pair slows: the body banks right and the tilted thrust pulls it right. Total thrust is unchanged.' },
    yaw: { d: { FL: -1, FR: 1, RL: 1, RR: -1 }, res: '↻ yaws right', log: 'The anticlockwise pair speeds up and the clockwise pair slows. Their reaction torque turns the body clockwise (nose right), with total thrust unchanged.' },
  };
  const btns = document.querySelectorAll('[data-k]');
  const draw = (mode) => {
    const m = modes[mode];
    let s = arrowDefs(id);
    for (const r of rotors) s += `<line class="ln" x1="${cx}" y1="${cy}" x2="${r.x}" y2="${r.y}"/>`;
    s += `<rect class="body" x="${cx - 26}" y="${cy - 26}" width="52" height="52" rx="8"/>`;
    s += arrow(id, cx, cy - 12, cx, cy - 46, '');
    s += svgTxt(cx, cy + 6, 'nose ↑', 'el', 'middle');
    for (const r of rotors) {
      const d = m.d[r.k];
      const rad = d > 0 ? 50 : d < 0 ? 28 : 38;
      const cls = d > 0 ? 'ln r' : d < 0 ? 'ln b' : 'ln';
      s += `<circle class="area g" cx="${r.x}" cy="${r.y}" r="${rad}"/><circle class="${cls}" fill="none" cx="${r.x}" cy="${r.y}" r="${rad}"/>`;
      s += svgTxt(r.x, r.y - 2, `${r.cw ? '↻' : '↺'} ${r.k}`, 'nl', 'middle');
      s += svgTxt(r.x, r.y + 15, d > 0 ? 'faster' : d < 0 ? 'slower' : 'same', d > 0 ? 'el r' : d < 0 ? 'el b' : 'el m', 'middle');
    }
    s += svgTxt(500, 70, 'Result', 'nl', 'start');
    s += svgTxt(500, 96, m.res, 'el r', 'start');
    s += svgTxt(500, 150, '↻ clockwise: FL, RR', 'el', 'start') + svgTxt(500, 170, '↺ anticlockwise: FR, RL', 'el', 'start');
    s += svgTxt(500, 220, 'larger ring: faster', 'el r', 'start') + svgTxt(500, 240, 'smaller ring: slower', 'el b', 'start');
    s += svgTxt(cx, 292, 'top view, nose up the page', 'el m', 'middle');
    $(id).innerHTML = s;
    $('c20-mix-log').textContent = m.log;
    pressGroup(btns, mode, 'k');
  };
  for (const b of btns) b.addEventListener('click', () => draw(b.dataset.k));
  draw('hover');
}

/* Figure 5: hover and forward tilt */
{
  const id = 'c20-tilt';
  const el = { m: $('c20-m'), k: $('c20-k'), th: $('c20-th') };
  const btns = document.querySelectorAll('[data-h]');
  const presets = { hov: [1, 1, 0], cru: [1, 1, 20], hvy: [2.5, 4, 0] };
  const draw = () => {
    const [m, k6, th] = ['m', 'k', 'th'].map((n) => readNumber(el[n]));
    $('c20-th-o').textContent = `${th}°`;
    if (![m, k6].every(Number.isFinite)) return;
    const k = k6 * 1e-6;
    const W = m * G;
    const t = th * Math.PI / 180;
    const F = W / Math.cos(t);
    const T = W * Math.tan(t);
    const om = Math.sqrt(F / 4 / k);
    const rpm = om * 60 / (2 * Math.PI);
    const cx = 260;
    const cy = 170;
    const L = 90;
    let s = arrowDefs(id);
    s += `<g transform="rotate(${th} ${cx} ${cy})">`;
    s += `<rect class="body" x="${cx - 90}" y="${cy - 7}" width="180" height="14" rx="6"/>`;
    for (const dx of [-80, 80]) s += `<line class="ln" x1="${cx + dx}" x2="${cx + dx}" y1="${cy - 7}" y2="${cy - 20}"/><line class="ln r" x1="${cx + dx - 34}" x2="${cx + dx + 34}" y1="${cy - 20}" y2="${cy - 20}"/>`;
    s += `<rect class="body b" x="${cx - 14}" y="${cy + 7}" width="28" height="12" rx="3"/>`;
    s += '</g>';
    const fx = cx + L / Math.cos(t) * Math.sin(t);
    const fy = cy - L;
    s += arrow(id, cx, cy, fx.toFixed(1), fy.toFixed(1), 'r');
    s += `<line class="ln d" x1="${cx}" y1="${cy}" x2="${cx}" y2="${fy}"/>`;
    if (th > 0) s += `<line class="ln d" x1="${cx}" y1="${fy}" x2="${fx.toFixed(1)}" y2="${fy}"/>`;
    s += arrow(id, cx, cy, cx, cy + L, '');
    s += svgTxt(cx + 8, cy + L, `W = ${fmt(W, 1)} N`, 'el', 'start');
    s += svgTxt(fx + 8, fy + 16, `F = ${fmt(F, 1)} N`, 'el r', 'start');
    s += svgTxt(cx - 8, cy - L / 2, 'F cos θ = W', 'el m', 'end');
    if (th > 0) s += svgTxt((cx + fx) / 2, fy - 8, `F sin θ = ${fmt(T, 1)} N`, 'el b', 'middle');
    s += svgTxt(80, 40, th > 0 ? `pitched ${th}° nose down` : 'level hover', 'nl', 'start');
    s += svgTxt(80, 60, th > 0 ? 'direction of flight →' : 'no horizontal force', 'el m', 'start');
    s += svgTxt(470, 120, 'each rotor', 'nl', 'start');
    s += svgTxt(470, 144, `F/4 = ${fmt(F / 4, 2)} N`, 'el', 'start');
    s += svgTxt(470, 166, `ω = √(F/4k₁) = ${fmt(om)} rad/s`, 'el', 'start');
    s += svgTxt(470, 188, `≈ ${fmt(rpm)} rpm`, 'el', 'start');
    $(id).innerHTML = s;
    $('c20-F').textContent = `${fmt(F, 1)} N`;
    $('c20-T').textContent = `${fmt(T, 1)} N`;
    $('c20-w').textContent = `${fmt(om)} rad/s`;
    $('c20-tilt-log').textContent = th > 0
      ? `Pitched ${th}°, the rotors must give ${fmt(F, 1)} N (${fmt(F / W * 100 - 100, 1)}% more than hover) so that F cos θ still equals the ${fmt(W, 1)} N weight. The spare ${fmt(T, 1)} N pushes it forward. Each rotor turns at ${fmt(om)} rad/s (${fmt(rpm)} rpm), ${fmt((Math.sqrt(1 / Math.cos(t)) - 1) * 100, 1)}% faster than in hover.`
      : `In hover each rotor carries a quarter of the ${fmt(W, 1)} N weight, ${fmt(F / 4, 2)} N, which with k₁ = ${fmt(k6, 1)} × 10⁻⁶ needs ${fmt(om)} rad/s (${fmt(rpm)} rpm).`;
    pressGroup(btns, Object.keys(presets).find((p) => presets[p].every((v, i) => Math.abs(v - [m, k6, th][i]) < 1e-9)) ?? '', 'h');
  };
  for (const n of Object.keys(el)) el[n].addEventListener('input', draw);
  for (const b of btns) {
    b.addEventListener('click', () => {
      ['m', 'k', 'th'].forEach((n, i) => { el[n].value = String(presets[b.dataset.h][i]); });
      draw();
    });
  }
  draw();
}
