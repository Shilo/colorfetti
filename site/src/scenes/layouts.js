// Where the line walks, in art pixels. A place with `on` lies on that piece of confetti; `via` are
// the two steps before the jump onto it.

// Wide: from left to right, and the piece fills the right half. Narrow: along the top, then a jump
// down onto a piece as wide as the screen, and back along it.
export function heroLayout(w, h) {
  if (w >= 225) {
    const middle = Math.round(w * .5), step = Math.round(w / 8), y = h - 22, places = [];
    for (let x = middle - Math.round(step / 2) - step * 4; x < middle; x += step) places.push({ x, y });
    for (let x = middle + Math.round(step / 2); x < w + step; x += step) places.push({ x, y, on: 0 });
    places[5].via = [{ x: Math.round(middle - step * .4), y }, { x: Math.round(middle - step * .28), y }];
    return { places, pieces: [{ x: middle, y: h - 56, w: w - middle + 4, h: 54 }] };
  }
  const step = Math.round(w / 3), top = h - 72, low = top + 58; // the feet in the middle of a tile
  const places = [-1, 0, 1, 2].map(i => ({ x: Math.round(step * (i + .5)), y: top }));
  places.push({ x: Math.round(step * 2.5), y: low, on: 0, face: -1, via: [{ x: Math.round(step * 2.58), y: top }, { x: Math.round(step * 2.66), y: top }] });
  for (const i of [1, 0, -1]) places.push({ x: Math.round(step * (i + .5)), y: low, on: 0, face: -1 });
  return { places, pieces: [{ x: 0, y: top + 12, w: w + 2, h: h - top - 14 }] };
}
