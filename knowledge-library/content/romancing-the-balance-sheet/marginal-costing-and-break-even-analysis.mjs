import { T, bars, box, dot, fmt, frame, live, plot, seg, still } from '../figures.js';

live('c11-f1', ({ q, p }) => {
  const f = frame({ x: 66, y: 34, w: 490, h: 258, xr: [0, 120], yr: [0, Math.max(30000, p * 120)], xt: [0, 20, 40, 60, 80, 100, 120], yt: [0, 10000, 20000, 30000, 40000].filter((t) => t <= Math.max(30000, p * 120)), xl: 'Tables made and sold in a month', yl: 'Money' });
  const cost = (n) => 10000 + 100 * n;
  const point = 10000 / (p - 100);
  const at = (n, v) => `${f.sx(n).toFixed(1)},${f.sy(v).toFixed(1)}`;
  const stop = Math.min(120, point);
  let svg = `<path class="area b" d="M${at(0, 0)}L${at(stop, p * stop)}L${at(stop, cost(stop))}L${at(0, 10000)}Z"/>`;
  if (point < 120) svg += `<path class="area" d="M${at(point, p * point)}L${at(120, p * 120)}L${at(120, cost(120))}Z"/>`;
  svg += f.svg + plot(f, [[0, 10000], [120, 10000]], 'd') + plot(f, [[0, 10000], [120, cost(120)]], 'b') + plot(f, [[0, 0], [120, p * 120]], 'r');
  const ends = [['Sales', p * 120], ['Total cost', cost(120)]].map(([name, v]) => [name, f.sy(v)]);
  if (Math.abs(ends[0][1] - ends[1][1]) < 16) ends[ends[0][1] < ends[1][1] ? 0 : 1][1] -= 16;
  svg += ends.map(([name, y]) => T(564, y + 4, name, 'el k', 'start')).join('') + T(564, f.sy(10000) + 4, 'Fixed cost', 'el', 'start');
  if (point <= 120) svg += seg(f.sx(point).toFixed(1), f.sy(p * point).toFixed(1), f.sx(point).toFixed(1), 292, 'rule d') + T(f.sx(point) + 6, 284, `break-even ${fmt(point, 1)}`, 'el k', 'start');
  svg += dot(f.sx(q), f.sy(p * q), 'r') + dot(f.sx(q), f.sy(cost(q)), 'b');
  const profit = p * q - cost(q);
  return [svg, `${fmt(q)} table${q === 1 ? '' : 's'}: contribution ${fmt((p - 100) * q)}, less rent of 10,000, gives a ${profit < 0 ? 'loss' : 'profit'} of <b>${fmt(Math.abs(profit))}</b>. Break-even needs ${fmt(Math.ceil(point - 1e-9))} tables.`];
});

live('c11-f2', ({ n, o }) => {
  const average = 100 + 10000 / n;
  const before = 150 * n - 10000;
  const svg = T(20, 26, `Average cost of a table at ${n} sold: ${fmt(average, 1)}`, 'nl', 'start')
    + bars(20, 58, 260, [
      ['Expected, from average cost', o - average, 'b'],
      ['Actual, from contribution', o - 100, 'r'],
    ], { lw: 220, min: -400, max: 160, step: 50, bh: 28, f: (v) => `${v > 0 ? '+' : ''}${fmt(v, 1)}` })
    + T(20, 190, `Profit on ${n} tables: ${fmt(before)}`, 'el', 'start')
    + T(20, 214, `Profit on ${n + 1} tables: ${fmt(before + o - 100)}`, 'nl r', 'start') + T(20, 240, 'A minus sign means a loss.', 'el m', 'start');
  const gain = o - 100;
  const text = gain > 0 ? `<b>Accept on the numbers.</b> The order improves the bottom line by ${gain}${o < average ? ', even though the price is below average cost' : ''}.`
    : gain === 0 ? '<b>No effect.</b> The offer only covers the wood.' : `<b>Refuse.</b> The offer does not even cover the wood, so each table loses ${-gain}.`;
  return [svg, text];
});

live('c11-f3', ({ p, v, f, t }) => {
  const c = p - v;
  if (c <= 0) return [T(340, 110, 'No volume is enough', 'big') + T(340, 140, 'Each plate costs at least as much to make as it sells for.'), `<b>Contribution is ${fmt(c)} a plate.</b> Selling more cannot cover the fixed cost. Raise the price or cut the ingredients.`];
  const even = Math.ceil(f / c);
  const need = Math.ceil((f + t) / c);
  const max = Math.max(7000, need);
  const svg = bars(20, 36, 320, [['Break-even', even, 'b', `${fmt(even)} plates`], ['Target profit', need, 'r', `${fmt(need)} plates`]], { lw: 130, max, step: 56, bh: 30 })
    + T(20, 172, `Contribution per plate ${c}`, 'el k', 'start') + T(230, 172, `PV ratio ${fmt(c / p * 100, 1)}%`, 'el k', 'start') + T(20, 200, `Contribution needed: ${fmt(f)} + ${fmt(t)} = ${fmt(f + t)}`, 'el k', 'start');
  return [svg, `To ${t ? `make ${fmt(t)}` : 'break even'}, Sam must sell <b>${fmt(need)} plates</b> a month, worth ${fmt(need * p)}.`];
});

live('c11-f4', ({ a }) => {
  const b = 100 - a;
  const ratio = (a * 60 + b * 20) / 100;
  const unit = 5.6;
  const part = (x, share, pv, name) => (share ? box(x, 54, share * pv / 100 * unit, 44, 'seg r', `Contribution from ${name}: ${share * pv / 100}`) + box(x + share * pv / 100 * unit, 54, share * (1 - pv / 100) * unit - 3, 44, 'seg g', `Variable cost of ${name}: ${share * (1 - pv / 100)}`)
    + T(x + share * unit / 2, 42, share >= 10 ? `Product ${name}: ${share}` : name, 'el k') : '');
  const svg = part(60, a, 60, 'A') + part(60 + a * unit, b, 20, 'B') + box(60, 112, 12, 12, 'seg r') + T(78, 122, 'contribution', 'el', 'start') + box(180, 112, 12, 12, 'seg g') + T(198, 122, 'variable cost', 'el', 'start')
    + T(60, 166, `Average PV ratio ${fmt(ratio)}%`, 'nl', 'start') + T(300, 166, `Break-even sales ${fmt(150000 / ratio * 100)}`, 'nl r', 'start');
  return [svg, `${a}% × 60% + ${b}% × 20% = <b>${fmt(ratio)}%</b>. Fixed cost of 150,000 divided by that is <b>${fmt(150000 / ratio * 100)}</b>.`];
});

{
  const row = (x, name, sales, contribution, pay) => T(x, 26, name, 'nl', 'start')
    + bars(x, 44, 130, [['Sales', sales, 'g'], ['Contribution', contribution, 'r'], ['Commission', pay, 'b']], { lw: 92, max: 25000, step: 52, bh: 28 });
  still('c11-f5', row(20, 'Salesperson 1', 25000, 7000, 1250) + row(360, 'Salesperson 2', 20000, 8000, 1000) + T(20, 214, 'more sales, more pay', 'el m', 'start') + T(360, 214, 'more contribution, less pay', 'el r', 'start'));
}
