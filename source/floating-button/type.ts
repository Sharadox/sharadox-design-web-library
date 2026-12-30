import type { MouseEvent } from "react";
import type { IconName } from "@sharadox/icon-web-library/icon/type";

/** Where a floating button sits: its distance from the screen's inline start (the left in left-to-right text) and bottom. */
export interface FloatingButtonPlace {
  inline: number;
  block: number;
}

export interface FloatingButtonProperties {
  /** What it does, its accessible name ("Open the Portfolio Menu"). */
  label: string;
  icon: IconName;
  /** Where this device remembers the place it was dragged to. */
  storageKey: string;
  /** A press (not a drag). */
  onClick: (event: MouseEvent<HTMLElement>) => void;
  /** Says it opens a dialog, and whether it is open, to assistive technology. */
  expanded?: boolean;
  className?: string;
}
