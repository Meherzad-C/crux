import { $, arrow, arrowDefs, fmt, frame, line, pressGroup, readNumber, samples, svgTxt } from '../figures.js';

/* Figure 1: structural members of a wing and a fuselage */
{
  let s = '';
  // Wing planform: root at left (x = 40), tip at right (x = 300); leading edge on top.
  const le = (x) => 70 + (x - 40) / 260 * 30;
  const te = (x) => 200 - (x - 40) / 260 * 30;
  s += `<path class="body" d="M40,${le(40)}L300,${le(300)}L300,${te(300)}L40,${te(40)}Z"/>`;
  const at = (x, f) => le(x) + f * (te(x) - le(x));
  for (let x = 66; x < 300; x += 30) s += `<line class="ln m" x1="${x}" y1="${le(x).toFixed(1)}" x2="${x}" y2="${te(x).toFixed(1)}"/>`;
  s += `<line class="ln r" x1="40" y1="${at(40, 0.3).toFixed(1)}" x2="300" y2="${at(300, 0.3).toFixed(1)}" stroke-width="4"/>`;
  s += `<line class="ln b" x1="40" y1="${at(40, 0.7).toFixed(1)}" x2="300" y2="${at(300, 0.7).toFixed(1)}" stroke-width="3"/>`;
  s += svgTxt(170, 46, 'skin over the whole surface', 'el m');
  s += svgTxt(310, at(300, 0.3) + 4, 'main spar', 'el r', 'start');
  s += svgTxt(310, at(300, 0.7) + 4, 'rear spar', 'el b', 'start');
  s += `<line class="ax" x1="216" y1="${te(216) + 4}" x2="216" y2="232"/>` + svgTxt(216, 246, 'ribs (airfoil-shaped)', 'el', 'middle');
  s += svgTxt(40, 232, 'root', 'el m', 'middle') + svgTxt(300, 196, 'tip', 'el m', 'middle');
  s += svgTxt(170, 270, 'wing panel, top view', 'el m');
  // Fuselage side view
  const x0 = 420;
  const x1 = 650;
  s += `<path class="body" d="M${x0},90 L${x1},90 L${x1},190 L${x0},190 Z"/>`;
  for (let x = x0 + 30; x < x1; x += 40) s += `<ellipse cx="${x}" cy="140" rx="9" ry="50" fill="none" stroke="var(--secondary)" stroke-width="1.2"/>`;
  s += `<ellipse class="body h" cx="${x0}" cy="140" rx="12" ry="50"/>`;
  for (const y of [112, 140, 168]) s += `<line class="ln m" x1="${x0}" y1="${y}" x2="${x1}" y2="${y}"/>`;
  s += `<line class="ln r" x1="${x0}" y1="91" x2="${x1}" y2="91" stroke-width="4"/><line class="ln r" x1="${x0}" y1="189" x2="${x1}" y2="189" stroke-width="4"/>`;
  s += svgTxt(535, 78, 'longerons', 'el r');
  s += `<line class="ax" x1="590" y1="168" x2="616" y2="222"/>` + svgTxt(616, 236, 'stringers', 'el', 'middle');
  s += `<line class="ax" x1="490" y1="190" x2="478" y2="222"/>` + svgTxt(478, 236, 'ring frames', 'el', 'middle');
  s += `<line class="ax" x1="${x0}" y1="190" x2="${x0 - 18}" y2="222"/>` + svgTxt(x0 - 18, 236, 'bulkhead', 'el r', 'middle');
  s += svgTxt(535, 270, 'fuselage, side view', 'el m');
  $('c7-members').innerHTML = s;
}

