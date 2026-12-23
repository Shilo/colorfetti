// The line enters from the right, steps onto one tall piece and exits to the left.
export function postcardLayout(w, h) {
  const narrow = h > 112;
  const left = Math.round(w * (narrow ? .06 : .26));
  const right = Math.round(w * (narrow ? .62 : .53));
  const top = narrow ? 39 : 7;
  const step = narrow ? Math.max(30, Math.round(w * .33)) : Math.round(w / 8);
  const entryY = narrow ? h - 41 : h - 20;
  const tileY = h - 15;
  const across = right - Math.round(step * .38);
  const start = right + Math.round(step * .68);
  const places = [];
  for (let x = start + step * 4; x >= start; x -= step) places.push({ x, y: entryY, face: -1 });
  places.push({
    x: across, y: tileY, face: -1, on: 0,
    via: [{ x: start - Math.round(step * .3), y: entryY }, { x: right + 3, y: entryY }],
  });
  for (let x = across - step; x > -step * 2; x -= step) {
    places.push({ x, y: tileY, face: -1, ...(x >= left ? { on: 0 } : {}) });
  }
  return { places, pieces: [{ x: left, y: top, w: right - left, h: h - top - 3 }] };
}
