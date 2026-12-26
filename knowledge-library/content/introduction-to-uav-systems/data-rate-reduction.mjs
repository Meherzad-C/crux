import { $, drawDiagram, fmt, frame, line, samples, svgTxt } from '../figures.js';

/* Figure 1: the reduction chain */
drawDiagram('c15-chain', {
  w: 680, h: 250,
  nodes: [
    { id: 's', x: 80, y: 110, h: 60, label: 'Sensor\n640 × 480, 8 bit,\n30 fps' },
    { id: 'c', x: 250, y: 110, h: 60, label: 'Compression:\ndifference,\ntransform' },
    { id: 't', x: 432, y: 110, h: 60, label: 'Truncation:\nframe rate, FOV,\nresolution', hl: 1 },
    { id: 'l', x: 602, y: 110, h: 60, label: 'Data link\n10 or 1 Mbps' },
    { id: 'g', x: 602, y: 214, h: 44, kind: 'ext', label: 'Reconstruct\nfor operator' },
  ],
  edges: [
    { from: 's', fs: 'r', to: 'c', ts: 'l' },
    { from: 'c', fs: 'r', to: 't', ts: 'l' },
    { from: 't', fs: 'r', to: 'l', ts: 'l' },
    { from: 'l', fs: 'b', to: 'g', ts: 't' },
  ],
  notes: [
    { x: 165, y: 60, text: '≈ 74 Mbps', c: 'm' },
    { x: 340, y: 60, text: 'fewer bits per pixel', c: 'm' },
    { x: 520, y: 60, text: 'fewer pixels per s', r: 1 },
    { x: 250, y: 168, text: 'keeps (almost) all information', c: 'm' },
    { x: 432, y: 168, text: 'discards information', r: 1 },
  ],
});

/* Figure 2: difference coding on one scan line */
{
  const n = 64;
  const orig = [];
  for (let i = 0; i < n; i += 1) {
    let v;
    if (i < 22) v = 10 + i * 0.5;
    else if (i < 24) v = 21 + (i - 21) * 2;
    else if (i < 26) v = 58;
    else v = 56 - (i - 26) * 0.35 + 3 * Math.sin(i * 1.7);
    orig.push(Math.max(0, Math.min(63, v)));
  }
  const rep = (d) => {
    const a = Math.abs(d);
    const m = a <= 2 ? 0 : a <= 8 ? 5 : a <= 16 ? 12 : 24;
    return Math.sign(d) * m;
  };
  const rec = [];
  let prev = orig[0];
  rec.push(prev);
  for (let i = 1; i < n; i += 1) {
    prev = Math.max(0, Math.min(63, prev + rep(orig[i] - prev)));
    rec.push(prev);
  }
  const f = frame({ id: 'c15-diff', x: 60, y: 16, w: 580, h: 210, xr: [0, n - 1], yr: [0, 63], xt: [0, 16, 32, 48, 63], yt: [0, 16, 32, 48, 63], xl: 'pixel along the scan line', yl: 'gray level (6-bit)', yo: 40 });
  let s = f.svg;
  s += line(f, orig.map((v, i) => [i, v]), 'm');
  s += line(f, rec.map((v, i) => [i, v]), 'r');
  s += svgTxt(f.sx(8), f.sy(14) - 10, 'smooth shading survives', 'el', 'middle');
  s += svgTxt(f.sx(25) + 8, f.sy(40), 'edge climbs in steps', 'el r', 'start');
  s += svgTxt(f.sx(50), f.sy(56) - 18, 'texture smoothed', 'el r', 'middle');
  s += `<line class="ln m" x1="80" x2="104" y1="290" y2="290"/>${svgTxt(110, 294, 'original', 'el', 'start')}`;
  s += `<line class="ln r" x1="220" x2="244" y1="290" y2="290"/>${svgTxt(250, 294, 'reconstructed from 3-bit difference codes', 'el', 'start')}`;
  $('c15-diff').innerHTML = s;
}

