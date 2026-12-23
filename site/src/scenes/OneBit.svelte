<script>
  import { getLocale, t } from 'whisper-i18n/svelte';
  import { intl } from 'whisper-i18n';
  import facts from '../art/facts.js';
  import rooms from '../art/onebit.js';
  import { drawn } from '../stage/cast.js';
  import { addPalette } from '../stage/colors.js';
  import Stage from '../stage/Stage.svelte';
  import { roomsLayout } from './layouts.js';

  // These guests are finished output of the app's 1-bit styles, so nothing recolors them here.
  // Every floor takes the color that the style leaves the more room to.
  const LIGHT = ['octopus', 'crab'];
  const members = rooms.map(room => ({ guest: drawn(room) }));
  const floor = rooms.map(({ name, pair, colors: [dark, light] }) => {
    const [ground, foot] = LIGHT.includes(name) ? [light, light] : [dark, light];
    addPalette('pair-' + pair, pair, [dark, light], { day: ground, night: ground, foot });
    return 'pair-' + pair;
  });
  const layout = roomsLayout(members);
  const STYLES = { cutout: 'onebit.style.cutout', hatch: 'onebit.style.hatch', icon: 'onebit.style.icon', atkinson: 'onebit.style.atkinson', lines: 'onebit.style.lines' };
  const names = $derived(intl('ListFormat', { type: 'conjunction' }, getLocale()).format(rooms.map(room => t(STYLES[room.style]))));
  let small = $state(innerWidth < 900);
</script>

<svelte:window onresize={() => (small = innerWidth < 900)} />

<section class="scene onebit">
  <Stage {layout} palettes={floor} height={small ? '480px' : 'var(--rooms)'} label={t('onebit.scene', { styles: names })} />
  <ul class="tags" aria-hidden="true">
    {#each rooms as room (room.name)}<li><b>{t(STYLES[room.style])}</b> {room.pair}</li>{/each}
  </ul>
  <div class="text">
    <h2>{t('onebit.title')}</h2>
    <p>{t('onebit.text', { styles: facts.styles, pairs: facts.pairs })}</p>
  </div>
</section>
