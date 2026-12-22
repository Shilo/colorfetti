import { GENERATED_PALETTE_ID } from './palette-library.js';

export function compactPaletteName(name, limit = 12) {
  const chars = [...name];
  if (chars.length <= limit) return name;
  const front = Math.ceil((limit - 1) / 2), back = Math.floor((limit - 1) / 2);
  return chars.slice(0, front).join('') + '…' + chars.slice(-back).join('');
}

// The name to show for a palette. Published and saved names are data; Auto is a word of the app.
export const paletteName = (palette, t) => (palette.id === GENERATED_PALETTE_ID ? t('palettes.auto') : palette.name);
// A name made from another one, such as "{name} copy", cut to what a palette's name may hold.
export function derivedName(key, name, t) {
  const room = 64 - [...t(key, { name: '' })].length;
  return t(key, { name: [...name].slice(0, Math.max(1, room)).join('') });
}
