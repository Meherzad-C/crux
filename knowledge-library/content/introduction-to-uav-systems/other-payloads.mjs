import { $, arrow, arrowDefs, drawDiagram, fmt, pressGroup, samples, svgTxt } from '../figures.js';

/* Figure 1: pulse timing and Doppler clutter reference */
{
  const id = 'c12-radar';
  let s = arrowDefs(id);
  // Top: pulse and echo along a time axis
  s += svgTxt(20, 26, 'range from round-trip time', 'gl', 'start');
  s += '<line class="axis" x1="40" x2="640" y1="100" y2="100"/>';
  const burst = (x, tone) => samples((t) => t, 0, 1, 40).map(([t], i) => `${i ? 'L' : 'M'}${(x + t * 40).toFixed(1)},${(100 - 26 * Math.sin(t * Math.PI * 8) * Math.sin(t * Math.PI)).toFixed(1)}`).join('') + `" class="ln ${tone}`;
  s += `<path d="${burst(80, '')}"/>`;
  s += `<path d="${burst(420, 'r')}"/>`;
  s += svgTxt(100, 132, 'pulse sent', 'el') + svgTxt(440, 132, 'echo received', 'el r');
  s += arrow(id, 120, 56, 420, 56) + arrow(id, 420, 56, 120, 56);
  s += svgTxt(270, 48, 'Δt', 'nl') + svgTxt(520, 64, 'R = c·Δt / 2', 'nl r', 'start');
  // Bottom: Doppler spectrum
  s += svgTxt(20, 162, 'velocity from Doppler shift (spectrum of returns)', 'gl', 'start');
  const base = 280;
  s += `<line class="axis" x1="40" x2="640" y1="${base}" y2="${base}"/>`;
  const clutter = (x) => 80 * Math.exp(-(((x - 300) / 34) ** 2));
  const mover = (x) => 44 * Math.exp(-(((x - 480) / 12) ** 2));
  s += `<path class="area g" d="M40,${base} ${samples((x) => x, 40, 640, 200).map(([x]) => `L${x.toFixed(1)},${(base - clutter(x)).toFixed(1)}`).join('')} L640,${base}Z"/>`;
  s += `<path class="ln" d="M40,${base - clutter(40)} ${samples((x) => x, 40, 640, 200).map(([x]) => `L${x.toFixed(1)},${(base - clutter(x) - mover(x)).toFixed(1)}`).join('')}"/>`;
  s += `<line class="ax" stroke-dasharray="3 3" x1="120" x2="120" y1="${base - 100}" y2="${base}"/>` + svgTxt(120, base + 16, 'transmitted f', 'tk');
  s += `<line class="ln m d" x1="300" x2="300" y1="${base - 100}" y2="${base}"/>` + svgTxt(300, base + 16, '“zero velocity” reference', 'tk');
  s += arrow(id, 124, base - 92, 296, base - 92) + svgTxt(210, base - 100, 'own motion shifts clutter', 'el m');
  s += svgTxt(480, base - 52, 'moving vehicle', 'el r') + arrow(id, 304, base - 62, 470, base - 62, 'r');
  $(id).innerHTML = s;
}

