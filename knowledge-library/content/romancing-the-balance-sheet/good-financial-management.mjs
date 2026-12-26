import { T, bars, drawDiagram, live } from '../figures.js';

drawDiagram('c6-f1-svg', {
  w: 680, h: 250,
  nodes: [
    { id: 'src', x: 110, y: 125, w: 180, h: 74, label: 'Sources of funds\n(liabilities)' },
    { id: 'use', x: 570, y: 125, w: 180, h: 74, label: 'Uses of funds\n(assets)' },
    { id: 'one', x: 340, y: 46, w: 210, h: 52, label: 'Rule I: return must\nat least equal cost', hl: true },
    { id: 'two', x: 340, y: 204, w: 210, h: 52, label: 'Rule II: inflow must\ncome before outflow', hl: true },
  ],
  edges: [
    { from: 'src', fs: 'r', to: 'use', ts: 'l', label: 'money is invested' },
    { from: 'src', fs: 't', to: 'one', ts: 'l', label: 'what it costs' },
    { from: 'use', fs: 't', to: 'one', ts: 'r', label: 'what it earns' },
    { from: 'src', fs: 'b', to: 'two', ts: 'l', label: 'when it is due', ls: 'b' },
    { from: 'use', fs: 'b', to: 'two', ts: 'r', label: 'when it pays', ls: 'b' },
  ],
});

live('c6-f2', ({ ret, cost, back, due }) => {
  const one = ret >= cost;
  const two = back <= due;
  const svg = T(20, 24, `Rule I: ${one ? '✓ satisfied' : '✗ broken'}`, 'nl', 'start')
    + bars(20, 44, 330, [['Return offered', ret, one ? 'b' : 'r', `${ret}%`], ['Cost of your money', cost, 'g', `${cost}%`]], { lw: 170, max: 30, min: 0, step: 36, bh: 20 })
    + T(20, 164, `Rule II: ${two ? '✓ satisfied' : '✗ broken'}`, 'nl', 'start')
    + bars(20, 184, 330, [['You are repaid', back, two ? 'b' : 'r', `day ${back}`], ['You must repay', due, 'g', `day ${due}`]], { lw: 170, max: 180, min: 0, step: 36, bh: 20 });
  const text = one && two ? '<b>Lend.</b> The loan covers the cost of your money and comes back in time.'
    : !one && !two ? `<b>Refuse.</b> You would lose ${cost - ret} points a year and be short of cash for ${back - due} days.`
      : one ? `<b>Refuse.</b> The return is good enough, but you must repay ${back - due} days before the money comes back.`
        : `<b>Refuse.</b> The timing works, but the loan earns ${cost - ret} percentage points less than your money costs.`;
  return [svg, text];
});
