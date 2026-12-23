import { $, D2R, R2D, arrow, arrowDefs, fmt, frame, line, pressGroup, svgTxt } from '../figures.js';

/* Figure 1: nested loops and the unity-gain simplification */
{
  const id = 'c6-nested';
  let s = arrowDefs(id);
  const y = 60;
  const box = (x, yy, label, cls = 'nd') => `<rect class="${cls}" x="${x - 28}" y="${yy - 18}" width="56" height="36" rx="8"/>${svgTxt(x, yy + 5, label, 'nl')}`;
  const sum = (x, yy) => `<circle class="nd" cx="${x}" cy="${yy}" r="9"/>${svgTxt(x, yy + 4, '+', 'el')}`;
  // Top row
  s += svgTxt(10, 64, 'r', 'el', 'start');
  s += arrow(id, 18, y, 30, y);
  s += sum(40, y) + arrow(id, 49, y, 66, y) + box(95, y, 'C₃') + arrow(id, 123, y, 140, y);
  s += sum(150, y) + arrow(id, 159, y, 176, y) + box(205, y, 'C₂') + arrow(id, 233, y, 250, y);
  s += sum(260, y) + arrow(id, 269, y, 286, y) + box(315, y, 'C₁', 'nd hl') + arrow(id, 343, y, 381, y);
  s += box(410, y, 'P₁') + arrow(id, 438, y, 471, y) + box(500, y, 'P₂') + arrow(id, 528, y, 561, y) + box(590, y, 'P₃') + arrow(id, 618, y, 664, y);
  s += svgTxt(455, y - 8, 'y₁', 'el') + svgTxt(545, y - 8, 'y₂', 'el') + svgTxt(642, y - 8, 'y₃', 'el');
  s += `<path class="ge r" d="M455,${y}V100H260V${y + 11}" marker-end="url(#${id}-r)"/>`;
  s += `<path class="ge" d="M545,${y}V120H150V${y + 11}" marker-end="url(#${id}-a)"/>`;
  s += `<path class="ge" d="M640,${y}V140H40V${y + 11}" marker-end="url(#${id}-a)"/>`;
  s += svgTxt(357, 94, 'inner, fastest', 'el r') + svgTxt(347, 114, 'middle', 'el') + svgTxt(347, 134, 'outer, slowest', 'el');
  // Bottom row
  const yb = 222;
  s += svgTxt(120, yb + 4, 'r', 'el', 'end');
  s += arrow(id, 126, yb, 140, yb) + sum(150, yb) + arrow(id, 159, yb, 201, yb) + box(230, yb, 'C₃') + arrow(id, 258, yb, 301, yb);
  s += `<rect class="ex" x="302" y="${yb - 18}" width="56" height="36" rx="8"/>${svgTxt(330, yb + 5, '1', 'nl')}`;
  s += arrow(id, 358, yb, 401, yb) + box(430, yb, 'P₃') + arrow(id, 458, yb, 520, yb) + svgTxt(530, yb + 4, 'y₃', 'el', 'start');
  s += `<path class="ge" d="M490,${yb}V258H150V${yb + 11}" marker-end="url(#${id}-a)"/>`;
  s += svgTxt(330, yb - 26, 'inner loops ≈ gain of 1', 'el m');
  $(id).innerHTML = s;
}

