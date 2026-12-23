import { $, D2R, R2D, Rvb, arrow, arrowDefs, craft, draggable, drawDiagram, fmt, frame, line, samples, svgTxt } from '../figures.js';

/* Figure 1: the frame chain extended to the camera */
drawDiagram('c13-frames', {
  w: 680, h: 200,
  nodes: [
    { id: 'b', x: 70, y: 90, w: 96, h: 42, label: 'Body' },
    { id: 'g1', x: 250, y: 90, w: 110, h: 42, label: 'Gimbal-1' },
    { id: 'g', x: 430, y: 90, w: 96, h: 42, label: 'Gimbal' },
    { id: 'c', x: 600, y: 90, w: 96, h: 42, label: 'Camera', hl: true },
  ],
  edges: [
    { from: 'b', fs: 'r', to: 'g1', ts: 'l', label: 'αaz', r: true },
    { from: 'g1', fs: 'r', to: 'g', ts: 'l', label: 'αel', r: true },
    { from: 'g', fs: 'r', to: 'c', ts: 'l', label: 'relabel' },
  ],
  notes: [
    { x: 160, y: 132, text: 'about body z' },
    { x: 340, y: 132, text: 'about new y\n(negative = down)' },
    { x: 515, y: 132, text: 'fixed' },
    { x: 600, y: 160, text: 'x right, y down,\nz optical axis', c: 'b' },
    { x: 70, y: 40, text: 'from Chapter 2', c: 'm' },
  ],
});

/* Figure 2: pinhole geometry */
{
  const id = 'c13-pinhole';
  let s = arrowDefs(id);
  const o = [80, 170];
  const f = 160;
  s += `<line class="ln m d" x1="${o[0]}" y1="${o[1]}" x2="640" y2="${o[1]}"/>` + svgTxt(640, o[1] + 18, 'optical axis', 'el m', 'end');
  s += `<line class="ln b" x1="${o[0] + f}" y1="40" x2="${o[0] + f}" y2="200"/>` + svgTxt(o[0] + f + 6, 34, 'image plane', 'el b', 'start');
  s += `<circle class="dot k" cx="${o[0]}" cy="${o[1]}" r="4"/>` + svgTxt(o[0] - 8, o[1] + 4, 'camera', 'el', 'end');
  const target = [600, 50];
  s += `<line class="ln" x1="${o[0]}" y1="${o[1]}" x2="${target[0]}" y2="${target[1]}"/>`;
  const ey = o[1] - (o[1] - target[1]) * f / (target[0] - o[0]);
  s += `<circle class="dot" cx="${o[0] + f}" cy="${ey.toFixed(1)}" r="4"/>`;
  s += `<line class="ln r" x1="${o[0] + f + 12}" y1="${o[1]}" x2="${o[0] + f + 12}" y2="${ey.toFixed(1)}"/>` + svgTxt(o[0] + f + 18, (o[1] + ey) / 2 + 4, 'ε (pixels)', 'el r', 'start');
  s += svgTxt(o[0] + f / 2, o[1] + 20, 'f', 'nl');
  s += svgTxt((o[0] + o[0] + f) / 2 - 10, (o[1] + ey) / 2 - 10, 'F', 'nl', 'end');
  s += `<circle class="dot k" cx="${target[0]}" cy="${target[1]}" r="5"/>` + svgTxt(target[0] + 8, target[1] - 6, 'target', 'el', 'start');
  s += svgTxt((o[0] + target[0]) / 2 + 40, (o[1] + target[1]) / 2 - 12, 'range L (unknown)', 'el', 'middle');
  s += svgTxt(520, 210, 'offset / L = ε / F', 'nl r');
  $(id).innerHTML = s;
}

