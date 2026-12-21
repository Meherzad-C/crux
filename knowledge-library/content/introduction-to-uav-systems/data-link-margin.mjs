import { $, arrow, arrowDefs, drawDiagram, fmt, frame, line, pressGroup, readNumber, samples, svgTxt } from '../figures.js';

const RE = 6378e3;

/* Figure 1: sources of margin */
drawDiagram('c14-sources', {
  w: 680, h: 260,
  nodes: [
    { id: 'tx', x: 100, y: 46, h: 44, label: 'Transmitter\npower' },
    { id: 'ag', x: 100, y: 130, h: 44, label: 'Antenna gain\n(transmit, receive)' },
    { id: 'pg', x: 100, y: 214, h: 44, label: 'Processing gain\n(spread, hop)', hl: 1 },
    { id: 'fm', x: 360, y: 88, h: 44, label: 'Fade margin =\nS/N − required S/N' },
    { id: 'aj', x: 570, y: 150, h: 44, label: 'AJ margin =\nPG + fade margin', hl: 1 },
  ],
  edges: [
    { from: 'tx', fs: 'r', to: 'fm', ts: 'l', tO: -10 },
    { from: 'ag', fs: 'r', to: 'fm', ts: 'l', tO: 10 },
    { from: 'fm', fs: 'r', to: 'aj', ts: 't' },
    { from: 'pg', fs: 'r', to: 'aj', ts: 'b', r: 1 },
  ],
  notes: [
    { x: 236, y: 30, text: 'loses a power contest', c: 'm' },
    { x: 236, y: 170, text: 'receive gain also rejects', c: 'm' }, { x: 236, y: 186, text: 'off-axis jammers', c: 'm' },
    { x: 330, y: 238, text: 'jammer must spread its power', c: 'r' },
  ],
});

/* Figure 2: beam pattern and directional discrimination */
{
  const id = 'c14-gain-fig';
  let s = arrowDefs(id);
  const cx = 70;
  const cy = 150;
  const g = (t) => { const x = 3.2 * t; return x === 0 ? 1 : (Math.sin(x) / x) ** 2; };
  const r = (t) => 190 * Math.max(0, 1 + 10 * Math.log10(Math.max(g(t), 1e-4)) / 30);
  const pts = samples((t) => t, -Math.PI, Math.PI, 720).map(([t]) => `${(cx + r(t) * Math.cos(t)).toFixed(1)},${(cy + r(t) * Math.sin(t)).toFixed(1)}`);
  s += `<path class="area" d="M${pts.join('L')}Z" opacity="0.6"/><path class="ln b" d="M${pts.join('L')}Z"/>`;
  const t3 = 1.39 / 3.2;
  for (const sgn of [-1, 1]) s += `<line class="ax" stroke-dasharray="4 3" x1="${cx}" y1="${cy}" x2="${(cx + 200 * Math.cos(sgn * t3)).toFixed(1)}" y2="${(cy + 200 * Math.sin(sgn * t3)).toFixed(1)}"/>`;
  s += `<path class="axis" d="M${(cx + 150 * Math.cos(-t3)).toFixed(1)},${(cy + 150 * Math.sin(-t3)).toFixed(1)} A150,150 0 0 1 ${(cx + 150 * Math.cos(t3)).toFixed(1)},${(cy + 150 * Math.sin(t3)).toFixed(1)}"/>`;
  s += svgTxt(cx + 160, cy + 4, 'BW', 'nl', 'start') + svgTxt(cx + 120, 40, 'main lobe', 'el b', 'middle') + svgTxt(cx + 40, 250, 'side lobes', 'el m', 'start');
  s += svgTxt(cx + 210, cy - 80, 'half-power', 'tk', 'start') + svgTxt(cx + 210, cy - 66, '(−3 dB) points', 'tk', 'start');
  // Right: geometry
  const gs = [400, 236];
  const uav = [636, 70];
  const jam = [646, 248];
  s += `<rect class="body" x="${gs[0] - 14}" y="${gs[1] - 8}" width="28" height="16" rx="3"/>` + svgTxt(gs[0], gs[1] + 26, 'ground station', 'el', 'middle');
  const ang = Math.atan2(uav[1] - gs[1], uav[0] - gs[0]);
  const lobe = samples((t) => t, -Math.PI, Math.PI, 200).map(([t]) => {
    const rr = 150 * Math.exp(-((t / 0.16) ** 2));
    return `${(gs[0] + rr * Math.cos(t + ang)).toFixed(1)},${(gs[1] + rr * Math.sin(t + ang)).toFixed(1)}`;
  });
  s += `<path class="area" d="M${lobe.join('L')}Z" opacity="0.6"/>`;
  s += arrow(id, uav[0] - 8, uav[1] + 6, gs[0] + 8, gs[1] - 6, 'b') + svgTxt(510, 128, 'G_S (main beam)', 'el b', 'end');
  s += `<path class="body" d="M${uav[0] - 14},${uav[1]} L${uav[0] + 12},${uav[1] - 4} L${uav[0] + 16},${uav[1]} L${uav[0] + 12},${uav[1] + 4}Z"/>` + svgTxt(uav[0], uav[1] - 14, 'UAV', 'el', 'middle');
  s += `<line class="ge r d" x1="${jam[0]}" y1="${jam[1]}" x2="${gs[0] + 14}" y2="${gs[1]}"/>` + svgTxt(560, 262, 'G_J (side lobe)', 'el r', 'middle');
  s += `<circle class="dot" cx="${jam[0]}" cy="${jam[1]}" r="6"/>` + svgTxt(jam[0] - 8, jam[1] - 12, 'jammer', 'el r', 'end');
  $(id).innerHTML = s;
}

