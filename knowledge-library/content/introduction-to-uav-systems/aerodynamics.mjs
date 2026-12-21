import { $, arrow, arrowDefs, fmt, frame, line, pressGroup, samples, svgTxt } from '../figures.js';

/* NACA 230xx section from the standard five-digit equations (mean line 230: m = 0.2025, k1 = 15.957). */
function naca230(t, n = 80) {
  const m = 0.2025;
  const k1 = 15.957;
  const camber = (x) => (x < m ? k1 / 6 * (x ** 3 - 3 * m * x ** 2 + m * m * (3 - m) * x) : k1 * m ** 3 / 6 * (1 - x));
  const slope = (x) => (x < m ? k1 / 6 * (3 * x * x - 6 * m * x + m * m * (3 - m)) : -k1 * m ** 3 / 6);
  const thick = (x) => 5 * t * (0.2969 * Math.sqrt(x) - 0.126 * x - 0.3516 * x * x + 0.2843 * x ** 3 - 0.1015 * x ** 4);
  const upper = [];
  const lower = [];
  for (let i = 0; i <= n; i += 1) {
    const x = (1 - Math.cos(Math.PI * i / n)) / 2;
    const th = Math.atan(slope(x));
    const yt = thick(x);
    const yc = camber(x);
    upper.push([x - yt * Math.sin(th), yc + yt * Math.cos(th)]);
    lower.push([x + yt * Math.sin(th), yc - yt * Math.cos(th)]);
  }
  return { upper, lower, camber, thick };
}

const path = (pts, map) => pts.map(([x, y], i) => `${i ? 'L' : 'M'}${map(x, y).map((v) => v.toFixed(1)).join(',')}`).join('');

/* Figure 1: forces in level flight and on the airfoil */
{
  const id = 'c3-forces';
  let s = arrowDefs(id);
  // Left: a simple side view of an aircraft.
  s += '<path class="body" d="M70,150 Q78,138 110,138 L200,140 Q222,142 232,148 L232,152 Q222,158 200,160 L110,162 Q78,162 70,150Z"/>';
  s += '<path class="body" d="M118,147 L166,147 L170,153 L114,153Z"/><path class="body" d="M206,141 L222,116 L232,116 L226,145Z"/>';
  s += arrow(id, 150, 132, 150, 50) + svgTxt(160, 62, 'Lift', 'el', 'start');
  s += arrow(id, 150, 168, 150, 250) + svgTxt(160, 244, 'Weight', 'el', 'start');
  s += arrow(id, 240, 150, 296, 150) + svgTxt(268, 140, 'Thrust', 'el');
  s += arrow(id, 64, 150, 16, 150) + svgTxt(40, 140, 'Drag', 'el');
  s += svgTxt(150, 290, 'level flight', 'el m');
  // Right: airfoil at angle of attack.
  const a = 9 * Math.PI / 180;
  const le = [400, 168];
  const c = 230;
  const map = (x, y) => [le[0] + c * (x * Math.cos(a) + y * Math.sin(a)), le[1] + c * (x * Math.sin(a) - y * Math.cos(a))];
  const foil = naca230(0.15, 60);
  s += `<path class="body" d="${path(foil.upper, map)}${path(foil.lower.slice().reverse(), map).replace('M', 'L')}Z"/>`;
  s += `<line class="ax" stroke-dasharray="4 3" x1="${le[0]}" y1="${le[1]}" x2="${map(1, 0)[0].toFixed(1)}" y2="${map(1, 0)[1].toFixed(1)}"/>`;
  s += `<line class="ax" stroke-dasharray="2 3" x1="${le[0] - 20}" y1="${le[1]}" x2="${le[0] + 120}" y2="${le[1]}"/>`;
  s += `<path class="axis" d="M${le[0] + 70},${le[1]} A70,70 0 0 1 ${map(70 / c, 0).map((v) => v.toFixed(1)).join(',')}"/>`;
  s += svgTxt(le[0] + 78, le[1] + 9, 'α', 'el');
  for (const y of [96, 168, 240]) s += arrow(id, 326, y, 372, y, 'b');
  s += svgTxt(349, 84, 'V∞', 'el b');
  const [ax, ay] = map(0.25, 0.03);
  s += `<circle class="dot k" cx="${ax.toFixed(1)}" cy="${ay.toFixed(1)}" r="4"/>`;
  s += arrow(id, ax, ay, ax, ay - 112) + svgTxt(ax - 8, ay - 96, 'L', 'el', 'end');
  s += arrow(id, ax, ay, ax + 46, ay) + svgTxt(ax + 52, ay - 6, 'D', 'el', 'start');
  s += arrow(id, ax, ay, ax + 46, ay - 112, 'r') + svgTxt(ax + 52, ay - 102, 'F', 'el r', 'start');
  s += `<path class="vec m" d="M${ax + 24},${ay - 4} A24,24 0 0 0 ${ax - 22},${ay + 6}" marker-end="url(#${id}-a)"/>`;
  s += svgTxt(ax - 30, ay - 16, 'M', 'el', 'end');
  s += svgTxt(ax - 14, ay + 34, 'ac ≈ c/4', 'el m', 'end');
  s += svgTxt(map(1, 0)[0] - 6, map(1, 0)[1] + 22, 'chord', 'el m', 'end');
  $(id).innerHTML = s;
}

