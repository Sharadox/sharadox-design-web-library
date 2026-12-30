import { act, cleanup, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { useRememberedValue } from "@sharadox/sharadox-design-web-library/remembered-value";

beforeEach(() => localStorage.clear());
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

const isNumber = (value: unknown): value is number => typeof value === "number";

test("the fallback at first, then the value this device remembers, once the page runs", () => {
  localStorage.setItem("width", "320");
  const { result } = renderHook(() => useRememberedValue("width", 256, isNumber));
  expect(result.current.value).toBe(320);
  expect(result.current.remembered).toBe(true);
});

test("nothing remembered: the fallback, not remembered", () => {
  const { result } = renderHook(() => useRememberedValue("width", 256, isNumber));
  expect(result.current.value).toBe(256);
  expect(result.current.remembered).toBe(false);
});

test("a value it doesn't accept, or one that isn't JSON, is the fallback", () => {
  localStorage.setItem("width", '"wide"');
  expect(renderHook(() => useRememberedValue("width", 256, isNumber)).result.current.value).toBe(256);
  localStorage.setItem("width", "{");
  expect(renderHook(() => useRememberedValue("width", 256, isNumber)).result.current.value).toBe(256);
});

test("without a check, any JSON value is taken", () => {
  localStorage.setItem("place", '{"x":1}');
  expect(renderHook(() => useRememberedValue("place", { x: 0 })).result.current.value).toEqual({ x: 1 });
});

test("set changes it and remembers it; forget goes back to the fallback and forgets it", () => {
  const { result } = renderHook(() => useRememberedValue("width", 256, isNumber));
  act(() => result.current.set(300));
  expect(result.current.value).toBe(300);
  expect(result.current.remembered).toBe(true);
  expect(localStorage.getItem("width")).toBe("300");
  act(() => result.current.forget());
  expect(result.current.value).toBe(256);
  expect(result.current.remembered).toBe(false);
  expect(localStorage.getItem("width")).toBeNull();
});

test("a browser refusing its storage still changes the value, for this page", () => {
  vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
    throw new Error("refused");
  });
  vi.spyOn(Storage.prototype, "removeItem").mockImplementation(() => {
    throw new Error("refused");
  });
  vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
    throw new Error("refused");
  });
  const { result } = renderHook(() => useRememberedValue("width", 256, isNumber));
  act(() => result.current.set(300));
  expect(result.current.value).toBe(300);
  act(() => result.current.forget());
  expect(result.current.value).toBe(256);
});

test("another tab changing it changes it here; another key or a cleared storage too", () => {
  const { result } = renderHook(() => useRememberedValue("width", 256, isNumber));
  act(() => {
    localStorage.setItem("width", "400");
    dispatchEvent(new StorageEvent("storage", { key: "width", newValue: "400" }));
  });
  expect(result.current.value).toBe(400);
  act(() => {
    dispatchEvent(new StorageEvent("storage", { key: "other", newValue: "1" }));
  });
  expect(result.current.value).toBe(400);
  act(() => {
    localStorage.clear();
    dispatchEvent(new StorageEvent("storage", { key: null }));
  });
  expect(result.current.value).toBe(256);
});

test("a new key reads that key's value", () => {
  localStorage.setItem("a", "1");
  localStorage.setItem("b", "2");
  const { result, rerender } = renderHook(({ key }) => useRememberedValue(key, 0, isNumber), {
    initialProps: { key: "a" },
  });
  expect(result.current.value).toBe(1);
  rerender({ key: "b" });
  expect(result.current.value).toBe(2);
});

test("another use of the same key on the page changes with it; another key's doesn't", () => {
  const first = renderHook(() => useRememberedValue("hide", true));
  const second = renderHook(() => useRememberedValue("hide", true));
  const other = renderHook(() => useRememberedValue("other", true));
  act(() => first.result.current.set(false));
  expect(second.result.current.value).toBe(false);
  expect(other.result.current.value).toBe(true);
  act(() => second.result.current.forget());
  expect(first.result.current.value).toBe(true);
  expect(first.result.current.remembered).toBe(false);
});
