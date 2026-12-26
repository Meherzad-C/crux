import { T, box, fmt, live, seg, stack, still } from '../figures.js';

{
  const sheet = (x, name, items) => T(x + 209, 20, name, 'nl')
    + stack(x + 85, 32, 120, 200, items, { side: 'l' }) + stack(x + 213, 32, 120, 200, [['Fixed assets', 750], ['Current assets', 250, 'g']]);
  still('c8-f1', sheet(0, 'Company A', [['Capital', 450, 'r'], ['Reserves', 300, 'r'], ['Loans', 200, 'b'], ['Creditors', 50, 'g']])
    + sheet(342, 'Company B', [['Capital', 150, 'r'], ['Reserves', 100, 'r'], ['Loans', 650, 'b'], ['Creditors', 100, 'g']])
    + T(145, 256, 'owners 75%', 'el r') + T(487, 256, 'owners 25%', 'el r'));
}

live('c8-f2', ({ raw, prod, fin, rec }) => {
  const stages = [['Raw material', raw, 'r'], ['Production', prod, 'b'], ['Finished goods', fin, 'g'], ['Receivables', rec, '']];
  const total = raw + prod + fin + rec;
  const [cx, cy, r] = [180, 150, 100];
  const point = (share) => {
    const angle = share * 2 * Math.PI - Math.PI / 2;
    return `${(cx + r * Math.cos(angle)).toFixed(1)},${(cy + r * Math.sin(angle)).toFixed(1)}`;
  };
  let at = 0;
  let svg = '';
  stages.forEach(([name, months, tone], index) => {
    if (months > 0) {
      const share = months / total;
      const end = at + Math.min(share, 0.9999) - 0.004;
      svg += `<path class="arc ${tone}" d="M${point(at + 0.004)}A${r},${r} 0 ${end - at > 0.5 ? 1 : 0} 1 ${point(end)}"><title>${name}: ${fmt(months, 1)} months</title></path>`;
      at += share;
    }
    const y = 78 + index * 42;
    svg += box(370, y - 12, 14, 14, `bar ${tone}`) + T(394, y, name, 'nl', 'start') + T(640, y, `${fmt(months, 1)} months`, 'el k', 'end');
  });
  svg += T(cx, cy - 2, fmt(total, 1), 'big') + T(cx, cy + 20, 'months', 'el') + T(370, 252, `${fmt(12 / total, 1)} turns a year`, 'nl r', 'start');
  return [svg, `Cash comes back after <b>${fmt(total, 1)} months</b>, so the same money is used <b>${fmt(12 / total, 1)}</b> times a year. With 100 tied up in the cycle, that supports about ${fmt(1200 / total)} of cost passing through it each year.`];
});

{
  const sheet = (x, name, lts, note) => {
    const cut = 36 + lts * 2.3;
    return T(x + 100, 22, `Type ${name}`, 'nl')
      + stack(x, 36, 96, 230, [['LTS', lts, 'b'], ['STS', 100 - lts, 'r']]) + stack(x + 104, 36, 96, 230, [['LTU', 80], ['STU', 20, 'g']])
      + (name === 'B' ? seg(x - 6, cut, x + 124, cut, 'rule d') + seg(x + 180, cut, x + 206, cut, 'rule d') : seg(x - 6, cut, x + 206, cut, 'rule d')) + T(x + 100, 290, note[0], 'el k') + T(x + 100, 308, note[1], 'el');
  };
  still('c8-f3', sheet(14, 'A', 80, ['Matched', 'current ratio 1:1']) + sheet(240, 'B', 90, ['10 long-term → short-term', 'current ratio 2:1']) + sheet(466, 'C', 70, ['10 short-term → long-term', 'current ratio 0.67:1']));
}

live('c8-f4', ({ lts, ltu, inv }) => {
  const sts = 100 - lts;
  const stu = 100 - ltu;
  const stock = Math.min(inv, stu);
  const current = stu / sts;
  const quick = (stu - stock) / sts;
  const type = lts === ltu ? 'A' : lts > ltu ? 'B' : 'C';
  const cut = 34 + lts * 2.7;
  const svg = T(110, 20, 'Sources', 'nl') + T(290, 20, 'Uses', 'nl')
    + stack(30, 34, 160, 270, [['Long-term sources', lts, 'b'], ['Short-term sources', sts, 'r']])
    + stack(210, 34, 160, 270, [['Fixed assets', ltu], ['Cash and debtors', stu - stock, 'g'], ['Inventory', stock, 'g']], { side: 'r' })
    + seg(22, cut, 224, cut, 'rule d') + seg(356, cut, 378, cut, 'rule d')
    + T(490, 80, `Type ${type}`, 'big', 'start')
    + T(490, 126, 'Current ratio', 'el m', 'start') + T(490, 148, `${fmt(current, 2)} : 1`, 'nl', 'start') + T(565, 148, current >= 2 ? '✓ about 2 or more' : 'below 2', current >= 2 ? 'el' : 'el r', 'start')
    + T(490, 186, 'Quick ratio', 'el m', 'start') + T(490, 208, `${fmt(quick, 2)} : 1`, 'nl', 'start') + T(565, 208, quick >= 1 ? '✓ at least 1' : '✗ below 1', quick >= 1 ? 'el' : 'el r', 'start');
  const why = type === 'C' ? `Short-term money of ${ltu - lts} is locked in fixed assets.` : type === 'B' ? `Long-term money of ${lts - ltu} supports the short-term side.` : 'Long-term and short-term money match exactly.';
  const pay = quick >= 1 ? 'Cash and debtors cover everything due within a year.' : `Cash and debtors of ${stu - stock} cannot cover the ${sts} due within a year.`;
  return [svg, `<b>Type ${type}.</b> ${why} ${pay}${inv > stu ? ` Inventory is limited to the ${stu} of current assets.` : ''}`];
});
