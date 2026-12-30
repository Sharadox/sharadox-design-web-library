import { act, cleanup, render } from "@testing-library/react";
import { useRef } from "react";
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

const rect = (left: number, top: number, right: number, bottom: number) =>
  ({ left, top, right, bottom, width: right - left, height: bottom - top, x: left, y: top }) as DOMRect;

function Panel({ leaving = false }: { leaving?: boolean }) {
  const panel = useRef<HTMLDivElement>(null);
  return (
    <span data-testid="anchor">
      <button type="button">Settings</button>
      <FloatingPointer panel={panel} leaving={leaving} />
      <div
        ref={panel}
        data-testid="panel"
        style={{
          borderTop: "1px solid rgb(1, 2, 3)",
          borderTopLeftRadius: "4px",
          ["--corner-radius" as string]: "4px",
        }}
      />
    </span>
  );
}

test("it sits on the panel's edge facing its button, aims at it, takes the panel's line color, follows every frame", () => {
  const { getByTestId, container } = render(<Panel />);
  const pointer = container.querySelector<HTMLElement>("[data-floating-pointer]")!;
  expect(pointer.getAttribute("aria-hidden")).toBe("true");
  expect(pointer.getAttribute("popover")).toBe("manual");
  getByTestId("anchor").getBoundingClientRect = () => rect(100, 16, 132, 48);
  getByTestId("panel").getBoundingClientRect = () => rect(-34, 64, 266, 300);
  act(() => frames.shift()!(0));
  expect(pointer.getAttribute("data-side")).toBe("top");
  expect([pointer.style.left, pointer.style.top]).toEqual(["108px", "56px"]);
  expect(pointer.style.getPropertyValue("--floating-pointer-color")).toBe("rgb(1, 2, 3)");
  expect(pointer.style.getPropertyValue("--floating-pointer-corner")).toBe("4px");
  // The panel moved (flipped above): the next frame follows it.
  getByTestId("anchor").getBoundingClientRect = () => rect(100, 500, 132, 532);
  getByTestId("panel").getBoundingClientRect = () => rect(16, 200, 316, 492);
  act(() => frames.shift()!(0));
  expect(pointer.getAttribute("data-side")).toBe("bottom");
  // Over its button, none shows.
  getByTestId("panel").getBoundingClientRect = () => rect(0, 0, 900, 900);
  act(() => frames.shift()!(0));
  expect(pointer.getAttribute("data-side")).toBe("none");
});

test("a panel drawing its line as an outline: the pointer takes the outline's color, outside one drawn beyond its edge", () => {
  function Outlined({ offset }: { offset: string }) {
    const panel = useRef<HTMLDivElement>(null);
    return (
      <span data-testid="anchor">
        <FloatingPointer panel={panel} />
        <div
          ref={panel}
          data-testid="panel"
          style={{ outline: "2px solid rgb(4, 5, 6)", outlineOffset: offset, borderTop: "1px solid transparent" }}
        />
      </span>
    );
  }
  const { getByTestId, container, rerender } = render(<Outlined offset="0px" />);
  const pointer = container.querySelector<HTMLElement>("[data-floating-pointer]")!;
  getByTestId("anchor").getBoundingClientRect = () => rect(100, 16, 132, 48);
  getByTestId("panel").getBoundingClientRect = () => rect(-34, 64, 266, 300);
  act(() => frames.shift()!(0));
  expect(pointer.style.getPropertyValue("--floating-pointer-color")).toBe("rgb(4, 5, 6)");
  expect(pointer.style.top).toBe("54px");
  // Drawn inside the panel's edge (a negative offset), it sits on the edge itself.
  rerender(<Outlined offset="-2px" />);
  act(() => frames.shift()!(0));
  expect(pointer.style.top).toBe("56px");
});

test("it leaves with its panel, the way it came", () => {
  const { container, rerender } = render(<Panel />);
  rerender(<Panel leaving />);
  expect(container.querySelector("[data-floating-pointer]")!.hasAttribute("data-leaving")).toBe(true);
});

test("its style: a triangle 16 wide and 8 tall, its tip in the corner style, turned toward its button", () => {
  const sheet = compiledStyle("floating-pointer");
  expect(sheet).toMatch(
    /\.pointer \{[^}]*position: fixed;[^}]*inline-size: var\(--scale-16\);[^}]*block-size: var\(--scale-8\);[^}]*overflow: hidden;/,
  );
  expect(sheet).toMatch(
    /\.shape \{[^}]*background: var\(--floating-pointer-color\);[^}]*border-top-left-radius: min\(var\(--floating-pointer-corner, var\(--corner-radius\)\) \/ 2, var\(--scale-4\)\);/,
  );
  expect(sheet).toMatch(/\.pointer\[data-side=bottom\] \{[^}]*rotate: 180deg;/);
  expect(sheet).toMatch(/\.pointer\[data-side=none\] \{[^}]*visibility: hidden;/);
});

test("without its panel yet, it waits for the next frame; unmounted, it stops following", () => {
  function Lonely() {
    const panel = useRef<HTMLDivElement>(null);
    return <FloatingPointer panel={panel} />;
  }
  const { container, unmount } = render(<Lonely />);
  act(() => frames.shift()!(0));
  expect(container.querySelector("[data-floating-pointer]")!.getAttribute("data-side")).toBe("none");
  expect(frames).toHaveLength(1);
  unmount();
  expect(cancelAnimationFrame).toHaveBeenCalled();
});
