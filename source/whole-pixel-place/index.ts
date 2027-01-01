"use client";
import { useLayoutEffect, type RefObject } from "react";
import { wholePixelUp } from "@sharadox/sharadox-design-web-library/whole-pixel";

/**
 * Keeps a box its style places (a dialog in the middle of the screen, a drawer) on whole device pixels while `active`:
 * its size grown to the next whole CSS pixel (and one more where that leaves it centered on a half pixel), again on
 * every resize and whenever its size changes, so both its edges land on whole pixels where the browser draws its place (browsers draw a box's place on whole pixels themselves; it is
 * never moved by a fraction on top, which no browser rounds: that smeared a centered dialog's line over two pixels).
 * Not active, it is left as its style has it.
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
      for (const property of ["min-inline-size", "min-block-size"]) box.style.removeProperty(property);
    };
    const place = () => {
      clear();
      const own = getComputedStyle(box);
      const width = parseFloat(own.width);
      const height = parseFloat(own.height);
      // Not drawn yet: nothing to place.
      if (!(width > 0 && height > 0)) return;
      const inline = wholePixelUp(width);
      const block = wholePixelUp(height);
      // Centered with an odd room around it, its place falls on a half pixel: one more pixel makes it whole.
      box.style.setProperty("min-inline-size", `${inline}px`);
      box.style.setProperty("min-block-size", `${block}px`);
      const drawn = box.getBoundingClientRect();
      if (drawn.left % 1 !== 0) box.style.setProperty("min-inline-size", `${inline + 1}px`);
      if (drawn.top % 1 !== 0) box.style.setProperty("min-block-size", `${block + 1}px`);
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
