<script>
  // The line dances from one scene to the next: a row of guests across the page, there or back.
  import { guest } from '../stage/cast.js';
  import Stage from '../stage/Stage.svelte';
  import { mirror, rowLayout } from './layouts.js';

  let { guests, back = false, start = 0 } = $props();
  const WIDE = { octopus: 11, boombox: 11, crab: 13, duck: 8 };
  const cast = $derived(guests.map(name => ({ guest: guest(name), wide: WIDE[name] })));
</script>

<Stage {cast} {start} layout={back ? mirror(rowLayout) : rowLayout} height="var(--row)" />
