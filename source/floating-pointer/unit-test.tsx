import { act, cleanup, render } from "@testing-library/react";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { FloatingPointer } from "@sharadox/sharadox-design-web-library/floating-pointer";
import { compiledStyle } from "@sharadox/sharadox-design-web-library/test-fixture/compiled-style";

let frames: FrameRequestCallback[] = [];
beforeEach(() => {
  frames = [];
  vi.stubGlobal("requestAnimationFrame", (callback: FrameRequestCallback) => frames.push(callback));
  vi.stubGlobal("cancelAnimationFrame", vi.fn());
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

test("it takes the line color of the panel after it (its border, or its outline when it has one), every frame", () => {
  const { container, rerender } = render(
    <div>
      <FloatingPointer />
      <div style={{ borderTop: "1px solid rgb(1, 2, 3)" }} />
    </div>,
  );
  const pointer = container.querySelector<HTMLElement>("[data-floating-pointer]")!;
  expect(pointer.getAttribute("aria-hidden")).toBe("true");
  expect(pointer.hasAttribute("popover")).toBe(false);
  act(() => frames.shift()!(0));
  expect(pointer.style.getPropertyValue("--floating-pointer-color")).toBe("rgb(1, 2, 3)");
  rerender(
    <div>
      <FloatingPointer />
      <div style={{ outline: "1px solid rgb(4, 5, 6)", borderTop: "1px solid transparent" }} />
    </div>,
  );
  act(() => frames.shift()!(0));
  expect(pointer.style.getPropertyValue("--floating-pointer-color")).toBe("rgb(4, 5, 6)");
});

test("without a panel yet, it waits for the next frame; unmounted, it stops", () => {
  const { container, unmount } = render(<FloatingPointer />);
  act(() => frames.shift()!(0));
  expect(container.querySelector<HTMLElement>("[data-floating-pointer]")!.style.length).toBe(0);
  expect(frames).toHaveLength(1);
  unmount();
  expect(cancelAnimationFrame).toHaveBeenCalled();
});

test("its style: a triangle 16 wide and 8 tall in the gap, aiming at the button, its tip in the corner style", () => {
  const sheet = compiledStyle("floating-pointer");
  expect(sheet).toMatch(
    /\.pointer \{[^}]*position: absolute;[^}]*inline-size: var\(--scale-16\);[^}]*block-size: var\(--scale-8\);[^}]*overflow: hidden;/,
  );
  expect(sheet).toMatch(
    /\.shape \{[^}]*background: var\(--floating-pointer-color\);[^}]*border-top-left-radius: min\(var\(--corner-radius\) \/ 2, var\(--scale-4\)\);/,
  );
  // On the edge facing the button (its frame's side), its center on the button's, turned toward it.
  expect(sheet).toMatch(
    /\[data-top-layer-side=top\] > \.pointer \{[^}]*top: calc\(-1 \* var\(--scale-8\)\);[^}]*left: calc\(var\(--floating-pointer-x\) - var\(--scale-8\)\);/,
  );
  expect(sheet).toMatch(/\[data-top-layer-side=bottom\] > \.pointer \{[^}]*top: 100%;[^}]*rotate: 180deg;/);
  expect(sheet).toMatch(
    /\[data-top-layer-side=left\] > \.pointer \{[^}]*left: calc\(-1\.5 \* var\(--scale-8\)\);[^}]*rotate: -90deg;/,
  );
  expect(sheet).toMatch(
    /\[data-top-layer-side=right\] > \.pointer \{[^}]*left: calc\(100% - var\(--scale-4\)\);[^}]*rotate: 90deg;/,
  );
  expect(sheet).toMatch(/\[data-top-layer-side=none\] > \.pointer \{[^}]*visibility: hidden;/);
});