/* Figure 3: line-of-sight range */
{
  const h = $('c14-h');
  const mast = $('c14-mast');
  const btns = [...document.querySelectorAll('[data-h]')];
  const dGeo = (m) => Math.sqrt(2 * RE * m) / 1000;
  const dRef = (m) => Math.sqrt(2 * (4 / 3) * RE * m) / 1000;
  const draw = () => {
    const a = Number(h.value);
    const hm = Number(mast.value);
    $('c14-h-out').value = `${fmt(a)} m`;
    $('c14-mast-out').value = `${hm} m`;
    pressGroup(btns, String(a), 'h');
    const f = frame({ id: 'c14-los-fig', x: 70, y: 16, w: 560, h: 240, xr: [0, 6000], yr: [0, 350], xt: [0, 1000, 2000, 3000, 4000, 5000, 6000], yt: [0, 50, 100, 150, 200, 250, 300, 350],
      fx: (v) => fmt(v), xl: 'UAV altitude (m)', yl: 'line-of-sight range (km)', yo: 46 });
    let s = f.svg;
    s += line(f, samples(dGeo, 0, 6000, 120), '') + line(f, samples(dRef, 0, 6000, 120), 'b d');
    s += svgTxt(f.sx(5800), f.sy(dGeo(5800)) + 18, 'geometric', 'el', 'end') + svgTxt(f.sx(5800), f.sy(dRef(5800)) - 8, 'radio horizon, 4/3 Earth', 'el b', 'end');
    const g1 = dGeo(a) + dGeo(hm);
    const g2 = dRef(a) + dRef(hm);
    s += `<circle class="dot k" cx="${f.sx(a).toFixed(1)}" cy="${f.sy(dGeo(a)).toFixed(1)}" r="5"/><circle class="dot b" cx="${f.sx(a).toFixed(1)}" cy="${f.sy(dRef(a)).toFixed(1)}" r="5"/>`;
    s += `<line class="ax" stroke-dasharray="3 3" x1="${f.sx(a).toFixed(1)}" x2="${f.sx(a).toFixed(1)}" y1="16" y2="256"/>`;
    $('c14-los-fig').innerHTML = s;
    $('c14-d1').textContent = `${fmt(g1)} km`;
    $('c14-d2').textContent = `${fmt(g2)} km`;
    $('c14-los-log').textContent = `At ${fmt(a)} m the UAV sees a smooth-Earth horizon ${fmt(dGeo(a))} km away (${fmt(dRef(a))} km with refraction)`
      + (hm ? `; a ${hm} m mast adds ${fmt(dGeo(hm))}–${fmt(dRef(hm))} km.` : '.') + ' Hills between the ground antenna and the UAV will usually cut this.';
  };
  h.addEventListener('input', draw);
  mast.addEventListener('input', draw);
  for (const b of btns) b.addEventListener('click', () => { h.value = b.dataset.h; draw(); });
  draw();
}

