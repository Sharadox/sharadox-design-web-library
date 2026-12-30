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

/** The event telling the page's other uses of a key that it changed (another tab's change comes as a storage event). */
const CHANGE_EVENT = "remembered-value-change";

/** What a change event carries: the key and its new state. */
interface Change {
  key: string;
  value: unknown;
  remembered: boolean;
}

/** Tells the page's other uses of a key its new state. */
const announce = (change: Change) => dispatchEvent(new CustomEvent<Change>(CHANGE_EVENT, { detail: change }));

/** Takes any JSON value. */
const anyValue = () => true;

/**
 * A visitor's choice this device remembers (a column's width, whether it is folded, where a floating button was
 * dragged): kept in the browser's local storage under `key`, as JSON. It is `fallback` on the server and at the first
 * paint, so both draw the same, then the remembered value once the page runs, when `accept` takes it (any JSON value
 * without `accept`). `set` changes and remembers it, `forget` goes back to the fallback; another use of the same key
 * on the page, or another tab, changing it changes it here too. A browser refusing its storage still changes the value, for the page.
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
    // Another use of the key on this page set or forgot it.
    const told = (event: Event) => {
      const change = (event as CustomEvent<Change>).detail;
      if (change.key === key) setState({ value: change.value as Value, remembered: change.remembered });
    };
    addEventListener("storage", changed);
    addEventListener(CHANGE_EVENT, told);
    return () => {
      removeEventListener("storage", changed);
      removeEventListener(CHANGE_EVENT, told);
    };
    // The fallback and the check are read when the key changes or another tab writes: new ones alone change nothing.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  const set = useCallback(
    (value: Value) => {
      write(key, value);
      announce({ key, value, remembered: true });
    },
    [key],
  );
  const forget = useCallback(() => {
    write(key, undefined);
    announce({ key, value: fallback, remembered: false });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  return { ...state, set, forget };
}
