<script>
  import { formatNumber, t } from 'whisper-i18n/svelte';
  import { PALETTES, THROWS, paletteOf } from '../stage/colors.js';
  import { heroLayout } from './layouts.js';
  import { guest, harbor, icon } from '../stage/cast.js';
  import { motion } from '../stage/motion.svelte.js';
  import Stage from '../stage/Stage.svelte';
  import Icon from '../ui/Icon.svelte';
  import Party from '../ui/Party.svelte';

  let { app } = $props();
  let stage = $state(), thrower = $state(), floor = $state(['icecreamgb']), next = $state('icecreamgb'), status = $state('');
  let small = $state(innerWidth < 900);
  const cast = $derived(small
    ? [{ guest: guest('flamingo') }, { guest: guest('duck'), carry: harbor(true), wide: 8 }, { guest: guest('duck'), carry: icon(true), wide: 8 }]
    : [{ guest: guest('flamingo') }, { guest: guest('duck'), carry: harbor(false), wide: 8 }, { guest: guest('crab'), wide: 13 }, { guest: guest('duck'), carry: icon(false), wide: 8 }]);
  const now = $derived(paletteOf(next));

  function pick(id, from) {
    next = id;
    stage.throwPiece(0, id, from.getBoundingClientRect());
  }
  const colors = palette => t('colors', { count: palette.colors.length, n: formatNumber(palette.colors.length) });
  function landed(_, id) { if (id === next) status = t('hero.status', { name: paletteOf(id).name, colors: colors(paletteOf(id)) }); }
</script>

<svelte:window onresize={() => (small = innerWidth < 900)} />

<section class="hero">
  <div class="intro">
    <h1>{t('hero.title')}</h1>
    <div class="pitch">
      <p class="lead">{t('hero.text')}</p>
      <Party href={app}>{t('nav.open')}</Party>
      <p class="facts">{t('hero.facts')}</p>
    </div>
  </div>
  <Stage bind:this={stage} {cast} layout={heroLayout} bind:palettes={floor} label={t('hero.scene', { name: now.name })} height={small ? 'var(--floor-small)' : 'var(--floor-wide)'} onland={landed} />
  <div class="under">
    <!-- On a phone the palettes come first, right under the floor. -->
    {#if small}{@render palettes()}{@render original()}{:else}{@render original()}{@render palettes()}{/if}
    <p class="hidden" role="status">{status}</p>
  </div>
</section>

{#snippet original()}
  <div class="original">
    <h2>{t('hero.rule')}</h2>
    <button class="quiet" onclick={() => (motion.paused = !motion.paused)}><Icon name={motion.paused ? 'play' : 'pause'} size={18} />{motion.paused ? t('hero.play') : t('hero.pause')}</button>
  </div>
{/snippet}

{#snippet palettes()}
  <div class="palette">
    <div class="now">
      <p><b>{now.name}</b> <span>{colors(now)}{#if now.source.url}, <a href={now.source.url}>{t('hero.by', { author: now.source.credit })}</a>{/if}</span></p>
      <button class="throw" bind:this={thrower} onclick={() => pick(THROWS[(THROWS.indexOf(next) + 1) % THROWS.length], thrower)}>{t('hero.throw')}</button>
    </div>
    <fieldset class="chips">
      <legend class="hidden">{t('hero.palettes')}</legend>
      {#each PALETTES as palette (palette.id)}
        {@const id = palette.id.slice(7)}
        <label class="chip"><input type="radio" name="palette" value={id} checked={next === id} onchange={event => pick(id, event.currentTarget.parentElement)} />
          <span style:--colors={`linear-gradient(90deg,${palette.colors.map((color, i, all) => `${color} ${i / all.length * 100}% ${(i + 1) / all.length * 100}%`).join(',')})`}></span><em>{palette.name}</em></label>
      {/each}
    </fieldset>
  </div>
{/snippet}
