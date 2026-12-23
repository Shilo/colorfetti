<script>
  import { getLocale, t } from 'whisper-i18n/svelte';
  import { intl } from 'whisper-i18n';
  import { PALETTES } from '../stage/colors.js';

  let { app } = $props();
  const REPO = 'https://github.com/Shilo/colorfetti';
  // Credit every artist once, with a link to the first palette of theirs.
  const artists = PALETTES.filter((palette, i) => palette.source.url && PALETTES.findIndex(other => other.source.credit === palette.source.credit) === i);
  const parts = $derived.by(() => {
    const list = intl('ListFormat', { type: 'conjunction' }, getLocale()).formatToParts(artists.map((_, i) => String(i)));
    const [before, after] = t('footer.palettes', { names: '\n' }).split('\n');
    return [{ value: before }, ...list.map(part => (part.type === 'element' ? { artist: artists[part.value] } : part)), { value: after }];
  });
  const music = $derived(t('footer.music', { name: '\n', license: '\t' }).split(/(\n|\t)/));
</script>

<footer>
  <nav>
    <a href="https://github.com/Shilo/Shilo/blob/main/TERMS.md">{t('footer.terms')}</a>
    <a href={REPO}>{t('footer.source')}</a>
    <a href="{app}colorfetti-trailer.mp4">{t('footer.trailer')}</a>
    <a href="{REPO}/blob/main/docs/brand.md">{t('footer.brand')}</a>
    <a href="{app}THIRD-PARTY-NOTICES.txt">{t('footer.notices')}</a>
  </nav>
  <p>{t('footer.art')}</p>
  <p>{#each parts as part, i (i)}{#if part.artist}<a href={part.artist.source.url}>{part.artist.source.credit}</a>{:else}{part.value}{/if}{/each}</p>
  <p>{#each music as part, i (i)}{#if part === '\n'}<a href="https://gregor-quendel.itch.io/">Gregor Quendel</a>{:else if part === '\t'}<a href="https://creativecommons.org/licenses/by-nc/4.0/">CC BY-NC 4.0</a>{:else}{part}{/if}{/each}</p>
</footer>
