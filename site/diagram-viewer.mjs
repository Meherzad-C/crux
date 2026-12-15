const surfaces = document.querySelectorAll('.chapter-text .diagram-surface');
const viewer = document.createElement('dialog');

if (surfaces.length && typeof viewer.showModal === 'function') {
  viewer.className = 'diagram-viewer';
  viewer.setAttribute('aria-labelledby', 'diagram-viewer-title');
  viewer.innerHTML = `
    <header class="diagram-viewer__toolbar">
      <h2 class="diagram-viewer__title" id="diagram-viewer-title">Diagram</h2>
      <div class="diagram-viewer__actions">
        <button type="button" data-zoom>Zoom in</button>
        <button type="button" data-close autofocus>Close</button>
      </div>
    </header>
    <div class="diagram-viewer__viewport" tabindex="0" role="region" aria-label="Enlarged diagram"></div>`;

  const viewport = viewer.querySelector('.diagram-viewer__viewport');
  const zoom = viewer.querySelector('[data-zoom]');
  const close = viewer.querySelector('[data-close]');
  const placeholder = document.createElement('div');
  placeholder.setAttribute('aria-hidden', 'true');
  let active;

  function openDiagram(surface, trigger) {
    if (active || !trigger.getClientRects().length) return;

    active = { surface, trigger };
    const { width, height } = surface.getBoundingClientRect();
    placeholder.style.aspectRatio = `${width} / ${height}`;
    surface.before(placeholder);
    surface.after(viewer);

    // Keep the original diagram and its event listeners, SVG IDs, and local styles.
    viewport.append(surface);
    viewer.removeAttribute('data-zoomed');
    zoom.textContent = 'Zoom in';
    viewer.showModal();
    viewport.scrollTo(0, 0);
  }

  close.addEventListener('click', () => viewer.close());
  viewer.addEventListener('close', () => {
    const { surface, trigger } = active;
    placeholder.replaceWith(surface);
    viewer.remove();
    active = undefined;
    (trigger.getClientRects().length ? trigger : surface).focus({ preventScroll: true });
  });

  zoom.addEventListener('click', () => {
    const x = (viewport.scrollLeft + viewport.clientWidth / 2) / viewport.scrollWidth;
    const y = (viewport.scrollTop + viewport.clientHeight / 2) / viewport.scrollHeight;
    const zoomed = viewer.toggleAttribute('data-zoomed');
    zoom.textContent = zoomed ? 'Zoom out' : 'Zoom in';
    viewport.scrollTo(x * viewport.scrollWidth - viewport.clientWidth / 2, y * viewport.scrollHeight - viewport.clientHeight / 2);
  });

  for (const surface of surfaces) {
    const trigger = document.createElement('button');
    trigger.type = 'button';
    trigger.className = 'diagram-enlarge';
    trigger.setAttribute('aria-label', 'Enlarge diagram');
    trigger.setAttribute('aria-haspopup', 'dialog');
    surface.prepend(trigger);
    trigger.addEventListener('click', () => openDiagram(surface, trigger));

    if (!surface.querySelector('[data-diagram-interactive]')) {
      surface.setAttribute('data-tap-to-enlarge', '');
      surface.addEventListener('click', (event) => {
        if (!event.defaultPrevented && !event.target.closest('a, button')) openDiagram(surface, trigger);
      });
    }
  }
}
