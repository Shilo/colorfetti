<script>
  import { t } from 'whisper-i18n/svelte';
  import market from '../art/postcards/market.png';
  import oasis from '../art/postcards/oasis.png';
  import snow from '../art/postcards/snow.png';
  import postcards from '../art/postcards/palettes.js';
  import { guest, harbor } from '../stage/cast.js';
  import { addPalette } from '../stage/colors.js';
  import Stage from '../stage/Stage.svelte';
  import { postcardLayout } from './postcard-floor.js';

  const images = { market, oasis, snow };
  const paletteId = id => 'postcard-' + id;
  for (const { id, colors, floor } of postcards) addPalette(paletteId(id), id, colors, floor);

  let stage = $state();
  let viewport = $state(0);
  let selected = $state('market');
  let floor = $state([paletteId('market')]);
  let announced = $state('');
  const narrow = $derived(viewport < 900);
  const cast = $derived([
    { guest: guest('octopus'), carry: harbor(narrow), wide: 12 },
    { guest: guest('skeleton'), wide: 7 },
    { guest: guest('boombox'), wide: 11 },
  ]);
  const names = $derived({
    market: t('postcards.names.market'),
    oasis: t('postcards.names.oasis'),
    snow: t('postcards.names.snow'),
  });
  const count = $derived(postcards.find(card => card.id === selected).colors.length);
  const visible = $derived(floor[0].slice('postcard-'.length));

  function choose(id, label) {
    selected = id;
    announced = '';
    stage.throwPiece(0, paletteId(id), label.getBoundingClientRect());
  }

  function landed(_, id) {
    if (id === paletteId(selected)) announced = selected;
  }

  const swatches = colors => `linear-gradient(90deg, ${colors.map((color, i) =>
    `${color} ${100 * i / colors.length}% ${100 * (i + 1) / colors.length}%`).join(', ')})`;
</script>

<svelte:window bind:innerWidth={viewport} />

<section class="postcards">
  <div class="intro">
    <div class="copy">
      <h2>{t('postcards.title')}</h2>
      <p>{t('postcards.text')}</p>
    </div>
    <fieldset>
      <legend>{t('postcards.choose')}</legend>
      <div class="cards">
        {#each postcards as { id, colors } (id)}
          <label>
            <input class="hidden" type="radio" name="postcard" value={id} checked={selected === id}
              onchange={event => choose(id, event.currentTarget.labels[0])} />
            <span class="print">
              <img src={images[id]} width="96" height="64" alt="" decoding="async" />
              <span class="swatches" style:background={swatches(colors)} aria-hidden="true"></span>
            </span>
            <span class="caption">{names[id]}</span>
            <span class="check" aria-hidden="true">✓</span>
          </label>
        {/each}
      </div>
      <p class="found">{t('postcards.found', { count })}</p>
    </fieldset>
  </div>
  <Stage bind:this={stage} {cast} layout={postcardLayout} bind:palettes={floor}
    label={t('postcards.scene', { name: names[visible] })} start={3}
    height={narrow ? '288px' : 'var(--floor-wide)'} onland={landed} />
  <p class="hidden" role="status">{announced ? t('postcards.status', { name: names[announced] }) : ''}</p>
</section>

<style>
  section.postcards { padding-top: 0; }

  .intro {
    padding-block: 0;
    position: relative;
    z-index: 1;
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto;
    align-items: end;
    gap: clamp(24px, 5vw, 82px);
    padding-inline: var(--gap);
  }

  .copy { display: grid; gap: 18px; }
  h2 { max-inline-size: 18ch; }
  .copy p { max-inline-size: 36em; color: var(--soft); font-size: clamp(18px, 1.45vw, 24px); }
  fieldset { justify-self: end; }
  legend { margin-block-end: 9px; font-weight: 700; }
  .found { margin-block-start: 12px; color: var(--soft); font-size: 14px; }
  .cards { display: grid; grid-template-columns: repeat(3, 192px); gap: 12px; align-items: start; }
  label {
    display: grid;
    position: relative;
    gap: 8px;
    min-block-size: 44px;
    padding-block-end: 9px;
    background: var(--sheet);
    box-shadow: 0 0 0 1px var(--line);
    cursor: pointer;
    backface-visibility: hidden;
  }

  label:nth-child(2) { margin-block-start: 14px; }
  label:nth-child(3) { margin-block-start: 5px; }
  label:has(:checked) { box-shadow: 0 0 0 2px var(--ink); }
  label:has(:focus-visible) { outline: 3px solid var(--ink); outline-offset: 4px; }
  label:active { translate: 0 2px; }

  .print { display: grid; gap: 2px; }
  img { image-rendering: pixelated; display: block; inline-size: 192px; block-size: 128px; }
  .swatches { block-size: 4px; }
  .caption { padding-inline: 8px; font-size: 16px; line-height: 1.25; font-weight: 650; overflow-wrap: anywhere; }
  .check {
    position: absolute;
    inset: 4px 4px auto auto;
    display: grid;
    place-items: center;
    inline-size: 24px;
    block-size: 24px;
    background: var(--ink);
    color: var(--floor);
    font: 700 17px/1 system-ui, sans-serif;
    visibility: hidden;
  }
  label:has(:checked) .check { visibility: visible; }

  @media (hover: hover) {
    label:hover { box-shadow: 0 0 0 2px var(--ink), 0 5px 0 var(--line); }
  }

  @media (max-width: 1099px) {
    .cards { grid-template-columns: repeat(3, 96px); }
    img { inline-size: 96px; block-size: 64px; }
  }

  @media (max-width: 899px) {
    .intro {grid-template-columns: minmax(0, 1fr); gap: 24px; padding-inline: 8px; }
    .copy { padding-inline: max(0px, calc(var(--gap) - 8px)); }
    fieldset { justify-self: center; }
    .cards { gap: 6px; }
    label:nth-child(2) { margin-block-start: 9px; }
    .caption { font-size: 14px; padding-inline: 5px; }
  }

  @media (prefers-reduced-motion: reduce) {
    label:active { translate: none; }
  }
</style>
