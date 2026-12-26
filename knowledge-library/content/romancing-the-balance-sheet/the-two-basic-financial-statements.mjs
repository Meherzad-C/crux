import { $, T, account, box, fmt, live, seg, stack, still } from '../figures.js';

{
  const cell = (x, y, tone, name, what) => box(x, y, 250, 84, `seg ${tone}`) + T(x + 125, y + 36, name, 'nl') + T(x + 125, y + 58, what);
  still('c2-f1', T(265, 26, 'Profit & Loss account', 'nl') + T(535, 26, 'Balance Sheet', 'nl')
    + T(265, 44, 'for a period', 'el m') + T(535, 44, 'as on a date', 'el m')
    + T(68, 104, 'Money in', 'nl') + T(68, 122, '(credit)', 'el m') + T(68, 204, 'Money out', 'nl') + T(68, 222, '(debit)', 'el m')
    + cell(140, 60, 'b', 'Income', 'sales, interest, dividends') + cell(410, 60, 'b', 'Liability', 'capital, loans, creditors')
    + cell(140, 160, 'r', 'Expense', 'materials, salaries, rent') + cell(410, 160, 'r', 'Asset', 'machinery, debtors, stock'));
}

{
  const slips = [
    ['Salaries and wages paid', 'E', 'Salaries', 'Money went out for work already done, so it has been consumed.'],
    ['Goods and services sold', 'I', 'Sales', 'Money came in, and you do not have to give it back.'],
    ['Equipment purchased', 'A', 'Equipment', 'Money went out for something that is still there to use.'],
    ['Loan taken from the bank', 'L', 'Bank loan', 'Money came in, but it has to be repaid.'],
    ['Interest paid on the loan', 'E', 'Interest', 'It pays for the use of money during a period that has passed.'],
    ['Dividends received on shares you own', 'I', 'Dividends', 'Money came in that is yours to keep.'],
    ['Shares of another company bought', 'A', 'Investments', 'Money went out, and you still own the shares.'],
    ['Rent and electricity paid', 'E', 'Rent, power', 'The month and the electricity have been used up.'],
    ['Owner puts money into the business', 'L', 'Capital', 'The business owes this money to its owner, a separate party.'],
    ['Travelling costs paid', 'E', 'Travelling', 'The trip is over, so the spending has been consumed.'],
  ];
  const names = { E: 'an expense', I: 'an income', L: 'a liability', A: 'an asset' };
  const log = $('c2-f2-log');
  let next = 3;

  function render() {
    const placed = (kind) => slips.slice(0, next).filter((slip) => slip[1] === kind)
      .map((slip) => [slip[2], '', slip === slips[next - 1] && next > 3 ? 'h' : '']);
    $('c2-f2-svg').innerHTML = account(60, 12, 560, { title: 'Profit & Loss account', left: placed('E'), right: placed('I'), rows: 4 })
      + account(60, 180, 560, { title: 'Balance Sheet', heads: ['Liabilities', 'Assets'], left: placed('L'), right: placed('A'), rows: 3 });
    const done = next === slips.length;
    $('c2-slip').textContent = done ? 'The box is empty. Both statements are ready.' : `Slip ${next + 1} of ${slips.length}: ${slips[next][0]}`;
    for (const button of document.querySelectorAll('#c2-ans [data-a]')) button.disabled = done;
  }

  $('c2-ans').addEventListener('click', (event) => {
    const answer = event.target.closest('[data-a]')?.dataset.a;
    if (!answer || next === slips.length) return;
    const [, right, , why] = slips[next];
    if (answer === right) {
      next += 1;
      log.innerHTML = `<b>Yes, ${names[right]}.</b> ${why}`;
      render();
    } else {
      const inward = right === 'I' || right === 'L';
      const same = inward === (answer === 'I' || answer === 'L');
      log.innerHTML = same
        ? `<b>Close.</b> The direction is right. Now ask ${inward ? 'whether the money has to be given back.' : 'whether the thing bought has been used up.'}`
        : `<b>Not quite.</b> Money ${inward ? 'came in' : 'went out'} here, so it is ${inward ? 'an income or a liability' : 'an expense or an asset'}.`;
    }
  });
  $('c2-reset').addEventListener('click', () => {
    next = 3;
    log.textContent = 'Three slips are placed. Where does the next one go?';
    render();
    $('c2-ans').querySelector('button').focus();
  });
  log.textContent = 'Three slips are placed. Where does the next one go?';
  render();
}

live('c2-f3', ({ day, life }) => {
  const [left, width] = [50, 500];
  const scale = (d) => left + d / 365 * width;
  const used = Math.min(life, 365 - day);
  const start = scale(day);
  const end = Math.min(662, scale(day + life));
  const cut = scale(365);
  const expense = 1000 * used / life;
  let svg = `${seg(left, 112, 662, 112, 'rule k')}${seg(cut, 34, cut, 136, 'rule d')}`;
  svg += T(left, 132, '1 Jan', 'tk') + T(cut, 152, '31 Dec: Balance Sheet date', 'el r') + T(655, 132, 'next year', 'tk', 'end');
  svg += box(start, 66, Math.max(2, Math.min(end, cut) - start), 30, 'bar r', 'Used by the year end');
  if (end > cut) svg += box(cut + 1, 66, Math.max(3, end - cut - 1), 30, 'bar b', 'Still unused');
  svg += box(50, 178, 12, 12, 'bar r') + T(70, 188, `Expense ${fmt(expense)}`, 'el k', 'start');
  svg += box(210, 178, 12, 12, 'bar b') + T(230, 188, `Asset ${fmt(1000 - expense)}`, 'el k', 'start');
  const verdict = used >= life ? 'fully used by 31 December, so the entire 1,000 is an <b>expense</b>.'
    : used === 0 ? 'untouched on 31 December, so the entire 1,000 is an <b>asset</b>.'
      : `partly used: <b>${fmt(expense)}</b> is an expense and <b>${fmt(1000 - expense)}</b> is an asset.`;
  return [svg, `After ${used} of its ${life} days, the item is ${verdict}`];
});

still('c2-f4', T(230, 20, 'Sources: 172,546', 'nl') + T(510, 20, 'Uses: 172,546', 'nl')
  + stack(140, 32, 180, 285, [['Share capital', 3509, 'r'], ['Reserves', 59503, 'r'], ['Loans', 45063, 'b'], ['Current liabilities', 64471, 'g']], { side: 'l' })
  + stack(420, 32, 180, 285, [['Fixed assets', 54447, ''], ['Investments', 19079, ''], ['Current assets', 99020, 'g']]));
