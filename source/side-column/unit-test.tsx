import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { SideColumn, screenRange } from "@sharadox/sharadox-design-web-library/side-column";
import type { SideColumnProperties } from "@sharadox/sharadox-design-web-library/side-column/type";

/** The screen's width, which the media queries read. */
let width = 1440;
const listeners = new Set<() => void>();
beforeEach(() => {
  localStorage.clear();
  width = 1440;
  vi.stubGlobal("matchMedia", (query: string) => {
    const least = Number(/min-width: (\d+)px/.exec(query)?.[1] ?? 0);
    return {
      get matches() {
        return query.includes("reduce") ? false : width >= least;
      },
      addEventListener: (_: string, listener: () => void) => listeners.add(listener),
      removeEventListener: (_: string, listener: () => void) => listeners.delete(listener),
    };
  });
  HTMLDialogElement.prototype.showModal ??= function (this: HTMLDialogElement) {
    this.setAttribute("open", "");
  };
  HTMLDialogElement.prototype.close ??= function (this: HTMLDialogElement) {
    this.removeAttribute("open");
  };
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  listeners.clear();
  document.documentElement.removeAttribute("dir");
});

/** The screen changes width. */
function resize(to: number) {
  width = to;
  act(() => listeners.forEach((listener) => listener()));
}

const WORDS = { fold: "Fold", open: "Open", hide: "Hide", resize: "Resize", close: "Close" };

function column(properties: Partial<SideColumnProperties> = {}) {
  return render(
    <SideColumn side="start" label="Portfolio" storageKey="local" words={WORDS} {...properties}>
      {properties.children ?? <a href="/en/portfolio">All Projects</a>}
    </SideColumn>,
  );
}

const aside = () => screen.getByRole("complementary", { name: "Portfolio" });
const handle = () => screen.getByRole("separator", { name: "Resize" });
const button = (name: string) => within(aside()).getByRole("button", { name });

test("screenRange names the screen: a phone under 768, a tablet under 1280, a computer from there", () => {
  width = 320;
  expect(screenRange()).toBe("phone");
  width = 1000;
  expect(screenRange()).toBe("tablet");
  width = 1280;
  expect(screenRange()).toBe("computer");
});

test("open: a region with its title, its fold and hide buttons, its content and its border to drag", () => {
  column({ className: "mine", title: "All of It" });
  expect(aside().getAttribute("data-side")).toBe("start");
  expect(aside().getAttribute("data-state")).toBe("open");
  expect(aside().classList.contains("mine")).toBe(true);
  expect(aside().style.getPropertyValue("--side-column-width")).toBe("256px");
  expect(within(aside()).getByText("All of It")).toBeTruthy();
  expect(button("Fold").getAttribute("data-size")).toBe("32");
  expect(button("Hide")).toBeTruthy();
  expect(within(aside()).getByRole("link", { name: "All Projects" })).toBeTruthy();
  expect(handle().getAttribute("aria-orientation")).toBe("vertical");
  expect(handle().getAttribute("aria-valuenow")).toBe("256");
  expect(handle().getAttribute("aria-valuemin")).toBe("192");
  expect(handle().getAttribute("aria-valuemax")).toBe("480");
});

test("its label is its title by default; the side and the states at first are on it for the first paint", () => {
  column({ side: "end", defaultStates: { tablet: "hidden" } });
  expect(within(aside()).getByText("Portfolio")).toBeTruthy();
  expect(aside().getAttribute("data-side")).toBe("end");
  expect(aside().getAttribute("data-tablet-state")).toBe("hidden");
  expect(aside().getAttribute("data-computer-state")).toBe("open");
});

test("folding leaves a strip with its open button and its folded content; opening brings it back", () => {
  column({ folded: <a href="/en/portfolio">P</a> });
  fireEvent.click(button("Fold"));
  expect(aside().getAttribute("data-state")).toBe("folded");
  expect(within(aside()).queryByRole("link", { name: "All Projects" })).toBeNull();
  expect(within(aside()).getByRole("link", { name: "P" })).toBeTruthy();
  expect(within(aside()).queryByRole("separator")).toBeNull();
  expect(JSON.parse(localStorage.getItem("local-state-computer")!)).toBe("folded");
  fireEvent.click(button("Open"));
  expect(aside().getAttribute("data-state")).toBe("open");
});

test("hiding leaves only a button that brings it back, in its icon", () => {
  column({ icon: "chevron-double-end" });
  fireEvent.click(button("Hide"));
  expect(aside().getAttribute("data-state")).toBe("hidden");
  expect(within(aside()).queryByRole("link")).toBeNull();
  fireEvent.click(button("Open Portfolio"));
  expect(aside().getAttribute("data-state")).toBe("open");
});

