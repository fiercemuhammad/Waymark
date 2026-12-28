import { ALGORITHMS, ALGORITHM_ORDER, runPathfindingAlgorithm } from './algorithms/index.js';
import { generateRandomSolvableMaze } from './maze/randomMaze.js';
import { generateRecursiveBacktrackingMaze } from './maze/recursiveBacktracking.js';
import { createAnimationController } from './utils/animation.js';
import { DEFAULT_SIZE, cellKey, mapSpeedValue } from './utils/helpers.js';
import {
  getStatusDisplay,
  formatInspectorScore,
  buildCompareTakeaways
} from './utils/statistics.js';

export class PathfindingVisualizer {
  constructor(dom, gridView) {
    this.dom = dom;
    this.gridView = gridView;
    this.anim = createAnimationController();

    this.gridSize = DEFAULT_SIZE;
    this.startPos = { r: 1, c: 1 };
    this.finishPos = { r: DEFAULT_SIZE - 2, c: DEFAULT_SIZE - 2 };
    this.walls = generateRecursiveBacktrackingMaze(
      this.gridSize,
      this.startPos,
      this.finishPos
    ).walls;

    this.cellStates = new Uint8Array(this.gridSize * this.gridSize);

    this.algoId = 'astar';
    this.activeTab = 'explain';
    this.showScores = false;
    this.speedValue = 50;
    this.status = 'idle';
    this.noRoute = false;

    this.trace = null;
    this.stepIndex = 0;
    this.visitedCount = 0;
    this.pathLength = null;
    this.computeTimeMs = null;
    this.currentIdx = null;
    this.hoveredIdx = null;

    this.mazeVersion = 0;
    this.compareVersion = -1;
    this.compareResults = null;

    this.gridView.build(this.gridSize);
    this._syncAllUI();
    this._renderGrid();
  }

  _bumpMaze() {
    this.mazeVersion++;
    this._renderComparePanel();
  }

  _renderGrid() {
    this.gridView.render({
      walls: this.walls,
      cellStates: this.cellStates,
      startPos: this.startPos,
      finishPos: this.finishPos,
      currentIdx: this.currentIdx,
      showScores: this.showScores,
      algoId: this.algoId,
      nodeScores: this.trace ? this.trace.nodeScores : null
    });
    this.gridView.renderPathOverlay(this.trace, this.cellStates);
  }

  _syncStatsUI() {
    const info = getStatusDisplay(this.status, this.noRoute);
    this.dom.statusPill.textContent = info.text;
    this.dom.statusPill.className = `wm-status-pill ${info.tone}`;
    this.dom.statVisited.textContent = String(this.visitedCount);
    this.dom.statPath.textContent =
      this.pathLength !== null && this.pathLength > 0 ? String(this.pathLength) : '-';
    this.dom.statTime.textContent =
      this.computeTimeMs !== null ? `${this.computeTimeMs.toFixed(2)} ms` : '-';
    this.dom.statAlgo.textContent = ALGORITHMS[this.algoId].shortName;
    this.dom.stepBadge.textContent = `step ${this.stepIndex}`;
    this.dom.noRouteBanner.hidden = !this.noRoute;
  }

  _syncButtonsUI() {
    const generating = this.status === 'generating';
    this.dom.btnPlay.disabled = generating;
    this.dom.btnPlay.textContent =
      this.status === 'running'
        ? 'pause'
        : this.status === 'paused'
          ? 'resume'
          : this.status === 'done'
            ? 'replay'
            : 'play';

    this.dom.btnStepBack.disabled = generating || this.stepIndex === 0;
    this.dom.btnStepForward.disabled = generating || this.status === 'done';
    this.dom.btnRandomMaze.disabled = generating;
    this.dom.btnRecursiveMaze.disabled = generating;
    this.dom.btnEmptyGrid.disabled = generating;
    this.dom.btnResetAll.disabled = generating;

    const speed = mapSpeedValue(this.speedValue);
    this.dom.speedLabel.textContent = speed.label;
    this.dom.speedRange.value = String(this.speedValue);

    this.dom.btnScores.textContent = this.showScores ? 'Scores: On' : 'Scores: Off';
    this.dom.btnScores.setAttribute('aria-pressed', String(this.showScores));
    this.dom.btnScores.classList.toggle('wm-btn-toggle-on', this.showScores);

    this.dom.sizeButtons.forEach((btn) => {
      const sz = Number(btn.dataset.size);
      btn.classList.toggle('active', sz === this.gridSize);
      btn.setAttribute('aria-pressed', String(sz === this.gridSize));
    });
  }

