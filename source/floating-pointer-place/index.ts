import type {
  FloatingPointerBox,
  FloatingPointerPlace,
} from "@sharadox/sharadox-design-web-library/floating-pointer-place/type";

/**
 * Where a floating panel's pointer goes: the panel's edge facing the button that opened it (`top` when the panel is
 * below it, and so on), and the button's center from the panel's own top left corner, which its style sheet holds to
 * the panel's straight edge (`FloatingFrame`), so the pointer aims at the button even where the panel was moved to
 * stay on the screen. None when the panel covers its button.
 *
 * @example
 * floatingPointerPlace(button.getBoundingClientRect(), { left: 16, top: 64, right: 316, bottom: 300 });
 * // { side: "top", x: 100, y: -32 }
 */
export function floatingPointerPlace(
  button: FloatingPointerBox,
  panel: FloatingPointerBox,
): FloatingPointerPlace | undefined {
  const x = (button.left + button.right) / 2 - panel.left;
  const y = (button.top + button.bottom) / 2 - panel.top;
  if (panel.top >= button.bottom) return { side: "top", x, y };
  if (panel.bottom <= button.top) return { side: "bottom", x, y };
  if (panel.left >= button.right) return { side: "left", x, y };
  if (panel.right <= button.left) return { side: "right", x, y };
  return undefined;
}