/* Figure 3: operator tolerance of compression (schematic) */
{
  const f = frame({ id: 'c15-ops-fig', x: 70, y: 16, w: 560, h: 220, xr: [0, 6], yr: [0, 30], xt: [0, 0.4, 1, 1.5, 2, 3, 4, 5, 6], yt: [0, 10, 20, 30],
    fx: (v) => fmt(v, v % 1 ? 1 : 0), xl: 'bits per pixel after compression', yl: 'TV lines needed across target', yo: 42 });
  let s = f.svg;
  const arrDet = (b) => 6;
  const sglDet = (b) => (b >= 1.5 ? 8 : 8 + (1.5 - b) ** 1.6 * 14);
  const arrRec = (b) => (b >= 0.8 ? 14 : 14 + (0.8 - b) * 25);
  s += line(f, samples(arrDet, 0.4, 6, 40), 'b');
  s += line(f, samples(sglDet, 0.4, 6, 120), 'r');
  s += line(f, samples(arrRec, 0.4, 6, 80), 'd');
  for (const t of [0.4, 0.8, 1.5]) s += `<line class="ax" stroke-dasharray="3 3" x1="${f.sx(t).toFixed(1)}" x2="${f.sx(t).toFixed(1)}" y1="16" y2="236"/>`;
  s += svgTxt(f.sx(5.9), f.sy(6) + 16, 'detection, arrays of targets', 'el b', 'end');
  s += svgTxt(f.sx(5.9), f.sy(8) - 8, 'detection, single target', 'el r', 'end');
  s += svgTxt(f.sx(5.9), f.sy(14) - 8, 'recognition, arrays', 'el', 'end');
  s += svgTxt(f.sx(0.42), f.sy(27), 'worse ←', 'el m', 'start');
  s += svgTxt(350, 302, 'schematic of the reported thresholds, not measured curves', 'el m');
  $('c15-ops-fig').innerHTML = s;
}

/* Figure 4: frame rate and control mode (schematic) */
{
  const f = frame({ id: 'c15-modes', x: 70, y: 16, w: 560, h: 220, xr: [0, 8], yr: [0, 180], xt: [0.12, 1, 1.88, 3.75, 6, 8], yt: [0, 60, 120, 180],
    fx: (v) => fmt(v, v % 1 ? 2 : 0), xl: 'frame rate (fps)', yl: 'time to complete a fine slew (s)', yo: 42 });
  let s = f.svg;
  const cont = (r) => Math.min(180, 18 + 70 / r ** 1.4 - 2);
  const bang = (r) => Math.min(180, 22 + 30 / r ** 2.2);
  const imc = (r) => 24 + 2 / r;
  s += line(f, samples(cont, 0.12, 8, 200), '');
  s += line(f, samples(bang, 0.12, 8, 200), 'b');
  s += line(f, samples(imc, 0.12, 8, 200), 'r');
  for (const [t, lbl] of [[1.88, 'coarse manual search ≥ 1.88'], [3.75, 'tracking movers ≥ 3.75']]) {
    s += `<line class="ax" stroke-dasharray="3 3" x1="${f.sx(t).toFixed(1)}" x2="${f.sx(t).toFixed(1)}" y1="16" y2="236"/>${svgTxt((f.sx(t) + 4).toFixed(1), 30 + (t > 2 ? 16 : 0), lbl, 'el m', 'start')}`;
  }
  s += svgTxt(f.sx(1.2), f.sy(cont(1.2)) - 6, 'continuous', 'el', 'start');
  s += svgTxt(f.sx(0.55), f.sy(150), 'bang-bang', 'el b', 'end');
  s += svgTxt(f.sx(6), f.sy(imc(6)) - 8, 'image motion compensation', 'el r', 'middle');
  s += svgTxt(350, 302, 'schematic of the reported behaviour, not measured curves', 'el m');
  $('c15-modes').innerHTML = s;
}

