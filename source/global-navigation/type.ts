/** A page the global navigation leads to. */
export interface GlobalNavigationLink {
  label: string;
  href: string;
  /** Marked only on its own page, not its children's (the home page, whose children are every page). */
  exact?: boolean;
}

/** One of the global navigation's items: a page, or a dropdown (`items`) holding pages. */
export interface GlobalNavigationItem {
  label: string;
  href?: string;
  exact?: boolean;
  items?: readonly GlobalNavigationLink[];
}

export interface GlobalNavigationProperties {
  /** Its name for assistive technology ("Main"). */
  label: string;
  items: readonly GlobalNavigationItem[];
  /**
   * `horizontal` (a row of buttons and dropdowns, in a header) or `vertical` (a phone's menu: full-width rows, each
   * dropdown a submenu row with a ">").
   */
  orientation?: "horizontal" | "vertical";
  /** The page shown, which its item marks (the browser's path by default). */
  path?: string;
  /** Vertical, a submenu's back button's name, `{name}` standing for the menu it goes back to ("Back to {name}"). */
  backLabel?: string;
  className?: string;
}
