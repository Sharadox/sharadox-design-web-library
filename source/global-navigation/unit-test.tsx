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

test('vertical (a phone\'s menu): full-width rows as in a local navigation, each dropdown a ">" submenu with a back button', () => {
  render(
    <GlobalNavigation
      label="Main"
      items={ITEMS}
      orientation="vertical"
      path="/en/license"
      backLabel="Return to {name}"
    />,
  );
  expect(nav().getAttribute("data-orientation")).toBe("vertical");
  // Never a group indented under its label: the page shown's dropdown is open, its back button first.
  expect(within(nav()).queryByRole("group")).toBeNull();
  const license = within(nav()).getByRole("link", { name: "License" });
  expect(license.getAttribute("aria-current")).toBe("page");
  expect(license.getAttribute("data-variant")).toBe("transparent");
  expect(license.getAttribute("data-size")).toBe("32");
  // In a submenu, a row over its rows: the arrow back (an icon button named for where it goes), then the submenu's name.
  const back = within(nav()).getByRole("button", { name: "Return to Main" });
  expect(back.textContent).toBe("");
  expect(back.hasAttribute("data-square")).toBe(true);
  expect(back.parentElement!.textContent).toBe("Legal");
  expect(back.parentElement!.nextElementSibling!.contains(license)).toBe(true);
  fireEvent.click(back);
  // On the first menu, no such row.
  expect(within(nav()).queryByRole("button", { name: /^Return/ })).toBeNull();
  expect(nav().firstElementChild!.querySelector("ul")).not.toBeNull();
  // Back on the first menu: its pages, the dropdown a row ending with a ">", marked as it holds the page shown.
  const legal = within(nav()).getByRole("button", { name: "Legal" });
  expect(legal.querySelector('[data-section="suffix"] svg')).toBeTruthy();
  expect(legal.getAttribute("data-state")).toBe("active");
  // A child page marks its parent, as in the row (Home only its own).
  render(<GlobalNavigation label="Other" items={ITEMS} orientation="vertical" path="/en/portfolio/a" />);
  const other = screen.getByRole("navigation", { name: "Other" });
  expect(within(other).getByRole("link", { name: "Portfolio" }).getAttribute("aria-current")).toBe("page");
  expect(within(other).getByRole("link", { name: "Home" }).hasAttribute("aria-current")).toBe(false);
  fireEvent.click(within(other).getByRole("button", { name: "Legal" }));
  expect(within(other).getByRole("button", { name: "Back to Other" })).toBeTruthy();
});

test("a dropdown's chevron sits with its words in its button's one part, 8 apart, not in a suffix", () => {
  render(<GlobalNavigation label="Main" items={ITEMS} />);
  const legal = within(nav()).getByRole("button", { name: "Legal" });
  expect(legal.querySelector('[data-section="suffix"]')).toBeNull();
  const content = legal.querySelector('[data-section="content"]')!;
  expect(content.textContent).toBe("Legal");
  expect(content.querySelectorAll("svg")).toHaveLength(1);
});
