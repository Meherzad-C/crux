import { $, fmt, frame, line, pressGroup, readNumber, svgTxt } from '../figures.js';

/* Matrix of book tables: g = advantage, b = disadvantage, p = qualified */
function grid(id, cols, rows, step, colW) {
  const x0 = 180;
  const y0 = 64;
  let s = '';
  cols.forEach(([a, b], i) => {
    const x = x0 + colW * (i + 0.5);
    s += svgTxt(x, 22, a, 'tk') + svgTxt(x, 36, b, 'tk');
  });
  rows.forEach(([name, marks], j) => {
    const y = y0 + j * step;
    if (j % 2 === 0) s += `<rect class="area g" x="10" y="${y - step / 2}" width="660" height="${step}"/>`;
    s += svgTxt(170, y + 4, name, 'el', 'end');
    cols.forEach((c, i) => {
      const m = marks[i];
      const x = x0 + colW * (i + 0.5);
      if (m === 'g') s += `<circle class="dot b" cx="${x}" cy="${y}" r="7"/>`;
      if (m === 'b') s += `<circle class="ln r" fill="none" cx="${x}" cy="${y}" r="7"/>`;
      if (m === 'p') s += `<path class="dot b" d="M${x},${y - 7} A7,7 0 0 0 ${x},${y + 7}Z"/><circle class="ln b" fill="none" cx="${x}" cy="${y}" r="7"/>`;
    });
  });
  const ly = y0 + rows.length * step + 4;
  s += `<circle class="dot b" cx="190" cy="${ly}" r="6"/>${svgTxt(202, ly + 4, 'advantage in the book’s table', 'el', 'start')}`;
  s += `<circle class="ln r" fill="none" cx="420" cy="${ly}" r="6"/>${svgTxt(432, ly + 4, 'disadvantage', 'el', 'start')}`;
  s += `<path class="dot b" d="M560,${ly - 6} A6,6 0 0 0 560,${ly + 6}Z"/><circle class="ln b" fill="none" cx="560" cy="${ly}" r="6"/>${svgTxt(572, ly + 4, 'qualified', 'el', 'start')}`;
  $(id).innerHTML = s;
}

grid('c19-launch-grid',
  [['no', 'runway'], ['any', 'size'], ['low', 'up-front'], ['low', 'per launch'], ['small', 'footprint'], ['no', 'signature'], ['any', 'weather'], ['quick', 'to ready']],
  [
    ['Wheels, runway', ['b', 'g', 'g', '', '', 'g', '', '']],
    ['Truck launch', ['p', 'b', '', '', '', 'g', '', '']],
    ['Pneumatic, split tube', ['g', 'b', 'b', 'g', 'b', 'g', 'b', 'b']],
    ['Pneumatic, air motor', ['g', 'b', 'b', 'g', '', 'g', 'b', 'b']],
    ['Hydraulic-pneumatic', ['g', 'b', 'b', 'g', 'b', 'g', 'g', 'g']],
    ['RATO', ['g', 'p', 'g', 'b', 'g', 'b', 'g', 'g']],
    ['Vertical takeoff', ['g', '', 'g', '', '', '', '', '']],
  ], 34, 61);

grid('c19-rec-grid',
  [['zero length or', 'no prepared site'], ['no extra', 'equipment'], ['gentle', 'landing'], ['accurate', 'spot'], ['site easily', 'hidden'], ['low cost', 'per recovery']],
  [
    ['Wheels, runway', ['b', 'p', 'g', '', 'b', '']],
    ['Skid or belly', ['p', 'g', 'b', '', 'g', '']],
    ['Vertical net', ['g', 'b', 'b', '', 'b', '']],
    ['Parachute', ['', 'p', 'b', 'b', '', '']],
    ['Parafoil', ['p', '', 'g', 'g', '', '']],
    ['Vertical landing', ['', 'g', 'g', 'g', '', 'b']],
    ['Mid-air retrieval', ['', 'b', 'g', '', '', 'b']],
    ['Break-apart', ['p', 'g', 'b', '', '', '']],
    ['Suspended cable', ['g', 'b', 'b', '', '', 'b']],
  ], 30, 81);

