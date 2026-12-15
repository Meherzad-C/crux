import { drawDiagram as renderDiagram, drawSequence as renderSequence, text as svgTxt } from './diagram.js?v=2';

export { text as svgTxt, escapeText as esc } from './diagram.js?v=2';

export function drawDiagram(id, spec) {
  renderDiagram(document.getElementById(id), spec);
}

export function drawSeq(id, spec) {
  renderSequence(document.getElementById(id), spec);
}

export function arrowDefs(id) {
  const colors = { a: '--ink', r: '--red', b: '--blue' };
  const markers = Object.entries(colors).map(([suffix, color]) => `
    <marker id="${id}-${suffix}" viewBox="0 0 10 10" refX="10" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto">
      <path d="M0,0L10,5L0,10z" fill="var(${color})"/>
    </marker>`);
  return `<defs>${markers.join('')}</defs>`;
}

export function cellRow(x, y, values, options = {}) {
  const { w: width = 40, h: height = 36, i0: firstIndex = 0 } = options;
  return values.map((value, index) => {
    const tone = options.cls?.(value, index) ?? '';
    const left = x + index * width;
    const middle = left + width / 2;
    const labelClass = `cv${tone === 'k' ? ' w' : ''}${options.mono ? ' mono' : ''}`;
    const label = svgTxt(middle, y + height / 2 + 5, value, labelClass);
    const indexLabel = Array.isArray(options.idx) ? options.idx[index] : firstIndex + index;
    const indexText = options.idx === false ? '' : svgTxt(middle, y - 6, indexLabel, 'ix');
    return `<rect class="nd ce ${tone}" x="${left}" y="${y}" width="${width}" height="${height}"/>${label}${indexText}`;
  }).join('');
}

export function drawGraph(id, spec) {
  const svg = document.getElementById(id);
  const defaultRadius = spec.r ?? 17;
  const nodes = new Map(spec.nodes.map(node => [node.id, node]));
  const shapes = [arrowDefs(id)];
  const labels = [];
  svg.setAttribute('viewBox', `0 0 ${spec.w} ${spec.h}`);

  for (const edge of spec.edges ?? []) {
    const from = nodes.get(edge.a);
    const to = nodes.get(edge.b);
    const length = Math.hypot(to.x - from.x, to.y - from.y);
    const ux = (to.x - from.x) / length;
    const uy = (to.y - from.y) / length;
    const fromRadius = from.r ?? defaultRadius;
    const toRadius = (to.r ?? defaultRadius) + (edge.dir ? 2 : 0);
    const x1 = (from.x + ux * fromRadius).toFixed(1);
    const y1 = (from.y + uy * fromRadius).toFixed(1);
    const x2 = (to.x - ux * toRadius).toFixed(1);
    const y2 = (to.y - uy * toRadius).toFixed(1);
    const tone = edge.cls === 'r' || edge.cls === 'b' ? edge.cls : '';
    const marker = edge.dir ? ` marker-end="url(#${id}-${tone || 'a'})"` : '';
    shapes.push(`<line class="ge ${edge.cls ?? ''}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"${marker}/>`);
    if (edge.label !== undefined && edge.label !== '') {
      const offset = edge.lo ?? 13;
      const x = ((from.x + to.x) / 2 - uy * offset).toFixed(1);
      const y = ((from.y + to.y) / 2 + ux * offset + 4).toFixed(1);
      labels.push(svgTxt(x, y, edge.label, `el ${tone}`));
    }
  }

  for (const node of spec.nodes) {
    const { x, y, r = defaultRadius } = node;
    shapes.push(`<circle class="gn ${node.cls ?? ''}" cx="${x}" cy="${y}" r="${r}"/>`);
    labels.push(svgTxt(x, y + 4.5, node.label ?? node.id, 'nl'));
    if (node.sub !== undefined) {
      labels.push(svgTxt(x + (node.sx ?? 0), y + (node.sy ?? r + 16), node.sub, `el ${node.sc ?? ''}`));
    }
  }

  for (const note of spec.notes ?? []) {
    labels.push(svgTxt(note.x, note.y, note.text, `el ${note.r ? 'r' : note.c ?? ''}`, note.a));
  }
  svg.innerHTML = shapes.join('') + (spec.extra ?? '') + labels.join('');
}

for (const wrapper of document.querySelectorAll('.chapter-text .pre')) {
  const code = wrapper.querySelector('pre');
  const button = document.createElement('button');
  button.className = 'copy';
  button.type = 'button';
  button.textContent = 'Copy';
  let reset;
  button.addEventListener('click', async () => {
    clearTimeout(reset);
    try {
      await navigator.clipboard.writeText(code.innerText);
      button.textContent = 'Copied';
    } catch {
      button.textContent = 'Select and copy';
    }
    reset = setTimeout(() => { button.textContent = 'Copy'; }, 1600);
  });
  wrapper.prepend(button);
}
