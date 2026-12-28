import { cellKey, hasValidPath } from '../utils/helpers.js';

export function generateRandomSolvableMaze(size, start, finish) {
  const total = size * size;
  const startIdx = cellKey(start.r, start.c, size);
  const finishIdx = cellKey(finish.r, finish.c, size);

  for (let attempt = 0; attempt < 25; attempt++) {
    const density = attempt < 15 ? 0.28 : attempt < 21 ? 0.23 : 0.18;
    const walls = new Uint8Array(total);
    for (let i = 0; i < total; i++) {
      if (i === startIdx || i === finishIdx) continue;
      if (Math.random() < density) walls[i] = 1;
    }
    if (hasValidPath(walls, size, start, finish)) {
      return walls;
    }
  }

  const walls = new Uint8Array(total);
  for (let i = 0; i < total; i++) {
    if (i !== startIdx && i !== finishIdx && Math.random() < 0.2) {
      walls[i] = 1;
    }
  }

  let r = start.r;
  let c = start.c;
  while (r !== finish.r) {
    walls[cellKey(r, c, size)] = 0;
    r += r < finish.r ? 1 : -1;
  }
  while (c !== finish.c) {
    walls[cellKey(r, c, size)] = 0;
    c += c < finish.c ? 1 : -1;
  }

  return walls;
}
