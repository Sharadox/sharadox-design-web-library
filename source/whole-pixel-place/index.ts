"use client";
import { useLayoutEffect, type RefObject } from "react";
import { wholePixel, wholePixelUp } from "@sharadox/sharadox-design-web-library/whole-pixel";

/**
 * Keeps a box its style places (a dialog in the middle of the screen, a drawer) on whole device pixels while `active`:
 * its size grown to the next whole pixel, then moved (its `translate`, which its animations leave alone) by the
 * fraction its place is off, again on every resize and whenever its size changes. A box on a fraction of a pixel draws
 * its 1px lines smeared thinner on some sides. Not active, it is left as its style has it.
 *
 * @example
 * const dialog = useRef<HTMLDialogElement>(null);
 * useWholePixelPlace(dialog, open);
 */
export function useWholePixelPlace(element: RefObject<HTMLElement | null>, active: boolean): void {
  useLayoutEffect(() => {
    const box = element.current;
    if (!active || !box) return;
    const clear = () => {
      for (const property of ["translate", "min-inline-size", "min-block-size"]) box.style.removeProperty(property);
    };
    const place = () => {
      clear();
      const own = getComputedStyle(box);
      const width = parseFloat(own.width);
      const height = parseFloat(own.height);
      // Not drawn yet: nothing to place.
      if (!(width > 0 && height > 0)) return;
      box.style.setProperty("min-inline-size", `${wholePixelUp(width)}px`);
      box.style.setProperty("min-block-size", `${wholePixelUp(height)}px`);
      // Read again: its margins follow its size (centered by automatic ones).
      const grown = getComputedStyle(box);
      const left = parseFloat(grown.left) + parseFloat(grown.marginLeft);
      const top = parseFloat(grown.top) + parseFloat(grown.marginTop);
      box.style.setProperty("translate", `${wholePixel(left) - left}px ${wholePixel(top) - top}px`);
    };
    place();
    addEventListener("resize", place);
    const resized = new ResizeObserver(place);
    resized.observe(box);
    return () => {
      removeEventListener("resize", place);
      resized.disconnect();
      clear();
    };
  }, [element, active]);
}
