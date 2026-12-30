/** One communication: a message to the visitor, leading to what it refers to. */
export interface Communication {
  /** Tells it apart (what the actions get). */
  id: string;
  title: string;
  text?: string;
  /** What it refers to: pressing it goes there (and marks it read). */
  href?: string;
  /** When it came: a date, or milliseconds since the epoch. */
  time?: Date | number;
  read?: boolean;
}

/** Every word the menu says, in the page's language. */
export interface CommunicationMenuWords {
  /** Its button's and its panel's name ("Communications"). */
  label: string;
  /** What the panel says without any ("Nothing new."). */
  empty: string;
  /** How many are unread, `{count}` standing for the number ("{count} unread"), after its button's name. */
  unread: string;
  markRead: string;
  markUnread: string;
  delete: string;
  /** The button opening the actions on all of them ("More"). */
  more: string;
  markAllRead: string;
  markAllUnread: string;
  deleteAll: string;
  /** The question before deleting all of them: its title, its text and its two answers. */
  confirmTitle: string;
  confirmText: string;
  confirm: string;
  cancel: string;
}

export interface CommunicationMenuProperties {
  /** The communications, newest first. */
  communications: readonly Communication[];
  words: CommunicationMenuWords;
  /** The locale the times are written in (`en` by default). */
  locale?: string;
  /** Marks one read (`true`) or unread. */
  onReadChange: (id: string, read: boolean) => void;
  onDelete: (id: string) => void;
  onReadAll: () => void;
  onUnreadAll: () => void;
  onDeleteAll: () => void;
  className?: string;
}
