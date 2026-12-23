<script>
  import { t } from 'whisper-i18n/svelte';
  import { guest, harbor, icon } from '../stage/cast.js';
  import Stage from '../stage/Stage.svelte';
  import { finaleLayout } from './layouts.js';

  let { app } = $props();
  let small = $state(innerWidth < 900);
  // The confetti in the button is the logo's.
  const layout = finaleLayout(['#f47a34', '#0eaaa5', '#7952c7', '#e63e82', '#f4c340']);
  const cast = $derived([{ guest: guest('flamingo') }, { guest: guest('octopus'), wide: 11 }, { guest: guest('duck'), carry: harbor(small), wide: 8 }, { guest: guest('skeleton') }, { guest: guest('crab'), wide: 13 }, { guest: guest('duck'), carry: icon(small), wide: 8 }, { guest: guest('boombox'), wide: 11 }]);
</script>

<svelte:window onresize={() => (small = innerWidth < 900)} />

<section class="finale">
  <div class="text">
    <h2>{t('finale.title')}</h2>
    <p>{t('finale.text')}</p>
  </div>
  <Stage {cast} {layout} palettes={[]} height={small ? '270px' : 'var(--run)'} label={t('finale.scene')} />
  <a class="pool" href={app}><span>{t('nav.open')}</span></a>
</section>
