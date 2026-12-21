import { $, drawDiagram, fmt, frame, line, pressGroup, readNumber, samples, svgTxt } from '../figures.js';

/* Figure 1: four interacting factors */
drawDiagram('c16-factors', {
  w: 680, h: 270,
  nodes: [
    { id: 'r', x: 120, y: 60, h: 46, label: 'Operating range\n(set by the mission)' },
    { id: 'aj', x: 120, y: 190, h: 46, label: 'AJ margin\n(set by the threat)' },
    { id: 'c', x: 340, y: 125, h: 46, label: 'Cost', hl: 1 },
    { id: 'd', x: 560, y: 60, h: 46, label: 'Data rate\n(most controllable)' },
    { id: 'l', x: 560, y: 190, h: 46, kind: 'ext', label: 'Latency\n(acts like lost rate)' },
  ],
  edges: [
    { from: 'r', fs: 'r', to: 'c', ts: 'l', fo: 6, tO: -10 },
    { from: 'aj', fs: 'r', to: 'c', ts: 'l', fo: -6, tO: 10 },
    { from: 'd', fs: 'l', to: 'c', ts: 'r', fo: 6, tO: -10 },
    { from: 'd', fs: 'b', to: 'l', ts: 't', na: 1, label: 'similar effect', ls: 'r' },
    { from: 'aj', fs: 't', to: 'r', ts: 'b', na: 1, label: 'step: LOS or BLOS', ls: 'r' },
  ],
  notes: [
    { x: 340, y: 20, text: 'data rate ⇄ AJ margin: inverse at fixed range and cost', r: 1 },
    { x: 340, y: 246, text: 'reaches mission, training, payload, ground station, air-vehicle weight and power', c: 'm' },
    { x: 340, y: 172, text: 'rises with any of the others', c: 'm' },
  ],
});

/* Figure 2: range as a step */
drawDiagram('c16-step', {
  w: 680, h: 300,
  groups: [
    { x: 10, y: 10, w: 320, h: 280, label: 'Within line of sight' },
    { x: 350, y: 10, w: 320, h: 280, label: 'Beyond line of sight' },
  ],
  nodes: [
    { id: 'ga', x: 170, y: 80, h: 46, label: 'Ground-antenna gain\n30–40 dB, reasonable cost', hl: 1 },
    { id: 'pg1', x: 90, y: 170, h: 40, label: 'Processing gain' },
    { id: 'dr1', x: 250, y: 170, h: 40, label: 'Data rate' },
    { id: 'aj1', x: 170, y: 248, h: 40, label: 'AJ margin' },
    { id: 'pg2', x: 430, y: 170, h: 40, label: 'Processing gain' },
    { id: 'dr2', x: 590, y: 170, h: 40, label: 'Data rate' },
    { id: 'aj2', x: 510, y: 248, h: 40, label: 'AJ margin' },
    { id: 'rel', x: 510, y: 80, h: 46, kind: 'ext', label: 'Large airborne relay\nrestores antenna gain' },
  ],
  edges: [
    { from: 'ga', fs: 'b', to: 'aj1', ts: 't', r: 1 },
    { from: 'pg1', fs: 'b', to: 'aj1', ts: 'l' },
    { from: 'dr1', fs: 'l', to: 'pg1', ts: 'r', na: 1 },
    { from: 'pg2', fs: 'b', to: 'aj2', ts: 'l' },
    { from: 'dr2', fs: 'l', to: 'pg2', ts: 'r', na: 1 },
  ],
  notes: [
    { x: 170, y: 132, text: 'four-way trade, cost a parameter', c: 'm' },
    { x: 510, y: 134, text: 'bandwidth full: rate traded for AJ', c: 'm' },
  ],
});

