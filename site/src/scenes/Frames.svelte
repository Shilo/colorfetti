<script>
  import { formatNumber, t } from 'whisper-i18n/svelte';
  import gif from '../art/dancing-skeleton.gif';
  import facts from '../art/facts.js';
  import { guest } from '../stage/cast.js';
  import { THROWS, paletteOf } from '../stage/colors.js';
  import Stage from '../stage/Stage.svelte';
  import { framesLayout } from './layouts.js';

  let stage = $state(), thrower = $state(), small = $state(innerWidth < 900), status = $state('');
  let floor = $state(['mulfok32', 'mulfok32']), next = $state('mulfok32');
  const now = $derived(paletteOf(next)), layout = framesLayout({ guest: guest('skeleton') });

  function another() {
    next = THROWS[(THROWS.indexOf(next) + 1) % THROWS.length];
    const from = thrower.getBoundingClientRect();
    stage.throwPiece(1, next, from); stage.throwPiece(0, next, from);
  }
</script>

<svelte:window onresize={() => (small = innerWidth < 900)} />

<section class="scene frames">
  <div class="text">
    <h2>{t('motion.title')}</h2>
    <p>{t('motion.text')}</p>
    <div class="row">
      <button class="throw" bind:this={thrower} onclick={another}>{t('hero.throw')}</button>
      <p class="name"><b>{now.name}</b> {t('colors', { count: now.colors.length })}</p>
    </div>
  </div>
  <Stage bind:this={stage} {layout} narrow={2} bind:palettes={floor} height={small ? '360px' : 'var(--frames)'}
    label={t('motion.scene', { count: 8, name: now.name })} onland={(_, id) => (status = paletteOf(id).name)} />
  <p class="gift"><a href={gif} download="dancing-skeleton.gif">{t('motion.gift')}</a>
    <span>{t('motion.giftText', { frames: facts.gif.frames, colors: t('colors', { count: facts.gif.colors }), size: formatNumber(facts.gif.kilobytes) })}</span></p>
  <p class="hidden" role="status">{status}</p>
</section>
