import { T, box, drawDiagram, fmt, live, seg, stack, still } from '../figures.js';

still('c9-f1', T(140, 22, 'Current assets', 'nl') + stack(60, 34, 160, 220, [['Inventory', 8, 'g'], ['Debtors', 8, 'g'], ['Cash', 4, 'g']], { bare: true })
  + T(140, 272, 'gross working capital 20', 'el k')
  + T(340, 150, 'is funded by', 'el m')
  + T(540, 22, 'Funding', 'nl') + stack(460, 34, 160, 220, [['Current liabilities', 10, 'b'], ['Long-term sources', 10, 'r']])
  + T(540, 272, 'net working capital 10', 'el r'));

live('c9-f2', ({ cl }) => {
  const nwc = 20 - cl;
  const drift = Math.max(0, cl - 20);
  const ratio = 20 / cl;
  const cut = 34 + (100 - cl) * 2.6;
  const svg = T(110, 20, 'Sources', 'nl') + T(290, 20, 'Uses', 'nl')
    + stack(30, 34, 160, 260, [['Long-term sources', 100 - cl, 'b'], ['Current liabilities', cl, 'r']])
    + stack(210, 34, 160, 260, [['Fixed assets', 80], ['Current assets', 20, 'g']])
    + (drift ? box(210, cut, 160, drift * 2.6, 'seg r', 'Fixed assets funded by short-term credit') + T(382, cut + drift * 1.3 + 4, `${drift} from credit`, 'el r', 'start') : '')
    + seg(22, cut, 230, cut, 'rule d') + seg(350, cut, 378, cut, 'rule d')
    + T(500, 90, 'Net working capital', 'el m', 'start') + T(500, 120, fmt(nwc), 'big', 'start')
    + T(500, 170, 'Current ratio', 'el m', 'start') + T(500, 200, `${fmt(ratio, 2)} : 1`, 'big', 'start');
  const text = nwc > 0 ? `The company finds only <b>${nwc}</b> of its 20 itself. ${ratio >= 2 ? 'The current ratio is healthy.' : 'It looks efficient, but the current ratio has slipped below 2:1.'}`
    : nwc === 0 ? 'Current assets run entirely on other people’s money, and the current ratio is only <b>1:1</b>.'
      : `Caught in the trap: <b>${drift}</b> of short-term credit now sits in fixed assets.`;
  return [svg, text];
});

drawDiagram('c9-f3-svg', {
  w: 680, h: 230,
  nodes: [
    { id: 'a', x: 110, y: 60, w: 180, h: 50, label: 'Strong reputation' },
    { id: 'b', x: 340, y: 60, w: 180, h: 50, label: 'Suppliers offer\nmore credit' },
    { id: 'c', x: 570, y: 60, w: 180, h: 50, label: 'More short-term\nmoney than needed' },
    { id: 'd', x: 570, y: 172, w: 180, h: 50, label: 'Growing projects\nrun short of funds' },
    { id: 'e', x: 340, y: 172, w: 180, h: 50, label: 'Short-term money\nused for projects', hl: true },
    { id: 'f', x: 110, y: 172, w: 180, h: 50, label: 'Bills fall due,\ncash is locked up', hl: true },
  ],
  edges: [
    { from: 'a', fs: 'r', to: 'b', ts: 'l' }, { from: 'b', fs: 'r', to: 'c', ts: 'l' }, { from: 'c', fs: 'b', to: 'd', ts: 't' },
    { from: 'd', fs: 'l', to: 'e', ts: 'r', r: true }, { from: 'e', fs: 'l', to: 'f', ts: 'r', r: true },
  ],
});
