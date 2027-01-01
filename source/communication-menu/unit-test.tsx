import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { Icon } from "@sharadox/icon-web-library/icon";
import { CommunicationMenu } from "@sharadox/sharadox-design-web-library/communication-menu";
import type { Communication } from "@sharadox/sharadox-design-web-library/communication-menu/type";
import { compiledStyle } from "@sharadox/sharadox-design-web-library/test-fixture/compiled-style";

const WORDS = {
  label: "Communications",
  empty: "Nothing new.",
  unread: "{count} unread",
  markRead: "Mark as Read",
  markUnread: "Mark as Unread",
  delete: "Delete",
  more: "More",
  markAllRead: "Mark All as Read",
  markAllUnread: "Mark All as Unread",
  deleteAll: "Delete All",
  confirmTitle: "Delete All Communications?",
  confirmText: "They can't be brought back.",
  confirm: "Delete All",
  cancel: "Cancel",
};

const NOW = Date.UTC(2026, 11, 30, 12);
const COMMUNICATIONS: Communication[] = [
  { id: "a", title: "New Layout", text: "Look around.", href: "/en", time: NOW - 5 * 60_000 },
  { id: "b", title: "Privacy", read: true },
];

beforeEach(() => {
  vi.spyOn(Date, "now").mockReturnValue(NOW);
  HTMLDialogElement.prototype.showModal ??= function (this: HTMLDialogElement) {
    this.setAttribute("open", "");
  };
  HTMLDialogElement.prototype.close ??= function (this: HTMLDialogElement) {
    this.removeAttribute("open");
  };
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

function draw(communications = COMMUNICATIONS) {
  const actions = {
    onReadChange: vi.fn(),
    onDelete: vi.fn(),
    onReadAll: vi.fn(),
    onUnreadAll: vi.fn(),
    onDeleteAll: vi.fn(),
  };
  render(<CommunicationMenu communications={communications} words={WORDS} className="mine" {...actions} />);
  return actions;
}

const compiledStyleOf = () => compiledStyle("communication-menu");
const bell = () => screen.getByRole("button", { name: /^Communications/ });
const panel = () => screen.getByRole("dialog", { name: "Communications" });

test("an outlined 32 square bell, its unread count at its bottom end in its name and its indicator", () => {
  draw();
  expect(bell().getAttribute("aria-label")).toBe("Communications, 1 unread");
  expect(bell().getAttribute("data-variant")).toBe("outlined");
  expect(bell().getAttribute("data-size")).toBe("32");
  expect(bell().hasAttribute("data-square")).toBe(true);
  expect(bell().querySelector("[data-indicator]")?.textContent).toBe("1");
  expect(bell().closest(".mine")).not.toBeNull();
});

test("nothing unread: no count", () => {
  draw([{ id: "b", title: "Privacy", read: true }]);
  expect(bell().getAttribute("aria-label")).toBe("Communications");
  expect(bell().querySelector("[data-indicator]")?.textContent ?? "").toBe("");
});

/** Whether an element's first drawing is an icon's. */
function shows(element: HTMLElement, name: Parameters<typeof Icon>[0]["name"]) {
  const drawn = render(<Icon name={name} />);
  const same = element.querySelector("svg")!.innerHTML === drawn.container.querySelector("svg")!.innerHTML;
  drawn.unmount();
  return same;
}

test("its panel lists them, each a full-width transparent button (a link where it refers to something), with how long ago, the unread one marked", () => {
  draw();
  fireEvent.click(bell());
  const items = within(panel()).getAllByRole("listitem");
  expect(items).toHaveLength(2);
  expect(items[0]!.hasAttribute("data-unread")).toBe(true);
  const link = within(items[0]!).getByRole("link", { name: /New Layout/ });
  expect(link.getAttribute("href")).toBe("/en");
  // The button's box fills the row: its control and, in its suffix, its own buttons.
  const box = items[0]!.firstElementChild as HTMLElement;
  expect(box.getAttribute("data-variant")).toBe("transparent");
  expect(box.contains(link)).toBe(true);
  expect(box.querySelector(":scope > [data-section='suffix'] [aria-label='Mark as Read']")).not.toBeNull();
  expect(box.className).toMatch(/communication/);
  expect(within(items[0]!).getByText("Look around.")).toBeTruthy();
  expect(within(items[0]!).getByText("5 minutes ago")).toBeTruthy();
  // One that refers to nothing is a button of its own.
  expect(within(items[1]!).queryByRole("link")).toBeNull();
  expect(within(items[1]!).getByRole("button", { name: /Privacy/ })).toBeTruthy();
  expect(compiledStyleOf()).toMatch(/\.communication \{[^}]*inline-size: 100%;/);
});

test("pressing one marks it read (one leading somewhere closes the panel); an already read one stays as it is", () => {
  const actions = draw([
    { id: "a", title: "New Layout", href: "/en" },
    { id: "c", title: "Old", href: "/en/old", read: true },
    { id: "d", title: "Note" },
  ]);
  fireEvent.click(bell());
  fireEvent.click(within(panel()).getByRole("link", { name: /Old/ }));
  expect(actions.onReadChange).not.toHaveBeenCalled();
  fireEvent.click(bell());
  fireEvent.click(within(panel()).getByRole("button", { name: /Note/ }));
  expect(actions.onReadChange).toHaveBeenLastCalledWith("d", true);
  expect(bell().getAttribute("aria-expanded")).toBe("true");
  fireEvent.click(within(panel()).getByRole("link", { name: /New Layout/ }));
  expect(actions.onReadChange).toHaveBeenLastCalledWith("a", true);
  expect(bell().getAttribute("aria-expanded")).toBe("false");
});

test("each has its own icon buttons in its suffix: read (an open envelope) or unread (a closed one), and delete; none presses the communication", () => {
  const actions = draw();
  fireEvent.click(bell());
  const [unread, read] = within(panel()).getAllByRole("listitem");
  const markRead = within(unread!).getByRole("button", { name: "Mark as Read" });
  expect(shows(markRead, "email-open")).toBe(true);
  fireEvent.click(markRead);
  expect(actions.onReadChange).toHaveBeenLastCalledWith("a", true);
  // The panel stays open: the communication itself wasn't pressed.
  expect(bell().getAttribute("aria-expanded")).toBe("true");
  const markUnread = within(read!).getByRole("button", { name: "Mark as Unread" });
  expect(shows(markUnread, "email")).toBe(true);
  fireEvent.click(markUnread);
  expect(actions.onReadChange).toHaveBeenLastCalledWith("b", false);
  expect(actions.onReadChange).toHaveBeenCalledTimes(2);
  const remove = within(read!).getByRole("button", { name: "Delete" });
  expect(remove.hasAttribute("data-square")).toBe(true);
  fireEvent.click(remove);
  expect(actions.onDelete).toHaveBeenCalledWith("b");
  expect(actions.onReadChange).toHaveBeenCalledTimes(2);
});

test("its box is every dropdown's: 8 of padding, 8 between its parts", () => {
  draw();
  fireEvent.click(bell());
  expect([panel().getAttribute("data-padding"), panel().getAttribute("data-gap")]).toEqual(["8", "8"]);
});

test("More: Mark All as Read, Mark All as Unread", () => {
  const actions = draw();
  fireEvent.click(bell());
  fireEvent.click(within(panel()).getByRole("button", { name: "More" }));
  fireEvent.click(screen.getByRole("menuitem", { name: "Mark All as Read" }));
  expect(actions.onReadAll).toHaveBeenCalled();
  fireEvent.click(within(panel()).getByRole("button", { name: "More" }));
  fireEvent.click(screen.getByRole("menuitem", { name: "Mark All as Unread" }));
  expect(actions.onUnreadAll).toHaveBeenCalled();
});

test("Delete All asks first: Cancel keeps them, the confirmation deletes them", () => {
  const actions = draw();
  fireEvent.click(bell());
  fireEvent.click(within(panel()).getByRole("button", { name: "More" }));
  fireEvent.click(screen.getByRole("menuitem", { name: "Delete All" }));
  const dialog = screen.getByRole("dialog", { name: "Delete All Communications?" });
  expect(within(dialog).getByText("They can't be brought back.")).toBeTruthy();
  fireEvent.click(within(dialog).getAllByRole("button", { name: "Cancel" }).at(-1)!);
  expect(actions.onDeleteAll).not.toHaveBeenCalled();
  // Its own close button cancels too.
  act(() => {
    fireEvent.click(bell());
  });
  fireEvent.click(within(panel()).getByRole("button", { name: "More" }));
  fireEvent.click(screen.getByRole("menuitem", { name: "Delete All" }));
  fireEvent.click(
    within(screen.getByRole("dialog", { name: "Delete All Communications?" })).getAllByRole("button", {
      name: "Cancel",
    })[0]!,
  );
  expect(actions.onDeleteAll).not.toHaveBeenCalled();
  act(() => {
    fireEvent.click(bell());
  });
  fireEvent.click(within(panel()).getByRole("button", { name: "More" }));
  fireEvent.click(screen.getByRole("menuitem", { name: "Delete All" }));
  fireEvent.click(
    within(screen.getByRole("dialog", { name: "Delete All Communications?" })).getByRole("button", {
      name: "Delete All",
    }),
  );
  expect(actions.onDeleteAll).toHaveBeenCalled();
});

test("none: the panel says so, and has no More", () => {
  draw([]);
  fireEvent.click(bell());
  expect(within(panel()).getByText("Nothing new.")).toBeTruthy();
  expect(within(panel()).queryByRole("button", { name: "More" })).toBeNull();
});

test("its times in the given locale", () => {
  render(
    <CommunicationMenu
      communications={[{ id: "a", title: "Novo", time: NOW - 60 * 60_000 }]}
      words={WORDS}
      locale="pt"
      onReadChange={() => {}}
      onDelete={() => {}}
      onReadAll={() => {}}
      onUnreadAll={() => {}}
      onDeleteAll={() => {}}
    />,
  );
  fireEvent.click(bell());
  expect(within(panel()).getByText("há 1 hora")).toBeTruthy();
});

test("its More (three dots) opens the same dropdown as every other: outlined in its frame, with its pointer", () => {
  draw();
  fireEvent.click(screen.getByRole("button", { name: /^Communications/ }));
  fireEvent.click(screen.getByRole("button", { name: "More" }));
  const menu = screen.getByRole("menu");
  expect(menu.getAttribute("data-variant")).toBe("outlined");
  expect(menu.getAttribute("data-background-color")).toBe("background");
  expect(menu.parentElement!.hasAttribute("data-floating-frame")).toBe(true);
  expect(menu.parentElement!.querySelector(":scope > [data-floating-pointer]")).not.toBeNull();
  // Placed as every dropdown is: below its button, centered on it (kept 16 from the screen's edges), its pointer on it.
  expect(
    screen.getByRole("button", { name: "More" }).closest("[data-horizontal]")!.getAttribute("data-horizontal"),
  ).toBe("center");
});
