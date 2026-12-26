import { bars, drawDiagram, fmt, live } from '../figures.js';

drawDiagram('c1-f1-svg', {
  w: 680, h: 250,
  groups: [
    { x: 14, y: 14, w: 306, h: 222, label: 'Finance: judge the effect' },
    { x: 360, y: 14, w: 306, h: 222, label: 'Accounting: measure the result' },
  ],
  nodes: [
    { id: 'sales', x: 90, y: 66, w: 116, h: 32, label: 'Sales' },
    { id: 'buy', x: 90, y: 110, w: 116, h: 32, label: 'Purchasing' },
    { id: 'admin', x: 90, y: 154, w: 116, h: 32, label: 'Admin' },
    { id: 'hr', x: 90, y: 198, w: 116, h: 32, label: 'HR' },
    { id: 'act', x: 252, y: 132, w: 106, h: 46, label: 'Decisions\nand actions', hl: true },
    { id: 'rec', x: 426, y: 132, w: 106, h: 46, label: 'Transactions\nrecorded' },
    { id: 'pl', x: 588, y: 132, w: 106, h: 46, label: 'Profit or loss\nreported' },
  ],
  edges: [
    { from: 'sales', fs: 'r', to: 'act', ts: 'l', mid: 170, na: true },
    { from: 'buy', fs: 'r', to: 'act', ts: 'l', mid: 170, na: true },
    { from: 'admin', fs: 'r', to: 'act', ts: 'l', mid: 170, na: true },
    { from: 'hr', fs: 'r', to: 'act', ts: 'l', mid: 170 },
    { from: 'act', fs: 'r', to: 'rec', ts: 'l', r: true },
    { from: 'rec', fs: 'r', to: 'pl', ts: 'l' },
  ],
});

live('c1-f2', ({ disc, days, cost }) => {
  const bill = 100000;
  const price = bill * (1 - disc / 100);
  const funding = price * cost / 100 * days / 365;
  const gain = bill - price - funding;
  const svg = bars(20, 34, 330, [
    ['Pay later, full price', bill, 'b'],
    ['Pay now, discounted price', price, ''],
    ['Cost of paying early', funding, 'g'],
    ['Pay now, true cost', price + funding, 'r'],
  ], { lw: 180, max: 120000, step: 42, bh: 22 });
  const rate = days ? disc / (100 - disc) * 365 / days * 100 : Infinity;
  const equal = days ? `The discount is worth about <b>${fmt(rate, 1)}%</b> a year on the money paid early.` : 'With no credit to give up, any discount is a gain.';
  const verdict = Math.abs(gain) < 1 ? 'The two choices cost the same.' : gain > 0
    ? `Take the discount: it saves <b>${fmt(gain)}</b>.` : `Keep the credit: paying now would cost <b>${fmt(-gain)}</b> more.`;
  return [svg, `${verdict} ${equal}`];
});
