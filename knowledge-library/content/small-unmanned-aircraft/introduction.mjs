import { $, arrow, arrowDefs, craft, drawDiagram, pressGroup, svgTxt } from '../figures.js';

/* Figure 1: system architecture with selectable blocks */
{
  const id = 'c1-arch';
  const svg = $(id);
  const log = $('c1-arch-log');
  const W = 196;
  const H = 42;
  const boxes = {
    plan: { x: 230, y: 40, label: 'Path planner', vision: 'Vision-based guidance' },
    manage: { x: 230, y: 115, label: 'Path manager' },
    follow: { x: 230, y: 190, label: 'Path following' },
    auto: { x: 230, y: 265, label: 'Autopilot' },
    aircraft: { x: 230, y: 350, label: 'Unmanned aircraft' },
    est: { x: 540, y: 265, label: 'State estimation' },
    sens: { x: 540, y: 350, label: 'On-board sensors', vision: 'Sensors + camera' },
  };
  const info = {
    plan: ['Path planner', 'Chooses waypoints, either a route from start to goal around obstacles or a pattern that covers an area. Input: a map (or, in the vision variant, camera images) and state estimates. Output: waypoints. Built in Chapter 12.'],
    manage: ['Path manager', 'A finite-state machine that turns waypoints into straight lines, orbits and Dubins segments the aircraft can fly, switching between them at the right moment. Built in Chapter 11.'],
    follow: ['Path following', 'Steers onto the current line or orbit and stays on it in wind, by issuing commanded course, altitude and airspeed. Built in Chapter 10 against the guidance models of Chapter 9.'],
    auto: ['Autopilot', 'Holds roll, pitch, course, altitude and airspeed using nested feedback loops closed one at a time. Output: elevator, aileron, rudder and throttle commands. Built in Chapter 6 from the linear models of Chapter 5.'],
    aircraft: ['Unmanned aircraft', 'A 6-DOF rigid body driven by four servo commands and disturbed by wind. Modelled in Chapters 2–5: frames, kinematics and dynamics, forces and moments, linear design models.'],
    est: ['State estimation', 'Filters noisy, incomplete sensor data into estimates of position, attitude, speeds and wind, which every higher block uses. Built in Chapter 8.'],
    sens: ['On-board sensors', 'Accelerometers, rate gyros, pressure sensors, a magnetometer and GPS, plus a camera in the vision variant. Modelled in Chapter 7.'],
  };
  // [from, to, label, path builder]
  const edges = [
    { a: 'plan', b: 'manage', label: 'waypoints', d: 'M230,61V92' },
    { a: 'manage', b: 'follow', label: 'lines, orbits', d: 'M230,136V167' },
    { a: 'follow', b: 'auto', label: 'commanded Va, h, χ', d: 'M230,211V242' },
    { a: 'auto', b: 'aircraft', label: 'servo commands', d: 'M230,286V327' },
    { a: 'aircraft', b: 'sens', label: 'motion', d: 'M328,350H440' },
    { a: 'sens', b: 'est', label: '', d: 'M540,329V288' },
    { a: 'est', b: 'auto', label: '', d: 'M442,265H330' },
    { a: 'est', b: 'follow', label: '', d: 'M420,265V190H330' },
    { a: 'est', b: 'manage', label: '', d: 'M420,190V115H330' },
    { a: 'est', b: 'plan', label: '', d: 'M420,115V40H330' },
  ];
  let selected = 'auto';
  let mode = 'map';
  const blockButtons = document.querySelectorAll('[data-b]');
  const modeButtons = document.querySelectorAll('[data-m]');

  function draw() {
    let s = arrowDefs(id);
    let labels = '';
    for (const e of edges) {
      const on = e.a === selected || e.b === selected;
      s += `<path class="ge${on ? ' r' : ''}" d="${e.d}" marker-end="url(#${id}-${on ? 'r' : 'a'})"/>`;
    }
    labels += svgTxt(240, 81, 'waypoints', 'el', 'start');
    labels += svgTxt(240, 156, 'lines, orbits', 'el', 'start');
    labels += svgTxt(240, 231, 'commanded Va, h, χ', 'el', 'start');
    labels += svgTxt(240, 311, 'servo commands δe, δa, δr, δt', 'el', 'start');
    labels += svgTxt(384, 342, 'motion', 'el');
    labels += svgTxt(428, 158, 'state', 'el m', 'start') + svgTxt(428, 173, 'estimates', 'el m', 'start');
    // Wind and map/camera inputs
    s += `<rect class="ex" x="30" y="330" width="80" height="40" rx="9"/>`;
    labels += svgTxt(70, 355, 'Wind', 'nl');
    s += arrow(id, 110, 350, 130, 350);
    if (mode === 'map') {
      s += `<rect class="ex" x="30" y="20" width="80" height="40" rx="9"/>`;
      labels += svgTxt(70, 45, 'Map', 'nl');
      s += arrow(id, 110, 40, 130, 40);
    } else {
      s += `<rect class="ex" x="590" y="20" width="80" height="40" rx="9"/>`;
      labels += svgTxt(630, 45, 'Images', 'nl');
      s += `<path class="ge d" d="M650,60V350H641" marker-end="url(#${id}-a)"/>`;
      s += `<path class="ge d" d="M590,30H330" marker-end="url(#${id}-a)"/>`;
      labels += svgTxt(500, 22, 'target in image', 'el m');
    }
    for (const [key, box] of Object.entries(boxes)) {
      const on = key === selected;
      const label = mode === 'vision' && box.vision ? box.vision : box.label;
      s += `<rect class="nd${on ? ' hl' : ''}" x="${box.x - W / 2}" y="${box.y - H / 2}" width="${W}" height="${H}" rx="9"/>`;
      labels += svgTxt(box.x, box.y + 4.5, label, on ? 'nl r' : 'nl');
    }
    svg.innerHTML = s + labels;
    pressGroup(blockButtons, selected, 'b');
    pressGroup(modeButtons, mode, 'm');
    const [title, text] = info[selected];
    const name = mode === 'vision' && selected === 'plan' ? 'Vision-based guidance' : title;
    const extra = mode === 'vision' && selected === 'plan'
      ? ' In the vision variant this block steers from what the camera sees, using the same interfaces as the planner (Chapter 13).' : '';
    log.innerHTML = '';
    const b = document.createElement('b');
    b.textContent = `${name}. `;
    log.append(b, text + extra);
  }
  blockButtons.forEach((button) => button.addEventListener('click', () => { selected = button.dataset.b; draw(); }));
  modeButtons.forEach((button) => button.addEventListener('click', () => { mode = button.dataset.m; draw(); }));
  draw();
}