/* Figure 4: direct-sequence spreading and frequency hopping */
{
  let s = '';
  const x0 = 30;
  const w = 290;
  const rows = [
    [60, 'transmit: narrow signal spread wide and low'],
    [150, 'jammer must cover the whole spread band'],
    [240, 'receiver despreads: signal narrow again, jammer thin'],
  ];
  rows.forEach(([y, t], i) => {
    const base = y + 26;
    s += `<line class="axis" x1="${x0}" x2="${x0 + w}" y1="${base}" y2="${base}"/>` + svgTxt(x0, y - 30, t, 'el', 'start');
    if (i === 0) {
      s += `<rect class="bar g" x="${x0 + 135}" y="${base - 50}" width="20" height="50" opacity="0.5"/>`;
      s += `<rect class="bar b" x="${x0 + 20}" y="${base - 10}" width="250" height="10"/>`;
    } else if (i === 1) {
      s += `<rect class="bar r" x="${x0 + 20}" y="${base - 34}" width="250" height="34" opacity="0.55"/>`;
      s += `<rect class="bar b" x="${x0 + 20}" y="${base - 10}" width="250" height="10"/>`;
    } else {
      s += `<rect class="bar r" x="${x0 + 20}" y="${base - 6}" width="250" height="6" opacity="0.55"/>`;
      s += `<rect class="bar b" x="${x0 + 135}" y="${base - 50}" width="20" height="50"/>`;
      s += `<line class="ax" stroke-dasharray="3 3" x1="${x0 + 135}" x2="${x0 + 135}" y1="${base - 60}" y2="${base}"/><line class="ax" stroke-dasharray="3 3" x1="${x0 + 155}" x2="${x0 + 155}" y1="${base - 60}" y2="${base}"/>`;
    }
  });
  // Frequency hopping grid
  const gx = 400;
  const gy = 40;
  const cw = 32;
  const ch = 26;
  for (let c = 0; c <= 8; c += 1) s += `<line class="grid" x1="${gx + c * cw}" x2="${gx + c * cw}" y1="${gy}" y2="${gy + 8 * ch}"/>`;
  for (let r = 0; r <= 8; r += 1) s += `<line class="grid" x1="${gx}" x2="${gx + 8 * cw}" y1="${gy + r * ch}" y2="${gy + r * ch}"/>`;
  const hops = [5, 1, 6, 3, 7, 0, 4, 2];
  hops.forEach((r, c) => { s += `<rect class="bar b" x="${gx + c * cw + 3}" y="${gy + r * ch + 3}" width="${cw - 6}" height="${ch - 6}" rx="2"/>`; });
  s += `<path class="ln m d" d="M${hops.map((r, c) => `${gx + c * cw + cw / 2},${gy + r * ch + ch / 2}`).join('L')}"/>`;
  s += svgTxt(gx + 4 * cw, gy + 8 * ch + 20, 'time →', 'el m') + `<text class="el m" transform="translate(${gx - 12},${gy + 4 * ch}) rotate(-90)" text-anchor="middle">frequency</text>`;
  s += svgTxt(gx + 4 * cw, gy - 12, 'frequency hopping: pseudo-random slots', 'el', 'middle');
  $('c14-spread').innerHTML = s;
}

