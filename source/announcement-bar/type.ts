/** One announcement: a notice or a warning for every visitor. */
export interface Announcement {
  /** Tells it apart: closing it is remembered by it, so a new announcement (a new id) shows again. */
  id: string;
  /** What it says. */
  text: string;
  /** Where it leads, after its words (another site's address opens in a new tab). */
  link?: { href: string; label: string };
}

export interface AnnouncementBarProperties {
  /** The announcements, the first shown first: one at a time, the next once it is closed. */
  announcements: readonly Announcement[];
  /** Its region's name ("Announcement"). */
  label: string;
  /** Its X button's name ("Close the Announcement"). */
  closeLabel: string;
  /** Where this device remembers the ones closed (`announcement-closed` by default). */
  storageKey?: string;
  className?: string;
}
