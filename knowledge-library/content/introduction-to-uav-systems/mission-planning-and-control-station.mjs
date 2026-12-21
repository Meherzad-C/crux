import { $, drawDiagram, fmt, pressGroup, svgTxt } from '../figures.js';

/* Figure 1: MPCS block diagram around a shared bus */
{
  const bx = 300;
  const up = [[90, 'AV status\ndisplays'], [220, 'Payload\ndisplays'], [360, 'Recording\nand playback'], [500, 'Keyboard, mouse,\njoystick, printer']];
  const down = [[90, 'AV and payload\ncontrols', 0], [250, 'Computers: flight,\npayload, planning,\nBIT, training', 0], [410, 'Data link\nto AV', 1], [530, 'Data link\nto users', 0]];
  drawDiagram('c8-blocks', {
    w: 680, h: 300,
    nodes: [
      { id: 'bus', x: bx, y: 150, w: 540, h: 20, label: 'high-bandwidth bus' },
      ...up.map(([x, label], i) => ({ id: `u${i}`, x, y: 60, h: 44, label })),
      ...down.map(([x, label, hl], i) => ({ id: `d${i}`, x, y: 244, h: i === 1 ? 58 : 44, label, hl })),
      { id: 'com', x: 624, y: 150, h: 60, kind: 'ext', label: 'Comms to\ncommand,\nsupport' },
    ],
    edges: [
      ...up.map(([x], i) => ({ from: `u${i}`, fs: 'b', to: 'bus', ts: 't', tO: x - bx, na: 1 })),
      ...down.map(([x, , hl], i) => ({ from: `d${i}`, fs: 't', to: 'bus', ts: 'b', tO: x - bx, na: 1, r: hl })),
    ],
  });
}

/* Figure 2: control-station types by range */
{
  const x0 = 250;
  const w = 400;
  const sx = (km) => x0 + (Math.log10(km) + 2) / 6.3 * w;
  const rows = [
    ['Handheld radio controller', 'about 1 lb · line of sight', 0.06, 0.15, 'few hundred ft', 'b'],
    ['Portable GCS', 'backpack, suitcase · line of sight', 0.3, 1.5, 'few thousand ft', 'b'],
    ['Close-range GCS', 'in a van · line of sight', 16, 32, '10–20 mi', 'b'],
    ['Medium-range GCS', 'light truck · may be beyond LOS', 160, 1600, '100–1,000 mi', ''],
    ['Long-range GCS', 'large truck · beyond LOS', 300, 6000, 'hundreds–thousands mi', ''],
    ['Central station', 'building, hangar · satellite', 1000, 20000, 'unlimited', ''],
  ];
  let s = '';
  for (const t of [0.01, 0.1, 1, 10, 100, 1000, 10000]) {
    const x = sx(t).toFixed(1);
    s += `<line class="grid" x1="${x}" x2="${x}" y1="16" y2="250"/>${svgTxt(x, 268, `${fmt(t, t < 1 ? 2 : 0)} km`, 'tk')}`;
  }
  rows.forEach(([name, sub, a, b, label, tone], i) => {
    const y = 22 + i * 38;
    s += svgTxt(x0 - 10, y + 10, name, 'nl', 'end') + svgTxt(x0 - 10, y + 25, sub, 'el m', 'end');
    const xa = sx(a);
    const xb = sx(b);
    s += `<rect class="bar ${tone === 'b' ? 'b' : 'r'}" x="${xa.toFixed(1)}" y="${y + 2}" width="${(xb - xa).toFixed(1)}" height="16" rx="3"/>`;
    const right = xb + 6 + label.length * 6.5 < 676;
    s += svgTxt((right ? xb + 6 : xa - 6).toFixed(1), y + 14, label, tone === 'b' ? 'el b' : 'el r', right ? 'start' : 'end');
  });
  s += `<path class="axis" d="M${x0},250H${x0 + w}"/>`;
  s += svgTxt(x0, 286, 'range (log scale)', 'tk', 'start');
  $('c8-gcs').innerHTML = s;
}

/* Figure 3: shelter equipment configuration */
drawDiagram('c8-shelter', {
  w: 680, h: 260,
  groups: [{ x: 40, y: 16, w: 470, h: 232, label: 'Shelter' }],
  nodes: [
    { id: 'ws', x: 230, y: 62, h: 36, label: 'Pilot and payload workstation' },
    { id: 'pi', x: 170, y: 132, kind: 'actor', label: 'Pilot', ls: 'l' },
    { id: 'po', x: 290, y: 132, kind: 'actor', label: 'Payload operator', ls: 'r' },
    { id: 'mc', x: 230, y: 196, kind: 'actor', label: 'Mission commander', ls: 'r' },
    { id: 'rack', x: 446, y: 132, h: 48, label: 'Comms\nrack' },
    { id: 'ca', x: 600, y: 70, h: 44, kind: 'ext', label: 'Comms\nantenna' },
    { id: 'da', x: 600, y: 196, h: 44, kind: 'ext', label: 'Data-link\nantenna', hl: 1 },
  ],
  edges: [
    { from: 'ws', fs: 'r', to: 'rack', ts: 't', label: 'LAN' },
    { from: 'rack', fs: 'r', fo: -12, to: 'ca', ts: 'l', label: 'voice, data' },
    { from: 'rack', fs: 'r', fo: 12, to: 'da', ts: 'l', label: 'to the AV', r: 1, ls: 'b' },
  ],
  notes: [{ x: 230, y: 238, text: 'sees both operators’ displays', c: 'm' }],
});

