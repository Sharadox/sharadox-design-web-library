import { act, cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { TruncatedText } from "@sharadox/sharadox-design-web-library/truncated-text";
import { compiledStyle } from "@sharadox/sharadox-design-web-library/test-fixture/compiled-style";

const observers: { callback: ResizeObserverCallback; observed: Element[]; disconnected: boolean }[] = [];

beforeEach(() => {
  observers.length = 0;
  vi.stubGlobal(
    "ResizeObserver",
    class {
      entry: (typeof observers)[number];
      constructor(callback: ResizeObserverCallback) {
        this.entry = { callback, observed: [], disconnected: false };
        observers.push(this.entry);
      }
      observe(element: Element) {
        this.entry.observed.push(element);
      }
      disconnect() {
        this.entry.disconnected = true;
      }
    },
  );
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

/** Gives an element the widths the browser would measure. */
function widths(element: Element, scrollWidth: number, clientWidth: number) {
  Object.defineProperty(element, "scrollWidth", { configurable: true, value: scrollWidth });
  Object.defineProperty(element, "clientWidth", { configurable: true, value: clientWidth });
}

test("its words on one line; whole, no tip", () => {
  render(<TruncatedText>Luis Pires Decor</TruncatedText>);
  const text = screen.getByText("Luis Pires Decor");
  expect(text.tagName).toBe("SPAN");
  expect(text.hasAttribute("title")).toBe(false);
});

test("cut, its whole words show in the browser's own tip, kept in step as its width changes", () => {
  render(<TruncatedText className="own">A Very Long Project Name</TruncatedText>);
  const text = screen.getByText("A Very Long Project Name");
  expect(text.getAttribute("class")).toContain("own");
  expect(observers[0]!.observed).toEqual([text]);
  widths(text, 300, 120);
  act(() => observers[0]!.callback([], {} as ResizeObserver));
  expect(text.getAttribute("title")).toBe("A Very Long Project Name");
  widths(text, 300, 300);
  act(() => observers[0]!.callback([], {} as ResizeObserver));
  expect(text.hasAttribute("title")).toBe(false);
});

test("it stops watching once gone", () => {
  const { unmount } = render(<TruncatedText>Words</TruncatedText>);
  unmount();
  expect(observers[0]!.disconnected).toBe(true);
});

test("its style: one line, cut with an ellipsis, shrinking with its row", () => {
  const sheet = compiledStyle("truncated-text");
  expect(sheet).toMatch(
    /:where\(\.text\) \{[^}]*min-inline-size: 0;[^}]*overflow: hidden;[^}]*text-overflow: ellipsis;[^}]*white-space: nowrap;/,
  );
});
