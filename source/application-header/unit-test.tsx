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

test("an announcement sits inside it over its row, so it hides and shows with it, its height counted", () => {
  draw({ announcement: <section aria-label="Announcement">Maintenance tonight.</section> });
  const announcement = screen.getByRole("region", { name: "Announcement" });
  expect(announcement.parentElement).toBe(header());
  expect(header().firstElementChild).toBe(announcement);
  expect(announcement.nextElementSibling!.contains(screen.getByRole("link", { name: "Sharadox" }))).toBe(true);
  scroll(400);
  expect(header().hasAttribute("data-hidden")).toBe(true);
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

test("it reacts only after 16 pixels of travel one way: a shaking scrollbar drag never makes it flicker", () => {
  draw();
  scroll(400);
  expect(header().hasAttribute("data-hidden")).toBe(true);
  // Dragging down, the scrollbar slips back a little now and then: it stays hidden.
  for (const y of [397, 430, 425, 460, 452, 490]) {
    scroll(y);
    expect(header().hasAttribute("data-hidden")).toBe(true);
  }
  // From the lowest place it reached, 15 up is not enough; 16 is.
  scroll(475);
  expect(header().hasAttribute("data-hidden")).toBe(true);
  scroll(474);
  expect(header().hasAttribute("data-hidden")).toBe(false);
  // Dragging up, slipping down a little keeps it shown, until 16 down from the highest place it reached.
  for (const y of [478, 450, 460, 430, 445]) {
    scroll(y);
    expect(header().hasAttribute("data-hidden")).toBe(false);
  }
  scroll(446);
  expect(header().hasAttribute("data-hidden")).toBe(true);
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
  // It fades out where it stands (out of reach meanwhile), then goes.
  const menu = document.getElementById(toggle.getAttribute("aria-controls")!)!;
  expect(menu.hasAttribute("data-leaving")).toBe(true);
  expect(menu.hasAttribute("inert")).toBe(true);
  fireEvent.animationEnd(menu);
  expect(screen.queryByRole("link", { name: "Portfolio" })).toBeNull();
});

test("its menu fades in and out where it stands, never sliding", () => {
  const sheet = compiledStyle("application-header");
  expect(sheet).toMatch(/\.menu \{[^}]*animation: presence-in var\(--duration\) var\(--easing\) both;/);
  expect(sheet).toMatch(/\.menu\[data-leaving\] \{\s*animation: presence-out/);
  expect(sheet).not.toMatch(/\.menu \{[^}]*--presence-(translate|scale)/);
});

test("its menu fills the screen under it and holds the page still, its scrollbar's room kept; buttons in it stay", () => {
  draw({
    menu: (
      <>
        <button type="button">Legal</button>
        <a href="/en/privacy">Privacy</a>
      </>
    ),
  });
  fireEvent.click(screen.getByRole("button", { name: "Open the Menu" }));
  expect(root.getAttribute("data-scroll-locked")).not.toBeNull();
  // A submenu's button (or a back button) swaps the rows in place: the menu stays.
  fireEvent.click(screen.getByRole("button", { name: "Legal" }));
  expect(screen.getByRole("link", { name: "Privacy" })).toBeTruthy();
  // A button of its own row (the settings) closes it, as a link in it does.
  fireEvent.click(screen.getByRole("button", { name: "Settings" }));
  expect(root.hasAttribute("data-scroll-locked")).toBe(false);
  fireEvent.animationEnd(screen.getByRole("link", { name: "Privacy" }).parentElement!);
  expect(screen.queryByRole("link", { name: "Privacy" })).toBeNull();
  const sheet = compiledStyle("application-header");
  expect(sheet).toMatch(
    /\.menu \{[^}]*position: fixed;[^}]*inset: var\(--application-header-block-size, 65px\) 0 0;[^}]*overflow-y: auto;/,
  );
});

test("its menu button swaps its three bars for a cross as the menu opens, out then in, and back as it closes", () => {
  vi.useFakeTimers();
  draw();
  const toggle = () => screen.getByRole("button", { name: /the Menu/ });
  expect(toggle().getAttribute("data-icon-shown")).toBe("menu");
  expect(toggle().hasAttribute("data-icon-swap")).toBe(false);
  fireEvent.click(toggle());
  // Another animation ending (the button's own) changes nothing.
  fireEvent.animationEnd(toggle());
  // Its name says what it does at once; its icon goes out, then the cross comes in.
  expect(toggle().getAttribute("aria-label")).toBe("Close the Menu");
  expect(toggle().getAttribute("data-icon-swap")).toBe("out");
  expect(toggle().getAttribute("data-icon-shown")).toBe("menu");
  fireEvent.animationEnd(toggle().querySelector("svg")!);
  expect(toggle().getAttribute("data-icon-swap")).toBe("in");
  expect(toggle().getAttribute("data-icon-shown")).toBe("close");
  fireEvent.animationEnd(toggle().querySelector("svg")!);
  expect(toggle().hasAttribute("data-icon-swap")).toBe(false);
  // Closing, the same way back, the timer finishing it when no animation runs (reduced motion).
  fireEvent.click(toggle());
  expect(toggle().getAttribute("data-icon-swap")).toBe("out");
  act(() => vi.advanceTimersByTime(400));
  expect(toggle().getAttribute("data-icon-shown")).toBe("menu");
  act(() => vi.advanceTimersByTime(400));
  expect(toggle().hasAttribute("data-icon-swap")).toBe(false);
  vi.useRealTimers();
  const sheet = compiledStyle("application-header");
  expect(sheet).toMatch(/\.toggle\[data-icon-swap=out\] svg \{[^}]*animation:/);
  expect(sheet).toMatch(/\.toggle\[data-icon-swap=in\] svg \{[^}]*animation:/);
});

test("it and its menu are on the floating surface: the page's color, mostly opaque, what is behind blurred", () => {
  const sheet = compiledStyle("application-header");
  expect(sheet).toMatch(/\.header::before \{[^}]*position: absolute;[^}]*z-index: -1;[^}]*inset: 0;/);
  expect(sheet).not.toMatch(/\.header \{[^}]*backdrop-filter/);
  // The header's is drawn under it (its blur would make it hold its fixed menu, which then could not fill the screen).
  for (const part of ["header::before", "menu"])
    expect(sheet).toMatch(
      new RegExp(
        `\\.${part} \\{[^}]*background: rgb\\(var\\(--background-background-color-rgb\\) ?/ ?calc\\(100% - var\\(--background-transparent-active-color-rgb-alpha\\)\\)\\);[^}]*backdrop-filter: blur\\(var\\(--glass-blur\\)\\);`,
      ),
    );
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