  _renderExplainAndCode() {
    const algo = ALGORITHMS[this.algoId];

    this.dom.explainTitle.textContent = algo.name;
    this.dom.explainBadge.textContent = algo.optimalityLabel;
    this.dom.explainBadge.className = `wm-opt-badge ${algo.optimal ? 'opt' : 'nonopt'}`;

    this.dom.explainPoints.innerHTML = '';
    algo.description.forEach((line, i) => {
      const li = document.createElement('li');
      const num = document.createElement('span');
      num.className = 'wm-prose-num';
      num.textContent = `${i + 1})`;
      li.appendChild(num);
      li.appendChild(document.createTextNode(line));
      this.dom.explainPoints.appendChild(li);
    });

    this.dom.explainFacts.innerHTML = '';
    algo.quickFacts.forEach((fact) => {
      const box = document.createElement('div');
      const k = document.createElement('span');
      k.className = 'wm-spec-k';
      k.textContent = fact.label;
      const v = document.createElement('span');
      v.className = 'wm-spec-v';
      v.textContent = fact.value;
      box.appendChild(k);
      box.appendChild(v);
      this.dom.explainFacts.appendChild(box);
    });

    this.dom.explainSketch.src = algo.sketchSrc;
    this.dom.explainSketch.alt = algo.sketchAlt;
    this.dom.explainSketchCaption.textContent = algo.sketchCaption;

    this.dom.codeTitle.textContent = `${algo.shortName} Reference`;
    this.dom.codeBlock.textContent = algo.code;
  }

  _renderInspector() {
    const idx = this.hoveredIdx !== null ? this.hoveredIdx : this.currentIdx;
    if (idx === null || idx === undefined) {
      this.dom.inspector.textContent =
        'Hover any square or press Play to see its position and score.';
      return;
    }

    const r = Math.floor(idx / this.gridSize);
    const c = idx % this.gridSize;
    const isStart = r === this.startPos.r && c === this.startPos.c;
    const isFinish = r === this.finishPos.r && c === this.finishPos.c;
    const isWall = this.walls[idx] === 1;
    const st = this.cellStates[idx];

    let label = 'Unvisited';
    if (isStart) label = 'Start Pin';
    else if (isFinish) label = 'Finish Pin';
    else if (isWall) label = 'Wall';
    else if (idx === this.currentIdx) label = 'Current';
    else if (st === 3) label = 'Final Path';
    else if (st === 2) label = 'Visited';
    else if (st === 1) label = 'Frontier';

    const scores = this.trace && this.trace.nodeScores ? this.trace.nodeScores.get(idx) : null;
    const scoreText = formatInspectorScore(scores, this.algoId);

    this.dom.inspector.innerHTML = '';
    const left = document.createElement('span');
    const coords = document.createElement('strong');
    coords.textContent = `(${r}, ${c})`;
    left.appendChild(coords);
    left.appendChild(document.createTextNode(`: ${label}`));

    const right = document.createElement('span');
    right.textContent = scoreText;

    this.dom.inspector.appendChild(left);
    this.dom.inspector.appendChild(right);
  }