/* Figure 2: bending of a spar and stress through its depth */
{
  const id = 'c7-bending';
  let s = arrowDefs(id);
  s += '<rect x="22" y="70" width="18" height="140" fill="var(--line)"/>';
  for (let y = 74; y < 210; y += 12) s += `<line class="ax" x1="22" y1="${y + 10}" x2="38" y2="${y}"/>`;
  const d = (x) => 46 * ((x - 40) / 300) ** 2;
  const pts = (off) => samples((x) => x, 40, 340, 40).map(([x]) => `${x.toFixed(1)},${(140 + off - d(x)).toFixed(1)}`);
  const edge = (off) => `M${pts(off).join('L')}`;
  s += `<path class="body" d="M${[...pts(-12), ...pts(12).reverse()].join('L')}Z"/>`;
  s += `<path class="ln m d" d="${edge(0)}"/>`;
  for (let x = 80; x <= 320; x += 60) s += arrow(id, x, 186 - d(x), x, 154 - d(x), 'b');
  s += svgTxt(330, 206, 'lift', 'el b', 'end');
  s += svgTxt(170, 92, 'compression (top fibres)', 'el r', 'middle');
  s += svgTxt(60, 206, 'tension (bottom fibres)', 'el', 'start');
  s += svgTxt(352, 96, 'neutral axis', 'el m', 'start');
  // I-beam section and stress diagram
  const cx = 470;
  s += `<rect class="body" x="${cx - 40}" y="80" width="80" height="14"/><rect class="body" x="${cx - 6}" y="94" width="12" height="92"/><rect class="body" x="${cx - 40}" y="186" width="80" height="14"/>`;
  s += svgTxt(cx, 222, 'I-section spar', 'el m');
  s += `<line class="ax" x1="${cx - 56}" y1="140" x2="${cx + 200}" y2="140" stroke-dasharray="4 3"/>`;
  const sx = 600;
  s += `<path class="area" d="M${sx},80 L${sx - 60},80 L${sx},140 Z"/><path class="area b" d="M${sx},140 L${sx + 60},200 L${sx},200 Z"/>`;
  s += `<line class="axis" x1="${sx}" y1="72" x2="${sx}" y2="208"/>`;
  s += svgTxt(sx - 62, 74, '− σ max', 'el r', 'middle') + svgTxt(sx + 60, 218, '+ σ max', 'el b', 'end');
  s += svgTxt(sx + 8, 134, 'σ = 0', 'el m', 'start');
  s += `<line class="ax" x1="${cx + 52}" y1="140" x2="${cx + 52}" y2="200"/>` + svgTxt(cx + 58, 176, 'h', 'el', 'start');
  s += svgTxt(sx, 250, 'stress across the depth', 'el m');
  $(id).innerHTML = s;
}

/* Figure 3: turning load factor and gusts */
{
  const id = 'c7-turn';
  let s = arrowDefs(id);
  const phi = 30 * Math.PI / 180;
  const c = [110, 150];
  const wx = Math.cos(phi) * 90;
  const wy = Math.sin(phi) * 90;
  s += `<line class="vec k" x1="${c[0] - wx}" y1="${c[1] - wy}" x2="${c[0] + wx}" y2="${c[1] + wy}" stroke-width="5"/>`;
  s += `<circle class="body" cx="${c[0]}" cy="${c[1]}" r="12"/>`;
  const L = 96;
  const lx = c[0] + Math.sin(phi) * L;
  const ly = c[1] - Math.cos(phi) * L;
  s += arrow(id, c[0], c[1] - 12, lx, ly, 'r') + svgTxt(lx + 6, ly, 'L', 'nl r', 'start');
  s += `<line class="ax" stroke-dasharray="3 3" x1="${c[0]}" y1="${ly}" x2="${lx}" y2="${ly}"/><line class="ax" stroke-dasharray="3 3" x1="${c[0]}" y1="${c[1]}" x2="${c[0]}" y2="${ly}"/>`;
  s += arrow(id, c[0], c[1] + 12, c[0], c[1] + 80) + svgTxt(c[0] + 8, c[1] + 76, 'W', 'nl', 'start');
  s += svgTxt(c[0] - 8, ly + 30, 'L cos φ = W', 'el', 'end');
  s += svgTxt(c[0] + 4, ly - 10, 'turning force', 'el m', 'middle');
  s += svgTxt(110, 262, 'banked 30°, level turn', 'el m');
  const f = frame({ id, x: 270, y: 40, w: 170, h: 170, xr: [0, 75], yr: [1, 4], xt: [0, 30, 60, 75], yt: [1, 2, 3, 4], fx: (v) => `${v}°`, xl: 'bank angle φ', yl: 'load factor n', yo: 30 });
  s += f.svg + line(f, samples((p) => 1 / Math.cos(p * Math.PI / 180), 0, 75, 80), 'r');
  for (const p of [30, 60]) {
    const n = 1 / Math.cos(p * Math.PI / 180);
    s += `<circle class="dot" cx="${f.sx(p).toFixed(1)}" cy="${f.sy(n).toFixed(1)}" r="4.5"/>${svgTxt((f.sx(p) - 6).toFixed(1), (f.sy(n) - 8).toFixed(1), `${fmt(n, 2)} g`, 'el r', 'end')}`;
  }
  // Gust
  const g0 = [490, 190];
  s += arrow(id, g0[0], g0[1], g0[0] + 130, g0[1], 'b') + svgTxt(g0[0] + 65, g0[1] + 18, 'airspeed V', 'el b');
  s += arrow(id, g0[0] + 130, g0[1], g0[0] + 130, g0[1] - 44, 'r') + svgTxt(g0[0] + 138, g0[1] - 22, 'gust U', 'el r', 'start');
  s += `<line class="vec k" x1="${g0[0]}" y1="${g0[1]}" x2="${g0[0] + 130}" y2="${g0[1] - 44}"/>`;
  s += `<path class="axis" d="M${g0[0] + 80},${g0[1]} A80,80 0 0 0 ${(g0[0] + 80 * Math.cos(Math.atan(44 / 130))).toFixed(1)},${(g0[1] - 80 * Math.sin(Math.atan(44 / 130))).toFixed(1)}"/>`;
  s += svgTxt(g0[0] + 90, g0[1] - 10, 'Δα ≈ U/V', 'el', 'start');
  s += svgTxt(570, 262, 'vertical gust', 'el m');
  $(id).innerHTML = s;
}

