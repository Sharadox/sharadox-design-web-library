import { expect, test } from "vitest";
import { floatingPointerPlace } from "@sharadox/sharadox-design-web-library/floating-pointer-place";

/** A box from its edges. */
const box = (left: number, top: number, right: number, bottom: number) => ({ left, top, right, bottom });

test("a box below its button: its top edge faces the button, whose center it gives from the box's own corner", () => {
  // A button 100 to 132 across, a box 16 below it, 300 wide, centered on it.
  expect(floatingPointerPlace(box(100, 16, 132, 48), box(-34, 64, 266, 300))).toEqual({ side: "top", x: 150, y: -32 });
});

test("moved to stay 16 from the screen's edge, it still gives the button's center, which may lie past its edge", () => {
  expect(floatingPointerPlace(box(1224, 16, 1256, 48), box(964, 64, 1264, 400))).toEqual({
    side: "top",
    x: 276,
    y: -32,
  });
  expect(floatingPointerPlace(box(1250, 16, 1282, 48), box(964, 64, 1264, 400))!.x).toBe(302);
});

test("flipped above its button, its bottom edge; beside it, the edge toward it", () => {
  expect(floatingPointerPlace(box(100, 500, 132, 532), box(16, 200, 316, 492))).toEqual({
    side: "bottom",
    x: 100,
    y: 316,
  });
  expect(floatingPointerPlace(box(100, 100, 200, 132), box(208, 80, 400, 300))).toEqual({
    side: "left",
    x: -58,
    y: 36,
  });
  expect(floatingPointerPlace(box(300, 100, 400, 132), box(100, 80, 292, 300))).toEqual({
    side: "right",
    x: 250,
    y: 36,
  });
});

test("a box over its button (nothing between them) has no edge facing it", () => {
  expect(floatingPointerPlace(box(100, 100, 132, 132), box(90, 90, 300, 300))).toBeUndefined();
});
