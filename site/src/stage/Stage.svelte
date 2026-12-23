<script>
  // A stretch of the floor: pieces of confetti (plain boxes) and, above them, one canvas with the
  // dancing guests. `throwPiece` is the throw: the new piece flies in and lands under everybody.
  import { onMount, untrack } from 'svelte';
  import { FLOORS, paletteOf } from './colors.js';
  import { Line, TILE } from './line.js';
  import { join, motion, rest, still, wake } from './motion.svelte.js';
  import { lights } from '../ui/lights.svelte.js';

  let { cast = [], layout, palettes = $bindable([]), height, label, start = 0, narrow = 3, plain = false, onland } = $props();
  let box = $state(), canvas = $state();
  let width = $state(0), high = $state(0), scale = $state(4);
  let pieces = $state([]);
  let flying = $state([]); // pieces in the air
  let line;

  // Whole device pixels for every art pixel, also at 125 % or 150 % display scaling. In between,
  // the art gets smaller and not larger, so that a floor always has room for all its rows.
  // The steps are the ones of the style sheet, which sets the height of each floor.
  function fit() {
    if (!line || !box) return;
    const density = devicePixelRatio || 1, target = innerWidth >= 1700 ? 5 : innerWidth >= 1200 ? 4 : innerWidth >= 900 ? 3 : narrow;
    const size = Math.max(1, Math.floor(target * density + .15)) / density, across = Math.ceil(box.clientWidth / size), down = Math.floor(box.clientHeight / size);
    if (size !== scale || across !== width || down !== high) settle(); // what is in the air aimed at the old floor
    scale = size; width = across; high = down;
    line.resize(width, high, lights.dark, innerWidth < 900);
    pieces = line.pieces;
  }

  onMount(() => {
    line = new Line(canvas, { cast, layout, start });
    line.palettes = [...palettes];
    fit();
    const leave = join(canvas, line), watch = new ResizeObserver(fit);
    watch.observe(box);
    const hidden = () => { if (document.hidden) { settle(); line.calm(rest()); } };
    document.addEventListener('visibilitychange', hidden);
    return () => { leave(); watch.disconnect(); document.removeEventListener('visibilitychange', hidden); };
  });
  $effect(() => { lights.dark; untrack(() => { if (line) { fit(); wake(); } }); });
  $effect(() => {
    const { paused, reduced } = motion;
    untrack(() => { if (line) { if (paused) { settle(); line.calm(rest()); } line.quiet = paused && reduced; wake(); } });
  });
  $effect(() => { if (line && cast !== line.cast) { line.cast = cast; line.draw(); } });

  const FLIGHT = 430;
  let order = 0;
  // Everything in the air is on the floor at once. With `index`, only what flies to that piece.
  function settle(index) {
    for (const flight of [...flying]) if (index == null || flight.index === index) finish(flight.key);
  }
  function finish(key) {
    const flight = flying.find(other => other.key === key);
    if (!flight) return; // already settled
    flying = flying.filter(other => other.key !== key);
    land(flight.index, flight.id);
  }
  export function throwPiece(index, id, from) {
    settle(index); // a quick second throw: the first one lands now, so every throw counts
    if (still() || !from || !box.animate) return land(index, id);
    const piece = pieces[index], area = box.getBoundingClientRect();
    const to = { x: piece.x * scale, y: piece.y * scale, w: piece.w * scale, h: piece.h * scale };
    const start = { x: from.left + from.width / 2 - area.left - to.x - to.w / 2, y: from.top + from.height / 2 - area.top - to.y - to.h / 2, s: Math.max(.06, from.width / to.w) };
    const turn = order % 2 ? 1 : -1, flight = { key: ++order, index, id, frames: [] };
    for (let i = 0; i <= 16; i++) {
      const u = i / 16, along = 1 - (1 - u) ** 1.6, arc = -Math.sin(Math.PI * u) * 90;
      const size = start.s + (1.05 - start.s) * u ** 1.4;
      flight.frames.push({ transform: `translate(${(start.x * (1 - along)).toFixed(1)}px, ${(start.y * (1 - along) + arc * (1 - u * .4)).toFixed(1)}px) scale(${size.toFixed(3)}) perspective(1400px) rotateX(${((1 - u) * 540 * turn).toFixed(1)}deg) rotateZ(${((1 - u) ** 1.5 * 70 * turn).toFixed(1)}deg)` });
    }
    flying.push(flight);
    line.jump(FLIGHT + 30);
  }
  function fly(node, flight) {
    const run = node.animate(flight.frames, { duration: FLIGHT, fill: 'forwards' });
    const late = setTimeout(() => finish(flight.key), FLIGHT + 200); // in case the browser never says that it is over
    run.onfinish = () => finish(flight.key);
    return { destroy: () => { clearTimeout(late); run.cancel(); } };
  }
  function land(index, id) {
    palettes[index] = id;
    if (line && (still() || document.hidden)) { line.palettes[index] = id; line.draw(); }
    else if (line) { // it hits the floor, gives a little and lies still
      line.impact(index, id);
      box.children[index].animate([{ transform: 'scale(1.05)' }, { transform: 'scale(.992)', offset: .55 }, { transform: 'none' }], { duration: 170, easing: 'ease-out' });
    }
    onland?.(index, id);
  }

  const paper = (piece, id) => {
    const floor = FLOORS[id], unit = n => (n * scale).toFixed(3) + 'px';
    return `left:${unit(piece.x)};top:${unit(piece.y)};width:${unit(piece.w)};height:${unit(piece.h)};--day:${floor.day};--night:${floor.night};--tile:${unit(TILE)};--px:${unit(1)}`;
  };
  const strip = id => {
    const { colors } = paletteOf(id);
    return `linear-gradient(90deg,${colors.map((color, i) => `${color} ${(i / colors.length * 100).toFixed(3)}% ${((i + 1) / colors.length * 100).toFixed(3)}%`).join(',')})`;
  };
</script>

<div class="stage" class:plain bind:this={box} style:height={height} role={label ? 'img' : undefined} aria-label={label} aria-hidden={label ? undefined : 'true'}>
  {#each pieces as piece, index (index)}
    <div class="piece" style={paper(piece, palettes[index])}><i style:background={strip(palettes[index])}></i></div>
  {/each}
  {#each flying as flight (flight.key)}
    <div class="piece" style={paper(pieces[flight.index], flight.id)} use:fly={flight}><i style:background={strip(flight.id)}></i></div>
  {/each}
  <canvas bind:this={canvas} style:width="{width * scale}px" style:height="{high * scale}px"></canvas>
</div>
