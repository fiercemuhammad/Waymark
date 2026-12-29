export function createAnimationController() {
  let rafId = null;
  let lastTime = 0;
  let accumulator = 0;

  function stop() {
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
    accumulator = 0;
  }

  function start(onTick) {
    stop();
    lastTime = performance.now();
    accumulator = 0;

    const frame = (now) => {
      const dt = Math.min(64, now - lastTime);
      lastTime = now;
      const keepGoing = onTick(dt, {
        add(amount) {
          accumulator += amount;
        },
        consume(maxBatch) {
          const count = Math.min(maxBatch, Math.floor(accumulator));
          if (count > 0) accumulator -= count;
          return count;
        }
      });

      if (keepGoing) {
        rafId = requestAnimationFrame(frame);
      } else {
        rafId = null;
      }
    };

    rafId = requestAnimationFrame(frame);
  }

  function isRunning() {
    return rafId !== null;
  }

  return { start, stop, isRunning };
}
