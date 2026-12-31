import type { AnimationEvent, ReactNode } from "react";
import type { TopLayerPlacement } from "@sharadox/sharadox-design-web-library/top-layer-position/type";

export interface FloatingFrameProperties {
  /** Where it sits by its button (the element holding it): below and centered on it by default. */
  placement?: TopLayerPlacement;
  /** Whether a pointer aims from it at its button (`FloatingPointer`): yes by default. */
  pointer?: boolean;
  /** Whether it is leaving (`usePresence`): it goes the way it came. */
  leaving?: boolean;
  /** Called as an animation ends (`usePresence`'s, which takes its own and lets the panel go). */
  onAnimationEnd?: (event: AnimationEvent<Element>) => void;
  /** A class of the caller's, beside its own. */
  className?: string;
  /** The panel. */
  children: ReactNode;
}
