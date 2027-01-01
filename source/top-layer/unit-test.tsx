import { join } from "node:path";
import { compileString } from "sass";
import { useRef } from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";
import { useTopLayer } from "@sharadox/sharadox-design-web-library/top-layer";
import type { TopLayerOptions } from "@sharadox/sharadox-design-web-library/top-layer/type";

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  delete (HTMLElement.prototype as Partial<HTMLElement>).showPopover;
  delete (HTMLElement.prototype as Partial<HTMLElement>).hidePopover;
});

/** happy-dom has no popover: shown and hidden as a browser would, counted. */
function stubPopover() {
  const show = vi.fn(function (this: HTMLElement) {
    this.setAttribute("data-popover-open", "");
  });
  const hide = vi.fn(function (this: HTMLElement) {
    this.removeAttribute("data-popover-open");
  });
  HTMLElement.prototype.showPopover = show;
  HTMLElement.prototype.hidePopover = hide;
  return { show, hide };
}

function Panel({ shown, ...options }: { shown: boolean } & TopLayerOptions) {
  const panel = useRef<HTMLDivElement>(null);
  useTopLayer(panel, shown, options);
  return (
    <div data-testid="anchor">
      <button type="button">Field</button>
      <div ref={panel} popover="manual" data-testid="panel" style={{ margin: "4px 0" }} />
    </div>
  );
}

const rectangle = (top: number, left: number, width: number, height: number) =>
  ({ top, left, width, height, right: left + width, bottom: top + height, x: left, y: top }) as DOMRect;

test("shown, the panel goes in the top layer, placed by coordinates; hidden, it leaves", () => {
  const { show, hide } = stubPopover();
  const { rerender } = render(<Panel shown={false} />);
  const anchor = screen.getByTestId("anchor");
  const panel = screen.getByTestId("panel");
  expect(show).not.toHaveBeenCalled();
  rerender(<Panel shown />);
  expect(show).toHaveBeenCalledTimes(1);
  expect(show.mock.contexts[0]).toBe(panel);
  // Never CSS anchor positioning, which can't keep it on whole pixels.
  expect(anchor.style.getPropertyValue("anchor-name")).toBe("");
  expect(panel.style.getPropertyValue("position-anchor")).toBe("");
  expect(panel.style.top).not.toBe("");
  rerender(<Panel shown={false} />);
  expect(hide).toHaveBeenCalledTimes(1);
});

test("without the Popover API it still shows, in place, and a panel gone from the page isn't hidden again", () => {
  const { rerender, unmount } = render(<Panel shown />);
  expect(screen.getByTestId("panel").style.top).not.toBe("");
  rerender(<Panel shown={false} />);
  const { hide } = stubPopover();
  rerender(<Panel shown />);
  screen.getByTestId("panel").remove();
  unmount();
  expect(hide).not.toHaveBeenCalled();
});

test("it is placed by its anchor's box, following scrolls and resizes", () => {
  stubPopover();
  vi.spyOn(document.documentElement, "clientWidth", "get").mockReturnValue(1000);
  vi.spyOn(document.documentElement, "clientHeight", "get").mockReturnValue(800);
  let anchorBox = rectangle(100, 100, 200, 40);
  vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(function (this: HTMLElement) {
    return this.dataset.testid === "anchor" ? anchorBox : rectangle(0, 0, 300, 192);
  });
  const { rerender } = render(<Panel shown matchWidth />);
  const panel = screen.getByTestId("panel");
  // Below, its start edge on the field's; its margins (4 above and below) are the space between them.
  expect([panel.style.top, panel.style.left, panel.style.inlineSize]).toEqual(["140px", "100px", "200px"]);
  // Scrolled (anything, caught on its way down) near the bottom: above.
  anchorBox = rectangle(700, 100, 250, 40);
  fireEvent.scroll(screen.getByRole("button"));
  expect([panel.style.top, panel.style.inlineSize]).toEqual(["500px", "250px"]);
  anchorBox = rectangle(300, 50, 200, 40);
  fireEvent(window, new Event("resize"));
  expect([panel.style.top, panel.style.left]).toEqual(["340px", "50px"]);
  // Hidden, it no longer follows.
  rerender(<Panel shown={false} />);
  anchorBox = rectangle(10, 10, 200, 40);
  fireEvent.scroll(window);
  fireEvent(window, new Event("resize"));
  expect(panel.style.top).toBe("340px");
});

test("any placement, in the text's direction, its own width unless told", () => {
  stubPopover();
  vi.spyOn(document.documentElement, "clientWidth", "get").mockReturnValue(1000);
  vi.spyOn(document.documentElement, "clientHeight", "get").mockReturnValue(800);
  vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(function (this: HTMLElement) {
    return this.dataset.testid === "anchor" ? rectangle(400, 400, 200, 40) : rectangle(0, 0, 300, 192);
  });
  const { rerender } = render(<Panel shown placement={{ horizontal: "end", vertical: "center" }} />);
  const panel = screen.getByTestId("panel");
  expect([panel.style.top, panel.style.left, panel.style.inlineSize]).toEqual(["320px", "600px", ""]);
  rerender(<Panel shown={false} />);
  screen.getByTestId("anchor").style.direction = "rtl";
  rerender(<Panel shown placement={{ horizontal: "end", vertical: "center" }} />);
  expect(panel.style.left).toBe("100px");
});

