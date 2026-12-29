export const DIRS = [
  [-1, 0],
  [0, 1],
  [1, 0],
  [0, -1]
];

export const DEFAULT_SIZE = 25;
export const GRID_SIZES = [17, 25, 31];

export function cellKey(r, c, size) {
  return r * size + c;
}

export function manhattan(r1, c1, r2, c2) {
  return Math.abs(r1 - r2) + Math.abs(c1 - c2);
}

export class MinHeap {
  constructor(compareFn) {
    this.data = [];
    this.compare = compareFn;
  }

  get size() {
    return this.data.length;
  }

  isEmpty() {
    return this.data.length === 0;
  }

  push(item) {
    this.data.push(item);
    this._siftUp(this.data.length - 1);
  }

  pop() {
    if (this.data.length === 0) return undefined;
    const top = this.data[0];
    const last = this.data.pop();
    if (this.data.length > 0) {
      this.data[0] = last;
      this._siftDown(0);
    }
    return top;
  }

  _siftUp(idx) {
    while (idx > 0) {
      const parent = (idx - 1) >> 1;
      if (this.compare(this.data[idx], this.data[parent]) < 0) {
        [this.data[idx], this.data[parent]] = [this.data[parent], this.data[idx]];
        idx = parent;
      } else {
        break;
      }
    }
  }

  _siftDown(idx) {
    const n = this.data.length;
    while (true) {
      let smallest = idx;
      const left = (idx << 1) + 1;
      const right = left + 1;
      if (left < n && this.compare(this.data[left], this.data[smallest]) < 0) {
        smallest = left;
      }
      if (right < n && this.compare(this.data[right], this.data[smallest]) < 0) {
        smallest = right;
      }
      if (smallest !== idx) {
        [this.data[idx], this.data[smallest]] = [this.data[smallest], this.data[idx]];
        idx = smallest;
      } else {
        break;
      }
    }
  }
}

export function reconstructPath(parentMap, startIdx, finishIdx, size) {
  const path = [];
  let curr = finishIdx;
  const maxSteps = size * size + 5;
  let count = 0;

  while (curr !== undefined && curr !== null && count < maxSteps) {
    path.push({
      r: Math.floor(curr / size),
      c: curr % size,
      idx: curr
    });
    if (curr === startIdx) break;
    curr = parentMap.get(curr);
    count++;
  }

  path.reverse();
  return path.length > 0 && path[0].idx === startIdx ? path : [];
}

export function hasValidPath(walls, size, start, finish) {
  const startIdx = cellKey(start.r, start.c, size);
  const finishIdx = cellKey(finish.r, finish.c, size);
  const queue = [startIdx];
  let head = 0;
  const seen = new Uint8Array(size * size);
  seen[startIdx] = 1;

  while (head < queue.length) {
    const curr = queue[head++];
    if (curr === finishIdx) return true;
    const r = Math.floor(curr / size);
    const c = curr % size;
    for (let d = 0; d < 4; d++) {
      const nr = r + DIRS[d][0];
      const nc = c + DIRS[d][1];
      if (nr < 0 || nr >= size || nc < 0 || nc >= size) continue;
      const nIdx = cellKey(nr, nc, size);
      if (!walls[nIdx] && !seen[nIdx]) {
        seen[nIdx] = 1;
        queue.push(nIdx);
      }
    }
  }
  return false;
}

export function mapSpeedValue(speedValue) {
  if (speedValue >= 98) return { stepsPerSec: 2500, label: 'Max' };
  const ratio = (speedValue / 50) ** 2.1;
  const stepsPerSec = Math.max(4, Math.round(45 * ratio));
  const multiplier = (stepsPerSec / 45).toFixed(stepsPerSec < 90 ? 1 : 0);
  return { stepsPerSec, label: `${multiplier}x` };
}
