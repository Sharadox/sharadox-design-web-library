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

test("a box its style places (a dialog in the middle) is moved onto whole device pixels, its size grown to them", () => {
  vi.stubGlobal("devicePixelRatio", 1);
  centeredStyle({ width: 1001, height: 800 }, { width: 440, height: 313.5 });
  const { rerender } = render(<Centered active={false} />);
  const box = screen.getByTestId("box");
  expect(box.style.translate).toBe("");
  rerender(<Centered active />);
  // 314 tall: its top at 243, whole; 440 wide in 1001: its left at 280.5, moved half a pixel.
  expect([box.style.minInlineSize, box.style.minBlockSize]).toEqual(["440px", "314px"]);
  expect(box.style.translate).toBe("0.5px 0px");
  // A screen of density 2: halves are whole, so it stays 313.5 tall (its top at 243.25, a quarter off) and its left
  // stays.
  vi.stubGlobal("devicePixelRatio", 2);
  fireEvent(window, new Event("resize"));
  expect([box.style.minBlockSize, box.style.translate]).toEqual(["313.5px", "0px 0.25px"]);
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
