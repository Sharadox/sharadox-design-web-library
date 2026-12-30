import { expect, test } from "vitest";
import { floatingPointerPlace } from "@sharadox/sharadox-design-web-library/floating-pointer-place";

/** A box from its edges. */
const box = (left: number, top: number, right: number, bottom: number) => ({ left, top, right, bottom });

test("a box below its button: the pointer on its top edge, tip up, centered on the button, its base on its edge", () => {
  // A button 100 to 132 across, a box 16 below it, 300 wide, centered on it.
  expect(floatingPointerPlace(box(100, 16, 132, 48), box(-34, 64, 266, 300), { radius: 4, overlap: 0 })).toEqual({
    side: "top",
    x: 116,
    y: 60,
  });
});

test("clamped to stay 16 from the screen's edge, it still aims at the button, as far as the box's straight edge goes", () => {
  // The settings button near the screen's end: the box ends at 1264, the button's center is 1240.
  expect(floatingPointerPlace(box(1224, 16, 1256, 48), box(964, 64, 1264, 400), { radius: 4, overlap: 0 })).toEqual({
    side: "top",
    x: 1240,
    y: 60,
  });
  // A button past the box's corner: the pointer stops where the corner's curve begins, its half width further in.
  expect(floatingPointerPlace(box(1250, 16, 1282, 48), box(964, 64, 1264, 400), { radius: 24, overlap: 0 })!.x).toBe(
    1264 - 24 - 8,
  );
  expect(floatingPointerPlace(box(0, 16, 10, 48), box(16, 64, 316, 400), { radius: 0, overlap: 0 })!.x).toBe(16 + 8);
});

test("flipped above its button, tip down; beside it, tip toward it; a box too narrow, its middle", () => {
  expect(floatingPointerPlace(box(100, 500, 132, 532), box(16, 200, 316, 492), { radius: 4, overlap: 0 })).toEqual({
    side: "bottom",
    x: 116,
    y: 496,
  });
  expect(floatingPointerPlace(box(100, 100, 200, 132), box(208, 80, 400, 300), { radius: 4, overlap: 0 })).toEqual({
    side: "left",
    x: 204,
    y: 116,
  });
  expect(floatingPointerPlace(box(300, 100, 400, 132), box(100, 80, 292, 300), { radius: 4, overlap: 0 })).toEqual({
    side: "right",
    x: 296,
    y: 116,
  });
  expect(floatingPointerPlace(box(100, 16, 132, 48), box(100, 64, 110, 300), { radius: 4, overlap: 0 })!.x).toBe(105);
});

test("a line drawn outside the panel pushes the pointer out by its width; one over its edge pulls it in", () => {
  expect(floatingPointerPlace(box(100, 16, 132, 48), box(-34, 64, 266, 300), { radius: 4, overlap: -1 })!.y).toBe(59);
  expect(floatingPointerPlace(box(100, 16, 132, 48), box(-34, 64, 266, 300), { radius: 4, overlap: 1 })!.y).toBe(61);
});

test("a box over its button (nothing between them) has no pointer", () => {
  expect(
    floatingPointerPlace(box(100, 100, 132, 132), box(90, 90, 300, 300), { radius: 4, overlap: 0 }),
  ).toBeUndefined();
});
