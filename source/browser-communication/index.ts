"use client";
import { useRememberedValue } from "@sharadox/sharadox-design-web-library/remembered-value";
import type {
  BrowserCommunicationMemory,
  BrowserCommunications,
} from "@sharadox/sharadox-design-web-library/browser-communication/type";
import type { Communication } from "@sharadox/sharadox-design-web-library/communication-menu/type";

const EMPTY: BrowserCommunicationMemory = { read: [], deleted: [] };

const isIds = (value: unknown): value is string[] =>
  Array.isArray(value) && value.every((each) => typeof each === "string");
const isMemory = (value: unknown): value is BrowserCommunicationMemory =>
  typeof value === "object" &&
  value !== null &&
  isIds((value as BrowserCommunicationMemory).read) &&
  isIds((value as BrowserCommunicationMemory).deleted);

/**
 * The communications a visitor signed out sees (the site's own messages to everyone), with what they did to them kept
 * in this browser alone (`storageKey`, in local storage: the ids read and the ids deleted): every one unread at first,
 * a new one unread when it comes. It gives a `CommunicationMenu` its communications and actions.
 *
 * @example
 * const kept = useBrowserCommunications("communication", SYSTEM_COMMUNICATIONS);
 * <CommunicationMenu communications={kept.communications} onReadChange={kept.setRead} onDelete={kept.remove}
 *   onReadAll={kept.readAll} onUnreadAll={kept.unreadAll} onDeleteAll={kept.removeAll} words={words} />
 */
export function useBrowserCommunications(storageKey: string, given: readonly Communication[]): BrowserCommunications {
  const memory = useRememberedValue(storageKey, EMPTY, isMemory);
  const { read, deleted } = memory.value;
  const ids = given.map((each) => each.id);
  const without = (list: string[], id: string) => list.filter((each) => each !== id);
  return {
    communications: given
      .filter((each) => !deleted.includes(each.id))
      .map((each) => ({ ...each, read: read.includes(each.id) })),
    setRead: (id, now) => memory.set({ read: [...without(read, id), ...(now ? [id] : [])], deleted }),
    remove: (id) => memory.set({ read, deleted: [...without(deleted, id), id] }),
    readAll: () => memory.set({ read: ids, deleted }),
    unreadAll: () => memory.set({ read: [], deleted }),
    removeAll: () => memory.set({ read, deleted: [...new Set([...deleted, ...ids])] }),
  };
}
