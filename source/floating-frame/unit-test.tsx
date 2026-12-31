import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";
import { FloatingFrame } from "@sharadox/sharadox-design-web-library/floating-frame";
import { compiledStyle } from "@sharadox/sharadox-design-web-library/test-fixture/compiled-style";

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

const rectangle = (top: number, left: number, width: number, height: number) =>
  ({ top, left, width, height, right: left + width, bottom: top + height, x: left, y: top }) as DOMRect;

test("one element in the top layer holds the pointer and the panel, placed by its anchor, on whole pixels", () => {
  vi.spyOn(document.documentElement, "clientWidth", "get").mockReturnValue(1000);
  vi.spyOn(document.documentElement, "clientHeight", "get").mockReturnValue(800);
  vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(function (this: HTMLElement) {
    return this.dataset.testid === "anchor" ? rectangle(16, 500.3, 32, 32) : rectangle(0, 0, 200, 100.5);
  });
  render(
    <span data-testid="anchor">
      <button type="button">Settings</button>
      <FloatingFrame placement={{ horizontal: "center", vertical: "end" }}>
        <div data-testid="panel" />
      </FloatingFrame>
    </span>,
  );
  const frame = document.querySelector<HTMLElement>("[data-floating-frame]")!;
  expect(frame.getAttribute("popover")).toBe("manual");
  expect(frame.parentElement).toBe(screen.getByTestId("anchor"));
  // The pointer first (never heard), then the panel: one element, so they move, grow and fade as one.
  expect(frame.firstElementChild!.hasAttribute("data-floating-pointer")).toBe(true);
  expect(frame.lastElementChild).toBe(screen.getByTestId("panel"));
  expect([frame.style.left, frame.style.minBlockSize]).toEqual(["416px", "101px"]);
  expect(frame.getAttribute("data-top-layer-side")).toBe("top");
});

test("without a pointer, only the panel; leaving, marked so, its own animation's end telling", () => {
  const ended = vi.fn();
  const { rerender } = render(
    <span>
      <FloatingFrame pointer={false} onAnimationEnd={ended} className="own">
        <div data-testid="panel" />
      </FloatingFrame>
    </span>,
  );
  const frame = document.querySelector<HTMLElement>("[data-floating-frame]")!;
  expect(frame.querySelector("[data-floating-pointer]")).toBeNull();
  expect(frame.hasAttribute("data-leaving")).toBe(false);
  expect(frame.classList.contains("own")).toBe(true);
  rerender(
    <span>
      <FloatingFrame pointer={false} leaving onAnimationEnd={ended}>
        <div data-testid="panel" />
      </FloatingFrame>
    </span>,
  );
  expect(frame.hasAttribute("data-leaving")).toBe(true);
  fireEvent.animationEnd(frame);
  expect(ended).toHaveBeenCalled();
});

test("its style: the gap from its button, 16 from the screen's edges, growing out of the pointer's tip as one", () => {
  const sheet = compiledStyle("floating-frame");
  expect(sheet).toMatch(/\.frame \{[^}]*position: fixed;/);
  expect(sheet).toMatch(
    /\.frame \{[^}]*margin-block: var\(--floating-panel-gap, var\(--floating-gap, var\(--scale-8\)\)\);[^}]*margin-inline: var\(--scale-16\);/,
  );
  expect(sheet).toMatch(/max-block-size: calc\(100dvh - 2 \* var\(--scale-16\)\)/);
  // The gap it takes from around it stays its own; what opens inside its panel keeps 8 again.
  expect(sheet).not.toMatch(/\.frame \{[^}]*--floating-(panel-)?gap: initial/);
  expect(sheet).toMatch(/\.frame > \* \{[^}]*--floating-gap: initial;[^}]*--floating-panel-gap: initial;/);
  // The pointer held to the panel's straight edge, past its corners' curves.
  expect(sheet).toMatch(
    /--floating-pointer-x: clamp\(\s*var\(--corner-radius\) \+ var\(--scale-8\),\s*var\(--top-layer-anchor-x, 50%\),\s*100% - var\(--corner-radius\) - var\(--scale-8\)\s*\);/,
  );
  // It grows out of the pointer's tip: the tip is where it scales from, on every side.
  expect(sheet).toMatch(
    /\.frame\[data-top-layer-side=top\] \{[^}]*transform-origin: var\(--floating-pointer-x\) calc\(-1 \* var\(--scale-8\)\);/,
  );
  expect(sheet).toMatch(
    /\.frame\[data-top-layer-side=bottom\] \{[^}]*transform-origin: var\(--floating-pointer-x\) calc\(100% \+ var\(--scale-8\)\);/,
  );
  expect(sheet).toMatch(/\.frame\[data-top-layer-side=left\] \{[^}]*transform-origin: calc\(-1 \* var\(--scale-8\)\)/);
  expect(sheet).toMatch(
    /\.frame\[data-top-layer-side=right\] \{[^}]*transform-origin: calc\(100% \+ var\(--scale-8\)\)/,
  );
  // The frame scales; what it holds fades (a see-through frame would cut its glassed panel off the page behind).
  expect(sheet).toMatch(/\.frame \{[^}]*animation: floating-frame-in var\(--duration\) var\(--easing\) both;/);
  expect(sheet).toMatch(
    /\.frame > \* \{[^}]*animation: floating-frame-fade-in var\(--duration\) var\(--easing\) both;/,
  );
  expect(sheet).toMatch(
    /\.frame\[data-leaving\] \{[^}]*animation: floating-frame-out var\(--duration\) var\(--leaving-easing\) both;/,
  );
  expect(sheet).toMatch(/\.frame\[data-leaving\] > \* \{[^}]*animation: floating-frame-fade-out/);
  expect(sheet).toMatch(/@keyframes floating-frame-in \{\s*from \{\s*transform: scale\(0\.9\);/);
  expect(sheet).not.toMatch(/\.frame \{[^}]*opacity/);
  expect(sheet).toMatch(/prefers-reduced-motion: reduce[\s\S]*animation: none/);
});
