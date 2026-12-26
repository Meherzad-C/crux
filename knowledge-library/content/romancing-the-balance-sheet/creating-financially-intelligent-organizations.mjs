import { T, box, drawDiagram, live, seg } from '../figures.js';

drawDiagram('c14-f1-svg', {
  w: 680, h: 240,
  nodes: [
    { id: 'a', x: 110, y: 64, w: 180, h: 54, label: '1. Study roles\nand structure' },
    { id: 'b', x: 340, y: 64, w: 180, h: 54, label: '2. Train everyone,\nat every level' },
    { id: 'c', x: 570, y: 64, w: 180, h: 54, label: '3. Review the\naccounting system' },
    { id: 'd', x: 570, y: 178, w: 180, h: 54, label: '4. Right report to\nthe right person', hl: true },
    { id: 'e', x: 340, y: 178, w: 180, h: 54, label: '5. Teach people to\nact on reports', hl: true },
    { id: 'f', x: 110, y: 178, w: 180, h: 54, label: '6. Support, improve\nand certify' },
  ],
  edges: [
    { from: 'a', fs: 'r', to: 'b', ts: 'l' }, { from: 'b', fs: 'r', to: 'c', ts: 'l' }, { from: 'c', fs: 'b', to: 'd', ts: 't' },
    { from: 'd', fs: 'l', to: 'e', ts: 'r', r: true }, { from: 'e', fs: 'l', to: 'f', ts: 'r' },
  ],
});

const roles = {
  sales: ['Accept a low price?', 'Contribution\nper unit', 'Useful orders refused,\nor bad ones accepted', 'Any order with a positive contribution improves the bottom line, though there can be other reasons to refuse it. See Chapter 11.'],
  stores: ['How much stock\nto hold?', 'Working-capital cycle\nin days', 'Money tied up in\nidle stock', 'Stock above the optimum is a non-performing asset, and every asset has a cost. See Chapters 7 and 8.'],
  collect: ['Whom to chase,\nand when?', 'Debtors compared\nwith sales', 'Short of cash while\nprofitable', 'Debtors that rise while sales do not are a warning sign. See Chapter 13.'],
  hr: ['Salary or\nincentive?', 'Fixed and variable\nshare of cost', 'Pay that rises when\nsales fall', 'Fixed pay adds leverage, which helps while sales grow and hurts when they fall. See Chapter 10.'],
  projects: ['Start the project\nnow?', 'Long-term funds\navailable', 'Suppliers’ money\nlocked in buildings', 'Long-term assets need long-term money. If there is none, wait. See Chapters 8 and 9.'],
  ceo: ['Borrow to grow?', 'Operating and\nfinancial leverage', 'High risk on top\nof high risk', 'Borrow when operating leverage is low, and hold back when it is already high. See Chapter 12.'],
};

live('c14-f2', ({ role }) => {
  const [decision, number, risk, text] = roles[role];
  const cell = (x, head, body, tone) => T(x + 95, 38, head, 'el m') + box(x, 52, 190, 88, `seg ${tone}`) + T(x + 95, 101, body, 'nl');
  const arrow = (x) => `${seg(x, 96, x + 20, 96, 'rule k')}<path class="axis" d="M${x + 14},91L${x + 20},96L${x + 14},101"/>`;
  return [cell(20, 'Decision', decision, '') + arrow(217) + cell(244, 'Number to watch', number, 'r') + arrow(441) + cell(468, 'Without it', risk, 'g'), text];
});
