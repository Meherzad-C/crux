import { T, bars, box, dot, fmt, frame, live, plot, seg, stack, still } from '../figures.js';

{
  const company = (x, name, equity) => T(x + 75, 24, `Company ${name}`, 'nl')
    + stack(x, 36, 150, 200, [['Equity', equity, 'r'], ['Loan', 2000000 - equity, 'b']]) + T(x + 75, 262, `${equity / 20000}% from owners`, 'el k');
  still('c10-f1', company(60, 'A', 1500000) + company(470, 'B', 500000)
    + T(340, 118, 'Each raises 2,000,000', 'nl') + T(340, 142, 'Same business, same sales') + T(340, 162, 'PBIT 600,000 each', 'el k') + T(340, 182, '(30% of capital)', 'el m'));
}

{
  const row = (y, name, extra) => {
    const unit = 8.4;
    return T(20, y + 25, `Company ${name}`, 'nl', 'start') + box(120, y, 18 * unit - 2, 38, 'seg r', 'On own money: 18%') + T(120 + 9 * unit, y + 24, 'own money 18%')
      + box(120 + 18 * unit, y, extra * unit, 38, 'seg b', `On borrowed money: ${extra}%`)
      + (extra > 10 ? T(120 + (18 + extra / 2) * unit, y + 24, `borrowed money ${extra}%`) + T(130 + (18 + extra) * unit, y + 24, `= ${18 + extra}%`, 'nl', 'start')
        : T(130 + (18 + extra) * unit, y + 24, `+ borrowed money ${extra}% = ${18 + extra}%`, 'nl', 'start'));
  };
  still('c10-f2', T(120, 28, 'Return on owners’ capital, after tax', 'el m', 'start') + row(44, 'A', 4) + row(104, 'B', 36)
    + T(120, 176, 'A: 0.5m borrowed ÷ 1.5m equity × 12% = 4%', 'el m', 'start') + T(120, 196, 'B: 1.5m borrowed ÷ 0.5m equity × 12% = 36%', 'el m', 'start'));
}

live('c10-f3', ({ g }) => {
  const names = ['A', 'B', 'C', 'D', 'E'];
  const profits = names.map((_, i) => 100 + g - (80 - 20 * i) * (1 + g / 100) - 20 * i);
  const svg = bars(20, 40, 300, names.map((name, i) => [`${name}: fixed ${20 * i}, variable ${80 - 20 * i}`, profits[i], profits[i] < 0 ? 'b' : i === 4 ? 'r' : ''
    , `${fmt(profits[i], 1)}  (${profits[i] >= 20 ? '+' : ''}${fmt((profits[i] / 20 - 1) * 100)}%)`]), { lw: 190, min: -30, max: 120, step: 46, bh: 26 })
    + T(20, 20, `Sales now ${100 + g}, profit was 20`, 'nl', 'start') + T(660, 20, 'profit, and change from last year', 'el m', 'end');
  const direction = g > 0 ? 'gains most' : g < 0 ? 'suffers most' : 'has not changed';
  return [svg, g === 0 ? 'With no change in sales, all five still earn 20.' : `Sales ${g > 0 ? 'rise' : 'fall'} ${Math.abs(g)}%. A’s profit moves by the same ${Math.abs(g)}%. E, with the highest fixed cost, <b>${direction}</b>: its profit changes by ${fmt(g * 5)}%.`];
});

live('c10-f4', ({ ret, int, debt }) => {
  const own = (r, d) => {
    const before = (r - int * d / 100) / (1 - d / 100);
    return before > 0 ? before * 0.6 : before;
  };
  const xs = Array.from({ length: 81 }, (_, i) => i / 2);
  const [a, b] = [own(ret, 25), own(ret, debt)];
  const high = Math.max(60, Math.ceil(own(40, debt) / 40) * 40);
  const low = Math.min(-20, Math.floor(own(0, debt) / 20) * 20);
  const f = frame({ x: 60, y: 34, w: 500, h: 246, xr: [0, 40], yr: [low, high], xt: [0, 10, 20, 30, 40], yt: [low, 0, high / 2, high], xl: 'PBIT as % of total capital', yl: 'Return on owners’ capital, %' });
  let svg = f.svg + seg(60, f.sy(0).toFixed(1), 560, f.sy(0).toFixed(1), 'rule k');
  svg += seg(f.sx(int), 34, f.sx(int), 280, 'rule d') + T(f.sx(int) + 6, 48, `interest ${int}%`, 'el m', 'start');
  svg += plot(f, xs.map((x) => [x, own(x, 25)]), 'b') + plot(f, xs.map((x) => [x, own(x, debt)]), 'r');
  svg += dot(f.sx(ret), f.sy(a), 'b') + dot(f.sx(ret), f.sy(b), 'r');
  const [ya, yb] = [f.sy(own(40, 25)), f.sy(own(40, debt))];
  const push = Math.abs(ya - yb) < 16 ? 16 - Math.abs(ya - yb) : 0;
  svg += T(568, ya + 4 + push, 'A (25% debt)', 'el k', 'start') + T(568, yb + 4, `B (${debt}% debt)`, 'el k', 'start');
  const verdict = ret === int ? 'The business earns exactly the interest rate, so the funding mix makes no difference.'
    : (ret > int) === (debt > 25) ? 'B’s owners do better, because borrowed money earns more than it costs.' : 'B’s owners do worse, because borrowed money costs more than it earns.';
  return [svg, `A’s owners earn <b>${fmt(a, 1)}%</b> and B’s earn <b>${fmt(b, 1)}%</b>. ${verdict}`];
});