/* Figure 3: hierarchy of difficulty */
{
  const tiers = [
    ['1 · Easy', ['interference resistance · ARM protection · remote data distribution', 'geometric AJ at line of sight · high-rate downlink, no processing gain'], 'b'],
    ['2 · Moderately difficult', ['AJ uplink · resistance to exploitation and deception · LPI uplink', 'moderate AJ downlink at 1–2 Mbps, long range · LOS navigation data'], 'b'],
    ['3 · Very difficult', ['high AJ downlink at 10–12 Mbps within line of sight', 'somewhat lower AJ at 1–2 Mbps beyond line of sight'], 'r'],
    ['4 · Extremely difficult', ['high AJ downlink at 10–12 Mbps beyond line of sight', 'simple via a secure satellite network, if delay is tolerable'], 'r'],
  ];
  let s = '';
  tiers.forEach(([name, items, tone], i) => {
    const y = 270 - i * 84;
    const w = 36 + i * 34;
    s += `<rect class="bar ${tone}" x="20" y="${y}" width="${w}" height="70" rx="4"/>`;
    s += svgTxt(190, y + 18, name, `nl ${tone === 'r' ? 'r' : ''}`.trim(), 'start');
    s += svgTxt(190, y + 40, items[0], 'el', 'start');
    s += svgTxt(190, y + 58, items[1], i === 3 ? 'el m' : 'el', 'start');
  });
  s += svgTxt(20 + 36 + 2 * 34 + 8, 270 - 2 * 84 + 40, 'MICNS', 'el r', 'start');
  s += svgTxt(20, 356, 'cost and complexity rise with each step', 'el m', 'start');
  $('c16-tiers').innerHTML = s;
}