/* Figure 4: bridge and gateway */
drawDiagram('c8-bridge', {
  w: 680, h: 250,
  nodes: [
    { id: 'ml', x: 80, y: 90, h: 50, label: 'MPCS\nLAN' },
    { id: 'c1', x: 200, y: 90, h: 40, label: 'Converter' },
    { id: 'dl', x: 340, y: 90, h: 50, label: 'Data link\n(bridge)', hl: 1 },
    { id: 'c2', x: 480, y: 90, h: 40, label: 'Converter' },
    { id: 'al', x: 600, y: 90, h: 50, label: 'AV\nLAN' },
    { id: 'gw', x: 120, y: 200, h: 50, label: 'Gateway: format and\nprotocol translation' },
    { id: 'out', x: 420, y: 200, h: 50, kind: 'ext', label: 'JSTARS, tactical and\nintelligence networks' },
  ],
  edges: [
    { from: 'ml', fs: 'r', to: 'c1', ts: 'l' },
    { from: 'c1', fs: 'r', to: 'dl', ts: 'l' },
    { from: 'dl', fs: 'r', to: 'c2', ts: 'l' },
    { from: 'c2', fs: 'r', to: 'al', ts: 'l' },
    { from: 'ml', fs: 'b', to: 'gw', ts: 't', fo: 0, tO: -40 },
    { from: 'gw', fs: 'r', to: 'out', ts: 'l', label: 'different architecture' },
  ],
  notes: [
    { x: 340, y: 36, text: 'same architecture at both ends: a bridge', r: 1 },
    { x: 340, y: 146, text: 'ideally transparent to both LANs', c: 'm' },
  ],
});

