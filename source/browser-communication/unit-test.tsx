import { act, cleanup, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, expect, test } from "vitest";
import { useBrowserCommunications } from "@sharadox/sharadox-design-web-library/browser-communication";

beforeEach(() => localStorage.clear());
afterEach(cleanup);

const SYSTEM = [
  { id: "layout", title: "New Layout" },
  { id: "privacy", title: "Privacy" },
];

const stored = () => JSON.parse(localStorage.getItem("communication")!);

test("every one unread at first; reading, unreading and deleting are kept in this browser", () => {
  const { result } = renderHook(() => useBrowserCommunications("communication", SYSTEM));
  expect(result.current.communications.map((each) => each.read)).toEqual([false, false]);
  act(() => result.current.setRead("layout", true));
  expect(result.current.communications[0]!.read).toBe(true);
  expect(stored()).toEqual({ read: ["layout"], deleted: [] });
  act(() => result.current.setRead("layout", true));
  expect(stored().read).toEqual(["layout"]);
  act(() => result.current.setRead("layout", false));
  expect(result.current.communications[0]!.read).toBe(false);
  act(() => result.current.remove("privacy"));
  expect(result.current.communications.map((each) => each.id)).toEqual(["layout"]);
});

test("all read, all unread, all deleted", () => {
  const { result } = renderHook(() => useBrowserCommunications("communication", SYSTEM));
  act(() => result.current.readAll());
  expect(result.current.communications.every((each) => each.read)).toBe(true);
  act(() => result.current.unreadAll());
  expect(result.current.communications.some((each) => each.read)).toBe(false);
  act(() => result.current.removeAll());
  expect(result.current.communications).toEqual([]);
  expect(stored().deleted).toEqual(["layout", "privacy"]);
});

test("what this browser remembers shows once the page runs; something that isn't its memory is forgotten", () => {
  localStorage.setItem("communication", JSON.stringify({ read: ["privacy"], deleted: ["layout"] }));
  const { result } = renderHook(() => useBrowserCommunications("communication", SYSTEM));
  expect(result.current.communications).toEqual([{ id: "privacy", title: "Privacy", read: true }]);
  localStorage.setItem("communication", JSON.stringify({ read: "privacy" }));
  expect(
    renderHook(() => useBrowserCommunications("communication", SYSTEM)).result.current.communications,
  ).toHaveLength(2);
});