/* Figure 2: beam footprints at 5 km */
{
  const rows = [
    ['10 GHz radar, 30 cm antenna', 0.03 / 0.3, 'r'],
    ['35 GHz radar, 30 cm antenna', 0.00857 / 0.3, 'r'],
    ['95 GHz radar, 30 cm (λ/D = 1/94)', 0.0032 / 0.3, 'r'],
    ['thermal imager, 10 µm, 10 cm lens', 10e-6 / 0.1, 'b'],
    ['visible camera, 0.5 µm, 5 cm lens', 0.5e-6 / 0.05, 'b'],
  ];
  const x0 = 270;
  const w = 380;
  const sx = (m) => x0 + (Math.log10(m) + 2) / 5 * w;
  let s = '';
  for (const t of [0.01, 0.1, 1, 10, 100, 1000]) {
    const x = sx(t).toFixed(1);
    s += `<line class="grid" x1="${x}" x2="${x}" y1="16" y2="200"/>${svgTxt(x, 218, t < 1 ? `${fmt(t * 100)} cm` : `${fmt(t)} m`, 'tk')}`;
  }
  rows.forEach(([name, ratio, tone], i) => {
    const y = 24 + i * 36;
    const foot = ratio * 5000;
    s += svgTxt(x0 - 10, y + 13, name, 'el', 'end');
    s += `<rect class="bar ${tone}" x="${x0}" y="${y}" width="${Math.max(2, sx(foot) - x0).toFixed(1)}" height="18" rx="3"/>`;
    const label = foot >= 1 ? `${fmt(foot)} m (${fmt(ratio * 1000, ratio > 0.001 ? 1 : 3)} mrad)` : `${fmt(foot * 100, 0)} cm (${fmt(ratio * 1e6)} µrad)`;
    const right = sx(foot) + 8 + label.length * 6.4 < 676;
    s += svgTxt((right ? sx(foot) + 8 : sx(foot) - 8).toFixed(1), y + 14, label, right ? `el ${tone}` : 'el', right ? 'start' : 'end');
  });
  s += svgTxt(x0, 244, 'footprint width at 5 km range (log scale)', 'el m', 'start');
  $('c12-beam').innerHTML = s;
}

/* Figure 3: synthetic aperture geometry (top view) */
{
  const id = 'c12-sar-fig';
  let s = arrowDefs(id);
  s += '<rect class="area" x="40" y="172" width="600" height="64" opacity="0.7"/>' + svgTxt(630, 228, 'imaged strip (swath)', 'el', 'end');
  s += '<line class="ax" stroke-dasharray="5 4" x1="30" x2="650" y1="60" y2="60"/>' + svgTxt(36, 48, 'flight path', 'el m', 'start');
  const tgt = [330, 204];
  const xs = [150, 330, 510];
  for (const x of xs) {
    s += `<path class="area g" d="M${x},62 L${x - 110},236 L${x + 110},236Z" opacity="0.45"/>`;
    s += `<path class="body" d="M${x - 14},60 L${x + 14},56 L${x + 18},60 L${x + 14},64Z"/>`;
  }
  s += `<path class="body h" d="M${tgt[0] - 9},${tgt[1] + 6} L${tgt[0]},${tgt[1] - 8} L${tgt[0] + 9},${tgt[1] + 6}Z"/>` + svgTxt(tgt[0] + 14, tgt[1] + 4, 'target', 'el r', 'start');
  for (const x of xs) s += `<line class="ln m" x1="${x}" y1="64" x2="${tgt[0]}" y2="${tgt[1] - 8}"/>`;
  s += arrow(id, 150, 26, 510, 26, 'r') + arrow(id, 510, 26, 150, 26, 'r') + svgTxt(330, 18, 'synthetic aperture L: distance flown while the target stays in the beam', 'el r');
  s += svgTxt(150, 96, 'real beam is wide', 'el m', 'end');
  $(id).innerHTML = s;
}

/* Figure 4: electronic warfare branches */
drawDiagram('c12-ew-fig', {
  w: 680, h: 250,
  nodes: [
    { id: 'ew', x: 340, y: 34, h: 34, label: 'Electronic warfare' },
    { id: 'esm', x: 112, y: 116, h: 40, label: 'ESM: listen,\nlocate, analyse' },
    { id: 'ecm', x: 340, y: 116, h: 40, label: 'ECM: deny the\nenemy’s spectrum', hl: 1 },
    { id: 'eccm', x: 568, y: 116, h: 40, label: 'ECCM: protect\nfriendly links' },
  ],
  edges: [
    { from: 'ew', fs: 'b', to: 'esm', ts: 't' },
    { from: 'ew', fs: 'b', to: 'ecm', ts: 't' },
    { from: 'ew', fs: 'b', to: 'eccm', ts: 't' },
  ],
  notes: [
    { x: 112, y: 166, text: 'SIGINT: ELINT (radar),', c: 'm' }, { x: 112, y: 182, text: 'COMINT (communications)', c: 'm' }, { x: 112, y: 206, text: 'UAV payload: radio', c: 'm' }, { x: 112, y: 222, text: 'direction finder', c: 'm' },
    { x: 340, y: 166, text: 'jamming: spot (one frequency)', c: 'r' }, { x: 340, y: 182, text: 'or barrage (whole band)', c: 'r' }, { x: 340, y: 206, text: 'deceiving homing missiles', c: 'm' },
    { x: 568, y: 166, text: 'anti-jam data links', c: 'm' }, { x: 568, y: 182, text: 'and payloads', c: 'm' }, { x: 568, y: 206, text: 'jam-resistant GPS', c: 'm' },
  ],
});