/* Figure 3: roll and course loop design and simulation */
{
  const id = 'c6-roll-sim';
  const Va = 25;
  const aphi1 = 11.577;
  const aphi2 = 65.042;
  const g = 9.81;
  const daMax = 45 * D2R;
  const phiMax = 45 * D2R;
  const ids = ['emax', 'zphi', 'w', 'zchi'];
  const presets = { project: [15, 0.7, 10, 1], close: [15, 0.7, 2, 1], loose: [15, 0.2, 10, 1] };
  const buttons = document.querySelectorAll('[data-p]');
  const sat = (v, m) => Math.max(-m, Math.min(m, v));
  function draw() {
    const [emaxD, zphi, W, zchi] = ids.map((k) => Number($(`c6-${k}`).value));
    $('c6-emax-out').textContent = `${emaxD}°`;
    $('c6-zphi-out').textContent = fmt(zphi, 2);
    $('c6-w-out').textContent = `${W}`;
    $('c6-zchi-out').textContent = fmt(zchi, 1);
    const kpPhi = daMax / (emaxD * D2R);
    const wnPhi = Math.sqrt(Math.abs(aphi2) * kpPhi);
    const kdPhi = (2 * zphi * wnPhi - aphi1) / aphi2;
    const wnChi = wnPhi / W;
    const kpChi = 2 * zchi * wnChi * Va / g;
    const kiChi = wnChi * wnChi * Va / g;
    const chic = 25 * D2R;
    let phi = 0;
    let p = 0;
    let chi = 0;
    let I = 0;
    const dt = 0.001;
    const roll = [];
    const rollc = [];
    const course = [];
    let satTime = 0;
    for (let k = 0; k <= 15000; k += 1) {
      const t = k * dt;
      const e = chic - chi;
      const unsat = kpChi * e + kiChi * I;
      const phic = sat(unsat, phiMax);
      if (Math.abs(unsat) <= phiMax) I += e * dt;
      const da = sat(kpPhi * (phic - phi) - kdPhi * p, daMax);
      if (Math.abs(da) >= daMax - 1e-9) satTime += dt;
      if (k % 20 === 0) {
        roll.push([t, phi * R2D]);
        rollc.push([t, phic * R2D]);
        course.push([t, chi * R2D]);
      }
      p += dt * (-aphi1 * p + aphi2 * da);
      phi += dt * p;
      chi += dt * (g / Va) * Math.tan(phi);
    }
    const fl = frame({ id: `${id}-l`, x: 56, y: 20, w: 250, h: 200, xr: [0, 15], yr: [-30, 50], xt: [0, 5, 10, 15], yt: [-30, -15, 0, 15, 30, 45], fx: (v) => `${v} s`, xl: 'time', yl: 'roll (°)', yo: 38 });
    let s = fl.svg + line(fl, rollc, 'd') + line(fl, roll, 'b');
    s += svgTxt(300, fl.sy(45) - 6, 'φᶜ (dashed), φ', 'el b', 'end');
    const fr = frame({ id: `${id}-r`, x: 400, y: 20, w: 250, h: 200, xr: [0, 15], yr: [0, 40], xt: [0, 5, 10, 15], yt: [0, 10, 20, 30, 40], fx: (v) => `${v} s`, xl: 'time', yl: 'course χ (°)', yo: 34 });
    s += fr.svg + `<line class="ln m d" x1="400" x2="650" y1="${fr.sy(25).toFixed(1)}" y2="${fr.sy(25).toFixed(1)}"/>` + line(fr, course, 'r');
    $(id).innerHTML = s;
    const peak = Math.max(...course.map(([, v]) => v));
    const settle = (() => {
      for (let i = course.length - 1; i >= 0; i -= 1) if (Math.abs(course[i][1] - 25) > 0.5) return course[i][0];
      return 0;
    })();
    $('c6-roll-sim-log').textContent = `kpφ = ${fmt(kpPhi, 2)}, kdφ = ${fmt(kdPhi, 3)}, ωnφ = ${fmt(wnPhi, 1)} rad/s; kpχ = ${fmt(kpChi, 2)}, kiχ = ${fmt(kiChi, 2)}, ωnχ = ${fmt(wnChi, 2)} rad/s. Course peaks at ${fmt(peak, 1)}° (${fmt((peak / 25 - 1) * 100, 0)}% overshoot) and stays within 0.5° after ${fmt(settle, 1)} s.${kdPhi < 0 ? ' The roll damping gain is negative: the requested ζφ is below the airframe’s own roll damping.' : ''}`;
    pressGroup(buttons, Object.keys(presets).find((key) => presets[key].join() === [emaxD, zphi, W, zchi].join()) ?? '', 'p');
  }
  for (const k of ids) $(`c6-${k}`).addEventListener('input', draw);
  buttons.forEach((b) => b.addEventListener('click', () => {
    presets[b.dataset.p].forEach((v, i) => { $(`c6-${ids[i]}`).value = v; });
    draw();
  }));
  draw();
}

