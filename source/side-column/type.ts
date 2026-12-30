import type { ReactNode } from "react";
import type { IconName } from "@sharadox/icon-web-library/icon/type";

/**
 * How a side column shows on a tablet or a computer: `open` (its whole content, as wide as it was dragged), `folded`
 * (a thin strip: the button that opens it again, and its `folded` content, icons) or `hidden` (none of it: a small
 * button over the page's corner brings it back).
 */
export type SideColumnState = "open" | "folded" | "hidden";

/** The widths a side column's state is remembered for apart: a tablet (768 to 1279 pixels) and a computer (1280 and more). */
export type SideColumnRange = "tablet" | "computer";

/** How a phone (under 768 pixels) reaches the column: a floating button it can drag, or a drag in from the screen's edge. */
export type SideColumnPhone = "floating-button" | "edge";

/** Every word a side column says (each a button's or a region's name), in the page's language. */
export interface SideColumnWords {
  /** Folds it to its strip ("Fold"). */
  fold: string;
  /** Opens it from its strip, or brings it back from hidden ("Open"). */
  open: string;
  /** Hides it ("Hide"). */
  hide: string;
  /** Its border, which drags it wider or narrower ("Resize"): a double-click on it gives it its width back. */
  resize: string;
  /** Closes it on a phone ("Close"). */
  close: string;
}

export interface SideColumnProperties {
  /** The side it stands on: `start` (the left in left-to-right text) or `end`. */
  side: "start" | "end";
  /** Its name (a region, and its drawer's title on a phone): "Portfolio", "On This Page". */
  label: string;
  /** What its top row shows before its buttons (its label by default). */
  title?: ReactNode;
  /** Where this device remembers its width (`<key>-width`) and its state per range (`<key>-state-tablet`…). */
  storageKey: string;
  /** Its width at first, and after a double-click on its border: 256 by default. */
  defaultWidth?: number;
  /** The narrowest it is dragged to (192 by default); dragged well under it, it folds. */
  minimumWidth?: number;
  /** The widest it is dragged to: 480 by default. */
  maximumWidth?: number;
  /** Its state at first on a tablet and on a computer: open on both by default. */
  defaultStates?: Partial<Record<SideColumnRange, SideColumnState>>;
  /** How a phone reaches it (`floating-button` by default). */
  phone?: SideColumnPhone;
  /** The floating button's icon on a phone, and the button bringing it back from hidden (`menu` by default). */
  icon?: IconName;
  words: SideColumnWords;
  /** What its folded strip shows under its open button (icons leading where its items do). */
  folded?: ReactNode;
  /** Its content. */
  children: ReactNode;
  className?: string;
}
