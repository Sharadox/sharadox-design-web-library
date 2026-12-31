/** How far over a whole device pixel a size may be (the browser's own rounding of fractions) and still count as on it. */
const TOLERANCE = 0.001;

/** The screen's device pixels to a CSS pixel (1 when the browser tells none). */
const density = () => globalThis.devicePixelRatio || 1;

/**
 * A length (a place on the screen, in CSS pixels) on the nearest whole device pixel: a 1px line drawn there stays one
 * device pixel wide, never smeared thinner over two, whatever the screen's density.
 *
 * @example
 * wholePixel(1231.5); // 1232 on a screen of density 1, 1231.5 on one of 2
 */
export function wholePixel(length: number): number {
  return Math.round(length * density()) / density();
}

/**
 * A size (in CSS pixels) grown to the next whole device pixel, so a box starting on one ends on one too.
 *
 * @example
 * wholePixelUp(313.5); // 314 on a screen of density 1
 */
export function wholePixelUp(size: number): number {
  return Math.ceil(size * density() - TOLERANCE) / density();
}