  _renderComparePanel() {
    const dirty = Boolean(this.compareResults) && this.compareVersion !== this.mazeVersion;
    this.dom.compareDirty.hidden = !dirty;

    const container = this.dom.compareContent;
    container.innerHTML = '';

    if (!this.compareResults) {
      const p = document.createElement('p');
      p.className = 'wm-compare-intro';
      p.innerHTML =
        'Click <strong>Run All 4 Here</strong> to test A*, Dijkstra, BFS, and DFS on this exact maze. See who checks fewer squares, who finds the shortest route, and which one runs quickest here.';
      container.appendChild(p);
      return;
    }

    const takeaways = buildCompareTakeaways(this.compareResults, ALGORITHMS);
    if (takeaways.length > 0) {
      const box = document.createElement('div');
      box.className = 'wm-takeaways';
      takeaways.forEach((item) => {
        const line = document.createElement('div');
        line.className = 'wm-takeaway-item';
        const strong = document.createElement('strong');
        strong.textContent = `${item.label}: `;
        line.appendChild(strong);
        line.appendChild(document.createTextNode(item.text));
        box.appendChild(line);
      });
      container.appendChild(box);
    }

    const maxVisited = Math.max(
      1,
      ...Object.values(this.compareResults).map((r) => (r ? r.visitedCount : 0))
    );

    const list = document.createElement('div');
    list.className = 'wm-compare-cards';

    ALGORITHM_ORDER.forEach((id) => {
      const r = this.compareResults[id];
      if (!r) return;
      const meta = ALGORITHMS[id];
      const pct = Math.max(3, Math.round((r.visitedCount / maxVisited) * 100));

      const card = document.createElement('div');
      card.className = 'wm-compare-row';

      const top = document.createElement('div');
      top.className = 'wm-compare-row-top';

      const left = document.createElement('div');
      const name = document.createElement('span');
      name.className = 'wm-compare-name';
      name.textContent = meta.shortName;
      const tag = document.createElement('span');
      tag.className = 'wm-compare-style';
      tag.textContent = meta.styleTag;
      left.appendChild(name);
      left.appendChild(tag);

      const chip = document.createElement('span');
      chip.className = `wm-short-chip ${meta.optimal ? 'yes' : 'no'}`;
      chip.textContent = meta.optimal ? 'Shortest: Yes' : 'Shortest: Not always';
      top.appendChild(left);
      top.appendChild(chip);

      const barWrap = document.createElement('div');
      barWrap.className = 'wm-bar-wrap';
      const track = document.createElement('div');
      track.className = 'wm-bar-track';
      const fill = document.createElement('div');
      fill.className = `wm-bar-fill ${meta.barColor}`;
      fill.style.width = `${pct}%`;
      track.appendChild(fill);
      const countLabel = document.createElement('span');
      countLabel.className = 'wm-bar-count';
      countLabel.textContent = `${r.visitedCount} checked`;
      barWrap.appendChild(track);
      barWrap.appendChild(countLabel);

      const metaRow = document.createElement('div');
      metaRow.className = 'wm-compare-meta';
      const routeSpan = document.createElement('span');
      routeSpan.textContent = r.found ? `Route: ${r.pathLength} steps` : 'Route: None found';
      const timeSpan = document.createElement('span');
      timeSpan.textContent = `Compute time: ${r.computeTimeMs.toFixed(2)} ms`;
      metaRow.appendChild(routeSpan);
      metaRow.appendChild(timeSpan);

      card.appendChild(top);
      card.appendChild(barWrap);
      card.appendChild(metaRow);
      list.appendChild(card);
    });

    container.appendChild(list);

    const note = document.createElement('p');
    note.className = 'wm-compare-note';
    note.textContent =
      'Tiny compute times can shift slightly between runs. "Shortest: Yes" means the algorithm is always guaranteed to find the fewest steps on this grid.';
    container.appendChild(note);
  }

  _syncAllUI() {
    this._syncStatsUI();
    this._syncButtonsUI();
    this._renderExplainAndCode();
    this._renderInspector();
    this._renderComparePanel();
  }

  _ensureTrace() {
    if (!this.trace) {
      this.trace = runPathfindingAlgorithm(
        this.algoId,
        this.walls,
        this.gridSize,
        this.startPos,
        this.finishPos
      );
      this.computeTimeMs = this.trace.computeTimeMs;
    }
    return this.trace;
  }

