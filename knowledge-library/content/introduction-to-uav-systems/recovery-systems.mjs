import { $, arrow, arrowDefs, drawDiagram, fmt, frame, line, pressGroup, readNumber, samples, svgTxt } from '../figures.js';

const G = 9.81;

/* Figure 1: map of recovery techniques */
drawDiagram('c18-map', {
  w: 680, h: 290,
  groups: [
    { x: 10, y: 10, w: 210, h: 230, label: 'On the surface' },
    { x: 235, y: 10, w: 210, h: 230, label: 'Captured' },
    { x: 460, y: 10, w: 210, h: 230, label: 'Lowered' },
  ],
  nodes: [
    { id: 'c', x: 115, y: 70, h: 40, label: 'Runway landing' },
    { id: 'b', x: 115, y: 135, h: 40, label: 'Skid or belly' },
    { id: 'k', x: 115, y: 200, h: 40, label: 'Break-apart' },
    { id: 'n', x: 340, y: 70, h: 40, label: 'Vertical net', hl: 1 },
    { id: 's', x: 340, y: 135, h: 40, label: 'Suspended cable', hl: 1 },
    { id: 'm', x: 340, y: 200, h: 40, label: 'Mid-air retrieval', hl: 1 },
    { id: 'p', x: 565, y: 90, h: 44, label: 'Parachute\nor parafoil' },
    { id: 'v', x: 565, y: 180, h: 40, label: 'Vertical landing' },
  ],
  edges: [],
  notes: [
    { x: 340, y: 268, text: 'shipboard recovery: any of these, on a moving deck in the ship’s air wake', c: 'm' },
  ],
});

/* Figure 2: friction against rotary hydraulic arresting brake */
{
  const m0 = 450;
  const v0 = 30;
  const a0 = 2 * G;
  const S0 = v0 * v0 / (2 * a0);
  const F0 = m0 * a0;
  const el = { m: $('c18-m'), v: $('c18-v') };
  const btns = document.querySelectorAll('[data-a]');
  const presets = { d: [100, 100], h: [120, 100], f: [100, 110], l: [70, 80], x: [130, 120] };
  const draw = () => {
    const mp = readNumber(el.m);
    const vp = readNumber(el.v);
    $('c18-m-o').textContent = `${mp}%`;
    $('c18-v-o').textContent = `${vp}%`;
    const m = m0 * mp / 100;
    const V = v0 * vp / 100;
    const ke = 0.5 * m * V * V;
    const runF = ke / F0;
    const gH = V * V / (2 * S0) / G;
    const inBand = Math.abs(mp - 100) <= 20 && Math.abs(vp - 100) <= 20;
    const f = frame({ id: 'c18-arrest', x: 70, y: 16, w: 560, h: 220, xr: [20, 40], yr: [0, 60], xt: [20, 24, 28, 32, 36, 40], yt: [0, 15, 30, 45, 60], xl: 'landing speed (m/s)', yl: 'run-out (m)', yo: 40 });
    let s = f.svg;
    s += `<rect class="area g" x="${f.sx(24).toFixed(1)}" y="16" width="${(f.sx(36) - f.sx(24)).toFixed(1)}" height="220"/>`;
    s += svgTxt(f.sx(30), f.sy(3), 'hydraulic design band (±20%)', 'el m');
    s += line(f, samples((v) => 0.5 * m * v * v / F0, 20, 40, 80), 'b');
    s += line(f, [[24, S0], [36, S0]], 'r');
    s += `<path class="ln r d" d="M${f.sx(20).toFixed(1)},${f.sy(S0).toFixed(1)}L${f.sx(24).toFixed(1)},${f.sy(S0).toFixed(1)}M${f.sx(36).toFixed(1)},${f.sy(S0).toFixed(1)}L${f.sx(40).toFixed(1)},${f.sy(S0).toFixed(1)}" ${f.clip}/>`;
    s += svgTxt(f.sx(39.6), f.sy(Math.min(58, 0.5 * m * 39.6 * 39.6 / F0)) + (0.5 * m * 39.6 * 39.6 / F0 > 56 ? 18 : -8), `friction brake, ${fmt(m)} kg (fixed ${fmt(F0 / 1000, 1)} kN)`, 'el b', 'end');
    s += svgTxt(f.sx(20.4), f.sy(S0) - 8, `hydraulic brake: ${fmt(S0, 1)} m`, 'el r', 'start');
    s += `<circle class="dot o" cx="${f.sx(V).toFixed(1)}" cy="${f.sy(Math.min(runF, 60)).toFixed(1)}" r="6"/>`;
    s += `<circle class="dot k" cx="${f.sx(V).toFixed(1)}" cy="${f.sy(S0).toFixed(1)}" r="5"/>`;
    s += svgTxt(f.sx(V) + 10, f.sy(S0) + 18, `${fmt(gH, 1)} g`, 'el r', 'start');
    s += svgTxt(f.sx(V) - 10, f.sy(Math.min(runF, 60)) - (Math.abs(runF - S0) < 4 ? 16 : 8), `${fmt(runF, 1)} m at 2 g`, 'el', 'end');
    $('c18-arrest').innerHTML = s;
    $('c18-ke').textContent = `${fmt(ke / 1000)} kJ`;
    $('c18-fr').textContent = `${fmt(runF, 1)} m`;
    $('c18-hy').textContent = `${fmt(gH, 1)} g`;
    $('c18-arrest-log').textContent = `${fmt(m)} kg at ${fmt(V, 1)} m/s carries ${fmt(ke / 1000)} kJ. The friction brake holds 2 g and runs out ${fmt(runF, 1)} m (design ${fmt(S0, 1)} m). The hydraulic brake stops it in ${fmt(S0, 1)} m at ${fmt(gH, 1)} g${inBand ? ', inside its design band' : ', but this is outside its design band of about ±20%, so expect overrun or overload'}.`;
    pressGroup(btns, Object.keys(presets).find((k) => presets[k][0] === mp && presets[k][1] === vp) ?? '', 'a');
  };
  el.m.addEventListener('input', draw);
  el.v.addEventListener('input', draw);
  for (const b of btns) {
    b.addEventListener('click', () => {
      [el.m.value, el.v.value] = presets[b.dataset.a].map(String);
      draw();
    });
  }
  draw();
}

