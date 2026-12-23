// Export the original showcase art for loading in the Colorfetti app.
// node site/art/app-files.mjs <output-directory>
import { copyFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { encodePaletteGif } from '../../src/lib/gif.js';
import { EMPTY_INDEX } from '../../src/lib/quantize.js';
import cast from '../src/art/cast.js';
import { harborPicture, musicIcon } from '../src/art/pictures.js';
import { png } from './draw.mjs';

const requested = process.argv[2];
if (!requested) throw new Error('Pass the directory for the original showcase art.');
const output = resolve(requested);
mkdirSync(output, { recursive: true });

const scale = 2, delay = 270;

function indexedFrames(guest) {
  const { w, h, frames } = guest;
  return frames.map(frame => {
    const source = Buffer.from(frame, 'base64');
    const width = w * scale, height = h * scale;
    const indices = new Uint16Array(width * height);
    for (let y = 0; y < height; y++) {
      const row = Math.floor(y / scale) * w;
      for (let x = 0; x < width; x++) {
        const index = source[row + Math.floor(x / scale)];
        indices[y * width + x] = index ? index - 1 : EMPTY_INDEX;
      }
    }
    return { indices, delay };
  });
}

function savePicture(name, { width, height, data }) {
  writeFileSync(join(output, name + '.png'), png(width, height, data));
}

for (const name of ['flamingo', 'crab', 'boombox', 'octopus', 'skeleton', 'duck']) {
  const guest = cast[name];
  const bytes = await encodePaletteGif({
    w: guest.w * scale,
    h: guest.h * scale,
    colors: guest.colors,
    frames: indexedFrames(guest),
    loop: 0,
  });
  writeFileSync(join(output, name + '.gif'), bytes);
}

// The painted harbor has thousands of colors. Keep it separate from the duck
// so the reference art has its original colors and the duck stays animated.
savePicture('harbor', harborPicture(176, 132));
savePicture('music-icon', musicIcon(56));
const postcardNames = { market: 'night-market', oasis: 'desert-oasis', snow: 'snow-at-dawn' };
for (const [id, name] of Object.entries(postcardNames)) {
  copyFileSync(new URL(`../src/art/postcards/${id}.png`, import.meta.url), join(output, name + '.png'));
}
