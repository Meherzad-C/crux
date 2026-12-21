import { $, arrow, arrowDefs, fmt, frame, line, samples, svgTxt } from '../figures.js';

/* Figure 1: body axes and control surfaces (top view, nose to the right) */
{
  const id = 'c5-axes';
  let s = arrowDefs(id);
  // Fuselage, wing, tails
  s += '<path class="body" d="M130,150 Q140,138 170,138 L430,140 Q470,142 486,150 Q470,158 430,160 L170,162 Q140,162 130,150Z"/>';
  s += '<path class="body" d="M300,140 L292,30 L340,30 L352,140 L352,160 L340,270 L292,270 L300,160Z"/>';
  s += '<path class="body" d="M150,142 L140,100 L168,100 L182,142 L182,158 L168,200 L140,200 L150,158Z"/>';
  // Control surfaces (accent)
  s += '<path class="body h" d="M292,30 L304,30 L305,86 L294,86Z"/><path class="body h" d="M294,214 L305,214 L304,270 L292,270Z"/>';
  s += '<path class="body h" d="M140,100 L148,100 L148,140 L146,140Z"/><path class="body h" d="M146,160 L148,160 L148,200 L140,200Z"/>';
  s += '<rect class="body h" x="122" y="147" width="22" height="6" rx="2"/>';
  // Leader labels
  s += `<line class="ax" x1="292" y1="58" x2="236" y2="58"/>${svgTxt(230, 62, 'aileron', 'el r', 'end')}`;
  s += `<line class="ax" x1="292" y1="242" x2="236" y2="242"/>${svgTxt(230, 246, 'aileron', 'el r', 'end')}`;
  s += `<line class="ax" x1="142" y1="118" x2="100" y2="118"/>${svgTxt(94, 122, 'elevator', 'el r', 'end')}`;
  s += `<line class="ax" x1="122" y1="150" x2="100" y2="150"/>${svgTxt(94, 154, 'rudder', 'el r', 'end')}`;
  // Axes from the CG
  const cx = 330;
  const cy = 150;
  s += `<circle class="dot k" cx="${cx}" cy="${cy}" r="4"/>`;
  s += arrow(id, cx, cy, 580, cy, 'b') + svgTxt(586, cy + 4, 'x', 'nl b', 'start');
  s += arrow(id, cx, cy, cx, 292, 'b') + svgTxt(cx + 10, 292, 'y (right wing)', 'el b', 'start');
  s += `<circle cx="${cx}" cy="${cy}" r="10" fill="none" stroke="var(--blue)" stroke-width="1.6"/>`;
  s += `<path d="M${cx - 6},${cy - 6}L${cx + 6},${cy + 6}M${cx + 6},${cy - 6}L${cx - 6},${cy + 6}" stroke="var(--blue)" stroke-width="1.6"/>`;
  s += svgTxt(cx + 16, cy - 14, 'z (down, into page)', 'el b', 'start');
  // Rotation arrows
  s += `<path class="vec m" d="M540,128 A10,22 0 1 1 540,172" marker-end="url(#${id}-a)"/>`;
  s += `<path class="vec m" d="M308,280 A22,9 0 1 0 352,280" marker-end="url(#${id}-a)"/>`;
  // Legend
  const rows = [['roll about x', 'ailerons'], ['pitch about y', 'elevator'], ['yaw about z', 'rudder'], ['speed, climb', 'throttle']];
  rows.forEach(([a, b], i) => { s += svgTxt(496, 36 + i * 20, a, 'el', 'start') + svgTxt(668, 36 + i * 20, b, 'el r', 'end'); });
  $(id).innerHTML = s;
}

