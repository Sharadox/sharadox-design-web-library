import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { ApplicationHeader } from "@sharadox/sharadox-design-web-library/application-header";
import { compiledStyle } from "@sharadox/sharadox-design-web-library/test-fixture/compiled-style";

const root = document.documentElement;
let observed: ResizeObserverCallback | undefined;
let wide = false;
const media = new Set<() => void>();

beforeEach(() => {
  wide = false;
  vi.stubGlobal(
    "ResizeObserver",
    class {
      constructor(callback: ResizeObserverCallback) {
        observed = callback;
      }
      observe() {}
      disconnect() {}
    },
  );
  vi.stubGlobal("matchMedia", () => ({
    get matches() {
      return wide;
    },
    addEventListener: (_: string, listener: () => void) => media.add(listener),
    removeEventListener: (_: string, listener: () => void) => media.delete(listener),
  }));
  Object.defineProperty(HTMLElement.prototype, "offsetHeight", { configurable: true, get: () => 65 });
  scrolled(0);
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  media.clear();
  root.removeAttribute("style");
});

function scrolled(y: number) {
  Object.defineProperty(window, "scrollY", { configurable: true, value: y });
}
function scroll(y: number) {
  scrolled(y);
  act(() => fireEvent.scroll(window));
}

const header = () => screen.getByRole("banner");
const offset = () => root.style.getPropertyValue("--application-header-offset");

function draw(properties: Partial<Parameters<typeof ApplicationHeader>[0]> = {}) {
  return render(
    <ApplicationHeader
      start={<a href="/en">Sharadox</a>}
      navigation={<nav aria-label="Main">Global</nav>}
      end={<button type="button">Settings</button>}
      menu={<nav aria-label="Phone">Phone Menu</nav>}
      menuLabel="Open the Menu"
      closeLabel="Close the Menu"
      {...properties}
    />,
  );
}

test("a header with its start, its navigation and its end; its height on the root for what sits under it", () => {
  draw({ className: "mine" });
  expect(header().classList.contains("mine")).toBe(true);
  expect(screen.getByRole("link", { name: "Sharadox" })).toBeTruthy();
  expect(screen.getByRole("navigation", { name: "Main" })).toBeTruthy();
  expect(screen.getByRole("button", { name: "Settings" })).toBeTruthy();
  expect(offset()).toBe("65px");
  expect(root.style.getPropertyValue("--application-header-block-size")).toBe("65px");
  act(() => observed!([], {} as ResizeObserver));
  expect(offset()).toBe("65px");
});

test("it hides scrolling down past it and shows again scrolling up; at the top it always shows", () => {
  draw();
  scroll(30);
  expect(header().hasAttribute("data-hidden")).toBe(false);
  scroll(400);
  expect(header().hasAttribute("data-hidden")).toBe(true);
  expect(offset()).toBe("0px");
  scroll(403);
  expect(header().hasAttribute("data-hidden")).toBe(true);
  scroll(300);
  expect(header().hasAttribute("data-hidden")).toBe(false);
  expect(offset()).toBe("65px");
  scroll(800);
  scroll(10);
  expect(header().hasAttribute("data-hidden")).toBe(false);
});

test("it stays while something in it is open (a dropdown, the menu)", () => {
  draw({
    end: (
      <button type="button" aria-expanded="true">
        Settings
      </button>
    ),
  });
  scroll(400);
  expect(header().hasAttribute("data-hidden")).toBe(false);
});

test("the phone's menu button opens the menu under it, and closes it; a link tapped in it closes it", () => {
  draw({ menu: <a href="/en/portfolio">Portfolio</a> });
  const toggle = screen.getByRole("button", { name: "Open the Menu" });
  expect(toggle.getAttribute("data-size")).toBe("32");
  expect(toggle.getAttribute("data-variant")).toBe("outlined");
  fireEvent.click(toggle);
  expect(screen.getByRole("button", { name: "Close the Menu" }).getAttribute("aria-expanded")).toBe("true");
  fireEvent.click(screen.getByRole("link", { name: "Portfolio" }));
  expect(screen.queryByRole("link", { name: "Portfolio" })).toBeNull();
});

test("without a menu, no menu button; without a navigation or an end, none of them", () => {
  render(<ApplicationHeader start="Sharadox" />);
  expect(screen.queryByRole("button")).toBeNull();
  expect(offset()).toBe("65px");
});

test("told not to hide on scroll, it always shows; told again, it hides from the next scroll", () => {
  const { rerender } = draw({ hideOnScroll: false });
  scroll(400);
  scroll(800);
  expect(header().hasAttribute("data-hidden")).toBe(false);
  expect(offset()).toBe("65px");
  rerender(<ApplicationHeader start={<a href="/en">Sharadox</a>} hideOnScroll />);
  scroll(1200);
  expect(header().hasAttribute("data-hidden")).toBe(true);
  // Hidden, then told not to hide: it shows at once.
  rerender(<ApplicationHeader start={<a href="/en">Sharadox</a>} hideOnScroll={false} />);
  expect(header().hasAttribute("data-hidden")).toBe(false);
});

test("its style: its sections 16 apart in 16 of padding; its dropdowns 16 under their buttons, on its line", () => {
  const sheet = compiledStyle("application-header");
  expect(sheet).toMatch(/\.row \{[^}]*gap: var\(--scale-16\);[^}]*padding: var\(--scale-16\);/);
  expect(sheet).toMatch(/\.header \{[^}]*--floating-gap: var\(--scale-16\);/);
});

test("its row is wrapped: at most the wrapper's width (1280, its 16 of padding inside), centered; its line runs edge to edge", () => {
  const sheet = compiledStyle("application-header");
  expect(sheet).toMatch(
    /\.row \{[^}]*box-sizing: border-box;[^}]*inline-size: 100%;[^}]*max-inline-size: var\(--wrapper-width\);[^}]*margin-inline: auto;/,
  );
  expect(sheet).toMatch(/\.header \{[^}]*border-block-end: var\(--line-thickness\)/);
  // Every screen keeps its 16 apart: the 24 high logotype and four buttons fit at 320.
  expect(sheet).not.toMatch(/359\.98px/);
});
