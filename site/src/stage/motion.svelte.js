import { HALF_BEAT } from './line.js';

// One clock for every stage on the page, so that everybody dances to the same beat.
const query = matchMedia('(prefers-reduced-motion: reduce)');
// With reduced motion the dance starts paused, and only the visitor's own click starts it.
export const motion = $state({ paused: query.matches, reduced: query.matches });
query.addEventListener('change', () => { motion.reduced = motion.paused = query.matches; wake(); });
export const still = () => motion.paused;
// Pausing lets the running hop end: this is the beat on which everybody is back on the floor.
export function rest() {
  if (beat % 2 < 1) beat = Math.floor(beat / 2) * 2 + 1;
  return beat;
}

const stages = new Set();
let beat = 0;
let request = 0, last = 0;
function tick(now) {
  request = 0;
  const step = Math.min(50, now - last);
  last = now;
  if (document.hidden || still()) return;
  let any = false;
  beat += step / HALF_BEAT;
  for (const stage of stages) if (stage.visible) { any = true; stage.tick(step, beat); }
  if (any) request = requestAnimationFrame(tick);
}
export function wake() {
  for (const stage of stages) if (stage.visible) stage.draw();
  if (!request) { last = performance.now(); request = requestAnimationFrame(tick); }
}
document.addEventListener('visibilitychange', () => { if (!document.hidden) wake(); });

// Nothing runs while it is off screen.
const watcher = new IntersectionObserver(entries => {
  for (const { target: { stage }, isIntersecting } of entries) {
    if (isIntersecting && !stage.visible) stage.join(beat);
    stage.visible = isIntersecting;
  }
  wake();
}, { rootMargin: '80px' });
export function join(canvas, stage) {
  canvas.stage = stage; stage.visible = false;
  stages.add(stage); watcher.observe(canvas);
  return () => { stages.delete(stage); watcher.unobserve(canvas); };
}
