import { $, arrow, arrowDefs, drawDiagram, drawSeq, fmt, frame, line, samples, svgTxt } from '../figures.js';

/* Figure 1: three classes of lethal unmanned aircraft */
drawDiagram('c11-classes', {
  w: 680, h: 260,
  nodes: [
    { id: 'u', x: 112, y: 64, h: 50, label: 'UCAV\ndesigned for combat' },
    { id: 'a', x: 340, y: 64, h: 50, label: 'Armed utility UAV\nreconnaissance + weapons', hl: 1 },
    { id: 'g', x: 572, y: 64, h: 50, label: 'Single-use guided\nweapon (missile)' },
    { id: 'l', x: 456, y: 196, h: 50, kind: 'ext', label: 'Loitering munitions:\nsearch, then strike' },
  ],
  edges: [
    { from: 'a', fs: 'b', to: 'l', ts: 'l', na: 1 },
    { from: 'g', fs: 'b', to: 'l', ts: 'r', na: 1 },
  ],
  notes: [
    { x: 112, y: 118, text: 'X-45, X-47, XQ-58,', c: 'm' }, { x: 112, y: 134, text: 'nEUROn, Taranis', c: 'm' },
    { x: 340, y: 118, text: 'Predator, Reaper,', c: 'm' }, { x: 340, y: 134, text: 'Bayraktar TB2', c: 'm' },
    { x: 572, y: 118, text: 'cruise missiles; the', c: 'm' }, { x: 572, y: 134, text: 'old aerial torpedoes', c: 'm' },
    { x: 456, y: 244, text: 'Switchblade, Orbiter 1K', c: 'm' },
    { x: 112, y: 196, text: 'designed around', c: 'm' }, { x: 112, y: 212, text: 'its weapons', c: 'm' },
  ],
});

/* Figure 2: pre-launch umbilical conversation */
drawSeq('c11-umbilical', {
  w: 680, h: 330,
  lanes: [{ id: 'op', x: 110, label: 'Operator (GCS)' }, { id: 'st', x: 360, label: 'UAV weapon station' }, { id: 'mi', x: 590, label: 'Missile' }],
  msgs: [
    { f: 'st', t: 'mi', y: 72, label: 'arm, power up' },
    { f: 'mi', t: 'st', y: 102, label: 'built-in-test result' },
    { f: 'st', t: 'mi', y: 132, label: 'laser pulse code' },
    { f: 'st', t: 'mi', y: 162, label: 'flight mode: top attack / flat' },
    { f: 'mi', t: 'op', y: 196, label: 'seeker video (via data link)', r: 1 },
    { f: 'op', t: 'mi', y: 228, label: 'track-box commands', r: 1 },
    { f: 'mi', t: 'op', y: 260, label: 'lock-on confirmed' },
    { f: 'op', t: 'mi', y: 294, label: 'launch: squibs light the motor' },
  ],
});

/* Figure 3: acquisition basket for a legacy weapon */
{
  const id = 'c11-basket';
  let s = arrowDefs(id);
  const gy = 236;
  s += `<line class="axis" x1="20" x2="660" y1="${gy}" y2="${gy}"/>`;
  const uav = [110, 70];
  s += `<path class="body" d="M${uav[0] - 18},${uav[1]} L${uav[0] + 22},${uav[1] - 4} L${uav[0] + 28},${uav[1]} L${uav[0] + 22},${uav[1] + 4}Z"/>`;
  const cone = (ang, half, len) => {
    const a1 = (ang - half) * Math.PI / 180;
    const a2 = (ang + half) * Math.PI / 180;
    return `M${uav[0]},${uav[1]} L${(uav[0] + len * Math.cos(a1)).toFixed(1)},${(uav[1] + len * Math.sin(a1)).toFixed(1)} A${len},${len} 0 0 1 ${(uav[0] + len * Math.cos(a2)).toFixed(1)},${(uav[1] + len * Math.sin(a2)).toFixed(1)}Z`;
  };
  s += `<path class="area g" d="${cone(0, 10, 420)}"/>`;
  s += svgTxt(470, 58, 'seeker cone, weapon level on its rail', 'el m', 'start');
  // Tilted rail: cone axis 32° down
  s += `<path class="area" d="${cone(32, 10, 420)}" opacity="0.85"/>`;
  s += `<path class="ln r d" d="${cone(32, 10, 420)}"/>`;
  // Ground intersection within range
  const hits = [];
  for (const a of [22, 42]) {
    const r = (gy - uav[1]) / Math.sin(a * Math.PI / 180);
    hits.push(Math.min(r, 420) * Math.cos(a * Math.PI / 180) + uav[0]);
  }
  s += `<line class="ln r" x1="${Math.min(...hits).toFixed(1)}" x2="${Math.max(...hits).toFixed(1)}" y1="${gy}" y2="${gy}" stroke-width="6"/>`;
  s += svgTxt(((hits[0] + hits[1]) / 2).toFixed(1), gy + 22, 'acquisition basket on the ground', 'el r');
  const tg = 330;
  s += `<path class="body h" d="M${tg - 12},${gy} L${tg - 8},${gy - 12} L${tg + 8},${gy - 12} L${tg + 12},${gy}Z"/>` + svgTxt(tg, gy - 18, 'target', 'el r');
  s += svgTxt(250, 150, 'rail tilted down', 'el r', 'end');
  s += `<path class="axis" d="M${uav[0] + 400},${uav[1] + 220} A420,420 0 0 0 ${uav[0] + 420},${uav[1]}" stroke-dasharray="4 4"/>`;
  s += svgTxt(560, 200, 'lock-on range', 'el m', 'start');
  $(id).innerHTML = s;
}