/* Figure 3: net sizes to scale */
{
  const k = 6;
  const base = 230;
  let s = '';
  const net = (x, wft, hft, tone) => {
    const w = wft * k;
    const h = hft * k;
    let t = `<rect class="area ${tone}" x="${x}" y="${base - h}" width="${w}" height="${h}"/>`;
    for (let gx = x + 12; gx < x + w; gx += 12) t += `<line class="grid" x1="${gx}" x2="${gx}" y1="${base - h}" y2="${base}"/>`;
    for (let gy = base - h + 12; gy < base; gy += 12) t += `<line class="grid" x1="${x}" x2="${x + w}" y1="${gy}" y2="${gy}"/>`;
    t += `<rect class="ln" fill="none" x="${x}" y="${base - h}" width="${w}" height="${h}"/>`;
    t += `<line class="ax" x1="${x - 4}" x2="${x - 4}" y1="${base - h - 14}" y2="${base}"/><line class="ax" x1="${x + w + 4}" x2="${x + w + 4}" y1="${base - h - 14}" y2="${base}"/>`;
    return t;
  };
  s += net(40, 26, 15, 'b');
  const ix = 300;
  s += net(ix, 47, 25, 'b');
  const cw = 25 * k;
  const ch = 15 * k;
  const cx0 = ix + (47 * k - cw) / 2;
  const cy0 = base - 25 * k + (25 * k - ch) / 2;
  s += `<rect class="area g" x="${cx0}" y="${cy0}" width="${cw}" height="${ch}"/><rect class="ln r" fill="none" x="${cx0}" y="${cy0}" width="${cw}" height="${ch}"/>`;
  for (const [x1, y1, x2, y2] of [[cx0, cy0, ix, base - 25 * k], [cx0 + cw, cy0, ix + 47 * k, base - 25 * k], [cx0, cy0 + ch, ix, base], [cx0 + cw, cy0 + ch, ix + 47 * k, base]]) {
    s += `<line class="ln r" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`;
  }
  s += `<line class="ax" x1="20" x2="660" y1="${base}" y2="${base}"/>`;
  s += svgTxt(40 + 13 * k, base - 15 * k - 26, 'Aquila / Altair ≈ 15 × 26 ft', 'el', 'middle');
  s += svgTxt(40 + 13 * k, base + 20, 'automatic guidance, ±1 ft', 'el m', 'middle');
  s += svgTxt(ix + 23.5 * k, base - 25 * k - 26, 'Pioneer on Iowa ≈ 25 × 47 ft', 'el', 'middle');
  s += svgTxt(ix + 23.5 * k, base + 20, 'manual radio-control guidance', 'el m', 'middle');
  s += svgTxt(ix + 23.5 * k, cy0 + ch / 2 + 4, '15 × 25 ft aiming net', 'el r', 'middle');
  const span = 16.9 * k;
  s += `<line class="vec b" x1="${ix + 23.5 * k - span / 2}" x2="${ix + 23.5 * k + span / 2}" y1="${base + 44}" y2="${base + 44}"/>`;
  s += svgTxt(ix + 23.5 * k + span / 2 + 8, base + 48, 'Pioneer span 5.14 m (17 ft)', 'el b', 'start');
  s += `<line class="vec k" x1="40" x2="${40 + 10 * k}" y1="${base + 44}" y2="${base + 44}"/>`;
  s += svgTxt(40 + 10 * k + 8, base + 48, '10 ft', 'el', 'start');
  $('c18-nets').innerHTML = s;
}