/* Figure 2: NACA 23021 geometry */
{
  const foil = naca230(0.21, 100);
  const x0 = 60;
  const c = 560;
  const y0 = 130;
  const map = (x, y) => [x0 + c * x, y0 - c * y];
  let s = `<path class="body" d="${path(foil.upper, map)}${path(foil.lower.slice().reverse(), map).replace('M', 'L')}Z"/>`;
  s += `<line class="ax" stroke-dasharray="5 4" x1="${x0}" y1="${y0}" x2="${x0 + c}" y2="${y0}"/>`;
  s += `<path class="ln r d" d="${path(samples(foil.camber, 0, 1, 80), map)}"/>`;
  // Maximum thickness sits at 30% chord for the NACA thickness form.
  const xt = 0.3;
  const yc = foil.camber(xt);
  const yt = foil.thick(xt);
  const [tx, tyTop] = map(xt, yc + yt);
  const [, tyBot] = map(xt, yc - yt);
  s += `<line class="vec k" x1="${tx}" y1="${tyTop.toFixed(1)}" x2="${tx}" y2="${tyBot.toFixed(1)}"/>`;
  s += svgTxt(tx + 8, tyTop - 10, `maximum thickness ${fmt(2 * yt * 100, 0)}% c at 30% c`, 'el', 'start');
  const xm = 0.2025 * (1 - Math.sqrt(0.2025 / 3));
  const [mx, my] = map(xm, foil.camber(xm));
  s += `<circle class="dot" cx="${mx.toFixed(1)}" cy="${my.toFixed(1)}" r="4"/>`;
  s += svgTxt(mx - 6, y0 + 92, `maximum camber ${fmt(foil.camber(xm) * 100, 1)}% c at ${fmt(xm * 100, 0)}% c`, 'el r', 'start');
  s += `<line class="ax" x1="${mx.toFixed(1)}" y1="${(my + 6).toFixed(1)}" x2="${mx.toFixed(1)}" y2="${y0 + 78}"/>`;
  const [qx, qy] = map(0.25, foil.camber(0.25));
  s += `<circle class="dot k" cx="${qx.toFixed(1)}" cy="${qy.toFixed(1)}" r="3.5"/>`;
  s += svgTxt(x0 - 4, y0 + 30, 'leading edge', 'el', 'start') + svgTxt(x0 + c, y0 + 22, 'trailing edge', 'el', 'end');
  s += svgTxt(470, y0 - 10, 'chord line', 'el m') + svgTxt(470, y0 + 40, 'mean camber line', 'el r');
  s += `<line class="ax" x1="470" y1="${y0 + 28}" x2="470" y2="${(map(0.732, foil.camber(0.732))[1] + 3).toFixed(1)}"/>`;
  s += svgTxt(qx - 6, y0 - 76, 'quarter chord (ac)', 'el', 'end');
  s += `<line class="ax" x1="${qx.toFixed(1)}" y1="${(qy - 4).toFixed(1)}" x2="${qx.toFixed(1)}" y2="${y0 - 70}"/>`;
  s += svgTxt(340, 238, 'NACA 23021: x and y in units of chord c', 'el m');
  $('c3-airfoil-fig').innerHTML = s;
}

