import type {
  FloatingPointerBox,
  FloatingPointerPlace,
} from "@sharadox/sharadox-design-web-library/floating-pointer-place/type";

/** Half the pointer's base (16 wide) and half its height (8 tall). */
const HALF_BASE = 8;
const HALF_HEIGHT = 4;

/** A value held between two others; their middle when they cross. */
const clamp = (value: number, low: number, high: number) =>
  low > high ? (low + high) / 2 : Math.min(Math.max(value, low), high);

/**
 * Where a floating panel's pointer goes (a triangle 16 wide and 8 tall, in the gap between the panel and the button
 * that opened it): on the panel's edge facing the button, its base on the panel's edge (`overlap` pixels over it; a
 * negative one leaves room for a line drawn outside the panel), its center in
 * line with the button's, even where the panel was moved to stay on the screen, but only as far as the panel's
 * straight edge goes (its corner's `radius` and the pointer's half base in from each end). None when the panel covers
 * its button.
 *
 * @example
 * floatingPointerPlace(button.getBoundingClientRect(), panel.getBoundingClientRect(), { radius: 4, overlap: 0 });
 * // { side: "top", x: 116, y: 60 }
 */
export function floatingPointerPlace(
  button: FloatingPointerBox,
  panel: FloatingPointerBox,
  { radius, overlap }: { radius: number; overlap: number },
): FloatingPointerPlace | undefined {
  const across = clamp(
    (button.left + button.right) / 2,
    panel.left + radius + HALF_BASE,
    panel.right - radius - HALF_BASE,
  );
  const along = clamp(
    (button.top + button.bottom) / 2,
    panel.top + radius + HALF_BASE,
    panel.bottom - radius - HALF_BASE,
  );
  const reach = HALF_HEIGHT - overlap;
  if (panel.top >= button.bottom) return { side: "top", x: across, y: panel.top - reach };
  if (panel.bottom <= button.top) return { side: "bottom", x: across, y: panel.bottom + reach };
  if (panel.left >= button.right) return { side: "left", x: panel.left - reach, y: along };
  if (panel.right <= button.left) return { side: "right", x: panel.right + reach, y: along };
  return undefined;
}
