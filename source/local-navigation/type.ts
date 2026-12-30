import type { IconName } from "@sharadox/icon-web-library/icon/type";
import type { SideColumnProperties, SideColumnWords } from "@sharadox/sharadox-design-web-library/side-column/type";

/**
 * One row of a local navigation: a page (`href`; another site's address opens in a new tab), or a submenu (`items`)
 * that replaces the navigation with its own rows while it is open.
 */
export interface LocalNavigationItem {
  label: string;
  href?: string;
  /** Its icon, before its words, and alone in the folded strip (its first letter there without one). */
  icon?: IconName;
  /** A submenu's rows: the row then ends with a ">" and opens them. */
  items?: readonly LocalNavigationItem[];
}

/** Every word a local navigation says: its column's, and its back button's. */
export interface LocalNavigationWords extends SideColumnWords {
  /** The back button's name, `{name}` standing for the menu it goes back to ("Back to {name}"). */
  back: string;
}

export interface LocalNavigationProperties extends Pick<
  SideColumnProperties,
  "defaultWidth" | "minimumWidth" | "maximumWidth" | "defaultStates" | "className"
> {
  /** Its name: the area it moves around ("Portfolio"), the first menu's title. */
  label: string;
  items: readonly LocalNavigationItem[];
  words: LocalNavigationWords;
  /** Where this device remembers its width, state and floating button's place (`local-navigation` by default). */
  storageKey?: string;
  /** The page shown, which its row marks (the browser's path by default, without a trailing slash). */
  path?: string;
}
