import type { Communication } from "@sharadox/sharadox-design-web-library/communication-menu/type";

/** What this browser keeps of the communications: the ids read, and the ids deleted. */
export interface BrowserCommunicationMemory {
  read: string[];
  deleted: string[];
}

/** The communications as this browser keeps them, and the actions a `CommunicationMenu` takes. */
export interface BrowserCommunications {
  /** The ones not deleted, each read or not. */
  communications: Communication[];
  setRead: (id: string, read: boolean) => void;
  remove: (id: string) => void;
  readAll: () => void;
  unreadAll: () => void;
  removeAll: () => void;
}
