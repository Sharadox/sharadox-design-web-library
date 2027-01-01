import { afterEach, expect, test, vi } from "vitest";
import { wholePixel, wholePixelUp } from "@sharadox/sharadox-design-web-library/whole-pixel";

afterEach(() => vi.unstubAllGlobals());

test("a length lands on the nearest whole CSS pixel, a size on the next one up, whole device pixels at every whole density", () => {
  vi.stubGlobal("devicePixelRatio", 1);
  expect([wholePixel(1231.5), wholePixel(1231.4), wholePixel(-0.6)]).toEqual([1232, 1231, -1]);
  expect([wholePixelUp(313.5), wholePixelUp(314), wholePixelUp(313.01)]).toEqual([314, 314, 314]);
  // Two device pixels to a CSS pixel: still whole CSS pixels. A box 275.5 tall there (whole device pixels) had its
  // bottom line cut to one device pixel of two by its own clipping, which the browser lays on whole CSS pixels.
  vi.stubGlobal("devicePixelRatio", 2);
  expect([wholePixel(1231.5), wholePixel(1231.3), wholePixelUp(313.5), wholePixelUp(313.6)]).toEqual([
    1232, 1231, 314, 314,
  ]);
});

test("a size a hair over a whole pixel, from the browser's own rounding, stays on it", () => {
  vi.stubGlobal("devicePixelRatio", 1);
  expect(wholePixelUp(90.00001)).toBe(90);
});
