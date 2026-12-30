"use client";
import { useCallback, useEffect, useState } from "react";
import type { RememberedValue } from "@sharadox/sharadox-design-web-library/remembered-value/type";

/** What is stored under a key, read as JSON: nothing when it isn't there, can't be read or isn't JSON. */
function read(key: string): { value: unknown } | undefined {
  try {
    const text = localStorage.getItem(key);
    return text === null ? undefined : { value: JSON.parse(text) };
  } catch {
    return undefined;
  }
}

/** Writes (or with `undefined`, removes) what is stored under a key; a browser refusing its storage keeps nothing. */
function write(key: string, value: unknown): void {
  try {
    if (value === undefined) localStorage.removeItem(key);
    else localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage refused (private browsing, full): the value still changes for this page.
  }
}

/** Takes any JSON value. */
const anyValue = () => true;

/**
 * A visitor's choice this device remembers (a column's width, whether it is folded, where a floating button was
 * dragged): kept in the browser's local storage under `key`, as JSON. It is `fallback` on the server and at the first
 * paint, so both draw the same, then the remembered value once the page runs, when `accept` takes it (any JSON value
 * without `accept`). `set` changes and remembers it, `forget` goes back to the fallback; another tab changing it
 * changes it here too. A browser refusing its storage still changes the value, for the page.
 *
 * @example
 * const width = useRememberedValue("local-navigation-width", 256, (value): value is number => typeof value === "number");
 * width.set(320);
 */
export function useRememberedValue<Value>(
  key: string,
  fallback: Value,
  accept: (value: unknown) => value is Value = anyValue as unknown as (value: unknown) => value is Value,
): RememberedValue<Value> {
  const [state, setState] = useState<{ value: Value; remembered: boolean }>({ value: fallback, remembered: false });
  useEffect(() => {
    const load = () => {
      const stored = read(key);
      setState(
        stored !== undefined && accept(stored.value)
          ? { value: stored.value, remembered: true }
          : { value: fallback, remembered: false },
      );
    };
    load();
    const changed = (event: StorageEvent) => {
      if (event.key === null || event.key === key) load();
    };
    addEventListener("storage", changed);
    return () => removeEventListener("storage", changed);
    // The fallback and the check are read when the key changes or another tab writes: new ones alone change nothing.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  const set = useCallback(
    (value: Value) => {
      write(key, value);
      setState({ value, remembered: true });
    },
    [key],
  );
  const forget = useCallback(() => {
    write(key, undefined);
    setState({ value: fallback, remembered: false });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  return { ...state, set, forget };
}
