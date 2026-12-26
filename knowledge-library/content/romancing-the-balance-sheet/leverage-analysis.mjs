import { T, box, fmt, live, seg, still } from '../figures.js';

{
  const rows = [['Sales', '100'], ['Variable costs', '−20'], ['Contribution', '80', 1], ['Operating fixed costs', '−60'], ['PBIT', '20', 1], ['Interest (financial fixed cost)', '−16'], ['PBT', '4', 1]];
  let svg = '';
  rows.forEach(([name, value, key], i) => {
    const y = 40 + i * 40;
    if (key) svg += box(30, y - 20, 330, 32, 'row');
    svg += T(42, y, name, key ? 'nl' : 'el', 'start') + T(348, y, value, key ? 'nl' : 'el', 'end');
  });
  const brace = (from, to, x) => `<path class="axis" d="M364,${from}H${x}V${to}H364"/>`;
  svg += brace(118, 192, 392) + T(404, 150, 'Operating leverage', 'nl', 'start') + T(404, 170, '80 ÷ 20 = 4', 'nl r', 'start');
  svg += brace(200, 276, 392) + T(404, 234, 'Financial leverage', 'nl', 'start') + T(404, 254, '20 ÷ 4 = 5', 'nl r', 'start');
  svg += T(404, 60, 'Combined leverage', 'nl', 'start') + T(404, 80, '80 ÷ 4 = 4 × 5 = 20', 'nl r', 'start');
  still('c12-f1', svg);
}

live('c12-f2', ({ vc, ofc, int, g }) => {
  const line = (sales) => {
    const contribution = sales * (100 - vc) / 100;
    return [sales, sales - contribution, contribution, ofc, contribution - ofc, int, contribution - ofc - int];
  };
  const [old, now] = [line(100), line(100 + g)];
  const names = ['Sales', 'Variable costs', 'Contribution', 'Operating fixed costs', 'PBIT', 'Interest', 'PBT'];
  let svg = T(300, 24, 'Last year', 'nl', 'end') + T(400, 24, 'New year', 'nl', 'end') + seg(20, 34, 410, 34);
  names.forEach((name, i) => {
    const y = 60 + i * 36;
    const key = i === 2 || i === 4 || i === 6;
    if (key) svg += box(20, y - 18, 390, 26, 'row');
    svg += T(30, y, name, key ? 'el k' : 'el', 'start') + T(300, y, fmt(old[i], 1), key ? 'el k' : 'el', 'end') + T(400, y, fmt(now[i], 1), key ? 'el k' : 'el', 'end');
  });
  const [c, pbit, pbt] = [old[2], old[4], old[6]];
  const ok = pbit > 0 && pbt > 0;
  const show = (y, name, value) => T(440, y, name, 'el m', 'start') + T(440, y + 28, value, 'big', 'start');
  svg += show(70, 'Operating leverage', ok ? fmt(c / pbit, 2) : '-') + show(145, 'Financial leverage', ok ? fmt(pbit / pbt, 2) : '-') + show(220, 'Combined leverage', ok ? fmt(c / pbt, 2) : '-');
  const text = ok
    ? `${fmt(c / pbt, 2)} × ${fmt(g)}% = <b>${fmt(c / pbt * g, 1)}%</b>, so PBT should move from ${fmt(pbt, 1)} to <b>${fmt(now[6], 1)}</b>. The full calculation gives the same figure.${now[6] < 0 ? ' The profit has become a loss.' : ''}`
    : '<b>No profit to magnify.</b> These costs leave no profit in the first year, so the multiples have no useful meaning. Reduce a cost to continue.';
  return [svg, text];
});

{
  const cell = (x, y, tone, name, verdict, note) => box(x, y, 255, 112, `seg ${tone}`) + T(x + 127, y + 34, name, 'nl') + T(x + 127, y + 60, verdict, 'el k') + T(x + 127, y + 84, note);
  still('c12-f3', T(262, 24, 'High operating leverage', 'nl') + T(530, 24, 'Low operating leverage', 'nl') + T(262, 42, 'late break-even', 'el m') + T(530, 42, 'early break-even', 'el m')
    + T(66, 108, 'High\nfinancial\nleverage', 'nl') + T(66, 228, 'Low\nfinancial\nleverage', 'nl')
    + cell(135, 56, 'r', 'Type I', 'Excessively risky', 'should not have borrowed') + cell(402, 56, 'b', 'Type IV', '✓ Best combination', 'can afford to borrow, and does')
    + cell(135, 178, '', 'Type III', 'Sensible', 'rightly avoids borrowing') + cell(402, 178, 'g', 'Type II', 'Safe but slow', 'could borrow, but does not')
    + T(330, 316, 'Column: set mainly by the industry. Row: chosen by management.', 'el m'));
}
