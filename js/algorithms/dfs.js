import { DIRS, cellKey, reconstructPath } from '../utils/helpers.js';

export function runDFS(walls, size, start, finish) {
  const startIdx = cellKey(start.r, start.c, size);
  const finishIdx = cellKey(finish.r, finish.c, size);
  const total = size * size;
  const steps = [];
  const nodeScores = new Map();
  const parent = new Map();

  const t0 = performance.now();
  let found = false;
  let visitedCount = 0;

  const stack = [{ r: start.r, c: start.c, idx: startIdx, depth: 0 }];
  const visited = new Uint8Array(total);
  nodeScores.set(startIdx, { depth: 0 });
  steps.push({ type: 'frontier', r: start.r, c: start.c, idx: startIdx, scores: { depth: 0 } });

  while (stack.length > 0) {
    const curr = stack.pop();
    if (visited[curr.idx]) continue;
    visited[curr.idx] = 1;
    visitedCount++;
    steps.push({
      type: 'visit',
      r: curr.r,
      c: curr.c,
      idx: curr.idx,
      scores: { depth: curr.depth }
    });

    if (curr.idx === finishIdx) {
      found = true;
      break;
    }

    for (let d = 3; d >= 0; d--) {
      const nr = curr.r + DIRS[d][0];
      const nc = curr.c + DIRS[d][1];
      if (nr < 0 || nr >= size || nc < 0 || nc >= size) continue;
      const nIdx = cellKey(nr, nc, size);
      if (walls[nIdx] || visited[nIdx]) continue;

      parent.set(nIdx, curr.idx);
      const score = { depth: curr.depth + 1 };
      nodeScores.set(nIdx, score);
      stack.push({ r: nr, c: nc, idx: nIdx, depth: curr.depth + 1 });
      steps.push({ type: 'frontier', r: nr, c: nc, idx: nIdx, scores: score });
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
    algoId: 'dfs',
    steps,
    visitedCount,
    path: finalPath,
    pathLength: finalPath.length > 0 ? finalPath.length - 1 : 0,
    found,
    computeTimeMs,
    nodeScores
  };
}
