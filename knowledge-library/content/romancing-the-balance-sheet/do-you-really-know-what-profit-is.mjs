import { account, bars, drawDiagram, fmt, live, still } from '../figures.js';

drawDiagram('c3-f1-svg', {
  w: 680, h: 220,
  nodes: [
    { id: 'spend', x: 100, y: 110, w: 150, h: 52, label: 'Expenditure\n(all spending)' },
    { id: 'exp', x: 340, y: 54, w: 170, h: 52, label: 'Expense\n(consumed)', hl: true },
    { id: 'ass', x: 340, y: 166, w: 170, h: 52, label: 'Asset\n(not yet consumed)' },
    { id: 'pl', x: 580, y: 54, w: 160, h: 52, label: 'Subtracted from\nincome' },
    { id: 'bs', x: 580, y: 166, w: 160, h: 52, label: 'Kept on the\nBalance Sheet' },
  ],
  edges: [
    { from: 'spend', fs: 'r', to: 'exp', ts: 'l', r: true },
    { from: 'spend', fs: 'r', to: 'ass', ts: 'l' },
    { from: 'exp', fs: 'r', to: 'pl', ts: 'l', r: true },
    { from: 'ass', fs: 'r', to: 'bs', ts: 'l' },
    { from: 'ass', fs: 't', to: 'exp', ts: 'b', label: 'depreciation, as it is used', ls: 'r' },
  ],
});

live('c3-f2', ({ life, used, adv }) => {
  const material = 200000 * used / 100;
  const salary = 50000 * (1 - adv / 100);
  const wear = 500000 / life;
  const profit = 400000 - material - salary - wear;
  const left = [['Raw material', material], ['Salaries', salary], ['Depreciation', wear, 'r']];
  const right = [['Sales', 400000]];
  (profit >= 0 ? left : right).push([profit >= 0 ? 'Profit' : 'Loss', Math.abs(profit), 'h']);
  const assets = 750000 - material - salary - wear;
  const svg = account(60, 12, 560, { title: 'Profit & Loss account', left, right, rows: 4, total: Math.max(400000, 400000 - profit) })
    + bars(60, 206, 280, [
      ['Profit or loss', profit, 'r'],
      ['Bank balance', -350000, 'b'],
    ], { lw: 110, min: -350000, max: 400000, step: 38, bh: 22 });
  return [svg, `${profit >= 0 ? 'Profit' : 'Loss'} <b>${fmt(Math.abs(profit))}</b>, bank balance −350,000. Assets still unused: ${fmt(assets)}, which is exactly the 350,000 owed to the bank ${profit >= 0 ? 'plus the profit' : 'less the loss'}.`];
});

still('c3-f3', bars(20, 26, 250, [
  ['Cash in minus cash out', -350000, 'b'],
  ['Machine treated as all asset', 150000, 'g'],
  ['One-tenth of machine consumed', 100000, 'r'],
], { lw: 220, step: 54, bh: 26 }));
