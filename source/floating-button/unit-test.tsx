import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { FloatingButton, placeWithin } from "@sharadox/sharadox-design-web-library/floating-button";

beforeEach(() => {
  localStorage.clear();
  Object.defineProperty(window, "innerWidth", { configurable: true, value: 400 });
  Object.defineProperty(window, "innerHeight", { configurable: true, value: 800 });
});
afterEach(() => {
  cleanup();
  document.documentElement.removeAttribute("dir");
});

const button = () => screen.getByRole("button", { name: "Open the Menu" });
const holder = () => button().parentElement!;
const place = () => ({ inline: holder().style.insetInlineStart, block: holder().style.insetBlockEnd });

/** A drag from one point to another (by mouse unless told), then let go. */
function drag(from: [number, number], to: [number, number]) {
  fireEvent.pointerDown(button(), { clientX: from[0], clientY: from[1], pointerId: 1, button: 0 });
  fireEvent.pointerMove(button(), { clientX: to[0], clientY: to[1], pointerId: 1 });
  fireEvent.pointerUp(button(), { clientX: to[0], clientY: to[1], pointerId: 1 });
}

test("a square 32 outlined icon button, in the bottom start corner, 16 from the edges", () => {
  render(
    <FloatingButton label="Open the Menu" icon="menu" storageKey="floating" onClick={() => {}} expanded={false} />,
  );
  expect(button().getAttribute("data-size")).toBe("32");
  expect(button().getAttribute("data-variant")).toBe("outlined");
  expect(button().hasAttribute("data-square")).toBe(true);
  expect(button().getAttribute("aria-haspopup")).toBe("dialog");
  expect(button().getAttribute("aria-expanded")).toBe("false");
  expect(place()).toEqual({ inline: "16px", block: "16px" });
});

test("a press runs it; a drag moves it, remembers where, and runs nothing", () => {
  const onClick = vi.fn();
  render(<FloatingButton label="Open the Menu" icon="menu" storageKey="floating" onClick={onClick} className="mine" />);
  expect(holder().classList.contains("mine")).toBe(true);
  fireEvent.click(button());
  expect(onClick).toHaveBeenCalledTimes(1);
  drag([30, 770], [130, 670]);
  fireEvent.click(button());
  expect(onClick).toHaveBeenCalledTimes(1);
  expect(place()).toEqual({ inline: "116px", block: "116px" });
  expect(JSON.parse(localStorage.getItem("floating")!)).toEqual({ inline: 116, block: 116 });
  // The next press runs it again.
  fireEvent.click(button());
  expect(onClick).toHaveBeenCalledTimes(2);
});

test("a press runs it when the browser sends its click to the captured place, not the button", () => {
  const onClick = vi.fn();
  render(<FloatingButton label="Open the Menu" icon="menu" storageKey="floating" onClick={onClick} />);
  fireEvent.click(holder());
  expect(onClick).toHaveBeenCalledTimes(1);
});

test("a little shake while pressing is still a press; a move with no press before it does nothing", () => {
  const onClick = vi.fn();
  render(<FloatingButton label="Open the Menu" icon="menu" storageKey="floating" onClick={onClick} />);
  fireEvent.pointerMove(button(), { clientX: 300, clientY: 300, pointerId: 1 });
  drag([30, 770], [32, 768]);
  fireEvent.click(button());
  expect(onClick).toHaveBeenCalledTimes(1);
  expect(place()).toEqual({ inline: "16px", block: "16px" });
});

test("a second button pressed while dragging, or a pointer let go elsewhere, ends nothing it didn't start", () => {
  render(<FloatingButton label="Open the Menu" icon="menu" storageKey="floating" onClick={() => {}} />);
  fireEvent.pointerDown(button(), { clientX: 30, clientY: 770, pointerId: 1, button: 2 });
  fireEvent.pointerMove(button(), { clientX: 130, clientY: 670, pointerId: 1 });
  expect(place()).toEqual({ inline: "16px", block: "16px" });
  fireEvent.pointerUp(button(), { pointerId: 1 });
  fireEvent.pointerCancel(button(), { pointerId: 1 });
  expect(place()).toEqual({ inline: "16px", block: "16px" });
});

test("right to left, its inline place counts from the right: dragging left moves it away from there", () => {
  document.documentElement.setAttribute("dir", "rtl");
  render(<FloatingButton label="Open the Menu" icon="menu" storageKey="floating" onClick={() => {}} />);
  drag([370, 770], [270, 770]);
  expect(place()).toEqual({ inline: "116px", block: "16px" });
});

test("it stays on the screen: dragged past an edge, or the screen getting smaller, keeps it 16 inside", () => {
  render(<FloatingButton label="Open the Menu" icon="menu" storageKey="floating" onClick={() => {}} />);
  drag([30, 770], [-500, 2000]);
  expect(place()).toEqual({ inline: "16px", block: "16px" });
  drag([30, 770], [2000, -2000]);
  expect(place()).toEqual({ inline: `${400 - 16 - 32}px`, block: `${800 - 16 - 32}px` });
  Object.defineProperty(window, "innerWidth", { configurable: true, value: 200 });
  fireEvent(window, new Event("resize"));
  expect(place().inline).toBe(`${200 - 16 - 32}px`);
});

test("a place remembered from before shows once the page runs, kept on the screen", () => {
  localStorage.setItem("floating", JSON.stringify({ inline: 5000, block: 40 }));
  render(<FloatingButton label="Open the Menu" icon="menu" storageKey="floating" onClick={() => {}} />);
  expect(place()).toEqual({ inline: `${400 - 16 - 32}px`, block: "40px" });
});

test("a remembered value that isn't a place is the corner", () => {
  localStorage.setItem("floating", JSON.stringify({ inline: "far" }));
  render(<FloatingButton label="Open the Menu" icon="menu" storageKey="floating" onClick={() => {}} />);
  expect(place()).toEqual({ inline: "16px", block: "16px" });
});

test("placeWithin keeps a place 16 inside a screen, and in its corner when the screen is too small for it", () => {
  expect(placeWithin({ inline: 100, block: 100 }, 400, 800)).toEqual({ inline: 100, block: 100 });
  expect(placeWithin({ inline: 100, block: 100 }, 40, 40)).toEqual({ inline: 16, block: 16 });
});
