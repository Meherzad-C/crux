const actorRadius = 18;
const cylinderRadius = 7;

export function escapeText(content) {
  return String(content).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

export function text(x, y, content, className, anchor = 'middle') {
  const lines = String(content).split('\n');
  const start = y - (lines.length - 1) * 7.5;
  const spans = lines.map((line, index) => `<tspan x="${x}" dy="${index ? 15 : 0}">${escapeText(line)}</tspan>`);
  return `<text class="${className}" x="${x}" y="${start}" text-anchor="${anchor}">${spans.join('')}</text>`;
}

function anchor(node, side, offset = 0) {
  const halfWidth = node.kind === 'actor' ? actorRadius : node.w / 2;
  const halfHeight = node.kind === 'actor' ? actorRadius : node.h / 2;
  const cap = node.kind === 'store' ? cylinderRadius : 0;
  switch (side) {
    case 'l': return [node.x - halfWidth, node.y + offset];
    case 'r': return [node.x + halfWidth, node.y + offset];
    case 't': return [node.x + offset, node.y - halfHeight - cap];
    case 'b': return [node.x + offset, node.y + halfHeight + cap];
    default: throw new Error(`Invalid diagram anchor: ${side}`);
  }
}

function route(edge, start, end) {
  const fromHorizontal = edge.fs === 'l' || edge.fs === 'r';
  const toHorizontal = edge.ts === 'l' || edge.ts === 'r';
  const [x1, y1] = start;
  const [x2, y2] = end;
  if (fromHorizontal && toHorizontal) {
    if (y1 === y2) return [start, end];
    const x = edge.mid ?? (x1 + x2) / 2;
    return [start, [x, y1], [x, y2], end];
  }
  if (!fromHorizontal && !toHorizontal) {
    if (x1 === x2) return [start, end];
    const y = edge.mid ?? (y1 + y2) / 2;
    return [start, [x1, y], [x2, y], end];
  }
  return [start, fromHorizontal ? [x2, y1] : [x1, y2], end];
}

function roundedPath(points) {
  let path = `M${points[0].join(',')}`;
  for (let index = 1; index < points.length - 1; index += 1) {
    const [ax, ay] = points[index - 1];
    const [bx, by] = points[index];
    const [cx, cy] = points[index + 1];
    const incoming = Math.hypot(bx - ax, by - ay);
    const outgoing = Math.hypot(cx - bx, cy - by);
    if (!incoming || !outgoing) continue;
    const radius = Math.min(8, incoming / 2, outgoing / 2);
    path += `L${bx - (bx - ax) * radius / incoming},${by - (by - ay) * radius / incoming}`;
    path += `Q${bx},${by} ${bx + (cx - bx) * radius / outgoing},${by + (cy - by) * radius / outgoing}`;
  }
  return `${path}L${points.at(-1).join(',')}`;
}

function edgeLabel(edge, points) {
  let longest = 0;
  let segment = 0;
  for (let index = 0; index < points.length - 1; index += 1) {
    const [ax, ay] = points[index];
    const [bx, by] = points[index + 1];
    const length = Math.hypot(bx - ax, by - ay);
    if (length > longest) {
      longest = length;
      segment = index;
    }
  }

  const labelSegment = edge.seg < points.length - 1 ? edge.seg : segment;
  const [ax, ay] = points[labelSegment];
  const [bx, by] = points[labelSegment + 1];
  const className = edge.r ? 'el r' : 'el';
  if (ay === by) {
    return text((ax + bx) / 2 + (edge.dx ?? 0), ay + (edge.ls === 'b' ? 18 : -8), edge.label, className);
  }
  const left = edge.ls === 'l';
  return text(ax + (left ? -9 : 9), (ay + by) / 2 + 4 + (edge.dy ?? 0), edge.label, className, left ? 'end' : 'start');
}

function markerId(svg, highlighted) {
  return `${svg.id}-arrow-${highlighted ? 'accent' : 'ink'}`;
}

function arrowMarkers(svg) {
  const markers = [false, true].map((highlighted) => `
    <marker id="${markerId(svg, highlighted)}" viewBox="0 0 10 10" refX="10" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto">
      <path d="M0,0L10,5L0,10z" fill="var(${highlighted ? '--accent' : '--panel-ink'})"/>
    </marker>`);
  return `<defs>${markers.join('')}</defs>`;
}

export function drawDiagram(svg, spec) {
  const nodes = new Map();
  const labels = [];
  const shapes = [];
  svg.setAttribute('viewBox', `0 0 ${spec.w} ${spec.h}`);

  for (const group of spec.groups ?? []) {
    shapes.push(`<rect class="grp" x="${group.x}" y="${group.y}" width="${group.w}" height="${group.h}" rx="12"/>`);
    if (group.label) {
      labels.push(text(group.lx ?? group.x + 16, group.ly ?? group.y + 24, group.label, 'gl', group.la ?? 'start'));
    }
  }

  for (const item of spec.nodes) {
    const { x, y, h, label, kind = 'box' } = item;
    const w = Math.max(item.w ?? 0, Math.ceil(Math.max(...label.split('\n').map((line) => line.length)) * 7.4 + 28));
    nodes.set(item.id, { x, y, w, h, kind });
    const className = `${kind === 'ext' ? 'ex' : 'nd'}${item.hl ? ' hl' : ''}`;
    if (kind === 'actor') {
      shapes.push(`<circle class="nd" cx="${x}" cy="${y}" r="${actorRadius}"/>`);
      if (item.ini) labels.push(text(x, y + 5, item.ini, 'nl'));
      else shapes.push(`<circle cx="${x}" cy="${y - 5}" r="4.5" fill="var(--panel-ink)"/><path d="M${x - 8},${y + 10}a8,7.5 0 0 1 16,0z" fill="var(--panel-ink)"/>`);
      if (item.ls === 'l' || item.ls === 'r') {
        const left = item.ls === 'l';
        labels.push(text(x + (left ? -1 : 1) * (actorRadius + 9), y + 4.5, label, 'el', left ? 'end' : 'start'));
      } else {
        const labelY = item.ls === 't' ? y - actorRadius - 8 : y + actorRadius + 17;
        labels.push(text(x, labelY, label, 'el'));
      }
    } else if (kind === 'store') {
      const top = y - h / 2;
      const left = x - w / 2;
      shapes.push(`<path class="${className} store" d="M${left},${top}v${h}a${w / 2},${cylinderRadius} 0 0 0 ${w},0v${-h}"/>`);
      shapes.push(`<ellipse class="${className} store" cx="${x}" cy="${top}" rx="${w / 2}" ry="${cylinderRadius}"/>`);
      labels.push(text(x, y + cylinderRadius / 2 + 4.5, label, 'nl'));
    } else {
      shapes.push(`<rect class="${className}" x="${x - w / 2}" y="${y - h / 2}" width="${w}" height="${h}" rx="9"/>`);
      labels.push(text(x, y + 4.5, label, 'nl'));
    }
  }

  for (const edge of spec.edges) {
    const start = anchor(nodes.get(edge.from), edge.fs, edge.fo);
    const end = anchor(nodes.get(edge.to), edge.ts, edge.tO);
    const points = route(edge, start, end);
    const arrow = edge.na ? '' : ` marker-end="url(#${markerId(svg, edge.r)})"`;
    shapes.push(`<path class="e${edge.r ? ' r' : ''}" d="${roundedPath(points)}"${arrow}/>`);
    if (edge.label) labels.push(edgeLabel(edge, points));
  }

  for (const note of spec.notes ?? []) {
    const tone = note.r ? 'r' : (note.c ?? '');
    labels.push(text(note.x, note.y, note.text, tone ? `el ${tone}` : 'el', note.a));
  }
  svg.innerHTML = arrowMarkers(svg) + shapes.join('') + labels.join('');
}

export function drawSequence(svg, spec) {
  const positions = new Map(spec.lanes.map((lane) => [lane.id, lane.x]));
  const shapes = [];
  const labels = [];
  svg.setAttribute('viewBox', `0 0 ${spec.w} ${spec.h}`);

  for (const { x, label } of spec.lanes) {
    const width = Math.ceil(label.length * 7.4 + 28);
    shapes.push(`<line x1="${x}" x2="${x}" y1="40" y2="${spec.h - 8}" stroke="var(--secondary)" stroke-dasharray="3 4"/>`);
    shapes.push(`<rect class="nd" x="${x - width / 2}" y="8" width="${width}" height="30" rx="6"/>`);
    labels.push(text(x, 28, label, 'nl'));
  }

  for (const message of spec.msgs ?? []) {
    const start = positions.get(message.f);
    const end = positions.get(message.t);
    const offset = end > start ? 3 : -3;
    const className = message.r ? 'r' : '';
    shapes.push(`<line class="e ${className}" x1="${start + offset}" y1="${message.y}" x2="${end - offset}" y2="${message.y}" marker-end="url(#${markerId(svg, message.r)})"/>`);
    if (message.label) {
      labels.push(text((start + end) / 2, message.y + (message.ls === 'b' ? 17 : -7), message.label, `el ${className}`));
    }
  }

  for (const mark of spec.marks ?? []) {
    const x = positions.get(mark.lane);
    const width = Math.ceil(mark.text.length * 7 + 22);
    shapes.push(`<rect class="nd${mark.r ? ' hl' : ''}" x="${x - width / 2}" y="${mark.y - 13}" width="${width}" height="26" rx="5"/>`);
    labels.push(text(x, mark.y + 4.5, mark.text, mark.r ? 'el r' : 'el'));
  }

  for (const note of spec.notes ?? []) {
    labels.push(text(note.x, note.y, note.text, note.r ? 'el r' : 'el', note.a));
  }
  svg.innerHTML = arrowMarkers(svg) + shapes.join('') + labels.join('');
}