test("each range remembers its own state; a remembered state shows once the page runs", () => {
  localStorage.setItem("local-state-tablet", JSON.stringify("hidden"));
  column();
  expect(aside().getAttribute("data-state")).toBe("open");
  resize(1000);
  expect(aside().getAttribute("data-state")).toBe("hidden");
  resize(1440);
  expect(aside().getAttribute("data-state")).toBe("open");
});

test("a tablet's state at first is its own (hidden here)", () => {
  width = 1000;
  column({ defaultStates: { tablet: "hidden" } });
  expect(aside().getAttribute("data-state")).toBe("hidden");
});

test("dragging its border changes its width, held between its narrowest and widest, and remembers it", () => {
  column();
  fireEvent.pointerDown(handle(), { clientX: 256, pointerId: 1, button: 0 });
  fireEvent.pointerMove(handle(), { clientX: 320, pointerId: 1 });
  expect(aside().style.getPropertyValue("--side-column-width")).toBe("320px");
  fireEvent.pointerMove(handle(), { clientX: 2000, pointerId: 1 });
  expect(aside().style.getPropertyValue("--side-column-width")).toBe("480px");
  fireEvent.pointerUp(handle(), { clientX: 2000, pointerId: 1 });
  expect(JSON.parse(localStorage.getItem("local-width")!)).toBe(480);
  expect(handle().getAttribute("aria-valuenow")).toBe("480");
  // A move with no press before it, or a press of another button, moves nothing.
  fireEvent.pointerMove(handle(), { clientX: 100, pointerId: 1 });
  fireEvent.pointerDown(handle(), { clientX: 480, pointerId: 1, button: 2 });
  fireEvent.pointerMove(handle(), { clientX: 100, pointerId: 1 });
  fireEvent.pointerUp(handle(), { pointerId: 1 });
  expect(aside().style.getPropertyValue("--side-column-width")).toBe("480px");
});

test("dragged well under its narrowest, it folds (keeping its width); a little under, it stops at its narrowest", () => {
  column();
  fireEvent.pointerDown(handle(), { clientX: 256, pointerId: 1, button: 0 });
  fireEvent.pointerMove(handle(), { clientX: 180, pointerId: 1 });
  expect(aside().style.getPropertyValue("--side-column-width")).toBe("192px");
  fireEvent.pointerCancel(handle(), { clientX: 180, pointerId: 1 });
  expect(aside().getAttribute("data-state")).toBe("open");
  fireEvent.pointerDown(handle(), { clientX: 192, pointerId: 1, button: 0 });
  fireEvent.pointerUp(handle(), { clientX: 20, pointerId: 1 });
  expect(aside().getAttribute("data-state")).toBe("folded");
  expect(JSON.parse(localStorage.getItem("local-width")!)).toBe(192);
});

test("at the end, and right to left, dragging away from the content widens it", () => {
  document.documentElement.setAttribute("dir", "rtl");
  const { unmount } = column();
  fireEvent.pointerDown(handle(), { clientX: 500, pointerId: 1, button: 0 });
  fireEvent.pointerUp(handle(), { clientX: 450, pointerId: 1 });
  expect(handle().getAttribute("aria-valuenow")).toBe("306");
  unmount();
  document.documentElement.removeAttribute("dir");
  localStorage.clear();
  column({ side: "end" });
  fireEvent.pointerDown(handle(), { clientX: 500, pointerId: 1, button: 0 });
  fireEvent.pointerUp(handle(), { clientX: 450, pointerId: 1 });
  expect(handle().getAttribute("aria-valuenow")).toBe("306");
});

test("the keyboard resizes it from its border: arrows by 16, Home and End to the ends, Enter back", () => {
  column();
  fireEvent.keyDown(handle(), { key: "ArrowRight" });
  expect(handle().getAttribute("aria-valuenow")).toBe("272");
  fireEvent.keyDown(handle(), { key: "ArrowLeft" });
  fireEvent.keyDown(handle(), { key: "ArrowLeft" });
  expect(handle().getAttribute("aria-valuenow")).toBe("240");
  fireEvent.keyDown(handle(), { key: "End" });
  expect(handle().getAttribute("aria-valuenow")).toBe("480");
  fireEvent.keyDown(handle(), { key: "Home" });
  expect(handle().getAttribute("aria-valuenow")).toBe("192");
  fireEvent.keyDown(handle(), { key: "Enter" });
  expect(handle().getAttribute("aria-valuenow")).toBe("256");
  fireEvent.keyDown(handle(), { key: "a" });
  expect(handle().getAttribute("aria-valuenow")).toBe("256");
});