/* Figure 3: gimbal pointing and flat-earth geolocation */
{
  const id = 'c13-geofig';
  const svgEl = $(id);
  const k = 0.5;
  const X = (e) => 340 + e * k;
  const Y = (n) => 160 - n * k;
  let target = [150, 200];
  function draw() {
    const h = Number($('c13-h').value);
    const phi = Number($('c13-phi').value) * D2R;
    const dphi = Number($('c13-dphi').value) * D2R;
    $('c13-h-out').textContent = `${h} m`;
    $('c13-phi-out').textContent = `${fmt(phi * R2D, 0)}°`;
    $('c13-dphi-out').textContent = `${fmt(dphi * R2D, 1)}°`;
    const R = Rvb(phi, 0, 0);
    const li = [target[0], target[1], h];
    const ln = Math.hypot(...li);
    const lb = [0, 1, 2].map((r) => (R[r][0] * li[0] + R[r][1] * li[1] + R[r][2] * li[2]) / ln);
    const az = Math.atan2(lb[1], lb[0]);
    const el = -Math.asin(lb[2]);
    // Optical axis in body from the gimbal angles (first column of R_g^b)
    const ob = [Math.cos(el) * Math.cos(az), Math.cos(el) * Math.sin(az), -Math.sin(el)];
    const Re = Rvb(phi + dphi, 0, 0);
    const oi = [0, 1, 2].map((c) => Re[0][c] * ob[0] + Re[1][c] * ob[1] + Re[2][c] * ob[2]);
    let s = arrowDefs(id);
    for (const r of [100, 200, 300, 400, 500]) s += `<circle cx="${X(0)}" cy="${Y(0)}" r="${r * k}" fill="none" stroke="var(--line)"/>`;
    s += svgTxt(X(0) + 100 * k + 4, Y(0) - 4, '100 m', 'tk', 'start');
    s += craft(X(0), Y(0), -Math.PI / 2, 13, 'craft');
    s += `<line class="ln m d" x1="${X(0)}" y1="${Y(0)}" x2="${X(target[1]).toFixed(1)}" y2="${Y(target[0]).toFixed(1)}"/>`;
    let est = null;
    if (oi[2] > 0.01) {
      est = [h * oi[0] / oi[2], h * oi[1] / oi[2]];
      const ex = Math.max(-660, Math.min(660, est[1]));
      const en = Math.max(-310, Math.min(310, est[0]));
      s += `<line class="ln b" x1="${X(target[1]).toFixed(1)}" y1="${Y(target[0]).toFixed(1)}" x2="${X(ex).toFixed(1)}" y2="${Y(en).toFixed(1)}"/>`;
      s += `<path class="ln b" d="M${X(ex) - 6},${Y(en) - 6}L${X(ex) + 6},${Y(en) + 6}M${X(ex) - 6},${Y(en) + 6}L${X(ex) + 6},${Y(en) - 6}"/>`;
      s += svgTxt(X(ex) + 10, Y(en) + 16, 'estimate', 'el b', 'start');
    }
    s += `<circle class="handle" data-handle="t" data-x="${X(target[1])}" data-y="${Y(target[0])}" cx="${X(target[1])}" cy="${Y(target[0])}" r="8" tabindex="0" role="button" aria-label="Target position, drag or use arrow keys"/>`;
    s += svgTxt(X(target[1]) + 12, Y(target[0]) - 10, 'target', 'el r', 'start');
    s += arrow(id, 640, 70, 640, 36) + svgTxt(640, 28, 'N', 'el');
    svgEl.innerHTML = s;
    const ground = Math.hypot(target[0], target[1]);
    const lookDown = Math.atan2(h, ground) * R2D;
    $('c13-geofig-log').textContent = `Gimbal: azimuth ${fmt(az * R2D, 1)}°, elevation ${fmt(el * R2D, 1)}° (look-down ${fmt(lookDown, 1)}° below the horizon). `
      + (est ? `Geolocation with a ${fmt(dphi * R2D, 1)}° roll error: ${fmt(Math.hypot(est[0] - target[0], est[1] - target[1]), 1)} m from the true target, ${fmt(ground, 0)} m away.` : 'With this roll error the line of sight no longer reaches the ground.');
  }
  draggable(svgEl, (name, x, y) => {
    const px = Math.max(20, Math.min(660, x));
    const py = Math.max(15, Math.min(305, y));
    target = [(160 - py) / k, (px - 340) / k];
    if (Math.hypot(...target) < 20) target = [20, 0];
    draw();
  });
  for (const key of ['h', 'phi', 'dphi']) $(`c13-${key}`).addEventListener('input', draw);
  draw();
}

