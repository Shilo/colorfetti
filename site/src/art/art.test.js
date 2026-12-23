import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { castFile, generateCast } from '../../art/build.mjs';
import { FULL_PRESETS } from '../../../src/lib/palette-library.js';
import { colorize, preparePalette, quantize } from '../../../src/lib/quantize.js';
import { postcardLayout } from '../scenes/postcard-floor.js';
import cast from './cast.js';
import { harborPicture, musicIcon } from './pictures.js';

const carriers = ['duck', 'octopus', 'crabWaiter'];

describe('showcase art', () => {
  it('ships the same cast the drawing rigs generate', () => {
    expect(readFileSync(castFile, 'utf8').replaceAll('\r\n', '\n')).toBe(generateCast());
    expect(Object.keys(cast)).toEqual(['flamingo', 'crab', 'octopus', 'boombox', 'duck', 'skeleton', 'crabWaiter']);
  });

  it.each(Object.entries(cast))('%s has eight different poses aligned to one floor point', (name, guest) => {
    const { w, h, colors, foot, frames, hold } = guest;
    const inBounds = ([x, y]) => Number.isInteger(x) && Number.isInteger(y) && x >= 0 && y >= 0 && x < w && y < h;
    expect(w).toBeGreaterThanOrEqual(32);
    expect(w).toBeLessThanOrEqual(50);
    expect(h).toBeGreaterThanOrEqual(24);
    expect(h).toBeLessThanOrEqual(47);
    expect(inBounds(foot)).toBe(true);
    expect(frames).toHaveLength(8);
    expect(new Set(frames).size).toBe(8);
    expect(new Set(colors).size).toBe(colors.length);
    expect(colors.every(color => /^#[0-9a-f]{6}$/.test(color))).toBe(true);

    for (const [pose, encoded] of frames.entries()) {
      const pixels = Buffer.from(encoded, 'base64');
      expect(pixels).toHaveLength(w * h);
      expect(pixels.every(index => index >= 0 && index <= colors.length)).toBe(true);
      const lastRow = Math.floor(pixels.findLastIndex(Boolean) / w);
      expect(lastRow).toBeGreaterThanOrEqual(foot[1] - 5);
      expect(lastRow).toBeLessThanOrEqual(foot[1] + 1);
      expect(lastRow).toBeLessThan(h - 1);
      if (carriers.includes(name)) {
        expect(inBounds(hold[pose])).toBe(true);
        expect(hold[pose][1]).toBeLessThan(foot[1]);
      }
    }
    if (carriers.includes(name)) expect(hold).toHaveLength(8);
    else expect(hold).toBeNull();
  });

  it('touches the carried art with the head or both raised claws', () => {
    for (const name of ['octopus', 'crabWaiter']) {
      const { w, frames, hold } = cast[name];
      for (const [i, frame] of frames.entries()) {
        const pixels = Buffer.from(frame, 'base64');
        const [hx, hy] = hold[i];
        const hasGrip = x => [-1, 0, 1].some(dx =>
          [0, 1, 2].some(dy => pixels[(hy + dy) * w + x + dx] > 0));
        if (name === 'octopus') expect(hasGrip(hx)).toBe(true);
        else for (const side of [-1, 1]) expect(hasGrip(hx + side * 11)).toBe(true);
      }
    }
  });

  it.each([107, 130, 360, 512])('places a full original and recolored guest on a %i pixel postcard stage', width => {
    const { places, pieces } = postcardLayout(width, 96);
    const landing = places.findIndex(place => place.on === 0);
    const before = places[landing - 1], after = places[landing];
    expect(before.x).toBeGreaterThanOrEqual(20);
    expect(before.x).toBeLessThan(pieces[0].x);
    expect(after.x).toBeLessThanOrEqual(width - 22);
    expect(after.x).toBeGreaterThan(pieces[0].x);
    expect(places.every((place, i) => place.face === 1 && (!i || place.x - places[i - 1].x >= 56))).toBe(true);
  });

  it.each(['mono', 'glow', 'paper'])('keeps the music note readable in the %s palette', id => {
    const colors = FULL_PRESETS.find(preset => preset.id === 'preset-' + id).colors;
    const palette = preparePalette(colors);
    for (const size of [24, 28]) {
      const result = colorize(quantize(musicIcon(size), palette), palette);
      const pixel = (x, y) => {
        const start = (Math.floor(y * size) * size + Math.floor(x * size)) * 4;
        return [...result.data.slice(start, start + 4)];
      };
      expect(pixel(.50, .44)).toEqual(pixel(.39, .66));
      expect(pixel(.50, .44)).not.toEqual(pixel(.65, .67));
      expect(pixel(.50, .44)).not.toEqual(pixel(.25, .35));
    }
  });
  it('paints a full-color landscape and an icon with clean transparent corners', () => {
    const harbor = harborPicture(44,33), icon = musicIcon(28);
    const colors = new Set();
    for (let n = 0; n < harbor.data.length; n += 4) {
      colors.add(harbor.data.subarray(n,n+3).join(','));
    }
    expect(colors.size).toBeGreaterThan(1000);
    expect(harbor.data).toHaveLength(44 * 33 * 4);
    expect(icon.data).toHaveLength(28 * 28 * 4);
    for (const image of [harbor, icon]) {
      expect(image.data.every((value, i) => i % 4 !== 3 || value === 0 || value === 255)).toBe(true);
    }
    expect(icon.data[3]).toBe(0);
    expect(icon.data[(14 * 28 + 14) * 4 + 3]).toBe(255);
  });
});