  _applyStepForward() {
    if (!this.trace || this.stepIndex >= this.trace.steps.length) {
      return false;
    }

    const ev = this.trace.steps[this.stepIndex];
    if (ev.type === 'frontier') {
      if (this.cellStates[ev.idx] === 0) this.cellStates[ev.idx] = 1;
    } else if (ev.type === 'visit') {
      if (this.cellStates[ev.idx] !== 2 && this.cellStates[ev.idx] !== 3) {
        this.visitedCount++;
      }
      this.cellStates[ev.idx] = 2;
      this.currentIdx = ev.idx;
    } else if (ev.type === 'path') {
      this.cellStates[ev.idx] = 3;
      this.currentIdx = ev.idx;
      this.pathLength = ev.pathIndex;
    } else if (ev.type === 'no-path') {
      this.noRoute = true;
      this.pathLength = 0;
    } else if (ev.type === 'done') {
      this.pathLength = this.trace.pathLength;
    }

    this.stepIndex++;
    return this.stepIndex < this.trace.steps.length;
  }

  _rebuildStateToStep(targetIdx) {
    const next = new Uint8Array(this.gridSize * this.gridSize);
    let vCount = 0;
    let pLen = 0;
    let curr = null;
    let hitNoPath = false;

    if (this.trace) {
      for (let i = 0; i < targetIdx && i < this.trace.steps.length; i++) {
        const ev = this.trace.steps[i];
        if (ev.type === 'frontier') {
          if (next[ev.idx] === 0) next[ev.idx] = 1;
        } else if (ev.type === 'visit') {
          if (next[ev.idx] !== 2 && next[ev.idx] !== 3) vCount++;
          next[ev.idx] = 2;
          curr = ev.idx;
        } else if (ev.type === 'path') {
          next[ev.idx] = 3;
          pLen = ev.pathIndex;
          curr = ev.idx;
        } else if (ev.type === 'no-path') {
          hitNoPath = true;
        }
      }
    }

    this.cellStates = next;
    this.stepIndex = targetIdx;
    this.visitedCount = vCount;
    this.pathLength =
      pLen > 0
        ? pLen
        : this.trace && targetIdx >= this.trace.steps.length && this.trace.found
          ? this.trace.pathLength
          : null;
    this.currentIdx = curr;
    this.noRoute = hitNoPath;
  }

  _recordCurrentRunIntoCompare() {
    if (!this.trace) return;
    const entry = {
      algoId: this.trace.algoId,
      visitedCount: this.trace.visitedCount,
      pathLength: this.trace.found ? this.trace.pathLength : null,
      computeTimeMs: this.trace.computeTimeMs,
      found: this.trace.found
    };

    if (!this.compareResults) {
      this.compareResults = { [entry.algoId]: entry };
      this.compareVersion = this.mazeVersion;
      this._renderComparePanel();
    } else if (this.compareVersion === this.mazeVersion) {
      this.compareResults = { ...this.compareResults, [entry.algoId]: entry };
      this._renderComparePanel();
    }
  }

  _startPlaybackLoop() {
    this.anim.start((dt, budget) => {
      if (this.status !== 'running') return false;
      const { stepsPerSec } = mapSpeedValue(this.speedValue);
      budget.add((dt / 1000) * stepsPerSec);
      const count = budget.consume(200);

      if (count > 0) {
        let hasMore = true;
        for (let i = 0; i < count; i++) {
          hasMore = this._applyStepForward();
          if (!hasMore) break;
        }
        this._renderGrid();
        this._syncStatsUI();
        this._renderInspector();

        if (!hasMore) {
          this.status = 'done';
          this._syncButtonsUI();
          this._syncStatsUI();
          this._recordCurrentRunIntoCompare();
          return false;
        }
      }
      return true;
    });
  }

  resetVisualization() {
    this.anim.stop();
    this.cellStates = new Uint8Array(this.gridSize * this.gridSize);
    this.trace = null;
    this.stepIndex = 0;
    this.visitedCount = 0;
    this.pathLength = null;
    this.computeTimeMs = null;
    this.currentIdx = null;
    this.noRoute = false;
    this.status = 'idle';
    this._renderGrid();
    this._syncStatsUI();
    this._syncButtonsUI();
    this._renderInspector();
  }

