import { afterEach, expect, test, vi } from "vitest";
import { wholePixel, wholePixelUp } from "@sharadox/sharadox-design-web-library/whole-pixel";

afterEach(() => vi.unstubAllGlobals());

test("a length lands on the screen's nearest whole pixel, a size on the next one up, at the screen's density", () => {
  vi.stubGlobal("devicePixelRatio", 1);
  expect([wholePixel(1231.5), wholePixel(1231.4), wholePixel(-0.6)]).toEqual([1232, 1231, -1]);
  expect([wholePixelUp(313.5), wholePixelUp(314), wholePixelUp(313.01)]).toEqual([314, 314, 314]);
  // Two device pixels to a CSS pixel: halves are whole.
  vi.stubGlobal("devicePixelRatio", 2);
  expect([wholePixel(1231.5), wholePixel(1231.3), wholePixelUp(313.5), wholePixelUp(313.6)]).toEqual([
    1231.5, 1231.5, 313.5, 314,
  ]);
  // A browser telling none counts one.
  vi.stubGlobal("devicePixelRatio", 0);
  expect(wholePixel(10.4)).toBe(10);
});

test("a size a hair over a whole pixel, from the browser's own rounding, stays on it", () => {
  vi.stubGlobal("devicePixelRatio", 1);
  expect(wholePixelUp(90.00001)).toBe(90);
});
