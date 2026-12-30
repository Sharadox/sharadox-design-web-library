import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { GlobalNavigation, isCurrentPath } from "@sharadox/sharadox-design-web-library/global-navigation";
import type { GlobalNavigationItem } from "@sharadox/sharadox-design-web-library/global-navigation/type";

let pathname = "/en/portfolio/luis-pires-decor";
vi.mock("next/navigation", () => ({ usePathname: () => pathname }));

beforeEach(() => {
  pathname = "/en/portfolio/luis-pires-decor";
});
afterEach(cleanup);

const ITEMS: readonly GlobalNavigationItem[] = [
  { label: "Home", href: "/en", exact: true },
  { label: "Portfolio", href: "/en/portfolio" },
  {
    label: "Legal",
    items: [
      { label: "Privacy", href: "/en/privacy" },
      { label: "License", href: "/en/license" },
    ],
  },
];

const nav = () => screen.getByRole("navigation", { name: "Main" });

test("isCurrentPath: its own page, or a child's unless exact; a trailing slash changes nothing", () => {
  expect(isCurrentPath({ label: "", href: "/en/portfolio" }, "/en/portfolio/a")).toBe(true);
  expect(isCurrentPath({ label: "", href: "/en/portfolio/" }, "/en/portfolio")).toBe(true);
  expect(isCurrentPath({ label: "", href: "/en/portfolio" }, "/en/portfolios")).toBe(false);
  expect(isCurrentPath({ label: "", href: "/en", exact: true }, "/en/portfolio")).toBe(false);
  expect(isCurrentPath({ label: "", href: "/en", exact: true }, "/en/")).toBe(true);
});

test("a row of transparent 32 buttons, the item of the page shown or its children marked", () => {
  render(<GlobalNavigation label="Main" items={ITEMS} className="mine" />);
  expect(nav().getAttribute("data-orientation")).toBe("horizontal");
  expect(nav().classList.contains("mine")).toBe(true);
  const portfolio = within(nav()).getByRole("link", { name: "Portfolio" });
  expect(portfolio.getAttribute("data-variant")).toBe("transparent");
  expect(portfolio.getAttribute("data-size")).toBe("32");
  expect(portfolio.getAttribute("aria-current")).toBe("page");
  expect(within(nav()).getByRole("link", { name: "Home" }).getAttribute("aria-current")).toBeNull();
});

test("a dropdown opens its pages; it is marked when one of them is shown, and a page chosen closes it", () => {
  pathname = "/en/privacy";
  render(<GlobalNavigation label="Main" items={ITEMS} />);
  const legal = within(nav()).getByRole("button", { name: "Legal" });
  expect(legal.getAttribute("data-state")).toBe("active");
  fireEvent.click(legal);
  const privacy = screen.getByRole("link", { name: "Privacy" });
  expect(privacy.getAttribute("aria-current")).toBe("page");
  expect(screen.getByRole("link", { name: "License" }).getAttribute("aria-current")).toBeNull();
  // In the dropdown, its pages' words line up at their start.
  expect([privacy.getAttribute("data-justify"), privacy.getAttribute("data-text-align")]).toEqual(["start", "start"]);
  fireEvent.click(privacy);
  expect(legal.getAttribute("aria-expanded")).toBe("false");
});

test("a dropdown holding none of the page shown isn't marked", () => {
  render(<GlobalNavigation label="Main" items={ITEMS} path="/en" />);
  expect(within(nav()).getByRole("button", { name: "Legal" }).getAttribute("data-state")).not.toBe("active");
  expect(within(nav()).getByRole("link", { name: "Home" }).getAttribute("aria-current")).toBe("page");
});

test("vertical: a list, each dropdown a group named by its label holding its pages", () => {
  render(<GlobalNavigation label="Main" items={ITEMS} orientation="vertical" path="/en/license" />);
  expect(nav().getAttribute("data-orientation")).toBe("vertical");
  const group = within(nav()).getByRole("group", { name: "Legal" });
  expect(within(group).getByRole("link", { name: "License" }).getAttribute("aria-current")).toBe("page");
  expect(within(nav()).queryByRole("button")).toBeNull();
});

test("a dropdown's chevron sits with its words in its button's one part, 8 apart, not in a suffix", () => {
  render(<GlobalNavigation label="Main" items={ITEMS} />);
  const legal = within(nav()).getByRole("button", { name: "Legal" });
  expect(legal.querySelector('[data-section="suffix"]')).toBeNull();
  const content = legal.querySelector('[data-section="content"]')!;
  expect(content.textContent).toBe("Legal");
  expect(content.querySelectorAll("svg")).toHaveLength(1);
});
