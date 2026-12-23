<script>
  // Languages on one uncut sheet of confetti. The rows are cut in different places, and the
  // chosen piece is popped out of the sheet.
  import { matchLocale } from 'whisper-i18n';
  import { getChoice, getLocale, getLocales, localeName, resetLocale, setLocale, t } from 'whisper-i18n/svelte';
  import Icon from './Icon.svelte';

  // Two pieces to a row, a long name beside a short one. Width in twelfths of the sheet.
  const SHEET = [
    ['en', 5, 'orange'], ['id', 7, 'teal'],
    ['pt-BR', 8, 'violet'], ['tr', 4, 'yellow'],
    ['de', 5, 'pink'], ['es', 7, 'orange'],
    ['fr', 7, 'yellow'], ['ko', 5, 'violet'],
    ['ja', 5, 'teal'], ['zh-Hans', 7, 'pink'],
  ];
  let open = $state(false), failed = $state(false);
  let root, button = $state(), sheet = $state();
  const automatic = $derived(matchLocale(navigator.languages, getLocales()) || 'en');

  function toggle(value = !open) {
    open = value; failed = false;
    if (open) requestAnimationFrame(() => sheet?.querySelector('[aria-checked="true"]')?.focus());
  }
  function close(focus) { if (open) { open = false; if (focus) button.focus(); } }
  let turns = 0;
  async function choose(id) {
    const turn = ++turns;
    failed = false;
    const done = id ? await setLocale(id) : await resetLocale();
    if (turn !== turns) return; // another piece was chosen meanwhile
    if (done === false) { failed = true; return; }
    close(true);
  }
  function keys(event) {
    if (event.key === 'Escape') { event.stopPropagation(); return close(true); }
    const items = [...sheet.querySelectorAll('[role="menuitemradio"]')], at = items.indexOf(document.activeElement);
    const last = items.length - 1; // 0 is the wide piece, then two to a row
    const to = {
      Home: 0, End: last,
      ArrowRight: at === last ? 0 : at + 1, ArrowLeft: at > 0 ? at - 1 : last,
      ArrowDown: at <= 0 ? 1 : at + 2 > last ? 0 : at + 2, ArrowUp: at <= 0 ? last - 1 : at <= 2 ? 0 : at - 2,
    }[event.key];
    if (to == null) return;
    event.preventDefault(); items[to].focus();
  }
</script>

<svelte:window onpointerdown={event => { if (open && !root.contains(event.target)) close(false); }} />

<div class="language" bind:this={root} onfocusout={event => { if (event.relatedTarget && !root.contains(event.relatedTarget)) close(false); }}>
  <button class="bar-button" bind:this={button} aria-haspopup="menu" aria-expanded={open} aria-label="{t('nav.language')}: {localeName(getLocale())}" onclick={() => toggle()}
    onkeydown={event => { if (event.key === 'ArrowDown' && !open) { event.preventDefault(); toggle(true); } else if (event.key === 'Escape') close(true); }}>
    <Icon name="language" /><span class="language-word">{t('nav.language')}</span><span class="language-name" lang={getLocale()}>{localeName(getLocale())}</span>
  </button>
  {#if open}
    <div class="sheet" role="menu" tabindex="-1" aria-label={t('nav.language')} bind:this={sheet} onkeydown={keys}>
      <button class="cut wide" role="menuitemradio" aria-checked={!getChoice()} tabindex="-1" onclick={() => choose()}>
        <span class="face"><b>{t('nav.automatic')}</b><small lang={automatic}>{localeName(automatic)}</small><Icon name="check" size={18} /></span>
      </button>
      {#each SHEET as [id, width, color] (id)}
        <button class="cut {color}" style:--w={width} role="menuitemradio" aria-checked={getChoice() === id} tabindex="-1" lang={id} onclick={() => choose(id)}>
          <span class="face"><b>{localeName(id)}</b><Icon name="check" size={18} /></span>
        </button>
      {/each}
      {#if failed}<p role="alert">{t('nav.languageFailed')}</p>{/if}
    </div>
  {/if}
</div>
