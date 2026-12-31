"use client";
import { useLayoutEffect, useRef } from "react";
import styles from "./index.module.scss";

/**
 * A floating panel's pointer (a dropdown's, a popover's): a small triangle, 8 tall, in the gap between the panel and
 * the button that opened it, filled with the panel's line color, its tip rounded as the corner style says (none for
 * square corners), on the panel's edge facing the button and aiming at it, held to that edge's straight part, even
 * where the panel was moved to stay 16 from the screen's edges or flipped. It lives in the panel's `FloatingFrame`,
 * right before the panel, which places it (the frame's `data-top-layer-side` and `--floating-pointer-x`/`-y`), so the
 * two come and go as one; every frame it takes the panel's line color (its outline when it has one, else its border),
 * so a style changed while open shows at once. Never heard, never in the way of the pointer.
 *
 * @example
 * <FloatingFrame>{panel}</FloatingFrame> // draws <FloatingPointer /> before the panel
 */
export function FloatingPointer() {
  const element = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    const pointer = element.current!;
    let frame = 0;
    const follow = () => {
      const panel = pointer.nextElementSibling;
      if (panel) {
        const style = getComputedStyle(panel);
        const outlined = (parseFloat(style.outlineWidth) || 0) > 0;
        pointer.style.setProperty("--floating-pointer-color", outlined ? style.outlineColor : style.borderTopColor);
      }
      frame = requestAnimationFrame(follow);
    };
    frame = requestAnimationFrame(follow);
    return () => cancelAnimationFrame(frame);
  }, []);
  return (
    <span ref={element} aria-hidden="true" data-floating-pointer="" className={styles.pointer}>
      <span className={styles.shape} />
    </span>
  );
}