/* Figure 5: pseudo-satellite coverage and power */
{
  const Re = 6371;
  const GEO = 36000;
  const alt = $('c12-alt');
  const el = $('c12-el');
  const buttons = [...document.querySelectorAll('[data-a]')];
  const cover = (h, epsDeg) => {
    const e = epsDeg * Math.PI / 180;
    const lam = Math.acos(Re * Math.cos(e) / (Re + h)) - e;
    return { r: Re * lam, area: 2 * Math.PI * Re * Re * (1 - Math.cos(lam)) };
  };
  const draw = () => {
    const h = Number(alt.value);
    const eps = Number(el.value);
    $('c12-alt-out').value = `${fmt(h)} km`;
    $('c12-el-out').value = `${eps}°`;
    pressGroup(buttons, String(h), 'a');
    const rows = [['this platform', h, 'r'], ['LEO 160 km', 160, ''], ['LEO 2,000 km', 2000, ''], ['GEO 36,000 km', GEO, 'b']];
    let s = '';
    const x0 = 160;
    const w = 470;
    const covX = (km) => x0 + (Math.log10(km) - 1) / 4 * w;
    const powX = (ratio) => x0 + (Math.log10(ratio) + 8) / 8 * w;
    s += svgTxt(20, 22, 'coverage radius on the ground (km, log)', 'gl', 'start');
    rows.forEach(([name, hh, tone], i) => {
      const y = 32 + i * 26;
      const c = cover(hh, eps).r;
      s += svgTxt(x0 - 10, y + 13, name, tone ? `el ${tone}` : 'el', 'end');
      s += `<rect class="bar ${tone || 'g'}" x="${x0}" y="${y}" width="${Math.max(2, covX(c) - x0).toFixed(1)}" height="16" rx="3"/>${svgTxt((covX(c) + 6).toFixed(1), y + 13, `${fmt(c)} km`, 'el', 'start')}`;
    });
    s += svgTxt(20, 162, 'one-way transmitter power for the same signal, relative to GEO (log)', 'gl', 'start');
    rows.forEach(([name, hh, tone], i) => {
      const y = 172 + i * 26;
      const ratio = (hh / GEO) ** 2;
      s += svgTxt(x0 - 10, y + 13, name, tone ? `el ${tone}` : 'el', 'end');
      s += `<rect class="bar ${tone || 'g'}" x="${x0}" y="${y}" width="${Math.max(2, powX(ratio) - x0).toFixed(1)}" height="16" rx="3"/>`;
      s += svgTxt((powX(ratio) + 6).toFixed(1), y + 13, ratio === 1 ? '1' : `1/${fmt(1 / ratio)}`, 'el', 'start');
    });
    $('c12-pseudo-fig').innerHTML = s;
    const c = cover(h, eps);
    $('c12-cov').textContent = `${fmt(c.r)} km`;
    $('c12-area').textContent = `${fmt(c.area)} km²`;
    $('c12-pow').textContent = `1/${fmt((GEO / h) ** 2)}`;
    $('c12-pseudo-log').textContent = `From ${fmt(h)} km the platform needs ${h < 160 ? `1/${fmt((160 / h) ** 2)}` : `${fmt((h / 160) ** 2, 1)}×`} of the power of a 160 km LEO satellite and ${h < 2000 ? `1/${fmt((2000 / h) ** 2)}` : '1×'} of that of a 2,000 km one`
      + `, but serves users within ${fmt(c.r)} km at ${eps}° elevation or more (${fmt(c.area / cover(GEO, eps).area * 100, 2)}% of a GEO satellite’s footprint at the same elevation).`;
  };
  alt.addEventListener('input', draw);
  el.addEventListener('input', draw);
  for (const b of buttons) b.addEventListener('click', () => { alt.value = b.dataset.a; draw(); });
  draw();
}
