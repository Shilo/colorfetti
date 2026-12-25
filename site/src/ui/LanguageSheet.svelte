<script>
  // Languages on one uncut sheet of confetti. The rows are cut in different places, and the
  // chosen piece is popped out of the sheet.
  import { matchLocale } from 'whisper-i18n';
  import { getChoice, getLocale, getLocales, localeName, resetLocale, setLocale, t } from 'whisper-i18n/svelte';
  import Icon from './Icon.svelte';

  // Rows of one or two pieces, a long name beside a short one. Width in twelfths of the sheet.
  const SHEET = [
    ['en', 5, 'orange'], ['id', 7, 'teal'],
    ['pt-BR', 12, 'violet'],
    ['tr', 5, 'yellow'], ['de', 7, 'pink'],
    ['fr', 7, 'orange'], ['es', 5, 'teal'],
    ['ko', 5, 'pink'], ['ja', 7, 'yellow'],
    ['zh-Hans', 12, 'teal'],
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
    const last = items.length - 1, middle = item => item.offsetLeft + item.offsetWidth / 2;
    // Up and down go to the nearest piece of the next row, and round at the ends.
    const row = way => {
      const here = items[Math.max(at, 0)], tops = [...new Set(items.map(item => item.offsetTop))].sort((a, b) => a - b);
      const top = tops[(tops.indexOf(here.offsetTop) + way + tops.length) % tops.length];
      const near = items.filter(item => item.offsetTop === top).sort((a, b) => Math.abs(middle(a) - middle(here)) - Math.abs(middle(b) - middle(here)));
      return items.indexOf(near[0]);
    };
    const to = {
      Home: () => 0, End: () => last,
      ArrowRight: () => (at === last ? 0 : at + 1), ArrowLeft: () => (at > 0 ? at - 1 : last),
      ArrowDown: () => row(1), ArrowUp: () => row(-1),
    }[event.key]?.();
    if (to == null) return;
    event.preventDefault(); items[to].focus();
  }
  // "Português (Brasil)": a phone has room for the first part only.
  const [name, region] = $derived(localeName(getLocale()).split(' ('));
</script>

<svelte:window onpointerdown={event => { if (open && !root.contains(event.target)) close(false); }} />

<div class="language" bind:this={root} onfocusout={event => { if (event.relatedTarget && !root.contains(event.relatedTarget)) close(false); }}>
  <button class="bar-button" bind:this={button} aria-haspopup="menu" aria-expanded={open} aria-label="{t('nav.language')}: {localeName(getLocale())}" onclick={() => toggle()}
    onkeydown={event => { if (event.key === 'ArrowDown' && !open) { event.preventDefault(); toggle(true); } else if (event.key === 'Escape') close(true); }}>
    <Icon name="language" /><span class="language-word">{t('nav.language')}</span><span class="language-name" lang={getLocale()}>{name}{#if region}<span class="language-region"> ({region}</span>{/if}</span>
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
