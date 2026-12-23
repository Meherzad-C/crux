import { $, arrow, arrowDefs, fmt, rng, svgTxt } from '../figures.js';

const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);

/* Distance from point p to segment v1-v2 (the book's D′). */
function segDist(v1, v2, p) {
  const d = [v2[0] - v1[0], v2[1] - v1[1]];
  const L2 = d[0] * d[0] + d[1] * d[1];
  if (L2 === 0) return dist(p, v1);
  const s = ((p[0] - v1[0]) * d[0] + (p[1] - v1[1]) * d[1]) / L2;
  if (s < 0) return dist(p, v1);
  if (s > 1) return dist(p, v2);
  return dist(p, [v1[0] + s * d[0], v1[1] + s * d[1]]);
}

/* Delaunay triangulation by Bowyer–Watson; returns triangles as index triples. */
function delaunay(pts) {
  const P = pts.slice();
  const big = 1e4;
  P.push([-big, -big], [big * 2, -big], [0, big * 2]);
  const n = pts.length;
  const circ = (t) => {
    const [a, b, c] = t.map((i) => P[i]);
    const d = 2 * (a[0] * (b[1] - c[1]) + b[0] * (c[1] - a[1]) + c[0] * (a[1] - b[1]));
    const ux = ((a[0] ** 2 + a[1] ** 2) * (b[1] - c[1]) + (b[0] ** 2 + b[1] ** 2) * (c[1] - a[1]) + (c[0] ** 2 + c[1] ** 2) * (a[1] - b[1])) / d;
    const uy = ((a[0] ** 2 + a[1] ** 2) * (c[0] - b[0]) + (b[0] ** 2 + b[1] ** 2) * (a[0] - c[0]) + (c[0] ** 2 + c[1] ** 2) * (b[0] - a[0])) / d;
    return { c: [ux, uy], r2: (a[0] - ux) ** 2 + (a[1] - uy) ** 2 };
  };
  let tris = [{ v: [n, n + 1, n + 2] }];
  tris[0].cc = circ(tris[0].v);
  for (let i = 0; i < n; i += 1) {
    const p = P[i];
    const bad = tris.filter((t) => (p[0] - t.cc.c[0]) ** 2 + (p[1] - t.cc.c[1]) ** 2 < t.cc.r2);
    const edges = [];
    for (const t of bad) {
      for (const [a, b] of [[t.v[0], t.v[1]], [t.v[1], t.v[2]], [t.v[2], t.v[0]]]) {
        const k = edges.findIndex(([x, y]) => (x === b && y === a) || (x === a && y === b));
        if (k >= 0) edges.splice(k, 1); else edges.push([a, b]);
      }
    }
    tris = tris.filter((t) => !bad.includes(t));
    for (const [a, b] of edges) {
      const t = { v: [a, b, i] };
      t.cc = circ(t.v);
      tris.push(t);
    }
  }
  return tris.filter((t) => t.v.every((k) => k < n));
}

/* Dijkstra on an adjacency list: returns node path from s to e. */
function dijkstra(nNodes, adj, s, e) {
  const d = new Array(nNodes).fill(Infinity);
  const prev = new Array(nNodes).fill(-1);
  const done = new Array(nNodes).fill(false);
  d[s] = 0;
  for (;;) {
    let u = -1;
    for (let i = 0; i < nNodes; i += 1) if (!done[i] && d[i] < Infinity && (u < 0 || d[i] < d[u])) u = i;
    if (u < 0 || u === e) break;
    done[u] = true;
    for (const [v, w] of adj[u]) if (d[u] + w < d[v]) { d[v] = d[u] + w; prev[v] = u; }
  }
  if (d[e] === Infinity) return null;
  const path = [];
  for (let v = e; v >= 0; v = prev[v]) path.unshift(v);
  return path;
}

