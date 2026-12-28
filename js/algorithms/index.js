import { runAStar } from './astar.js';
import { runDijkstra } from './dijkstra.js';
import { runBFS } from './bfs.js';
import { runDFS } from './dfs.js';

export const ALGORITHM_ORDER = ['astar', 'dijkstra', 'bfs', 'dfs'];

export const ALGORITHMS = {
  astar: {
    id: 'astar',
    name: 'A* Search',
    shortName: 'A*',
    styleTag: 'Heads toward the finish',
    optimal: true,
    optimalityLabel: '✓ Shortest path',
    barColor: 'ochre',
    sketchSrc: './assets/illustrations/sketch-astar.svg',
    sketchAlt: 'Diagram showing steps taken so far combined with estimated steps remaining',
    sketchCaption: 'Adds steps taken + estimated steps left to pick the best next square.',
    quickFacts: [
      { label: 'Shortest route?', value: 'Yes, always' },
      { label: 'Search style', value: 'Guided by a goal guess' },
      { label: 'Feels like', value: 'Walking with a compass' },
      { label: 'Moves', value: 'Up, Down, Left, Right' }
    ],
    description: [
      'A* looks at how far it has travelled and estimates how far it still needs to go. It uses both to decide which square to try next.',
      'Picture walking across town to meet a friend: you head toward their neighborhood first, only detouring when a building blocks the street.',
      'Because its distance guess never overshoots the real walk on this grid, A* always finds a shortest route, usually checking fewer squares along the way.'
    ],
    code: `function aStar(walls, size, start, finish) {
  const open = new MinHeap((a, b) => a.f - b.f || a.h - b.h);
  const gScore = new Float64Array(size * size).fill(Infinity);
  const closed = new Uint8Array(size * size);
  const parent = new Map();

  const h0 = manhattan(start.r, start.c, finish.r, finish.c);
  gScore[key(start)] = 0;
  open.push({ ...start, g: 0, h: h0, f: h0 });

  while (!open.isEmpty()) {
    const curr = open.pop();
    const k = key(curr);
    if (closed[k]) continue;
    closed[k] = 1;

    if (curr.r === finish.r && curr.c === finish.c) {
      return reconstructPath(parent, key(start), key(finish), size);
    }

    for (const [nr, nc] of neighbors4(walls, size, curr.r, curr.c)) {
      const nk = cellKey(nr, nc, size);
      if (closed[nk]) continue;

      const nextG = curr.g + 1;
      if (nextG < gScore[nk]) {
        gScore[nk] = nextG;
        parent.set(nk, k);
        const h = manhattan(nr, nc, finish.r, finish.c);
        open.push({ r: nr, c: nc, g: nextG, h, f: nextG + h });
      }
    }
  }
  return []; // No route found
}`
  },

  dijkstra: {
    id: 'dijkstra',
    name: "Dijkstra's Algorithm",
    shortName: 'Dijkstra',
    styleTag: 'Spreads out evenly',
    optimal: true,
    optimalityLabel: '✓ Shortest path',
    barColor: 'sage',
    sketchSrc: './assets/illustrations/sketch-dijkstra.svg',
    sketchAlt: 'Diagram showing search spreading out in even circles from the start',
    sketchCaption: 'Checks the closest squares in every direction, like ripples on a pond.',
    quickFacts: [
      { label: 'Shortest route?', value: 'Yes, always' },
      { label: 'Search style', value: 'Even ripples outward' },
      { label: 'Feels like', value: 'Water spreading flat' },
      { label: 'Moves', value: 'Up, Down, Left, Right' }
    ],
    description: [
      'Dijkstra keeps track of how many steps it takes to reach each square. Every turn, it checks the closest unfinished square next.',
      'Imagine dropping a pebble into a still pond. The ripples spread evenly in all directions until one touches the finish flag.',
      'It does not guess where the finish is, so it explores more squares than A*. Still, it always finds a shortest route.'
    ],
    code: `function dijkstra(walls, size, start, finish) {
  const pq = new MinHeap((a, b) => a.dist - b.dist);
  const dist = new Float64Array(size * size).fill(Infinity);
  const visited = new Uint8Array(size * size);
  const parent = new Map();

  dist[key(start)] = 0;
  pq.push({ ...start, dist: 0 });

  while (!pq.isEmpty()) {
    const curr = pq.pop();
    const k = key(curr);
    if (visited[k]) continue;
    visited[k] = 1;

    if (curr.r === finish.r && curr.c === finish.c) {
      return reconstructPath(parent, key(start), key(finish), size);
    }

    for (const [nr, nc] of neighbors4(walls, size, curr.r, curr.c)) {
      const nk = cellKey(nr, nc, size);
      const nextDist = curr.dist + 1;
      if (nextDist < dist[nk]) {
        dist[nk] = nextDist;
        parent.set(nk, k);
        pq.push({ r: nr, c: nc, dist: nextDist });
      }
    }
  }
  return []; // No route found
}`
  },

  bfs: {
    id: 'bfs',
    name: 'Breadth-First Search (BFS)',
    shortName: 'BFS',
    styleTag: 'Checks ring by ring',
    optimal: true,
    optimalityLabel: '✓ Shortest path',
    barColor: 'sage',
    sketchSrc: './assets/illustrations/sketch-bfs.svg',
    sketchAlt: 'Diagram showing squares checked in order: Start, Ring 1, Ring 2, then Finish',
    sketchCaption: 'Finishes checking nearby squares before stepping one ring farther out.',
    quickFacts: [
      { label: 'Shortest route?', value: 'Yes, always' },
      { label: 'Search style', value: 'Nearby squares first' },
      { label: 'Feels like', value: 'A neat waiting line' },
      { label: 'Moves', value: 'Up, Down, Left, Right' }
    ],
    description: [
      'BFS explores nearby squares first, then gradually moves farther away until it finds the finish.',
      'It checks every square 1 step away, then 2 steps away, then 3, waiting its turn in a fair line from front to back.',
      'Since every step costs the same on this grid, the first time BFS spots the finish is guaranteed to be the shortest route.'
    ],
    code: `function bfs(walls, size, start, finish) {
  const queue = [start];
  let head = 0; // Fast front pointer instead of Array.shift()
  const seen = new Uint8Array(size * size);
  const parent = new Map();
  seen[key(start)] = 1;

  while (head < queue.length) {
    const curr = queue[head++];
    if (curr.r === finish.r && curr.c === finish.c) {
      return reconstructPath(parent, key(start), key(finish), size);
    }

    for (const [nr, nc] of neighbors4(walls, size, curr.r, curr.c)) {
      const nk = cellKey(nr, nc, size);
      if (!seen[nk]) {
        seen[nk] = 1;
        parent.set(nk, key(curr));
        queue.push({ r: nr, c: nc });
      }
    }
  }
  return []; // No route found
}`
  },

  dfs: {
    id: 'dfs',
    name: 'Depth-First Search (DFS)',
    shortName: 'DFS',
    styleTag: 'Dives down one hall',
    optimal: false,
    optimalityLabel: '✗ Not shortest path',
    barColor: 'terra',
    sketchSrc: './assets/illustrations/sketch-dfs.svg',
    sketchAlt: 'Diagram showing a path diving deep down a corridor until hitting a dead end',
    sketchCaption: 'Follows one path as far as it goes, then backs up at dead ends.',
    quickFacts: [
      { label: 'Shortest route?', value: 'No (can detour)' },
      { label: 'Search style', value: 'Deep down one path' },
      { label: 'Feels like', value: 'Exploring a dark hall' },
      { label: 'Moves', value: 'Up, Down, Left, Right' }
    ],
    description: [
      'DFS picks a direction and keeps walking as far as it can. Only when it hits a dead end does it back up and try a new turn.',
      'Think of following one hallway in a maze until you reach a brick wall, then retracing your footsteps to the last fork.',
      'Important: DFS does NOT guarantee the shortest route. It stops at the first working path it bumps into, which can be a long detour.'
    ],
    code: `function dfs(walls, size, start, finish) {
  const stack = [{ ...start, depth: 0 }];
  const visited = new Uint8Array(size * size);
  const parent = new Map();

  while (stack.length > 0) {
    const curr = stack.pop();
    const k = key(curr);
    if (visited[k]) continue;
    visited[k] = 1;

    if (curr.r === finish.r && curr.c === finish.c) {
      return reconstructPath(parent, key(start), key(finish), size);
    }

    // Reverse neighbor order so Up is tried first
    const nextList = neighbors4(walls, size, curr.r, curr.c).reverse();
    for (const [nr, nc] of nextList) {
      const nk = cellKey(nr, nc, size);
      if (!visited[nk]) {
        parent.set(nk, k);
        stack.push({ r: nr, c: nc, depth: curr.depth + 1 });
      }
    }
  }
  return []; // No route found
}`
  }
};

const RUNNERS = {
  astar: runAStar,
  dijkstra: runDijkstra,
  bfs: runBFS,
  dfs: runDFS
};

export function runPathfindingAlgorithm(algoId, walls, size, start, finish) {
  const runner = RUNNERS[algoId];
  if (!runner) {
    throw new Error(`Unknown pathfinding algorithm: ${algoId}`);
  }
  return runner(walls, size, start, finish);
}
