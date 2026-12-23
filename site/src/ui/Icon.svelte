<script module>
  // Lucide icons (ISC license), the same set as in the app.
  const PATHS = {
    language: 'm5 8l6 6m-7 0l6-6l2-3M2 5h12M7 2h1m14 20l-5-10l-5 10m2-4h6',
    check: 'M20 6L9 17l-5-5',
    sun: 'M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32l1.41 1.41M2 12h2m16 0h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41M16 12a4 4 0 1 1-8 0a4 4 0 0 1 8 0',
    moon: 'M20.985 12.486a9 9 0 1 1-9.473-9.472c.405-.022.617.46.402.803a6 6 0 0 0 8.268 8.268c.344-.215.825-.004.803.401',
    pause: 'M9 5v14M15 5v14',
    play: 'M7 4.5v15l12-7.5z',
    caret: 'm6 9l6 6l6-6',
  };
</script>

<script>
  let { name, size = 20 } = $props();
</script>

<svg class="icon" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="square" stroke-linejoin="miter" aria-hidden="true"><path d={PATHS[name]} /></svg>
