import { $, arrow, arrowDefs, drawDiagram, fmt, frame, line, svgTxt } from '../figures.js';

/* Figure 1: six levels of control */
{
  const rows = [
    ['1', 'Partial remote control', ['human', 0], ['recorded, used later', 0], ['none', 0]],
    ['2', 'Full remote control', ['human', 0], ['human, live', 0], ['none', 0]],
    ['3', 'Assisted remote control', ['human + inner loops', 1], ['human', 0], ['none', 0]],
    ['4', 'Exception control', ['auto · exceptions', 2], ['auto · exceptions', 2], ['detect, alert', 1]],
    ['5', 'Full flight automation', ['automatic', 2], ['human, remote', 0], ['detect, avoid', 2]],
    ['6', 'Full flight and payload', ['automatic', 2], ['automatic', 2], ['detect, avoid', 2]],
  ];
  const cols = [[256, 'Flight'], [402, 'Payload'], [548, 'Obstacles']];
  let s = '';
  cols.forEach(([x, t]) => { s += svgTxt(x + 64, 24, t, 'gl', 'middle'); });
  s += svgTxt(20, 24, 'Level', 'gl', 'start');
  rows.forEach(([n, name, ...cells], i) => {
    const y = 40 + i * 46;
    s += svgTxt(20, y + 25, n, 'nl', 'start') + svgTxt(42, y + 25, name, 'nl', 'start');
    cells.forEach(([t, lvl], j) => {
      const x = cols[j][0];
      const cls = lvl === 2 ? 'body h' : lvl === 1 ? 'body b' : 'body g';
      s += `<rect class="${cls}" x="${x}" y="${y + 6}" width="132" height="30" rx="6"/>${svgTxt(x + 66, y + 25, t, lvl === 2 ? 'el r' : lvl === 1 ? 'el b' : 'el', 'middle')}`;
    });
  });
  s += svgTxt(20, 334, 'grey: human · support colour: assisted or alerting · accent: automatic', 'el m', 'start');
  $('c9-levels').innerHTML = s;
}

/* Figure 2: signals in a remotely piloted loop */
drawDiagram('c9-signals', {
  w: 680, h: 230,
  nodes: [
    { id: 'p', x: 46, y: 90, kind: 'actor', label: 'Pilot', ls: 'b' },
    { id: 'j', x: 150, y: 90, h: 40, label: 'Joystick' },
    { id: 'm', x: 286, y: 90, h: 46, label: 'GCS micro-\ncontroller, ADC' },
    { id: 't', x: 424, y: 90, h: 40, label: 'Transmitter' },
    { id: 'a', x: 530, y: 90, h: 40, label: 'Antenna' },
    { id: 'u', x: 628, y: 90, h: 40, label: 'UAV', hl: 1 },
  ],
  edges: [
    { from: 'p', fs: 'r', to: 'j', ts: 'l', label: 'S1' },
    { from: 'j', fs: 'r', to: 'm', ts: 'l', label: 'S2' },
    { from: 'm', fs: 'r', to: 't', ts: 'l', label: 'S3' },
    { from: 't', fs: 'r', to: 'a', ts: 'l', label: 'S4' },
    { from: 'a', fs: 'r', to: 'u', ts: 'l', label: 'S5', r: 1 },
    { from: 'u', fs: 'b', to: 'p', ts: 'b', mid: 190 },
  ],
  notes: [
    { x: 340, y: 210, text: 'S6: light and infrared from the UAV reach the pilot’s eye', c: 'b' },
    { x: 150, y: 40, text: 'force', c: 'm' }, { x: 286, y: 32, text: 'analog → digital', c: 'm' },
    { x: 424, y: 40, text: 'RF drive', c: 'm' }, { x: 580, y: 40, text: 'radio wave', c: 'm' },
  ],
});

/* Figure 3: guidance, navigation and control with inner and outer loops */
drawDiagram('c9-gnc', {
  w: 680, h: 300,
  nodes: [
    { id: 'mi', x: 70, y: 56, h: 44, label: 'Mission plan,\nground commands' },
    { id: 'gu', x: 230, y: 56, h: 40, label: 'Guidance' },
    { id: 'ct', x: 330, y: 150, h: 44, label: 'Controller\n(control law)' },
    { id: 'sv', x: 470, y: 150, h: 44, label: 'Servo\nactuators' },
    { id: 'uv', x: 606, y: 150, h: 44, label: 'UAV\ndynamics', hl: 1 },
    { id: 'se', x: 590, y: 256, h: 44, label: 'Sensors: gyros,\npitot, GPS' },
    { id: 'na', x: 160, y: 256, h: 40, label: 'Navigation' },
  ],
  edges: [
    { from: 'mi', fs: 'r', to: 'gu', ts: 'l' },
    { from: 'gu', fs: 'r', to: 'ct', ts: 't', label: 'path, commands' },
    { from: 'ct', fs: 'r', to: 'sv', ts: 'l' },
    { from: 'sv', fs: 'r', to: 'uv', ts: 'l' },
    { from: 'uv', fs: 'b', to: 'se', ts: 't', tO: 16 },
    { from: 'se', fs: 'l', fo: -10, to: 'ct', ts: 'b', r: 1, label: 'inner loop: attitude, rates', seg: 0 },
    { from: 'se', fs: 'l', fo: 12, to: 'na', ts: 'r', tO: 12, label: 'outer loop: position, speed', ls: 'b' },
    { from: 'na', fs: 't', to: 'gu', ts: 'b', tO: -40 },
  ],
});

