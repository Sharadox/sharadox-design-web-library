"use client";
import { useLayoutEffect, useRef } from "react";
import { floatingPointerPlace } from "@sharadox/sharadox-design-web-library/floating-pointer-place";
import type { FloatingPointerProperties } from "@sharadox/sharadox-design-web-library/floating-pointer/type";
import styles from "./index.module.scss";

/**
 * A floating panel's pointer (a dropdown's, a popover's): a small triangle, 8 tall, in the gap between the panel and
 * the button that opened it, filled with the panel's line color, its tip rounded as the corner style says (none for
 * square corners), on the panel's edge facing the button and always aiming at it, even where the panel was moved to
 * stay 16 from the screen's edges, flipped or set beside it (`floatingPointerPlace`). It is in the top layer by its
 * panel (the element holding the panel holds it too, right before it, its box the button's), follows the panel on
 * every frame while shown (so it moves with its coming animation, a scroll, a resize, a flip), and comes and goes with
 * it, fading. Never heard, never in the way of the pointer.
 *
 * @example
 * <span className={styles.anchor}>{button}{present && <><FloatingPointer panel={panel} leaving={leaving} /><div ref={panel} popover="manual">…</div></>}</span>
 */
export function FloatingPointer({ panel, leaving = false }: FloatingPointerProperties) {
  const element = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    const pointer = element.current!;
    pointer.showPopover?.();
    let frame = 0;
    const follow = () => {
      const box = panel.current;
      if (box) {
        const style = getComputedStyle(box);
        // Its line is an outline (a box's) or its border: the pointer takes its color, and sits outside an outline
        // drawn beyond the panel's edge (an outline's width is 0 when it has none).
        const outlineWidth = parseFloat(style.outlineWidth) || 0;
        const beyond = outlineWidth > 0 ? Math.max(0, (parseFloat(style.outlineOffset) || 0) + outlineWidth) : 0;
        const place = floatingPointerPlace(
          pointer.parentElement!.getBoundingClientRect(),
          box.getBoundingClientRect(),
          { radius: parseFloat(style.borderTopLeftRadius) || 0, overlap: -beyond },
        );
        pointer.setAttribute("data-side", place?.side ?? "none");
        if (place) {
          pointer.style.left = `${place.x - 8}px`;
          pointer.style.top = `${place.y - 4}px`;
        }
        pointer.style.setProperty(
          "--floating-pointer-color",
          outlineWidth > 0 ? style.outlineColor : style.borderTopColor,
        );
        pointer.style.setProperty("--floating-pointer-corner", style.getPropertyValue("--corner-radius").trim());
      }
      frame = requestAnimationFrame(follow);
    };
    frame = requestAnimationFrame(follow);
    return () => {
      cancelAnimationFrame(frame);
      // Already out of the page, it is out of the top layer too: hiding it then does nothing.
      pointer.hidePopover?.();
    };
  }, [panel]);
  return (
    <span
      ref={element}
      aria-hidden="true"
      popover="manual"
      data-floating-pointer=""
      data-side="none"
      {...(leaving && { "data-leaving": "" })}
      className={styles.pointer}
    >
      <span className={styles.shape} />
    </span>
  );
}
