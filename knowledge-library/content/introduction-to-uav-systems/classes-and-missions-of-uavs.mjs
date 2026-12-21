import { $, drawDiagram, esc, fmt, frame, pressGroup, svgTxt } from '../figures.js';

/* Figure 1: mass against endurance, coloured by three classification schemes */
{
  const craft = [
    { n: 'Parrot ANAFI', m: 0.5, e: 32 / 60, size: 'Mini', mis: 'Civil', note: 'Consumer quadcopter with two 4K cameras; about 32 minutes of flight.', lx: 9, ly: 4, a: 'start' },
    { n: 'RQ-11 Raven', m: 2, e: 1.4, size: 'Small', mis: 'ISR', note: 'Hand-launched, electric, 1.4 m span; carried with its ground station in one backpack.', lx: 9, ly: 4, a: 'start' },
    { n: 'Switchblade 300', m: 2.7, e: 10 / 60, size: 'Small', mis: 'Strike', note: 'Tube-launched loitering munition: 10 km range, about 10 minutes aloft.', lx: 9, ly: 4, a: 'start' },
    { n: 'ScanEagle', m: 26.5, e: 18, size: 'Small', mis: 'ISR', note: '3.11 m span, 5 kg of EO/IR or maritime sensors, 18 h endurance, 19,500 ft ceiling.', lx: 9, ly: 4, a: 'start' },
    { n: 'RQ-2 Pioneer', m: 205, e: 5.5, size: 'Medium', mis: 'ISR', note: '5.2 m span, 26 hp engine, 200 km/h cruise; launched by catapult or rocket, recovered by net at sea.', lx: -9, ly: 4, a: 'end' },
    { n: 'Skyeye R4E', m: 570, e: 9, size: 'Medium', mis: 'ISR', note: '7.32 m span, 52 hp rotary engine, 8–10 h; skid, parafoil or parachute recovery and no landing gear.', lx: 6, ly: 19, a: 'start' },
    { n: 'Bayraktar TB2', m: 650, e: 27, size: 'Medium', mis: 'Strike', note: 'Precision-strike MALE aircraft: 12 m span, four hardpoints, 27,000 ft ceiling, 27 h endurance.', lx: -9, ly: 4, a: 'end' },
    { n: 'RQ-5A Hunter', m: 885, e: 12, size: 'Medium', mis: 'ISR', note: '10.2 m span, push-pull twin engines, runway or road take-off with arresting cable; 12 h endurance.', lx: 9, ly: 4, a: 'start' },
    { n: 'RQ-4 Global Hawk', m: 14628, e: 32, size: 'Large', mis: 'ISR', note: 'HALE: 40 m span, about 575 km/h, 32 h endurance, routinely controlled by satellite.', lx: -9, ly: 4, a: 'end' },
  ];
  const faaMin = 0.25;
  const faaMax = 25;
  const tones = {
    size: { Mini: 'k', Small: 'b', Medium: '', Large: 'o' },
    mission: { Civil: 'k', ISR: 'b', Strike: '' },
    faa: { Inside: '', Outside: 'k' },
  };
  const classOf = (c, lens) => {
    if (lens === 'size') return c.size;
    if (lens === 'mission') return c.mis;
    return c.m > faaMin && c.m < faaMax ? 'Inside' : 'Outside';
  };
  const legendText = {
    size: (k) => k, mission: (k) => k,
    faa: (k) => (k === 'Inside' ? 'small UAS (0.25–25 kg)' : 'outside Part 107 band'),
  };

  const svg = $('c2-scatter');
  const buttons = [...svg.closest('figure').querySelectorAll('[data-v]')];
  const picker = $('c2-pick');
  let lens = 'size';
  let selected = 3;

  const draw = () => {
    const f = frame({
      id: 'c2-scatter', x: 70, y: 20, w: 560, h: 270, xr: [0.1, 30000], yr: [0.1, 50], lx: true, ly: true,
      xt: [0.1, 1, 10, 100, 1000, 10000], yt: [0.1, 1, 10],
      fx: (v) => fmt(v, v < 1 ? 1 : 0), fy: (v) => fmt(v, v < 1 ? 1 : 0),
      xl: 'take-off mass (kg, log scale)', yl: 'endurance (h, log scale)', yo: 48,
    });
    let out = '';
    if (lens === 'faa') {
      const x1 = f.sx(faaMin);
      const x2 = f.sx(faaMax);
      out += `<rect class="area" x="${x1.toFixed(1)}" y="20" width="${(x2 - x1).toFixed(1)}" height="270"/>`;
      out += svgTxt(((x1 + x2) / 2).toFixed(1), 36, 'FAA small UAS: 0.55–55 lb', 'el r');
    }
    out += f.svg;
    craft.forEach((c, i) => {
      const x = f.sx(c.m).toFixed(1);
      const y = f.sy(c.e).toFixed(1);
      const tone = tones[lens][classOf(c, lens)];
      const ring = i === selected ? `<circle cx="${x}" cy="${y}" r="11" fill="none" stroke="var(--red)" stroke-width="2"/>` : '';
      out += `<g class="sel" data-i="${i}" tabindex="0" role="button" aria-label="${esc(c.n)}">${ring}<circle class="dot ${tone}" cx="${x}" cy="${y}" r="6.5"/>`
        + `${svgTxt((+x + c.lx).toFixed(1), (+y + c.ly).toFixed(1), c.n, i === selected ? 'el r' : 'el', c.a)}</g>`;
    });
    const keys = Object.keys(tones[lens]);
    keys.forEach((k, i) => {
      const lx = 82 + i * 150;
      out += `<circle class="dot ${tones[lens][k]}" cx="${lx}" cy="${340}" r="5.5"/>${svgTxt(lx + 10, 344, legendText[lens](k), 'el', 'start')}`;
    });
    svg.innerHTML = out;
    pressGroup(buttons, lens);
    const c = craft[selected];
    const log = $('c2-scatter-log');
    const strong = document.createElement('b');
    strong.textContent = `${c.n}. `;
    const inside = c.m > faaMin && c.m < faaMax;
    const lensNote = lens === 'size' ? ` Size group: ${c.size}.`
      : lens === 'mission' ? ` Main mission here: ${c.mis}.`
        : inside ? ' Inside the FAA small-UAS weight band.' : ` Outside the FAA small-UAS band (${c.m < faaMin ? 'below 0.55 lb' : 'above 55 lb'}).`;
    log.replaceChildren(strong, `${fmt(c.m, c.m < 10 ? 1 : 0)} kg, ${fmt(c.e, c.e < 2 ? 1 : 0)} h. ${c.note}${lensNote}`);
    picker.value = String(selected);
  };

  for (const [i, c] of craft.entries()) picker.add(new Option(c.n, String(i)));
  picker.addEventListener('change', () => { selected = Number(picker.value); draw(); });
  for (const button of buttons) button.addEventListener('click', () => { lens = button.dataset.v; draw(); });
  const choose = (event) => {
    const g = event.target.closest('[data-i]');
    if (!g) return;
    selected = Number(g.dataset.i);
    draw();
    svg.querySelector(`[data-i="${selected}"]`)?.focus();
  };
  svg.addEventListener('click', choose);
  svg.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); choose(event); }
  });
  draw();
}