/* Figure 1: Voronoi path planning */
{
  const id = 'c12-vor';
  let seed = 4;
  const X = (x) => 40 + x * 3;
  const Y = (y) => 310 - y * 3;
  function draw() {
    const k2 = Number($('c12-k2').value);
    const k1 = 1 - k2;
    $('c12-k2-out').textContent = `${fmt(k2, 2)} (k₁ = ${fmt(k1, 2)})`;
    const rand = rng(seed * 101);
    const Q = [];
    while (Q.length < 20) {
      const p = [10 + rand() * 180, 5 + rand() * 90];
      if (dist(p, [5, 50]) > 15 && dist(p, [195, 50]) > 15) Q.push(p);
    }
    const tris = delaunay(Q);
    const inBox = (c) => c[0] >= 0 && c[0] <= 200 && c[1] >= 0 && c[1] <= 100;
    const V = [];
    const triNode = tris.map((t) => {
      if (!inBox(t.cc.c)) return -1;
      V.push(t.cc.c);
      return V.length - 1;
    });
    const E = new Set();
    const edgeList = [];
    for (let i = 0; i < tris.length; i += 1) {
      for (let j = i + 1; j < tris.length; j += 1) {
        const shared = tris[i].v.filter((v) => tris[j].v.includes(v)).length;
        if (shared === 2 && triNode[i] >= 0 && triNode[j] >= 0) {
          const key = `${triNode[i]}-${triNode[j]}`;
          if (!E.has(key) && dist(V[triNode[i]], V[triNode[j]]) > 1e-6) { E.add(key); edgeList.push([triNode[i], triNode[j]]); }
        }
      }
    }
    const s = V.length;
    V.push([5, 50]);
    const e = V.length;
    V.push([195, 50]);
    for (const node of [s, e]) {
      const near = V.map((v, i) => [i, dist(v, V[node])]).filter(([i]) => i !== s && i !== e).sort((a, b) => a[1] - b[1]).slice(0, 3);
      for (const [i] of near) edgeList.push([node, i]);
    }
    const adj = V.map(() => []);
    const cost = (a, b) => {
      const D = Math.max(0.5, Math.min(...Q.map((p) => segDist(V[a], V[b], p))));
      return k1 * dist(V[a], V[b]) + k2 / D;
    };
    for (const [a, b] of edgeList) {
      const c = cost(a, b);
      adj[a].push([b, c]);
      adj[b].push([a, c]);
    }
    const path = dijkstra(V.length, adj, s, e);
    let svg = `<rect x="${X(0)}" y="${Y(100)}" width="600" height="300" fill="none" stroke="var(--line)"/>`;
    for (const [a, b] of edgeList) svg += `<line class="tree" x1="${X(V[a][0]).toFixed(1)}" y1="${Y(V[a][1]).toFixed(1)}" x2="${X(V[b][0]).toFixed(1)}" y2="${Y(V[b][1]).toFixed(1)}"/>`;
    for (const p of Q) svg += `<circle class="dot k" cx="${X(p[0]).toFixed(1)}" cy="${Y(p[1]).toFixed(1)}" r="3.5"/>`;
    let length = 0;
    let clearance = Infinity;
    if (path) {
      svg += `<path class="ln r" d="M${path.map((i) => `${X(V[i][0]).toFixed(1)},${Y(V[i][1]).toFixed(1)}`).join('L')}"/>`;
      for (let i = 1; i < path.length; i += 1) {
        length += dist(V[path[i - 1]], V[path[i]]);
        clearance = Math.min(clearance, ...Q.map((p) => segDist(V[path[i - 1]], V[path[i]], p)));
      }
    }
    svg += `<circle class="wp h" cx="${X(5)}" cy="${Y(50)}" r="6"/>` + svgTxt(X(5) + 10, Y(50) - 10, 'start', 'el r', 'start');
    svg += `<circle class="wp h" cx="${X(195)}" cy="${Y(50)}" r="6"/>` + svgTxt(X(195) - 10, Y(50) - 10, 'end', 'el r', 'end');
    $(id).innerHTML = svg;
    $('c12-vor-log').textContent = path
      ? `Graph: ${V.length - 2} Voronoi nodes, ${edgeList.length} edges. Path: ${path.length - 2} intermediate waypoints, length ${fmt(length, 0)} units, minimum clearance ${fmt(clearance, 1)} units.`
      : 'No path found through this graph. Try a new obstacle field.';
  }
  $('c12-k2').addEventListener('input', draw);
  $('c12-vseed').addEventListener('click', () => { seed += 1; draw(); });
  draw();
}