/* Figure 4: V–n manoeuvre envelope */
{
  const vs = 20;
  const vsNeg = 25;
  const nPos = 6;
  const nNeg = -3;
  const vc = 60;
  const vd = 1.5 * vc;
  const vA = vs * Math.sqrt(nPos);
  const vB = vsNeg * Math.sqrt(-nNeg);
  const f = frame({ id: 'c7-vn', x: 70, y: 16, w: 560, h: 240, xr: [0, 100], yr: [-4, 7], xt: [0, 20, 40, 60, 80, 100], yt: [-3, -2, -1, 0, 1, 2, 3, 4, 5, 6],
    xl: 'airspeed (m/s, illustrative)', yl: 'load factor n (g)', yo: 40 });
  let s = f.svg;
  const pos = samples((v) => (v / vs) ** 2, 0, vA, 60);
  const neg = samples((v) => -((v / vsNeg) ** 2), 0, vB, 60);
  const env = [...pos, [vd, nPos], [vd, nNeg], ...neg.slice().reverse()];
  s += `<path class="area" d="M${env.map(([v, n]) => `${f.sx(v).toFixed(1)},${f.sy(n).toFixed(1)}`).join('L')}Z"/>`;
  s += line(f, pos, 'r') + line(f, neg, 'r');
  s += line(f, [[vA, nPos], [vd, nPos]], '') + line(f, [[vB, nNeg], [vd, nNeg]], '') + line(f, [[vd, nNeg], [vd, nPos]], '');
  s += `<line class="ax" x1="70" x2="630" y1="${f.sy(0)}" y2="${f.sy(0)}"/>`;
  const pt = (v, n, t, dx, dy, a = 'start') => `<circle class="dot k" cx="${f.sx(v).toFixed(1)}" cy="${f.sy(n).toFixed(1)}" r="4"/>${svgTxt((f.sx(v) + dx).toFixed(1), (f.sy(n) + dy).toFixed(1), t, 'nl', a)}`;
  s += pt(0, 0, 'O', 8, 18, 'start') + pt(vA, nPos, 'A', -8, -8, 'end') + pt(vB, nNeg, 'B', -8, 18, 'end');
  s += `<circle class="dot" cx="${f.sx(vs)}" cy="${f.sy(1)}" r="4.5"/>${svgTxt(f.sx(vs) + 8, f.sy(1) + 16, 'V stall (n = 1)', 'el r', 'start')}`;
  s += svgTxt(f.sx((vA + vd) / 2), f.sy(nPos) - 8, 'positive limit load factor +6', 'el');
  s += svgTxt(f.sx((vB + vd) / 2), f.sy(nNeg) + 18, 'negative limit −3 (inverted)', 'el');
  s += svgTxt(f.sx(vd) - 8, f.sy(2.5), 'V dive', 'el', 'end') + svgTxt(f.sx(vd) - 8, f.sy(2.5) + 15, '= 1.5 V cruise', 'el', 'end');
  s += svgTxt(f.sx(17), f.sy(4.2), 'stall line', 'el r', 'end') + svgTxt(f.sx(12), f.sy(4.2) + 15, '(upright)', 'el r', 'end');
  s += `<line class="ax" stroke-dasharray="3 3" x1="${f.sx(vc)}" x2="${f.sx(vc)}" y1="${f.sy(nPos)}" y2="${f.sy(nNeg)}"/>` + svgTxt(f.sx(vc) + 4, f.sy(-1.4), 'cruise', 'el m', 'start');
  $('c7-vn').innerHTML = s;
}