  togglePlay() {
    if (this.status === 'generating') return;

    if (this.status === 'running') {
      this.anim.stop();
      this.status = 'paused';
      this._syncStatsUI();
      this._syncButtonsUI();
      return;
    }

    if (this.status === 'paused') {
      this.status = 'running';
      this._syncStatsUI();
      this._syncButtonsUI();
      this._startPlaybackLoop();
      return;
    }

    if (this.status === 'done') {
      this.cellStates = new Uint8Array(this.gridSize * this.gridSize);
      this.stepIndex = 0;
      this.visitedCount = 0;
      this.pathLength = null;
      this.currentIdx = null;
      this.noRoute = false;
      this._ensureTrace();
      this.status = 'running';
      this._renderGrid();
      this._syncStatsUI();
      this._syncButtonsUI();
      this._startPlaybackLoop();
      return;
    }

    this._ensureTrace();
    this.status = 'running';
    this._syncStatsUI();
    this._syncButtonsUI();
    this._startPlaybackLoop();
  }

  stepForward() {
    if (this.status === 'generating') return;
    if (this.status === 'running') {
      this.anim.stop();
      this.status = 'paused';
    }
    this._ensureTrace();
    const hasMore = this._applyStepForward();
    this.status = hasMore ? 'paused' : 'done';
    if (!hasMore) this._recordCurrentRunIntoCompare();
    this._renderGrid();
    this._syncStatsUI();
    this._syncButtonsUI();
    this._renderInspector();
  }

  stepBack() {
    if (this.status === 'generating' || !this.trace) return;
    if (this.status === 'running') {
      this.anim.stop();
    }
    const target = Math.max(0, this.stepIndex - 1);
    this._rebuildStateToStep(target);
    this.status = target === 0 ? 'idle' : 'paused';
    this._renderGrid();
    this._syncStatsUI();
    this._syncButtonsUI();
    this._renderInspector();
  }

  setAlgorithm(algoId) {
    if (!ALGORITHMS[algoId]) return;
    this.algoId = algoId;
    this.dom.algoSelect.value = algoId;
    this.resetVisualization();
    this._renderExplainAndCode();
  }

  setSpeed(value) {
    this.speedValue = Math.min(100, Math.max(1, Number(value) || 50));
    this._syncButtonsUI();
  }

  toggleScores() {
    this.showScores = !this.showScores;
    this._renderGrid();
    this._syncButtonsUI();
  }

  setTab(tabId) {
    this.activeTab = tabId;
    this.dom.tabs.forEach((btn) => {
      const active = btn.dataset.tab === tabId;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-selected', String(active));
    });
    Object.entries(this.dom.tabPanels).forEach(([id, panel]) => {
      panel.hidden = id !== tabId;
    });
  }

  generateRandomMaze() {
    if (this.status === 'generating') return;
    this.resetVisualization();
    this.walls = generateRandomSolvableMaze(this.gridSize, this.startPos, this.finishPos);
    this._bumpMaze();
    this._renderGrid();
  }

  generateRecursiveMaze() {
    if (this.status === 'generating') return;
    this.resetVisualization();
    const { walls: finalWalls, carveSteps } = generateRecursiveBacktrackingMaze(
      this.gridSize,
      this.startPos,
      this.finishPos
    );

    this.walls = new Uint8Array(this.gridSize * this.gridSize).fill(1);
    this.status = 'generating';
    this._bumpMaze();
    this._renderGrid();
    this._syncStatsUI();
    this._syncButtonsUI();

    let carveIdx = 0;
    this.anim.start((dt, budget) => {
      if (this.status !== 'generating') return false;
      const rate = this.speedValue >= 98 ? 4000 : Math.max(40, Math.round(140 * (this.speedValue / 50) ** 1.6));
      budget.add((dt / 1000) * rate);
      const count = budget.consume(500);

      if (count > 0) {
        for (let i = 0; i < count && carveIdx < carveSteps.length; i++, carveIdx++) {
          const idx = carveSteps[carveIdx];
          this.walls[idx] = 0;
          if (idx !== cellKey(this.startPos.r, this.startPos.c, this.gridSize) &&
              idx !== cellKey(this.finishPos.r, this.finishPos.c, this.gridSize)) {
            this.gridView.updateSingleWall(idx, false);
          }
        }

        if (carveIdx >= carveSteps.length) {
          this.walls = finalWalls;
          this.status = 'idle';
          this._renderGrid();
          this._syncStatsUI();
          this._syncButtonsUI();
          return false;
        }
      }
      return true;
    });
  }

