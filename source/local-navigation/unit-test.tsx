import { renderToString } from "react-dom/server";
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { Icon } from "@sharadox/icon-web-library/icon";
import { LocalNavigation } from "@sharadox/sharadox-design-web-library/local-navigation";
import type { LocalNavigationItem } from "@sharadox/sharadox-design-web-library/local-navigation/type";

let pathname = "/en/portfolio";
vi.mock("next/navigation", () => ({ usePathname: () => pathname }));

beforeEach(() => {
  localStorage.clear();
  pathname = "/en/portfolio";
  vi.stubGlobal("matchMedia", (query: string) => ({
    matches: !query.includes("reduce"),
    addEventListener: () => {},
    removeEventListener: () => {},
  }));
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

const WORDS = { fold: "Fold", open: "Open", hide: "Hide", resize: "Resize", close: "Close", back: "Back to {name}" };

const ITEMS: readonly LocalNavigationItem[] = [
  { label: "All Projects", href: "/en/portfolio", icon: "home" },
  {
    label: "Luis Pires Decor",
    items: [
      { label: "Overview", href: "/en/portfolio/luis-pires-decor" },
      { label: "Website", href: "https://luispiresdecor.com", icon: "external" },
      { label: "Pages", items: [{ label: "Home", href: "/en/portfolio/luis-pires-decor/home" }] },
    ],
  },
  { label: "Plain", href: "/en/plain/" },
];

const navigation = () => screen.getByRole("navigation", { name: "Portfolio" });
const link = (name: string) => within(navigation()).getByRole("link", { name });
const button = (name: string) => within(navigation()).getByRole("button", { name });

test("a column at the start with the area's rows: links, the page shown marked, submenus ending with a >", () => {
  render(<LocalNavigation label="Portfolio" items={ITEMS} words={WORDS} className="mine" />);
  const column = screen.getByRole("complementary", { name: "Portfolio" });
  expect(column.getAttribute("data-side")).toBe("start");
  expect(column.classList.contains("mine")).toBe(true);
  expect(link("All Projects").getAttribute("aria-current")).toBe("page");
  expect(link("All Projects").getAttribute("data-variant")).toBe("transparent");
  expect(link("All Projects").getAttribute("data-size")).toBe("32");
  expect(link("Plain").getAttribute("aria-current")).toBeNull();
  const submenu = button("Luis Pires Decor");
  expect(submenu.querySelector("svg")).not.toBeNull();
  expect(submenu.getAttribute("aria-current")).toBeNull();
});

/** Whether a button shows an icon: its drawing is the icon's. */
function shows(element: HTMLElement, name: Parameters<typeof Icon>[0]["name"]) {
  const drawn = render(<Icon name={name} />);
  const same = element.querySelector("svg")!.innerHTML === drawn.container.querySelector("svg")!.innerHTML;
  drawn.unmount();
  return same;
}

const column = () => screen.getByRole("complementary", { name: "Portfolio" });
/** The column's top row: what leads it, its small title, then its Fold and Hide buttons. */
const bar = () => within(column()).getByRole("button", { name: "Fold" }).parentElement!;

test("a submenu replaces the rows with its own, its name the small title, an arrow back before it; back goes back", () => {
  render(<LocalNavigation label="Portfolio" items={ITEMS} words={WORDS} />);
  // On the first menu, nothing leads the title: the area's name.
  expect(within(bar()).queryByRole("button", { name: /^Back/ })).toBeNull();
  expect(bar().textContent).toBe("Portfolio");
  fireEvent.click(button("Luis Pires Decor"));
  expect(navigation().querySelector("[data-move]")!.getAttribute("data-move")).toBe("forward");
  // No back row among the rows: an arrow icon button leads the top row, the submenu's name after it.
  expect(within(navigation()).queryByRole("button", { name: /^Back/ })).toBeNull();
  const back = within(bar()).getByRole("button", { name: "Back to Portfolio" });
  expect(bar().firstElementChild).toBe(back);
  expect(back.hasAttribute("data-square")).toBe(true);
  expect(back.getAttribute("data-size")).toBe("32");
  expect(back.getAttribute("data-variant")).toBe("transparent");
  expect(back.getAttribute("title")).toBe("Back to Portfolio");
  expect(back.textContent).toBe("");
  expect(shows(back, "arrow-start")).toBe(true);
  expect(bar().textContent).toBe("Luis Pires Decor");
  expect(document.activeElement).toBe(back);
  expect(link("Overview")).toBeTruthy();
  expect(link("Website").getAttribute("target")).toBe("_blank");
  fireEvent.click(button("Pages"));
  expect(bar().textContent).toBe("Pages");
  fireEvent.click(within(bar()).getByRole("button", { name: "Back to Luis Pires Decor" }));
  expect(navigation().querySelector("[data-move]")!.getAttribute("data-move")).toBe("back");
  expect(document.activeElement).toBe(button("Pages"));
  fireEvent.click(within(bar()).getByRole("button", { name: "Back to Portfolio" }));
  expect(link("All Projects")).toBeTruthy();
  expect(within(bar()).queryByRole("button", { name: /^Back/ })).toBeNull();
});

test("on a phone the drawer's first row is the same: the arrow back, then the submenu's name", () => {
  vi.stubGlobal("matchMedia", (query: string) => ({
    matches: !query.includes("reduce") && !query.includes("min-width"),
    addEventListener: () => {},
    removeEventListener: () => {},
  }));
  pathname = "/en/portfolio/luis-pires-decor";
  render(<LocalNavigation label="Portfolio" items={ITEMS} words={WORDS} />);
  fireEvent.click(screen.getByRole("button", { name: "Open Portfolio" }));
  const drawer = screen.getByRole("dialog", { name: "Portfolio" });
  const back = within(drawer).getByRole("button", { name: "Back to Portfolio" });
  expect(back.parentElement!.textContent).toBe("Luis Pires Decor");
  fireEvent.click(back);
  expect(within(drawer).getByRole("link", { name: "All Projects" })).toBeTruthy();
  expect(within(drawer).queryByRole("button", { name: /^Back/ })).toBeNull();
  // The column's own rows are there too, but hidden on a phone: they can't take the focus, so the drawer's do.
  const focus = HTMLElement.prototype.focus;
  vi.spyOn(HTMLElement.prototype, "focus").mockImplementation(function (this: HTMLElement) {
    if (!this.closest("aside")) focus.call(this);
  });
  fireEvent.click(within(drawer).getByRole("button", { name: "Luis Pires Decor" }));
  expect(document.activeElement).toBe(within(drawer).getByRole("button", { name: "Back to Portfolio" }));
  vi.restoreAllMocks();
});

test("arriving on a page inside a submenu opens the navigation there, its submenu row marked from outside", () => {
  pathname = "/en/portfolio/luis-pires-decor/home";
  render(<LocalNavigation label="Portfolio" items={ITEMS} words={WORDS} />);
  expect(link("Home").getAttribute("aria-current")).toBe("page");
  expect(navigation().querySelector("[data-move]")).toBeNull();
  fireEvent.click(within(bar()).getByRole("button", { name: "Back to Luis Pires Decor" }));
  expect(button("Pages").getAttribute("data-state")).toBe("active");
});

test("moving to a page inside another submenu opens it; to a page outside any, it stays where it was", () => {
  const { rerender } = render(<LocalNavigation label="Portfolio" items={ITEMS} words={WORDS} path="/en/plain" />);
  expect(link("Plain").getAttribute("aria-current")).toBe("page");
  rerender(<LocalNavigation label="Portfolio" items={ITEMS} words={WORDS} path="/en/portfolio/luis-pires-decor" />);
  expect(link("Overview").getAttribute("aria-current")).toBe("page");
  rerender(<LocalNavigation label="Portfolio" items={ITEMS} words={WORDS} path="/en/elsewhere" />);
  expect(link("Overview").getAttribute("aria-current")).toBeNull();
});

test("folded, its strip shows each row's icon, or its first letter, named, and a submenu opens there", () => {
  render(<LocalNavigation label="Portfolio" items={ITEMS} words={WORDS} />);
  fireEvent.click(within(screen.getByRole("complementary")).getByRole("button", { name: "Fold" }));
  const strip = screen.getByRole("complementary");
  const home = within(strip).getByRole("link", { name: "All Projects" });
  expect(home.getAttribute("title")).toBe("All Projects");
  expect(home.getAttribute("aria-current")).toBe("page");
  expect(home.hasAttribute("data-square")).toBe(true);
  expect(within(strip).getByRole("link", { name: "Plain" }).textContent).toBe("P");
  fireEvent.click(within(strip).getByRole("button", { name: "Luis Pires Decor" }));
  expect(within(strip).getByRole("link", { name: "Website" })).toBeTruthy();
  fireEvent.click(within(strip).getByRole("button", { name: "Back to Portfolio" }));
  expect(within(strip).getByRole("link", { name: "All Projects" })).toBeTruthy();
});

test("its own storage key, and a path without the browser's, still work", () => {
  render(<LocalNavigation label="Portfolio" items={ITEMS} words={WORDS} storageKey="portfolio" path="/en/plain/" />);
  expect(link("Plain").getAttribute("aria-current")).toBe("page");
  act(() => fireEvent.click(within(screen.getByRole("complementary")).getByRole("button", { name: "Hide" })));
  expect(JSON.parse(localStorage.getItem("portfolio-state-computer")!)).toBe("hidden");
});

test("drawn on the server too (no CSS object there), inside a submenu, with its way back", () => {
  pathname = "/en/portfolio/luis-pires-decor";
  vi.stubGlobal("CSS", undefined);
  const html = renderToString(<LocalNavigation label="Portfolio" items={ITEMS} words={WORDS} />);
  expect(html).toContain('aria-label="Back to Portfolio"');
});