/* Figure 5: sandwich panel */
{
  let s = '';
  const x0 = 40;
  const x1 = 380;
  s += `<rect class="body h" x="${x0}" y="60" width="${x1 - x0}" height="14"/><rect class="body h" x="${x0}" y="150" width="${x1 - x0}" height="14"/>`;
  s += `<rect class="body g" x="${x0}" y="74" width="${x1 - x0}" height="76"/>`;
  for (let x = x0; x < x1; x += 24) {
    s += `<path class="ln m" d="M${x},74 L${x + 6},88 L${x},102 L${x + 6},116 L${x},130 L${x + 6},144 L${x},150"/>`;
  }
  s += `<line class="ln b" x1="${x0}" x2="${x1}" y1="74" y2="74"/><line class="ln b" x1="${x0}" x2="${x1}" y1="150" y2="150"/>`;
  s += svgTxt(210, 48, 'top skin: compression in bending', 'el r');
  s += svgTxt(210, 184, 'bottom skin: tension in bending', 'el r');
  const lab = [[67, 'skin', 'E-glass, S-glass, Kevlar, graphite', 'r'], [94, 'bond', 'polyester, vinyl ester, epoxy resin', 'b'], [116, 'core', 'foams, PVC, Al honeycomb, balsa', ''], [140, 'bond', 'resin transfers stress into the skin', 'b'], [157, 'skin', 'unidirectional or woven fabric', 'r']];
  for (const [y, k, t, tone] of lab) {
    s += `<line class="ax" x1="${x1 + 4}" y1="${y}" x2="${x1 + 22}" y2="${y}"/>`;
    s += svgTxt(x1 + 28, y + 4, k, `nl ${tone}`, 'start') + svgTxt(x1 + 70, y + 4, t, 'el', 'start');
  }
  s += svgTxt(210, 214, 'the core keeps the skins apart and stops them buckling', 'el m');
  $('c7-sandwich').innerHTML = s;
}

