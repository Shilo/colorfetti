<script>
  import { t } from 'whisper-i18n/svelte';
  import { parseColorCode } from './lib/color-code.js';
  import { describeColor } from './lib/color-description.js';
  import { paintPaletteSwatch } from './lib/palette-preview.js';

  let { label, value, code = $bindable(), disabled = false, oncommit } = $props();
  const id = $props.id();
  let error = $state('');
  const description = $derived(t(`colors.${describeColor(value)}`));

  function commit() {
    if (disabled) return;
    const color = parseColorCode(code);
    if (!color) { error = t('paletteErrors.code'); return; }
    error = oncommit(color) || '';
    if (!error) code = color;
  }
  function pick(event) {
    if (disabled) return;
    const color = event.currentTarget.value;
    error = oncommit(color) || '';
    if (error) event.currentTarget.value = value;
    else code = color;
  }
</script>

<div class="palette-color-field">
  <div class="palette-color-controls">
    <label class="palette-color-label">{label}<span class="palette-color-input" class:is-disabled={disabled}>
      <input type="color" {value} {disabled} onchange={pick} aria-describedby={id + '-description'} />
      <canvas aria-hidden="true" use:paintPaletteSwatch={value}></canvas>
    </span></label>
    <input class="glass-input palette-color-code" aria-label={t('editor.code', { name: label })} aria-invalid={!!error && parseColorCode(code) !== value}
      aria-describedby={id + '-description' + (error ? ' ' + id + '-error' : '')} type="text" bind:value={code} {disabled}
      placeholder="#aabbcc" autocomplete="off" autocapitalize="off" spellcheck="false"
      oninput={() => error = ''} onblur={commit}
      onkeydown={event => { if (event.key === 'Enter') { event.preventDefault(); commit(); } }} />
  </div>
  <p id={id + '-description'} class="palette-color-description">{description} <span>· {t('editor.approximate')}</span></p>
  {#if error}<p id={id + '-error'} class="palette-editor-error" role="alert">{error}</p>{/if}
</div>