/* Figure 4: time to collision from apparent size */
{
  const id = 'c13-ttcfig';
  const f = 800;
  const S = 3;
  const L0 = 300;
  const v = 15;
  const size = (t) => f * S / (L0 - v * t);
  const fr = frame({ id, x: 70, y: 16, w: 520, h: 170, xr: [0, 20], yr: [0, 320], xt: [0, 5, 10, 15, 20], yt: [0, 80, 160, 240, 320], fx: (t) => `${t} s`, xl: 'time', yl: 'size s (pixels)' });
  let s = fr.svg + line(fr, samples(size, 0, 19.25, 200), 'r');
  for (const t of [5, 10, 15, 18]) {
    const sv = size(t);
    const sdot = f * S * v / (L0 - v * t) ** 2;
    s += `<circle class="dot" cx="${fr.sx(t).toFixed(1)}" cy="${fr.sy(sv).toFixed(1)}" r="4"/>`;
    s += svgTxt(fr.sx(t) - 6, fr.sy(sv) - 10, `s/ṡ = ${fmt(sv / sdot, 0)} s`, 'el', 'end');
  }
  s += svgTxt(600, fr.sy(300), 'impact', 'el m', 'start') + `<line class="ln m d" x1="${fr.sx(20)}" x2="${fr.sx(20)}" y1="16" y2="186"/>`;
  $(id).innerHTML = s;
}

/* Figure 5: proportional navigation in the vertical plane */
{
  const id = 'c13-pn';
  function draw() {
    const N = Number($('c13-n').value);
    const vt = Number($('c13-vt').value);
    $('c13-n-out').textContent = fmt(N, 1);
    $('c13-vt-out').textContent = `${fmt(vt, 1)} m/s`;
    const V = 13;
    let x = 0;
    let h = 60;
    let gam = 0;
    let xt = 250;
    let beta = Math.atan2(-h, xt - x);
    const dt = 0.01;
    const path = [];
    const sights = [];
    let t = 0;
    let gArr = 0;
    while (h > 0 && t < 60) {
      if (Math.round(t / dt) % 200 === 0) sights.push([x, h, xt]);
      if (Math.round(t / dt) % 10 === 0) path.push([x, h]);
      x += V * Math.cos(gam) * dt;
      h += V * Math.sin(gam) * dt;
      xt += vt * dt;
      const nb = Math.atan2(-h, xt - x);
      let db = nb - beta;
      if (db > Math.PI) db -= 2 * Math.PI;
      if (db < -Math.PI) db += 2 * Math.PI;
      if (h > 2) { gam += N * db; gArr = gam; }
      gam = Math.max(-1.4, Math.min(0.6, gam));
      beta = nb;
      t += dt;
    }
    path.push([x, Math.max(0, h)]);
    const kx = 520 / 320;
    const kh = 160 / 80;
    const X = (v) => 70 + v * kx;
    const Y = (v) => 220 - v * kh;
    let s = `<line class="axis" x1="60" x2="640" y1="${Y(0)}" y2="${Y(0)}"/>` + svgTxt(640, Y(0) + 18, 'ground', 'tk', 'end');
    for (const [sx, sh, st] of sights) s += `<line class="tree" x1="${X(sx).toFixed(1)}" y1="${Y(sh).toFixed(1)}" x2="${X(st).toFixed(1)}" y2="${Y(0)}"/>`;
    s += `<path class="ln r" d="M${path.map(([px, ph]) => `${X(px).toFixed(1)},${Y(ph).toFixed(1)}`).join('L')}"/>`;
    s += craft(X(0), Y(60), 0, 12) + svgTxt(X(0), Y(60) - 16, 'start, 60 m up', 'el', 'start');
    s += `<rect class="obst" x="${X(250) - 8}" y="${Y(0) - 6}" width="16" height="6"/>` + svgTxt(X(250), Y(0) + 18, 'target at start', 'el m');
    s += `<circle class="dot b" cx="${X(xt).toFixed(1)}" cy="${Y(0)}" r="5"/>`;
    $(id).innerHTML = s;
    const miss = x - xt;
    $('c13-pn-log').textContent = `Touchdown after ${fmt(t, 1)} s, ${fmt(Math.abs(miss), 1)} m ${miss >= 0 ? 'beyond' : 'short of'} the target (N = ${fmt(N, 1)}), arriving in a ${fmt(-gArr * R2D, 0)}° dive.`;
  }
  $('c13-n').addEventListener('input', draw);
  $('c13-vt').addEventListener('input', draw);
  draw();
}