/* Figure 2: rail against RATO cost */
{
  const el = { rc: $('c19-rc'), rl: $('c19-rl'), tc: $('c19-tc'), tl: $('c19-tl') };
  const btns = document.querySelectorAll('[data-c]');
  const presets = { base: [400, 50, 30, 4], cheap: [400, 50, 30, 1.5], big: [800, 50, 30, 4] };
  const draw = () => {
    const [rc, rl, tc, tl] = ['rc', 'rl', 'tc', 'tl'].map((k) => readNumber(el[k]));
    if (![rc, rl, tc, tl].every(Number.isFinite)) return;
    const rail = (n) => rc + rl * n / 1000;
    const rato = (n) => tc + tl * n;
    const slope = tl - rl / 1000;
    const nStar = slope > 0 ? (rc - tc) / slope : Infinity;
    const nMax = Number.isFinite(nStar) && nStar > 0 ? Math.max(100, Math.ceil(nStar * 2 / 50) * 50) : 300;
    const yMax = Math.max(rail(nMax), rato(nMax)) * 1.08;
    const ys = [50, 100, 200, 250, 500, 1000, 2000, 2500, 5000].find((k) => yMax / k <= 6) ?? 10000;
    const yt = [];
    for (let v = 0; v <= yMax; v += ys) yt.push(v);
    const xs = [10, 20, 25, 50, 100, 200, 250, 500].find((k) => nMax / k <= 8) ?? 1000;
    const xt = [];
    for (let v = 0; v <= nMax; v += xs) xt.push(v);
    const f = frame({ id: 'c19-cost-fig', x: 80, y: 16, w: 550, h: 220, xr: [0, nMax], yr: [0, yMax], xt, yt, fy: (v) => `$${fmt(v)}k`, xl: 'number of launches', yl: 'total cost', yo: 56 });
    let s = f.svg;
    s += line(f, [[0, rail(0)], [nMax, rail(nMax)]], 'b');
    s += line(f, [[0, rato(0)], [nMax, rato(nMax)]], 'r');
    s += svgTxt(f.sx(nMax) - 6, f.sy(rail(nMax)) + (rail(nMax) > rato(nMax) ? -8 : 18), 'rail launcher', 'el b', 'end');
    s += svgTxt(f.sx(nMax * 0.98) - 6, f.sy(Math.min(rato(nMax * 0.98), yMax * 0.97)) + (rato(nMax) > rail(nMax) ? 18 : -8), 'RATO', 'el r', 'end');
    if (Number.isFinite(nStar) && nStar > 0 && nStar <= nMax) {
      s += `<circle class="dot o" cx="${f.sx(nStar).toFixed(1)}" cy="${f.sy(rail(nStar)).toFixed(1)}" r="6"/>`;
      s += `<line class="ax" stroke-dasharray="3 3" x1="${f.sx(nStar).toFixed(1)}" x2="${f.sx(nStar).toFixed(1)}" y1="${f.sy(rail(nStar)).toFixed(1)}" y2="${f.sy(0)}"/>`;
      s += svgTxt(f.sx(nStar) + 10, f.sy(rail(nStar)) + 22, `crossover ≈ ${fmt(nStar)} launches`, 'el', 'start');
      s += svgTxt(f.sx(nStar / 2), f.sy(0) - 10, 'RATO cheaper', 'el m');
      s += svgTxt(f.sx((nStar + nMax) / 2), f.sy(0) - 10, 'rail cheaper', 'el m');
    }
    $('c19-cost-fig').innerHTML = s;
    $('c19-cost-log').textContent = Number.isFinite(nStar) && nStar > 0
      ? `The rail launcher’s extra $${fmt(rc - tc)}k up front is recovered after about ${fmt(nStar)} launches, at $${fmt(slope * 1000)} saved per launch. Fewer launches favour RATO, more favour the rail.`
      : 'With these figures the lines never cross: one option is cheaper at every number of launches.';
    pressGroup(btns, Object.keys(presets).find((k) => presets[k].every((v, i) => Math.abs(v - [rc, rl, tc, tl][i]) < 1e-9)) ?? '', 'c');
  };
  for (const k of Object.keys(el)) el[k].addEventListener('input', draw);
  for (const b of btns) {
    b.addEventListener('click', () => {
      ['rc', 'rl', 'tc', 'tl'].forEach((k, i) => { el[k].value = String(presets[b.dataset.c][i]); });
      draw();
    });
  }
  draw();
}

