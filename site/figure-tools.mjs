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