/* Figure 3: interactive drag polar */
{
  const inputs = { cdo: $('c3-cdo'), ar: $('c3-ar'), e: $('c3-e') };
  const presets = {
    ex: { cdo: 0.021, ar: 10, e: 0.796 },
    raven: { cdo: 0.021, ar: 3.7, e: 0.796 },
    gh: { cdo: 0.021, ar: 25, e: 0.796 },
  };
  const draw = () => {
    const cdo = Number(inputs.cdo.value);
    const ar = Number(inputs.ar.value);
    const e = Number(inputs.e.value);
    const k = 1 / (Math.PI * e * ar);
    const kRef = 1 / (Math.PI * e * 3);
    const clStar = Math.sqrt(cdo / k);
    const cdStar = 2 * cdo;
    const ld = 1 / (2 * Math.sqrt(k * cdo));
    const f = frame({
      id: 'c3-polar-fig', x: 70, y: 18, w: 560, h: 260, xr: [0, 0.12], yr: [0, 1.6],
      xt: [0.02, 0.04, 0.06, 0.08, 0.1, 0.12], yt: [0, 0.4, 0.8, 1.2, 1.6],
      fx: (v) => fmt(v, 2), fy: (v) => fmt(v, 1), xl: 'drag coefficient', yl: 'lift coefficient', yo: 50,
    });
    const curve = (kk) => samples((cl) => cl, 0, 1.6, 120).map(([cl]) => [cdo + kk * cl * cl, cl]);
    let s = f.svg;
    s += line(f, curve(kRef), 'm d');
    s += line(f, curve(k), '');
    const tip = Math.min(1.6, clStar * 1.45);
    s += line(f, [[0, 0], [tip / ld, tip]], 'r');
    s += `<line class="ax" stroke-dasharray="3 3" x1="${f.sx(cdo).toFixed(1)}" x2="${f.sx(cdo).toFixed(1)}" y1="${f.sy(0)}" y2="${f.sy(1.6)}"/>`;
    s += svgTxt((f.sx(cdo) + 5).toFixed(1), 34, `zero-lift drag ${fmt(cdo, 3)}`, 'el m', 'start');
    const px = f.sx(cdStar);
    const py = f.sy(clStar);
    if (cdStar <= 0.12 && clStar <= 1.6) {
      s += `<circle class="dot" cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="6"/>`;
      s += svgTxt((px + 12).toFixed(1), (py + 4).toFixed(1), `(L/D)max = ${fmt(ld, 2)}`, 'el r', 'start');
    }
    const refCl = 0.9;
    s += svgTxt(Math.min(620, f.sx(cdo + kRef * refCl * refCl) + 8).toFixed(1), f.sy(refCl).toFixed(1), 'AR 3', 'el m', 'start');
    $('c3-polar-fig').innerHTML = s;
    $('c3-cdo-out').value = fmt(cdo, 3);
    $('c3-ar-out').value = fmt(ar, 1);
    $('c3-e-out').value = fmt(e, 3);
    $('c3-k').textContent = fmt(k, 4);
    $('c3-ld').textContent = fmt(ld, 2);
    $('c3-cl').textContent = fmt(clStar, 2);
    $('c3-eta').textContent = `${fmt((1 - 1 / ld) * 100, 1)}%`;
    $('c3-polar-log').textContent = `At a lift coefficient of ${fmt(clStar, 2)}, induced drag equals zero-lift drag (${fmt(cdo, 3)} each), so the total drag coefficient is ${fmt(cdStar, 3)}. `
      + (clStar > 1.3 ? 'That lift coefficient is close to stall for a typical wing, so a real aircraft could not quite reach this L/D.' : `Compared with an AR 3 wing with the same zero-lift drag, this wing gets ${fmt(ld / (1 / (2 * Math.sqrt(kRef * cdo))), 2)} times the L/D.`);
  };
  for (const input of Object.values(inputs)) input.addEventListener('input', draw);
  for (const button of document.querySelectorAll('[data-p]')) {
    button.addEventListener('click', () => {
      const p = presets[button.dataset.p];
      for (const key of Object.keys(p)) inputs[key].value = p[key];
      draw();
    });
  }
  draw();
}