/* Figure 6: spar calculator */
{
  const el = { l: $('c7-l'), f: $('c7-f'), b: $('c7-b'), h: $('c7-h'), mat: $('c7-mat'), n: $('c7-n') };
  const mats = { al: { E: 71.7e9, sy: 345e6, name: 'aluminium' }, st: { E: 207e9, sy: 505e6, name: 'steel' } };
  const modeButtons = [...document.querySelectorAll('[data-w]')];
  let mode = 'tip';
  const examples = { 72: { l: 6, f: 5000, b: 10, h: 10, mat: 'al', n: 1, mode: 'tip' }, 71: { l: 20, f: 30000, b: 33.1, h: 33.1, mat: 'al', n: 1, mode: 'uniform' } };
  const draw = () => {
    const l = readNumber(el.l);
    const F0 = readNumber(el.f);
    const b = readNumber(el.b) / 100;
    const h = readNumber(el.h) / 100;
    const n = Number(el.n.value);
    const mat = mats[el.mat.value];
    $('c7-n-out').value = `${fmt(n, 1)} g`;
    pressGroup(modeButtons, mode, 'w');
    if (![l, F0, b, h].every(Number.isFinite)) {
      $('c7-spar').innerHTML = '';
      for (const k of ['c7-m', 'c7-s', 'c7-sf', 'c7-d']) $(k).textContent = '–';
      $('c7-log').textContent = 'Enter a half-span, a lift and a spar width and depth, all greater than zero.';
      return;
    }
    const F = F0 * n;
    const I = b * h ** 3 / 12;
    const c = h / 2;
    const tip = mode === 'tip';
    const w = F / l;
    const M = tip ? F * l : w * l * l / 2;
    const shear = (x) => (tip ? F : w * (l - x));
    const moment = (x) => (tip ? F * (l - x) : w * (l - x) ** 2 / 2);
    const defl = (x) => (tip ? F * x * x * (3 * l - x) / (6 * mat.E * I) : w * x * x * (6 * l * l - 4 * l * x + x * x) / (24 * mat.E * I));
    const dTip = defl(l);
    const sigma = M * c / I;
    const sf = mat.sy / sigma;
    // Beam drawing
    let s = '<rect x="40" y="30" width="14" height="80" fill="var(--line)"/>';
    const k = dTip > 0 ? 46 / dTip : 0;
    const shape = samples((x) => x, 0, l, 60).map(([x]) => [54 + x / l * 560, 70 - defl(x) * k]);
    s += `<line class="ax" stroke-dasharray="4 3" x1="54" x2="614" y1="70" y2="70"/>`;
    s += `<path class="ln r" stroke-width="6" d="M${shape.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join('L')}"/>`;
    s += svgTxt(612, (shape.at(-1)[1] - 12).toFixed(1), `tip ${dTip < 0.01 ? `${fmt(dTip * 1000, 1)} mm` : `${fmt(dTip * 100, 1)} cm`}`, 'el r', 'end');
    s += svgTxt(60, 128, `${tip ? `${fmt(F)} N at the tip` : `${fmt(w)} N/m along the span`} · deflected shape not to scale`, 'el m', 'start');
    const fs = frame({ id: 'c7-spar-v', x: 70, y: 160, w: 240, h: 120, xr: [0, l], yr: [0, F * 1.1], xt: [0, l / 2, l], yt: [0, F], fx: (v) => fmt(v, 1), fy: (v) => (v >= 1000 ? `${fmt(v / 1000, 1)}k` : fmt(v)), xl: 'distance from root (m)', yl: 'shear (N)', yo: 50 });
    const fm = frame({ id: 'c7-spar-m', x: 410, y: 160, w: 240, h: 120, xr: [0, l], yr: [0, M * 1.1], xt: [0, l / 2, l], yt: [0, M], fx: (v) => fmt(v, 1), fy: (v) => (v >= 1000 ? `${fmt(v / 1000, 1)}k` : fmt(v)), xl: 'distance from root (m)', yl: 'moment (N·m)', yo: 50 });
    s += fs.svg + line(fs, samples(shear, 0, l, 50), 'b') + fm.svg + line(fm, samples(moment, 0, l, 50), 'r');
    $('c7-spar').innerHTML = s;
    $('c7-m').textContent = `${fmt(M)} N·m`;
    $('c7-s').textContent = `${fmt(sigma / 1e6, 1)} MPa`;
    $('c7-sf').textContent = fmt(sf, 2);
    $('c7-d').textContent = dTip < 0.01 ? `${fmt(dTip * 1000, 1)} mm` : `${fmt(dTip * 100, 1)} cm`;
    const verdict = sf < 1 ? `The ${mat.name} yields: the spar fails.` : sf < 1.2 ? 'It holds, but below the 1.2–1.5 recommended for wings.' : 'It holds with margin.';
    const failG = mat.sy / (sigma / n);
    $('c7-log').textContent = `I = ${(I).toExponential(2)} m⁴ and c = ${fmt(c * 100, 1)} cm, so σ = Mc/I = ${fmt(sigma / 1e6, 1)} MPa against a yield strength of ${fmt(mat.sy / 1e6)} MPa. ${verdict} This spar would yield at about ${fmt(failG, 2)} g.`;
  };
  for (const k of ['l', 'f', 'b', 'h', 'n']) el[k].addEventListener('input', draw);
  el.mat.addEventListener('change', draw);
  for (const button of modeButtons) button.addEventListener('click', () => { mode = button.dataset.w; draw(); });
  for (const button of document.querySelectorAll('[data-x]')) {
    button.addEventListener('click', () => {
      const e = examples[button.dataset.x];
      for (const k of ['l', 'f', 'b', 'h', 'n']) el[k].value = e[k];
      el.mat.value = e.mat;
      mode = e.mode;
      draw();
    });
  }
  draw();
}