/* Figure 2: ground speed around an orbit in wind */
{
  const id = 'c1-orbit';
  const Va = 13;
  const w = 5;
  const cx = 200;
  const cy = 150;
  const r = 100;
  let s = arrowDefs(id);
  s += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="var(--panel-ink)" stroke-width="1.6"/>`;
  // Wind blows towards +x (from the left).
  for (const y of [40, 260]) s += arrow(id, 20, y, 70, y, 'b');
  s += svgTxt(45, 290, 'wind 5 m/s', 'el b');
  // Clockwise orbit: ground track direction at angle a around the circle.
  for (let k = 0; k < 8; k += 1) {
    const a = k * Math.PI / 4;
    const px = cx + r * Math.cos(a);
    const py = cy + r * Math.sin(a);
    const track = a + Math.PI / 2; // clockwise in screen coordinates
    const rel = track; // wind along +x
    const vg = w * Math.cos(rel) + Math.sqrt(Va * Va - (w * Math.sin(rel)) ** 2);
    s += craft(px, py, track, 10, Math.abs(vg - 8) < 0.2 || Math.abs(vg - 18) < 0.2 ? 'craft h' : 'craft');
    const lx = cx + (r + 30) * Math.cos(a);
    const ly = cy + (r + 26) * Math.sin(a) + 4;
    const anchor = Math.abs(Math.cos(a)) < 0.3 ? 'middle' : Math.cos(a) > 0 ? 'start' : 'end';
    s += svgTxt(lx + (anchor === 'start' ? -10 : anchor === 'end' ? 10 : 0), ly, `${vg.toFixed(1)} m/s`, Math.abs(vg - 18) < 0.2 || Math.abs(vg - 8) < 0.2 ? 'el r' : 'el', anchor);
  }
  s += svgTxt(cx, cy - 4, 'airspeed', 'el m') + svgTxt(cx, cy + 12, '13 m/s all round', 'el m');
  // Bar: ground-speed range against a timed reference.
  const bx = 470;
  const sy = (v) => 260 - v * 11;
  s += `<line class="axis" x1="${bx}" x2="${bx}" y1="${sy(20)}" y2="${sy(0)}"/>`;
  for (const v of [0, 5, 10, 15, 20]) s += `<line class="grid" x1="${bx}" x2="${bx + 170}" y1="${sy(v)}" y2="${sy(v)}"/>` + svgTxt(bx - 7, sy(v) + 4, String(v), 'tk', 'end');
  s += `<rect class="area" x="${bx + 30}" y="${sy(18)}" width="44" height="${sy(8) - sy(18)}"/>`;
  s += `<rect fill="none" stroke="var(--red)" stroke-width="1.6" x="${bx + 30}" y="${sy(18)}" width="44" height="${sy(8) - sy(18)}"/>`;
  s += svgTxt(bx + 52, sy(18) - 8, 'ground speed', 'el r') + svgTxt(bx + 52, sy(8) + 16, '8–18 m/s', 'el r');
  s += `<line class="ln b d" x1="${bx + 100}" x2="${bx + 160}" y1="${sy(13)}" y2="${sy(13)}"/>`;
  s += svgTxt(bx + 130, sy(13) - 8, 'timed reference', 'el b');
  s += svgTxt(bx + 130, sy(13) + 18, 'one speed', 'el b');
  s += `<text class="al" transform="translate(${bx - 34},${sy(10)}) rotate(-90)" text-anchor="middle">m/s</text>`;
  $(id).innerHTML = s;
}

/* Figure 3: the design process */
{
  drawDiagram('c1-process', {
    w: 680, h: 270,
    nodes: [
      { id: 'phys', x: 110, y: 60, w: 170, h: 44, label: 'Physical system' },
      { id: 'sim', x: 340, y: 60, w: 170, h: 44, label: 'Simulation model' },
      { id: 'design', x: 570, y: 60, w: 170, h: 44, label: 'Design models', hl: true },
      { id: 'ctrl', x: 570, y: 210, w: 170, h: 44, label: 'Control design' },
      { id: 'test', x: 340, y: 210, w: 170, h: 44, label: 'Simulate and test' },
      { id: 'fly', x: 110, y: 210, w: 170, h: 44, label: 'Flight test' },
    ],
    edges: [
      { from: 'phys', fs: 'r', to: 'sim', ts: 'l', label: 'physics', r: true },
      { from: 'sim', fs: 'r', to: 'design', ts: 'l', label: 'simplify', r: true },
      { from: 'design', fs: 'b', to: 'ctrl', ts: 't', label: 'design', ls: 'r', r: true },
      { from: 'ctrl', fs: 'l', to: 'test', ts: 'r', label: 'test', ls: 'b' },
      { from: 'test', fs: 'l', to: 'fly', ts: 'r', label: 'fly', ls: 'b' },
    ],
  });
  const svg = $('c1-process');
  const extra = `<path class="ge d" d="M380,188V136H530V82" marker-end="url(#c1-process-arrow-ink)"/>`
    + `<path class="ge d" d="M150,188V136H300V82" marker-end="url(#c1-process-arrow-ink)"/>`
    + svgTxt(455, 128, 'revise design model', 'el m')
    + svgTxt(225, 128, 'revise simulation model', 'el m');
  svg.insertAdjacentHTML('beforeend', extra);
}