  clearWalls() {
    if (this.status === 'generating') return;
    this.resetVisualization();
    this.walls = new Uint8Array(this.gridSize * this.gridSize);
    this._bumpMaze();
    this._renderGrid();
  }

  resetAll() {
    if (this.status === 'generating') return;
    this.resetVisualization();
    this.startPos = { r: 1, c: 1 };
    this.finishPos = { r: this.gridSize - 2, c: this.gridSize - 2 };
    this.walls = generateRecursiveBacktrackingMaze(
      this.gridSize,
      this.startPos,
      this.finishPos
    ).walls;
    this.compareResults = null;
    this.compareVersion = -1;
    this._bumpMaze();
    this._renderGrid();
  }

  setGridSize(newSize) {
    if (![17, 25, 31].includes(newSize) || newSize === this.gridSize) return;
    this.anim.stop();
    this.gridSize = newSize;
    this.startPos = { r: 1, c: 1 };
    this.finishPos = { r: newSize - 2, c: newSize - 2 };
    this.cellStates = new Uint8Array(newSize * newSize);
    this.walls = generateRecursiveBacktrackingMaze(
      newSize,
      this.startPos,
      this.finishPos
    ).walls;
    this.trace = null;
    this.stepIndex = 0;
    this.visitedCount = 0;
    this.pathLength = null;
    this.computeTimeMs = null;
    this.currentIdx = null;
    this.hoveredIdx = null;
    this.noRoute = false;
    this.status = 'idle';
    this.compareResults = null;
    this.compareVersion = -1;
    this.gridView.build(newSize);
    this._renderGrid();
    this._syncAllUI();
  }

  runCompareAll() {
    const results = {};
    ALGORITHM_ORDER.forEach((id) => {
      const tr = runPathfindingAlgorithm(id, this.walls, this.gridSize, this.startPos, this.finishPos);
      results[id] = {
        algoId: id,
        visitedCount: tr.visitedCount,
        pathLength: tr.found ? tr.pathLength : null,
        computeTimeMs: tr.computeTimeMs,
        found: tr.found
      };
    });
    this.compareResults = results;
    this.compareVersion = this.mazeVersion;
    this._renderComparePanel();
  }

  handleCellPointerDown(r, c, idx) {
    if (this.status === 'generating') return null;
    if (this.status === 'running' || this.status === 'paused' || this.status === 'done') {
      this.resetVisualization();
    }

    if (r === this.startPos.r && c === this.startPos.c) return 'start';
    if (r === this.finishPos.r && c === this.finishPos.c) return 'finish';

    const mode = this.walls[idx] ? 'erase' : 'draw';
    this.walls[idx] = mode === 'draw' ? 1 : 0;
    this.gridView.updateSingleWall(idx, mode === 'draw');
    this._bumpMaze();
    this._renderInspector();
    return mode;
  }

  handleCellPointerDrag(r, c, idx, mode) {
    if (this.status === 'generating') return;

    if (mode === 'start') {
      if ((r === this.finishPos.r && c === this.finishPos.c) || this.walls[idx]) return;
      this.startPos = { r, c };
      this._bumpMaze();
      this._renderGrid();
      this._renderInspector();
      return;
    }

    if (mode === 'finish') {
      if ((r === this.startPos.r && c === this.startPos.c) || this.walls[idx]) return;
      this.finishPos = { r, c };
      this._bumpMaze();
      this._renderGrid();
      this._renderInspector();
      return;
    }

    if ((r === this.startPos.r && c === this.startPos.c) ||
        (r === this.finishPos.r && c === this.finishPos.c)) {
      return;
    }

    const nextVal = mode === 'draw' ? 1 : 0;
    if (this.walls[idx] === nextVal) return;
    this.walls[idx] = nextVal;
    this.gridView.updateSingleWall(idx, nextVal === 1);
    this._bumpMaze();
    this._renderInspector();
  }

  handleHoverCell(r, c, idx) {
    if (this.hoveredIdx === idx) return;
    this.hoveredIdx = idx;
    this._renderInspector();
  }

  handleHoverLeave() {
    this.hoveredIdx = null;
    this._renderInspector();
  }
}