/* Figure 2: weight-and-balance envelope */
{
  const f = frame({ id: 'c5-wb', x: 120, y: 20, w: 500, h: 180, xr: [10, 50], yr: [0.4, 1.1], xt: [10, 20, 30, 40, 50], yt: [], fx: (v) => `${v}%`, xl: 'CG position along x (% of mean chord)' });
  let s = f.svg;
  const P = (x, y) => `${f.sx(x).toFixed(1)},${f.sy(y).toFixed(1)}`;
  s += `<path class="area" d="M${P(18, 0.55)}L${P(22, 1)}L${P(35, 1)}L${P(35, 0.55)}Z"/>`;
  s += `<path class="ln" d="M${P(18, 0.55)}L${P(22, 1)}L${P(35, 1)}L${P(35, 0.55)}Z"/>`;
  s += `<line class="ge r d" x1="${f.sx(40)}" x2="${f.sx(40)}" y1="20" y2="200"/>` + svgTxt(f.sx(40) + 6, 34, 'neutral point', 'el r', 'start');
  s += svgTxt(f.sx(28.5), f.sy(0.86), 'stable and', 'el') + svgTxt(f.sx(28.5), f.sy(0.86) + 15, 'controllable', 'el');
  s += svgTxt(f.sx(19) - 6, f.sy(0.8), 'forward limit:', 'el m', 'end') + svgTxt(f.sx(19) - 6, f.sy(0.8) + 15, 'control power', 'el m', 'end');
  s += svgTxt(f.sx(35) + 8, f.sy(0.7), 'aft limit:', 'el m', 'start') + svgTxt(f.sx(35) + 8, f.sy(0.7) + 15, 'stability', 'el m', 'start');
  s += `<line class="ln b" x1="${f.sx(27)}" y1="${f.sy(0.95)}" x2="${f.sx(30.5)}" y2="${f.sy(0.62)}" marker-end="url(#c5-wb-b)"/>`;
  s += svgTxt(f.sx(30.5) + 6, f.sy(0.6) + 2, 'fuel burn', 'el b', 'start');
  s += svgTxt(112, f.sy(1) + 4, 'max take-off', 'tk', 'end') + svgTxt(112, f.sy(0.55) + 4, 'minimum', 'tk', 'end');
  s += svgTxt(112, f.sy(0.775) + 4, 'weight', 'al', 'end');
  $('c5-wb').innerHTML = `<defs><marker id="c5-wb-b" viewBox="0 0 10 10" refX="10" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto"><path d="M0,0L10,5L0,10z" fill="var(--blue)"/></marker></defs>${s}`;
}

/* Figure 3: longitudinal moment balance (side view, nose to the right) */
{
  const id = 'c5-balance';
  let s = arrowDefs(id);
  s += '<path class="body" d="M70,132 Q80,124 120,124 L520,124 Q590,126 616,140 Q590,154 520,156 L120,156 Q80,156 70,148Z"/>';
  s += '<ellipse class="body g" cx="396" cy="140" rx="48" ry="7"/>';
  s += '<path class="body" d="M78,124 L90,84 L112,84 L120,124Z"/><ellipse class="body g" cx="104" cy="140" rx="24" ry="4"/>';
  const ac = [384, 140];
  const cg = [348, 140];
  const tail = [100, 140];
  s += `<circle class="dot k" cx="${cg[0]}" cy="${cg[1]}" r="6"/><path d="M${cg[0]},${cg[1] - 6}A6,6 0 0 1 ${cg[0] + 6},${cg[1]}L${cg[0]},${cg[1]}Z" fill="var(--surface)"/>`;
  s += svgTxt(cg[0] - 10, cg[1] - 12, 'CG', 'el', 'end');
  s += `<circle class="dot" cx="${ac[0]}" cy="${ac[1]}" r="3.5"/>` + svgTxt(ac[0] + 8, ac[1] - 8, 'ac (wing–fuselage)', 'el', 'start');
  s += arrow(id, ac[0], ac[1] - 4, ac[0], 40) + svgTxt(ac[0] + 8, 50, 'L', 'nl', 'start');
  s += `<path class="vec m" d="M${ac[0] + 22},${ac[1] + 16} A26,26 0 0 1 ${ac[0] - 22},${ac[1] + 16}" marker-end="url(#${id}-a)"/>` + svgTxt(ac[0] + 30, ac[1] + 34, 'M_ac', 'el', 'start');
  s += arrow(id, cg[0], cg[1] + 6, cg[0], 236) + svgTxt(cg[0] - 10, 232, 'W', 'nl', 'end');
  s += arrow(id, tail[0], tail[1] - 4, tail[0], 52, 'r') + svgTxt(tail[0] + 10, 62, 'L_t', 'nl r', 'start');
  s += arrow(id, 470, 104, 420, 104) + svgTxt(476, 108, 'D', 'nl', 'start');
  s += arrow(id, 600, 176, 660, 176) + svgTxt(630, 196, 'T', 'nl');
  // Dimensions
  const dim = (x1, x2, y, t) => `<line class="ax" x1="${x1}" x2="${x2}" y1="${y}" y2="${y}"/><line class="ax" x1="${x1}" x2="${x1}" y1="${y - 5}" y2="${y + 5}"/><line class="ax" x1="${x2}" x2="${x2}" y1="${y - 5}" y2="${y + 5}"/>${svgTxt((x1 + x2) / 2, y + 16, t, 'el m')}`;
  s += dim(cg[0], ac[0], 210, 'x_a');
  s += dim(tail[0], cg[0], 210, 'x_t');
  const vdim = (x, y1, y2, t) => `<line class="ax" x1="${x}" x2="${x}" y1="${y1}" y2="${y2}"/><line class="ax" x1="${x - 5}" x2="${x + 5}" y1="${y1}" y2="${y1}"/><line class="ax" x1="${x - 5}" x2="${x + 5}" y1="${y2}" y2="${y2}"/>${svgTxt(x + 8, (y1 + y2) / 2 + 4, t, 'el m', 'start')}`;
  s += vdim(500, 104, 140, 'z_a');
  s += vdim(560, 140, 176, 'z_e');
  $(id).innerHTML = s;
}

