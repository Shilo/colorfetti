// The line crosses from the neutral floor onto a single bar beneath the cards.
export function postcardLayout(w, h) {
  const step = Math.max(56, Math.round(w / 7));
  const edge = Math.round(w * .54);
  const top = 4;
  const before = h - 21, onTile = h - 13;
  const firstOn = edge + Math.round(step * .43);
  const places = [];
  for (let x = firstOn; x > -step * 2; x -= step) {
    places.unshift({ x, y: before, face: 1 });
  }
  Object.assign(places.at(-1), {
    y: onTile,
    on: 0,
    via: [2, 1].map(third => ({
      x: firstOn - Math.round(step * third / 3),
      y: before,
    })),
  });
  for (let x = firstOn + step; x < w + step * 2; x += step) {
    places.push({ x, y: onTile, on: 0, face: 1 });
  }
  return { places, pieces: [{ x: edge, y: top, w: w - edge + 2, h: h - top - 1 }] };
}