/* Figure 4: data rate against AJ margin */
{
  const el = { aj: $('c16-aj'), rate: $('c16-rate'), g: $('c16-g'), bw: $('c16-bw') };
  const btns = document.querySelectorAll('[data-t]');
  const presets = { ex: [40, '1e7', 30, '1e9'], lc: [30, '1e6', 30, '1e9'], hf: [20, '1e5', 30, '1e7'] };
  const rateTxt = (r) => (r >= 1e9 ? `${fmt(r / 1e9, r < 1e10 ? 1 : 0)} Gbps` : r >= 1e6 ? `${fmt(r / 1e6, r < 1e7 ? 1 : 0)} Mbps` : `${fmt(r / 1e3)} kbps`);
  const hzTxt = (r) => (r >= 1e9 ? `${fmt(r / 1e9, r < 1e10 ? 1 : 0)} GHz` : r >= 1e6 ? `${fmt(r / 1e6)} MHz` : `${fmt(r / 1e3)} kHz`);
  const tier = (los, aj, rate, g) => {
    if (aj <= 10 || (los && aj <= g)) return 'easy';
    if (los) return rate >= 1e7 && aj >= 40 ? 'very difficult' : 'moderately difficult';
    if (rate <= 1e5) return 'moderately difficult';
    if (rate >= 1e7) return aj >= 40 ? 'extremely difficult' : 'very difficult';
    return aj <= 30 ? 'moderately difficult' : 'very difficult';
  };
  const draw = () => {
    const aj = readNumber(el.aj);
    const g = readNumber(el.g);
    const rate = Number(el.rate.value);
    const bw = Number(el.bw.value);
    $('c16-aj-o').textContent = `${aj} dB`;
    $('c16-g-o').textContent = `${g} dB`;
    const f = frame({ id: 'c16-trade', x: 96, y: 16, w: 550, h: 240, xr: [0, 60], yr: [1e3, 1e10], ly: true, xt: [0, 10, 20, 30, 40, 50, 60], yt: [1e3, 1e4, 1e5, 1e6, 1e7, 1e8, 1e9, 1e10],
      fy: (v) => rateTxt(v).replace('.0', ''), xl: 'required AJ margin (dB)', yl: 'largest data rate', yo: 66 });
    let s = f.svg;
    const losR = (a) => bw / 10 ** (Math.max(0, a - g) / 10);
    const blosR = (a) => bw / 10 ** (a / 10);
    s += line(f, samples(losR, 0, 60, 240), 'r');
    s += line(f, samples(blosR, 0, 60, 120), 'b');
    const lx = Math.min(56, g + 14);
    s += svgTxt(f.sx(lx) + 6, f.sy(losR(lx)) - 8, 'line of sight', 'el r', 'start');
    s += svgTxt(f.sx(8) + 6, f.sy(blosR(8)) + 18, 'beyond line of sight', 'el b', 'start');
    s += `<circle class="dot o" cx="${f.sx(aj).toFixed(1)}" cy="${f.sy(rate).toFixed(1)}" r="6"/>`;
    s += svgTxt(f.sx(aj) + (aj > 45 ? -10 : 10), f.sy(rate) - 10, `need ${rateTxt(rate)} at ${aj} dB`, 'el', aj > 45 ? 'end' : 'start');
    $('c16-trade').innerHTML = s;
    const pgL = Math.max(0, aj - g);
    const txL = rate * 10 ** (pgL / 10);
    const txB = rate * 10 ** (aj / 10);
    const okL = txL <= bw * 1.0001;
    const okB = txB <= bw * 1.0001;
    $('c16-trade-log').textContent = `Line of sight: the ${g} dB antenna leaves ${pgL} dB of processing gain, a ${hzTxt(txL)} transmitted bandwidth, ${okL ? `within the ${hzTxt(bw)} ceiling (${tier(true, aj, rate, g)})` : `beyond the ${hzTxt(bw)} ceiling`}. Beyond line of sight: all ${aj} dB from processing gain, ${hzTxt(txB)}, ${okB ? `within the ceiling (${tier(false, aj, rate, g)})` : 'not feasible with this ceiling; only a large high-gain relay or a satellite network helps'}.`;
    pressGroup(btns, Object.keys(presets).find((k) => presets[k][0] === aj && presets[k][1] === el.rate.value && presets[k][2] === g && presets[k][3] === el.bw.value) ?? '', 't');
  };
  el.aj.addEventListener('input', draw);
  el.g.addEventListener('input', draw);
  el.rate.addEventListener('change', draw);
  el.bw.addEventListener('change', draw);
  for (const b of btns) {
    b.addEventListener('click', () => {
      [el.aj.value, el.rate.value, el.g.value, el.bw.value] = presets[b.dataset.t].map(String);
      draw();
    });
  }
  draw();
}

/* Figure 5: the dead end */
drawDiagram('c16-deadend', {
  w: 680, h: 270,
  nodes: [
    { id: 'i', x: 110, y: 80, h: 56, label: 'Interim link:\nhigh rate, low\nlatency, no AJ' },
    { id: 'u', x: 300, y: 80, h: 46, label: 'Upgrade to AJ\nor network link' },
    { id: 'a', x: 545, y: 30, h: 40, kind: 'ext', label: 'Major redesign + retraining' },
    { id: 'b', x: 545, y: 82, h: 40, kind: 'ext', label: 'Costly large-relay link' },
    { id: 'c', x: 545, y: 134, h: 40, kind: 'ext', label: 'Inadequate AJ margin' },
    { id: 'o', x: 200, y: 222, h: 56, label: 'Design for the objective link:\nAJ margin, data rate, latency\nshared across subsystems', hl: 1 },
    { id: 'e', x: 520, y: 222, h: 46, label: 'Ground-station emulator\nfor a high/low mix' },
  ],
  edges: [
    { from: 'i', fs: 'r', to: 'u', ts: 'l' },
    { from: 'u', fs: 'r', to: 'a', ts: 'l', fo: -8 },
    { from: 'u', fs: 'r', to: 'b', ts: 'l', fo: 2 },
    { from: 'u', fs: 'r', to: 'c', ts: 'l', fo: 12 },
    { from: 'o', fs: 'r', to: 'e', ts: 'l', r: 1 },
  ],
});
