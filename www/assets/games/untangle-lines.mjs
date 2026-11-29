import { loadState, saveState, makeElement, createGameFrame, bindBoardKeys, playTone } from './shared.mjs';

const W = 560;
const H = 400;

// Construct guaranteed planar graphs by building rings + non-crossing diagonals in planar (x,y), then scrambling onto a circle.
function makePlanarLevel(level) {
  const n = Math.min(14, 4 + level);
  const cx = W / 2;
  const cy = H / 2;
  const planar = [];
  const edges = [];

  // Place outer ring & inner ring so edges are cleanly planar
  const outerCount = Math.ceil(n * 0.65);
  const innerCount = n - outerCount;
  for (let i = 0; i < outerCount; i++) {
    const a = (i / outerCount) * Math.PI * 2 - Math.PI / 2;
    planar.push({ x: cx + Math.cos(a) * 165, y: cy + Math.sin(a) * 145 });
  }
  for (let i = 0; i < innerCount; i++) {
    const a = (i / Math.max(1, innerCount)) * Math.PI * 2 - Math.PI / 4;
    const radX = innerCount === 1 ? 0 : 72;
    const radY = innerCount === 1 ? 0 : 62;
    planar.push({ x: cx + Math.cos(a) * radX, y: cy + Math.sin(a) * radY });
  }

  for (let i = 0; i < outerCount; i++) edges.push([i, (i + 1) % outerCount]);
  if (innerCount >= 2) {
    for (let i = 0; i < innerCount; i++) {
      if (innerCount > 2 || i === 0) {
        const u = outerCount + i;
        const v = outerCount + ((i + 1) % innerCount);
        if (!wouldCross(planar, edges, u, v)) edges.push([u, v]);
      }
    }
  }
  const hasEdge = (u, v) => edges.some(e => (e[0] === u && e[1] === v) || (e[0] === v && e[1] === u));
  for (let i = 0; i < outerCount; i++) {
    if (innerCount > 0) {
      const target = outerCount + Math.floor((i * innerCount) / outerCount);
      if (!hasEdge(i, target) && !wouldCross(planar, edges, i, target)) edges.push([i, target]);
      if (i % 2 === 0 && innerCount > 1) {
        const target2 = outerCount + ((Math.floor((i * innerCount) / outerCount) + 1) % innerCount);
        if (!hasEdge(i, target2) && !wouldCross(planar, edges, i, target2)) edges.push([i, target2]);
      }
    }
  }

  // Rebuild edge list against the planar embedding so every level has a true zero-crossing target.
  const cleanEdges = [];
  for (const [u, v] of edges) {
    if (!wouldCross(planar, cleanEdges, u, v)) cleanEdges.push([u, v]);
  }

  // Scramble node order around a circle for the initial tangled state
  const order = Array.from({ length: n }, (_, i) => i);
  for (let i = order.length - 1; i > 0; i--) {
    const j = (i * 7 + level * 3) % (i + 1);
    [order[i], order[j]] = [order[j], order[i]];
  }
  const nodes = Array.from({ length: n }, () => ({ x: 0, y: 0 }));
  order.forEach((nodeIdx, pos) => {
    const angle = (pos / n) * Math.PI * 2;
    nodes[nodeIdx] = { x: cx + Math.cos(angle) * 150, y: cy + Math.sin(angle) * 140 };
  });

  // Ensure the scramble actually starts tangled; rotate scramble seed if not.
  let start = { nodes, planar, edges: cleanEdges };
  if (findCrossings(nodes, cleanEdges).count === 0 && cleanEdges.length > 3) {
    order.push(order.shift());
    order.forEach((nodeIdx, pos) => {
      const angle = (pos / n) * Math.PI * 2 + 0.35;
      nodes[nodeIdx] = { x: cx + Math.cos(angle) * 150, y: cy + Math.sin(angle) * 140 };
    });
  }

  return start;
}

function orient(a, b, c) {
  return (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x);
}

function segmentsCross(p1, p2, p3, p4) {
  const o1 = orient(p1, p2, p3);
  const o2 = orient(p1, p2, p4);
  const o3 = orient(p3, p4, p1);
  const o4 = orient(p3, p4, p2);
  return ((o1 > 0 && o2 < 0) || (o1 < 0 && o2 > 0)) && ((o3 > 0 && o4 < 0) || (o3 < 0 && o4 > 0));
}

function wouldCross(nodes, edges, u, v) {
  for (const [a, b] of edges) {
    if (a === u || a === v || b === u || b === v) continue;
    if (segmentsCross(nodes[u], nodes[v], nodes[a], nodes[b])) return true;
  }
  return false;
}

