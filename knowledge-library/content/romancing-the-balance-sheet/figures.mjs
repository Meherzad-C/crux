import { svgTxt } from '../../assets/figure-tools.js?v=3';

export { arrowDefs, drawDiagram } from '../../assets/figure-tools.js?v=3';

export const $ = (id) => document.getElementById(id);

/** Format a number with thousands separators and a true minus sign. */
export function fmt(value, digits = 0) {
  if (!Number.isFinite(value)) return '-';
  const rounded = Number(value.toFixed(digits)) || 0;
  return rounded.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: digits }).replace('-', '−');
}

export const T = (x, y, text, cls = 'el', anchor = 'middle') => svgTxt(x, y, text, cls, anchor);

/** A rectangle with a native tooltip. */
export function box(x, y, w, h, cls, title = '') {
  const safe = title.replace(/&/g, '&amp;').replace(/</g, '&lt;');
  return `<rect class="${cls}" x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${Math.max(0, w).toFixed(1)}" height="${Math.max(0, h).toFixed(1)}" rx="3">${safe && `<title>${safe}</title>`}</rect>`;
}

export const seg = (x1, y1, x2, y2, cls = 'rule') => `<line class="${cls}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`;

/**
 * A two-sided statement. Rows are [label, value, tone]; tone 'h' highlights the row.
 * Its height is 46 + 24 × rows, plus 26 with a total line.
 */
export function account(x, y, w, spec) {
  const { title, heads = ['Expenses', 'Incomes'], left, right, total } = spec;
  const mid = x + w / 2;
  const rows = spec.rows ?? Math.max(left.length, right.length);
  const bottom = y + 46 + rows * 24;
  let svg = T(mid, y + 12, title, 'nl') + box(x, y + 20, w, 24, 'hd');
  svg += T(x + 8, y + 36, heads[0], 'el k', 'start') + T(mid + 8, y + 36, heads[1], 'el k', 'start');
  [left, right].forEach((side, index) => side.forEach(([label, value, tone = ''], row) => {
    const start = index ? mid : x;
    const base = y + 62 + row * 24;
    if (tone === 'h') svg += box(start + 1, base - 16, w / 2 - 2, 22, 'row');
    const cls = `el ${tone === 'h' ? 'k' : tone}`;
    svg += T(start + 8, base, label, cls, 'start');
    if (value !== undefined && value !== '') svg += T(start + w / 2 - 8, base, typeof value === 'number' ? fmt(value) : value, cls, 'end');
  }));
  svg += seg(mid, y + 20, mid, bottom) + seg(x, bottom, x + w, bottom);
  if (total !== undefined) {
    svg += T(mid - 8, bottom + 18, fmt(total), 'el k', 'end') + T(x + w - 8, bottom + 18, fmt(total), 'el k', 'end');
    svg += seg(x, bottom + 26, x + w, bottom + 26);
  }
  return svg;
}

/** A proportional column. Items are [label, value, tone]. Thin segments are labelled at the side. */
export function stack(x, y, w, h, items, options = {}) {
  const total = options.total ?? items.reduce((sum, item) => sum + item[1], 0);
  let top = y;
  return items.filter((item) => item[1] > 0).map(([label, value, tone = '']) => {
    const height = value / total * h;
    const text = options.bare ? label : `${label} ${fmt(value)}`;
    const middle = top + height / 2 + 4;
    let svg = box(x, top + 1, w, height - 2, `seg ${tone}`, `${label}: ${fmt(value)}`);
    if (height >= 17) svg += T(x + w / 2, middle, text, 'el');
    else svg += options.side === 'l' ? T(x - 8, middle, text, 'el', 'end') : T(x + w + 8, middle, text, 'el', 'start');
    top += height;
    return svg;
  }).join('');
}