/* Figure 2: JPO classes on a log range axis */
{
  const x0 = 200;
  const w = 380;
  const sx = (km) => x0 + Math.log10(km) / 3 * w;
  const rows = [
    ['Very low-cost close range', '≈ $10,000 per aircraft', 5, null, '5 km'],
    ['Close range', '1–6 h endurance', 50, null, '50 km'],
    ['Short range', '8–12 h endurance', 150, 300, '150 km (300 desired)'],
    ['Mid-range', 'no loiter, high subsonic', 650, null, '650 km radius'],
    ['Endurance', '36 h or more on station', 300, null, '300 km radius'],
  ];
  let out = '';
  for (const t of [1, 10, 100, 1000]) {
    const x = sx(t).toFixed(1);
    out += `<line class="grid" x1="${x}" x2="${x}" y1="18" y2="262"/>${svgTxt(x, 280, `${fmt(t)} km`, 'tk')}`;
  }
  rows.forEach(([name, sub, km, want, label], i) => {
    const y = 26 + i * 48;
    const end = sx(km);
    out += svgTxt(188, y + 8, name, 'nl', 'end') + svgTxt(188, y + 25, sub, 'el m', 'end');
    if (want) out += `<rect class="bar g" x="${x0}" y="${y}" width="${(sx(want) - x0).toFixed(1)}" height="20" rx="3"/>`;
    out += `<rect class="bar ${i === 4 ? 'r' : 'b'}" x="${x0}" y="${y}" width="${(end - x0).toFixed(1)}" height="20" rx="3"/>`;
    out += svgTxt(((want ? sx(want) : end) + 8).toFixed(1), y + 15, label, i === 4 ? 'el r' : 'el', 'start');
  });
  out += `<path class="axis" d="M${x0},262H${x0 + w}"/>`;
  $('c2-jpo').innerHTML = out;
}