/* Figure 4: delayed PID roll loop */
{
  const el = { d: $('c9-delay'), kp: $('c9-kp'), ki: $('c9-ki'), kd: $('c9-kd') };
  const presets = { los: [0.05, 2, 0.3, 0.9], sat: [1.0, 2, 0.3, 0.9], p: [0.05, 2, 0, 0] };
  const sim = (loopDelay, cmdDelay, kp, ki, kd) => {
    const dt = 0.005;
    const n = Math.round(14 / dt);
    const lag = Math.max(1, Math.round(loopDelay / dt));
    const tau = 0.5;
    const hPhi = new Array(lag).fill(0);
    const hP = new Array(lag).fill(0);
    let phi = 0;
    let p = 0;
    let integral = 0;
    const out = [];
    for (let i = 0; i < n; i += 1) {
      const t = i * dt;
      const ref = t >= 1 + cmdDelay ? 20 : 0;
      const gust = t >= 7 && t < 7.3 ? 80 : 0;
      const mPhi = hPhi[0];
      const mP = hP[0];
      const e = ref - mPhi;
      integral += e * dt;
      const u = Math.max(-60, Math.min(60, kp * e + ki * integral - kd * mP));
      p += ((-p + u) / tau + gust) * dt;
      phi += p * dt;
      hPhi.push(phi); hPhi.shift();
      hP.push(p); hP.shift();
      if (i % 10 === 0) out.push([t, phi]);
    }
    return out;
  };
  const draw = () => {
    const d = Number(el.d.value);
    const kp = Number(el.kp.value);
    const ki = Number(el.ki.value);
    const kd = Number(el.kd.value);
    $('c9-delay-out').value = `${fmt(d, 2)} s`;
    $('c9-kp-out').value = fmt(kp, 1);
    $('c9-ki-out').value = fmt(ki, 2);
    $('c9-kd-out').value = fmt(kd, 2);
    const remote = sim(d, 0, kp, ki, kd);
    const assisted = sim(0.02, d / 2, kp, ki, kd);
    const f = frame({ id: 'c9-loop', x: 70, y: 16, w: 570, h: 240, xr: [0, 14], yr: [-40, 100], xt: [0, 2, 4, 6, 8, 10, 12, 14], yt: [-40, -20, 0, 20, 40, 60, 80, 100],
      xl: 'time (s)', yl: 'bank angle (°)', yo: 42 });
    let s = f.svg;
    s += line(f, [[0, 0], [1, 0], [1, 20], [14, 20]], 'm d');
    s += `<line class="ax" stroke-dasharray="3 3" x1="${f.sx(7)}" x2="${f.sx(7)}" y1="16" y2="256"/>` + svgTxt(f.sx(7) + 5, 30, 'gust', 'el m', 'start');
    s += line(f, assisted, 'b') + line(f, remote, 'r');
    s += svgTxt(f.sx(1) + 5, f.sy(20) - 8, 'command', 'el m', 'start');
    const legend = [['r', 'remote: whole loop through the link'], ['b', 'assisted: loop closed on board']];
    legend.forEach(([cls, t], i) => {
      const x = 80 + i * 290;
      s += `<line class="ln ${cls}" x1="${x}" x2="${x + 26}" y1="312" y2="312"/>${svgTxt(x + 32, 316, t, 'el', 'start')}`;
    });
    $('c9-loop').innerHTML = s;
    const late = remote.filter(([t]) => t > 11).map(([, v]) => v);
    const swing = Math.max(...late) - Math.min(...late);
    const peak = Math.max(...remote.filter(([t]) => t < 7).map(([, v]) => v));
    const blow = remote.some(([, v]) => Math.abs(v) > 95);
    const verdict = blow || swing > 15 ? 'the remote loop is unstable: the pilot is always correcting an aircraft that has already moved on'
      : swing > 2 ? 'the remote loop keeps ringing long after the gust'
        : peak > 30 ? `the remote loop overshoots to ${fmt(peak)}° before settling`
          : 'both loops settle cleanly';
    $('c9-loop-log').textContent = `With ${fmt(d, 2)} s of round-trip delay, ${verdict}. The assisted loop only starts ${fmt(d / 2, 2)} s later and behaves the same as with no delay.`;
  };
  for (const input of Object.values(el)) input.addEventListener('input', draw);
  for (const b of document.querySelectorAll('[data-l]')) {
    b.addEventListener('click', () => { [el.d.value, el.kp.value, el.ki.value, el.kd.value] = presets[b.dataset.l]; draw(); });
  }
  draw();
}