/* Figure 5: LAN topology stepper */
{
  const devices = ['Payload WS', 'AV WS', 'Map display', 'Recorder', 'Computer', 'Data link'];
  const P = 0;
  const D = 5;
  const layouts = {
    bus: devices.map((_, i) => [90 + i * 100, 80]),
    ring: devices.map((_, i) => {
      const a = -Math.PI / 2 + i * 2 * Math.PI / 6;
      return [340 + 210 * Math.cos(a), 150 + 104 * Math.sin(a)];
    }),
    star: devices.map((_, i) => {
      const a = -Math.PI / 2 + i * 2 * Math.PI / 6;
      return [340 + 230 * Math.cos(a), 150 + 108 * Math.sin(a)];
    }),
  };
  const ringHops = [0, 1, 2, 3, 4, 5];
  const scripts = {
    bus: [
      { on: [], text: 'Bus: all six devices tap one cable in parallel. The payload workstation has a packet for the data-link interface.' },
      { on: [P], bus: true, text: 'Payload WS waits a random delay, then broadcasts the packet onto the bus.' },
      { on: [P, 3], bus: true, clash: true, text: 'The recorder started transmitting at the same moment: a collision destroys both packets. Both detect it and back off for longer random delays.' },
      { on: [P], bus: true, text: 'Payload WS retries after its back-off. This time the bus is quiet.' },
      { on: [0, 1, 2, 3, 4, 5], bus: true, got: D, text: 'Every device sees the packet and checks the address; only the data-link interface accepts it. Delivered — but a busy bus means more collisions and slower traffic.' },
    ],
    ring: [
      { on: [], token: 4, text: 'Token ring: devices sit in sequence on a closed loop. The token is at the computer.' },
      { on: [], token: 5, text: 'The computer has nothing to send, so the token passes to the data link, then on toward the payload workstation.' },
      { on: [P], token: 0, text: 'Payload WS captures the token and attaches its message: only the token holder may transmit, so nothing can collide.' },
      ...ringHops.slice(1, 5).map((i) => ({ on: [i], token: i, msg: true, text: `${devices[i]} checks the address, regenerates the packet and passes it to the next device.` })),
      { on: [D], token: D, msg: true, got: D, text: 'The data link accepts the message, attaches an acknowledgement and puts the token back on the ring.' },
      { on: [P], token: 0, text: 'The token with its acknowledgement returns to the payload workstation, which removes its message and releases the token to the next device.' },
    ],
    star: [
      { on: [], text: 'Star: every device connects to a central controller, which sets up each connection.' },
      { on: [P], spoke: [P], text: 'Payload WS asks the controller for a connection to the data link.' },
      { on: [P, D], spoke: [P, D], got: D, text: 'The controller links the two directly and the message is delivered. Other devices are undisturbed; simple and cheap when devices are close together — but everything depends on the controller.' },
    ],
  };
  const buttons = [...document.querySelectorAll('[data-t]')];
  let topo = 'bus';
  let step = 0;
  const box = (x, y, label, cls) => {
    const w = label.length * 7.4 + 24;
    return `<rect class="nd${cls}" x="${(x - w / 2).toFixed(1)}" y="${(y - 15).toFixed(1)}" width="${w.toFixed(1)}" height="30" rx="7"/>${svgTxt(x.toFixed(1), (y + 4.5).toFixed(1), label, 'nl')}`;
  };
  const draw = () => {
    const sc = scripts[topo][step];
    const pos = layouts[topo];
    let s = '';
    if (topo === 'bus') {
      s += `<line class="ge${sc.bus ? ' r' : ''}" x1="50" x2="630" y1="170" y2="170" stroke-width="5"/>`;
      pos.forEach(([x, y]) => { s += `<line class="ge${sc.bus ? ' r' : ''}" x1="${x}" x2="${x}" y1="${y + 15}" y2="170"/>`; });
      s += svgTxt(340, 196, 'single shared cable', 'el m');
      if (sc.clash) s += svgTxt(240, 160, '✕ collision', 'el r', 'middle');
    } else if (topo === 'ring') {
      s += '<ellipse cx="340" cy="150" rx="210" ry="104" fill="none" stroke="var(--line)" stroke-width="4"/>';
      if (sc.msg) {
        const pts = [];
        for (let k = 0; k <= sc.token * 12; k += 1) {
          const a = -Math.PI / 2 + k / 12 * Math.PI / 3;
          pts.push(`${(340 + 210 * Math.cos(a)).toFixed(1)},${(150 + 104 * Math.sin(a)).toFixed(1)}`);
        }
        s += `<path class="ge r" d="M${pts.join('L')}" stroke-width="3"/>`;
      }
      const [tx, ty] = pos[sc.token];
      s += `<circle cx="${tx.toFixed(1)}" cy="${(ty - 26).toFixed(1)}" r="8" fill="var(--blue)"/>${svgTxt((tx + 12).toFixed(1), (ty - 22).toFixed(1), sc.msg ? 'token + message' : 'token', 'el b', 'start')}`;
    } else {
      pos.forEach(([x, y], i) => { s += `<line class="ge${sc.spoke?.includes(i) ? ' r' : ''}" x1="340" y1="150" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}"/>`; });
      s += box(340, 150, 'Controller', sc.spoke ? ' hl' : '');
    }
    pos.forEach(([x, y], i) => { s += box(x, y, devices[i], sc.on.includes(i) ? ' hl' : ''); });
    if (sc.got !== undefined) {
      const [x, y] = pos[sc.got];
      s += svgTxt(x.toFixed(1), (y + 32).toFixed(1), '✓ received', 'el r');
    }
    s += svgTxt(20, 282, `step ${step + 1} of ${scripts[topo].length}`, 'tk', 'start');
    $('c8-topo').innerHTML = s;
    pressGroup(buttons, topo, 't');
    $('c8-topo-log').textContent = sc.text;
    $('c8-step').disabled = step >= scripts[topo].length - 1;
  };
  for (const b of buttons) b.addEventListener('click', () => { topo = b.dataset.t; step = 0; draw(); });
  $('c8-step').addEventListener('click', () => { step = Math.min(step + 1, scripts[topo].length - 1); draw(); });
  $('c8-reset').addEventListener('click', () => { step = 0; draw(); });
  draw();
}

/* Figure 6: the OSI layer stack */
{
  const layers = [
    ['7', 'Application', 'software ↔ communications: file and print servers, operating systems', ''],
    ['6', 'Presentation', 'a common syntax so every device can interpret the data', ''],
    ['5', 'Session', 'manages users and devices; one-way, two-way or alternating', ''],
    ['4', 'Transport', 'error recognition and recovery', ''],
    ['3', 'Network', 'paths between computers: routing, flow and congestion control', ''],
    ['2', 'Data link', 'frames, headers and addresses · e.g. MIL-STD-1553 bus', 'r'],
    ['1', 'Physical', 'cables, voltages, timing, connectors · e.g. RS-232C', 'r'],
  ];
  let s = '';
  layers.forEach(([n, name, role, tone], i) => {
    const y = 14 + i * 42;
    s += `<rect class="nd${tone ? ' hl' : ''}" x="20" y="${y}" width="170" height="36" rx="6"/>`;
    s += svgTxt(36, y + 23, n, 'nl', 'start') + svgTxt(60, y + 23, name, 'nl', 'start');
    s += svgTxt(204, y + 23, role, tone ? 'el r' : 'el', 'start');
  });
  s += svgTxt(105, 312, 'hardest to standardise at the top', 'el m');
  $('c8-osi-fig').innerHTML = s;
}