/* Figure 5: data-rate budget and mission checklist */
{
  const el = { bpp: $('c15-bpp'), fps: $('c15-fps'), fov: $('c15-fov'), link: $('c15-link'), imc: $('c15-imc') };
  const presets = { raw: ['8', '30', '1', '10', true], pt1: ['0.1', '30', '1', '1', true], track: ['1', '3.75', '0.5', '1', true] };
  const draw = () => {
    const bpp = Number(el.bpp.value);
    const fps = Number(el.fps.value);
    const fov = Number(el.fov.value);
    const cap = Number(el.link.value) * 1e6;
    const imc = el.imc.checked;
    const rate = 640 * 480 * fov * fov * bpp * fps;
    const x0 = 150;
    const w = 480;
    const sx = (b) => x0 + (Math.log10(b) - 4) / 4.5 * w;
    let s = '';
    for (const [b, t] of [[1e4, '10 kbps'], [1e5, '100 kbps'], [1e6, '1 Mbps'], [1e7, '10 Mbps'], [1e8, '100 Mbps']]) {
      s += `<line class="grid" x1="${sx(b).toFixed(1)}" x2="${sx(b).toFixed(1)}" y1="18" y2="70"/>${svgTxt(sx(b).toFixed(1), 86, t, 'tk')}`;
    }
    const fits = rate <= cap;
    s += svgTxt(x0 - 10, 40, 'video rate', 'nl', 'end');
    s += `<rect class="bar ${fits ? 'b' : 'r'}" x="${x0}" y="28" width="${Math.max(2, sx(Math.max(rate, 1e4)) - x0).toFixed(1)}" height="20" rx="3"/>`;
    s += svgTxt((sx(Math.max(rate, 1e4)) + 6).toFixed(1), 43, rate >= 1e6 ? `${fmt(rate / 1e6, 2)} Mbps` : `${fmt(rate / 1e3)} kbps`, 'el', 'start');
    s += `<line class="ge r d" x1="${sx(cap).toFixed(1)}" x2="${sx(cap).toFixed(1)}" y1="14" y2="70"/>${svgTxt(sx(cap).toFixed(1), 12, 'link', 'el r')}`;
    const checks = [
      ['fits the data link', fits, fits ? '' : `needs ${fmt(rate / cap, 1)}× the capacity`],
      ['find single targets (≥ 1.0 bits/pixel)', bpp >= 1, bpp >= 1 && bpp < 1.5 ? 'acceptable; 1.5 is safer' : ''],
      ['find arrays of targets (≥ 0.4 bits/pixel)', bpp >= 0.4, ''],
      ['recognise arrays (≥ 0.8 bits/pixel)', bpp >= 0.8, ''],
      ['automated step/stare search (≥ 0.25 fps)', fps >= 0.25, ''],
      ['precision slew, lock on stationary target', imc ? fps >= 0.12 : fps >= 3.75, imc ? 'with IMC' : 'without IMC, continuous control fails below about 2 fps'],
      ['manual coarse search (≥ 1.88 fps)', fps >= 1.88, ''],
      ['track or lock on a moving target (≥ 3.75 fps)', fps >= 3.75, ''],
    ];
    checks.forEach(([name, ok, note], i) => {
      const col = i < 4 ? 0 : 1;
      const y = 120 + (i % 4) * 42;
      const x = 20 + col * 330;
      s += svgTxt(x, y, ok ? '✓' : '✗', ok ? 'nl b' : 'nl r', 'start') + svgTxt(x + 20, y, name, 'el', 'start');
      if (note) s += svgTxt(x + 20, y + 16, note, 'el m', 'start');
    });
    if (fov < 1) s += svgTxt(20, 284, `field of view cropped to ${fov === 0.5 ? 'half' : 'a quarter'} each way: ${fmt(fov * fov * 100)}% of the ground area per frame`, 'el m', 'start');
    $('c15-calc').innerHTML = s;
    $('c15-calc-log').textContent = `640 × 480 × ${fov === 1 ? '' : `${fov}² × `}${bpp} bits × ${fps} fps = ${rate >= 1e6 ? `${fmt(rate / 1e6, 2)} Mbps` : `${fmt(rate / 1e3)} kbps`}, against a ${fmt(cap / 1e6, 1)} Mbps link: ${fits ? 'it fits' : 'too much - compress harder, lower the frame rate or crop'}.`;
  };
  for (const k of ['bpp', 'fps', 'fov', 'link']) el[k].addEventListener('change', draw);
  el.imc.addEventListener('change', draw);
  for (const b of document.querySelectorAll('[data-v]')) {
    b.addEventListener('click', () => {
      const p = presets[b.dataset.v];
      [el.bpp.value, el.fps.value, el.fov.value, el.link.value] = p;
      el.imc.checked = p[4];
      draw();
    });
  }
  draw();
}
