import { useRef } from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";
import { useWholePixelPlace } from "@sharadox/sharadox-design-web-library/whole-pixel-place";

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

function Centered({ active }: { active: boolean }) {
  const box = useRef<HTMLDivElement>(null);
  useWholePixelPlace(box, active);
  return <div ref={box} data-testid="box" />;
}

/** A box centered by its style (a dialog's automatic margins): its margins follow its size, as a browser's would. */
function centeredStyle(viewport: { width: number; height: number }, own: { width: number; height: number }) {
  vi.spyOn(window, "getComputedStyle").mockImplementation((element) => {
    const box = element as HTMLElement;
    const width = Math.max(own.width, parseFloat(box.style.minInlineSize) || 0);
    const height = Math.max(own.height, parseFloat(box.style.minBlockSize) || 0);
    return {
      width: `${width}px`,
      height: `${height}px`,
      left: "0px",
      top: "0px",
      marginLeft: `${(viewport.width - width) / 2}px`,
      marginTop: `${(viewport.height - height) / 2}px`,
    } as CSSStyleDeclaration;
  });
}

test("a box its style places (a dialog in the middle) keeps its place, its size grown to whole pixels", () => {
  vi.stubGlobal("devicePixelRatio", 1);
  centeredStyle({ width: 1001, height: 800 }, { width: 440, height: 313.5 });
  const { rerender } = render(<Centered active={false} />);
  const box = screen.getByTestId("box");
  rerender(<Centered active />);
  expect([box.style.minInlineSize, box.style.minBlockSize]).toEqual(["440px", "314px"]);
  // Never moved by a fraction: browsers draw a box's place on whole pixels themselves (a left of 280.5 drawn at 281),
  // and a translate added on top isn't, which smeared a centered dialog's line over two pixels (Delete All, 2026-12-31).
  expect(box.style.translate).toBe("");
  // A screen of density 2: whole CSS pixels too, so its own clipping (laid on them) never cuts its line.
  vi.stubGlobal("devicePixelRatio", 2);
  fireEvent(window, new Event("resize"));
  expect([box.style.minBlockSize, box.style.translate]).toEqual(["314px", ""]);
  // No longer active, it leaves the box as its style has it.
  rerender(<Centered active={false} />);
  expect([box.style.translate, box.style.minBlockSize]).toEqual(["", ""]);
});

test("a box not drawn (no size yet) is left alone", () => {
  vi.spyOn(window, "getComputedStyle").mockImplementation(
    () => ({ width: "auto", height: "auto" }) as CSSStyleDeclaration,
  );
  render(<Centered active />);
  expect(screen.getByTestId("box").style.translate).toBe("");
});

test("centered on a half pixel (an odd room left around it), it grows one more pixel so its place is whole", () => {
  vi.stubGlobal("devicePixelRatio", 2);
  centeredStyle({ width: 1001, height: 800 }, { width: 440, height: 313 });
  render(<Centered active />);
  const box = screen.getByTestId("box");
  // Where a browser draws it: centered in 1001 by 800.
  vi.spyOn(box, "getBoundingClientRect").mockImplementation(() => {
    const width = parseFloat(box.style.minInlineSize) || 440;
    const height = parseFloat(box.style.minBlockSize) || 313;
    return { left: (1001 - width) / 2, top: (800 - height) / 2, width, height } as DOMRect;
  });
  fireEvent(window, new Event("resize"));
  // 441 wide in 1001 leaves 280 on each side; 314 tall in 800, 243.
  expect([box.style.minInlineSize, box.style.minBlockSize]).toEqual(["441px", "314px"]);
});
