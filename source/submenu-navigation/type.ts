import type { ReactNode } from "react";
import type { IconName } from "@sharadox/icon-web-library/icon/type";

/**
 * One row of a navigation with submenus: a page (`href`; another site's address opens in a new tab), or a submenu
 * (`items`) that replaces the rows with its own while it is open.
 */
export interface SubmenuNavigationItem {
  label: string;
  href?: string;
  /** Its icon, before its words, and alone in a folded strip (its first letter there without one). */
  icon?: IconName;
  /** A submenu's rows: the row then ends with a ">" and opens them. */
  items?: readonly SubmenuNavigationItem[];
}

export interface SubmenuNavigationOptions<Item extends SubmenuNavigationItem = SubmenuNavigationItem> {
  /** The first menu's name (the area it moves around: "Portfolio"; "Main"), which its back button names. */
  label: string;
  items: readonly Item[];
  /** The back button's name, `{name}` standing for the menu it goes back to ("Back to {name}"). */
  back: string;
  /** The page shown, without a trailing slash. */
  path: string;
  /** Whether a page's row is the page shown: its address is the path, by default. */
  isCurrent?: (item: Item, path: string) => boolean;
}

export interface SubmenuNavigation {
  /** The open menu's name: the first menu's label, or the open submenu's. */
  title: string;
  /**
   * In a submenu, the way back: an icon button (an arrow toward the start) named for the menu it goes back to, to draw
   * before `title`; none on the first menu.
   */
  back?: ReactNode;
  /** Its rows (folded, the back button first), as words or (`folded`) icons alone, each named and in a tip. */
  draw: (folded: boolean) => ReactNode;
}
