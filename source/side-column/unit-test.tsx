import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { Icon } from "@sharadox/icon-web-library/icon";
import { SideColumn, screenRange } from "@sharadox/sharadox-design-web-library/side-column";
import type { SideColumnProperties } from "@sharadox/sharadox-design-web-library/side-column/type";
import { compiledStyle } from "@sharadox/sharadox-design-web-library/test-fixture/compiled-style";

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
  expect(handle().getAttribute("aria-valuemin")).toBe("0");
  expect(handle().getAttribute("aria-valuemax")).toBe("480");
});

test("its label is its title by default; the side and the states at first are on it for the first paint", () => {
  column({ side: "end", defaultStates: { tablet: "hidden" } });
  expect(within(aside()).getByText("Portfolio")).toBeTruthy();
  expect(aside().getAttribute("data-side")).toBe("end");
  expect(aside().getAttribute("data-tablet-state")).toBe("hidden");
  expect(aside().getAttribute("data-computer-state")).toBe("open");
});

test("folding leaves a strip with its open button, its folded content and its border; opening brings it back", () => {
  column({ folded: <a href="/en/portfolio">P</a> });
  fireEvent.click(button("Fold"));
  expect(aside().getAttribute("data-state")).toBe("folded");
  expect(within(aside()).queryByRole("link", { name: "All Projects" })).toBeNull();
  expect(within(aside()).getByRole("link", { name: "P" })).toBeTruthy();
  expect(handle().getAttribute("aria-valuenow")).toBe("64");
  expect(JSON.parse(localStorage.getItem("local-state-computer")!)).toBe("folded");
  fireEvent.click(button("Open"));
  expect(aside().getAttribute("data-state")).toBe("open");
});

/** Whether a button shows an icon: its drawing is the icon's. */
function shows(element: HTMLElement, name: Parameters<typeof Icon>[0]["name"]) {
  const drawn = render(<Icon name={name} />);
  const same = element.querySelector("svg")!.innerHTML === drawn.container.querySelector("svg")!.innerHTML;
  drawn.unmount();
  return same;
}

test("its buttons' icons: Fold a single chevron toward its outer edge, Open from folded back in, Hide a cross", () => {
  for (const side of ["start", "end"] as const) {
    const outward = side === "start" ? "chevron-start" : "chevron-end";
    const inward = side === "start" ? "chevron-end" : "chevron-start";
    column({ side });
    expect(shows(button("Fold"), outward), side).toBe(true);
    expect(shows(button("Hide"), "close"), side).toBe(true);
    fireEvent.click(button("Fold"));
    expect(shows(button("Open"), inward), side).toBe(true);
    cleanup();
    localStorage.clear();
  }
});

