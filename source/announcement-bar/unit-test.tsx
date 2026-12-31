import { renderToString } from "react-dom/server";
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, expect, test } from "vitest";
import { Icon } from "@sharadox/icon-web-library/icon";
import { AnnouncementBar } from "@sharadox/sharadox-design-web-library/announcement-bar";
import type { Announcement } from "@sharadox/sharadox-design-web-library/announcement-bar/type";
import { compiledStyle } from "@sharadox/sharadox-design-web-library/test-fixture/compiled-style";

beforeEach(() => localStorage.clear());
afterEach(cleanup);

const ANNOUNCEMENTS: readonly Announcement[] = [
  { id: "first", text: "The new layout is here.", link: { href: "/en/portfolio", label: "See It" } },
  { id: "second", text: "Maintenance tonight.", link: { href: "https://status.example.com", label: "Status" } },
  { id: "third", text: "A plain one." },
];

const bar = (properties: Partial<Parameters<typeof AnnouncementBar>[0]> = {}) =>
  render(<AnnouncementBar announcements={ANNOUNCEMENTS} label="Announcement" closeLabel="Close" {...properties} />);
const region = () => screen.getByRole("region", { name: "Announcement" });
const close = () => within(region()).getByRole("button", { name: "Close" });

test("drawn on the server as nothing (what this device closed is known only once the page runs)", () => {
  expect(
    renderToString(<AnnouncementBar announcements={ANNOUNCEMENTS} label="Announcement" closeLabel="Close" />),
  ).toBe("");
});

test("once the page runs, the first one: a region filled in the brand color, its words, its link, then its X", () => {
  bar({ className: "mine" });
  expect(region().getAttribute("data-variant")).toBe("filled");
  expect(region().getAttribute("data-color")).toBe("brand");
  expect(region().classList.contains("mine")).toBe(true);
  expect(within(region()).getByText(/The new layout is here\./)).toBeTruthy();
  const link = within(region()).getByRole("link", { name: "See It" });
  expect(link.getAttribute("href")).toBe("/en/portfolio");
  expect(link.getAttribute("target")).toBeNull();
  // Its X: a 32 square transparent icon button, a cross, in the text's color on the fill, its name in a tip.
  expect(close().hasAttribute("data-square")).toBe(true);
  expect(close().getAttribute("data-size")).toBe("32");
  expect(close().getAttribute("data-variant")).toBe("transparent");
  expect(close().getAttribute("data-color")).toBe("inherit");
  expect(close().getAttribute("title")).toBe("Close");
  const { container } = render(<Icon name="close" />);
  expect(close().querySelector("svg")!.innerHTML).toBe(container.querySelector("svg")!.innerHTML);
  // The words, then the X at the end.
  expect(region().querySelector("[data-announcement-bar-row]")!.lastElementChild).toBe(close());
});

test("closing it goes out the way it came, then the next comes; this device remembers each closed", () => {
  bar();
  // Its coming in ending changes nothing.
  fireEvent.animationEnd(region());
  expect(within(region()).getByText(/The new layout is here\./)).toBeTruthy();
  fireEvent.click(close());
  expect(region().hasAttribute("data-leaving")).toBe(true);
  fireEvent.animationEnd(region());
  expect(within(region()).getByText(/Maintenance tonight\./)).toBeTruthy();
  expect(region().hasAttribute("data-leaving")).toBe(false);
  expect(JSON.parse(localStorage.getItem("announcement-closed")!)).toEqual(["first"]);
  // Another site's address opens in a new tab.
  expect(within(region()).getByRole("link", { name: "Status" }).getAttribute("target")).toBe("_blank");
  cleanup();
  // Coming back, the closed one stays closed; the next shows.
  bar();
  expect(within(region()).getByText(/Maintenance tonight\./)).toBeTruthy();
  fireEvent.click(close());
  fireEvent.animationEnd(region());
  expect(within(region()).queryByRole("link")).toBeNull();
  fireEvent.click(close());
  fireEvent.animationEnd(region());
  // Every one closed: nothing at all.
  expect(screen.queryByRole("region")).toBeNull();
  expect(JSON.parse(localStorage.getItem("announcement-closed")!)).toEqual(["first", "second", "third"]);
});

test("its own storage key; an animation inside it ending isn't its own leaving", async () => {
  bar({ storageKey: "notice" });
  fireEvent.click(close());
  fireEvent.animationEnd(close());
  expect(region().hasAttribute("data-leaving")).toBe(true);
  // Under reduced motion no animation ends: it goes anyway.
  await act(() => new Promise((done) => setTimeout(done, 450)));
  expect(JSON.parse(localStorage.getItem("notice")!)).toEqual(["first"]);
  expect(within(region()).getByText(/Maintenance tonight\./)).toBeTruthy();
});

test("none to show: nothing", () => {
  bar({ announcements: [] });
  expect(screen.queryByRole("region")).toBeNull();
});

test("its style: square, its row wrapped like the header's, 32 high, 16 in at its sides, its words from the start", () => {
  const sheet = compiledStyle("announcement-bar");
  expect(sheet).toMatch(
    /\.row \{[^}]*box-sizing: border-box;[^}]*inline-size: 100%;[^}]*max-inline-size: var\(--wrapper-width\);[^}]*margin-inline: auto;/,
  );
  expect(sheet).toMatch(/\.row \{[^}]*min-block-size: var\(--scale-32\);[^}]*padding-inline: var\(--scale-16\);/);
  expect(sheet).toMatch(/\.row \{[^}]*gap: var\(--scale-16\);/);
  // No line of its own: its row lines up with the header's to the pixel.
  expect(sheet).toMatch(/\.bar \{[^}]*border: 0;/);
  expect(sheet).toMatch(/\.bar \{[^}]*padding: 0;/);
  expect(sheet).toMatch(/\.text \{[^}]*flex: 1 1 auto;[^}]*text-align: start;/);
  // It comes and goes with a fade.
  expect(sheet).toMatch(/\.bar \{[^}]*animation: presence-in/);
});
