import { DIRS, cellKey } from '../utils/helpers.js';

export function generateRecursiveBacktrackingMaze(size, start, finish) {
  const total = size * size;
  const walls = new Uint8Array(total).fill(1);
  const visited = new Uint8Array(total);
  const carveSteps = [];

  const sr = start.r % 2 === 1 ? start.r : Math.min(size - 2, Math.max(1, start.r + 1));
  const sc = start.c % 2 === 1 ? start.c : Math.min(size - 2, Math.max(1, start.c + 1));
  const startAnchor = cellKey(sr, sc, size);

  const stack = [{ r: sr, c: sc }];
  visited[startAnchor] = 1;
  walls[startAnchor] = 0;
  carveSteps.push(startAnchor);

  const jumps = [
    [-2, 0],
    [0, 2],
    [2, 0],
    [0, -2]
  ];

  while (stack.length > 0) {
    const curr = stack[stack.length - 1];
    const neighbors = [];

    for (let i = 0; i < 4; i++) {
      const nr = curr.r + jumps[i][0];
      const nc = curr.c + jumps[i][1];
      if (nr >= 1 && nr < size - 1 && nc >= 1 && nc < size - 1) {
        const nIdx = cellKey(nr, nc, size);
        if (!visited[nIdx]) {
          neighbors.push({
            r: nr,
            c: nc,
            idx: nIdx,
            midIdx: cellKey(curr.r + jumps[i][0] / 2, curr.c + jumps[i][1] / 2, size)
          });
        }
      }
    }

    if (neighbors.length > 0) {
      const chosen = neighbors[Math.floor(Math.random() * neighbors.length)];
      visited[chosen.idx] = 1;
      walls[chosen.midIdx] = 0;
      walls[chosen.idx] = 0;
      carveSteps.push(chosen.midIdx);
      carveSteps.push(chosen.idx);
      stack.push({ r: chosen.r, c: chosen.c });
    } else {
      stack.pop();
    }
  }

  const ensureConnected = (pos) => {
    const idx = cellKey(pos.r, pos.c, size);
    if (walls[idx]) {
      walls[idx] = 0;
      carveSteps.push(idx);
    }

    let hasOpenNeighbor = false;
    for (let d = 0; d < 4; d++) {
      const nr = pos.r + DIRS[d][0];
      const nc = pos.c + DIRS[d][1];
      if (nr >= 0 && nr < size && nc >= 0 && nc < size && !walls[cellKey(nr, nc, size)]) {
        hasOpenNeighbor = true;
        break;
      }
    }

    if (!hasOpenNeighbor) {
      for (let d = 0; d < 4; d++) {
        const nr = pos.r + DIRS[d][0];
        const nc = pos.c + DIRS[d][1];
        if (nr >= 0 && nr < size && nc >= 0 && nc < size) {
          const nIdx = cellKey(nr, nc, size);
          walls[nIdx] = 0;
          carveSteps.push(nIdx);
          break;
        }
      }
    }
  };

  ensureConnected(start);
  ensureConnected(finish);

  return { walls, carveSteps };
}
