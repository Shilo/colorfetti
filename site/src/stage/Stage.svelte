<script>
  // A stretch of the floor: pieces of confetti (plain boxes) and, above them, one canvas with the
  // dancing guests. `throwPiece` is the throw: the new piece flies in and lands under everybody.
  import { onMount } from 'svelte';
  import { FLOORS, paletteOf } from './colors.js';
  import { Line, TILE } from './line.js';
  import { join, motion, still, wake } from './motion.svelte.js';
  import { lights } from '../ui/lights.svelte.js';

  let { cast = [], layout, palettes = $bindable([]), height, label, start = 0, narrow = 3, plain = false, onland } = $props();
  let box = $state(), canvas = $state();
  let width = $state(0), high = $state(0), scale = $state(4);
  let pieces = $state([]);
  let flying = $state([]); // pieces in the air
  let line;

  // Whole device pixels for every art pixel, also at 125 % or 150 % display scaling.
  function fit() {
    if (!line || !box) return;
    const density = devicePixelRatio || 1, target = box.clientWidth >= 1700 ? 5 : box.clientWidth >= 900 ? 4 : narrow;
    scale = Math.max(1, Math.round(target * density)) / density;
    width = Math.ceil(box.clientWidth / scale); high = Math.floor(box.clientHeight / scale);
    line.resize(width, high, lights.dark);
    pieces = line.pieces;
  }

  onMount(() => {
    line = new Line(canvas, { cast, layout, start });
    line.palettes = [...palettes];
    fit();
    const leave = join(canvas, line), watch = new ResizeObserver(fit);
    watch.observe(box);
    return () => { leave(); watch.disconnect(); };
  });
  $effect(() => { lights.dark; motion.paused; motion.reduced; if (line) { line.quiet = motion.reduced; fit(); wake(); } });
  $effect(() => { if (line && cast !== line.cast) { line.cast = cast; line.draw(); } });

  const FLIGHT = 430;
  let order = 0;
  export function throwPiece(index, id, from) {
    if (still() || !from) return land(index, id);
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
    run.onfinish = () => { land(flight.index, flight.id); flying = flying.filter(other => other.key !== flight.key); };
    return { destroy: () => run.cancel() };
  }
  function land(index, id) {
    palettes[index] = id;
    if (line && still()) { line.palettes[index] = id; line.draw(); }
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

<div class="stage" class:plain bind:this={box} style:height={height} role="img" aria-label={label}>
  {#each pieces as piece, index (index)}
    <div class="piece" style={paper(piece, palettes[index])}><i style:background={strip(palettes[index])}></i></div>
  {/each}
  {#each flying as flight (flight.key)}
    <div class="piece" style={paper(pieces[flight.index], flight.id)} use:fly={flight}><i style:background={strip(flight.id)}></i></div>
  {/each}
  <canvas bind:this={canvas} style:width="{width * scale}px" style:height="{high * scale}px"></canvas>
</div>