test("a double-click on its border gives it back its width", () => {
  column({ defaultWidth: 240, minimumWidth: 160, maximumWidth: 400 });
  fireEvent.keyDown(handle(), { key: "End" });
  expect(handle().getAttribute("aria-valuenow")).toBe("400");
  fireEvent.doubleClick(handle());
  expect(handle().getAttribute("aria-valuenow")).toBe("240");
  expect(localStorage.getItem("local-width")).toBeNull();
});

test("on a phone, a floating button opens it in a drawer from its side, which a link tapped in it closes", () => {
  width = 320;
  column({
    icon: "menu",
    children: (
      <>
        <span>Not a Link</span>
        <a href="/en/portfolio">All Projects</a>
      </>
    ),
  });
  const floating = screen.getByRole("button", { name: "Open Portfolio" });
  expect(floating.getAttribute("aria-expanded")).toBe("false");
  fireEvent.click(floating);
  const drawer = screen.getByRole("dialog", { name: "Portfolio" });
  expect(drawer.closest("[data-edge]")?.getAttribute("data-edge") ?? drawer.getAttribute("data-edge")).toBe("start");
  fireEvent.click(within(drawer).getByText("Not a Link"));
  expect(screen.queryByRole("dialog", { name: "Portfolio" })).not.toBeNull();
  fireEvent.click(within(drawer).getByRole("link", { name: "All Projects" }));
  expect(floating.getAttribute("aria-expanded")).toBe("false");
}, 10_000);

test("the drawer's close button closes it, and widening the screen does too", () => {
  width = 320;
  column();
  fireEvent.click(screen.getByRole("button", { name: "Open Portfolio" }));
  fireEvent.click(within(screen.getByRole("dialog", { name: "Portfolio" })).getByRole("button", { name: "Close" }));
  expect(screen.getByRole("button", { name: "Open Portfolio" }).getAttribute("aria-expanded")).toBe("false");
  fireEvent.click(screen.getByRole("button", { name: "Open Portfolio" }));
  expect(screen.getByRole("button", { name: "Open Portfolio" }).getAttribute("aria-expanded")).toBe("true");
  resize(1000);
  expect(screen.getByRole("button", { name: "Open Portfolio", hidden: true }).getAttribute("aria-expanded")).toBe(
    "false",
  );
});

test("on a phone by its edge: a drag in from the screen's end edge opens it; a short one or outward does not", () => {
  width = 320;
  const { container } = column({ side: "end", phone: "edge" });
  expect(screen.queryByRole("button", { name: "Open Portfolio", hidden: false })).not.toBeNull();
  const edge = container.ownerDocument.querySelector<HTMLElement>("[data-side-column-edge]")!;
  fireEvent.pointerMove(edge, { clientX: 200, pointerId: 1 });
  fireEvent.pointerDown(edge, { clientX: 316, pointerId: 1, button: 0 });
  fireEvent.pointerMove(edge, { clientX: 310, pointerId: 1 });
  fireEvent.pointerMove(edge, { clientX: 330, pointerId: 1 });
  fireEvent.pointerUp(edge, { pointerId: 1 });
  expect(screen.queryByRole("dialog", { name: "Portfolio" })).toBeNull();
  fireEvent.pointerDown(edge, { clientX: 316, pointerId: 1, button: 0 });
  fireEvent.pointerMove(edge, { clientX: 280, pointerId: 1 });
  expect(screen.getByRole("dialog", { name: "Portfolio" })).toBeTruthy();
  fireEvent.pointerCancel(edge, { pointerId: 1 });
});

test("by its edge, right to left, a drag in goes the other way; its hidden button opens it for the keyboard", () => {
  width = 320;
  document.documentElement.setAttribute("dir", "rtl");
  const { container } = column({ side: "end", phone: "edge" });
  const edge = container.ownerDocument.querySelector<HTMLElement>("[data-side-column-edge]")!;
  fireEvent.pointerDown(edge, { clientX: 4, pointerId: 1, button: 2 });
  fireEvent.pointerMove(edge, { clientX: 60, pointerId: 1 });
  expect(screen.queryByRole("dialog", { name: "Portfolio" })).toBeNull();
  fireEvent.pointerDown(edge, { clientX: 4, pointerId: 1, button: 0 });
  fireEvent.pointerMove(edge, { clientX: 60, pointerId: 1 });
  expect(screen.getByRole("dialog", { name: "Portfolio" })).toBeTruthy();
  fireEvent.click(within(screen.getByRole("dialog", { name: "Portfolio" })).getByRole("button", { name: "Close" }));
  fireEvent.click(screen.getByRole("button", { name: "Open Portfolio" }));
  expect(screen.getByRole("dialog", { name: "Portfolio" })).toBeTruthy();
});

test("a width remembered from before shows once the page runs", () => {
  localStorage.setItem("local-width", "300");
  column();
  expect(aside().style.getPropertyValue("--side-column-width")).toBe("300px");
});