/* Figure 4: CG versus neutral point, trim and gust response */
{
  const xnp = 40;
  const cm0 = 0.12;
  const cmDe = -0.015;
  const cg = $('c5-cg');
  const de = $('c5-de');
  const presets = { stable: [25, 4], light: [36, 6], aft: [45, 4] };
  const draw = () => {
    const xcg = Number(cg.value);
    const d = Number(de.value);
    const slope = (xcg - xnp) / 100;
    const sm = -slope;
    const left = frame({ id: 'c5-stab', x: 62, y: 20, w: 250, h: 230, xr: [0, 1.4], yr: [-0.15, 0.15], xt: [0, 0.4, 0.8, 1.2], yt: [-0.1, 0, 0.1], fx: (v) => fmt(v, 1), fy: (v) => fmt(v, 1), xl: 'lift coefficient', yl: 'pitching moment coefficient', yo: 44 });
    const right = frame({ id: 'c5-stab-r', x: 410, y: 20, w: 250, h: 230, xr: [0, 6], yr: [-4, 4], xt: [0, 2, 4, 6], yt: [-4, -2, 0, 2, 4], xl: 'time after gust (s)', yl: 'change in angle of attack (°)', yo: 34 });
    let s = left.svg + right.svg;
    s += `<line class="ax" x1="62" x2="312" y1="${left.sy(0).toFixed(1)}" y2="${left.sy(0).toFixed(1)}"/>`;
    for (const k of [-10, -5, 0, 5, 10]) {
      if (k === d) continue;
      s += line(left, [[0, cm0 + cmDe * k], [1.4, cm0 + cmDe * k + slope * 1.4]], 'm');
      const yEnd = cm0 + cmDe * k + slope * 1.4;
      if (yEnd > -0.15 && yEnd < 0.15) s += svgTxt(318, (left.sy(yEnd) + 4).toFixed(1), `${k > 0 ? '+' : ''}${k}°`, 'tk', 'start');
    }
    const c0 = cm0 + cmDe * d;
    s += line(left, [[0, c0], [1.4, c0 + slope * 1.4]], 'r');
    const clTrim = sm > 0 ? c0 / sm : NaN;
    const trimOk = Number.isFinite(clTrim) && clTrim >= 0 && clTrim <= 1.4;
    if (trimOk) s += `<circle class="dot" cx="${left.sx(clTrim).toFixed(1)}" cy="${left.sy(0).toFixed(1)}" r="6"/>${svgTxt(left.sx(clTrim).toFixed(1), (left.sy(0) - 12).toFixed(1), 'trim', 'el r')}`;
    s += svgTxt(70, 36, 'nose up', 'tk', 'start') + svgTxt(70, 244, 'nose down', 'tk', 'start');
    // Gust response: x'' = -k sm x - c x'
    const k = 66;
    const c = 2.4;
    let x = 2;
    let v = 0;
    const pts = [[0, x]];
    let diverged = false;
    for (let t = 0.01; t <= 6.0001; t += 0.01) {
      v += (-k * sm * x - c * v) * 0.01;
      x += v * 0.01;
      if (Math.abs(x) > 4) { pts.push([t, Math.sign(x) * 4]); diverged = true; break; }
      pts.push([t, x]);
    }
    s += `<line class="ax" x1="410" x2="660" y1="${right.sy(0).toFixed(1)}" y2="${right.sy(0).toFixed(1)}"/>`;
    s += line(right, pts, sm > 0 ? 'b' : 'r');
    const msg = sm > 0.001 ? 'returns to trim' : Math.abs(sm) <= 0.001 ? 'neutral: stays displaced' : 'diverges';
    s += svgTxt(652, 40, msg, sm > 0.001 ? 'el b' : 'el r', 'end');
    $('c5-stab').innerHTML = s;
    $('c5-cg-out').value = `${xcg}%`;
    $('c5-de-out').value = `${d > 0 ? '+' : ''}${d}°`;
    const log = $('c5-stab-log');
    if (sm > 0.001) {
      log.textContent = `Static margin ${fmt(sm * 100)}% of chord, so dCm/dCL = ${fmt(slope, 2)}. `
        + (trimOk ? `Trim at CL = ${fmt(clTrim, 2)}; one more degree of elevator moves trim by ${fmt(-cmDe / sm, 2)} in CL. ` : 'No trim point inside the usable lift range at this elevator setting: change the elevator. ')
        + (diverged ? '' : 'After the gust the angle of attack swings back and settles.');
    } else if (sm >= -0.001) {
      log.textContent = 'The CG is at the neutral point: the moment no longer changes with lift, so the aircraft has no preferred angle of attack and the gust’s 2° simply stays.';
    } else {
      log.textContent = `The CG is ${fmt(-sm * 100)}% of chord behind the neutral point: dCm/dCL = +${fmt(slope, 2)}, so a nose-up gust creates more nose-up moment and the angle of attack runs away. Only a fast automatic control system could fly this aircraft.`;
    }
  };
  cg.addEventListener('input', draw);
  de.addEventListener('input', draw);
  for (const button of document.querySelectorAll('[data-c]')) {
    button.addEventListener('click', () => { [cg.value, de.value] = presets[button.dataset.c]; draw(); });
  }
  draw();
}

