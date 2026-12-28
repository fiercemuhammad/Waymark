import { cellKey } from './utils/helpers.js';

export class GridView {
  constructor(gridEl, overlaySvgEl, polylineEl, callbacks) {
    this.gridEl = gridEl;
    this.overlaySvgEl = overlaySvgEl;
    this.polylineEl = polylineEl;
    this.callbacks = callbacks;

    this.size = 0;
    this.cells = [];
    this.dragState = { active: false, mode: null, lastIdx: -1 };

    this.startPinEl = this._createPin('./assets/icons/start-pin.svg', 'Start pin');
    this.finishPinEl = this._createPin('./assets/icons/finish-flag.svg', 'Finish flag');

    this._bindEvents();
  }

  _createPin(src, label) {
    const img = document.createElement('img');
    img.src = src;
    img.alt = label;
    img.className = 'wm-cell-pin';
    img.draggable = false;
    return img;
  }

  _bindEvents() {
    this.gridEl.addEventListener('pointerdown', (e) => {
      const cell = e.target.closest('.wm-cell');
      if (!cell) return;
      const r = Number(cell.dataset.r);
      const c = Number(cell.dataset.c);
      const idx = Number(cell.dataset.idx);
      e.preventDefault();

      const mode = this.callbacks.onPointerDown(r, c, idx);
      if (mode) {
        this.dragState = { active: true, mode, lastIdx: idx };
      }
    });

    this.gridEl.addEventListener('pointermove', (e) => {
      const target = document.elementFromPoint(e.clientX, e.clientY);
      const cell = target ? target.closest('.wm-cell') : null;
      if (!cell || !this.gridEl.contains(cell)) return;

      const r = Number(cell.dataset.r);
      const c = Number(cell.dataset.c);
      const idx = Number(cell.dataset.idx);

      this.callbacks.onHoverCell(r, c, idx);

      if (this.dragState.active && idx !== this.dragState.lastIdx) {
        this.dragState.lastIdx = idx;
        this.callbacks.onPointerDrag(r, c, idx, this.dragState.mode);
      }
    });

    this.gridEl.addEventListener('pointerleave', () => {
      this.callbacks.onHoverLeave();
    });

    window.addEventListener('pointerup', () => {
      this.dragState = { active: false, mode: null, lastIdx: -1 };
    });

    window.addEventListener('pointercancel', () => {
      this.dragState = { active: false, mode: null, lastIdx: -1 };
    });
  }

  build(size) {
    this.size = size;
    this.gridEl.innerHTML = '';
    this.gridEl.style.gridTemplateColumns = `repeat(${size}, 1fr)`;
    this.gridEl.style.gridTemplateRows = `repeat(${size}, 1fr)`;
    this.overlaySvgEl.setAttribute('viewBox', `0 0 ${size} ${size}`);
    this.polylineEl.setAttribute('points', '');

    const fragment = document.createDocumentFragment();
    this.cells = new Array(size * size);

    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        const idx = cellKey(r, c, size);
        const div = document.createElement('div');
        div.className = 'wm-cell';
        div.dataset.r = String(r);
        div.dataset.c = String(c);
        div.dataset.idx = String(idx);
        div.setAttribute('role', 'gridcell');
        div.setAttribute('aria-label', `Row ${r + 1}, column ${c + 1}`);
        this.cells[idx] = div;
        fragment.appendChild(div);
      }
    }

    this.gridEl.appendChild(fragment);
  }

  render({ walls, cellStates, startPos, finishPos, currentIdx, showScores, algoId, nodeScores }) {
    const startIdx = cellKey(startPos.r, startPos.c, this.size);
    const finishIdx = cellKey(finishPos.r, finishPos.c, this.size);
    const canShowScores = showScores && this.size <= 25 && nodeScores;

    for (let idx = 0; idx < this.cells.length; idx++) {
      const el = this.cells[idx];
      const isStart = idx === startIdx;
      const isFinish = idx === finishIdx;
      const isWall = walls[idx] === 1;
      const st = cellStates[idx];
      const isCurrent = idx === currentIdx && (st === 2 || st === 3) && !isStart && !isFinish;

      let nextClass = 'wm-cell';
      if (isWall) nextClass += ' wall';
      else if (isCurrent) nextClass += ' current';
      else if (st === 3) nextClass += ' path';
      else if (st === 2) nextClass += ' visited';
      else if (st === 1) nextClass += ' frontier';

      if (el.className !== nextClass) {
        el.className = nextClass;
      }

      if (isStart) {
        if (el.firstChild !== this.startPinEl) {
          el.textContent = '';
          el.appendChild(this.startPinEl);
        }
      } else if (isFinish) {
        if (el.firstChild !== this.finishPinEl) {
          el.textContent = '';
          el.appendChild(this.finishPinEl);
        }
      } else if (canShowScores && !isWall && (st === 2 || st === 3)) {
        const sc = nodeScores.get(idx);
        let txt = '';
        if (sc) {
          if (algoId === 'astar') txt = String(sc.f);
          else if (algoId === 'dfs') txt = String(sc.depth);
          else txt = String(sc.dist);
        }
        const span = el.firstChild;
        if (span && span.className === 'wm-cell-score') {
          if (span.textContent !== txt) span.textContent = txt;
        } else {
          el.textContent = '';
          if (txt) {
            const label = document.createElement('span');
            label.className = 'wm-cell-score';
            label.textContent = txt;
            el.appendChild(label);
          }
        }
      } else if (el.firstChild !== null) {
        el.textContent = '';
      }
    }
  }

  updateSingleWall(idx, isWall) {
    const el = this.cells[idx];
    if (!el) return;
    el.className = isWall ? 'wm-cell wall' : 'wm-cell';
    if (el.firstChild !== null && el.firstChild !== this.startPinEl && el.firstChild !== this.finishPinEl) {
      el.textContent = '';
    }
  }

  renderPathOverlay(trace, cellStates) {
    if (!trace || !trace.found || trace.path.length < 2) {
      this.polylineEl.setAttribute('points', '');
      return;
    }

    const pts = [];
    for (let i = 0; i < trace.path.length; i++) {
      const p = trace.path[i];
      if (cellStates[p.idx] === 3) {
        pts.push(`${p.c + 0.5},${p.r + 0.5}`);
      }
    }
    this.polylineEl.setAttribute('points', pts.join(' '));
  }
}
