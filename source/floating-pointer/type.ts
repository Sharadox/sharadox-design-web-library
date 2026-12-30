import type { RefObject } from "react";

export interface FloatingPointerProperties {
  /** The floating panel it points from (in the top layer); its button is the element holding both. */
  panel: RefObject<HTMLElement | null>;
  /** Whether the panel is leaving: the pointer goes the same way. */
  leaving?: boolean;
}
