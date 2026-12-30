"use client";
import { useEffect, useRef, type MouseEvent, type PointerEvent } from "react";
import { classNames } from "@sharadox/web-library/class-name";
import { Button } from "@sharadox/sharadox-design-web-library/button";
import { useRememberedValue } from "@sharadox/sharadox-design-web-library/remembered-value";
import type {
  FloatingButtonPlace,
  FloatingButtonProperties,
} from "@sharadox/sharadox-design-web-library/floating-button/type";
import styles from "./index.module.scss";

/** Its room from the screen's edges, and its size. */
const MARGIN = 16;
const SIZE = 32;
/** How far a press may move and still be a press, not a drag. */
const DRAG_THRESHOLD = 4;

/** The bottom start corner, 16 from both edges. */
const CORNER: FloatingButtonPlace = { inline: MARGIN, block: MARGIN };

const isPlace = (value: unknown): value is FloatingButtonPlace =>
  typeof value === "object" &&
  value !== null &&
  typeof (value as FloatingButtonPlace).inline === "number" &&
  typeof (value as FloatingButtonPlace).block === "number";

/**
 * A place held 16 inside a screen `width` by `height` (the corner when the screen is too small for the button).
 *
 * @example
 * placeWithin({ inline: 5000, block: 40 }, 400, 800); // { inline: 352, block: 40 }
 */
export function placeWithin(place: FloatingButtonPlace, width: number, height: number): FloatingButtonPlace {
  const hold = (value: number, most: number) => Math.max(MARGIN, Math.min(value, Math.max(MARGIN, most)));
  return { inline: hold(place.inline, width - MARGIN - SIZE), block: hold(place.block, height - MARGIN - SIZE) };
}

/**
 * A floating 32 square icon button, outlined, over the page in its bottom start corner (16 from the edges; the bottom
 * right in right-to-left text), that a finger or the mouse drags anywhere else on the screen when it is in the way:
 * this device remembers where (`storageKey`, `useRememberedValue`), held 16 inside the screen as it changes size. A
 * press (moving less than 4 pixels) runs `onClick`; a drag runs nothing. It says it opens a dialog (`expanded`).
 *
 * @example
 * <FloatingButton label="Open the Portfolio Menu" icon="menu" storageKey="local-navigation-place" onClick={open} />
 */
export function FloatingButton({ label, icon, storageKey, onClick, expanded, className }: FloatingButtonProperties) {
  const remembered = useRememberedValue(storageKey, CORNER, isPlace);
  const shown = useRef(remembered.value);
  const drag = useRef<{ x: number; y: number; from: FloatingButtonPlace; moved: boolean; rightToLeft: boolean }>(
    undefined,
  );
  const dragged = useRef(false);
  const element = useRef<HTMLSpanElement>(null);
  const draw = (place: FloatingButtonPlace) => {
    shown.current = place;
    element.current!.style.insetInlineStart = `${place.inline}px`;
    element.current!.style.insetBlockEnd = `${place.block}px`;
  };
  // The remembered place once the page runs, and again whenever the screen changes size, held on the screen.
  useEffect(() => {
    const hold = () => draw(placeWithin(remembered.value, innerWidth, innerHeight));
    hold();
    addEventListener("resize", hold);
    return () => removeEventListener("resize", hold);
  }, [remembered.value]);
  const down = (event: PointerEvent<HTMLElement>) => {
    if (event.button !== 0) return;
    const rightToLeft = event.currentTarget.closest("[dir]")?.getAttribute("dir") === "rtl";
    drag.current = { x: event.clientX, y: event.clientY, from: shown.current, moved: false, rightToLeft };
    event.currentTarget.setPointerCapture?.(event.pointerId);
  };
  const move = (event: PointerEvent<HTMLElement>) => {
    const now = drag.current;
    if (!now) return;
    const x = event.clientX - now.x;
    const y = event.clientY - now.y;
    if (!now.moved && Math.hypot(x, y) < DRAG_THRESHOLD) return;
    now.moved = true;
    draw(
      placeWithin(
        { inline: now.from.inline + (now.rightToLeft ? -x : x), block: now.from.block - y },
        innerWidth,
        innerHeight,
      ),
    );
  };
  const up = () => {
    const now = drag.current;
    drag.current = undefined;
    if (!now?.moved) return;
    dragged.current = true;
    remembered.set(shown.current);
  };
  return (
    // Its place on the screen: the button inside it is a piece like any other.
    <span
      ref={element}
      className={classNames(styles.place, className)}
      style={{ insetInlineStart: `${MARGIN}px`, insetBlockEnd: `${MARGIN}px` }}
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={up}
      onPointerCancel={up}
      // The press's click, heard here: while the pointer is captured, the browser sends it to this place, not the
      // button. A drag's own click runs nothing.
      onClick={(event: MouseEvent<HTMLElement>) => {
        if (dragged.current) dragged.current = false;
        else onClick(event);
      }}
    >
      <Button
        square
        variant="outlined"
        size={32}
        icon={icon}
        // It floats over the page: on the page's background, its see-through tints mirrored, so the page never shows
        // through.
        backgroundColor="background"
        opaqueTransparency
        aria-label={label}
        aria-haspopup="dialog"
        {...(expanded !== undefined && { "aria-expanded": expanded })}
      />
    </span>
  );
}
