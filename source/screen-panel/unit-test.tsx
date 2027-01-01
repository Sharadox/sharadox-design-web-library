import { useState } from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";
import { ScreenPanel } from "@sharadox/sharadox-design-web-library/screen-panel";
import { compiledStyle } from "@sharadox/sharadox-design-web-library/test-fixture/compiled-style";

const root = document.documentElement;

afterEach(() => {
  cleanup();
  root.removeAttribute("style");
});

function Opened({ label, onClose = vi.fn() }: { label?: string; onClose?: () => void }) {
  const [open, setOpen] = useState(true);
  return (
    <>
      <button type="button" onClick={() => setOpen(!open)}>
        Toggle
      </button>
      <ScreenPanel
        open={open}
        label={label}
        onClose={() => {
          onClose();
          setOpen(false);
        }}
      >
        <button type="button">Legal</button>
        <a href="/en/privacy">Privacy</a>
      </ScreenPanel>
    </>
  );
}

test("open, it fills the screen under the header, holds the page still and tells the header to spread its surface", () => {
  render(<Opened label="On This Page" />);
  const panel = screen.getByRole("dialog", { name: "On This Page" });
  expect(panel.hasAttribute("data-screen-panel")).toBe(true);
  expect(root.hasAttribute("data-screen-panel")).toBe(true);
  expect(root.hasAttribute("data-scroll-locked")).toBe(true);
  // The keyboard's focus moves in.
  expect(document.activeElement).toBe(screen.getByRole("button", { name: "Legal" }));
  // Closing: the surface shrinks back at once while its content fades out, out of reach, then goes.
  fireEvent.click(screen.getByRole("button", { name: "Toggle" }));
  expect(root.hasAttribute("data-screen-panel")).toBe(false);
  expect(root.hasAttribute("data-scroll-locked")).toBe(false);
  expect(panel.hasAttribute("data-leaving")).toBe(true);
  expect(panel.hasAttribute("inert")).toBe(true);
  fireEvent.animationEnd(panel);
  expect(screen.queryByRole("dialog")).toBeNull();
});

test("Escape closes it, and so does a link tapped in it; its buttons leave it open", () => {
  const onClose = vi.fn();
  render(<Opened label="Menu" onClose={onClose} />);
  fireEvent.click(screen.getByRole("button", { name: "Legal" }));
  expect(onClose).not.toHaveBeenCalled();
  fireEvent.keyDown(document, { key: "Tab" });
  expect(onClose).not.toHaveBeenCalled();
  fireEvent.keyDown(document, { key: "Escape" });
  expect(onClose).toHaveBeenCalledOnce();
  fireEvent.click(screen.getByRole("button", { name: "Toggle" }));
  fireEvent.click(screen.getByRole("link", { name: "Privacy" }));
  expect(onClose).toHaveBeenCalledTimes(2);
});

test("without a name it is a plain region of the page (the header's own menu, a navigation inside)", () => {
  render(<Opened />);
  expect(screen.queryByRole("dialog")).toBeNull();
  expect(document.querySelector("[data-screen-panel]")!.getAttribute("role")).toBeNull();
});

test("its style: fixed under the header's whole height, over the page, 16 in, scrolling when long, no surface of its own; fading in and out", () => {
  const sheet = compiledStyle("screen-panel");
  expect(sheet).toMatch(
    /\.panel \{[^}]*position: fixed;[^}]*z-index: var\(--screen-panel-z-index, 41\);[^}]*inset: var\(--application-header-block-size, 65px\) 0 0;/,
  );
  expect(sheet).toMatch(/\.panel \{[^}]*padding: var\(--scale-16\);[^}]*overflow-y: auto;/);
  // Its words start at the reading start, like a column's.
  expect(sheet).toMatch(/\.panel \{[^}]*text-align: start;/);
  expect(sheet).not.toMatch(/\.panel \{[^}]*(background|backdrop-filter)/);
  expect(sheet).toMatch(/\.panel \{[^}]*animation: presence-in/);
  expect(sheet).not.toMatch(/\.panel \{[^}]*--presence-(translate|scale):/);
});