function findCrossings(nodes, edges) {
  const badEdges = new Set();
  let count = 0;
  for (let i = 0; i < edges.length; i++) {
    const [a, b] = edges[i];
    for (let j = i + 1; j < edges.length; j++) {
      const [c, d] = edges[j];
      if (a === c || a === d || b === c || b === d) continue;
      if (segmentsCross(nodes[a], nodes[b], nodes[c], nodes[d])) {
        count++;
        badEdges.add(i);
        badEdges.add(j);
      }
    }
  }
  return { count, badEdges };
}

const TOTAL_LEVELS = 10;
const root = document.getElementById('game-root');
if (root) {
  const saved = loadState('untangle-lines', { level: 1, cleared: [] });
  let level = Math.min(TOTAL_LEVELS, Math.max(1, saved.level || 1));
  let graph = makePlanarLevel(level);
  let history = [];
  let selectedNode = 0;
  let dragging = -1;

  const ui = createGameFrame(root, {
    title: 'Untangle Lines',
    stats: [
      { id: 'level', label: 'Level', value: `${level} / ${TOTAL_LEVELS}` },
      { id: 'crossings', label: 'Crossings', value: '0' },
      { id: 'cleared', label: 'Cleared', value: String(saved.cleared.length) }
    ],
    controls: [
      { id: 'undo', label: 'Undo', onClick: undo },
      { id: 'hint', label: 'Hint', onClick: showHint },
      { id: 'restart', label: 'Reset', onClick: () => startLevel(level) }
    ]
  });

  const select = makeElement('select', { class: 'game-select', 'aria-label': 'Select graph level' });
  for (let i = 1; i <= TOTAL_LEVELS; i++) select.append(makeElement('option', { value: String(i), text: `Level ${i}` }));
  select.value = String(level);
  select.addEventListener('change', () => startLevel(Number(select.value)));
  ui.footerControls.append(select);

  const canvas = makeElement('canvas', { class: 'game-canvas', width: W, height: H });
  const ctx = canvas.getContext('2d');
  ui.board.append(canvas);

  function toBoardCoords(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: Math.max(24, Math.min(W - 24, ((event.clientX - rect.left) / rect.width) * W)),
      y: Math.max(24, Math.min(H - 24, ((event.clientY - rect.top) / rect.height) * H))
    };
  }

  canvas.addEventListener('pointerdown', (event) => {
    const pt = toBoardCoords(event);
    let best = -1;
    let bestDist = 30;
    graph.nodes.forEach((node, idx) => {
      const d = Math.hypot(node.x - pt.x, node.y - pt.y);
      if (d < bestDist) { bestDist = d; best = idx; }
    });
    if (best !== -1) {
      history.push(graph.nodes.map(n => ({ ...n })));
      dragging = best;
      selectedNode = best;
      canvas.setPointerCapture(event.pointerId);
      ui.board.focus();
      playTone('tap');
      draw();
    }
  });

  canvas.addEventListener('pointermove', (event) => {
    if (dragging === -1) return;
    const pt = toBoardCoords(event);
    graph.nodes[dragging].x = pt.x;
    graph.nodes[dragging].y = pt.y;
    draw();
  });

  function finishDrag() {
    if (dragging === -1) return;
    dragging = -1;
    const { count } = findCrossings(graph.nodes, graph.edges);
    playTone(count === 0 ? 'match' : 'drop');
    checkWin();
    draw();
  }
  canvas.addEventListener('pointerup', finishDrag);
  canvas.addEventListener('pointercancel', finishDrag);

  function checkWin(silent = false) {
    const { count } = findCrossings(graph.nodes, graph.edges);
    if (count === 0) {
      if (!saved.cleared.includes(level)) saved.cleared.push(level);
      saveState('untangle-lines', { level, cleared: saved.cleared });
      ui.setStatus(`Level ${level} untangled! Zero edge crossings.`);
      const buttons = [];
      if (level < TOTAL_LEVELS) buttons.push({ label: `Next: Level ${level + 1}`, onClick: () => startLevel(level + 1) });
      buttons.push({ label: 'Replay', onClick: () => startLevel(level) });
      ui.celebrateWin(`Level ${level} untangled!`, buttons, 3);
    } else if (!silent) {
      ui.setStatus(`${count} edge crossing${count === 1 ? '' : 's'} remaining.`);
    }
  }

  function startLevel(num) {
    level = num;
    graph = makePlanarLevel(level);
    history = [];
    selectedNode = 0;
    dragging = -1;
    select.value = String(level);
    ui.hideBanner();
    saveState('untangle-lines', { level, cleared: saved.cleared });
    const { count } = findCrossings(graph.nodes, graph.edges);
    ui.setStatus(`Level ${level} ready with ${count} crossings. Drag nodes until every line clears.`);
    draw();
  }

  function undo() {
    if (!history.length) return;
    graph.nodes = history.pop();
    ui.hideBanner();
    ui.setStatus('Restored previous node position.');
    draw();
  }

  function showHint() {
    // Move the node farthest from its planar target onto its planar layout position
    let best = 0;
    let maxD = -1;
    graph.nodes.forEach((node, i) => {
      const d = Math.hypot(node.x - graph.planar[i].x, node.y - graph.planar[i].y);
      if (d > maxD) { maxD = d; best = i; }
    });
    history.push(graph.nodes.map(n => ({ ...n })));
    graph.nodes[best] = { ...graph.planar[best] };
    selectedNode = best;
    const { count } = findCrossings(graph.nodes, graph.edges);
    ui.setStatus(`Hint moved node ${best + 1} (${count} crossing${count === 1 ? '' : 's'} left).`);
    checkWin(true);
    draw();
  }

  bindBoardKeys(ui.board, (event) => {
    const step = event.shiftKey ? 24 : 12;
    if (event.key.toLowerCase() === 'n') { selectedNode = (selectedNode + 1) % graph.nodes.length; draw(); return true; }
    if (event.key.toLowerCase() === 'p') { selectedNode = (selectedNode + graph.nodes.length - 1) % graph.nodes.length; draw(); return true; }
    if (!['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(event.key)) return false;
    history.push(graph.nodes.map(n => ({ ...n })));
    const node = graph.nodes[selectedNode];
    if (event.key === 'ArrowUp') node.y = Math.max(24, node.y - step);
    if (event.key === 'ArrowDown') node.y = Math.min(H - 24, node.y + step);
    if (event.key === 'ArrowLeft') node.x = Math.max(24, node.x - step);
    if (event.key === 'ArrowRight') node.x = Math.min(W - 24, node.x + step);
    checkWin();
    draw();
    return true;
  });

  function draw() {
    const { count, badEdges } = findCrossings(graph.nodes, graph.edges);
    ui.setStat('level', `${level} / ${TOTAL_LEVELS}`);
    ui.setStat('crossings', count);
    ui.setStat('cleared', saved.cleared.length);
    ui.actions.undo.disabled = history.length === 0;

    ctx.clearRect(0, 0, W, H);
    const bg = ctx.createRadialGradient(W * 0.5, H * 0.35, 40, W * 0.5, H * 0.5, 320);
    bg.addColorStop(0, '#4a2a78');
    bg.addColorStop(0.55, '#2d1648');
    bg.addColorStop(1, '#1a0c2e');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // soft vignette dots
    ctx.fillStyle = '#ffffff08';
    for (let i = 0; i < 28; i++) {
      const x = ((i * 97) % W);
      const y = ((i * 53) % H);
      ctx.beginPath();
      ctx.arc(x, y, 1.2 + (i % 3), 0, Math.PI * 2);
      ctx.fill();
    }

    graph.edges.forEach(([u, v], idx) => {
      const a = graph.nodes[u];
      const b = graph.nodes[v];
      const bad = badEdges.has(idx);
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.lineWidth = bad ? 3.4 : 2.8;
      ctx.strokeStyle = bad ? '#f472b6' : '#5eead4';
      ctx.shadowColor = bad ? '#f472b688' : '#5eead466';
      ctx.shadowBlur = bad ? 10 : 6;
      ctx.stroke();
      ctx.shadowBlur = 0;
    });

    graph.nodes.forEach((node, idx) => {
      const selected = idx === selectedNode;
      const r = selected ? 15 : 12;
      const glow = ctx.createRadialGradient(node.x - 3, node.y - 4, 2, node.x, node.y, r + 6);
      glow.addColorStop(0, selected ? '#fff7ad' : '#ffffff');
      glow.addColorStop(0.45, selected ? '#fbbf24' : '#e9d5ff');
      glow.addColorStop(1, selected ? '#d97706' : '#7c3aed');
      ctx.beginPath();
      ctx.arc(node.x, node.y, r + 4, 0, Math.PI * 2);
      ctx.fillStyle = selected ? '#fbbf2433' : '#a78bfa22';
      ctx.fill();
      ctx.beginPath();
      ctx.arc(node.x, node.y, r, 0, Math.PI * 2);
      ctx.fillStyle = glow;
      ctx.fill();
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = selected ? '#fef3c7' : '#ddd6fe';
      ctx.stroke();
    });
  }

  startLevel(level);
}
