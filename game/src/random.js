// Seeded random numbers (mulberry32) so fog, dust and gull motion are
// deterministic: the same seed always paints the same frame.
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// A fixed scatter of points inside a rectangle, drawn from one seed.
export function scatter(seed, count, x, y, w, h) {
  const rand = mulberry32(seed);
  const points = [];
  for (let i = 0; i < count; i++) {
    points.push({ x: x + rand() * w, y: y + rand() * h, r: 0.6 + rand() * 1.8, s: 0.4 + rand() * 0.9 });
  }
  return points;
}