/* Figure 4: overflight noise against altitude */
{
  const alt = $('c11-alt');
  const bg = $('c11-bg');
  const types = [['light single, ~100 hp', 0, ''], ['twin turboprop', 10, 'b'], ['light twin jet', 25, 'r']];
  const level = (ft, add) => 65 + add - 20 * Math.log10(ft * 0.3048 / 120);
  const draw = () => {
    const h = Number(alt.value);
    const b = Number(bg.value);
    $('c11-alt-out').value = `${fmt(h)} ft`;
    const f = frame({ id: 'c11-noise', x: 70, y: 16, w: 560, h: 240, xr: [0, 45000], yr: [20, 100], xt: [0, 10000, 20000, 30000, 40000], yt: [20, 40, 60, 80, 100],
      fx: (v) => fmt(v), xl: 'altitude above the listener (ft)', yl: 'perceived level (dBA)', yo: 42 });
    let s = f.svg;
    s += `<rect class="area g" x="70" y="${f.sy(b).toFixed(1)}" width="560" height="${(256 - f.sy(b)).toFixed(1)}"/>`;
    s += `<line class="ln m d" x1="70" x2="630" y1="${f.sy(b).toFixed(1)}" y2="${f.sy(b).toFixed(1)}"/>` + svgTxt(624, f.sy(b) + 16, 'masked by background', 'el m', 'end');
    types.forEach(([name, add, cls], i) => {
      s += line(f, samples((x) => level(x, add), 400, 45000, 160), cls);
      s += svgTxt(f.sx(43000), f.sy(level(43000, add)) - 8, name, cls ? `el ${cls}` : 'el', 'end');
      const y = level(h, add);
      s += `<circle class="dot ${cls === 'b' ? 'b' : cls === 'r' ? '' : 'k'}" cx="${f.sx(h).toFixed(1)}" cy="${f.sy(Math.max(20, y)).toFixed(1)}" r="5"/>`;
      $(`c11-n${i + 1}`).textContent = `${fmt(y)} dBA`;
    });
    s += `<line class="ax" stroke-dasharray="3 3" x1="${f.sx(h).toFixed(1)}" x2="${f.sx(h).toFixed(1)}" y1="16" y2="256"/>`;
    s += svgTxt(80, 312, 'baseline: 65 dBA at 120 m for the light single; −6 dB per doubling of distance', 'el m', 'start');
    $('c11-noise').innerHTML = s;
    const heard = types.filter(([, add]) => level(h, add) > b).map(([n]) => n);
    $('c11-noise-log').textContent = `At ${fmt(h)} ft the light single is ${fmt(level(h, 0))} dBA against a ${b} dBA background. `
      + (heard.length ? `Above the background: ${heard.join(', ')}.` : 'All three are below the background and hard to pick out.')
      + ` To bring the twin jet under ${b} dBA it would have to fly at about ${fmt(Math.round(120 * 10 ** ((90 - b) / 20) / 0.3048 / 100) * 100)} ft.`;
  };
  alt.addEventListener('input', draw);
  bg.addEventListener('change', draw);
  draw();
}

