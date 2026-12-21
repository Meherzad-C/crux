import { esc, svgTxt } from '../../assets/figure-tools.js?v=3';

export { arrowDefs, cellRow, drawDiagram, drawGraph, drawSeq, esc, svgTxt } from '../../assets/figure-tools.js?v=3';

export const $ = (id) => document.getElementById(id);

/** Format a number with thousands separators and a fixed number of decimals. */
export function fmt(value, digits = 0) {
  if (!Number.isFinite(value)) return '–';
  return value.toLocaleString('en-US', { minimumFractionDigits: digits, maximumFractionDigits: digits });
}

/** Sample a function over [a, b]. Non-finite results are dropped. */
export function samples(f, a, b, n = 120) {
  const points = [];
  for (let index = 0; index <= n; index += 1) {
    const x = a + (b - a) * index / n;
    const y = f(x);
    if (Number.isFinite(y)) points.push([x, y]);
  }
  return points;
}

/**
 * Plot frame with gridlines, ticks and axis labels. Returns scale functions,
 * the frame markup and a clip-path reference that keeps curves inside the plot.
 * Set lx or ly for base-10 logarithmic axes.
 */
export function frame(spec) {
  const { id, x, y, w, h, xr, yr, xt = [], yt = [], xl = '', yl = '', fx = String, fy = String, lx = false, ly = false } = spec;
  const tx = (v) => (lx ? Math.log10(v) : v);
  const ty = (v) => (ly ? Math.log10(v) : v);
  const sx = (v) => x + (tx(v) - tx(xr[0])) / (tx(xr[1]) - tx(xr[0])) * w;
  const sy = (v) => y + h - (ty(v) - ty(yr[0])) / (ty(yr[1]) - ty(yr[0])) * h;
  const clipId = `${id}-clip`;
  let svg = `<clipPath id="${clipId}"><rect x="${x}" y="${y - 2}" width="${w + 2}" height="${h + 4}"/></clipPath>`;
  for (const t of xt) {
    const px = sx(t).toFixed(1);
    svg += `<line class="grid" x1="${px}" x2="${px}" y1="${y}" y2="${y + h}"/>${svgTxt(px, y + h + 16, fx(t), 'tk')}`;
  }
  for (const t of yt) {
    const py = sy(t).toFixed(1);
    svg += `<line class="grid" x1="${x}" x2="${x + w}" y1="${py}" y2="${py}"/>${svgTxt(x - 7, +py + 4, fy(t), 'tk', 'end')}`;
  }
  svg += `<path class="axis" d="M${x},${y}V${y + h}H${x + w}"/>`;
  if (xl) svg += svgTxt(x + w / 2, y + h + 36, xl, 'al');
  if (yl) svg += `<text class="al" transform="translate(${x - (spec.yo ?? 46)},${y + h / 2}) rotate(-90)" text-anchor="middle">${esc(yl)}</text>`;
  return { sx, sy, svg, clip: `clip-path="url(#${clipId})"` };
}

/** A polyline through data points, mapped with a frame's scales. */
export function line(f, points, cls = '') {
  if (!points.length) return '';
  const d = points.map(([px, py], index) => `${index ? 'L' : 'M'}${f.sx(px).toFixed(1)},${f.sy(py).toFixed(1)}`).join('');
  return `<path class="ln ${cls}" d="${d}" ${f.clip}/>`;
}

/** A straight arrow using markers from arrowDefs(id): tone '' (ink), 'r' (accent) or 'b' (support). */
export function arrow(id, x1, y1, x2, y2, tone = '', cls = 'vec') {
  const marker = `${id}-${tone || 'a'}`;
  const vecTone = tone === 'r' ? '' : tone === 'b' ? ' b' : ' k';
  return `<line class="${cls}${vecTone}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" marker-end="url(#${marker})"/>`;
}

/** Keep a set of toggle buttons in step with the selected value. */
export function pressGroup(buttons, value, key = 'v') {
  for (const button of buttons) button.setAttribute('aria-pressed', String(button.dataset[key] === String(value)));
}

/** Read a number input, clamping it to its min and max. Returns NaN when the field is empty or invalid. */
export function readNumber(input) {
  const value = Number.parseFloat(input.value);
  if (!Number.isFinite(value)) return Number.NaN;
  const min = input.min === '' ? -Infinity : Number(input.min);
  const max = input.max === '' ? Infinity : Number(input.max);
  return Math.min(max, Math.max(min, value));
}

/** Call fn whenever any of the inputs change. */
export function onInputs(ids, fn) {
  for (const id of ids) $(id).addEventListener('input', fn);
}
