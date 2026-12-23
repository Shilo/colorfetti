<script>
  import { getLocale, t } from 'whisper-i18n/svelte';
  import facts from '../art/facts.js';
  import { lights } from '../ui/lights.svelte.js';
  import Row from './Row.svelte';

  // Real screenshots of the current app with this page's guests on its wall, one for each language,
  // for lights on and off. Only the ones in use are loaded.
  const shots = import.meta.glob('../shots/*.webp', { eager: true, import: 'default', query: '?url' });
  const shot = kind => shots[`../shots/${kind}-${lights.dark ? 'dark' : 'light'}-${getLocale()}.webp`] ?? shots[`../shots/${kind}-${lights.dark ? 'dark' : 'light'}-en.webp`];
  const LIST = [['app.images', 'app.imagesText'], ['app.palettes', 'app.palettesText'], ['app.tune', 'app.tuneText'], ['app.save', 'app.saveText'], ['app.device', 'app.deviceText']];
</script>

<section class="app">
  <h2>{t('app.title')}</h2>
  <!-- The guests dance in on the upper edge of the app, and lie on its wall. -->
  <Row guests={['flamingo', 'crab', 'skeleton', 'octopus', 'boombox', 'duck']} />
  <img class="wide" src={shot('desktop')} width="1440" height="800" loading="lazy" decoding="async" alt={t('app.shot', { name: 'Mulfok 32' })} />
  <div class="more">
    <img class="tall" src={shot('phone')} width="390" height="780" loading="lazy" decoding="async" alt={t('app.phone')} />
    <dl>
      {#each LIST as [title, text] (title)}<div><dt>{t(title)}</dt><dd>{t(text, { count: facts.presets })}</dd></div>{/each}
    </dl>
  </div>
</section>
