"use client";
import { useLayoutEffect, type RefObject } from "react";
import { floatingPointerPlace } from "@sharadox/sharadox-design-web-library/floating-pointer-place";
import { topLayerPosition } from "@sharadox/sharadox-design-web-library/top-layer-position";
import type { TopLayerPlacement } from "@sharadox/sharadox-design-web-library/top-layer-position/type";
import type { TopLayerOptions } from "@sharadox/sharadox-design-web-library/top-layer/type";
import { wholePixel, wholePixelUp } from "@sharadox/sharadox-design-web-library/whole-pixel";

const ALIGNED_BELOW: TopLayerPlacement = { horizontal: "aligned", vertical: "end" };

/**
 * Brings what stays above every floating panel (the site's bar: `data-above-floating`, itself in the top layer) back
 * above the panel just shown, as the top layer stacks in the order things enter it: each leaves and enters again, now
 * last. Not what holds the panel (a select in the bar opens over it), and nothing for a panel in a dialog, which stays
 * above everything. The focus, if leaving moved it, goes back where it was.
 */
function raiseAbove(anchor: HTMLElement): void {
  if (anchor.closest("dialog")) return;
  for (const cover of document.querySelectorAll<HTMLElement>("[data-above-floating]")) {
    if (cover.contains(anchor)) continue;
    const focused = document.activeElement as HTMLElement;
    cover.hidePopover?.();
    cover.showPopover?.();
    if (document.activeElement !== focused) focused.focus({ preventScroll: true });
  }
}

/**
 * Puts a floating panel (a `popover="manual"` element: a list, a picker's panel, a tip) in the browser's top layer
 * while it is shown, so no ancestor that scrolls or clips can cut it, and keeps it by its anchor: its parent element,
 * right before it in the page, so screen readers and the keyboard meet it where they did. It gets fixed coordinates
 * from its anchor's box (`topLayerPosition`), again on every scroll and resize and whenever either changes size; its
 * margins are the space between the two. Never CSS anchor positioning: the panel is kept on whole device pixels, its
 * place rounded and its size grown to the next one (`wholePixel`), as a box on a fraction of a pixel draws its 1px
 * lines smeared thinner on some sides. It marks the edge facing its anchor (`data-top-layer-side`: top, bottom, left,
 * right or none) and the anchor's center from its own top left corner (`--top-layer-anchor-x`, `--top-layer-anchor-y`),
 * for a pointer (`FloatingFrame`). What stays above every floating panel (the site's bar, `data-above-floating`) is
 * raised again above it once it is shown.
 *
 * @example
 * const panel = useRef<HTMLDivElement>(null);
 * useTopLayer(panel, open, { matchWidth: true });
 * return <div className={styles.anchor}><button>…</button>{open && <div ref={panel} popover="manual">…</div>}</div>;
 */
export function useTopLayer(
  panel: RefObject<HTMLElement | null>,
  shown: boolean,
  { placement = ALIGNED_BELOW, matchWidth = false }: TopLayerOptions = {},
): void {
  const { horizontal, vertical } = placement;
  useLayoutEffect(() => {
    const element = panel.current;
    if (!shown || !element) return;
    const anchor = element.parentElement!;
    element.showPopover?.();
    raiseAbove(anchor);
    const follow = () => {
      const around = anchor.getBoundingClientRect();
      if (matchWidth) element.style.setProperty("inline-size", `${wholePixel(around.width)}px`);
      // Its own size, measured afresh (not the one it was last grown to), then grown to whole pixels. The style's,
      // where the browser gives it, as a running animation's scale doesn't change it.
      element.style.removeProperty("min-inline-size");
      element.style.removeProperty("min-block-size");
      const own = element.getBoundingClientRect();
      const style = getComputedStyle(element);
      const width = wholePixelUp(parseFloat(style.width) || own.width);
      const height = wholePixelUp(parseFloat(style.height) || own.height);
      element.style.setProperty("min-inline-size", `${width}px`);
      element.style.setProperty("min-block-size", `${height}px`);
      const margin = (side: "Top" | "Right" | "Bottom" | "Left") => parseFloat(style[`margin${side}`]) || 0;
      const coordinates = topLayerPosition(
        around,
        { width: width + margin("Left") + margin("Right"), height: height + margin("Top") + margin("Bottom") },
        { width: document.documentElement.clientWidth, height: document.documentElement.clientHeight },
        { horizontal, vertical },
        getComputedStyle(anchor).direction === "rtl",
      );
      const top = wholePixel(coordinates.top);
      const left = wholePixel(coordinates.left);
      element.style.setProperty("top", `${top}px`);
      element.style.setProperty("left", `${left}px`);
      const boxLeft = left + margin("Left");
      const boxTop = top + margin("Top");
      const place = floatingPointerPlace(around, {
        left: boxLeft,
        top: boxTop,
        right: boxLeft + width,
        bottom: boxTop + height,
      });
      element.setAttribute("data-top-layer-side", place?.side ?? "none");
      if (!place) return;
      element.style.setProperty("--top-layer-anchor-x", `${wholePixel(place.x)}px`);
      element.style.setProperty("--top-layer-anchor-y", `${wholePixel(place.y)}px`);
    };
    follow();
    // Scrolling anywhere (a scroll doesn't bubble: caught on its way down) moves the anchor.
    addEventListener("scroll", follow, { capture: true, passive: true });
    addEventListener("resize", follow);
    const resized = new ResizeObserver(follow);
    resized.observe(anchor);
    resized.observe(element);
    return () => {
      removeEventListener("scroll", follow, { capture: true });
      removeEventListener("resize", follow);
      resized.disconnect();
      if (element.isConnected) element.hidePopover?.();
    };
  }, [panel, shown, horizontal, vertical, matchWidth]);
}