/* Figure 2: clearance geometry */
{
  const id = 'c12-dist';
  let s = arrowDefs(id);
  const v1 = [120, 150];
  const v2 = [460, 110];
  s += `<line class="ln" x1="${v1[0]}" y1="${v1[1]}" x2="${v2[0]}" y2="${v2[1]}"/>`;
  s += `<circle class="wp" cx="${v1[0]}" cy="${v1[1]}" r="5"/>` + svgTxt(v1[0] - 10, v1[1] + 4, 'v₁', 'nl', 'end');
  s += `<circle class="wp" cx="${v2[0]}" cy="${v2[1]}" r="5"/>` + svgTxt(v2[0] + 10, v2[1] + 18, 'v₂', 'nl', 'start');
  const p = [300, 40];
  const d = [v2[0] - v1[0], v2[1] - v1[1]];
  const sg = ((p[0] - v1[0]) * d[0] + (p[1] - v1[1]) * d[1]) / (d[0] ** 2 + d[1] ** 2);
  const w = [v1[0] + sg * d[0], v1[1] + sg * d[1]];
  s += `<circle class="dot k" cx="${p[0]}" cy="${p[1]}" r="4"/>` + svgTxt(p[0] + 10, p[1] + 4, 'p (obstacle)', 'el', 'start');
  s += `<line class="ln r d" x1="${p[0]}" y1="${p[1]}" x2="${w[0].toFixed(1)}" y2="${w[1].toFixed(1)}"/>`;
  s += `<circle class="dot" cx="${w[0].toFixed(1)}" cy="${w[1].toFixed(1)}" r="4"/>` + svgTxt(w[0] - 8, w[1] + 22, 'w(σ*)', 'el r', 'middle');
  s += svgTxt((p[0] + w[0]) / 2 - 8, (p[1] + w[1]) / 2, 'D', 'nl r', 'end');
  const p2 = [600, 60];
  s += `<circle class="dot k" cx="${p2[0]}" cy="${p2[1]}" r="4"/>` + svgTxt(p2[0] + 8, p2[1] - 8, 'p′', 'el', 'start');
  s += `<line class="ln b d" x1="${p2[0]}" y1="${p2[1]}" x2="${v2[0]}" y2="${v2[1]}"/>` + svgTxt(560, 108, 'σ* > 1: use ‖p′ − v₂‖', 'el b', 'start');
  s += svgTxt(300, 200, 'clearance D = minimum over all obstacles', 'el m');
  $(id).innerHTML = s;
}

