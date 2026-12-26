import { T, account, box, fmt, live, seg, still } from '../figures.js';

still('c13-f1', account(20, 14, 640, {
  title: 'Funds flow for the year', heads: ['Sources: money in', 'Uses: money out'], total: 325, rows: 3,
  left: [['Shares issued', 200], ['Profit retained', 125]], right: [['Loans repaid', 100], ['Fixed assets bought', 150], ['Added to working capital', 75]],
}) + (() => {
  const unit = 1.9;
  let svg = T(20, 210, 'In', 'nl', 'start') + T(20, 262, 'Out', 'nl', 'start');
  const strip = (y, items) => {
    let x = 60;
    for (const [name, value, tone] of items) {
      svg += box(x, y, value * unit - 2, 34, `seg ${tone}`, `${name}: ${value}`) + T(x + value * unit / 2, y + 21, `${name} ${value}`);
      x += value * unit;
    }
  };
  strip(188, [['Shares', 200, 'b'], ['Profit', 125, 'r']]);
  strip(240, [['Loans', 100, 'g'], ['Fixed assets', 150, ''], ['Working capital', 75, 'g']]);
  return svg;
})());

const readings = {
  wc: ['Same sales with 700,000 less working capital looks like efficiency.', 'The current ratio fell to 1.20 and the quick ratio to 0.53. There was nothing to spare, and the money was needed for short-term bills.'],
  plant: ['New capacity suggests growth and confidence.', 'A long-term use was paid for with short-term money. The plant will also need more working capital, which has just been spent on it.'],
  bonds: ['Repaying debt on time, with a 5 percent premium, suggests strength.', 'Suppliers were already waiting for their money. They should be paid before bondholders, and no struggling company should pay a premium.'],
  div: ['Paying out 60 percent of the profit is generous to shareholders.', 'Owners come last in the order of payment. Here they were rewarded with money that suppliers were owed.'],
  inv: ['Money is coming back from outside investments into the business itself.', 'This is a long-term source, and a reasonable one. But 250,000 covers little of a 900,000 plant.'],
  profit: ['The company makes money: 400,000 for the year.', 'After dividends only 160,000 stayed in the business. We also do not know whether 400,000 is better or worse than the year before.'],
  sales: ['It is only a footnote, and sales have at least held steady.', 'With no growth, the plant needs explaining, debtors have no reason to rise, and purchases cannot have gone up.'],
};

live('c13-f2', ({ item }) => {
  const tone = (key) => (key === item ? 'h' : '');
  const svg = account(20, 14, 640, {
    title: 'Funds-flow statement', heads: ['Sources', 'Uses'], total: 1350000,
    left: [['Profit', 400000, tone('profit')], ['Decrease in working capital', 700000, tone('wc')], ['Investments sold', 250000, tone('inv')]],
    right: [['Bonds redeemed, 5% premium', 210000, tone('bonds')], ['Plant purchased', 900000, tone('plant')], ['Dividends paid', 240000, tone('div')]],
  }) + (item === 'sales' ? box(20, 184, 640, 28, 'row') : '') + T(30, 203, 'Note: sales were the same in both years.', item === 'sales' ? 'el k' : 'el', 'start');
  const [first, second] = readings[item];
  return [svg, `<b>First impression:</b> ${first}<br><b>Closer look:</b> ${second}`];
});

{
  const unit = 480 / 1110;
  const strip = (y, items) => {
    let x = 150;
    return items.map(([name, value, tone]) => {
      const width = value * unit;
      const svg = box(x, y, width - 2, 46, `seg ${tone}`, `${name}: ${fmt(value * 1000)}`) + T(x + width / 2, y + 20, name) + T(x + width / 2, y + 37, `${fmt(value)},000`, 'el k');
      x += width;
      return svg;
    }).join('');
  };
  still('c13-f3', T(20, 78, 'Money used', 'nl', 'start') + strip(50, [['Plant', 900, ''], ['Bonds', 210, 'g']])
    + T(20, 158, 'Where from', 'nl', 'start') + strip(130, [['Profit', 160, 'b'], ['Investm.', 250, 'b'], ['Working capital', 700, 'r']])
    + seg(150 + 410 * unit, 100, 150 + 410 * unit, 190, 'rule d')
    + T(150 + 205 * unit, 208, 'long-term sources 410,000', 'el b') + T(150 + 760 * unit, 208, 'short-term source 700,000', 'el r') + T(150, 32, 'long-term uses 1,110,000', 'el k', 'start'));
}

{
  const group = (x, name, a, b, target, word) => {
    const unit = 110;
    const row = (y, year, value, tone) => T(x, y + 19, year, 'el', 'start') + box(x + 50, y, value * unit, 28, `bar ${tone}`, `${name}, ${year}: ${value}`) + T(x + 58 + Math.max(value, target) * unit, y + 19, value.toFixed(2), 'el k', 'start');
    const mark = x + 50 + target * unit;
    return T(x, 24, name, 'nl', 'start') + row(56, 'Year 1', a, 'g') + row(100, 'Year 2', b, 'r') + seg(mark, 44, mark, 146, 'rule d') + T(mark, 164, `${word} ${target}`, 'el m');
  };
  still('c13-f4', group(20, 'Current ratio', 1.94, 1.2, 2, 'target about') + group(380, 'Quick ratio', 0.74, 0.53, 1, 'minimum')
    + T(20, 200, '1,940 ÷ 1,000 then 1,440 ÷ 1,200 (thousands)', 'el m', 'start') + T(380, 200, '740 ÷ 1,000 then 640 ÷ 1,200', 'el m', 'start'));
}
