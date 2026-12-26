import { T, dot, fmt, frame, live, plot, seg } from '../figures.js';

live('c15-f1', ({ save, fee, loan }) => {
  const days = Math.ceil(loan / save);
  const span = Math.max(30, Math.ceil(days * 1.35 / 10) * 10);
  const f = frame({ x: 60, y: 34, w: 560, h: 220, xr: [0, span], yr: [0, loan * 1.3], xt: [0, 1, 2, 3, 4, 5].map((i) => i * span / 5), yt: [0, loan / 2, loan], xl: 'Days', yl: 'Savings, Rs' });
  let svg = f.svg + plot(f, [[0, loan], [span, loan]], 'd') + T(66, f.sy(loan) - 8, `amount borrowed each morning: ${loan}`, 'el', 'start');
  svg += plot(f, [[0, 0], [days, loan]], 'r') + seg(f.sx(days).toFixed(1), f.sy(loan).toFixed(1), f.sx(days).toFixed(1), 254, 'rule d') + dot(f.sx(days), f.sy(loan), 'r');
  svg += T(f.sx(days) - 8, 246, `day ${days}`, 'nl', 'end') + T((f.sx(days) + 620) / 2, 150, 'free of\nthe loan', 'el k');
  const rate = fee / loan * 365 * 100;
  const kept = fee * Math.max(0, 365 - days);
  return [svg, `The loan costs <b>${fmt(rate)}%</b> a year. Saving ${save === 1 ? 'Re' : 'Rs'} ${save} a day replaces it after <b>${days} days</b>. Over the rest of the year the vendor keeps Rs ${fmt(kept)} that would have gone to the lender.`];
});