/* Figure 4: parachute drift and parafoil haul-down */
{
  const id = 'c18-chute-fig';
  let s = arrowDefs(id);
  s += '<line class="ax" x1="20" x2="320" y1="250" y2="250"/>';
  s += arrow(id, 40, 30, 130, 30, '');
  s += svgTxt(40, 22, 'wind', 'el', 'start');
  s += '<path class="ln d" d="M60,70 C120,92 190,112 232,128"/><path class="ln d" d="M240,198 L262,246"/>';
  s += '<path class="body" d="M206,150 A30,22 0 0 1 266,150 Z"/>';
  s += '<line class="ln" x1="208" y1="150" x2="236" y2="186"/><line class="ln" x1="264" y1="150" x2="236" y2="186"/>';
  s += '<rect class="body b" x="220" y="186" width="32" height="10" rx="4"/>';
  s += svgTxt(52, 62, 'deploy', 'el', 'start');
  s += svgTxt(80, 130, 'drift downwind', 'el m', 'start');
  s += svgTxt(170, 272, 'ground release stops dragging', 'el', 'middle');
  s += svgTxt(320, 70, 'deploy low:', 'el m', 'end') + svgTxt(320, 86, 'less drift', 'el m', 'end');
  s += '<line class="ax" x1="340" x2="340" y1="20" y2="270"/>';
  s += '<path class="body g" d="M380,60 Q440,40 500,60 L498,68 Q440,50 382,68Z"/>';
  s += '<line class="ln" x1="384" y1="66" x2="436" y2="110"/><line class="ln" x1="496" y1="66" x2="444" y2="110"/>';
  s += '<rect class="body b" x="424" y="108" width="36" height="10" rx="4"/>';
  s += '<path class="ge r d" d="M442,118 L560,214"/>';
  s += arrow(id, 470, 102, 548, 124, 'r');
  s += svgTxt(560, 84, 'glides, steers;', 'el r', 'start') + svgTxt(560, 100, 'powered level flight', 'el r', 'start');
  s += '<path class="body" d="M380,232 L660,232 L640,262 L400,262Z"/>';
  s += '<rect class="body g" x="548" y="212" width="24" height="20" rx="3"/>';
  s += svgTxt(470, 196, 'haul-down line', 'el r', 'end');
  s += svgTxt(560, 282, 'tension-controlled winch', 'el', 'middle');
  $(id).innerHTML = s;
}

/* Figure 5: VTOL shipboard recovery */
{
  const id = 'c18-vtol-fig';
  let s = arrowDefs(id);
  const heli = (x, y) => `<ellipse class="body" cx="${x}" cy="${y}" rx="26" ry="11"/><path class="body" d="M${x + 22},${y - 3} L${x + 62},${y - 2} L${x + 62},${y + 2} L${x + 22},${y + 5}Z"/><line class="ln" x1="${x - 46}" x2="${x + 46}" y1="${y - 18}" y2="${y - 18}"/><line class="ln" x1="${x}" x2="${x}" y1="${y - 18}" y2="${y - 11}"/><line class="ln" x1="${x - 16}" x2="${x + 16}" y1="${y + 15}" y2="${y + 15}"/>`;
  for (const ox of [0, 345]) {
    s += `<rect class="body" x="${ox + 20}" y="214" width="300" height="14" rx="2"/>`;
    s += `<rect class="body b" x="${ox + 110}" y="204" width="90" height="10" rx="2"/>`;
    s += `<line class="ln d" x1="${ox + 200}" x2="${ox + 316}" y1="209" y2="209"/>`;
    s += svgTxt(ox + 314, 246, 'track to hangar →', 'el m', 'end');
  }
  s += heli(150, 80);
  s += '<line class="ln r" x1="150" y1="95" x2="150" y2="204"/>';
  s += '<line class="ln" x1="40" y1="150" x2="148" y2="150"/>';
  s += svgTxt(40, 142, 'snag line', 'el', 'start');
  s += svgTxt(158, 130, 'tether + hook', 'el r', 'start');
  s += '<rect class="body g" x="140" y="228" width="20" height="14" rx="2"/>';
  s += svgTxt(130, 240, 'winch', 'el', 'end');
  s += svgTxt(170, 270, 'Tether: winched down onto the platform', 'el', 'middle');
  s += heli(500, 70);
  for (const sx of [470, 530]) {
    s += `<circle class="dot b" cx="${sx}" cy="214" r="5"/>`;
    s += `<line class="ge r d" x1="${sx}" y1="210" x2="500" y2="88"/>`;
  }
  s += svgTxt(560, 140, 'deck sensors close', 'el r', 'start') + svgTxt(560, 156, 'the autopilot loop', 'el r', 'start');
  s += svgTxt(515, 270, 'Tetherless: automatic precision landing', 'el', 'middle');
  s += svgTxt(410, 196, 'clamps slide over skids', 'el m', 'end');
  $(id).innerHTML = s;
}

