import { ALGORITHM_ORDER } from '../algorithms/index.js';

export function getStatusDisplay(status, noRoute) {
  if (status === 'generating') return { text: 'Carving', tone: 'ochre' };
  if (status === 'running') return { text: 'Wandering…', tone: 'terra' };
  if (status === 'paused') return { text: 'Hold on', tone: 'ochre' };
  if (status === 'done') {
    return noRoute ? { text: 'Dead end', tone: 'terra' } : { text: 'Found it!', tone: 'sage' };
  }
  return { text: 'Ready', tone: 'ink' };
}

export function formatInspectorScore(scores, algoId) {
  if (!scores) return 'Hover a visited square to inspect';
  if (algoId === 'astar') {
    return `so far ${scores.g}, guess ${scores.h}, total ${scores.f}`;
  }
  if (algoId === 'dfs') {
    return `depth:${scores.depth} steps`;
  }
  return `${scores.dist} steps from Start`;
}

function joinNames(names) {
  if (names.length === 1) return names[0];
  if (names.length === 2) return `${names[0]} and ${names[1]}`;
  return `${names.slice(0, -1).join(', ')}, and ${names[names.length - 1]}`;
}

export function buildCompareTakeaways(results, algorithms) {
  const entries = ALGORITHM_ORDER.map((id) => results[id]).filter(Boolean);
  if (entries.length === 0) return [];

  const minVisited = Math.min(...entries.map((e) => e.visitedCount));
  const fewestNames = entries
    .filter((e) => e.visitedCount === minVisited)
    .map((e) => algorithms[e.algoId].shortName);

  const visitedLine =
    fewestNames.length === 1
      ? `${fewestNames[0]} checked the fewest squares (${minVisited}).`
      : `${joinNames(fewestNames)} tied for fewest squares checked (${minVisited}).`;

  const foundEntries = entries.filter((e) => e.found);
  let routeLine;
  if (foundEntries.length === 0) {
    routeLine = 'No route exists on this maze: every algorithm ran out of open squares.';
  } else {
    const minPath = Math.min(...foundEntries.map((e) => e.pathLength));
    const shortestNames = foundEntries
      .filter((e) => e.pathLength === minPath)
      .map((e) => algorithms[e.algoId].shortName);

    const longerEntries = foundEntries.filter((e) => e.pathLength > minPath);
    if (longerEntries.length === 0) {
      routeLine =
        foundEntries.length === entries.length && entries.some((e) => e.algoId === 'dfs')
          ? `All ${foundEntries.length} found a ${minPath}-step route this time, though DFS still cannot promise it on every maze.`
          : `${joinNames(shortestNames)} found the shortest route (${minPath} steps).`;
    } else {
      const extras = longerEntries
        .map((e) => `${algorithms[e.algoId].shortName} took ${e.pathLength} steps (+${e.pathLength - minPath} extra)`)
        .join('; ');
      routeLine = `${joinNames(shortestNames)} found the shortest route (${minPath} steps). ${extras}.`;
    }
  }

  const minTime = Math.min(...entries.map((e) => e.computeTimeMs));
  const fastest = entries.find((e) => e.computeTimeMs === minTime);
  const speedLine = `${algorithms[fastest.algoId].shortName} finished computing fastest here (${fastest.computeTimeMs.toFixed(2)} ms).`;

  return [
    { label: 'Fewest checked', text: visitedLine },
    { label: 'Shortest route', text: routeLine },
    { label: 'Quickest run', text: speedLine }
  ];
}
