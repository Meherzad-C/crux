import { $, drawDiagram, fmt, pressGroup, svgTxt } from '../figures.js';

/* Figure 1: the UAS as a system of systems */
{
  const info = {
    av: ['Air vehicle', 'The airborne part: airframe, propulsion, flight controls and electrical power. It carries the payload and the air data terminal. Aquila: a 3.9 m Kevlar-epoxy flying wing, 26 hp two-stroke pusher, about 265 lb, metallised skin to hide its electronics from radar.'],
    payload: ['Payload', 'The reason the system exists, and often its most expensive part: cameras, designators, radar, EW, weapons or relays. Aquila: a day TV camera with a boresighted laser rangefinder/designator and scene and feature tracking; an infrared night payload was still in development.'],
    link: ['Data link', 'A few kbps of uplink commands; a downlink with a low-rate status channel and a 1–10 Mbps sensor channel. It can also measure the aircraft’s range and azimuth. Aquila: the MICNS anti-jam link, whose problems stretched the schedule from 43 to 52 months.'],
    mpcs: ['Mission planning and control station', 'Plans the mission, displays video and telemetry, and seats the air-vehicle operator, payload operator and mission commander. Aquila: three consoles in a shelter powered by two 30 kW generators, 750 m of fibre from its remote ground terminal.'],
    lr: ['Launch and recovery', 'Runway, catapult, hand launch or vertical take-off; nets, arresting gear, parachutes or a runway to come home. Aquila: a pneumatic-hydraulic catapult with an initialiser for the inertial platform, and an automatically guided net on a five-ton truck.'],
    gse: ['Ground support equipment', 'Test and maintenance gear, spares, fuel, handling equipment, generators and, for a mobile system, the trucks to move it all. Aquila: a handling truck with a crane (for a lead-lined shipping box) and a maintenance shelter; the battery needed 95 people and 34 trucks for 13 aircraft.'],
  };
  const buttons = [...$('c1-system').closest('figure').querySelectorAll('[data-v]')];
  const draw = (key) => {
    const on = (name) => (key === name ? 1 : 0);
    drawDiagram('c1-system', {
      w: 680, h: 320,
      groups: [{ x: 16, y: 16, w: 330, h: 150, label: 'Air vehicle (AV)' }],
      nodes: [
        { id: 'core', x: 100, y: 100, h: 62, w: 140, label: 'Airframe,\npropulsion,\nflight controls', hl: on('av') },
        { id: 'pl', x: 268, y: 72, h: 34, w: 110, label: 'Payload', hl: on('payload') },
        { id: 'adt', x: 268, y: 128, h: 40, w: 110, label: 'Air data\nterminal', hl: on('link') || on('av') },
        { id: 'gdt', x: 580, y: 128, h: 40, w: 112, label: 'Ground data\nterminal', hl: on('link') || on('mpcs') },
        { id: 'mpcs', x: 580, y: 256, h: 58, w: 132, label: 'MPCS\n(ground control\nstation)', hl: on('mpcs') },
        { id: 'lr', x: 100, y: 262, h: 40, label: 'Launch and\nrecovery', hl: on('lr') },
        { id: 'gse', x: 300, y: 262, h: 40, label: 'Ground support\nequipment', hl: on('gse') },
      ],
      edges: [
        { from: 'gdt', fs: 'l', fo: -9, to: 'adt', ts: 'r', tO: -9, label: 'uplink: commands', r: on('link') },
        { from: 'adt', fs: 'r', fo: 9, to: 'gdt', ts: 'l', tO: 9, label: 'downlink: video, telemetry', ls: 'b', r: on('link') || on('payload') },
        { from: 'gdt', fs: 'b', to: 'mpcs', ts: 't', label: 'fibre or cable', r: on('mpcs') },
        { from: 'lr', fs: 't', to: 'core', ts: 'b', label: 'launch, recover', r: on('lr') },
        { from: 'gse', fs: 'r', to: 'mpcs', ts: 'l', label: 'fuel, spares', r: on('gse') },
        { from: 'gse', fs: 'l', to: 'lr', ts: 'r', na: 1, r: on('gse') },
      ],
      notes: [{ x: 410, y: 300, text: 'ground segment', c: 'm' }],
    });
    pressGroup(buttons, key);
    const [title, text] = info[key];
    const log = $('c1-system-log');
    log.replaceChildren();
    const strong = document.createElement('b');
    strong.textContent = `${title}. `;
    log.append(strong, text);
  };
  for (const button of buttons) button.addEventListener('click', () => draw(button.dataset.v));
  draw('av');
}

