import { esc, svgTxt } from '../../assets/figure-tools.js?v=3';

export { arrowDefs, cellRow, drawDiagram, drawGraph, drawSeq, esc, svgTxt } from '../../assets/figure-tools.js?v=3';

export const $ = (id) => document.getElementById(id);
export const D2R = Math.PI / 180;
export const R2D = 180 / Math.PI;

/** Format a number with a fixed number of decimals. */
export function fmt(value, digits = 0) {
  if (!Number.isFinite(value)) return '–';
  return value.toLocaleString('en-US', { minimumFractionDigits: digits, maximumFractionDigits: digits });
}

/** Wrap an angle to (−π, π]. */
export function wrap(angle) {
  let a = angle;
  while (a > Math.PI) a -= 2 * Math.PI;
  while (a <= -Math.PI) a += 2 * Math.PI;
  return a;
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

/** Plot frame with gridlines, ticks and axis labels. Returns scales, markup and a clip-path reference. */
export function frame(spec) {
  const { id, x, y, w, h, xr, yr, xt = [], yt = [], xl = '', yl = '', fx = String, fy = String } = spec;
  const sx = (v) => x + (v - xr[0]) / (xr[1] - xr[0]) * w;
  const sy = (v) => y + h - (v - yr[0]) / (yr[1] - yr[0]) * h;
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

/** A polyline in raw SVG coordinates. */
export function poly(points, cls = 'ln', extra = '') {
  if (!points.length) return '';
  const d = points.map(([px, py], index) => `${index ? 'L' : 'M'}${px.toFixed(1)},${py.toFixed(1)}`).join('');
  return `<path class="${cls}" d="${d}" ${extra}/>`;
}

/** A straight arrow using markers from arrowDefs(id): tone '' (ink), 'r' (accent) or 'b' (support). */
export function arrow(id, x1, y1, x2, y2, tone = '', cls = 'vec') {
  const marker = `${id}-${tone || 'a'}`;
  const vecTone = tone === 'r' ? '' : tone === 'b' ? ' b' : ' k';
  return `<line class="${cls}${vecTone}" x1="${(+x1).toFixed(1)}" y1="${(+y1).toFixed(1)}" x2="${(+x2).toFixed(1)}" y2="${(+y2).toFixed(1)}" marker-end="url(#${marker})"/>`;
}

/**
 * A small top-view aircraft glyph centred at (x, y). Heading is measured in screen
 * terms: 0 points right, positive turns clockwise (screen y grows downwards).
 */
export function craft(x, y, heading, size = 14, cls = 'craft') {
  const deg = heading * R2D;
  const s = size / 14;
  return `<path class="${cls}" transform="translate(${x.toFixed(1)},${y.toFixed(1)}) rotate(${deg.toFixed(1)}) scale(${s.toFixed(3)})" d="M14,0 L4,-2 L2,-13 L-2,-13 L-3,-2 L-10,-2 L-12,-6 L-15,-6 L-14,0 L-15,6 L-12,6 L-10,2 L-3,2 L-2,13 L2,13 L4,2 Z"/>`;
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

/** Seeded pseudo-random generator (mulberry32) so illustrative noise is repeatable. */
export function rng(seed = 1) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Standard normal samples from a uniform generator (Box–Muller). */
export function gauss(rand) {
  let u = 0;
  while (u === 0) u = rand();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * rand());
}

/** Convert a pointer event to SVG viewBox coordinates. */
export function svgPoint(svg, event) {
  const point = svg.createSVGPoint();
  point.x = event.clientX;
  point.y = event.clientY;
  const matrix = svg.getScreenCTM();
  return matrix ? point.matrixTransform(matrix.inverse()) : { x: 0, y: 0 };
}

/**
 * Make SVG elements with data-handle draggable with pointer and arrow keys.
 * onMove(name, x, y) receives viewBox coordinates and should redraw.
 */
export function draggable(svg, onMove, step = 6) {
  let active = null;
  svg.addEventListener('pointerdown', (event) => {
    const target = event.target.closest('[data-handle]');
    if (!target) return;
    active = target.dataset.handle;
    svg.setPointerCapture(event.pointerId);
    event.preventDefault();
  });
  svg.addEventListener('pointermove', (event) => {
    if (!active) return;
    const p = svgPoint(svg, event);
    onMove(active, p.x, p.y);
  });
  const end = () => { active = null; };
  svg.addEventListener('pointerup', end);
  svg.addEventListener('pointercancel', end);
  svg.addEventListener('keydown', (event) => {
    const target = event.target.closest?.('[data-handle]');
    if (!target) return;
    const moves = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] };
    const move = moves[event.key];
    if (!move) return;
    event.preventDefault();
    const name = target.dataset.handle;
    onMove(name, Number(target.dataset.x) + move[0], Number(target.dataset.y) + move[1], true);
    svg.querySelector(`[data-handle="${name}"]`)?.focus();
  });
}