/* Figure 4: altitude zones */
{
  const id = 'c6-zones';
  let s = arrowDefs(id);
  const bands = [
    [24, 98, 'Descend', 'δt = 0, airspeed held by pitch', ''],
    [98, 150, 'Altitude hold', 'altitude ← pitch, airspeed ← throttle', 'h'],
    [150, 232, 'Climb', 'δt = 1, airspeed held by pitch', ''],
    [232, 266, 'Take-off', 'δt = 1, fixed pitch θᶜ', ''],
  ];
  for (const [y1, y2, name, rule, hl] of bands) {
    s += `<rect class="${hl ? 'area' : 'area g'}" x="40" y="${y1}" width="600" height="${y2 - y1}"/>`;
    s += `<line class="grid" x1="40" x2="640" y1="${y2}" y2="${y2}"/>`;
    s += svgTxt(52, (y1 + y2) / 2 - 2, name, 'nl', 'start') + svgTxt(52, (y1 + y2) / 2 + 15, rule, 'el m', 'start');
  }
  s += `<line class="ln r d" x1="40" x2="640" y1="124" y2="124"/>` + svgTxt(634, 118, 'commanded altitude hᶜ', 'el r', 'end');
  s += arrow(id, 24, 266, 24, 30) + `<text class="al" transform="translate(16,150) rotate(-90)" text-anchor="middle">altitude</text>`;
  // An illustrative trajectory
  const pts = [];
  for (let x = 0; x <= 1; x += 0.01) {
    const h = x < 0.08 ? 262 - x / 0.08 * 30 : x < 0.55 ? 232 - (x - 0.08) / 0.47 * 92 : 124 + 16 * Math.exp(-(x - 0.55) * 9) * Math.cos((x - 0.55) * 14);
    pts.push([330 + x * 290, h]);
  }
  s += `<path class="ln b" d="M${pts.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join('L')}"/>`;
  s += svgTxt(450, 214, 'a climb to hᶜ', 'el b', 'start');
  $(id).innerHTML = s;
}

/* Figure 5: integrator anti-windup */
{
  const id = 'c6-windup';
  const aV1 = 0.2;
  const aV2 = 10;
  const wn = 1;
  const zeta = 0.7;
  const g = { kp: (2 * zeta * wn - aV1) / aV2, ki: wn * wn / aV2, kd: 0, Ts: 0.01, tau: 0.05, limit: 0.2 };
  const buttons = document.querySelectorAll('[data-aw]');
  let anti = true;
  function pidStep(st, yc, y) {
    const e = yc - y;
    st.I += (g.Ts / 2) * (e + st.ePrev);
    st.ePrev = e;
    const uUnsat = g.kp * e + g.ki * st.I;
    const u = Math.max(-g.limit, Math.min(g.limit, uUnsat));
    if (anti && g.ki !== 0) st.I += (g.Ts / g.ki) * (u - uUnsat);
    return u;
  }
  function draw() {
    const step = Number($('c6-step').value);
    $('c6-step-out').textContent = `${fmt(step, 1)} m/s`;
    const st = { I: 0, ePrev: step };
    let V = 0;
    const vs = [];
    const us = [];
    for (let k = 0; k <= 4000; k += 1) {
      const t = k * g.Ts;
      const u = pidStep(st, step, V);
      if (k % 5 === 0) {
        vs.push([t, V]);
        us.push([t, u]);
      }
      V += g.Ts * (-aV1 * V + aV2 * u);
    }
    const ymax = Math.ceil(Math.max(step * 1.6, ...vs.map(([, v]) => v)) + 0.5);
    const f = frame({ id: `${id}-a`, x: 70, y: 16, w: 500, h: 150, xr: [0, 40], yr: [0, ymax], xt: [0, 10, 20, 30, 40], yt: [0, Math.round(ymax / 2), ymax], fx: (v) => `${v} s`, yl: 'V̄a (m/s)', yo: 44 });
    let s = f.svg + `<line class="ln m d" x1="70" x2="570" y1="${f.sy(step).toFixed(1)}" y2="${f.sy(step).toFixed(1)}"/>` + line(f, vs, anti ? 'b' : 'r');
    s += svgTxt(578, f.sy(step) + 4, 'command', 'el m', 'start');
    const h = frame({ id: `${id}-b`, x: 70, y: 196, w: 500, h: 60, xr: [0, 40], yr: [-0.25, 0.25], xt: [0, 10, 20, 30, 40], yt: [-0.2, 0, 0.2], fx: (v) => `${v} s`, fy: (v) => fmt(v, 1), xl: 'time', yl: 'δ̄t', yo: 44 });
    s += h.svg + line(h, us, anti ? 'b' : 'r');
    $(id).innerHTML = s;
    const peak = Math.max(...vs.map(([, v]) => v));
    const satFor = us.filter(([, u]) => Math.abs(u) >= g.limit - 1e-6).length * 5 * g.Ts;
    $('c6-windup-log').textContent = `${anti ? 'With' : 'Without'} anti-windup: peak ${fmt(peak, 2)} m/s for a ${fmt(step, 1)} m/s command (${fmt(Math.max(0, peak / step - 1) * 100, 0)}% overshoot); throttle saturated for ${fmt(satFor, 1)} s. Gains kpV = ${fmt(g.kp, 3)}, kiV = ${fmt(g.ki, 3)}.`;
    pressGroup(buttons, anti ? 'on' : 'off', 'aw');
  }
  $('c6-step').addEventListener('input', draw);
  buttons.forEach((b) => b.addEventListener('click', () => { anti = b.dataset.aw === 'on'; draw(); }));
  draw();
}