/* Figure 5: jamming geometry */
{
  const kIn = $('c14-k');
  const bwIn = $('c14-bw');
  const L = [90, 170];
  const J = [330, 170];
  const rlj = J[0] - L[0];
  const draw = () => {
    const k = Number(kIn.value);
    const bw = Number(bwIn.value);
    $('c14-k-out').value = `${fmt(k, 1)} (${fmt(10 * Math.log10(k), 1)} dB)`;
    $('c14-bw-out').value = `${bw}°`;
    const D = rlj / (k - 1);
    const rad = rlj * Math.sqrt(k) / (k - 1);
    const rho = rlj / Math.sqrt(k);
    const half = bw / 2 * Math.PI / 180;
    const far = 700;
    let s = `<clipPath id="c14-jam-cl"><rect x="0" y="0" width="680" height="320"/></clipPath><g clip-path="url(#c14-jam-cl)">`;
    s += `<path class="area b" d="M${(L[0] + rho * Math.cos(-half)).toFixed(1)},${(L[1] + rho * Math.sin(-half)).toFixed(1)} L${(L[0] + far * Math.cos(-half)).toFixed(1)},${(L[1] + far * Math.sin(-half)).toFixed(1)} L${(L[0] + far * Math.cos(half)).toFixed(1)},${(L[1] + far * Math.sin(half)).toFixed(1)} L${(L[0] + rho * Math.cos(half)).toFixed(1)},${(L[1] + rho * Math.sin(half)).toFixed(1)} A${rho},${rho} 0 0 0 ${(L[0] + rho * Math.cos(-half)).toFixed(1)},${(L[1] + rho * Math.sin(-half)).toFixed(1)}Z" opacity="0.8"/>`;
    s += `<circle cx="${L[0]}" cy="${L[1]}" r="${rho.toFixed(1)}" fill="none" stroke="var(--blue)" stroke-width="1.6" stroke-dasharray="5 4"/>`;
    s += `<circle cx="${(J[0] + D).toFixed(1)}" cy="${J[1]}" r="${rad.toFixed(1)}" class="area" opacity="0.7"/>`;
    s += `<circle cx="${(J[0] + D).toFixed(1)}" cy="${J[1]}" r="${rad.toFixed(1)}" fill="none" stroke="var(--red)" stroke-width="2"/>`;
    s += '</g>';
    s += `<line class="ax" stroke-dasharray="3 3" x1="${L[0]}" x2="${J[0]}" y1="${L[1]}" y2="${J[1]}"/>`;
    s += `<rect class="body" x="${L[0] - 12}" y="${L[1] - 8}" width="24" height="16" rx="3"/>` + svgTxt(L[0], L[1] + 30, 'link antenna', 'el', 'middle');
    s += `<circle class="dot" cx="${J[0]}" cy="${J[1]}" r="6"/>` + svgTxt(J[0], J[1] - 12, 'jammer', 'el r', 'middle');
    s += svgTxt(20, 24, 'accent: uplink jammed inside the circle', 'el r', 'start');
    s += svgTxt(20, 42, 'support: downlink jammed inside the wedge', 'el b', 'start');
    s += svgTxt(20, 306, 'dashed circle: downlink survives even with the jammer in the beam', 'el m', 'start');
    $('c14-jam').innerHTML = s;
    const km = 20;
    const scale = km / rlj;
    $('c14-jam-log').textContent = `With the jammer ${km} km from the link antenna and k = ${fmt(k, 1)}: the uplink is jammed within ${fmt(rad * scale, 1)} km of a point ${fmt(D * scale, 1)} km beyond the jammer; the downlink survives anywhere within ${fmt(rho * scale, 1)} km of the ground station and, outside that, everywhere except a ${bw}° wedge toward the jammer.`;
  };
  kIn.addEventListener('input', draw);
  bwIn.addEventListener('input', draw);
  draw();
}

