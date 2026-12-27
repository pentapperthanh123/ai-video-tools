/** Geographic helpers. A point is [longitude, latitude] in degrees; screen places are 0..1 ratios of the container. */
export type LonLat = readonly [number, number];
export type MapView = { readonly center: LonLat; /** degrees of latitude from the top to the bottom edge */ readonly spanLat: number };
export type Xy = { readonly x: number; readonly y: number };
export type Projector = (p: LonLat) => Xy;

/** Plate carrée with the longitude shortened at the middle latitude: true enough for a region of a few hundred km. */
export const makeProjector = (v: MapView, w: number, h: number): Projector => {
  const px = h / v.spanLat, kx = Math.cos((v.center[1] * Math.PI) / 180);
  return ([lon, lat]) => ({ x: w / 2 + (lon - v.center[0]) * kx * px, y: h / 2 - (lat - v.center[1]) * px });
};

/** The view between two others (k = 0..1), for a zoom that follows the voice. */
export const mixView = (a: MapView, b: MapView, k: number): MapView => ({
  center: [a.center[0] + (b.center[0] - a.center[0]) * k, a.center[1] + (b.center[1] - a.center[1]) * k],
  spanLat: a.spanLat * Math.pow(b.spanLat / a.spanLat, k),
});

/** Points on a smooth curve through `p` (Catmull-Rom), `n` per leg. */
export const smoothLine = (p: readonly Xy[], n = 14): Xy[] => {
  if (p.length < 3) return [...p];
  const out: Xy[] = [];
  for (let i = 0; i < p.length - 1; i++) {
    const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
    for (let j = 0; j < n; j++) {
      const t = j / n, f = (q0: number, q1: number, q2: number, q3: number) => 0.5 * (2 * q1 + (q2 - q0) * t + (2 * q0 - 5 * q1 + 4 * q2 - q3) * t * t + (3 * q1 - q0 - 3 * q2 + q3) * t * t * t);
      out.push({ x: f(a.x, b.x, c.x, d.x), y: f(a.y, b.y, c.y, d.y) });
    }
  }
  out.push(p[p.length - 1]);
  return out;
};

/** The first share `k` (0..1, by length) of a line, and the heading (rad) at its end. */
export const partOf = (p: readonly Xy[], k: number): { readonly pts: readonly Xy[]; readonly head: Xy; readonly angle: number } => {
  const len = p.slice(1).map((q, i) => Math.hypot(q.x - p[i].x, q.y - p[i].y));
  let rest = len.reduce((a, b) => a + b, 0) * Math.max(0, Math.min(1, k));
  const pts: Xy[] = [p[0]];
  let angle = p.length > 1 ? Math.atan2(p[1].y - p[0].y, p[1].x - p[0].x) : 0;
  for (let i = 0; i < len.length && rest > 0; i++) {
    const u = len[i] > 0 ? Math.min(1, rest / len[i]) : 1, a = p[i], b = p[i + 1];
    pts.push({ x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u });
    if (len[i] > 0) angle = Math.atan2(b.y - a.y, b.x - a.x);
    rest -= len[i];
  }
  return { pts, head: pts[pts.length - 1], angle };
};

export const toPath = (p: readonly Xy[], closed = false): string => p.map((q, i) => `${i ? "L" : "M"} ${q.x.toFixed(1)} ${q.y.toFixed(1)}`).join(" ") + (closed ? " Z" : "");