/** Horizontal bars from a shared zero line. Rows are [label, value, tone, valueText]. */
export function bars(x, y, w, rows, options = {}) {
  const { lw = 150, step = 34, bh = 18, f = fmt } = options;
  const max = options.max ?? Math.max(0, ...rows.map((row) => row[1]));
  const min = options.min ?? Math.min(0, ...rows.map((row) => row[1]));
  const scale = (value) => x + lw + (Math.max(min, Math.min(max, value)) - min) / (max - min || 1) * w;
  const zero = scale(0);
  let svg = '';
  rows.forEach(([label, value, tone = '', text], index) => {
    const top = y + index * step;
    const end = scale(value);
    svg += T(x, top + bh / 2 + 4, label, 'el', 'start');
    svg += box(Math.min(zero, end), top, Math.abs(end - zero), bh, `bar ${tone}`, `${label}: ${text ?? f(value)}`);
    svg += T(Math.max(zero, end) + 7, top + bh / 2 + 4, text ?? f(value), 'el k', 'start');
  });
  return svg + seg(zero, y - 6, zero, y + rows.length * step - step + bh + 6, 'rule k');
}

/** Plot frame with gridlines and ticks. */
export function frame(spec) {
  const { x, y, w, h, xr, yr, xt, yt, xl, yl, fx = fmt, fy = fmt } = spec;
  const sx = (value) => x + (value - xr[0]) / (xr[1] - xr[0]) * w;
  const sy = (value) => y + h - (value - yr[0]) / (yr[1] - yr[0]) * h;
  let svg = xt.map((tick) => T(sx(tick), y + h + 17, fx(tick), 'tk')).join('');
  svg += yt.map((tick) => seg(x, sy(tick).toFixed(1), x + w, sy(tick).toFixed(1), 'grid') + T(x - 7, sy(tick) + 4, fy(tick), 'tk', 'end')).join('');
  svg += `<path class="axis" d="M${x},${y}V${y + h}H${x + w}"/>`;
  svg += T(x + w / 2, y + h + 36, xl, 'tk') + T(x, y - 10, yl, 'tk', 'start');
  return { sx, sy, svg };
}

export function plot(f, points, cls = '') {
  return `<path class="ln ${cls}" d="${points.map(([px, py], index) => `${index ? 'L' : 'M'}${f.sx(px).toFixed(1)},${f.sy(py).toFixed(1)}`).join('')}"/>`;
}

export const dot = (x, y, cls = '', r = 6) => `<circle class="dot ${cls}" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r}"/>`;

/** Draw a static figure. */
export function still(id, svg) {
  $(`${id}-svg`).innerHTML = svg;
}

/**
 * Connect a panel's sliders, choices and presets. The callback receives the current
 * state and returns [svg markup, log markup].
 */
export function live(id, render) {
  const panel = $(id);
  const inputs = [...panel.querySelectorAll('input[data-k]')];
  const choices = [...panel.querySelectorAll('.grp-b[data-k]')];
  const presets = [...panel.querySelectorAll('button[data-set]')];

  function update() {
    const state = {};
    for (const input of inputs) {
      state[input.dataset.k] = Number(input.value);
      input.nextElementSibling.textContent = fmt(Number(input.value), 2) + input.dataset.u;
    }
    for (const group of choices) state[group.dataset.k] = group.querySelector('[aria-pressed="true"]').dataset.v;
    for (const button of presets) {
      const match = parse(button).every(([key, value]) => state[key] === value);
      button.setAttribute('aria-pressed', String(match));
    }
    const [svg, log] = render(state);
    $(`${id}-svg`).innerHTML = svg;
    $(`${id}-log`).innerHTML = log;
  }

  const parse = (button) => button.dataset.set.split(',').map((pair) => {
    const [key, value] = pair.split('=');
    return [key, Number(value)];
  });

  for (const input of inputs) input.addEventListener('input', update);
  for (const button of presets) {
    button.addEventListener('click', () => {
      for (const [key, value] of parse(button)) panel.querySelector(`input[data-k="${key}"]`).value = value;
      update();
    });
  }
  for (const group of choices) {
    group.addEventListener('click', (event) => {
      const chosen = event.target.closest('button');
      if (!chosen) return;
      for (const button of group.querySelectorAll('button')) button.setAttribute('aria-pressed', String(button === chosen));
      update();
    });
  }
  update();
}