/* Figure 5: radio and radar bands */
{
  const x0 = 40;
  const w = 600;
  const sx = (hz) => x0 + (Math.log10(hz) - 6) / (Math.log10(3e11) - 6) * w;
  let s = '';
  const top = [[3e6, 3e7, 'HF'], [3e7, 3e8, 'VHF'], [3e8, 1e9, 'UHF']];
  const radar = [[1e9, 2e9, 'L'], [2e9, 4e9, 'S'], [4e9, 8e9, 'C'], [8e9, 1.2e10, 'X'], [1.2e10, 1.8e10, 'Ku'], [1.8e10, 2.7e10, 'K'], [2.7e10, 4e10, 'Ka'], [4e10, 7.5e10, 'V'], [7.5e10, 1.1e11, 'W'], [1.1e11, 3e11, 'mm']];
  for (const [a, b, n] of top) {
    s += `<rect class="bar g" x="${sx(a).toFixed(1)}" y="110" width="${(sx(b) - sx(a) - 1).toFixed(1)}" height="24"/>${svgTxt(((sx(a) + sx(b)) / 2).toFixed(1), 127, n, 'el')}`;
  }
  radar.forEach(([a, b, n], i) => {
    s += `<rect class="bar ${i % 2 ? 'b' : 'g'}" x="${sx(a).toFixed(1)}" y="110" width="${(sx(b) - sx(a) - 1).toFixed(1)}" height="24"/>`;
    s += svgTxt(((sx(a) + sx(b)) / 2).toFixed(1), i % 2 ? 150 : 102, n, 'el', 'middle');
  });
  for (const [hz, t] of [[1e6, '1 MHz'], [1e7, '10 MHz'], [1e8, '100 MHz'], [1e9, '1 GHz'], [1e10, '10 GHz'], [1e11, '100 GHz']]) {
    s += `<line class="ax" x1="${sx(hz).toFixed(1)}" x2="${sx(hz).toFixed(1)}" y1="134" y2="166"/>${svgTxt(sx(hz).toFixed(1), 180, t, 'tk')}`;
  }
  // Qualitative transmission curve above the bands
  const tr = (hz) => {
    const g = hz / 1e9;
    let t = 1;
    if (g > 12) t -= 0.12 * Math.min(1, (g - 12) / 6);
    t -= 0.35 * Math.exp(-(((g - 22) / 4) ** 2));
    if (g > 40) t -= 0.55 * Math.exp(-(((g - 60) / 14) ** 2));
    if (g > 90) t -= 0.3 * Math.min(1, (g - 95) / 60);
    if (g > 28) t -= 0.18;
    return Math.max(0.1, t);
  };
  const pts = samples((x) => x, 6, Math.log10(3e11), 200).map(([lx]) => `${sx(10 ** lx).toFixed(1)},${(84 - tr(10 ** lx) * 56).toFixed(1)}`);
  s += `<path class="ln r" d="M${pts.join('L')}"/>`;
  s += svgTxt(x0, 22, 'atmospheric transmission (qualitative)', 'el r', 'start');
  s += svgTxt(sx(2.2e10), 70, 'absorption ~22 GHz', 'el m', 'middle');
  s += svgTxt(x0, 204, 'frequency (log scale); λ = c / f', 'el m', 'start');
  $('c11-bands').innerHTML = s;
}

/* Figure 6: how shape controls radar reflections */
{
  const id = 'c11-rcs';
  let s = arrowDefs(id);
  const titles = [['flat plate, face-on', 'strong echo back'], ['same plate, tilted', 'echo goes elsewhere'], ['90° corner', 'retroreflects: echo back'], ['tilted facets', 'echoes to the sides']];
  titles.forEach(([t, sub], i) => {
    const cx = 85 + i * 170;
    s += svgTxt(cx, 236, t, 'nl') + svgTxt(cx, 252, sub, i === 0 || i === 2 ? 'el r' : 'el m');
  });
  // a) face-on plate
  s += '<line class="vec k" x1="110" y1="60" x2="110" y2="190" stroke-width="5"/>';
  s += arrow(id, 20, 112, 104, 112, 'b') + arrow(id, 104, 136, 24, 136, 'r');
  // b) tilted plate
  s += '<line class="vec k" x1="250" y1="70" x2="300" y2="190" stroke-width="5"/>';
  s += arrow(id, 190, 125, 271, 125, 'b');
  s += arrow(id, 271, 125, 230, 50);
  // c) corner reflector
  s += '<path d="M470,70 L470,190 L380,190" fill="none" stroke="var(--panel-ink)" stroke-width="5"/>';
  s += arrow(id, 380, 100, 452, 100, 'b');
  s += '<line class="vec m" x1="464" y1="100" x2="464" y2="176"/>';
  s += arrow(id, 464, 176, 392, 176, 'r');
  s += svgTxt(400, 92, 'in', 'el b', 'middle') + svgTxt(410, 170, 'out', 'el r', 'middle');
  // d) faceted diamond
  s += '<path class="body" d="M560,128 L600,100 L640,128 L600,156Z"/>';
  s += arrow(id, 530, 128, 556, 128, 'b');
  s += arrow(id, 578, 114, 566, 66) + arrow(id, 578, 142, 566, 190);
  s += svgTxt(510, 120, 'radar', 'el b', 'start');
  $(id).innerHTML = s;
}
