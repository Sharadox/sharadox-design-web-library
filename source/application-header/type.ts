import type { ReactNode } from "react";

export interface ApplicationHeaderProperties {
  /** Over its main row, inside it (hiding and showing with it): an announcement (`AnnouncementBar`). */
  announcement?: ReactNode;
  /** At its start: the owner's logotype (or icon, or a product's logotype), leading home. */
  start: ReactNode;
  /** In its middle, after the start: the global navigation; not on a phone (under 768 pixels), where `menu` holds it. */
  navigation?: ReactNode;
  /** At its end: its icon buttons (settings, communications, account), on every screen. */
  end?: ReactNode;
  /** A phone's menu, under the header, opened by a menu button after the end's buttons (the vertical global navigation). */
  menu?: ReactNode;
  /** The menu button's names, closed and open ("Open the Menu", "Close the Menu"). */
  menuLabel?: string;
  closeLabel?: string;
  /** Whether it hides as the page scrolls down (and shows scrolling up): on by default; a visitor's setting turns it off. */
  hideOnScroll?: boolean;
  className?: string;
}