test("hiding leaves only a button that brings it back: three bars, the phone menu's icon, on either side", () => {
  column({ side: "end" });
  fireEvent.click(button("Hide"));
  expect(aside().getAttribute("data-state")).toBe("hidden");
  expect(within(aside()).queryByRole("link")).toBeNull();
  expect(shows(button("Open Portfolio"), "menu")).toBe(true);
  const reopen = button("Open Portfolio");
  fireEvent.click(reopen);
  expect(aside().getAttribute("data-state")).toBe("open");
  // It pops out as it came in, the same as the phone's button at every size, then goes.
  expect(reopen.hasAttribute("data-leaving")).toBe(true);
  fireEvent.animationEnd(reopen);
  expect(within(aside()).queryByRole("button", { name: "Open Portfolio" })).toBeNull();
  const sheet = compiledStyle("side-column");
  for (const part of ["reopen", "opener"])
    expect(sheet).toMatch(new RegExp(`\\.${part} \\{[^}]*--presence-scale: 0\\.5;[^}]*animation: presence-in`));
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

test("dragged under its narrowest it snaps, as it moves, to the nearest of open, folded and hidden", () => {
  column();
  fireEvent.pointerDown(handle(), { clientX: 256, pointerId: 1, button: 0 });
  // A little under its narrowest: open, at its narrowest.
  fireEvent.pointerMove(handle(), { clientX: 180, pointerId: 1 });
  expect(aside().getAttribute("data-state")).toBe("open");
  expect(aside().style.getPropertyValue("--side-column-width")).toBe("192px");
  // Nearer the strip's width (64): folded, while dragging; nearer nothing: hidden.
  fireEvent.pointerMove(handle(), { clientX: 70, pointerId: 1 });
  expect(aside().getAttribute("data-state")).toBe("folded");
  fireEvent.pointerMove(handle(), { clientX: 10, pointerId: 1 });
  expect(aside().getAttribute("data-state")).toBe("hidden");
  // Its border stays the same element all along, so the drag goes on.
  fireEvent.pointerMove(handle(), { clientX: 70, pointerId: 1 });
  fireEvent.pointerUp(handle(), { clientX: 70, pointerId: 1 });
  expect(aside().getAttribute("data-state")).toBe("folded");
  expect(JSON.parse(localStorage.getItem("local-state-computer")!)).toBe("folded");
  // Its width is kept for when it opens again.
  expect(localStorage.getItem("local-width")).toBeNull();
  // A cancelled drag keeps the state it had.
  fireEvent.pointerDown(handle(), { clientX: 64, pointerId: 1, button: 0 });
  fireEvent.pointerMove(handle(), { clientX: 300, pointerId: 1 });
  expect(aside().getAttribute("data-state")).toBe("open");
  fireEvent.pointerCancel(handle(), { pointerId: 1 });
  expect(aside().getAttribute("data-state")).toBe("folded");
});

test("folded, dragged wider it opens, or narrower it hides", () => {
  column();
  fireEvent.click(button("Fold"));
  fireEvent.pointerDown(handle(), { clientX: 64, pointerId: 1, button: 0 });
  fireEvent.pointerUp(handle(), { clientX: 300, pointerId: 1 });
  expect(aside().getAttribute("data-state")).toBe("open");
  expect(JSON.parse(localStorage.getItem("local-width")!)).toBe(300);
  fireEvent.click(button("Fold"));
  fireEvent.pointerDown(handle(), { clientX: 64, pointerId: 1, button: 0 });
  fireEvent.pointerUp(handle(), { clientX: 20, pointerId: 1 });
  expect(aside().getAttribute("data-state")).toBe("hidden");
});

test("hidden, a 16 pixel strip at the page's edge drags it back: folded at first, then open as the drag goes on", () => {
  column();
  fireEvent.click(button("Hide"));
  const strip = handle();
  expect(strip.getAttribute("tabindex")).toBe("-1");
  expect(strip.getAttribute("aria-valuenow")).toBe("0");
  fireEvent.pointerDown(strip, { clientX: 4, pointerId: 1, button: 0 });
  fireEvent.pointerMove(strip, { clientX: 60, pointerId: 1 });
  expect(aside().getAttribute("data-state")).toBe("folded");
  fireEvent.pointerMove(strip, { clientX: 160, pointerId: 1 });
  expect(aside().getAttribute("data-state")).toBe("open");
  expect(aside().style.getPropertyValue("--side-column-width")).toBe("192px");
  fireEvent.pointerUp(strip, { clientX: 264, pointerId: 1 });
  expect(aside().getAttribute("data-state")).toBe("open");
  expect(JSON.parse(localStorage.getItem("local-width")!)).toBe(260);
  expect(handle().getAttribute("tabindex")).toBe("0");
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

test("by the keyboard, narrowed under its narrowest it folds; folded, widened it opens, and narrowed stays", () => {
  column();
  fireEvent.keyDown(handle(), { key: "Home" });
  fireEvent.keyDown(handle(), { key: "ArrowLeft" });
  expect(aside().getAttribute("data-state")).toBe("folded");
  expect(document.activeElement === handle() || handle().getAttribute("tabindex") === "0").toBe(true);
  fireEvent.keyDown(handle(), { key: "ArrowLeft" });
  fireEvent.keyDown(handle(), { key: "Home" });
  expect(aside().getAttribute("data-state")).toBe("folded");
  fireEvent.keyDown(handle(), { key: "ArrowRight" });
  expect(aside().getAttribute("data-state")).toBe("open");
  expect(handle().getAttribute("aria-valuenow")).toBe("192");
  // Folded, a double-click on its border does nothing.
  fireEvent.click(button("Fold"));
  fireEvent.doubleClick(handle());
  expect(aside().getAttribute("data-state")).toBe("folded");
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

test("on a phone, its button below the header (not draggable) opens it over the whole screen (the one screen panel), which a link tapped in it closes", () => {
  width = 320;
  column({
    children: (
      <>
        <span>Not a Link</span>
        <a href="/en/portfolio">All Projects</a>
      </>
    ),
  });
  const opener = screen.getByRole("button", { name: "Open Portfolio" });
  expect(opener.hasAttribute("data-square")).toBe(true);
  expect(opener.getAttribute("title")).toBe("Open Portfolio");
  expect(opener.getAttribute("aria-haspopup")).toBe("dialog");
  expect(opener.getAttribute("aria-expanded")).toBe("false");
  fireEvent.click(opener);
  const panel = screen.getByRole("dialog", { name: "Portfolio" });
  // Never a card from its side: the whole screen under the header, on the header's spread surface.
  expect(panel.hasAttribute("data-screen-panel")).toBe(true);
  expect(panel.closest("[data-edge]")).toBeNull();
  expect(document.documentElement.hasAttribute("data-screen-panel")).toBe(true);
  expect(opener.getAttribute("aria-controls")).toBe(panel.id);
  fireEvent.click(within(panel).getByText("Not a Link"));
  expect(screen.queryByRole("dialog", { name: "Portfolio" })).not.toBeNull();
  fireEvent.click(within(panel).getByRole("link", { name: "All Projects" }));
  expect(opener.getAttribute("aria-expanded")).toBe("false");
}, 10_000);

test("its top row on a phone: the title, then a cross that closes it; Escape and widening the screen close it too", () => {
  width = 320;
  column();
  fireEvent.click(screen.getByRole("button", { name: "Open Portfolio" }));
  const panel = screen.getByRole("dialog", { name: "Portfolio" });
  const close = within(panel).getByRole("button", { name: "Close" });
  expect(shows(close, "close")).toBe(true);
  expect(close.parentElement!.textContent).toBe("Portfolio");
  expect(close.parentElement!.nextElementSibling!.textContent).toBe("All Projects");
  fireEvent.click(close);
  expect(screen.getByRole("button", { name: "Open Portfolio" }).getAttribute("aria-expanded")).toBe("false");
  fireEvent.click(screen.getByRole("button", { name: "Open Portfolio" }));
  fireEvent.keyDown(document, { key: "Escape" });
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
  const { container } = column({ side: "end" });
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

test("at the start, its edge is the start one: a drag in from it goes toward the end; right to left, the other way", () => {
  width = 320;
  const { container, unmount } = column({ side: "start" });
  const edge = () => container.ownerDocument.querySelector<HTMLElement>("[data-side-column-edge]")!;
  fireEvent.pointerDown(edge(), { clientX: 4, pointerId: 1, button: 2 });
  fireEvent.pointerMove(edge(), { clientX: 60, pointerId: 1 });
  expect(screen.queryByRole("dialog", { name: "Portfolio" })).toBeNull();
  fireEvent.pointerDown(edge(), { clientX: 4, pointerId: 1, button: 0 });
  fireEvent.pointerMove(edge(), { clientX: 60, pointerId: 1 });
  expect(screen.getByRole("dialog", { name: "Portfolio" })).toBeTruthy();
  unmount();
  document.documentElement.setAttribute("dir", "rtl");
  const again = column({ side: "start" });
  const rightEdge = again.container.ownerDocument.querySelector<HTMLElement>("[data-side-column-edge]")!;
  fireEvent.pointerDown(rightEdge, { clientX: 316, pointerId: 1, button: 0 });
  fireEvent.pointerMove(rightEdge, { clientX: 280, pointerId: 1 });
  expect(screen.getByRole("dialog", { name: "Portfolio" })).toBeTruthy();
});

test("on a phone its button is three bars, the phone menu's icon, and pops in as it comes (out as it goes)", () => {
  width = 320;
  column({ side: "end" });
  const opener = screen.getByRole("button", { name: "Open Portfolio" });
  const { container } = render(<Icon name="menu" />);
  expect(opener.querySelector("svg")!.innerHTML).toBe(container.querySelector("svg")!.innerHTML);
  // Widening the screen, it leaves the way it came, then goes.
  resize(1000);
  const leaving = screen.getByRole("button", { name: "Open Portfolio", hidden: true });
  expect(leaving.hasAttribute("data-leaving")).toBe(true);
  fireEvent.animationEnd(leaving);
  expect(screen.queryByRole("button", { name: "Open Portfolio", hidden: true })).toBeNull();
  const sheet = compiledStyle("side-column");
  expect(sheet).toMatch(/\.opener \{[^}]*--presence-scale: 0\.5;[^}]*animation: presence-in/);
});

test("its style: the phone's button fixed below the header, 16 in from its side, following the header as it hides", () => {
  const sheet = compiledStyle("side-column");
  expect(sheet).toMatch(
    /\.opener \{[^}]*position: fixed;[^}]*inset-block-start: calc\(var\(--application-header-offset, 0px\) \+ var\(--scale-16\)\);/,
  );
  expect(sheet).toMatch(/\.column\[data-side=start\] ~ \.opener \{\s*inset-inline-start: var\(--scale-16\);/);
  expect(sheet).toMatch(/\.column\[data-side=end\] ~ \.opener \{\s*inset-inline-end: var\(--scale-16\);/);
  // Hidden, its border is a 16 wide strip at the page's edge, inside it.
  expect(sheet).toMatch(/\.column\[data-state=hidden\] \.handle \{[^}]*inline-size: var\(--scale-16\);/);
});

test("a width remembered from before shows once the page runs", () => {
  localStorage.setItem("local-width", "300");
  column();
  expect(aside().style.getPropertyValue("--side-column-width")).toBe("300px");
});

test("a title that isn't words shows as it is; a cancel with no drag does nothing", () => {
  column({ title: <strong>Bold Title</strong> });
  expect(within(aside()).getByText("Bold Title").tagName).toBe("STRONG");
  fireEvent.pointerCancel(handle(), { pointerId: 1 });
  expect(aside().getAttribute("data-state")).toBe("open");
});

test("what goes before its title (a back button) leads its top row, on a phone too", () => {
  column({ title: "Luis Pires Decor", leading: <button type="button">Back to Portfolio</button> });
  const bar = button("Back to Portfolio").parentElement!;
  expect(bar.firstElementChild).toBe(button("Back to Portfolio"));
  expect(within(bar).getByText("Luis Pires Decor")).toBeTruthy();
  cleanup();
  width = 320;
  column({ title: "Luis Pires Decor", leading: <button type="button">Back to Portfolio</button> });
  fireEvent.click(screen.getByRole("button", { name: "Open Portfolio" }));
  const panel = screen.getByRole("dialog", { name: "Portfolio" });
  const back = within(panel).getByRole("button", { name: "Back to Portfolio" });
  // A row of its own over the content: the back button, the title, then the cross.
  expect(back.parentElement!.textContent).toBe("Back to PortfolioLuis Pires Decor");
  expect(back.parentElement!.lastElementChild!.getAttribute("aria-label")).toBe("Close");
  expect(back.parentElement!.nextElementSibling!.textContent).toBe("All Projects");
});
