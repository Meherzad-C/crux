import { $, arrow, arrowDefs, drawDiagram, fmt, samples, svgTxt } from '../figures.js';

/* Figure 1: elements of a UAS data link */
drawDiagram('c13-elements', {
  w: 680, h: 300,
  nodes: [
    { id: 'gcs', x: 70, y: 206, h: 60, label: 'Ground\ncontrol\nstation' },
    { id: 'gdt', x: 232, y: 206, h: 48, label: 'Ground data\nterminal + antenna' },
    { id: 'sat', x: 420, y: 50, h: 40, kind: 'ext', label: 'Satellite or relay' },
    { id: 'uav', x: 600, y: 206, h: 48, label: 'UAV: air data\nterminal (ADT)', hl: 1 },
  ],
  edges: [
    { from: 'gcs', fs: 'r', to: 'gdt', ts: 'l' },
    { from: 'gdt', fs: 'r', fo: -12, to: 'uav', ts: 'l', tO: -12, label: 'uplink: commands, a few kbps' },
    { from: 'uav', fs: 'l', fo: 12, to: 'gdt', ts: 'r', tO: 12, label: 'downlink: status kbps + sensor 0.3–10 Mbps', ls: 'b', r: 1 },
    { from: 'gdt', fs: 't', to: 'sat', ts: 'l', label: 'alternate path', seg: 0, ls: 'l' },
    { from: 'sat', fs: 'r', to: 'uav', ts: 't' },
  ],
  notes: [{ x: 416, y: 284, text: 'the ground antenna can also measure range and azimuth to the UAV', c: 'm' }, { x: 70, y: 256, text: 'wire, fibre, RF', c: 'm' }],
});

/* Figure 2: AJ margin in dB against jammer-power factor */
{
  const x0 = 120;
  const w = 520;
  const sx = (f) => x0 + Math.log10(f) / 4.4 * w;
  let s = '';
  for (const t of [1, 10, 100, 1000, 10000]) {
    const x = sx(t).toFixed(1);
    s += `<line class="grid" x1="${x}" x2="${x}" y1="14" y2="180"/>${svgTxt(x, 198, `×${fmt(t)}`, 'tk')}`;
  }
  [10, 20, 30, 40].forEach((db, i) => {
    const y = 22 + i * 40;
    const f = 10 ** (db / 10);
    s += svgTxt(x0 - 10, y + 17, `${db} dB`, 'nl', 'end');
    s += `<rect class="bar ${db === 30 ? 'r' : db === 20 || db === 40 ? 'b' : 'g'}" x="${x0}" y="${y}" width="${(sx(f) - x0).toFixed(1)}" height="24" rx="3"/>`;
    s += svgTxt((sx(f) + 8).toFixed(1), y + 17, `${fmt(f)}×`, 'el', 'start');
  });
  s += svgTxt(x0, 222, 'factor by which a jammer must cut the signal-to-noise ratio (log scale)', 'el m', 'start');
  $('c13-db').innerHTML = s;
}

/* Figure 3: human-in-the-loop delay budget */
{
  const el = { up: $('c13-up'), fps: $('c13-fps'), sat: $('c13-sat'), proc: $('c13-proc') };
  const presets = { book: [1, 1, 0, 0.1], tv: [50, 30, 0, 0.05], sat: [10, 15, 1, 0.3] };
  const op = 0.3;
  const geoHop = 0.24;
  const draw = () => {
    const up = Number(el.up.value);
    const fps = Number(el.fps.value);
    const sat = Number(el.sat.value);
    const proc = Number(el.proc.value);
    $('c13-up-out').value = `${fmt(up, 1)} /s`;
    $('c13-fps-out').value = `${fmt(fps, 1)} fps`;
    $('c13-proc-out').value = `${fmt(proc, 2)} s`;
    const parts = (k) => [
      ['wait for uplink slot', k / up, 'b'],
      ['satellite propagation', 2 * sat * geoHop, 'r'],
      ['wait for next frame', k / fps, 'b'],
      ['processing', proc, 'g'],
      ['operator reaction', op, ''],
    ];
    const avg = parts(0.5);
    const worst = parts(1);
    const sum = (p) => p.reduce((a, [, v]) => a + v, 0);
    const total = sum(worst);
    const span = Math.max(3.5, Math.ceil(total * 1.15 * 2) / 2);
    const x0 = 130;
    const w = 520;
    const sx = (t) => x0 + t / span * w;
    let s = '';
    for (let t = 0; t <= span + 1e-9; t += span > 6 ? 1 : 0.5) {
      s += `<line class="grid" x1="${sx(t).toFixed(1)}" x2="${sx(t).toFixed(1)}" y1="20" y2="150"/>${svgTxt(sx(t).toFixed(1), 166, `${fmt(t, 1)} s`, 'tk')}`;
    }
    const bands = [[0.5, 'manual landing by camera (illustrative)'], [3, 'compensated sensor pointing, 2–3 s']];
    for (const [t, label] of bands) {
      if (t <= span) s += `<line class="ge r d" x1="${sx(t).toFixed(1)}" x2="${sx(t).toFixed(1)}" y1="14" y2="150"/>${svgTxt((sx(t) + (t > 1 ? -4 : 4)).toFixed(1), 14 + (t > 1 ? 12 : 0), label, 'el r', t > 1 ? 'end' : 'start')}`;
    }
    [['average', avg, 46], ['worst case', worst, 100]].forEach(([name, p, y]) => {
      s += svgTxt(x0 - 10, y + 18, name, 'nl', 'end');
      let t = 0;
      p.forEach(([, v, tone], i) => {
        if (v <= 0) return;
        s += `<rect class="bar ${tone}" x="${sx(t).toFixed(1)}" y="${y}" width="${Math.max(1, sx(t + v) - sx(t) - 1).toFixed(1)}" height="28"${i === 2 ? ' opacity="0.6"' : ''}/>`;
        t += v;
      });
      s += svgTxt((sx(t) + 8).toFixed(1), y + 19, `${fmt(t, 2)} s`, 'nl', 'start');
    });
    const legend = [['b', 'link waits (uplink slot, next frame)'], ['r', 'satellite'], ['g', 'processing'], ['', 'operator']];
    legend.forEach(([tone, t], i) => {
      const x = 20 + [0, 250, 360, 480][i];
      s += `<rect class="bar ${tone}" x="${x}" y="200" width="14" height="12"/>${svgTxt(x + 20, 211, t, 'el', 'start')}`;
    });
    $('c13-loop').innerHTML = s;
    const verdict = total <= 0.5 ? 'short enough to fly an approach by camera'
      : total <= 3 ? 'too slow for manual landing; land automatically or by parachute, and use compensated pointing for the sensor'
        : 'too slow even for compensated pointing; close more loops on board';
    $('c13-loop-log').textContent = `Average ${fmt(sum(avg), 2)} s, worst ${fmt(total, 2)} s: ${verdict}.${sat ? ` The ${fmt(2 * sat * geoHop, 2)} s of satellite propagation would remain even with unlimited bandwidth.` : ''}`;
  };
  for (const k of ['up', 'fps', 'proc']) el[k].addEventListener('input', draw);
  el.sat.addEventListener('change', draw);
  for (const b of document.querySelectorAll('[data-d]')) {
    b.addEventListener('click', () => { [el.up.value, el.fps.value, el.sat.value, el.proc.value] = presets[b.dataset.d]; draw(); });
  }
  draw();
}