/* Figure 4: downwash and induced drag */
{
  const id = 'c3-induced-fig';
  let s = arrowDefs(id);
  s += '<rect class="body" x="40" y="134" width="240" height="12" rx="6"/>';
  for (let x = 60; x <= 260; x += 40) s += svgTxt(x, 172, '+', 'nl b') + svgTxt(x, 124, '−', 'nl r');
  for (const [cx, dir] of [[40, -1], [280, 1]]) {
    s += `<path class="vec m" d="M${cx},${150} a${16 * dir},16 0 1 ${dir > 0 ? 0 : 1} ${0},-28" marker-end="url(#${id}-a)"/>`;
  }
  for (const x of [70, 130, 190, 250]) s += arrow(id, x, 70, x, 104, 'r');
  s += svgTxt(160, 58, 'downwash w', 'el r');
  s += svgTxt(160, 200, 'front view: high pressure below', 'el m') + svgTxt(160, 216, 'spills round the tips', 'el m');
  s += svgTxt(40, 242, 'tip vortex', 'el', 'middle') + svgTxt(280, 242, 'tip vortex', 'el', 'middle');
  // Velocity triangle
  const A = [336, 214];
  const B = [500, 214];
  const C = [500, 248];
  s += arrow(id, A[0], A[1], B[0], B[1], 'b') + svgTxt(418, 204, 'V', 'el b');
  s += arrow(id, B[0], B[1], C[0], C[1], 'r') + svgTxt(492, 236, 'w', 'el r', 'end');
  s += arrow(id, A[0], A[1], C[0], C[1]) + svgTxt(410, 262, 'effective wind', 'el');
  const eps = Math.atan2(C[1] - A[1], C[0] - A[0]);
  s += `<path class="axis" d="M${A[0] + 56},${A[1]} A56,56 0 0 1 ${(A[0] + 56 * Math.cos(eps)).toFixed(1)},${(A[1] + 56 * Math.sin(eps)).toFixed(1)}"/>`;
  s += svgTxt(A[0] + 64, A[1] + 10, 'ε', 'el', 'start');
  // Forces at the wing
  const P = [604, 214];
  const n = 150;
  const F = [P[0] - n * Math.sin(eps), P[1] - n * Math.cos(eps)];
  s += `<ellipse class="body" cx="${P[0]}" cy="${P[1]}" rx="22" ry="6"/>`;
  s += arrow(id, P[0], P[1], P[0], P[1] - n * Math.cos(eps)) + svgTxt(P[0] + 8, P[1] - 120, 'L ⟂ V', 'el', 'start');
  s += arrow(id, P[0], P[1], F[0], F[1], '', 'vec m') + svgTxt(F[0] - 6, F[1] + 4, 'F ⟂ effective wind', 'el m', 'end');
  s += `<line class="ax" stroke-dasharray="3 3" x1="${F[0].toFixed(1)}" y1="${F[1].toFixed(1)}" x2="${P[0]}" y2="${F[1].toFixed(1)}"/>`;
  s += arrow(id, P[0] - 23, P[1], P[0] - 23 - n * Math.sin(eps), P[1], 'r') + svgTxt(P[0] - 24, P[1] + 40, 'induced drag Dᵢ', 'el r');
  s += svgTxt(P[0] - 18, F[1] + 28, 'ε', 'el', 'middle');
  s += svgTxt(500, 30, 'flow seen by the wing section', 'el m');
  $(id).innerHTML = s;
}

/* Figure 5: boundary layer and Reynolds numbers */
{
  let s = '';
  const wall = 128;
  const xL = 40;
  const delta = (x) => {
    if (x < 300) return 4 + 16 * Math.sqrt((x - xL) / 260);
    if (x < 380) return 20 + (x - 300) / 80 * 18;
    return 38 + (x - 380) / 260 * 26;
  };
  s += `<line class="axis" x1="${xL}" y1="${wall}" x2="640" y2="${wall}"/>`;
  for (let x = xL; x < 640; x += 12) s += `<line class="ax" x1="${x}" y1="${wall}" x2="${x - 8}" y2="${wall + 8}"/>`;
  const edge = samples((x) => wall - delta(x), xL + 1, 640, 120);
  s += `<path class="ln b d" d="${edge.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)},${y.toFixed(1)}`).join('')}"/>`;
  for (const [x, turb] of [[150, false], [260, false], [480, true], [600, true]]) {
    const d = delta(x);
    const prof = samples((eta) => eta, 0, 1, 24).map(([eta]) => {
      const u = turb ? eta ** (1 / 7) : 2 * eta - eta * eta;
      return [x + u * 48, wall - eta * d];
    });
    prof.push([x + 48, wall - d - 14]);
    s += `<line class="ax" x1="${x}" y1="${wall}" x2="${x}" y2="${wall - d - 14}"/>`;
    s += `<path class="ln" d="${prof.map(([px, py], i) => `${i ? 'L' : 'M'}${px.toFixed(1)},${py.toFixed(1)}`).join('')}"/>`;
  }
  s += svgTxt(170, 32, 'laminar', 'nl') + svgTxt(340, 32, 'transition', 'nl') + svgTxt(530, 32, 'turbulent', 'nl');
  s += svgTxt(440, 66, 'δ: edge of the boundary layer', 'el b', 'end');
  s += `<line class="ax" x1="444" y1="64" x2="466" y2="78"/>`;
  s += svgTxt(xL, 152, 'leading edge', 'el m', 'start') + svgTxt(640, 152, 'u = 0 at the wall', 'el m', 'end');
  // Reynolds numbers on a log axis
  const x0 = 220;
  const w = 410;
  const sx = (r) => x0 + (Math.log10(r) - 3) / 4 * w;
  const rows = [['Gliding butterfly', 7000], ['Mini-UAV quadcopter', 50000], ['Seagull', 100000], ['Small UAV', 400000], ['Large subsonic UAV', 5000000]];
  rows.forEach(([name, r], i) => {
    const y = 186 + i * 22;
    s += svgTxt(x0 - 10, y + 12, name, 'el', 'end');
    s += `<rect class="bar ${i === 1 || i === 3 ? 'b' : i === 4 ? '' : 'g'}" x="${x0}" y="${y}" width="${(sx(r) - x0).toFixed(1)}" height="14" rx="2"/>`;
    const vx = Math.abs(sx(r) - sx(75000)) < 50 ? Math.max(sx(r), sx(75000)) + 6 : sx(r) + 6;
    s += svgTxt(vx.toFixed(1), y + 12, fmt(r), 'el', 'start');
  });
  const xs = sx(75000);
  s += `<line class="ge r d" x1="${xs.toFixed(1)}" x2="${xs.toFixed(1)}" y1="176" y2="298"/>`;
  s += svgTxt((xs + 6).toFixed(1), 176, 'laminar separation ≈ 75,000', 'el r', 'start');
  for (const t of [3, 4, 5, 6, 7]) s += svgTxt(sx(10 ** t).toFixed(1), 314, `10${['³', '⁴', '⁵', '⁶', '⁷'][t - 3]}`, 'tk');
  s += svgTxt(x0 + w / 2, 334, 'Reynolds number (log scale)', 'tk');
  $('c3-bl-fig').innerHTML = s;
}