/* Figure 3: RRT with smoothing */
{
  const id = 'c12-rrtfig';
  let seed = 2;
  let mapSeed = 1;
  const X = (x) => 40 + x * 3;
  const Y = (y) => 310 - y * 3;
  const S = [8, 8];
  const G = [192, 92];
  function makeMap() {
    const rand = rng(mapSeed * 37);
    const rects = [];
    for (let gx = 0; gx < 6; gx += 1) {
      for (let gy = 0; gy < 3; gy += 1) {
        if (rand() < 0.25) continue;
        const w = 14 + rand() * 12;
        const h = 14 + rand() * 12;
        const x = 18 + gx * 30 + rand() * (28 - w);
        const y = 6 + gy * 32 + rand() * (28 - h);
        rects.push([x, y, w, h]);
      }
    }
    return rects.filter(([x, y, w, h]) => !(S[0] > x - 5 && S[0] < x + w + 5 && S[1] > y - 5 && S[1] < y + h + 5) && !(G[0] > x - 5 && G[0] < x + w + 5 && G[1] > y - 5 && G[1] < y + h + 5));
  }
  const free = (rects, a, b) => {
    const n = Math.ceil(dist(a, b)) + 1;
    for (let i = 0; i <= n; i += 1) {
      const p = [a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n];
      if (p[0] < 0 || p[0] > 200 || p[1] < 0 || p[1] > 100) return false;
      for (const [x, y, w, h] of rects) if (p[0] > x && p[0] < x + w && p[1] > y && p[1] < y + h) return false;
    }
    return true;
  };
  function draw() {
    const D = Number($('c12-d').value);
    $('c12-d-out').textContent = `${D} units`;
    const rects = makeMap();
    const rand = rng(seed * 13 + D);
    const nodes = [S];
    const parent = [-1];
    let goalIdx = -1;
    let samples = 0;
    let rejected = 0;
    while (goalIdx < 0 && samples < 6000) {
      samples += 1;
      const p = [rand() * 200, rand() * 100];
      let best = 0;
      for (let i = 1; i < nodes.length; i += 1) if (dist(nodes[i], p) < dist(nodes[best], p)) best = i;
      const v = nodes[best];
      const L = dist(v, p);
      if (L < 1e-9) continue;
      const vp = L <= D ? p : [v[0] + (p[0] - v[0]) * D / L, v[1] + (p[1] - v[1]) * D / L];
      if (!free(rects, v, vp)) { rejected += 1; continue; }
      nodes.push(vp);
      parent.push(best);
      if (dist(vp, G) <= D && free(rects, vp, G)) {
        nodes.push(G);
        parent.push(nodes.length - 2);
        goalIdx = nodes.length - 1;
      }
    }
    let svg = `<rect x="${X(0)}" y="${Y(100)}" width="600" height="300" fill="none" stroke="var(--line)"/>`;
    for (const [x, y, w, h] of rects) svg += `<rect class="obst" x="${X(x).toFixed(1)}" y="${Y(y + h).toFixed(1)}" width="${(w * 3).toFixed(1)}" height="${(h * 3).toFixed(1)}"/>`;
    for (let i = 1; i < nodes.length; i += 1) svg += `<line class="tree" x1="${X(nodes[parent[i]][0]).toFixed(1)}" y1="${Y(nodes[parent[i]][1]).toFixed(1)}" x2="${X(nodes[i][0]).toFixed(1)}" y2="${Y(nodes[i][1]).toFixed(1)}"/>`;
    let rawLen = 0;
    let smLen = 0;
    let smooth = [];
    if (goalIdx >= 0) {
      const path = [];
      for (let v = goalIdx; v >= 0; v = parent[v]) path.unshift(nodes[v]);
      for (let i = 1; i < path.length; i += 1) rawLen += dist(path[i - 1], path[i]);
      // Algorithm 11: greedy smoothing
      smooth = [path[0]];
      let i = 0;
      let j = 1;
      while (j < path.length - 1) {
        if (!free(rects, smooth[i], path[j + 1])) { smooth.push(path[j]); i += 1; }
        j += 1;
      }
      smooth.push(path.at(-1));
      for (let k = 1; k < smooth.length; k += 1) smLen += dist(smooth[k - 1], smooth[k]);
      svg += `<path class="ln b d" d="M${path.map((p) => `${X(p[0]).toFixed(1)},${Y(p[1]).toFixed(1)}`).join('L')}"/>`;
      svg += `<path class="ln r" d="M${smooth.map((p) => `${X(p[0]).toFixed(1)},${Y(p[1]).toFixed(1)}`).join('L')}"/>`;
    }
    svg += `<circle class="wp h" cx="${X(S[0])}" cy="${Y(S[1])}" r="6"/>` + svgTxt(X(S[0]) + 10, Y(S[1]) - 8, 'start', 'el r', 'start');
    svg += `<circle class="wp h" cx="${X(G[0])}" cy="${Y(G[1])}" r="6"/>` + svgTxt(X(G[0]) - 10, Y(G[1]) + 18, 'goal', 'el r', 'end');
    $(id).innerHTML = svg;
    $('c12-rrtfig-log').textContent = goalIdx >= 0
      ? `Tree: ${nodes.length} nodes from ${samples} samples (${rejected} rejected by collisions). Raw path ${fmt(rawLen, 0)} units with ${Math.round(rawLen / D)} segments; smoothed path ${fmt(smLen, 0)} units with ${smooth.length - 2} intermediate waypoints. Straight-line distance ${fmt(dist(S, G), 0)}.`
      : `No path found in ${samples} samples. Try another tree or map.`;
  }
  $('c12-d').addEventListener('input', draw);
  $('c12-rseed').addEventListener('click', () => { seed += 1; draw(); });
  $('c12-rmap').addEventListener('click', () => { mapSeed += 1; draw(); });
  draw();
}