/* Figure 4: four antenna families */
{
  const id = 'c13-ant-fig';
  let s = arrowDefs(id);
  const label = (cx, name, gain, use) => svgTxt(cx, 214, name, 'nl') + svgTxt(cx, 232, gain, 'el r') + svgTxt(cx, 250, use, 'el m');
  // Omni
  s += '<line class="vec k" x1="85" y1="60" x2="85" y2="170" stroke-width="3"/>';
  for (const sgn of [-1, 1]) {
    const pts = samples((t) => t, 0, Math.PI, 60).map(([t]) => `${(85 + sgn * 64 * Math.sin(t) ** 2).toFixed(1)},${(115 - 64 * Math.sin(t) * Math.cos(t)).toFixed(1)}`);
    s += `<path class="ln b" d="M${pts.join('L')}"/>`;
  }
  s += label(85, 'Omnidirectional', '~2–3 dBi', 'small UAVs, handhelds');
  // Yagi
  const yb = 115;
  s += `<line class="vec k" x1="200" y1="${yb}" x2="300" y2="${yb}"/>`;
  s += `<line class="vec k" x1="206" y1="${yb - 34}" x2="206" y2="${yb + 34}"/>`;
  s += `<line class="vec r" x1="222" y1="${yb - 30}" x2="222" y2="${yb + 30}"/>`;
  for (let x = 240; x <= 296; x += 14) s += `<line class="vec k" x1="${x}" y1="${yb - 24}" x2="${x}" y2="${yb + 24}"/>`;
  s += `<path class="ln b" d="M300,${yb} Q336,${yb - 26} 344,${yb} Q336,${yb + 26} 300,${yb}"/>`;
  s += svgTxt(206, yb - 42, 'reflector', 'tk') + svgTxt(222, yb + 46, 'driven', 'tk') + svgTxt(270, yb - 32, 'directors', 'tk');
  s += label(255, 'Yagi-Uda array', 'up to ~20 dB', 'ground stations');
  // Dish
  const fx = 470;
  const pts = samples((y) => y, -70, 70, 40).map(([y]) => `${(420 + y * y / 200).toFixed(1)},${(115 + y).toFixed(1)}`);
  s += `<path class="vec k" d="M${pts.join('L')}" stroke-width="3"/>`;
  s += `<circle class="dot" cx="${fx}" cy="115" r="5"/>`;
  for (const y of [-50, -20, 20, 50]) {
    const xr = 420 + y * y / 200;
    s += `<line class="ax" x1="${fx}" y1="115" x2="${xr.toFixed(1)}" y2="${115 + y}"/>`;
    s += arrow(id, xr, 115 + y, 520, 115 + y, 'b');
  }
  s += svgTxt(fx + 4, 104, 'feed', 'tk', 'start');
  s += label(450, 'Parabolic dish', '30–40 dB', 'satellite links');
  // Lens
  const lc = [610, 115];
  s += `<circle class="body g" cx="${lc[0]}" cy="${lc[1]}" r="34"/>`;
  s += `<circle class="dot" cx="${lc[0] - 40}" cy="${lc[1]}" r="5"/>`;
  for (const y of [-24, -8, 8, 24]) {
    s += `<line class="ax" x1="${lc[0] - 40}" y1="${lc[1]}" x2="${lc[0] - 20}" y2="${lc[1] + y * 0.7}"/>`;
    s += arrow(id, lc[0] + 30, lc[1] + y, 670, lc[1] + y, 'b');
  }
  s += label(610, 'Lens (Luneburg)', '> 10 GHz', 'on the air vehicle');
  $(id).innerHTML = s;
}