/* Figure 6: flapping-wing triangles */
{
  const id = 'c3-flap';
  const strokes = {
    down: { root: { w: 0.1, cl: 1.0 }, tip: { w: 0.6, cl: 1.0 } },
    up: { root: { w: -0.05, cl: 0.4 }, tip: { w: -0.35, cl: 0.4 } },
  };
  const buttons = [...document.querySelectorAll('[data-s]')];
  const draw = (key) => {
    let s = arrowDefs(id);
    const parts = [];
    for (const [name, ox] of [['root', 180], ['tip', 500]]) {
      const { w, cl } = strokes[key][name];
      const oy = 210;
      const speed = Math.hypot(1, w);
      const F = cl * speed * speed;
      const fx = F * w / speed;
      const fy = F * 1 / speed;
      const k = 92;
      const to = (x, y) => [ox + x, oy - y];
      s += `<ellipse class="body" cx="${ox}" cy="${oy}" rx="20" ry="5"/>`;
      const [x1, y1] = to(118 / speed, -118 * w / speed);
      const [x2, y2] = to(30 / speed, -30 * w / speed);
      s += arrow(id, x1, y1, x2, y2, 'b');
      s += svgTxt(x1 - 2, y1 + (w >= 0 ? 18 : -10), 'relative wind', 'el b', 'end');
      const [fX, fY] = to(fx * k, fy * k);
      s += arrow(id, ox, oy, fX, fY, 'r') + svgTxt(fX + (fx >= 0 ? 6 : -6), fY - 4, 'F', 'el r', fx >= 0 ? 'start' : 'end');
      s += arrow(id, ox, oy, ox, oy - fy * k) + svgTxt(ox - 8, oy - fy * k + 12, 'L', 'el', 'end');
      if (Math.abs(fx * k) > 4) s += arrow(id, ox, fY, fX, fY, fx > 0 ? '' : 'r') + svgTxt(ox + fx * k / 2, fY - 8, fx > 0 ? 'T' : 'T < 0', fx > 0 ? 'el' : 'el r');
      s += svgTxt(ox, 56, `${name === 'root' ? 'Near the root' : 'Near the tip'}: w = ${fmt(Math.abs(w), 2)} V ${w >= 0 ? 'down' : 'up'}`, 'el m');
      parts.push(`${name}: lift ${fmt(fy, 2)}, thrust ${fx >= 0 ? '+' : '−'}${fmt(Math.abs(fx), 2)}`);
    }
    s += svgTxt(340, 26, 'flight direction →', 'el m');
    $(id).innerHTML = s;
    pressGroup(buttons, key, 's');
    $('c3-flap-log').textContent = `${key === 'down' ? 'Downstroke, large angle of attack' : 'Upstroke, small angle of attack'} (relative units): ${parts.join('; ')}. `
      + (key === 'down' ? 'Both sections push forward, and the tip far more than the root.' : 'Thrust turns slightly negative, mostly at the tip, which is why birds fold the outer wing on the upstroke.');
  };
  for (const button of buttons) button.addEventListener('click', () => draw(button.dataset.s));
  draw('down');
}