/* Figure 2: timeline on a broken axis */
{
  const axisY = 152;
  const xOf = (year) => (year < 1960 ? 30 + (year - 1880) * 2.5 : 252 + (year - 1960) * 6.6);
  const events = [
    [1887, 'kite cameras', 'b'], [1918, 'Kettering Bug', ''], [1924, 'first radio-controlled flight', ''],
    [1933, 'Fairey Queen targets', ''], [1939, 'Radioplane drones', ''],
    [1962, 'Firefly (Ryan 147A)', 'b'], [1972, 'Vietnam: 90% success', 'b'], [1979, 'Aquila development', 'b'],
    [1982, 'Bekaa Valley', 'b'], [1985, 'Pioneer bought', 'b'], [1991, 'Desert Storm', 'b'],
    [1995, 'Predator over Bosnia', 'b'], [1998, 'Global Hawk flies', 'r'], [2001, 'armed Predator', 'r'],
    [2007, 'Reaper deployed', 'r'], [2018, 'Predator retired', 'r'], [2020, 'Swift HALE', 'r'],
  ];
  const rows = [124, 182, 98, 208, 72, 234, 46, 260];
  const ends = rows.map(() => -Infinity);
  let marks = '';
  let labels = '';
  for (const [year, label, tone] of events) {
    const x = xOf(year);
    const text = `${year} ${label}`;
    const width = text.length * 6.4;
    let row = 0;
    let cx = x;
    for (; row < rows.length; row += 1) {
      cx = Math.min(672 - width / 2, Math.max(8 + width / 2, x));
      if (cx - width / 2 > ends[row] + 10) break;
    }
    ends[row] = cx + width / 2;
    const y = rows[row];
    const above = y < axisY;
    marks += `<line class="ax" x1="${x}" x2="${x}" y1="${axisY}" y2="${above ? y + 4 : y - 13}"/>`;
    marks += `<circle class="dot ${tone === 'b' ? 'b' : tone === 'r' ? '' : 'k'}" cx="${x}" cy="${axisY}" r="5"/>`;
    labels += svgTxt(cx.toFixed(1), y, text, `el ${tone}`);
  }
  const axis = `<path class="axis" d="M22,${axisY}H236M246,${axisY}H668"/>`
    + `<path class="axis" d="M233,${axisY + 7}l6,-14M243,${axisY + 7}l6,-14"/>`
    + svgTxt(30, 290, '1880–1960 compressed', 'tk', 'start') + svgTxt(668, 290, '1960–2022', 'tk', 'end');
  $('c1-timeline').innerHTML = axis + marks + labels;
}

/* Figure 3: Aquila concept of operations */
{
  drawDiagram('c1-aquila-ops', {
    w: 680, h: 300,
    nodes: [
      { id: 'clrs', x: 110, y: 214, h: 48, label: 'Central launch and\nrecovery section' },
      { id: 'av', x: 300, y: 70, h: 34, w: 112, label: 'Air vehicle', hl: 1 },
      { id: 'tgt', x: 590, y: 70, h: 44, kind: 'ext', label: 'Target area\nbeyond FLOT' },
      { id: 'fcs', x: 300, y: 214, h: 48, label: 'Forward control\nsection (GCS)' },
      { id: 'rgt', x: 520, y: 214, h: 48, label: 'Remote ground\nterminal' },
    ],
    edges: [
      { from: 'clrs', fs: 't', to: 'av', ts: 'l', label: 'launch' },
      { from: 'av', fs: 'r', to: 'tgt', ts: 'l', label: 'laser designation', r: 1 },
      { from: 'fcs', fs: 'r', to: 'rgt', ts: 'l', label: 'fibre, 750 m', ls: 'b' },
      { from: 'rgt', fs: 't', to: 'av', ts: 'b', mid: 140, label: 'commands, video, range + azimuth', seg: 1 },
    ],
    notes: [
      { x: 110, y: 266, text: '95 people · 34 trucks', c: 'm' },
      { x: 110, y: 284, text: '13 air vehicles', c: 'm' },
      { x: 300, y: 266, text: 'hand-off near the front', c: 'm' },
      { x: 514, y: 30, text: 'FLOT', r: 1 },
    ],
  });
  $('c1-aquila-ops').insertAdjacentHTML('afterbegin', '<line class="ge r d" x1="514" x2="514" y1="40" y2="112"/>');
}

/* Figure 4: scale comparison */
{
  const craft = [['Aquila', ''], ['MQ-9 Reaper', 'r'], ['RQ-4B Global Hawk', 'b']];
  const panels = [
    { title: 'Wingspan (m)', values: [3.9, 20.0, 39.9], map: (v) => v / 40 * 400, show: (v) => `${fmt(v, 1)} m` },
    { title: 'Maximum take-off mass (kg, log scale)', values: [120, 4760, 14628], map: (v) => (Math.log10(v) - 1) / 4 * 400, show: (v) => `${fmt(v)} kg` },
    { title: 'Ceiling (ft)', values: [12000, 50000, 60000], map: (v) => v / 60000 * 400, show: (v) => `${fmt(v)} ft` },
  ];
  let svg = '';
  panels.forEach((panel, p) => {
    const top = 22 + p * 92;
    svg += svgTxt(14, top, panel.title, 'gl', 'start');
    panel.values.forEach((value, index) => {
      const y = top + 12 + index * 22;
      const width = Math.max(2, panel.map(value));
      svg += svgTxt(150, y + 11, craft[index][0], 'el', 'end');
      svg += `<rect class="bar ${craft[index][1]}" x="160" y="${y}" width="${width.toFixed(1)}" height="15" rx="2"/>`;
      svg += svgTxt((166 + width).toFixed(1), y + 11, panel.show(value), 'el', 'start');
    });
  });
  $('c1-scale').innerHTML = svg;
}
