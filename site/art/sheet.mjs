import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { colorize, preparePalette, quantize } from '../../src/lib/quantize.js';
import { FULL_PRESETS } from '../../src/lib/palette-library.js';
import cast from '../src/art/cast.js';
import { harborPicture, musicIcon } from '../src/art/pictures.js';
import { png, rgb } from './draw.mjs';

const destination = process.argv[2];
if (!destination) throw new Error('Pass the contact sheet output directory.');
mkdirSync(destination, { recursive: true });

const paper = rgb('#fffdf9'), night = rgb('#17181d'), rule = rgb('#88818c');
const entries = Object.values(cast);
const cellWidth = 50, cellHeight = 50;
const palettes = ['PICO-8', 'Game Boy Green', 'Ice Cream GB', 'Mulfok 32'].map(name => {
  const preset = FULL_PRESETS.find(palette => palette.name === name);
  if (!preset) throw new Error(`Unknown preset ${name}`);
  return preparePalette(preset.colors);
});

function source(guest, frame, silhouette = false) {
  const data = new Uint8ClampedArray(guest.w * guest.h * 4);
  const colors = guest.colors.map(rgb);
  for (const [offset, index] of Buffer.from(guest.frames[frame], 'base64').entries()) {
    if (index) data.set([...(silhouette ? [0,0,0] : colors[index - 1]),255],offset * 4);
  }
  return { width: guest.w, height: guest.h, data };
}

function sheet(name, columns, rows, zoom, background, cell) {
  const width = columns * cellWidth * zoom, height = rows * cellHeight * zoom;
  const pixels = Buffer.alloc(width * height * 4);
  const put = (x, y, color) => pixels.set(color, (y * width + x) * 4);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const color = y % (cellHeight * zoom) === 0 || x % (cellWidth * zoom) === 0 ? rule : background;
      put(x,y,[...color,255]);
    }
  }
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < columns; col++) {
      const { image, floor } = cell(row, col);
      const left = col * cellWidth + Math.floor((cellWidth-image.width)/2);
      const top = (row+1) * cellHeight - 3 - floor;
      for (let y = 0; y < image.height; y++) {
        for (let x = 0; x < image.width; x++) {
          const at = (y * image.width + x) * 4;
          if (!image.data[at+3]) continue;
          const color = image.data.subarray(at, at+4);
          for (let dy = 0; dy < zoom; dy++) {
            for (let dx = 0; dx < zoom; dx++) put((left+x)*zoom+dx,(top+y)*zoom+dy,color);
          }
        }
      }
    }
  }
  writeFileSync(join(destination,name+'.png'),png(width,height,pixels));
}

for (const [name,background] of [['day',paper],['night',night]]) {
  sheet('cast-'+name,8,6,6,background,(row,col) => {
    const guest = entries[row];
    return { image: source(guest,col), floor: guest.foot[1] };
  });
}

const keyFrames = [1,5,7];
sheet('cast-silhouettes',3,6,6,paper,(row,col) => {
  const guest = entries[row];
  return { image: source(guest,keyFrames[col],true), floor: guest.foot[1] };
});
for (const [name,background] of [['day',paper],['night',night]]) {
  sheet('cast-palettes-'+name,12,6,6,background,(row,col) => {
    const guest = entries[row];
    const palette = palettes[Math.floor(col/3)];
    const image = source(guest, keyFrames[col%3]);
    return { image:{ ...image, data:colorize(quantize(image,palette),palette).data }, floor:guest.foot[1] };
  });
}
sheet('pictures',2,1,6,paper,(_,col) => {
  const image = col ? musicIcon(28) : harborPicture(44,33);
  return { image, floor:image.height };
});