/* Figure 6: transmitted bandwidth against processing gain */
{
  const f = frame({ id: 'c14-bw-fig', x: 80, y: 16, w: 550, h: 240, xr: [0, 50], yr: [1e4, 1e12], ly: true, xt: [0, 10, 20, 30, 40, 50], yt: [1e4, 1e6, 1e8, 1e10, 1e12],
    fy: (v) => ({ 1e4: '10 kHz', 1e6: '1 MHz', 1e8: '100 MHz', 1e10: '10 GHz', 1e12: '1 THz' })[v], xl: 'processing gain (dB)', yl: 'transmitted bandwidth', yo: 64 });
  let s = f.svg;
  s += `<line class="ge r d" x1="80" x2="630" y1="${f.sy(1e9).toFixed(1)}" y2="${f.sy(1e9).toFixed(1)}"/>` + svgTxt(84, f.sy(1e9) - 6, 'practical limit ≈ 1 GHz', 'el r', 'start');
  [[1e4, '10 kHz'], [1e5, '100 kHz'], [1e6, '1 MHz'], [1e7, '10 MHz']].forEach(([rate, name]) => {
    s += line(f, samples((pg) => rate * 10 ** (pg / 10), 0, 50, 60), rate === 1e7 ? 'b' : '');
    const pgLabel = Math.min(48, 10 * Math.log10(1e12 / rate) - 2);
    s += svgTxt((f.sx(pgLabel) - 6).toFixed(1), (f.sy(rate * 10 ** (pgLabel / 10)) - 6).toFixed(1), `data rate ${name}`, rate === 1e7 ? 'el b' : 'el', 'end');
  });
  s += `<circle class="dot" cx="${f.sx(40)}" cy="${f.sy(1e9).toFixed(1)}" r="5"/>` + svgTxt(f.sx(40) + 8, f.sy(1e9) + 18, '40 dB at 100 kHz', 'el r', 'start');
  s += `<circle class="dot b" cx="${f.sx(20)}" cy="${f.sy(1e9).toFixed(1)}" r="5"/>` + svgTxt(f.sx(20) + 8, f.sy(1e9) + 18, '20 dB at 10 MHz', 'el b', 'start');
  $('c14-bw-fig').innerHTML = s;
}