/* Figure 6: mid-air retrieval sequence */
drawDiagram('c18-mars-fig', {
  w: 680, h: 260,
  nodes: [
    { id: 'a', x: 80, y: 90, h: 50, label: '1 · Parachute\ndeploys' },
    { id: 'b', x: 235, y: 90, h: 50, label: '2 · Helicopter\nsnags canopy' },
    { id: 'c', x: 405, y: 90, h: 50, label: '3 · Winch absorbs\nthe shock', hl: 1 },
    { id: 'd', x: 585, y: 90, h: 50, label: '4 · Flown to ship\nas a sling load' },
  ],
  edges: [
    { from: 'a', fs: 'r', to: 'b', ts: 'l' },
    { from: 'b', fs: 'r', to: 'c', ts: 'l' },
    { from: 'c', fs: 'r', to: 'd', ts: 'l' },
  ],
  notes: [
    { x: 80, y: 140, text: 'parafoil + power:', c: 'm' },
    { x: 80, y: 156, text: 'slower descent', c: 'm' },
    { x: 235, y: 140, text: 'hooks on poles', c: 'm' },
    { x: 405, y: 140, text: 'main chute dropped', r: 1 },
    { x: 405, y: 156, text: 'for ~2,500 lb UAVs', r: 1 },
    { x: 340, y: 210, text: 'no final-approach guidance needed; dedicated aircraft, trained crew, daylight' },
    { x: 340, y: 232, text: 'Vietnam reconnaissance drones: over 96% mission success', c: 'm' },
  ],
});

/* Figure 7: ship motion envelope and air wake */
{
  const id = 'c18-motion';
  let s = arrowDefs(id);
  const x0 = 190;
  const k = 8;
  for (const d of [0, 10, 20, 30, 40, 50]) s += `<line class="grid" x1="${x0 + d * k}" x2="${x0 + d * k}" y1="14" y2="158"/>${svgTxt(x0 + d * k, 172, `${d}°`, 'tk')}`;
  const rows = [['permanent trim (bow or stern)', 5], ['permanent list', 15], ['pitch, up or down', 10]];
  rows.forEach(([name, v], i) => {
    const y = 24 + i * 34;
    s += `<rect class="bar b" x="${x0}" y="${y}" width="${v * k}" height="20" rx="3"/>`;
    s += svgTxt(x0 - 10, y + 15, name, 'el', 'end') + svgTxt(x0 + v * k + 8, y + 15, `${v}°`, 'el', 'start');
  });
  const y = 24 + 3 * 34;
  s += `<rect class="bar r" x="${x0}" y="${y}" width="${30 * k}" height="20" rx="3"/><rect class="bar g" x="${x0 + 30 * k}" y="${y}" width="${15 * k}" height="20" rx="3"/>`;
  s += svgTxt(x0 - 10, y + 15, 'roll, either side', 'el', 'end');
  s += svgTxt(x0 + 15 * k, y + 15, 'full performance', 'el', 'middle');
  s += svgTxt(x0 + 45 * k + 8, y + 15, '45°: survive', 'el', 'start');
  s += '<path class="body" d="M30,246 L360,246 L346,262 L46,262Z"/><rect class="body" x="120" y="212" width="54" height="34" rx="2"/><rect class="body" x="134" y="196" width="22" height="16" rx="2"/>';
  s += '<path class="ln b" d="M176,214 q16,-10 28,2 q12,12 26,-2 q14,-12 28,2 q12,10 26,-2"/><path class="ln b" d="M176,230 q18,-8 30,4 q12,10 28,-2 q14,-10 30,4"/>';
  s += svgTxt(250, 200, 'air wake (burble)', 'el b', 'middle');
  s += arrow(id, 600, 204, 372, 236, 'r');
  s += svgTxt(640, 180, 'approach: enough control', 'el r', 'end') + svgTxt(640, 196, 'to fly through, or avoid it', 'el r', 'end');
  $(id).innerHTML = s;
}
