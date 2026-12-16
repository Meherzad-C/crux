export { arrowDefs, drawDiagram, svgTxt } from '../../assets/figure-tools.js?v=3';
export { glsl } from '../../assets/shader-runtime.js';

const appearanceProperties = new Set([
  'cursor', 'fill', 'fill-opacity', 'image-rendering', 'isolation', 'mix-blend-mode',
  'opacity', 'pointer-events', 'stroke', 'stroke-dasharray', 'stroke-linecap', 'stroke-width',
]);
const styledFigure = '[data-figure-style]';

function applyFigureAppearance(element) {
  for (const declaration of element.dataset.figureStyle.split(';')) {
    const separator = declaration.indexOf(':');
    const property = declaration.slice(0, separator).trim();
    if (separator < 0 || !appearanceProperties.has(property)) continue;
    element.style.setProperty(property, declaration.slice(separator + 1).trim());
  }
}

// Draw routines replace SVG nodes when their controls change. Apply the source's
// appearance to each new node before paint, through the CSS properties it uses.
const chapter = document.querySelector('.chapter-text');
const observer = new MutationObserver((changes) => {
  for (const { addedNodes } of changes) {
    for (const node of addedNodes) {
      if (!(node instanceof Element)) continue;
      if (node.matches(styledFigure)) applyFigureAppearance(node);
      if (node.childElementCount) node.querySelectorAll(styledFigure).forEach(applyFigureAppearance);
    }
  }
});
observer.observe(chapter, { childList: true, subtree: true });
