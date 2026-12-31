"use client";
import { useRef } from "react";
import { classNames } from "@sharadox/web-library/class-name";
import { FloatingPointer } from "@sharadox/sharadox-design-web-library/floating-pointer";
import { useTopLayer } from "@sharadox/sharadox-design-web-library/top-layer";
import type { TopLayerPlacement } from "@sharadox/sharadox-design-web-library/top-layer-position/type";
import type { FloatingFrameProperties } from "@sharadox/sharadox-design-web-library/floating-frame/type";
import styles from "./index.module.scss";

const CENTERED_BELOW: TopLayerPlacement = { horizontal: "center", vertical: "end" };

/**
 * What a dropdown floats in (a popover's panel, a menu, the bell's panel): one element in the browser's top layer by
 * its button (the element holding it; `useTopLayer`, so on whole device pixels), holding the panel and its pointer
 * (`FloatingPointer`, a triangle aiming at the button, held to the panel's straight edge), so the two are one thing:
 * they come and go as one, growing out of the pointer's tip and shrinking back into it (none under reduced motion),
 * also flipped above or moved to stay 16 from the screen's edges. It keeps the gap from its button the piece around it
 * sets (`--floating-panel-gap`, else `--floating-gap`, else 8) and is never wider or taller than the screen less 16
 * on each side; the panel fills it and scrolls itself. Render it while present (`usePresence`), passing `leaving` and
 * `onAnimationEnd`.
 *
 * @example
 * const { present, leaving, onAnimationEnd } = usePresence(open);
 * return <span className={styles.anchor}>{button}{present && <FloatingFrame leaving={leaving} onAnimationEnd={onAnimationEnd}><Box …>…</Box></FloatingFrame>}</span>;
 */
export function FloatingFrame({
  placement = CENTERED_BELOW,
  pointer = true,
  leaving = false,
  onAnimationEnd,
  className,
  children,
}: FloatingFrameProperties) {
  const frame = useRef<HTMLDivElement>(null);
  useTopLayer(frame, true, { placement });
  return (
    <div
      ref={frame}
      popover="manual"
      data-floating-frame=""
      {...(leaving && { "data-leaving": "" })}
      onAnimationEnd={onAnimationEnd}
      className={classNames(styles.frame, className)}
    >
      {pointer && <FloatingPointer />}
      {children}
    </div>
  );
}
