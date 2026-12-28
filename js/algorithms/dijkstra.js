import { DIRS, cellKey, MinHeap, reconstructPath } from '../utils/helpers.js';

export function runDijkstra(walls, size, start, finish) {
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

  const pq = new MinHeap((a, b) => a.dist - b.dist || a.seq - b.seq);
  const dist = new Float64Array(total).fill(Infinity);
  const visited = new Uint8Array(total);

  dist[startIdx] = 0;
  nodeScores.set(startIdx, { dist: 0 });
  pq.push({ r: start.r, c: start.c, idx: startIdx, dist: 0, seq: seq++ });
  steps.push({ type: 'frontier', r: start.r, c: start.c, idx: startIdx, scores: { dist: 0 } });

  while (!pq.isEmpty()) {
    const curr = pq.pop();
    if (visited[curr.idx]) continue;
    visited[curr.idx] = 1;
    visitedCount++;
    steps.push({
      type: 'visit',
      r: curr.r,
      c: curr.c,
      idx: curr.idx,
      scores: { dist: curr.dist }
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
      if (walls[nIdx] || visited[nIdx]) continue;

      const nextDist = curr.dist + 1;
      if (nextDist < dist[nIdx]) {
        dist[nIdx] = nextDist;
        parent.set(nIdx, curr.idx);
        const score = { dist: nextDist };
        nodeScores.set(nIdx, score);
        pq.push({ r: nr, c: nc, idx: nIdx, dist: nextDist, seq: seq++ });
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
    algoId: 'dijkstra',
    steps,
    visitedCount,
    path: finalPath,
    pathLength: finalPath.length > 0 ? finalPath.length - 1 : 0,
    found,
    computeTimeMs,
    nodeScores
  };
}
