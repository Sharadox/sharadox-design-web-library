import type { SideColumnProperties, SideColumnWords } from "@sharadox/sharadox-design-web-library/side-column/type";
import type { SubmenuNavigationItem } from "@sharadox/sharadox-design-web-library/submenu-navigation/type";

/**
 * One row of a local navigation: a page (`href`; another site's address opens in a new tab), or a submenu (`items`)
 * that replaces the navigation with its own rows while it is open (`SubmenuNavigationItem`).
 */
export type LocalNavigationItem = SubmenuNavigationItem;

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