test("on whole pixels: its place rounded, its size grown to the next one, so all four lines stay sharp", () => {
  stubPopover();
  vi.stubGlobal("devicePixelRatio", 1);
  vi.spyOn(document.documentElement, "clientWidth", "get").mockReturnValue(1000);
  vi.spyOn(document.documentElement, "clientHeight", "get").mockReturnValue(800);
  vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(function (this: HTMLElement) {
    return this.dataset.testid === "anchor" ? rectangle(300.7, 16.25, 100.5, 32) : rectangle(0, 0, 130.4, 313.5);
  });
  const { rerender } = render(<Panel shown placement={{ horizontal: "center", vertical: "end" }} />);
  const panel = screen.getByTestId("panel");
  expect([panel.style.minInlineSize, panel.style.minBlockSize]).toEqual(["131px", "314px"]);
  // Centered on the anchor (66.5 − 131 / 2 = 1) and 4 under it (332.7 + 4 − 4 of its own margin).
  expect([panel.style.left, panel.style.top]).toEqual(["1px", "333px"]);
  // Its own measures, when the browser gives them, untouched by a running animation's scale.
  rerender(<Panel shown={false} />);
  vi.spyOn(window, "getComputedStyle").mockImplementation(
    () => ({ width: "120.2px", height: "40px", marginTop: "0px", direction: "ltr" }) as CSSStyleDeclaration,
  );
  vi.stubGlobal("devicePixelRatio", 2);
  rerender(<Panel shown placement={{ horizontal: "center", vertical: "end" }} />);
  // At density 2 too, whole CSS pixels (its own clipping is laid on them).
  expect([panel.style.minInlineSize, panel.style.minBlockSize]).toEqual(["121px", "40px"]);
  vi.unstubAllGlobals();
});

test("it marks the edge facing its anchor and the anchor's center from its own corner, for its pointer", () => {
  stubPopover();
  vi.spyOn(document.documentElement, "clientWidth", "get").mockReturnValue(1000);
  vi.spyOn(document.documentElement, "clientHeight", "get").mockReturnValue(800);
  let anchorBox = rectangle(16, 16, 32, 32);
  vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(function (this: HTMLElement) {
    return this.dataset.testid === "anchor" ? anchorBox : rectangle(0, 0, 300, 192);
  });
  render(<Panel shown placement={{ horizontal: "center", vertical: "end" }} />);
  const panel = screen.getByTestId("panel");
  // Centered on a button at the screen's start, it was held inside the screen: the center is 32 in from its edge.
  anchorBox = rectangle(16, 16, 32, 32);
  fireEvent(window, new Event("resize"));
  expect(panel.getAttribute("data-top-layer-side")).toBe("top");
  expect(panel.style.getPropertyValue("--top-layer-anchor-x")).toBe("32px");
  expect(panel.style.getPropertyValue("--top-layer-anchor-y")).toBe("-20px");
  // No room below: above it, its bottom edge faces it.
  anchorBox = rectangle(700, 16, 32, 32);
  fireEvent(window, new Event("resize"));
  expect(panel.getAttribute("data-top-layer-side")).toBe("bottom");
  // Covering it (no room on either side), no edge does.
  vi.spyOn(document.documentElement, "clientHeight", "get").mockReturnValue(200);
  anchorBox = rectangle(100, 16, 32, 32);
  fireEvent(window, new Event("resize"));
  expect(panel.getAttribute("data-top-layer-side")).toBe("none");
});

test("its style: fixed in the top layer, over the browser's popover defaults, placed by its script alone", () => {
  const sheet = compileString('@use "top-layer"; .panel { @include top-layer.panel; }', {
    loadPaths: [join(process.cwd(), "source")],
  }).css;
  expect(sheet).toMatch(/\.panel \{[^}]*position: fixed;[^}]*inset: auto;[^}]*margin: 0;/);
  expect(sheet).not.toMatch(/position-area|position-try/);
});

test("shown, a panel goes under what stays above floating panels (the bar), raised again after it, focus kept", () => {
  const { show, hide } = stubPopover();
  // Hidden, a popover loses the focus inside it, as a browser's would.
  hide.mockImplementation(function (this: HTMLElement) {
    this.removeAttribute("data-popover-open");
    if (this.contains(document.activeElement)) (document.activeElement as HTMLElement).blur();
  });
  const page = (shown: boolean) => (
    <>
      <header data-above-floating="" data-testid="bar">
        <a href="/en">Home</a>
      </header>
      <Panel shown={shown} />
    </>
  );
  const { rerender } = render(page(false));
  const bar = screen.getByTestId("bar");
  const home = screen.getByRole("link", { name: "Home" });
  home.focus();
  rerender(page(true));
  // The panel first, then the bar again: last in the top layer, above it.
  expect(show.mock.contexts).toEqual([screen.getByTestId("panel"), bar]);
  expect(hide.mock.contexts).toEqual([bar]);
  expect(document.activeElement).toBe(home);
});

test("a panel inside what stays above (a select in the bar), or in a dialog, raises nothing", () => {
  const { show, hide } = stubPopover();
  render(
    <header data-above-floating="">
      <Panel shown />
    </header>,
  );
  expect(show).toHaveBeenCalledTimes(1);
  cleanup();
  show.mockClear();
  hide.mockClear();
  // A modal dialog stays above everything: a panel in it never brings the bar above it.
  render(
    <>
      <header data-above-floating="" />
      <dialog open>
        <Panel shown />
      </dialog>
    </>,
  );
  expect(show).toHaveBeenCalledTimes(1);
  expect(hide).not.toHaveBeenCalled();
});

test("with no focus to keep, or the focus outside, raising moves none", () => {
  const { show } = stubPopover();
  const outside = document.createElement("button");
  document.body.append(outside);
  outside.focus();
  render(
    <>
      <header data-above-floating="" />
      <Panel shown />
    </>,
  );
  expect(show).toHaveBeenCalledTimes(2);
  expect(document.activeElement).toBe(outside);
  outside.remove();
});
