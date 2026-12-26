import { T, account, bars, box, fmt, live, seg, still } from '../figures.js';

{
  let svg = T(340, 24, 'Bought: 10 tables at 1,000 = 10,000', 'nl');
  for (let i = 0; i < 10; i += 1) {
    const x = 50 + i * 58 + (i > 5 ? 18 : 0);
    const tone = i < 6 ? 'r' : 'b';
    svg += box(x, 60, 44, 8, `seg ${tone}`) + seg(x + 6, 68, x + 6, 96, 'rule k') + seg(x + 38, 68, x + 38, 96, 'rule k');
  }
  svg += seg(50, 114, 384, 114, 'rule k') + seg(416, 114, 634, 114, 'rule k');
  svg += T(217, 138, '6 sold: consumed', 'nl') + T(217, 158, 'expense 6,000', 'el r');
  svg += T(525, 138, '4 left: closing inventory', 'nl') + T(525, 158, 'asset 4,000', 'el b');
  still('c4-f1', svg);
}

live('c4-f2', ({ buy, sell: wanted }) => {
  const sell = Math.min(buy, wanted);
  const rest = buy - sell;
  const [p1, p2] = [sell * 500, rest * 500];
  const bank = sell * 1500 - buy * 1000;
  const svg = account(20, 12, 310, { title: 'Year 1', rows: 2, left: [['Purchases', buy * 1000], ['Profit', p1, 'h']], right: [['Sales', sell * 1500], ['Closing stock', rest * 1000, 'b']], total: buy * 1000 + p1 })
    + account(350, 12, 310, { title: 'Year 2', rows: 2, left: [['Opening stock', rest * 1000, 'b'], ['Profit', p2, 'h']], right: [['Sales', rest * 1500], ['Closing stock', 0]], total: rest * 1500 })
    + bars(20, 176, 330, [
      ['Year 1 profit', p1, 'r'], ['Year 1 bank balance', bank, 'b'],
      ['Year 2 profit', p2, 'r'], ['Year 2 bank balance', bank + rest * 1500, 'b'],
    ], { lw: 170, min: -30000, max: 15000, step: 37, bh: 20 });
  const capped = wanted > buy ? `Only ${buy} were bought, so ${buy} are sold. ` : '';
  return [svg, `${capped}Year 1 profit is <b>${fmt(p1)}</b> with <b>${fmt(bank)}</b> in the bank. Over both years profit is ${fmt(p1 + p2)}, or 500 for each of ${buy} tables.`];
});

live('c4-f3', ({ w }) => {
  const stock = Number(w);
  const profit = 9 + stock - 10;
  const left = [['Purchases', 10]];
  const right = [['Sales', 9], ['Closing inventory', stock, 'b']];
  (profit >= 0 ? left : right).push([profit >= 0 ? 'Profit' : 'Loss', Math.abs(profit), 'h']);
  const svg = account(80, 16, 520, { title: 'Profit & Loss account (millions)', left, right, rows: 3, total: Math.max(10, 9 + stock) });
  return [svg, `Inventory of ${stock} million gives a ${profit >= 0 ? 'profit' : 'loss'} of <b>${Math.abs(profit)} million</b>. The stock really in the warehouses is 4 million and the true profit is 3 million.`];
});

{
  const row = (y, name, used, kept) => T(20, y + 21, `Company ${name}`, 'nl', 'start')
    + box(120, y, used * 38 - 2, 32, 'seg r', `Consumed: ${used}`) + T(120 + used * 19, y + 21, `consumed ${used}`)
    + box(120 + used * 38, y, kept * 38, 32, 'seg b', `Inventory: ${kept}`) + T(120 + used * 38 + kept * 19, y + 21, `stock ${kept}`)
    + T(520, y + 21, `9 − ${used} = profit ${9 - used}`, 'el k', 'start');
  still('c4-f4', T(120, 26, 'Purchases of 10, split', 'el m', 'start') + T(520, 26, 'Sales of 9', 'el m', 'start')
    + row(40, 'A', 8, 2) + row(90, 'B', 7, 3) + row(140, 'C', 6, 4));
}
