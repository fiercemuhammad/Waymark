import { ALGORITHMS, ALGORITHM_ORDER } from './algorithms/index.js';
import { GridView } from './grid.js';
import { PathfindingVisualizer } from './visualizer.js';

function getDomRefs() {
  return {
    algoSelect: document.getElementById('algo-select'),
    statusPill: document.getElementById('status-pill'),
    statVisited: document.getElementById('stat-visited'),
    statPath: document.getElementById('stat-path'),
    statTime: document.getElementById('stat-time'),
    statAlgo: document.getElementById('stat-algo'),
    stepBadge: document.getElementById('step-badge'),
    noRouteBanner: document.getElementById('no-route-banner'),
    gridContainer: document.getElementById('grid-container'),
    pathOverlay: document.getElementById('path-overlay'),
    pathPolyline: document.getElementById('path-polyline'),

    btnPlay: document.getElementById('btn-play'),
    btnStepBack: document.getElementById('btn-step-back'),
    btnStepForward: document.getElementById('btn-step-forward'),
    btnResetViz: document.getElementById('btn-reset-viz'),
    btnResetSpeed: document.getElementById('btn-reset-speed'),
    speedRange: document.getElementById('speed-range'),
    speedLabel: document.getElementById('speed-label'),

    btnRandomMaze: document.getElementById('btn-random-maze'),
    btnRecursiveMaze: document.getElementById('btn-recursive-maze'),
    btnEmptyGrid: document.getElementById('btn-empty-grid'),
    btnResetAll: document.getElementById('btn-reset-all'),
    sizeButtons: Array.from(document.querySelectorAll('.wm-size-btn')),
    btnScores: document.getElementById('btn-scores'),

    tabs: Array.from(document.querySelectorAll('.wm-tab')),
    tabPanels: {
      explain: document.getElementById('panel-explain'),
      code: document.getElementById('panel-code'),
      compare: document.getElementById('panel-compare')
    },

    explainTitle: document.getElementById('explain-title'),
    explainBadge: document.getElementById('explain-badge'),
    explainPoints: document.getElementById('explain-points'),
    explainFacts: document.getElementById('explain-facts'),
    explainSketch: document.getElementById('explain-sketch'),
    explainSketchCaption: document.getElementById('explain-sketch-caption'),
    inspector: document.getElementById('cell-inspector'),

    codeTitle: document.getElementById('code-title'),
    codeBlock: document.getElementById('code-block'),

    btnCompareAll: document.getElementById('btn-compare-all'),
    compareDirty: document.getElementById('compare-dirty'),
    compareContent: document.getElementById('compare-content')
  };
}

function init() {
  const dom = getDomRefs();

  ALGORITHM_ORDER.forEach((id) => {
    const option = document.createElement('option');
    option.value = id;
    option.textContent = ALGORITHMS[id].name;
    dom.algoSelect.appendChild(option);
  });

  let visualizer = null;

  const gridView = new GridView(dom.gridContainer, dom.pathOverlay, dom.pathPolyline, {
    onPointerDown: (r, c, idx) => visualizer.handleCellPointerDown(r, c, idx),
    onPointerDrag: (r, c, idx, mode) => visualizer.handleCellPointerDrag(r, c, idx, mode),
    onHoverCell: (r, c, idx) => visualizer.handleHoverCell(r, c, idx),
    onHoverLeave: () => visualizer.handleHoverLeave()
  });

  visualizer = new PathfindingVisualizer(dom, gridView);

  dom.algoSelect.addEventListener('change', (e) => visualizer.setAlgorithm(e.target.value));
  dom.btnPlay.addEventListener('click', () => visualizer.togglePlay());
  dom.btnStepBack.addEventListener('click', () => visualizer.stepBack());
  dom.btnStepForward.addEventListener('click', () => visualizer.stepForward());
  dom.btnResetViz.addEventListener('click', () => visualizer.resetVisualization());
  dom.btnResetSpeed.addEventListener('click', () => visualizer.setSpeed(50));
  dom.speedRange.addEventListener('input', (e) => visualizer.setSpeed(e.target.value));

  dom.btnRandomMaze.addEventListener('click', () => visualizer.generateRandomMaze());
  dom.btnRecursiveMaze.addEventListener('click', () => visualizer.generateRecursiveMaze());
  dom.btnEmptyGrid.addEventListener('click', () => visualizer.clearWalls());
  dom.btnResetAll.addEventListener('click', () => visualizer.resetAll());
  dom.btnScores.addEventListener('click', () => visualizer.toggleScores());
  dom.btnCompareAll.addEventListener('click', () => visualizer.runCompareAll());

  dom.sizeButtons.forEach((btn) => {
    btn.addEventListener('click', () => visualizer.setGridSize(Number(btn.dataset.size)));
  });

  dom.tabs.forEach((tab) => {
    tab.addEventListener('click', () => visualizer.setTab(tab.dataset.tab));
  });

  window.addEventListener('keydown', (e) => {
    const tag = e.target && e.target.tagName;
    if (tag === 'SELECT' || tag === 'INPUT' || tag === 'TEXTAREA') return;

    if (e.code === 'Space') {
      e.preventDefault();
      visualizer.togglePlay();
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      visualizer.stepForward();
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      visualizer.stepBack();
    } else if (e.key === 'r' || e.key === 'R') {
      visualizer.resetVisualization();
    } else if (e.key === 'm' || e.key === 'M') {
      visualizer.generateRandomMaze();
    } else if (e.key === 'c' || e.key === 'C') {
      visualizer.clearWalls();
    }
  });
}

init();