/* Figure 7: link budget waterfall (signal level in dBm) */
{
  const el = { f: $('c14-f'), r: $('c14-r'), p: $('c14-p'), gt: $('c14-gt'), gr: $('c14-gr'), b: $('c14-b'), rain: $('c14-rain') };
  const presets = { ex: [15, 30, 15, 12, 25, 5, 15], dry: [15, 30, 15, 12, 25, 5, 0], far: [15, 60, 15, 12, 25, 5, 30] };
  const txLoss = 1;
  const nf = 6;
  const misc = 3;
  const req = 10;
  const draw = () => {
    const fGHz = Number(el.f.value);
    const rKm = Number(el.r.value);
    $('c14-f-out').value = `${fmt(fGHz, 1)} GHz`;
    $('c14-r-out').value = `${fmt(rKm)} km`;
    const vals = ['p', 'gt', 'gr', 'b', 'rain'].map((k) => readNumber(el[k]));
    if (!vals.every(Number.isFinite) || vals[0] <= 0 || vals[3] <= 0) {
      $('c14-budget-fig').innerHTML = '';
      $('c14-budget-log').textContent = 'Enter a positive transmitter power and bandwidth, and numeric gains and rain loss.';
      return;
    }
    const [pW, gt, gr, bMHz, rain] = vals;
    const lam = 0.3 / fGHz;
    const fsl = 20 * Math.log10(4 * Math.PI * rKm * 1000 / lam);
    const ptx = 10 * Math.log10(pW * 1000);
    const steps = [
      ['transmitter', ptx, 'start'], ['tx losses', -txLoss], ['air antenna', gt], ['free space', -fsl], ['ground antenna', gr], ['rain', -rain], ['misc. losses', -misc],
    ];
    const noise = -174 + 10 * Math.log10(bMHz * 1e6) + nf;
    let level = 0;
    const lv = [];
    for (const [name, v, kind] of steps) {
      const from = kind === 'start' ? 0 : level;
      level = kind === 'start' ? v : level + v;
      lv.push([name, from, level, v]);
    }
    const received = level;
    const sn = received - noise;
    const fade = sn - req;
    const f = frame({ id: 'c14-budget-fig', x: 70, y: 16, w: 560, h: 260, xr: [0, 8], yr: [-140, 80], xt: [], yt: [-120, -80, -40, 0, 40, 80], xl: '', yl: 'signal level (dBm)', yo: 46 });
    let s = f.svg;
    const bw = 50;
    lv.forEach(([name, from, to, v], i) => {
      const x = f.sx(i + 0.5) - bw / 2;
      const y1 = f.sy(Math.max(from, to));
      const y2 = f.sy(Math.min(from, to));
      const tone = i === 0 ? 'g' : v >= 0 ? 'b' : 'r';
      s += `<rect class="bar ${tone}" x="${x.toFixed(1)}" y="${y1.toFixed(1)}" width="${bw}" height="${Math.max(1.5, y2 - y1).toFixed(1)}" rx="2"/>`;
      if (i < lv.length - 1) s += `<line class="ax" x1="${(x + bw).toFixed(1)}" x2="${(f.sx(i + 1.5) - bw / 2).toFixed(1)}" y1="${f.sy(to).toFixed(1)}" y2="${f.sy(to).toFixed(1)}"/>`;
      s += svgTxt(f.sx(i + 0.5).toFixed(1), 292, name, 'tk');
      s += svgTxt(f.sx(i + 0.5).toFixed(1), (Math.min(y1, y2) - 6).toFixed(1), `${v >= 0 && i ? '+' : ''}${fmt(v, 1)}`, 'el', 'middle');
    });
    const xr = f.sx(7.5);
    s += `<rect class="bar k" x="${xr - bw / 2}" y="${f.sy(received).toFixed(1)}" width="${bw}" height="4"/>` + svgTxt(xr, 292, 'received', 'tk');
    s += svgTxt(xr, f.sy(received) - 8, `${fmt(received, 1)} dBm`, 'el', 'middle');
    s += `<line class="ln m d" x1="70" x2="630" y1="${f.sy(noise).toFixed(1)}" y2="${f.sy(noise).toFixed(1)}"/>` + svgTxt(76, f.sy(noise) + 16, `noise floor kTBF ${fmt(noise, 1)} dBm`, 'el m', 'start');
    s += `<line class="ge r d" x1="70" x2="630" y1="${f.sy(noise + req).toFixed(1)}" y2="${f.sy(noise + req).toFixed(1)}"/>` + svgTxt(76, f.sy(noise + req) - 6, `required (S/N ${req} dB)`, 'el r', 'start');
    if (Math.abs(fade) > 0.5) s += `<line class="vec ${fade >= 0 ? 'b' : ''}" x1="${xr + bw / 2 + 8}" x2="${xr + bw / 2 + 8}" y1="${f.sy(received).toFixed(1)}" y2="${f.sy(noise + req).toFixed(1)}"/>`;
    s += svgTxt(xr + bw / 2 + 2, Math.min(f.sy(received), f.sy(noise + req)) - 22, `fade margin ${fmt(fade, 1)} dB`, fade >= 10 ? 'el b' : 'el r', 'end');
    $('c14-budget-fig').innerHTML = s;
    $('c14-budget-log').textContent = `ERP ${fmt(ptx - txLoss + gt, 1)} dBm; free-space loss ${fmt(fsl, 1)} dB at ${fmt(fGHz, 1)} GHz over ${fmt(rKm)} km; available S/N ${fmt(sn, 1)} dB, fade margin ${fmt(fade, 1)} dB. `
      + (fade < 0 ? 'The link does not close.' : fade < 10 ? 'It closes, but below the 10 dB good practice calls for.' : 'Comfortable.')
      + ' (The book rounds the free-space loss for Example 14.5 to 146 dB and gets 14.8 dB S/N and 4.8 dB margin.)';
  };
  for (const k of ['f', 'r']) el[k].addEventListener('input', draw);
  for (const k of ['p', 'gt', 'gr', 'b', 'rain']) el[k].addEventListener('input', draw);
  for (const b of document.querySelectorAll('[data-b]')) {
    b.addEventListener('click', () => {
      [el.f.value, el.r.value, el.p.value, el.gt.value, el.gr.value, el.b.value, el.rain.value] = presets[b.dataset.b];
      draw();
    });
  }
  draw();
}