/* Figure 4: pairing launch with recovery */
{
  const L = {
    rw: ['Wheels, runway', 'no launch hardware; any size', 'needs a runway; landing-gear weight'],
    tr: ['Truck launch', 'rough roads; no landing gear needed', 'small UAVs; graded road or flat ground'],
    pn: ['Pneumatic rail', 'low cost per launch; no signature', 'up-front cost; cold and wet weather'],
    hp: ['Hydraulic-pneumatic rail', 'repeatable; works at extremes', 'up-front cost; large footprint'],
    ra: ['RATO', 'compact, ready to go, cheap to set up', 'signature; handling; cost per launch'],
    vt: ['Vertical takeoff', 'soft and accurate; no equipment', 'hard control; less efficient cruise'],
  };
  const R = {
    rw: ['Wheels, runway', 'gentle on sensors', 'prepared, visible site; landing control'],
    sk: ['Skid or belly', 'little preparation; easily hidden', 'hard landing more likely'],
    nt: ['Vertical net', 'zero length', 'costly; hard landing; visible'],
    pc: ['Parachute', 'easily deployed', 'weight, volume; lands hard, imprecisely'],
    pf: ['Parafoil', 'soft and accurate', 'some site preparation'],
    vt: ['Vertical landing', 'soft and accurate; no equipment', 'expensive aircraft'],
    ma: ['Mid-air retrieval', 'recovers the aircraft intact', 'manned sortie per recovery'],
    ba: ['Break-apart', 'no equipment or prepared site', 'hard; reassemble every time'],
    cb: ['Suspended cable', 'zero length; no runway', 'equipment, cost, coordination'],
  };
  const el = { l: $('c19-l'), r: $('c19-r'), sea: $('c19-sea') };
  const btns = document.querySelectorAll('[data-q]');
  const presets = { pred: ['rw', 'rw', false], pio: ['ra', 'nt', true], se: ['pn', 'cb', true], sh: ['hp', 'rw', false], fs: ['vt', 'vt', true] };
  const notes = (l, r, sea) => {
    const n = [];
    if (r === 'vt' && l !== 'vt') n.push(['b', 'Only a VTOL aircraft can land vertically: pair it with vertical takeoff.']);
    if (l === 'vt' && r !== 'vt') n.push(['b', 'A VTOL aircraft would normally land vertically too; this adds equipment for nothing.']);
    if (l === 'rw' && r === 'rw') n.push(['g', 'The same wheels serve takeoff and landing at no extra cost. Predator-size aircraft have only this.']);
    if (['pn', 'hp', 'ra'].includes(l) && r === 'rw') n.push(['b', 'Wheels must clear the rail or stand, so the gear probably retracts: more weight and cost.']);
    if (l === 'tr' && r === 'rw') n.push(['b', 'Landing on wheels gives up truck launch’s main gain, an aircraft without landing gear.']);
    if (l === 'rw' && !['rw', 'vt'].includes(r)) n.push(['b', 'Landing gear carried only for takeoff is weight the recovery never uses.']);
    if (r === 'nt') n.push(['m', 'Nets rule out a tractor propeller; even a pusher may need a shroud.']);
    if (r === 'cb') n.push(['m', 'The aircraft needs a wingtip hook to catch the cable.']);
    if (r === 'ba') n.push(['m', 'Break-apart landing suits only aircraft of a few kilograms.']);
    if (['pn', 'hp', 'ra'].includes(l) && ['nt', 'cb', 'pf', 'pc', 'ma'].includes(r)) n.push(['g', 'Neither end needs a runway.']);
    if (sea) {
      if (l === 'tr') n.push(['b', 'There is no truck launch from a ship.']);
      if (l === 'rw' || r === 'rw') n.push(['m', 'At sea a runway means a carrier deck, with arresting gear to stop.']);
      if (['sk', 'ba'].includes(r)) n.push(['b', 'Skid, belly and break-apart landings need land.']);
      if (r === 'pc') n.push(['m', 'At sea a parachute lands in water: seal the systems or decontaminate after.']);
      if (r === 'pf') n.push(['m', 'At sea the parafoil drops a line to a tension-controlled winch.']);
      if (r === 'ma') n.push(['m', 'Possible only if this or a nearby ship carries manned aircraft.']);
      if (r === 'nt' || r === 'cb' || r === 'vt') n.push(['m', 'Ship motion and air wake demand accurate final-approach guidance.']);
    }
    return n.slice(0, 5);
  };
  const draw = () => {
    const l = el.l.value;
    const r = el.r.value;
    const sea = el.sea.checked;
    let s = '';
    s += svgTxt(20, 24, `Launch: ${L[l][0]}`, 'nl', 'start') + svgTxt(350, 24, `Recovery: ${R[r][0]}`, 'nl', 'start');
    s += svgTxt(20, 50, `+ ${L[l][1]}`, 'el b', 'start') + svgTxt(20, 72, `− ${L[l][2]}`, 'el r', 'start');
    s += svgTxt(350, 50, `+ ${R[r][1]}`, 'el b', 'start') + svgTxt(350, 72, `− ${R[r][2]}`, 'el r', 'start');
    s += '<line class="grid" x1="20" x2="660" y1="92" y2="92"/>';
    s += svgTxt(20, 116, 'Together', 'nl', 'start');
    const ns = notes(l, r, sea);
    ns.forEach(([tone, t], i) => {
      const mark = tone === 'g' ? '✓' : tone === 'b' ? '✗' : '•';
      s += svgTxt(20, 142 + i * 22, `${mark} ${t}`, tone === 'g' ? 'el b' : tone === 'b' ? 'el r' : 'el', 'start');
    });
    if (!ns.length) s += svgTxt(20, 142, '• No particular coupling: weigh the two methods on their own merits.', 'el', 'start');
    $('c19-pair').innerHTML = s;
    const bad = ns.filter((x) => x[0] === 'b').length;
    $('c19-pair-log').textContent = `${L[l][0]} with ${R[r][0].toLowerCase()}${sea ? ', at sea' : ''}: ${bad ? `${bad} issue${bad > 1 ? 's' : ''} to design around` : 'a workable pair'}.`;
    pressGroup(btns, Object.keys(presets).find((k) => presets[k][0] === l && presets[k][1] === r && presets[k][2] === sea) ?? '', 'q');
  };
  el.l.addEventListener('change', draw);
  el.r.addEventListener('change', draw);
  el.sea.addEventListener('change', draw);
  for (const b of btns) {
    b.addEventListener('click', () => {
      const p = presets[b.dataset.q];
      [el.l.value, el.r.value] = p;
      el.sea.checked = p[2];
      draw();
    });
  }
  draw();
}
