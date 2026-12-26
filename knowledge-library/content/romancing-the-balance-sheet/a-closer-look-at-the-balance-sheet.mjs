import { T, box, fmt, live, seg, stack, still } from '../figures.js';

const pair = (left, right, total, h) => T(200, 22, `Sources: ${fmt(total)}`, 'nl') + T(480, 22, `Uses: ${fmt(total)}`, 'nl')
  + stack(110, 34, 180, h, left, { side: 'l' }) + stack(390, 34, 180, h, right);

still('c5-f1', pair(
  [['Capital', 30, 'r'], ['Reserves', 20, 'r'], ['Long-term loans', 40, 'b'], ['Current liabilities', 10, 'g']],
  [['Fixed assets', 75], ['Current assets', 25, 'g']], 100, 244,
));

live('c5-f2', ({ spend }) => {
  const total = Math.max(100, spend);
  const svg = T(200, 22, `Sources: ${total}`, 'nl') + T(480, 22, `Uses: ${total}`, 'nl')
    + stack(110, 34, 180, total * 1.58, [['Funds raised', 100, 'b'], ['Creditors', spend - 100, 'r']], { side: 'l' })
    + stack(390, 34, 180, total * 1.58, [['Assets bought', spend], ['Bank balance', 100 - spend, 'r']]);
  const how = spend < 100 ? `The unspent <b>${100 - spend}</b> is a bank balance, a current asset.`
    : spend > 100 ? `The additional <b>${spend - 100}</b> is owed to creditors, a current liability.` : 'Every unit raised has been spent, so nothing is left over or owed.';
  return [svg, `${how} Both sides total <b>${total}</b>.`];
});

live('c5-f3', ({ sales, opex, tax, div }) => {
  const pbit = sales - opex;
  const pbt = pbit - 60;
  const paidTax = Math.min(tax, Math.max(0, pbt));
  const pat = pbt - paidTax;
  const dividend = Math.min(400 * div / 100, Math.max(0, pat));
  const kept = pat - dividend;
  const steps = [['Sales', 0, sales, 'b'], ['Operating\nexpenses', sales, pbit, 'g'], ['PBIT', 0, pbit, 'b'], ['Interest', pbit, pbt, 'g'],
    ['Tax', pbt, pat, 'g'], ['PAT', 0, pat, 'b'], ['Dividend', pat, kept, 'g'], ['Reserves', 0, kept, 'r']];
  const low = Math.min(0, kept, pbit);
  const top = Math.max(sales, 1000);
  const sy = (v) => 30 + (top - v) / (top - low) * 236;
  let svg = seg(20, sy(0).toFixed(1), 664, sy(0).toFixed(1), 'rule k');
  steps.forEach(([name, from, to, tone], i) => {
    const x = 30 + i * 80;
    const high = Math.max(from, to);
    const size = tone === 'g' ? from - to : to;
    svg += box(x, sy(high), 58, Math.max(1.5, Math.abs(sy(from) - sy(to))), `bar ${tone}`, `${name.replace('\n', ' ')}: ${fmt(size)}`);
    svg += T(x + 29, sy(high) - 7, `${tone === 'g' && size ? '−' : ''}${fmt(size)}`, 'el k') + T(x + 29, name.includes('\n') ? 302 : 294, name);
  });
  const owed = 400 + kept;
  const outcome = kept >= 0 ? `The owners receive ${fmt(dividend)} and leave <b>${fmt(kept)}</b> in reserves.` : `The loss of <b>${fmt(-kept)}</b> falls on the owners. The lenders were still paid their 60.`;
  return [svg, `${outcome} Their net worth is now 400 ${kept >= 0 ? '+' : '−'} ${fmt(Math.abs(kept))} = <b>${fmt(owed)}</b>.`];
});

still('c5-f4', pair(
  [['Capital', 400, 'r'], ['Reserves', 800, 'r'], ['Loan', 600, 'b'], ['Creditors', 200, 'g']],
  [['Fixed assets', 1500], ['Working capital', 500, 'g']], 2000, 244,
));