/* Figure 5: GPS trilateration and target location */
{
  const id = 'c9-geo';
  let s = `${arrowDefs(id)}<clipPath id="${id}-cl"><rect x="0" y="0" width="300" height="290"/></clipPath>`;
  const rx = [160, 160];
  const sats = [[40, 50], [280, 70], [90, 270]];
  s += `<g clip-path="url(#${id}-cl)">`;
  for (const [x, y] of sats) {
    const r = Math.hypot(x - rx[0], y - rx[1]);
    s += `<circle cx="${x}" cy="${y}" r="${r.toFixed(1)}" fill="none" stroke="var(--blue)" stroke-width="1.3" stroke-dasharray="5 4"/>`;
    s += `<line class="ax" x1="${x}" y1="${y}" x2="${rx[0]}" y2="${rx[1]}"/>`;
  }
  s += '</g>';
  sats.forEach(([x, y], i) => { s += `<rect class="body b" x="${x - 9}" y="${y - 6}" width="18" height="12" rx="2"/>${svgTxt(x + (i === 1 ? -14 : 14), y - 10, `satellite ${i + 1}`, 'el b', i === 1 ? 'end' : 'start')}`; });
  s += `<circle class="dot" cx="${rx[0]}" cy="${rx[1]}" r="6"/>${svgTxt(rx[0] + 10, rx[1] + 20, 'receiver', 'el r', 'start')}`;
  // Target location
  const gy = 236;
  s += `<path class="axis" d="M330,${gy}L420,${gy}Q460,${gy - 22} 500,${gy}L670,${gy}"/>`;
  const av = [400, 66];
  const tg = [604, gy];
  s += '<path class="body" d="M388,66 L414,62 L420,66 L414,70 Z"/><path class="body" d="M400,58 L404,58 L406,74 L402,74 Z"/>';
  s += `<line class="vec" x1="${av[0]}" y1="${av[1] + 6}" x2="${tg[0]}" y2="${tg[1] - 6}"/>`;
  s += `<path class="body h" d="M${tg[0] - 12},${gy} L${tg[0] - 8},${gy - 12} L${tg[0] + 8},${gy - 12} L${tg[0] + 12},${gy}Z"/>`;
  s += svgTxt(tg[0], gy + 18, 'target', 'el r');
  s += `<line class="ax" stroke-dasharray="4 3" x1="${av[0]}" y1="${av[1] + 8}" x2="${av[0]}" y2="${gy}"/>` + svgTxt(av[0] - 8, 160, 'altitude h', 'el m', 'end');
  s += `<line class="ax" stroke-dasharray="4 3" x1="${av[0] + 20}" y1="${av[1]}" x2="${av[0] + 110}" y2="${av[1]}"/>`;
  const ang = Math.atan2(tg[1] - av[1], tg[0] - av[0]);
  s += `<path class="axis" d="M${av[0] + 70},${av[1]} A70,70 0 0 1 ${(av[0] + 70 * Math.cos(ang)).toFixed(1)},${(av[1] + 70 * Math.sin(ang)).toFixed(1)}"/>`;
  s += svgTxt(av[0] + 80, av[1] + 26, 'depression angle', 'el', 'start');
  s += svgTxt(520, 146, 'slant range R', 'el r', 'start');
  s += svgTxt(400, 40, 'AV position from GPS', 'el', 'middle');
  s += svgTxt(500, 272, 'R from laser or radar, or by triangulation,', 'el m') + svgTxt(500, 288, 'terrain intersection or stadia', 'el m');
  $(id).innerHTML = s;
}

/* Figure 6: exception handling for loss of power */
drawDiagram('c9-exception', {
  w: 680, h: 270,
  groups: [{ x: 14, y: 22, w: 330, h: 90, label: 'On board' }, { x: 14, y: 140, w: 652, h: 120, label: 'Ground station' }],
  nodes: [
    { id: 'a', x: 90, y: 74, h: 44, label: 'Loss of power\ndetected', hl: 1 },
    { id: 'b', x: 250, y: 74, h: 44, label: 'Autopilot: min-\ndescent glide' },
    { id: 'c', x: 520, y: 74, h: 44, label: 'Exception\nreported' },
    { id: 'd', x: 520, y: 206, h: 44, label: 'Computers: reachable\narea, candidate sites' },
    { id: 'e', x: 300, y: 206, h: 44, label: 'Human: inspect,\njudge, choose', hl: 1 },
    { id: 'f', x: 104, y: 206, h: 44, label: 'Fly to the site at\nany automation level' },
  ],
  edges: [
    { from: 'a', fs: 'r', to: 'b', ts: 'l' },
    { from: 'b', fs: 'r', to: 'c', ts: 'l', label: 'downlink' },
    { from: 'c', fs: 'b', to: 'd', ts: 't' },
    { from: 'd', fs: 'l', to: 'e', ts: 'r' },
    { from: 'e', fs: 'l', to: 'f', ts: 'r', r: 1 },
  ],
  notes: [{ x: 300, y: 250, text: 'schoolyard or vacant lot?', c: 'm' }],
});