/* Figure 5: directional and lateral static stability */
{
  const id = 'c5-latdir-fig';
  let s = arrowDefs(id);
  // Top view, aircraft yawed 15° nose-left of the wind (wind from the left)
  const b = -15 * Math.PI / 180;
  const cx = 170;
  const cy = 150;
  const R = (x, y) => [cx + x * Math.cos(b) - y * Math.sin(b), cy + x * Math.sin(b) + y * Math.cos(b)];
  const poly = (pts) => pts.map(([x, y], i) => `${i ? 'L' : 'M'}${R(x, y).map((v) => v.toFixed(1)).join(',')}`).join('') + 'Z';
  s += `<path class="body" d="${poly([[-110, -6], [100, -6], [118, 0], [100, 6], [-110, 6]])}"/>`;
  s += `<path class="body" d="${poly([[-10, -6], [-22, -96], [10, -96], [20, -6], [20, 6], [10, 96], [-22, 96], [-10, 6]])}"/>`;
  s += `<path class="body" d="${poly([[-96, -6], [-104, -34], [-88, -34], [-82, -6], [-82, 6], [-88, 34], [-104, 34], [-96, 6]])}"/>`;
  s += `<path class="body h" d="${poly([[-112, -2], [-90, -2], [-90, 2], [-112, 2]])}"/>`;
  for (const y of [60, 240]) s += arrow(id, 10, y, 50, y, 'b');
  s += svgTxt(12, 48, 'relative wind', 'el b', 'start');
  const [tx, ty] = R(-100, 0);
  s += arrow(id, tx, ty, tx + 26 * Math.sin(-b) * 0 + 0, ty - 34, 'r') + svgTxt(tx - 6, ty - 40, 'fin side force', 'el r', 'middle');
  s += `<line class="ax" stroke-dasharray="3 3" x1="${cx}" y1="${cy}" x2="${cx + 150}" y2="${cy}"/>`;
  s += `<path class="axis" d="M${cx + 140},${cy} A140,140 0 0 0 ${(cx + 140 * Math.cos(b)).toFixed(1)},${(cy + 140 * Math.sin(b)).toFixed(1)}"/>` + svgTxt(cx + 150, cy - 14, 'β', 'nl', 'start');
  s += `<path class="vec" d="M${cx + 36},${cy - 34} A48,48 0 0 1 ${cx + 46},${cy + 14}" marker-end="url(#${id}-r)"/>` + svgTxt(cx + 52, cy + 34, 'nose swings back', 'el r', 'start');
  s += svgTxt(170, 292, 'top view: yaw restored', 'el m');
  // Front view: dihedral wing, crosswind from the screen right
  const fx = 500;
  const fy = 150;
  s += `<path class="body" d="M${fx},${fy - 2} L${fx - 130},${fy - 36} L${fx - 130},${fy - 28} L${fx},${fy + 6} L${fx + 130},${fy - 28} L${fx + 130},${fy - 36}Z"/>`;
  s += `<circle class="body" cx="${fx}" cy="${fy + 4}" r="16"/>`;
  s += `<path class="ax" d="M${fx - 60},${fy - 16} L${fx - 150},${fy - 16}" stroke-dasharray="3 3"/>`;
  s += svgTxt(fx - 92, fy - 2, 'Γ', 'nl', 'middle');
  for (const y of [190, 214, 238]) s += arrow(id, 670, y, 624, y - 20, 'b');
  s += svgTxt(660, 262, 'sideslip wind', 'el b', 'end');
  s += arrow(id, fx + 96, fy - 34, fx + 96, fy - 104, 'r') + svgTxt(fx + 96, fy - 112, 'higher α, more lift', 'el r');
  s += arrow(id, fx - 96, fy - 34, fx - 96, fy - 66) + svgTxt(fx - 104, fy - 64, 'lower α', 'el', 'end');
  s += svgTxt(fx + 104, fy + 2, 'windward wing', 'el m');
  s += `<path class="vec" d="M${fx + 40},${fy - 70} A46,46 0 0 0 ${fx - 40},${fy - 70}" marker-end="url(#${id}-r)"/>`;
  s += svgTxt(fx, fy - 98, 'roll', 'el r');
  s += svgTxt(fx, 292, 'front view: sideslip removed', 'el m');
  $(id).innerHTML = s;
}