/** Rotation from the vehicle (NED) frame to the body frame; rows are the body axes in NED. */
export function Rvb(phi, theta, psi) {
  const [cf, sf, ct, st, cp, sp] = [Math.cos(phi), Math.sin(phi), Math.cos(theta), Math.sin(theta), Math.cos(psi), Math.sin(psi)];
  return [
    [ct * cp, ct * sp, -st],
    [sf * st * cp - cf * sp, sf * st * sp + cf * cp, sf * ct],
    [cf * st * cp + sf * sp, cf * st * sp - sf * cp, cf * ct],
  ];
}

/**
 * Oblique projection of north-east-down points onto the screen. Returns a function
 * mapping [n, e, d] to { x, y, far } where far sorts back-to-front.
 */
export function view3d({ cx, cy, scale, az = 35, el = 24 }) {
  const a = az * D2R;
  const e = el * D2R;
  return ([n, east, d]) => {
    const z = -d;
    const u = east * Math.cos(a) - n * Math.sin(a);
    const depth = east * Math.sin(a) + n * Math.cos(a);
    const v = z * Math.cos(e) + depth * Math.sin(e);
    return { x: cx + scale * u, y: cy - scale * v, far: depth * Math.cos(e) - z * Math.sin(e) };
  };
}

const AIRFRAME = [
  { cls: 'body', pts: [[1.8, 0, 0], [1.2, 0, -0.2], [-1.6, 0, -0.12], [-1.6, 0, 0.08], [1.2, 0, 0.2]] },
  { cls: 'body', pts: [[1.8, 0, 0], [1.2, -0.16, 0], [-1.6, -0.08, 0], [-1.6, 0.08, 0], [1.2, 0.16, 0]] },
  { cls: 'body', pts: [[0.45, -2.3, 0], [0.45, 0, 0], [-0.25, 0, 0], [-0.25, -2.3, 0]] },
  { cls: 'body', pts: [[0.45, 0, 0], [0.45, 2.0, 0], [-0.25, 2.0, 0], [-0.25, 0, 0]] },
  { cls: 'body h', pts: [[0.45, 2.0, 0], [0.45, 2.3, 0], [-0.25, 2.3, 0], [-0.25, 2.0, 0]] },
  { cls: 'body', pts: [[-1.2, -0.9, 0], [-1.2, 0.9, 0], [-1.6, 0.9, 0], [-1.6, -0.9, 0]] },
  { cls: 'body', pts: [[-1.15, 0, 0], [-1.6, 0, 0], [-1.65, 0, -0.75], [-1.4, 0, -0.75]] },
];

/**
 * Draw a simple aircraft (body axes: x nose, y right wing, z belly) at an attitude.
 * R is Rvb(phi, theta, psi); offset is an NED position; size scales the model.
 */
export function airframe3d(proj, R, offset = [0, 0, 0], size = 1) {
  const toV = ([x, y, z]) => [0, 1, 2].map((k) => offset[k] + size * (R[0][k] * x + R[1][k] * y + R[2][k] * z));
  return AIRFRAME.map((part) => {
    const pts = part.pts.map((p) => proj(toV(p)));
    return { cls: part.cls, pts, far: pts.reduce((sum, p) => sum + p.far, 0) / pts.length };
  }).sort((a, b) => b.far - a.far)
    .map((p) => `<path class="${p.cls}" d="M${p.pts.map((q) => `${q.x.toFixed(1)},${q.y.toFixed(1)}`).join('L')}Z"/>`).join('');
}

/** Map a body-frame vector to NED with Rvb's transpose. */
export function bodyToNed(R, [x, y, z]) {
  return [0, 1, 2].map((k) => R[0][k] * x + R[1][k] * y + R[2][k] * z);
}

/** Classic fourth-order Runge–Kutta step for dx/dt = f(x). */
export function rk4(f, x, dt) {
  const k1 = f(x);
  const k2 = f(x.map((v, i) => v + dt / 2 * k1[i]));
  const k3 = f(x.map((v, i) => v + dt / 2 * k2[i]));
  const k4 = f(x.map((v, i) => v + dt * k3[i]));
  return x.map((v, i) => v + dt / 6 * (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i]));
}
