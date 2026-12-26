import { T, bars, box, fmt, live, still } from '../figures.js';

{
  const scale = 2.6;
  const strip = (y, items) => {
    let x = 150;
    return items.map(([name, value, tone]) => {
      const width = value * scale;
      const svg = box(x, y, width - 2, 44, `seg ${tone}`, `${name}: ${value}`) + T(x + width / 2, y + 19, name) + T(x + width / 2, y + 36, value, 'el k');
      x += width;
      return svg;
    }).join('');
  };
  still('c7-f1', T(20, 50, 'Only the loan', 'nl', 'start') + strip(28, [['Loan', 48, 'b']]) + T(290, 55, '48 on 1,000 = 4.8%', 'nl', 'start')
    + T(20, 140, 'All sources', 'nl', 'start') + strip(118, [['Capital', 72, 'r'], ['Reserves', 30, 'r'], ['Loan', 48, 'b'], ['Cred.', 18, 'g']])
    + T(150, 190, '168 on 1,000 = 16.8%', 'nl', 'start')
    + T(150, 224, 'Capital 300 at 24%, reserves 200 at 15%, loan 400 at 12%, creditors 100 at 18%', 'el m', 'start'));
}

live('c7-f2', ({ cap, res, loan, cred }) => {
  const costs = [300 * cap, 200 * res, 400 * loan, 100 * cred].map((value) => value / 100);
  const total = costs.reduce((sum, value) => sum + value, 0);
  const svg = bars(20, 30, 330, [
    [`Capital: 300 at ${cap}%`, costs[0], 'r'], [`Reserves: 200 at ${res}%`, costs[1], 'r'],
    [`Loan: 400 at ${loan}%`, costs[2], 'b'], [`Creditors: 100 at ${cred}%`, costs[3], 'g'],
  ], { lw: 180, max: 160, step: 40, bh: 22 }) + T(20, 218, `Total cost ${fmt(total)} on 1,000`, 'nl', 'start') + T(20, 240, `WACC ${fmt(total / 10, 1)}%`, 'nl r', 'start');
  const free = [['capital', cap], ['reserves', res], ['the loan', loan], ['creditors', cred]].filter((item) => !item[1]).map((item) => item[0]);
  return [svg, `Assets of 1,000 must earn at least <b>${fmt(total)}</b> a year, or <b>${fmt(total / 10, 1)}%</b>.${free.length ? ` This treats ${free.join(', ')} as free, which it is not.` : ''}`];
});

live('c7-f3', ({ wacc, pa, time }) => {
  const performing = wacc / pa * 100;
  const year = Math.abs(time - 66.7) < 0.05 ? 200 / 3 : time;
  const working = performing / year * 100;
  const pct = (value) => `${fmt(value, 1)}%`;
  const max = Math.max(60, working);
  const svg = bars(20, 34, 300, [
    ['Average cost of capital', wacc, 'g', pct(wacc)],
    ['Needed from performing assets', performing, 'b', pct(performing)],
    ['Needed while they work', working, 'r', pct(working)],
  ], { lw: 220, max, step: 56, bh: 28 });
  return [svg, `A cost of ${pct(wacc)} becomes a working target of <b>${pct(working)}</b>, which is ${working / wacc < 1.05 ? 'about the same' : `${fmt(working / wacc, 1)} times as high`}.`];
});