/* Figure 4: return-map coverage */
{
  const id = 'c12-cover';
  const W = 100;
  const H = 60;
  const cell = 2;
  const nx = W / cell;
  const ny = H / cell;
  const L = 5;
  const obst = [[25, 15, 12, 22], [55, 35, 20, 10], [70, 5, 8, 18]];
  const inObst = (p) => p[0] < 0 || p[0] > W || p[1] < 0 || p[1] > H || obst.some(([x, y, w, h]) => p[0] > x && p[0] < x + w && p[1] > y && p[1] < y + h);
  const segFree = (a, b) => { for (let i = 0; i <= 5; i += 1) if (inObst([a[0] + (b[0] - a[0]) * i / 5, a[1] + (b[1] - a[1]) * i / 5])) return false; return true; };
  function draw() {
    const th = Number($('c12-th').value) * Math.PI / 180;
    const steps = Number($('c12-steps').value);
    $('c12-th-out').textContent = `${Math.round(th * 180 / Math.PI)}°`;
    $('c12-steps-out').textContent = `${steps}`;
    const rand = rng(9);
    const ret = Array.from({ length: nx * ny }, () => 1 + 0.05 * rand());
    const idx = (p) => Math.min(nx - 1, Math.max(0, Math.floor(p[0] / cell))) + nx * Math.min(ny - 1, Math.max(0, Math.floor(p[1] / cell)));
    const visit = (p) => {
      const cx = Math.floor(p[0] / cell);
      const cy = Math.floor(p[1] / cell);
      for (let dx = -1; dx <= 1; dx += 1) for (let dy = -1; dy <= 1; dy += 1) {
        const x = cx + dx;
        const y = cy + dy;
        if (x >= 0 && x < nx && y >= 0 && y < ny) ret[x + nx * y] -= 0.2;
      }
    };
    let p = [5, 5];
    let hdg = 0;
    const track = [p];
    let tree = [];
    const choices = [-th, 0, th];
    for (let k = 0; k < steps; k += 1) {
      let best = null;
      tree = [];
      for (const a of choices) for (const b of choices) for (const c of choices) {
        let q = p;
        let h = hdg;
        let ok = true;
        let value = 0;
        const branch = [p];
        for (const dh of [a, b, c]) {
          h += dh;
          const nq = [q[0] + L * Math.cos(h), q[1] + L * Math.sin(h)];
          if (!segFree(q, nq)) { ok = false; break; }
          value += ret[idx(nq)];
          branch.push(nq);
          q = nq;
        }
        if (ok) {
          tree.push(branch);
          if (!best || value > best.value) best = { value, first: a };
        }
      }
      if (!best) { hdg += Math.PI; continue; }
      hdg += best.first;
      p = [p[0] + L * Math.cos(hdg), p[1] + L * Math.sin(hdg)];
      visit(p);
      track.push(p);
    }
    const s = 3.1;
    const ox = 20;
    const oy = 60;
    const X = (x) => ox + x * s;
    const Y = (y) => oy + (H - y) * s;
    const rx = 350;
    let svg = '';
    // Return map
    const minR = Math.min(...ret);
    for (let j = 0; j < ny; j += 1) for (let i = 0; i < nx; i += 1) {
      const v = (ret[i + nx * j] - minR) / (1.05 - minR || 1);
      svg += `<rect x="${(rx + i * cell * s).toFixed(1)}" y="${(oy + (H - (j + 1) * cell) * s).toFixed(1)}" width="${(cell * s + 0.3).toFixed(1)}" height="${(cell * s + 0.3).toFixed(1)}" fill="var(--red)" opacity="${(0.85 * (1 - Math.max(0, Math.min(1, v)))).toFixed(2)}"/>`;
    }
    svg += `<rect x="${rx}" y="${oy}" width="${W * s}" height="${H * s}" fill="none" stroke="var(--line)"/>`;
    for (const [x, y, w, h] of obst) {
      svg += `<rect class="obst" x="${X(x).toFixed(1)}" y="${Y(y + h).toFixed(1)}" width="${(w * s).toFixed(1)}" height="${(h * s).toFixed(1)}"/>`;
      svg += `<rect class="obst" x="${(rx + x * s).toFixed(1)}" y="${Y(y + h).toFixed(1)}" width="${(w * s).toFixed(1)}" height="${(h * s).toFixed(1)}"/>`;
    }
    svg += `<rect x="${ox}" y="${oy}" width="${W * s}" height="${H * s}" fill="none" stroke="var(--line)"/>`;
    svg += `<path class="ln b" d="M${track.map((q) => `${X(q[0]).toFixed(1)},${Y(q[1]).toFixed(1)}`).join('L')}" opacity="0.7"/>`;
    for (const br of tree) svg += `<path class="ln r thin" d="M${br.map((q) => `${X(q[0]).toFixed(1)},${Y(q[1]).toFixed(1)}`).join('L')}"/>`;
    svg += `<circle class="dot" cx="${X(p[0]).toFixed(1)}" cy="${Y(p[1]).toFixed(1)}" r="4"/>`;
    svg += svgTxt(ox + W * s / 2, 40, 'flight path and look-ahead tree', 'el') + svgTxt(rx + W * s / 2, 40, 'return map (stronger colour = visited more)', 'el');
    $(id).innerHTML = svg;
    const visited = ret.filter((v, i) => v < 0.95).length;
    const freeCells = ret.length - ret.filter((v, i) => inObst([(i % nx + 0.5) * cell, (Math.floor(i / nx) + 0.5) * cell])).length;
    $('c12-cover-log').textContent = `After ${steps} cycles (${fmt(steps * L, 0)} units flown), ${fmt(Math.min(100, visited / freeCells * 100), 0)}% of free cells have been seen at least once; the most-visited cell has been seen ${Math.round((1.05 - minR) / 0.2)} times.`;
  }
  $('c12-th').addEventListener('input', draw);
  $('c12-steps').addEventListener('input', draw);
  draw();
}