/* Figure 6: the five dynamic modes */
{
  const panels = [
    { t: 'Short period', sub: 'longitudinal · fast, well damped', f: (t) => Math.exp(-1.2 * t) * Math.cos(6 * t), T: 4, x: 20, y: 28 },
    { t: 'Phugoid', sub: 'longitudinal · slow, lightly damped', f: (t) => Math.exp(-0.06 * t) * Math.cos(0.5 * t), T: 40, x: 240, y: 28 },
    { t: 'Roll', sub: 'lateral · first order, fast', f: (t) => 1 - Math.exp(-3 * t), T: 3, x: 460, y: 28 },
    { t: 'Spiral', sub: 'lateral · first order, slow', f: (t) => 0.15 * Math.exp(0.045 * t), T: 40, x: 130, y: 168 },
    { t: 'Dutch roll', sub: 'yaw + roll oscillation', f: (t) => Math.exp(-0.25 * t) * Math.sin(2.4 * t), g: (t) => 0.6 * Math.exp(-0.25 * t) * Math.sin(2.4 * t - 1.2), T: 12, x: 350, y: 168 },
  ];
  let s = '';
  for (const p of panels) {
    const w = 190;
    const h = 72;
    const top = p.y + 26;
    const mid = top + h / 2;
    s += svgTxt(p.x, p.y, p.t, 'nl', 'start') + svgTxt(p.x, p.y + 15, p.sub, 'el m', 'start');
    s += `<line class="ax" x1="${p.x}" x2="${p.x + w}" y1="${mid}" y2="${mid}"/><line class="ax" x1="${p.x}" x2="${p.x}" y1="${top}" y2="${top + h}"/>`;
    const pts = samples(p.f, 0, p.T, 160).map(([t, v]) => `${(p.x + t / p.T * w).toFixed(1)},${(mid - v * h / 2.2).toFixed(1)}`);
    s += `<path class="ln r" d="M${pts.join('L')}"/>`;
    if (p.g) {
      const q = samples(p.g, 0, p.T, 160).map(([t, v]) => `${(p.x + t / p.T * w).toFixed(1)},${(mid - v * h / 2.2).toFixed(1)}`);
      s += `<path class="ln b d" d="M${q.join('L')}"/>`;
    }
    s += svgTxt(p.x + w, top + h + 14, 'time →', 'tk', 'end');
  }
  s += svgTxt(566, 220, 'accent: yaw', 'el r', 'start') + svgTxt(566, 236, 'dashed: roll', 'el b', 'start');
  $('c5-modes').innerHTML = s;
}
