/** How far over a whole pixel a size may be (the browser's own rounding of fractions) and still count as on it. */
const TOLERANCE = 0.001;

/**
 * A length (a place on the screen, in CSS pixels) on the nearest whole CSS pixel, which is whole device pixels at
 * every whole density: a 1px line drawn there stays as wide as on every other side, never smeared over two pixels or
 * cut by the box's own clipping (which browsers lay on whole CSS pixels).
 *
 * @example
 * wholePixel(1231.5); // 1232
 */
export function wholePixel(length: number): number {
  return Math.round(length);
}

/**
 * A size (in CSS pixels) grown to the next whole CSS pixel, so a box starting on one ends on one too.
 *
 * @example
 * wholePixelUp(313.5); // 314
 */
export function wholePixelUp(size: number): number {
  return Math.ceil(size - TOLERANCE);
}
