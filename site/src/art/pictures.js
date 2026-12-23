const clamp = (x, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, x));
const blend = (a, b, t) => a.map((value, i) => value + (b[i] - value) * t);
const edge = (distance, step) => clamp(.5 - distance / step);
const wave = (x, y) => Math.sin(x * 104 + Math.sin(y * 54) * 2) * Math.sin(y * 183 - x * 17);

function paint(width, height, pixel) {
  const data = new Uint8ClampedArray(width * height * 4);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      data.set(pixel((x + .5) / width, (y + .5) / height), (y * width + x) * 4);
    }
  }
  return { width, height, data };
}

export function harborPicture(w, h) {
  const softness = 1 / Math.min(w, h);
  return paint(w, h, (x, y) => {
    const horizon = .57;
    const sunX = .49, sunY = .43;
    const glow = Math.exp(-((x - sunX) ** 2 * 7 + (y - sunY) ** 2 * 12));
    let color;
    if (y < horizon) {
      color = blend([52, 59, 111], [227, 111, 116], y / horizon);
      color = blend(color, [255, 177, 111], glow * .58);
      const cloud = Math.sin(x * 17 + y * 61) * Math.sin(x * 8 - y * 77);
      color = blend(color, [245, 144, 136], clamp(cloud * .4 - .16) * (1 - glow * .5));
      const sun = Math.hypot((x - sunX) * w / h, y - sunY) - .135;
      color = blend(color, blend([255, 245, 167], [255, 194, 112], clamp((y - sunY) * 6 + .3)), edge(sun, softness));
      const hill = .543 + .021 * Math.sin(x * 14 + .7) + .017 * Math.cos(x * 33);
      const distantLand = Math.min(.57 - y, y - hill, .47 - x);
      color = blend(color, [88, 63, 101], edge(-distantLand, softness * .7) * .91);
    } else {
      const depth = (y - horizon) / (1 - horizon);
      color = blend([85, 103, 145], [20, 77, 102], depth);
      const drift = .017 * Math.sin(y * 157) + .02 * Math.sin(y * 43);
      const beam = Math.exp(-(((x - sunX - drift) / (.067 + depth * .13)) ** 2));
      const ripple = .54 + .32 * Math.sin(y * 243 + x * 17 + Math.sin(x * 47));
      color = blend(color, [245, 148 + ripple * 31, 115], beam * ripple * (.99 - depth * .4));
      color = blend(color, [129, 172, 164], clamp(wave(x, y) * .18));
    }

    // Strong foreground shapes hold up at the duck's postcard size.
    const boat = Math.max(.52 - x, x - .9, .79 - y - (x - .72) * .05, y - .854 + Math.abs(x - .7) * .29);
    const sail = Math.max(x - .735, .451 - y, .71 - x - (y - .451) * .60, y - .758 - (x - .7) * .035);
    const jib = Math.max(.756 - x, .549 - y, x - .748 - (y - .549) * .53, y - .747);
    const mast = Math.max(Math.abs(x - .746) - .008, .447 - y, y - .815);
    color = blend(color, [32, 29, 54], edge(Math.min(boat, sail, jib, mast), softness * .68));

    const grain = wave(x, y) * 4 + Math.sin(x * 314 + y * 217) * 2;
    return [...color.map((channel, i) => channel + grain * (1 - i * .14)), 255];
  });
}

export function musicIcon(size) {
  return paint(size, size, (x, y) => {
    const px = Math.max(.24, Math.min(.76, x));
    const py = Math.max(.24, Math.min(.76, y));
    const distance = Math.hypot(x - px, y - py);
    if (distance > .195) return [0, 0, 0, 0];
    let color = blend([64, 222, 193], [84, 59, 193], clamp(x * .42 + y * .74));
    color = blend(color, [155, 253, 205], clamp((.19 - distance) * -24 + .45) * (1 - y) * .79);
    const noteX = x + .025;
    const stem = Math.max(.488 - noteX, noteX - .572, .273 - y, y - .663);
    const flag = Math.max(.54 - noteX, noteX - .744, .273 + (noteX - .54) * .28 - y, y - .367 - (noteX - .54) * .45);
    const head = (Math.hypot((noteX - .442) * .8, (y - .665 + (noteX - .442) * .3) * 1.25) - .087);
    const note = Math.min(stem, flag, head);
    color = blend(color, [23, 38, 108], edge(note - .026, 1 / size) * .43);
    color = blend(color, [255, 250, 204], edge(note, 1 / size));
    return [...color, 255];
  });
}
