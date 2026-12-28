import { DIRS, cellKey, manhattan, MinHeap, reconstructPath } from '../utils/helpers.js';

export function runAStar(walls, size, start, finish) {
  const startIdx = cellKey(start.r, start.c, size);
  const finishIdx = cellKey(finish.r, finish.c, size);
  const total = size * size;
  const steps = [];
  const nodeScores = new Map();
  const parent = new Map();

  const t0 = performance.now();
  let seq = 0;
  let found = false;
  let visitedCount = 0;

  const open = new MinHeap((a, b) => a.f - b.f || a.h - b.h || a.seq - b.seq);
  const gScore = new Float64Array(total).fill(Infinity);
  const closed = new Uint8Array(total);

  const hStart = manhattan(start.r, start.c, finish.r, finish.c);
  gScore[startIdx] = 0;
  const startScore = { g: 0, h: hStart, f: hStart };
  nodeScores.set(startIdx, startScore);
  open.push({ r: start.r, c: start.c, idx: startIdx, g: 0, h: hStart, f: hStart, seq: seq++ });
  steps.push({ type: 'frontier', r: start.r, c: start.c, idx: startIdx, scores: startScore });

  while (!open.isEmpty()) {
    const curr = open.pop();
    if (closed[curr.idx]) continue;
    closed[curr.idx] = 1;
    visitedCount++;
    steps.push({
      type: 'visit',
      r: curr.r,
      c: curr.c,
      idx: curr.idx,
      scores: { g: curr.g, h: curr.h, f: curr.f }
    });

    if (curr.idx === finishIdx) {
      found = true;
      break;
    }

    for (let d = 0; d < 4; d++) {
      const nr = curr.r + DIRS[d][0];
      const nc = curr.c + DIRS[d][1];
      if (nr < 0 || nr >= size || nc < 0 || nc >= size) continue;
      const nIdx = cellKey(nr, nc, size);
      if (walls[nIdx] || closed[nIdx]) continue;

      const tentativeG = curr.g + 1;
      if (tentativeG < gScore[nIdx]) {
        gScore[nIdx] = tentativeG;
        parent.set(nIdx, curr.idx);
        const h = manhattan(nr, nc, finish.r, finish.c);
        const f = tentativeG + h;
        const score = { g: tentativeG, h, f };
        nodeScores.set(nIdx, score);
        open.push({ r: nr, c: nc, idx: nIdx, g: tentativeG, h, f, seq: seq++ });
        steps.push({ type: 'frontier', r: nr, c: nc, idx: nIdx, scores: score });
      }
    }
  }

  const computeTimeMs = performance.now() - t0;
  let finalPath = [];

  if (found) {
    finalPath = reconstructPath(parent, startIdx, finishIdx, size);
    for (let i = 0; i < finalPath.length; i++) {
      const p = finalPath[i];
      steps.push({ type: 'path', r: p.r, c: p.c, idx: p.idx, pathIndex: i });
    }
    steps.push({ type: 'done', found: true });
  } else {
    steps.push({ type: 'no-path', found: false });
  }

  return {
    algoId: 'astar',
    steps,
    visitedCount,
    path: finalPath,
    pathLength: finalPath.length > 0 ? finalPath.length - 1 : 0,
    found,
    computeTimeMs,
    nodeScores
  };
}