/* Figure 3: missions by user */
{
  const col = (x) => [80, 126, 172, 218, 264].map((y) => ({ x, y }));
  const [m, s, c] = [col(120), col(340), col(560)];
  drawDiagram('c2-mission-map', {
    w: 680, h: 300,
    groups: [
      { x: 14, y: 14, w: 212, h: 276, label: 'Military' },
      { x: 234, y: 14, w: 212, h: 276, label: 'Military and civil' },
      { x: 454, y: 14, w: 212, h: 276, label: 'Civil' },
    ],
    nodes: [
      { id: 'm1', ...m[0], h: 36, label: 'Precision strike', hl: 1 },
      { id: 'm2', ...m[1], h: 38, label: 'Combat UCAV,\nloyal wingman', hl: 1 },
      { id: 'm3', ...m[2], h: 38, label: 'Target designation,\nartillery spotting' },
      { id: 'm4', ...m[3], h: 36, label: 'Electronic warfare' },
      { id: 's1', ...s[0], h: 38, label: 'ISR, search and\nobservation' },
      { id: 's2', ...s[1], h: 36, label: 'Atmospheric sampling' },
      { id: 's3', ...s[2], h: 36, label: 'Communications relay' },
      { id: 's4', ...s[3], h: 36, label: 'Meteorology' },
      { id: 's5', ...s[4], h: 38, label: 'High-altitude\npseudo-satellite' },
      { id: 'c1', ...c[0], h: 38, label: 'Filming and\nphotography' },
      { id: 'c2', ...c[1], h: 36, label: 'Package delivery' },
    ],
    edges: [],
    notes: [
      { x: 560, y: 190, text: 'plus most search,', c: 'm' },
      { x: 560, y: 206, text: 'inspection and', c: 'm' },
      { x: 560, y: 222, text: 'observation work', c: 'm' },
    ],
  });
}

/* Figure 4: from reusable to expended */
{
  drawDiagram('c2-expend', {
    w: 680, h: 240,
    nodes: [
      { id: 'a', x: 92, y: 100, h: 44, label: 'Reusable\nUAV' },
      { id: 'b', x: 250, y: 100, h: 44, label: 'Recoverable,\nattritable' },
      { id: 'c', x: 430, y: 100, h: 44, label: 'Loitering\nmunition', hl: 1 },
      { id: 'd', x: 590, y: 100, h: 44, label: 'Missile' },
    ],
    edges: [
      { from: 'a', fs: 'r', to: 'b', ts: 'l' },
      { from: 'b', fs: 'r', to: 'c', ts: 'l' },
      { from: 'c', fs: 'r', to: 'd', ts: 'l' },
    ],
    notes: [
      { x: 92, y: 146, text: 'Pioneer, Predator,', c: 'm' },
      { x: 92, y: 162, text: 'Global Hawk', c: 'm' },
      { x: 250, y: 146, text: 'Raven: loss', c: 'm' },
      { x: 250, y: 162, text: 'is acceptable', c: 'm' },
      { x: 430, y: 146, text: 'Switchblade 300:', c: 'm' },
      { x: 430, y: 162, text: 'searches, then strikes', c: 'm' },
      { x: 590, y: 146, text: 'internal warhead,', c: 'm' },
      { x: 590, y: 162, text: 'always destroyed', c: 'm' },
      { x: 334, y: 40, text: 'UAV', a: 'end' },
      { x: 346, y: 40, text: 'flying weapon', a: 'start', r: 1 },
      { x: 340, y: 212, text: '← more reusable · more expendable →', c: 'm' },
    ],
  });
  $('c2-expend').insertAdjacentHTML('afterbegin', '<line class="ge r d" x1="340" x2="340" y1="26" y2="186"/>');
}
